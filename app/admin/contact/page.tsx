// file: app/admin/contact/page.tsx

"use client";

import type React from "react";
import { useEffect, useState } from "react";
import {
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
} from "lucide-react";
import { FaFacebookF } from "react-icons/fa6";

type ContactForm = {
  phone1: string;
  phone2: string;
  email: string;
  address: string;
  website: string;
  facebookUrl: string;
  facebookName: string;
  mapUrl: string;
};

const emptyForm: ContactForm = {
  phone1: "",
  phone2: "",
  email: "",
  address: "",
  website: "",
  facebookUrl: "",
  facebookName: "",
  mapUrl: "",
};

export default function AdminContactPage() {
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    async function loadContact() {
      try {
        const res = await fetch("/api/admin/contact", {
          cache: "no-store",
        });

        if (res.status === 401) {
          window.location.href = "/admin/login";
          return;
        }

        if (!res.ok) {
          setIsError(true);
          setMessage("Failed to load contact information.");
          return;
        }

        const data = await res.json();

        setForm({
          phone1: data.phone1 || "",
          phone2: data.phone2 || "",
          email: data.email || "",
          address: data.address || "",
          website: data.website || "",
          facebookUrl: data.facebookUrl || "",
          facebookName: data.facebookName || "",
          mapUrl: data.mapUrl || "",
        });
      } catch (error) {
        console.error("Load contact failed:", error);
        setIsError(true);
        setMessage("Failed to load contact information.");
      } finally {
        setLoading(false);
      }
    }

    loadContact();
  }, []);

  function updateField(name: keyof ContactForm, value: string) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setMessage("");
    setIsError(false);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setIsError(false);

    try {
      const res = await fetch("/api/admin/contact", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!res.ok) {
        setIsError(true);
        setMessage("Failed to update contact information.");
        return;
      }

      const data = await res.json();

      if (data?.contact) {
        setForm({
          phone1: data.contact.phone1 || "",
          phone2: data.contact.phone2 || "",
          email: data.contact.email || "",
          address: data.contact.address || "",
          website: data.contact.website || "",
          facebookUrl: data.contact.facebookUrl || "",
          facebookName: data.contact.facebookName || "",
          mapUrl: data.contact.mapUrl || "",
        });
      }

      setMessage("Contact information updated successfully.");
    } catch (error) {
      console.error("Update contact failed:", error);
      setIsError(true);
      setMessage("Failed to update contact information.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F1FFFF]">
        <Loader2 className="h-8 w-8 animate-spin text-[#008B8B]" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F1FFFF] px-4 py-8 text-slate-950">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-xl">
          <h1 className="text-2xl font-black text-slate-950">
            Contact Information
          </h1>

          <p className="mt-1 text-sm font-bold text-slate-500">
            Update contact page data dynamically.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-[2rem] border border-white/70 bg-white/90 p-5 shadow-xl sm:p-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <InputCard
              icon={<Phone size={18} />}
              label="Phone 1"
              value={form.phone1}
              onChange={(value) => updateField("phone1", value)}
              placeholder="044 22725"
            />

            <InputCard
              icon={<Phone size={18} />}
              label="Phone 2"
              value={form.phone2}
              onChange={(value) => updateField("phone2", value)}
              placeholder="09783543901"
            />

            <InputCard
              icon={<Mail size={18} />}
              label="Email"
              value={form.email}
              onChange={(value) => updateField("email", value)}
              placeholder="example@gmail.com"
            />

            <InputCard
              icon={<Globe size={18} />}
              label="Website"
              value={form.website}
              onChange={(value) => updateField("website", value)}
              placeholder="ucsh.edu.mm"
            />

            <InputCard
              icon={<FaFacebookF size={18} />}
              label="Facebook Page Name"
              value={form.facebookName}
              onChange={(value) => updateField("facebookName", value)}
              placeholder="University of Computer Studies, Hinthada"
            />

            <InputCard
              icon={<FaFacebookF size={18} />}
              label="Facebook URL"
              value={form.facebookUrl}
              onChange={(value) => updateField("facebookUrl", value)}
              placeholder="https://www.facebook.com/..."
            />

            <div className="md:col-span-2">
              <TextareaCard
                icon={<MapPin size={18} />}
                label="Address"
                value={form.address}
                onChange={(value) => updateField("address", value)}
                placeholder="Enter address"
              />
            </div>

            <div className="md:col-span-2">
              <TextareaCard
                icon={<MapPin size={18} />}
                label="Google Map Embed URL"
                value={form.mapUrl}
                onChange={(value) => updateField("mapUrl", value)}
                placeholder="https://www.google.com/maps?q=...&output=embed"
              />
            </div>
          </div>

          {message && (
            <div
              className={`mt-5 rounded-2xl border px-4 py-3 text-sm font-black ${
                isError
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-[#25C9C8]/30 bg-[#F8FFFF] text-[#008B8B]"
              }`}
            >
              {message}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-md">
      {children}
    </div>
  );
}

function InputCard({
  icon,
  label,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <IconBox>{icon}</IconBox>
        <span className="text-sm font-black text-slate-700">{label}</span>
      </div>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[#25C9C8]/20 bg-white px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
      />
    </label>
  );
}

function TextareaCard({
  icon,
  label,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <IconBox>{icon}</IconBox>
        <span className="text-sm font-black text-slate-700">{label}</span>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full resize-none rounded-2xl border border-[#25C9C8]/20 bg-white px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
      />
    </label>
  );
}