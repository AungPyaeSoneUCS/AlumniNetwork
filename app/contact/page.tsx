// file: app/contact/page.tsx
"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF } from "react-icons/fa6";

import { useI18n } from "@/components/providers";

const text = {
  en: {
    phone: "Phone",
    location: "Location",
    website: "Website",
    facebook: "Facebook",
    map: "Campus Location",
    openMap: "Open in Google Maps",
  },
  mm: {
    phone: "ဖုန်း",
    location: "တည်နေရာ",
    website: "Website",
    facebook: "Facebook",
    map: "ကျောင်းတည်နေရာ",
    openMap: "Google Maps ဖြင့်ဖွင့်ရန်",
  },
};

type ContactData = {
  phone1: string;
  phone2: string;
  email: string;
  address: string;
  website: string;
  facebookUrl: string;
  facebookName: string;
  mapUrl: string;
};

const defaultContact: ContactData = {
  phone1: "044 22725",
  phone2: "09783543901",
  email: "cu.hinthada@gmail.com",
  address:
    "No.28, Kayin Kyaung Street, TarNgar Se (South) Quarter, Hinthada Township, Ayeyarwaddy Region, Myanmar. Postcode – 100601",
  website: "ucsh.edu.mm",
  facebookUrl: "https://www.facebook.com",
  facebookName: "University of Computer Studies, Hinthada",
  mapUrl:
    "https://maps.google.com/maps?q=University%20of%20Computer%20Studies%20Hinthada&t=k&z=17&output=embed",
};

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function websiteHref(website: string) {
  return website.startsWith("http") ? website : `https://${website}`;
}

function satelliteMapUrl(url: string) {
  if (!url) return defaultContact.mapUrl;

  try {
    const map = new URL(url);
    map.searchParams.set("t", "k");
    map.searchParams.set("z", "17");
    map.searchParams.set("output", "embed");
    return map.toString();
  } catch {
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      url,
    )}&t=k&z=17&output=embed`;
  }
}

function googleMapOpenUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address,
  )}`;
}

export default function ContactPage() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const [contact, setContact] = useState<ContactData>(defaultContact);

  useEffect(() => {
    async function loadContact() {
      try {
        const res = await fetch("/api/contact", { cache: "no-store" });
        if (!res.ok) return;

        const data = await res.json();

        setContact({
          phone1: data.phone1 || defaultContact.phone1,
          phone2: data.phone2 || defaultContact.phone2,
          email: data.email || defaultContact.email,
          address: data.address || defaultContact.address,
          website: data.website || defaultContact.website,
          facebookUrl: data.facebookUrl || defaultContact.facebookUrl,
          facebookName: data.facebookName || defaultContact.facebookName,
          mapUrl: data.mapUrl || defaultContact.mapUrl,
        });
      } catch {
        // keep default contact
      }
    }

    loadContact();
  }, []);

  const phones = [contact.phone1, contact.phone2].filter(Boolean);
  const mapSrc = useMemo(() => satelliteMapUrl(contact.mapUrl), [contact.mapUrl]);

  return (
    <main className="mm min-h-screen w-full bg-[var(--ucsh-bg)] px-3 py-4 text-[var(--ucsh-text)] dark:bg-slate-950 dark:text-white sm:px-5 lg:px-8">
      <section className="mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-[1fr_430px]">
        <div className="ucsh-card ucsh-animate p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCard
              icon={<Mail size={18} />}
              label="Email"
              value={contact.email}
              href={`mailto:${contact.email}`}
            />

            <InfoCard
              icon={<Globe size={18} />}
              label={t.website}
              value={contact.website}
              href={websiteHref(contact.website)}
            />

            <InfoCard
              icon={<FaFacebookF size={15} />}
              label={t.facebook}
              value={contact.facebookName}
              href={contact.facebookUrl}
            />

            <InfoCard
              icon={<MapPin size={18} />}
              label={t.location}
              value={contact.address}
            />
          </div>

          <div className="mt-4 rounded-[28px] border border-[var(--ucsh-border)] bg-white/65 p-4 shadow-sm backdrop-blur dark:bg-slate-950/70">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-r from-[var(--ucsh-primary)] to-[var(--ucsh-secondary)] text-white shadow-md">
                <Phone size={16} />
              </span>

              <p className="text-sm font-black text-slate-700 dark:text-slate-200">
                {t.phone}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {phones.map((phone) => (
                <a
                  key={phone}
                  href={phoneHref(phone)}
                  className="ucsh-btn px-4 py-2.5 text-sm"
                >
                  {phone}
                </a>
              ))}
            </div>
          </div>
        </div>

        <aside className="ucsh-card ucsh-animate p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[var(--ucsh-muted)]">
                Satellite View
              </p>
              <h2 className="mt-1 text-xl font-black">{t.map}</h2>
            </div>

            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black text-[#008B8B] dark:bg-cyan-950/50 dark:text-cyan-200">
              Map
            </span>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-[var(--ucsh-border)] bg-slate-100 shadow-sm dark:bg-slate-950">
            <iframe
              src={mapSrc}
              width="100%"
              height="300"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[260px] w-full border-0 sm:h-[300px]"
            />
          </div>

          <a
            href={googleMapOpenUrl(contact.address)}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            {t.openMap}
            <ExternalLink size={16} />
          </a>
        </aside>
      </section>
    </main>
  );
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[var(--ucsh-primary)] to-[var(--ucsh-secondary)] text-white shadow-md">
      {children}
    </span>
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
  const card = (
    <div className="group flex h-full items-start gap-3 rounded-[28px] border border-[var(--ucsh-border)] bg-white/65 p-4 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg dark:bg-slate-950/70 dark:hover:bg-slate-900">
      <IconBox>{icon}</IconBox>

      <div className="min-w-0">
        <p className="text-[11px] font-black uppercase tracking-widest text-[var(--ucsh-muted)]">
          {label}
        </p>

        <p className="mt-1.5 break-words text-sm font-black leading-6 text-slate-700 dark:text-slate-200">
          {value}
        </p>
      </div>
    </div>
  );

  if (!href) return card;

  return (
    <a href={href} target="_blank" rel="noreferrer">
      {card}
    </a>
  );
}