/// file: app/register/page.tsx

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useI18n } from "@/components/providers";

const OTP_LENGTH = 6;

export default function RegisterPage() {
  const { lang } = useI18n();

  const [step, setStep] = useState<"info" | "otp" | "success">("info");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function otpValue() {
    return otp.join("");
  }

  function changeOtp(value: string, index: number) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];

    next[index] = digit;
    setOtp(next);

    if (digit && index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  }

  function handleOtpKeyDown(
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const emailValue = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    if (!name || !emailValue || !password) {
      setMessage(
        lang === "mm"
          ? "အချက်အလက်အားလုံး ဖြည့်ရန်လိုအပ်ပါသည်။"
          : "All fields are required."
      );
      setLoading(false);
      return;
    }

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email: emailValue, password, lang }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Registration failed.");
      setLoading(false);
      return;
    }

    setEmail(emailValue);
    setStep("otp");
    setLoading(false);
  }

  async function verifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const code = otpValue();

    if (code.length !== OTP_LENGTH) {
      setMessage(
        lang === "mm"
          ? "OTP သည် ဂဏန်း ၆ လုံး ဖြစ်ရမည်။"
          : "OTP must be 6 digits."
      );
      setLoading(false);
      return;
    }

    const res = await fetch("/api/register/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp: code }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Invalid OTP.");
      setLoading(false);
      return;
    }

    setStep("success");
    setLoading(false);
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="relative w-full max-w-md overflow-hidden rounded-[36px] border border-white/20 bg-white/70 p-6 shadow-[0_20px_80px_rgba(79,70,229,0.25)] backdrop-blur-2xl dark:border-slate-800/50 dark:bg-slate-950/70 sm:p-8">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/10 to-transparent" />

        {step === "info" && (
          <>
            <Header
              icon={<UserRound size={28} />}
              title={lang === "mm" ? "အကောင့်ဖန်တီးမည်" : "Create Account"}
              description={
                lang === "mm"
                  ? "အချက်အလက်ဖြည့်ပြီး Alumni Network အတွက် OTP ရယူပါ။"
                  : "Fill your information and receive OTP for Alumni Network."
              }
            />

            <form onSubmit={register} className="relative space-y-5">
              <Input
                name="name"
                label={lang === "mm" ? "အမည်အပြည့်အစုံ" : "Full name"}
                placeholder={
                  lang === "mm" ? "သင့်အမည် ထည့်ပါ" : "Enter your full name"
                }
                icon={<UserRound size={20} />}
              />

              <Input
                name="email"
                label="Email"
                type="email"
                placeholder={
                  lang === "mm"
                    ? "သင့် Email ထည့်ပါ"
                    : "Enter your email address"
                }
                icon={<Mail size={20} />}
              />

              <PasswordInput
                name="password"
                label={lang === "mm" ? "စကားဝှက်" : "Password"}
                placeholder={
                  lang === "mm" ? "စကားဝှက် ထည့်ပါ" : "Enter your password"
                }
                show={showPassword}
                setShow={setShowPassword}
              />

              {message && <ErrorBox message={message} />}

              <PrimaryButton disabled={loading}>
                {loading
                  ? lang === "mm"
                    ? "ပို့နေသည်..."
                    : "Sending..."
                  : lang === "mm"
                  ? "OTP ပို့မည်"
                  : "Send OTP"}
              </PrimaryButton>
            </form>
          </>
        )}

        {step === "otp" && (
          <>
            <Header
              icon={<ShieldCheck size={28} />}
              title={lang === "mm" ? "Email အတည်ပြုမည်" : "Verify Email"}
              description={
                lang === "mm"
                  ? "သင့် Email သို့ ပို့ထားသော OTP ကို ထည့်ပါ။"
                  : "Enter the OTP sent to your email."
              }
            />

            <div className="relative mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-center text-sm font-bold text-indigo-700 shadow-sm backdrop-blur-sm dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-300">
              {email}
            </div>

            <form onSubmit={verifyOtp} className="relative space-y-5">
              <OtpBoxes
                otp={otp}
                refs={refs}
                onChange={changeOtp}
                onKeyDown={handleOtpKeyDown}
              />

              {message && <ErrorBox message={message} />}

              <PrimaryButton disabled={loading}>
                {loading
                  ? lang === "mm"
                    ? "စစ်ဆေးနေသည်..."
                    : "Verifying..."
                  : lang === "mm"
                  ? "OTP အတည်ပြုမည်"
                  : "Verify OTP"}
              </PrimaryButton>

              <button
                type="button"
                onClick={() => {
                  setStep("info");
                  setMessage("");
                  setOtp(Array(OTP_LENGTH).fill(""));
                }}
                className="flex w-full items-center justify-center gap-2 text-sm font-extrabold text-indigo-600 transition hover:text-pink-500 hover:underline"
              >
                <ArrowLeft size={16} />
                {lang === "mm" ? "ပြန်သွားမည်" : "Back"}
              </button>
            </form>
          </>
        )}

        {step === "success" && (
          <div className="relative text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-lg shadow-emerald-500/20 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 size={34} />
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {lang === "mm" ? "အကောင့်ဖန်တီးပြီးပါပြီ" : "Account Created"}
            </h1>

            <p className="mt-3 text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              {lang === "mm"
                ? "ယခု ပြန်လည်ဝင်ရောက်ပြီး Alumni Network ကို အသုံးပြုနိုင်ပါပြီ။"
                : "You can now login and start using Alumni Network."}
            </p>

            <Link
              href="/login"
              className="group relative mt-6 flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-sm font-black tracking-wide text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/20"
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />
              <span className="relative z-10">
                {lang === "mm" ? "ဝင်မည်" : "Login"}
              </span>
            </Link>
          </div>
        )}

        {step !== "success" && (
          <p className="relative mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
            {lang === "mm"
              ? "စာရင်းသွင်းပြီးပါသလား?"
              : "Already registered?"}{" "}
            <Link
              href="/login"
              className="font-extrabold text-indigo-600 transition hover:text-pink-500 hover:underline"
            >
              {lang === "mm" ? "ဝင်မည်" : "Login"}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

function Header({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="relative mb-8 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-indigo-500/30">
        {icon}
      </div>

      <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
        {title}
      </h1>

      <p className="mx-auto mt-3 max-w-sm text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

function PrimaryButton({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      className="group relative flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-sm font-black tracking-wide text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />
      <span className="relative z-10">{children}</span>
    </button>
  );
}

function OtpBoxes({ otp, refs, onChange, onKeyDown }: any) {
  return (
    <div className="flex justify-center gap-2">
      {otp.map((digit: string, index: number) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={digit}
          onChange={(e) => onChange(e.target.value, index)}
          onKeyDown={(e) => onKeyDown(e, index)}
          maxLength={1}
          inputMode="numeric"
          className="h-12 w-12 rounded-2xl border border-slate-200/80 bg-white/80 text-center text-xl font-black text-slate-900 shadow-sm outline-none transition-all duration-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:focus:border-indigo-400"
        />
      ))}
    </div>
  );
}

function Input({ label, icon, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-extrabold text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div className="group relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-all duration-300 group-focus-within:text-indigo-500">
          {icon}
        </div>

        <input
          {...props}
          required
          className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-12 py-3.5 text-sm font-semibold text-slate-800 shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
        />
      </div>
    </div>
  );
}

function PasswordInput({
  label,
  name,
  placeholder,
  show,
  setShow,
}: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-extrabold text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div className="group relative">
        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-all duration-300 group-focus-within:text-indigo-500" />

        <input
          name={name}
          type={show ? "text" : "password"}
          minLength={6}
          required
          placeholder={placeholder}
          className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-12 py-3.5 pr-14 text-sm font-semibold text-slate-800 shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 transition-all duration-300 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-bold text-red-700 shadow-sm backdrop-blur-sm dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
      {message}
    </div>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-500/30 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 -z-10 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-3xl" />
    </>
  );
}