// file: app/api/register/route.ts

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import ApprovedStudent from "@/models/ApprovedStudent";

type Lang = "en" | "mm";

const RegisterSchema = z.object({
  name: z.string().min(1, "Name is required"),
  fatherName: z.string().min(1, "Father Name is required"),
  rollNumber: z.string().min(1, "Roll Number is required"),
  nrc: z.string().min(5, "NRC is required"),
  graduatedYear: z.coerce
    .number()
    .min(1900, "Invalid graduated year")
    .max(2100, "Invalid graduated year"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must include lowercase letter")
    .regex(/[A-Z]/, "Password must include uppercase letter")
    .regex(/[0-9]/, "Password must include number")
    .regex(/[^A-Za-z0-9]/, "Password must include symbol"),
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

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function message(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

function getApprovalMismatchMessage(lang: Lang) {
  return message(
    lang,
    "Cannot register. Your Name, Father Name, Roll Number, NRC and Graduated Year are not approved by admin.",
    "Register လုပ်၍မရပါ။ Name, Father Name, Roll Number, NRC နှင့် Graduated Year သည် Admin အတည်ပြုထားသော data နှင့် မကိုက်ညီပါ။",
  );
}

function getDuplicateMessage(lang: Lang) {
  return message(
    lang,
    "Email or NRC already registered.",
    "ဤ Email သို့မဟုတ် NRC သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။",
  );
}

function getValidationMessage(lang: Lang, fallback?: string) {
  return message(
    lang,
    fallback || "Invalid input. Check email format and password strength.",
    "အချက်အလက်မှားနေသည်။ Email format နှင့် Password strength ကိုစစ်ပါ။",
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const lang: Lang = body?.lang === "mm" ? "mm" : "en";

    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: getValidationMessage(
            lang,
            parsed.error.issues[0]?.message || "Invalid input.",
          ),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const input = parsed.data;

    const inputName = cleanValue(input.name);
    const inputFatherName = cleanValue(input.fatherName);
    const inputRollNumber = cleanValue(input.rollNumber);
    const inputNrc = cleanValue(input.nrc);
    const inputGraduatedYear = input.graduatedYear;
    const email = normalizeEmail(input.email);
    const password = input.password;

    /*
      NRC + Graduated Year are checked exactly.
      Name, Father Name and Roll Number are checked loosely:
      AungPyaeSone = Aung Pyae Sone = A u n g P y a e S o n e = aungpyaesone
      U Soe  Thaung = u soe thaung
    */
    const approvedStudent = await ApprovedStudent.findOne({
      nrc: inputNrc,
      graduatedYear: inputGraduatedYear,
      approved: true,
    }).lean();

    const matched =
      approvedStudent &&
      looseValue(approvedStudent.name) === looseValue(inputName) &&
      looseValue(approvedStudent.fatherName) === looseValue(inputFatherName) &&
      looseValue(approvedStudent.rollNumber) === looseValue(inputRollNumber);

    if (!matched || !approvedStudent) {
      return NextResponse.json(
        {
          error: getApprovalMismatchMessage(lang),
        },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { nrc: inputNrc }],
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: getDuplicateMessage(lang),
        },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanValue(approvedStudent.name),
      fatherName: cleanValue(approvedStudent.fatherName),
      rollNumber: cleanValue(approvedStudent.rollNumber),
      nrc: cleanValue(approvedStudent.nrc),
      graduatedYear: approvedStudent.graduatedYear,
      email,
      password: hashedPassword,
      role: "user",
      approved: true,
      isVerified: true,
    });

    return NextResponse.json({
      success: true,
      approved: true,
      message: message(
        lang,
        "Registration successful.",
        "Register အောင်မြင်ပါသည်။",
      ),
      user: {
        id: String(user._id),
        name: user.name,
        fatherName: user.fatherName,
        rollNumber: user.rollNumber,
        nrc: user.nrc,
        email: user.email,
        role: user.role,
        graduatedYear: user.graduatedYear,
      },
    });
  } catch (error: any) {
    console.error("Register error:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        {
          error: "Email or NRC already registered.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        error: "Registration failed.",
      },
      { status: 500 },
    );
  }
}