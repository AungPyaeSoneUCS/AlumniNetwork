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
  Search,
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
    search: "Search",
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
    search: "ရှာမည်",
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

  const showPageSearch =
    pathname.startsWith("/feeds") ||
    pathname.startsWith("/jobs") ||
    pathname.startsWith("/directory");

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

  function togglePageSearch() {
    const searchSection = document.getElementById("page-search");

    if (searchSection) {
      searchSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    window.dispatchEvent(new CustomEvent("alumni-search-toggle"));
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

  if (hideNav) {
    return null;
  }

  return (
    <>
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/50 bg-[#94EFEE]/90 px-3 py-3 shadow-lg backdrop-blur-2xl sm:px-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={data?.user ? "/feeds" : "/"}
              className="flex min-w-0 items-center gap-3 px-3 py-1 transition"
            >
              {/* 
                LOGO SIZE CONTROL:
                Logo ကြီးချင်ရင် h-12 w-12 ကို h-14 w-14 / h-16 w-16 လို့ပြောင်းပါ။
                Logo သေးချင်ရင် h-10 w-10 / h-8 w-8 လို့ပြောင်းပါ။
                Logo ကို circle ပုံစံဖြစ်အောင် rounded-full, border, bg-white, p-1 ထည့်ပါ။

              */}
              <span className="relative h-11 w-11 shrink-0 rounded-full border-1 overflow-hidden sm:h-14 sm:w-14">
                <Image
                  src="/logo/logo-250.png"
                  alt={t.brand}
                  fill
                  sizes="56px"
                  className="object-contain"
                  priority
                />
              </span>

              <span className="hidden truncate text-base font-black text-[#008B8B] sm:inline md:text-lg">
                {t.brand}
              </span>
            </Link>

            {data?.user && (
              <div className="hidden items-center gap-1 rounded-2xl border border-white/60 bg-white/70 p-1 shadow-sm backdrop-blur-xl lg:flex">
                {links.map((link) => {
                  const Icon = link.icon;
                  const active =
                    pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-black transition xl:px-4 ${
                        active
                          ? "bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-md"
                          : "text-slate-700 hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                      }`}
                    >
                      <Icon size={16} />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="flex shrink-0 items-center gap-2">
              {data?.user && showPageSearch && (
                <button
                  type="button"
                  onClick={togglePageSearch}
                  title={t.search}
                  aria-label={t.search}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#25C9C8]/30 bg-white/85 text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md active:scale-95"
                >
                  <Search size={19} />
                </button>
              )}

              {data?.user && me?._id && <NotificationBell userId={me._id} />}

              {data?.user && !me?._id && (
                <button
                  type="button"
                  title={t.notifications}
                  aria-label={t.notifications}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#25C9C8]/30 bg-white/85 text-[#008B8B] shadow-sm"
                >
                  <Bell size={19} />
                </button>
              )}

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
                  className="hidden h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white text-[#008B8B] shadow-md transition hover:scale-105 sm:flex"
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
            <div className="mt-4 rounded-[2rem] border border-white/60 bg-white/95 p-4 shadow-xl backdrop-blur-xl lg:hidden">
              <div className="space-y-2">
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
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition ${
                        active
                          ? "bg-[#94EFEE]/70 text-[#008B8B]"
                          : "text-slate-700 hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                      }`}
                    >
                      <Icon size={20} />
                      {link.label}
                    </Link>
                  );
                })}

                {showPageSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      togglePageSearch();
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                  >
                    <Search size={20} />
                    {t.search}
                  </button>
                )}

                <Link
                  href={profileHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                >
                  <UserCircle size={20} />
                  {t.profile}
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#94EFEE]/70 hover:text-[#008B8B]"
                >
                  <Settings size={20} />
                  {t.settings}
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

      <div className="h-[86px] sm:h-[92px]" />
    </>
  );
}