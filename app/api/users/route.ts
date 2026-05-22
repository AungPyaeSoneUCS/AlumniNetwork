// app/api/users/route.ts
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req: Request) {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const currentUser = await User.findOne({
    email: session.user.email,
  }).select("_id");

  if (!currentUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);

  const q = searchParams.get("q") || "";
  const year = searchParams.get("year") || "";
  const major = searchParams.get("major") || "";

  const query: any = {
    _id: { $ne: currentUser._id },
    isProfilePublic: true,
  };

  if (q) {
    query.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { batch: { $regex: q, $options: "i" } },
      { department: { $regex: q, $options: "i" } },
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

  const mapped = users.map((user: any) => ({
    ...user,
    _id: String(user._id),
    connectionStatus: "public",
    requestId: null,
    isProfilePublic: true,
    profileVisibility: "public",
  }));

  return NextResponse.json(mapped);
}