// file: components/home-client.tsx

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  UserPlus,
  Settings,
  Languages,
  ArrowRight,
  Sparkles,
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
    what: "What you can do",
    directory: "Alumni Directory",
    directoryText: "Search alumni by name, email, major, and graduation year.",
    connections: "Smart Connections",
    connectionsText: "Send, accept, reject, and manage alumni connection requests.",
    profile: "Profile Management",
    profileText: "Update your photo, bio, contact info, and social media links.",
    language: "Myanmar + English",
    languageText: "Stable language and theme preferences saved for each user.",
  },

  mm: {
    badge: "ကျောင်းသားဟောင်းများကွန်ယက်",
    title1: "သင့်",
    title2: "ကျောင်းသားဟောင်းများနှင့် ပြန်လည်ချိတ်ဆက်ပါ။",
    description:
      "သူငယ်ချင်းများကို ရှာဖွေပါ၊ Professional Connection များတည်ဆောက်ပါ၊ Alumni Profile ကို စီမံခန့်ခွဲပါ၊ ခေတ်မီ Alumni Platform ဖြင့် အတူတကွ တိုးတက်ပါ။",
    dashboard: "Dashboard သို့ သွားမည်",
    start: "စတင်မည်",
    explore: "ကျောင်းသားဟောင်းများ ကြည့်မည်",
    what: "လုပ်ဆောင်နိုင်သော အရာများ",
    directory: "ကျောင်းသားဟောင်း စာရင်း",
    directoryText:
      "အမည်၊ Email၊ Major နှင့် ဘွဲ့ရနှစ်ဖြင့် Alumni များကို ရှာဖွေနိုင်သည်။",
    connections: "ချိတ်ဆက်မှုများ",
    connectionsText:
      "Connection Request များ ပို့ခြင်း၊ လက်ခံခြင်း၊ ပယ်ဖျက်ခြင်း စီမံနိုင်သည်။",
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
  const t = content[lang];

  const features = [
    { icon: Users, title: t.directory, text: t.directoryText },
    { icon: UserPlus, title: t.connections, text: t.connectionsText },
    { icon: Settings, title: t.profile, text: t.profileText },
    { icon: Languages, title: t.language, text: t.languageText },
  ];

  return (
    <main className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-900">
      <UcshBackground />

      <section className="relative z-10 mx-auto grid min-h-[82vh] max-w-7xl items-center gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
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

          <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-slate-950 drop-shadow-sm md:text-5xl lg:text-6xl">
            {t.title1}{" "}
            <span className="bg-gradient-to-r from-[#008B8B] via-[#00BFC4] to-[#005BBB] bg-clip-text font-black text-transparent">
              {t.title2}
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg font-bold leading-8 text-slate-700">
            {t.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="group rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-3 font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              {isLoggedIn ? t.dashboard : t.start}
              <ArrowRight
                className="ml-2 inline-block transition group-hover:translate-x-1"
                size={18}
              />
            </Link>

            <Link
              href="/directory"
              className="rounded-2xl border border-[#25C9C8]/50 bg-white/85 px-6 py-3 font-black text-[#008B8B] shadow-md transition hover:-translate-y-1 hover:bg-white hover:shadow-xl"
            >
              {t.explore}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="rounded-[2rem] border border-white/60 bg-white/70 p-5 shadow-2xl backdrop-blur-xl"
        >
          <div className="rounded-[1.8rem] bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2] p-1 shadow-xl">
            <div className="rounded-[1.55rem] bg-white/95 p-6">
              <h2 className="text-2xl font-black text-[#008B8B]">
                {t.what}
              </h2>

              <div className="mt-6 grid gap-4">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + index * 0.1 }}
                    className="group rounded-3xl border border-[#25C9C8]/25 bg-[#F8FFFF] p-5 shadow-md transition hover:-translate-y-1 hover:border-[#00BFC4] hover:shadow-xl"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg transition group-hover:scale-110">
                        <feature.icon size={22} />
                      </div>

                      <div>
                        <h3 className="font-black text-slate-900">
                          {feature.title}
                        </h3>

                        <p className="mt-1 text-sm font-bold leading-6 text-slate-600">
                          {feature.text}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}

function UcshBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />

      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/40 blur-3xl" />

      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />

      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />

      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}