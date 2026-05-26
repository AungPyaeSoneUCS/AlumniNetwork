import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";

const PREFIX = "CU(Hinthada)";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    const number = String(body.number || "").trim();
    const name = String(body.name || "").trim();

    if (!number || !name) {
      return NextResponse.json({
        approved: false,
        studentId: `${PREFIX} ${number || "----"}`,
        message: "Enter student number and name.",
      });
    }

    const studentId = `${PREFIX} ${number}`;

    const approvedStudent = await ApprovedStudent.findOne({
      studentId,
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    }).lean();

    if (!approvedStudent) {
      return NextResponse.json({
        approved: false,
        studentId,
        message:
          "Not approved. Your name and university register number do not match admin data.",
      });
    }

    return NextResponse.json({
      approved: true,
      studentId,
      message: "Approved. You can register now.",
    });
  } catch {
    return NextResponse.json(
      {
        approved: false,
        message: "Server error.",
      },
      { status: 500 }
    );
  }
}