// file: models/Post.ts

import mongoose, { Schema, models, model } from "mongoose";

const CommentSchema = new Schema(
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
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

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
      enum: ["General", "Job", "Event", "Announcement", "Question"],
      default: "General",
      index: true,
    },

    image: {
      type: String,
      default: "",
    },

    likes: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },

    comments: {
      type: [CommentSchema],
      default: [],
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