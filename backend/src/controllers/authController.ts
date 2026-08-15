import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "@/utils/errors";
import { authService } from "@/services/authService";
import { oauthService } from "@/services/oauthService";
import { oauthExchangeService } from "@/services/oauthExchangeService";
import { env } from "@/config/env";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1).optional(),
});

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const { email, password, name } = credentialsSchema.parse(req.body);
    const result = await authService.register(email, password, name);
    res.status(201).json({ success: true, data: result });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = credentialsSchema.omit({ name: true }).parse(req.body);
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
    const result = await authService.refresh(refreshToken);
    res.json({ success: true, data: result });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    if (req.auth) await authService.logout(req.auth.userId);
    res.json({ success: true, data: null });
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    const { token } = z.object({ token: z.string() }).parse(req.params);
    await authService.verifyEmail(token);
    res.json({ success: true, data: null });
  }),

  resendVerification: asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw AppError.unauthorized();
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    await authService.sendVerificationEmail(req.auth.userId, email);
    res.json({ success: true, data: null });
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    await authService.forgotPassword(email);
    // Always 200, regardless of whether the account exists.
    res.json({ success: true, data: null });
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = z
      .object({ token: z.string(), password: z.string().min(8) })
      .parse(req.body);
    await authService.resetPassword(token, password);
    res.json({ success: true, data: null });
  }),

  googleStart: asyncHandler(async (_req: Request, res: Response) => {
    res.redirect(oauthService.getGoogleAuthUrl(env.BACKEND_URL));
  }),

  googleCallback: asyncHandler(async (req: Request, res: Response) => {
    const { code } = z.object({ code: z.string() }).parse(req.query);
    const profile = await oauthService.exchangeGoogleCode(code, env.BACKEND_URL);
    const tokens = await authService.loginWithOAuth("googleId", profile.id, profile.email, profile.name);
    await redirectWithExchangeCode(res, tokens);
  }),

  githubStart: asyncHandler(async (_req: Request, res: Response) => {
    res.redirect(oauthService.getGithubAuthUrl(env.BACKEND_URL));
  }),

  githubCallback: asyncHandler(async (req: Request, res: Response) => {
    const { code } = z.object({ code: z.string() }).parse(req.query);
    const profile = await oauthService.exchangeGithubCode(code, env.BACKEND_URL);
    const tokens = await authService.loginWithOAuth("githubId", profile.id, profile.email, profile.name);
    await redirectWithExchangeCode(res, tokens);
  }),

  exchangeOAuthCode: asyncHandler(async (req: Request, res: Response) => {
    const { code } = z.object({ code: z.string() }).parse(req.body);
    const tokens = await oauthExchangeService.redeemCode(code);
    res.json({ success: true, data: tokens });
  }),
};

async function redirectWithExchangeCode(
  res: Response,
  tokens: { accessToken: string; refreshToken: string; user: { userId: string; role: string } }
) {
  const code = await oauthExchangeService.createCode(tokens);
  res.redirect(`${env.FRONTEND_URL}/oauth/callback?code=${code}`);
}
