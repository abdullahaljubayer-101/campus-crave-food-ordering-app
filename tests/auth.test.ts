import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, test } from "node:test";
import { demo, emailCode, signUp, testPassword, visitor } from "./helpers.ts";

/** The 6 digits an authenticator app would show right now. */
function appCode(secret: string): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/=+$/, "")].map((letter) => alphabet.indexOf(letter).toString(2).padStart(5, "0")).join("");
  const bytes = Buffer.from(bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const hash = createHmac("sha1", bytes).update(counter).digest();
  const offset = hash[19]! & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

describe("signing in", () => {
  test("needs a confirmed email", async () => {
    const email = `test-${crypto.randomUUID()}@example.com`;
    const client = visitor();
    const { data } = await client.auth.signUp({ email, password: testPassword });
    assert.equal(data.session, null);
    const { error } = await client.auth.signInWithPassword({ email, password: testPassword });
    assert.equal(error?.code, "email_not_confirmed");
  });

  test("weak passwords are refused", async () => {
    for (const password of ["short1", "onlyletters", "1234567890"]) {
      const { error } = await visitor().auth.signUp({ email: `test-${crypto.randomUUID()}@example.com`, password });
      assert.equal(error?.code, "weak_password", password);
    }
  });

  test("works with a code from an email, once", async () => {
    const { email } = await signUp({ full_name: "Code User" });
    const client = visitor();
    assert.equal((await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })).error, null);
    const token = await emailCode(email, 1);
    assert.equal((await client.auth.verifyOtp({ email, token, type: "email" })).error, null);
    assert.ok((await visitor().auth.verifyOtp({ email, token, type: "email" })).error);
  });

  test("an email code never makes a new account", async () => {
    const { error } = await visitor().auth.signInWithOtp({
      email: `test-${crypto.randomUUID()}@example.com`, options: { shouldCreateUser: false },
    });
    assert.equal(error?.code, "otp_disabled");
  });
});

describe("passwords", () => {
  test("can be reset with a code, without the old password", async () => {
    const { email } = await signUp({ full_name: "Forgetful User" });
    const client = visitor();
    assert.equal((await client.auth.resetPasswordForEmail(email)).error, null);
    const token = await emailCode(email, 1);
    assert.equal((await client.auth.verifyOtp({ email, token, type: "recovery" })).error, null);
    assert.equal((await client.auth.updateUser({ password: "New-orange-77" })).error, null);
    assert.ok((await visitor().auth.signInWithPassword({ email, password: testPassword })).error);
    assert.equal((await visitor().auth.signInWithPassword({ email, password: "New-orange-77" })).error, null);
  });

  test("changing one needs the current password", async () => {
    const { email } = await signUp({ full_name: "Careful User" });
    const client = visitor();
    await client.auth.signInWithPassword({ email, password: testPassword });
    assert.ok((await client.auth.updateUser({ password: "New-orange-77" })).error);
    assert.ok((await client.auth.updateUser({ password: "New-orange-77", current_password: "Wrong-one-1" })).error);
    assert.equal((await client.auth.updateUser({ password: "New-orange-77", current_password: testPassword })).error, null);
  });
});

describe("two-step sign-in", () => {
  test("locks all data until the code is entered", async () => {
    const { client, email } = await signUp({ full_name: "Safe User" });
    const { data: factor } = await client.auth.mfa.enroll({ factorType: "totp" });
    const factorId = factor!.id;
    const code = appCode(factor!.totp.secret);
    assert.equal((await client.auth.mfa.challengeAndVerify({ factorId, code })).error, null);
    assert.equal((await client.from("profiles").select("id")).data?.length, 1);

    const passwordOnly = visitor();
    await passwordOnly.auth.signInWithPassword({ email, password: testPassword });
    assert.equal((await passwordOnly.from("profiles").select("id")).data?.length, 0);
    assert.ok((await passwordOnly.rpc("open_chat", { p_shop: 1 })).error);
    assert.ok((await passwordOnly.auth.mfa.unenroll({ factorId })).error, "cannot be turned off without the code");
  });

  test("cannot lock other visitors out of a demo account", async () => {
    const { client } = await demo("customer");
    const { data: factor } = await client.auth.mfa.enroll({ factorType: "totp", friendlyName: crypto.randomUUID() });
    if (factor) await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: appCode(factor.totp.secret) });
    const next = await demo("customer");
    assert.equal((await next.client.from("profiles").select("id")).data?.length, 1);
  });
});
