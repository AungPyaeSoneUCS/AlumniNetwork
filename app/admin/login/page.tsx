// file: app/admin/login/page.tsx

"use client";

import type React from "react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid admin email or password.");
        return;
      }

      const res = await fetch("/api/admin/me", {
        cache: "no-store",
      });

      if (!res.ok) {
        await signOut({ redirect: false });
        setError("Admin access only.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Admin login failed:", error);
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#94EFEE] px-4 py-10">
      <GradientBackground />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/80 shadow-2xl backdrop-blur-2xl">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B]" />

        <div className="p-6 sm:p-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-white/70 px-4 py-2 text-sm font-black text-[#008B8B] shadow-sm transition hover:bg-white"
          >
            <ArrowLeft size={18} />
            Back
          </Link>

          <div className="text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-[#00BFC4] to-[#008B8B] shadow-2xl">
              <div className="relative h-14 w-14 overflow-hidden rounded-2xl bg-white">
                <Image
                  src="/logo/logo-250.png"
                  alt="Admin"
                  fill
                  sizes="56px"
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2">
              <ShieldCheck className="h-6 w-6 text-[#008B8B]" />
              <h1 className="text-3xl font-black tracking-tight text-slate-900">
                Admin Login
              </h1>
            </div>

            <p className="mt-3 text-sm font-bold leading-6 text-slate-500">
              Secure access to Alumni Network dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <InputField
              label="Admin Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="Enter admin email"
              icon={<Mail size={20} />}
            />

            <PasswordField
              value={password}
              onChange={setPassword}
              show={showPassword}
              setShow={setShowPassword}
            />

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-700 shadow-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B] text-sm font-black tracking-wide text-white shadow-xl transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Checking admin..." : "Login as Admin"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function InputField({
  label,
  type,
  value,
  onChange,
  placeholder,
  icon,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-black text-slate-700">{label}</label>

      <div className="group relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#008B8B]">
          {icon}
        </div>

        <input
          type={type}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-12 py-3.5 text-sm font-bold text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
        />
      </div>
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  show,
  setShow,
}: {
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  setShow: (value: boolean) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-black text-slate-700">
        Password
      </label>

      <div className="group relative">
        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#008B8B]" />

        <input
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter admin password"
          className="w-full rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-12 py-3.5 pr-14 text-sm font-bold text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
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

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-white/40 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-[30rem] w-[30rem] rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-3xl" />
    </>
  );
}