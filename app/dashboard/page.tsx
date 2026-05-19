// file: app/dashboard/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

type Lang = "en" | "mm";

const text = {
  en: {
    dashboardBadge: "Alumni Dashboard",
    welcome: "Welcome",
    alumni: "Alumni",
    subtitle:
      "Connect with classmates, manage your alumni profile, and grow your professional network.",
    myProfile: "My Profile",
    exploreAlumni: "Explore Alumni",

    totalAlumni: "Total Alumni",
    totalAlumniSubtitle: "Registered alumni profiles",
    connections: "Connections",
    connectionsSubtitle: "Accepted alumni connections",
    incomingRequests: "Incoming Requests",
    incomingRequestsSubtitle: "Waiting for your response",
    sentRequests: "Sent Requests",
    sentRequestsSubtitle: "Waiting for approval",

    directory: "Directory",
    directoryDescription: "Find alumni profiles and explore the network.",
    friendRequests: "Friend Requests",
    friendRequestsDescription:
      "Manage incoming and sent connection requests.",
    connectionsPage: "Connections",
    connectionsDescription: "View your accepted alumni connections.",
    settings: "Settings",
    settingsDescription: "Update your profile and preferences.",
    openPage: "Open Page",

    recentActivity: "Recent Alumni Activity",
    noRecentActivity: "No recent alumni activity yet.",
    joinedNetwork: "joined the alumni network",
    unknownAlumni: "An alumni",

    quickActions: "Quick Actions",
    editProfile: "Edit Profile",
    findAlumni: "Find Alumni",
    viewRequests: "View Requests",
    myConnections: "My Connections",
  },

  mm: {
    dashboardBadge: "ကျောင်းသားဟောင်း ဒက်ရှ်ဘုတ်",
    welcome: "ကြိုဆိုပါတယ်",
    alumni: "ကျောင်းသားဟောင်း",
    subtitle:
      "သူငယ်ချင်းဟောင်းများနှင့် ချိတ်ဆက်ပါ၊ ပရိုဖိုင်ကို စီမံပါ၊ ပရော်ဖက်ရှင်နယ် Network တည်ဆောက်ပါ။",
    myProfile: "ကျွန်ုပ်၏ ပရိုဖိုင်",
    exploreAlumni: "ကျောင်းသားဟောင်းများ ရှာဖွေမည်",

    totalAlumni: "စုစုပေါင်း ကျောင်းသားဟောင်း",
    totalAlumniSubtitle: "စာရင်းသွင်းထားသော ပရိုဖိုင်များ",
    connections: "ချိတ်ဆက်မှုများ",
    connectionsSubtitle: "လက်ခံပြီးသော ချိတ်ဆက်မှုများ",
    incomingRequests: "ဝင်လာသော တောင်းဆိုမှုများ",
    incomingRequestsSubtitle: "သင့်တုံ့ပြန်မှု စောင့်နေသည်",
    sentRequests: "ပို့ထားသော တောင်းဆိုမှုများ",
    sentRequestsSubtitle: "လက်ခံမှု စောင့်နေသည်",

    directory: "အဖွဲ့ဝင်စာရင်း",
    directoryDescription: "ကျောင်းသားဟောင်း ပရိုဖိုင်များကို ရှာဖွေပါ။",
    friendRequests: "တောင်းဆိုမှုများ",
    friendRequestsDescription:
      "ဝင်လာသော/ပို့ထားသော ချိတ်ဆက်မှုများကို စီမံပါ။",
    connectionsPage: "ချိတ်ဆက်ထားသူများ",
    connectionsDescription: "လက်ခံပြီးသော ချိတ်ဆက်မှုများကို ကြည့်ပါ။",
    settings: "ဆက်တင်များ",
    settingsDescription: "ပရိုဖိုင်နှင့် preference များကို ပြင်ဆင်ပါ။",
    openPage: "စာမျက်နှာ ဖွင့်မည်",

    recentActivity: "နောက်ဆုံး လှုပ်ရှားမှုများ",
    noRecentActivity: "လတ်တလော လှုပ်ရှားမှု မရှိသေးပါ။",
    joinedNetwork: "သည် ကျောင်းသားဟောင်း ကွန်ယက်သို့ ဝင်ရောက်ခဲ့သည်",
    unknownAlumni: "ကျောင်းသားဟောင်းတစ်ဦး",

    quickActions: "အမြန်လုပ်ဆောင်ချက်များ",
    editProfile: "ပရိုဖိုင် ပြင်မည်",
    findAlumni: "ကျောင်းသားဟောင်း ရှာမည်",
    viewRequests: "တောင်းဆိုမှုများ ကြည့်မည်",
    myConnections: "ကျွန်ုပ်၏ ချိတ်ဆက်မှုများ",
  },
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  await connectDB();

  const currentUser: any = await User.findOne({
    email: session.user.email,
  }).lean();

  if (!currentUser) {
    redirect("/login");
  }

  const lang: Lang =
    currentUser.languagePreference === "mm" ? "mm" : "en";

  const t = text[lang];
  const userId = String(currentUser._id);

  const totalAlumni = await User.countDocuments({
    _id: {
      $ne: currentUser._id,
    },
  });

  const connectionsCount = await FriendRequest.countDocuments({
    status: "accepted",
    $or: [
      {
        sender: currentUser._id,
      },
      {
        receiver: currentUser._id,
      },
    ],
  });

  const pendingRequestsCount = await FriendRequest.countDocuments({
    status: "pending",
    receiver: currentUser._id,
  });

  const sentRequestsCount = await FriendRequest.countDocuments({
    status: "pending",
    sender: currentUser._id,
  });

  const recentUsers = await User.find({
    _id: {
      $ne: currentUser._id,
    },
  })
    .sort({
      createdAt: -1,
    })
    .limit(4)
    .select("name createdAt")
    .lean();

  const cards = [
    {
      title: t.directory,
      description: t.directoryDescription,
      href: "/directory",
      gradient: "from-indigo-500 to-purple-500",
    },
    {
      title: t.friendRequests,
      description: t.friendRequestsDescription,
      href: "/friends",
      gradient: "from-pink-500 to-rose-500",
    },
    {
      title: t.connectionsPage,
      description: t.connectionsDescription,
      href: "/connections",
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      title: t.settings,
      description: t.settingsDescription,
      href: "/settings",
      gradient: "from-orange-500 to-amber-500",
    },
  ];

  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="mx-auto max-w-7xl">
        <div className="glass-card overflow-hidden">
          <div className="h-44 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

          <div className="px-6 pb-8">
            <div className="-mt-16 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <Image
                  src={currentUser.image || "/avatar.png"}
                  alt={currentUser.name || t.alumni}
                  width={120}
                  height={120}
                  className="rounded-3xl border-4 border-white object-cover shadow-xl dark:border-slate-900"
                />

                <div>
                  <span className="inline-flex rounded-full border border-indigo-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-indigo-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-indigo-200">
                    {t.dashboardBadge}
                  </span>

                  <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-5xl">
                    {t.welcome}, {currentUser.name || t.alumni}
                  </h1>

                  <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
                    {t.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href={`/profile/${userId}`} className="gradient-btn">
                  {t.myProfile}
                </Link>

                <Link
                  href="/directory"
                  className="rounded-2xl border border-slate-300 bg-white/70 px-5 py-2.5 font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
                >
                  {t.exploreAlumni}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title={t.totalAlumni}
            value={String(totalAlumni)}
            subtitle={t.totalAlumniSubtitle}
          />

          <StatCard
            title={t.connections}
            value={String(connectionsCount)}
            subtitle={t.connectionsSubtitle}
          />

          <StatCard
            title={t.incomingRequests}
            value={String(pendingRequestsCount)}
            subtitle={t.incomingRequestsSubtitle}
          />

          <StatCard
            title={t.sentRequests}
            value={String(sentRequestsCount)}
            subtitle={t.sentRequestsSubtitle}
          />
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group glass-card overflow-hidden transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className={`h-2 bg-gradient-to-r ${card.gradient}`} />

              <div className="p-6">
                <div
                  className={`inline-flex rounded-2xl bg-gradient-to-r ${card.gradient} px-4 py-3 text-lg font-black text-white shadow-lg`}
                >
                  {card.title.charAt(0)}
                </div>

                <h2 className="mt-5 text-2xl font-black">
                  {card.title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {card.description}
                </p>

                <div className="mt-6 flex items-center font-bold text-indigo-600 dark:text-indigo-300">
                  {t.openPage}
                  <span className="ml-2 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="glass-card p-6 lg:col-span-2">
            <h2 className="text-2xl font-black">
              {t.recentActivity}
            </h2>

            <div className="mt-6 space-y-4">
              {recentUsers.length === 0 ? (
                <p className="rounded-2xl border border-slate-200 bg-white/70 p-4 text-slate-500 dark:border-slate-700 dark:bg-slate-900/60">
                  {t.noRecentActivity}
                </p>
              ) : (
                recentUsers.map((user: any) => (
                  <div
                    key={String(user._id)}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/60"
                  >
                    <div className="h-3 w-3 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500" />

                    <p className="font-medium">
                      {lang === "mm"
                        ? `${user.name || t.unknownAlumni}${t.joinedNetwork}`
                        : `${user.name || t.unknownAlumni} ${t.joinedNetwork}`}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-2xl font-black">
              {t.quickActions}
            </h2>

            <div className="mt-6 space-y-3">
              <QuickLink href={`/profile/${userId}`} label={t.myProfile} />
              <QuickLink href="/settings" label={t.editProfile} />
              <QuickLink href="/directory" label={t.findAlumni} />
              <QuickLink href="/friends" label={t.viewRequests} />
              <QuickLink href="/connections" label={t.myConnections} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="glass-card p-6">
      <p className="text-sm font-bold uppercase tracking-widest text-slate-400">
        {title}
      </p>

      <h2 className="mt-3 text-4xl font-black">
        {value}
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

function QuickLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-4 font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-800"
    >
      <span>{label}</span>
      <span>→</span>
    </Link>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-400/20 blur-3xl" />
    </>
  );
}