// file: app/profile/[id]/page.tsx

import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  FaBriefcase,
  FaBuilding,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaTelegram,
  FaUserTie,
  FaXTwitter,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

type Props = {
  params: {
    id: string;
  };
};

export default async function ProfilePage({ params }: Props) {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  await connectDB();

  const currentUser = await User.findOne({
    email: session.user.email,
  });

  if (!currentUser) {
    redirect("/login");
  }

  const user: any = await User.findById(params.id).select("-password").lean();

  if (!user) {
    notFound();
  }

  const isOwnProfile = String(currentUser._id) === String(user._id);

  let connectionStatus = "none";
  let requestId = "";

  if (!isOwnProfile) {
    const request: any = await FriendRequest.findOne({
      $or: [
        {
          sender: currentUser._id,
          receiver: user._id,
        },
        {
          sender: user._id,
          receiver: currentUser._id,
        },
      ],
    }).lean();

    if (request) {
      requestId = String(request._id);

      if (request.status === "accepted") {
        connectionStatus = "connected";
      } else if (String(request.sender) === String(currentUser._id)) {
        connectionStatus = "sent";
      } else {
        connectionStatus = "received";
      }
    }
  }

  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="mx-auto max-w-6xl">
        <div className="glass-card overflow-hidden">
          <div className="h-52 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

          <div className="px-6 pb-8">
            <div className="-mt-20 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <Image
                  src={user.image || "/avatar.png"}
                  alt={user.name || "Profile"}
                  width={150}
                  height={150}
                  className="rounded-3xl border-4 border-white object-cover shadow-xl dark:border-slate-900"
                />

                <div>
                  <span className="inline-flex rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-widest text-indigo-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-indigo-200">
                    Alumni Profile
                  </span>

                  <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                    {user.name || "Unknown Alumni"}
                  </h1>

                  <p className="mt-2 text-slate-500">{user.email}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {user.department && (
                      <Badge icon={<FaGraduationCap />} text={user.department} />
                    )}

                    {user.graduatedYear && (
                      <Badge text={`Class of ${user.graduatedYear}`} />
                    )}

                    {connectionStatus === "connected" && !isOwnProfile && (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700 dark:bg-green-900/40 dark:text-green-300">
                        Connected
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {isOwnProfile ? (
                  <Link href="/settings" className="gradient-btn">
                    Edit Profile
                  </Link>
                ) : (
                  <ConnectionButton
                    status={connectionStatus}
                    requestId={requestId}
                    receiverId={String(user._id)}
                  />
                )}

                <Link
                  href="/directory"
                  className="rounded-2xl border border-slate-300 bg-white/70 px-5 py-2.5 font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
                >
                  Back
                </Link>
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <SectionCard title="About">
                  <p className="leading-8 text-slate-600 dark:text-slate-300">
                    {user.bio || "No bio added yet."}
                  </p>
                </SectionCard>

                <SectionCard title="Personal Contact">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ContactLink
                      icon={<FaPhone />}
                      label="Phone"
                      value={user.personalContact?.phone}
                      href={
                        user.personalContact?.phone
                          ? `tel:${user.personalContact.phone}`
                          : ""
                      }
                    />

                    <ContactLink
                      icon={<FaEnvelope />}
                      label="Email"
                      value={user.personalContact?.email}
                      href={
                        user.personalContact?.email
                          ? `mailto:${user.personalContact.email}`
                          : ""
                      }
                    />

                    <ContactInfo
                      icon={<FaLocationDot />}
                      label="Address"
                      value={user.personalContact?.address}
                    />
                  </div>
                </SectionCard>

                <SectionCard title="Professional Contact">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ContactInfo
                      icon={<FaBuilding />}
                      label="Company"
                      value={user.professionalContact?.company}
                    />

                    <ContactInfo
                      icon={<FaUserTie />}
                      label="Position"
                      value={user.professionalContact?.position}
                    />

                    <ContactLink
                      icon={<FaEnvelope />}
                      label="Work Email"
                      value={user.professionalContact?.email}
                      href={
                        user.professionalContact?.email
                          ? `mailto:${user.professionalContact.email}`
                          : ""
                      }
                    />

                    <ContactLink
                      icon={<FaPhone />}
                      label="Work Phone"
                      value={user.professionalContact?.phone}
                      href={
                        user.professionalContact?.phone
                          ? `tel:${user.professionalContact.phone}`
                          : ""
                      }
                    />
                  </div>
                </SectionCard>
              </div>

              <aside className="space-y-6">
                <SectionCard title="Social Links">
                  <div className="space-y-3">
                    <SocialLink
                      href={user.socialLinks?.facebook}
                      icon={<FaFacebook />}
                      label="Facebook"
                    />

                    <SocialLink
                      href={user.socialLinks?.telegram}
                      icon={<FaTelegram />}
                      label="Telegram"
                    />

                    <SocialLink
                      href={user.socialLinks?.twitter}
                      icon={<FaXTwitter />}
                      label="X / Twitter"
                    />

                    <SocialLink
                      href={user.socialLinks?.line}
                      icon={<SiLine />}
                      label="Line"
                    />

                    <SocialLink
                      href={user.socialLinks?.linkedin}
                      icon={<FaLinkedin />}
                      label="LinkedIn"
                    />

                    <SocialLink
                      href={user.socialLinks?.github}
                      icon={<FaGithub />}
                      label="GitHub"
                    />

                    <SocialLink
                      href={user.socialLinks?.website}
                      icon={<FaGlobe />}
                      label="Website"
                    />
                  </div>
                </SectionCard>

                <SectionCard title="Quick Contact">
                  <div className="space-y-3">
                    <ContactAction
                      icon={<FaEnvelope />}
                      label="Send Email"
                      href={
                        user.personalContact?.email
                          ? `mailto:${user.personalContact.email}`
                          : user.email
                            ? `mailto:${user.email}`
                            : ""
                      }
                    />

                    <ContactAction
                      icon={<FaPhone />}
                      label="Call Phone"
                      href={
                        user.personalContact?.phone
                          ? `tel:${user.personalContact.phone}`
                          : ""
                      }
                    />
                  </div>
                </SectionCard>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ConnectionButton({
  status,
  requestId,
  receiverId,
}: {
  status: string;
  requestId: string;
  receiverId: string;
}) {
  if (status === "connected") {
    return (
      <button
        disabled
        className="rounded-2xl bg-green-100 px-5 py-2.5 font-bold text-green-700 dark:bg-green-900/40 dark:text-green-300"
      >
        Connected
      </button>
    );
  }

  if (status === "sent") {
    return (
      <form action="/api/friends/cancel" method="POST">
        <input type="hidden" name="requestId" value={requestId} />

        <button className="rounded-2xl bg-yellow-100 px-5 py-2.5 font-bold text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300">
          Cancel Request
        </button>
      </form>
    );
  }

  if (status === "received") {
    return (
      <form action="/api/friends/accept" method="POST">
        <input type="hidden" name="requestId" value={requestId} />

        <button className="gradient-btn">Accept Request</button>
      </form>
    );
  }

  return (
    <form action="/api/friends/request" method="POST">
      <input type="hidden" name="receiverId" value={receiverId} />

      <button className="gradient-btn">Connect</button>
    </form>
  );
}

function Badge({
  icon,
  text,
}: {
  icon?: React.ReactNode;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
      {icon}
      {text}
    </span>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/30 bg-white/75 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <h2 className="mb-5 text-2xl font-black">{title}</h2>
      {children}
    </div>
  );
}

function ContactInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm dark:from-slate-800 dark:to-slate-900">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
          {icon}
        </span>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 break-words font-semibold">
            {value || "Not provided"}
          </p>
        </div>
      </div>
    </div>
  );
}

function ContactLink({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  href: string;
}) {
  if (!value || !href) {
    return <ContactInfo icon={icon} label={label} value={value} />;
  }

  return (
    <a
      href={href}
      className="rounded-2xl bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:from-slate-800 dark:to-slate-900"
    >
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
          {icon}
        </span>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 break-words font-semibold text-indigo-600 dark:text-indigo-300">
            {value}
          </p>
        </div>
      </div>
    </a>
  );
}

function ContactAction({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  if (!href) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-slate-400 dark:bg-slate-800">
        <span className="text-xl">{icon}</span>
        <span className="font-semibold">{label}</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 font-semibold shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-100 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-900/40"
    >
      <span className="text-xl text-indigo-500">{icon}</span>
      <span>{label}</span>
    </a>
  );
}

function SocialLink({
  href,
  icon,
  label,
}: {
  href?: string | null;
  icon: React.ReactNode;
  label: string;
}) {
  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 font-semibold shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-100 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-900/40"
    >
      <span className="text-xl text-indigo-500">{icon}</span>
      <span>{label}</span>
    </a>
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