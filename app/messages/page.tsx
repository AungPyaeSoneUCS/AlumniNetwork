// file: app/messages/page.tsx

"use client";

import { useEffect, useState } from "react";

type User = {
  _id: string;
  name: string;
  image?: string;
};

export default function MessagesPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then(setUsers);
  }, []);

  return (
    <main className="min-h-screen bg-[#94EFEE] p-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-6 text-3xl font-black">
          Messages
        </h1>

        <div className="grid gap-4">
          {users.map((user) => (
            <a
              key={user._id}
              href={`/messages/${user._id}`}
              className="rounded-2xl bg-white p-4 shadow-lg transition hover:scale-[1.01]"
            >
              <div className="flex items-center gap-4">
                <img
                  src={user.image || "/default-avatar.png"}
                  alt={user.name}
                  className="h-14 w-14 rounded-full object-cover"
                />

                <div>
                  <h2 className="font-black">
                    {user.name}
                  </h2>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}