import { db } from "@/db"
import { users } from "@/db/schema"
import { AUTH_COOKIE, signAuthToken } from "@/lib/auth"
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

type Body = {
    name: string;
    email: string;
    password: string;
}

export async function POST(req: Request) {
    //skupljamo podatke iz zahteva
    const { name, email, password } = await req.json() as Body

    //validiramo podatke
    if (!name || !email || !password) {
        return NextResponse.json({ error: "Nedostaju podaci" }, { status: 401 })
    }

    
    const exists = await db.select().from(users).where(eq(users.email, email))
    if (exists.length) {
        return NextResponse.json({ error: "Email postoji u bazi" }, { status: 401 })
    }

   
    const passHash = await bcrypt.hash(password, 10)

    //unesimo korisnika u bazu
    const [u] = await db.insert(users).values({ name, email, passwordHash: passHash }).returning({ id: users.id, name: users.name, email: users.email })

    //potpisujemo JWT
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