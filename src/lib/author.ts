

import { getSessionUser } from "@/lib/session";

export type Autor = {
  id: string;
  name: string;
  email: string;
};


export async function getAuthor(): Promise<Autor | null> {
  const korisnik = await getSessionUser();
  if (!korisnik || korisnik.role !== "author") return null;
  return { id: korisnik.id, name: korisnik.name, email: korisnik.email };
}