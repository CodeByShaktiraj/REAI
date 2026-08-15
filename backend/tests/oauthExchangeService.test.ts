import { describe, expect, it, vi, beforeEach } from "vitest";

const store = new Map<string, string>();

const redisClientMock = {
  set: vi.fn(async (key: string, value: string) => {
    store.set(key, value);
    return "OK";
  }),
  get: vi.fn(async (key: string) => store.get(key) ?? null),
  del: vi.fn(async (key: string) => {
    const existed = store.delete(key);
    return existed ? 1 : 0;
  }),
};

vi.mock("@/config/redisClient", () => ({ redisClient: redisClientMock }));

const { oauthExchangeService } = await import("@/services/oauthExchangeService");

const sampleTokens = {
  accessToken: "access-abc",
  refreshToken: "refresh-xyz",
  user: { userId: "user1", role: "user" },
};

describe("oauthExchangeService", () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it("returns the stored tokens when redeeming a valid code", async () => {
    const code = await oauthExchangeService.createCode(sampleTokens);
    const redeemed = await oauthExchangeService.redeemCode(code);
    expect(redeemed).toEqual(sampleTokens);
  });

  it("sets a short TTL when storing the code", async () => {
    await oauthExchangeService.createCode(sampleTokens);
    expect(redisClientMock.set).toHaveBeenCalledWith(
      expect.stringContaining("oauth_exchange:"),
      expect.any(String),
      "EX",
      60
    );
  });

  it("rejects redeeming the same code twice (single use)", async () => {
    const code = await oauthExchangeService.createCode(sampleTokens);
    await oauthExchangeService.redeemCode(code);
    await expect(oauthExchangeService.redeemCode(code)).rejects.toThrow(/expired|already used/i);
  });

  it("rejects a code that was never issued", async () => {
    await expect(oauthExchangeService.redeemCode("never-issued")).rejects.toThrow(
      /expired|already used/i
    );
  });
});
