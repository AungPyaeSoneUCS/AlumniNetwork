// file: app/api/register/check-approved/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";

const CheckApprovedSchema = z.object({
  name: z.string().min(2, "Name is required"),
  fatherName: z.string().min(2, "Father Name is required"),
  rollNumber: z.string().min(1, "Roll Number is required"),
  nrc: z.string().min(5, "NRC is required"),
  graduatedYear: z.coerce
    .number()
    .min(1900, "Invalid graduated year")
    .max(2100, "Invalid graduated year"),
  lang: z.enum(["en", "mm"]).optional(),
});

type Lang = "en" | "mm";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function message(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = CheckApprovedSchema.safeParse(body);

    const lang: Lang = body?.lang === "mm" ? "mm" : "en";

    if (!parsed.success) {
      return NextResponse.json(
        {
          approved: false,
          message: parsed.error.issues[0]?.message || "Invalid input.",
        },
        { status: 400 },
      );
    }

    const name = normalizeText(parsed.data.name);
    const fatherName = normalizeText(parsed.data.fatherName);
    const rollNumber = normalizeText(parsed.data.rollNumber);
    const nrc = normalizeText(parsed.data.nrc);
    const graduatedYear = parsed.data.graduatedYear;

    const approvedStudent = await ApprovedStudent.findOne({
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
      fatherName: new RegExp(`^${escapeRegex(fatherName)}$`, "i"),
      rollNumber: new RegExp(`^${escapeRegex(rollNumber)}$`, "i"),
      nrc,
      graduatedYear,
      approved: true,
    }).lean();

    if (!approvedStudent) {
      return NextResponse.json({
        approved: false,
        message: message(
          lang,
          "Not approved. Name, Father Name, Roll Number, NRC and Graduated Year do not match admin data.",
          "အတည်ပြုမထားပါ။ Name, Father Name, Roll Number, NRC နှင့် Graduated Year သည် Admin data နှင့် မကိုက်ညီပါ။",
        ),
      });
    }

    return NextResponse.json({
      approved: true,
      message: message(
        lang,
        "Approved. You can register now.",
        "အတည်ပြုပြီးပါပြီ။ Register လုပ်နိုင်ပါပြီ။",
      ),
      student: {
        id: String(approvedStudent._id),
        name: approvedStudent.name,
        fatherName: approvedStudent.fatherName,
        rollNumber: approvedStudent.rollNumber,
        nrc: approvedStudent.nrc,
        graduatedYear: approvedStudent.graduatedYear,
      },
    });
  } catch (error) {
    console.error("Check approved error:", error);

    return NextResponse.json(
      {
        approved: false,
        message: "Server error.",
      },
      { status: 500 },
    );
  }
}