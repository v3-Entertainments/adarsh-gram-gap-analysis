"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/villages", label: "Villages", icon: "🏘️" },
  { href: "/map", label: "GIS Map", icon: "🗺️" },
  { href: "/reports", label: "Reports", icon: "📄" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") return null;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 flex flex-col">
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇮🇳</span>
          <div>
            <h1 className="font-bold text-lg leading-tight">GramDarpan</h1>
            <p className="text-[11px] text-slate-400 leading-tight">
              Adarsh Gram Gap Analysis Portal
            </p>
          </div>
        </div>
        <div className="mt-3 h-1 rounded-full bg-gradient-to-r from-saffron via-white to-indiagreen" />
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                active
                  ? "bg-saffron/90 text-slate-900 font-semibold"
                  : "hover:bg-slate-800 text-slate-300"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700 text-xs text-slate-400 space-y-2">
        <p>PM-AJAY · Adarsh Gram Component</p>
        <p>Ministry of Social Justice &amp; Empowerment</p>
        <button
          onClick={logout}
          className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
