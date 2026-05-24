// file: app/api/messages/send/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { pusherServer } from "@/lib/pusher";

import User from "@/models/User";
import Message from "@/models/Message";

function getConversationId(userA: string, userB: string) {
  return [userA, userB].sort().join("-");
}

function cleanMessage(message: any) {
  return {
    _id: String(message._id),
    text: message.text || "",
    seen: Boolean(message.seen),
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,

    sender: {
      _id: String(message.sender?._id || ""),
      name: message.sender?.name || "Unknown Alumni",
      email: message.sender?.email || "",
      image: message.sender?.image || "",
      department: message.sender?.department || "",
      graduatedYear: message.sender?.graduatedYear || null,
    },

    receiver: {
      _id: String(message.receiver?._id || ""),
      name: message.receiver?.name || "Unknown Alumni",
      email: message.receiver?.email || "",
      image: message.receiver?.image || "",
      department: message.receiver?.department || "",
      graduatedYear: message.receiver?.graduatedYear || null,
    },
  };
}

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const receiverId = String(body.receiverId || "").trim();
    const text = String(body.text || "").trim();

    if (!receiverId || !text) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await connectDB();

    const currentUser: any = await User.findOne({
      email: session.user.email,
    }).select("_id name email image department graduatedYear");

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (String(currentUser._id) === receiverId) {
      return NextResponse.json(
        { error: "You cannot message yourself" },
        { status: 400 }
      );
    }

    const receiver = await User.findById(receiverId).select("_id");

    if (!receiver) {
      return NextResponse.json({ error: "Receiver not found" }, { status: 404 });
    }

    const createdMessage = await Message.create({
      sender: currentUser._id,
      receiver: receiverId,
      text,
    });

    const populatedMessage = await Message.findById(createdMessage._id)
      .populate("sender", "name email image department graduatedYear")
      .populate("receiver", "name email image department graduatedYear")
      .lean();

    const message = cleanMessage(populatedMessage);

    const conversationId = getConversationId(
      String(currentUser._id),
      receiverId
    );

    await pusherServer.trigger(
      `chat-${conversationId}`,
      "new-message",
      message
    );

    return NextResponse.json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}