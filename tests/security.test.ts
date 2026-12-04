import { beforeEach, describe, it, expect } from "vitest";
import { sealToken, openToken } from "@/lib/crypto";
import { sameOrigin } from "@/lib/http";
describe("temporary provider token encryption", () => {
  beforeEach(() => {
    process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  });
  it("encrypts without retaining plaintext", () => {
    const value = sealToken("github-test-secret", "owner-a");
    expect(value).not.toContain("github-test-secret");
    expect(openToken(value, "owner-a")).toBe("github-test-secret");
  });
  it("binds credentials to their owner", () =>
    expect(() => openToken(sealToken("secret", "owner-a"), "owner-b")).toThrow());
  it("rejects tampered credentials", () => {
    const parts = sealToken("secret", "owner-a").split(".");
    parts[3] = Buffer.from("changed").toString("base64url");
    expect(() => openToken(parts.join("."), "owner-a")).toThrow();
  });
  it("uses a fresh nonce each time", () =>
    expect(sealToken("secret", "owner-a")).not.toBe(sealToken("secret", "owner-a")));
  it("rejects a missing or short encryption key", () => {
    process.env.TOKEN_ENCRYPTION_KEY = "bad";
    expect(() => sealToken("secret", "owner-a")).toThrow();
  });
});
describe("mutation origin guard", () => {
  it("allows only the exact configured origin", () => {
    expect(
      sameOrigin(
        new Request("https://app.test/api", { headers: { origin: "https://app.test" } }),
        "https://app.test",
      ),
    ).toBe(true);
    expect(
      sameOrigin(
        new Request("https://app.test/api", {
          headers: { origin: "https://app.test.attacker.com" },
        }),
        "https://app.test",
      ),
    ).toBe(false);
    expect(sameOrigin(new Request("https://app.test/api"), "https://app.test")).toBe(false);
  });
});
