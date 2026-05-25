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
  Heart,
  ImagePlus,
  Loader2,
  MessageCircle,
  MoreVertical,
  Search,
  Send,
  Share2,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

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
    graduatedYear?: number | null;
  };
  isOwner?: boolean;
};

type CurrentUser = {
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  department?: string;
  graduatedYear?: number | null;
};

const categories: Category[] = [
  "General",
  "Job",
  "Event",
  "Announcement",
  "Question",
];

const categoryStyles: Record<Category, string> = {
  General: "bg-slate-100 text-slate-700 ring-slate-200",
  Job: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Event: "bg-violet-50 text-violet-700 ring-violet-200",
  Announcement: "bg-amber-50 text-amber-700 ring-amber-200",
  Question: "bg-sky-50 text-sky-700 ring-sky-200",
};

export default function FeedsPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [authorFilter, setAuthorFilter] = useState<"all" | "me" | string>("all");
  const [selectedDate, setSelectedDate] = useState("");

  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  const [composerActive, setComposerActive] = useState(false);
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState<Category>("General");

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("General");

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 250);
    return () => clearTimeout(timer);
  }, [search, filterCategory]);

  async function loadCurrentUser() {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.ok) setCurrentUser(await res.json());
    } catch (error) {
      console.error("Load current user failed:", error);
    }
  }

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
          content: content.trim(),
          category: postCategory,
        }),
      });

      if (!res.ok) throw new Error("Create failed");

      setContent("");
      setPostCategory("General");
      setComposerActive(false);
      await loadPosts();
    } catch (error) {
      console.error("Create post failed:", error);
    } finally {
      setSaving(false);
    }
  }

  async function toggleLike(postId: string) {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
      });

      if (!res.ok) return;

      const data = await res.json();

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                likedByMe: data.likedByMe,
                likes: Array.from({ length: data.likesCount || 0 }, (_, index) =>
                  String(index)
                ),
              }
            : post
        )
      );
    } catch (error) {
      console.error("Like failed:", error);
    }
  }

  function startEdit(post: Post) {
    setEditingPost(post);
    setEditContent(post.content);
    setEditCategory(post.category);
  }

  async function updatePost() {
    if (!editingPost || !editContent.trim() || saving) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/posts/${editingPost._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: editContent.trim(),
          category: editCategory,
        }),
      });

      if (!res.ok) throw new Error("Update failed");

      setEditingPost(null);
      setEditContent("");
      await loadPosts();
    } catch (error) {
      console.error("Update post failed:", error);
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(postId: string) {
    if (!confirm("Delete this post?")) return;

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  const authors = useMemo(() => {
    const map = new Map<string, Post["author"]>();

    posts.forEach((post) => {
      if (post.author?._id) map.set(post.author._id, post.author);
    });

    return Array.from(map.values());
  }, [posts]);

  const postDates = useMemo(() => {
    const set = new Set<string>();

    posts.forEach((post) => {
      const value = toDateKey(post.createdAt);
      if (value) set.add(value);
    });

    return set;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesAuthor =
        authorFilter === "all"
          ? true
          : authorFilter === "me"
            ? post.isOwner || post.author?._id === currentUser?._id
            : post.author?._id === authorFilter;

      const matchesDate = selectedDate
        ? toDateKey(post.createdAt) === selectedDate
        : true;

      return matchesAuthor && matchesDate;
    });
  }, [posts, authorFilter, currentUser?._id, selectedDate]);

  const myPostsCount = useMemo(() => {
    return posts.filter(
      (post) => post.isOwner || post.author?._id === currentUser?._id
    ).length;
  }, [posts, currentUser?._id]);

  const monthDays = useMemo(
    () => buildCalendarDays(calendarMonth),
    [calendarMonth]
  );

  return (
    <main className="h-screen overflow-hidden bg-[#f0f2f5] text-slate-900">
      <div className="grid h-full grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_340px]">
        <aside className="hidden h-screen overflow-hidden border-r border-slate-200 bg-white/95 px-5 py-5 lg:block">
          <div className="flex h-full flex-col gap-5">
            <ProfilePanel currentUser={currentUser} postsCount={posts.length} />

            <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#1877F2]/10 text-[#1877F2]">
                  <Filter size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-black">Feed Filters</h2>
                  <p className="text-xs font-semibold text-slate-400">
                    Control post category
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <FilterButton
                  active={!filterCategory}
                  label="All Posts"
                  count={posts.length}
                  onClick={() => setFilterCategory("")}
                />

                {categories.map((category) => (
                  <FilterButton
                    key={category}
                    active={filterCategory === category}
                    label={category}
                    count={posts.filter((post) => post.category === category).length}
                    onClick={() => setFilterCategory(category)}
                  />
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 text-sm font-black">Quick Links</h2>

              <div className="grid gap-2">
                <Link
                  href="/settings"
                  className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#1877F2] hover:text-white"
                >
                  Edit Profile
                </Link>
                <Link
                  href="/connections"
                  className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#1877F2] hover:text-white"
                >
                  Connections
                </Link>
                <Link
                  href="/profile"
                  className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-[#1877F2] hover:text-white"
                >
                  View Profile
                </Link>
              </div>
            </section>

            <div className="mt-auto rounded-3xl bg-gradient-to-br from-[#1877F2] to-[#0A58CA] p-5 text-white shadow-lg">
              <Sparkles className="mb-3" size={24} />
              <h3 className="font-black">Alumni Network</h3>
              <p className="mt-1 text-sm font-medium text-white/80">
                Share jobs, events, questions, and announcements with alumni.
              </p>
            </div>
          </div>
        </aside>

        <section className="flex h-screen min-w-0 flex-col">
          <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl">
            <div className="mx-auto flex max-w-3xl items-center gap-3">
              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search alumni posts..."
                  className="h-12 w-full rounded-full border border-slate-200 bg-slate-100 pl-11 pr-4 text-sm font-semibold outline-none transition focus:border-[#1877F2] focus:bg-white focus:ring-4 focus:ring-[#1877F2]/10"
                />
              </div>

              {(filterCategory || authorFilter !== "all" || selectedDate) && (
                <button
                  onClick={() => {
                    setFilterCategory("");
                    setAuthorFilter("all");
                    setSelectedDate("");
                  }}
                  className="grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                  title="Clear filters"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="mx-auto max-w-3xl space-y-5 pb-20">
              <ComposerCard
                currentUser={currentUser}
                active={composerActive}
                content={content}
                category={postCategory}
                saving={saving}
                onActive={() => setComposerActive(true)}
                onContentChange={setContent}
                onCategoryChange={setPostCategory}
                onCancel={() => {
                  setComposerActive(false);
                  setContent("");
                  setPostCategory("General");
                }}
                onSubmit={createPost}
              />

              <div className="flex flex-wrap items-center gap-2">
                {filterCategory && (
                  <ActiveChip label={`Category: ${filterCategory}`} />
                )}
                {authorFilter === "me" && <ActiveChip label="Author: My Posts" />}
                {authorFilter !== "all" && authorFilter !== "me" && (
                  <ActiveChip
                    label={`Author: ${
                      authors.find((author) => author._id === authorFilter)?.name ||
                      "Selected User"
                    }`}
                  />
                )}
                {selectedDate && <ActiveChip label={`Date: ${selectedDate}`} />}
              </div>

              {loading ? (
                <div className="grid min-h-[420px] place-items-center rounded-3xl bg-white shadow-sm">
                  <div className="text-center">
                    <Loader2
                      className="mx-auto mb-3 animate-spin text-[#1877F2]"
                      size={34}
                    />
                    <p className="font-black text-slate-500">Loading posts...</p>
                  </div>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="grid min-h-[420px] place-items-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
                  <div>
                    <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-slate-400">
                      <MessageCircle size={28} />
                    </div>
                    <h2 className="text-xl font-black">No posts found</h2>
                    <p className="mt-2 text-sm font-semibold text-slate-500">
                      Try changing search, user filter, category, or calendar date.
                    </p>
                  </div>
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onLike={() => toggleLike(post._id)}
                    onEdit={() => startEdit(post)}
                    onDelete={() => deletePost(post._id)}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="hidden h-screen overflow-hidden border-l border-slate-200 bg-white/95 px-5 py-5 xl:block">
          <div className="flex h-full flex-col gap-5">
            <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#1877F2]/10 text-[#1877F2]">
                    <Users size={18} />
                  </div>
                  <div>
                    <h2 className="text-sm font-black">Post By User</h2>
                    <p className="text-xs font-semibold text-slate-400">
                      Filter author posts
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <AuthorButton
                  active={authorFilter === "all"}
                  name="All Users"
                  meta={`${posts.length} posts`}
                  image=""
                  onClick={() => setAuthorFilter("all")}
                />

                <AuthorButton
                  active={authorFilter === "me"}
                  name="My Posts"
                  meta={`${myPostsCount} posts`}
                  image={currentUser?.image}
                  onClick={() => setAuthorFilter("me")}
                />

                <div className="my-3 h-px bg-slate-100" />

                <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
                  {authors.map((author) => (
                    <AuthorButton
                      key={author._id}
                      active={authorFilter === author._id}
                      name={author.name || "Unknown User"}
                      meta={`${posts.filter((post) => post.author?._id === author._id).length} posts`}
                      image={author.image}
                      onClick={() => setAuthorFilter(author._id)}
                    />
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#1877F2]/10 text-[#1877F2]">
                    <CalendarDays size={18} />
                  </div>
                  <div>
                    <h2 className="text-sm font-black">Calendar Filter</h2>
                    <p className="text-xs font-semibold text-slate-400">
                      Select post date
                    </p>
                  </div>
                </div>
              </div>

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
                onSelectDate={(date) =>
                  setSelectedDate((current) => (current === date ? "" : date))
                }
              />

              {selectedDate && (
                <button
                  onClick={() => setSelectedDate("")}
                  className="mt-4 w-full rounded-2xl bg-slate-100 py-3 text-sm font-black text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  Clear Date Filter
                </button>
              )}
            </section>

            <section className="rounded-3xl bg-slate-900 p-5 text-white shadow-sm">
              <h3 className="font-black">Today Overview</h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <StatBox label="Total" value={posts.length} />
                <StatBox label="Shown" value={filteredPosts.length} />
                <StatBox label="Mine" value={myPostsCount} />
                <StatBox label="Users" value={authors.length} />
              </div>
            </section>
          </div>
        </aside>
      </div>

      {editingPost && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black">Edit Post</h2>
              <button
                onClick={() => setEditingPost(null)}
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <textarea
              value={editContent}
              onChange={(event) => setEditContent(event.target.value)}
              className="min-h-36 w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold outline-none focus:border-[#1877F2] focus:ring-4 focus:ring-[#1877F2]/10"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setEditCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-black ring-1 transition ${
                    editCategory === category
                      ? "bg-[#1877F2] text-white ring-[#1877F2]"
                      : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setEditingPost(null)}
                className="rounded-full bg-slate-100 px-5 py-3 text-sm font-black text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={updatePost}
                disabled={saving || !editContent.trim()}
                className="rounded-full bg-[#1877F2] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#1877F2]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ProfilePanel({
  currentUser,
  postsCount,
}: {
  currentUser: CurrentUser | null;
  postsCount: number;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="h-24 bg-gradient-to-r from-[#1877F2] via-[#4f9cff] to-[#8bc1ff]" />

      <div className="-mt-10 px-4 pb-4">
        <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-slate-200 shadow-md">
          {currentUser?.image ? (
            <Image
              src={currentUser.image}
              alt={currentUser.name || "User"}
              fill
              className="object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-slate-400">
              <UserRound size={30} />
            </div>
          )}
        </div>

        <h1 className="mt-3 line-clamp-1 text-xl font-black">
          {currentUser?.name || "Alumni User"}
        </h1>

        <p className="line-clamp-1 text-sm font-semibold text-slate-500">
          {currentUser?.department || "Alumni Network"}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-slate-100 p-3 text-center">
            <p className="text-lg font-black">{postsCount}</p>
            <p className="text-xs font-bold text-slate-500">Posts</p>
          </div>

          <div className="rounded-2xl bg-slate-100 p-3 text-center">
            <p className="text-lg font-black">
              {currentUser?.graduatedYear || "-"}
            </p>
            <p className="text-xs font-bold text-slate-500">Year</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ComposerCard({
  currentUser,
  active,
  content,
  category,
  saving,
  onActive,
  onContentChange,
  onCategoryChange,
  onCancel,
  onSubmit,
}: {
  currentUser: CurrentUser | null;
  active: boolean;
  content: string;
  category: Category;
  saving: boolean;
  onActive: () => void;
  onContentChange: (value: string) => void;
  onCategoryChange: (value: Category) => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <Avatar src={currentUser?.image} name={currentUser?.name} />

        {!active ? (
          <button
            onClick={onActive}
            className="flex-1 rounded-full bg-slate-100 px-5 text-left text-sm font-bold text-slate-500 transition hover:bg-slate-200"
          >
            What do you want to share, {currentUser?.name?.split(" ")[0] || "Alumni"}?
          </button>
        ) : (
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(event) => onContentChange(event.target.value)}
              placeholder="Share update, job, event, question..."
              autoFocus
              className="min-h-32 w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold outline-none transition focus:border-[#1877F2] focus:bg-white focus:ring-4 focus:ring-[#1877F2]/10"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => onCategoryChange(item)}
                  className={`rounded-full px-4 py-2 text-xs font-black ring-1 transition ${
                    category === item
                      ? "bg-[#1877F2] text-white ring-[#1877F2]"
                      : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <button className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-500">
                <ImagePlus size={17} />
                Photo
              </button>

              <div className="flex gap-2">
                <button
                  onClick={onCancel}
                  className="rounded-full bg-slate-100 px-5 py-2.5 text-sm font-black text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  onClick={onSubmit}
                  disabled={saving || !content.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-[#1877F2]/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}
                  Post
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function PostCard({
  post,
  onLike,
  onEdit,
  onDelete,
}: {
  post: Post;
  onLike: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const likesCount = post.likes?.length || 0;

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="p-4">
        <div className="flex items-start gap-3">
          <Avatar src={post.author?.image} name={post.author?.name} />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="line-clamp-1 font-black">
                  {post.author?.name || "Unknown Alumni"}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {post.author?.department || "Alumni"} · {formatTime(post.createdAt)}
                  {post.isEdited ? " · Edited" : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ring-1 ${categoryStyles[post.category]}`}
                >
                  {post.category}
                </span>

                {post.isOwner && (
                  <div className="group relative">
                    <button className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100">
                      <MoreVertical size={18} />
                    </button>

                    <div className="invisible absolute right-0 top-10 z-10 w-36 overflow-hidden rounded-2xl border border-slate-200 bg-white opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                      <button
                        onClick={onEdit}
                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold text-slate-600 hover:bg-slate-50"
                      >
                        <Edit size={15} />
                        Edit
                      </button>
                      <button
                        onClick={onDelete}
                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-[15px] font-medium leading-7 text-slate-800">
              {post.content}
            </p>
          </div>
        </div>
      </div>

      {post.image && (
        <div className="relative max-h-[520px] min-h-[260px] bg-slate-100">
          <Image
            src={post.image}
            alt="Post image"
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="border-t border-slate-100 px-4 py-3">
        <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>{likesCount} likes</span>
          <span>{post.commentsCount || post.comments?.length || 0} comments</span>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
          <ActionButton
            active={post.likedByMe}
            icon={<Heart size={18} fill={post.likedByMe ? "currentColor" : "none"} />}
            label="Like"
            onClick={onLike}
          />
          <ActionButton icon={<MessageCircle size={18} />} label="Comment" />
          <ActionButton icon={<Share2 size={18} />} label="Share" />
        </div>
      </div>
    </article>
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
  days: Array<{ label: string; date: string; inMonth: boolean }>;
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
          onClick={onPrevious}
          className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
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
          onClick={onNext}
          className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-black text-slate-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <div key={`${day}-${index}`} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const hasPost = postDates.has(day.date);
          const active = selectedDate === day.date;

          return (
            <button
              key={day.date}
              onClick={() => onSelectDate(day.date)}
              className={`relative grid h-9 place-items-center rounded-xl text-xs font-black transition ${
                active
                  ? "bg-[#1877F2] text-white"
                  : day.inMonth
                    ? "bg-slate-50 text-slate-700 hover:bg-slate-100"
                    : "bg-white text-slate-300"
              }`}
            >
              {day.label}
              {hasPost && (
                <span
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                    active ? "bg-white" : "bg-[#1877F2]"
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

function FilterButton({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-black transition ${
        active
          ? "bg-[#1877F2] text-white shadow-lg shadow-[#1877F2]/20"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      <span>{label}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          active ? "bg-white/20 text-white" : "bg-white text-slate-500"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function AuthorButton({
  active,
  name,
  meta,
  image,
  onClick,
}: {
  active: boolean;
  name: string;
  meta: string;
  image?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
        active ? "bg-[#1877F2] text-white" : "hover:bg-slate-100"
      }`}
    >
      <Avatar src={image} name={name} small />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-black">{name}</p>
        <p
          className={`text-xs font-semibold ${
            active ? "text-white/75" : "text-slate-400"
          }`}
        >
          {meta}
        </p>
      </div>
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
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-black transition ${
        active
          ? "bg-[#1877F2]/10 text-[#1877F2]"
          : "text-slate-500 hover:bg-slate-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Avatar({
  src,
  name,
  small,
}: {
  src?: string;
  name?: string;
  small?: boolean;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-slate-200 ${
        small ? "h-10 w-10" : "h-12 w-12"
      }`}
    >
      {src ? (
        <Image
          src={src}
          alt={name || "User"}
          fill
          className="object-cover"
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-slate-100 text-slate-400">
          <UserRound size={small ? 18 : 22} />
        </div>
      )}
    </div>
  );
}

function ActiveChip({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-white px-4 py-2 text-xs font-black text-[#1877F2] shadow-sm ring-1 ring-slate-200">
      {label}
    </span>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3">
      <p className="text-lg font-black">{value}</p>
      <p className="text-xs font-bold text-white/60">{label}</p>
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

function buildCalendarDays(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);
  const startDay = firstDay.getDay();

  const startDate = new Date(year, monthIndex, 1 - startDay);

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
    year: "numeric",
  });
}