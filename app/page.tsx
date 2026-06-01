// file: app/page.tsx

import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <main className="m-0 min-h-screen w-full overflow-hidden bg-slate-950 p-0">
      <section className="relative m-0 h-[calc(100vh-80px)] w-full overflow-hidden p-0">
        <div
          className="absolute inset-0 h-full w-full bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/imgaes/background/background-1.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#061b34]/95 via-[#061b34]/70 to-[#061b34]/10" />
        <div className="absolute inset-0 bg-black/10" />

        <div className="relative z-10 flex h-full w-full items-center px-10 sm:px-12 lg:px-16">
          <div className="max-w-[720px]">
            <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-tight drop-shadow-2xl sm:text-[46px] md:text-[54px] lg:text-[62px]">
              <span className="text-[#f1cd72]">Myanmar Computer</span>
              <br />
              <span className="text-white">Science & Technology</span>
              <br />
              <span className="text-white">Alumni Network</span>
            </h1>

            <p className="mt-5 max-w-[660px] text-[19px] font-medium leading-snug text-white drop-shadow-lg sm:text-[23px] md:text-[27px]">
              Connecting Alumni • Sharing Knowledge • Inspiring Innovation
            </p>

            <p className="mt-4 max-w-[700px] text-[23px] font-bold leading-tight text-[#f1cd72] drop-shadow-lg sm:text-[27px] md:text-[32px]">
              Together Building Myanmar&apos;s Digital Future
            </p>

            <div className="mt-8">
              <Link
                href={isLoggedIn ? "/feeds" : "/register"}
                className="inline-flex rounded-full bg-[#f1cd72] px-8 py-3 text-sm font-extrabold uppercase tracking-wide text-[#061b34] shadow-xl transition hover:-translate-y-1 hover:bg-[#ffe198]"
              >
                {isLoggedIn ? "Explore Network" : "Join Alumni Network"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}