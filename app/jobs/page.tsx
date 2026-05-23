"use client";

import Link from "next/link";
import { Briefcase, Building, MapPin, Clock, ArrowRight } from "lucide-react";
import { useI18n } from "@/components/providers";

const text = {
  en: {
    title: "Jobs",
    subtitle: "Explore career opportunities shared by alumni and partners.",
    apply: "View Details",
  },
  mm: {
    title: "အလုပ်အကိုင်များ",
    subtitle: "ကျောင်းသားဟောင်းများနှင့် partner များမှ မျှဝေထားသော အလုပ်အကိုင်များ။",
    apply: "အသေးစိတ်ကြည့်မည်",
  },
};

const jobs = [
  {
    title: "Frontend Developer",
    company: "Infinity IT",
    location: "Yangon",
    type: "Full-time",
  },
  {
    title: "Backend Developer",
    company: "Tech Myanmar",
    location: "Mandalay",
    type: "Full-time",
  },
  {
    title: "UI/UX Designer",
    company: "Creative Studio",
    location: "Remote",
    type: "Part-time",
  },
];

export default function JobsPage() {
  const { lang } = useI18n();
  const t = text[lang === "mm" ? "mm" : "en"];

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-8 rounded-[2rem] border border-white/60 bg-white/85 p-6 shadow-xl backdrop-blur-xl">
          <h1 className="text-4xl font-black">{t.title}</h1>
          <p className="mt-3 max-w-2xl font-bold leading-7 text-slate-600">
            {t.subtitle}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <article
              key={job.title}
              className="rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
                <Briefcase />
              </div>

              <h2 className="mt-5 text-2xl font-black text-slate-950">
                {job.title}
              </h2>

              <div className="mt-4 space-y-3 font-bold text-slate-600">
                <p className="flex items-center gap-2">
                  <Building size={18} className="text-[#008B8B]" />
                  {job.company}
                </p>

                <p className="flex items-center gap-2">
                  <MapPin size={18} className="text-[#008B8B]" />
                  {job.location}
                </p>

                <p className="flex items-center gap-2">
                  <Clock size={18} className="text-[#008B8B]" />
                  {job.type}
                </p>
              </div>

              <Link
                href="/contact"
                className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                {t.apply}
                <ArrowRight size={18} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}