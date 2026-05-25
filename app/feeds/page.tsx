"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  HelpCircle,
  ImagePlus,
  Loader2,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Search,
  Send,
  Share2,
  UserRound,
  Users,
} from "lucide-react";

type Category = "General" | "Job" | "Event" | "Announcement" | "Question";

type Post = {
  _id: string;
  content: string;
  category: Category;
  image?: string;
  likes?: string[];
  likedByMe?: boolean;
  commentsCount?: number;
  createdAt?: string;
  author: {
    _id: string;
    name: string;
    image?: string;
  };
};

type CurrentUser = {
  _id?: string;
  name?: string;
  image?: string;
};

type CalendarDay = {
  label: string;
  date: string;
  inMonth: boolean;
};

const categories: Category[] = [
  "General",
  "Job",
  "Event",
  "Announcement",
  "Question",
];

const categoryIcons: Record<Category | "All", React.ReactNode> = {
  All: <FileText size={18} />,
  General: <MessageCircle size={18} />,
  Job: <Briefcase size={18} />,
  Event: <CalendarDays size={18} />,
  Announcement: <Megaphone size={18} />,
  Question: <HelpCircle size={18} />,
};

export default function FeedsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [content, setContent] = useState("");

  const [postCategory, setPostCategory] = useState<Category>("General");
  const [filterCategory, setFilterCategory] = useState("");

  const [authorFilter, setAuthorFilter] = useState<"all" | "me" | string>(
    "all"
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  const [showComposer, setShowComposer] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [showUserFilter, setShowUserFilter] = useState(true);
  const [showCalendarFilter, setShowCalendarFilter] = useState(true);

  useEffect(() => {
    loadCurrentUser();
    loadPosts();
  }, []);

  async function loadCurrentUser() {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.ok) setCurrentUser(await res.json());
    } catch (error) {
      console.error("Load user failed:", error);
    }
  }

  async function loadPosts() {
    try {
      setLoading(true);

      const res = await fetch("/api/posts", { cache: "no-store" });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Load posts failed:", error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  async function createPost() {
    if (!content.trim() || saving) return;

    try {
      setSaving(true);

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: content.trim(),
          category: postCategory,
        }),
      });

      if (!res.ok) throw new Error("Create post failed");

      setContent("");
      setPostCategory("General");
      await loadPosts();
    } catch (error) {
      console.error("Create post failed:", error);
    } finally {
      setSaving(false);
    }
  }

  const authors = useMemo(() => {
    const map = new Map<string, Post["author"]>();

    posts.forEach((post) => {
      if (post.author?._id) map.set(post.author._id, post.author);
    });

    return Array.from(map.values());
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch = search
        ? post.content.toLowerCase().includes(search.toLowerCase())
        : true;

      const matchesCategory = filterCategory
        ? post.category === filterCategory
        : true;

      const matchesAuthor =
        authorFilter === "all"
          ? true
          : authorFilter === "me"
            ? post.author?._id === currentUser?._id
            : post.author?._id === authorFilter;

      const matchesDate = selectedDate
        ? toDateKey(post.createdAt) === selectedDate
        : true;

      return (
        matchesSearch && matchesCategory && matchesAuthor && matchesDate
      );
    });
  }, [
    posts,
    search,
    filterCategory,
    authorFilter,
    selectedDate,
    currentUser?._id,
  ]);

  const postDates = useMemo(() => {
    const set = new Set<string>();

    posts.forEach((post) => {
      const key = toDateKey(post.createdAt);
      if (key) set.add(key);
    });

    return set;
  }, [posts]);

  const monthDays = useMemo<CalendarDay[]>(
    () => buildCalendarDays(calendarMonth),
    [calendarMonth]
  );

  return (
    <main className="h-[calc(100vh-70px)] overflow-hidden bg-[#f4f7fb]">
      <div className="mx-auto grid h-full max-w-[1800px] grid-cols-1 gap-5 px-5 py-5 xl:grid-cols-[320px_minmax(500px,1fr)_390px]">
        <aside className="hidden h-full overflow-hidden xl:block">
          <div className="h-full rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-5 text-lg font-black text-slate-900">
              Categories
            </h2>

            <div className="space-y-3">
              <CategoryButton
                active={!filterCategory}
                icon={categoryIcons.All}
                label="All Posts"
                onClick={() => setFilterCategory("")}
              />

              {categories.map((category) => (
                <CategoryButton
                  key={category}
                  active={filterCategory === category}
                  icon={categoryIcons[category]}
                  label={category}
                  onClick={() => setFilterCategory(category)}
                />
              ))}
            </div>
          </div>
        </aside>

        <section className="flex h-full min-w-0 flex-col overflow-hidden">
          <div className="mb-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowComposer(true);
                setShowSearch(false);
              }}
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition ${
                showComposer
                  ? "border-teal-500 bg-teal-50 text-teal-600 shadow-lg shadow-teal-500/10"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
              title="Create Post"
            >
              <Send size={22} />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowSearch(true);
                setShowComposer(false);
              }}
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition ${
                showSearch
                  ? "border-blue-500 bg-blue-50 text-blue-600 shadow-lg shadow-blue-500/10"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
              title="Search Posts"
            >
              <Search size={22} />
            </button>

            <div>
              <h2 className="text-lg font-black text-slate-900">
                {showComposer ? "Create Post" : "Search Posts"}
              </h2>
              <p className="text-sm font-semibold text-slate-400">
                {showComposer
                  ? "Share something with alumni"
                  : "Search alumni posts"}
              </p>
            </div>
          </div>

          {showComposer && (
            <div className="mb-5 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex gap-4">
                <Avatar src={currentUser?.image} name={currentUser?.name} />

                <div className="flex-1">
                  <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Share something with alumni..."
                    className="min-h-32 w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm font-semibold outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                  />

                  <div className="mt-4 flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setPostCategory(category)}
                        className={`rounded-full px-4 py-2 text-xs font-black transition ${
                          postCategory === category
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 flex justify-between">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-3 text-sm font-black text-slate-700"
                    >
                      <ImagePlus size={18} />
                      Upload Photo
                    </button>

                    <button
                      type="button"
                      onClick={createPost}
                      disabled={saving || !content.trim()}
                      className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-teal-600/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 className="animate-spin" size={18} />
                      ) : (
                        <Send size={18} />
                      )}
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showSearch && (
            <div className="mb-5 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search posts..."
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="space-y-5 pb-10">
              {loading ? (
                <div className="grid min-h-[400px] place-items-center rounded-[32px] bg-white">
                  <Loader2
                    className="animate-spin text-teal-600"
                    size={35}
                  />
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="grid min-h-[400px] place-items-center rounded-[32px] bg-white">
                  <div className="text-center">
                    <MessageCircle
                      className="mx-auto mb-3 text-slate-300"
                      size={45}
                    />
                    <h2 className="text-xl font-black text-slate-700">
                      No posts found
                    </h2>
                  </div>
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="hidden h-full overflow-hidden xl:block">
          <div className="flex h-full flex-col gap-5">
            <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setShowUserFilter(!showUserFilter)}
                className="flex w-full items-center justify-between border-b border-slate-100 px-5 py-4"
              >
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-teal-600" />
                  <span className="font-black text-slate-900">
                    Filter by User
                  </span>
                </div>

                <span className="text-xs font-black text-slate-400">
                  {showUserFilter ? "Hide" : "Show"}
                </span>
              </button>

              {showUserFilter && (
                <div className="p-5">
                  <div className="space-y-2">
                    <AuthorButton
                      active={authorFilter === "all"}
                      name="All Users"
                      image=""
                      onClick={() => setAuthorFilter("all")}
                    />

                    <AuthorButton
                      active={authorFilter === "me"}
                      name="My Posts"
                      image={currentUser?.image}
                      onClick={() => setAuthorFilter("me")}
                    />

                    <div className="my-2 h-px bg-slate-100" />

                    <div className="max-h-[240px] space-y-2 overflow-y-auto pr-1">
                      {authors.map((author) => (
                        <AuthorButton
                          key={author._id}
                          active={authorFilter === author._id}
                          name={author.name}
                          image={author.image}
                          onClick={() => setAuthorFilter(author._id)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setShowCalendarFilter(!showCalendarFilter)}
                className="flex w-full items-center justify-between border-b border-slate-100 px-5 py-4"
              >
                <div className="flex items-center gap-2">
                  <CalendarDays size={18} className="text-blue-600" />
                  <span className="font-black text-slate-900">
                    Calendar Filter
                  </span>
                </div>

                <span className="text-xs font-black text-slate-400">
                  {showCalendarFilter ? "Hide" : "Show"}
                </span>
              </button>

              {showCalendarFilter && (
                <div className="p-5">
                  <CalendarFilter
                    month={calendarMonth}
                    days={monthDays}
                    postDates={postDates}
                    selectedDate={selectedDate}
                    onPrevious={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                    onNext={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                    onSelectDate={(date: string) =>
                      setSelectedDate(selectedDate === date ? "" : date)
                    }
                  />
                </div>
              )}
            </section>
          </div>
        </aside>
      </div>
    </main>
  );
}

function CategoryButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-sm font-black transition ${
        active
          ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200"
          : "text-slate-700 hover:bg-slate-50"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <article className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
      <div className="p-6">
        <div className="flex gap-4">
          <Avatar src={post.author?.image} name={post.author?.name} />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-black text-slate-900">
                  {post.author?.name || "Unknown User"}
                </h3>

                <p className="text-sm font-semibold text-slate-400">
                  {formatTime(post.createdAt)}
                </p>
              </div>

              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <MoreHorizontal size={20} />
              </button>
            </div>

            <p className="mt-5 whitespace-pre-wrap text-[15px] font-medium leading-8 text-slate-800">
              {post.content}
            </p>
          </div>
        </div>
      </div>

      {post.image && (
        <div className="relative min-h-[320px] bg-slate-100">
          <Image
            src={post.image}
            alt="post image"
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="px-6 pb-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm font-semibold text-slate-400">
          <span>{post.likes?.length || 0} likes</span>
          <span>{post.commentsCount || 0} comments</span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3">
          <ActionButton icon={<Heart size={18} />} label="Like" />
          <ActionButton icon={<MessageCircle size={18} />} label="Comment" />
          <ActionButton icon={<Share2 size={18} />} label="Share" />
        </div>
      </div>
    </article>
  );
}

function AuthorButton({
  active,
  name,
  image,
  onClick,
}: {
  active: boolean;
  name: string;
  image?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl p-3 transition ${
        active ? "bg-teal-50 ring-1 ring-teal-200" : "hover:bg-slate-50"
      }`}
    >
      <Avatar src={image} name={name} />

      <span className="line-clamp-1 text-sm font-black text-slate-800">
        {name}
      </span>
    </button>
  );
}

function CalendarFilter({
  month,
  days,
  postDates,
  selectedDate,
  onPrevious,
  onNext,
  onSelectDate,
}: {
  month: Date;
  days: CalendarDay[];
  postDates: Set<string>;
  selectedDate: string;
  onPrevious: () => void;
  onNext: () => void;
  onSelectDate: (date: string) => void;
}) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevious}
          className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"
        >
          <ChevronLeft size={18} />
        </button>

        <h3 className="text-sm font-black">
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button
          type="button"
          onClick={onNext}
          className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-black text-slate-400">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const hasPost = postDates.has(day.date);
          const active = selectedDate === day.date;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              className={`relative grid h-10 place-items-center rounded-full text-sm font-black transition ${
                active
                  ? "bg-teal-600 text-white"
                  : day.inMonth
                    ? "hover:bg-slate-100"
                    : "text-slate-300"
              }`}
            >
              {day.label}

              {hasPost && (
                <span
                  className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                    active ? "bg-white" : "bg-teal-500"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ActionButton({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      className="inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black text-slate-600 hover:bg-slate-50"
    >
      {icon}
      {label}
    </button>
  );
}

function Avatar({ src, name }: { src?: string; name?: string }) {
  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-200">
      {src ? (
        <Image src={src} alt={name || "user"} fill className="object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center text-slate-400">
          <UserRound size={22} />
        </div>
      )}
    </div>
  );
}

function toDateKey(value?: string) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function buildCalendarDays(month: Date): CalendarDay[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const startDate = new Date(year, monthIndex, 1 - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(startDate);

    date.setDate(startDate.getDate() + index);

    return {
      label: String(date.getDate()),
      date: toDateKey(date.toISOString()),
      inMonth: date.getMonth() === monthIndex,
    };
  });
}

function formatTime(value?: string) {
  if (!value) return "Just now";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}