"use client"

import Link from "next/link";
import { useAuth } from "./AuthProvider";

export default function Header() {
  const { status, user, logout } = useAuth();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between p-4">
        <Link href="/" className="font-semibold text-indigo-700">
          Platforma za ucenje jezika
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link href="/lessons" className="text-slate-700 hover:text-indigo-600">
            Lekcije
          </Link>

          {status === "authenticated" && user ? (
            <>
              <span className="text-slate-500">{user.name}</span>
              <button onClick={logout} className="rounded-lg border px-3 py-1 text-slate-700 hover:bg-slate-50">
                Odjava
              </button>
            </>
          ) : status === "unauthenticated" ? (
            <>
              <Link href="/login" className="text-slate-700 hover:text-indigo-600">
                Prijava
              </Link>
              <Link href="/register" className="rounded-lg bg-indigo-600 px-3 py-1 text-white">
                Registracija
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
