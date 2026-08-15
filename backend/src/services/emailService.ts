import nodemailer from "nodemailer";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";

const smtpConfigured = Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

/**
 * Sends real email via SMTP when SMTP_HOST/PORT/USER/PASS are set in the
 * environment. Otherwise falls back to logging the message to the console,
 * so the verification/reset/OAuth flows still work end-to-end in dev without
 * any provider configured — copy the link from the server logs to test.
 *
 * To use a provider's API instead of SMTP (e.g. Resend, Postmark's API),
 * swap the body of `send` below; every caller in the app goes through this
 * one module.
 */
export const emailService = {
  async send(to: string, subject: string, body: string): Promise<void> {
    if (transporter) {
      try {
        await transporter.sendMail({ from: env.SMTP_FROM, to, subject, text: body });
        logger.info({ to, subject }, "Email sent via SMTP");
        return;
      } catch (err) {
        logger.error({ err, to, subject }, "SMTP send failed, falling back to console log");
      }
    }

    logger.info({ to, subject }, "📧 Email (stub — SMTP not configured, not actually sent)");
    // eslint-disable-next-line no-console
    console.log(`\n--- Email to ${to} ---\nSubject: ${subject}\n\n${body}\n----------------------\n`);
  },

  async sendVerificationEmail(to: string, verifyUrl: string): Promise<void> {
    await this.send(
      to,
      "Verify your REAI email address",
      `Click to verify your email: ${verifyUrl}\n\nThis link expires in 24 hours.`
    );
  },

  async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    await this.send(
      to,
      "Reset your REAI password",
      `Click to reset your password: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`
    );
  },
};
