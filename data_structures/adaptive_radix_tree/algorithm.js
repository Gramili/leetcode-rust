// Adaptive radix tree: čvor menja oblik prema broju dece, a deo puta bez izbora se preskače. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const MOST = 8;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [strong("top", 8, 24, left), ...(right ? [strong("cnt", W - 8, 24, right, { anchor: "end" })] : [])];
  const bytesText = (n) => `${num(n)} ${plural(n, "bajt", "bajta", "bajtova")}`;
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");

  // ---------- adrese i odgovor ----------
  // Adresa je { b: [4 bajta], v: slovo po redu upisa }.
  const order = (x, y) => { for (let i = 0; i < 4; i++) if (x.b[i] !== y.b[i]) return x.b[i] - y.b[i]; return 0; };
  const sorted = (list) => [...list].sort(order);
  const ip = (b) => b.join(".");
  const starts = (b, net) => net.every((x, i) => b[i] === x);
  const netText = (net) => (net.length === 4 ? ip(net) : [...net, ...Array(4 - net.length).fill("*")].join("."));
  const found = ({ list, net }) => sorted(list).filter((x) => starts(x.b, net));
  const answerOf = (input) => { const f = found(input); return f.length ? `${f.map((x) => x.v).join(" ")} (${f.length})` : "nema nijedne (0)"; };
  const value = (b) => b.reduce((s, x) => s * 256 + x, 0);

  // ---------- oba stabla ----------
  // Čvor je { id, depth, row, kids: [{ byte, id }] }; id je početak adrese koji mu odgovara, a row red prve adrese ispod.
  const kidsOf = (s, depth) => { const m = new Map(); for (const x of s) m.set(x.b[depth], [...(m.get(x.b[depth]) ?? []), x]); return [...m]; };
  const share = (x, y) => { let i = 0; while (i < 4 && x.b[i] === y.b[i]) i++; return i; };
  /** `dense`: po jedan čvor za svaki bajt; inače samo gde se adrese razilaze. */
  function grow(list, dense) {
    const s = sorted(list), nodes = [];
    const make = (part, depth) => {
      if (!dense && part.length === 1) return ip(part[0].b);
      const at = dense ? depth : share(part[0], part.at(-1)), id = at ? part[0].b.slice(0, at).join(".") : "koren";
      if (at === 4) return ip(part[0].b);
      const node = { id, depth: at, row: Math.max(0, s.indexOf(part[0])), kids: [] };
      nodes.push(node);
      for (const [byte, some] of kidsOf(part, at)) node.kids.push({ byte, id: make(some, at + 1), row: s.indexOf(some[0]) });
      return id;
    };
    const root = s.length || dense ? make(s, 0) : null;
    return { s, nodes, root, by: new Map(nodes.map((n) => [n.id, n])) };
  }
  const form = (n) => (n <= 4 ? 4 : n <= 16 ? 16 : n <= 48 ? 48 : 256);
  const SIZES = { 4: 28, 16: 88, 48: 456, 256: 1032 };

  // ---------- crtanje ----------
  const NX = (d) => 6 + d * 146, NW = 108, LX = 590, LW = 162, Y0 = 72, RH = 34, CH = 26;
  const HEADS = ["1. bajt", "2. bajt", "3. bajt", "4. bajt"];
  /** Kolona je bajt o kom čvor odlučuje, a red adresa; veza ide naniže uz čvor, pa pravo do deteta. */
  function drawTree(t, { text, look = {}, edge = {} }) {
    const out = [...HEADS.map((h, d) => label("h" + d, NX(d) + NW / 2, 60, h, { anchor: "middle", size: 13 })), label("hl", LX + LW / 2, 60, "adresa i vrednost", { anchor: "middle", size: 13 })];
    const y = (row) => Y0 + row * RH;
    for (const n of t.nodes) for (const k of n.kids) {
      const kid = t.by.get(k.id), x = NX(n.depth) + NW, to = kid ? NX(kid.depth) : LX, state = edge[k.id] ?? "idle", mid = y(k.row) + CH / 2;
      if (k.row === n.row) out.push(mark.link("e" + k.id, x + 1, mid, to - 1, mid, { state }));
      else out.push(mark.link("d" + k.id, x + 8, y(n.row) + CH / 2, x + 8, mid, { state }), mark.link("e" + k.id, x + 8, mid, to - 1, mid, { state }));
      out.push(label("b" + k.id, to - 4, mid - 4, String(k.byte), { anchor: "end", size: 12 }));
    }
    for (const n of t.nodes) out.push(mark.cell("n" + n.id, NX(n.depth), y(n.row), NW, CH, text(n), { size: 13, state: look[n.id] ?? "idle" }));
    t.s.forEach((x, i) => out.push(mark.cell("a" + ip(x.b), LX, y(i), LW, CH, `${ip(x.b)} ${x.v}`, { size: 14, state: look[ip(x.b)] ?? "idle" })));
    return out;
  }
  const TREE_H = Y0 + MOST * RH + 34;

  // ---------- zadatak ----------
  const BX = (i) => 20 + i * 62;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tabela od 256 polja, a u njoj pet adresa", height: 392,
    lead: "Mapa od IPv4 adrese do vrednosti, uz pitanje „sve iz ove mreže, redom“. Slika pokazuje koliko bi mesta potrošilo stablo koje bajt koristi kao redni broj polja.",
    article: [
      ["Šta se traži", `
        <p>${code("insert(adresa, vrednost)")}, ${code("get(adresa)")} i ${code("under(početak, broj bajtova)")}: sve adrese koje počinju zadatim bajtovima, <b>redom</b>. Adresa ima četiri bajta, pa je početak od tri bajta mreža od 256 adresa, a početak od četiri bajta jedna adresa.</p>
        <p>Vrednost je na slici slovo: prva upisana adresa je a, druga b.</p>`],
      ["Zašto ne heš mapa", `
        <p>${page("data_structures/hash_map", "Hash map")} nađe jednu adresu brzo, ali susedne adrese namerno razbaca. Za pitanje o mreži mora da pregleda sve, pa da nađene uredi. Zato nema svoju scenu, a u merenju je mera za traženje jedne adrese.</p>`],
      ["Hodanje po ključu", `
        <p>${page("data_structures/trie", "Trie")} ključ ne poredi, nego po njemu ide deo po deo. Tamo je deo slovo, a ovde bajt. Dubina tada zavisi od dužine ključa, a ne od broja upisanih, i sve adrese iz iste mreže su ispod istog čvora.</p>
        <p>Najbrži mogući korak je tabela: bajt od 0 do 255 je redni broj polja, pa nema nijednog poređenja. Cena se vidi na slici: tabela ima 256 polja, bilo da ih je zauzeto dvesta ili jedno.</p>`],
      ["Ključno zapažanje", `
        <p>Praznina ima dve vrste. Prva je u <b>širini</b>: čvor sa dvoje dece ne mora da ima 256 polja. Druga je u <b>visini</b>: čvor sa samo jednim detetom ništa ne bira, pa ne mora ni da postoji. Prvu rešava čvor koji menja oblik, a drugu preskakanje puta bez izbora.</p>`],
    ],
    frames(input) {
      const { list, net } = input, s = sorted(list), t = grow(list, true), f = [], hits = found(input);
      f.push({ kind: "rows", rows: list, look: () => "idle", top: "adrese redom kojim su upisane", right: `ukupno: ${list.length}`, say: `${count(list.length, "adresa", "adrese", "adresa")}, svaka od četiri bajta. Za mapu koja ume da nađe samo jednu adresu, redosled ne bi bio važan.` });
      f.push({ kind: "rows", rows: s, look: (x, i) => (starts(x.b, net) ? (i < net.length ? "found" : "active") : "idle"), top: `traži se ${netText(net)}`, right: `odgovara: ${hits.length}`, say: `Poređane po bajtovima, adrese sa istim početkom stoje jedna do druge. Traže se sve koje počinju sa <b>${ip(net)}</b>, i to ovim redom${hits.length ? "" : ". Ovde takvih nema"}.` });
      f.push({ kind: "rows", rows: s, look: (x, i, r) => (r && share(s[r - 1], x) > i ? "dim" : "idle"), top: "bajtovi koji se ponavljaju", right: `početaka: ${t.nodes.length}`, say: `Prigušeno je ono što piše i u redu iznad. Kad se svaki početak zapiše samo jednom, dobije se stablo: čvor za svaki različit početak, računajući i prazan. Ovde ih je ${t.nodes.length}.` });
      const big = t.nodes.reduce((a, b) => (b.kids.length > a.kids.length ? b : a));
      f.push({ kind: "grid", used: big.kids.map((k) => k.byte), top: `čvor za ${big.id === "koren" ? "prvi bajt" : `početak ${big.id}`}`, right: `zauzeto: ${big.kids.length} od 256`, say: `Ovo je najpuniji čvor. Polje za svaki mogući sledeći bajt, od 0 do 255, pa se dete nađe jednim čitanjem. Svako polje ima četiri bajta, dakle ceo čvor <b>1.024 bajta</b>, a zauzeto je ${count(big.kids.length, "polje", "polja", "polja")}.` });
      f.push({ kind: "bars", nodes: t.nodes, top: "svi čvorovi stabla", right: `zauzeto: ${t.nodes.reduce((a, n) => a + n.kids.length, 0)} od ${num(t.nodes.length * 256)}`, say: `Isto važi za svih ${t.nodes.length}. Ukupno je to ${bytesText(t.nodes.length * 1024)}, a same adrese i vrednosti imaju ${list.length * 8}.` });
      const single = t.nodes.filter((n) => n.kids.length === 1).length;
      f.push({ kind: "bars", nodes: t.nodes, mark: true, top: "čvorovi u kojima se ništa ne bira", right: `sa jednim detetom: ${single}`, answer: answerOf(input), say: `Još nešto: čvorova sa samo jednim detetom ima ${single}, od ukupno ${t.nodes.length}. Kroz njih se prolazi, a ništa se ne odlučuje. Ostaje pitanje: može li čvor da bude <b>mali kad ima malo dece</b>, i da ga <b>nema kad se ništa ne bira</b>, a da se i dalje samo hoda po bajtovima? Odgovor na traženo je ${answerOf(input)}.` });
      return f;
    },
    draw(f) {
      if (f.kind === "rows") return [...top(f.top, f.right), ...HEADS.map((h, i) => label("h" + i, BX(i) + 28, 60, h, { anchor: "middle", size: 13 })), ...f.rows.flatMap((x, r) => [...x.b.map((b, i) => mark.cell(`${x.v}${i}`, BX(i), Y0 + r * 38, 56, 30, String(b), { size: 15, state: f.look(x, i, r) })), label("v" + x.v, 290, Y0 + r * 38 + 20, `vrednost ${x.v}`)])];
      if (f.kind === "grid") return [...top(f.top, f.right), ...Array.from({ length: 256 }, (_, i) => { const on = f.used.includes(i); return mark.cell("g" + i, 20 + (i % 32) * 22.5, 60 + Math.floor(i / 32) * 34, 20.5, 26, on && i < 10 ? String(i) : "", { size: 12, state: on ? "active" : "dim" }); }), label("gl", 20, 352, "polja od 0 do 255, po 32 u redu; istaknuta imaju dete")];
      const h = Math.min(34, 300 / f.nodes.length), n = f.nodes.length, two = n > 9, per = two ? Math.ceil(n / 2) : n, step = two ? 300 / per : h;
      return [...top(f.top, f.right), ...f.nodes.flatMap((x, i) => { const c = Math.floor(i / per), X = 8 + c * 378, Y = 50 + (i % per) * step; return [label("nn" + x.id, X, Y + 15, x.id, { size: 13 }), mark.cell("nb" + x.id, X + 96, Y, 190, 20, "", { state: "dim" }), mark.cell("nu" + x.id, X + 96, Y, 3 + x.kids.length * 0.74, 20, "", { state: f.mark && x.kids.length === 1 ? "compare" : "active" }), label("nt" + x.id, X + 292, Y + 15, `${x.kids.length} od 256`, { size: 13 })]; }), label("bl", 8, 376, "čvor je početak adrese; istaknuto je koliko polja ima dete")];
    },
  };

  // ---------- 1. uređena mapa ----------
  const ordered = {
    id: "uredjena", tab: "1. BTreeMap", name: "BTreeMap", file: "ordered", title: "Adresa je broj, a mreža je opseg brojeva", height: 380,
    time: "O(log n)", space: "O(n)",
    lead: "Četiri bajta su jedan broj od 32 bita, a sve iz iste mreže su uzastopni brojevi. Uređena mapa iz standardne biblioteke ume opseg.",
    pro: "Ništa se ne piše od nule; malo memorije, i najbrži prolaz kroz mrežu", con: "Svako traženje poredi cele ključeve, i put raste sa brojem adresa",
    article: [
      ["Ideja", `
        <p>${concept("btreemap", "<code>BTreeMap</code>")} drži ključeve uređene. Kad se adresa zapiše kao broj, sa prvim bajtom kao najvažnijim, poredak brojeva je isti kao poredak adresa bajt po bajt. Mreža 10.0.0.* je tada opseg od 10.0.0.0 do 10.0.0.255.</p>`],
      ["Zašto je tačno", `
        <p>Adresa pripada mreži tačno onda kad su joj prvi bajtovi isti kao u početku. Najmanji takav broj ima iza početka sve nule, a najveći sve jedinice. Između njih nema nijednog broja sa drugačijim početkom, jer bi takav bio ili manji od prvog ili veći od poslednjeg.</p>`],
      ["Šta je unutra", `
        <p>${page("data_structures/b_tree", "B-stablo")}: u čvoru je više ključeva, pa je stablo nisko. Ipak se u svakom čvoru porede celi ključevi, i put raste kad raste broj adresa. Za ključ od četiri bajta je poređenje jedna naredba. Za tekst od sto slova bi svako poređenje iznova čitalo isti početak.</p>`],
      ["Kad je dovoljno", `
        <p>Gotovo uvek. Osim kad su adrese guste, zauzima manje memorije od oba stabla po bajtovima, prolazi kroz mrežu brže od oba stabla po bajtovima, i ne treba da se testira. Sve što sledi mora da se opravda brzinom traženja.</p>`],
      ["Zamka", `
        <p>Pomeranje za ceo broj bitova. Za početak od nula bajtova ostatak ima 0 pomeraja i to je u redu, ali za početak od četiri bajta bi se ${code("u32")} pomerao za 32, a to je u Rustu greška: panika u debug izdanju, a tiho pogrešan broj u release izdanju. ${code("checked_shr")} u tom slučaju vrati ${code("None")}, a pravi ostatak je tada nula.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("net & !rest..=net | rest")}: operatori nad bitovima vežu jače od ${code("..=")}, pa zagrade nisu potrebne.</li>
        <li>Rezultat ide kroz ${code("see")}, funkciju koja se zove za svaki par. Tako sva tri rešenja imaju isti oblik, i nijedno ne pravi spisak koji možda ne treba.</li></ul>`],
    ],
    frames(input) {
      const { list, net } = input, s = sorted(list), f = [], lo = [...net, 0, 0, 0, 0].slice(0, 4), hi = [...net, 255, 255, 255, 255].slice(0, 4), a = value(lo), z = value(hi), out = [];
      const snap = (o) => f.push({ s, out: [...out], look: {}, ...o });
      snap({ top: "mapa je uređena", right: `adresa: ${s.length}`, hl: ["map: BTreeMap<u32, u32>,"], say: "Adrese su već upisane, i mapa ih drži po veličini. Desno je ista adresa kao jedan broj." });
      const x = s[0];
      snap({ look: { 0: "active" }, top: `${ip(x.b)} kao broj`, right: num(value(x.b)), hl: ["pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {"], say: `Prvi bajt je najvažniji: ${x.b[0]} · 256³ + ${x.b[1]} · 256² + ${x.b[2]} · 256 + ${x.b[3]} = <b>${num(value(x.b))}</b>. Zato veća adresa uvek znači i veći broj.` });
      snap({ range: [lo, hi], top: `mreža ${netText(net)} kao opseg`, right: `širina: ${num(z - a + 1)}`, hl: ["let rest = u32::MAX.checked_shr(8 * len).unwrap_or(0);", "let range = net & !rest..=net | rest;"], say: net.length === 4 ? `Početak je cela adresa, pa opseg ima samo jedan broj, ${num(a)}.` : `Bajtovi iza početka idu od samih nula do samih jedinica: od ${num(a)} do ${num(z)}. Sve adrese iz mreže su u tom opsegu, i nijedna druga nije.` });
      const first = s.findIndex((y) => value(y.b) >= a);
      snap({ range: [lo, hi], look: { ...(first >= 0 ? { [first]: "compare" } : {}), ...Object.fromEntries(s.slice(0, first < 0 ? s.length : first).map((_, i) => [i, "dim"])) }, top: "prvi koji nije ispod opsega", right: "", hl: ["for (&address, &value) in self.map.range(range) {"], say: first < 0 ? "Sve adrese su manje od početka opsega, pa nema šta da se čita." : `Mapa jednim silaskom nađe prvu adresu koja nije manja od početka: ${ip(s[first].b)}. ${value(s[first].b) > z ? "Ona je već iza kraja, pa u mreži nema nijedne." : "Odatle se ide redom."}` });
      s.forEach((y, i) => { if (!starts(y.b, net)) return; out.push(i); snap({ range: [lo, hi], look: { [i]: "active" }, top: "redom kroz opseg", right: `izašlo: ${out.length}`, hl: ["see(address, value);"], say: `${ip(y.b)}, vrednost ${y.v}.` }); });
      snap({ range: [lo, hi], done: true, top: "kraj", right: `izašlo: ${out.length}`, answer: answerOf(input), hl: ["pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {"], say: `Odgovor je ${answerOf(input)}. Pitanje o mreži je postalo pitanje o opsegu, a za to postoji gotova mapa. Ostaje cena silaska: kad je adresa milion, on prolazi kroz više čvorova, i u svakom poredi nekoliko ključeva.` });
      return f;
    },
    draw(f) {
      return [...top(f.top, f.right), label("h1", 20, 60, "adresa i vrednost", { size: 13 }), label("h2", 210, 60, "ključ u mapi", { size: 13 }),
        ...f.s.flatMap((x, i) => { const state = f.look[i] ?? (f.out.includes(i) ? "found" : f.done ? "dim" : "idle"); return [mark.cell("a" + ip(x.b), 20, Y0 + i * RH, LW, CH, `${ip(x.b)} ${x.v}`, { size: 14, state }), mark.cell("k" + ip(x.b), 210, Y0 + i * RH, 130, CH, num(value(x.b)), { size: 14, state })]; }),
        ...(f.range ? [label("r0", 420, 96, "opseg"), mark.cell("r1", 420, 108, 160, 32, ip(f.range[0]), { size: 14, state: "active" }), mark.cell("r2", 420, 150, 160, 32, ip(f.range[1]), { size: 14, state: "active" }), label("r3", 592, 128, num(value(f.range[0]))), label("r4", 592, 170, num(value(f.range[1])))] : [])];
    },
  };

  /** Silazak do čvora ispod kog je cela mreža; `see` se zove posle svakog koraka. */
  function descend(t, net, see) {
    let at = t.root;
    for (;;) {
      const n = t.by.get(at), depth = n ? n.depth : 4;
      if (depth >= net.length) return at;
      const k = n.kids.find((x) => x.byte === net[depth]);
      see(n, k);
      if (!k) return null;
      at = k.id;
    }
  }
  const below = (t, id) => { const n = t.by.get(id); return n ? [id, ...n.kids.flatMap((k) => below(t, k.id))] : [id]; };

  // ---------- 2. trie sa 256 polja ----------
  const trie = {
    id: "trie", tab: "2. 256 polja", name: "Trie sa 256 polja", file: "trie", title: "Bajt je redni broj polja: četiri čitanja, uvek", height: TREE_H,
    time: "O(k), k je broj bajtova ključa", space: "O(256 · k · n)",
    lead: "Jedan nivo za svaki bajt. Traženje nema nijedno poređenje ključeva i ne zavisi od broja adresa, ali svaki čvor zauzima ceo kilobajt.",
    pro: "Najbrže traženje kad su adrese guste, bez ijednog poređenja; malo koda", con: "Kad su adrese razbacane, troši po nekoliko kilobajta na jednu",
    article: [
      ["Ideja", `
        <p>Čvor je niz od 256 veza, po jedna za svaki mogući bajt. Od korena se za prvi bajt adrese pročita prvo polje, u nađenom čvoru drugo, i tako četiri puta. U poslednjem nivou polje ne vodi u čvor, nego kaže gde je vrednost.</p>`],
      ["Zašto je tačno", `
        <p>Do svakog čvora vodi tačno jedan niz bajtova, i to je početak koji on predstavlja. Dve adrese sa istim početkom prolaze kroz isti čvor, pa je mreža tačno ono što je ispod njenog čvora. Polja se čitaju od 0 do 255, i zato adrese izlaze uređene.</p>`],
      ["Kuda ode memorija", `
        <p>Čvor ima 1.024 bajta i kad vodi samo na jednu stranu. Adresa koja ni sa jednom drugom ne deli početak napravi tri nova čvora, dakle tri kilobajta za osam bajtova podataka. Kad su adrese guste, jedna za drugom, isti čvor opsluži njih 256, i tada je ovo najštedljivije od svega.</p>`],
      ["Prolaz kroz mrežu", `
        <p>${code("walk")} gleda svih 256 polja, bilo da je zauzeto pet ili dvesta. Kad je početak kraći od tri bajta, to se ponavlja u svakom čvoru ispod.</p>`],
      ["Zamka", `
        <p>Nula kao oznaka „nema“. Čvor 0 je koren i na njega niko ne pokazuje, pa je u gornjim nivoima nula slobodna. U poslednjem nivou su mesta u ${code("values")}, a tamo je 0 ispravno mesto. Zato se upisuje mesto uvećano za jedan.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("to_be_bytes")} daje bajtove od najvažnijeg, bez obzira na to kako ih računar drži u memoriji; vidi ${concept("from-be-bytes-i-to-be-bytes", "to_be_bytes")}.</li>
        <li>Indeks tipa ${code("u8")} u nizu od 256 polja je uvek u granicama, pa prevodilac tu proveru ne mora da pravi.</li></ul>`],
    ],
    frames(input) {
      const { list, net } = input, f = [];
      const snap = (o) => f.push({ look: {}, edge: {}, right: `čvorova: ${o.t.nodes.length}`, ...o });
      snap({ t: grow([], true), top: "samo koren", hl: ["nodes: vec![[0; 256]],"], say: "Na početku postoji koren sa 256 praznih polja. Kolona na slici je bajt o kom čvor odlučuje." });
      list.forEach((x, i) => {
        const was = grow(list.slice(0, i), true), t = grow(list.slice(0, i + 1), true), fresh = t.nodes.filter((n) => !was.by.has(n.id)), look = { [ip(x.b)]: "active" }, edge = { [ip(x.b)]: "active" };
        for (const n of t.nodes) if (n.depth === 0 || starts(x.b, n.id.split(".").map(Number))) { look[n.id] = fresh.includes(n) ? "active" : "seen"; edge[n.id] = "active"; }
        snap({ t, look, edge, top: `upisuje se ${ip(x.b)}`, hl: [...(fresh.length ? ["self.nodes.push([0; 256]);"] : []), "*field = self.values.len() as u32;"], say: fresh.length ? `${ip(x.b)}: ${i ? "deo puta još ne postoji" : "na putu postoji samo koren"}, pa ${plural(fresh.length, "nastaje", "nastaju", "nastaje")} ${count(fresh.length, "nov čvor", "nova čvora", "novih čvorova")}. To je još ${bytesText(fresh.length * 1024)}, a zauzeto je po jedno polje u čvoru.` : `${ip(x.b)}: svi čvorovi na putu već postoje, pa se popuni samo još jedno polje.` });
      });
      const t = grow(list, true), look = {}, edge = {}; let reads = 0;
      const end = descend(t, net, (n, k) => { reads++; look[n.id] = "seen"; if (k) edge[k.id] = "active"; snap({ t, look: { ...look, [n.id]: k ? "active" : "compare" }, edge: { ...edge }, top: `traži se ${netText(net)}`, right: `čitanja: ${reads}`, hl: ["for &byte in &start[..len as usize] {"], say: k ? `Bajt ${n.depth + 1} je ${k.byte}, pa se čita polje ${k.byte}. Nikakvog poređenja nema.` : `Polje ${net[n.depth]} je prazno, pa sa ovim početkom nema nijedne adrese. To se zna posle ${count(reads, "čitanja", "čitanja", "čitanja")}.` }); });
      const all = end ? below(t, end) : [];
      if (end) snap({ t, look: { ...look, ...Object.fromEntries(all.map((id) => [id, "found"])) }, edge, top: "sve ispod tog mesta", right: `odgovara: ${found(input).length}`, hl: ["for (byte, &next) in (0..).zip(&self.nodes[at]) {"], say: net.length === 4 ? "Početak je bila cela adresa, pa je tu i vrednost." : `Sve ispod ovog čvora pripada mreži. Prolazi se kroz svih 256 polja, i prazna, od manjeg bajta ka većem.` });
      const fields = t.nodes.reduce((a, n) => a + n.kids.length, 0);
      snap({ t, look: Object.fromEntries(t.nodes.map((n) => [n.id, n.kids.length === 1 ? "compare" : "seen"])), edge: {}, top: "cena", right: `bajtova u čvorovima: ${num(t.nodes.length * 1024)}`, answer: answerOf(input), hl: ["type Node = [u32; 256];"], say: `Odgovor je ${answerOf(input)}. Za ${count(list.length, "adresu", "adrese", "adresa")} postoji ${count(t.nodes.length, "čvor", "čvora", "čvorova")}, a zauzeto je ${fields} od ${num(t.nodes.length * 256)} polja. Istaknuti čvorovi imaju samo jedno dete.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTree(f.t, { text: (n) => `${n.kids.length} od 256`, look: f.look, edge: f.edge }), label("lg", 8, TREE_H - 10, "u čvoru: koliko polja je zauzeto; uz vezu: bajt", { size: 13 })],
  };

  // ---------- 3. adaptivno stablo ----------
  const art = {
    id: "art", tab: "3. Adaptivno stablo", name: "Adaptivno stablo", file: "art", title: "Čvor po meri broja dece, i samo gde se bira", height: TREE_H, best: true,
    time: "O(k), k je broj bajtova ključa", space: "O(n)",
    lead: "Čvor postoji samo tamo gde se adrese razilaze, i počinje sa mestom za četvoro dece. Kad se napuni, prepiše se u veći oblik: 16, 48, pa 256.",
    pro: "Dubina ne zavisi od broja adresa, a memorija ni u najgorem slučaju ne beži", con: "Četiri oblika čvora su mnogo koda; prolaz kroz mrežu je sporiji od uređene mape",
    article: [
      ["Ideja", `
        <p>Od stabla sa 256 polja ostaje hodanje po bajtovima, a menjaju se dve stvari.</p>
        <ul><li><b>Širina po meri.</b> Čvor je u jednom od četiri oblika: za najviše 4, 16, 48 ili 256 dece. Nov čvor je najmanji, a pun se prepiše u sledeći oblik.</li>
        <li><b>Visina po meri.</b> Čvor koji bi imao jedno dete se ne pravi. Uz svaki čvor piše <b>o kom bajtu odlučuje</b>, ${code("depth")}, pa put sme da preskoči one koji su svima ispod isti.</li></ul>`],
      ["Kako se čvor nađe kad oblici nisu isti", `
        <p>Oblik mora da se zna pre nego što se čvor pročita. Zato piše u samoj vezi: donja tri bita su oblik, a ostali su mesto u nizu čvorova tog oblika. Peti oblik je list, sa celom adresom i vrednošću, pa veza može odmah da vodi do lista, sa bilo koje dubine.</p>`],
      ["Zašto sme da se preskače", `
        <p>${code("get")} preskočene bajtove uopšte ne gleda. Put zato može da odvede do adrese koja se od tražene razlikuje baš u njima. To nije greška, jer se na kraju <b>poredi cela adresa</b>: ako je tražena upisana, put sigurno vodi do nje, a ako nije, poređenje to otkrije. Slika je u tabu „Dublje“.</p>
        <p>Pri upisu se preskočeni deo proverava odmah. Čvor pamti jednu adresu ispod sebe, ${code("sample")}, i sa njom se poredi početak. Dovoljna je bilo koja, jer je do ${code("depth")} svima ispod isti.</p>`],
      ["Dva mesta gde može da se upiše", `
        <ul><li><b>Razilaze se pre čvora.</b> Nova adresa se od svih ispod razlikuje već u preskočenom delu. Iznad čvora dolazi nov, oblika 4, sa dva deteta: starim čvorom i novim listom.</li>
        <li><b>Čvor nema dete za taj bajt.</b> Doda mu se list. Ako mesta nema, čvor se prepiše u veći oblik, i u roditelju se promeni veza.</li></ul>
        <p>Trećeg slučaja nema: ako dete postoji, silazi se u njega.</p>`],
      ["Zašto memorija ne beži", `
        <p>Svaki čvor ima bar dva deteta, pa ih je manje nego adresa. Test ${code("fewer_nodes_than_addresses")} to proverava posle svakog upisa. A čvor većeg oblika ima bar onoliko dece koliko ne staje u manji: oblik 16 najmanje pet, 48 najmanje sedamnaest, 256 najmanje četrdeset devet. Podeljeno po detetu, nijedan oblik ne košta više od 27 bajtova.</p>`],
      ["Složenost", `
        <p>Adresa od četiri bajta prođe najviše četiri čvora, i sa hiljadu i sa milijardu upisanih. U obliku 4 i 16 se bajt traži poređenjem sa svima odjednom, u obliku 48 su to dva čitanja, a u obliku 256 jedno. Za duže ključeve je granica broj bajtova u ključu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi svakog oblika su u svom ${code("Vec")}-u, pa nema ni ${code("unsafe")} ni pokazivača. ${code("Pool")} pamti mesta čvorova koji su prerasli, da ih sledeći iskoristi; isto radi i ${page("data_structures/slab_generations", "slab")}.</li>
        <li>${code("place")} poredi svih N bajtova bez prekida i pravi masku; najniži upaljen bit je mesto. Bez grananja u petlji prevodilac sme da poredi više bajtova odjednom.</li>
        <li>U obliku 48 mesto 255 znači „nema“. ${code("kids.get(255)")} u nizu od 48 vrati ${code("None")}, pa posebna provera ne treba.</li>
        <li>Brisanje nije napisano. Bilo bi obrnuto od upisa: čvor se smanjuje u manji oblik, a onaj koji ostane sa jednim detetom nestaje.</li></ul>`],
    ],
    frames(input) {
      const { list, net } = input, f = [], told = {};
      const bytes = (t) => t.nodes.reduce((a, n) => a + SIZES[form(n.kids.length)], 0);
      const snap = (o) => f.push({ look: {}, edge: {}, right: `čvorova: ${o.t.nodes.length}`, ...o });
      const S = { split: "let mut node = Small::new(address, same);", leaf: "node.add(byte(address, same), leaf);", add: "let new = self.add(at, byte(address, depth), leaf);", grow: "link(SIXTEEN, self.sixteen.put(bigger))", free: "self.four.free.push(at);" };
      snap({ t: grow([], false), top: "prazno stablo", hl: ["root: NONE,"], say: "Na početku nema ničega, ni korena. Kolona je i ovde bajt o kom čvor odlučuje, ali neće svaka adresa imati čvor u svakoj koloni." });
      list.forEach((x, i) => {
        const was = grow(list.slice(0, i), false), t = grow(list.slice(0, i + 1), false), me = ip(x.b), up = t.nodes.find((n) => n.kids.some((k) => k.id === me)), t0 = `upisuje se ${me}`;
        if (!up) return snap({ t, look: { [me]: "active" }, top: t0, hl: ["self.root = leaf;"], say: `${me} je prva. Nema od čega da se razlikuje, pa je sama veza ka listu ujedno i koren. <b>Nijedan čvor nije potreban.</b>` });
        const old = was.nodes.find((n) => n.id === up.id && n.depth === up.depth), n = up.kids.length, look = { [me]: "active", [up.id]: "active" }, edge = { [me]: "active" };
        if (!old) {
          const other = up.kids.find((k) => k.id !== me); edge[other.id] = "compare"; look[other.id] = "compare";
          snap({ t, look, edge, top: t0, hl: [S.split, S.leaf], say: told.split ? `Razlaz je u bajtu ${up.depth + 1}: ${x.b[up.depth]} i ${other.byte}. Nov čvor dolazi iznad onoga što je tu već bilo.` : `Od postojeće se prvi put razlikuje u bajtu ${up.depth + 1}: ${x.b[up.depth]} umesto ${other.byte}. Tu nastaje <b>jedan</b> čvor, oblika 4, sa dva deteta. ${up.depth ? `Bajtovi pre toga su isti, pa se <b>preskaču</b>.` : ""}` }); told.split = true; return;
        }
        if (form(n) !== form(n - 1)) return snap({ t, look, edge, top: `${t0}: čvor raste`, hl: [S.free, S.grow], say: `Čvor već ima četvoro dece, i to je sve što oblik 4 može. Prepisuje se u <b>oblik 16</b>, sa ${SIZES[16]} umesto ${SIZES[4]} bajtova, a staro mesto ostaje slobodno za sledeći čvor. Isti čvor sa 256 polja bi od početka imao 1.024.` });
        snap({ t, look, edge, top: t0, hl: [S.add], say: `Put vodi do čvora koji odlučuje o bajtu ${up.depth + 1}, a dete za ${x.b[up.depth]} ne postoji. ${told.add ? "Dodaje se." : `Mesta ima, pa se doda samo još jedna veza. Uz nju se upiše i bajt, jer mesto u nizu više ne govori koji je.`}` }); told.add = true;
      });
      const t = grow(list, false), look = {}, edge = {}; let reads = 0;
      const end = descend(t, net, (n, k) => { reads++; look[n.id] = "seen"; if (k) edge[k.id] = "active"; const next = k && t.by.get(k.id), to = next ? next.depth : 4, skip = to - n.depth - 1; snap({ t, look: { ...look, [n.id]: k ? "active" : "compare" }, edge: { ...edge }, top: `traži se ${netText(net)}`, right: `pročitano čvorova: ${reads}`, hl: ["at = self.kid(at, net).unwrap_or(NONE);"], say: k ? `Čvor odlučuje o bajtu ${n.depth + 1}, a tu treba ${k.byte}. ${skip > 0 ? `Sledeći ${next ? "čvor odlučuje tek o bajtu " + (to + 1) : "je odmah list"}, pa se preskače: ${skip}.` : ""}`.trim() : `Čvor nema dete za bajt ${net[n.depth]}, pa takvih adresa nema.` }); });
      const hits = found(input), all = end && hits.length ? below(t, end) : [], sample = end && t.s.find((x) => below(t, end).includes(ip(x.b)));
      if (end) snap({ t, look: { ...look, ...(hits.length ? {} : { [end]: "compare" }), ...Object.fromEntries(all.map((id) => [id, "found"])) }, edge: { ...edge, ...Object.fromEntries(all.map((id) => [id, "found"])) }, top: hits.length ? "sve ispod tog mesta" : "početak se ne slaže", right: `odgovara: ${hits.length}`, hl: ["if u32::from(common(sample, net)) >= len {", ...(hits.length ? ["self.walk(at, &mut see);"] : [])], say: hits.length ? `Dalje se više ne bira po traženom početku. Pošto su neki bajtovi možda preskočeni, proveri se jedna adresa odavde: ${ip(sample.b)} zaista počinje sa ${ip(net)}. Tada važi i za sve ostale ispod, i one izlaze redom.` : `Put je stigao do kraja, ali neki bajtovi su usput preskočeni. Zato se proverava jedna adresa odavde: ${ip(sample.b)} <b>ne</b> počinje sa ${ip(net)}, pa ne počinje ni jedna druga ispod.` });
      const dense = grow(list, true).nodes.length;
      snap({ t, look: Object.fromEntries(t.nodes.map((n) => [n.id, "seen"])), top: "cena", right: `bajtova u čvorovima: ${num(bytes(t))}`, answer: answerOf(input), hl: ["pub fn shapes(&self) -> [usize; 4] {"], say: `Odgovor je ${answerOf(input)}. Čvorova ima ${t.nodes.length}, zajedno ${bytesText(bytes(t))}, a sa 256 polja bi ih bilo ${dense}, i zauzeli bi ${bytesText(dense * 1024)}. U oba stabla se samo hoda po bajtovima.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTree(f.t, { text: (n) => `oblik ${form(n.kids.length)}: ${n.kids.length}`, look: f.look, edge: f.edge }), label("lg", 8, TREE_H - 10, "u čvoru: oblik i broj dece; uz vezu: bajt koji je bira", { size: 13 })],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["hash", "HashMap"], ["ordered", "BTreeMap"], ["trie", "256 polja"], ["art", "adaptivno stablo"]];
  const compare = {
    nLabel: "broj adresa u mapi",
    layouts: [["mreze", "jedna adresa, zauzete mreže"], ["gusto", "jedna adresa, guste"], ["retko", "jedna adresa, razbacane"], ["nema", "adresa koje nema"], ["opseg", "cela mreža"], ["dodavanje", "dodavanje, po adresi"]],
    benchNote: "Nanosekunde <b>po upitu</b>, a kod dodavanja po adresi. <b>Guste</b> adrese idu jedna za drugom, <b>razbacane</b> su nasumični brojevi od 32 bita, a <b>zauzete mreže</b> su mreže od 256 adresa sa 1 do 100 zauzetih. Poslednja tri rasporeda koriste zauzete mreže; upit za celu mrežu sabere sve vrednosti iz mreže nasumične adrese. Dodaje se nasumičnim redom. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. <code>HashMap</code> ima podrazumevani heš. Gde kolona nema broj, upit bi pregledao celu mapu, ili bi stablo sa 256 polja tražilo više od gigabajta. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: adaptivno stablo",
    verdict(bench, fmt) {
      const N = 100000, B = 1000000, r = (x) => fmt(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : `${r(ns / 1e3)} µs`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brže` : mine / other >= 1.1 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const get = (key, n) => at(bench[key], n), row = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${x[k] == null ? "nije mereno" : show(x[k])}</td>`).join("")}</tr>`;
      const nets = get("mreze", N), netsB = get("mreze", B), sparse = get("retko", N), all = get("opseg", N), allB = get("opseg", B), mem = (k, n = N) => get(`memorija_${k}`, n);
      return `<p>Oba stabla po bajtovima nađu adresu u najviše četiri koraka, ma koliko ih bilo. Stablo sa 256 polja je pri tom najčešće brže, ali mu memorija zavisi od rasporeda: na ${fmt(N)} razbacanih adresa troši <b>${r(mem("retko").trie)}</b> bajtova po adresi, a adaptivno ${r(mem("retko").art)}. Izabrano je ono koje je upotrebljivo za svaki ulaz. Od ${code("BTreeMap")}-a jednu adresu nalazi ${versus(nets.art, nets.ordered)} na ${fmt(N)} adresa, a ${versus(netsB.art, netsB.ordered)} na ${fmt(B)}.</p>
        <table><thead><tr><th>n = ${fmt(N)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row("jedna adresa, zauzete mreže", nets, t)}${row("jedna adresa, guste", get("gusto", N), t)}${row("jedna adresa, razbacane", sparse, t)}${row("adresa koje nema", get("nema", N), t)}${row("cela mreža", all, t)}${row("dodavanje, po adresi", get("dodavanje", N), t)}
        ${row("bajtova po adresi, zauzete mreže", mem("mreze"), r)}${row("bajtova po adresi, guste", mem("gusto"), r)}${row("bajtova po adresi, razbacane", mem("retko"), r)}</tbody></table>
        <ul><li><b>Gde gubi, cela mreža:</b> prolaz kroz mrežu je prema ${code("BTreeMap")}-u ${versus(all.art, all.ordered)} na ${fmt(N)} adresa, a ${versus(allB.art, allB.ordered)} na ${fmt(B)}. Svaka adresa je poseban list, na mestu gde je upisana, dok uređena mapa susede drži zajedno.</li>
        <li><b>Gde gubi, memorija:</b> ${code("BTreeMap")} u zauzetim mrežama ima ${r(mem("mreze").ordered)} bajtova po adresi, a adaptivno stablo ${r(mem("mreze").art)}. Kad je ključ kratak, čvorovi po bajtovima su skuplji od samog ključa.</li>
        <li><b>Gde gubi, guste adrese:</b> stablo sa 256 polja je tada i manje (${r(mem("gusto").trie)} prema ${r(mem("gusto").art)} bajtova po adresi) i traži za ${t(get("gusto", N).trie)} prema ${t(get("gusto", N).art)}.</li>
        <li><b>Ako mreže i redosled ne trebaju:</b> ${code("HashMap")} nalazi za ${t(nets.hash)} i ima ${r(mem("mreze").hash)} bajtova po adresi, i nema razloga za stablo.</li>
        <li><b>U stvarnom programu</b> sa ovakvim ključevima prvo uzmi ${code("BTreeMap")}. Adaptivno stablo se isplati kad se traži mnogo češće nego što se prolazi, kad treba i redosled, i kad je poređenje celih ključeva skupo. Duži ključevi ovde nisu mereni.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Broj koraka u oba stabla po bajtovima je isti na hiljadu i na milion adresa, a vreme ipak raste. Razlog je memorija: kad čvorovi i listovi više ne staju u brzu memoriju procesora, svaki korak čeka. Adaptivno stablo ima i jedan korak više, do lista, i tu gubi od stabla sa 256 polja.</p>
        <p>Kod ${code("BTreeMap")}-a rastu i broj koraka i čekanje, pa mu se vreme povećava najviše.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>BTreeMap</th><th>256 polja</th><th>adaptivno stablo</th></tr></thead><tbody>
        <tr><td>ključ je tekst</td><td>${code("BTreeMap<String, _>")}; poređenje čita početak iznova</td><td>nivo po slovu, neupotrebljivo za duge ključeve</td><td>isto stablo, uz oznaku kraja na svakom tekstu</td></tr>
        <tr><td>mreža zadata bitovima, na primer 22</td><td>opseg, bez izmene</td><td>opseg polja u jednom čvoru</td><td>opseg dece u jednom čvoru</td></tr>
        <tr><td>najduži poznat početak adrese</td><td>po jedan upit za svaku dužinu</td><td colspan="2">jedan silazak; vidi ${page("data_structures/trie", "Trie")}, „Dublje“</td></tr>
        <tr><td>brisanje</td><td>gotovo</td><td>polje na nulu; prazni čvorovi ostaju</td><td>čvor se smanjuje, i nestaje kad ostane sa jednim detetom</td></tr>
        <tr><td>adrese od 128 bita</td><td>ključ ${code("u128")}, bez druge izmene</td><td>16 nivoa po kilobajt</td><td>do 16 nivoa, ali samo gde se bira</td></tr></tbody></table>`],
      ["Odakle ideja", `
        <p>Strukturu su opisali V. Leis, A. Kemper i T. Neumann u radu „The Adaptive Radix Tree: ARTful Indexing for Main-Memory Databases“, i upotrebili je u bazi HyPer. U radu se izvodi granica od 52 bajta po ključu za bilo koje ključeve, sa pokazivačima od osam bajtova. Oblici sa 4, 16, 48 i 256 dece su odatle; ovde su veze od četiri bajta, pa su čvorovi manji.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>${code("HashMap")}</b> nema scenu, jer na pitanje o mreži odgovara samo pregledom svega. U merenju je zbog traženja jedne adrese.</li>
        <li><b>Zbijeni trie sa spiskom dece.</b> Preskače put bez izbora, ali decu drži u uređenom ${code("Vec")}-u i traži ih polovljenjem: ${page("data_structures/trie", "Trie")}.</li>
        <li><b>Bitmapa umesto oblika.</b> Čvor može da ima 32 mesta i jedan broj čiji bitovi kažu koja su zauzeta, a deca se drže zbijeno. Prelaza između oblika tada nema.</li>
        <li><b>Vrednost u samoj vezi.</b> Kad se početak i kraj ključa znaju iz puta, list može da se izostavi. Tada nijedan bajt ne sme da se preskoči bez provere.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const KEYS = [1, 5, 7, 9], ROWH = 30;
  const cells = (key, x, y, w, list, look = () => "idle", sub) => list.map((v, i) => mark.cell(key + i, x + i * w, y, w - 4, ROWH, String(v), { size: 14, state: look(i), ...(sub ? { sub: sub(i) } : {}) }));
  const figures = {
    "Četiri oblika čvora": {
      label: "Isto pitanje u svakom obliku: gde je dete za bajt 7?", height: 300,
      frames: () => [
        { k: 4, say: "Oblik 4: četiri bajta i uz svaki veza na istom mestu. Bajt 7 se poredi sa svima. Na mestu 2 je jednak, pa je i veza na mestu 2. Oblik 16 je isti, samo duži." },
        { k: 48, step: 1, say: "Oblik 48: poređenje sa 48 bajtova bi bilo sporo, pa se bajt koristi kao redni broj. Prvi niz ima 256 mesta, ali svako samo <b>jedan bajt</b>. Na mestu 7 piše 3." },
        { k: 48, step: 2, say: "Taj broj kaže gde je veza u drugom nizu, a on ima samo 48 mesta. Dva čitanja, nijedno poređenje. Deca u drugom nizu stoje redom kojim su upisana." },
        { k: 256, say: "Oblik 256: bajt je odmah mesto veze. Jedno čitanje, a svako prazno mesto košta četiri bajta. Isplati se tek kad je dece više od 48." },
        { k: 0, say: "Veličine u bajtovima, proverene testom. Prelaz na veći oblik dolazi tek kad u manji više ne staje, pa čvor nikad nije mnogo prazniji nego što mora." },
      ],
      draw(f) {
        const t = strong("t", 16, 26, f.k ? `oblik ${f.k}, traži se bajt 7` : "veličina čvora u bajtovima");
        if (f.k === 4) return [t, label("l1", 16, 66, "bajtovi"), ...cells("b", 130, 46, 60, KEYS, (i) => (KEYS[i] === 7 ? "found" : "compare")), label("l2", 16, 146, "veze"), ...cells("k", 130, 126, 60, ["A", "B", "C", "D"], (i) => (i === 2 ? "found" : "idle"), (i) => String(i)), mark.link("w", 278, 80, 278, 122, { arrow: true, state: "found" })];
        if (f.k === 48) return [t, label("l1", 16, 66, "mesta (256)"), ...cells("b", 130, 46, 44, ["–", 0, "–", "–", "–", 2, "–", 3, "–", 1, "–", "…"], (i) => (i === 7 ? "found" : "dim"), (i) => (i < 11 ? String(i) : "")), label("l2", 16, 176, "veze (48)"), ...cells("k", 130, 156, 60, ["A", "D", "B", "C", "–", "…"], (i) => (f.step > 1 && i === 3 ? "found" : i > 3 ? "dim" : "idle"), (i) => (i < 5 ? String(i) : "")), ...(f.step > 1 ? [mark.link("w", 458, 98, 338, 152, { arrow: true, state: "found" })] : [])];
        if (f.k === 256) return [t, label("l1", 16, 66, "veze (256)"), ...cells("b", 130, 46, 44, ["–", "A", "–", "–", "–", "B", "–", "C", "–", "D", "–", "…"], (i) => (i === 7 ? "found" : "dim"), (i) => (i < 11 ? String(i) : ""))];
        return [t, ...Object.entries(SIZES).flatMap(([k, n], i) => [label("n" + k, 16, 72 + i * 58, `oblik ${k}`), mark.cell("s" + k, 110, 52 + i * 58, Math.max(14, n * 0.5), 32, "", { state: "active" }), strong("v" + k, 122 + Math.max(14, n * 0.5), 74 + i * 58, num(n))])];
      },
    },
    "Zašto preskočen bajt ne pravi grešku": {
      label: "U mapi su 10.0.0.5, 10.0.0.9 i 192.168.1.1; traži se 10.3.0.5", height: 230,
      frames: () => [
        { on: [0], say: "Koren odlučuje o prvom bajtu. Traži se 10, i takvo dete postoji." },
        { on: [0, 3], say: "Sledeći čvor odlučuje tek o četvrtom bajtu, jer su mu ispod samo adrese 10.0.0.*. Bajtovi 2 i 3 se <b>ne gledaju</b>, pa niko ne primeti da je u traženoj adresi 3 umesto 0." },
        { on: [0, 3], leaf: true, say: "Za bajt 5 postoji dete, i to je list 10.0.0.5. Put je stigao do kraja, ali do <b>pogrešne</b> adrese." },
        { on: [0, 3], leaf: true, bad: true, say: "U listu je cela adresa, i poređenje otkrije razliku u drugom bajtu. Odgovor je da adrese nema. Jedno poređenje na kraju zamenilo je proveru na svakom koraku." },
      ],
      draw: (f) => [label("l1", 16, 62, "traži se"), ...cells("a", 130, 40, 90, [10, 3, 0, 5], (i) => (f.bad && i === 1 ? "compare" : f.on.includes(i) ? "active" : "ghost")), label("l2", 16, 142, "nađen list"), ...(f.leaf ? cells("b", 130, 120, 90, [10, 0, 0, 5], (i) => (f.bad ? (i === 1 ? "compare" : "found") : "idle")) : [label("n", 130, 142, "još se silazi")]), strong("s", 16, 208, f.bad ? "10.3.0.5 nije upisana" : f.leaf ? "poredi se cela adresa" : `gledano bajtova: ${f.on.length} od 4`)],
    },
  };
  const deep = {
    title: "Adaptive radix tree: širina i visina po meri", figures,
    article: [
      ["Problem", `
        <p>Tabela je najbrži način da se od bajta dođe do deteta, a najgori način da se zapiše da dece skoro i nema. Spisak dece je obrnuto. Većina stabala izabere jedno i trpi drugo. Ovde se bira za svaki čvor posebno, i to u trenutku kad se vidi koliko dece ima.</p>`],
      ["Četiri oblika čvora", `
        <p>Granice nisu proizvoljne. Do 16 bajtova se može porediti sa svima odjednom, pa se dotle traži poređenjem. Iznad toga bi poređenja bilo previše, a puna tabela od 256 veza bi još bila skoro prazna. Oblik 48 je kompromis: 256 malih polja i 48 velikih.</p>
        <p>Prelazak prepisuje ceo čvor, ali se dešava najviše triput u životu čvora, pa se po upisu ne oseti. Test ${code("grows_at_the_limits")} dodaje 256 adresa u jednu mrežu i proverava oblik posle svake.</p>`],
      ["Zašto preskočen bajt ne pravi grešku", `
        <p>Rad u kom je struktura opisana ovo zove optimističnim preskakanjem: traženje pretpostavi da se preskočeni deo slaže, i proveri na kraju. Druga mogućnost je da se preskočeni bajtovi čuvaju u čvoru i porede usput. Tada se promašaj otkrije ranije, ali je čvor veći, a svaki pogodak ima više posla.</p>
        <p>Kod pitanja o mreži se ne stiže do jednog lista, pa se umesto cele adrese proverava jedna adresa ispod čvora: ako ona počinje traženim bajtovima, počinju i sve ostale.</p>`],
      ["Ključevi različite dužine", `
        <p>Adrese su sve iste dužine, pa nijedna ne može da bude početak druge. Kod teksta može: „put“ je početak reči „putnik“, i njegov kraj bi pao usred puta. Uobičajeno rešenje je da se na kraj svakog ključa doda bajt koji se u tekstu ne javlja. Tada je opet svaki ključ list.</p>
        <p>Drugi uslov je da poredak bajtova bude isti kao poredak ključeva. Za brojeve bez znaka to znači zapis od najvažnijeg bajta; kod brojeva sa znakom se još okrene prvi bit, da negativni dođu pre pozitivnih.</p>`],
      ["Analogija", `
        <p>Telefonska centrala. Mala firma ima spisak od četiri lokala na papiru i čita ga redom. Veća ima tablu sa dugmetom za svaki broj. Niko ne kupuje tablu od 256 dugmadi za četiri lokala, a kad firma poraste, spisak se zameni tablom. Preskakanje je kao prečica do odeljenja: ako u zgradi radi samo jedno, na ulazu se ne pita koje.</p>`],
      ["Kako se implementira", `
        <ol><li>Napravi prvo stablo sa 256 polja: isti hod, a služi i kao provera u testu.</li>
        <li>Uvedi listove sa celim ključem, pa dozvoli da veza vodi do lista sa bilo koje dubine.</li>
        <li>Dodaj ${code("depth")} u čvor i pravljenje čvora iznad postojećeg. Posle ovoga svaki čvor ima bar dva deteta.</li>
        <li>Tek onda uvedi oblike, jedan po jedan, iza istih funkcija ${code("kid")} i ${code("add")}.</li>
        <li>Testiraj sa bajtovima koji imaju samo nekoliko mogućih vrednosti. Nasumičnih 32 bita se skoro uvek raziđu već u prva dva bajta, i pola koda se nikad ne izvrši.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> isti broj koraka i kad mapa naraste hiljadu puta.</li>
        <li><b>Za:</b> nema ni preuređivanja ni okretanja: oblik stabla zavisi samo od skupa ključeva, a ne od redosleda upisa.</li>
        <li><b>Za:</b> promašaj se često otkrije u prvom čvoru koji nema dete, bez ijednog poređenja ključeva.</li>
        <li><b>Protiv:</b> svaka operacija ima granu za svaki oblik.</li>
        <li><b>Protiv:</b> ključ mora da se zapiše kao bajtovi čiji je poredak pravi. ${code("BTreeMap")} traži samo ${code("Ord")}.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/trie", "Trie")}</b>: hodanje po slovima, brojači u čvorovima i sečenje grane.</li>
        <li><b>${page("data_structures/b_tree", "B-tree")}</b>: drugi način da se u jednom čvoru bira među mnogo dece, poređenjem celih ključeva.</li>
        <li><b>${page("data_structures/hash_map", "Hash map")}</b>: kad redosled ne treba.</li>
        <li><b>${page("data_structures/slab_generations", "Slab with generations")}</b>: ponovno korišćenje mesta u nizu čvorova.</li></ul>`],
    ],
  };

  LC.start({
    title: "Adaptive radix tree", group: "Prefix trees", home: "data_structures/index.html", strict: true,
    summary: "Uređena mapa po bajtovima ključa: čvor menja oblik prema broju dece (4, 16, 48, 256), a put bez izbora se preskače, pa memorija ne zavisi od rasporeda ključeva.",
    input: {
      fields: [{ id: "list", label: "adrese", size: 58 }, { id: "net", label: "početak", size: 14 }],
      presets: [
        { label: "Jedna puna mreža i dve usamljene adrese", values: { list: "10.0.0.5 10.0.0.9 192.168.1.1 10.0.7.1 10.0.0.1 10.0.0.7 10.0.0.3", net: "10.0.0" } },
        { label: "Traži se jedna adresa", values: { list: "10.0.0.5 10.0.0.9 172.16.4.2 192.168.1.1 192.168.1.20", net: "192.168.1.20" } },
        { label: "Put postoji, a adresa ne", values: { list: "10.0.0.5 10.0.0.9 192.168.1.1", net: "10.3.0.5" } },
        { label: "Ništa zajedničko: tri čvora po adresi", values: { list: "10.1.2.3 80.4.5.6 150.7.8.9 220.10.11.12", net: "150" } },
        { label: "Osam adresa u istoj mreži", values: { list: "10.0.0.8 10.0.0.7 10.0.0.6 10.0.0.5 10.0.0.4 10.0.0.3 10.0.0.2 10.0.0.1", net: "10.0" } },
      ],
      parse(v) {
        const read = (s, full) => { const b = s.replace(/(\.\*)+$/, "").split(".").map((x) => (/^\d{1,3}$/.test(x) && Number(x) < 256 ? Number(x) : NaN)); if (b.some(Number.isNaN) || b.length > 4 || (full && b.length !== 4)) throw new Error(full ? `„${s}“ nije adresa: četiri broja od 0 do 255, sa tačkama.` : "Početak ima od jednog do četiri broja od 0 do 255, sa tačkama."); return b; };
        const list = v.list.trim().split(/[\s,]+/).filter(Boolean).map((s, i) => ({ b: read(s, true), v: "abcdefgh"[i] }));
        if (list.length < 2 || list.length > MOST) throw new Error(`Za prikaz treba od 2 do ${MOST} adresa.`);
        if (new Set(list.map((x) => ip(x.b))).size !== list.length) throw new Error("Ista adresa je upisana dvaput.");
        return { list, net: read(v.net.trim(), false) };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), n = 2 + below(MOST - 1), wide = rnd() < 0.3, seen = new Map();
        while (seen.size < n) { const b = [0, 1, 2, 3].map((i) => (wide || (i === 3 && rnd() < 0.7) ? below(256) : [10, 192, 7][below(i === 3 ? 3 : 2)])); seen.set(ip(b), b); }
        const list = [...seen.values()].map((b, i) => ({ b, v: "abcdefgh"[i] })), net = [...list[below(n)].b].slice(0, 1 + below(4));
        if (rnd() < 0.3) net[below(net.length)] = below(256);
        return { list, net };
      },
      /** Nezavisno od scena: slova se prevedu nazad u adrese, i proveri se početak, redosled i da nijedna ne fali. */
      valid({ list, net }, ans) {
        const m = /^(.*) \((\d+)\)$/.exec(ans); if (!m) return false;
        const got = m[1] === "nema nijedne" ? [] : m[1].split(" ").map((c) => list["abcdefgh".indexOf(c)]?.b), head = `${net.join(".")}.`, is = (b) => b && `${b.join(".")}.`.startsWith(head);
        return got.length === Number(m[2]) && got.every((b, i) => is(b) && (!i || value(got[i - 1]) < value(b))) && list.filter((x) => is(x.b)).length === got.length;
      },
    },
    scenes: [task, ordered, trie, art], compare, deep,
  });
})();
