// file: app/api/register/verify-otp/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Otp from "@/models/Otp";
import ApprovedStudent from "@/models/ApprovedStudent";

type Lang = "en" | "mm";

const VerifySchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

function loose(value: unknown) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .trim();
}

function clean(value: unknown) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

function msg(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid OTP.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const email = parsed.data.email.trim().toLowerCase();
    const otp = parsed.data.otp.trim();

    const record = await Otp.findOne({
      email,
      otp,
      purpose: "register",
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return NextResponse.json(
        {
          error: "Invalid or expired OTP.",
        },
        { status: 400 },
      );
    }

    const lang: Lang = record.lang === "mm" ? "mm" : "en";

    const approvedStudent = await ApprovedStudent.findOne({
      nrc: clean(record.nrc),
      graduatedYear: record.graduatedYear,
      approved: true,
    }).lean();

    const approvedMatched =
      approvedStudent &&
      loose(approvedStudent.name) === loose(record.name) &&
      loose(approvedStudent.fatherName) === loose(record.fatherName) &&
      loose(approvedStudent.rollNumber) === loose(record.rollNumber);

    if (!approvedMatched || !approvedStudent) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "Register data no longer matches admin approved data.",
            "Register data သည် Admin approved data နှင့် မကိုက်ညီတော့ပါ။",
          ),
        },
        { status: 400 },
      );
    }

    const emailUser = await User.findOne({ email }).select("_id email").lean();

    if (emailUser) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "This email is already registered. Please login instead.",
            "ဤ Email သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။ Login ဝင်ပါ။",
          ),
        },
        { status: 409 },
      );
    }

    const nrcUser = await User.findOne({ nrc: clean(record.nrc) })
      .select("_id nrc")
      .lean();

    if (nrcUser) {
      return NextResponse.json(
        {
          error: msg(
            lang,
            "This NRC already has an account. Please login instead.",
            "ဤ NRC ဖြင့် account ပြုလုပ်ပြီးသား ဖြစ်ပါသည်။ Login ဝင်ပါ။",
          ),
        },
        { status: 409 },
      );
    }

    const user = await User.create({
      name: clean(approvedStudent.name),
      fatherName: clean(approvedStudent.fatherName),
      rollNumber: clean(approvedStudent.rollNumber),
      nrc: clean(approvedStudent.nrc),
      graduatedYear: approvedStudent.graduatedYear,
      email,
      password: record.password,

      role: "user",
      approved: true,
      isVerified: true,

      image: "",
      bio: "",
      languagePreference: lang,
      themePreference: "light",

      personalContact: {},
      professionalContact: {},
      socialLinks: {},
    });

    await Otp.deleteMany({
      email,
      purpose: "register",
    });

    return NextResponse.json({
      success: true,
      redirect: "/settings",
      message: msg(
        lang,
        "Account verified and created successfully.",
        "အကောင့် အတည်ပြုပြီး ဖန်တီးပြီးပါပြီ။",
      ),
      user: {
        id: String(user._id),
        name: user.name,
        fatherName: user.fatherName,
        rollNumber: user.rollNumber,
        nrc: user.nrc,
        graduatedYear: user.graduatedYear,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Verify OTP error:", error);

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
        error: "Verification failed.",
      },
      { status: 500 },
    );
  }
}