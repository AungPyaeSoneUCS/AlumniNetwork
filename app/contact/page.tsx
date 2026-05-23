// file: app/contact/page.tsx

"use client";

import type React from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF } from "react-icons/fa6";

import { useI18n } from "@/components/providers";

const text = {
  en: {
    title: "Contact Us",
    subtitle:
      "Have questions about the UCSH Alumni Network? Contact us anytime.",
    officeInfo: "Office Information",
    mapTitle: "UCSH Location",
    mapText: "University of Computer Studies, Hinthada",
    phone: "Phone",
    location: "Location",
    website: "Website",
    facebook: "Facebook",
  },

  mm: {
    title: "ဆက်သွယ်ရန်",
    subtitle:
      "UCSH Alumni Network နှင့်ပတ်သက်၍ မေးမြန်းလိုပါက အချိန်မရွေး ဆက်သွယ်နိုင်ပါသည်။",
    officeInfo: "ရုံးအချက်အလက်",
    mapTitle: "UCSH တည်နေရာ",
    mapText: "ကွန်ပျူတာတက္ကသိုလ်၊ ဟင်္သာတ",
    phone: "ဖုန်း",
    location: "တည်နေရာ",
    website: "Website",
    facebook: "Facebook",
  },
};

export default function ContactPage() {
  const { lang } = useI18n();

  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[1.5rem] border border-white/60 bg-white/90 p-5 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-8">
            <span className="inline-flex rounded-full border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-2 text-xs font-black uppercase tracking-widest text-[#008B8B] shadow-sm">
              UCSH Alumni Network
            </span>

            <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              {t.title}
            </h1>

            <p className="mt-4 text-sm font-bold leading-8 text-slate-600 sm:text-base">
              {t.subtitle}
            </p>

            <div className="mt-8">
              <h2 className="text-2xl font-black text-slate-950">
                {t.officeInfo}
              </h2>

              <div className="mt-5 space-y-4">
                <InfoCard
                  icon={<Phone size={20} />}
                  label={t.phone}
                  value="+95 044 22725, 09783543901"
                  href="tel:+9504422725"
                />

                <InfoCard
                  icon={<Mail size={20} />}
                  label="Email"
                  value="cu.hinthada@gmail.com"
                  href="mailto:cu.hinthada@gmail.com"
                />

                <InfoCard
                  icon={<MapPin size={20} />}
                  label={t.location}
                  value="No.28, Kayin Kyaung Street, TarNgar Se (South) Quarter, Hinthada Township, Ayeyarwaddy Region, Myanmar. Postcode – 100601"
                />

                <InfoCard
                  icon={<Globe size={20} />}
                  label={t.website}
                  value="ucsh.edu.mm"
                  href="https://ucsh.edu.mm"
                />

                <InfoCard
                  icon={<FaFacebookF size={18} />}
                  label={t.facebook}
                  value="University of Computer Studies, Hinthada"
                  href="https://www.facebook.com"
                />
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/90 shadow-2xl backdrop-blur-xl sm:rounded-[2rem]">
            <div className="border-b border-[#25C9C8]/20 px-5 py-5 sm:px-8">
              <h2 className="text-3xl font-black text-slate-950">
                {t.mapTitle}
              </h2>

              <p className="mt-2 text-sm font-bold leading-7 text-slate-600 sm:text-base">
                {t.mapText}
              </p>
            </div>

            <div className="h-[420px] w-full lg:h-[690px]">
              <iframe
                src="https://www.google.com/maps?q=University%20of%20Computer%20Studies%20Hinthada&output=embed"
                width="100%"
                height="100%"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoCard({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-start gap-4 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>

        <p className="mt-2 break-words text-sm font-black leading-7 text-slate-700 sm:text-base">
          {value}
        </p>
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <a href={href} target="_blank" rel="noreferrer">
      {content}
    </a>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}