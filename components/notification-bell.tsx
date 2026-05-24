// file: components/notification-bell.tsx

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

import { getPusherClient } from "@/lib/pusher-client";

type NotificationItem = {
  _id: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
};

export default function NotificationBell({ userId }: { userId?: string }) {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);

  async function loadNotifications() {
    const res = await fetch("/api/notifications", { cache: "no-store" });
    if (!res.ok) return;

    const data = await res.json();
    setUnreadCount(data.unreadCount || 0);
    setItems(Array.isArray(data.notifications) ? data.notifications : []);
  }

  async function markRead() {
    setUnreadCount(0);
    await fetch("/api/notifications", { method: "PATCH" });
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!userId) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `notifications-${userId}`;
    const channel = pusher.subscribe(channelName);

    channel.bind("new-notification", (notification: NotificationItem) => {
      setUnreadCount((count) => count + 1);
      setItems((prev) => [notification, ...prev]);
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
    };
  }, [userId]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          markRead();
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#25C9C8]/30 bg-white/85 text-[#008B8B] shadow-sm transition hover:bg-white"
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="font-black text-slate-950">Notifications</h3>
          </div>

          <div className="max-h-96 overflow-y-auto p-2">
            {items.length === 0 ? (
              <p className="p-4 text-sm font-bold text-slate-500">
                No notifications yet.
              </p>
            ) : (
              items.map((item) => (
                <Link
                  key={item._id}
                  href={item.link || "/messages"}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 transition hover:bg-[#F8FFFF]"
                >
                  <p className="text-sm font-black text-slate-900">
                    {item.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs font-bold text-slate-500">
                    {item.body}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}