// file: app/feeds/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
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

const categories: Category[] = ["General", "Job", "Event", "Announcement", "Question"];

const categoryStyles: Record<Category, string> = {
  General: "bg-slate-100 text-slate-700",
  Job: "bg-emerald-100 text-emerald-700",
  Event: "bg-purple-100 text-purple-700",
  Announcement: "bg-amber-100 text-amber-700",
  Question: "bg-sky-100 text-sky-700",
};

export default function FeedsPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [composerActive, setComposerActive] = useState(false);
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState<Category>("General");

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("General");

  const filteredLabel = useMemo(() => filterCategory || "All posts", [filterCategory]);

  useEffect(() => {
    loadCurrentUser();
    function handleSearchToggle() { setShowFilters((value) => !value); }
    window.addEventListener("alumni-search-toggle", handleSearchToggle);
    return () => window.removeEventListener("alumni-search-toggle", handleSearchToggle);
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 300);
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

      const res = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
      if (res.status === 401) { window.location.href = "/login"; return; }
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, category: postCategory }),
      });
      if (!res.ok) { const error = await res.json(); alert(error.error || "Failed to create post"); return; }
      const newPost = await res.json();
      setPosts((prev) => [newPost, ...prev]);
      setContent("");
      setPostCategory("General");
      setComposerActive(false);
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent, category: editCategory, image: editingPost.image || "" }),
      });
      if (!res.ok) { const error = await res.json(); alert(error.error || "Failed to update post"); return; }
      const updatedPost = await res.json();
      setPosts((prev) => prev.map((post) => (post._id === updatedPost._id ? updatedPost : post)));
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
    if (!confirm("Delete this post?")) return;
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (!res.ok) { const error = await res.json(); alert(error.error || "Failed to delete post"); return; }
      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error("Delete post failed:", error);
      alert("Failed to delete post");
    }
  }

  async function toggleLike(postId: string) {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "PATCH" });
      if (!res.ok) return;
      const data = await res.json();
      setPosts((prev) => prev.map((post) => post._id === postId ? { ...post, likes: data.likes || [], likedByMe: Boolean(data.liked) } : post));
    } catch (error) {
      console.error("Like failed:", error);
    }
  }

  function updatePostComments(postId: string, comments: Comment[]) {
    setPosts((prev) => prev.map((post) => post._id === postId ? { ...post, comments, commentsCount: comments.length } : post));
  }

  return (
    <section className="min-h-screen bg-[#eef2f5] px-3 py-5 text-slate-950 sm:px-5 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[290px_1fr_320px]">
        <aside className="hidden space-y-4 lg:block">
          <ProfileMiniCard user={currentUser} />
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-black">Categories</h3>
            <CategoryButton active={!filterCategory} label="All posts" onClick={() => setFilterCategory("")} />
            {categories.map((category) => <CategoryButton key={category} active={filterCategory === category} label={category} onClick={() => setFilterCategory(category)} />)}
          </div>
        </aside>

        <main className="space-y-4">
          <div className="overflow-hidden rounded-[28px] bg-white shadow-sm">
            <div className="bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-6 text-white">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest opacity-90"><Sparkles size={15} />Alumni Feed</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Connect with your alumni community</h1>
              <p className="mt-2 text-sm font-semibold opacity-90">Share updates, jobs, events, announcements and questions.</p>
            </div>

            <div className="border-b border-slate-100 p-4">
              <div className="flex gap-3">
                <Avatar user={currentUser} size="md" />
                <button onClick={() => setComposerActive(true)} type="button" className="flex-1 rounded-full bg-slate-100 px-5 py-3 text-left font-bold text-slate-500 transition hover:bg-slate-200">
                  What&apos;s on your mind, {currentUser?.name?.split(" ")[0] || "Alumni"}?
                </button>
              </div>

              {composerActive && (
                <div className="mt-4 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share your update..." rows={5} className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10" />
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <select value={postCategory} onChange={(event) => setPostCategory(event.target.value as Category)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold outline-none focus:border-[#00BFC4]">
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setComposerActive(false); setContent(""); }} className="rounded-2xl bg-white px-5 py-3 font-black text-slate-600">Cancel</button>
                      <button type="button" onClick={createPost} disabled={saving || !content.trim()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-3 font-black text-white shadow-lg disabled:opacity-60">
                        {saving ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts" className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 font-bold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10" />
              </div>
              <button type="button" onClick={() => setShowFilters((v) => !v)} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 px-5 py-3 font-black text-slate-700"><Filter size={18} />{filteredLabel}</button>
            </div>

            {showFilters && (
              <div className="flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-3">
                <Pill active={!filterCategory} onClick={() => setFilterCategory("")}>All</Pill>
                {categories.map((category) => <Pill key={category} active={filterCategory === category} onClick={() => setFilterCategory(category)}>{category}</Pill>)}
              </div>
            )}
          </div>

          {loading ? (
            <div className="rounded-[28px] bg-white p-8 text-center shadow-sm"><Loader2 className="mx-auto mb-3 animate-spin text-[#008B8B]" /><p className="font-black text-slate-500">Loading posts...</p></div>
          ) : posts.length === 0 ? (
            <div className="rounded-[28px] bg-white p-10 text-center shadow-sm"><ImagePlus className="mx-auto mb-3 text-slate-300" size={42} /><h3 className="text-xl font-black">No posts found</h3><p className="mt-2 font-semibold text-slate-500">Create the first post or change your search filters.</p></div>
          ) : (
            posts.map((post) => <PostCard key={post._id} post={post} onLike={toggleLike} onEdit={startEdit} onDelete={deletePost} onCommentsChange={updatePostComments} />)
          )}
        </main>

        <aside className="hidden space-y-4 xl:block">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="font-black">Profile-style feed upgrade</h3>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">Posts now use Facebook-like cards with avatar, author identity, reactions, comments and owner actions.</p>
          </div>
        </aside>
      </div>

      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h2 className="text-xl font-black">Edit post</h2>
              <button type="button" onClick={() => setEditingPost(null)} className="rounded-full bg-slate-100 p-2"><X size={18} /></button>
            </div>
            <div className="p-4">
              <textarea value={editContent} onChange={(event) => setEditContent(event.target.value)} rows={7} className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10" />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <select value={editCategory} onChange={(event) => setEditCategory(event.target.value as Category)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold outline-none">
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
                <button type="button" onClick={updatePost} disabled={saving || !editContent.trim()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-3 font-black text-white disabled:opacity-60">{saving ? <Loader2 size={18} className="animate-spin" /> : <Edit size={18} />}Save changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function PostCard({ post, onLike, onEdit, onDelete, onCommentsChange }: { post: Post; onLike: (id: string) => void; onEdit: (post: Post) => void; onDelete: (id: string) => void; onCommentsChange: (postId: string, comments: Comment[]) => void; }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const likeCount = post.likes?.length || 0;
  const commentCount = post.commentsCount ?? post.comments?.length ?? 0;

  return (
    <article className="overflow-hidden rounded-[28px] bg-white shadow-sm">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/profile/${post.author?._id}`} className="flex min-w-0 gap-3">
            <Avatar user={post.author} size="md" />
            <div className="min-w-0">
              <h3 className="truncate font-black text-slate-950 hover:underline">{post.author?.name || "Unknown Alumni"}</h3>
              <p className="truncate text-xs font-bold text-slate-500">{authorMeta(post)} • {formatDate(post.createdAt)} {post.isEdited ? "• edited" : ""}</p>
            </div>
          </Link>

          <div className="relative">
            <button type="button" onClick={() => setMenuOpen((v) => !v)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><MoreVertical size={19} /></button>
            {menuOpen && post.isOwner && (
              <div className="absolute right-0 top-10 z-10 w-40 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                <button type="button" onClick={() => { setMenuOpen(false); onEdit(post); }} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold hover:bg-slate-50"><Edit size={16} />Edit</button>
                <button type="button" onClick={() => { setMenuOpen(false); onDelete(post._id); }} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50"><Trash2 size={16} />Delete</button>
              </div>
            )}
          </div>
        </div>

        <span className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-black ${categoryStyles[post.category || "General"]}`}>{post.category || "General"}</span>
        <p className="mt-3 whitespace-pre-line break-words text-[15px] font-semibold leading-7 text-slate-800">{post.content}</p>
      </div>

      {post.image && <div className="relative aspect-video w-full bg-slate-100"><Image src={post.image} alt="Post image" fill className="object-cover" /></div>}

      <div className="px-4 py-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm font-bold text-slate-500">
          <span>{likeCount} likes</span>
          <button type="button" onClick={() => setShowComments((v) => !v)}>{commentCount} comments</button>
        </div>
        <div className="grid grid-cols-3 gap-1 pt-2">
          <ActionButton active={Boolean(post.likedByMe)} onClick={() => onLike(post._id)} icon={<Heart size={19} fill={post.likedByMe ? "currentColor" : "none"} />} label="Like" />
          <ActionButton onClick={() => setShowComments((v) => !v)} icon={<MessageCircle size={19} />} label="Comment" />
          <ActionButton onClick={() => navigator.clipboard?.writeText(window.location.href)} icon={<Share2 size={19} />} label="Share" />
        </div>
      </div>

      {showComments && <CommentsPanel post={post} onCommentsChange={onCommentsChange} />}
    </article>
  );
}

function CommentsPanel({ post, onCommentsChange }: { post: Post; onCommentsChange: (postId: string, comments: Comment[]) => void }) {
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const comments = post.comments || [];

  async function submitComment() {
    if (!comment.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${post._id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: comment }) });
      if (!res.ok) return;
      const data = await res.json();
      onCommentsChange(post._id, Array.isArray(data.comments) ? data.comments : [...comments, data]);
      setComment("");
    } catch (error) {
      console.error("Comment failed:", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border-t border-slate-100 bg-slate-50 px-4 py-4">
      <div className="space-y-3">
        {comments.map((item) => <div key={item._id} className="flex gap-2"><Avatar user={item.author} size="sm" /><div className="rounded-2xl bg-white px-4 py-2 shadow-sm"><p className="text-sm font-black">{item.author?.name || "Alumni"}</p><p className="text-sm font-semibold leading-6 text-slate-700">{item.content}</p></div></div>)}
      </div>
      <div className="mt-4 flex gap-2">
        <input value={comment} onChange={(event) => setComment(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitComment(); }} placeholder="Write a comment..." className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-[#00BFC4]" />
        <button type="button" onClick={submitComment} disabled={saving || !comment.trim()} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#008B8B] text-white disabled:opacity-60">{saving ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}</button>
      </div>
    </div>
  );
}

function ProfileMiniCard({ user }: { user: CurrentUser | null }) {
  return <div className="overflow-hidden rounded-2xl bg-white shadow-sm"><div className="h-20 bg-gradient-to-r from-[#00BFC4] to-[#008B8B]" /><div className="-mt-8 p-4"><Avatar user={user} size="lg" /><h3 className="mt-3 font-black">{user?.name || "Alumni"}</h3><p className="mt-1 text-sm font-bold text-slate-500">{user?.department || "UCSH Alumni"}{user?.graduatedYear ? ` • ${user.graduatedYear}` : ""}</p><Link href="/settings" className="mt-4 block rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-black text-slate-700 hover:bg-slate-200">Edit profile</Link></div></div>;
}
function Avatar({ user, size = "md" }: { user?: { name?: string; image?: string } | null; size?: "sm" | "md" | "lg" }) { const cls = size === "lg" ? "h-16 w-16" : size === "sm" ? "h-8 w-8" : "h-11 w-11"; return <div className={`${cls} relative shrink-0 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white`}><Image src={user?.image || "/avatar.png"} alt={user?.name || "Alumni"} fill className="object-cover" /></div>; }
function CategoryButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) { return <button type="button" onClick={onClick} className={`mb-1 block w-full rounded-xl px-3 py-2 text-left text-sm font-black transition ${active ? "bg-[#94EFEE]/70 text-[#008B8B]" : "text-slate-600 hover:bg-slate-50"}`}>{label}</button>; }
function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) { return <button type="button" onClick={onClick} className={`shrink-0 rounded-full px-4 py-2 text-sm font-black ${active ? "bg-[#008B8B] text-white" : "bg-slate-100 text-slate-600"}`}>{children}</button>; }
function ActionButton({ active, onClick, icon, label }: { active?: boolean; onClick: () => void; icon: React.ReactNode; label: string }) { return <button type="button" onClick={onClick} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-black transition hover:bg-slate-100 ${active ? "text-rose-600" : "text-slate-600"}`}>{icon}{label}</button>; }
function authorMeta(post: Post) { return [post.author?.department, post.author?.graduatedYear ? `Class of ${post.author.graduatedYear}` : ""].filter(Boolean).join(" • ") || "Alumni"; }
function formatDate(value?: string) { if (!value) return "Just now"; const date = new Date(value); if (Number.isNaN(date.getTime())) return "Just now"; return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
