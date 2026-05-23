// file: app/jobs/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building,
  DollarSign,
  Filter,
  MapPin,
  Search,
  X,
} from "lucide-react";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  phone?: string;
  email?: string;
  salary?: string;
  website?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

type AlumniUser = {
  _id: string;
  name?: string;
  email?: string;
  experiences?: Experience[];
};

type JobItem = Experience & {
  userId: string;
  userName: string;
  userEmail?: string;
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await fetch("/api/users", { cache: "no-store" });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          setJobs([]);
          return;
        }

        const jobItems: JobItem[] = data.flatMap((user: AlumniUser) =>
          Array.isArray(user.experiences)
            ? user.experiences
                .filter(
                  (experience) =>
                    experience.company ||
                    experience.position ||
                    experience.employmentType ||
                    experience.location ||
                    experience.salary ||
                    experience.description
                )
                .map((experience) => ({
                  ...experience,
                  userId: user._id,
                  userName: user.name || "Unknown Alumni",
                  userEmail: user.email,
                }))
            : []
        );

        setJobs(jobItems);
      } catch (error) {
        console.error("Load jobs failed:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  const employmentTypes = useMemo(() => {
    return getUniqueValues(jobs.map((job) => job.employmentType));
  }, [jobs]);

  const locations = useMemo(() => {
    return getUniqueValues(jobs.map((job) => job.location));
  }, [jobs]);

  const salaries = useMemo(() => {
    return getUniqueValues(jobs.map((job) => job.salary));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = search.toLowerCase().trim();

      const searchableText = [
        job.company,
        job.position,
        job.employmentType,
        job.location,
        job.salary,
        job.description,
        job.userName,
      ]
        .join(" ")
        .toLowerCase();

      const matchSearch = q ? searchableText.includes(q) : true;
      const matchType = employmentType
        ? job.employmentType === employmentType
        : true;
      const matchLocation = location ? job.location === location : true;
      const matchSalary = salary ? job.salary === salary : true;

      return matchSearch && matchType && matchLocation && matchSalary;
    });
  }, [jobs, search, employmentType, location, salary]);

  function clearFilters() {
    setSearch("");
    setEmploymentType("");
    setLocation("");
    setSalary("");
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes filterDrop {
          from { opacity: 0; transform: translateY(-18px) scale(0.97); max-height: 0; }
          to { opacity: 1; transform: translateY(0) scale(1); max-height: 300px; }
        }

        @keyframes floatMove {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .job-animate {
          animation: fadeUp 0.45s ease-out both;
        }

        .filter-animate {
          animation: filterDrop 0.35s ease-out both;
        }

        .floating-search {
          animation: floatMove 2.4s ease-in-out infinite;
        }
      `}</style>

      <button
        type="button"
        onClick={() => setShowFilters((value) => !value)}
        aria-label="Toggle search"
        className="floating-search fixed bottom-6 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/70 bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-2xl transition hover:scale-110 active:scale-95 sm:bottom-8 sm:right-8 sm:h-16 sm:w-16"
      >
        {showFilters ? <X size={24} /> : <Search size={24} />}
      </button>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        {showFilters && (
          <div className="filter-animate mb-6 rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:mb-8 sm:rounded-[2rem] sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto] lg:gap-4">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search company, position, type, location..."
                  className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
                />
              </div>

              <select
                value={employmentType}
                onChange={(event) => setEmploymentType(event.target.value)}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
              >
                <option value="">All Types</option>

                {employmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
              >
                <option value="">All Locations</option>

                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={salary}
                onChange={(event) => setSalary(event.target.value)}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
              >
                <option value="">All Salaries</option>

                {salaries.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 text-sm font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg sm:text-base lg:w-auto"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="rounded-[1.5rem] border border-white/70 bg-white/90 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-10">
            <p className="text-lg font-black text-[#008B8B] sm:text-xl">
              Loading jobs...
            </p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-[1.5rem] border border-white/70 bg-white/90 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-10">
            <Filter className="mx-auto text-[#008B8B]" size={36} />

            <h2 className="mt-4 text-xl font-black text-slate-950 sm:text-2xl">
              No jobs found
            </h2>

            <p className="mt-2 text-sm font-bold text-slate-500 sm:text-base">
              Try another search or filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 pb-20 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredJobs.map((job, index) => (
              <article
                key={`${job.userId}-${index}`}
                className="job-animate group overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/90 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem]"
                style={{
                  animationDelay: `${Math.min(index, 12) * 45}ms`,
                }}
              >
                <div className="h-16 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

                <div className="px-4 pb-5">
                  <div className="-mt-10 flex justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-2xl">
                      <Briefcase size={32} />
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <h2 className="line-clamp-1 break-words text-xl font-black text-slate-950">
                      {job.position || "Position not provided"}
                    </h2>

                    <p className="mt-1 line-clamp-1 break-words text-xs font-bold text-slate-500">
                      {job.company || "Company not provided"}
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {job.employmentType && <Tag>{job.employmentType}</Tag>}
                      {job.location && <Tag>{job.location}</Tag>}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <JobInfo
                      icon={<Building size={17} />}
                      label="Company"
                      value={job.company || "Not provided"}
                    />

                    <JobInfo
                      icon={<MapPin size={17} />}
                      label="Location"
                      value={job.location || "Not provided"}
                    />

                    <JobInfo
                      icon={<Briefcase size={17} />}
                      label="Type"
                      value={job.employmentType || "Not provided"}
                    />

                    <JobInfo
                      icon={<DollarSign size={17} />}
                      label="Salary"
                      value={job.salary || "Not provided"}
                    />
                  </div>

                  {job.description && (
                    <p className="mt-4 line-clamp-2 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-3 text-sm font-bold leading-6 text-slate-600">
                      {job.description}
                    </p>
                  )}

                  <Link
                    href={`/profile/${job.userId}`}
                    className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    View
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function getUniqueValues(values: Array<string | undefined>) {
  return [
    ...new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value))
    ),
  ].sort((a, b) => a.localeCompare(b));
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="max-w-full rounded-full bg-[#F8FFFF] px-3 py-1 text-[11px] font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      <span className="break-words">{children}</span>
    </span>
  );
}

function JobInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-3 shadow-sm">
      <span className="mt-0.5 shrink-0 text-[#008B8B]">{icon}</span>

      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>

        <p className="mt-1 line-clamp-1 break-words text-sm font-black text-slate-700">
          {value}
        </p>
      </div>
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