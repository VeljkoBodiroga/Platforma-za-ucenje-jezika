// ============================================================
// PUTANJA U PROJEKTU: src/lib/author.ts
// ============================================================
// Provera da je ulogovani korisnik autor. Rola se ne cita ponovo iz baze:
// getSessionUser() vec vraca users.role iz baze za korisnika iz JWT cookie-ja.

import { getSessionUser } from "@/lib/session";

export type Autor = {
  id: string;
  name: string;
  email: string;
};

// Vraca ulogovanog korisnika ako mu je rola "author", inace null.
export async function getAuthor(): Promise<Autor | null> {
  const korisnik = await getSessionUser();
  if (!korisnik || korisnik.role !== "author") return null;
  return { id: korisnik.id, name: korisnik.name, email: korisnik.email };
}