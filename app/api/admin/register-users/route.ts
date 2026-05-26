import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import ApprovedStudent from "@/models/ApprovedStudent";

const PREFIX = "CU(Hinthada)";

async function checkAdmin() {
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "Unauthorized", status: 401 };
  }

  await connectDB();

  const admin = await User.findOne({ email: session.user.email })
    .select("role")
    .lean();

  if (!admin || admin.role !== "admin") {
    return { error: "Forbidden", status: 403 };
  }

  return { ok: true };
}

export async function GET() {
  try {
    const adminCheck = await checkAdmin();

    if (!adminCheck.ok) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status }
      );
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
    const adminCheck = await checkAdmin();

    if (!adminCheck.ok) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const body = await req.json();

    // Excel bulk import
    if (Array.isArray(body.students)) {
      const rows = body.students;

      let added = 0;
      let skipped = 0;

      for (const row of rows) {
        const number = String(row.number || row.studentNumber || "").trim();
        const name = String(row.name || "").trim();

        if (!number || !name) {
          skipped++;
          continue;
        }

        const studentId = `${PREFIX} ${number}`;

        const exists = await ApprovedStudent.findOne({ studentId });

        if (exists) {
          skipped++;
          continue;
        }

        await ApprovedStudent.create({
          prefix: PREFIX,
          studentId,
          name,
        });

        added++;
      }

      return NextResponse.json({
        success: true,
        message: `${added} added, ${skipped} skipped.`,
        added,
        skipped,
      });
    }

    // Single add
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