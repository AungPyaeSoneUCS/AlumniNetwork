import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

export async function GET(req: Request) {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const currentUser = await User.findOne({ email: session.user.email });

  if (!currentUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);

  const q = searchParams.get("q") || "";
  const year = searchParams.get("year") || "";
  const major = searchParams.get("major") || "";
  const status = searchParams.get("status") || "";

  const query: any = {
    _id: { $ne: currentUser._id },
  };

  if (q) {
    query.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }

  if (year) {
    query.graduatedYear = Number(year);
  }

  if (major) {
    query.department = major;
  }

  const users = await User.find(query)
    .select("-password")
    .sort({ createdAt: -1 })
    .lean();

  const requests = await FriendRequest.find({
    $or: [{ sender: currentUser._id }, { receiver: currentUser._id }],
  }).lean();

  const mapped = users.map((user: any) => {
    const request: any = requests.find(
      (item: any) =>
        String(item.sender) === String(user._id) ||
        String(item.receiver) === String(user._id)
    );

    let connectionStatus = "none";
    let requestId = null;

    if (request) {
      requestId = String(request._id);

      if (request.status === "accepted") {
        connectionStatus = "connected";
      } else if (String(request.sender) === String(currentUser._id)) {
        connectionStatus = "sent";
      } else {
        connectionStatus = "received";
      }
    }

    return {
      ...user,
      _id: String(user._id),
      connectionStatus,
      requestId,
    };
  });

  const filtered =
    status && status !== "all"
      ? mapped.filter((user) => user.connectionStatus === status)
      : mapped;

  return NextResponse.json(filtered);
}