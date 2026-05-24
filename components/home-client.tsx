// file: components/home-client.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Languages,
  Settings,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

import { useI18n } from "@/components/providers";

const content = {
  en: {
    badge: "Alumni Network",
    title1: "Reconnect with your",
    title2: "alumni community.",
    description:
      "Discover classmates, build professional connections, manage your alumni profile, and grow together through a modern alumni network.",
    dashboard: "Go to Dashboard",
    start: "Get Started",
    explore: "Explore Directory",
    handshake: "Connected Again",
    what: "What you can do",
    directory: "Alumni Directory",
    directoryText: "Search alumni by name, email, major, and graduation year.",
    connections: "Smart Connections",
    connectionsText: "Connect with alumni and grow your professional network.",
    profile: "Profile Management",
    profileText: "Update your photo, bio, contact info, and social media links.",
    language: "Myanmar + English",
    languageText: "Stable language and theme preferences saved for each user.",
  },

  mm: {
    badge: "ကျောင်းသားဟောင်းများကွန်ယက်",
    title1: "ကျောင်းသားဟောင်းများနှင့်",
    title2: "ပြန်လည်ချိတ်ဆက်ပါ။",
    description:
      "သူငယ်ချင်းများကို ရှာဖွေပါ၊ Professional Connection များတည်ဆောက်ပါ၊ Alumni Profile ကို စီမံခန့်ခွဲပါ၊ ခေတ်မီ Alumni Platform ဖြင့် အတူတကွ တိုးတက်ပါ။",
    dashboard: "Dashboard သို့ သွားမည်",
    start: "စတင်မည်",
    explore: "ကျောင်းသားဟောင်းများ ကြည့်မည်",
    handshake: "ပြန်လည်ချိတ်ဆက်ခြင်း",
    what: "လုပ်ဆောင်နိုင်သော အရာများ",
    directory: "ကျောင်းသားဟောင်း စာရင်း",
    directoryText:
      "အမည်၊ Email၊ Major နှင့် ဘွဲ့ရနှစ်ဖြင့် Alumni များကို ရှာဖွေနိုင်သည်။",
    connections: "ချိတ်ဆက်မှုများ",
    connectionsText: "Alumni များနှင့် ချိတ်ဆက်ပြီး Network တည်ဆောက်နိုင်သည်။",
    profile: "Profile စီမံခန့်ခွဲမှု",
    profileText:
      "ဓာတ်ပုံ၊ Bio၊ Contact Info နှင့် Social Media Link များကို ပြင်ဆင်နိုင်သည်။",
    language: "မြန်မာ + English",
    languageText:
      "Language နှင့် Theme Setting များကို User အလိုက် သိမ်းဆည်းထားနိုင်သည်။",
  },
};

export default function HomeClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { lang } = useI18n();
  const t = content[lang === "mm" ? "mm" : "en"];

  const features = [
    { icon: Users, title: t.directory, text: t.directoryText },
    { icon: UserPlus, title: t.connections, text: t.connectionsText },
    { icon: Settings, title: t.profile, text: t.profileText },
    { icon: Languages, title: t.language, text: t.languageText },
  ];

  return (
    <main className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-8 text-slate-950 sm:py-10">
      <UcshBackground />

      <style>{`
        @keyframes signalPulse {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.18); opacity: 0.55; }
        }

        @keyframes floatPhone {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }

        @keyframes lineMove {
          0% { stroke-dashoffset: 900; opacity: 0.1; }
          45% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }

        @keyframes handLeft {
          0%, 100% { transform: translateX(-10px) rotate(-8deg); }
          50% { transform: translateX(8px) rotate(0deg); }
        }

        @keyframes handRight {
          0%, 100% { transform: translateX(10px) rotate(8deg); }
          50% { transform: translateX(-8px) rotate(0deg); }
        }

        @keyframes glowDot {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.5); opacity: 1; }
        }

        .signal-pulse {
          animation: signalPulse 2.8s ease-in-out infinite;
        }

        .float-phone {
          animation: floatPhone 5s ease-in-out infinite;
        }

        .line-path {
          stroke-dasharray: 900;
          animation: lineMove 3.2s ease-in-out infinite alternate;
        }

        .hand-left {
          animation: handLeft 2.2s ease-in-out infinite;
          transform-origin: center;
        }

        .hand-right {
          animation: handRight 2.2s ease-in-out infinite;
          transform-origin: center;
        }

        .glow-dot {
          animation: glowDot 1.8s ease-in-out infinite;
        }
      `}</style>

      <section className="relative z-10 mx-auto grid min-h-[82vh] max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="text-center lg:text-left"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#25C9C8]/40 bg-white/80 px-5 py-2 text-sm font-black text-[#008B8B] shadow-md backdrop-blur"
          >
            <Sparkles size={16} />
            {t.badge}
          </motion.span>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-black tracking-tight text-slate-950 drop-shadow-sm sm:text-5xl lg:mx-0 lg:text-6xl">
            {t.title1}{" "}
            <span className="bg-gradient-to-r from-[#008B8B] via-[#00BFC4] to-[#005BBB] bg-clip-text text-transparent">
              {t.title2}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base font-bold leading-8 text-slate-700 sm:text-lg lg:mx-0">
            {t.description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href={isLoggedIn ? "/feeds" : "/login"}
              className="group rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-3 text-center font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl active:scale-95"
            >
              {isLoggedIn ? t.dashboard : t.start}
              <ArrowRight
                className="ml-2 inline-block transition group-hover:translate-x-1"
                size={18}
              />
            </Link>

            <Link
              href="/directory"
              className="rounded-2xl border border-[#25C9C8]/50 bg-white/85 px-6 py-3 text-center font-black text-[#008B8B] shadow-md transition hover:-translate-y-1 hover:bg-white hover:shadow-xl active:scale-95"
            >
              {t.explore}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative"
        >
          <HandshakeHero label={t.handshake} />

          <div className="mt-5 rounded-[2rem] border border-white/60 bg-white/75 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
            <h2 className="px-2 text-xl font-black text-[#008B8B] sm:text-2xl">
              {t.what}
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + index * 0.1 }}
                  className="group rounded-3xl border border-[#25C9C8]/25 bg-[#F8FFFF] p-4 shadow-md transition hover:-translate-y-1 hover:border-[#00BFC4] hover:bg-white hover:shadow-xl"
                >
                  <div className="flex gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg transition group-hover:scale-110">
                      <feature.icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-black text-slate-900 sm:text-base">
                        {feature.title}
                      </h3>

                      <p className="mt-1 text-xs font-bold leading-6 text-slate-600 sm:text-sm">
                        {feature.text}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}

function HandshakeHero({ label }: { label: string }) {
  return (
    <div className="float-phone relative overflow-hidden rounded-[2.25rem] border border-white/60 bg-white/75 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
      <div className="absolute left-6 top-6 h-24 w-24 rounded-full bg-[#00BFC4]/20 blur-3xl" />
      <div className="absolute bottom-6 right-6 h-32 w-32 rounded-full bg-[#008B8B]/20 blur-3xl" />

      <div className="relative mx-auto max-w-md rounded-[2rem] border border-[#25C9C8]/25 bg-[#F8FFFF] p-5 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl bg-white shadow-md">
              <Image
                src="/logo/logo-250.png"
                alt="Alumni Network"
                fill
                sizes="48px"
                className="object-cover"
                priority
              />
            </div>

            <div>
              <p className="text-sm font-black text-slate-950">UCSH</p>
              <p className="text-xs font-bold text-slate-500">{label}</p>
            </div>
          </div>

          <span className="rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-[#008B8B]">
            LIVE
          </span>
        </div>

        <div className="relative mt-8 flex h-60 items-center justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#00BFC4]/15 via-white to-[#008B8B]/15 sm:h-72">
          <div className="signal-pulse absolute h-44 w-44 rounded-full border-4 border-[#00BFC4]/30" />
          <div className="signal-pulse absolute h-64 w-64 rounded-full border-4 border-[#008B8B]/20 [animation-delay:0.4s]" />

          <svg
            viewBox="0 0 420 260"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              className="line-path"
              d="M48 128 C95 30, 160 44, 206 124 C250 204, 330 220, 372 112"
              fill="none"
              stroke="#008B8B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle className="glow-dot" cx="48" cy="128" r="8" fill="#00BFC4" />
            <circle
              className="glow-dot"
              cx="206"
              cy="124"
              r="8"
              fill="#008B8B"
            />
            <circle
              className="glow-dot"
              cx="372"
              cy="112"
              r="8"
              fill="#00BFC4"
            />
          </svg>

          <div className="relative flex items-center justify-center">
            <div className="hand-left text-7xl drop-shadow-xl sm:text-8xl">
              🤝
            </div>
          </div>

          <div className="absolute bottom-5 left-5 rounded-2xl border border-[#25C9C8]/20 bg-white/85 px-4 py-3 shadow-md backdrop-blur">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">
              Alumni
            </p>
            <p className="text-sm font-black text-[#008B8B]">Network</p>
          </div>

          <div className="absolute right-5 top-5 rounded-2xl border border-[#25C9C8]/20 bg-white/85 px-4 py-3 shadow-md backdrop-blur">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">
              Connect
            </p>
            <p className="text-sm font-black text-[#008B8B]">Together</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function UcshBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-white/45 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute bottom-0 right-0 -z-10 h-80 w-80 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-[520px] sm:w-[520px]" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-white/25 blur-3xl sm:h-[520px] sm:w-[520px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8] sm:h-4" />
    </>
  );
}