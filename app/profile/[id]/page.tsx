// file: app/profile/[id]/page.tsx
"use client";

import type React from "react";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FaBriefcase,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
  FaInstagram,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaTelegram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
  FaEllipsis,
  FaPen,
  FaTrash,
  FaThumbsUp,
  FaComment,
  FaPaperPlane,
} from "react-icons/fa6";
import { SiLine, SiViber } from "react-icons/si";

type Lang = "en" | "mm";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  phone?: string;
  email?: string;
  salary?: string;
  website?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

const socialPrefixes = {
  facebook: "facebook.com/",
  telegram: "t.me/",
  instagram: "instagram.com/",
  youtube: "youtube.com/@",
  linkedin: "linkedin.com/in/",
  github: "github.com/",
  tiktok: "tiktok.com/@",
  line: "line.me/R/ti/p/@",
  x: "x.com/",
  twitter: "twitter.com/",
  viber: "viber.com/",
  whatsapp: "wa.me/",
};

type SocialType = keyof typeof socialPrefixes;

const text = {
  en: {
    alumniProfile: "Alumni Profile",
    unknownAlumni: "Unknown Alumni",
    classOf: "Class of",
    editProfile: "Edit Profile",
    about: "About",
    noBio: "No bio added yet.",
    contactInfo: "Contact Info",
    workExperience: "Experience",
    noWorkExperience: "No work experience added yet.",
    socialLinks: "Social Media Platforms",
    phone: "Phone",
    email: "Email",
    sendEmail: "Mail",
    callPhone: "Call",
    notProvided: "Not provided",
    current: "Current",
    unknown: "Unknown",
    editPost: "Edit Post",
    deletePost: "Delete Post",
    like: "Like",
    comment: "Comment",
    readMore: "Read more",
    showLess: "Show less",
    companyContact: "Company Contact Lines",
    writeComment: "Write a comment...",
    employmentType: "Type",
    location: "Location",
    salary: "Salary",
    website: "Website",
    tabs: {
      posts: "Posts",
      about: "About & Contact",
      experience: "Experience",
      social: "Social Media",
    },
  },

  mm: {
    alumniProfile: "ကျောင်းသားဟောင်း ပရိုဖိုင်",
    unknownAlumni: "အမည်မသိ ကျောင်းသားဟောင်း",
    classOf: "ဘွဲ့ရနှစ်",
    editProfile: "ပရိုဖိုင် ပြင်မည်",
    about: "အကြောင်းအရာ",
    noBio: "Bio မထည့်ရသေးပါ။",
    contactInfo: "ဆက်သွယ်ရန် အချက်အလက်",
    workExperience: "လုပ်ငန်းအတွေ့အကြုံ",
    noWorkExperience: "လုပ်ငန်းအတွေ့အကြုံ မထည့်ရသေးပါ။",
    socialLinks: "လူမှုကွန်ရက်များ",
    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    sendEmail: "Mail",
    callPhone: "ဖုန်းခေါ်မည်",
    notProvided: "မထည့်ရသေးပါ",
    current: "လက်ရှိ",
    unknown: "မသိရှိပါ",
    editPost: "ပို့စ်ပြင်ဆင်ရန်",
    deletePost: "ပို့စ်ဖျက်ရန်",
    like: "သဘောကျတယ်",
    comment: "မှတ်ချက်",
    readMore: "ဆက်ဖတ်ရန်",
    showLess: "အကျဉ်းချုံ့မည်",
    companyContact: "ကုမ္ပဏီ ဆက်သွယ်ရန် လိုင်းများ",
    writeComment: "မှတ်ချက်ပေးရန်...",
    employmentType: "အမျိုးအစား",
    location: "တည်နေရာ",
    salary: "လစာ",
    website: "Website",
    tabs: {
      posts: "ပို့စ်များ",
      about: "ကိုယ်ရေးအကျဉ်းနှင့် ဆက်သွယ်ရန်",
      experience: "အတွေ့အကြုံ",
      social: "လူမှုကွန်ရက်",
    },
  },
};

export default function ProfilePage() {
  const params = useParams();
  const id = params?.id as string;

  const [activeTab, setActiveTab] = useState<"posts" | "about" | "experience" | "social">("posts");
  const [profileData, setProfileData] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePostComments, setActivePostComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;

    async function fetchTimelineData() {
      try {
        const userRes = await fetch(`/api/users/${id}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          setProfileData(userData);
        }

        const postsRes = await fetch(`/api/posts?authorId=${id}`);
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData);
        }
      } catch (err) {
        console.error("Error retrieving profile data logs:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTimelineData();
  }, [id]);

  const handleLikeToggle = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "PATCH" });
      if (res.ok) {
        const data = await res.json();
        setPosts(posts.map(p => p._id === postId ? { 
          ...p, 
          likes: data.likes || [],
          likedByMe: Boolean(data.liked)
        } : p));
      }
    } catch (err) {
      console.error("Like sync failure:", err);
    }
  };

  const handleCommentSubmit = async (postId: string) => {
    const textStr = commentInputs[postId];
    if (!textStr || textStr.trim() === "") return;

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: textStr }),
      });
      if (res.ok) {
        const cleanedCommentData = await res.json();
        
        setPosts(posts.map(p => {
          if (p._id === postId) {
            const currentComments = p.comments ? [...p.comments] : [];
            return {
              ...p,
              comments: [...currentComments, {
                ...cleanedCommentData,
                _id: cleanedCommentData._id || String(new Date().getTime()),
                content: cleanedCommentData.content || textStr,
                createdAt: cleanedCommentData.createdAt || new Date().toISOString(),
                author: cleanedCommentData.author || {
                  _id: "",
                  name: "You",
                  image: profileData?.image || "",
                }
              }],
              commentsCount: (p.commentsCount || currentComments.length) + 1
            };
          }
          return p;
        }));
        setCommentInputs(prev => ({ ...prev, [postId]: "" }));
      }
    } catch (err) {
      console.error("Comment submission failure:", err);
    }
  };

  const toggleCommentsView = (postId: string) => {
    setActivePostComments(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F0F2F5]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#25C9C8] border-t-transparent"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F0F2F5] text-sm font-bold text-slate-500">
        Profile missing or unavailable.
      </div>
    );
  }

  const lang: Lang = profileData?.languagePreference === "mm" ? "mm" : "en";
  const t = text[lang];
  const isOwnProfile = profileData?.isOwnProfile ?? false;
  const experiences: Experience[] = Array.isArray(profileData.experiences) ? profileData.experiences : [];
  const profileImage = getUserImage(profileData);

  return (
    <section className="mm min-h-screen bg-[#F0F2F5] text-slate-950 w-full px-0 sm:px-4 py-4">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profile-animate { animation: fadeUp 0.3s ease-out both; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="profile-animate mx-auto w-full max-w-5xl space-y-4">
        
        {/* Header Block Panel */}
        <div className="overflow-hidden bg-white shadow-sm rounded-xl border border-slate-200">
          <div className="relative h-32 bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] sm:h-44">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_32%)]" />
          </div>

          <div className="relative px-4 pb-2 sm:px-6">
            <div className="-mt-12 flex flex-col gap-3 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between border-b border-slate-100 pb-4">
              <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:text-left">
                <Image
                  src={profileImage}
                  alt={profileData.name || t.unknownAlumni}
                  width={120}
                  height={120}
                  priority
                  className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow-sm sm:h-28 sm:w-28 md:h-32 md:w-32"
                />

                <div className="pb-1">
                  <h1 className="break-words text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
                    {profileData.name || t.unknownAlumni}
                  </h1>
                  <p className="break-all text-xs font-semibold text-slate-500">
                    {profileData.email}
                  </p>
                  <div className="mt-1.5 flex flex-wrap justify-center gap-1 sm:justify-start">
                    {profileData.department && (
                      <Badge icon={<FaGraduationCap />} text={profileData.department} />
                    )}
                    {profileData.graduatedYear && (
                      <Badge text={`${t.classOf} ${profileData.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 sm:justify-end pb-1 w-full sm:w-auto">
                <ActionLink
                  icon={<FaEnvelope />}
                  label={t.sendEmail}
                  href={profileData.contactInfo?.email ? `mailto:${profileData.contactInfo.email}` : profileData.email ? `mailto:${profileData.email}` : ""}
                  primary
                />
                <ActionLink
                  icon={<FaPhone />}
                  label={t.callPhone}
                  href={profileData.contactInfo?.phone ? `tel:${profileData.contactInfo.phone}` : ""}
                />
                {isOwnProfile && (
                  <Link
                    href="/settings"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-black text-slate-800 transition hover:bg-slate-200"
                  >
                    {t.editProfile}
                  </Link>
                )}
              </div>
            </div>

            {/* Segment Tab Controls */}
            <div className="mt-2 flex items-center overflow-x-auto gap-1 pt-1 no-scrollbar">
              {(["posts", "about", "experience", "social"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-black transition-all ${
                    activeTab === tab
                      ? "bg-[#25C9C8]/10 text-[#008B8B]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {t.tabs[tab]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Selection Content Views */}
        <div className="w-full">
          {activeTab === "posts" && (
            <div className="space-y-3">
              {posts.map((post) => (
                <div key={post._id.toString()} className="rounded-xl bg-white p-4 shadow-sm border border-slate-200/80 ring-1 ring-slate-200/60 transition-all duration-200 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Image
                        src={profileImage}
                        alt={profileData.name}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="text-xs font-black text-slate-900 transition hover:underline">
                          <Link href={`/profile/${profileData._id}`}>{profileData.name}</Link>
                        </h4>
                        <p className="text-[10px] font-semibold text-slate-400">
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                        </p>
                      </div>
                    </div>

                    {isOwnProfile && (
                      <div className="relative group">
                        <button className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100">
                          <FaEllipsis className="text-xs" />
                        </button>
                        <div className="absolute right-0 top-6 z-10 hidden w-32 rounded-xl bg-white p-1 shadow-md ring-1 ring-black/5 group-hover:block hover:block">
                          <button className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold text-slate-700 transition hover:bg-slate-50">
                            <FaPen className="text-slate-400 text-[10px]" /> {t.editPost}
                          </button>
                          <button className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold text-red-600 transition hover:bg-red-50">
                            <FaTrash className="text-red-400 text-[10px]" /> {t.deletePost}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <PostContentBody content={post.content} t={t} />

                  {post.image && (
                    <div className="relative mt-2 overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                      <img src={post.image} alt="Post Attachment" className="w-full object-cover max-h-72" />
                    </div>
                  )}

                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 px-1 pb-1">
                    <span>{post.likes?.length || 0} Likes</span>
                    <span>{post.comments?.length || post.commentsCount || 0} Comments</span>
                  </div>

                  <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-1 text-[11px] font-bold text-slate-500">
                    <button 
                      onClick={() => handleLikeToggle(post._id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 transition hover:bg-slate-50 ${
                        post.likedByMe ? "text-[#1877F2]" : "text-slate-600"
                      }`}
                    >
                      <FaThumbsUp className="text-xs" /> {t.like}
                    </button>
                    <button 
                      onClick={() => toggleCommentsView(post._id)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 transition hover:bg-slate-50 text-slate-600"
                    >
                      <FaComment className="text-xs" /> {t.comment}
                    </button>
                  </div>

                  {activePostComments[post._id] && (
                    <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
                      <div className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder={t.writeComment}
                          value={commentInputs[post._id] || ""}
                          onChange={(e) => setCommentInputs(prev => ({ ...prev, [post._id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && handleCommentSubmit(post._id)}
                          className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs outline-none focus:border-cyan-500"
                        />
                        <button 
                          onClick={() => handleCommentSubmit(post._id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25C9C8] text-white transition hover:bg-[#008B8B]"
                        >
                          <FaPaperPlane className="text-[10px]" />
                        </button>
                      </div>

                      <div className="space-y-2 pt-1 max-h-64 overflow-y-auto no-scrollbar">
                        {post.comments && post.comments.map((comment: any, cIdx: number) => (
                          <div key={comment._id || cIdx} className="flex gap-2 text-xs items-start">
                            <Image
                              src={comment.author?.image || "/avatar.png"}
                              alt="Author"
                              width={24}
                              height={24}
                              className="h-6 w-6 rounded-full object-cover mt-0.5"
                            />
                            <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-150 max-w-full">
                              <p className="font-black text-slate-900 mb-0.5">{comment.author?.name || "Alumni"}</p>
                              <p className="text-slate-700 leading-4">{comment.content || comment.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "about" && (
            <div className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-5 space-y-4">
                <Card title={t.contactInfo}>
                  <div className="space-y-2.5">
                    <ContactLink icon={<FaPhone />} label={t.phone} value={profileData.contactInfo?.phone} href={profileData.contactInfo?.phone ? `tel:${profileData.contactInfo.phone}` : ""} emptyText={t.notProvided} />
                    <ContactLink icon={<FaEnvelope />} label={t.email} value={profileData.contactInfo?.email || profileData.email} href={profileData.contactInfo?.email ? `mailto:${profileData.contactInfo.email}` : profileData.email ? `mailto:${profileData.email}` : ""} emptyText={t.notProvided} />
                    {profileData.contactInfo?.address && <InfoBox icon={<FaLocationDot />} label="Address" value={profileData.contactInfo.address} emptyText={t.notProvided} />}
                  </div>
                </Card>

                <Card title={t.about}>
                  <p className="whitespace-pre-line break-words text-xs font-semibold leading-6 text-slate-700">
                    {profileData.bio || t.noBio}
                  </p>
                </Card>
              </div>

              <div className="md:col-span-7 space-y-4">
                <Card title="Professional Lines">
                  <div className="space-y-2">
                    <InfoBox icon={<FaBriefcase />} label="Company" value={profileData.contactInfo?.company} emptyText={t.notProvided} />
                    <InfoBox icon={<FaBriefcase />} label="Position" value={profileData.contactInfo?.position} emptyText={t.notProvided} />
                    <InfoBox icon={<FaGraduationCap />} label="Degree" value={profileData.department} emptyText={t.notProvided} />
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "experience" && (
            <Card title={t.workExperience}>
              {experiences.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-xs font-bold text-slate-400">
                  {t.noWorkExperience}
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {experiences.map((experience, index) => (
                    <ExperienceCard key={index} index={index + 1} experience={experience} t={t} />
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === "social" && (
            <Card title={t.socialLinks}>
              <div className="grid grid-cols-2 gap-2 max-w-xl">
                <SocialLink href={profileData.socialLinks?.facebook} icon={<FaFacebook />} label="Facebook" type="facebook" />
                <SocialLink href={profileData.socialLinks?.linkedin} icon={<FaLinkedin />} label="LinkedIn" type="linkedin" />
                <SocialLink href={profileData.socialLinks?.github} icon={<FaGithub />} label="GitHub" type="github" />
                <SocialLink href={profileData.socialLinks?.telegram} icon={<FaTelegram />} label="Telegram" type="telegram" />
                <SocialLink href={profileData.socialLinks?.instagram} icon={<FaInstagram />} label="Instagram" type="instagram" />
                <SocialLink href={profileData.socialLinks?.youtube} icon={<FaYoutube />} label="YouTube" type="youtube" />
                <SocialLink href={profileData.socialLinks?.tiktok} icon={<FaTiktok />} label="TikTok" type="tiktok" />
                <SocialLink href={profileData.socialLinks?.line} icon={<SiLine />} label="Line" type="line" />
                <SocialLink href={profileData.socialLinks?.viber} icon={<SiViber />} label="Viber" type="viber" />
                <SocialLink href={profileData.socialLinks?.whatsapp} icon={<FaWhatsapp />} label="WhatsApp" type="whatsapp" />
                <SocialLink href={profileData.socialLinks?.x || profileData.socialLinks?.twitter} icon={<FaXTwitter />} label="X / Twitter" type="x" />
                
                {profileData.socialLinks?.website && (
                  <a
                    href={normalizeUrl(profileData.socialLinks.website)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-1.5 text-xs font-black text-slate-600 transition-all hover:bg-slate-100 hover:text-[#1877F2] col-span-2"
                  >
                    <span className="text-[#1877F2] text-xs"><FaGlobe /></span>
                    <span className="truncate">{profileData.socialLinks.website}</span>
                  </a>
                )}
              </div>
            </Card>
          )}
        </div>

      </div>
    </section>
  );
}

/* =========================================================================
   COMPONENTS LAYOUT HELPERS (Card definition placed clearly within scope)
========================================================================= */

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl bg-white p-4 shadow-sm border border-slate-200/80 ${className}`}>
      <h2 className="mb-2.5 text-xs font-black text-slate-950 uppercase tracking-wider">{title}</h2>
      {children}
    </section>
  );
}

function PostContentBody({ content, t }: { content: string; t: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!content) return null;
  
  const maxCharacterCap = Math.min(content.length, 3000);
  const standardLimit = content.split("\n").length > 5 || maxCharacterCap > 420;

  return (
    <div className="mt-2.5">
      <p className={`whitespace-pre-line break-words text-xs font-medium leading-5 text-slate-800 ${!isExpanded ? "line-clamp-5" : ""}`}>
        {content.substring(0, isExpanded ? 3000 : content.length)}
      </p>
      {standardLimit && (
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-1 text-[11px] font-black text-[#1877F2] hover:underline block"
        >
          {isExpanded ? t.showLess : t.readMore}
        </button>
      )}
    </div>
  );
}

function ExperienceCard({
  experience,
  index,
  t,
}: {
  experience: Experience;
  index: number;
  t: any;
}) {
  const dateText = experience.isCurrent
    ? `${formatDate(experience.startDate, t)} - ${t.current}`
    : `${formatDate(experience.startDate, t)} - ${formatDate(experience.endDate, t)}`;

  return (
    <article className="rounded-xl border border-slate-150 bg-white p-3.5 transition-all duration-200 hover:bg-slate-50/50 hover:border-slate-300">
      <div className="flex gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E7F3FF] text-xs text-[#1877F2] font-black">
          {index}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 border-b border-slate-100 pb-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wide">
              {t.workExperience} {index}
            </span>
          </div>

          <h3 className="break-words text-xs font-black text-slate-950">
            {experience.position || t.notProvided}
          </h3>
          <p className="break-words text-[11px] font-bold text-slate-500">
            {experience.company || t.notProvided}
          </p>
          <p className="text-[10px] font-semibold text-slate-400">
            {dateText}
          </p>

          {experience.description && (
            <p className="mt-1.5 whitespace-pre-line break-words text-[11px] font-semibold leading-4 text-slate-600 bg-slate-50 p-2 rounded-lg">
              {experience.description}
            </p>
          )}

          <div className="mt-3 grid gap-1 grid-cols-2">
            <MiniInfo label={t.employmentType} value={experience.employmentType || t.notProvided} />
            <MiniInfo label={t.location} value={experience.location || t.notProvided} />
            <MiniInfo label={t.salary} value={experience.salary || t.notProvided} />
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100">
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1.5">{t.companyContact}</p>
            <div className="grid gap-1.5 grid-cols-1">
              <MiniContact icon={<FaPhone />} label={t.phone} value={experience.phone} href={experience.phone ? `tel:${experience.phone}` : ""} emptyText={t.notProvided} />
              <MiniContact icon={<FaEnvelope />} label={t.email} value={experience.email} href={experience.email ? `mailto:${experience.email}` : ""} emptyText={t.notProvided} />
              <MiniContact icon={<FaGlobe />} label={t.website} value={experience.website} href={experience.website || ""} emptyText={t.notProvided} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-1.5">
      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-[10px] font-black text-slate-600">{value}</p>
    </div>
  );
}

function MiniContact({
  icon,
  label,
  value,
  href,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  href: string;
  emptyText: string;
}) {
  if (!value || !href) {
    return (
      <div className="rounded-md bg-slate-50/60 p-1 flex items-center justify-between text-[10px]">
        <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">{label}</span>
        <span className="font-semibold text-slate-400">{emptyText}</span>
      </div>
    );
  }

  return (
    <a
      href={normalizeUrl(href)}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      className="rounded-md bg-slate-50 p-1.5 transition hover:bg-slate-100 flex items-center justify-between text-[10px] w-full"
    >
      <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">{label}</span>
      <div className="flex items-center gap-1 font-black text-[#1877F2] min-w-0">
        <span className="text-[9px]">{icon}</span>
        <span className="truncate max-w-[120px]">{value}</span>
      </div>
    </a>
  );
}

function InfoBox({
  icon,
  label,
  value,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  emptyText: string;
}) {
  return (
    <div className="rounded-xl border border-slate-150 bg-slate-50/60 p-2 flex items-center gap-2.5 transition hover:bg-slate-50 w-full">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-2xs text-xs">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">{label}</p>
        <p className="break-words text-xs font-black text-slate-700">{value || emptyText}</p>
      </div>
    </div>
  );
}

function ContactLink({
  icon,
  label,
  value,
  href,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  href: string;
  emptyText: string;
}) {
  if (!value || !href) {
    return <InfoBox icon={icon} label={label} value={value} emptyText={emptyText} />;
  }

  return (
    <a
      href={normalizeUrl(href)}
      className="flex items-center gap-2.5 rounded-xl border border-slate-150 bg-slate-50/60 p-2 transition hover:bg-slate-100 w-full"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-2xs text-xs">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">{label}</p>
        <p className="break-all text-xs font-black text-[#1877F2]">{value}</p>
      </div>
    </a>
  );
}

function ActionLink({
  icon,
  label,
  href,
  primary,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  primary?: boolean;
}) {
  if (!href) {
    return (
      <div className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-400 w-full sm:w-auto">
        {icon} {label}
      </div>
    );
  }

  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition w-full sm:w-auto ${
        primary ? "bg-[#1877F2] text-white hover:bg-[#166FE5]" : "bg-slate-100 text-slate-800 hover:bg-slate-200"
      }`}
    >
      {icon} {label}
    </a>
  );
}

function SocialLink({
  href,
  icon,
  label,
  type,
}: {
  href?: string | null;
  icon: React.ReactNode;
  label: string;
  type: SocialType;
}) {
  if (!href || href.trim() === "") return null;

  return (
    <a
      href={socialUrl(type, href)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-1.5 text-xs font-black text-slate-600 transition-all hover:bg-slate-100 hover:text-[#1877F2]"
    >
      <span className="text-[#1877F2] text-xs">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

function Badge({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-black text-slate-600">
      {icon} <span className="break-words">{text}</span>
    </span>
  );
}

function getUserImage(user: any) {
  return user.profileImage || user.image || user.googleImage || "/avatar.png";
}

// Global utils configurations mapping layout anchors explicitly
function normalizeUrl(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:") || url.startsWith("tel:")) {
    return url;
  }
  return `https://${url}`;
}

function cleanUsername(value: string) {
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/^facebook\.com\//i, "")
    .replace(/^t\.me\//i, "")
    .replace(/^instagram\.com\//i, "")
    .replace(/^youtube\.com\/@?/i, "")
    .replace(/^linkedin\.com\/in\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/^tiktok\.com\/@?/i, "")
    .replace(/^x\.com\//i, "")
    .replace(/^twitter\.com\//i, "")
    .replace(/^wa\.me\//i, "")
    .replace(/^line\.me\/R\/ti\/p\/@?/i, "")
    .replace(/^@/, "")
    .replace(/\/$/, "");
}

function socialUrl(type: SocialType, value: string) {
  const username = cleanUsername(value);
  if (!username) return "#";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (type === "whatsapp") return `https://wa.me/${username.replace(/[^\d+]/g, "")}`;
  return `https://${socialPrefixes[type]}${username}`;
}

function formatDate(value: string | undefined, t: any) {
  if (!value) return t.unknown;
  const [year, month] = value.split("-");
  if (!year || !month) return value;
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}