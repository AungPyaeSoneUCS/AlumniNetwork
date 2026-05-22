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

const ExperienceSchema = new Schema(
  {
    company: { type: String, default: "" },
    position: { type: String, default: "" },
    employmentType: { type: String, default: "" },
    location: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const ProjectSchema = new Schema(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    link: { type: String, default: "" },
    github: { type: String, default: "" },
    technologies: { type: [String], default: [] },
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
      default: null,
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

    experiences: {
      type: [ExperienceSchema],
      default: [],
    },

    skills: {
      type: [String],
      default: [],
    },

    projects: {
      type: [ProjectSchema],
      default: [],
    },

    socialLinks: {
      type: SocialLinksSchema,
      default: () => ({}),
    },

    isProfilePublic: {
      type: Boolean,
      default: true,
    },

    profileVisibility: {
      type: String,
      enum: ["public"],
      default: "public",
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