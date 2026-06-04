// file: models/Otp.ts

import { Schema, model, models } from "mongoose";

const OtpSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      trim: true,
    },

    rollNumber: {
      type: String,
      trim: true,
    },

    nrc: {
      type: String,
      trim: true,
    },

    graduatedYear: {
      type: Number,
    },

    password: {
      type: String,
      required: true,
    },

    otp: {
      type: String,
      required: true,
    },

    purpose: {
      type: String,
      enum: ["register", "forgot-password"],
      required: true,
    },

    lang: {
      type: String,
      enum: ["en", "mm"],
      default: "en",
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
  },
);

export default models.Otp || model("Otp", OtpSchema);