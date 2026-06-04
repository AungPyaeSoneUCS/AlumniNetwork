// file: app/register/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  XCircle,
} from "lucide-react";

import { useI18n } from "@/components/providers";

type Lang = "en" | "mm";
type Step = 1 | 2 | 3;

const text = {
  en: {
    title: "Registration",
    step1: "Checking State",
    step2: "Account Info",
    step3: "Review",
    name: "Name",
    fatherName: "Father Name",
    rollNumber: "Roll Number",
    nrc: "NRC",
    graduatedYear: "Graduated Year",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    check: "Check",
    checking: "Checking...",
    next: "Next",
    back: "Back",
    register: "Register",
    registering: "Registering...",
    approved: "Approved register data found.",
    notApproved: "Your data is not approved by admin.",
    success: "Registration successful.",
    loginNow: "Login now",
    already: "Already have an account?",
    login: "Login",
    required: "Please fill all required fields.",
    invalidEmail: "Please enter a valid email.",
    weakPassword: "Password must be at least 8 characters.",
    passwordMismatch: "Passwords do not match.",
    checkFirst: "Please check approval first.",
  },
  mm: {
    title: "မှတ်ပုံတင်ရန်",
    step1: "ဒေတာစစ်ဆေးရန်",
    step2: "Account အချက်အလက်",
    step3: "ပြန်စစ်ဆေးရန်",
    name: "အမည်",
    fatherName: "အဖအမည်",
    rollNumber: "Roll Number",
    nrc: "NRC",
    graduatedYear: "ဘွဲ့ရနှစ်",
    email: "အီးမေးလ်",
    password: "စကားဝှက်",
    confirmPassword: "စကားဝှက် အတည်ပြု",
    check: "စစ်ဆေးမည်",
    checking: "စစ်ဆေးနေသည်...",
    next: "ရှေ့သို့",
    back: "နောက်သို့",
    register: "Register",
    registering: "Register လုပ်နေသည်...",
    approved: "Admin မှ အတည်ပြုထားသော data တွေ့ပါသည်။",
    notApproved: "Admin မှ အတည်ပြုထားသော data မတွေ့ပါ။",
    success: "Register အောင်မြင်ပါသည်။",
    loginNow: "Login ဝင်မည်",
    already: "Account ရှိပြီးသားလား?",
    login: "Login",
    required: "လိုအပ်သော အချက်အလက်အားလုံး ဖြည့်ပါ။",
    invalidEmail: "Email မှန်ကန်စွာ ထည့်ပါ။",
    weakPassword: "Password အနည်းဆုံး 8 လုံး ဖြစ်ရမည်။",
    passwordMismatch: "Password မတူပါ။",
    checkFirst: "အရင်ဆုံး approval စစ်ပါ။",
  },
};

export default function RegisterPage() {
  const { lang } = useI18n();
  const currentLang: Lang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const router = useRouter();
  const { status } = useSession();

  const [step, setStep] = useState<Step>(1);

  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [nrc, setNrc] = useState("");
  const [graduatedYear, setGraduatedYear] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [approved, setApproved] = useState(false);
  const [checking, setChecking] = useState(false);
  const [registering, setRegistering] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/feeds");
    }
  }, [status, router]);

  useEffect(() => {
    setApproved(false);
    setMessage("");
    setError("");
  }, [name, fatherName, rollNumber, nrc, graduatedYear]);

  const canCheck = useMemo(() => {
    return (
      name.trim() &&
      fatherName.trim() &&
      rollNumber.trim() &&
      nrc.trim() &&
      graduatedYear.trim() &&
      !checking
    );
  }, [name, fatherName, rollNumber, nrc, graduatedYear, checking]);

  function resetMessages() {
    setMessage("");
    setError("");
  }

  function validateCheckFields() {
    const year = Number(graduatedYear);

    if (
      !name.trim() ||
      !fatherName.trim() ||
      !rollNumber.trim() ||
      !nrc.trim() ||
      !graduatedYear.trim() ||
      Number.isNaN(year)
    ) {
      setError(t.required);
      return false;
    }

    return true;
  }

  function validateAccountInfo() {
    if (!email.trim() || !password || !confirmPassword) {
      setError(t.required);
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.invalidEmail);
      return false;
    }

    if (password.length < 8) {
      setError(t.weakPassword);
      return false;
    }

    if (password !== confirmPassword) {
      setError(t.passwordMismatch);
      return false;
    }

    return true;
  }

  async function checkApproval() {
    resetMessages();
    setApproved(false);

    if (!validateCheckFields()) return;

    setChecking(true);

    try {
      const res = await fetch("/api/register/check-approved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          name: name.trim(),
          fatherName: fatherName.trim(),
          rollNumber: rollNumber.trim(),
          nrc: nrc.trim(),
          graduatedYear: Number(graduatedYear),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.approved) {
        setError(data.error || data.message || t.notApproved);
        setApproved(false);
        return;
      }

      setApproved(true);
      setMessage(data.message || t.approved);
      setTimeout(() => setStep(2), 450);
    } catch {
      setError(t.notApproved);
      setApproved(false);
    } finally {
      setChecking(false);
    }
  }

  function nextFromAccount() {
    resetMessages();

    if (!approved) {
      setError(t.checkFirst);
      setStep(1);
      return;
    }

    if (!validateAccountInfo()) return;

    setStep(3);
  }

  async function submitRegister() {
    resetMessages();

    if (!approved) {
      setError(t.checkFirst);
      setStep(1);
      return;
    }

    if (!validateAccountInfo()) {
      setStep(2);
      return;
    }

    setRegistering(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          name: name.trim(),
          fatherName: fatherName.trim(),
          rollNumber: rollNumber.trim(),
          nrc: nrc.trim(),
          graduatedYear: Number(graduatedYear),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.message || "Registration failed.");
        return;
      }

      setRegistered(true);
      setMessage(data.message || t.success);
    } catch {
      setError("Registration failed.");
    } finally {
      setRegistering(false);
    }
  }

  if (registered) {
    return (
      <main className="mm flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-200 to-sky-300 px-4">
        <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-xl">
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />

          <h1 className="mt-4 text-2xl font-black text-slate-900">
            {t.success}
          </h1>

          <Link
            href="/login"
            className="mt-6 inline-flex rounded-lg bg-sky-500 px-6 py-3 text-sm font-black text-white transition hover:bg-sky-600"
          >
            {t.loginNow}
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mm flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-200 to-sky-300 px-4 py-8">
      <section className="w-full max-w-xl rounded bg-white p-7 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-sky-600"
          >
            <ArrowLeft size={16} />
            {t.login}
          </Link>

          <h1 className="text-center text-2xl font-black tracking-widest text-slate-800">
            {t.title}
          </h1>

          <span className="w-14" />
        </div>

        <Stepper step={step} t={t} />

        {(message || error) && (
          <div
            className={`mt-5 flex items-start gap-2 rounded-lg px-4 py-3 text-sm font-bold ${
              error
                ? "bg-red-50 text-red-700 ring-1 ring-red-100"
                : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
            }`}
          >
            {error ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{error || message}</span>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 space-y-3">
            <Input label={t.name} value={name} onChange={setName} />

            <Input
              label={t.fatherName}
              value={fatherName}
              onChange={setFatherName}
            />

            <Input
              label={t.rollNumber}
              value={rollNumber}
              onChange={setRollNumber}
            />

            <Input label={t.nrc} value={nrc} onChange={setNrc} />

            <Input
              label={t.graduatedYear}
              type="number"
              value={graduatedYear}
              onChange={setGraduatedYear}
            />

            <button
              type="button"
              disabled={!canCheck}
              onClick={checkApproval}
              className="mx-auto mt-4 flex w-40 items-center justify-center gap-2 rounded-md bg-sky-500 px-6 py-3 text-sm font-black text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checking && <Loader2 size={16} className="animate-spin" />}
              {checking ? t.checking : t.check}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-3">
            <Input
              label={t.email}
              type="email"
              value={email}
              onChange={setEmail}
            />

            <PasswordInput
              label={t.password}
              value={password}
              show={showPassword}
              setShow={setShowPassword}
              onChange={setPassword}
            />

            <PasswordInput
              label={t.confirmPassword}
              value={confirmPassword}
              show={showConfirmPassword}
              setShow={setShowConfirmPassword}
              onChange={setConfirmPassword}
            />

            <div className="mt-4 flex justify-between">
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setStep(1);
                }}
                className="rounded-md border border-slate-300 px-6 py-2.5 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                {t.back}
              </button>

              <button
                type="button"
                onClick={nextFromAccount}
                className="rounded-md bg-sky-500 px-8 py-2.5 text-sm font-black text-white transition hover:bg-sky-600"
              >
                {t.next}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-3">
            <Review label={t.name} value={name} />
            <Review label={t.fatherName} value={fatherName} />
            <Review label={t.rollNumber} value={rollNumber} />
            <Review label={t.nrc} value={nrc} />
            <Review label={t.graduatedYear} value={graduatedYear} />
            <Review label={t.email} value={email} />

            <div className="mt-4 flex justify-between">
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setStep(2);
                }}
                className="rounded-md border border-slate-300 px-6 py-2.5 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                {t.back}
              </button>

              <button
                type="button"
                disabled={registering}
                onClick={submitRegister}
                className="flex items-center justify-center gap-2 rounded-md bg-sky-500 px-8 py-2.5 text-sm font-black text-white transition hover:bg-sky-600 disabled:opacity-60"
              >
                {registering && <Loader2 size={16} className="animate-spin" />}
                {registering ? t.registering : t.register}
              </button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm font-bold text-slate-500">
          {t.already}{" "}
          <Link href="/login" className="text-sky-600 hover:underline">
            {t.login}
          </Link>
        </p>
      </section>
    </main>
  );
}

function Stepper({ step, t }: { step: Step; t: (typeof text)["en"] }) {
  const steps = [
    { id: 1, label: t.step1 },
    { id: 2, label: t.step2 },
    { id: 3, label: t.step3 },
  ] as const;

  return (
    <div className="mx-auto max-w-md">
      <div className="relative flex items-start justify-between">
        <div className="absolute left-10 right-10 top-5 h-0.5 bg-slate-300" />

        {steps.map((item) => {
          const active = step >= item.id;

          return (
            <div
              key={item.id}
              className="relative z-10 flex w-28 flex-col items-center"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white text-sm font-black ${
                  active
                    ? "border-slate-700 text-slate-900"
                    : "border-slate-300 text-slate-300"
                }`}
              >
                {item.id}
              </div>

              <p
                className={`mt-2 text-center text-xs font-bold ${
                  active ? "text-slate-700" : "text-slate-400"
                }`}
              >
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-slate-700">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
      />
    </label>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
  show,
  setShow,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  setShow: (value: boolean) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-slate-700">
        {label}
      </span>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </label>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3 ring-1 ring-slate-100">
      <p className="text-xs font-black uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="break-all text-right text-sm font-black text-slate-800">
        {value || "-"}
      </p>
    </div>
  );
}