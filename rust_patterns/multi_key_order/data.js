// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "chained": "use std::cmp::Ordering;\n\n/// Prijava kvara. Tip ne kaže ništa o redosledu.\n#[derive(Clone, Debug, PartialEq, Eq)]\npub struct Ticket {\n    pub name: String,\n    pub priority: u8,\n    pub day: u8,\n}\n\n/// Koja prijava ide prva: hitnija, pa starija, pa po nazivu.\npub fn by_urgency(a: &Ticket, b: &Ticket) -> Ordering {\n    // Samo ovde su strane zamenjene, pa veća hitnost ide ispred.\n    let urgency = b.priority.cmp(&a.priority);\n    // Sledeće pitanje se postavlja tek kad je prethodno nerešeno.\n    urgency\n        .then_with(|| a.day.cmp(&b.day))\n        .then_with(|| a.name.cmp(&b.name))\n}\n\n/// Ređa prijave po pravilu koje ima svoje ime.\npub fn order(tickets: &mut [Ticket]) {\n    tickets.sort_by(by_urgency);\n}\n",
  "derived": "use std::cmp::Reverse;\n\n/// Prijava kvara. Poredak se izvodi iz polja, od prvog ka poslednjem.\n#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]\npub struct Ticket {\n    // Danas premešteno na vrh, „jer se naziv prvi čita“.\n    pub name: String,\n    // Hitnost od 1 do 5. Omotač okreće smer, pa 5 ide prvo.\n    pub priority: Reverse<u8>,\n    // Dan u mesecu kada je prijava otvorena.\n    pub day: u8,\n}\n\n/// Ređa prijave po poretku koji nosi sam tip.\npub fn order(tickets: &mut [Ticket]) {\n    tickets.sort();\n}\n",
  "tuple": "use std::cmp::Reverse;\n\n/// Prijava kvara. Tip ne kaže ništa o redosledu.\n#[derive(Clone, Debug, PartialEq, Eq)]\npub struct Ticket {\n    pub name: String,\n    pub priority: u8,\n    pub day: u8,\n}\n\n/// Ređa prijave po ključu koji se pravi od svake.\npub fn order(tickets: &mut [Ticket]) {\n    // Torka se poredi član po član, sleva nadesno. Ključ ne sme da\n    // pozajmi naziv iz prijave, pa mora da ga kopira.\n    tickets.sort_by_key(|t| (Reverse(t.priority), t.day, t.name.clone()));\n}\n"
 },
 "bench": {},
 "concepts": []
};
