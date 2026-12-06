import { describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";

const SECRET = "session-revocation-test-secret-0123456789";

vi.hoisted(() => {
  process.env.JWT_SECRET = "session-revocation-test-secret-0123456789";
});

import { sdk } from "./_core/sdk";

/**
 * The deletion path rotates the account openId and removes the credential.
 * Those two writes cannot revoke a stateless token by themselves once the same
 * email is re-created. The issued-at claim is the generation boundary: tokens
 * minted before the claim existed are rejected, and a later account check in
 * authenticateRequest rejects a token older than its users row.
 */
describe("stateless session revocation", () => {
  it("mints new tokens with an issued-at claim and a credential fingerprint", async () => {
    const token = await sdk.createSessionToken("email:teacher@example.test", {
      name: "Teacher",
      credential: "credential-fingerprint-1",
    });
    const session = await sdk.verifySession(token);
    expect(session?.openId).toBe("email:teacher@example.test");
    expect(typeof session?.issuedAt).toBe("number");
    expect(session!.issuedAt).toBeGreaterThan(0);
    expect(session?.credential).toBe("credential-fingerprint-1");
  });

  it("changes the credential fingerprint when the password changes", async () => {
    const { credentialFingerprint } = await import("./db");
    expect(credentialFingerprint("hash-a", "salt-a")).not.toBe(
      credentialFingerprint("hash-b", "salt-b"),
    );
  });

  it("rejects a pre-remediation token with no issued-at claim", async () => {
    const oldToken = await new SignJWT({
      openId: "email:teacher@example.test",
      appId: "",
      name: "Teacher",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(Math.floor(Date.now() / 1000) + 3600)
      .sign(new TextEncoder().encode(SECRET));

    await expect(sdk.verifySession(oldToken)).resolves.toBeNull();
  });

  it("keeps the scheduler's cron identity outside the account check", async () => {
    const cronToken = await new SignJWT({ openId: "cron_task-123", appId: "", name: "Cron" })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(Math.floor(Date.now() / 1000) + 3600)
      .sign(new TextEncoder().encode(SECRET));

    await expect(sdk.verifySession(cronToken)).resolves.toMatchObject({
      openId: "cron_task-123",
      issuedAt: 0,
    });
  });
});
