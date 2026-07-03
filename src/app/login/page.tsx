"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setError("Invalid credentials");
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 -m-6 lg:-m-8">
      <div className="w-full max-w-md p-8">
        <div className="text-center mb-6">
          <span className="text-4xl">🇮🇳</span>
          <h1 className="text-2xl font-bold text-white mt-2">GramDarpan</h1>
          <p className="text-slate-400 text-sm">
            Adarsh Gram Gap Analysis Portal · PM-AJAY
          </p>
          <div className="mt-3 h-1 rounded-full bg-gradient-to-r from-saffron via-white to-indiagreen" />
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-navy text-white font-medium disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
          <div className="text-xs text-slate-500 border-t pt-3 space-y-1">
            <p className="font-medium text-slate-600">Demo accounts:</p>
            <p>admin / admin123 — Ministry Admin</p>
            <p>state / state123 — State Nodal Officer</p>
            <p>officer / officer123 — Village Level Officer</p>
          </div>
        </form>
      </div>
    </div>
  );
}
