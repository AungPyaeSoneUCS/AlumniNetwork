// file: components/admin/admin-sidebar.tsx

"use client";

import Link from "next/link";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

type Lang = "en" | "mm";

export default function AdminSidebar({
  active,
  lang = "en",
}: {
  active:
    | "dashboard"
    | "users"
    | "manage-users"
    | "jobs"
    | "posts"
    | "register-users";
  lang?: Lang;
}) {
  const [open, setOpen] = useState(false);
  const [collapse, setCollapse] = useState(false);

  const navs = [
    {
      key: "dashboard",
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      key: "users",
      label: "Users Analytics",
      href: `/admin/users?lang=${lang}`,
      icon: Users,
    },
    {
      key: "manage-users",
      label: "Manage Users",
      href: `/admin/manage-users?lang=${lang}`,
      icon: UserCheck,
    },
    {
      key: "jobs",
      label: "Jobs",
      href: `/admin/jobs?lang=${lang}`,
      icon: Briefcase,
    },
    {
      key: "posts",
      label: "Posts",
      href: `/admin/posts?lang=${lang}`,
      icon: Newspaper,
    },
    {
      key: "register-users",
      label: "Register Data",
      href: `/admin/register-users?lang=${lang}`,
      icon: FileSpreadsheet,
    },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[70] flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl transition hover:scale-105 hover:bg-slate-50 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col justify-between border-r border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-950/95
        ${collapse ? "lg:w-[92px]" : "lg:w-[280px]"}
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        w-[280px]`}
      >
        <div>
          <div className="mb-5 flex items-center justify-between">
            {!collapse && (
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-slate-400">
                  Admin
                </p>
                <h2 className="text-lg font-black text-slate-950 dark:text-white">
                  Control Panel
                </h2>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCollapse(!collapse)}
                className="hidden h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 lg:flex"
              >
                {collapse ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 lg:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="space-y-2">
            {navs.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition-all duration-200 ${
                    isActive
                      ? "bg-slate-950 text-white shadow-lg shadow-slate-950/20 dark:bg-white dark:text-slate-950"
                      : "text-slate-600 hover:translate-x-1 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                  } ${collapse ? "justify-center" : ""}`}
                  title={collapse ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapse && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900">
            <div className={`grid gap-2 ${collapse ? "grid-cols-1" : "grid-cols-2"}`}>
              <Link
                href={`/admin/manage-users?lang=en`}
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "en"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-950"
                }`}
              >
                {collapse ? "EN" : "English"}
              </Link>

              <Link
                href={`/admin/manage-users?lang=mm`}
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "mm"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-950"
                }`}
              >
                {collapse ? "MM" : "Myanmar"}
              </Link>
            </div>
          </div>
        </div>

        <Link
          href="/api/auth/signout"
          className={`flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 ${
            collapse ? "justify-center" : ""
          }`}
          title={collapse ? "Logout" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapse && <span>Logout</span>}
        </Link>
      </aside>

      <div
        className={`hidden transition-all duration-300 lg:block ${
          collapse ? "lg:w-[92px]" : "lg:w-[280px]"
        }`}
      />
    </>
  );
}