// file: app/api/register/check-approved/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";

type Lang = "en" | "mm";

const CheckApprovedSchema = z.object({
  name: z.string().min(1, "Name is required"),
  fatherName: z.string().min(1, "Father Name is required"),
  rollNumber: z.string().min(1, "Roll Number is required"),
  nrc: z.string().min(5, "NRC is required"),
  graduatedYear: z.coerce
    .number()
    .min(1900, "Invalid graduated year")
    .max(2100, "Invalid graduated year"),
  lang: z.enum(["en", "mm"]).optional(),
});

function looseValue(value: unknown) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .trim();
}

function cleanValue(value: unknown) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function message(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

function getMismatchMessage(lang: Lang) {
  return message(
    lang,
    "Not approved. Name, Father Name, Roll Number, NRC and Graduated Year do not match admin data.",
    "အတည်ပြုမထားပါ။ Name, Father Name, Roll Number, NRC နှင့် Graduated Year သည် Admin data နှင့် မကိုက်ညီပါ။",
  );
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const lang: Lang = body?.lang === "mm" ? "mm" : "en";

    const parsed = CheckApprovedSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          approved: false,
          message:
            parsed.error.issues[0]?.message ||
            message(
              lang,
              "Please fill Name, Father Name, Roll Number, NRC and Graduated Year.",
              "Name, Father Name, Roll Number, NRC နှင့် Graduated Year ဖြည့်ပါ။",
            ),
        },
        { status: 400 },
      );
    }

    const inputName = cleanValue(parsed.data.name);
    const inputFatherName = cleanValue(parsed.data.fatherName);
    const inputRollNumber = cleanValue(parsed.data.rollNumber);
    const inputNrc = cleanValue(parsed.data.nrc);
    const inputGraduatedYear = parsed.data.graduatedYear;

    /*
      NRC is unique and exact.
      Name, Father Name and Roll Number are compared loosely:
      AungPyaeSone = Aung Pyae Sone = A u n g P y a e S o n e = aungpyaesone
      U Soe  Thaung = u soe thaung
    */
    const approvedStudent = await ApprovedStudent.findOne({
      nrc: inputNrc,
      graduatedYear: inputGraduatedYear,
      approved: true,
    }).lean();

    if (!approvedStudent) {
      return NextResponse.json({
        approved: false,
        message: getMismatchMessage(lang),
      });
    }

    const isNameMatched = looseValue(approvedStudent.name) === looseValue(inputName);
    const isFatherNameMatched =
      looseValue(approvedStudent.fatherName) === looseValue(inputFatherName);
    const isRollNumberMatched =
      looseValue(approvedStudent.rollNumber) === looseValue(inputRollNumber);

    if (!isNameMatched || !isFatherNameMatched || !isRollNumberMatched) {
      return NextResponse.json({
        approved: false,
        message: getMismatchMessage(lang),
        mismatch: {
          name: !isNameMatched,
          fatherName: !isFatherNameMatched,
          rollNumber: !isRollNumberMatched,
          nrc: false,
          graduatedYear: false,
        },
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