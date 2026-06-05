// file: components/footer.tsx

"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname() || "";

  // Hide footer on admin pages
  if (pathname.startsWith("/admin")) {
    return null;
  }
   if (pathname.startsWith("/messages")) {
    return null;
  }

  return (
    <footer className="mt-4 px-0 pb-2">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-t-2xl border border-white/60 bg-[#94EFEE]/95 px-4 py-3 shadow-md backdrop-blur-2xl">
          <div className="flex flex-col items-center justify-center gap-1 text-center sm:flex-row sm:justify-between">
            <p className="text-xs font-black text-[#008B8B] sm:text-sm">
              © {new Date().getFullYear()} Alumni Network
            </p>

            <p className="text-[11px] font-semibold text-slate-600 sm:text-xs">
              Connecting Alumni • Sharing Knowledge • Inspiring Innovation
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}