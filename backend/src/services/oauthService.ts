import { env } from "@/config/env";
import { AppError } from "@/utils/errors";

export interface OAuthProfile {
  id: string;
  email: string;
  name?: string;
}

function backendCallbackUrl(provider: "google" | "github", backendBaseUrl: string): string {
  return `${backendBaseUrl}/api/auth/${provider}/callback`;
}

export const oauthService = {
  getGoogleAuthUrl(backendBaseUrl: string): string {
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID ?? "",
      redirect_uri: backendCallbackUrl("google", backendBaseUrl),
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },

  getGithubAuthUrl(backendBaseUrl: string): string {
    const params = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID ?? "",
      redirect_uri: backendCallbackUrl("github", backendBaseUrl),
      scope: "read:user user:email",
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  },

  async exchangeGoogleCode(code: string, backendBaseUrl: string): Promise<OAuthProfile> {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID ?? "",
        client_secret: env.GOOGLE_CLIENT_SECRET ?? "",
        code,
        grant_type: "authorization_code",
        redirect_uri: backendCallbackUrl("google", backendBaseUrl),
      }),
    });
    if (!tokenRes.ok) throw AppError.unauthorized("Google OAuth token exchange failed");
    const { access_token } = (await tokenRes.json()) as { access_token: string };

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!profileRes.ok) throw AppError.unauthorized("Failed to fetch Google profile");
    const profile = (await profileRes.json()) as { sub: string; email: string; name?: string };

    return { id: profile.sub, email: profile.email, name: profile.name };
  },

  async exchangeGithubCode(code: string, backendBaseUrl: string): Promise<OAuthProfile> {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID ?? "",
        client_secret: env.GITHUB_CLIENT_SECRET ?? "",
        code,
        redirect_uri: backendCallbackUrl("github", backendBaseUrl),
      }),
    });
    if (!tokenRes.ok) throw AppError.unauthorized("GitHub OAuth token exchange failed");
    const { access_token } = (await tokenRes.json()) as { access_token: string };

    const [profileRes, emailsRes] = await Promise.all([
      fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${access_token}`, "User-Agent": "REAI" },
      }),
      fetch("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${access_token}`, "User-Agent": "REAI" },
      }),
    ]);
    if (!profileRes.ok) throw AppError.unauthorized("Failed to fetch GitHub profile");

    const profile = (await profileRes.json()) as { id: number; login: string; name?: string };
    const emails = emailsRes.ok
      ? ((await emailsRes.json()) as { email: string; primary: boolean; verified: boolean }[])
      : [];
    const primaryEmail = emails.find((e) => e.primary && e.verified)?.email ?? emails[0]?.email;

    if (!primaryEmail) {
      throw AppError.badRequest("GitHub account has no accessible email address");
    }

    return { id: String(profile.id), email: primaryEmail, name: profile.name ?? profile.login };
  },
};
