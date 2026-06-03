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
      unique: true,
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

export default mongoose.models.ApprovedStudent ||
  mongoose.model("ApprovedStudent", ApprovedStudentSchema);