import { db } from "@/db"
import { users } from "@/db/schema"
import { AUTH_COOKIE, signAuthToken } from "@/lib/auth"
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

type Body = {
    email: string;
    password: string;
}

export async function POST(req: Request) {
    //pokupimo podatke iz zahteva

    //ne radimo proveru inputa jer nema validacije
    const { email, password } = await req.json() as Body

    //validiramo podatke
    if (!email || !password) {
        return NextResponse.json({ error: "Pogresan email ili lozinka" }, { status: 401 })
    }

    
    const [u] = await db.select().from(users).where(eq(users.email, email))
    if (!u) {
        return NextResponse.json({ error: "Pogresan email ili lozinka" }, { status: 401 })
    }

    
    const ok = await bcrypt.compare(password, u.passwordHash)
    if (!ok) {
        return NextResponse.json({ error: "Pogresan email ili lozinka" }, { status: 401 })
    }


    const token = signAuthToken({ sub: u.id, email: u.email, name: u.name })
    const res = NextResponse.json({ id: u.id, email: u.email, name: u.name })

    
    res.cookies.set(AUTH_COOKIE, token, cookieOpts())

  
    return res;
}

export function cookieOpts() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7
    }
}