// Maximum Product of Word Lengths: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const MAX_N = 7, MAX_L = 10, ABC = "abcdefghijklmnopqrstuvwxyz";

  // ---------- račun ----------
  const letters = (w) => [...new Set(w)].sort();
  const common = (p, q) => letters(p).filter((c) => q.includes(c));
  const pairs = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n - i - 1 }, (_, k) => [i, i + 1 + k])).flat();
  /** Najbolji par, ili null. */
  const bestPair = (words) => pairs(words.length).filter(([i, j]) => !common(words[i], words[j]).length).sort((p, q) => words[q[0]].length * words[q[1]].length - words[p[0]].length * words[p[1]].length)[0] ?? null;
  const shared = (c) => `${c.length > 1 ? "Zajednička slova su" : "Zajedničko slovo je"} ${b(list(c))}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Sve reči u jednom redu; ispod svake je dužina. */
  const chips = (words, y, look) => { const w = 100, x0 = (W - words.length * w) / 2; return words.flatMap((t, i) => [mark.cell("w" + i, x0 + i * w, y, w - 8, 34, t, { size: 14, state: look(i) }), label("wl" + i, x0 + i * w + (w - 8) / 2, y + 50, t.length, { anchor: "middle", size: 12 })]); };
  /** Reč razvučena u slova, sa imenom levo. */
  const spread = (key, y, name, w, look) => [label(key + "_n", 120, y + 26, name, { anchor: "end" }), ...[...w].map((c, i) => mark.cell(key + i, 140 + i * 46, y, 42, 40, c, { size: 19, state: look(c, i) }))];
  const RY = 48, RH = 33, SX = 196, SW = 21;
  /** Reč kao red: tekst, dužina i 26 polja azbuke. `look(i)` je stanje reči, `on(c, i)` stanje njenog slova. */
  const rows = (words, ids, ready, look, on) => [label("h1", 12, RY - 12, "reč"), label("h2", 128, RY - 12, "dužina"), label("h3", SX, RY - 12, "skup slova, po jedan bit za svako"), ...words.flatMap((w, r) => {
    const y = RY + r * RH, k = ids[r], state = look(r);
    return [mark.cell("w" + k, 12, y, 108, 27, w, { size: 14, state }), mark.text("l" + k, 150, y + 19, w.length, { anchor: "middle", size: 15, state: state === "dim" ? "dim" : undefined }),
      ...(ready(r) ? [...ABC].map((c, x) => mark.cell(`b${k}_${c}`, SX + x * SW, y + 2, SW - 2, 23, w.includes(c) ? c : "", { size: 12, state: state === "dim" ? "dim" : w.includes(c) ? on(c, r) : "ghost" })) : [])];
  })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve dugačke reči bez zajedničkog slova", height: 290,
    lead: "Traže se dve reči koje <b>nemaju nijedno zajedničko slovo</b>, a proizvod njihovih dužina je najveći. Ako takvog para nema, odgovor je 0.",
    frames({ words }) {
      const f = [], best = bestPair(words), byLen = words.map((_, i) => i).sort((p, q) => words[q].length - words[p].length || p - q), [p, q] = [byLen[0], byLen[1]].sort((x, y) => x - y);
      const c = common(words[p], words[q]), product = best ? words[best[0]].length * words[best[1]].length : 0;
      f.push({ say: `Reči ima ${words.length}, a ispod svake je njena dužina. Parova je ${words.length} · ${words.length - 1} / 2 = ${pairs(words.length).length}. Vrede samo oni bez ijednog zajedničkog slova.` });
      f.push({ pair: [p, q], say: `Dve najduže reči su prvi kandidat: ${b(words[p])} i ${b(words[q])}. ${c.length ? `${shared(c)}, pa par ne vredi, ma koliko bile dugačke.` : `Nemaju zajedničko slovo, pa bolji par ne može da postoji: ${words[p].length} · ${words[q].length} = ${words[p].length * words[q].length}.`}` });
      const small = pairs(words.length).find(([i, j]) => !common(words[i], words[j]).length && words[i].length * words[j].length < product);
      if (c.length && small) f.push({ pair: small, say: `${b(words[small[0]])} i ${b(words[small[1]])} nemaju zajedničko slovo, pa par vredi: ${words[small[0]].length} · ${words[small[1]].length} = ${words[small[0]].length * words[small[1]].length}. Ali prvi koji vredi ne mora da bude i najbolji.` });
      if (c.length && best) f.push({ pair: best, good: true, say: `Najbolji par koji vredi je ${b(words[best[0]])} i ${b(words[best[1]])}, sa ${words[best[0]].length} · ${words[best[1]].length} = ${product}.${best.includes(byLen[0]) ? "" : ` Najduža reč, ${b(words[byLen[0]])}, nije u njemu.`}` });
      f.push({ pair: best, done: true, answer: product, say: best ? `Odgovor je ${b(product)}: vraća se samo proizvod, a ne i same reči.` : `Svaki par ima bar jedno zajedničko slovo, pa je odgovor ${b(0)}.` });
      return f;
    },
    draw(f, { words }) {
      const m = chips(words, 30, (i) => (f.pair?.includes(i) ? (f.good || f.done ? "found" : "active") : f.pair || f.done ? "seen" : "idle"));
      if (f.pair) {
        const [p, q] = f.pair.map((i) => words[i]), c = common(p, q), look = (x) => (c.includes(x) ? "compare" : f.good || f.done ? "found" : "active");
        m.push(...spread("p", 118, "prva", p, look), ...spread("q", 178, "druga", q, look), center("c", 262, c.length ? "zajedničko slovo: par ne vredi" : f.done ? `odgovor: ${p.length * q.length}` : `${p.length} · ${q.length} = ${p.length * q.length}`));
      } else m.push(center("c", 180, f.done ? "nijedan par ne vredi: 0" : `parova: ${pairs(words.length).length}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code('["abcw", "baz", "foo", "bar", "xtfn", "abcdef"]')} odgovor je 16: ${code("abcw")} i ${code("xtfn")}, 4 · 4. Najduža reč ima 6 slova, ali sa svakom drugom deli bar jedno.</p>`],
      ["Od reči su bitne dve stvari", `
        <p>Dužina ulazi u proizvod, a <b>skup slova</b> odlučuje da li par vredi. Redosled slova i to koliko se puta ponavljaju ne utiču na uslov. Reč ${code("aaab")} i reč ${code("ba")} imaju isti skup, a različite dužine. Slova ima samo 26, pa skup staje u jedan broj; na tome počivaju drugo i treće rešenje.</p>`],
      ["Zamke", `
        <ul><li><b>Dužina nije broj različitih slova.</b> Kod ${code("aaab")} se množi sa 4, a ne sa 2.</li>
        <li><b>Najduža reč ne mora da bude u odgovoru</b>, kao ni par sa najvećim proizvodom, ako ima zajedničko slovo.</li>
        <li><b>Kad para nema, vraća se 0</b>, a ne greška ni −1.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči ima od 2 do 1.000, dakle najviše 499.500 parova.</li>
        <li>Svaka ima od 1 do 1.000 malih engleskih slova. Najveći mogući proizvod je milion, pa staje u <code>i32</code>.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Slovo po slovo", name: "Slovo po slovo", file: "letter_pairs", technique: ["Brute force"], title: "Svaki par, svako slovo sa svakim", height: 330,
    time: "O(N²)", space: "O(1)",
    lead: "Za svaki par reči se svako slovo prve traži u drugoj. Čim se neko nađe, par otpada.",
    pro: "Ne traži nikakvu pripremu ni memoriju, i radi za bilo koju azbuku", con: "Baš parovi koji vrede traže najviše posla, jer se tada porede sva slova",
    why: [["Prednost", "Direktan prevod uslova iz zadatka."], ["Mana", "Ista reč se čita iznova za svaki par u kom učestvuje."]],
    frames({ words }) {
      const f = [], done = [];
      let best = 0, count = 0, freeTold = false, hitTold = false;
      f.push({ best, count, hl: ["let mut best = 0;"], say: `Najbolji proizvod kreće od 0. To je ujedno i odgovor ako nijedan par ne bude vredeo.` });
      for (const [i, j] of pairs(words.length)) {
        const p = words[i], q = words[j], hit = [...p].findIndex((c) => q.includes(c)), steps = hit < 0 ? p.length * q.length : hit * q.length + q.indexOf(p[hit]) + 1;
        count += steps;
        const v = p.length * q.length, better = hit < 0 && v > best, old = best;
        if (better) best = v;
        let say;
        if (hit >= 0) { say = `${b(p)} i ${b(q)}: slovo ${b(p[hit])} je u obe${hitTold ? "." : `. Traženje je stalo posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}, a ostatak se ne gleda.`}`; hitTold = true; }
        else { say = `${b(p)} i ${b(q)}: ništa zajedničko. ${freeTold ? "" : `Da bi se to znalo, upoređeno je svako slovo sa svakim, ${p.length} · ${q.length} = ${v} puta. `}Proizvod je ${v}${better ? `, i to je sada najbolji.` : `, a najbolji je već ${old}.`}`; freeTold = true; }
        done.push([i, j]);
        f.push({ pair: [i, j], hit, best, better, count, hl: [hit >= 0 ? "a.bytes().any(|x| b.bytes().any(|y| x == y))" : "best = best.max(a.len() * b.len());"], say });
      }
      f.push({ best, count, done: true, answer: best, hl: ["best as i32"], say: `Pregledani su svi parovi, ${done.length}. Odgovor je ${b(best)}, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")} slova.` });
      return f;
    },
    draw(f, { words }) {
      const m = chips(words, 30, (i) => (f.pair?.includes(i) ? (f.hit >= 0 ? "active" : "found") : f.done ? "seen" : "idle"));
      if (f.pair) {
        const [p, q] = f.pair.map((i) => words[i]), c = f.hit >= 0 ? p[f.hit] : null, qi = c ? q.indexOf(c) : -1;
        m.push(...spread("p", 118, "a", p, (_, k) => (c == null ? "found" : k === f.hit ? "compare" : k < f.hit ? "seen" : "idle")), ...spread("q", 178, "b", q, (_, k) => (c == null ? "found" : k === qi ? "compare" : f.hit > 0 || k < qi ? "seen" : "idle")));
      }
      m.push(center("b", 262, `best = ${f.best}`), label("n", W / 2, 300, `poređenja slova do sada: ${f.count}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dve petlje biraju par, a druge dve traže zajedničko slovo. Par (b, a) je isti kao par (a, b), pa druga reč uvek stoji iza prve.</p>`],
      ["Zašto je tačno", `
        <p>Svaki par se pogleda jednom. Par vredi ako i samo ako nijedno slovo prve reči ne postoji u drugoj, a to je baš ono što <code>any</code> proverava. Najveći od proizvoda parova koji vrede je odgovor po definiciji.</p>`],
      ["Složenost", `
        <p>Provera jednog para je najviše |a| · |b| poređenja. Kad se to sabere po svim parovima, dobija se manje od N² / 2, gde je N ukupan broj slova u svim rečima. Zato je <b>vreme O(N²)</b>. Najgori slučaj su dugačke reči bez zajedničkih slova. Dve reči od po 1.000 slova su tada milion poređenja, i to za jedan par. <b>Memorija, O(1)</b>.</p>`],
      ["Kad je brzo, a kad nije", `
        <p>Reči koje dele česta slova otpadaju posle nekoliko poređenja. Skupi su baš parovi koji vrede: za njih nema ranijeg kraja. Kod dugačkih reči je to najveći deo vremena.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>any</code> staje na prvom <code>true</code>. Dva ugnežđena <code>any</code> zato prekidaju obe petlje bez ikakve oznake. Vidi ${concept("any-i-all", "any and all")}.</li>
        <li>Isečak <code>&amp;words[i + 1..]</code> je za poslednju reč prazan, i to nije greška. Vidi ${concept("isecak", "Slice")}.</li></ul>`],
    ],
  };

  // ---------- 2. svi parovi skupova ----------
  const sets = {
    id: "svi_parovi", tab: "2. Skupovi u bitovima", name: "Skupovi, svi parovi", file: "all_pairs", technique: ["Bitmask"], title: "Presek dva skupa je jedna operacija", height: 380,
    time: "O(N + n²)", space: "O(n)",
    lead: "Svaka reč se jednom pretvori u skup od 26 bitova. Par vredi kad je <code>set &amp; other</code> jednako nuli, pa provera više ne zavisi od dužine reči.",
    pro: "Kratko, i provera para je stalna, ma koliko reči bile dugačke", con: "Uvek prođe kroz svih n²/2 parova, i one koji očigledno ne mogu da pobede",
    why: [["Prednost", "Slova se čitaju samo jednom, a posle toga reč predstavlja jedan broj."], ["Mana", "Ne koristi dužine da izbegne posao."]],
    frames({ words }) {
      const f = [], n = words.length;
      let best = 0, bestAt = 0, seen = 0, hitTold = false, freeTold = false;
      f.push({ ready: 1, best, seen, hl: ["fold(0, |set, b| set | bit(b))"], say: `Reč ${b(words[0])} postaje skup: za svako slovo se uključi njegov bit, a je bit 0, z je bit 25. ${letters(words[0]).length === words[0].length ? `Od ${words[0].length} slova ${plural(words[0].length, "uključen je", "uključena su", "uključeno je")} ${words[0].length} ${plural(words[0].length, "bit", "bita", "bitova")}` : `Slova ima ${words[0].length}, a različitih ${letters(words[0]).length}, i toliko je bitova uključeno. Ponavljanje ne menja ništa`}.` });
      f.push({ ready: n, best, seen, hl: ["let sets: Vec<(usize, u32)> = sized.collect();"], say: "Isto i sa ostalim rečima. Dužina se pamti posebno, jer se iz skupa ne može pročitati. Same reči od sada nisu potrebne." });
      for (const [i, j] of pairs(n)) {
        const c = common(words[i], words[j]), v = words[i].length * words[j].length, better = !c.length && v > best, old = best;
        seen++;
        if (better) { best = v; bestAt = seen; }
        let say;
        if (c.length) { say = hitTold ? `${b(words[i])} i ${b(words[j])}: presek nije nula, zajedničko ${c.length > 1 ? "im je" : "je"} ${b(list(c))}.` : `${b(words[i])} i ${b(words[j])}: ${c.length > 1 ? "bitovi" : "bit"} ${b(list(c))} ${c.length > 1 ? "su uključeni" : "je uključen"} u oba skupa, pa presek nije nula. Provera je jedna operacija, ma koliko reči bile dugačke.`; hitTold = true; }
        else { say = `${b(words[i])} i ${b(words[j])}: ${freeTold ? "presek je nula" : "nijedan bit nije uključen u oba, pa je presek nula i par vredi"}. ${words[i].length} · ${words[j].length} = ${v}${better ? ", novi najbolji." : `, a najbolji je ${old}.`}`; freeTold = true; }
        f.push({ ready: n, pair: [i, j], best, better, seen, hl: [c.length ? "if set & other == 0 {" : "best = best.max(len * other_len);"], say });
      }
      f.push({ ready: n, best, seen, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je ${b(best)}, posle ${seen} ${plural(seen, "preseka", "preseka", "preseka")}. ${!best ? "Nijedan presek nije bio nula." : bestAt < seen ? "Posle najboljeg para nijedan nije doneo ništa, ali ovo rešenje to ne može unapred da zna." : "Najbolji par je bio baš poslednji."}` });
      return f;
    },
    draw(f, { words }) {
      const c = f.pair ? common(words[f.pair[0]], words[f.pair[1]]) : [], bottom = RY + words.length * RH;
      return [...rows(words, words.map((_, i) => i), (r) => r < f.ready, (r) => (f.pair ? (f.pair.includes(r) ? (c.length ? "active" : "found") : "dim") : "idle"), (x, r) => (f.pair?.includes(r) ? (c.includes(x) ? "compare" : c.length ? "active" : "found") : "seen")),
        center("p", bottom + 34, f.pair ? (c.length ? `presek: ${c.join(" ")}` : "presek je prazan") : f.done ? "gotovo" : "priprema skupova"),
        label("n", W / 2, bottom + 62, `best = ${f.best}, pregledano parova: ${f.seen} od ${pairs(words.length).length}`, { anchor: "middle", size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Provera „imaju li dve reči zajedničko slovo“ je pitanje o skupovima: da li je presek prazan. Skup od najviše 26 elemenata staje u jedan <code>u32</code>. Bit k je uključen ako reč ima k-to slovo azbuke, a presek je operacija <code>&amp;</code>. Vidi ${concept("bitmaska", "Bitmask")}.</p>`],
      ["Zašto je tačno", `
        <p>Operacija <code>&amp;</code> radi na svakom bitu posebno. Bit u rezultatu je 1 samo kad je 1 u oba broja, dakle kad oba skupa imaju to slovo. Rezultat je nula ako i samo ako takvog slova nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(N + n²)</b>: jednom se pročita svih N slova, pa se pregleda n(n − 1) / 2 parova. Za 1.000 reči je to 499.500 preseka. Kad su reči dugačke po 1.000 slova, N je milion, pa i samo čitanje slova postaje veliki deo vremena. <b>Memorija, O(n)</b>: jedan broj i jedna dužina po reči.</p>`],
      ["Kad isti broj parova traje duže", `
        <p>Uslov u petlji je grananje, a procesor unapred pogađa njegov ishod. Kad nijedan par ne vredi, pogađa uvek. Kod nasumičnih reči pogodak je neizvestan, i svaki promašaj košta desetak i više taktova. Zato isti broj parova u merenju traje nekoliko puta duže; brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tip jedinice mora da se napiše: <code>1_u32 &lt;&lt; (b - b'a')</code>. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li><code>set &amp; other == 0</code> se u Rustu čita kao <code>(set &amp; other) == 0</code>. U jezicima C i Java bez zagrada znači nešto drugo.</li>
        <li>${concept("fold", "fold")} kreće od praznog skupa, 0, i dodaje slovo po slovo.</li></ul>`],
    ],
  };

  // ---------- 3. od najduze ----------
  const longest = {
    id: "od_najduze", tab: "3. Od najduže reči", name: "Skupovi od najduže reči", file: "longest_first", best: true, technique: ["Bitmask", "Sorting", "Pruning"], title: "Stani čim proizvod ne može da poraste", height: 380,
    time: "O(N + n²)", space: "O(n)",
    lead: "Reči se prvo poređaju od najduže. Tada je za svaku reč prva odgovarajuća ujedno i najbolja, a kad ni kvadrat dužine nije veći od nađenog, posao je gotov.",
    pro: "Na običnim rečima pogleda samo mali deo parova", con: "Kad nijedan par ne vredi, pregleda sve, a sortiranje mu je dodatni posao",
    why: [["Zašto je izabrano", "Ista granica u najgorem slučaju, a u merenju višestruko brže čim neki dobri parovi postoje."], ["Ključ", "Uređene dužine daju gornju granicu za sve što još nije pregledano."]],
    frames({ words }) {
      const ids = words.map((_, i) => i).sort((p, q) => words[q].length - words[p].length || p - q), w = ids.map((i) => words[i]), n = w.length, f = [], total = pairs(n).length;
      const LOOK = "b.iter().fold(false, |hit, o| hit | apart(o))", HIT = "best = len * words[from + skip].len();", END = "let end = words.partition_point(|w| len * w.len() > best);";
      let best = 0, seen = 0, stopped = false, cutTold = false, pair = null, blockTold = false;
      f.push({ sorted: false, best, seen, hl: ["pub fn max_product"], say: `Isti skupovi kao u prethodnom rešenju, ali reči još stoje kako su zadate. Parova je ${total}.` });
      f.push({ sorted: true, best, seen, hl: ["words.sort_unstable_by_key(|w| Reverse(w.len()));"], say: `Reči se poređaju od najduže ka najkraćoj. Sada za svaku važi: što je druga niže u spisku, proizvod je manji ili isti.` });
      for (let i = 0; i < n; i++) {
        const len = w[i].length;
        if (len * len <= best) {
          stopped = true;
          f.push({ sorted: true, i, stop: true, best, seen, hl: ["if len * len <= best {"], say: `${b(w[i])} ima ${len} ${plural(len, "slovo", "slova", "slova")}, a nijedna reč ispod nije duža. Najviše što odavde može da se dobije je ${len} · ${len} = ${len * len}, a već ima ${best}. <b>Sve preostalo otpada odjednom</b>.` });
          break;
        }
        const end = w.filter((x) => len * x.length > best).length, cut = end < n;
        f.push({ sorted: true, i, end, best, seen, hl: [END], say: `${i ? "Sledeća" : "Najduža"} je ${b(w[i])}, dužine ${len}. ${i === n - 1 ? "Ispod nje više nema reči, pa nema ni parova." : end === i + 1 ? `Sa bilo kojom rečju ispod nje proizvod ne bi prešao ${best}, pa nema šta da se traži.` : cut ? `Da bi proizvod prešao ${best}, druga reč mora da ima bar ${Math.floor(best / len) + 1} ${plural(Math.floor(best / len) + 1, "slovo", "slova", "slova")}. ${cutTold ? "Kraće otpadaju." : "Pošto su uređene, granica se nađe binarnom pretragom."}` : best ? "Sve reči ispod su dovoljno dugačke." : "Još ništa nije nađeno, pa u obzir dolaze sve ispod."}` });
        if (cut) cutTold = true;
        if (end <= i + 1) continue;
        const hit = w.findIndex((x, k) => k > i && k < end && !common(w[i], x).length);
        seen += (hit < 0 ? end : hit + 1) - i - 1;
        if (hit < 0) f.push({ sorted: true, i, end, check: true, hit, best, seen, hl: [LOOK], say: `Skup se uporedi sa svima do granice${blockTold ? "" : ". Do 16 skupova procesor obradi zajedno, bez stajanja između njih"}. Svaki deli bar jedno slovo sa ${b(w[i])}, pa ispod nje nema para.` });
        else {
          const old = best; best = len * w[hit].length; pair = [i, hit];
          f.push({ sorted: true, i, end, check: true, hit, best, seen, hl: [HIT], say: `Prva bez zajedničkog slova je ${b(w[hit])}. Sve ispod nje su iste dužine ili kraće, pa se za ${b(w[i])} dalje ne traži. Proizvod je ${len} · ${w[hit].length} = ${best}${old ? `, više od ${old}.` : "."}` });
        }
        blockTold = true;
      }
      f.push({ sorted: true, pair, best, seen, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je ${b(best)}. Pregledano je ${seen} od ${total} ${plural(total, "para", "para", "parova")}.${stopped || seen < total ? "" : " Ništa nije moglo da se preskoči."}` });
      return f;
    },
    draw(f, { words }) {
      const n = words.length, ids = words.map((_, i) => i), bottom = RY + n * RH;
      if (f.sorted) ids.sort((p, q) => words[q].length - words[p].length || p - q);
      const w = ids.map((i) => words[i]);
      const look = (r) => (f.done ? (f.pair?.includes(r) ? "found" : "seen") : f.i == null ? "idle" : f.stop ? (r === f.i ? "compare" : "dim") : r === f.i ? "active" : r < f.i || r >= f.end ? "dim" : f.check ? (r === f.hit ? "found" : f.hit >= 0 && r > f.hit ? "idle" : "seen") : "idle");
      const on = (x, r) => (f.check && r > f.i && (f.hit < 0 || r <= f.hit) && w[f.i].includes(x) ? "compare" : f.check && r === f.hit ? "found" : r === f.i && !f.stop ? "active" : "seen");
      const state = f.done ? "gotovo" : f.stop ? `${w[f.i].length} · ${w[f.i].length} nije više od ${f.best}` : f.i == null ? (f.sorted ? "uređeno po dužini" : "redosled iz ulaza") : f.check ? (f.hit < 0 ? "svaki presek ima bar jedno slovo" : `prvi prazan presek: ${w[f.hit]}`) : `u obzir dolazi reči: ${Math.max(0, f.end - f.i - 1)}`;
      return [...rows(w, ids, () => true, look, on), center("p", bottom + 34, state), label("n", W / 2, bottom + 62, `best = ${f.best}, pregledano parova: ${f.seen} od ${pairs(n).length}`, { anchor: "middle", size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje ne koristi to što se traži <b>najveći</b> proizvod. Kad su reči uređene od najduže, svaka reč ispod daje manji ili isti proizvod. Iz toga slede tri uštede:</p>
        <ul><li><b>Prvi pogodak je dovoljan.</b> Prva reč bez zajedničkog slova je i najduža takva.</li>
        <li><b>Prekratke se ne gledaju.</b> Ako proizvod sa nekom rečju ne prelazi najbolji, ne prelazi ni sa onima ispod nje.</li>
        <li><b>Kraj cele pretrage.</b> Kad ni <code>len * len</code> ne prelazi najbolji, nijedan preostali par ne može.</li></ul>`],
      ["Zašto je tačno", `
        <p>Preskaču se samo parovi za koje se zna da im proizvod nije veći od već nađenog. Za par reči i i j, gde je j niže u spisku, proizvod je najviše <code>len * len</code>, jer je druga reč kraća ili iste dužine. Ovakvo odbacivanje na osnovu granice je ${concept("odsecanje", "Pruning")}.</p>`],
      ["Najgori slučaj ostaje isti", `
        <p>Ako svaka reč ima, recimo, slovo e, nijedan par ne vredi. Najbolji ostaje 0, pa nijedna granica ne pomaže i pregleda se svih n(n − 1) / 2 parova. Tada je sortiranje čist trošak. Da se to ne bi osetilo, unutrašnja petlja je pisana da bude brza i kad ništa ne nađe; vidi sledeći odeljak.</p>`],
      ["Zašto blok od 16", `
        <p>Petlja koja staje na prvom pogotku mora posle svakog skupa da odluči da li ide dalje, pa ih procesor obrađuje jedan po jedan. Blok od 16 se pregleda ceo, bez odluke u sredini. Zato prevodilac sme da poredi po četiri skupa jednom naredbom. Tek kad u bloku ima pogodaka, traži se koji je prvi.</p>
        <p>Rezultat je isti kao kod obične petlje. U probi sa 1.000 reči u kojima nijedan par ne vredi, to je vreme skratilo otprilike na polovinu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(N + n²)</b>: čitanje slova, sortiranje u O(n log n), koje se u zbiru ne vidi, i u najgorem slučaju svi parovi. <b>Memorija, O(n)</b>: po jedan broj za svaku reč. Reči se premeštaju u samom nizu, a slova ostaju gde jesu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Reverse(w.len())</code> okreće poređenje, pa sortiranje ide od najduže. Vidi ${concept("sort-unstable-by-key", "sort_unstable_by_key")}.</li>
        <li>${concept("partition-point", "partition_point")} binarnom pretragom nađe gde uslov prestaje da važi. Sme se koristiti samo zato što je niz uređen po dužini.</li>
        <li>Isečak <code>sets[i..end]</code> uključuje i samu reč i. To ne smeta: reč sa sobom uvek ima zajedničko slovo, jer nije prazna.</li>
        <li><code>hit | apart(o)</code> namerno koristi <code>|</code>, a ne <code>||</code>. Drugi bi preskočio račun čim je levo tačno, a to je opet grananje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 318, title: "Maximum Product of Word Lengths", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-product-of-word-lengths/",
    meta: {
      date: "2026-12-25",
      card: "skup-osobina",
      summary: "Najveći proizvod dužina dve reči koje nemaju nijedno zajedničko slovo.",
      topics: ["Array", "Strings", "Bit manipulation"],
      techniques: ["Bitmask", "Brute force", "Pruning", "Sorting"],
      structures: ["Bitmask", "Vec"],
      rust: ["any and all", "Bit shifts", "chunks", "enumerate", "fold", "partition_point", "position", "Reverse", "Slice", "sort_unstable_by_key"],
    },
    input: {
      fields: [{ id: "words", label: "reči", size: 44 }],
      presets: [
        { label: "LeetCode 1: najduža nema para", values: { words: "abcw, baz, foo, bar, xtfn, abcdef" } },
        { label: "LeetCode 2", values: { words: "a, ab, abc, d, cd, bcd, abcd" } },
        { label: "LeetCode 3: nijedan par", values: { words: "a, aa, aaa, aaaa" } },
        { label: "Prvi nađeni par nije najbolji", values: { words: "aaabbb, bbbbb, aaaa, c" } },
        { label: "Dve najduže odmah vrede", values: { words: "sneg, zima, led, mraz, bura" } },
        { label: "Dve reči", values: { words: "kosa, metla" } },
      ],
      parse(q) {
        const words = q.words.split(/[\s,;"[\]]+/).filter(Boolean);
        if (words.length < 2 || words.length > MAX_N) throw new Error(`reči: za prikaz treba od 2 do ${MAX_N}, razdvojenih zarezom.`);
        for (const w of words) {
          if (!/^[a-z]+$/.test(w)) throw new Error(`reči: „${w}“ sme da ima samo mala engleska slova, od a do z.`);
          if (w.length > MAX_L) throw new Error(`reči: „${w}“ je preduga, za prikaz je dozvoljeno najviše ${MAX_L} slova.`);
        }
        return { words };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MAX_N - 1)), size = 2 + Math.floor(rnd() * 25), top = 1 + Math.floor(rnd() * MAX_L);
        return { words: Array.from({ length: n }, () => Array.from({ length: 1 + Math.floor(rnd() * top) }, () => ABC[Math.floor(rnd() * size)]).join("")) };
      },
      /** Nezavisno od scena: regularni izraz traži slovo koje postoji sa obe strane razmaka. */
      valid({ words }, ans) {
        let best = 0;
        words.forEach((p, i) => words.forEach((q, j) => { if (i < j && !/(\w)\w* \w*\1/.test(`${p} ${q}`)) best = Math.max(best, p.length * q.length); }));
        return ans === best;
      },
    },
    scenes: [task, brute, sets, longest],
    compare: {
      nLabel: "broj reči",
      race: [10, 100, 1000],
      layouts: [["random", "nasumične kratke reči"], ["shared", "sve imaju slovo e"], ["long", "reči od 1.000 slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije reči. Kratke reči imaju od 1 do 10 slova. Kad sve imaju slovo e, nijedan par ne vredi. Reči od 1.000 slova su svaka iz prve ili iz druge polovine azbuke, pa ima mnogo parova koji vrede. Za njih je „Slovo po slovo“ mereno samo sa 10 reči.",
      verdictTitle: "Izabrano: skupovi od najduže reči",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const times = (p, q) => { const v = x(p, q); return `${v} ${/(^|[^1])1$/.test(v) && !v.includes(",") ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 1000), s = at("shared", 1000), l = at("long", 1000), l10 = at("long", 10);
        const names = { letter_pairs: "slovo po slovo", all_pairs: "svi parovi" }, kinds = { random: "kratke reči", shared: "sve imaju slovo e", long: "dugačke reči" };
        const lost = Object.keys(kinds).flatMap((k) => bench[k].flatMap((q) => Object.keys(names).filter((c) => q[c] != null && q[c] < q.longest_first * 0.97).map((c) => `${names[c]}, ${kinds[k]}, n = ${num(q.n)}: ${t(q[c])} prema ${t(q.longest_first)}`)));
        return `<p>Za 1.000 nasumičnih kratkih reči traje ${t(r.longest_first)}, a za 1.000 reči od po 1.000 slova ${t(l.longest_first)}. Složenost u najgorem slučaju mu je ista kao kod svih parova, pa odlučuje merenje.</p>
        <ul><li><b>Zašto ne slovo po slovo:</b> za 1.000 kratkih reči traje ${t(r.letter_pairs)}, dakle ${times(r.letter_pairs, r.longest_first)} duže. Sa samo 10 reči od po 1.000 slova je ${t(l10.letter_pairs)} prema ${t(l10.longest_first)}.</li>
        <li><b>Zašto ne svi parovi:</b> za 1.000 kratkih reči ${times(r.all_pairs, r.longest_first)} sporije, jer pregleda i parove koji više ne mogu da pobede. Kod dugačkih reči je ${times(l.all_pairs, l.longest_first)} sporije: tu oba prvo moraju da pročitaju milion slova.</li>
        <li><b>Kad nijedan par ne vredi:</b> 1.000 reči sa zajedničkim slovom traje ${t(s.longest_first)}, a kod svih parova ${t(s.all_pairs)}. Broj pregledanih parova je isti.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Tada ništa ne može da se preskoči, a sortiranje se na malo reči ne isplati.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Isti broj parova, a različito vreme:</b> svi parovi traju ${t(r.all_pairs)} za kratke reči i ${t(s.all_pairs)} kad sve imaju slovo e. U drugom slučaju je ishod provere uvek isti, pa ga procesor pogađa.</li></ul>`;
      },
      article: [
        ["Šta se sa svakim korakom uštedi", `
          <table><thead><tr><th>rešenje</th><th>provera jednog para</th><th>koliko parova</th></tr></thead><tbody>
          <tr><td>slovo po slovo</td><td>do |a| · |b| poređenja</td><td>svi</td></tr>
          <tr><td>skupovi, svi parovi</td><td>jedna operacija</td><td>svi</td></tr>
          <tr><td>skupovi od najduže reči</td><td>jedna operacija</td><td>samo dok proizvod može da poraste</td></tr></tbody></table>
          <p>Prvi korak menja <b>zapis</b> podataka, a drugi <b>redosled</b> kojim se gledaju. Nezavisni su jedan od drugog: i poređenje slovo po slovo bi dobilo od sortiranja.</p>`],
        ["Isti zapis u drugim poslovima", `
          <p>Reč je ovde samo primer. Svaki zapis koji ima do 64 osobine iz unapred poznatog spiska može da se svede na jedan broj: dozvole korisnika, oznake proizvoda, dani u nedelji, potrebne veštine. Tada je po jedna operacija dovoljna za sva tri česta pitanja:</p>
          <ul><li>imaju li išta zajedničko: <code>a &amp; b != 0</code>;</li>
          <li>ima li a sve što traži b: <code>a &amp; b == b</code>;</li>
          <li>šta a nedostaje: <code>b &amp; !a</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela za sve skupove slova.</b> Za svaki od 2<sup>26</sup> skupova se izračuna najduža reč čija su sva slova u njemu. Tada je par za reč samo jedno čitanje, na mestu komplementa. Broj reči više ne utiče na vreme kvadratno, ali tabela ima 67 miliona polja i popunjava se u 26 prolaza. To je preko milijardu i po koraka, a parova ima najviše 499.500. Isplatilo bi se tek kod mnogo više reči, ili manje azbuke.</li>
          <li><b>Jedna dužina za isti skup.</b> Reči sa istim slovima mogu da se spoje u jednu, onu najdužu, uz ${concept("hashmap", "HashMap")}. Pomaže samo kad se skupovi često ponavljaju, a najgori slučaj ostaje isti.</li>
          <li><b>Skup kao HashSet ili niz od 26 polja.</b> Ista ideja kao sa bitovima, ali presek traži prolaz kroz elemente umesto jedne operacije.</li></ul>`],
      ],
    },
  });
})();
