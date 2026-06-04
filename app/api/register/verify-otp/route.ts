// file: app/api/register/verify-otp/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { sendMail } from "@/lib/mail";
import { registerSuccessTemplate } from "@/lib/emailTemplates";
import { getRequestInfo } from "@/lib/requestInfo";

import User from "@/models/User";
import Otp from "@/models/Otp";

type Lang = "en" | "mm";

const VerifySchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

function message(lang: Lang, en: string, mm: string) {
  return lang === "mm" ? mm : en;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid OTP input.",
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

    const existingUser = await User.findOne({
      $or: [{ email }, { nrc: record.nrc }],
    });

    if (existingUser) {
      await Otp.deleteMany({
        email,
        purpose: "register",
      });

      return NextResponse.json(
        {
          error: message(
            lang,
            "Email or NRC already registered.",
            "ဤ Email သို့မဟုတ် NRC သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။",
          ),
        },
        { status: 409 },
      );
    }

    const user = await User.create({
      name: record.name,
      fatherName: record.fatherName,
      rollNumber: record.rollNumber,
      nrc: record.nrc,
      graduatedYear: record.graduatedYear,
      email: record.email,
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

    try {
      const info = getRequestInfo();

      await sendMail({
        to: user.email,
        subject:
          lang === "mm"
            ? "Alumni Network မှ ကြိုဆိုပါတယ်"
            : "Welcome to Alumni Network",
        html: registerSuccessTemplate(user.name, lang, {
          email: user.email,
          date: info.date,
          time: info.time,
          device: info.device,
          ip: info.ip,
        }),
      });
    } catch (error) {
      console.error("Register success email failed:", error);
    }

    return NextResponse.json({
      success: true,
      message: message(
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
  } catch (error) {
    console.error("Verify OTP error:", error);

    return NextResponse.json(
      {
        error: "Verification failed.",
      },
      { status: 500 },
    );
  }
}