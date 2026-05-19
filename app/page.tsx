import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-400/20 blur-3xl" />

      <section className="mx-auto grid min-h-[80vh] max-w-7xl items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex rounded-full border border-indigo-200 bg-white/70 px-4 py-2 text-sm font-bold text-indigo-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-indigo-200">
            Alumni Network
          </span>

          <h1 className="mt-6 text-5xl font-black tracking-tight text-slate-900 dark:text-white md:text-7xl">
            Reconnect with your alumni community.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Discover classmates, build professional connections, manage your
            alumni profile, and grow together through a modern alumni network.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            {session?.user ? (
              <Link href="/dashboard" className="gradient-btn">
                Go to Dashboard
              </Link>
            ) : (
              <Link href="/login" className="gradient-btn">
                Get Started
              </Link>
            )}

            <Link
              href="/directory"
              className="rounded-2xl border border-slate-300 bg-white/70 px-5 py-2.5 font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
            >
              Explore Directory
            </Link>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-1">
            <div className="rounded-[1.4rem] bg-white/90 p-6 dark:bg-slate-950/90">
              <h2 className="text-2xl font-black">What you can do</h2>

              <div className="mt-6 space-y-4">
                <Feature title="Alumni Directory" text="Search alumni by name, year, department, and batch." />
                <Feature title="Friend Requests" text="Send, accept, reject, and cancel connection requests." />
                <Feature title="Profile Management" text="Update your photo, bio, contacts, and social links." />
                <Feature title="Dark Mode + Myanmar Support" text="Modern responsive UI with language and theme support." />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Feature({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
      <h3 className="font-black">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}