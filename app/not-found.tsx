// File: app/not-found.tsx

"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers";

export default function NotFound() {
  const { lang } = useI18n();

  const text = {
    en: {
      code: "404",
      title: "Page Not Found",
      subtitle:
        "The page you are looking for does not exist or may have been moved.",
      home: "Back to Home",
      directory: "Open Directory",
    },
    mm: {
      code: "၄၀၄",
      title: "စာမျက်နှာ မတွေ့ပါ",
      subtitle:
        "သင်ရှာနေသော စာမျက်နှာ မရှိတော့ပါ သို့မဟုတ် ရွှေ့ပြောင်းထားနိုင်ပါသည်။",
      home: "မူလစာမျက်နှာသို့",
      directory: "Directory ဖွင့်မည်",
    },
  }[lang];

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-10 transition-colors dark:bg-[#020617]">
      <style jsx>{`
        @keyframes rain404 {
          0% {
            transform: translateY(-120vh) rotate(10deg);
            opacity: 0;
          }
          12% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(120vh) rotate(10deg);
            opacity: 0;
          }
        }

        @keyframes snow404 {
          0% {
            transform: translateY(-120vh) translateX(0) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: 0.9;
          }
          50% {
            transform: translateY(15vh) translateX(30px) rotate(180deg);
          }
          100% {
            transform: translateY(120vh) translateX(-30px) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes floatCard {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }

        @keyframes softSpin {
          0% {
            transform: rotate(0deg) scale(1);
          }
          50% {
            transform: rotate(180deg) scale(1.08);
          }
          100% {
            transform: rotate(360deg) scale(1);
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

        .rain-item {
          animation-name: rain404;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .snow-item {
          animation-name: snow404;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .float-card {
          animation: floatCard 5s ease-in-out infinite;
        }

        .soft-spin {
          animation: softSpin 12s linear infinite;
        }

        .shine-effect::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(255, 255, 255, 0.7) 45%,
            transparent 70%
          );
          animation: shine 4s ease-in-out infinite;
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 38 }).map((_, index) => (
          <span
            key={`rain-${index}`}
            className="rain-item absolute hidden select-none bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-sm font-black text-transparent dark:hidden"
            style={{
              left: `${(index * 8) % 100}%`,
              animationDuration: `${5 + (index % 6)}s`,
              animationDelay: `${index * 0.23}s`,
            }}
          >
            404
          </span>
        ))}

        {Array.from({ length: 46 }).map((_, index) => (
          <span
            key={`snow-${index}`}
            className="snow-item absolute hidden select-none bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-2xl font-black text-transparent dark:block"
            style={{
              left: `${(index * 9) % 100}%`,
              animationDuration: `${7 + (index % 8)}s`,
              animationDelay: `${index * 0.19}s`,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.12),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_34%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.22),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.22),transparent_34%)]" />

      <div className="soft-spin pointer-events-none absolute left-10 top-20 h-40 w-40 rounded-[3rem] border border-blue-200/60 bg-blue-100/40 blur-sm dark:border-blue-500/20 dark:bg-blue-500/10" />
      <div className="soft-spin pointer-events-none absolute bottom-16 right-10 h-48 w-48 rounded-full border border-purple-200/60 bg-purple-100/40 blur-sm dark:border-purple-500/20 dark:bg-purple-500/10" />

      <div className="relative w-full max-w-3xl text-center">
        <div className="float-card relative overflow-hidden rounded-[2.75rem] border border-slate-200/80 bg-white/90 p-8 shadow-2xl shadow-blue-100/80 backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.06] dark:shadow-black/40 sm:p-12">
          <div className="shine-effect pointer-events-none absolute inset-0 opacity-50 dark:opacity-20" />

          <div className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-4xl font-black text-white shadow-2xl shadow-blue-500/30">
            ?
          </div>

          <div className="relative">
            <h1 className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-8xl font-black tracking-tight text-transparent drop-shadow-sm sm:text-9xl">
              {text.code}
            </h1>

            <div className="absolute left-1/2 top-1/2 -z-10 h-32 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-blue-300/40 via-purple-300/40 to-pink-300/40 blur-3xl dark:from-blue-500/30 dark:via-purple-500/30 dark:to-pink-500/30" />
          </div>

          <h2 className="mt-6 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">
            {text.title}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-400 sm:text-lg">
            {text.subtitle}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-500/20 transition hover:scale-[1.02]"
            >
              {text.home}
            </Link>

            <Link
              href="/directory"
              className="rounded-2xl border border-slate-200 bg-white/90 px-6 py-3.5 text-sm font-black text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.08]"
            >
              {text.directory}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}