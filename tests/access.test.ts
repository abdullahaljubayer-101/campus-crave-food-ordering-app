import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { demo, makeAdmin, signUp, visitor, type Client } from "./helpers.ts";

type Person = { client: Client; id: string };
let customer: Person, vendor: Person, admin: Person, student: Person, stranger: Person, cook: Person;

/** An action is blocked when it fails or changes nothing. */
async function blocked(query: PromiseLike<{ data: unknown; error: unknown }>, name = "action") {
  const { data, error } = await query;
  assert.ok(error || (Array.isArray(data) && data.length === 0), `${name} should be blocked`);
}
async function works<T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) {
  const { data, error } = await query;
  assert.equal(error?.message, undefined);
  return data as NonNullable<T>;
}
const anyProduct = async (client: Client, shopName: string) =>
  (await works(client.from("menu").select("*").eq("shop_name", shopName).eq("is_available", true).order("id").limit(1)))[0]!;

async function order(person: Person, shopName = "Wok Corner", payment: "cash" | "loan" = "cash") {
  await works(person.client.from("cart_items").delete().eq("customer_id", person.id));
  const product = await anyProduct(person.client, shopName);
  await works(person.client.from("cart_items").insert({ customer_id: person.id, product_id: product.id!, quantity: 2 }));
  const ids = await works(person.client.rpc("place_order", { p_payment: payment }));
  assert.equal(ids.length, 1);
  return { id: ids[0]!, product };
}

before(async () => {
  [customer, vendor, admin] = await Promise.all([demo("customer"), demo("vendor"), demo("admin")]);
  student = await signUp({ account_type: "customer", full_name: "Test Student", phone: "01700000000" });
  stranger = await signUp({ account_type: "customer", full_name: "Second Student" });
  cook = await signUp({ account_type: "vendor", full_name: "Test Cook", shop_name: "Test Kitchen" });
});

describe("visitors without an account", () => {
  test("see the menu, but nothing private", async () => {
    const client = visitor();
    assert.ok((await works(client.from("menu").select("id"))).length >= 20);
    for (const table of ["profiles", "orders", "order_items", "cart_items", "favorites", "loan_entries", "conversations", "messages", "notifications"] as const) {
      await blocked(client.from(table).select("*"), table);
    }
    await blocked(client.rpc("place_order", { p_payment: "cash" }), "place_order");
    await blocked(client.rpc("daily_sales", {}), "daily_sales");
  });
  test("do not see shops that wait for approval", async () => {
    await blocked(visitor().from("shops").select("id").eq("is_approved", false));
  });
});

describe("sign-up", () => {
  test("nobody can sign up as an admin or a demo account", async () => {
    const sly = await signUp({ account_type: "admin", role: "admin", demo: "true", is_demo: "true", full_name: "Sly" });
    const [profile] = await works(sly.client.from("profiles").select("role, is_demo"));
    assert.deepEqual(profile, { role: "customer", is_demo: false });
  });
  test("a vendor gets a shop that is hidden until approval", async () => {
    const [shop] = await works(cook.client.from("shops").select("*").eq("owner_id", cook.id));
    assert.equal(shop!.name, "Test Kitchen");
    assert.equal(shop!.is_approved, false);
    await blocked(student.client.from("shops").select("id").eq("id", shop!.id));
  });
});

describe("customers", () => {
  test("only see and change their own profile", async () => {
    assert.equal((await works(student.client.from("profiles").select("id"))).length, 1);
    await works(student.client.from("profiles").update({ full_name: "New Name" }).eq("id", student.id));
    await blocked(student.client.from("profiles").update({ full_name: "x" }).eq("id", stranger.id).select());
  });
  test("cannot give themselves a role or a loan", async () => {
    for (const change of [{ role: "admin" }, { loan_enabled: true }, { loan_limit: 9999 }, { is_demo: true }, { email: "a@b.co" }]) {
      const { error } = await student.client.from("profiles").update(change as never).eq("id", student.id);
      assert.equal(error?.code, "42501", JSON.stringify(change));
    }
    await blocked(student.client.rpc("set_loan", { p_customer: student.id, p_enabled: true, p_limit: 500 }));
    await blocked(student.client.rpc("record_repayment", { p_customer: student.id, p_amount: 5 }));
  });
  test("cannot use another person's cart or favorites", async () => {
    const product = await anyProduct(student.client, "Wok Corner");
    await blocked(student.client.from("cart_items").insert({ customer_id: stranger.id, product_id: product.id!, quantity: 1 }));
    await blocked(student.client.from("favorites").insert({ customer_id: stranger.id, product_id: product.id! }));
  });
  test("cannot write orders, prices or loan entries directly", async () => {
    const { id, product } = await order(student);
    const orders = student.client.from("orders");
    await blocked(orders.update({ total: 1 } as never).eq("id", id).select());
    await blocked(orders.insert({ customer_id: student.id, shop_id: 1, total: 1 } as never));
    await blocked(student.client.from("products").update({ price: 1 }).eq("id", product.id!).select());
    await blocked(student.client.from("loan_entries").insert({ customer_id: student.id, amount: -5, kind: "repayment" } as never));
    const [saved] = await works(student.client.from("orders").select("total").eq("id", id));
    assert.equal(saved!.total, product.price! * 2);
  });
  test("cannot see or cancel the order of someone else", async () => {
    const { id } = await order(student);
    await blocked(stranger.client.from("orders").select("*").eq("id", id));
    await blocked(stranger.client.from("order_items").select("*").eq("order_id", id));
    await blocked(stranger.client.rpc("set_order_status", { p_order: id, p_status: "cancelled" }));
  });
  test("can cancel, but cannot move their order forward", async () => {
    const { id } = await order(student);
    for (const status of ["preparing", "ready", "collected"] as const) {
      await blocked(student.client.rpc("set_order_status", { p_order: id, p_status: status }), status);
    }
    await works(student.client.rpc("set_order_status", { p_order: id, p_status: "cancelled" }));
  });
  test("cannot cancel after the shop started cooking", async () => {
    const { id } = await order(customer, "Bhaat Ghor");
    await works(vendor.client.rpc("set_order_status", { p_order: id, p_status: "preparing" }));
    await blocked(customer.client.rpc("set_order_status", { p_order: id, p_status: "cancelled" }));
  });
  test("can only review food they collected", async () => {
    const { id, product } = await order(customer, "Bhaat Ghor");
    await blocked(student.client.rpc("save_review", { p_product: product.id!, p_rating: 1 }));
    for (const status of ["preparing", "ready", "collected"] as const) {
      await works(vendor.client.rpc("set_order_status", { p_order: id, p_status: status }));
    }
    await works(customer.client.rpc("save_review", { p_product: product.id!, p_rating: 5, p_comment: "Good" }));
  });
  test("lose food from a paused shop out of their cart", async () => {
    const product = await anyProduct(customer.client, "Shake Stop");
    const inCart = () => customer.client.from("cart_items").select("quantity").eq("product_id", product.id!);
    await customer.client.from("cart_items").delete().eq("customer_id", customer.id);
    await works(customer.client.from("cart_items").insert({ customer_id: customer.id, product_id: product.id!, quantity: 1 }));
    await works(admin.client.rpc("set_shop_approval", { p_shop: product.shop_id!, p_approved: false }));
    assert.equal((await works(inCart())).length, 0);
    await works(admin.client.rpc("set_shop_approval", { p_shop: product.shop_id!, p_approved: true }));
  });
  test("a double click makes one order", async () => {
    const product = await anyProduct(student.client, "Wok Corner");
    await works(student.client.from("cart_items").insert({ customer_id: student.id, product_id: product.id!, quantity: 1 }));
    const results = await Promise.all([1, 2, 3].map(() => student.client.rpc("place_order", { p_payment: "cash" })));
    assert.equal(results.filter((result) => !result.error).length, 1);
  });
});

describe("vendors", () => {
  test("only change their own shop and food", async () => {
    const product = await anyProduct(vendor.client, "Wok Corner");
    await blocked(vendor.client.from("products").update({ price: 1 }).eq("id", product.id!).select());
    await blocked(vendor.client.from("products").delete().eq("id", product.id!).select());
    await blocked(vendor.client.from("shops").update({ name: "Mine" }).eq("id", product.shop_id!).select());
    await blocked(cook.client.rpc("save_product", {
      p_id: product.id!, p_name: "x", p_description: "x", p_price: 1, p_available: true, p_image_path: null as never, p_categories: [1],
    }));
  });
  test("cannot approve themselves", async () => {
    const [shop] = await works(cook.client.from("shops").select("id").eq("owner_id", cook.id));
    await blocked(cook.client.rpc("set_shop_approval", { p_shop: shop!.id, p_approved: true }));
    await blocked(cook.client.from("shops").update({ is_approved: true } as never).eq("id", shop!.id).select());
  });
  test("cannot invent a rating", async () => {
    const own = await anyProduct(vendor.client, "Bhaat Ghor");
    await blocked(vendor.client.from("products").update({ rating_average: 5 } as never).eq("id", own.id!).select());
  });
  test("only see orders of their own shop", async () => {
    const { id } = await order(customer, "Wok Corner");
    await blocked(vendor.client.from("orders").select("*").eq("id", id));
    await blocked(vendor.client.rpc("set_order_status", { p_order: id, p_status: "preparing" }));
  });
  test("can add food and pick its categories", async () => {
    const id = await works(cook.client.rpc("save_product", {
      p_id: null as never, p_name: "Test Soup", p_description: "Warm", p_price: 40, p_available: true, p_image_path: null as never, p_categories: [1, 2],
    }));
    const [item] = await works(cook.client.from("menu").select("categories").eq("id", id));
    assert.equal(item!.categories!.length, 2);
  });
});

describe("sample data", () => {
  test("fills the shop of a new vendor", async () => {
    const owner = await signUp({ account_type: "vendor", full_name: "New Cook", shop_name: "Fresh Start" });
    assert.equal((await works(owner.client.from("menu").select("id").eq("shop_name", "Fresh Start"))).length, 6);
    const orders = await works(owner.client.from("orders").select("id, status, total, note, order_items(price, quantity)"));
    assert.equal(orders.length, 28);
    for (const row of orders) {
      assert.equal(row.note, "Sample order");
      assert.equal(row.total, row.order_items.reduce((sum, item) => sum + item.price * item.quantity, 0));
    }
    assert.ok((await works(owner.client.from("conversations").select("id"))).length === 1);
    const [first] = orders.filter((row) => row.status === "placed");
    await works(owner.client.rpc("set_order_status", { p_order: first!.id, p_status: "preparing" }));

    const [shop] = await works(owner.client.from("shops").select("id").eq("name", "Fresh Start"));
    assert.ok((await works(owner.client.from("reviews").select("id").eq("shop_id", shop!.id))).length > 0);
    for (const [name, person] of Object.entries({ customer, vendor, admin })) {
      await blocked(person.client.from("orders").select("id").eq("shop_id", shop!.id), `demo ${name}`);
      await blocked(person.client.from("reviews").select("id").eq("shop_id", shop!.id), `demo ${name}`);
    }
  });
  test("is there for a real admin, who can also manage it", async () => {
    const boss = await signUp({ account_type: "customer", full_name: "Real Admin" });
    makeAdmin(boss.id);
    const shops = await works(boss.client.from("shops").select("id, name, is_demo"));
    assert.ok(shops.some((shop) => shop.is_demo) && shops.some((shop) => !shop.is_demo));
    const people = await works(boss.client.from("profiles").select("id, is_demo"));
    assert.ok(people.some((person) => person.is_demo) && people.some((person) => person.id === student.id));
    assert.ok((await works(boss.client.from("orders").select("id").eq("is_demo", true))).length > 50);
    assert.ok((await works(boss.client.from("loan_entries").select("id"))).length > 0);

    const { id } = await order(student);
    await works(boss.client.rpc("set_order_status", { p_order: id, p_status: "preparing" }));
    const waiting = shops.find((shop) => shop.name === "Pitha Cart")!;
    await works(boss.client.rpc("set_shop_approval", { p_shop: waiting.id, p_approved: true }));
    await works(boss.client.rpc("set_shop_approval", { p_shop: waiting.id, p_approved: false }));
    await blocked(boss.client.from("messages").select("id"), "chats of other people");
  });
});

describe("demo accounts", () => {
  test("never see real people", async () => {
    const { id } = await order(student, "Bhaat Ghor");
    await blocked(vendor.client.from("orders").select("*").eq("id", id), "demo vendor");
    await blocked(admin.client.from("orders").select("*").eq("id", id), "demo admin");
    await blocked(admin.client.from("profiles").select("*").eq("is_demo", false));
    await blocked(admin.client.from("shops").select("*").eq("is_demo", false));
    const people = await works(admin.client.from("profiles").select("email"));
    assert.ok(people.length > 5);
    assert.ok(people.every((person) => person.email.endsWith("@example.com")));
    const notes = await works(vendor.client.from("notifications").select("title"));
    assert.ok(!notes.some((note) => note.title.includes(String(id))));
  });
  test("cannot manage real people or shops", async () => {
    await blocked(admin.client.rpc("set_loan", { p_customer: student.id, p_enabled: true, p_limit: 100 }));
    const [shop] = await works(cook.client.from("shops").select("id").eq("owner_id", cook.id));
    await blocked(admin.client.rpc("set_shop_approval", { p_shop: shop!.id, p_approved: true }));
  });
  test("cannot change the shared email or password", async () => {
    const { client } = await demo("customer");
    const password = await client.auth.updateUser({ password: "Hacked-boat-42", current_password: "campus-crave-local" });
    const email = await client.auth.updateUser({ email: "someone@example.com" });
    assert.ok(password.error && email.error);
    await demo("customer");
  });
  test("cannot upload photos", async () => {
    const file = new Blob([new Uint8Array([1])], { type: "image/png" });
    const { error } = await vendor.client.storage.from("photos").upload(`${vendor.id}/${crypto.randomUUID()}.png`, file);
    assert.ok(error);
  });
});

describe("pay later", () => {
  test("follows the limit, refunds and repayments", async () => {
    const buyer = customer;
    const owed = async () => (await works(buyer.client.from("loan_balances").select("balance").eq("customer_id", buyer.id)))[0]?.balance ?? 0;
    await works(admin.client.rpc("set_loan", { p_customer: buyer.id, p_enabled: true, p_limit: (await owed()) + 5000 }));
    const start = await owed();
    const { id, product } = await order(buyer, "Wok Corner", "loan");
    assert.equal(await owed(), start + product.price! * 2);
    await works(buyer.client.rpc("set_order_status", { p_order: id, p_status: "cancelled" }));
    assert.equal(await owed(), start);

    await order(buyer, "Wok Corner", "loan");
    await blocked(admin.client.rpc("record_repayment", { p_customer: buyer.id, p_amount: 999999 }), "too much");
    await works(admin.client.rpc("record_repayment", { p_customer: buyer.id, p_amount: product.price! * 2 }));
    assert.equal(await owed(), start);

    await works(admin.client.rpc("set_loan", { p_customer: buyer.id, p_enabled: true, p_limit: start }));
    await assert.rejects(order(buyer, "Wok Corner", "loan"));
    await assert.rejects(order(student, "Wok Corner", "loan"));
  });
});

describe("chat", () => {
  test("is only visible to its two people", async () => {
    const [shop] = await works(customer.client.from("shops").select("id").eq("name", "Bhaat Ghor"));
    const chat = await works(customer.client.rpc("open_chat", { p_shop: shop!.id }));
    await works(customer.client.from("messages").insert({ conversation_id: chat, sender_id: customer.id, body: "Hello" }));
    assert.ok((await works(vendor.client.from("messages").select("id").eq("conversation_id", chat))).length > 0);
    await blocked(admin.client.from("messages").select("id").eq("conversation_id", chat), "admin");
    await blocked(student.client.from("messages").select("id").eq("conversation_id", chat), "stranger");
    await blocked(student.client.from("messages").insert({ conversation_id: chat, sender_id: student.id, body: "Hi" }));
    await blocked(vendor.client.from("messages").insert({ conversation_id: chat, sender_id: customer.id, body: "Fake" }), "fake sender");
  });
});

describe("photos", () => {
  test("go into the owner's folder only", async () => {
    const file = new Blob([new Uint8Array([1])], { type: "image/png" });
    const photos = cook.client.storage.from("photos");
    const own = `${cook.id}/${crypto.randomUUID()}.png`;
    assert.equal((await photos.upload(own, file)).error, null);
    assert.ok((await photos.upload(`${student.id}/${crypto.randomUUID()}.png`, file)).error);
    assert.ok((await photos.upload(`${cook.id}/page.html`, new Blob(["<b>"], { type: "text/html" }))).error);
    assert.equal((await photos.remove([own])).error, null);
  });
});
