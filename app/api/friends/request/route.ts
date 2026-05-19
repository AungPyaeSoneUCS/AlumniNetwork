import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { receiverId } = await req.json();

    if (!receiverId) {
      return NextResponse.json(
        { error: "Receiver ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const sender = await User.findOne({
      email: session.user.email,
    });

    if (!sender) {
      return NextResponse.json(
        { error: "Sender not found" },
        { status: 404 }
      );
    }

    if (String(sender._id) === String(receiverId)) {
      return NextResponse.json(
        { error: "You cannot send request to yourself" },
        { status: 400 }
      );
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return NextResponse.json(
        { error: "Receiver not found" },
        { status: 404 }
      );
    }

    const existing = await FriendRequest.findOne({
      $or: [
        {
          sender: sender._id,
          receiver: receiver._id,
        },
        {
          sender: receiver._id,
          receiver: sender._id,
        },
      ],
    });

    if (existing) {
      return NextResponse.json(
        {
          error: "Friend request already exists",
          status: existing.status,
        },
        { status: 409 }
      );
    }

    const request = await FriendRequest.create({
      sender: sender._id,
      receiver: receiver._id,
      status: "pending",
    });

    return NextResponse.json(
      {
        message: "Friend request sent",
        request,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "Friend request already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}