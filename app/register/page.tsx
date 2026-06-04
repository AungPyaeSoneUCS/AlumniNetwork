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

type NrcItem = {
  id: string;
  name_en: string;
  name_mm: string;
  nrc_code: string;
  city_mm?: string;
};

const mmDigits = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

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
    township: "Township",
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
    success: "Registration successful.",
    loginNow: "Login now",
    already: "Already have an account?",
    login: "Login",
    required: "Please fill all required fields.",
    invalidEmail: "Please enter a valid email.",
    weakPassword:
      "Password must be 8+ characters and include uppercase, lowercase, number and symbol.",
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
    township: "Township",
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
    success: "Register အောင်မြင်ပါသည်။",
    loginNow: "Login ဝင်မည်",
    already: "Account ရှိပြီးသားလား?",
    login: "Login",
    required: "လိုအပ်သော အချက်အလက်အားလုံး ဖြည့်ပါ။",
    invalidEmail: "Email မှန်ကန်စွာ ထည့်ပါ။",
    weakPassword:
      "Password သည် 8 လုံးအထက်၊ အကြီးစာလုံး၊ အသေးစာလုံး၊ နံပါတ်၊ symbol ပါရမည်။",
    passwordMismatch: "Password မတူပါ။",
    checkFirst: "အရင်ဆုံး approval စစ်ပါ။",
  },
};

function enToMmDigit(value: string) {
  return value.replace(/[0-9]/g, (digit) => mmDigits[Number(digit)]);
}

function normalizeNrcRow(item: any): NrcItem {
  const rawName = String(item.name_mm || "").trim();
  const match = rawName.match(/\((.*?)\)\s*(.*)/);

  return {
    id: String(item.id || `${item.nrc_code}-${rawName}`),
    name_en: String(item.name_en || ""),
    name_mm: match ? match[1] : rawName,
    nrc_code: String(item.nrc_code || ""),
    city_mm: String(item.city_mm || (match ? match[2] : "")),
  };
}

function passwordIsStrong(value: string) {
  return (
    value.length >= 8 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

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
  const [graduatedYear, setGraduatedYear] = useState("2026");

  const [nrcData, setNrcData] = useState<NrcItem[]>([]);
  const [nrcRegion, setNrcRegion] = useState("14");
  const [nrcCode, setNrcCode] = useState("ဟသတ");
  const [nrcType, setNrcType] = useState("(နိုင်)");
  const [nrcNumber, setNrcNumber] = useState("");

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
    if (status === "authenticated") router.replace("/feeds");
  }, [status, router]);

  useEffect(() => {
    async function loadNrcData() {
      try {
        const res = await fetch("/nrc.json", { cache: "no-store" });
        const json = await res.json();

        const rows: NrcItem[] = Array.isArray(json)
          ? json.map(normalizeNrcRow)
          : Array.isArray(json?.data)
            ? json.data.map(normalizeNrcRow)
            : [];

        const validRows = rows.filter((item) => item.name_mm && item.nrc_code);
        setNrcData(validRows);

        const defaultTownship = validRows.find(
          (item) => item.nrc_code === "14" && item.name_mm === "ဟသတ",
        );

        if (defaultTownship) {
          setNrcRegion("14");
          setNrcCode(defaultTownship.name_mm);
        }
      } catch {
        setNrcData([]);
      }
    }

    loadNrcData();
  }, []);

  useEffect(() => {
    setApproved(false);
    setMessage("");
    setError("");
  }, [name, fatherName, rollNumber, nrcRegion, nrcCode, nrcType, nrcNumber, graduatedYear]);

  const filteredTownships = useMemo(() => {
    return nrcData.filter((item) => item.nrc_code === nrcRegion);
  }, [nrcData, nrcRegion]);

  const selectedTownship = filteredTownships.find(
    (item) => item.name_mm === nrcCode,
  );

  const nrcValue = useMemo(() => {
    if (!nrcRegion || !nrcCode || !nrcType || nrcNumber.length !== 6) return "";
    return `${enToMmDigit(nrcRegion)}/${nrcCode}${nrcType}${nrcNumber}`;
  }, [nrcRegion, nrcCode, nrcType, nrcNumber]);

  useEffect(() => {
    const exists = filteredTownships.some((item) => item.name_mm === nrcCode);
    if (!exists && filteredTownships[0]) setNrcCode(filteredTownships[0].name_mm);
  }, [filteredTownships, nrcCode]);

  const canCheck =
    name.trim() &&
    fatherName.trim() &&
    rollNumber.trim() &&
    nrcValue &&
    graduatedYear.trim() &&
    !checking;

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
      !nrcValue ||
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

    if (!passwordIsStrong(password)) {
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
          nrc: nrcValue,
          graduatedYear: Number(graduatedYear),
          lang: currentLang,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.approved) {
        setError(data.error || data.message || t.required);
        setApproved(false);
        return;
      }

      setApproved(true);
      setMessage(data.message || t.approved);
      setTimeout(() => setStep(2), 400);
    } catch {
      setError("Server error.");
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
          nrc: nrcValue,
          graduatedYear: Number(graduatedYear),
          email: email.trim(),
          password,
          lang: currentLang,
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
            <Input label={t.fatherName} value={fatherName} onChange={setFatherName} />
            <Input label={t.rollNumber} value={rollNumber} onChange={setRollNumber} />

            <div>
              <Label>{t.nrc}</Label>
              <div className="grid grid-cols-2 gap-2">
                <Select value={nrcRegion} onChange={setNrcRegion}>
                  {Array.from({ length: 14 }, (_, i) => String(i + 1)).map(
                    (region) => (
                      <option key={region} value={region}>
                        {enToMmDigit(region)}
                      </option>
                    ),
                  )}
                </Select>

                <Select value={nrcCode} onChange={setNrcCode}>
                  {filteredTownships.length === 0 ? (
                    <option value="">--</option>
                  ) : (
                    filteredTownships.map((item) => (
                      <option key={item.id} value={item.name_mm}>
                        ({item.name_mm})
                      </option>
                    ))
                  )}
                </Select>

                <Select value={nrcType} onChange={setNrcType}>
                  <option value="(နိုင်)">(နိုင်)</option>
                  <option value="(ဧည့်)">(ဧည့်)</option>
                  <option value="(ပြု)">(ပြု)</option>
                </Select>

                <input
                  type="text"
                  maxLength={6}
                  value={nrcNumber}
                  placeholder="၁၂၃၄၅၆"
                  onChange={(event) => {
                    const value = enToMmDigit(event.target.value).replace(
                      /[^၀-၉]/g,
                      "",
                    );
                    setNrcNumber(value.slice(0, 6));
                  }}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                />
              </div>

              {selectedTownship?.city_mm && (
                <p className="mt-2 rounded bg-cyan-50 px-3 py-2 text-sm font-black text-cyan-700">
                  {t.township} - {selectedTownship.city_mm}
                </p>
              )}
            </div>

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
            <Input label={t.email} type="email" value={email} onChange={setEmail} />

            <PasswordInput
              label={t.password}
              value={password}
              show={showPassword}
              setShow={setShowPassword}
              onChange={setPassword}
            />

            <PasswordStrength password={password} />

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
            <Review label={t.nrc} value={nrcValue} />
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
            <div key={item.id} className="relative z-10 flex w-28 flex-col items-center">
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

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mb-1 block text-sm font-bold text-slate-700">{children}</p>;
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
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
      />
    </label>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
    >
      {children}
    </select>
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
      <Label>{label}</Label>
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

function PasswordStrength({ password }: { password: string }) {
  const rules = [
    ["8+ characters", password.length >= 8],
    ["Uppercase", /[A-Z]/.test(password)],
    ["Lowercase", /[a-z]/.test(password)],
    ["Number", /\d/.test(password)],
    ["Symbol", /[^A-Za-z0-9]/.test(password)],
  ] as const;

  return (
    <div className="grid grid-cols-2 gap-1 rounded bg-slate-50 p-2">
      {rules.map(([label, passed]) => (
        <p
          key={label}
          className={`text-xs font-bold ${passed ? "text-emerald-600" : "text-slate-400"}`}
        >
          {passed ? "✓" : "•"} {label}
        </p>
      ))}
    </div>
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