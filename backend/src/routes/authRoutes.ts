import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "@/controllers/authController";
import { requireAuth } from "@/middleware/auth";

const router = Router();

// Login/register/reset endpoints are classic credential-stuffing and
// account-enumeration targets, so they get a tighter limit than the rest
// of the API.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Too many attempts, try again later" } },
});

// The exchange code itself is a 192-bit random value with a 60s TTL and
// single use, so brute-forcing it isn't practically feasible — but a tight
// limit still blunts scripted abuse of the endpoint itself.
const exchangeLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 */
router.post("/register", authLimiter, authController.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in and receive access/refresh tokens
 *     tags: [Auth]
 */
router.post("/login", authLimiter, authController.login);

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Exchange a refresh token for a new token pair
 *     tags: [Auth]
 */
router.post("/refresh", authController.refresh);

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Revoke the current refresh token
 *     tags: [Auth]
 */
router.post("/logout", requireAuth, authController.logout);

/**
 * @openapi
 * /api/auth/verify-email/{token}:
 *   get:
 *     summary: Verify an email address via the token from the verification email
 *     tags: [Auth]
 */
router.get("/verify-email/:token", authController.verifyEmail);

/**
 * @openapi
 * /api/auth/resend-verification:
 *   post:
 *     summary: Resend the verification email to the current user
 *     tags: [Auth]
 */
router.post("/resend-verification", requireAuth, authController.resendVerification);

/**
 * @openapi
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request a password reset email
 *     tags: [Auth]
 */
router.post("/forgot-password", authLimiter, authController.forgotPassword);

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset a password using a reset token
 *     tags: [Auth]
 */
router.post("/reset-password", authLimiter, authController.resetPassword);

/**
 * @openapi
 * /api/auth/google:
 *   get:
 *     summary: Start Google OAuth sign-in
 *     tags: [Auth]
 */
router.get("/google", authController.googleStart);
router.get("/google/callback", authController.googleCallback);

/**
 * @openapi
 * /api/auth/github:
 *   get:
 *     summary: Start GitHub OAuth sign-in
 *     tags: [Auth]
 */
router.get("/github", authController.githubStart);
router.get("/github/callback", authController.githubCallback);

/**
 * @openapi
 * /api/auth/exchange:
 *   post:
 *     summary: Exchange a one-time OAuth code (from the callback redirect) for real tokens
 *     tags: [Auth]
 */
router.post("/exchange", exchangeLimiter, authController.exchangeOAuthCode);

export default router;
