// file: app/page.tsx

import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <main className="min-h-screen bg-slate-950">
      <section className="relative min-h-screen w-full overflow-hidden">
        {/* Full Background Photo */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/imgaes/background/background-1.jpg')",
          }}
        />

        {/* Left dark overlay like given photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#061b34]/95 via-[#082a46]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/25" />

        {/* Hero Content */}
        <div className="relative z-10 flex min-h-screen w-full items-center px-6 sm:px-10 lg:px-24">
          <div className="max-w-4xl">
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight drop-shadow-2xl sm:text-6xl md:text-7xl lg:text-8xl">
              <span className="text-[#e8c26f]">Myanmar Computer</span>
              <br />
              <span className="text-white">Science & Technology</span>
              <br />
              <span className="text-white">Alumni Network</span>
            </h1>

            <p className="mt-6 max-w-4xl text-2xl font-medium leading-snug text-white drop-shadow-lg sm:text-3xl md:text-4xl">
              Connecting Alumni • Sharing Knowledge • Inspiring Innovation
            </p>

            <p className="mt-5 text-3xl font-bold leading-tight text-[#e8c26f] drop-shadow-lg sm:text-4xl md:text-5xl">
              Together Building Myanmar&apos;s Digital Future
            </p>

            <div className="mt-12 flex flex-col gap-4 sm:flex-row">
              {isLoggedIn ? (
                <Link
                  href="/feeds"
                  className="w-fit rounded-full bg-[#e8c26f] px-10 py-4 text-lg font-extrabold uppercase tracking-wide text-[#061b34] shadow-2xl transition hover:-translate-y-1 hover:bg-[#f4d98f]"
                >
                  Explore Network
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="w-fit rounded-full bg-[#e8c26f] px-10 py-4 text-lg font-extrabold uppercase tracking-wide text-[#061b34] shadow-2xl transition hover:-translate-y-1 hover:bg-[#f4d98f]"
                  >
                    Join Alumni Network
                  </Link>

                  <Link
                    href="/login"
                    className="w-fit rounded-full border border-white/40 bg-white/10 px-10 py-4 text-lg font-bold uppercase tracking-wide text-white backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/20"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}