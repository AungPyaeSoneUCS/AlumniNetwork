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
    line2: "Alimni",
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
    line2: "Alimni",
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
    <main className="min-h-[calc(100vh-70px)]  px-2 pb-6 pt-6 sm:px-3 ">
      <section className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-white/20 shadow-md bg-gradient-to-br from-[#3a6968] via-white to-[#eaffff]">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/imgaes/background/background-1.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/82 via-slate-950/55 to-slate-950/25" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(241,205,114,0.25),transparent_32%),radial-gradient(circle_at_82%_15%,rgba(0,191,196,0.22),transparent_35%)]" />

        <div className="relative z-10 flex min-h-[520px] items-center px-5 py-12 sm:min-h-[570px] sm:px-8 lg:px-12">
          <div className="max-w-4xl">
            <div className="animate-hero-1 mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur hero-stroke-small">
              <Sparkles size={15} className="text-[#f1cd72]" />
              {content.badge}
            </div>

            <h1 className="space-y-1 text-[32px] font-black leading-[1.08] tracking-tight sm:text-[43px] md:text-[55px] lg:text-[64px]">
              <span className="animate-hero-2 block text-[#f1cd72] hero-stroke-gold outer-stroke">
                {content.line1}
              </span>
              <span className="animate-hero-3 block text-[#FFFFFF] hero-stroke-gold outer-stroke hero-stroke-white">
                {content.line2}
              </span>
              <span className="animate-hero-4 block text-[#FFFFFF] hero-stroke-gold outer-stroke hero-stroke-white">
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
          <p className="animate-card text-xs font-black uppercase tracking-[0.2em] text-[#008B8B]">
            {content.explore}
          </p>

          <h2 className="animate-card mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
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
                style={{ animationDelay: `${index * 100}ms` }}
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
       .hero-stroke-gold {
  
  text-shadow:
    
     2px  2px 0 #673a06,
     0px -2px 0 #061720,
     0px  2px 0 #f49325,
    
     2px  0px 0 #c67f0d;
}
}

.hero-stroke-white {
  -webkit-text-stroke: 0.4px rgba(174, 174, 174, 0.6);
  
  text-shadow:
    
     2px  2px 0 #f5f5f5,
     0px -2px 0 #e6f6ff,
     0px  2px 0 #00ffd9,
    -2px  0px 0 #faffb7,
     2px  0px 0 #9f9e9b;
     
}

.hero-stroke-subtitle {
  -webkit-text-stroke: 0.0px rgba(0, 0, 0, 0.5);
  text-shadow: 0 4px 20px rgba(0,0,0,.5);
}

.hero-stroke-slogan {
  -webkit-text-stroke: 0.0px rgba(0, 0, 0, 0.55);
  text-shadow: 0 4px 20px rgba(0,0,0,.5);
}


        @keyframes arriveText {
          from {
            opacity: 0;
            transform: translateY(24px);
            filter: blur(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes cardIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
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
          animation: arriveText 0.75s ease-out both;
        }

        .animate-hero-1 {
          animation-delay: 0.08s;
        }

        .animate-hero-2 {
          animation-delay: 0.18s;
        }

        .animate-hero-3 {
          animation-delay: 0.3s;
        }

        .animate-hero-4 {
          animation-delay: 0.42s;
        }

        .animate-hero-5 {
          animation-delay: 0.56s;
        }

        .animate-hero-6 {
          animation-delay: 0.7s;
        }

        .animate-hero-7 {
          animation-delay: 0.84s;
        }

        .animate-card {
          opacity: 0;
          animation: cardIn 0.6s ease-out both;
        }
      `}</style>
    </main>
  );
}
