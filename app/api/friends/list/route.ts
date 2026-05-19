// file: app/api/friends/list/route.ts
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

export async function GET() {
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

    const incomingRequests = await FriendRequest.find({
      receiver: currentUser._id,
      status: "pending",
    })
      .populate("sender", "name email image department batch graduatedYear")
      .sort({ createdAt: -1 })
      .lean();

    const sentRequests = await FriendRequest.find({
      sender: currentUser._id,
      status: "pending",
    })
      .populate("receiver", "name email image department batch graduatedYear")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      incomingRequests: incomingRequests.map((request: any) => ({
        _id: request._id.toString(),
        sender: request.sender
          ? {
              ...request.sender,
              _id: request.sender._id.toString(),
            }
          : null,
      })),

      sentRequests: sentRequests.map((request: any) => ({
        _id: request._id.toString(),
        receiver: request.receiver
          ? {
              ...request.receiver,
              _id: request.receiver._id.toString(),
            }
          : null,
      })),
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to load friend requests" },
      { status: 500 }
    );
  }
}