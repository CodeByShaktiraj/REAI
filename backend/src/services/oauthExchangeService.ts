import crypto from "node:crypto";
import { redisClient } from "@/config/redisClient";
import { AppError } from "@/utils/errors";

const EXCHANGE_TTL_SECONDS = 60;
const KEY_PREFIX = "oauth_exchange:";

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  user: { userId: string; role: string };
}

/**
 * After a successful OAuth callback, the backend doesn't redirect the
 * browser with real access/refresh tokens in the URL (which would sit in
 * browser history and server logs for that hop). Instead it stores the
 * tokens server-side behind a random one-time code with a short TTL, and
 * redirects with only that opaque code. The frontend immediately exchanges
 * it for the real tokens via POST /api/auth/exchange; the code is deleted
 * on first use (or after 60s, whichever comes first) so it's worthless to
 * anyone who might see it in a referrer header or browser history.
 */
export const oauthExchangeService = {
  async createCode(tokens: OAuthTokens): Promise<string> {
    const code = crypto.randomBytes(24).toString("hex");
    await redisClient.set(`${KEY_PREFIX}${code}`, JSON.stringify(tokens), "EX", EXCHANGE_TTL_SECONDS);
    return code;
  },

  async redeemCode(code: string): Promise<OAuthTokens> {
    const key = `${KEY_PREFIX}${code}`;
    const raw = await redisClient.get(key);
    if (!raw) throw AppError.badRequest("This sign-in link has expired or was already used");
    await redisClient.del(key);
    return JSON.parse(raw) as OAuthTokens;
  },
};
