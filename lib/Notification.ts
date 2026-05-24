import mongoose, { Schema, models, model } from "mongoose";

const NotificationSchema = new Schema(
  {
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["message"], default: "message" },
    title: { type: String, default: "" },
    body: { type: String, default: "" },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export default models.Notification || model("Notification", NotificationSchema);