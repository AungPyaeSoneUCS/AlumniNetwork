// file: app/contact/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF } from "react-icons/fa6";

import { useI18n } from "@/components/providers";

const text = {
  en: {
    phone: "Phone",
    location: "Location",
    website: "Website",
    facebook: "Facebook",
    contact: "Contact Information",
    map: "Satellite Location",
  },
  mm: {
    phone: "ဖုန်း",
    location: "တည်နေရာ",
    website: "Website",
    facebook: "Facebook",
    contact: "ဆက်သွယ်ရန်အချက်အလက်",
    map: "Satellite တည်နေရာမြေပုံ",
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
    "https://maps.google.com/maps?q=University%20of%20Computer%20Studies%20Hinthada&t=k&z=18&output=embed",
};

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function websiteHref(website: string) {
  if (!website) return "";
  return website.startsWith("http") ? website : `https://${website}`;
}

function satelliteMapUrl(url: string) {
  if (!url) return defaultContact.mapUrl;

  try {
    const map = new URL(url);

    map.searchParams.set("t", "k");
    map.searchParams.set("z", map.searchParams.get("z") || "18");
    map.searchParams.set("output", "embed");

    return map.toString();
  } catch {
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      url,
    )}&t=k&z=18&output=embed`;
  }
}

export default function ContactPage() {
  const { lang } = useI18n();
  const [contact, setContact] = useState<ContactData>(defaultContact);

  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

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
      } catch (error) {
        console.error("Load contact failed:", error);
      }
    }

    loadContact();
  }, []);

  const phones = [contact.phone1, contact.phone2].filter(Boolean);
  const mapSrc = useMemo(() => satelliteMapUrl(contact.mapUrl), [contact.mapUrl]);

  return (
    <main className="mm min-h-screen w-full overflow-hidden bg-[#94EFEE] text-slate-950">
      <section className="w-full px-1 py-1 sm:px-2 sm:py-2 lg:px-3 lg:py-3">
        <div className="grid min-h-[calc(100vh-8px)] w-full gap-2 lg:grid-cols-[380px_1fr] xl:grid-cols-[430px_1fr]">
          <aside className="rounded-3xl border border-white/70 bg-white/90 p-3 shadow-lg backdrop-blur-xl sm:p-4">
            <div className="mb-3 rounded-3xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] p-4 text-white shadow-lg">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-white/75">
                UCSH
              </p>
              <h1 className="mt-1 text-xl font-black">{t.contact}</h1>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-3xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-3 shadow-sm">
                <div className="flex items-start gap-3">
                  <IconBox>
                    <Phone size={18} />
                  </IconBox>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                      {t.phone}
                    </p>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {phones.map((phone) => (
                        <a
                          key={phone}
                          href={phoneHref(phone)}
                          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-3 py-2.5 text-xs font-black text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                        >
                          <Phone size={15} />
                          {phone}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <InfoCard
                icon={<Mail size={18} />}
                label="Email"
                value={contact.email}
                href={`mailto:${contact.email}`}
              />

              <InfoCard
                icon={<MapPin size={18} />}
                label={t.location}
                value={contact.address}
              />

              <InfoCard
                icon={<Globe size={18} />}
                label={t.website}
                value={contact.website}
                href={websiteHref(contact.website)}
              />

              <InfoCard
                icon={<FaFacebookF size={16} />}
                label={t.facebook}
                value={contact.facebookName}
                href={contact.facebookUrl}
              />
            </div>
          </aside>

          <section className="min-h-[520px] overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-lg backdrop-blur-xl lg:min-h-0">
            <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                  Google Maps
                </p>
                <h2 className="text-base font-black text-slate-900">{t.map}</h2>
              </div>

              <span className="rounded-full bg-[#25C9C8]/15 px-3 py-1 text-xs font-black text-[#008B8B]">
                Satellite
              </span>
            </div>

            <div className="h-[calc(100vh-90px)] min-h-[480px] w-full lg:h-[calc(100vh-32px)]">
              <iframe
                src={mapSrc}
                width="100%"
                height="100%"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-md">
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
  const content = (
    <div className="flex items-start gap-3 rounded-3xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-3 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
      <IconBox>{icon}</IconBox>

      <div className="min-w-0">
        <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>

        <p className="mt-1.5 break-words text-sm font-black leading-6 text-slate-700">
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