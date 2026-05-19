// file: models/Connection.ts

import mongoose, { Schema, models, model } from "mongoose";

const ConnectionSchema = new Schema(
  {
    requester: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

ConnectionSchema.index(
  { requester: 1, recipient: 1 },
  { unique: true }
);

export default models.Connection ||
  model("Connection", ConnectionSchema);