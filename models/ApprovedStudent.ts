// file: models/ApprovedStudent.ts

import mongoose from "mongoose";

const ApprovedStudentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      required: true,
      trim: true,
    },

    rollNumber: {
      type: String,
      required: true,
      trim: true,
    },

    nrc: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    graduatedYear: {
      type: Number,
      required: true,
      min: 1900,
      max: 2100,
    },

    approved: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

ApprovedStudentSchema.index(
  { rollNumber: 1, graduatedYear: 1 },
  { unique: true },
);

// Force Next.js dev server to use updated schema
if (mongoose.models.ApprovedStudent) {
  delete mongoose.models.ApprovedStudent;
}

export default mongoose.model("ApprovedStudent", ApprovedStudentSchema);