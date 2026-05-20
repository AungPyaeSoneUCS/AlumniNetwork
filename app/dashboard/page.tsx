// file: app/dashboard/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Users,
  UserCheck,
  UserPlus,
  Send,
  FolderOpen,
  Activity,
  ArrowRight,
} from "lucide-react";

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
    },
    {
      title: t.friendRequests,
      description: t.friendRequestsDescription,
      href: "/friends",
    },
    {
      title: t.connectionsPage,
      description: t.connectionsDescription,
      href: "/connections",
    },
    {
      title: t.settings,
      description: t.settingsDescription,
      href: "/settings",
    },
  ];

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/80 shadow-2xl backdrop-blur-xl">
          <div className="grid min-h-[430px] lg:grid-cols-2">
            <div className="flex items-center bg-white/85 p-6 sm:p-10 lg:p-12">
              <div>
                <span className="inline-flex rounded-full border border-[#25C9C8]/40 bg-[#F8FFFF] px-4 py-2 text-xs font-black uppercase tracking-widest text-[#008B8B] shadow-md">
                  {t.dashboardBadge}
                </span>

                <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <Image
                    src={currentUser.image || "/avatar.png"}
                    alt={currentUser.name || t.alumni}
                    width={120}
                    height={120}
                    className="h-[120px] w-[120px] rounded-3xl border-4 border-white object-cover shadow-2xl"
                  />

                  <div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                      {t.welcome}, {currentUser.name || t.alumni}
                    </h1>

                    <p className="mt-4 max-w-xl text-base font-bold leading-8 text-slate-700">
                      {t.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={`/profile/${userId}`}
                    className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
                  >
                    {t.myProfile}
                  </Link>

                  <Link
                    href="/directory"
                    className="rounded-2xl border border-[#25C9C8]/50 bg-white px-5 py-3 font-black text-[#008B8B] shadow-md transition hover:-translate-y-1 hover:bg-[#F8FFFF] hover:shadow-xl"
                  >
                    {t.exploreAlumni}
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] p-8">
              <div className="absolute left-10 top-10 h-40 w-40 rounded-full bg-white/25 blur-3xl" />
              <div className="absolute bottom-10 right-10 h-52 w-52 rounded-full bg-white/20 blur-3xl" />

              <div className="relative w-full max-w-md rounded-[2rem] border border-[#25C9C8]/30 bg-white/95 p-6 text-black shadow-2xl backdrop-blur-xl">
                <p className="text-sm font-black uppercase tracking-widest text-black">
                  UCSH Alumni Network
                </p>

                <h2 className="mt-4 text-5xl font-black text-black">
                  {connectionsCount}
                </h2>

                <p className="mt-2 text-lg font-bold text-slate-800">
                  {t.connectionsSubtitle}
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <HeroMiniCard
                    label={t.totalAlumni}
                    value={totalAlumni}
                  />

                  <HeroMiniCard
                    label={t.incomingRequests}
                    value={pendingRequestsCount}
                  />

                  <HeroMiniCard
                    label={t.sentRequests}
                    value={sentRequestsCount}
                  />

                  <HeroMiniCard
                    label={t.connections}
                    value={connectionsCount}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Users}
            title={t.totalAlumni}
            value={String(totalAlumni)}
            subtitle={t.totalAlumniSubtitle}
          />

          <StatCard
            icon={UserCheck}
            title={t.connections}
            value={String(connectionsCount)}
            subtitle={t.connectionsSubtitle}
          />

          <StatCard
            icon={UserPlus}
            title={t.incomingRequests}
            value={String(pendingRequestsCount)}
            subtitle={t.incomingRequestsSubtitle}
          />

          <StatCard
            icon={Send}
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
              className="group overflow-hidden rounded-[2rem] border border-[#25C9C8]/25 bg-white/95 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

              <div className="p-6">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-xl font-black text-white shadow-lg">
                  {card.title.charAt(0)}
                </div>

                <h2 className="mt-5 text-2xl font-black text-black">
                  {card.title}
                </h2>

                <p className="mt-3 text-sm font-bold leading-7 text-slate-700">
                  {card.description}
                </p>

                <div className="mt-6 flex items-center font-black text-[#008B8B]">
                  {t.openPage}

                  <ArrowRight
                    size={18}
                    className="ml-2 transition group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-[2rem] border border-[#25C9C8]/25 bg-white/95 p-6 shadow-xl backdrop-blur-xl lg:col-span-2">
            <div className="flex items-center gap-3">
              <Activity className="text-[#008B8B]" />

              <h2 className="text-2xl font-black text-black">
                {t.recentActivity}
              </h2>
            </div>

            <div className="mt-6 space-y-4">
              {recentUsers.length === 0 ? (
                <p className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 font-bold text-slate-700">
                  {t.noRecentActivity}
                </p>
              ) : (
                recentUsers.map((user: any) => (
                  <div
                    key={String(user._id)}
                    className="flex items-center gap-4 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm"
                  >
                    <div className="h-3 w-3 rounded-full bg-[#00BFC4]" />

                    <p className="font-bold text-slate-800">
                      {lang === "mm"
                        ? `${user.name || t.unknownAlumni}${t.joinedNetwork}`
                        : `${user.name || t.unknownAlumni} ${t.joinedNetwork}`}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#25C9C8]/25 bg-white/95 p-6 shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <FolderOpen className="text-[#008B8B]" />

              <h2 className="text-2xl font-black text-black">
                {t.quickActions}
              </h2>
            </div>

            <div className="mt-6 space-y-3">
              <QuickLink
                href={`/profile/${userId}`}
                label={t.myProfile}
              />

              <QuickLink
                href="/settings"
                label={t.editProfile}
              />

              <QuickLink
                href="/directory"
                label={t.findAlumni}
              />

              <QuickLink
                href="/friends"
                label={t.viewRequests}
              />

              <QuickLink
                href="/connections"
                label={t.myConnections}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroMiniCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#25C9C8]/30 bg-white/95 p-4 shadow-lg backdrop-blur">
      <p className="text-2xl font-black text-black">
        {value}
      </p>

      <p className="mt-1 text-xs font-bold leading-5 text-slate-800">
        {label}
      </p>
    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  value,
  subtitle,
}: {
  icon: any;
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="group rounded-[2rem] border border-[#25C9C8]/30 bg-white/95 p-6 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] p-3 text-white shadow-lg transition group-hover:scale-110">
          <Icon size={24} />
        </div>

        <span className="rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-black">
          UCSH
        </span>
      </div>

      <p className="mt-5 text-sm font-black uppercase tracking-widest text-black">
        {title}
      </p>

      <h2 className="mt-3 text-5xl font-black text-black">
        {value}
      </h2>

      <p className="mt-2 text-sm font-bold leading-6 text-slate-700">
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
      className="group flex items-center justify-between rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-4 font-black text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-[#00BFC4] hover:bg-white hover:shadow-lg"
    >
      <span>{label}</span>

      <ArrowRight
        size={18}
        className="text-[#008B8B] transition group-hover:translate-x-1"
      />
    </Link>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}