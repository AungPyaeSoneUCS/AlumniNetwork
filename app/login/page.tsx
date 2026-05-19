"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/components/providers";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useI18n();

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const error = searchParams.get("error");

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(error ? t("loginFailed") : "");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (error) setMessage(t("loginFailed"));
  }, [error, t]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);

    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(form.get("password") || "");

    if (!email || !password) {
      setMessage(
        lang === "mm"
          ? "Email နှင့် စကားဝှက် လိုအပ်ပါသည်။"
          : "Email and password are required."
      );

      setLoading(false);
      return;
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setMessage(
        lang === "mm"
          ? "Email သို့မဟုတ် စကားဝှက် မှားနေပါသည်။"
          : "Invalid email or password."
      );

      setLoading(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  async function googleLogin() {
    setGoogleLoading(true);

    await signIn("google", { callbackUrl });

    setGoogleLoading(false);
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="relative w-full max-w-md overflow-hidden rounded-[36px] border border-white/20 bg-white/70 p-6 shadow-[0_20px_80px_rgba(79,70,229,0.25)] backdrop-blur-2xl dark:border-slate-800/50 dark:bg-slate-950/70 sm:p-8">
        {/* Glow */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/10 to-transparent" />

        {/* Header */}
        <div className="relative mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-indigo-500/30">
            <Sparkles size={28} />
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            {lang === "mm"
              ? "ပြန်လည်ကြိုဆိုပါတယ်"
              : "Welcome Back"}
          </h1>

          <p className="mt-3 text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
            {lang === "mm"
              ? "သင့်အကောင့်သို့ ဝင်ရောက်ပြီး Alumni Network ကို ဆက်လက်အသုံးပြုပါ။"
              : "Login to continue to your Alumni Network dashboard."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-5">
          <Input
            name="email"
            label="Email"
            type="email"
            placeholder={
              lang === "mm"
                ? "သင့် Email ထည့်ပါ"
                : "Enter your email address"
            }
          />

          <PasswordInput
            name="password"
            label={lang === "mm" ? "စကားဝှက်" : "Password"}
            placeholder={
              lang === "mm"
                ? "စကားဝှက် ထည့်ပါ"
                : "Enter your password"
            }
            show={showPassword}
            setShow={setShowPassword}
          />

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-bold text-indigo-600 transition hover:text-pink-500 hover:underline"
            >
              {lang === "mm"
                ? "စကားဝှက် မေ့နေပါသလား?"
                : "Forgot password?"}
            </Link>
          </div>

          {message && <ErrorBox message={message} />}

          {/* Login Button */}
          <button
            disabled={loading || googleLoading}
            className="group relative flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-sm font-black tracking-wide text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />

            <span className="relative z-10">
              {loading
                ? lang === "mm"
                  ? "ခဏစောင့်ပါ..."
                  : "Please wait..."
                : lang === "mm"
                ? "ဝင်မည်"
                : "Login"}
            </span>
          </button>
        </form>

        {/* Divider */}
        <Divider text={lang === "mm" ? "သို့မဟုတ်" : "or"} />

        {/* Google Button */}
        <button
          type="button"
          onClick={googleLogin}
          disabled={loading || googleLoading}
          className="group flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 font-bold text-slate-700 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:bg-white hover:shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <FcGoogle size={24} />

          <span>
            {googleLoading
              ? lang === "mm"
                ? "ချိတ်ဆက်နေသည်..."
                : "Connecting..."
              : lang === "mm"
              ? "Google ဖြင့် ဝင်မည်"
              : "Continue with Google"}
          </span>
        </button>

        {/* Footer */}
        <p className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
          {lang === "mm"
            ? "အကောင့်မရှိသေးပါသလား?"
            : "No account yet?"}{" "}
          <Link
            href="/register"
            className="font-extrabold text-indigo-600 transition hover:text-pink-500 hover:underline"
          >
            {lang === "mm"
              ? "စာရင်းသွင်းမည်"
              : "Create one"}
          </Link>
        </p>
      </div>
    </section>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-extrabold text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div className="group relative">
        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-all duration-300 group-focus-within:text-indigo-500" />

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

function Divider({ text }: { text: string }) {
  return (
    <div className="my-7 flex items-center gap-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-700" />

      <span className="text-xs font-black uppercase tracking-[0.25em] text-slate-400">
        {text}
      </span>

      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-700" />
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