import { User, type UserDoc } from "@/models/User";
import type { HydratedDocument } from "mongoose";

export const userRepository = {
  async findByEmail(email: string): Promise<HydratedDocument<UserDoc> | null> {
    return User.findOne({ email: email.toLowerCase() });
  },

  async findById(id: string): Promise<HydratedDocument<UserDoc> | null> {
    return User.findById(id);
  },

  async create(data: {
    email: string;
    passwordHash: string;
    name?: string;
  }): Promise<HydratedDocument<UserDoc>> {
    return User.create(data);
  },

  async setRefreshTokenHash(userId: string, hash: string | null): Promise<void> {
    await User.updateOne({ _id: userId }, { refreshTokenHash: hash });
  },

  async setVerificationToken(userId: string, token: string, expires: Date): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { emailVerificationToken: token, emailVerificationExpires: expires }
    );
  },

  async findByVerificationToken(token: string): Promise<HydratedDocument<UserDoc> | null> {
    return User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    });
  },

  async markEmailVerified(userId: string): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { emailVerified: true, emailVerificationToken: null, emailVerificationExpires: null }
    );
  },

  async setPasswordResetToken(userId: string, token: string, expires: Date): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { passwordResetToken: token, passwordResetExpires: expires }
    );
  },

  async findByPasswordResetToken(token: string): Promise<HydratedDocument<UserDoc> | null> {
    return User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });
  },

  async resetPassword(userId: string, passwordHash: string): Promise<void> {
    await User.updateOne(
      { _id: userId },
      {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
        refreshTokenHash: null, // force re-login on all devices after a reset
      }
    );
  },

  async findByOAuthId(provider: "googleId" | "githubId", id: string): Promise<HydratedDocument<UserDoc> | null> {
    return User.findOne({ [`oauth.${provider}`]: id });
  },

  async createOAuthUser(data: {
    email: string;
    name?: string;
    provider: "googleId" | "githubId";
    providerId: string;
  }): Promise<HydratedDocument<UserDoc>> {
    return User.create({
      email: data.email,
      name: data.name,
      emailVerified: true, // trusted from the OAuth provider
      oauth: { [data.provider]: data.providerId },
    });
  },

  async linkOAuthId(
    userId: string,
    provider: "googleId" | "githubId",
    providerId: string
  ): Promise<void> {
    await User.updateOne({ _id: userId }, { [`oauth.${provider}`]: providerId });
  },

  async deductCredit(userId: string): Promise<boolean> {
    // Atomic: only decrements if the user currently has at least 1 credit,
    // so concurrent scan submissions can't drive the balance negative.
    const result = await User.updateOne(
      { _id: userId, credits: { $gte: 1 } },
      { $inc: { credits: -1 } }
    );
    return result.modifiedCount === 1;
  },

  async getCredits(userId: string): Promise<number | null> {
    const user = await User.findById(userId).select("credits");
    return user?.credits ?? null;
  },

  /**
   * Resets credits to the given plan amount for every user whose last
   * refresh was in a strictly earlier calendar month than `now`. Returns the
   * number of users refreshed. Safe to call more often than monthly — users
   * already refreshed this month are simply skipped.
   */
  async refreshMonthlyCredits(planAmount: number, now: Date): Promise<number> {
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const result = await User.updateMany(
      { lastCreditRefresh: { $lt: startOfThisMonth } },
      { credits: planAmount, lastCreditRefresh: now }
    );
    return result.modifiedCount;
  },
};
