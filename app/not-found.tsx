// file: app/not-found.tsx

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
      feed: "Back to Feed",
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
      feed: "Feed သို့ ပြန်သွားမည်",
      hint: "URL ကို ပြန်စစ်ပါ သို့မဟုတ် alumni network သို့ ပြန်သွားပါ။",
    },
  }[currentLang];

  return (
    <main className="relative min-h-[calc(100vh-70px)] overflow-hidden bg-[#eaffff] px-2 pb-6 sm:px-3">
      <section className="relative mx-auto flex min-h-[calc(100vh-82px)] max-w-7xl items-center justify-center overflow-hidden rounded-2xl border border-white/20 shadow-md">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/imgaes/background/background-1.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/82 via-slate-950/58 to-slate-950/28" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(241,205,114,0.24),transparent_32%),radial-gradient(circle_at_82%_16%,rgba(0,191,196,0.22),transparent_35%)]" />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 26 }).map((_, index) => (
            <span
              key={index}
              className="particle absolute select-none text-xs font-black text-white/25 sm:text-sm"
              style={{
                left: `${(index * 9) % 100}%`,
                animationDuration: `${8 + (index % 7)}s`,
                animationDelay: `${index * 0.25}s`,
              }}
            >
              404
            </span>
          ))}
        </div>

        <div className="relative z-10 w-full px-5 py-12 sm:px-8 lg:px-12">
          <section className="card-animate mx-auto max-w-3xl rounded-[2rem] border border-white/25 bg-white/12 p-5 text-center shadow-2xl backdrop-blur-2xl sm:p-9">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#f1cd72] text-slate-950 shadow-2xl soft-float sm:h-24 sm:w-24">
              <Compass size={40} />
            </div>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur hero-stroke-small">
              <Sparkles size={14} className="text-[#f1cd72]" />
              {text.badge}
            </div>

            <h1 className="mt-5 text-[72px] font-black leading-none tracking-tight text-[#f1cd72] hero-stroke-gold sm:text-[110px] md:text-[130px]">
              {text.code}
            </h1>

            <h2 className="mt-3 break-words text-[30px] font-black leading-tight text-white hero-stroke-white sm:text-[42px] md:text-[52px]">
              {text.title}
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm font-bold leading-7 text-white hero-stroke-subtitle sm:text-base sm:leading-8">
              {text.subtitle}
            </p>

            <p className="mx-auto mt-2 max-w-xl text-xs font-bold leading-6 text-[#f1cd72] hero-stroke-slogan sm:text-sm">
              {text.hint}
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/"
                className="group flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f1cd72] px-5 text-sm font-black text-slate-950 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-yellow-200 hover:shadow-xl active:scale-95"
              >
                <Home size={18} />
                {text.home}
                <ArrowLeft
                  size={16}
                  className="rotate-180 transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/directory"
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-black text-white shadow-lg backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/20 hover:shadow-xl active:scale-95"
              >
                <Search size={18} />
                {text.directory}
              </Link>
            </div>

            <Link
              href="/feeds"
              className="mx-auto mt-5 inline-flex items-center gap-2 text-sm font-black text-[#f1cd72] transition hover:gap-3 hover:underline"
            >
              <ArrowLeft size={17} />
              {text.feed}
            </Link>
          </section>
        </div>
      </section>

      <style jsx>{`
        .hero-stroke-small {
          -webkit-text-stroke: 0.25px rgba(0, 0, 0, 0.5);
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
        }

        .hero-stroke-gold {
          -webkit-text-stroke: 0.55px rgba(0, 0, 0, 0.55);
          text-shadow:
            0 2px 0 rgba(0, 0, 0, 0.2),
            0 8px 22px rgba(0, 0, 0, 0.55);
        }

        .hero-stroke-white {
          -webkit-text-stroke: 0.4px rgba(0, 0, 0, 0.55);
          text-shadow:
            0 2px 0 rgba(0, 0, 0, 0.22),
            0 8px 22px rgba(0, 0, 0, 0.58);
        }

        .hero-stroke-subtitle {
          -webkit-text-stroke: 0.2px rgba(0, 0, 0, 0.55);
          text-shadow:
            0 2px 0 rgba(0, 0, 0, 0.2),
            0 6px 18px rgba(0, 0, 0, 0.6);
        }

        .hero-stroke-slogan {
          -webkit-text-stroke: 0.25px rgba(0, 0, 0, 0.55);
          text-shadow:
            0 2px 0 rgba(0, 0, 0, 0.22),
            0 8px 22px rgba(0, 0, 0, 0.6);
        }

        @keyframes floatUp {
          0% {
            transform: translateY(100vh) scale(0.8) rotate(0deg);
            opacity: 0;
          }
          14% {
            opacity: 0.65;
          }
          100% {
            transform: translateY(-110vh) scale(1.1) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes cardIn {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
            filter: blur(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        @keyframes softFloat {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .particle {
          animation: floatUp linear infinite;
        }

        .card-animate {
          animation: cardIn 0.65s ease-out both;
        }

        .soft-float {
          animation: softFloat 4.5s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}