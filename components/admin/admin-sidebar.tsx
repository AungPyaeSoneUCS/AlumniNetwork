// file: components/admin/admin-sidebar.tsx

"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  Contact,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { signOut } from "next-auth/react";

type Lang = "en" | "mm";

type ActivePage =
  | "dashboard"
  | "users"
  | "manage-users"
  | "jobs"
  | "posts"
  | "register-users"
  | "contact";

type NavItem = {
  key: ActivePage;
  label: string;
  href: string;
  icon: React.ElementType;
};

export default function AdminSidebar({
  active,
  lang = "en",
}: {
  active: ActivePage;
  lang?: Lang;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const currentLang: Lang = lang === "mm" ? "mm" : "en";
  const year = new Date().getFullYear();

  const labels = useMemo(
    () => ({
      en: {
        dashboard: "Dashboard",
        users: "Users Analytics",
        manageUsers: "Manage Users",
        jobs: "Jobs",
        posts: "Posts",
        registerUsers: "Register Data",
        contact: "Contact",
        logout: "Logout",
        english: "English",
        myanmar: "Myanmar",
        copyright: `© ${year} Alumni Network`,
        expand: "Expand sidebar",
        collapse: "Collapse sidebar",
        openMenu: "Open admin menu",
        closeMenu: "Close admin menu",
      },
      mm: {
        dashboard: "Dashboard",
        users: "အသုံးပြုသူ စာရင်းဇယား",
        manageUsers: "အသုံးပြုသူ စီမံရန်",
        jobs: "အလုပ်အကိုင်များ",
        posts: "ပို့စ်များ",
        registerUsers: "မှတ်ပုံတင်ဒေတာ",
        contact: "ဆက်သွယ်ရန်",
        logout: "ထွက်ရန်",
        english: "English",
        myanmar: "မြန်မာ",
        copyright: `© ${year} Alumni Network`,
        expand: "Sidebar ဖွင့်ရန်",
        collapse: "Sidebar ချုံ့ရန်",
        openMenu: "Admin menu ဖွင့်ရန်",
        closeMenu: "Admin menu ပိတ်ရန်",
      },
    }),
    [year],
  );

  const t = labels[currentLang];

  const basePaths: Record<ActivePage, string> = {
    dashboard: "/admin/dashboard",
    users: "/admin/users",
    "manage-users": "/admin/manage-users",
    jobs: "/admin/jobs",
    posts: "/admin/posts",
    "register-users": "/admin/register-users",
    contact: "/admin/contact",
  };

  const currentPath = basePaths[active] || pathname || "/admin/dashboard";

  const makeHref = (path: string, nextLang = currentLang) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("lang", nextLang);
    return `${path}?${params.toString()}`;
  };

  const navs: NavItem[] = [
    {
      key: "dashboard",
      label: t.dashboard,
      href: makeHref("/admin/dashboard"),
      icon: LayoutDashboard,
    },
    {
      key: "users",
      label: t.users,
      href: makeHref("/admin/users"),
      icon: BarChart3,
    },
    {
      key: "manage-users",
      label: t.manageUsers,
      href: makeHref("/admin/manage-users"),
      icon: Users,
    },
    {
      key: "jobs",
      label: t.jobs,
      href: makeHref("/admin/jobs"),
      icon: Briefcase,
    },
    {
      key: "posts",
      label: t.posts,
      href: makeHref("/admin/posts"),
      icon: Newspaper,
    },
    {
      key: "register-users",
      label: t.registerUsers,
      href: makeHref("/admin/register-users"),
      icon: FileSpreadsheet,
    },
    {
      key: "contact",
      label: t.contact,
      href: makeHref("/admin/contact"),
      icon: Contact,
    },
  ];

  async function handleLogout() {
    await signOut({
      callbackUrl: "/admin/login",
      redirect: true,
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label={t.openMenu}
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-[80] flex h-12 w-12 items-center justify-center rounded-2xl border border-white/70 bg-white/90 text-slate-950 shadow-xl shadow-slate-300/60 backdrop-blur-xl transition hover:scale-105 active:scale-95 dark:border-slate-800 dark:bg-slate-950/90 dark:text-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <button
        type="button"
        aria-label={t.closeMenu}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-white/70 bg-white/90 shadow-2xl shadow-slate-300/50 backdrop-blur-2xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-950/95 dark:shadow-black/30 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-[92px]" : "lg:w-[290px]"} w-[290px]`}
      >
        <div className="flex min-h-0 flex-1 flex-col p-4">
          <div
            className={`mb-4 flex items-center ${
              collapsed ? "justify-center" : "justify-between"
            }`}
          >
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? t.expand : t.collapse}
              aria-label={collapsed ? t.expand : t.collapse}
              className="hidden h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-900/20 transition hover:scale-105 active:scale-95 dark:bg-white dark:text-slate-950 lg:flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>

            {!collapsed && <div className="hidden flex-1 lg:block" />}

            <button
              type="button"
              aria-label={t.closeMenu}
              onClick={() => setMobileOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 active:scale-95 dark:bg-slate-900 dark:text-slate-300 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {navs.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg shadow-cyan-500/25"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                  } ${collapsed ? "justify-center px-0" : ""}`}
                >
                  {isActive && !collapsed && (
                    <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white" />
                  )}

                  <Icon className="h-5 w-5 shrink-0" />

                  {!collapsed && <span className="truncate">{item.label}</span>}

                  {!collapsed && isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 rounded-[26px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900">
            <div
              className={`grid gap-2 ${
                collapsed ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              <Link
                href={makeHref(currentPath, "en")}
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  currentLang === "en"
                    ? "bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-950"
                }`}
              >
                {collapsed ? "EN" : t.english}
              </Link>

              <Link
                href={makeHref(currentPath, "mm")}
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  currentLang === "mm"
                    ? "bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-950"
                }`}
              >
                {collapsed ? "MM" : t.myanmar}
              </Link>
            </div>
          </div>

          <p
            className={`mt-4 text-center text-[11px] font-bold text-slate-400 ${
              collapsed ? "hidden" : ""
            }`}
          >
            {t.copyright}
          </p>
        </div>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? t.logout : undefined}
            className={`flex w-full items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white active:scale-95 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 ${
              collapsed ? "justify-center px-0" : "justify-center"
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{t.logout}</span>}
          </button>
        </div>
      </aside>

      <div
        className={`hidden shrink-0 transition-all duration-300 lg:block ${
          collapsed ? "w-[92px]" : "w-[290px]"
        }`}
      />
    </>
  );
}