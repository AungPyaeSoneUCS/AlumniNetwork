// file: app/messages/[userId]/page.tsx

"use client";

import { useEffect, useState } from "react";

export default function ChatPage({
  params,
}: {
  params: {
    userId: string;
  };
}) {
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");

  async function loadMessages() {
    const res = await fetch(
      `/api/messages/${params.userId}`
    );

    const data = await res.json();

    setMessages(data);
  }

  useEffect(() => {
    loadMessages();
  }, []);

  async function sendMessage() {
    if (!text.trim()) return;

    await fetch("/api/messages/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        receiverId: params.userId,
        text,
      }),
    });

    setText("");

    loadMessages();
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#94EFEE]">
      <div className="flex-1 space-y-3 p-6">
        {messages.map((message) => (
          <div
            key={message._id}
            className="max-w-xs rounded-2xl bg-white px-4 py-3 shadow"
          >
            {message.text}
          </div>
        ))}
      </div>

      <div className="flex gap-3 border-t bg-white p-4">
        <input
          value={text}
          onChange={(e) =>
            setText(e.target.value)
          }
          placeholder="Type message..."
          className="flex-1 rounded-2xl border px-4 py-3 outline-none"
        />

        <button
          onClick={sendMessage}
          className="rounded-2xl bg-[#008B8B] px-5 py-3 font-black text-white"
        >
          Send
        </button>
      </div>
    </main>
  );
}