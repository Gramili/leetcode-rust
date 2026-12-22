#!/usr/bin/env node
// Koja metoda odgovara problemu? Za Claude u drugim projektima, ali radi i ručno.
//   node scripts/nadji.mjs "preklapanje termina u kalendaru"   do 4 kartice, po jedan red
//   node scripts/nadji.mjs --kartica spajanje-opsega            cela kartica, sa merenjem i putanjom do koda
//   node scripts/nadji.mjs --spisak                             naslovi svih kartica
import { join } from "node:path";
import { loadCards, search, show } from "./cards.mjs";

const root = join(import.meta.dirname, ".."), cards = loadCards(root), [what, ...rest] = process.argv.slice(2);
const line = (c) => `${c.slug}: ${c.when}`;
if (what === "--spisak") console.log(cards.map(line).join("\n"));
else if (what === "--kartica") {
  const card = cards.find((c) => c.slug === rest[0]);
  if (!card) { console.error(`Nema kartice „${rest[0] ?? ""}“. Postoje: ${cards.map((c) => c.slug).join(", ")}`); process.exit(1); }
  console.log(show(root, card));
} else if (!what || what.startsWith("--")) { console.error('node scripts/nadji.mjs "opis problema" | --kartica <ime> | --spisak'); process.exit(1); }
else {
  const found = search(cards, [what, ...rest].join(" ")), shown = found.filter((r) => r.score >= found[0].score * 0.35).slice(0, 4);
  if (shown.length) console.log(shown.map((r) => line(r.card)).join("\n"));
  // Reči ume da ne pogodi iako kartica postoji, pa se uvek vidi šta još ima.
  const others = cards.filter((c) => !shown.some((r) => r.card === c));
  console.log(`${shown.length ? "Ostale" : "Nijedna reč se ne poklapa. Sve"}:\n${others.map((c) => `  ${c.slug}: ${c.title}`).join("\n")}`);
  console.log("Ako nijedna ne opisuje tvoj problem, zbirka ga ne pokriva.");
}
