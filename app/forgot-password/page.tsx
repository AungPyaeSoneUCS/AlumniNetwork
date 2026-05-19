// file: app/forgot-password/page.tsx

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/components/providers";

const OTP_LENGTH = 6;

export default function ForgotPasswordPage() {
  const { lang } = useI18n();

  const [step, setStep] = useState<"email" | "otp" | "password" | "success">(
    "email"
  );
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const otpCode = otp.join("");
  const strength = getPasswordStrength(newPassword);
  const passwordMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;
  const canReset =
    strength.passedCount >= 3 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    passwordMatch &&
    !loading;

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

  async function sendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);
    const emailValue = String(form.get("email") || "").trim().toLowerCase();

    if (!emailValue) {
      setMessage(lang === "mm" ? "Email လိုအပ်ပါသည်။" : "Email is required.");
      setLoading(false);
      return;
    }

    const res = await fetch("/api/forgot-password/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailValue, lang }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Failed to send OTP.");
      setLoading(false);
      return;
    }

    setEmail(emailValue);
    setStep("otp");
    setLoading(false);
  }

  function verifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (otpCode.length !== OTP_LENGTH) {
      setMessage(
        lang === "mm"
          ? "OTP သည် ဂဏန်း ၆ လုံး ဖြစ်ရမည်။"
          : "OTP must be 6 digits."
      );
      return;
    }

    setMessage("");
    setStep("password");
  }

  async function resetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (strength.passedCount < 3) {
      setMessage(
        lang === "mm"
          ? "စကားဝှက် Strength အနည်းဆုံး ၃ ချက် ပြည့်ရမည်။"
          : "Password must pass at least 3 strength conditions."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage(
        lang === "mm"
          ? "Confirm password မတူပါ။"
          : "Confirm password does not match."
      );
      return;
    }

    setLoading(true);
    setMessage("");

    const res = await fetch("/api/forgot-password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp: otpCode, password: newPassword }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Failed to reset password.");
      setLoading(false);
      return;
    }

    setStep("success");
    setLoading(false);
  }

  return (
    <section className="mm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="absolute inset-x-0 top-0 h-2 animate-pulse bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

        {step === "email" && (
          <>
            <Header
              icon={<KeyRound size={28} />}
              title={lang === "mm" ? "စကားဝှက် ပြန်သတ်မှတ်မည်" : "Reset Password"}
              description={
                lang === "mm"
                  ? "OTP ပို့ရန် သင့် Email ကို ထည့်ပါ။"
                  : "Enter your registered email to receive OTP."
              }
            />

            <form onSubmit={sendOtp} className="relative space-y-5">
              <Input
                name="email"
                type="email"
                label="Email"
                placeholder={
                  lang === "mm" ? "သင့် Email ထည့်ပါ" : "Enter your email address"
                }
                icon={<Mail size={20} />}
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
              title={lang === "mm" ? "OTP ထည့်ပါ" : "Enter OTP"}
              description={
                lang === "mm"
                  ? "သင့် Email သို့ ပို့ထားသော OTP ကို ထည့်ပါ။"
                  : "Enter the OTP sent to your email."
              }
            />

            <div className="relative mb-6 rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-center text-sm font-black text-[#008B8B] shadow-sm">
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

              <PrimaryButton>{lang === "mm" ? "ဆက်မည်" : "Continue"}</PrimaryButton>

              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setMessage("");
                  setOtp(Array(OTP_LENGTH).fill(""));
                }}
                className="flex w-full items-center justify-center gap-2 text-sm font-black text-[#008B8B] transition hover:underline"
              >
                <ArrowLeft size={16} />
                {lang === "mm" ? "Email ပြန်ပြင်မည်" : "Change email"}
              </button>
            </form>
          </>
        )}

        {step === "password" && (
          <>
            <Header
              icon={<LockKeyhole size={28} />}
              title={lang === "mm" ? "စကားဝှက်အသစ်" : "New Password"}
              description={
                lang === "mm"
                  ? "Strength အနည်းဆုံး ၃ ချက် ပြည့်အောင် စကားဝှက်အသစ် ထည့်ပါ။"
                  : "Password must pass at least 3 of 5 strength conditions."
              }
            />

            <form onSubmit={resetPassword} className="relative space-y-5">
              <PasswordInput
                name="password"
                label={lang === "mm" ? "စကားဝှက်အသစ်" : "New password"}
                placeholder={
                  lang === "mm" ? "စကားဝှက်အသစ် ထည့်ပါ" : "Enter new password"
                }
                value={newPassword}
                onChange={setNewPassword}
                show={showPassword}
                setShow={setShowPassword}
              />

              <PasswordStrength strength={strength} lang={lang} />

              <PasswordInput
                name="confirmPassword"
                label={lang === "mm" ? "စကားဝှက် အတည်ပြုရန်" : "Confirm password"}
                placeholder={
                  lang === "mm"
                    ? "စကားဝှက် ထပ်ထည့်ပါ"
                    : "Enter password again"
                }
                value={confirmPassword}
                onChange={setConfirmPassword}
                show={showConfirmPassword}
                setShow={setShowConfirmPassword}
              />

              {confirmPassword.length > 0 && (
                <div
                  className={
                    passwordMatch
                      ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700"
                      : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-700"
                  }
                >
                  {passwordMatch
                    ? lang === "mm"
                      ? "စကားဝှက် တူညီပါသည်။"
                      : "Passwords match."
                    : lang === "mm"
                      ? "စကားဝှက် မတူပါ။"
                      : "Passwords do not match."}
                </div>
              )}

              {message && <ErrorBox message={message} />}

              <PrimaryButton disabled={!canReset}>
                {loading
                  ? lang === "mm"
                    ? "သိမ်းနေသည်..."
                    : "Saving..."
                  : lang === "mm"
                    ? "စကားဝှက် ပြန်သတ်မှတ်မည်"
                    : "Reset Password"}
              </PrimaryButton>
            </form>
          </>
        )}

        {step === "success" && (
          <div className="relative text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-lg">
              <CheckCircle2 size={34} />
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950">
              {lang === "mm" ? "စကားဝှက် ပြောင်းပြီးပါပြီ" : "Password Reset"}
            </h1>

            <p className="mt-3 text-sm font-bold leading-relaxed text-slate-500">
              {lang === "mm" ? "ယခု ပြန်လည်ဝင်ရောက်နိုင်ပါပြီ။" : "You can login now."}
            </p>

            <Link
              href="/login"
              className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-sm font-black tracking-wide text-white shadow-lg transition hover:scale-[1.02]"
            >
              {lang === "mm" ? "ဝင်မည်" : "Login"}
            </Link>
          </div>
        )}

        {step !== "success" && (
          <Link
            href="/login"
            className="relative mt-8 flex items-center justify-center gap-2 text-sm font-black text-[#008B8B] transition hover:underline"
          >
            <ArrowLeft size={16} />
            {lang === "mm" ? "ဝင်ရန် ပြန်သွားမည်" : "Back to login"}
          </Link>
        )}
      </div>
    </section>
  );
}

function getPasswordStrength(password: string) {
  const checks = {
    hasNumber: /\d/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasMinLength: password.length >= 8,
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  return {
    ...checks,
    passedCount,
    label:
      passedCount <= 1
        ? "Very Weak"
        : passedCount === 2
          ? "Weak"
          : passedCount === 3
            ? "Good"
            : passedCount === 4
              ? "Strong"
              : "Best",
  };
}

function PasswordStrength({
  strength,
  lang,
}: {
  strength: ReturnType<typeof getPasswordStrength>;
  lang: string;
}) {
  const items = [
    {
      ok: strength.hasNumber,
      en: "Number",
      mm: "နံပါတ်",
    },
    {
      ok: strength.hasUppercase,
      en: "Capital letter",
      mm: "အက္ခရာအကြီး",
    },
    {
      ok: strength.hasLowercase,
      en: "Small letter",
      mm: "အက္ခရာအသေး",
    },
    {
      ok: strength.hasMinLength,
      en: "At least 8 characters",
      mm: "အနည်းဆုံး ၈ လုံး",
    },
    {
      ok: strength.hasSpecial,
      en: "Special character",
      mm: "Special character",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-black text-slate-700">
          {lang === "mm" ? "စကားဝှက် Strength" : "Password Strength"}
        </p>

        <span className="rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-[#008B8B]">
          {strength.passedCount}/5 - {strength.label}
        </span>
      </div>

      <div className="grid gap-2">
        {items.map((item) => (
          <div
            key={item.en}
            className={
              item.ok
                ? "flex items-center gap-2 text-sm font-black text-emerald-600"
                : "flex items-center gap-2 text-sm font-black text-slate-400"
            }
          >
            <span
              className={
                item.ok
                  ? "h-2.5 w-2.5 rounded-full bg-emerald-500"
                  : "h-2.5 w-2.5 rounded-full bg-slate-300"
              }
            />
            {lang === "mm" ? item.mm : item.en}
          </div>
        ))}
      </div>

      {strength.passedCount < 3 && (
        <p className="mt-3 text-xs font-black text-red-600">
          {lang === "mm"
            ? "အနည်းဆုံး ၃ ချက် ပြည့်မှ Reset Password လုပ်နိုင်ပါသည်။"
            : "At least 3 conditions are required to reset password."}
        </p>
      )}
    </div>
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
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
        {icon}
      </div>

      <h1 className="text-3xl font-black tracking-tight text-slate-950">
        {title}
      </h1>

      <p className="mx-auto mt-3 max-w-sm text-sm font-bold leading-relaxed text-slate-500">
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
      className="flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B] text-sm font-black tracking-wide text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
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
          className="h-12 w-12 rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] text-center text-xl font-black text-slate-900 shadow-sm outline-none transition focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
        />
      ))}
    </div>
  );
}

function Input({ label, icon, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-black text-slate-700">{label}</label>

      <div className="group relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#008B8B]">
          {icon}
        </div>

        <input
          {...props}
          required
          className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-12 py-3.5 text-sm font-bold text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
        />
      </div>
    </div>
  );
}

function PasswordInput({
  label,
  name,
  placeholder,
  value,
  onChange,
  show,
  setShow,
}: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-black text-slate-700">{label}</label>

      <div className="group relative">
        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#008B8B]" />

        <input
          name={name}
          type={show ? "text" : "password"}
          minLength={8}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-12 py-3.5 pr-14 text-sm font-bold text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 transition hover:bg-[#94EFEE]/60 hover:text-[#008B8B]"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-black text-red-700 shadow-sm">
      {message}
    </div>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute -left-20 top-10 -z-10 h-80 w-80 animate-pulse rounded-full bg-white/45 blur-3xl" />
      <div className="absolute -right-20 bottom-10 -z-10 h-96 w-96 animate-pulse rounded-full bg-[#25C9C8]/45 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 animate-pulse bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />
    </>
  );
}