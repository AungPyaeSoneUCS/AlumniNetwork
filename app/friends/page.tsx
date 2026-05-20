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
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        {loading ? (
          <div className="rounded-[1.5rem] border border-white/60 bg-white/85 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-10">
            <p className="text-lg font-black text-[#008B8B] sm:text-xl">
              {t.loading}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
            <RequestPanel
              title={t.incomingRequests}
              count={incomingRequests.length}
            >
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
    <div className="rounded-[1.5rem] border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem] sm:p-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
          <Image
            src={user?.image || "/avatar.png"}
            alt={user?.name || t.unknownAlumni}
            width={72}
            height={72}
            className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-xl sm:h-[72px] sm:w-[72px]"
          />

          <div className="min-w-0 flex-1">
            <h3 className="break-words text-lg font-black text-slate-950 sm:text-xl">
              {user?.name || t.unknownAlumni}
            </h3>

            <p className="mt-1 break-all text-sm font-bold text-slate-500">
              {user?.email || t.noEmail}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {user?.department && (
                <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
                  {user.department}
                </span>
              )}

              {user?.batch && (
                <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
                  {t.batch} {user.batch}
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
          <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[230px]">
            <button
              type="button"
              onClick={onAccept}
              disabled={busy}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-60 sm:text-base"
            >
              {accepting ? t.accepting : t.accept}
            </button>

            <button
              type="button"
              onClick={onReject}
              disabled={busy}
              className="w-full rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 disabled:opacity-60 sm:text-base"
            >
              {rejecting ? t.rejecting : t.reject}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 sm:text-base xl:w-auto xl:min-w-[120px]"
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
    <div className="rounded-[1.5rem] border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
        <h2 className="break-words text-xl font-black text-slate-950 sm:text-2xl">
          {title}
        </h2>

        <span className="shrink-0 rounded-full bg-[#94EFEE]/70 px-4 py-1 text-sm font-black text-[#008B8B]">
          {count}
        </span>
      </div>

      <div className="space-y-4">{children}</div>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-[#25C9C8]/30 bg-[#F8FFFF] p-8 text-center sm:rounded-[2rem] sm:p-10">
      <p className="text-base font-black text-slate-950 sm:text-lg">
        {title}
      </p>

      <p className="mt-2 text-sm font-bold leading-6 text-slate-500">
        {text}
      </p>
    </div>
  );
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