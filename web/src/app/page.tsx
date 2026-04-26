'use client';

import { useState, useEffect } from "react";

interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/users`);
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      setUsers(data);
      setError(null);
    } catch (err) {
      setError('Failed to connect to API server.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const seedUser = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/seed`, { method: 'POST' });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error('Seed error:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-8 sm:p-20 font-sans">
      <main className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <header className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Users
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-lg">
            A list of all registered users in the system.
          </p>
          <button
            onClick={seedUser}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 dark:bg-zinc-100 px-4 text-sm font-medium text-white dark:text-zinc-900 transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500"
          >
            Add Seed User
          </button>
        </header>

        {/* User List */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-zinc-500">Loading...</div>
          ) : error ? (
            <div className="p-12 text-center text-red-500 bg-red-50 dark:bg-red-900/10">
              {error}
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              No users found.
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {users.map((user) => (
                <div key={user.id} className="p-6 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {user.name || 'Unnamed'}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {user.email}
                    </p>
                  </div>
                  <div className="text-xs text-zinc-400 dark:text-zinc-500 text-right">
                    <p>{new Date(user.createdAt).toLocaleDateString('en-US')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
