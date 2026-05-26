// file: models/ApprovedStudent.ts

import mongoose from "mongoose";

const ApprovedStudentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    prefix: {
      type: String,
      default: "CU(Hinthada)",
    },
  },
  { timestamps: true }
);

export default mongoose.models.ApprovedStudent ||
  mongoose.model("ApprovedStudent", ApprovedStudentSchema);