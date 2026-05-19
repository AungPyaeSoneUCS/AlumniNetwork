// file: app/api/register/route.ts

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { sendMail } from "@/lib/mail";
import { otpTemplate } from "@/lib/emailTemplates";

import User from "@/models/User";
import Otp from "@/models/Otp";

type Lang = "en" | "mm";

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  lang: z.enum(["en", "mm"]).optional(),
});

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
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
        { status: 400 }
      );
    }

    await connectDB();

    const name = parsed.data.name.trim();
    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;
    const lang: Lang = parsed.data.lang === "mm" ? "mm" : "en";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            lang === "mm"
              ? "ဤ Email သည် စာရင်းသွင်းပြီးသား ဖြစ်ပါသည်။"
              : "Email already registered",
        },
        { status: 409 }
      );
    }

    await Otp.deleteMany({
      email,
      purpose: "register",
    });

    const otp = generateOtp();
    const hashedPassword = await bcrypt.hash(password, 12);

    await Otp.create({
      name,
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
          ? "Alumni Network Email အတည်ပြုကုဒ်"
          : "Verify your Alumni Network email",
      html: otpTemplate({
        name,
        otp,
        lang,
        title: lang === "mm" ? "Email အတည်ပြုခြင်း" : "Email Verification",
      }),
    });

    return NextResponse.json({
      message:
        lang === "mm"
          ? "OTP ကို သင့် Email သို့ ပို့ပြီးပါပြီ။"
          : "OTP sent to your email",
      email,
    });
  } catch (error) {
    console.error("Register OTP error:", error);

    return NextResponse.json(
      {
        error: "Failed to send OTP",
      },
      { status: 500 }
    );
  }
}