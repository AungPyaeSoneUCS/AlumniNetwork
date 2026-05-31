// file: app/feeds/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit,
  Filter,
  ThumbsUp,
  MessageCircle,
  MoreVertical,
  Search,
  Send,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { useI18n } from "@/components/providers";

type Category = "General" | "Job" | "Event" | "Announcement" | "Question";

type Comment = {
  _id: string;
  content: string;
  createdAt?: string;
  author: {
    _id: string;
    name: string;
    image?: string;
    department?: string;
    degree?: string;
    graduatedYear?: number | null;
  };
};

type Post = {
  _id: string;
  content: string;
  category: Category;
  image?: string;
  likes?: string[];
  likedByMe?: boolean;
  comments?: Comment[];
  commentsCount?: number;
  isEdited?: boolean;
  createdAt?: string;
  updatedAt?: string;
  author: {
    _id: string;
    name: string;
    email?: string;
    image?: string;
    department?: string;
    degree?: string;
    graduatedYear?: number | null;
  };
  isOwner?: boolean;
};

const categories: Category[] = [
  "General",
  "Job",
  "Event",
  "Announcement",
  "Question",
];

type Lang = "en" | "mm";

const text = {
  en: {
    searchPosts: "Search posts...",
    clear: "Clear",
    allAuthors: "All Authors",
    all: "All",
    showing: "Showing",
    postSingular: "post",
    postPlural: "posts",
    on: "on",
    shareUpdate: "Share an update with alumni...",
    posting: "Posting...",
    post: "Post",
    cancel: "Cancel",
    loadingPosts: "Loading posts...",
    noPosts: "No posts found",
    noPostsText: "Create a post or try another filter.",
    editPost: "Edit Post",
    saving: "Saving...",
    saveChanges: "Save Changes",
    deleteConfirm: "Delete this post?",
    createFailed: "Failed to create post",
    updateFailed: "Failed to update post",
    deleteFailed: "Failed to delete post",
    commentFailed: "Failed to comment",
    edited: "Edited",
    alumni: "Alumni",
    unknownAlumni: "Unknown Alumni",
    edit: "Edit",
    delete: "Delete",
    showLess: "Show less",
    readMore: "Read more",
    like: "Like",
    liked: "Liked",
    comment: "Comment",
    comments: "Comments",
    reactions: "Reactions",
    writeComment: "Write a comment...",
    noComments: "No comments yet.",
    viewProfile: "View profile",
    clearSelectedDate: "Clear selected date",
  },
  mm: {
    searchPosts: "Post များ ရှာမည်...",
    clear: "ရှင်းမည်",
    allAuthors: "ရေးသားသူအားလုံး",
    all: "အားလုံး",
    showing: "ပြနေသည်",
    postSingular: "post",
    postPlural: "posts",
    on: "နေ့စွဲ",
    shareUpdate: "Alumni များအတွက် အကြောင်းအရာ ရေးပါ...",
    posting: "တင်နေသည်...",
    post: "တင်မည်",
    cancel: "မလုပ်တော့ပါ",
    loadingPosts: "Post များ ဖွင့်နေသည်...",
    noPosts: "Post မတွေ့ပါ",
    noPostsText: "Post အသစ်တင်ပါ သို့မဟုတ် filter ပြောင်းပါ။",
    editPost: "Post ပြင်မည်",
    saving: "သိမ်းနေသည်...",
    saveChanges: "သိမ်းမည်",
    deleteConfirm: "ဒီ post ကို ဖျက်မှာ သေချာပါသလား?",
    createFailed: "Post တင်၍မရပါ",
    updateFailed: "Post ပြင်၍မရပါ",
    deleteFailed: "Post ဖျက်၍မရပါ",
    commentFailed: "Comment ရေး၍မရပါ",
    edited: "ပြင်ထားသည်",
    alumni: "ကျောင်းသားဟောင်း",
    unknownAlumni: "အမည်မသိ ကျောင်းသားဟောင်း",
    edit: "ပြင်မည်",
    delete: "ဖျက်မည်",
    showLess: "အနည်းငယ်သာပြမည်",
    readMore: "ပိုမိုဖတ်မည်",
    like: "ကြိုက်သည်",
    liked: "ကြိုက်ပြီး",
    comment: "မှတ်ချက်",
    comments: "မှတ်ချက်များ",
    reactions: "တုံ့ပြန်မှုများ",
    writeComment: "Comment ရေးပါ...",
    noComments: "Comment မရှိသေးပါ။",
    viewProfile: "Profile ကြည့်မည်",
    clearSelectedDate: "ရွေးထားသောနေ့စွဲ ရှင်းမည်",
  },
};

const categoryText: Record<Lang, Record<Category | "All", string>> = {
  en: {
    All: "All",
    General: "General",
    Job: "Job",
    Event: "Event",
    Announcement: "Announcement",
    Question: "Question",
  },
  mm: {
    All: "အားလုံး",
    General: "အထွေထွေ",
    Job: "အလုပ်အကိုင်",
    Event: "ပွဲအစီအစဉ်",
    Announcement: "ကြေညာချက်",
    Question: "မေးခွန်း",
  },
};

function getAlumniDegree(user?: { degree?: string; department?: string }) {
  return user?.degree || user?.department || "";
}


function toDateKey(value?: string | Date) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function FeedsPage() {
  const { lang } = useI18n();
  const currentLang: Lang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [composerActive, setComposerActive] = useState(false);
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState<Category>("General");

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("General");

  useEffect(() => {
    function handleSearchToggle() {
      setShowFilters((value) => {
        const nextValue = !value;

        if (nextValue) {
          window.setTimeout(() => {
            document.getElementById("page-search")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 80);
        }

        return nextValue;
      });
    }

    window.addEventListener("alumni-search-toggle", handleSearchToggle);

    return () => {
      window.removeEventListener("alumni-search-toggle", handleSearchToggle);
    };
  }, []);

  async function loadPosts() {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (search.trim()) params.set("q", search.trim());
      if (filterCategory) params.set("category", filterCategory);

      const res = await fetch(`/api/posts?${params.toString()}`, {
        cache: "no-store",
      });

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

  useEffect(() => {
    const timer = setTimeout(loadPosts, 300);
    return () => clearTimeout(timer);
  }, [search, filterCategory]);

  const authors = useMemo(() => {
    const map = new Map<string, string>();

    posts.forEach((post) => {
      if (post.author?._id) {
        map.set(post.author._id, post.author.name || "Unknown Alumni");
      }
    });

    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [posts]);

  const postedDateKeys = useMemo(() => {
    return new Set(
      posts
        .map((post) => toDateKey(post.createdAt))
        .filter((dateKey) => dateKey)
    );
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchAuthor = filterAuthor
        ? post.author?._id === filterAuthor
        : true;

      const matchDate = selectedDate
        ? toDateKey(post.createdAt) === selectedDate
        : true;

      return matchAuthor && matchDate;
    });
  }, [posts, filterAuthor, selectedDate]);

  async function createPost() {
    if (!content.trim() || saving) return;

    setSaving(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          category: postCategory,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || t.createFailed);
        return;
      }

      const newPost = await res.json();

      setPosts((prev) => [newPost, ...prev]);
      setContent("");
      setPostCategory("General");
      setComposerActive(false);
    } catch (error) {
      console.error("Create post failed:", error);
      alert(t.createFailed);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(post: Post) {
    setEditingPost(post);
    setEditContent(post.content);
    setEditCategory(post.category || "General");
  }

  async function updatePost() {
    if (!editingPost || !editContent.trim() || saving) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/posts/${editingPost._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: editContent,
          category: editCategory,
          image: editingPost.image || "",
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || t.updateFailed);
        return;
      }

      const updatedPost = await res.json();

      setPosts((prev) =>
        prev.map((post) => (post._id === updatedPost._id ? updatedPost : post))
      );

      setEditingPost(null);
      setEditContent("");
      setEditCategory("General");
    } catch (error) {
      console.error("Update post failed:", error);
      alert(t.updateFailed);
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(postId: string) {
    if (!confirm(t.deleteConfirm)) return;

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || t.deleteFailed);
        return;
      }

      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error("Delete post failed:", error);
      alert(t.deleteFailed);
    }
  }

  async function toggleLike(postId: string) {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "PATCH",
      });

      if (!res.ok) return;

      const data = await res.json();

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                likes: data.likes || [],
                likedByMe: Boolean(data.liked),
              }
            : post
        )
      );
    } catch (error) {
      console.error("Like failed:", error);
    }
  }

  function updatePostComments(postId: string, comments: Comment[]) {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId
          ? {
              ...post,
              comments,
              commentsCount: comments.length,
            }
          : post
      )
    );
  }

  function clearFilters() {
    setSearch("");
    setFilterCategory("");
    setFilterAuthor("");
    setSelectedDate("");
    setCalendarMonth(new Date());
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#F1FFFF] px-3 py-5 text-slate-950 sm:px-4 sm:py-8">
      <GradientBackground />

      <style>{`
        @keyframes feedFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes filterDrop {
          from { opacity: 0; transform: translateY(-14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .feed-animate {
          animation: feedFadeUp 0.42s ease-out both;
        }

        .filter-animate {
          animation: filterDrop 0.28s ease-out both;
        }
      `}</style>

      <div className="relative z-10 mx-auto w-full max-w-3xl space-y-5">
        {showFilters && (
          <div
            id="page-search"
            className="filter-animate scroll-mt-28 rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-5"
          >
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.searchPosts}
                  className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 text-sm font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg"
                >
                  {t.clear}
                </button>

                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="rounded-2xl border border-red-100 bg-red-50 px-5 py-3 text-sm font-black text-red-500 shadow-sm transition hover:-translate-y-0.5 hover:bg-red-100 hover:shadow-lg"
                >
                  {currentLang === "mm" ? "ဖျောက်မည်" : "Hide"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
              <div className="space-y-4">
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />

                  <select
                    value={filterAuthor}
                    onChange={(event) => setFilterAuthor(event.target.value)}
                    className="w-full appearance-none rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                  >
                    <option value="">{t.allAuthors}</option>
                    {authors.map((author) => (
                      <option key={author.id} value={author.id}>
                        {author.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <CategoryButton
                    active={!filterCategory}
                    label={categoryText[currentLang].All}
                    onClick={() => setFilterCategory("")}
                  />

                  {categories.map((item) => (
                    <CategoryButton
                      key={item}
                      active={filterCategory === item}
                      label={categoryText[currentLang][item]}
                      onClick={() => setFilterCategory(item)}
                    />
                  ))}
                </div>

                {(filterAuthor || selectedDate || search || filterCategory) && (
                  <div className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 text-xs font-black text-[#008B8B]">
                    {t.showing} {filteredPosts.length} {filteredPosts.length === 1 ? t.postSingular : t.postPlural}
                    {selectedDate ? ` ${t.on} ${selectedDate}` : ""}
                  </div>
                )}
              </div>

              <PostCalendar
                month={calendarMonth}
                selectedDate={selectedDate}
                postedDateKeys={postedDateKeys}
                onMonthChange={setCalendarMonth}
                onSelectDate={setSelectedDate}
                t={t}
                currentLang={currentLang}
              />
            </div>
          </div>
        )}

        <div className="feed-animate rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-5">
          <textarea
            value={content}
            onFocus={() => setComposerActive(true)}
            onChange={(event) => {
              setContent(event.target.value);
              setComposerActive(true);
            }}
            rows={composerActive || content ? 5 : 1}
            placeholder={t.shareUpdate}
            className="w-full resize-none rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-4 py-3 text-sm font-bold leading-7 text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
          />

          {(composerActive || content) && (
            <div className="filter-animate mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                value={postCategory}
                onChange={(event) =>
                  setPostCategory(event.target.value as Category)
                }
                className="rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:w-48"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {categoryText[currentLang][item]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={createPost}
                disabled={!content.trim() || saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />
                {saving ? t.posting : t.post}
              </button>

              {!content && (
                <button
                  type="button"
                  onClick={() => setComposerActive(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-500 transition hover:bg-slate-50"
                >
                  {t.cancel}
                </button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <EmptyState text={t.loadingPosts} />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            text={t.noPosts}
            subText={t.noPostsText}
          />
        ) : (
          filteredPosts.map((post, index) => (
            <PostCard
              key={post._id}
              post={post}
              index={index}
              onEdit={startEdit}
              onDelete={deletePost}
              onLike={toggleLike}
              onCommentsChange={updatePostComments}
              t={t}
              currentLang={currentLang}
            />
          ))
        )}
      </div>

      {editingPost && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-slate-950">
                {t.editPost}
              </h2>

              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <textarea
                value={editContent}
                onChange={(event) => setEditContent(event.target.value)}
                rows={6}
                className="w-full resize-none rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-4 py-3 text-sm font-bold leading-7 text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
              />

              <select
                value={editCategory}
                onChange={(event) =>
                  setEditCategory(event.target.value as Category)
                }
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {categoryText[currentLang][item]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={updatePost}
                disabled={!editContent.trim() || saving}
                className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? t.saving : t.saveChanges}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function PostCalendar({
  month,
  selectedDate,
  postedDateKeys,
  onMonthChange,
  onSelectDate,
  t,
  currentLang,
}: {
  month: Date;
  selectedDate: string;
  postedDateKeys: Set<string>;
  onMonthChange: (date: Date) => void;
  onSelectDate: (date: string) => void;
  t: (typeof text)[Lang];
  currentLang: Lang;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startBlankCount = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const cells: Array<number | null> = [
    ...Array.from({ length: startBlankCount }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  function moveMonth(step: number) {
    onMonthChange(new Date(year, monthIndex + step, 1));
  }

  return (
    <div className="rounded-[1.5rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} className="text-[#008B8B]" />
          <h3 className="text-sm font-black text-slate-900">
            {month.toLocaleDateString(currentLang === "mm" ? "my-MM" : "en-US", {
              month: "long",
              year: "numeric",
            })}
          </h3>
        </div>

        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            className="rounded-xl bg-white p-2 text-[#008B8B] shadow-sm transition hover:bg-[#94EFEE]/50"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => moveMonth(1)}
            className="rounded-xl bg-white p-2 text-[#008B8B] shadow-sm transition hover:bg-[#94EFEE]/50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <div key={`${day}-${index}`} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`blank-${index}`} className="h-9" />;
          }

          const dateKey = toDateKey(new Date(year, monthIndex, day));
          const hasPost = postedDateKeys.has(dateKey);
          const active = selectedDate === dateKey;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(active ? "" : dateKey)}
              className={`relative flex h-9 items-center justify-center rounded-xl text-xs font-black transition ${
                active
                  ? "bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-md"
                  : hasPost
                    ? "bg-white text-slate-900 hover:bg-[#94EFEE]/50"
                    : "text-slate-400 hover:bg-white"
              }`}
            >
              {day}

              {hasPost && (
                <span
                  className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                    active ? "bg-white" : "bg-green-500"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <button
          type="button"
          onClick={() => onSelectDate("")}
          className="mt-3 w-full rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-2 text-xs font-black text-[#008B8B] transition hover:bg-[#94EFEE]/40"
        >
          {t.clearSelectedDate}
        </button>
      )}
    </div>
  );
}

function PostCard({
  post,
  index,
  onEdit,
  onDelete,
  onLike,
  onCommentsChange,
  t,
  currentLang,
}: {
  post: Post;
  index: number;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => void;
  onLike: (id: string) => void;
  onCommentsChange: (postId: string, comments: Comment[]) => void;
  t: (typeof text)[Lang];
  currentLang: Lang;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commenting, setCommenting] = useState(false);

  const [localComments, setLocalComments] = useState<Comment[]>(
    post.comments || []
  );

  useEffect(() => {
    setLocalComments(post.comments || []);
  }, [post.comments]);

  const needsReadMore = post.content.length > 420;
  const liked = Boolean(post.likedByMe);
  const commentsCount = localComments.length || post.commentsCount || 0;

  async function submitComment() {
    if (!commentText.trim() || commenting) return;

    setCommenting(true);

    try {
      const res = await fetch(`/api/posts/${post._id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: commentText,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || t.commentFailed);
        return;
      }

      const newComment = await res.json();
      const nextComments = [...localComments, newComment];

      setLocalComments(nextComments);
      onCommentsChange(post._id, nextComments);
      setCommentText("");
      setShowComments(true);
    } catch (error) {
      console.error("Comment failed:", error);
      alert(t.commentFailed);
    } finally {
      setCommenting(false);
    }
  }

  return (
    <article
      className="feed-animate overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/90 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem]"
      style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
    >
      <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Link
            href={`/profile/${post.author?._id}`}
            title={t.viewProfile}
            className="shrink-0 transition hover:scale-105"
          >
            <Image
              src={post.author?.image || "/avatar.png"}
              alt={post.author?.name || t.alumni}
              width={52}
              height={52}
              className="h-[52px] w-[52px] rounded-2xl object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              href={`/profile/${post.author?._id}`}
              title={t.viewProfile}
              className="inline-flex max-w-full items-center gap-2 hover:text-[#008B8B]"
            >
              <h2 className="break-words text-base font-black text-slate-950 transition hover:text-[#008B8B]">
                {post.author?.name || t.unknownAlumni}
              </h2>
            </Link>

            <p className="mt-0.5 line-clamp-1 text-xs font-bold text-slate-500">
              {getAlumniDegree(post.author) || t.alumni}
              {post.author?.graduatedYear
                ? ` • ${post.author.graduatedYear}`
                : ""}
            </p>

            <p className="mt-0.5 text-xs font-bold text-slate-400">
              {formatDate(post.createdAt, currentLang)}
              {post.isEdited ? ` • ${t.edited}` : ""}
            </p>
          </div>

          <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
            {categoryText[currentLang][post.category]}
          </span>

          {post.isOwner && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-[#F8FFFF] hover:text-[#008B8B]"
              >
                <MoreVertical size={18} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-10 z-20 w-36 overflow-hidden rounded-2xl border border-[#25C9C8]/20 bg-white shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(post);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-black text-slate-700 hover:bg-[#F8FFFF]"
                  >
                    <Edit size={15} />
                    {t.edit}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(post._id);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-black text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    {t.delete}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <p
          className={`mt-5 whitespace-pre-line break-words text-sm font-bold leading-7 text-slate-700 sm:text-base ${
            expanded ? "" : "line-clamp-5"
          }`}
        >
          {post.content}
        </p>

        {needsReadMore && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="mt-2 text-sm font-black text-[#008B8B] hover:underline"
          >
            {expanded ? t.showLess : t.readMore}
          </button>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#25C9C8]/20 pt-4">
          <ActionButton
            active={liked}
            icon={
              <ThumbsUp
                size={18}
                className={liked ? "fill-[#1877F2] text-[#1877F2]" : ""}
              />
            }
            label={`${post.likes?.length || 0} ${liked ? t.liked : t.like}`}
            onClick={() => onLike(post._id)}
          />

          <ActionButton
            active={showComments}
            icon={<MessageCircle size={18} />}
            label={`${commentsCount} ${commentsCount === 1 ? t.comment : t.comments}`}
            onClick={() => setShowComments((value) => !value)}
          />
        </div>

        {showComments && (
          <div className="mt-4 space-y-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-3">
            <div className="flex gap-2">
              <input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitComment();
                }}
                placeholder={t.writeComment}
                className="min-w-0 flex-1 rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
              />

              <button
                type="button"
                onClick={submitComment}
                disabled={!commentText.trim() || commenting}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] font-black text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} />
              </button>
            </div>

            {localComments.length === 0 ? (
              <p className="px-2 text-sm font-bold text-slate-500">
                {t.noComments}
              </p>
            ) : (
              <div className="space-y-3">
                {localComments.map((comment) => (
                  <div key={comment._id} className="flex items-start gap-3">
                    <Image
                      src={comment.author.image || "/avatar.png"}
                      alt={comment.author.name || t.alumni}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-xl object-cover"
                    />

                    <div className="min-w-0 flex-1 rounded-2xl bg-white px-4 py-3 shadow-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-slate-900">
                          {comment.author.name || t.unknownAlumni}
                        </p>

                        <span className="text-xs font-bold text-slate-400">
                          {formatDate(comment.createdAt, currentLang)}
                        </span>
                      </div>

                      <p className="mt-1 whitespace-pre-line break-words text-sm font-bold leading-6 text-slate-600">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function CategoryButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-xs font-black transition ${
        active
          ? "bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-md"
          : "bg-[#F8FFFF] text-[#008B8B] ring-1 ring-[#25C9C8]/30 hover:bg-white"
      }`}
    >
      {label}
    </button>
  );
}

function ActionButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-black transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md ${
        active
          ? "bg-[#94EFEE]/70 text-[#008B8B]"
          : "bg-[#F8FFFF] text-slate-600 hover:text-[#008B8B]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function EmptyState({ text, subText }: { text: string; subText?: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/70 bg-white/90 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem]">
      <Filter className="mx-auto text-[#008B8B]" size={34} />

      <h2 className="mt-4 text-xl font-black text-slate-950">{text}</h2>

      {subText && (
        <p className="mt-2 text-sm font-bold text-slate-500">{subText}</p>
      )}
    </div>
  );
}

function formatDate(value?: string, lang: Lang = "en") {
  if (!value) return "";

  return new Date(value).toLocaleDateString(lang === "mm" ? "my-MM" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-white/45 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-white/25 blur-3xl sm:h-[500px] sm:w-[500px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8]" />
    </>
  );
}