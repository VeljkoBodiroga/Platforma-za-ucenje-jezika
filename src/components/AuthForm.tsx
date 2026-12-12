"use client";

import { SyntheticEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
    const router = useRouter();
    const { refresh } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [pwd, setPwd] = useState("");

    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);

    const title = mode === "login" ? "Prijavi se na svoj nalog" : "Napravi novi nalog";
    const btnLabel = mode === "login" ? "Prijavi se" : "Napravi nalog";
    const switchLine =
        mode === "login"
            ? (["Niste registrovani?", "Registruj se", "/register"] as const)
            : (["Već imate nalog?", "Prijavi se", "/login"] as const);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setErr("");
        setLoading(true);

        const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
        const body = mode === "login" ? { email, password: pwd } : { name, email, password: pwd };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                let data: unknown;
                try {
                    data = await res.json();
                } catch {
                    data = "nepoznata greška";
                }
                const msg =
                    typeof data === "object" && data !== null && "error" in data
                        ? String((data as { error: unknown }).error)
                        : String(data);
                setErr("Greška pri autentifikaciji: " + msg);
                return;
            }

            router.refresh();
            await refresh();
            window.location.href = "/lessons";
        } catch {
            setErr("Greška u komunikaciji sa serverom.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-[#EEF2FF] via-[#F8FAFF] to-[#FFF7ED] px-6 py-12">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-600/25">
                    Aa
                </div>
                <h1 className="mt-4 text-center text-xl font-bold text-indigo-700">
                    Platforma za učenje jezika
                </h1>
                <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900">
                    {title}
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-sm">
                <form className="space-y-5" onSubmit={handleSubmit}>
                    {mode === "register" && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Ime i prezime
                            </label>
                            <input
                                type="text"
                                required
                                className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:text-sm"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Email adresa
                        </label>
                        <input
                            type="email"
                            required
                            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:text-sm"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Lozinka
                        </label>
                        <input
                            type="password"
                            required
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:text-sm"
                            onChange={(e) => setPwd(e.target.value)}
                            value={pwd}
                        />
                    </div>

                    {err && <p className="text-sm text-red-600">{err}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-full bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Obrada..." : btnLabel}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-slate-500">
                    {switchLine[0]}{" "}
                    <Link href={switchLine[2]} className="font-semibold text-indigo-600 hover:text-indigo-500">
                        {switchLine[1]}
                    </Link>
                </p>
            </div>
        </div>
    );
}
