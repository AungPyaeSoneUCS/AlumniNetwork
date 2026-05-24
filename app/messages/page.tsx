// file: app/messages/page.tsx

"use client";

import Link from "next/link";
import { MessageCircle, Send, UserRound } from "lucide-react";

export default function MessagesPage() {
  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-8 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto grid min-h-[75vh] w-full max-w-5xl place-items-center">
        <div className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white/85 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl">
            <MessageCircle size={38} />
          </div>

          <h1 className="mt-6 text-3xl font-black text-slate-950 sm:text-4xl">
            Messages
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm font-bold leading-7 text-slate-500 sm:text-base">
            Real-time alumni messaging can be added here. Start by selecting an
            alumni profile and creating a conversation.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/directory"
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
            >
              <UserRound size={18} />
              Find Alumni
            </Link>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-5 py-3 text-sm font-black text-slate-400"
            >
              <Send size={18} />
              Chat Coming Soon
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}