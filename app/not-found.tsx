// File: app/not-found.tsx

"use client";

import Link from "next/link";
import { ArrowLeft, Compass, Home, Search, Sparkles } from "lucide-react";

import { useI18n } from "@/components/providers";

export default function NotFound() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";

  const text = {
    en: {
      code: "404",
      badge: "Lost Page",
      title: "Page Not Found",
      subtitle:
        "The page you are looking for does not exist, was removed, or may have been moved to another place.",
      home: "Back Home",
      directory: "Open Directory",
      hint: "Try checking the URL or return to the alumni network.",
    },
    mm: {
      code: "၄၀၄",
      badge: "စာမျက်နှာ မတွေ့ပါ",
      title: "စာမျက်နှာ မတွေ့ပါ",
      subtitle:
        "သင်ရှာနေသော စာမျက်နှာ မရှိတော့ပါ၊ ဖျက်ထားပါသည် သို့မဟုတ် အခြားနေရာသို့ ရွှေ့ထားနိုင်ပါသည်။",
      home: "မူလစာမျက်နှာသို့",
      directory: "Directory ဖွင့်မည်",
      hint: "URL ကို ပြန်စစ်ပါ သို့မဟုတ် alumni network သို့ ပြန်သွားပါ။",
    },
  }[currentLang];

  return (
    <main className="mm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <style jsx>{`
        @keyframes floatUp {
          0% {
            transform: translateY(120vh) scale(0.8) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(-120vh) scale(1.15) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes cardIn {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes softFloat {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }

        @keyframes pulseRing {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.45;
          }
          50% {
            transform: scale(1.18);
            opacity: 0.2;
          }
        }

        @keyframes shine {
          0% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(120%);
          }
        }

        .particle {
          animation: floatUp linear infinite;
        }

        .card-animate {
          animation: cardIn 0.55s ease-out both;
        }

        .soft-float {
          animation: softFloat 4.5s ease-in-out infinite;
        }

        .pulse-ring {
          animation: pulseRing 2.8s ease-in-out infinite;
        }

        .shine::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(255, 255, 255, 0.7) 45%,
            transparent 70%
          );
          animation: shine 4.5s ease-in-out infinite;
        }
      `}</style>

      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-white/45 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute bottom-0 right-0 -z-10 h-80 w-80 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-[520px] sm:w-[520px]" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-white/25 blur-3xl sm:h-[520px] sm:w-[520px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8]" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 34 }).map((_, index) => (
          <span
            key={index}
            className="particle absolute select-none text-xs font-black text-[#008B8B]/35 sm:text-sm"
            style={{
              left: `${(index * 9) % 100}%`,
              animationDuration: `${8 + (index % 7)}s`,
              animationDelay: `${index * 0.28}s`,
            }}
          >
            404
          </span>
        ))}
      </div>

      <section className="card-animate relative w-full max-w-3xl">
        <div className="soft-float relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 p-5 text-center shadow-2xl backdrop-blur-2xl sm:rounded-[3rem] sm:p-10">
          <div className="shine pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
            <div className="pulse-ring absolute inset-0 rounded-[2rem] bg-[#00BFC4]/40 blur-sm" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-2xl sm:h-24 sm:w-24">
              <Compass size={42} />
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-2 text-xs font-black uppercase tracking-widest text-[#008B8B] shadow-sm">
            <Sparkles size={14} />
            {text.badge}
          </div>

          <h1 className="mt-6 bg-gradient-to-r from-[#00BFC4] via-[#008B8B] to-[#00BFC4] bg-clip-text text-7xl font-black tracking-tight text-transparent sm:text-9xl">
            {text.code}
          </h1>

          <h2 className="mt-4 break-words text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {text.title}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm font-bold leading-7 text-slate-600 sm:text-base sm:leading-8">
            {text.subtitle}
          </p>

          <p className="mx-auto mt-2 max-w-xl text-xs font-bold leading-6 text-slate-400 sm:text-sm">
            {text.hint}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl active:scale-95"
            >
              <Home size={18} />
              {text.home}
            </Link>

            <Link
              href="/directory"
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-5 py-3 text-sm font-black text-[#008B8B] shadow-sm transition hover:-translate-y-1 hover:bg-white hover:shadow-xl active:scale-95"
            >
              <Search size={18} />
              {text.directory}
            </Link>
          </div>

          <Link
            href="/feeds"
            className="mx-auto mt-4 inline-flex items-center gap-2 text-sm font-black text-[#008B8B] transition hover:gap-3 hover:underline"
          >
            <ArrowLeft size={17} />
            Feed
          </Link>
        </div>
      </section>
    </main>
  );
}


