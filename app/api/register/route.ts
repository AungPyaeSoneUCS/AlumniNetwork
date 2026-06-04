// file: app/api/register/route.ts

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { sendMail } from "@/lib/mail";
import { otpTemplate } from "@/lib/emailTemplates";

import User from "@/models/User";
import Otp from "@/models/Otp";
import ApprovedStudent from "@/models/ApprovedStudent";

type Lang = "en" | "mm";

const RegisterSchema = z.object({
  name: z.string().min(1),
  fatherName: z.string().min(1),
  rollNumber: z.string().min(1),
  nrc: z.string().min(5),
  graduatedYear: z.coerce.number().min(1900).max(2100),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[a-z]/)
    .regex(/[A-Z]/)
    .regex(/[0-9]/)
    .regex(/[^A-Za-z0-9]/),
  lang: z.enum(["en", "mm"]).optional(),
});

function loose(value: unknown) {
  return String(value || "").toLowerCase().replace(/\s+/g, "").trim();
}

function clean(value: unknown) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function msg(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const lang: Lang = body?.lang === "mm" ? "mm" : "en";
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "Invalid input. Check email and password strength.",
            "အချက်အလက်မှားနေသည်။ Email နှင့် Password ကိုစစ်ပါ။",
          ),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const input = parsed.data;
    const email = input.email.trim().toLowerCase();
    const nrc = clean(input.nrc);

    const existingUser = await User.findOne({
      $or: [{ email }, { nrc }],
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "Email or NRC already registered.",
            "ဤ Email သို့မဟုတ် NRC သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။",
          ),
        },
        { status: 409 },
      );
    }

    const approvedStudent = await ApprovedStudent.findOne({
      nrc,
      graduatedYear: input.graduatedYear,
      approved: true,
    }).lean();

    const matched =
      approvedStudent &&
      loose(approvedStudent.name) === loose(input.name) &&
      loose(approvedStudent.fatherName) === loose(input.fatherName) &&
      loose(approvedStudent.rollNumber) === loose(input.rollNumber);

    if (!matched || !approvedStudent) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "Cannot register. Your information is not approved by admin.",
            "Register လုပ်၍မရပါ။ သင့်အချက်အလက်များသည် Admin data နှင့် မကိုက်ညီပါ။",
          ),
        },
        { status: 400 },
      );
    }

    await Otp.deleteMany({ email, purpose: "register" });

    const otp = generateOtp();
    const hashedPassword = await bcrypt.hash(input.password, 12);

    await Otp.create({
      name: clean(approvedStudent.name),
      fatherName: clean(approvedStudent.fatherName),
      rollNumber: clean(approvedStudent.rollNumber),
      nrc: clean(approvedStudent.nrc),
      graduatedYear: approvedStudent.graduatedYear,
      email,
      password: hashedPassword,
      otp,
      purpose: "register",
      lang,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendMail({
      to: email,
      subject:
        lang === "mm"
          ? "Alumni Network OTP အတည်ပြုကုဒ်"
          : "Verify your Alumni Network email",
      html: otpTemplate({
        name: approvedStudent.name,
        otp,
        lang,
        title: lang === "mm" ? "Email အတည်ပြုခြင်း" : "Email Verification",
      }),
    });

    return NextResponse.json({
      success: true,
      email,
      message: msg(
        lang,
        "OTP sent to your email.",
        "OTP ကို သင့် Email သို့ ပို့ပြီးပါပြီ။",
      ),
    });
  } catch (error) {
    console.error("Register OTP send error:", error);

    return NextResponse.json(
      { error: "Failed to send OTP." },
      { status: 500 },
    );
  }
}