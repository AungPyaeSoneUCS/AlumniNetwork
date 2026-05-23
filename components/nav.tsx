// file: components/nav.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Menu, UserCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/components/providers";

const navText = {
  en: {
    brand: "Alumni Network",
    dashboard: "Dashboard",
    directory: "Directory",
    feeds: "Feeds",
    jobs: "Jobs",
    contact: "Contact",
    register: "Register",
    login: "Login",
    logout: "Logout",
    profile: "Profile",
    pleaseWait: "Please wait...",
  },

  mm: {
    brand: "ကျောင်းသားဟောင်းများ ကွန်ယက်",
    dashboard: "ဒက်ရှ်ဘုတ်",
    directory: "အဖွဲ့ဝင်စာရင်း",
    feeds: "Feeds",
    jobs: "အလုပ်အကိုင်",
    contact: "ဆက်သွယ်ရန်",
    register: "စာရင်းသွင်းမည်",
    login: "ဝင်မည်",
    logout: "ထွက်မည်",
    profile: "ပရိုဖိုင်",
    pleaseWait: "ခဏစောင့်ပါ...",
  },
};

type MeUser = {
  _id?: string;
  name?: string;
  image?: string;
};

export default function Nav() {
  const { data } = useSession();
  const { lang, setLang } = useI18n();

  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [me, setMe] = useState<MeUser | null>(null);

  const currentLang = lang === "mm" ? "mm" : "en";
  const t = navText[currentLang];

  const links = [
    {
      href: "/dashboard",
      label: t.dashboard,
    },
    {
      href: "/directory",
      label: t.directory,
    },
    {
      href: "/feeds",
      label: t.feeds,
    },
    {
      href: "/jobs",
      label: t.jobs,
    },
    {
      href: "/contact",
      label: t.contact,
    },
  ];

  const profileHref = me?._id ? `/profile/${me._id}` : "/settings";

  useEffect(() => {
    if (!data?.user) {
      setMe(null);
      return;
    }

    async function loadMe() {
      try {
        const res = await fetch("/api/me", {
          cache: "no-store",
        });

        if (!res.ok) return;

        const user = await res.json();

        setMe({
          _id: user._id,
          name: user.name,
          image: user.image,
        });
      } catch (error) {
        console.error("Load current user failed:", error);
      }
    }

    loadMe();
  }, [data?.user]);

  async function toggleLang() {
    await setLang(currentLang === "en" ? "mm" : "en");
    router.refresh();
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await fetch("/api/auth/logout-mail", {
        method: "POST",
        cache: "no-store",
      });
    } catch (error) {
      console.error("Logout mail failed:", error);
    } finally {
      await signOut({
        callbackUrl: "/login",
      });
    }
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/40 bg-[#94EFEE]/85 px-4 py-3 shadow-lg backdrop-blur-xl">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={data?.user ? "/dashboard" : "/"}
            className="rounded-2xl bg-white/75 px-4 py-2 text-lg font-black text-[#008B8B] shadow-sm transition hover:bg-white md:text-xl"
          >
            {t.brand}
          </Link>

          {data?.user && (
            <div className="hidden items-center gap-1 rounded-2xl border border-white/50 bg-white/70 p-1 shadow-sm backdrop-blur lg:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B] xl:px-4"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="rounded-xl border border-[#25C9C8]/30 bg-white/80 px-3 py-2 text-sm font-black text-[#008B8B] shadow-sm transition hover:bg-white"
            >
              {currentLang === "en" ? "မြန်မာ" : "EN"}
            </button>

            {data?.user && (
              <Link
                href={profileHref}
                title={t.profile}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white text-[#008B8B] shadow-md transition hover:scale-105"
              >
                {me?.image || data.user.image ? (
                  <Image
                    src={me?.image || data.user.image || "/avatar.png"}
                    alt={me?.name || data.user.name || t.profile}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserCircle size={26} />
                )}
              </Link>
            )}

            {data?.user ? (
              <>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="hidden rounded-xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2 text-sm font-black text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 md:inline-flex"
                >
                  {loggingOut ? t.pleaseWait : t.logout}
                </button>

                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  className="rounded-xl border border-[#25C9C8]/30 bg-white/80 p-2 text-[#008B8B] shadow-sm lg:hidden"
                  aria-label="Open menu"
                >
                  {open ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="hidden rounded-xl border border-[#25C9C8]/30 bg-white/80 px-4 py-2 text-sm font-black text-[#008B8B] shadow-sm transition hover:bg-white sm:inline-flex"
                >
                  {t.register}
                </Link>

                <Link
                  href="/login"
                  className="rounded-xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2 text-sm font-black text-white shadow-lg transition hover:scale-[1.02]"
                >
                  {t.login}
                </Link>
              </>
            )}
          </div>
        </div>

        {open && data?.user && (
          <div className="mt-4 rounded-[2rem] border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur-xl lg:hidden">
            <div className="space-y-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href={profileHref}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
              >
                <UserCircle size={20} />
                {t.profile}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-3 w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 text-sm font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? t.pleaseWait : t.logout}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}