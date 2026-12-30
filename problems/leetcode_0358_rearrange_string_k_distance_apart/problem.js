// Rearrange String k Distance Apart: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const puta = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "put" : "puta"}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const and = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const MAX_N = 12, MAX_D = 6;

  // ---------- račun ----------
  /** Slova po abecedi, svako sa brojem pojavljivanja. */
  const counted = (s) => [...new Set(s)].sort().map((c) => ({ c, n: [...s].filter((x) => x === c).length }));
  const facts = (s, k) => { const p = counted(s), most = Math.max(...p.map((x) => x.n)), tops = p.filter((x) => x.n === most), need = (most - 1) * Math.max(k, 1) + tops.length; return { p, most, tops, need, ok: need <= s.length }; };
  /** Pohlepno po koracima. Kod istog broja preostalih pobeđuje kasnije slovo, kao max_by_key i kao par u gomili. */
  function greedy(s, k, first = false) {
    const p = counted(s).map((x) => ({ ...x, free: 0 })), steps = [];
    for (let i = 0; i < s.length; i++) {
      const can = p.filter((x) => x.n > 0 && x.free <= i), pick = first ? can[0] : can.reduce((b, x) => (!b || x.n >= b.n ? x : b), null);
      const before = p.map((x) => ({ ...x }));
      if (!pick) { steps.push({ i, before, stuck: true }); break; }
      pick.n--; pick.free = i + k;
      steps.push({ i, before, c: pick.c, after: p.map((x) => ({ ...x })) });
    }
    return { steps, out: steps.filter((x) => x.c).map((x) => x.c), stuck: steps.at(-1).stuck };
  }

  // ---------- crtanje ----------
  const CW = 50, LX = 124, X = (i) => LX + i * CW, mid = (x) => x + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, a, look) => [label(key + "_", 16, y + 24, name), ...a.map((v, i) => mark.cell(key + i, X(i), y, CW - 6, 36, v ?? "", { size: 18, state: v == null ? "ghost" : look(i, v) }))];
  /** Luk između dva uzastopna ista slova, sa razmakom iznad. Bez `only` crta sve. */
  const arcs = (y, out, k, x = X, only) => out.flatMap((c, i) => {
    const j = out.lastIndexOf(c, i - 1);
    if (c == null || i === 0 || j < 0 || (only && c !== only)) return [];
    return [mark.arc("a" + i, mid(x(j)), mid(x(i)), y, { lift: 16 + 4 * (i - j) % 13, state: i - j >= k ? "idle" : "compare" })];
  });
  const table = (y, p, look, rows) => [...rows.map(([name], r) => label("t" + r, 16, y + 24 + (r ? 14 + r * 26 : 0), name)), ...p.flatMap((x, i) => rows.map(([, f], r) => mark.cell(`t${r}${x.c}`, X(i) + (r ? 4 : 0), y + (r ? 14 + r * 26 : 0), CW - (r ? 14 : 6), r ? 24 : 36, f(x), { size: r ? 13 : 18, round: r > 0, state: look(x) })))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najčešće slovo traži najviše mesta", height: 330,
    lead: "Slova teksta treba premestiti tako da su dva ista uvek <b>bar k mesta</b> jedno od drugog. Kad to ne može, vraća se prazan tekst.",
    frames({ s, k }) {
      const f = [], a = [...s], n = a.length, { p, most, tops, need, ok } = facts(s, k), names = tops.map((x) => x.c), g = greedy(s, k), bad = greedy(s, k, true);
      f.push({ a, name: "s", note: `k = ${k}`, say: `Tekst ima ${n} ${plural(n, "slovo", "slova", "slova")}, a k je ${k}. ${k <= 1 ? "Dva različita mesta su uvek udaljena bar jedan, pa je <b>svaki</b> raspored ispravan, i onaj zatečeni." : `Između dva ista slova dakle mora da stoji bar ${k - 1} ${plural(k - 1, "drugo", "druga", "drugih")}.`}` });
      f.push({ a, name: "s", p, note: `najviše pojavljivanja: ${most}`, say: `Redosled u polaznom tekstu ne znači ništa, važno je samo koliko kog slova ima. Najviše ima ${and(names.map((c) => `„${c}“`))}: ${puta(most)}${names.length > 1 ? " svako" : ""}.` });
      if (k > 1 && most > 1) {
        const shown = Math.min(need, 12), slots = Array(shown).fill(null);
        names.forEach((c, j) => { for (let b = 0; b < most; b++) if (b * k + j < shown) slots[b * k + j] = c; });
        f.push({ a: slots, name: "najkraće", p, skeleton: true, note: `(${most} − 1) · ${k} + ${names.length} = ${need}`, say: `Koliko najmanje mesta to traži? „${names[0]}“ se javlja ${puta(most)}, pa između ima ${most - 1} ${plural(most - 1, "razmak", "razmaka", "razmaka")} po bar ${k}, a na kraju još ${names.length > 1 ? `po jedno od ${names.length} najčešća slova` : "poslednje takvo slovo"}. Ukupno <b>${need}</b>${need > shown ? `; na slici je prvih ${shown}` : ""}.` });
        f.push({ a: slots, name: "najkraće", p, skeleton: true, verdict: ok, note: ok ? `${need} ≤ ${n}: može` : `${need} > ${n}: ne može`, say: ok ? `Tekst ima ${places(n)}, a potrebno je ${need}. Uslov je ispunjen, i pokazaće se da je to <b>dovoljno</b>: ostala slova uvek mogu da popune praznine.` : `Tekst ima samo ${places(n)}, a potrebno je ${need}. Nikakvo premeštanje ne može da pomogne.` });
      }
      if (ok && bad.stuck) f.push({ a: Array.from({ length: n }, (_, i) => bad.out[i]), name: "po abecedi", trap: true, arcs: true, note: `zastoj na mestu ${bad.out.length}`, say: `Zamka: uzimati prvo slovo po abecedi koje sme. Na mestu ${bad.out.length} više nijedno preostalo ne sme da stoji, iako raspored postoji. Česta slova moraju da krenu <b>odmah</b>, inače ih na kraju ostane previše.` });
      f.push({ a: ok ? g.out : Array(n).fill(null), name: "odgovor", done: true, arcs: true, answer: ok ? g.out.join("") : "", note: ok ? `svi razmaci su bar ${k}` : "odgovor je prazan tekst", say: ok ? `Jedan ispravan odgovor je <b>${g.out.join("")}</b>. Ispravnih je obično više, i svaki se prihvata.` : `Odgovor je <b>prazan tekst</b>, ${code('""')}.` });
      return f;
    },
    draw: (f, { k }) => [...row("a", 90, f.name, f.a, (_, v) => (f.done ? "found" : f.trap ? "seen" : f.skeleton ? "active" : f.p && f.p.find((x) => x.c === v).n === Math.max(...f.p.map((x) => x.n)) ? "active" : "idle")),
      ...f.a.map((_, i) => label("i" + i, mid(X(i)), 144, i, { anchor: "middle", size: 11 })), ...(f.arcs ? arcs(86, f.a, k) : []),
      ...(f.p ? table(180, f.p, (x) => (x.n === Math.max(...f.p.map((y) => y.n)) ? "active" : "idle"), [["slovo", (x) => x.c], ["koliko ga ima", (x) => x.n]]) : []), strong(300, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Slova su poslovi, a isti posao sme ponovo tek posle k koraka. Treba naći redosled bez ijedne pauze. Primeri:</p>
        <pre>"aabbcc",    k = 3   ->   "abcabc"
"aaabc",     k = 3   ->   ""
"aaadbbcc",  k = 2   ->   "abacabcd"</pre>
        <p>Kod drugog primera tri slova „a“ traže bar 2 · 3 + 1 = 7 mesta, a ima ih pet.</p>`],
      ["Kada raspored ne postoji", `
        <p>Neka se najčešće slovo javlja m puta, a neka je c broj slova koja se javljaju baš toliko. Raspored postoji <b>tačno kada</b> je</p>
        <pre>(m − 1) · k + c ≤ n</pre>
        <p><b>Zašto je neophodno.</b> Među najčešćim slovima uzmi ono čije se poslednje pojavljivanje nalazi najranije. Od svakog njegovog pojavljivanja, osim poslednjeg, počinje k mesta na kojima ga više nema. Ti delovi se ne preklapaju, pa zauzimaju (m − 1) · k mesta, i svi su ispred njegovog poslednjeg pojavljivanja. Tu, ili kasnije, je i poslednje pojavljivanje svakog od c najčešćih slova: još c mesta.</p>
        <p><b>Zašto je dovoljno</b> pokazuje rešenje sa ${`<a href="#blokovi">blokovima</a>`}: kad je uslov ispunjen, ono raspored stvarno napravi. Izraz važi za k ≥ 1.</p>`],
      ["k = 0 i k = 1", `
        <p>Dva različita mesta su udaljena bar 1. Zato za k = 0 i za k = 1 svaki redosled zadovoljava uslov, i može da se vrati sam ulaz. Opasno je k = 0: ko u svakom koraku čeka „da red ima k članova“, ili deli sa k, dobije program koji pada ili tiho vrati prazan tekst.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 300.000 slova, samo mala engleska, dakle najviše 26 različitih.</li>
        <li>k je od 0 do dužine teksta. Proizvod (m − 1) · k zato može da bude do 9 · 10<sup>10</sup>, i ne staje u 32 bita. U rešenju je ${code("usize")}, koji na 64-bitnom sistemu ima mesta.</li>
        <li>Prihvata se bilo koji ispravan raspored.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Posao koji sme ponovo tek posle razmaka ima mnogo oblika: stranice istog sajta pri preuzimanju, pesme istog izvođača na spisku, ista reklama u bloku. Zajednička tehnika je na stranici ${concept("raspored-sa-razmakom", "Task scheduling")}. Tamo je i oblik u kom pauze <b>smeju</b>, pa se pita koliko najmanje traje.</p>`],
    ],
  };

  // ---------- 1. najbolje slovo ----------
  const PICK = "let Some(c) = free.max_by_key(|&c| left[c]) else {";
  const best = {
    id: "najbolje_slovo", tab: "1. Najbolje slovo", name: "Najbolje slovo u svakom koraku", file: "best_letter", technique: ["Greedy", "Counting"], title: "Pregledaj sva slova, uzmi ono kog ima najviše", height: 390,
    time: "O(n · 26)", space: "O(1)",
    lead: "Za svako mesto se pregleda svih 26 slova. Od onih koja smeju, uzme se ono kog je ostalo najviše.",
    pro: "Dva mala niza i jedna petlja; pravilo se vidi iz samog koda", con: "Svako mesto plaća pregled svih 26 slova, i kad ih u tekstu ima samo tri",
    why: [["Prednost", "Najmanje stvari koje mogu da pođu po zlu, i lako se menja pravilo izbora."], ["Mana", "U merenju je najsporije na svakom tekstu."]],
    frames({ s, k }) {
      const f = [], n = s.length, { steps, out } = greedy(s, k), start = steps[0].before;
      f.push({ a: [], p: start, at: 0, note: "ništa nije upisano", hl: ["let mut free_at = [0_usize; 26];"], say: `Za svako slovo se pamte dva broja: koliko ga je ostalo, i prvo mesto na kome sme. Na početku smeju sva, od mesta 0.` });
      for (const x of steps) {
        const can = x.before.filter((y) => y.n > 0 && y.free <= x.i), wait = x.before.filter((y) => y.n > 0 && y.free > x.i);
        if (x.stuck) {
          f.push({ a: out, p: x.before, at: x.i, stuck: true, note: `mesto ${x.i}: niko ne sme`, hl: [PICK], say: `Na mestu ${x.i} nijedno preostalo slovo ne sme: ${and(wait.map((y) => `„${y.c}“ tek od mesta ${y.free}`))}. Pošto je do sada uvek uzimano najbolje, ni drugačiji izbor ne bi pomogao.` });
          f.push({ a: out, p: x.before, at: x.i, stuck: true, done: true, answer: "", note: "odgovor je prazan tekst", hl: ["return String::new();"], say: `Vraća se prazan tekst. Već upisanih ${x.i} ${plural(x.i, "slovo se odbacuje", "slova se odbacuju", "slova se odbacuje")}.` });
          return f;
        }
        const pick = x.before.find((y) => y.c === x.c), tie = can.filter((y) => y.n === pick.n), more = wait.filter((y) => y.n > pick.n);
        f.push({ a: out.slice(0, x.i + 1), p: x.after, at: x.i, c: x.c, note: `mesto ${x.i}: „${x.c}“`, hl: [PICK, "free_at[c] = i + k;"], say: x.i === 0 ? `${tie.length > 1 ? `Najviše je ostalo slova ${and(tie.map((y) => `„${y.c}“`))}, jednako. Svako od njih je dobar izbor, a ${code("max_by_key")} uzima poslednje.` : `Najviše ima „${x.c}“, pa ide prvo.`} Sledeći put „${x.c}“ sme od mesta 0 + ${k} = ${k}.` : more.length ? `${and(more.map((y) => `„${y.c}“`))} ima više, ali još ne sme. Od slobodnih je najbolje „${x.c}“.` : `Mesto ${x.i}: „${x.c}“, ${pick.n === 1 ? "poslednje takvo" : `preostalih pre upisa: ${pick.n}`}.${can.length === 1 && x.before.filter((y) => y.n).length > 1 ? " Jedino ono sme." : ""}` });
      }
      f.push({ a: out, p: steps.at(-1).after, at: n, done: true, answer: out.join(""), note: "gotovo", hl: ["pub fn rearrange_string"], say: `Odgovor je <b>${out.join("")}</b>. Za ${n} mesta je pregledano ${n} · 26 = ${n * 26} brojača, iako su u tekstu samo ${start.length} ${plural(start.length, "različito slovo", "različita slova", "različitih slova")}.` });
      return f;
    },
    draw: (f, { s, k }) => [...row("a", 90, "answer", Array.from({ length: s.length }, (_, i) => f.a[i]), (i) => (f.done && !f.stuck ? "found" : f.stuck ? "seen" : i === f.at ? "active" : "seen")),
      ...[...s].map((_, i) => label("i" + i, mid(X(i)), 144, i, { anchor: "middle", size: 11 })), ...arcs(86, Array.from({ length: s.length }, (_, i) => f.a[i]), k, X, f.done ? null : f.c ?? " "),
      ...table(182, f.p, (x) => (x.c === f.c ? "active" : x.n === 0 ? "dim" : f.done ? "seen" : x.free > (f.stuck ? f.at : f.at + (f.c ? 1 : 0)) ? "compare" : "idle"), [["slovo", (x) => x.c], ["ostalo", (x) => x.n], ["sme od mesta", (x) => x.free]]), strong(362, f.note)],
    article: [
      ["Ideja", `<p>Slovo kog je ostalo najviše najteže će naći dovoljno razmaknutih mesta, pa mu se daje prednost čim sme. To je ${concept("pohlepni-izbor", "pohlepni izbor")}: odluka se više ne menja.</p>`],
      ["Zašto je pohlepni izbor bezbedan", `
        <p>Neka na nekom mestu smeju „x“ i „y“, a „x“ je ostalo bar koliko i „y“. Pretpostavi da postoji ispravan nastavak koji počinje sa „y“. Treba pokazati da postoji i onaj koji počinje sa „x“.</p>
        <p>U tom nastavku čitaj samo slova „x“ i „y“ i broj koliko je kog prošlo. Prvo vodi „y“, a „x“ ga na kraju bar stigne, pa se brojevi u nekom trenutku izjednače, i to baš na nekom „x“. Uzmi prvo izjednačenje posle kog ne sledi „y“: ili sledi „x“, ili nema više nijednog. Do tog mesta zameni svako „x“ sa „y“ i obrnuto.</p>
        <ul><li>Broj slova je ostao isti, jer ih je do tog mesta bilo jednako.</li>
        <li>Unutar zamenjenog dela razmaci su isti, samo pod drugim imenom.</li>
        <li>Na granici je sledeće slovo „x“. Poslednje „x“ pre njega je sada na mestu nekadašnjeg „y“, dakle još <b>dalje</b>. Prvo „y“ posle granice dolazi iza tog „x“, a ono je bilo bar k mesta iza granice.</li></ul>
        <p>Takvo izjednačenje postoji. Kad bi posle svakog sledilo „y“, na kraju bi „y“ bilo više nego „x“.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 26)</b>. Broj 26 je stalan, pa je po dužini teksta linearno, ali se on ipak plati za svako mesto: 300.000 slova je skoro osam miliona pregleda. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Zamka: zaustavljanje", `<p>Kad nijedno slovo ne sme, raspored ne postoji i odmah se vraća prazan tekst. Preskočiti mesto nije dozvoljeno, jer odgovor mora da ima tačno ista slova i nijednu prazninu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("let-else", "let … else")} iz ${code("Option")} uzme slovo, ili izađe iz funkcije.</li>
        <li>${concept("max-by-key", "max_by_key")} od više jednakih vraća <b>poslednji</b>. Odgovor bi bio ispravan i sa prvim.</li>
        <li>Za k = 0 je ${code("free_at[c] = i")}, pa slovo sme odmah. Poseban slučaj nije potreban.</li></ul>`],
    ],
  };

  // ---------- 2. gomila i red ----------
  const above = (x, y) => x.n > y.n || (x.n === y.n && x.c > y.c);
  const push = (h, x) => { h.push(x); for (let i = h.length - 1; i && above(h[i], h[(i - 1) >> 1]); i = (i - 1) >> 1) [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]; };
  const pop = (h) => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; for (let i = 0, c; (c = 2 * i + 1) < h.length; i = c) { if (c + 1 < h.length && above(h[c + 1], h[c])) c++; if (!above(h[c], h[i])) break; [h[i], h[c]] = [h[c], h[i]]; } } return top; };
  const asTree = (h, i = 0) => (i < h.length ? { id: h[i].c, val: `${h[i].n}×${h[i].c}`, left: asTree(h, 2 * i + 1), right: asTree(h, 2 * i + 2) } : null);
  const heapScene = {
    id: "gomila", tab: "2. Gomila i red", name: "Gomila i red čekanja", file: "heap_queue", technique: ["Greedy", "Task scheduling", "Counting"], title: "Ko sme je u gomili, ko čeka je u redu", height: 480,
    time: "O(n log σ)", space: "O(σ)",
    lead: "Isto pravilo izbora. Slova koja smeju stoje u gomili, sa najčešćim na vrhu. Upisano slovo ide u red, i odatle se vraća tačno k koraka kasnije.",
    pro: "Radi za bilo koliko različitih poslova, i kad stižu usput; ne mora ništa da zna unapred", con: "Gomila se popravlja pri svakom koraku, a to je sporije od računanja mesta",
    why: [["Prednost", "Opšti oblik za pravi raspoređivač: ključevi mogu da budu bilo šta."], ["Mana", "Sa samo 26 slova gomila je mala, pa je dobitak prema prvom rešenju skroman."]],
    frames({ s, k }) {
      const f = [], n = s.length, h = [], q = [], out = [];
      const snap = (o) => f.push({ a: [...out], h: h.map((x) => ({ ...x })), q: q.map((x) => ({ ...x })), ...o });
      if (k <= 1) {
        snap({ note: `k = ${k}`, hl: ["if k <= 1 {"], say: `Kad je k = ${k}, susedna slova smeju da budu ista. Ni gomila ni red nisu potrebni.` });
        out.push(...s);
        snap({ done: true, answer: s, note: "ulaz je i odgovor", hl: ["return s;"], say: `Vraća se sam ulaz: <b>${s}</b>. Ovo je i zaštita za k = 0. Tada bi uslov „red ima k članova“ bio ispunjen samo dok je red prazan, dakle nikad posle upisa.` });
        return f;
      }
      counted(s).forEach((x) => push(h, { ...x }));
      snap({ note: `slobodnih slova: ${h.length}`, hl: ["let mut free: BinaryHeap<(u32, u8)> = (b'a'..=b'z')"], say: `U gomili su sva slova, a na vrhu je ono kog ima najviše: „${h[0].c}“, ${puta(h[0].n)}. U čvoru piše „koliko × koje slovo“.` });
      let told = false, spent = false;
      while (h.length) {
        const x = pop(h);
        out.push(x.c); x.n--; q.push(x);
        const i = out.length - 1, full = q.length === k;
        const base = `„${x.c}“ sa vrha ide na mesto ${i}${x.n ? `, i ostaje ga još ${x.n}` : ", i više ga nema"}.`;
        if (full && !told) {
          snap({ c: x.c, note: `u redu: ${q.length} od ${k}`, hl: ["waiting.push_back((left - 1, letter));"], say: `${base} Red je prvi put dostigao dužinu k = ${k}.` });
          const b = q.shift(); if (b.n) push(h, b);
          snap({ back: b.c, note: `„${b.c}“ ${b.n ? "ponovo sme" : "je potrošeno"}`, hl: ["let back = waiting.pop_front().unwrap();"], say: `Prvo u redu, „${b.c}“, upisano je na mesto ${i - k + 1}. Sledeće mesto je ${i + 1}, tačno ${k} dalje, ${b.n ? "pa se vraća u gomilu" : "pa bi smelo, ali ga više nema i ne vraća se"}.` });
          told = true;
        } else {
          let b = null;
          if (full) { b = q.shift(); if (b.n) push(h, b); }
          const zero = !x.n && !spent; if (zero) spent = true;
          snap({ c: x.c, back: b?.n ? b.c : null, note: `mesto ${i}: „${x.c}“`, hl: full ? ["waiting.push_back((left - 1, letter));", "let back = waiting.pop_front().unwrap();"] : ["waiting.push_back((left - 1, letter));"], say: `${base}${b ? (b.n ? ` Iz reda se vraća „${b.c}“.` : ` Iz reda izlazi „${b.c}“, ali ga više nema, pa se ne vraća.`) : i === 0 ? " Odlazi u red, jer neko vreme ne sme." : ""}${zero && q.some((y) => y.c === x.c) ? " I potrošeno slovo stoji u redu: dužina reda meri <b>korake</b>, a ne preostala slova." : ""}` });
        }
      }
      const ok = out.length === n, stuck = q.filter((x) => x.n);
      snap({ done: true, stuck: !ok, answer: ok ? out.join("") : "", note: ok ? "gotovo" : `upisano ${out.length} od ${n}`, hl: ["if answer.len() == s.len() {"], say: ok ? `Gomila je prazna i sva slova su upisana: <b>${out.join("")}</b>.` : `Gomila je prazna, a u redu još čeka ${and(stuck.map((x) => `„${x.c}“ (${x.n})`))}. Upisano je ${out.length} od ${n}, pa je odgovor <b>prazan tekst</b>.` });
      return f;
    },
    draw(f, { s, k }) {
      const full = Array.from({ length: s.length }, (_, i) => f.a[i]), last = f.a.length - 1;
      return [...row("a", 90, "answer", full, (i) => (f.done && !f.stuck ? "found" : i === last && f.c ? "active" : "seen")), ...[...s].map((_, i) => label("i" + i, mid(X(i)), 144, i, { anchor: "middle", size: 11 })), ...arcs(86, full, k, X, f.done ? null : f.c ?? " "),
        label("hl", 16, 188, "gomila: smeju"), ...LC.tree.marks(asTree(f.h), { key: "h", x: W / 2, y: 200, dy: 58, dx: 62, size: 44, look: (n) => ({ size: 14, state: n.id === f.back ? "active" : n.id === f.h[0].c ? "compare" : "idle" }) }),
        ...(f.h.length ? [] : [label("he", W / 2, 206, "prazna", { anchor: "middle" })]),
        label("ql", 16, 396, "red: čekaju"), ...f.q.map((x, i) => mark.cell("q" + x.c, X(i) + 6 + i * 14, 372, 56, 36, `${x.n}×${x.c}`, { size: 15, state: x.n ? "seen" : "dim" })), ...(f.q.length ? [] : [label("qe", LX + 6, 396, "prazan")]), strong(456, f.note)];
    },
    article: [
      ["Ideja", `<p>Prvo rešenje u svakom koraku iznova pita svako slovo da li sme i koliko ga ima. Ovde su ta dva pitanja razdvojena. ${concept("binaryheap", "Gomila")} odmah daje najčešće od onih koja smeju, a ${concept("red", "red")} pamti ko čeka. Isto pravilo izbora znači i isti dokaz.</p>`],
      ["Zašto je dovoljan običan red", `<p>Svako slovo čeka isto dugo. Ko je ranije ušao, ranije i izlazi, pa ne treba pamtiti „sme od mesta“. U svakom koraku uđe tačno jedno slovo i, kad je red pun, izađe tačno jedno. Zato je prvo u redu uvek ono upisano pre k − 1 koraka. Kad bi pauze bile različite, trebala bi još jedna gomila, uređena po vremenu.</p>`],
      ["Zašto i potrošeno slovo ide u red", `<p>Red je ovde sat. Kad se slovo bez preostalih primeraka ne bi stavilo u red, on bi posle toga bio kraći za jedan, i svako sledeće slovo bi se vratilo korak kasnije nego što sme. Ponekad bi se gomila zbog toga ispraznila i program bi javio da raspored ne postoji.</p>`],
      ["Složenost", `<p>Neka je σ broj različitih slova, najviše 26. <b>Vreme, O(n log σ)</b>: po korak najviše jedno skidanje sa gomile i jedno vraćanje. <b>Memorija, O(σ)</b> pored odgovora. Red nikad nije duži od broja različitih slova, ma koliko bilo k, jer nijedno slovo nije u njemu dvaput.</p>`],
      ["Veza sa kliznim prozorom", `<p>Red drži tačno ona slova koja su upisana na poslednjih k − 1 mesta. To je ${concept("klizni-prozor", "klizni prozor")} nad odgovorom koji se tek pravi: ko je u prozoru, ne sme. I u zadatku ${problem("0239", "sliding_window_maximum", "monotoni", "Sliding Window Maximum")} red izbacuje onoga ko je izašao iz prozora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Član gomile je torka ${code("(koliko, slovo)")}. Torke se porede redom, pa odlučuje broj, a slovo samo kad je nerešeno.</li>
        <li>${code("while let Some(…) = free.pop()")} radi dok ima ko sme. Vidi ${concept("while-let", "while let")}.</li>
        <li>${concept("vecdeque", "VecDeque")} dodaje na kraj i skida sa početka za O(1). Kod ${code("Vec")} bi skidanje prvog pomeralo sve ostale.</li></ul>`],
    ],
  };

  // ---------- 3. blokovi ----------
  const blocksScene = {
    id: "blokovi", tab: "3. Blokovi", name: "Blokovi po najčešćem slovu", file: "blocks", best: true, technique: ["Greedy", "Task scheduling", "Counting"], title: "Izračunaj mesto, umesto da ga biraš", height: 390,
    time: "O(n)", space: "O(1)",
    lead: "Najčešća slova otvaraju blokove. Ostala se dele po blokovima ukrug, jedno po jedno. Da li raspored postoji zna se pre prvog upisa.",
    pro: "Svako slovo se upiše jednom, na izračunato mesto; u merenju najbrže na svakom tekstu", con: "Svi brojevi pojavljivanja moraju da budu poznati unapred",
    why: [["Zašto je izabrano", "Linearno bez činioca 26 ili log 26, i višestruko najbrže."], ["Ključ", "Bitna su samo slova kojih ima najviše i ona kojih je za jedno manje. Sva ostala idu bilo kojim redom."]],
    frames({ s, k }) {
      const f = [], n = s.length, { p, most, tops, need, ok } = facts(s, k), blocks = most - 1, plain = () => ({ size: n, longer: 0, blocks: 0 });
      const names = and(tops.map((x) => `„${x.c}“`));
      f.push({ a: [], ...plain(), p, tops: true, note: `najviše: ${most}, takvih slova: ${tops.length}`, hl: ["let most = count.into_iter().max().unwrap_or(0);", "let tops = count.iter().filter(|&&times| times == most).count();"], say: `Posle brojanja se zna da se neko slovo javlja najviše ${puta(most)}, i da ${plural(tops.length, "je takvih", "su takva", "je takvih")} ${tops.length}: ${names}.` });
      if (most <= 1 || k <= 1) {
        f.push({ a: [...s], ...plain(), p, tops: true, done: true, answer: s, note: "ulaz je i odgovor", hl: ["if most <= 1 || k <= 1 {"], say: `${k <= 1 ? `Za k = ${k} susedna slova smeju da budu ista.` : "Nijedno slovo se ne ponavlja."} Vraća se sam ulaz: <b>${s}</b>. ${most <= 1 ? "Bez ove provere bi se dole delilo sa brojem blokova, a on je 0." : "Ništa nije moralo da se premešta."}` });
        return f;
      }
      if (!ok) {
        f.push({ a: [], ...plain(), p, tops: true, bad: true, note: `${blocks} · ${k} + ${tops.length} = ${need} > ${n}`, hl: ["if blocks * k + tops > n {"], say: `Blokova je ${blocks}, svaki mora da ima bar ${k} mesta, a rep još ${tops.length}. To je ${need}, a tekst ima ${n}.` });
        f.push({ a: [], ...plain(), p, bad: true, done: true, answer: "", note: "odgovor je prazan tekst", hl: ["return String::new();"], say: `Vraća se <b>prazan tekst</b>, bez ijednog upisa. Ostala dva rešenja to saznaju tek kad zapnu.` });
        return f;
      }
      const size = Math.floor((n - tops.length) / blocks), longer = (n - tops.length) % blocks, shape = { size, longer, blocks };
      f.push({ a: [], ...shape, p, tops: true, note: `${need} ≤ ${n}: raspored postoji`, hl: ["if blocks * k + tops > n {", "let (size, longer) = ((n - tops) / blocks, (n - tops) % blocks);"], say: `Rep od ${tops.length} ${plural(tops.length, "mesta", "mesta", "mesta")} ostaje za najčešća slova. Preostalih ${n - tops.length} se deli na ${blocks} ${plural(blocks, "blok", "bloka", "blokova")} po ${size}${longer ? `, a ${longer === 1 ? "prvi dobija" : `prvih ${longer} dobija`} još jedno mesto` : ""}. Pošto je uslov ispunjen, nijedan blok nije kraći od k = ${k}.` });
      const a = [], start = (b) => b * size + Math.min(b, longer);
      let block = 0, offset = 0, wrapped = false;
      const PUT = "answer[start + offset] = letter;", MOVE = "start += size + usize::from(block < longer);", BACK = "if block == end {";
      for (const miss of [0, 1, 2]) p.filter((x) => Math.min(most - x.n, 2) === miss).forEach((x, order) => {
        for (let t = 0; t < x.n; t++) {
          const b = block, at = start(b) + offset, was = offset;
          a[at] = x.c;
          const end = blocks + (miss === 0 ? 1 : 0), turn = ++block === end;
          if (turn) { block = 0; offset++; }
          let say = `„${x.c}“ ide u ${b === blocks ? "rep" : `blok ${b}`}, na mesto ${at}.`;
          if (t === 0 && miss === 0 && order === 0) say = `Prvo najčešća slova. „${x.c}“ zauzima prvo mesto bloka 0, pa isto mesto u svakom sledećem.`;
          else if (t === 0 && miss === 1 && order === 0) say = `Zatim ${plural(x.n, "slovo koje se javlja", "slova koja se javljaju", "slova koja se javljaju")} ${puta(x.n)}, za jedno manje. Takvo slovo ide u <b>svaki</b> blok, i zato mora da počne od bloka 0: „${x.c}“ na mesto ${at}.`;
          else if (t === 0 && miss === 2 && order === 0) say = `Ostala slova nastavljaju tamo gde se stalo, i njihov redosled više nije važan. „${x.c}“ ide u blok ${b}, na mesto ${at}.`;
          else if (b === blocks) say = `Poslednje „${x.c}“ ide u rep, na mesto ${at}. Rep primaju samo najčešća slova.`;
          else if (miss === 2 && t > 0 && b === 0 && !wrapped) { wrapped = true; say = `„${x.c}“ se vraća na blok 0, mesto ${at}. Razmak ostaje dovoljan, jer ga bar jedan blok između ova dva preskače.`; }
          f.push({ a: [...a], ...shape, p, c: x.c, at, note: b === blocks ? `rep, mesto ${was} u njemu` : `blok ${b}, mesto ${was} u njemu`, hl: turn ? [PUT, BACK] : [PUT, MOVE], say });
        }
      });
      f.push({ a: [...a], ...shape, p, done: true, answer: a.join(""), note: "gotovo", hl: ["String::from_utf8(answer).unwrap()"], say: `Sva mesta su popunjena, svako tačno jednom: <b>${a.join("")}</b>. Uz to nijedno slovo nije biralo mesto, niti je iko čekao.` });
      return f;
    },
    draw(f, { s, k }) {
      const n = s.length, start = (b) => b * f.size + Math.min(b, f.longer), of = (i) => { let b = 0; while (b < f.blocks && i >= start(b + 1)) b++; return b; };
      const cw = f.blocks > 5 ? 43 : 48, gap = f.blocks ? 12 : 0, w = cw - 6, x = (i) => 90 + i * cw + of(i) * Math.min(gap, 60 / Math.max(1, f.blocks)), full = Array.from({ length: n }, (_, i) => f.a[i]);
      const names = f.blocks ? Array.from({ length: f.blocks + 1 }, (_, b) => label("b" + b, x(start(b)), 164, b === f.blocks ? "rep" : f.blocks > 5 ? b : `blok ${b}`, { size: 12 })) : [];
      const shift = (CW - 6 - w) / 2;
      return [label("a_", 16, 114, "answer"), ...full.map((v, i) => mark.cell("a" + i, x(i), 90, w, 36, v ?? "", { size: 18, state: v == null ? "ghost" : f.done ? "found" : i === f.at ? "active" : v === f.c ? "compare" : "seen" })),
        ...full.map((_, i) => label("i" + i, x(i) + w / 2, 144, i, { anchor: "middle", size: 11 })), ...names, ...arcs(86, full, k, (i) => x(i) - shift, f.done ? null : f.c ?? " "),
        ...table(200, f.p, (y) => (f.c ? (y.c === f.c ? "active" : full.includes(y.c) ? "seen" : "idle") : f.tops && y.n === Math.max(...f.p.map((z) => z.n)) ? (f.bad ? "compare" : "active") : "idle"), [["slovo", (y) => y.c], ["koliko ga ima", (y) => y.n]]), strong(340, f.note)];
    },
    article: [
      ["Ideja", `<p>Prva dva rešenja mesto po mesto pitaju „ko sme ovde“. Ovo pita obrnuto: „gde ide ovo slovo“. Najčešće slovo se javlja m puta i deli tekst na m − 1 blokova i rep. Ako svako slovo u svaki blok uđe najviše jednom, i to uvek na isto mesto u bloku, razmak između dva ista je tačno dužina bloka.</p>`],
      ["Kako se deli", `
        <ol><li>Slova koja se javljaju m puta idu redom na prva mesta svih blokova i repa.</li>
        <li>Slova koja se javljaju m − 1 put idu u svaki blok po jedno, od bloka 0.</li>
        <li>Sva ostala nastavljaju ukrug tamo gde se stalo: blok po blok, a posle poslednjeg opet prvi, jedno mesto dalje. To je ${concept("kruzni-raspored", "kružni raspored")}.</li></ol>`],
      ["Zašto je svaki blok dovoljno dug", `<p>Kad se odbije rep od c mesta, ostaje n − c, i to se na m − 1 blokova deli što ravnomernije. Uslov (m − 1) · k + c ≤ n kaže baš da je n − c ≥ (m − 1) · k, pa svaki blok ima bar k mesta. Time je dokazano i da je uslov <b>dovoljan</b>: kad važi, ovaj postupak uvek uspe.</p>`],
      ["Zašto je razmak uvek bar k", `
        <ul><li><b>Isto mesto u susednim blokovima.</b> Razmak je dužina prvog od njih, dakle bar k.</li>
        <li><b>Slovo koje pređe sa poslednjeg bloka na prvi.</b> Ono se tada pomeri za jedno mesto dalje. U tekstu mu je pojavljivanje u ranijem bloku na mestu za jedan većem, pa je razmak za jedan manji od puta između blokova. Ali takvo slovo se javlja najviše m − 2 puta. Između dela posle prelaska i dela pre njega zato ostaje bar jedan blok bez njega, i razmak je bar 2k − 1.</li></ul>
        <p>Druga tačka objašnjava redosled deljenja. Da slovo sa m − 1 pojavljivanja počne od sredine, prešlo bi u krug, a slobodnog bloka ne bi bilo. Razmak bi mogao da bude k − 1. Slova sa m − 2 i manje pojavljivanja taj problem nemaju, pa <b>uređivanje svih po učestalosti nije potrebno</b>.</p>`],
      ["Zamka: korak k umesto blokova", `<p>Privlačno je pisati na mesta 0, k, 2k…, pa 1, k + 1, 2k + 1…, redom od najčešćeg. Za k = 2 to radi. Za veće k ne: slovo koje popuni ostatak jedne kolone i pređe u sledeću može da se nađe na razmaku k − 1. Za ${code("aabbccd")} i k = 3 se dobije ${code("abcacdb")}, gde su dva „c“ na razmaku 2. Raspored ipak postoji: ${code("abcdabc")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz za brojanje i po jedan upis za svako slovo. <b>Memorija, O(1)</b> pored odgovora. Kad raspored ne postoji, posle brojanja nema više posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(most - times).min(2)")} svrstava slovo u jednu od tri grupe: najčešće, za jedno manje, ostalo.</li>
        <li>${code("usize::from(block < longer)")} je 1 za duže blokove, a 0 za ostale.</li>
        <li>${concept("from-utf8", "String::from_utf8")} proverava da su bajtovi ispravan tekst i ne kopira ih. Ovde su sva slova iz engleske abecede, pa provera uvek prođe.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 358, title: "Rearrange String k Distance Apart", difficulty: "Teško", url: "https://leetcode.com/problems/rearrange-string-k-distance-apart/",
    meta: {
      date: "2026-12-29",
      card: "razmak-istih-poslova",
      summary: "Premesti slova tako da su dva ista bar k mesta jedno od drugog, ili utvrdi da to ne može.",
      topics: ["Hash table", "Sorting", "Strings"],
      techniques: ["Counting", "Greedy", "Task scheduling"],
      structures: ["Array", "BinaryHeap", "String", "VecDeque"],
      rust: ["BinaryHeap", "let else", "max_by_key", "String::from_utf8", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Po abecedi zapne", values: { s: "acdbcdbcd", k: "3" } },
        { label: "LeetCode 1", values: { s: "aabbcc", k: "3" } },
        { label: "LeetCode 2: ne može", values: { s: "aaabc", k: "3" } },
        { label: "LeetCode 3", values: { s: "aaadbbcc", k: "2" } },
        { label: "k = 0", values: { s: "aab", k: "0" } },
        { label: "Prelazak u krug", values: { s: "aaaabbccddee", k: "3" } },
        { label: "Nedostaje jedno mesto", values: { s: "aaabbbcc", k: "4" } },
      ],
      parse(q) {
        const s = q.s.trim().toLowerCase(), k = +q.k;
        if (!/^[a-z]+$/.test(s) || s.length > MAX_N) throw new Error(`s: za prikaz treba od 1 do ${MAX_N} slova engleske abecede.`);
        if (new Set(s).size > MAX_D) throw new Error(`s: za prikaz sme da bude najviše ${MAX_D} različitih slova.`);
        if (!/^\d{1,2}$/.test(q.k.trim()) || k > s.length) throw new Error(`k: ceo broj od 0 do ${s.length}, koliko ima slova.`);
        return { s, k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), kinds = 1 + r(MAX_D), s = Array.from({ length: n }, () => "abcdef"[Math.min(r(kinds), r(kinds))]).join("");
        const { most, tops } = facts(s, 1), limit = most === 1 ? n : Math.floor((n - tops.length) / (most - 1));
        return { s, k: Math.min(n, [r(n + 1), limit, limit + 1, limit][r(4)]) };
      },
      /** Nezavisno od scena: razmaci i slova se provere, a „ne može“ se potvrdi isprobavanjem svih redosleda. */
      valid({ s, k }, ans) {
        if (ans !== "") return [...ans].sort().join("") === [...s].sort().join("") && [...ans].every((c, i) => { const j = i ? ans.lastIndexOf(c, i - 1) : -1; return j < 0 || i - j >= k; });
        const dead = new Set(), left = Object.fromEntries(counted(s).map((x) => [x.c, x.n]));
        const search = (out) => {
          if (out.length === s.length) return true;
          const recent = k > 1 ? out.slice(-(k - 1)) : "", key = `${Object.values(left)}|${recent}`;
          if (dead.has(key)) return false;
          for (const c of Object.keys(left)) if (left[c] && !recent.includes(c)) { left[c]--; const ok = search(out + c); left[c]++; if (ok) return true; }
          dead.add(key);
          return false;
        };
        return !search("");
      },
    },
    scenes: [task, best, heapScene, blocksScene],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["even", "26 slova, najveće moguće k"], ["few", "4 slova, najveće moguće k"], ["heavy", "pola teksta je isto slovo"], ["fail", "raspored ne postoji"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Kod prva dva ulaza je k najveće za koje raspored postoji, kod trećeg 2, a kod četvrtog za jedan veće od mogućeg. U vreme ulazi i oslobađanje memorije.",
      verdictTitle: "Izabrano: blokovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, e = at("even", N), h = at("heavy", N), z = at("fail", N), ten = at("few", 10);
        const names = { best_letter: "najbolje slovo", heap_queue: "gomila i red" }, kinds = { even: "26 slova", few: "4 slova", heavy: "pola istih", fail: "ne postoji" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((f) => r[f] < r.blocks * 0.97).map((f) => `${names[f]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[f])} prema ${t(r.blocks)}`)));
        return `<p>O(n) bez skrivenog činioca, i odgovor „ne može“ pre prvog upisa. Tekst od ${num(N)} slova rasporedi za ${t(e.blocks)}.</p>
        <ul><li><b>Zašto ne najbolje slovo:</b> ${t(e.best_letter)} za isti tekst, ${x(e.best_letter, e.blocks)} puta duže, jer za svako mesto pregleda 26 brojača.</li>
        <li><b>Zašto ne gomila i red:</b> ${t(e.heap_queue)}, ${x(e.heap_queue, e.blocks)} puta duže. Kad je pola teksta isto slovo, odnos je ${x(h.heap_queue, h.blocks)}.</li>
        <li><b>Kad raspored ne postoji:</b> ${t(z.blocks)} prema ${t(z.heap_queue)} i ${t(z.best_letter)}. Blokovi stanu posle brojanja, a ostala dva popune veći deo teksta pre nego što zapnu.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : `ni na jednoj merenoj veličini. Najmanja prednost je na kratkom tekstu: za deset slova ${t(ten.blocks)} prema ${t(ten.heap_queue)}.`} Gubi po nameni: kad poslovi stižu usput, brojevi pojavljivanja se ne znaju, i tada ostaje samo gomila sa redom.</li></ul>`;
      },
      article: [
        ["Tri načina da se poštuje isti razmak", `
          <table><thead><tr><th>rešenje</th><th>šta se pita</th><th>ko pamti čekanje</th><th>kad se zna da ne može</th></tr></thead><tbody>
          <tr><td>najbolje slovo</td><td>ko sme na ovo mesto</td><td>broj „sme od mesta“</td><td>kad niko ne sme</td></tr>
          <tr><td>gomila i red</td><td>ko je na vrhu</td><td>red dužine k</td><td>kad se gomila isprazni</td></tr>
          <tr><td>blokovi</td><td>gde ide ovo slovo</td><td>niko, sledi iz računa</td><td>odmah posle brojanja</td></tr></tbody></table>`],
        ["Kada koje", `
          <ul><li><b>Ceo spisak je poznat:</b> blokovi. Ista ideja radi i za ključeve koji nisu slova, uz mapu za brojanje.</li>
          <li><b>Poslovi stižu usput, ili se razmak meri vremenom:</b> gomila i red.</li>
          <li><b>Razmak je drugačiji za svaki posao:</b> dve gomile, jedna po važnosti, druga po trenutku kad posao opet sme.</li>
          <li><b>Pauze su dozvoljene:</b> pita se samo najmanje trajanje, a to je veći od brojeva n i (m − 1) · k + c. Ništa ne mora ni da se raspoređuje.</li></ul>`],
        ["Isti deo posla u drugim zadacima", `<p>Prvi korak je svuda isti: prebroj, pa gledaj samo brojeve. U zadatku ${problem("0347", "top_k_frequent_elements", "dvostruko_brojanje", "Top K Frequent Elements")} posle toga treba granica među brojevima, a ovde samo najveći i koliko ih je takvih. Ni tamo ni ovde nije potrebno sve urediti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isprobavanje redosleda.</b> Vraćanje unazad radi za desetak slova. U testovima služi kao provera da „ne može“ zaista znači da ne može.</li>
          <li><b>Gomila sa partijama od k.</b> U svakom krugu se skine k najčešćih, pa se svi vrate. Isto pravilo kao gomila sa redom, samo se poslednja nepotpuna partija obrađuje posebno.</li>
          <li><b>Blokovi sa potpunim uređivanjem po učestalosti.</b> Isti raspored i isti dokaz, uz uređivanje 26 brojeva koje, kako je pokazano, nije potrebno.</li></ul>`],
      ],
    },
  });
})();
