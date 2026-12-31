// Maximum Gap: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 48, GAP = 14, ROW = 64, LOW = 186;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (a) => a.join(", ");

  // ---------- zajedničko, nezavisno od scena ----------
  /** Indeksi ulaza poređani po vrednosti (stabilno, da isti brojevi zadrže red). */
  const order = (nums) => nums.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((p) => p[1]);
  /** Razmaci susednih u uređenom nizu. */
  const gapsOf = (nums) => { const s = [...nums].sort((a, b) => a - b); return s.slice(1).map((v, k) => v - s[k]); };
  const answerOf = (nums) => Math.max(0, ...gapsOf(nums));
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 15, ...o });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Ćelija broja sa indeksom i, na mestu `at` u redu na visini y. */
  const cell = (nums, i, at, y, state, sub = i) => mark.cell("c" + i, left(at, nums.length), y, S, S, nums[i], { size: nums[i] > 99 ? 17 : 20, state, sub });
  const row = (nums, state, y = ROW) => nums.map((_, i) => cell(nums, i, i, y, state(i)));
  const counter = (key, x, y, value, sub, state = "idle") => mark.cell(key, x, y, 64, 36, value, { sub, size: 17, state });
  /** Razmak između mesta a i a + 1 u uređenom redu: luk i broj iznad njega. */
  const gapMark = (k, n, y, value, state) => [mark.arc("g" + k, mid(k, n), mid(k + 1, n), y - 4, { state, lift: 18 }), mark.text("gt" + k, (mid(k, n) + mid(k + 1, n)) / 2, y - 30, String(value), { anchor: "middle", size: 14, cls: state === "found" ? "strong" : "label" })];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći razmak posle uređivanja", height: 290,
    lead: "Dat je neuređen niz nenegativnih celih brojeva. Kad bi se uredio, koliki bi bio najveći razmak između dva susedna broja? Traži se vreme O(n), a ne sortiranje poređenjem.",
    frames({ nums }) {
      const n = nums.length, f = [], ord = order(nums), gaps = gapsOf(nums), best = answerOf(nums);
      f.push({ sorted: false, say: `Ulaz ima ${numbers(n)}. Redosled u nizu nije važan: pitanje je o susedima posle uređivanja.` });
      if (n < 2) { f.push({ sorted: true, done: true, answer: 0, text: "odgovor: 0", say: "Samo jedan broj nema suseda, pa nema ni razmaka. Zadatak za taj slučaj traži 0." }); return f; }
      f.push({ sorted: true, ord, say: `Ovako izgleda uređen niz: ${list(ord.map((i) => nums[i]))}. Između svaka dva susedna je jedan razmak, ukupno ${n - 1}.` });
      f.push({ sorted: true, ord, gaps: gaps.map(() => "seen"), say: `Razmaci su ${list(gaps)}. Isti brojevi daju razmak 0, i to je u redu.` });
      const at = gaps.indexOf(best);
      f.push({ sorted: true, ord, gaps: gaps.map((_, k) => (k === at ? "found" : "seen")), done: true, answer: best, text: `odgovor: ${best}`, say: `Najveći je ${best}, između ${nums[ord[at]]} i ${nums[ord[at + 1]]}. Vraća se samo taj broj. Zamka je u tome da se ovo izračuna <b>bez</b> uređivanja poređenjem, jer je ono O(n log n).` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, ord = f.ord || nums.map((_, i) => i), pos = []; ord.forEach((i, k) => (pos[i] = k));
      const m = [label("count", W / 2, 24, `brojeva: ${n}`, { anchor: "middle" })];
      nums.forEach((_, i) => m.push(cell(nums, i, f.sorted ? pos[i] : i, f.sorted ? LOW - 40 : ROW, f.done && f.gaps ? "found" : f.sorted ? "seen" : "idle", f.sorted ? "" : i)));
      if (f.sorted && f.ord) m.push(label("ls", left(0, n), LOW - 76, "uređeno:"));
      (f.gaps || []).forEach((st, k) => m.push(...gapMark(k, n, LOW - 40, nums[ord[k + 1]] - nums[ord[k]], st)));
      return [...m, ...formula(268, f.text)];
    },
    article: [
      ["Šta se traži", `
        <p>Uredi brojeve i pogledaj razlike susednih. Vrati najveću. Primeri sa LeetCode-a:</p>
        <pre>[3, 6, 9, 1]   ->  3   (uređeno 1, 3, 6, 9; razmaci 2, 3, 3)
[10]           ->  0   (nema suseda)</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva ima od 1 do 100.000.</li>
        <li>Svaki je od 0 do 10⁹, pa je i svaka razlika u tom opsegu i staje u ${code("i32")}.</li>
        <li>Brojevi se mogu ponavljati.</li>
        <li><b>Traži se vreme i dodatna memorija O(n).</b> LeetCode prima i ${code("sort_unstable")}, ali to je O(n log n).</li></ul>`],
      ["Zašto je ovo teže nego što izgleda", `
        <p>Uređen niz bi rešio sve u jednom prolazu. Ali svako sortiranje koje samo poredi brojeve mora u najgorem slučaju da napravi oko n log₂ n poređenja. Za O(n) treba nešto što koristi same vrednosti: ${concept("radiks-sortiranje", "radiks sortiranje")} po bajtovima, ili ${concept("kante-po-vrednosti", "kante po vrednosti")} uz ${concept("golubiji-princip", "golubiji princip")}.</p>`],
      ["Gde se greši", `
        <ul><li><b>Razlika susednih u neuređenom nizu.</b> ${code("[3, 6, 9, 1]")} bi dao 8, a tačno je 3.</li>
        <li><b>Jedan broj, ili svi jednaki.</b> Odgovor je 0. Rešenje sa kantama tu ne sme da deli sa nulom.</li>
        <li><b>Ponavljanja.</b> Daju razmak 0 i ne smetaju, ali kantama ne smeju da pokvare najmanji i najveći broj.</li></ul>`],
    ],
  };

  // ---------- 1. najbliži veći ----------
  const succ = {
    id: "najblizi_veci", tab: "1. Najbliži veći", name: "Najbliži veći", file: "successor", title: "Za svaki broj nađi sledeći po veličini", height: 290,
    time: "O(n²)", space: "O(1)",
    lead: "U uređenom nizu je sused broja x najmanji broj veći od x. Njega može da nađe jedan prolaz kroz ceo niz, bez uređivanja. Razlika do njega je jedan razmak.",
    pro: "Ne menja ulaz i ne troši memoriju", con: "Za svaki broj čita ceo niz: 10¹⁰ koraka za najveći ulaz",
    why: [["Prednost", "Najkraći dokaz da je odgovor tačan: razmaci su tačno razlike do najbližeg većeg."], ["Mana", "Kvadratno vreme, za 100.000 brojeva neupotrebljivo."]],
    frames({ nums }) {
      const n = nums.length, f = []; let best = 0;
      f.push({ best, hl: ["let mut best = 0;"], say: "Za svaki broj x tražimo onaj koji bi u uređenom nizu stajao odmah iza njega: najmanji broj veći od x." });
      nums.forEach((x, i) => {
        const bigger = nums.flatMap((y, j) => (y > x ? [j] : [])), j = bigger.length ? bigger.reduce((a, b) => (nums[b] < nums[a] ? b : a)) : -1;
        if (i === 0 && bigger.length) f.push({ i, bigger, best, hl: ["let next = nums.iter().filter(|&&y| y > x).min();"], say: `Za ${x}: ${filterSay(nums, bigger)} Prolazi se kroz <b>ceo</b> niz, i kroz brojeve levo od ${x}, jer niz nije uređen.` });
        if (j < 0) { f.push({ i, bigger, best, top: true, hl: ["if let Some(&y) = next {"], say: `Nijedan broj nije veći od ${x}. ${x} je najveći${nums.indexOf(x) !== i ? " (ponovljen)" : ""}, iza njega u uređenom nizu nema nikoga, pa ${code("min")} vraća ${code("None")}.` }); return; }
        const gap = nums[j] - x, up = gap > best; best = Math.max(best, gap);
        f.push({ i, j, bigger, best, gap, up, hl: ["best = best.max(y - x);"], text: `${nums[j]} − ${x} = ${gap}`, say: `Najmanji veći od ${x} je ${nums[j]}, razmak ${gap}. ${up ? `To je novi najveći.` : `Najveći ostaje ${best}.`}${nums.filter((v) => v === x).length > 1 && nums.indexOf(x) !== i ? ` Isti broj ${x} je već obrađen; ponovo daje isti razmak, što ne smeta.` : ""}` });
      });
      f.push({ best, done: true, answer: best, text: `odgovor: ${best}`, hl: ["for &x in &nums {"], say: `Svi brojevi su obrađeni. Svaki je pročitao ceo niz, ukupno ${n} · ${n} = ${n * n} poređenja. Odgovor je ${best}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter("best", W - 100, 14, f.best, "best", f.up || f.done ? "found" : "idle")];
      m.push(...row(nums, (i) => (i === f.i ? "active" : i === f.j ? "found" : f.bigger?.includes(i) ? "compare" : f.done ? "seen" : "idle")));
      if (f.j != null) m.push(mark.arc("link", mid(f.i, n), mid(f.j, n), ROW - 6, { state: "found" }));
      if (f.i != null && f.bigger && f.j == null && !f.top) m.push(label("lb", W / 2, 160, "crveno: veći od x", { anchor: "middle" }));
      return [...m, ...formula(220, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ne mora se urediti ceo niz da bi se znao jedan razmak. Razmak posle broja x je razlika između x i njegovog <b>sledbenika</b>, najmanjeg broja većeg od x. Za svaki x se sledbenik nađe jednim prolazom, a najveća razlika je odgovor.</p>`],
      ["Zašto je tačno", `
        <p>U uređenom nizu iza x stoji ili isti broj (razmak 0), ili najmanji veći. Svaki razmak veći od nule je dakle neka razlika „sledbenik minus x“, i svaka takva razlika jeste razmak. Ponovljeni brojevi daju istu razliku više puta, što ne menja najveću. Najveći broj nema sledbenika i preskače se.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki od n brojeva se čita svih n. Za 100.000 brojeva to je 10¹⁰ poređenja; po merenju za 1.000 brojeva procena je desetak sekundi.</p>
        <p><b>Memorija, O(1).</b> Ulaz se ne menja i ništa se ne pamti osim najvećeg razmaka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("filter(|&&y| y > x)")}: iterator daje ${code("&i32")}, a ${code("filter")} dobija referencu na to, pa je u obrascu dvostruko ${code("&")}.</li>
        <li>${code("min()")} vraća ${code("Option&lt;&amp;i32&gt;")}: ${code("None")} kad nijedan broj nije veći. ${code("if let Some(&y)")} odmah i kopira broj.</li></ul>`],
      ["Šta nas uči", `
        <p>Pitanje „ko je sledeći po veličini“ je ono što skupo sortiranje rešava za sve brojeve odjednom. Sva brža rešenja ga rešavaju jeftinije: sortiranje za O(n log n), po bajtovima i kantama za O(n).</p>`],
    ],
  };
  function filterSay(nums, bigger) {
    return bigger.length === 1 ? `veći je samo ${nums[bigger[0]]}.` : `veći su ${list(bigger.map((j) => nums[j]))}, a od njih je najmanji ${Math.min(...bigger.map((j) => nums[j]))}.`;
  }

  // ---------- 2. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje i susedi", file: "sort_scan", title: "Uredi, pa pogledaj susede", height: 290,
    time: "O(n log n)", space: "O(log n)",
    lead: "Najprirodnije rešenje: uredi niz pa prođi kroz susedne parove. Ne ispunjava zahtev O(n), ali je za mali niz najbrže.",
    pro: "Dva reda koda, i do stotinak brojeva najbrže ili isto brzo", con: "O(n log n), a zadatak traži O(n)",
    why: [["Prednost", "Svako ga razume i nema čime da pogreši."], ["Mana", "Prekršen uslov zadatka; za 100.000 brojeva dva do dva i po puta sporije od kanti."]],
    frames({ nums }) {
      const n = nums.length, ord = order(nums), f = []; let best = 0;
      f.push({ ord: null, best, hl: ["pub fn maximum_gap(mut nums: Vec<i32>) -> i32 {"], say: `Ulaz je neuređen. Funkcija ga dobija u vlasništvo (${code("mut nums")}), pa sme da ga uređuje u mestu.` });
      f.push({ ord, best, hl: ["nums.sort_unstable();"], say: `${code("sort_unstable")} uređuje niz poređenjem, za O(n log n). „Unstable“ znači da isti brojevi mogu da zamene mesta, što ovde ne smeta, a štedi memoriju.` });
      if (n < 2) { f.push({ ord, best, done: true, answer: 0, text: "odgovor: 0", hl: ["nums.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)"], say: `Za jedan broj ${code("windows(2)")} ne daje nijedan par, ${code("max")} vraća ${code("None")}, a ${code("unwrap_or(0)")} od toga pravi 0.` }); return f; }
      for (let k = 0; k + 1 < n; k++) {
        const gap = nums[ord[k + 1]] - nums[ord[k]], up = gap > best; best = Math.max(best, gap);
        f.push({ ord, k, best, up, upto: k, text: `${nums[ord[k + 1]]} − ${nums[ord[k]]} = ${gap}`, hl: ["nums.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)"], say: k === 0 ? `${code("windows(2)")} daje parove susednih: prvi je (${nums[ord[0]]}, ${nums[ord[1]]}), razmak ${gap}.` : `Par (${nums[ord[k]]}, ${nums[ord[k + 1]]}), razmak ${gap}. ${up ? "Novi najveći." : `Najveći ostaje ${best}.`}` });
      }
      f.push({ ord, best, done: true, answer: best, upto: n - 2, text: `odgovor: ${best}`, hl: ["nums.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)"], say: `${code("max")} je pregledao svih ${n - 1} razmaka. Odgovor je ${best}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, pos = []; (f.ord || nums.map((_, i) => i)).forEach((i, k) => (pos[i] = k));
      const m = [counter("best", W - 100, 14, f.best, "max", f.up || f.done ? "found" : "idle")];
      nums.forEach((_, i) => { const at = pos[i]; m.push(cell(nums, i, at, f.ord ? LOW - 40 : ROW, f.k != null && (at === f.k || at === f.k + 1) ? "active" : f.done ? "found" : f.ord ? "seen" : "idle", f.ord ? at : i)); });
      if (f.upto != null) for (let k = 0; k <= f.upto; k++) { const g = nums[f.ord[k + 1]] - nums[f.ord[k]]; m.push(...gapMark(k, n, LOW - 40, g, (f.done && g === f.best) || (k === f.k && f.up) ? "found" : k === f.k ? "active" : "seen")); }
      if (f.ord) m.push(label("ls", left(0, n), LOW - 80, "posle sort_unstable:"));
      return [...m, ...formula(272, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ono što zadatak opisuje, doslovno: uredi pa pogledaj susede. ${concept("windows", "windows(2)")} daje svaki par susednih tačno jednom.</p>`],
      ["Zašto ne ispunjava uslov", `
        <p>Sortiranje koje samo poredi brojeve mora u najgorem slučaju da napravi oko log₂(n!) ≈ n log₂ n poređenja. Za n = 100.000 to je oko 1,7 miliona. Rešenje je tačno i LeetCode ga prima, ali nije O(n).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> za sortiranje, pa O(n) za prolaz.</p>
        <p><b>Memorija, O(log n).</b> ${code("sort_unstable")} radi u mestu; treba mu samo stek za rekurziju.</p>`],
      ["Kada je ipak najbolje", `
        <p>U merenju je do stotinak brojeva brže ili isto brzo kao oba O(n) rešenja: nema pravljenja pomoćnih nizova, a ceo niz staje u keš. Za 10 brojeva je više od dva puta brže od kanti (oko 60 prema 130 ns). Za veće nizove prednost prelazi na rešenja bez poređenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut nums")} u potpisu: funkcija je vlasnik vektora i sme da ga menja, bez kopije.</li>
        <li>${code("w[1] - w[0]")} ne može da se prelije: oba broja su od 0 do 10⁹, a niz je uređen.</li>
        <li>${code("unwrap_or(0)")} pokriva niz sa jednim brojem, kad parova nema.</li></ul>`],
    ],
  };

  // ---------- 3. po bajtovima ----------
  const byteOf = (v, b) => (v >> (8 * b)) & 255;
  const radix = {
    id: "po_bajtovima", tab: "3. Po bajtovima", name: "Sortiranje po bajtovima", file: "radix_sort", title: "Uredi bez poređenja, bajt po bajt", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Radiks sortiranje: brojevi se razvrstaju po najnižem bajtu, pa po sledećem, do najvišeg. Nijedno poređenje, pa ne važi granica n log n.",
    pro: "Pravo uređivanje u O(n), korisno i za druga pitanja", con: "Za mali niz 256 brojača po bajtu koštaju više od svega ostalog",
    why: [["Prednost", "Uređen niz kao kod sortiranja, a O(n)."], ["Mana", "Kod gomila brojeva i retkih vrednosti sporije od kanti, a za mali niz i od sortiranja."]],
    frames({ nums }) {
      const n = nums.length, f = [], ids = nums.map((_, i) => i);
      let keys = [...ids];
      const used = [0, 1, 2, 3].filter((b) => new Set(nums.map((v) => byteOf(v, b))).size > 1);
      f.push({ keys, hl: ["let mut keys: Vec<u32>"], say: `Brojevi postaju ${code("u32")} ključevi. Svaki ima četiri bajta. Ispod svakog broja su njegova dva niža bajta, bajt 1 · bajt 0; viša dva su kod brojeva do 999 uvek nula.`, bytes: true });
      const counts = (b) => { const c = new Map(); nums.forEach((v) => c.set(byteOf(v, b), (c.get(byteOf(v, b)) || 0) + 1)); return [...c].sort((a, b2) => a[0] - b2[0]); };
      f.push({ keys, hl: ["as usize] += 1;"], say: `Jedan prolaz prebroji, za sva četiri bajta odjednom, koliko ključeva ima koju vrednost. Za bajt 0: ${counts(0).map(([v, c]) => `${v} ×${c}`).join(", ")}.`, bytes: true });
      const skipped = [0, 1, 2, 3].filter((b) => !used.includes(b));
      for (let b = 0; b < 4; b++) {
        if (!used.includes(b)) { if (b === skipped[0]) f.push({ keys, hl: ["if table.contains(&n) {"], say: `${skipped.length === 1 ? `Bajt ${b} je` : `Bajtovi ${list(skipped)} su`} isti kod svih ključeva (${byteOf(nums[0], b)}). Prolaz po ${skipped.length === 1 ? "njemu" : "njima"} ne bi pomerio ništa, pa se preskače.`, byte: b, bytes: true }); continue; }
        const vals = counts(b), start = new Map(); let s = 0; for (const [v, c] of vals) { start.set(v, s); s += c; }
        f.push({ keys, byte: b, hl: ["(*slot, start) = (start, start + *slot);"], starts: vals.map(([v]) => `${v}→${start.get(v)}`).join("  "), say: `Prolaz po bajtu ${b}. Ključ sa bajtom v ide posle svih sa manjim bajtom, pa brojači postaju početna mesta: ${vals.map(([v]) => `${v} od mesta ${start.get(v)}`).join(", ")}.` });
        const spare = [], slot = new Map(start);
        keys.forEach((id, q) => {
          const v = byteOf(nums[id], b), at = slot.get(v); slot.set(v, at + 1); spare[at] = id;
          f.push({ keys, spare: [...spare], moving: id, byte: b, hl: ["spare[*slot] = key;"], say: q === 0 ? `Ključevi se prepisuju <b>redom kojim stoje</b>: ${nums[id]} ima bajt ${v}, pa ide na mesto ${at}. Zbog tog reda ostaje sačuvan poredak po nižim bajtovima.` : `${nums[id]}: bajt ${v}, mesto ${at}.` });
        });
        keys = spare;
        f.push({ keys, byte: b, hl: ["std::mem::swap(&mut keys, &mut spare);"], say: `${code("mem::swap")} zameni uloge nizova, bez kopiranja. Ključevi su sada uređeni po ${b === 0 ? "najnižem bajtu" : `bajtovima 0 do ${b}`}${b === used.at(-1) ? ", a to su svi bajtovi po kojima se razlikuju. Niz je uređen." : "."}` });
      }
      let best = 0;
      for (let k = 0; k + 1 < n; k++) { const g = nums[keys[k + 1]] - nums[keys[k]]; best = Math.max(best, g); }
      f.push({ keys, done: true, scan: true, best, answer: best, text: `odgovor: ${best}`, hl: ["let gaps = keys.windows(2)"], say: n < 2 ? "Jedan ključ nema suseda: odgovor je 0." : `Dalje je kao posle sortiranja: ${code("windows(2)")} daje razmake ${list(gapsOf(nums))}, a najveći je ${best}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, pos = [], spos = []; f.keys.forEach((id, k) => (pos[id] = k)); (f.spare || []).forEach((id, k) => (spos[id] = k));
      const sub = (id) => (f.bytes ? [1, 0].map((b) => byteOf(nums[id], b)).join(" · ") : f.byte != null ? `b${f.byte}: ${byteOf(nums[id], f.byte)}` : "");
      const m = [label("lk", left(0, n), ROW - 14, "keys"), label("lsp", left(0, n), 194, "spare")];
      nums.forEach((_, id) => {
        const inSpare = f.spare && spos[id] != null;
        m.push(cell(nums, id, inSpare ? spos[id] : pos[id], inSpare ? 210 : ROW, id === f.moving ? "active" : inSpare ? "found" : f.done ? "found" : f.spare ? "idle" : "seen", sub(id)));
      });
      if (f.spare) for (let k = 0; k < n; k++) if (f.spare[k] == null) m.push(mark.cell("s" + k, left(k, n), 210, S, S, "", { state: "ghost" }));
      if (f.starts) m.push(label("st", W / 2, 160, `početna mesta: ${f.starts}`, { anchor: "middle" }));
      if (f.scan) for (let k = 0; k + 1 < n; k++) { const g = nums[f.keys[k + 1]] - nums[f.keys[k]]; m.push(...gapMark(k, n, ROW, g, g === f.best ? "found" : "seen")); }
      return [...m, ...formula(318, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("radiks-sortiranje", "Radiks sortiranje")} ne poredi brojeve, nego ih razvrstava po cifri. Cifra je ovde jedan bajt, pa broj ima četiri cifre sa po 256 vrednosti. Posle prolaza po svakom bajtu, od najnižeg, niz je uređen.</p>`],
      ["Zašto je tačno", `
        <p>Svaki prolaz je <b>stabilan</b>: ključevi sa istim bajtom ostaju redom kojim su bili. Posle prolaza po bajtu b, ključevi su uređeni po bajtovima 0 do b: novi bajt odlučuje, a kad je isti, odlučuje raniji poredak, koji je već uređen po nižim bajtovima.</p>`],
      ["Prebrojavanje i početna mesta", `
        <p>Brojač za vrednost v kaže koliko ključeva ima taj bajt. Zbir brojača za sve manje vrednosti je mesto prvog ključa sa v. To je ${concept("prebrojavanje", "prebrojavanje")}: posle njega svaki ključ odmah zna gde ide, bez traženja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz brojanja, pa najviše četiri prolaza prepisivanja, i 4 · 256 brojača. Za 10 brojeva su ti brojači veći posao od svega ostalog, pa je to oko 0,4 do 0,9 µs, a sortiranje oko 60 ns.</p>
        <p><b>Memorija, O(n).</b> Drugi niz iste dužine i 8 KB brojača.</p>`],
      ["Preskakanje bajtova", `
        <p>Ako svi ključevi imaju isti bajt, prolaz po njemu bi sve prepisao na isto mesto. Provera ${code("table.contains(&n)")} ga preskače. Brojevi u zadatku su do 10⁹, pa je najviši bajt najviše 59; kad su svi brojevi manji od 2²⁴, on je nula i preskače se.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("nums.into_iter().map(...).collect()")} ponovo koristi memoriju ulaza, jer su ${code("i32")} i ${code("u32")} iste veličine.</li>
        <li>${code("(*slot, start) = (start, start + *slot)")} je dodela u par: desna strana se izračuna cela pre upisa.</li>
        <li>${concept("mem-swap", "mem::swap")} menja samo pokazivače dva vektora, ne i sadržaj.</li></ul>`],
    ],
  };

  // ---------- 4. kante ----------
  const BX = (k, c) => { const w = Math.min(66, (W - 40) / c - 6); return { x: (W - (c * (w + 6) - 6)) / 2 + k * (w + 6), w }; };
  const bucketsScene = {
    id: "kante", tab: "4. Kante", name: "Kante po vrednosti", file: "buckets", best: true, technique: ["Value buckets", "Pigeonhole principle"], title: "Golubiji princip: najveći razmak ne staje u kantu", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "n brojeva između min i max daje n − 1 razmaka, pa je najveći bar (max − min) / (n − 1). Kante uže od toga ne mogu da sakriju najveći razmak, pa je za svaku dovoljno znati najmanji i najveći broj.",
    pro: "O(n) bez ikakvog uređivanja, i najbrže za velike nizove", con: "Za mali niz pravljenje kanti košta više od sortiranja",
    why: [["Zašto je izabrano", "O(n), i u merenju najbrže od stotinu brojeva naviše; jedini izuzetak su gusti brojevi za 10.000, gde je po bajtovima brže."], ["Ključ", "Ne uređuju se brojevi, nego se odbaci sve što ne može biti odgovor."]],
    frames({ nums }) {
      const n = nums.length, f = [];
      if (n < 2) return [{ hl: ["if n < 2 {"], done: true, answer: 0, text: "odgovor: 0", say: "Samo jedan broj: nema razmaka, odgovor je 0." }];
      const lo = Math.min(...nums), hi = Math.max(...nums), range = hi - lo;
      f.push({ lohi: true, hl: ["let (lo, hi) = nums"], text: `lo = ${lo}, hi = ${hi}`, say: `Prvi prolaz nađe najmanji i najveći broj: ${lo} i ${hi}. Svi razmaci zajedno pokrivaju put od ${lo} do ${hi}, dužine ${range}.` });
      if (!range) { f.push({ lohi: true, hl: ["if range == 0 {"], done: true, answer: 0, text: "odgovor: 0", say: "Svi brojevi su jednaki. Svaki razmak je 0, a širina kante bi bila 0, pa se ovde staje." }); return f; }
      const width = Math.ceil(range / (n - 1)), count = Math.floor(range / width) + 1, bmin = Array(count).fill(null), bmax = Array(count).fill(null), home = [];
      f.push({ lohi: true, width, count, bmin: [...bmin], bmax: [...bmax], home: [], hl: ["let width = range.div_ceil(n as u32 - 1);"], text: `width = ⌈${range} / ${n - 1}⌉ = ${width}`, say: `${n} brojeva prave ${n - 1} razmaka, a oni zajedno daju ${range}. Ne mogu svi da budu manji od ${range} / ${n - 1} ≈ ${Math.round((range / (n - 1)) * 10) / 10}, pa je najveći bar toliki. Zato su kante široke ${width} vrednosti: dva broja iz iste kante se razlikuju najviše za ${width - 1}, manje od najvećeg razmaka. Kanti je ${count}.` });
      nums.forEach((x, i) => {
        const k = Math.floor((x - lo) / width), fresh = bmin[k] == null; bmin[k] = fresh ? x : Math.min(bmin[k], x); bmax[k] = fresh ? x : Math.max(bmax[k], x); home[i] = k;
        f.push({ width, count, bmin: [...bmin], bmax: [...bmax], home: [...home], i, k, hl: ["let (min, max) = &mut buckets[(d / width) as usize];"], say: `${x}: (${x} − ${lo}) / ${width} = ${k}, kanta ${k}. ${fresh ? "Bila je prazna, pa je " + x + " i najmanji i najveći u njoj." : `U njoj su sada brojevi od ${bmin[k]} do ${bmax[k]}. Ono između njih nas ne zanima: razmak unutar kante ne može biti najveći.`}` });
      });
      let best = 0, prev = 0, last = null; const full = bmin.flatMap((v, k) => (v == null ? [] : [k]));
      full.forEach((k, q) => {
        if (q === 0) { prev = k; return; }
        const gap = bmin[k] - bmax[prev], up = gap > best, skipped = k - prev - 1; best = Math.max(best, gap); last = { from: prev, to: k };
        f.push({ width, count, bmin: [...bmin], bmax: [...bmax], home: [...home], scan: { from: prev, to: k, gap, up }, best, hl: ["best = best.max(if full { min - prev } else { 0 });"], text: `${bmin[k]} − ${bmax[prev]} = ${gap}`, say: `${q === 1 ? "Sada se gledaju samo kante, redom. " : ""}Najmanji u kanti ${k} je ${bmin[k]}, najveći pre nje je ${bmax[prev]} iz kante ${prev}${skipped ? `, preko ${skipped === 1 ? "prazne kante" : `${skipped} prazne kante`}` : ""}. Razmak ${gap}. ${up ? "Novi najveći." : `Najveći ostaje ${best}.`}` });
        prev = k;
      });
      f.push({ width, count, bmin: [...bmin], bmax: [...bmax], home: [...home], best, done: true, answer: best, text: `odgovor: ${best}`, hl: ["best as i32"], say: `Pregledane su sve kante. Odgovor je ${best}, a da nijedan broj nije poređen sa drugim osim sa najmanjim i najvećim u svojoj kanti.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [], lo = Math.min(...nums), hi = Math.max(...nums), BY = 200;
      if (f.best != null) m.push(counter("best", W - 100, 14, f.best, "best", f.scan?.up || f.done ? "found" : "idle"));
      m.push(...row(nums, (i) => (i === f.i ? "active" : f.lohi && (nums[i] === lo || nums[i] === hi) ? "found" : f.home && f.home[i] != null ? "seen" : "idle")));
      if (f.count) for (let k = 0; k < f.count; k++) {
        const { x, w } = BX(k, f.count), empty = f.bmin[k] == null, a = lo + k * f.width, b = Math.min(hi, a + f.width - 1);
        const st = k === f.k ? "active" : f.scan && (k === f.scan.from || k === f.scan.to) ? (f.scan.up ? "found" : "compare") : empty ? "ghost" : "idle";
        const txt = empty ? "" : f.bmin[k] === f.bmax[k] ? String(f.bmin[k]) : `${f.bmin[k]}–${f.bmax[k]}`;
        m.push(mark.cell("b" + k, x, BY, w, 40, txt, { size: txt.length > 6 ? 12 : txt.length > 4 ? 14 : 16, state: st, sub: a === b ? `${a}` : `${a}–${b}` }));
        if (f.scan && k === f.scan.to) m.push(mark.arc("sc", BX(f.scan.from, f.count).x + w / 2, x + w / 2, BY - 4, { state: f.scan.up ? "found" : "compare", lift: 22 }));
      }
      if (f.count) m.push(label("lb", BX(0, f.count).x, BY - 14, `kante širine ${f.width}:`));
      return [...m, ...formula(330, f.text)];
    },
    article: [
      ["Ideja", `
        <p>n brojeva od lo do hi daje n − 1 razmaka čiji je zbir hi − lo. Kad bi svi bili manji od (hi − lo) / (n − 1), zbir bi bio manji od hi − lo. To je ${concept("golubiji-princip", "golubiji princip")}: bar jedan razmak je toliki ili veći.</p>
        <p>Podeli se opseg na ${concept("kante-po-vrednosti", "kante")} uže od te granice. Dva broja u istoj kanti su bliža od najvećeg razmaka, pa najveći razmak mora da preskoči sa jedne kante na drugu. Za svaku kantu zato treba samo najmanji i najveći broj.</p>`],
      ["Zašto je tačno", `
        <p>Širina je w = ⌈(hi − lo) / (n − 1)⌉. U kanti su vrednosti od lo + k·w do lo + k·w + w − 1, pa se dva broja iz iste kante razlikuju najviše za w − 1 &lt; (hi − lo) / (n − 1) ≤ najveći razmak. Najveći razmak je dakle između dva broja iz različitih kanti: najvećeg u jednoj i najmanjeg u sledećoj nepraznoj. Prolaz kroz kante ispituje baš te parove.</p>`],
      ["Koliko kanti", `
        <p>(hi − lo) / w ≤ n − 1, pa kanti ima najviše n. Kante se prave za udaljenost od lo, a ne za samu vrednost, pa nije važno koliko su brojevi veliki: za 100.000 brojeva do 10⁹ to je 100.000 parova, 800 KB.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Prolaz za lo i hi, prolaz za kante, prolaz kroz kante. Nijedno poređenje dva broja osim sa najmanjim i najvećim u kanti.</p>
        <p><b>Memorija, O(n).</b> Najviše n parova od 8 bajtova.</p>`],
      ["Zamke", `
        <ul><li><b>Svi jednaki.</b> Širina bi bila 0, a deljenje sa nulom panika. Zato provera ${code("range == 0")} ide pre svega.</li>
        <li><b>Zaokruživanje naniže je takođe tačno</b> (uz bar 1), ali daje do 2n kanti. Naviše je štedljivije.</li>
        <li><b>Množenje pre deljenja</b> (n − 1 kanti, indeks (x − lo)(n − 1) / range) je druga ispravna podela, ali traži 64-bitno deljenje po broju. U probnom merenju, koje nije u tabeli, ceo postupak je bio otprilike duplo sporiji.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Prazna kanta je (${code("u32::MAX")}, 0): tada ${code("min")} i ${code("max")} rade i bez provere da li je kanta prazna. ${code("Option")} bi tražio grananje.</li>
        <li>U poslednjem prolazu je i izbor bez grananja: ${code("if full { ... } else { 0 }")} prevodilac pretvori u uslovni upis. Prazne kante dolaze nasumično, pa bi skok procesor često promašio.</li>
        <li>${concept("abs-diff", "abs_diff")} daje ${code("u32")} bez prelivanja, a ${concept("fold", "fold")} nalazi lo i hi u jednom prolazu.</li></ul>`],
    ],
  };

  LC.start({
    number: 164, title: "Maximum Gap", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-gap/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: u stvarnom programu su podaci ili već uređeni, pa je najveći razmak jedan prolaz kroz windows(2), ili se urede sa sort_unstable",
      summary: "Najveća razlika susednih brojeva posle uređivanja, u vremenu O(n).",
      topics: ["Array", "Sorting"],
      techniques: ["Pigeonhole principle", "Brute force", "Value buckets", "Counting", "Radix sort", "Sorting"],
      structures: ["Vec"],
      rust: ["abs_diff", "fold", "mem::swap", "windows"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Najveći razmak preko prazne kante", values: { nums: "13, 2, 61, 7, 40, 99, 5, 47" } },
        { label: "LeetCode 1", values: { nums: "3, 6, 9, 1" } },
        { label: "LeetCode 2: jedan broj", values: { nums: "10" } },
        { label: "Dva bajta, dva prolaza", values: { nums: "300, 5, 260, 999, 512, 17" } },
        { label: "Jednaki razmaci", values: { nums: "40, 0, 30, 10, 20" } },
        { label: "Ponavljanja", values: { nums: "4, 4, 9, 1, 9, 4" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${LC.esc(t)}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 brojeva.");
        if (nums.some((x) => x > 999)) throw new Error("nums: za prikaz brojevi treba da budu od 0 do 999.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), top = [10, 100, 1000][Math.floor(rnd() * 3)];
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * top)) };
      },
      valid: ({ nums }, ans) => ans === answerOf(nums),
    },
    scenes: [task, succ, sorting, radix, bucketsScene],
    compare: {
      nLabel: "broj brojeva u nizu",
      layouts: [["uniform", "bilo gde od 0 do 10⁹"], ["dense", "od 0 do n, sa ponavljanjima"], ["clusters", "deset gustih gomila"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi ulaz iz zalihe od osam. Kopiranje ulaza se ne meri, a oslobađanje da, jer ga funkcija dobija u vlasništvo. Najbliži veći je meren do 1.000 brojeva: za 10.000 bi po proceni trajao oko desetinke sekunde po pozivu.",
      verdictTitle: "Izabrano: kante po vrednosti",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const us = (v) => num(Math.round(v / 100) / 10), ms = (v) => num(Math.round(v / 1e4) / 100), u = at("uniform", 100000), d = at("dense", 100000), c = at("clusters", 100000), s10 = at("uniform", 10), d1 = at("dense", 10000), b1 = at("uniform", 1000);
        const NAMES = { uniform: "bilo gde", dense: "od 0 do n", clusters: "gomile" }, OTHER = { sort_scan: "sortiranje", radix_sort: "po bajtovima", successor: "najbliži veći" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => { const b = Object.keys(OTHER).filter((k) => r[k] != null).reduce((p, k) => (r[k] < r[p] ? k : p)); return r.n > 10 && r[b] < r.buckets * 0.97 ? [`n = ${num(r.n)}, ${NAMES[l]}: ${OTHER[b]} ${x(r.buckets, r[b])} puta brže (${num(Math.round(r[b]))} prema ${num(Math.round(r.buckets))} ns)`] : []; }));
        return `<p>Jedino rešenje koje ne uređuje ništa, a O(n) je. Za 100.000 brojeva traje ${ms(u.buckets)} ms kad su bilo gde, ${ms(d.buckets)} ms od 0 do n i ${ms(c.buckets)} ms u gomilama.</p>
        <ul><li><b>Zašto ne po bajtovima:</b> isto O(n) i isto uređuje sve. Za 100.000 brojeva je ${x(u.radix_sort, u.buckets)} puta sporije kad su bilo gde i ${x(c.radix_sort, c.buckets)} puta u gomilama. Uzima dvostruko manje memorije (drugi niz od 4n bajtova, prema najviše 8n za kante).</li>
        <li><b>Zašto ne sortiranje:</b> O(n log n), što zadatak ne dozvoljava. Za 100.000 brojeva je ${x(u.sort_scan, u.buckets)} puta sporije.</li>
        <li><b>Zašto ne najbliži veći:</b> O(n²). Već za 1.000 brojeva ${us(b1.successor)} µs, prema ${us(b1.buckets)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "za n ≥ 100 u ovom merenju nigde više od 3 %."} Za mali niz pravljenje kanti košta više od sortiranja: za 10 brojeva ${num(Math.round(s10.sort_scan))} prema ${num(Math.round(s10.buckets))} ns. Po bajtovima dobija kod gustih brojeva, jer tada ima samo dva prolaza (za 10.000: ${us(d1.radix_sort)} prema ${us(d1.buckets)} µs).</li></ul>`;
      },
      article: [
        ["Četiri odgovora na isto pitanje", `
          <table><thead><tr><th>rešenje</th><th>kako nalazi suseda</th><th>vreme</th></tr></thead><tbody>
          <tr><td>najbliži veći</td><td>traži ga u celom nizu</td><td>O(n²)</td></tr>
          <tr><td>sortiranje</td><td>uredi poređenjem</td><td>O(n log n)</td></tr>
          <tr><td>po bajtovima</td><td>uredi bez poređenja</td><td>O(n)</td></tr>
          <tr><td>kante</td><td>ne nalazi ga, osim gde može biti odgovor</td><td>O(n)</td></tr></tbody></table>
          <p>Prva tri saznaju svaki razmak. Kante saznaju samo one koji mogu biti najveći, a sve unutar kante odbace bez gledanja.</p>`],
        ["Zašto kante pobeđuju po bajtovima", `
          <p>Po bajtovima prepisuje svaki broj do četiri puta, na mesta koja skaču po 256 delova niza. Kante upišu svaki broj jednom, u jedan par, i tu stanu. Kod gomila je razlika najveća: većina kanti je prazna, a jedan par u kanti zameni hiljade brojeva.</p>
          <p>Po bajtovima je bolje kad su brojevi mali: od 0 do n ima samo dva ili tri bajta koja se razlikuju, a deljenje koje kante rade za svaki broj postaje najskuplji deo.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Podaci su već uređeni</b> (vremena iz baze sa ${code("ORDER BY")}): jedan prolaz sa ${code("windows(2)")}, ništa više.</li>
          <li><b>Do stotinak brojeva:</b> ${code("sort_unstable")} i prolaz. Kraće je, a isto brzo ili brže.</li>
          <li><b>Veliki niz, treba samo najveći razmak:</b> kante.</li>
          <li><b>Veliki niz, a treba i uređen niz ili više razmaka:</b> po bajtovima.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0128_longest_consecutive/index.html"><b>Longest Consecutive Sequence (128)</b></a>: isto O(n) bez sortiranja poređenjem; tamo je po bajtovima bilo najbrže.</li>
          <li><a href="../leetcode_0041_first_missing_positive/index.html"><b>First Missing Positive (41)</b></a>: vrednost kaže mesto, kao kanta širine 1.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>n − 1 kanti bez lo i hi.</b> Drugi poznat oblik: n − 2 unutrašnja broja u n − 1 kanti ostavljaju bar jednu praznu, pa najveći razmak sigurno preskače kantu. Ista ideja i isti rad, samo drugačije brojanje.</li>
          <li><b>Kante sa ${code("Option")} i deljenje u 64 bita.</b> Prva verzija izabranog rešenja; ispravna, ali u probnom merenju, koje nije u tabeli, otprilike dvaput sporija od sadašnje.</li>
          <li><b>Niz oznaka po vrednosti</b> (kanta širine 1). Opseg je do 10⁹, pa bi to bilo 125 MB i za tri broja.</li>
          <li><b>${code("BTreeSet")}.</b> Uređen skup, pa prolaz: isto što i sortiranje, samo sporije.</li>
          <li><b>Radix sort podrobnije,</b> od najniže i od najviše cifre, sa merenjem prema biblioteci: <a href="../../algorithms/counting_radix_sort/index.html">Counting and radix sort</a>.</li></ul>`],
      ],
    },
  });
})();
