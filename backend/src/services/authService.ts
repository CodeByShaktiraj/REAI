import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "@/config/env";
import { userRepository } from "@/repositories/userRepository";
import { emailService } from "@/services/emailService";
import { AppError } from "@/utils/errors";
import type { AuthPayload } from "@/middleware/auth";

// jsonwebtoken types `expiresIn` as a template-literal union (e.g. "15m") or
// number, but it's loaded from env as a plain string — cast at the boundary
// rather than loosening the shared AuthPayload/env types.
function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"],
  });
}
function signRefreshToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"],
  });
}

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const RESET_TTL_MS = 60 * 60 * 1000; // 1h

export const authService = {
  async register(email: string, password: string, name?: string) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw AppError.badRequest("Email already registered");

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await userRepository.create({ email, passwordHash, name });

    await this.sendVerificationEmail(user.id, user.email);

    return this.issueTokens({ userId: user.id, role: user.role as "user" | "admin" });
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user?.passwordHash) throw AppError.unauthorized("Invalid credentials");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw AppError.unauthorized("Invalid credentials");

    return this.issueTokens({ userId: user.id, role: user.role as "user" | "admin" });
  },

  async issueTokens(payload: AuthPayload) {
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await userRepository.setRefreshTokenHash(payload.userId, refreshTokenHash);
    return { accessToken, refreshToken, user: payload };
  },

  async refresh(refreshToken: string) {
    let payload: AuthPayload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as AuthPayload;
    } catch {
      throw AppError.unauthorized("Invalid refresh token");
    }

    const user = await userRepository.findById(payload.userId);
    if (!user?.refreshTokenHash) throw AppError.unauthorized("Refresh token revoked");

    const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!matches) throw AppError.unauthorized("Refresh token revoked");

    return this.issueTokens({ userId: user.id, role: user.role as "user" | "admin" });
  },

  async logout(userId: string) {
    await userRepository.setRefreshTokenHash(userId, null);
  },

  // --- Email verification -------------------------------------------------

  async sendVerificationEmail(userId: string, email: string) {
    const token = crypto.randomBytes(24).toString("hex");
    await userRepository.setVerificationToken(
      userId,
      token,
      new Date(Date.now() + VERIFICATION_TTL_MS)
    );
    const verifyUrl = `${env.FRONTEND_URL}/verify-email/${token}`;
    await emailService.sendVerificationEmail(email, verifyUrl);
  },

  async verifyEmail(token: string) {
    const user = await userRepository.findByVerificationToken(token);
    if (!user) throw AppError.badRequest("Verification link is invalid or has expired");
    await userRepository.markEmailVerified(user.id);
  },

  // --- Password reset -------------------------------------------------

  async forgotPassword(email: string) {
    const user = await userRepository.findByEmail(email);
    // Always respond as if it succeeded, regardless of whether the account
    // exists — don't let this endpoint be used to enumerate registered emails.
    if (!user) return;

    const token = crypto.randomBytes(24).toString("hex");
    await userRepository.setPasswordResetToken(user.id, token, new Date(Date.now() + RESET_TTL_MS));
    const resetUrl = `${env.FRONTEND_URL}/reset-password/${token}`;
    await emailService.sendPasswordResetEmail(user.email, resetUrl);
  },

  async resetPassword(token: string, newPassword: string) {
    const user = await userRepository.findByPasswordResetToken(token);
    if (!user) throw AppError.badRequest("Reset link is invalid or has expired");

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await userRepository.resetPassword(user.id, passwordHash);
  },

  // --- OAuth -------------------------------------------------

  async loginWithOAuth(
    provider: "googleId" | "githubId",
    providerId: string,
    email: string,
    name?: string
  ) {
    let user = await userRepository.findByOAuthId(provider, providerId);

    if (!user) {
      const existingByEmail = await userRepository.findByEmail(email);
      if (existingByEmail) {
        // Link this provider to the existing account rather than creating a duplicate.
        await userRepository.linkOAuthId(existingByEmail.id, provider, providerId);
        user = existingByEmail;
      } else {
        user = await userRepository.createOAuthUser({ email, name, provider, providerId });
      }
    }

    return this.issueTokens({ userId: user.id, role: user.role as "user" | "admin" });
  },
};
