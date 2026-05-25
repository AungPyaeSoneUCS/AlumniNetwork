// file: app/posts/page.tsx
"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Briefcase,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  Heart,
  HelpCircle,
  ImagePlus,
  Loader2,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  PenLine,
  Search,
  Send,
  UserRound,
  X,
} from "lucide-react";

/* =========================
   TYPES
   ========================= */

type Category = "General" | "Job" | "Event" | "Announcement" | "Question";

type Comment = {
  _id: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
  author?: {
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

/* =========================
   CONSTANTS
   ========================= */

const MAX_POST_TEXT_LENGTH = 3000;
const CROPPED_IMAGE_SIZE = 250;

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

/* =========================
   MAIN PAGE
   ========================= */

export default function FeedsPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Post composer states
  const [search, setSearch] = useState("");
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState<Category>("General");

  // Photo crop/upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  // Filter states
  const [filterCategory, setFilterCategory] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  // UI show/hide states
  const [activePanel, setActivePanel] = useState<"post" | "search" | null>(
    null
  );
  const [showCategories, setShowCategories] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    loadCurrentUser();
    loadPosts();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  /* =========================
     LOAD CURRENT USER
     ========================= */
  async function loadCurrentUser() {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.ok) setCurrentUser(await res.json());
    } catch (error) {
      console.error("Load user failed:", error);
    }
  }

  /* =========================
     LOAD POSTS
     ========================= */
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

  /* =========================
     TEXT LIMIT 3000
     ========================= */
  function handleContentChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = event.target.value;

    if (value.length <= MAX_POST_TEXT_LENGTH) {
      setContent(value);
    } else {
      setContent(value.slice(0, MAX_POST_TEXT_LENGTH));
    }
  }

  /* =========================
     PHOTO SELECT + AUTO CROP 250x250
     ========================= */
  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG, WEBP, GIF images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB.");
      event.target.value = "";
      return;
    }

    try {
      const croppedFile = await cropImageToSquare(file, CROPPED_IMAGE_SIZE);

      if (imagePreview) URL.revokeObjectURL(imagePreview);

      setImageFile(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));
    } catch (error) {
      console.error("Crop image failed:", error);
      alert("Image crop failed. Please try another image.");
    } finally {
      event.target.value = "";
    }
  }

  /* =========================
     REMOVE SELECTED PHOTO
     ========================= */
  function removeSelectedImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setImageFile(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  /* =========================
     UPLOAD PHOTO TO API
     ========================= */
  async function uploadPostImage() {
    if (!imageFile) return "";

    setUploading(true);

    const formData = new FormData();
    formData.append("file", imageFile);

    const res = await fetch("/api/posts/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "Image upload failed");
    }

    const data: { url?: string } = await res.json();
    return data.url || "";
  }

  /* =========================
     CREATE POST
     ========================= */
  async function createPost() {
    if ((!content.trim() && !imageFile) || saving || uploading) return;

    try {
      setSaving(true);

      const imageUrl = await uploadPostImage();

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: content.trim(),
          category: postCategory,
          image: imageUrl,
        }),
      });

      if (!res.ok) throw new Error("Create post failed");

      setContent("");
      removeSelectedImage();
      setPostCategory("General");
      setActivePanel(null);

      await loadPosts();
    } catch (error) {
      console.error("Create post failed:", error);
      alert("Post create failed. Please check upload API and try again.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  /* =========================
     LIKE POST
     ========================= */
  async function toggleLike(postId: string) {
    if (!currentUser?._id) return;

    const previousPosts = posts;

    setPosts((items) =>
      items.map((post) => {
        if (post._id !== postId) return post;

        const liked =
          post.likedByMe || post.likes?.includes(currentUser._id!) || false;

        const nextLikes = liked
          ? (post.likes || []).filter((id) => id !== currentUser._id)
          : [...(post.likes || []), currentUser._id!];

        return {
          ...post,
          likedByMe: !liked,
          likes: nextLikes,
        };
      })
    );

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "PATCH",
      });

      if (!res.ok) throw new Error("Like failed");

      const data: {
        liked: boolean;
        likes: string[];
        likesCount: number;
      } = await res.json();

      setPosts((items) =>
        items.map((post) =>
          post._id === postId
            ? {
                ...post,
                likedByMe: data.liked,
                likes: data.likes,
              }
            : post
        )
      );
    } catch (error) {
      console.error("Like failed:", error);
      setPosts(previousPosts);
    }
  }

  /* =========================
     ADD COMMENT
     ========================= */
  async function addComment(postId: string, comment: string) {
    if (!comment.trim()) return;

    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: comment.trim() }),
    });

    if (!res.ok) throw new Error("Comment failed");

    const newComment: Comment = await res.json();

    setPosts((items) =>
      items.map((post) => {
        if (post._id !== postId) return post;

        const oldComments = post.comments || [];

        return {
          ...post,
          comments: [...oldComments, newComment],
          commentsCount: (post.commentsCount ?? oldComments.length) + 1,
        };
      })
    );
  }

  /* =========================
     FILTER POSTS
     ========================= */
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const keyword = search.toLowerCase();

      const matchesSearch = search
        ? post.content.toLowerCase().includes(keyword) ||
          post.author?.name?.toLowerCase().includes(keyword)
        : true;

      const matchesCategory = filterCategory
        ? post.category === filterCategory
        : true;

      const matchesDate = selectedDate
        ? toDateKey(post.createdAt) === selectedDate
        : true;

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [posts, search, filterCategory, selectedDate]);

  /* =========================
     CALENDAR POST DATES
     ========================= */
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

  const filterPanel = (
    <FilterPanel
      activePanel={activePanel}
      setActivePanel={setActivePanel}
      filterCategory={filterCategory}
      setFilterCategory={setFilterCategory}
      showCategories={showCategories}
      setShowCategories={setShowCategories}
      showCalendar={showCalendar}
      setShowCalendar={setShowCalendar}
      calendarMonth={calendarMonth}
      setCalendarMonth={setCalendarMonth}
      monthDays={monthDays}
      postDates={postDates}
      selectedDate={selectedDate}
      setSelectedDate={setSelectedDate}
    />
  );

  return (
    <main className="h-[calc(100vh-70px)] overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-teal-50/40">
      <div className="mx-auto grid h-full max-w-[1800px] grid-cols-1 gap-4 px-3 py-4 sm:px-4 lg:px-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="hidden h-full overflow-y-auto xl:block">
          {filterPanel}
        </aside>

        <section className="flex h-full min-w-0 flex-col overflow-hidden">
          <div className="mb-4 flex items-center gap-3 xl:hidden">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="grid h-12 w-12 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm"
            >
              <Filter size={21} />
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePanel(activePanel === "post" ? null : "post")
              }
              className={`grid h-12 w-12 place-items-center rounded-2xl border ${
                activePanel === "post"
                  ? "border-teal-500 bg-teal-600 text-white"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <PenLine size={21} />
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePanel(activePanel === "search" ? null : "search")
              }
              className={`grid h-12 w-12 place-items-center rounded-2xl border ${
                activePanel === "search"
                  ? "border-blue-500 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <Search size={21} />
            </button>
          </div>

          {activePanel === "post" && (
            <div className="mb-5 rounded-[28px] border border-white/70 bg-white/95 p-4 shadow-xl shadow-slate-200/60 backdrop-blur sm:rounded-[34px] sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">
                  Create Post
                </h2>

                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex gap-3 sm:gap-4">
                <Avatar src={currentUser?.image} name={currentUser?.name} />

                <div className="min-w-0 flex-1">
                  {/* Post text input with 3000 character limit */}
                  <textarea
                    value={content}
                    maxLength={MAX_POST_TEXT_LENGTH}
                    onChange={handleContentChange}
                    placeholder="What do you want to share?"
                    className="min-h-[150px] w-full resize-none rounded-3xl border border-slate-200 bg-slate-50/80 p-4 text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 sm:min-h-[190px] sm:p-5"
                  />

                  <div className="mt-2 text-right text-xs font-bold text-slate-400">
                    {content.length}/{MAX_POST_TEXT_LENGTH}
                  </div>

                  {/* 250px x 250px cropped photo preview */}
                  {imagePreview && (
                    <div className="mt-4">
                      <div className="relative h-[250px] w-[250px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={removeSelectedImage}
                          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <p className="mt-2 text-xs font-bold text-slate-400">
                        Cropped automatically to 250px × 250px
                      </p>
                    </div>
                  )}

                  {/* Choose category for new post */}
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

                  {/* Upload and submit buttons */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-200">
                      <ImagePlus size={18} />
                      {imageFile ? "Change Photo" : "Upload Photo"}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={createPost}
                      disabled={
                        saving || uploading || (!content.trim() && !imageFile)
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-7 py-3 text-sm font-black text-white shadow-lg shadow-teal-600/20 hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving || uploading ? (
                        <Loader2 className="animate-spin" size={18} />
                      ) : (
                        <Send size={18} />
                      )}
                      {uploading
                        ? "Uploading..."
                        : saving
                          ? "Posting..."
                          : "Post"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePanel === "search" && (
            <SearchPanel
              search={search}
              setSearch={setSearch}
              setActivePanel={setActivePanel}
            />
          )}

          <div className="min-h-0 flex-1 overflow-y-auto pr-0 sm:pr-1">
            <div className="space-y-5 pb-10">
              {loading ? (
                <div className="grid min-h-[450px] place-items-center rounded-[28px] bg-white/90 shadow-sm sm:rounded-[34px]">
                  <Loader2 className="animate-spin text-teal-600" size={35} />
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="grid min-h-[450px] place-items-center rounded-[28px] bg-white/90 shadow-sm sm:rounded-[34px]">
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
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUser={currentUser}
                    onLike={toggleLike}
                    onComment={addComment}
                  />
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />

          <aside className="absolute left-0 top-0 h-full w-[86%] max-w-[340px] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">Filters</h2>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>

            {filterPanel}
          </aside>
        </div>
      )}
    </main>
  );
}

/* =========================
   SEARCH PANEL
   - Shows search box when user clicks search icon
   ========================= */

function SearchPanel({
  search,
  setSearch,
  setActivePanel,
}: {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setActivePanel: React.Dispatch<
    React.SetStateAction<"post" | "search" | null>
  >;
}) {
  return (
    <div className="mb-5 rounded-[28px] border border-white/70 bg-white/95 p-4 shadow-xl shadow-slate-200/60 backdrop-blur sm:rounded-[34px] sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-900">Search Posts</h2>

        <button
          type="button"
          onClick={() => setActivePanel(null)}
          className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
        >
          <X size={18} />
        </button>
      </div>

      <div className="relative">
        <Search
          className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
          size={20}
        />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search posts or author..."
          className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-14 pr-4 text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        />
      </div>
    </div>
  );
}

/* =========================
   FILTER PANEL
   - Left sidebar on desktop
   - Drawer panel on mobile
   - Contains Post icon, Search icon, Categories, Calendar
   ========================= */

function FilterPanel({
  activePanel,
  setActivePanel,
  filterCategory,
  setFilterCategory,
  showCategories,
  setShowCategories,
  showCalendar,
  setShowCalendar,
  calendarMonth,
  setCalendarMonth,
  monthDays,
  postDates,
  selectedDate,
  setSelectedDate,
}: {
  activePanel: "post" | "search" | null;
  setActivePanel: React.Dispatch<
    React.SetStateAction<"post" | "search" | null>
  >;
  filterCategory: string;
  setFilterCategory: React.Dispatch<React.SetStateAction<string>>;
  showCategories: boolean;
  setShowCategories: React.Dispatch<React.SetStateAction<boolean>>;
  showCalendar: boolean;
  setShowCalendar: React.Dispatch<React.SetStateAction<boolean>>;
  calendarMonth: Date;
  setCalendarMonth: React.Dispatch<React.SetStateAction<Date>>;
  monthDays: CalendarDay[];
  postDates: Set<string>;
  selectedDate: string;
  setSelectedDate: React.Dispatch<React.SetStateAction<string>>;
}) {
  return (
    <div className="rounded-[34px] border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-200/60 backdrop-blur">
      {/* Top action icons: Post and Search */}
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            setActivePanel(activePanel === "post" ? null : "post")
          }
          className={`grid h-12 w-12 place-items-center rounded-2xl border transition ${
            activePanel === "post"
              ? "border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-500/25"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          }`}
          title="Create Post"
        >
          <PenLine size={21} />
        </button>

        <button
          type="button"
          onClick={() =>
            setActivePanel(activePanel === "search" ? null : "search")
          }
          className={`grid h-12 w-12 place-items-center rounded-2xl border transition ${
            activePanel === "search"
              ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-500/25"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          }`}
          title="Search Posts"
        >
          <Search size={21} />
        </button>
      </div>

      {/* Categories show/hide section */}
      <CollapseButton
        icon={<FileText size={18} className="text-teal-600" />}
        label="Categories"
        open={showCategories}
        onClick={() => setShowCategories(!showCategories)}
      />

      {showCategories && (
        <div className="mt-3 space-y-3">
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
      )}

      {/* Calendar show/hide section */}
      <div className="mt-5 border-t border-slate-100 pt-5">
        <CollapseButton
          icon={<CalendarDays size={18} className="text-blue-600" />}
          label="Calendar"
          open={showCalendar}
          onClick={() => setShowCalendar(!showCalendar)}
        />

        {showCalendar && (
          <div className="mt-4">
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
      </div>
    </div>
  );
}

/* =========================
   COLLAPSE BUTTON
   - Reusable show/hide button for Categories and Calendar
   ========================= */

function CollapseButton({
  icon,
  label,
  open,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-4 text-sm font-black text-slate-800 hover:bg-slate-100"
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>

      <span className="flex items-center gap-1 text-xs text-slate-400">
        {open ? "Hide" : "Show"}

        <ChevronDown
          size={16}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </span>
    </button>
  );
}

/* =========================
   CATEGORY BUTTON
   - Filter posts by category
   ========================= */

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


/* =========================
   POST CARD
   - Shows each post
   - Image is displayed as 250px x 250px
   - Text shows 5 lines first
   - Read more / Show less button
   - Like and Comment actions
   ========================= */

function PostCard({
  post,
  currentUser,
  onLike,
  onComment,
}: {
  post: Post;
  currentUser: CurrentUser | null;
  onLike: (postId: string) => void;
  onComment: (postId: string, comment: string) => Promise<void>;
}) {
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [commentSaving, setCommentSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const liked =
    !!post.likedByMe ||
    (!!currentUser?._id && !!post.likes?.includes(currentUser._id));

  const comments = post.comments || [];
  const commentsCount = post.commentsCount ?? comments.length;

  const contentLineCount = post.content
    ? post.content.split(/\r\n|\r|\n/).length
    : 0;

  const shouldShowReadMore =
    post.content.length > 260 || contentLineCount > 5;

  async function submitComment() {
    if (!comment.trim() || commentSaving) return;

    try {
      setCommentSaving(true);
      await onComment(post._id, comment);
      setComment("");
      setCommentOpen(true);
    } catch (error) {
      console.error("Comment failed:", error);
    } finally {
      setCommentSaving(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-[28px] border border-white/70 bg-white/95 shadow-xl shadow-slate-200/50 sm:rounded-[34px]">
      {/* Post header and text */}
      <div className="p-4 sm:p-6">
        <div className="flex gap-3 sm:gap-4">
          <Avatar src={post.author?.image} name={post.author?.name} />

          <div className="min-w-0 flex-1">
            {/* Author info */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-black text-slate-900">
                  {post.author?.name || "Unknown User"}
                </h3>

                <p className="text-xs font-semibold text-slate-400 sm:text-sm">
                  {formatTime(post.createdAt)} • {post.category}
                </p>
              </div>

              <button
                type="button"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <MoreHorizontal size={20} />
              </button>
            </div>

            {/* Post text: show 5 lines first */}
            <p
              className={`mt-5 whitespace-pre-wrap text-sm font-medium leading-7 text-slate-800 sm:text-[15px] sm:leading-8 ${
                expanded ? "" : "line-clamp-5"
              }`}
            >
              {post.content}
            </p>

            {shouldShowReadMore && (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="mt-2 text-sm font-black text-teal-600 hover:text-teal-700"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Post image: already cropped to 250x250 before upload */}
      {post.image && (
        <div className="px-4 pb-5 sm:px-6">
          <div className="relative h-[250px] w-[250px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
            <Image
              src={post.image}
              alt="post image"
              fill
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Like and comment counts */}
      <div className="px-4 pb-5 sm:px-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm font-semibold text-slate-400">
          <span>{post.likes?.length || 0} likes</span>
          <span>{commentsCount} comments</span>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2 pt-3">
          <button
            type="button"
            onClick={() => onLike(post._id)}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black transition ${
              liked
                ? "bg-rose-50 text-rose-600"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Heart size={18} className={liked ? "fill-current" : ""} />
            {liked ? "Liked" : "Like"}
          </button>

          <button
            type="button"
            onClick={() => setCommentOpen(!commentOpen)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black text-slate-600 hover:bg-slate-50"
          >
            <MessageCircle size={18} />
            Comment
          </button>
        </div>

        {/* Comment input and comment list */}
        {commentOpen && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="flex gap-3">
              <Avatar src={currentUser?.image} name={currentUser?.name} />

              <div className="flex-1">
                <textarea
                  value={comment}
                  maxLength={1000}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Write a comment..."
                  className="min-h-20 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                />

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    {comment.length}/1000
                  </span>

                  <button
                    type="button"
                    onClick={submitComment}
                    disabled={!comment.trim() || commentSaving}
                    className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-black text-white disabled:opacity-50"
                  >
                    {commentSaving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    Send
                  </button>
                </div>
              </div>
            </div>

            {comments.length > 0 && (
              <div className="mt-5 space-y-3">
                {comments.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <Avatar src={item.author?.image} name={item.author?.name} />

                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <p className="text-sm font-black text-slate-800">
                        {item.author?.name || "User"}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm font-medium leading-6 text-slate-700">
                        {item.content}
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

/* =========================
   CALENDAR FILTER
   - Select date to filter posts
   ========================= */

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
      {/* Calendar month navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevious}
          className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"
        >
          <ChevronLeft size={18} />
        </button>

        <h3 className="text-sm font-black text-slate-900">
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button
          type="button"
          onClick={onNext}
          className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-black text-slate-400">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar dates */}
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
                    ? "text-slate-700 hover:bg-slate-100"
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

      {/* Clear selected date */}
      {selectedDate && (
        <button
          type="button"
          onClick={() => onSelectDate(selectedDate)}
          className="mt-4 w-full rounded-2xl bg-slate-100 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
        >
          Clear Date Filter
        </button>
      )}
    </div>
  );
}

/* =========================
   AVATAR
   - User profile image fallback
   ========================= */

function Avatar({
  src,
  name,
}: {
  src?: string;
  name?: string;
}) {
  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-200 ring-4 ring-white sm:h-12 sm:w-12">
      {src ? (
        <Image
          src={src}
          alt={name || "user"}
          fill
          className="object-cover"
        />
      ) : (
        <div className="grid h-full w-full place-items-center text-slate-400">
          <UserRound size={22} />
        </div>
      )}
    </div>
  );
}

/* =========================
   IMAGE CROP HELPER
   - Crops selected image to 250x250 square using canvas
   - Upload API receives already-cropped file
   ========================= */

function cropImageToSquare(file: File, size: number): Promise<File> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Canvas is not supported."));
        return;
      }

      canvas.width = size;
      canvas.height = size;

      const sourceSize = Math.min(image.width, image.height);
      const sourceX = (image.width - sourceSize) / 2;
      const sourceY = (image.height - sourceSize) / 2;

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        size,
        size
      );

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(objectUrl);

          if (!blob) {
            reject(new Error("Image crop failed."));
            return;
          }

          const croppedFile = new File(
            [blob],
            `cropped-${Date.now()}.webp`,
            {
              type: "image/webp",
              lastModified: Date.now(),
            }
          );

          resolve(croppedFile);
        },
        "image/webp",
        0.9
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image load failed."));
    };

    image.src = objectUrl;
  });
}

/* =========================
   DATE KEY HELPER
   - Converts date to YYYY-MM-DD for calendar filter
   ========================= */

function toDateKey(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* =========================
   BUILD CALENDAR DAYS
   - Creates 42 calendar cells for month view
   ========================= */

function buildCalendarDays(month: Date): CalendarDay[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);

  const startDate = new Date(
    year,
    monthIndex,
    1 - firstDay.getDay()
  );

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

/* =========================
   FORMAT TIME
   - Shows post created date
   ========================= */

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