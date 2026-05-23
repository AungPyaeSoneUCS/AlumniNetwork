// file: models/Post.ts

import mongoose, { Schema, models, model } from "mongoose";

const PostSchema = new Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    category: {
      type: String,
      enum: [
        "General",
        "Job",
        "Event",
        "Announcement",
        "Question",
      ],
      default: "General",
      index: true,
    },

    image: {
      type: String,
      default: "",
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },

    isEdited: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

PostSchema.index({
  content: "text",
  category: "text",
});

export type IPost = mongoose.InferSchemaType<typeof PostSchema> & {
  _id: mongoose.Types.ObjectId;
};

export default models.Post || model("Post", PostSchema);