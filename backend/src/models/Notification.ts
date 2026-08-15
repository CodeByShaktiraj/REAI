import { Schema, model, type InferSchemaType } from "mongoose";

const notificationSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["scan_completed", "scan_failed", "credits_low"],
      required: true,
    },
    message: { type: String, required: true },
    scan: { type: Schema.Types.ObjectId, ref: "Scan", default: null },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export type NotificationDoc = InferSchemaType<typeof notificationSchema>;
export const Notification = model("Notification", notificationSchema);
