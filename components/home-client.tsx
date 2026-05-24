// file: components/home-client.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  MessageCircle,
  Newspaper,
  Users,
} from "lucide-react";

import { useI18n } from "@/components/providers";

const content = {
  en: {
    feeds: "Feeds",
    feedsText: "Share updates and read alumni posts.",
    directory: "Directory",
    directoryText: "Find classmates and alumni profiles.",
    jobs: "Jobs",
    jobsText: "Explore career experience and opportunities.",
    messages: "Messages",
    messagesText: "Connect and chat with alumni.",
    open: "Open",
  },

  mm: {
    feeds: "Feed",
    feedsText: "Alumni update များကို ဖတ်ရှုပြီး မျှဝေပါ။",
    directory: "အဖွဲ့ဝင်စာရင်း",
    directoryText: "သူငယ်ချင်းများနှင့် Alumni profile များကို ရှာပါ။",
    jobs: "အလုပ်အကိုင်",
    jobsText: "Career experience နှင့် opportunity များကို ကြည့်ပါ။",
    messages: "စာတိုများ",
    messagesText: "Alumni များနှင့် ဆက်သွယ်ပြောဆိုပါ။",
    open: "ဖွင့်မည်",
  },
};

export default function HomeClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { lang } = useI18n();
  const t = content[lang === "mm" ? "mm" : "en"];

  const items = [
    {
      href: isLoggedIn ? "/feeds" : "/login",
      title: t.feeds,
      text: t.feedsText,
      icon: Newspaper,
    },
    {
      href: isLoggedIn ? "/directory" : "/login",
      title: t.directory,
      text: t.directoryText,
      icon: Users,
    },
    {
      href: isLoggedIn ? "/jobs" : "/login",
      title: t.jobs,
      text: t.jobsText,
      icon: Briefcase,
    },
    {
      href: isLoggedIn ? "/messages" : "/login",
      title: t.messages,
      text: t.messagesText,
      icon: MessageCircle,
    },
  ];

  return (
    <main className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-8 text-slate-950 sm:py-10">
      <UcshBackground />

      <style>{`
        @keyframes floatIcon {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }

        @keyframes pulseRing {
          0%, 100% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.18); opacity: 0.12; }
        }

        @keyframes lineDraw {
          from { stroke-dashoffset: 700; }
          to { stroke-dashoffset: 0; }
        }

        .float-icon {
          animation: floatIcon 4s ease-in-out infinite;
        }

        .pulse-ring {
          animation: pulseRing 2.8s ease-in-out infinite;
        }

        .line-draw {
          stroke-dasharray: 700;
          animation: lineDraw 3s ease-in-out infinite alternate;
        }
      `}</style>

      <section className="relative z-10 mx-auto flex min-h-[82vh] w-full max-w-7xl items-center">
        <div className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mx-auto mb-8 flex w-fit items-center gap-3 rounded-[2rem] border border-white/70 bg-white/80 px-5 py-3 shadow-xl backdrop-blur-xl"
          >
            <span className="relative h-12 w-12 overflow-hidden rounded-2xl bg-white shadow-md">
              <Image
                src="/logo/logo-250.png"
                alt="Alumni Network"
                fill
                sizes="48px"
                className="object-cover"
                priority
              />
            </span>

            <div>
              <p className="text-sm font-black text-slate-950">UCSH</p>
              <p className="text-xs font-bold text-[#008B8B]">
                Alumni Network
              </p>
            </div>
          </motion.div>

          <div className="relative mx-auto max-w-6xl">
            <svg
              viewBox="0 0 1000 360"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              aria-hidden="true"
            >
              <path
                className="line-draw"
                d="M160 180 C300 40, 410 300, 500 180 C610 40, 720 300, 840 180"
                fill="none"
                stroke="#008B8B"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.22"
              />
            </svg>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.45 }}
                    className="float-icon"
                    style={{ animationDelay: `${index * 0.35}s` }}
                  >
                    <Link
                      href={item.href}
                      className="group relative block overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-[0_24px_60px_rgba(0,139,139,0.25)]"
                    >
                      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#25C9C8]/20 blur-2xl transition group-hover:scale-150" />

                      <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl transition group-hover:scale-110 group-hover:rotate-3">
                        <div className="pulse-ring absolute inset-0 rounded-[1.5rem] bg-[#00BFC4]" />
                        <Icon className="relative" size={34} />
                      </div>

                      <h2 className="mt-6 text-2xl font-black text-slate-950">
                        {item.title}
                      </h2>

                      <p className="mt-3 min-h-[52px] text-sm font-bold leading-6 text-slate-600">
                        {item.text}
                      </p>

                      <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#F8FFFF] px-4 py-3 text-sm font-black text-[#008B8B] ring-1 ring-[#25C9C8]/20 transition group-hover:bg-[#94EFEE]/50">
                        {t.open}
                        <ArrowRight
                          size={18}
                          className="transition group-hover:translate-x-1"
                        />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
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