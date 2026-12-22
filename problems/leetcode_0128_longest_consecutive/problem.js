// Longest Consecutive Sequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, GAP = 12, ROW = 70, LOW = 196, H = 270;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (a) => a.join(", ");
  const span = (a, b) => (a === b ? `${a}` : `${a}..${b}`);

  // ---------- zajedničko, nezavisno od scena ----------
  /** Nizovi uzastopnih vrednosti, po početku. */
  const runsOf = (nums) => {
    const s = [...new Set(nums)].sort((a, b) => a - b), out = [];
    s.forEach((x, i) => (i && x === s[i - 1] + 1 ? out.at(-1).push(x) : out.push([x])));
    return out;
  };
  const answerOf = (nums) => Math.max(0, ...runsOf(nums).map((r) => r.length));
  const size = (v) => (String(v).length > 3 ? 14 : String(v).length > 2 ? 16 : 18);
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 15, ...o });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Red brojeva; `place(i)` kaže na kom mestu stoji broj sa indeksom i. */
  const row = (nums, state, o = {}) => nums.map((v, i) => mark.cell("c" + i, left(o.place ? o.place(i) : i, nums.length), o.y ?? ROW, S, S, v, { size: size(v), state: state(i), sub: o.sub ? o.sub(i) : i }));
  /** Brojač sa natpisom ispod, kao kod rešenja sa dužinama u 54. */
  const counter = (key, x, y, value, sub, state = "idle") => mark.cell(key, x, y, 56, 36, value, { sub, size: 17, state });
  const counters = (f, y = 150) => [counter("run", W / 2 - 64, y, f.run, "run", f.hot === "run" ? "active" : "idle"), counter("best", W / 2 + 8, y, f.best, "best", f.hot === "best" ? "found" : "idle")];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko dugo ide x, x + 1, x + 2...?", height: 240,
    lead: "Dat je neuređen niz celih brojeva. Traži se dužina najdužeg niza uzastopnih vrednosti koje se sve javljaju u ulazu, bilo gde i bilo kojim redom. Vreme mora da bude O(n).",
    frames({ nums }) {
      const n = nums.length, runs = runsOf(nums), best = answerOf(nums), f = [];
      if (!n) return [{ on: [], say: "Niz je prazan, pa nema nijednog niza. Odgovor je 0.", answer: 0, text: "0" }];
      f.push({ on: [], say: `Ulaz ima ${numbers(n)}. Mesto u nizu nije važno: niz ${code("1, 2, 3")} se priznaje i kad su ti brojevi rasuti po ulazu.` });
      const dup = nums.filter((v, i) => nums.indexOf(v) !== i);
      for (const r of runs.filter((r) => r.length > 1)) f.push({ on: r, state: "active", text: `${span(r[0], r.at(-1))}: dužina ${r.length}`, say: `Vrednosti ${list(r)} su sve tu, pa čine niz dužine ${r.length}.${r.length === best ? "" : " Ima i dužih."}` });
      if (dup.length) f.push({ on: [...new Set(dup)], state: "compare", dupes: true, say: `${[...new Set(dup)].length === 1 ? `Broj ${dup[0]} se javlja više puta` : `Brojevi ${list([...new Set(dup)])} se javljaju više puta`}. Niz se meri vrednostima, a ne mestima, pa se ponovljena vrednost broji jednom. To je prva zamka.` });
      const top = runs.find((r) => r.length === best);
      f.push({ on: top, state: "found", text: `odgovor: ${best}`, answer: best, say: best === 1 ? "Nijedna dva broja nisu susedna, pa je najduži niz dug 1: svaki broj sam za sebe." : `Najduži je ${span(top[0], top.at(-1))}, sa ${numbers(best)}. Vraća se samo dužina, ${best}.` });
      return f;
    },
    draw: (f, { nums }) => [label("count", W / 2, 28, `brojeva: ${nums.length}`, { anchor: "middle" }), ...row(nums, (i) => (f.on.includes(nums[i]) ? (f.dupes && nums.indexOf(nums[i]) === i ? "seen" : f.state) : "idle")), ...formula(208, f.text)],
    article: [
      ["Šta se traži", `
        <p>Uzmi skup vrednosti iz ulaza i poređaj ga. Traži se najduži deo bez rupe, u kom je svaki broj za jedan veći od prethodnog. Primeri sa LeetCode-a:</p>
        <pre>[100, 4, 200, 1, 3, 2]            ->  4   (1, 2, 3, 4)
[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]    ->  9   (0 do 8)
[1, 0, 1, 2]                      ->  3</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva ima od 0 do 100.000. Prazan niz daje 0.</li>
        <li>Svaki je između −10⁹ i 10⁹. Zato ni ${code("x + 1")} ni ${code("x − 1")} ne izlaze iz ${code("i32")}, ali razlika dva broja može: 10⁹ − (−10⁹) je više od ${code("i32::MAX")}.</li>
        <li>Brojevi se mogu ponavljati.</li>
        <li><b>Traži se vreme O(n).</b> Sortiranje poređenjem je O(n log n), i po slovu zadatka nije dozvoljeno, iako ga LeetCode prima.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Ponavljanja.</b> U ${code("1, 2, 2, 3")} niz je dug 3, ne 4, i ne prekida se na drugoj dvojci.</li>
        <li><b>Brojanje od svakog broja.</b> Ako se od svakog broja broji naviše, niz dužine k se prebroji k puta, i to je O(n²).</li>
        <li><b>Prazan ulaz.</b> Odgovor je 0, a ne 1.</li></ul>`],
      ["Pet načina", `
        <ol><li>Sortiraj, pa prebroj susede.</li>
        <li>Sortiraj bez poređenja, po bajtovima, pa prebroj: to je O(n).</li>
        <li>Stavi sve u skup, i broji samo od brojeva kojima prethodnik ne postoji.</li>
        <li>Mapa pamti dužinu niza na njegovim krajevima, i svaki nov broj spaja levi i desni niz.</li>
        <li>Disjunktni skupovi: svaki broj se spoji sa brojem za jedan većim.</li></ol>`],
      ["Gde se ovo sreće", `
        <p>Najduži niz dana zaredom u kojima je korisnik bio aktivan, najduži niz uzastopnih brojeva računa bez rupe, najduža serija verzija. Kad su podaci već uređeni, dovoljan je jedan prolaz. Ovaj zadatak je zanimljiv baš zato što nisu.</p>`],
    ],
  };

  /** Kadrovi brojanja posle uređivanja; zajedničko za oba sortiranja. */
  function scan(f, nums, order, hlOf, extra = {}) {
    let run = 0, best = 0;
    order.forEach((i, k) => {
      const d = k ? nums[i] - nums[order[k - 1]] : null;
      run = d === 0 ? run : d === 1 ? run + 1 : 1;
      const grew = best < run; best = Math.max(best, run);
      const say = d === null ? `Prvi broj, ${nums[i]}, počinje niz dužine 1.` : d === 0 ? `${nums[i]} je isti kao prethodni. Niz se ne produžava, ali se ni ne prekida: ${code("run")} ostaje ${run}.` : d === 1 ? `${nums[i]} je za jedan veći od ${nums[order[k - 1]]}: niz raste na ${run}.${grew ? ` To je novi najbolji.` : ""}` : `Između ${nums[order[k - 1]]} i ${nums[i]} je rupa, pa ${nums[i]} počinje nov niz.`;
      f.push({ ...extra, order, k, run, best, hot: grew ? "best" : "run", hl: [hlOf(d), "best = best.max(run);"], say });
    });
    return { run, best };
  }
  const scanState = (f, order) => (i) => {
    if (f.k == null) return f.ok ? "found" : "idle";
    const at = order.indexOf(i);
    if (at === f.k) return "active";
    if (at === f.k - 1) return "compare";
    return at < f.k ? "seen" : "idle";
  };
  const SCAN_HL = (d) => (d === 0 ? "Some(0) => run," : d === 1 ? "Some(1) => run + 1," : "_ => 1,");
  const sortedOrder = (nums) => nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b);

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje", file: "sort_scan", title: "Posle sortiranja su susedi jedan do drugog", height: H,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad se niz uredi, vrednosti jednog niza stoje zajedno. Ostaje jedan prolaz koji poredi svaki broj sa prethodnim.",
    pro: "Najkraće, bez ijedne dodatne strukture, i najbrže do oko stotinu brojeva", con: "O(n log n), a zadatak traži O(n)",
    why: [["Prednost", "Sortiranje u mestu je brzo i ne traži memoriju."], ["Zašto nije izabrano", "Ne poštuje zahtev O(n)."]],
    frames({ nums }) {
      const n = nums.length, order = sortedOrder(nums), id = nums.map((_, i) => i), f = [];
      f.push({ order: id, run: 0, best: 0, hl: ["pub fn longest_consecutive(mut nums: Vec<i32>) -> i32 {"], say: "Ulaz se dobija u vlasništvo, pa sme da se uredi na mestu, bez kopije." });
      if (!n) { f.push({ order: id, run: 0, best: 0, ok: true, answer: 0, hl: ["for k in 0..nums.len() {"], say: "Niz je prazan, petlja se ne izvrši nijednom, i odgovor je 0." }); return f; }
      f.push({ order, run: 0, best: 0, hl: ["nums.sort_unstable();"], say: `Posle sortiranja: ${list(order.map((i) => nums[i]))}. Brojevi koji čine niz su sada jedan do drugog, a ponovljeni stoje zajedno.` });
      const { best } = scan(f, nums, order, SCAN_HL);
      f.push({ order, run: f.at(-1).run, best, ok: true, answer: best, hl: ["for k in 0..nums.len() {"], say: `Prolaz je gotov: najduži niz ima ${numbers(best)}. Sortiranje je uzelo najveći deo posla, oko n log n poređenja.` });
      return f;
    },
    draw: (f, { nums }) => [...row(nums, scanState(f, f.order), { place: (i) => f.order.indexOf(i), sub: () => "" }), ...counters(f)],
    article: [
      ["Ideja", `
        <p>Uzastopne vrednosti su posle ${concept("sortiranje", "sortiranja")} uzastopna mesta. Pitanje „ima li negde x + 1“ postaje „da li je sledeći broj x + 1“.</p>
        <pre>0 3 7 2 5 8 4 6 0 1   ->   0 0 1 2 3 4 5 6 7 8</pre>`],
      ["Tri slučaja u prolazu", `
        <ul><li><b>Razlika 0:</b> ponovljena vrednost. Niz ostaje isti, ni duži ni prekinut.</li>
        <li><b>Razlika 1:</b> niz raste.</li>
        <li><b>Veća razlika:</b> rupa, nov niz od 1.</li></ul>
        <p>Najčešća greška je da se ponavljanje tretira kao rupa, pa ${code("1, 2, 2, 3")} daje 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Za 100.000 brojeva to je oko 1,7 miliona poređenja, a prolaz posle toga samo 100.000 koraka.</p>
        <p><b>Memorija, O(1).</b> ${code("sort_unstable")} uređuje na mestu i ne zauzima dodatnu memoriju.</p>`],
      ["Zašto ipak nije dozvoljeno", `
        <p>Zadatak izričito traži O(n). Svako sortiranje koje samo <b>poredi</b> brojeve mora u najgorem slučaju da napravi bar log₂(n!) ≈ n log₂ n poređenja. Da bi se ispod toga sišlo, ne sme se porediti: ili se uređuje po delovima broja (sledeće rešenje), ili se uopšte ne uređuje (skup i mapa).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sort_unstable")} ne čuva redosled jednakih, ali je kod brojeva to nevažno, a brži je od ${code("sort")}.</li>
        <li>${concept("abs-diff", "abs_diff")} vraća razliku kao ${code("u32")}, bez prekoračenja: 10⁹ − (−10⁹) ne staje u ${code("i32")}, a u ${code("u32")} staje. Obično oduzimanje bi u proveri prekoračenja prekinulo program.</li>
        <li>${code("k.checked_sub(1)")} je ${code("None")} za prvi broj, pa sva tri slučaja staju u jedan ${code("match")}.</li></ul>`],
    ],
  };

  // ---------- 2. po bajtovima ----------
  const hex = (b) => b.toString(16).toUpperCase().padStart(2, "0");
  const keyOf = (x) => (x ^ 0x80000000) >>> 0;
  const byteOf = (x, b) => (keyOf(x) >>> (8 * b)) & 255;
  const radix = {
    id: "bajtovi", tab: "2. Po bajtovima", name: "Sortiranje po bajtovima", file: "radix_sort", title: "Uređivanje bez ijednog poređenja", height: H, best: true, technique: ["Radix sort"],
    time: "O(n)", space: "O(n)",
    lead: "Broj ima četiri bajta. Brojevi se razvrstaju po najnižem bajtu, pa po sledećem, i tako četiri puta. Svaki prolaz je linearan, a posle poslednjeg je niz uređen.",
    pro: "O(n) i bez heširanja; najbrže od svega za hiljadu brojeva i više", con: "Dva niza i četiri prolaza; za mali ulaz se isplati obično sortiranje",
    why: [["Zašto je izabrano", "Poštuje O(n), i u merenju je najbrže na velikim ulazima."], ["Ključ", "Svaki prolaz je stabilan, pa čuva red koji su napravili prethodni."]],
    frames({ nums }) {
      const n = nums.length, f = [];
      let order = nums.map((_, i) => i);
      const snap = (o) => f.push({ order: [...order], run: 0, best: 0, ...o });
      snap({ byte: 3, hl: ["let flip = |x: i32| x as u32 ^ SIGN;"], say: `Ispod svakog broja je njegov najviši bajt, posle okretanja bita znaka. Negativni dobijaju 7F i manje, a ostali 80 i više, pa ${code("u32")} poredak postaje isti kao ${code("i32")}.` });
      snap({ hl: ["if n < SMALL {"], say: `Za manje od 256 brojeva Rust ovde bira obično sortiranje, jer bi samo brojači od 4 · 256 mesta bili veći posao od celog ulaza. Da bi se video postupak, animacija ide putem za velike nizove.` });
      if (n) snap({ hl: ["table[(key >> (8 * byte) & 0xFF) as usize] += 1;"], say: "Jedan prolaz kroz ulaz prebroji, za svaki od četiri bajta posebno, koliko ključeva ima koju vrednost tog bajta." });
      for (let b = 0; b < 4 && n; b++) {
        const bytes = order.map((i) => byteOf(nums[i], b));
        if (bytes.every((v) => v === bytes[0])) { snap({ byte: b, same: true, hl: ["if table.contains(&n) {"], say: `Bajt ${b}: svi imaju ${hex(bytes[0])}. Ovaj prolaz ne bi ništa pomerio, pa se preskače.` }); continue; }
        snap({ byte: b, hl: ["(*slot, start) = (start, start + *slot);"], say: `Bajt ${b}${b ? ", sledeći po važnosti" : ", najniži"}. Iz brojača se računa gde počinje svaka vrednost bajta: posle svih sa manjim.` });
        order = [...order].sort((x, y) => byteOf(nums[x], b) - byteOf(nums[y], b));
        snap({ byte: b, moved: true, hl: ["spare[*slot] = key;", "std::mem::swap(&mut keys, &mut spare);"], say: `Ključevi se prepišu u drugi niz, svaki na mesto svoje vrednosti bajta, i nizovi zamene uloge. Isti bajtovi zadržavaju međusobni red${b ? ", koji je napravio prethodni prolaz" : ""}. Sada: ${list(order.map((i) => nums[i]))}.` });
      }
      if (!n) { snap({ ok: true, answer: 0, hl: ["for k in 0..n {"], say: "Prazan niz: odgovor je 0." }); return f; }
      const { best } = scan(f, nums, order, SCAN_HL);
      snap({ run: f.at(-1).run, best, ok: true, answer: best, hl: ["for k in 0..n {"], say: `Niz je uređen bez ijednog poređenja, pa je odgovor ${best}. Za 100.000 brojeva to je najviše šest prolaza kroz niz, umesto oko 1,7 miliona poređenja.` });
      return f;
    },
    draw(f, { nums }) {
      const sub = (i) => (f.byte == null || f.k != null ? "" : hex(byteOf(nums[i], f.byte)));
      const st = f.k != null || f.ok ? scanState(f, f.order) : (i) => (f.same ? "dim" : f.moved ? "found" : f.byte != null ? "active" : "idle");
      return [...row(nums, st, { place: (i) => f.order.indexOf(i), sub }), label("byte", W / 2, 28, f.byte == null || f.k != null ? "" : `bajt ${f.byte}`, { anchor: "middle" }), ...counters(f)];
    },
    article: [
      ["Ideja", `
        <p>${concept("radiks-sortiranje", "Radiks sortiranje")} ne poredi brojeve, nego ih razvrstava po delovima. Kao kad se karte slažu prvo po broju, pa po boji: drugi prolaz ne kvari prvi, jer karte iste boje ostaju u redu kojim su došle.</p>
        <p>Ovde je deo jedan bajt, pa ima 256 „pregrada“ i četiri prolaza za ${code("u32")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle prolaza po bajtu k niz je uređen po bajtovima 0..k. Prolaz k + 1 uređuje po svom bajtu, a za jednake bajtove čuva zatečeni red, dakle red po nižim bajtovima. Posle četvrtog prolaza je uređen po celom broju.</p>
        <p>Bit znaka se okreće jer ${code("-1 as u32")} je ${code("FFFFFFFF")}, najveći neoznačen broj. Sa okrenutim bitom −1 postaje ${code("7FFFFFFF")}, tačno ispod nule, koja postaje ${code("80000000")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz za brojanje, najviše četiri za prepisivanje, i jedan za brojanje niza. Uz to 4 · 256 brojača, što je stalno.</p>
        <p><b>Memorija, O(n).</b> Drugi niz iste dužine. Prvi je sam ulaz: ${code("into_iter().map().collect()")} u isti tip veličine piše u isti komad memorije, bez novog zauzimanja.</p>`],
      ["Mali ulaz", `
        <p>Za deset brojeva bi samo brisanje brojača bilo više posla od celog sortiranja, pa ispod 256 brojeva kod zove ${code("sort_unstable")}. Granica je stalna, pa složenost ostaje O(n): za n ispod nje vreme je ograničeno stalnim brojem.</p>
        <p>Preskakanje prolaza u kom svi imaju isti bajt je besplatno, jer brojači već postoje. Kod gustih vrednosti, recimo od 0 do 100.000, gornji bajt je isti za sve.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-swap", "mem::swap")} menja samo zapise o dva niza, ne njihov sadržaj.</li>
        <li>${code("(*slot, start) = (start, start + *slot)")} pretvara broj ključeva u mesto prvog, u jednom redu.</li>
        <li>Posle uređivanja su ključevi ${code("u32")}, pa je ${code("keys[k] - keys[j]")} uvek nenegativno i ne treba ${code("abs_diff")}.</li></ul>`],
    ],
  };

  // ---------- 3. skup i početci ----------
  const setStarts = {
    id: "pocetci", tab: "3. Skup i početci", name: "Skup i početci", file: "set_starts", title: "Broji samo od broja koji nema prethodnika", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Svi brojevi idu u HashSet. Niz se broji naviše samo od broja x za koji x − 1 ne postoji, pa se svaki niz prebroji tačno jednom.",
    pro: "Najpoznatije rešenje, kratko, O(n) u proseku", con: "Heširanje je skupo: za 100.000 brojeva tri do pet puta sporije od uređivanja po bajtovima",
    why: [["Prednost", "Ne uređuje ništa; pita samo „ima li broja“."], ["Zamka", "Ići kroz ulaz umesto kroz skup: ponovljen početak broji isti niz iznova."]],
    frames({ nums }) {
      const set = [...new Set(nums)], has = new Set(nums), f = [];
      let checks = 0, best = 0;
      const snap = (o) => f.push({ checks, best, ...o });
      snap({ hl: ["let present: HashSet<i32> = nums.into_iter().collect();"], say: set.length < nums.length ? `Skup ima ${numbers(set.length)}, a ulaz ${nums.length}: ponovljene vrednosti su nestale same. Redosled u skupu je u Rustu slučajan; ovde je redom prvog pojavljivanja.` : `Skup ima svih ${numbers(set.length)}. Redosled u skupu je u Rustu slučajan; ovde je redom prvog pojavljivanja.` });
      let first = true;
      for (const x of set) {
        checks++;
        if (has.has(x - 1)) { snap({ x, prev: x - 1, hl: ["if present.contains(&(x - 1)) {"], say: `${x - 1} postoji, pa ${x} nije početak. Preskače se: niz kome pripada biće izbrojan od svog prvog broja.` }); continue; }
        snap({ x, run: [x], hl: ["let mut len = 1;"], say: `${x - 1} ne postoji, pa je ${x} početak niza.${first ? " Samo od ovakvih brojeva se broji naviše." : ""}` });
        first = false;
        const run = [x];
        while (true) {
          checks++;
          const y = x + run.length;
          if (!has.has(y)) break;
          run.push(y);
          snap({ x, run: [...run], hl: ["while present.contains(&(x + len)) {"], say: `${y} postoji, niz je dug ${run.length}.` });
        }
        const grew = run.length > best; best = Math.max(best, run.length);
        snap({ x, run: [...run], done: true, hot: grew, hl: ["best = best.max(len);"], say: `${x + run.length} ne postoji, pa niz ${span(x, run.at(-1))} ima ${numbers(run.length)}.${grew ? " Najbolji do sada." : ""}` });
      }
      snap({ ok: true, answer: best, hl: ["for &x in &present {"], say: `Gotovo: ${best}. Ukupno je bilo ${checks} ${plural(checks, "pitanje", "pitanja", "pitanja")} skupu, za ${numbers(set.length)}: najviše dva po broju, jedno „ima li prethodnika“ i jedno kao deo brojanja.` });
      return f;
    },
    draw(f, { nums }) {
      const set = [...new Set(nums)], n = set.length;
      const st = (v) => (f.ok ? (f.best && runsOf(nums).find((r) => r.length === f.best)?.includes(v) ? "found" : "idle") : v === f.x ? "active" : v === f.prev ? "compare" : f.run?.includes(v) ? "found" : "idle");
      return [label("in", W / 2, ROW - 14, "nums", { anchor: "middle" }), ...row(nums, (i) => (nums.indexOf(nums[i]) !== i ? "dim" : "idle"), { sub: () => "" }),
        label("set", W / 2, LOW - 14, "present (HashSet)", { anchor: "middle" }), ...set.map((v, k) => mark.cell("s" + v, left(k, n), LOW, S, S, v, { size: size(v), state: st(v) })),
        label("checks", W / 2, 154, `pitanja skupu: ${f.checks}, best: ${f.best}`, { anchor: "middle", cls: f.hot ? "strong" : "label" })];
    },
    article: [
      ["Ideja", `
        <p>${concept("hashset", "HashSet")} za stalno vreme odgovara „ima li broja x“. Najprostije bi bilo od svakog broja brojati naviše dok ima sledećeg. Ali niz dužine k bi se tada brojao k puta, od svakog svog člana, i to je O(n²) za jedan dug niz.</p>
        <p>Rešenje je brojati samo od <b>početka</b>, broja čiji prethodnik ne postoji. Svaki niz ima tačno jedan početak.</p>`],
      ["Zašto je O(n)", `
        <p>Za svaki broj skupa postoji jedno pitanje „ima li x − 1“. Pitanja „ima li x + len“ ima onoliko koliko je dug niz od početka, plus jedno koje kaže „nema“. Zbir dužina svih nizova je broj različitih vrednosti, pa je ukupno najviše oko tri pitanja po broju.</p>`],
      ["Zamka: kroz skup, ne kroz ulaz", `
        <p>Ako petlja ide kroz ${code("nums")}, a ne kroz skup, ulaz ${code("[1, 1, 1, ..., 1, 2, 3, ..., 50.000]")} ima pedeset hiljada početaka 1, i svaki broji isti niz od pedeset hiljada. To je 2,5 milijarde pitanja. Takav ulaz je u testovima ovog zadatka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Heš tabela u najgorem slučaju može da bude O(n) po pitanju, ali Rust bira ključ heša slučajno pri pokretanju, pa se takav ulaz ne može pripremiti unapred.</p>
        <p><b>Memorija, O(n).</b> Za 100.000 brojeva oko 130.000 mesta po 4 bajta, plus bajt kontrole po mestu.</p>`],
      ["Zašto je sporije nego što izgleda", `
        <p>Svako pitanje računa SipHash, koji je otporan na napade, ali skup: desetine nanosekundi po broju. Uz to su pitanja nasumično raštrkana po memoriji, pa svako čeka na keš. Uređivanje po bajtovima prolazi kroz niz redom, i tu procesor najbolje radi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("nums.into_iter().collect()")} pravi skup direktno iz ulaza, a ponavljanja nestaju bez provere.</li>
        <li>${code("x + len")} ne može da prekorači ${code("i32")}: najveći broj je 10⁹, a ${code("len")} je najviše 100.000.</li></ul>`],
    ],
  };

  // ---------- 4. krajevi ----------
  const ends = {
    id: "krajevi", tab: "4. Dužine na krajevima", name: "Dužine na krajevima", file: "run_ends", title: "Nov broj spaja levi i desni niz", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Brojevi stižu jedan po jedan. Mapa za svaki niz pamti dužinu na njegova dva kraja. Nov broj x pogleda kraj niza levo (x − 1) i desno (x + 1), i spoji ih.",
    pro: "Jedan prolaz; odgovor je tačan posle svakog broja, pa radi i kad brojevi stižu uživo", con: "Tri upisa u mapu po broju: najsporije od svih",
    why: [["Prednost", "Ne treba ceo ulaz unapred."], ["Ključ", "Čitaju se samo krajevi nizova, pa je dovoljno ažurirati samo njih."]],
    frames({ nums }) {
      const map = new Map(), f = [];
      let best = 0;
      const snap = (o) => f.push({ map: new Map(map), best, ...o });
      snap({ hl: ["let mut length: HashMap<i32, i32> = HashMap::with_capacity(nums.len());"], say: "Mapa je prazna. Ključ je broj, a vrednost dužina niza kome pripada, ali tačna samo na krajevima niza." });
      nums.forEach((x, i) => {
        if (map.has(x)) { snap({ i, x, dup: true, hl: ["if length.contains_key(&x) {"], say: `${x} je već viđen i već je u nekom nizu. Ponovo dodat, spojio bi niz sam sa sobom i dobio pogrešnu dužinu.` }); return; }
        const l = map.get(x - 1) ?? 0, r = map.get(x + 1) ?? 0, joined = l + 1 + r;
        map.set(x, joined); map.set(x - l, joined); map.set(x + r, joined);
        const grew = joined > best; best = Math.max(best, joined);
        snap({ i, x, ends: [x - l, x + r], hl: ["let joined = left + 1 + right;", "length.insert(x - left, joined);", "length.insert(x + right, joined);"], say: !l && !r ? `${x}: ni ${x - 1} ni ${x + 1} nisu viđeni, pa je ${x} niz dužine 1.` : `${x}: ${l ? `levo je niz dužine ${l} (kraj ${x - 1})` : "levo nema niza"}, ${r ? `desno niz dužine ${r} (kraj ${x + 1})` : "desno nema niza"}. Spojeno: ${span(x - l, x + r)}, dužina ${joined}. Upisuje se na oba kraja.${grew ? "" : ""}` });
      });
      snap({ ok: true, answer: best, hl: ["for x in nums {"], say: `Svi brojevi su obrađeni. Najduži niz ima ${numbers(best)}. Prigušene vrednosti su zastarele, ali ih niko više neće čitati: nov broj može da stane samo uz kraj niza, ne u sredinu.` });
      return f;
    },
    draw(f, { nums }) {
      const keys = [...new Set(nums)].sort((a, b) => a - b), n = keys.length, out = [];
      const top = f.ok ? runsOf(nums).find((r) => r.length === f.best) : null;
      out.push(label("in", W / 2, ROW - 14, "nums", { anchor: "middle" }), ...row(nums, (i) => (i === f.i ? (f.dup ? "compare" : "active") : f.i != null && i < f.i ? "seen" : "idle"), { sub: () => "" }));
      out.push(label("map", W / 2, LOW - 14, "length (HashMap), po ključu", { anchor: "middle" }));
      keys.forEach((k, j) => {
        if (!f.map.has(k)) return;
        const state = top ? (top.includes(k) ? "found" : "idle") : k === f.x && !f.dup ? "active" : f.ends?.includes(k) ? "found" : stale(f.map, k) ? "dim" : "idle";
        out.push(mark.cell("m" + k, left(j, n), LOW, S, S, f.map.get(k), { sub: k, size: 18, state }));
      });
      out.push(label("best", W / 2, 154, `best: ${f.best}`, { anchor: "middle" }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Niz uzastopnih vrednosti je određen svojim krajevima. Kad stigne nov broj x, jedini nizovi sa kojima može da se spoji su onaj koji se završava na x − 1 i onaj koji počinje na x + 1. Dovoljno je zato znati dužinu niza na njegovim krajevima.</p>
        <pre>imamo 1..3 i 5..6, stiže 4
length[3] = 3, length[5] = 2   ->   1..6, length[1] = length[6] = 6</pre>`],
      ["Zašto unutrašnje vrednosti smeju da zastare", `
        <p>Broj koji je već u nizu više ne može da bude ni x − 1 ni x + 1 nekog novog broja, osim ako je kraj: unutrašnjem broju su oba suseda već tu, a ponovljen broj se preskače. Zato se unutrašnja vrednost nikad ne čita, i ne mora da se ažurira.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Po broju jedna provera, dva čitanja i tri upisa u mapu. Upisi su najskuplji deo.</p>
        <p><b>Memorija, O(n).</b> Ključ i vrednost za svaki različit broj, dvaput više od skupa.</p>`],
      ["Zamke", `
        <ul><li><b>Ponovljen broj.</b> Bez provere ${code("contains_key")} bi drugi x ponovo sabrao levi i desni niz, a oni već sadrže njega.</li>
        <li><b>Upis za sam x.</b> Potreban je i kad x nije kraj, da bi ga provera ponavljanja našla.</li></ul>`],
      ["Kada vredi", `
        <p>Kad brojevi stižu jedan po jedan, a odgovor treba posle svakog: na primer, najduži niz dana zaredom dok se dnevnik puni. Ostala rešenja bi morala da počnu iz početka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("get(&k).copied().unwrap_or(0)")} pretvara „nema ključa“ u dužinu 0, pa sva četiri slučaja (ima levo, desno, oba, nijedno) idu istim kodom.</li>
        <li>${code("with_capacity")} unapred zauzme mesto za n ključeva, pa mapa ne mora da raste i prepisuje se usput.</li></ul>`],
    ],
  };
  /** Da li je vrednost u mapi zastarela: ključ je unutar dužeg niza. */
  function stale(map, k) { const v = map.get(k); return v > 1 && map.get(k - v + 1) !== v && map.get(k + v - 1) !== v; }

  // ---------- 5. disjunktni skupovi ----------
  const groups = {
    id: "skupovi", tab: "5. Disjunktni skupovi", name: "Disjunktni skupovi", file: "union_find", title: "Spoji svaki broj sa brojem za jedan većim", height: H,
    time: "O(n · α(n))", space: "O(n)",
    lead: "Svaka različita vrednost je čvor. Ako postoji x + 1, skupovi od x i x + 1 se spoje. Na kraju je odgovor veličina najvećeg skupa.",
    pro: "Opšta tehnika: isti kod radi za svaku vezu, ne samo „za jedan veći“", con: "Mapa za redne brojeve plus dva niza, i traženje korena",
    why: [["Prednost", "Lako se prenosi na druge vrste veza."], ["Mana", "Ovde je to više mašinerije nego što problem traži."]],
    frames({ nums }) {
      const values = [...new Set(nums)], n = values.length, index = new Map(values.map((v, i) => [v, i]));
      const parent = values.map((_, i) => i), size = values.map(() => 1), f = [];
      const snap = (o) => f.push({ parent: [...parent], size: [...size], ...o });
      const root = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      snap({ hl: ["let mut parent: Vec<usize> = (0..values.len()).collect();"], say: `Svaka od ${n} različitih vrednosti dobija redni broj i svoj skup veličine 1. Svaki čvor je sam svoj koren.` });
      values.forEach((x, i) => {
        if (!index.has(x + 1)) { snap({ at: i, hl: ["let Some(&next) = index.get(&(x + 1)) else {"], say: `${x + 1} ne postoji, pa se ${x} ni sa čim ne spaja.` }); return; }
        const j = index.get(x + 1), a = root(i), b = root(j);
        const [big, small] = size[a] >= size[b] ? [a, b] : [b, a];
        const was = [size[a], size[b]];
        parent[small] = big; size[big] += size[small];
        snap({ at: i, other: j, link: small, hl: ["parent[small] = big;", "size[big] += size[small];"], say: `${x} i ${x + 1} su susedi. Koren skupa od ${x} je ${values[a]}, a od ${x + 1} je ${values[b]}. ${was[0] === was[1] ? `Skupovi su iste veličine, pa koren ${values[small]} ide ispod ${values[big]}` : `Manji skup (koren ${values[small]}, veličine ${was[small === a ? 0 : 1]}) ide ispod korena ${values[big]}`}. Novi skup ima ${size[big]}.` });
      });
      const best = n ? Math.max(...size) : 0;
      snap({ ok: true, answer: best, hl: ["size.into_iter().max().unwrap_or(0)"], say: n ? `Najveća veličina je ${best}. Veličine koje nisu u korenu su zastarele, ali nikad nisu veće od veličine svog korena, pa najveća vrednost u nizu jeste tačna.` : "Nema čvorova; odgovor je 0." });
      return f;
    },
    draw(f, { nums }) {
      const values = [...new Set(nums)], n = values.length, out = [label("nodes", W / 2, 22, "luk vodi od čvora ka roditelju; ispod korena je veličina skupa", { anchor: "middle" })];
      const rootOf = (i) => { while (f.parent[i] !== i) i = f.parent[i]; return i; };
      const bestRoot = f.ok && n ? f.size.indexOf(Math.max(...f.size)) : -1, Y = 130;
      values.forEach((v, i) => {
        const r = rootOf(i), isRoot = r === i;
        const state = f.ok ? (r === bestRoot ? "found" : "idle") : i === f.at ? "active" : i === f.other ? "compare" : "idle";
        out.push(mark.cell("u" + i, left(i, n), Y, S, S, v, { size: size(v), state, sub: isRoot ? String(f.size[i]) : "" }));
        if (!isRoot) out.push(mark.arc("p" + i, mid(i, n), mid(f.parent[i], n), Y - 2, { state: i === f.link ? "active" : f.ok && r === bestRoot ? "found" : "seen" }));
      });
      return out;
    },
    article: [
      ["Ideja", `
        <p>${concept("disjunktni-skupovi", "Disjunktni skupovi")} dele elemente u grupe koje se samo spajaju. Ovde je veza „x i x + 1 su oba prisutna“, a grupa je tačno jedan niz uzastopnih vrednosti.</p>
        <p>Luk na crtežu vodi od čvora ka roditelju. Koren je sam sebi roditelj, i ispod njega piše veličina skupa.</p>`],
      ["Zašto je tačno", `
        <p>Dva broja su u istom skupu tačno kad između njih postoji lanac x, x + 1, x + 2... u kome je svaki prisutan, jer se spaja samo po toj vezi, i svaka takva veza se spoji. To je definicija niza uzastopnih vrednosti.</p>`],
      ["Dva poboljšanja", `
        <ul><li><b>Manje ispod većeg:</b> čvor padne niže samo kad mu se skup bar udvostruči, pa je put do korena najviše log₂ n.</li>
        <li><b>Prevezivanje na dedu</b> pri traženju korena: svaki pređen put se prepolovi.</li></ul>
        <p>Zajedno daju α(n) po operaciji, što je za svaki stvaran n najviše 4.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · α(n)) u proseku.</b> Mapa za redne brojeve je heš, pa „u proseku“; sam rad sa skupovima je skoro linearan.</p>
        <p><b>Memorija, O(n).</b> Mapa, niz vrednosti, ${code("parent")} i ${code("size")}.</p>`],
      ["Zašto je u merenju sporije", `
        <p>Pored svega što radi skup, ima i traženje korena, koje skače po memoriji. Kod jednog dugog niza ti skokovi su najduži, pa je tamo razlika najveća.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(x).or_insert_with(...)")} dodeli redni broj samo novoj vrednosti, i istovremeno je doda u ${code("values")}. Petlja tako ide redom prvog pojavljivanja, a ne slučajnim redom mape.</li>
        <li>${concept("let-else", "let else")} izlazi iz koraka petlje čim x + 1 ne postoji, bez dodatnog uvlačenja.</li>
        <li>Pomoćna funkcija ${code("root")} je unutar glavne, da bi se kod mogao kopirati na LeetCode u celini.</li></ul>`],
    ],
  };

  LC.start({
    number: 128, title: "Longest Consecutive Sequence", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-consecutive-sequence/",
    meta: {
      date: "2026-12-17", card: "najduzi-deo", summary: "Dužina najdužeg niza uzastopnih vrednosti x, x + 1, ... iz neuređenog niza, u vremenu O(n).",
      topics: ["Hash table", "Array"],
      techniques: ["Union-Find", "Radix sort", "Sorting"],
      structures: ["Union-Find", "HashMap", "HashSet"],
      rust: ["abs_diff", "entry", "let else", "mem::swap", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 44 }],
      presets: [
        { label: "Ponavljanja i negativni", values: { nums: "5, -1, 3, 0, 9, 4, 3, 10, 1, 4, 2" } },
        { label: "LeetCode 1", values: { nums: "100, 4, 200, 1, 3, 2" } },
        { label: "LeetCode 2", values: { nums: "0, 3, 7, 2, 5, 8, 4, 6, 0, 1" } },
        { label: "LeetCode 3", values: { nums: "1, 0, 1, 2" } },
        { label: "Bez suseda", values: { nums: "10, 30, 20, -10" } },
        { label: "Svi isti", values: { nums: "7, 7, 7, 7" } },
        { label: "Prazan", values: { nums: "" } },
      ],
      parse(v) {
        const nums = v.nums.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 999) throw new Error("nums: za prikaz treba broj između −999 i 999.");
          return +t + 0;
        });
        if (nums.length > 12) throw new Error("nums: za prikaz treba najviše 12 brojeva.");
        return { nums };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k); return { nums: Array.from({ length: r(13) }, () => r(16) - 4) }; },
      valid: ({ nums }, v) => v === answerOf(nums),
    },
    scenes: [task, sorting, radix, setStarts, ends, groups],
    compare: {
      nLabel: "broj brojeva u nizu",
      layouts: [["spread", "rasuti po celom opsegu"], ["dense", "gusti, od 0 do n"], ["one_run", "jedan niz, ispremetan"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi ulaz iz zalihe od osam. Oslobađanje ulaza se meri, jer ga funkcija dobija u vlasništvo. Zadatak dozvoljava do 100.000 brojeva.",
      verdictTitle: "Izabrano: sortiranje po bajtovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const faster = (a, b) => (a / b < 1.2 ? `${num(Math.round((a / b - 1) * 100))} % brže` : `${x(a, b)} puta brže`);
        const big = Math.max(...bench.spread.map((r) => r.n)), s = at("spread", big), d = at("dense", big), o = at("one_run", big);
        const NAMES = { spread: "rasute", dense: "guste", one_run: "jedan niz" }, OTHER = { sort_scan: "sortiranje", set_starts: "skup", run_ends: "krajevi", union_find: "disjunktni skupovi" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => { const b = Object.keys(OTHER).reduce((p, k) => (r[k] < r[p] ? k : p)); return r[b] < r.radix_sort * 0.97 ? [`n = ${num(r.n)}, ${NAMES[l]}: ${OTHER[b]} ${faster(r.radix_sort, r[b])}`] : []; }));
        return `<p>Jedino od rešenja sa O(n) koje ne hešira. Za ${num(big)} brojeva je ${x(s.set_starts, s.radix_sort)} puta brže od skupa kod rasutih vrednosti, ${x(d.set_starts, d.radix_sort)} puta kod gustih i ${x(o.set_starts, o.radix_sort)} puta kod jednog niza.</p>
        <ul><li><b>Zašto ne sortiranje:</b> zadatak traži O(n), a sortiranje poređenjem je O(n log n). U merenju je ispod nekoliko stotina brojeva isto, jer izabrano tada i samo zove ${code("sort_unstable")}, a za ${num(big)} rasutih brojeva je ${x(s.sort_scan, s.radix_sort)} puta sporije.</li>
        <li><b>Zašto ne skup i početci:</b> uobičajen odgovor, ali svako pitanje skupu računa heš i skače po memoriji. Kod jednog dugog niza je ${x(o.set_starts, o.radix_sort)} puta sporije.</li>
        <li><b>Zašto ne disjunktni skupovi:</b> sve što radi skup, plus traženje korena: ${x(o.union_find, o.radix_sort)} puta sporije kod jednog niza.</li>
        <li><b>Zašto ne krajevi:</b> tri upisa u mapu po broju, ${x(s.run_ends, s.radix_sort)} puta sporije kod rasutih. Vredi kad brojevi stižu uživo.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde više od 3 %."}</li></ul>`;
      },
      article: [
        ["Pet odgovora, dve porodice", `
          <table><thead><tr><th>rešenje</th><th>kako zna da je x + 1 tu</th><th>vreme</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>stoji odmah iza x</td><td>O(n log n)</td></tr>
          <tr><td>po bajtovima</td><td>stoji odmah iza x</td><td>O(n)</td></tr>
          <tr><td>skup i početci</td><td>pita skup</td><td>O(n) u proseku</td></tr>
          <tr><td>krajevi</td><td>pita mapu</td><td>O(n) u proseku</td></tr>
          <tr><td>disjunktni skupovi</td><td>pita mapu, pa spaja</td><td>O(n · α(n)) u proseku</td></tr></tbody></table>
          <p>Prva dva uređuju, ostala pitaju heš tabelu. Zadatak je pisan sa mišlju na treće, ali O(n) se može dobiti i uređivanjem, ako se ne poredi.</p>`],
        ["Zašto heš gubi od uređivanja", `
          <p>Heš tabela ima stalno vreme po pitanju, ali to stalno vreme je veliko: račun SipHash i skok na nasumično mesto u memoriji. Prolazi po bajtovima čitaju niz redom, a pišu u 256 mesta koja se pomeraju polako. Oba su posao koji procesor radi najbrže.</p>
          <p>Zato su i O(n log n) sortiranje i O(n) uređivanje po bajtovima brži od skupa kod svih veličina u merenju. Prebaci raspored i pogledaj: skup je uvek iznad.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Podaci su već uređeni</b> (datumi iz baze sa ${code("ORDER BY")}): jedan prolaz, bez ičega.</li>
          <li><b>Malo podataka, ili nema zahteva O(n):</b> ${code("sort_unstable")} i prolaz. Najkraće i brzo.</li>
          <li><b>Veliki niz celih brojeva:</b> po bajtovima.</li>
          <li><b>Vrednosti stižu jedna po jedna</b>, a odgovor treba posle svake: dužine na krajevima.</li>
          <li><b>Veza nije „za jedan veći“</b>, nego bilo kakva (isti e-mail, susedna polja): disjunktni skupovi.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0041_first_missing_positive/index.html"><b>First Missing Positive (41)</b></a>: takođe O(n) bez sortiranja poređenjem, ovde zato što vrednost kaže svoje mesto.</li>
          <li><a href="../leetcode_0130_surrounded_regions/index.html"><b>Surrounded Regions (130)</b></a>: disjunktni skupovi nad poljima table.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brži heš.</b> Skup sa jednostavnijom heš funkcijom (FxHash i slični) bi verovatno bio znatno brži (ovde nije mereno; u zadatku 127 je sopstvena heš funkcija ubrzala rešenje oko 2,6 puta), ali LeetCode nema spoljne pakete, a sopstvena heš funkcija u rešenju je varijanta istog postupka.</li>
          <li><b>${code("BTreeSet")}.</b> Uređen skup, pa prolaz: isto što i sortiranje, samo sporije i O(n log n).</li>
          <li><b>Gruba sila.</b> Za svaki broj traži x + 1 prolazom kroz ceo niz: O(n²), više od milijardu koraka za najveći ulaz.</li>
          <li><b>Niz oznaka po vrednosti</b> (kao u zadatku 41). Opseg je dve milijarde vrednosti, pa bi niz bio prevelik.</li></ul>`],
      ],
    },
  });
})();
