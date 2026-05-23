// file: app/feeds/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Edit,
  Filter,
  Heart,
  MessageCircle,
  MoreVertical,
  Search,
  Send,
  Share2,
  Trash2,
  X,
} from "lucide-react";

type Category = "General" | "Job" | "Event" | "Announcement" | "Question";

type Post = {
  _id: string;
  content: string;
  category: Category;
  image?: string;
  likes?: string[];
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

const categories: Category[] = [
  "General",
  "Job",
  "Event",
  "Announcement",
  "Question",
];

export default function FeedsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState<Category>("General");

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("General");

  useEffect(() => {
    function handleSearchToggle() {
      setShowFilters((value) => !value);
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
      if (category) params.set("category", category);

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
  }, [search, category]);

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
        alert(error.error || "Failed to create post");
        return;
      }

      const newPost = await res.json();

      setPosts((prev) => [newPost, ...prev]);
      setContent("");
      setPostCategory("General");
    } catch (error) {
      console.error("Create post failed:", error);
      alert("Failed to create post");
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
        alert(error.error || "Failed to update post");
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
      alert("Failed to update post");
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(postId: string) {
    const confirmDelete = confirm("Delete this post?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || "Failed to delete post");
        return;
      }

      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error("Delete post failed:", error);
      alert("Failed to delete post");
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <style>{`
        @keyframes feedFadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes filterDrop {
          from { opacity: 0; transform: translateY(-14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .feed-animate {
          animation: feedFadeUp 0.45s ease-out both;
        }

        .filter-animate {
          animation: filterDrop 0.28s ease-out both;
        }
      `}</style>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[1fr_2fr_1fr]">
        <aside className="hidden lg:block">
          <SideCard title="Alumni Network">
            <div className="space-y-3">
              <MiniItem text="Latest updates" />
              <MiniItem text="Career posts" />
              <MiniItem text="Events" />
              <MiniItem text="Questions" />
            </div>
          </SideCard>
        </aside>

        <main className="space-y-5">
          {showFilters && (
            <div className="filter-animate rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-5">
              <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search posts..."
                    className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                  />
                </div>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                >
                  <option value="">All Categories</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 text-sm font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div className="feed-animate rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-5">
            <div className="space-y-4">
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={4}
                placeholder="Share an update with alumni..."
                className="w-full resize-none rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-4 py-3 text-sm font-bold leading-7 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
              />

              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  value={postCategory}
                  onChange={(event) =>
                    setPostCategory(event.target.value as Category)
                  }
                  className="rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:w-48"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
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
                  {saving ? "Posting..." : "Post"}
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-[1.5rem] border border-white/70 bg-white/90 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem]">
              <p className="text-lg font-black text-[#008B8B]">
                Loading posts...
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-[1.5rem] border border-white/70 bg-white/90 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem]">
              <Filter className="mx-auto text-[#008B8B]" size={34} />

              <h2 className="mt-4 text-xl font-black text-slate-950">
                No posts found
              </h2>

              <p className="mt-2 text-sm font-bold text-slate-500">
                Create a post or try another search.
              </p>
            </div>
          ) : (
            posts.map((post, index) => (
              <PostCard
                key={post._id}
                post={post}
                index={index}
                onEdit={startEdit}
                onDelete={deletePost}
              />
            ))
          )}
        </main>

        <aside className="hidden lg:block">
          <SideCard title="Categories">
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <Tag key={item}>{item}</Tag>
              ))}
            </div>
          </SideCard>
        </aside>
      </div>

      {editingPost && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-slate-950">
                Edit Post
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
                    {item}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={updatePost}
                disabled={!editContent.trim() || saving}
                className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function PostCard({
  post,
  index,
  onEdit,
  onDelete,
}: {
  post: Post;
  index: number;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <article
      className="feed-animate overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/90 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem]"
      style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
    >
      <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Image
            src={post.author?.image || "/avatar.png"}
            alt={post.author?.name || "Alumni"}
            width={52}
            height={52}
            className="h-13 w-13 rounded-2xl object-cover"
          />

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-base font-black text-slate-950">
              {post.author?.name || "Unknown Alumni"}
            </h2>

            <p className="mt-0.5 line-clamp-1 text-xs font-bold text-slate-500">
              {post.author?.department || "Alumni"}
              {post.author?.graduatedYear
                ? ` • ${post.author.graduatedYear}`
                : ""}
            </p>

            <p className="mt-0.5 text-xs font-bold text-slate-400">
              {formatDate(post.createdAt)}
              {post.isEdited ? " • Edited" : ""}
            </p>
          </div>

          <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
            {post.category}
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
                    Edit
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
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="mt-5 whitespace-pre-line break-words text-sm font-bold leading-7 text-slate-700 sm:text-base">
          {post.content}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#25C9C8]/20 pt-4">
          <ActionButton icon={<Heart size={18} />} label="Like" />
          <ActionButton icon={<MessageCircle size={18} />} label="Comment" />
          <ActionButton icon={<Share2 size={18} />} label="Share" />
        </div>
      </div>
    </article>
  );
}

function SideCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="sticky top-24 rounded-[2rem] border border-white/70 bg-white/90 p-5 shadow-xl backdrop-blur-xl">
      <h2 className="text-xl font-black text-slate-950">{title}</h2>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function MiniItem({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 font-black text-slate-700">
      {text}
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
      className="flex items-center justify-center gap-2 rounded-2xl bg-[#F8FFFF] px-3 py-3 text-sm font-black text-slate-600 transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      {icon}
      {label}
    </button>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      {children}
    </span>
  );
}

function formatDate(value?: string) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-US", {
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
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8] sm:h-4" />
    </>
  );
}