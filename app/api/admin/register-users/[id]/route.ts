// file: app/api/admin/register-users/[id]/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";
import User from "@/models/User";

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

type AdminCheckResult =
  | { ok: true }
  | { ok?: false; error: string; status: number };

async function checkAdmin(): Promise<AdminCheckResult> {
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "Unauthorized", status: 401 };
  }

  await connectDB();

  const admin = await User.findOne({ email: session.user.email })
    .select("role")
    .lean();

  if (!admin || admin.role !== "admin") {
    return { error: "Admin access only.", status: 403 };
  }

  return { ok: true };
}

export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    const adminCheck = await checkAdmin();

    if (!adminCheck.ok) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status },
      );
    }

    const { id } = await Promise.resolve(params);

    if (!id) {
      return NextResponse.json(
        { error: "Register data ID is required." },
        { status: 400 },
      );
    }

    const student = await ApprovedStudent.findByIdAndUpdate(
      id,
      { approved: true },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!student) {
      return NextResponse.json(
        { error: "Register data not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Register data approved.",
      student,
    });
  } catch (error) {
    console.error("Approve register data error:", error);

    return NextResponse.json(
      { error: "Failed to approve register data." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const adminCheck = await checkAdmin();

    if (!adminCheck.ok) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status },
      );
    }

    const { id } = await Promise.resolve(params);

    if (!id) {
      return NextResponse.json(
        { error: "Register data ID is required." },
        { status: 400 },
      );
    }

    const student = await ApprovedStudent.findByIdAndDelete(id);

    if (!student) {
      return NextResponse.json(
        { error: "Register data not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Register data deleted.",
    });
  } catch (error) {
    console.error("Delete register data error:", error);

    return NextResponse.json(
      { error: "Failed to delete register data." },
      { status: 500 },
    );
  }
}