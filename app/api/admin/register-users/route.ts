// file: app/api/admin/register-users/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import ApprovedStudent from "@/models/ApprovedStudent";

const PREFIX = "CU(Hinthada)";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const admin = await User.findOne({ email: session.user.email })
      .select("role")
      .lean();

    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const students = await ApprovedStudent.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ students });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const admin = await User.findOne({ email: session.user.email })
      .select("role")
      .lean();

    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const number = String(body.number || "").trim();
    const name = String(body.name || "").trim();

    if (!number || !name) {
      return NextResponse.json(
        { error: "Student number and name are required." },
        { status: 400 }
      );
    }

    const studentId = `${PREFIX} ${number}`;

    const exists = await ApprovedStudent.findOne({ studentId });

    if (exists) {
      return NextResponse.json(
        { error: "This student ID already exists." },
        { status: 400 }
      );
    }

    const student = await ApprovedStudent.create({
      prefix: PREFIX,
      studentId,
      name,
    });

    return NextResponse.json({
      success: true,
      message: "Register user data added successfully.",
      student,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}