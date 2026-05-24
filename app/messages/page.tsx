// file: app/messages/page.tsx

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  MessageCircle,
  Search,
  Send,
  UserRound,
} from "lucide-react";

type UserInfo = {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  department?: string;
  graduatedYear?: number | null;
};

type Message = {
  _id: string;
  text: string;
  createdAt?: string;
  sender: UserInfo;
  receiver: UserInfo;
};

export default function MessagesPage() {
  const [me, setMe] = useState<UserInfo | null>(null);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  async function loadMe() {
    const res = await fetch("/api/me", { cache: "no-store" });
    if (res.status === 401) return (window.location.href = "/login");

    const data = await res.json();
    setMe(data);
  }

  async function loadUsers() {
    const res = await fetch("/api/users", { cache: "no-store" });
    if (res.status === 401) return (window.location.href = "/login");

    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
  }

  async function loadMessages(userId: string) {
    const res = await fetch(`/api/messages/${userId}`, {
      cache: "no-store",
    });

    if (res.status === 401) return (window.location.href = "/login");

    const data = await res.json();
    setMessages(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadMe();
    loadUsers();
  }, []);

  useEffect(() => {
    if (selectedUser?._id) loadMessages(selectedUser._id);
  }, [selectedUser?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!text.trim() || !selectedUser || sending) return;

    setSending(true);

    try {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: selectedUser._id,
          text,
        }),
      });

      if (!res.ok) return;

      setText("");
      await loadMessages(selectedUser._id);
    } finally {
      setSending(false);
    }
  }

  const filteredUsers = users
    .filter((user) => String(user._id) !== String(me?._id))
    .filter((user) =>
      [user.name, user.email, user.department]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <main className="mm relative h-[calc(100vh-72px)] overflow-hidden bg-[#94EFEE] p-3 text-slate-950 sm:p-4">
      <GradientBackground />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/60 shadow-2xl backdrop-blur-xl">
        <aside
          className={`h-full w-full shrink-0 border-white/70 bg-white/80 backdrop-blur-xl md:w-[360px] md:border-r ${
            selectedUser ? "hidden md:block" : "block"
          }`}
        >
          <div className="border-b border-[#25C9C8]/20 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
                <MessageCircle size={22} />
              </div>

              <div>
                <h1 className="text-xl font-black">Messages</h1>
                <p className="text-xs font-bold text-slate-500">
                  Alumni chats
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alumni..."
                className="w-full rounded-2xl border border-[#25C9C8]/25 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
              />
            </div>
          </div>

          <div className="h-[calc(100%-116px)] overflow-y-auto p-3">
            {filteredUsers.map((user) => {
              const active = selectedUser?._id === user._id;

              return (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => setSelectedUser(user)}
                  className={`mb-2 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-white hover:shadow-md ${
                    active ? "bg-[#94EFEE]/60 shadow-md" : "bg-transparent"
                  }`}
                >
                  <Image
                    src={user.image || "/avatar.png"}
                    alt={user.name || "Alumni"}
                    width={52}
                    height={52}
                    className="h-13 w-13 rounded-2xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-1 text-sm font-black text-slate-950">
                      {user.name || "Unknown Alumni"}
                    </h2>
                    <p className="line-clamp-1 text-xs font-bold text-slate-500">
                      {user.department || "Alumni"}
                      {user.graduatedYear ? ` • ${user.graduatedYear}` : ""}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section
          className={`h-full min-w-0 flex-1 flex-col ${
            selectedUser ? "flex" : "hidden md:flex"
          }`}
        >
          {selectedUser ? (
            <>
              <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/70 bg-white/85 px-3 shadow-sm backdrop-blur-xl sm:px-5">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8FFFF] text-[#008B8B] md:hidden"
                >
                  <ArrowLeft size={20} />
                </button>

                <Image
                  src={selectedUser.image || "/avatar.png"}
                  alt={selectedUser.name || "Alumni"}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-2xl object-cover shadow-md"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-1 font-black">
                    {selectedUser.name || "Alumni"}
                  </h2>
                  <p className="line-clamp-1 text-xs font-bold text-slate-500">
                    {selectedUser.department || "Alumni"}
                    {selectedUser.graduatedYear
                      ? ` • ${selectedUser.graduatedYear}`
                      : ""}
                  </p>
                </div>

                <Link
                  href={`/profile/${selectedUser._id}`}
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2 text-sm font-black text-white shadow-lg"
                >
                  <UserRound size={17} />
                  <span className="hidden sm:inline">Profile</span>
                </Link>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-5">
                {messages.map((message) => {
                  const isMine =
                    String(message.sender?._id) === String(me?._id);

                  return (
                    <div
                      key={message._id}
                      className={`flex items-end gap-2 ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isMine && (
                        <Image
                          src={message.sender?.image || "/avatar.png"}
                          alt={message.sender?.name || "Alumni"}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      )}

                      <div
                        className={`max-w-[78%] rounded-[1.4rem] px-4 py-3 text-sm font-bold leading-6 shadow-md sm:max-w-[62%] ${
                          isMine
                            ? "rounded-br-md bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white"
                            : "rounded-bl-md bg-white text-slate-700"
                        }`}
                      >
                        <p className="whitespace-pre-line break-words">
                          {message.text}
                        </p>
                        <p
                          className={`mt-1 text-[10px] font-black ${
                            isMine ? "text-white/70" : "text-slate-400"
                          }`}
                        >
                          {formatTime(message.createdAt)}
                        </p>
                      </div>

                      {isMine && (
                        <Image
                          src={me?.image || "/avatar.png"}
                          alt={me?.name || "Me"}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      )}
                    </div>
                  );
                })}

                <div ref={bottomRef} />
              </div>

              <footer className="shrink-0 border-t border-white/70 bg-white/85 p-3 backdrop-blur-xl sm:p-4">
                <div className="flex items-end gap-2 rounded-[1.5rem] border border-[#25C9C8]/30 bg-[#F8FFFF] p-2 shadow-sm">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={1}
                    placeholder="Type a message..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    className="max-h-28 flex-1 resize-none bg-transparent px-3 py-2 text-sm font-bold outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={sendMessage}
                    disabled={!text.trim() || sending}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={19} />
                  </button>
                </div>
              </footer>
            </>
          ) : (
            <div className="grid h-full place-items-center p-6 text-center">
              <div>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/80 text-[#008B8B] shadow-xl">
                  <MessageCircle size={38} />
                </div>
                <h2 className="mt-5 text-2xl font-black">
                  Select a conversation
                </h2>
                <p className="mt-2 text-sm font-bold text-slate-500">
                  Choose an alumni from the left side to start chatting.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function formatTime(value?: string) {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
    </>
  );
}