import { Schema, model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: false, default: null },
    name: { type: String, trim: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, default: null, index: true, sparse: true },
    emailVerificationExpires: { type: Date, default: null },
    passwordResetToken: { type: String, default: null, index: true, sparse: true },
    passwordResetExpires: { type: Date, default: null },
    oauth: {
      googleId: { type: String, default: null },
      githubId: { type: String, default: null },
    },
    credits: { type: Number, default: 50 },
    lastCreditRefresh: { type: Date, default: Date.now },
    refreshTokenHash: { type: String, default: null },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = model("User", userSchema);
