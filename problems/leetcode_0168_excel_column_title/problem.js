// Excel Sheet Column Title: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const code = (t) => `<code>${t}</code>`;
  const fmt = (n) => n.toLocaleString("sr-Latn").replace(/\s/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: naziv se vraća u broj, i mora da bude isti. */
  const value = (t) => [...t].reduce((n, c) => n * 26 + ABC.indexOf(c) + 1, 0);
  /** Naziv kolone, za crtanje i tekst. */
  const title = (n) => { let s = ""; while (n > 0) { n--; s = ABC[n % 26] + s; n = Math.floor(n / 26); } return s; };

  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const formula = (y, text, key = "formula") => (text ? [mark.text(key, W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Azbuka kao niz cifara: ispod je vrednost slova, od 1 do 26. */
  const STEP = 27, AY = 52;
  const alphabet = (state) => ABC.split("").map((c, i) => mark.cell("abc" + i, (W - 26 * STEP + 2) / 2 + i * STEP, AY, 25, 32, c, { size: 15, sub: i % 5 === 4 || i === 0 || i === 25 ? i + 1 : "", state: state(i) }));
  /** Naziv kao veća polja, poravnat udesno, da novo slovo sleva ne pomera ostala. */
  const TW = 44, TY = 172;
  const word = (t, state, total = 7) => {
    const right = W / 2 + (total * (TW + 6)) / 2;
    return [...t].map((c, i) => mark.cell("t" + (t.length - 1 - i), right - (t.length - i) * (TW + 6), TY, TW, 44, c, { size: 22, state: state(t.length - 1 - i) }));
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 260,
    lead: "Kolone u tabeli se zovu A, B, ..., Z, pa AA, AB, ..., ZZ, pa AAA... Za dati redni broj kolone vrati njen naziv.",
    frames({ n }) {
      const t = title(n), f = [];
      f.push({ say: `Prvih 26 kolona dobija po jedno slovo. A je 1, Z je 26. Slova su ovde cifre, ali sa vrednostima od 1 do 26: <b>nula ne postoji</b>.` });
      f.push({ ex: "Z|AA", say: `Posle Z dolazi AA, a ne „BA“ ni „A0“. U desetičnom sistemu bi posle 9 došlo 10, sa nulom. Ovde nule nema, pa najmanji naziv od dva slova ima dve najmanje cifre: AA = 1 · 26 + 1 = 27.` });
      if (n % 26 === 0 && n > 26) f.push({ trap: true, say: `Zamka: ${fmt(n)} je deljivo sa 26. Obična podela daje ostatak 0, a cifre 0 nema. Poslednje slovo je zato Z, vrednosti 26, a ostatak broja se smanjuje za jedan.` });
      f.push({ done: true, answer: t, text: [...t].map((c, i) => `${ABC.indexOf(c) + 1}·26${"⁰¹²³⁴⁵⁶"[t.length - 1 - i]}`).join(" + ") + ` = ${fmt(n)}`, say: `Kolona ${fmt(n)} je ${code(t)}. Svako slovo vredi svoju cifru puta stepen broja 26 po mestu, kao u desetičnom sistemu, samo su cifre od 1 do 26.` });
      return f;
    },
    draw(f, { n }) {
      const t = title(n), m = [counter(f.done ? `odgovor: ${t}` : `kolona ${fmt(n)}`)];
      const used = new Set(f.done ? [...t].map((c) => ABC.indexOf(c)) : []);
      m.push(...alphabet((i) => (f.ex ? (i === 0 || i === 25 ? "active" : "idle") : f.trap ? (i === 25 ? "compare" : "idle") : used.has(i) ? "found" : "idle")));
      if (f.ex) m.push(...word("Z", () => "seen", 5).map((x) => ({ ...x, key: "z" + x.key, x: x.x - 160 })), ...formula(TY + 30, "→"), ...word("AA", () => "active", 5).map((x) => ({ ...x, x: x.x + 60 })));
      if (f.done) m.push(...word(t, () => "found"), ...formula(TY - 26, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Pretvori broj u zapis sa 26 „cifara“ A–Z. Jedina razlika u odnosu na obične brojne sisteme je to što nema nule: A vredi 1, a Z vredi 26. Takav zapis se zove <a href="../../concepts/bijektivni-brojni-sistem.html">bijektivni brojni sistem</a>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Broj je od 1 do 2<sup>31</sup> − 1.</b> Najveći je <code>FXSHRXW</code>, sedam slova.</li>
        <li>Nema nule ni negativnih brojeva, pa svaki ulaz ima naziv.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Obična osnova 26.</b> Ostatak <code>n % 26</code> je od 0 do 25, a slova vrede od 1 do 26. Za 26 bi se dobilo „A@“ ili „BA“ umesto Z.</li>
        <li><b>Ispravka samo poslednjeg slova.</b> Kad je ostatak 0, nije dovoljno napisati Z: ostatak broja mora da se smanji za jedan, jer je Z „pozajmio“ 26.</li>
        <li><b>Redosled.</b> Ostaci daju slova zdesna nalevo.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Nazivi kolona u Excelu i LibreOffice-u, nazivi kolona pri izvozu u tabelu, i svaka oznaka oblika a, b, ..., z, aa, ab (spisak sa slovima umesto brojeva). Obrnut smer, iz naziva u broj, je zadatak 171.</p>`],
      ["Šta ovde može da se uporedi", `
        <p>Brojanje od A korak po korak je očigledno tačno, ali traje onoliko koraka koliki je broj. Druga dva rešenja računaju naziv direktno, za najviše sedam koraka: jedno preko dužine naziva, drugo oduzimanjem jedinice pre svakog deljenja.</p>`],
    ],
  };

  // ---------- 1. brojanje ----------
  const countUp = {
    id: "brojanje", tab: "1. Brojanje", name: "Brojanje od A", file: "count_up", title: "Uvećavaj naziv kao brojač kilometara", height: 260,
    time: "O(n)", space: "O(log n)",
    lead: "Kreće se od A, i naziv se uvećava column_number − 1 puta. Uvećanje menja poslednje slovo; Z se vraća na A i prenosi jedan ulevo. Kad prenos prođe kroz sva slova, dodaje se novo A.",
    pro: "Direktno prati definiciju redosleda kolona", con: "Broj koraka je sam broj: za najveći ulaz dve milijarde koraka",
    why: [["Prednost", "Ne treba nikakva matematika, samo pravilo susednih naziva."], ["Mana", "Za kolonu 10 miliona traje oko 15 ms, a za najveći ulaz nekoliko sekundi."]],
    frames({ n }) {
      const f = [], show = new Set([1, 2, 3, 26, 27, 52, 53, 702, 703, 18278, 18279, 475254, 475255, n].filter((k) => k <= n));
      if (n > 4) show.add(n - 1);
      const marks = [...show].sort((a, b) => a - b);
      marks.forEach((k, i) => {
        const t = title(k), prev = title(k - 1), carry = k > 1 && t.length > 1 && prev.endsWith("Z"), grow = k > 1 && t.length > prev.length;
        const skipped = i > 0 ? k - marks[i - 1] - 1 : 0;
        const hl = k === 1 ? "let mut title = vec![b'A'];" : grow ? "title.push(b'A');" : carry ? "title[at] = b'A';" : "title[at] += 1;";
        let say;
        if (k === 1) say = `Kolona 1 je A. Slova se čuvaju obrnuto, poslednje prvo, da bi novo slovo moglo da se doda na kraj vektora.`;
        else if (grow) say = `${skipped ? `(Preskočeno ${fmt(skipped)} ${plural(skipped, "korak", "koraka", "koraka")}.) ` : ""}${prev} → ${t}: sva slova su bila Z, pa je prenos prošao kroz sve i dodao novo slovo. Novo slovo je A, ne B: u ovom sistemu ${prev} + 1 ima najmanju cifru na svakom mestu.`;
        else if (carry) say = `${skipped ? `(Preskočeno ${fmt(skipped)}.) ` : ""}${prev} → ${t}: poslednje Z se vraća na A, a prenos uvećava slovo levo od njega.`;
        else say = `${skipped ? `(Preskočeno ${fmt(skipped)} ${plural(skipped, "korak", "koraka", "koraka")}.) ` : ""}${prev} → ${t}: poslednje slovo nije Z, pa se samo uveća.${k === 2 ? " Petlja se ponavlja column_number − 1 puta." : ""}`;
        f.push({ k, prev, hl: [hl], say });
      });
      const t = title(n);
      f.push({ k: n, done: true, answer: t, hl: ["title.reverse();"], say: `Posle ${fmt(n - 1)} ${plural(n - 1, "uvećanja", "uvećanja", "uvećanja")} vektor se okrene, i naziv je ${code(t)}. Svaki korak je u proseku skoro jedna promena slova, ali koraka ima koliko i kolona.` });
      return f;
    },
    draw(f, { n }) {
      const t = title(f.k), m = [counter(f.done ? `odgovor: ${t}` : `kolona ${fmt(f.k)} od ${fmt(n)}`)];
      const changed = (i) => { const p = f.prev ?? ""; const pi = p.length - 1 - i; return pi < 0 || p[pi] !== t[t.length - 1 - i]; };
      m.push(...alphabet((i) => (ABC[i] === t.at(-1) ? (f.done ? "found" : "active") : "idle")));
      m.push(...word(t, (i) => (f.done ? "found" : f.k > 1 && changed(i) ? (t[t.length - 1 - i] === "A" && f.k > 26 ? "compare" : "active") : "seen")));
      m.push(...formula(TY - 26, f.k > 1 && !f.done ? `${f.prev} + 1 = ${t}` : ""));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Redosled naziva je poznat: posle svakog naziva dolazi sledeći, po pravilu brojača. Ako se krene od A i napravi column_number − 1 koraka, stiže se do traženog.</p>`],
      ["Pravilo uvećanja", `
        <ul><li>Poslednje slovo koje nije Z se uveća, i tu je kraj.</li>
        <li>Z postaje A, i prenos ide ulevo.</li>
        <li>Ako prenos prođe kroz sva slova, dodaje se <b>A</b>, a ne B. To je jedina razlika u odnosu na desetični brojač, gde 99 + 1 daje 100 (nova cifra 1, ostale 0). Ovde ZZ + 1 daje AAA, jer je A najmanja cifra.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n sam broj kolone, a ne dužina naziva. Prenos je u proseku kratak (samo svaki 26. korak ide dalje od jednog slova), pa je jedan korak oko 1,5 ns. Ali za 2<sup>31</sup> − 1 koraka to je nekoliko sekundi. U merenju za broj do 10 miliona oko 15 ms.</p>
        <p><b>Memorija, O(log n)</b> za sam naziv, najviše 7 slova.</p>`],
      ["Kada ovo ima smisla", `
        <p>Kad treba <b>svi</b> nazivi redom, na primer zaglavlje tabele sa 30 kolona. Tada je svaki sledeći naziv jedan korak, a ne nova konverzija. Za jedan naziv je ovo pogrešan alat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Vektor se drži obrnuto, pa <code>push</code> dodaje slovo na početak naziva u O(1). Na kraju jedan <code>reverse</code>.</li>
        <li><code>title[at] += 1</code> radi nad bajtom: <code>b'A' + 1</code> je <code>b'B'</code>.</li>
        <li><code>String::from_utf8(...).unwrap()</code> ne može da padne, jer su svi bajtovi A–Z.</li></ul>`],
    ],
  };

  // ---------- 2. dužina pa osnova ----------
  const lengthFirst = {
    id: "duzina", tab: "2. Prvo dužina", name: "Prvo dužina", file: "length_first", title: "Preskoči kraće nazive, ostatak je obična osnova 26", height: 260,
    time: "O(log n)", space: "O(1)",
    lead: "Naziva od jednog slova ima 26, od dva 26², od tri 26³. Kad se od rednog broja oduzmu sve kraće grupe, zna se dužina, a mesto unutar grupe je obična osnova 26 sa A kao nulom.",
    pro: "Nema posebnog slučaja za Z: unutar grupe A je prava nula", con: "Dve petlje i 64-bitni brojevi, da poslednja grupa ne prelije",
    why: [["Prednost", "Lepo objašnjava zašto bijektivni sistem radi."], ["Mana", "Dve petlje umesto jedne; u merenju par nanosekundi (oko 5 %) sporije od izabranog."]],
    frames({ n }) {
      const f = [], groups = [];
      let rest = n - 1, len = 1, group = 26;
      f.push({ rest, len, g: 0, groups: [], hl: ["let mut rest = column_number as u64 - 1;"], say: `Redni broj od nule: ${fmt(n)} − 1 = ${fmt(rest)}. Tako je A nula, a ne jedan.` });
      while (rest >= group) {
        rest -= group; groups.push(group);
        f.push({ rest, len: len + 1, groups: [...groups], hl: ["rest -= group;"], say: `Ima ${fmt(group)} ${plural(group, "naziv", "naziva", "naziva")} od ${letters(len)}, i svi su pre traženog. Oduzimaju se, ostaje ${fmt(rest)}.` });
        group *= 26; len++;
      }
      f.push({ rest, len, groups: [...groups], last: group, hl: ["while rest >= group {"], say: `${fmt(rest)} < ${fmt(group)}: traženi naziv je u grupi od ${letters(len)}, na mestu ${fmt(rest)} od nule.` });
      const digits = []; let r = rest;
      for (let i = 0; i < len; i++) { digits.unshift(r % 26); const d = r % 26; r = Math.floor(r / 26); f.push({ rest: r, len, groups: [...groups], last: group, digits: [...digits], d, hl: ["*slot = b'A' + (rest % 26) as u8;"], say: `${i === 0 ? "Sada obična osnova 26 sa tačno toliko cifara, zdesna: " : ""}ostatak ${d} je slovo ${ABC[d]}, a dalje ide ${fmt(r)}.${i === 0 && len > 1 ? " Vodeća slova A nisu višak: unutar grupe A je nula, a dužina je već određena." : ""}` }); }
      const t = title(n);
      f.push({ rest: 0, len, groups: [...groups], last: group, digits, done: true, answer: t, hl: ["String::from_utf8(title).unwrap()"], say: `Naziv je ${code(t)}. Bilo je ${groups.length + 1} ${plural(groups.length + 1, "poređenje", "poređenja", "poređenja")} sa grupama i ${len} ${plural(len, "deljenje", "deljenja", "deljenja")}.` });
      return f;
    },
    draw(f) {
      const m = [counter(f.done ? `odgovor: ${f.digits.map((d) => ABC[d]).join("")}` : `rest = ${fmt(f.rest)}`)];
      const all = [...f.groups, ...(f.last ? [f.last] : [])], left = 60;
      all.forEach((g, i) => m.push(mark.cell("g" + i, left + i * 96, 58, 88, 40, fmt(g), { size: 14, sub: `${letters(i + 1)}`, state: i < f.groups.length ? "dim" : "active" })));
      if (f.digits) m.push(...word(f.digits.map((d) => ABC[d]).join(""), (i) => (f.done ? "found" : i === f.digits.length - 1 ? "active" : "seen")), ...formula(TY - 26, f.digits.length ? `cifre od nule: ${f.digits.join(", ")}` : ""));
      else m.push(...formula(TY - 26, `dužina ≥ ${letters(f.len)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svi nazivi od k slova dolaze posle svih kraćih. Ako se zna koliko je kraćih, zna se i gde u grupi od k slova je traženi. A unutar te grupe nazivi idu tačno kao brojevi u osnovi 26 sa k cifara, sa A kao nulom: AA, AB, ... , AZ, BA, ...</p>
        <pre>naziva od 1 slova: 26        do kolone 26
naziva od 2 slova: 676       do kolone 702
naziva od 3 slova: 17.576    do kolone 18.278</pre>`],
      ["Zašto je tačno", `
        <p>Unutar grupe fiksne dužine vodeće A ne može da se izostavi, pa svaka cifra od 0 do 25 ima smisla na svakom mestu. To je obična pozicioni sistem sa nulom. Problem bijektivnog sistema (nema nule) rešen je time što je dužina određena unapred.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> najviše 7 grupa i 7 cifara. <b>Memorija, O(1)</b> osim samog naziva.</p>
        <p>U merenju oko 50 ns za najveći ulaz, skoro sve to je zauzimanje memorije za <code>String</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Preliv.</b> Za najveći ulaz se <code>group</code> pomnoži do 26<sup>7</sup> ≈ 8 milijardi, više od <code>u32</code>. Zato <code>u64</code>.</li>
        <li><b>Od nule.</b> Bez početnog „− 1“ bi granice grupa bile pomerene za jedan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![b'A'; length]</code> unapred pravi naziv tačne dužine, pa se slova upisuju na mesto, bez obrtanja.</li>
        <li><code>iter_mut().rev()</code> ide zdesna, kao ostaci pri deljenju.</li></ul>`],
    ],
  };

  // ---------- 3. oduzmi jedan ----------
  const minusOne = {
    id: "oduzmi_jedan", tab: "3. Oduzmi jedan", name: "Oduzmi jedan", file: "subtract_one", best: true, technique: ["Digit by digit"], title: "Pre svakog deljenja oduzmi jedan", height: 260,
    time: "O(log n)", space: "O(1)",
    lead: "Poslednje slovo vredi od 1 do 26. Kad se od broja oduzme jedan, ostatak pri deljenju sa 26 je od 0 do 25, tačno redni broj slova od A. Količnik je broj koji opisuju slova levo, i postupak se ponavlja.",
    pro: "Jedna kratka petlja, bez posebnih slučajeva i bez 64-bitnih brojeva", con: "Zašto baš „− 1“ nije očigledno bez malo računa",
    why: [["Zašto je izabrano", "Isto O(log n) kao prvo dužina, u merenju par nanosekundi brže, a kod je najkraći i bez 64-bitnih brojeva."], ["Zamka", "Oduzimanje mora da bude pre i ostatka i deljenja."]],
    frames({ n }) {
      const f = []; let v = n; const got = [];
      f.push({ v, got: [], hl: ["let mut title = Vec::with_capacity(7);"], say: `Najveći ulaz ima 7 slova, pa se toliko mesta zauzme odmah. Kreće se od ${fmt(n)}.` });
      while (v > 0) {
        const m1 = v - 1, d = m1 % 26, q = Math.floor(m1 / 26);
        got.unshift(ABC[d]);
        f.push({ v, m1, d, q, got: [...got], hl: ["title.push(b'A' + (n % 26) as u8);"], say: `${fmt(v)} − 1 = ${fmt(m1)}, ostatak pri deljenju sa 26 je ${d}, pa je slovo ${ABC[d]}${got.length === 1 ? " (A je 0, Z je 25)" : ""}.${v % 26 === 0 ? ` Bez oduzimanja bi ostatak bio 0, a slova vrednosti 0 nema: ovde je to Z.` : ""}` });
        f.push({ v: q, m1, d, q, got: [...got], div: true, hl: ["n /= 26;"], say: `${fmt(m1)} / 26 = ${fmt(q)}. ${q ? "To je broj koji opisuju slova levo od ovog, i petlja ga obrađuje isto." : "Nula: nema više slova."}` });
        v = q;
      }
      const t = title(n);
      f.push({ v: 0, got, done: true, answer: t, hl: ["title.reverse();"], say: `Slova su nastala zdesna nalevo, pa se vektor okrene: ${code(t)}. ${t.length} ${plural(t.length, "prolaz", "prolaza", "prolaza")} kroz petlju.` });
      return f;
    },
    draw(f) {
      const m = [counter(f.done ? `odgovor: ${f.got.join("")}` : `n = ${fmt(f.v)}`)];
      m.push(...alphabet((i) => (f.d === i && !f.done ? (f.div ? "seen" : "active") : "idle")));
      m.push(...word(f.got.join(""), (i) => (f.done ? "found" : i === f.got.length - 1 ? (f.div ? "seen" : "active") : "seen")));
      if (f.m1 != null && !f.done) m.push(...formula(TY - 30, f.div ? `${fmt(f.m1)} / 26 = ${fmt(f.q)}` : `(${fmt(f.v)} − 1) % 26 = ${f.d} → ${ABC[f.d]}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Naziv d<sub>k</sub>…d<sub>1</sub>d<sub>0</sub> vredi d<sub>k</sub>·26<sup>k</sup> + … + d<sub>1</sub>·26 + d<sub>0</sub>, gde je svaka cifra od 1 do 26. Kad se oduzme jedan:</p>
        <pre>n − 1 = 26 · (d_k·26^(k−1) + … + d_1) + (d_0 − 1)</pre>
        <p>Desno, d<sub>0</sub> − 1 je od 0 do 25, dakle manje od 26: to je tačno ostatak, i to je redni broj slova od A. Količnik je vrednost naziva bez poslednjeg slova.</p>`],
      ["Zašto obična osnova ne radi", `
        <p>U običnoj osnovi je ostatak od 0 do 25 i cifra je sam ostatak. Ovde cifra 26 (Z) daje ostatak 0, a cifra koja vredi 0 ne postoji. Oduzimanje jedinice pomera sve cifre za jedan nadole, pa 1–26 postane 0–25, i deljenje opet radi.</p>
        <p>Isto se dobija ispravkom posle deljenja: kad je ostatak 0, napiši Z i umanji količnik za jedan. To je samo drugačije zapisana ista ideja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> po jedan prolaz za svako slovo, najviše 7. <b>Memorija, O(1)</b> osim naziva.</p>
        <p>U merenju oko 50 ns za najveći ulaz. Najveći deo toga je zauzimanje memorije za rezultat; sama petlja je nekoliko nanosekundi.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled.</b> Prvo <code>n -= 1</code>, pa ostatak, pa deljenje. Ko oduzme posle deljenja, dobije drugi sistem.</li>
        <li><b>Obrtanje.</b> Ostaci daju slova zdesna, pa se vektor na kraju okrene. Može i <code>insert(0, ...)</code>, ali to je kvadratno u dužini (ovde nebitno, sedam slova).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>column_number as u32</code> je bezbedno, jer je ulaz pozitivan.</li>
        <li><code>b'A' + (n % 26) as u8</code> pravi bajt slova; ostatak je manji od 26, pa <code>as u8</code> ne gubi ništa.</li>
        <li><code>Vec::with_capacity(7)</code> zauzme memoriju jednom, a <code>String::from_utf8</code> preuzme isti bafer, bez kopije.</li></ul>`],
    ],
  };

  LC.start({
    number: 168, title: "Excel Sheet Column Title", difficulty: "Lako", url: "https://leetcode.com/problems/excel-sheet-column-title/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: pet redova koda, bez izbora metode",
      summary: "Naziv kolone u tabeli (A, Z, AA, ...) za dati redni broj.",
      topics: ["Bijective numeration", "Math", "Strings"],
      techniques: ["Digit by digit", "Brute force", "Simulation"],
      structures: ["String", "Vec"],
      rust: ["String::from_utf8", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "columnNumber", size: 12 }],
      presets: [
        { label: "ZZ: dva puta Z", values: { n: "702" } },
        { label: "LeetCode 1", values: { n: "1" } },
        { label: "LeetCode 2", values: { n: "28" } },
        { label: "LeetCode 3", values: { n: "701" } },
        { label: "Posle Z", values: { n: "27" } },
        { label: "Najveći ulaz", values: { n: "2147483647" } },
      ],
      parse(v) {
        const s = v.n.trim().replace(/[._\s]/g, "");
        if (!/^\d+$/.test(s)) throw new Error("columnNumber: treba ceo broj.");
        const n = Number(s);
        if (n < 1 || n > 2147483647) throw new Error("columnNumber: dozvoljeno je od 1 do 2147483647.");
        return { n };
      },
      random(rnd) {
        const r = rnd();
        return { n: r < 0.3 ? 1 + Math.floor(rnd() * 800) : r < 0.5 ? 26 * (1 + Math.floor(rnd() * 30)) : 1 + Math.floor(rnd() * 2147483647) };
      },
      valid: ({ n }, ans) => typeof ans === "string" && /^[A-Z]+$/.test(ans) && value(ans) === n,
    },
    scenes: [task, countUp, lengthFirst, minusOne],
    compare: {
      nLabel: "broj kolone (gornja granica)",
      layouts: [["column", "slučajan broj između n/2 i n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj između n/2 i n. Oslobađanje rezultata se ne meri, ali zauzimanje <code>String</code>-a da: ono je veći deo vremena. Brojanje se ne meri iznad 10 miliona.",
      verdictTitle: "Izabrano: oduzmi jedan",
      verdict(bench, num) {
        const rows = bench.column, at = (n) => rows.find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : ns < 1e6 ? `${v(ns / 1000)} µs` : `${v(ns / 1e6)} ms`);
        const big = rows.at(-1), ten = at(10), m = at(10000000);
        const loses = rows.filter((r) => r.length_first < r.subtract_one * 0.97).map((r) => `n = ${num(r.n)}: ${t(r.subtract_one)} prema ${t(r.length_first)}`);
        return `<p>Najviše sedam prolaza kroz kratku petlju. Za najveći ulaz ${t(big.subtract_one)}, i to je uglavnom zauzimanje memorije za rezultat.</p>
        <ul><li><b>Zašto ne prvo dužina:</b> ista složenost, i skoro isto vreme (izabrano je par nanosekundi brže): ${t(big.length_first)} prema ${t(big.subtract_one)} za najveći ulaz. Odlučuje jednostavnost: jedna petlja i <code>u32</code>.</li>
        <li><b>Zašto ne brojanje:</b> linearno u samom broju. Za brojeve do 10 miliona ${t(m.count_up)}, prema ${t(m.subtract_one)}. Za najveći ulaz bi trajalo nekoliko sekundi.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od prvo dužina za više od 3 % na: ${loses.join("; ")}. To su razlike od nekoliko nanosekundi, a u ponovljenom merenju se menjaju strane.` : `nigde za više od 3 %. Za n do 10 prvo dužina traje ${t(ten.length_first)}, prema ${t(ten.subtract_one)}.`}</li></ul>`;
      },
      article: [
        ["Kad je rezultat mali, merenje meri zauzimanje", `
          <p>Oba brza rešenja rade najviše sedam deljenja, nekoliko nanosekundi. Ostatak od pedesetak nanosekundi je zauzimanje memorije za <code>String</code>, isto za oba. Zato su linije skoro ravne i jedna uz drugu.</p>`],
        ["Brojanje je primer zašto složenost zavisi od toga šta je n", `
          <p>„Linearno“ zvuči dobro, ali n ovde nije dužina ulaza (najviše 10 cifara), nego sama vrednost broja. U odnosu na dužinu ulaza je brojanje eksponencijalno.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Jedan naziv:</b> oduzmi jedan.</li>
          <li><b>Svi nazivi redom</b> (zaglavlje tabele): brojač iz prvog rešenja, jedan korak po koloni.</li>
          <li><b>Biblioteka za tabele</b> (<code>calamine</code>, <code>rust_xlsxwriter</code>, nisu merene ovde) obično već ima ovu funkciju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obična osnova sa ispravkom nule</b>: ostatak 0 postane Z, a količnik se umanji za jedan. Ista računica kao oduzimanje jedinice, samo posle deljenja.</li>
          <li><b>Rekurzija</b> <code>title((n − 1) / 26) + slovo</code>. Isti postupak, a slova idu odmah pravim redom, bez obrtanja.</li>
          <li><b>Tabela svih naziva unapred.</b> Za 2<sup>31</sup> kolona nemoguće, a za male n nepotrebno.</li></ul>`],
      ],
    },
  });
})();
