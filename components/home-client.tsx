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
    directory: "Directory",
    jobs: "Jobs",
    messages: "Messages",
    open: "Open",
    connected: "Connected Again",
    alumni: "UCSH Alumni Network",
  },

  mm: {
    feeds: "Feed",
    directory: "အဖွဲ့ဝင်စာရင်း",
    jobs: "အလုပ်အကိုင်",
    messages: "စာတိုများ",
    open: "ဖွင့်မည်",
    connected: "ပြန်လည်ချိတ်ဆက်ခြင်း",
    alumni: "UCSH ကျောင်းသားဟောင်းကွန်ယက်",
  },
};

export default function HomeClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { lang } = useI18n();
  const t = content[lang === "mm" ? "mm" : "en"];

  const items = [
    { href: isLoggedIn ? "/feeds" : "/login", title: t.feeds, icon: Newspaper },
    {
      href: isLoggedIn ? "/directory" : "/login",
      title: t.directory,
      icon: Users,
    },
    { href: isLoggedIn ? "/jobs" : "/login", title: t.jobs, icon: Briefcase },
    {
      href: isLoggedIn ? "/messages" : "/login",
      title: t.messages,
      icon: MessageCircle,
    },
  ];

  return (
    <main className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-8 text-slate-950 sm:py-10">
      <UcshBackground />

      <style>{`
        @keyframes phoneFloat {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-12px) rotate(1deg); }
        }

        @keyframes handShake {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.03) rotate(-2deg); }
          50% { transform: scale(1.06) rotate(2deg); }
          75% { transform: scale(1.03) rotate(-1deg); }
        }

        @keyframes signal {
          0% { transform: scale(0.7); opacity: 0.45; }
          100% { transform: scale(1.55); opacity: 0; }
        }

        @keyframes drawLine {
          from { stroke-dashoffset: 900; }
          to { stroke-dashoffset: 0; }
        }

        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .phone-float { animation: phoneFloat 5s ease-in-out infinite; }
        .hand-shake { animation: handShake 2.4s ease-in-out infinite; }
        .signal-ring { animation: signal 2.2s ease-out infinite; }

        .draw-line {
          stroke-dasharray: 900;
          animation: drawLine 3s ease-in-out infinite alternate;
        }

        .icon-float {
          animation: iconFloat 4s ease-in-out infinite;
        }
      `}</style>

      <section className="relative z-10 mx-auto flex min-h-[82vh] w-full max-w-7xl items-center">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="phone-float mx-auto w-full max-w-xl"
          >
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/80 p-5 shadow-2xl backdrop-blur-2xl sm:p-6">
              <div className="absolute -left-14 -top-14 h-44 w-44 rounded-full bg-white/60 blur-3xl" />
              <div className="absolute -bottom-20 right-0 h-60 w-60 rounded-full bg-[#25C9C8]/30 blur-3xl" />

              <div className="relative rounded-[2rem] border border-[#25C9C8]/25 bg-[#F8FFFF] p-4 shadow-xl sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-white shadow-md">
                      <Image
                        src="/logo/logo-250.png"
                        alt={t.alumni}
                        fill
                        sizes="48px"
                        className="object-cover"
                        priority
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-slate-950">
                        {t.alumni}
                      </p>
                      <p className="truncate text-xs font-bold text-[#008B8B]">
                        {t.connected}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-[#008B8B]">
                    LIVE
                  </span>
                </div>

                <div className="relative mt-6 flex h-[330px] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-[#94EFEE]/40 to-white sm:h-[390px]">
                  <div className="signal-ring absolute h-44 w-44 rounded-full border-4 border-[#00BFC4]/40" />
                  <div className="signal-ring absolute h-64 w-64 rounded-full border-4 border-[#008B8B]/25 [animation-delay:0.45s]" />
                  <div className="signal-ring absolute h-80 w-80 rounded-full border-4 border-white/70 [animation-delay:0.9s]" />

                  <svg
                    viewBox="0 0 520 360"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      className="draw-line"
                      d="M55 180 C120 60, 190 68, 260 180 C330 292, 410 292, 465 145"
                      fill="none"
                      stroke="#008B8B"
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity="0.3"
                    />
                    <circle cx="55" cy="180" r="8" fill="#00BFC4" />
                    <circle cx="260" cy="180" r="9" fill="#008B8B" />
                    <circle cx="465" cy="145" r="8" fill="#00BFC4" />
                  </svg>

                  <div className="hand-shake relative flex h-40 w-40 items-center justify-center rounded-[2rem] border border-white/70 bg-white/85 text-8xl shadow-2xl backdrop-blur sm:h-52 sm:w-52 sm:text-9xl">
                    🤝
                  </div>

                  <FloatingBadge
                    className="left-4 top-5"
                    label="Feed"
                    icon={<Newspaper size={16} />}
                  />
                  <FloatingBadge
                    className="right-4 top-14"
                    label="Jobs"
                    icon={<Briefcase size={16} />}
                  />
                  <FloatingBadge
                    className="bottom-5 left-5"
                    label="Directory"
                    icon={<Users size={16} />}
                  />
                  <FloatingBadge
                    className="bottom-10 right-5"
                    label="Messages"
                    icon={<MessageCircle size={16} />}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex justify-center lg:justify-end">
            <div className="grid grid-cols-2 gap-5 sm:gap-6">
              {items.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: 24, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.45 }}
                    className="icon-float"
                    style={{ animationDelay: `${index * 0.32}s` }}
                  >
                    <Link
                      href={item.href}
                      aria-label={item.title}
                      title={item.title}
                      className="group relative flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl transition duration-300 hover:w-52 hover:-translate-y-2 hover:bg-white hover:shadow-[0_24px_60px_rgba(0,139,139,0.25)] sm:h-32 sm:w-32 sm:hover:w-60"
                    >
                      <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-[#25C9C8]/25 blur-2xl transition group-hover:scale-150" />

                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.5rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl transition duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <Icon size={30} />
                      </div>

                      <div className="ml-0 grid max-w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:ml-4 group-hover:max-w-32 group-hover:opacity-100">
                        <span className="truncate text-lg font-black text-slate-950">
                          {item.title}
                        </span>

                        <span className="mt-1 flex items-center gap-1 text-sm font-black text-[#008B8B]">
                          {t.open}
                          <ArrowRight
                            size={16}
                            className="transition group-hover:translate-x-1"
                          />
                        </span>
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

function FloatingBadge({
  icon,
  label,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  className: string;
}) {
  return (
    <div
      className={`absolute flex items-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-white/90 px-3 py-2 text-xs font-black text-[#008B8B] shadow-lg backdrop-blur ${className}`}
    >
      {icon}
      {label}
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
