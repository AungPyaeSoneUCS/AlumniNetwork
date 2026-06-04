// file: app/api/register/route.ts

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import ApprovedStudent from "@/models/ApprovedStudent";

type Lang = "en" | "mm";

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  fatherName: z.string().min(2, "Father Name is required"),
  rollNumber: z.string().min(1, "Roll Number is required"),
  nrc: z.string().min(5, "NRC is required"),
  graduatedYear: z.coerce
    .number()
    .min(1900, "Invalid graduated year")
    .max(2100, "Invalid graduated year"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  lang: z.enum(["en", "mm"]).optional(),
});

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function errorText(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid input",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const lang: Lang = parsed.data.lang === "mm" ? "mm" : "en";

    const name = normalizeText(parsed.data.name);
    const fatherName = normalizeText(parsed.data.fatherName);
    const rollNumber = normalizeText(parsed.data.rollNumber);
    const nrc = normalizeText(parsed.data.nrc);
    const graduatedYear = parsed.data.graduatedYear;
    const email = normalizeEmail(parsed.data.email);
    const password = parsed.data.password;

    const approvedStudent = await ApprovedStudent.findOne({
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
      fatherName: new RegExp(`^${escapeRegex(fatherName)}$`, "i"),
      rollNumber: new RegExp(`^${escapeRegex(rollNumber)}$`, "i"),
      nrc,
      graduatedYear,
      approved: true,
    }).lean();

    if (!approvedStudent) {
      return NextResponse.json(
        {
          error: errorText(
            lang,
            "Cannot register. Your Name, Father Name, Roll Number, NRC and Graduated Year are not approved by admin.",
            "Register လုပ်၍မရပါ။ Name, Father Name, Roll Number, NRC နှင့် Graduated Year သည် Admin အတည်ပြုထားသော data နှင့် မကိုက်ညီပါ။",
          ),
        },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { nrc }],
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: errorText(
            lang,
            "Email or NRC already registered.",
            "ဤ Email သို့မဟုတ် NRC သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။",
          ),
        },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      fatherName,
      rollNumber,
      nrc,
      graduatedYear,
      email,
      password: hashedPassword,
      role: "user",
      approved: true,
      isVerified: true,
    });

    return NextResponse.json({
      success: true,
      approved: true,
      message: errorText(
        lang,
        "Registration successful.",
        "Register အောင်မြင်ပါသည်။",
      ),
      user: {
        id: user._id,
        name: user.name,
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