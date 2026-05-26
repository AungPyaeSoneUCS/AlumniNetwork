// file: app/messages/[userId]/page.tsx

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, UserRound } from "lucide-react";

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

export default function ChatPage({
  params,
}: {
  params: {
    userId: string;
  };
}) {
  const [me, setMe] = useState<UserInfo | null>(null);
  const [receiver, setReceiver] = useState<UserInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  async function loadMe() {
    const res = await fetch("/api/me", { cache: "no-store" });

    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }

    const data = await res.json();
    setMe(data);
  }

  async function loadReceiver() {
    const res = await fetch("/api/users", { cache: "no-store" });
    const data = await res.json();

    if (Array.isArray(data)) {
      const found = data.find((user: UserInfo) => user._id === params.userId);
      setReceiver(found || null);
    }
  }

  async function loadMessages() {
    const res = await fetch(`/api/messages/${params.userId}`, {
      cache: "no-store",
    });

    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }

    const data = await res.json();
    setMessages(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadMe();
    loadReceiver();
    loadMessages();
  }, [params.userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  async function sendMessage() {
    if (!text.trim() || sending) return;

    setSending(true);

    try {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: params.userId,
          text,
        }),
      });

      if (!res.ok) return;

      setText("");
      await loadMessages();
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mm relative flex h-screen overflow-hidden bg-[#F1FFFF] text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col border-x border-white/50 bg-white/40 backdrop-blur-xl">
        <header className="flex items-center gap-3 border-b border-white/70 bg-white/85 px-3 py-3 shadow-sm backdrop-blur-xl sm:px-5">
          <Link
            href="/messages"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8FFFF] text-[#008B8B] shadow-sm transition hover:bg-white"
          >
            <ArrowLeft size={20} />
          </Link>

          <img
            src={receiver?.image || "/avatar.png"}
            alt={receiver?.name || "Alumni"}
            className="h-12 w-12 rounded-2xl object-cover shadow-md"
          />

          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-1 font-black text-slate-950">
              {receiver?.name || "Alumni"}
            </h1>

            <p className="line-clamp-1 text-xs font-bold text-slate-500">
              {receiver?.department || "Alumni"}
              {receiver?.graduatedYear ? ` • ${receiver.graduatedYear}` : ""}
            </p>
          </div>

          <Link
            href={`/profile/${params.userId}`}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5"
          >
            <UserRound size={17} />
            <span className="hidden sm:inline">Profile</span>
          </Link>
        </header>

        <section className="flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-5">
          {messages.map((message) => {
            const isMine = String(message.sender?._id) === String(me?._id);

            return (
              <div
                key={message._id}
                className={`flex items-end gap-2 ${
                  isMine ? "justify-end" : "justify-start"
                }`}
              >
                {!isMine && (
                  <img
                    src={message.sender?.image || "/avatar.png"}
                    alt={message.sender?.name || "Alumni"}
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
                  <img
                    src={me?.image || "/avatar.png"}
                    alt={me?.name || "Me"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                )}
              </div>
            );
          })}

          <div ref={bottomRef} />
        </section>

        <footer className="border-t border-white/70 bg-white/85 p-3 backdrop-blur-xl sm:p-4">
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
              className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2 text-sm font-bold outline-none placeholder:text-slate-400"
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