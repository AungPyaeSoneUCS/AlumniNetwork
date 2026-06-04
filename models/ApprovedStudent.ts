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

ApprovedStudentSchema.index({ nrc: 1 }, { unique: true });
ApprovedStudentSchema.index({ rollNumber: 1 });
ApprovedStudentSchema.index({ graduatedYear: -1 });

if (mongoose.models.ApprovedStudent) {
  delete mongoose.models.ApprovedStudent;
}

export default mongoose.model("ApprovedStudent", ApprovedStudentSchema);