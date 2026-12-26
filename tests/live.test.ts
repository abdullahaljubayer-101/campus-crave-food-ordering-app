import assert from "node:assert/strict";
import { test } from "node:test";
import { demo } from "./helpers.ts";

test("chat messages arrive live, and only for the two people in the chat", async () => {
  const [customer, vendor, admin] = await Promise.all([demo("customer"), demo("vendor"), demo("admin")]);
  const { data: shop } = await customer.client.from("shops").select("id").eq("name", "Bhaat Ghor").single();
  const { data: chat } = await customer.client.rpc("open_chat", { p_shop: shop!.id });
  const seen = { vendor: 0, admin: 0 };

  const listen = (name: "vendor" | "admin", { client }: typeof vendor) =>
    new Promise<void>((resolve, reject) => {
      client.channel(`test-${name}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => { seen[name]++; })
        .on("system", {}, (payload: { status: string; message: string }) => (payload.status === "ok" ? resolve() : reject(new Error(payload.message))))
        .subscribe((status, error) => { if (error) reject(error); });
    });
  try {
    await Promise.all([listen("vendor", vendor), listen("admin", admin)]);
    await customer.client.from("messages").insert({ conversation_id: chat!, sender_id: customer.id, body: "Live test" });
    for (let i = 0; i < 40 && seen.vendor === 0; i++) await new Promise((resolve) => setTimeout(resolve, 150));
    await new Promise((resolve) => setTimeout(resolve, 500));
    assert.deepEqual(seen, { vendor: 1, admin: 0 });
  } finally {
    await Promise.all([vendor, admin].map(({ client }) => client.removeAllChannels()));
  }
});
