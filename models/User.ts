// file: models/User.ts

import mongoose, { Schema, models, model } from "mongoose";

const SocialLinksSchema = new Schema(
  {
    facebook: { type: String, default: "" },
    telegram: { type: String, default: "" },
    twitter: { type: String, default: "" },
    line: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    website: { type: String, default: "" },
  },
  { _id: false }
);

const ContactSchema = new Schema(
  {
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    telegram: { type: String, default: "" },
    viber: { type: String, default: "" },
    company: { type: String, default: "" },
    position: { type: String, default: "" },
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      select: false,
    },

    image: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
    },

    graduatedYear: {
      type: Number,
    },

    department: {
      type: String,
      default: "",
    },

    batch: {
      type: String,
      default: "",
    },

    contactInfo: {
      type: ContactSchema,
      default: () => ({}),
    },

    personalContact: {
      type: ContactSchema,
      default: () => ({}),
    },

    professionalContact: {
      type: ContactSchema,
      default: () => ({}),
    },

    socialLinks: {
      type: SocialLinksSchema,
      default: () => ({}),
    },

    languagePreference: {
      type: String,
      enum: ["en", "mm"],
      default: "en",
    },

    themePreference: {
      type: String,
      enum: ["light", "dark"],
      default: "light",
    },
  },
  {
    timestamps: true,
  }
);

export type IUser = mongoose.InferSchemaType<typeof UserSchema> & {
  _id: mongoose.Types.ObjectId;
};

export default models.User || model("User", UserSchema);