// file: app/friends/page.tsx

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { useI18n } from "@/components/providers";

type RequestUser = {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  department?: string;
  batch?: string;
  graduatedYear?: number;
};

type FriendRequestItem = {
  _id: string;
  sender?: RequestUser;
  receiver?: RequestUser;
};

const text = {
  en: {
    incomingRequests: "Incoming Requests",
    sentRequests: "Sent Requests",
    noIncoming: "No incoming requests",
    noIncomingText: "New requests will appear here.",
    noSent: "No sent requests",
    noSentText: "Requests you send will appear here.",
    unknownAlumni: "Unknown Alumni",
    noEmail: "No email",
    batch: "Batch",
    classOf: "Class of",
    pending: "Pending",
    accept: "Accept",
    accepting: "Accepting...",
    reject: "Reject",
    rejecting: "Rejecting...",
    cancel: "Cancel",
    cancelling: "Cancelling...",
    loading: "Loading requests...",
  },

  mm: {
    incomingRequests: "ဝင်လာသော တောင်းဆိုမှုများ",
    sentRequests: "ပို့ထားသော တောင်းဆိုမှုများ",
    noIncoming: "ဝင်လာသော တောင်းဆိုမှု မရှိပါ",
    noIncomingText: "တောင်းဆိုမှုအသစ်များကို ဒီနေရာတွင် မြင်ရမည်။",
    noSent: "ပို့ထားသော တောင်းဆိုမှု မရှိပါ",
    noSentText: "သင်ပို့သော တောင်းဆိုမှုများကို ဒီနေရာတွင် မြင်ရမည်။",
    unknownAlumni: "အမည်မသိ ကျောင်းသားဟောင်း",
    noEmail: "Email မရှိပါ",
    batch: "Batch",
    classOf: "ဘွဲ့ရနှစ်",
    pending: "စောင့်ဆိုင်းနေသည်",
    accept: "လက်ခံမည်",
    accepting: "လက်ခံနေသည်...",
    reject: "ငြင်းပယ်မည်",
    rejecting: "ငြင်းပယ်နေသည်...",
    cancel: "ပယ်ဖျက်မည်",
    cancelling: "ပယ်ဖျက်နေသည်...",
    loading: "တောင်းဆိုမှုများ ဖွင့်နေသည်...",
  },
};

export default function FriendsPage() {
  const { lang } = useI18n();
  const t = text[lang];

  const [incomingRequests, setIncomingRequests] = useState<FriendRequestItem[]>(
    []
  );
  const [sentRequests, setSentRequests] = useState<FriendRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  async function loadRequests() {
    setLoading(true);

    try {
      const res = await fetch("/api/friends/list", {
        cache: "no-store",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();

      setIncomingRequests(data.incomingRequests || []);
      setSentRequests(data.sentRequests || []);
    } catch (error) {
      console.error(error);
      setIncomingRequests([]);
      setSentRequests([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function updateRequest(
    requestId: string,
    action: "accept" | "reject" | "cancel"
  ) {
    setBusyId(`${requestId}-${action}`);

    const endpoint =
      action === "accept"
        ? "/api/friends/accept"
        : action === "reject"
          ? "/api/friends/reject"
          : "/api/friends/cancel";

    try {
      await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId }),
      });

      await loadRequests();
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        {loading ? (
          <div className="rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
            <p className="text-xl font-black text-[#008B8B]">{t.loading}</p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            <RequestPanel title={t.incomingRequests} count={incomingRequests.length}>
              {incomingRequests.length === 0 ? (
                <EmptyState title={t.noIncoming} text={t.noIncomingText} />
              ) : (
                incomingRequests.map((request) => (
                  <RequestCard
                    key={request._id}
                    requestId={request._id}
                    user={request.sender}
                    type="incoming"
                    t={t}
                    busyId={busyId}
                    onAccept={() => updateRequest(request._id, "accept")}
                    onReject={() => updateRequest(request._id, "reject")}
                    onCancel={() => updateRequest(request._id, "cancel")}
                  />
                ))
              )}
            </RequestPanel>

            <RequestPanel title={t.sentRequests} count={sentRequests.length}>
              {sentRequests.length === 0 ? (
                <EmptyState title={t.noSent} text={t.noSentText} />
              ) : (
                sentRequests.map((request) => (
                  <RequestCard
                    key={request._id}
                    requestId={request._id}
                    user={request.receiver}
                    type="sent"
                    t={t}
                    busyId={busyId}
                    onAccept={() => updateRequest(request._id, "accept")}
                    onReject={() => updateRequest(request._id, "reject")}
                    onCancel={() => updateRequest(request._id, "cancel")}
                  />
                ))
              )}
            </RequestPanel>
          </div>
        )}
      </div>
    </section>
  );
}

function RequestCard({
  requestId,
  user,
  type,
  t,
  busyId,
  onAccept,
  onReject,
  onCancel,
}: {
  requestId: string;
  user?: RequestUser;
  type: "incoming" | "sent";
  t: (typeof text)["en"];
  busyId: string;
  onAccept: () => void;
  onReject: () => void;
  onCancel: () => void;
}) {
  const accepting = busyId === `${requestId}-accept`;
  const rejecting = busyId === `${requestId}-reject`;
  const cancelling = busyId === `${requestId}-cancel`;
  const busy = accepting || rejecting || cancelling;

  return (
    <div className="rounded-[2rem] border border-white/60 bg-white/80 p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Image
            src={user?.image || "/avatar.png"}
            alt={user?.name || t.unknownAlumni}
            width={72}
            height={72}
            className="h-[72px] w-[72px] rounded-2xl border-4 border-white object-cover shadow-xl"
          />

          <div>
            <h3 className="text-xl font-black text-slate-950">
              {user?.name || t.unknownAlumni}
            </h3>

            <p className="break-all text-sm font-bold text-slate-500">
              {user?.email || t.noEmail}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {user?.department && (
                <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
                  {user.department}
                </span>
              )}

              {user?.graduatedYear && (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700">
                  {t.classOf} {user.graduatedYear}
                </span>
              )}

              {type === "sent" && (
                <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-black text-yellow-700">
                  {t.pending}
                </span>
              )}
            </div>
          </div>
        </div>

        {type === "incoming" ? (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onAccept}
              disabled={busy}
              className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 font-bold text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-60"
            >
              {accepting ? t.accepting : t.accept}
            </button>

            <button
              type="button"
              onClick={onReject}
              disabled={busy}
              className="rounded-2xl border border-red-200 bg-red-50 px-5 py-2.5 font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
            >
              {rejecting ? t.rejecting : t.reject}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-2xl border border-slate-300 bg-white/70 px-5 py-2.5 font-bold transition hover:bg-slate-100 disabled:opacity-60"
          >
            {cancelling ? t.cancelling : t.cancel}
          </button>
        )}
      </div>
    </div>
  );
}

function RequestPanel({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-xl backdrop-blur-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-950">{title}</h2>

        <span className="rounded-full bg-[#94EFEE]/70 px-4 py-1 text-sm font-black text-[#008B8B]">
          {count}
        </span>
      </div>

      <div className="space-y-4">{children}</div>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-[#25C9C8]/30 bg-[#F8FFFF] p-10 text-center">
      <p className="text-lg font-black text-slate-950">{title}</p>
      <p className="mt-2 text-sm font-bold text-slate-500">{text}</p>
    </div>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}