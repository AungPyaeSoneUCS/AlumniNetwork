// file: app/api/admin/register-users/[id]/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";
import User from "@/models/User";

async function checkAdmin() {
  const session = await auth();

  if (!session?.user?.email) {
    return false;
  }

  await connectDB();

  const admin = await User.findOne({ email: session.user.email })
    .select("role")
    .lean();

  return Boolean(admin && admin.role === "admin");
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const isAdmin = await checkAdmin();

    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access only." }, { status: 403 });
    }

    const { id } = await Promise.resolve(params);

    const student = await ApprovedStudent.findByIdAndUpdate(
      id,
      { approved: true },
      { new: true }
    );

    if (!student) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Student approved.",
      student,
    });
  } catch (error) {
    console.error("Approve register student error:", error);

    return NextResponse.json(
      { error: "Failed to approve student." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const isAdmin = await checkAdmin();

    if (!isAdmin) {
      return NextResponse.json({ error: "Admin access only." }, { status: 403 });
    }

    const { id } = await Promise.resolve(params);

    const student = await ApprovedStudent.findByIdAndDelete(id);

    if (!student) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Student deleted.",
    });
  } catch (error) {
    console.error("Delete register student error:", error);

    return NextResponse.json(
      { error: "Failed to delete student." },
      { status: 500 }
    );
  }
}