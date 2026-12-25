// Super Ugly Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12, MAX_K = 4, TOP = 40;
  const and = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} i ${list.at(-1)}`);

  // ---------- račun ----------
  const good = (x, ps) => { for (const p of ps) while (x % p === 0) x /= p; return x === 1; };
  /** Prvih n brojeva sa spiska; staje na TOP, da loš ulaz ne vrti petlju. */
  const first = (n, ps, top = TOP) => { const out = []; for (let x = 1; out.length < n && x <= top; x++) if (good(x, ps)) out.push(x); return out; };
  const from = (x, ps) => ps.filter((p) => x % p === 0);

  /** Za svaki činilac prvi umnožak nekog od prvih m članova koji je veći od poslednjeg od njih. */
  const offers = (u, m, ps) => ps.map((p) => ({ p, v: p * u.slice(0, m).find((x) => p * x > u[m - 1]) }));

  // ---------- crtanje ----------
  const CW = 50, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + 23;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Red od n mesta; popunjena su ona iz `u`. */
  const seq = (y, n, u, look, title = "ugly") => [label("st", X(0, n), y - 10, title), ...range(n).map((i) => mark.cell("u" + i, X(i, n), y, 46, 36, u[i] ?? "", { size: 16, state: i < u.length ? look(i) : "ghost" }))];
  /** Svi brojevi od 1 do `last`, dvadeset u redu. */
  const line = (y, last, look) => range(last).map((i) => mark.cell("n" + (i + 1), 30 + (i % 20) * 35, y + Math.floor(i / 20) * 42, 32, 34, i + 1, { size: 14, state: look(i + 1) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Spisak činilaca je sada ulaz", height: 340,
    lead: "Zadat je spisak prostih brojeva. Super ružan je pozitivan broj čiji su <b>svi</b> prosti činioci sa tog spiska. Koji je n-ti po veličini?",
    frames({ n, ps }) {
      const u = first(n, ps), last = u.at(-1), f = [], twice = u.filter((x) => from(x, ps).length > 1), bad = range(last).map((i) => i + 1).find((x) => !good(x, ps));
      f.push({ line: true, say: `Dozvoljeni činioci su ${and(ps)}. Istaknuti su brojevi koji nemaju nijedan drugi. ${bad ? `Prvi koji ispada je ${bad}.` : "Do traženog nijedan ne ispada."} Jedinica nema nijedan prost činilac, pa je uvek prva.` });
      if (n > 1) {
        const x = twice.at(-1) ?? last, q = from(x, ps);
        f.push({ x, say: `Uzmi ${x}. Deljiv je sa ${and(q)}, a kad se podeli, dobije se ${and(q.map((p) => x / p))}: opet broj sa istog niza, samo manji. Zato svaki član osim prvog nastaje množenjem nekog ranijeg.` });
        f.push({ grid: true, say: `Isto to za sve članove. Red je jedan činilac, a popunjeno polje kaže da je broj iz te kolone njegov umnožak. ${twice.length ? `Zamka su kolone sa više polja: ${twice.join(", ")} ${plural(twice.length, "nastaje", "nastaju", "nastaju")} na više načina, a ${plural(twice.length, "sme", "smeju", "smeju")} da se ${plural(twice.length, "upiše", "upišu", "upišu")} samo jednom.` : "Ovde svaka kolona ima najviše jedno polje, pa ponavljanja nema."}` });
        const m = Math.max(1, Math.floor(n / 2)), c = offers(u, m, ps), s = Math.min(...c.map((q) => q.v));
        f.push({ m, say: `Kako se nalazi sledeći? Neka je poznato prvih ${m} ${plural(m, "član", "člana", "članova")}. Svaki činilac nudi samo jedan broj: svoj prvi umnožak veći od ${u[m - 1]}. To su ${and(c.map((q) => `${q.p} · ${q.v / q.p} = ${q.v}`))}. Najmanji, ${s}, mora da bude sledeći član.` });
      }
      f.push({ done: true, answer: last, say: `Odgovor je <b>${last}</b>, ${n}. član niza. Činilaca je ovde ${ps.length}, a zadatak ih dozvoljava do 100. Pitanje je kako brzo naći <b>najmanjeg među toliko kandidata</b>.` });
      return f;
    },
    draw(f, { n, ps }) {
      const u = first(n, ps), last = u.at(-1);
      if (f.line) return [label("a", 30, 56, `brojevi do ${last}; dozvoljeni su činioci ${ps.join(", ")}`), ...line(70, last, (x) => (good(x, ps) ? (x === last ? "active" : "found") : "ghost")), center("c", 210, `traži se ${n}. istaknuti`)];
      if (f.x) {
        const at = u.indexOf(f.x), q = from(f.x, ps), ids = q.map((p) => u.indexOf(f.x / p));
        return [...seq(130, n, u, (i) => (i === at ? "active" : ids.includes(i) ? "compare" : "seen"), "niz po veličini"), ...ids.map((i, k) => mark.arc("r" + q[k], mid(i, n), mid(at, n), 128, { state: "compare" })), ...ids.map((i, k) => label("m" + q[k], mid(i, n), 186, `· ${q[k]}`, { anchor: "middle" })), center("c", 240, `${f.x} = ${q.map((p) => `${p} · ${f.x / p}`).join(" = ")}`)];
      }
      if (f.m) {
        const c = offers(u, f.m, ps), s = Math.min(...c.map((q) => q.v)), x0 = (W - ps.length * 172) / 2;
        return [...seq(70, n, u.slice(0, f.m), (i) => (c.some((q) => q.v === s && u[i] === s / q.p) ? "compare" : "seen"), "poznato do sada"), label("nl", x0, 158, "šta nudi svaki činilac"), ...c.map((q, k) => mark.cell("o" + k, x0 + k * 172, 170, 164, 40, `${q.p} · ${q.v / q.p} = ${q.v}`, { size: 17, state: q.v === s ? "found" : "idle" })), center("c", 260, `sledeći član: ${s}`)];
      }
      if (f.grid) return [...seq(40, n, u, (i) => (from(u[i], ps).length > 1 ? "compare" : "seen"), "niz po veličini"), ...ps.flatMap((p, r) => u.map((x, i) => mark.cell(`g${p}_${i}`, X(i, n), 92 + r * 46, 46, 34, x % p ? "" : `${p}·${x / p}`, { size: 12, state: x % p ? "dim" : from(x, ps).length > 1 ? "compare" : "active" }))), center("c", 310, "više polja u koloni: isti broj na više načina", 16)];
      return [...seq(90, n, u, (i) => (i === n - 1 ? "found" : "seen"), "niz po veličini"), center("d", 200, `${n}. član je ${last}`, 20)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za n = 12 i činioce ${code("[2, 7, 13, 19]")} niz je 1, 2, 4, 7, 8, 13, 14, 16, 19, 26, 28, 32, pa je odgovor 32. Broj 3 ispada jer 3 nije na spisku, a 6 zato što ima činilac 3, iako je deljiv sa 2.</p>
        <p>Sa spiskom 2, 3, 5 je to zadatak <a href="../leetcode_0264_ugly_number_2/index.html">Ugly Number II</a>. Ideja je ista. Novo je to što je činilaca do sto, pa način na koji se bira najmanji postaje važan.</p>`],
      ["Ključno zapažanje", `
        <p>Član x veći od 1 deljiv je nekim p sa spiska, i x / p je takođe član, samo manji. Zato je sledeći član uvek najmanji od proizvoda „činilac puta raniji član“ koji još nije upisan. Kandidat po činiocu je dovoljan jedan: prvi njegov proizvod veći od poslednjeg člana.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 100.000.</li>
        <li>Činilaca je od 1 do 100, različiti su, prosti, od 2 do 1000 i uređeni.</li>
        <li>Odgovor staje u 32 bita sa znakom.</li></ul>`],
      ["Zamka: kandidat koji ne staje", `
        <p>Odgovor staje, a <b>kandidati</b> ne moraju. Sa jednim činiocem 997 četvrti član je 991.026.973, i to je dozvoljen odgovor. Odmah zatim bi se računao peti, oko 988 milijardi. Obično množenje u <code>i32</code> bi u razvojnoj verziji prekinulo program, a u konačnoj dalo besmislen, možda baš najmanji broj.</p>
        <p>Rešenja množe sa ${concept("saturating-mul", "saturating_mul")}: ono što ne staje postane najveći <code>i32</code>. Takav kandidat nikad ne bude izabran pre pravih, a to je sve što se od njega traži.</p>`],
    ],
  };

  // ---------- 1. provera redom ----------
  const each = {
    id: "provera", tab: "1. Provera redom", name: "Provera redom", file: "check_each", technique: ["Brute force", "Trial division"], title: "Svaki broj podeli svim činiocima", height: 300,
    time: "O(k · K)", space: "O(1)",
    lead: "Brojevi se uzimaju redom od 1. Od svakog se skidaju dozvoljeni činioci, i ako ostane 1, brojač poraste. U složenosti je k broj činilaca, a K sam odgovor.",
    pro: "Kratko i očigledno tačno; bez dodatne memorije", con: "Vreme prati veličinu odgovora, a on ide do dve milijarde",
    why: [["Prednost", "Kad je n = 1, nema šta da se pripremi."], ["Mana", "Za svaki broj se probaju svi činioci, i kad se već vidi da ispada."]],
    frames({ n, ps }) {
      const u = first(n, ps), last = u.at(-1), f = [];
      let found = 0, no = 0;
      f.push({ x: 0, found, hl: ["let mut found = 0;"], say: `Traži se ${n}. broj koji prolazi proveru. Kreće se od 1.` });
      for (let x = 1; x <= last; x++) {
        const chain = [x];
        for (const p of ps) while (chain.at(-1) % p === 0) chain.push(chain.at(-1) / p);
        const rest = chain.at(-1), ok = rest === 1;
        if (ok) found++; else no++;
        f.push({ x, found, chain, hl: [ok ? "found += 1;" : "if is_ugly(x) {"], say: ok ? (x === 1 ? "Od jedinice nema šta da se skine. Prolazi, i prva je." : `${x} se svede na 1. Prošlo ih je ${found}.`) : `Od ${x} ostane ${rest}. ${no === 1 ? `Nijedan od ${ps.length} ${plural(ps.length, "činioca", "činioca", "činilaca")} ga više ne deli, pa broj ispada.` : "Ispada."}` });
      }
      f.push({ x: last, found, done: true, answer: last, hl: ["while found < n {"], say: `Brojač je ${n}, i odgovor je <b>${last}</b>. Provereno je ${last} ${plural(last, "broj", "broja", "brojeva")}, a ${last - n} ${plural(last - n, "je bio uzaludan", "su bila uzaludna", "je bilo uzaludno")}.` });
      return f;
    },
    draw(f, { n, ps }) {
      const last = first(n, ps).at(-1);
      const m = [label("a", 30, 34, "brojevi redom"), ...line(44, last, (x) => (f.done && x === last ? "found" : x === f.x ? (good(x, ps) ? "active" : "compare") : x < f.x ? (good(x, ps) ? "found" : "ghost") : "idle"))];
      if (f.done) m.push(center("d", 190, `odgovor: ${last}`, 20));
      else if (f.chain) m.push(label("cl", 30, 156, `deli sa ${ps.join(", ")} dok može`), ...f.chain.map((v, i) => mark.cell("c" + i, 30 + i * 80, 168, 54, 38, v, { size: 18, state: i < f.chain.length - 1 ? "seen" : v === 1 ? "found" : "compare" })), ...f.chain.slice(1).map((_, i) => mark.text("w" + i, 97 + i * 80, 193, "→", { anchor: "middle", size: 18 })));
      m.push(center("k", 262, `found = ${f.found} od ${n}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Provera je ${concept("probno-deljenje", "probno deljenje")}, ali samo zadatim činiocima. Ako posle svih ostane 1, drugih činilaca nije ni bilo.</p>`],
      ["Zašto je tačno", `
        <p>Brojevi idu po veličini i nijedan se ne preskače, pa je onaj kod kog brojač stigne do n baš n-ti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · K)</b>: za svaki broj do odgovora K bar po jedno deljenje za svaki od k činilaca. <b>Memorija, O(1).</b></p>
        <p>Sa činiocima 2, 3 i 5 je 1000. član 51.200.000, pa je to preko 150 miliona deljenja za jedan odgovor. Kad je činilaca mnogo, brojevi su gušći i K je manji, ali svaka provera košta više.</p>`],
      ["Može li provera ranije da stane", `
        <p>Može. Čim ostane 1, ostali činioci nisu potrebni. To pomaže samo brojevima koji prolaze, a njih je malo. Oni koji ispadaju moraju da se probaju sa svima, ili bar sa svima do svoje veličine.</p>`],
      ["Kada je dobro", `
        <p>Za prvih nekoliko članova, i kao uzor kojim se proveravaju ostala rešenja. Tako se koristi i u testovima.</p>`],
    ],
  };

  // ---------- 2. pokazivači ----------
  /** Zajednička šetnja: posle svakog koraka stanje pokazivača. */
  const LY = (r) => 92 + r * 26;
  const pointers = {
    id: "pokazivaci", tab: "2. Pokazivači", name: "Pokazivači", file: "pointers", technique: ["Dynamic programming", "Merging sorted arrays"], title: "Jedan kandidat po činiocu, najmanji redom", height: 340,
    time: "O(k · n)", space: "O(n + k)",
    lead: "Svaki činilac ima pokazivač na član koji sledeći treba da pomnoži. Za svaki novi član se pregledaju svi kandidati i uzme najmanji.",
    pro: "Najkraće brzo rešenje, i najbrže kad je činilaca malo", con: "Za sto činilaca svaki član traži dva prolaza kroz svih sto kandidata",
    why: [["Prednost", "Samo nizovi i dve kratke petlje, koje procesor izvršava vrlo brzo."], ["Mana", "Od sto kandidata se obično promeni jedan, a pregledaju se svi."]],
    frames({ n, ps }) {
      const u = [1], at = ps.map(() => 0), next = [...ps], f = [];
      let told = false;
      const snap = (o) => f.push({ u: [...u], at: [...at], next: [...next], ...o });
      snap({ hl: ["ugly.push(1);", "let mut next = primes.clone();"], say: `Prvi član je 1. Svi pokazivači stoje na njemu, pa su prvi kandidati sami činioci: ${and(ps)}.` });
      while (u.length < n) {
        const s = Math.min(...next), hit = ps.filter((_, k) => next[k] === s);
        u.push(s);
        snap({ s, hit, hl: ["let smallest = next.iter().copied().fold(i32::MAX, i32::min);", "ugly.push(smallest);"], say: u.length === 2 ? `Najmanji kandidat je ${s}. Da bi se to znalo, ${plural(ps.length, "pregledan je", "pregledana su", "pregledano je")} ${plural(ps.length, "jedini", "sva", "svih")} ${ps.length}.` : hit.length > 1 ? `Najmanji je ${s}, i nude ga ${hit.length} činioca: ${and(hit.map((p) => `${p} · ${s / p}`))}. Upisuje se jednom.` : `Najmanji je ${s} = ${hit[0]} · ${s / hit[0]}.` });
        ps.forEach((p, k) => { if (next[k] === s) { at[k]++; next[k] = p * u[at[k]]; } });
        const show = hit.map((p) => { const k = ps.indexOf(p); return `${p} · ${u[at[k]]} = ${next[k]}`; });
        snap({ moved: hit, hl: ["*i += 1;", "*candidate = p.saturating_mul(ugly[*i]);"], say: hit.length > 1 ? `Pomeraju se <b>svi</b> koji su ga ponudili: ${and(show)}.${told ? "" : ` Da je neki ostao, u sledećem krugu bi ${s} bio upisan još jednom.`}` : u.length === 2 ? `Pomera se samo pokazivač činioca ${hit[0]}, i novi kandidat je ${show[0]}.` : `Novi kandidat: ${show[0]}.` });
        if (hit.length > 1) told = true;
      }
      f.push({ u: [...u], at: [...at], next: [...next], done: true, answer: u[n - 1], hl: ["ugly[n - 1]"], say: `Niz je pun, i poslednji član je odgovor: <b>${u[n - 1]}</b>. ${n > 1 ? `Za ${n - 1} ${plural(n - 1, "novi član", "nova člana", "novih članova")} je pregledano ${(n - 1) * ps.length} kandidata.` : "Nijedan kandidat nije bio potreban."}` });
      return f;
    },
    draw(f, { n, ps }) {
      const m = seq(36, n, f.u, (i) => (f.done ? (i === n - 1 ? "found" : "seen") : f.s && i === f.u.length - 1 ? "active" : f.at.includes(i) ? "compare" : "seen"));
      if (f.done) return [...m, center("d", 150, `odgovor: ${f.u[n - 1]}`, 20)];
      ps.forEach((p, k) => {
        const hot = (f.hit ?? f.moved)?.includes(p), bx = (W - ps.length * 172) / 2 + k * 172;
        m.push(mark.cell("p" + k, X(f.at[k], n), LY(k), 46, 22, `×${p}`, { size: 13, state: hot ? "active" : "idle" }));
        m.push(mark.cell("b" + k, bx, 224, 164, 40, `${p} · ${f.u[f.at[k]]} = ${f.next[k]}`, { size: 17, state: hot ? (f.s ? "found" : "active") : "idle" }));
      });
      m.push(label("nl", (W - ps.length * 172) / 2, 214, "next"), center("c", 306, f.s ? `najmanji: ${f.s}` : f.moved ? `pomeren: ${f.moved.map((p) => `×${p}`).join(" i ")}` : "svi pokazivači su na prvom članu"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umnošci jednog činioca, redom po članovima, čine uređen niz: p · 1, p · u₂, p · u₃… Takvih nizova je k, a traženi je njihovo ${concept("spajanje-sortiranih-nizova", "spajanje")} bez ponavljanja. Od svakog je dovoljno pamtiti prvi neiskorišćen broj. Za tri činioca je isto to prikazano u zadatku <a href="../leetcode_0264_ugly_number_2/index.html#tri_pokazivaca">Ugly Number II</a>.</p>`],
      ["Zašto pokazivač uvek ima šta da pročita", `
        <p>Kandidat koji je upravo iskorišćen je p puta član na koji pokazivač pokazuje, pa je taj član manji od njega. Iza njega u nizu je bar taj novi član, i pokazivač sme da se pomeri za jedan.</p>`],
      ["Zamka: jednaki kandidati", `
        <p>Broj 14 nude i 2 i 7. Moraju da se pomere oba pokazivača. Zato petlja za pomeranje ne staje kod prvog pogotka, nego prođe kroz sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: za najveće vrednosti sto hiljada članova puta sto kandidata, dakle deset miliona pregleda, i isto toliko provera za pomeranje. <b>Memorija, O(n + k).</b></p>`],
      ["Zašto je ipak brzo", `
        <p>Traženje najmanjeg u nizu <code>i32</code> prevodilac pretvara u naredbe koje porede po četiri broja odjednom. Nema ni nepredvidivih grananja, jer se uvek prođe ceo niz. Zato je za malo činilaca ovo brže od pametnijih struktura, a i za trideset zaostaje manje nego što bi se iz složenosti očekivalo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tri niza se prolaze uporedo: <code>next.iter_mut().zip(&amp;mut at).zip(&amp;primes)</code>, pa je jedan član oblika <code>((candidate, i), p)</code>. Vidi ${concept("zip", "zip")}.</li>
        <li>${concept("fold", "fold")} sa <code>i32::min</code> daje najmanji bez <code>Option</code>, jer počinje od najvećeg broja.</li></ul>`],
    ],
  };

  // ---------- 3. drvo pobednika ----------
  const spot = (i, k) => { const d = Math.floor(Math.log2(i)), deep = Math.floor(Math.log2(2 * k - 1)); return { x: 60 + ((i - 2 ** d + 0.5) / 2 ** d) * 640, y: 140 + d * (deep > 1 ? 70 : 90) }; };
  const winner = {
    id: "drvo_pobednika", tab: "3. Drvo pobednika", name: "Drvo pobednika", file: "winner_tree", best: true, technique: ["Bit packing", "Dynamic programming", "Merging sorted arrays", "Segment tree"], title: "Menja se jedan list i put do korena", height: 370,
    time: "O(n log k)", space: "O(n + k)",
    lead: "Isti kandidati stoje u listovima drveta, a svaki čvor čuva manjeg od svoja dva deteta. Najmanji je zato uvek u korenu, a posle promene se popravlja samo put od lista naviše.",
    pro: "Broj koraka po članu raste sa logaritmom broja činilaca; u merenju najbrže za 30 i 100 činilaca, osim za n = 1", con: "Više koda, i sporije od običnog prolaza kad ih je samo četiri",
    why: [["Zašto je izabrano", "Najbolja složenost, a za 30 i 100 činilaca i najmanje vreme na većim n."], ["Ključ", "Poređenja koja se nisu promenila ostaju zapisana u drvetu."]],
    frames({ n, ps }) {
      const k = ps.length, u = [1], at = ps.map(() => 0), tree = Array(2 * k).fill(null), f = [];
      const less = (a, b) => (a.v < b.v || (a.v === b.v && a.k < b.k) ? a : b);
      const snap = (o) => f.push({ u: [...u], tree: [...tree], ...o });
      ps.forEach((p, j) => { tree[k + j] = { v: p, k: j }; });
      if (k > 1) snap({ hl: ["tree[leaves + k] = pack(p, k);"], say: `Listovi su prvi kandidati, po jedan za svaki činilac: ${and(ps)}. Uz broj stoji i čiji je, jer će to trebati kad pobedi.` });
      for (let i = k - 1; i >= 1; i--) tree[i] = less(tree[2 * i], tree[2 * i + 1]);
      snap({ up: range(k - 1).map((i) => i + 1), hl: [k > 1 ? "tree[i] = tree[2 * i].min(tree[2 * i + 1]);" : "tree[leaves + k] = pack(p, k);"], say: k > 1 ? `Svaki čvor dobije manjeg od svoja dva deteta. U korenu je najmanji od svih, ${tree[1].v}. Priprema je tražila ${k - 1} ${plural(k - 1, "poređenje", "poređenja", "poređenja")}.` : `Činilac je samo jedan, pa je njegov list ujedno i koren.` });
      let same = 0;
      while (u.length < n) {
        const top = tree[1], dup = top.v === u.at(-1), p = ps[top.k];
        if (!dup) u.push(top.v); else same++;
        snap({ root: true, dup, hl: [dup ? "if candidate != ugly[ugly.len() - 1] {" : "ugly.push(candidate);"], say: dup ? `U korenu je opet ${top.v}, sada od činioca ${p}. ${same === 1 ? "Jednaki kandidati izlaze jedan za drugim, pa je dovoljno uporediti sa poslednjim članom. <b>Ne upisuje se</b>, ali se pokazivač ipak pomera." : "Već je upisan."}` : `U korenu je ${top.v}, od činioca ${p}. ${u.length === 2 ? "Upisuje se bez ijednog novog poređenja." : `To je ${u.length}. član.`}` });
        at[top.k]++;
        let i = k + top.k, w = { v: p * u[at[top.k]], k: top.k };
        const fresh = w.v, path = [i];
        tree[i] = w;
        while (i > 1) { w = less(w, tree[i ^ 1]); i >>= 1; tree[i] = w; path.push(i); }
        snap({ path, hl: ["let mut winner = pack(primes[k].saturating_mul(ugly[at[k]]), k);", "winner = winner.min(tree[i ^ 1]);"], say: `Sledeći kandidat činioca ${p} je ${p} · ${u[at[top.k]]} = ${fresh}. ${k === 1 ? "Drugih kandidata nema, pa je odmah u korenu." : f.length < 6 ? `Upisuje se u njegov list, pa se ide naviše: na svakom koraku se poredi sa drugim detetom istog roditelja. Posle ${path.length - 1} ${plural(path.length - 1, "poređenja", "poređenja", "poređenja")} je u korenu ${tree[1].v}. Ostatak drveta nije ni pipnut.` : `U korenu je sada ${tree[1].v}.`}` });
      }
      f.push({ u: [...u], tree: [...tree], done: true, answer: u[n - 1], hl: ["ugly[n - 1]"], say: `Niz je pun, i odgovor je <b>${u[n - 1]}</b>. ${same ? `${plural(same, "Preskočen je", "Preskočena su", "Preskočeno je")} ${same} ${plural(same, "jednak kandidat", "jednaka kandidata", "jednakih kandidata")}. ` : ""}Sa sto činilaca bi put od lista do korena imao najviše sedam poređenja, umesto sto.` });
      return f;
    },
    draw(f, { n, ps }) {
      const k = ps.length, m = seq(36, n, f.u, (i) => (f.done ? (i === n - 1 ? "found" : "seen") : f.root && i === f.u.length - 1 ? (f.dup ? "compare" : "active") : "seen"));
      for (let i = 2; i < 2 * k; i++) { const a = spot(i >> 1, k), b = spot(i, k); m.push(mark.link("l" + i, a.x, a.y + 34, b.x, b.y, { state: f.path?.includes(i) ? "active" : "idle" })); }
      for (let i = 1; i < 2 * k; i++) {
        const { x, y } = spot(i, k), t = f.tree[i];
        m.push(mark.cell("t" + i, x - 48, y, 96, 34, t ? `${t.v} (×${ps[t.k]})` : "", { size: 14, state: !t ? "ghost" : f.done ? "dim" : f.path?.includes(i) ? "active" : f.root && i === 1 ? (f.dup ? "compare" : "found") : f.path?.includes(i ^ 1) && i > 1 ? "compare" : f.up?.includes(i) ? "active" : "idle" }));
      }
      m.push(label("c", W / 2, 354, f.done ? `odgovor: ${f.u[n - 1]}` : f.root ? (f.dup ? "isti broj, ne upisuje se" : "koren se upisuje u niz") : f.path ? "popravlja se samo put do korena" : f.up ? "čvor čuva manjeg od dva deteta" : "listovi: kandidati", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kod pokazivača se posle svakog člana ponovo porede svi kandidati, iako se promenio samo jedan. Drvo pobednika pamti ishode poređenja, kao raspored turnira: u listovima su učesnici, a svaki čvor je pobednik svog meča. Kad se promeni jedan učesnik, ponovo se igraju samo mečevi na njegovom putu do finala.</p>
        <p>To je isto što i ${concept("segmentno-stablo", "segmentno stablo")} za najmanji broj, u kom se uvek pita za ceo niz, pa je odgovor odmah u korenu.</p>`],
      ["Kako drvo stoji u nizu", `
        <p>Koren je na mestu 1, a deca čvora i su na 2i i 2i + 1. Listovi su na mestima od k do 2k − 1. Broj činilaca ne mora da bude stepen dvojke: neki listovi su tada jedan nivo bliže korenu, a svaki ipak ima put do njega. Drugo dete istog roditelja je <code>i ^ 1</code>, jer se parni i neparni sused razlikuju samo u poslednjem bitu. Mesto 0 se ne koristi.</p>`],
      ["Broj i vlasnik u jednom u64", `
        <p>Uz najmanji broj treba znati i čiji je. Umesto para, u gornja 32 bita stoji kandidat, a u donja redni broj činioca. Takvi brojevi se porede prvo po kandidatu, i to jednom naredbom, bez grananja. Kod jednakih kandidata pobeđuje manji redni broj, a to ne smeta. Vidi ${concept("pakovanje-u-bite", "Bit packing")}.</p>`],
      ["Zašto se jednaki ne izgube", `
        <p>Kad je 14 upisan od činioca 2, kandidat 14 od činioca 7 je i dalje u svom listu. Pošto su svi ostali veći, on je u sledećem krugu u korenu. Tada je jednak poslednjem članu, pa se ne upisuje, a njegov pokazivač se pomeri. Tako se i ovde na kraju pomere svi, samo jedan po jedan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log k)</b>. Isti član mogu da ponude samo činioci koji ga dele, a broj koji staje u <code>i32</code> ima najviše devet različitih prostih činilaca (2 · 3 · 5 · 7 · 11 · 13 · 17 · 19 · 23 = 223.092.870, a puta 29 više ne staje). Krugova je zato najviše devet puta n, a obično mnogo manje. U svakom je za sto činilaca do sedam poređenja. <b>Memorija, O(n + k).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>tree[1] as u32 as usize</code> zadrži samo donja 32 bita, a <code>&gt;&gt; 32</code> samo gornja.</li>
        <li>${concept("saturating-mul", "saturating_mul")} čuva od prelivanja; pre pakovanja je broj uvek pozitivan, pa pretvaranje u <code>u64</code> ne menja vrednost.</li>
        <li>Kad je činilac samo jedan, drvo ima samo koren, i petlja naviše se ne izvrši nijednom. Poseban slučaj ne treba.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 313, title: "Super Ugly Number", difficulty: "Srednje", url: "https://leetcode.com/problems/super-ugly-number/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: takav niz brojeva u programima ne treba; spajanje mnogo uređenih izvora ima svoju karticu, a ovde izvori nastaju iz samog rezultata",
      summary: "Koji je n-ti po veličini broj čiji su svi prosti činioci sa zadatog spiska.",
      topics: ["Array", "Dynamic programming", "Math", "Smooth numbers"],
      techniques: ["Bit packing", "Brute force", "Dynamic programming", "Merging sorted arrays", "Segment tree", "Trial division"],
      structures: ["Segment tree", "Vec"],
      rust: ["Bit shifts", "fold", "saturating_mul", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 5 }, { id: "p", label: "činioci", size: 20 }],
      presets: [
        { label: "LeetCode 1: 14, 26 i 28 nastaju dvaput", values: { n: "12", p: "2, 7, 13, 19" } },
        { label: "LeetCode 2: n = 1", values: { n: "1", p: "2, 3, 5" } },
        { label: "Kao Ugly Number II", values: { n: "10", p: "2, 3, 5" } },
        { label: "Jedan činilac", values: { n: "6", p: "2" } },
        { label: "Retki brojevi", values: { n: "5", p: "3, 11" } },
      ],
      parse(q) {
        const s = q.n.trim(), items = q.p.split(",").map((x) => x.trim()).filter(Boolean);
        if (!/^\d+$/.test(s) || +s < 1 || +s > MAX_N) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}; zadatak dozvoljava do 100.000.`);
        if (!items.length || items.length > MAX_K) throw new Error(`činioci: za prikaz od 1 do ${MAX_K} broja, razdvojena zarezom; zadatak dozvoljava do 100.`);
        const ps = items.map(Number);
        if (ps.some((x) => !Number.isInteger(x) || x < 2 || x > 97 || range(x).some((d) => d > 1 && x % d === 0))) throw new Error("činioci: za prikaz prosti brojevi od 2 do 97.");
        if (ps.some((x, i) => i && x <= ps[i - 1])) throw new Error("činioci: različiti i uređeni od manjeg ka većem.");
        if (first(+s, ps).length < +s) throw new Error(`Traženi broj je veći od ${TOP}, a toliko ne staje na scenu. Smanji n ili dodaj manji činilac.`);
        return { n: +s, ps };
      },
      random(rnd) {
        const pool = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37], ps = pool.filter(() => rnd() < 0.3).slice(0, MAX_K);
        if (!ps.length) ps.push(2);
        return { n: 1 + Math.floor(rnd() * Math.min(MAX_N, first(MAX_N, ps).length)), ps };
      },
      /** Nezavisno od scena: svi proizvodi do granice, svaki jednom; manjih od odgovora ima n − 1. */
      valid({ n, ps }, ans) {
        let all = [1];
        for (const p of ps) for (let i = 0; i < all.length; i++) if (all[i] * p <= 1000) all.push(all[i] * p);
        return all.includes(ans) && all.filter((x) => x < ans).length === n - 1;
      },
    },
    scenes: [task, each, pointers, winner],
    compare: {
      nLabel: "koji član se traži",
      race: [10, 100],
      layouts: [["k100", "100 činilaca"], ["k30", "30 činilaca"], ["k4", "4 činioca"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Činioci su slučajno izabrani prosti brojevi, a pozivi se smenjuju kroz 64 različita spiska (osam za n od 10.000 naviše). Sa četiri činioca n ide do 1.000, jer dalje odgovor ne staje u 32 bita. Provera redom nije merena tamo gde bi trajala sekundama.",
      verdictTitle: "Izabrano: drvo pobednika",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "winner_tree", top = at("k100", 100000), mid = at("k30", 100000), few = at("k4", 1000), th = at("k100", 1000);
        const names = { check_each: "provera redom", pointers: "pokazivači" }, kinds = { k4: "4 činioca", k30: "30 činilaca", k100: "100 činilaca" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r[k] * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r[k])}`)));
        return `<p>O(n log k), i za najveće dozvoljene vrednosti, n = 100.000 i 100 činilaca, treba mu ${t(top[k])}.</p>
        <ul><li><b>Zašto ne provera redom:</b> za 1.000. član i 100 činilaca traje ${t(th.check_each)}, a izabrano ${t(th[k])}.</li>
        <li><b>Zašto ne pokazivači:</b> za 100 činilaca su ${x(top.pointers, top[k])} puta sporiji za n = 100.000 i ${x(th.pointers, th[k])} puta za n = 1.000. Sa 30 činilaca i n = 100.000 je ${t(mid.pointers)} prema ${t(mid[k])}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Sa četiri kandidata obično poređenje svih ima manje posla od penjanja kroz drvo, a za n = 1 je svaka priprema suvišna.</li>
        <li><b>Hip umesto drveta:</b> ista složenost, a za najveće vrednosti ${t(top.heap)} sa trojkama i ${t(top.packed_heap)} kad su kandidat i činilac u jednom broju. Sa trojkama je blizu običnim pokazivačima (${t(top.pointers)}), iako ima bolju složenost.</li></ul>`;
      },
      article: [
        ["Kako se nalazi najmanji", `
          <table><thead><tr><th>rešenje</th><th>šta se gleda za jedan član</th><th>za 100 činilaca</th></tr></thead><tbody>
          <tr><td>provera redom</td><td>svi brojevi do sledećeg člana, svaki sa svim činiocima</td><td>najmanje 100 deljenja, a obično mnogo više</td></tr>
          <tr><td>pokazivači</td><td>svi kandidati, dvaput</td><td>200</td></tr>
          <tr><td>drvo pobednika</td><td>put od promenjenog lista do korena</td><td>do 7, za svaki činilac koji nudi taj član</td></tr></tbody></table>`],
        ["Zašto drvo, a ne hip", `
          <p>${concept("binaryheap", "Hip")} je uobičajen izbor za „najmanji od k“. Kad se vrh zameni novim kandidatom, hip na svakom nivou poredi dva deteta, pa manje od njih sa novim: dva poređenja po nivou, i grananje koje procesor teško pogađa. Drvo pobednika ide odozdo, sa po jednim poređenjem, i uvek do vrha. Uzima se manji od dva broja, bez grananja.</p>
          <p>Cena je što drvo ima stalan broj učesnika. Ovde je to tačno: činilaca je uvek isto. Kad se učesnici dodaju i odlaze, hip je prirodniji.</p>`],
        ["Zašto složenost nije cela priča", `
          <p>O(k · n) i O(n log k) se za k = 4 razlikuju dva puta u korist drugog, a merenje kaže suprotno. Prolaz kroz kratak niz nema skokova po memoriji i obrađuje više brojeva jednom naredbom. Tek kad kandidata ima više desetina, logaritam nadoknadi skuplji pojedinačni korak.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Hip sa pokazivačima.</b> Ista ideja kao drvo; izmeren u dva oblika, i sporiji od drveta na većim ulazima.</li>
          <li><b>Hip sa svim proizvodima.</b> Za svaki izvađeni član se doda proizvod sa svih k činilaca. Hip poraste na milione brojeva, od kojih većina nikad ne izađe. Objašnjen je u zadatku <a href="../leetcode_0264_ugly_number_2/index.html#hip">Ugly Number II</a>.</li>
          <li><b>Prebrojavanje sa binarnom pretragom.</b> Za tri činioca se broj članova do x računa kratkom petljom. Sa sto činilaca broj kombinacija izložilaca raste, pa se prednost gubi.</li>
          <li><b>Dvoprolazni oblik pokazivača bez niza kandidata.</b> Proizvodi se računaju ponovo u svakom krugu. Kraće za jedan red, a množenja je k puta više.</li></ul>`],
      ],
    },
  });
})();
