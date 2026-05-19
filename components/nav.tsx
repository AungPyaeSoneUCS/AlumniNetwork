// file: components/nav.tsx

"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/components/providers";

const navText = {
  en: {
    brand: "Alumni Network",
    dashboard: "Dashboard",
    directory: "Directory",
    requests: "Requests",
    connections: "Connections",
    settings: "Settings",
    register: "Register",
    login: "Login",
    logout: "Logout",
    pleaseWait: "Please wait...",
  },
  mm: {
    brand: "ကျောင်းသားဟောင်းများကွန်ယက်",
    dashboard: "ဒက်ရှ်ဘုတ်",
    directory: "အဖွဲ့ဝင်စာရင်း",
    requests: "တောင်းဆိုမှုများ",
    connections: "ချိတ်ဆက်ထားသူများ",
    settings: "ဆက်တင်များ",
    register: "စာရင်းသွင်းမည်",
    login: "ဝင်မည်",
    logout: "ထွက်မည်",
    pleaseWait: "ခဏစောင့်ပါ...",
  },
};

export default function Nav() {
  const { data } = useSession();
  const { lang, theme, setLang, setTheme } = useI18n();

  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentLang = lang === "mm" ? "mm" : "en";
  const t = navText[currentLang];

  const links = [
    { href: "/dashboard", label: t.dashboard },
    { href: "/directory", label: t.directory },
    { href: "/friends", label: t.requests },
    { href: "/connections", label: t.connections },
    { href: "/settings", label: t.settings },
  ];

  async function toggleLang() {
    await setLang(currentLang === "en" ? "mm" : "en");
    router.refresh();
  }

  async function toggleTheme() {
    await setTheme(theme === "light" ? "dark" : "light");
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

  return (
    <nav className="sticky top-0 z-50 border-b border-white/20 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-xl dark:bg-slate-950/80">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <Link
            href={data?.user ? "/dashboard" : "/"}
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-xl font-black text-transparent"
          >
            {t.brand}
          </Link>

          {data?.user && (
            <div className="hidden items-center gap-6 md:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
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
              className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm font-bold shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
            >
              {currentLang === "en" ? "မြန်မာ" : "EN"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white/70 p-2 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {data?.user ? (
              <>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="hidden rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-4 py-2 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 md:inline-flex"
                >
                  {loggingOut ? t.pleaseWait : t.logout}
                </button>

                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  className="rounded-xl border border-slate-200 bg-white/70 p-2 shadow-sm md:hidden dark:border-slate-700 dark:bg-slate-900/70"
                  aria-label="Open menu"
                >
                  {open ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="hidden rounded-xl border border-slate-200 bg-white/70 px-4 py-2 text-sm font-bold shadow-sm transition hover:bg-slate-100 sm:inline-flex dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
                >
                  {t.register}
                </Link>

                <Link href="/login" className="gradient-btn">
                  {t.login}
                </Link>
              </>
            )}
          </div>
        </div>

        {open && data?.user && (
          <div className="mt-4 rounded-3xl border border-white/30 bg-white/90 p-4 shadow-xl backdrop-blur-xl md:hidden dark:border-white/10 dark:bg-slate-900/90">
            <div className="space-y-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-bold transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40"
                >
                  {link.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-3 w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-4 py-3 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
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