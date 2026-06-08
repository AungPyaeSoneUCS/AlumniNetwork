// file: app/page.tsx

"use client";

import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Mail,
  MessageCircle,
  Newspaper,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { useSession } from "next-auth/react";

import { useI18n } from "@/components/providers";

type Lang = "en" | "mm";

const text = {
  en: {
    badge: "Alumni Network",
    line1: "Hinthada Computer",
    line2: "Alumni",
    line3: "Network",
    subtitle: "Connecting Alumni • Sharing Knowledge • Inspiring Innovation",
    slogan: "Together Building Myanmar's Digital Future",
    join: "Join Now",
    feeds: "Open Feeds",
    login: "Login",
    directory: "View Directory",
    explore: "Explore Platform",
    sectionTitle: "What can you do in Alumni Network?",
    whatIs: "What is",
    cards: [
      {
        title: "Feeds",
        href: "/feeds",
        icon: Newspaper,
        description:
          "Read alumni posts, announcements, news, events, and shared community updates.",
        button: "Open Feeds",
      },
      {
        title: "Directory",
        href: "/directory",
        icon: Users,
        description:
          "Find alumni by name, department, graduation year, skills, and career information.",
        button: "Explore Directory",
      },
      {
        title: "Jobs",
        href: "/jobs",
        icon: Briefcase,
        description:
          "Discover job opportunities and professional experiences shared by alumni.",
        button: "View Jobs",
      },
      {
        title: "Messages",
        href: "/messages",
        icon: MessageCircle,
        description:
          "Connect and chat with alumni, classmates, and professional contacts.",
        button: "Start Chat",
      },
      {
        title: "Contact",
        href: "/contact",
        icon: Mail,
        description:
          "Contact the university or alumni network office for support and information.",
        button: "Contact Us",
      },
      {
        title: "Profile",
        href: "/profile",
        icon: UserRound,
        description:
          "Manage your profile, personal details, education, skills, and experience.",
        button: "My Profile",
      },
    ],
  },
  mm: {
    badge: "ကျောင်းသားဟောင်း ကွန်ရက်",
    line1: "Hinthada Computer",
    line2: "Alumni",
    line3: "Network",
    subtitle:
      "ကျောင်းသားဟောင်းများချိတ်ဆက်ခြင်း • အသိပညာမျှဝေခြင်း • နည်းပညာတိုးတက်မှုအားပေးခြင်း",
    slogan: "မြန်မာ့ဒစ်ဂျစ်တယ်အနာဂတ်ကို အတူတကွတည်ဆောက်ကြမယ်",
    join: "စာရင်းသွင်းမယ်",
    feeds: "Feeds ကြည့်မယ်",
    login: "Login ဝင်မယ်",
    directory: "Directory ကြည့်မယ်",
    explore: "Platform ကို လေ့လာမယ်",
    sectionTitle: "Alumni Network မှာ ဘာတွေ အသုံးပြုနိုင်လဲ?",
    whatIs: "ဆိုတာဘာလဲ?",
    cards: [
      {
        title: "Feeds",
        href: "/feeds",
        icon: Newspaper,
        description:
          "ကျောင်းသားဟောင်းများ၏ ပို့စ်၊ ကြေညာချက်၊ သတင်းနှင့် event များကို ဖတ်နိုင်သည်။",
        button: "Feeds ဖွင့်မယ်",
      },
      {
        title: "Directory",
        href: "/directory",
        icon: Users,
        description:
          "အမည်၊ ဌာန၊ ကျောင်းပြီးနှစ်နှင့် အလုပ်အကိုင်အချက်အလက်များဖြင့် alumni များကို ရှာနိုင်သည်။",
        button: "Directory ကြည့်မယ်",
      },
      {
        title: "Jobs",
        href: "/jobs",
        icon: Briefcase,
        description:
          "Alumni များမျှဝေထားသော အလုပ်အကိုင်အခွင့်အလမ်းများကို ကြည့်နိုင်သည်။",
        button: "Jobs ကြည့်မယ်",
      },
      {
        title: "Messages",
        href: "/messages",
        icon: MessageCircle,
        description:
          "Alumni များနှင့် တိုက်ရိုက် message ပို့ပြီး ဆက်သွယ်နိုင်သည်။",
        button: "Message ပို့မယ်",
      },
      {
        title: "Contact",
        href: "/contact",
        icon: Mail,
        description:
          "တက္ကသိုလ် သို့မဟုတ် alumni network office ကို ဆက်သွယ်နိုင်သည်။",
        button: "ဆက်သွယ်မယ်",
      },
      {
        title: "Profile",
        href: "/profile",
        icon: UserRound,
        description:
          "ကိုယ်ရေးအချက်အလက်၊ ပညာရေး၊ skill နှင့် experience များကို ပြင်ဆင်နိုင်သည်။",
        button: "Profile ကြည့်မယ်",
      },
    ],
  },
};

export default function HomePage() {
  const { data: session } = useSession();
  const { lang } = useI18n();

  const currentLang: Lang = lang === "mm" ? "mm" : "en";
  const content = text[currentLang];
  const isLoggedIn = !!session?.user;

  return (
    <main className="min-h-[calc(100vh-70px)] px-2 pb-6 pt-6 sm:px-3">
      <section className="hero-shell relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-[#3a6968] via-white to-[#eaffff] shadow-md">
        <div
          className="absolute inset-0 scale-[1.04] bg-cover bg-center bg-no-repeat hero-bg-motion"
          style={{
            backgroundImage: "url('/imgaes/background/background-1.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/84 via-slate-950/58 to-slate-950/24" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(241,205,114,0.28),transparent_32%),radial-gradient(circle_at_82%_15%,rgba(0,191,196,0.24),transparent_35%)]" />

        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#00BFC4]/25 blur-3xl float-one" />
        <div className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-[#f1cd72]/20 blur-3xl float-two" />

        <div className="relative z-10 flex min-h-[520px] items-center px-5 py-12 sm:min-h-[570px] sm:px-8 lg:px-12">
          <div className="max-w-4xl">
            <div className="animate-hero-1 mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur hero-stroke-small">
              <Sparkles size={15} className="sparkle text-[#f1cd72]" />
              {content.badge}
            </div>

            <h1 className="space-y-1 text-[32px] font-black leading-[1.08] tracking-tight sm:text-[43px] md:text-[55px] lg:text-[64px]">
              <span className="animate-hero-2 block text-[#f1cd72] hero-stroke-gold">
                {content.line1}
              </span>
              <span className="animate-hero-3 block text-white hero-stroke-white">
                {content.line2}
              </span>
              <span className="animate-hero-4 block text-white hero-stroke-white">
                {content.line3}
              </span>
            </h1>

            <p className="animate-hero-5 mt-5 max-w-[680px] text-[16px] font-bold leading-snug text-white sm:text-[19px] md:text-[22px] hero-stroke-subtitle">
              {content.subtitle}
            </p>

            <p className="animate-hero-6 mt-4 max-w-[700px] text-[20px] font-black leading-tight text-[#f1cd72] sm:text-[24px] md:text-[28px] hero-stroke-slogan">
              {content.slogan}
            </p>

            <div className="animate-hero-7 mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={isLoggedIn ? "/feeds" : "/register"}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#f1cd72] px-6 py-3 text-sm font-black text-slate-950 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-yellow-200 hover:shadow-xl"
              >
                {isLoggedIn ? content.feeds : content.join}
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                href={isLoggedIn ? "/directory" : "/login"}
                className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-black text-white shadow-lg backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/20"
              >
                {isLoggedIn ? content.directory : content.login}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-5 max-w-7xl rounded-2xl border border-white/70 bg-gradient-to-br from-[#94EFEE] via-white to-[#eaffff] px-5 py-8 shadow-md sm:px-8 lg:px-10">
        <div className="mb-7 text-center">
          <p className="animate-section-label text-xs font-black uppercase tracking-[0.2em] text-[#008B8B]">
            {content.explore}
          </p>

          <h2 className="animate-section-title mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            {content.sectionTitle}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.cards.map((card, index) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                href={card.href}
                className="group animate-card rounded-2xl border border-white/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-[#25C9C8]/60 hover:bg-white hover:shadow-xl"
                style={{ animationDelay: `${index * 100 + 160}ms` }}
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-sm transition duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <Icon size={22} />
                </div>

                <h3 className="text-base font-black text-slate-900">
                  {currentLang === "mm"
                    ? `${card.title} ${content.whatIs}`
                    : `${content.whatIs} ${card.title}?`}
                </h3>

                <p className="mt-2 min-h-[78px] text-sm font-semibold leading-6 text-slate-600">
                  {card.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-black text-[#008B8B]">
                  {card.button}
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <style>{`
        .hero-shell {
          animation: pageIn .8s ease-out both;
        }

        .hero-bg-motion {
          animation: bgZoom 12s ease-in-out infinite alternate;
        }

        .hero-stroke-gold {
          text-shadow:
            2px 2px 0 #673a06,
            0px -2px 0 #061720,
            0px 2px 0 #f49325,
            2px 0px 0 #c67f0d,
            0 18px 55px rgba(0,0,0,.45);
        }

        .hero-stroke-white {
          -webkit-text-stroke: 0.4px rgba(174, 174, 174, 0.6);
          text-shadow:
            2px 2px 0 #f5f5f5,
            0px -2px 0 #e6f6ff,
            0px 2px 0 #00ffd9,
            -2px 0px 0 #faffb7,
            2px 0px 0 #9f9e9b,
            0 18px 55px rgba(0,0,0,.45);
        }

        .hero-stroke-subtitle,
        .hero-stroke-slogan {
          text-shadow: 0 4px 20px rgba(0,0,0,.5);
        }

        .sparkle {
          animation: sparklePulse 1.8s ease-in-out infinite;
        }

        .float-one {
          animation: floatOne 8s ease-in-out infinite;
        }

        .float-two {
          animation: floatTwo 9s ease-in-out infinite;
        }

        @keyframes pageIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bgZoom {
          from {
            transform: scale(1.04) translate3d(0, 0, 0);
          }
          to {
            transform: scale(1.1) translate3d(-1.2%, -1%, 0);
          }
        }

        @keyframes arriveText {
          from {
            opacity: 0;
            transform: translateY(28px);
            filter: blur(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes arriveLeft {
          from {
            opacity: 0;
            transform: translateX(-34px);
            filter: blur(10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
            filter: blur(0);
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

        @keyframes sparklePulse {
          0%, 100% {
            transform: scale(1) rotate(0deg);
            opacity: .8;
          }
          50% {
            transform: scale(1.25) rotate(16deg);
            opacity: 1;
          }
        }

        @keyframes floatOne {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(28px, 20px) scale(1.08);
          }
        }

        @keyframes floatTwo {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(-24px, -18px) scale(1.06);
          }
        }

        .animate-hero-1,
        .animate-hero-2,
        .animate-hero-3,
        .animate-hero-4,
        .animate-hero-5,
        .animate-hero-6,
        .animate-hero-7 {
          opacity: 0;
          animation: arriveText 0.78s ease-out both;
        }

        .animate-hero-1 {
          animation-name: arriveLeft;
          animation-delay: 0.08s;
        }

        .animate-hero-2 {
          animation-delay: 0.18s;
        }

        .animate-hero-3 {
          animation-delay: 0.31s;
        }

        .animate-hero-4 {
          animation-delay: 0.44s;
        }

        .animate-hero-5 {
          animation-delay: 0.58s;
        }

        .animate-hero-6 {
          animation-delay: 0.72s;
        }

        .animate-hero-7 {
          animation-delay: 0.88s;
        }

        .animate-section-label {
          opacity: 0;
          animation: arriveText .65s ease-out .12s both;
        }

        .animate-section-title {
          opacity: 0;
          animation: arriveText .65s ease-out .22s both;
        }

        .animate-card {
          opacity: 0;
          animation: cardIn 0.65s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
  );
}