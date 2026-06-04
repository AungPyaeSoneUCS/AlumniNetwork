// file: app/api/register/check-approved/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import ApprovedStudent from "@/models/ApprovedStudent";
import User from "@/models/User";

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
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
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

function normalizeEmail(value: unknown) {
  return String(value || "").trim().toLowerCase();
}

function message(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

function getRequiredMessage(lang: Lang) {
  return message(
    lang,
    "Please fill Name, Father Name, Roll Number, NRC and Graduated Year.",
    "Name, Father Name, Roll Number, NRC နှင့် Graduated Year ဖြည့်ပါ။",
  );
}

function getMismatchMessage(lang: Lang) {
  return message(
    lang,
    "Not approved. Register data and admin approved data do not match.",
    "အတည်ပြုမထားပါ။ Register data နှင့် Admin approved data မကိုက်ညီပါ။",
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
          emailAvailable: false,
          message: parsed.error.issues[0]?.message || getRequiredMessage(lang),
        },
        { status: 400 },
      );
    }

    const inputName = cleanValue(parsed.data.name);
    const inputFatherName = cleanValue(parsed.data.fatherName);
    const inputRollNumber = cleanValue(parsed.data.rollNumber);
    const inputNrc = cleanValue(parsed.data.nrc);
    const inputGraduatedYear = parsed.data.graduatedYear;
    const inputEmail = normalizeEmail(parsed.data.email);

    const approvedStudent = await ApprovedStudent.findOne({
      nrc: inputNrc,
      graduatedYear: inputGraduatedYear,
      approved: true,
    }).lean();

    if (!approvedStudent) {
      return NextResponse.json({
        approved: false,
        emailAvailable: false,
        message: getMismatchMessage(lang),
        mismatch: {
          name: false,
          fatherName: false,
          rollNumber: false,
          nrc: true,
          graduatedYear: true,
        },
      });
    }

    const isNameMatched =
      looseValue(approvedStudent.name) === looseValue(inputName);
    const isFatherNameMatched =
      looseValue(approvedStudent.fatherName) === looseValue(inputFatherName);
    const isRollNumberMatched =
      looseValue(approvedStudent.rollNumber) === looseValue(inputRollNumber);

    if (!isNameMatched || !isFatherNameMatched || !isRollNumberMatched) {
      return NextResponse.json({
        approved: false,
        emailAvailable: false,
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

    const nrcUser = await User.findOne({ nrc: inputNrc })
      .select("_id nrc email")
      .lean();

    if (nrcUser) {
      return NextResponse.json({
        approved: false,
        emailAvailable: false,
        message: message(
          lang,
          "This approved register data is already registered with an account.",
          "ဤ approved register data ဖြင့် account ပြုလုပ်ပြီးသား ဖြစ်ပါသည်။",
        ),
        duplicate: {
          email: false,
          nrc: true,
        },
      });
    }

    if (inputEmail) {
      const emailUser = await User.findOne({ email: inputEmail })
        .select("_id email")
        .lean();

      if (emailUser) {
        return NextResponse.json({
          approved: true,
          emailAvailable: false,
          message: message(
            lang,
            "Approved data matched, but this email is already registered.",
            "Approved data ကိုက်ညီပါသည်။ သို့သော် ဤ Email သည် register လုပ်ပြီးသား ဖြစ်ပါသည်။",
          ),
          duplicate: {
            email: true,
            nrc: false,
          },
          student: {
            id: String(approvedStudent._id),
            name: approvedStudent.name,
            fatherName: approvedStudent.fatherName,
            rollNumber: approvedStudent.rollNumber,
            nrc: approvedStudent.nrc,
            graduatedYear: approvedStudent.graduatedYear,
          },
        });
      }
    }

    return NextResponse.json({
      approved: true,
      emailAvailable: true,
      message: message(
        lang,
        "Approved. Register data matches admin approved data.",
        "အတည်ပြုပြီးပါပြီ။ Register data သည် Admin approved data နှင့် ကိုက်ညီပါသည်။",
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
        emailAvailable: false,
        message: "Server error.",
      },
      { status: 500 },
    );
  }
}