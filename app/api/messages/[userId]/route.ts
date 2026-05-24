// file: app/api/messages/[userId]/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";
import Message from "@/models/Message";

export async function GET(
  req: Request,
  context: {
    params: {
      userId: string;
    };
  }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const currentUser = await User.findOne({
      email: session.user.email,
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const messages = await Message.find({
      $or: [
        {
          sender: currentUser._id,
          receiver: context.params.userId,
        },
        {
          sender: context.params.userId,
          receiver: currentUser._id,
        },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name image")
      .populate("receiver", "name image");

    return NextResponse.json(messages);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}