// file: components/nav.tsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  Bell,
  Briefcase,
  Mail,
  Menu,
  MessageCircle,
  Newspaper,
  Settings,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useI18n } from "@/components/providers";
import NotificationBell from "@/components/notification-bell";

const navText = {
  en: {
    brand: "Alumni Network",
    feeds: "Feed",
    jobs: "Jobs",
    directory: "Directory",
    messages: "Messages",
    contact: "Contact",
    register: "Register",
    login: "Login",
    logout: "Logout",
    profile: "Profile",
    settings: "Settings",
    pleaseWait: "Please wait...",
    notifications: "Notifications",
  },
  mm: {
    brand: "ကျောင်းသားဟောင်းများ ကွန်ယက်",
    feeds: "Feed",
    jobs: "အလုပ်အကိုင်",
    directory: "အဖွဲ့ဝင်စာရင်း",
    messages: "စာတိုများ",
    contact: "ဆက်သွယ်ရန်",
    register: "စာရင်းသွင်းမည်",
    login: "ဝင်မည်",
    logout: "ထွက်မည်",
    profile: "ပရိုဖိုင်",
    settings: "ဆက်တင်",
    pleaseWait: "ခဏစောင့်ပါ...",
    notifications: "အသိပေးချက်များ",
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
  const pathname = usePathname() || "";

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [me, setMe] = useState<MeUser | null>(null);

  const currentLang = lang === "mm" ? "mm" : "en";
  const t = navText[currentLang];

  const hideNav = pathname.startsWith("/admin");

  const links = [
    { href: "/feeds", label: t.feeds, icon: Newspaper },
    { href: "/jobs", label: t.jobs, icon: Briefcase },
    { href: "/directory", label: t.directory, icon: Users },
    { href: "/messages", label: t.messages, icon: MessageCircle },
    { href: "/contact", label: t.contact, icon: Mail },
  ];

  const profileHref = me?._id ? `/profile/${me._id}` : "/settings";

  useEffect(() => {
    if (!data?.user) {
      setMe(null);
      return;
    }

    let mounted = true;

    async function loadMe() {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        if (!res.ok) return;

        const user = await res.json();
        if (!mounted) return;

        setMe({
          _id: user?._id,
          name: user?.name,
          image: user?.image,
        });
      } catch (error) {
        console.error("Load current user failed:", error);
      }
    }

    loadMe();

    return () => {
      mounted = false;
    };
  }, [data?.user]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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
      await signOut({ callbackUrl: "/login" });
    }
  }

  if (hideNav) return null;

  const iconBtnClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border border-[#25C9C8]/30 bg-white/85 px-2 text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white active:scale-95";

  const textBtnClass =
    "inline-flex h-9 items-center justify-center rounded-lg border border-[#25C9C8]/30 bg-white/85 px-3 text-xs font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white active:scale-95";

  return (
    <>
      <nav className="fixed left-0 right-0 top-0 z-50 px-0 py-0 sm:px-0">
        <div className="mx-auto max-w-7xl rounded-b-2xl border-x border-b border-white/60 bg-[#94EFEE]/95 px-4 py-2 shadow-md backdrop-blur-2xl sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={data?.user ? "/feeds" : "/"}
              className="flex min-w-0 items-center gap-2"
            >
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/70 bg-white">
                <Image
                  src="/logo/logo-250.png"
                  alt={t.brand}
                  fill
                  sizes="40px"
                  className="object-contain p-0.5"
                  priority
                />
              </span>

              <span className="hidden max-w-[170px] truncate text-sm font-black text-[#008B8B] sm:inline md:max-w-[210px]">
                {t.brand}
              </span>
            </Link>

            {data?.user && (
              <div className="hidden items-center gap-1 rounded-xl border border-white/60 bg-white/65 p-0.5 shadow-sm backdrop-blur-xl lg:flex">
                {links.map((link) => {
                  const Icon = link.icon;
                  const active =
                    pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-black transition xl:px-3 ${
                        active
                          ? "bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-sm"
                          : "text-slate-700 hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                      }`}
                    >
                      <Icon size={14} />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="flex shrink-0 items-center gap-1.5">
              {data?.user && me?._id && (
                <div className="flex h-9 min-w-9 items-center justify-center">
                  <NotificationBell userId={me._id} />
                </div>
              )}

              {data?.user && !me?._id && (
                <button
                  type="button"
                  title={t.notifications}
                  aria-label={t.notifications}
                  className={iconBtnClass}
                >
                  <Bell size={17} />
                </button>
              )}

              <button
                type="button"
                onClick={toggleLang}
                className={textBtnClass}
              >
                {currentLang === "en" ? "မြန်မာ" : "EN"}
              </button>

              {data?.user && (
                <Link
                  href={profileHref}
                  title={t.profile}
                  className="hidden h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white text-[#008B8B] shadow-sm transition hover:scale-105 sm:flex"
                >
                  {me?.image || data.user.image ? (
                    <Image
                      src={me?.image || data.user.image || "/avatar.png"}
                      alt={me?.name || data.user.name || t.profile}
                      width={36}
                      height={36}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserCircle size={23} />
                  )}
                </Link>
              )}

              {data?.user ? (
                <>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="hidden h-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-3 text-xs font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 md:inline-flex"
                  >
                    {loggingOut ? t.pleaseWait : t.logout}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    className={iconBtnClass + " lg:hidden"}
                    aria-label="Open menu"
                  >
                    {open ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="hidden h-9 items-center justify-center rounded-lg border border-[#25C9C8]/30 bg-white/85 px-3 text-xs font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
                  >
                    {t.register}
                  </Link>

                  <Link
                    href="/login"
                    className="inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-3 text-xs font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {t.login}
                  </Link>
                </>
              )}
            </div>
          </div>

          {open && data?.user && (
            <div className="mt-2 rounded-2xl border border-white/60 bg-white/95 p-2 shadow-lg backdrop-blur-xl lg:hidden">
              <div className="space-y-1">
                {links.map((link) => {
                  const Icon = link.icon;
                  const active =
                    pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-black transition ${
                        active
                          ? "bg-[#94EFEE]/70 text-[#008B8B]"
                          : "text-slate-700 hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                      }`}
                    >
                      <Icon size={18} />
                      {link.label}
                    </Link>
                  );
                })}

                <Link
                  href={profileHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                >
                  <UserCircle size={18} />
                  {t.profile}
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                >
                  <Settings size={18} />
                  {t.settings}
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-2 flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-3 text-sm font-black text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loggingOut ? t.pleaseWait : t.logout}
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="h-[58px] sm:h-[60px]" />
    </>
  );
}