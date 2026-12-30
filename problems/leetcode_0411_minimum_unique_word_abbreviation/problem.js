// Minimum Unique Word Abbreviation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (dir, t) => `<a href="../${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 5, MAX_WORDS = 4;

  // ---------- račun ----------
  const has = (mask, i) => ((mask >> i) & 1) === 1;
  const places = (mask) => range(MAX_N).filter((i) => has(mask, i));
  /** Delovi skraćenice: slova koja ostaju i brojevi umesto sakrivenih grupa. */
  const parts = (word, kept) => {
    const out = [];
    let run = 0;
    [...word].forEach((c, i) => { if (!has(kept, i)) run++; else { if (run) out.push(run); out.push(c); run = 0; } });
    return run ? [...out, run] : out;
  };
  const abbr = (word, kept) => parts(word, kept).join("");
  const cost = (word, kept) => parts(word, kept).length;
  const diffOf = (target, w) => (w.length !== target.length ? null : range(target.length).reduce((d, i) => d | (w[i] !== target[i] ? 1 << i : 0), 0));
  /** Prva reč koju zadržana slova ne razdvajaju, ili -1. */
  const firstClash = (target, words, kept) => words.findIndex((w) => { const d = diffOf(target, w); return d != null && !(d & kept); });
  const order = (target) => range(2 ** target.length).sort((a, b) => cost(target, a) - cost(target, b) || a - b);
  const best = (target, words) => order(target).find((k) => firstClash(target, words, k) < 0);
  const bits = (mask, n) => range(n).map((i) => (has(mask, i) ? 1 : 0)).join(" ");
  const quoted = (target, mask) => places(mask).map((i) => `${target[i]} na mestu ${i}`).join(", ");
  const account = (target, kept) => {
    const p = parts(target, kept), nums = p.filter((x) => typeof x === "number").length, l = p.length - nums;
    return [l ? letters(l) : "", nums ? `${nums} ${plural(nums, "broj", "broja", "brojeva")}` : ""].filter(Boolean).join(" + ") + ` = ${p.length}`;
  };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CW = 44, X = (i) => 28 + i * CW;
  /** Reč i rečnik; `kept` je izbor, `at` reč koja se gleda, `note(r)` tekst desno od reči r. */
  const board = ({ target, words }, { kept, at, note, diffs } = {}) => [
    label("tl", 28, 26, kept == null ? "target" : "target: zeleno ostaje, sivo je sakriveno"),
    ...[...target].map((c, i) => mark.cell("t" + i, X(i), 36, CW - 6, 36, c, { size: 19, state: kept == null ? "idle" : has(kept, i) ? "found" : "seen" })),
    label("dl", 28, 102, words.length ? "rečnik: istaknuta su mesta gde se reč razlikuje" : "rečnik je prazan"),
    ...words.flatMap((w, r) => {
      const d = diffOf(target, w), y = 112 + r * 42;
      return [...[...w].map((c, i) => mark.cell(`d${r}_${i}`, X(i), y, CW - 6, 34, c, { size: 17, state: d == null ? "ghost" : diffs === false ? "idle" : !has(d, i) ? "idle" : kept != null && has(kept, i) && (at == null || r <= at) ? "found" : "compare" })),
        ...(r === at ? [mark.cell("eye", 14, y + 7, 8, 20, "", { state: "active" })] : []),
        label("n" + r, 306, y + 22, note?.(r) ?? (d == null ? "druga dužina, ne smeta" : ""))];
    }),
  ];
  /** Desno: skraćenica o kojoj je reč, i kako joj se računa dužina. */
  const side = (target, kept, state = "active", title = "skraćenica") => [label("sl", 500, 26, title), mark.cell("s", 500, 36, 232, 36, kept == null ? "" : abbr(target, kept), { size: 20, state: kept == null ? "ghost" : state }),
    label("sc", 500, 102, kept == null ? "" : `dužina: ${account(target, kept)}`)];
  /** Sve skraćenice, po osam u redu; `look(kept, j)` daje stanje. */
  const grid = (target, masks, y, look) => masks.map((k, j) => mark.cell("g" + k, 28 + (j % 8) * 88, y + Math.floor(j / 8) * 32, 82, 27, abbr(target, k), { size: 14, state: look(k, j) }));
  /** Šta zadržana slova rade jednoj reči. */
  const verdictOf = (target, w, kept) => { const d = diffOf(target, w); return d == null ? "druga dužina, ne smeta" : d & kept ? `razdvaja: ${places(d & kept).map((i) => target[i]).join(", ")}` : "odgovara i ovoj reči"; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najkraća skraćenica koju niko drugi nema", height: 300,
    lead: "U skraćenici broj stoji umesto toliko uzastopnih slova. Traži se <b>najkraća</b> skraćenica reči target koja ne odgovara nijednoj reči iz rečnika. Ceo broj se računa kao jedan znak.",
    frames(input) {
      const { target, words } = input, n = target.length, f = [], win = best(target, words), same = words.filter((w) => w.length === n);
      f.push({ say: `Reč je ${code(target)}. ${words.length ? `U rečniku ${plural(words.length, "je", "su", "je")} ${words.length} ${plural(words.length, "reč", "reči", "reči")}, i nijednoj od njih skraćenica ne sme da odgovara.` : "Rečnik je prazan, pa skraćenica ne može nikome da smeta."}` });
      f.push({ kept: 0, say: `Najkraća moguća je sam broj ${code(n)}: jedan znak. ${same.length ? `Ali on odgovara svakoj reči od ${letters(n)}, a takvih u rečniku ima.` : "Odgovara samo rečima iste dužine, a takvih u rečniku nema."}${same.length < words.length ? " Reči druge dužine ne smetaju nikad, jer skraćenica tačno određuje koliko reč ima slova." : ""}` });
      if (same.length) {
        const r = words.findIndex((w) => w.length === n), d = diffOf(target, words[r]), eq = ((1 << n) - 1) & ~d;
        if (eq) f.push({ kept: eq & -eq, at: r, say: `Zadržano slovo pomaže samo tamo gde se reči razlikuju. Reči ${code(target)} i ${code(words[r])} na mestu ${places(eq)[0]} imaju isto slovo, pa ${code(abbr(target, eq & -eq))} odgovara obema.` });
        f.push({ kept: d & -d, at: r, say: `Na mestu ${places(d)[0]} se razlikuju. Čim to slovo ostane vidljivo, ${code(words[r])} otpada. Dakle: za svaku reč rečnika mora da ostane <b>bar jedno</b> slovo sa mesta gde se ona razlikuje.` });
      }
      const pc = (m) => places(m).length, few = order(target).filter((k) => firstClash(target, words, k) < 0).sort((a, b) => pc(a) - pc(b))[0];
      if (cost(target, few) > cost(target, win)) f.push({ kept: few, at: words.length - 1, say: `Zamka: ${code(abbr(target, few))} zadržava najmanje slova, samo ${pc(few)}. Ali svaka sakrivena grupa dodaje svoj broj, pa je dužina ${cost(target, few)}. <b>Manje slova ne znači kraća skraćenica.</b>` });
      f.push({ kept: win, at: words.length - 1, done: true, answer: abbr(target, win), say: `Odgovor je ${code(abbr(target, win))}, dužine ${cost(target, win)}. ${same.length ? "Svaka reč iste dužine se razlikuje na bar jednom zadržanom mestu, a kraća takva skraćenica ne postoji." : "Kraće od jednog znaka ne može."}` });
      return f;
    },
    draw: (f, input) => [...board(input, { kept: f.kept, at: f.done ? undefined : f.at, note: f.kept == null ? null : (r) => (f.at == null || r <= f.at ? verdictOf(input.target, input.words[r], f.kept) : "") }), ...side(input.target, f.kept, f.done ? "found" : "active", f.done ? "odgovor" : "skraćenica")],
    article: [
      ["Zadatak svojim rečima", `
        <p>Uz ${code("apple")} i rečnik ${code("blade")} odgovor je ${code("a4")}: ${code("blade")} ne počinje slovom a. Uz ${code("blade, plain, amber")} to više nije dovoljno, jer i ${code("amber")} počinje sa a. Dobar odgovor je ${code("1p3")}, dužine 3. Dobri su i ${code("ap3")}, ${code("a3e")} i još neki; kad ih je više, vraća se bilo koji.</p>`],
      ["Dužina nije ni broj znakova ni broj slova", `
        <ul><li>Broj se računa kao <b>jedan</b> znak, i kad ima dve cifre: ${code("s10n")} ima dužinu 3.</li>
        <li>Zato dužina nije ni broj zadržanih slova. Ona je broj zadržanih slova <b>plus</b> broj sakrivenih grupa. Za početni primer su dva slova dovoljna, ali samo kao ${code("1p1l1")}, dužine 5, a tri susedna daju ${code("app2")}, dužine 4.</li></ul>`],
      ["Ključno: maska razlika", `
        <p>Uzmi reč w iste dužine kao target. Skraćenica sa zadržanim slovima na nekim mestima odgovara reči w tačno kad w na <b>svim</b> tim mestima ima ista slova kao target; brojevi samo preskaču, i ne traže ništa.</p>
        <p>Obrni rečenicu. Skraćenica <b>ne</b> odgovara reči w tačno kad je bar jedno zadržano mesto ujedno i mesto na kome se reči razlikuju. Ako je K skup zadržanih mesta, a D skup mesta razlike, uslov je da presek K i D nije prazan. Oba skupa staju u po jedan broj, pa je to jedna operacija: <code>K &amp; D != 0</code>. Vidi ${concept("bitmaska", "Bitmask")}.</p>
        <p>Od cele reči iz rečnika time ostaje jedan jedini broj. Test <code>mask_rule</code> ovu tvrdnju proverava za svaki izbor slova nad 300 nasumičnih parova reči.</p>`],
      ["Reči druge dužine", `
        <p>Iz skraćenice se vidi dužina reči: zbir brojeva plus broj slova. Zato skraćenica reči od pet slova ne može da odgovara reči od četiri ili šest, i takve se odmah preskaču. Ako posle toga ne ostane nijedna, ili je rečnik prazan, odgovor je sam broj n.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Reč ima od 1 do 21 slovo, pa izbora ima najviše 2<sup>21</sup>, oko dva miliona.</li>
        <li>Rečnik ima do 1.000 reči, svaka do 100 slova, ali ne može sve odjednom: za m reči i n slova važi log₂(m) + n ≤ 21. Proizvod m · 2ⁿ je zato najviše 2<sup>21</sup>.</li>
        <li>Target nije u rečniku. Zato cela reč, bez ijednog broja, uvek vredi, i odgovor uvek postoji.</li></ul>`],
    ],
  };

  // ---------- 1. po dužini ----------
  const byLength = {
    id: "po_duzini", tab: "1. Od najkraće", name: "Od najkraće", file: "by_length", technique: ["Brute force", "Sorting"], title: "Sve skraćenice redom, dok jedna ne prođe", height: 420,
    time: "O(m · n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Svih 2ⁿ izbora slova se poređa po dužini skraćenice. Zatim se svaka poredi sa rečima iz rečnika, slovo po slovo. Prva koja ne odgovara nijednoj je odgovor.",
    pro: "Sastavljeno od dva ranija zadatka; tačnost se vidi bez dokaza", con: "I za kratak odgovor prvo napravi i uredi svih 2ⁿ izbora",
    why: [["Prednost", "Čim nešto prođe, gotovo je, jer kraće više ne postoji."], ["Mana", "Izbori koji se ni ne pogledaju ipak moraju da se naprave i urede."]],
    frames(input) {
      const { target, words } = input, n = target.length, f = [], all = order(target);
      f.push({ j: -1, hl: ["let mut order: Vec<(usize, u32)> ="], say: `Reč ima ${letters(n)}, a za svako postoje dve mogućnosti: ostaje ili je sakriveno. Ukupno ${all.length} ${plural(all.length, "skraćenica", "skraćenice", "skraćenica")}.` });
      f.push({ j: -1, sorted: true, hl: ["order.sort_unstable();"], say: `Uređene su po dužini: od ${code(n)}, jednog znaka, do cele reči. Zato je prva koja prođe ujedno i najkraća.` });
      let told = false, word = -1;
      for (let j = 0; j < all.length; j++) {
        const k = all[j], r = firstClash(target, words, k), len = cost(target, k), text = code(abbr(target, k));
        const fresh = len !== word ? `Dužina ${len}. ` : "";
        word = len;
        if (r >= 0) {
          f.push({ j, r, sorted: true, hl: ["if !dictionary.iter().any(|w| fits(w.as_bytes(), &abbr)) {"], say: `${fresh}${text} odgovara i reči ${code(words[r])}, pa otpada.${!told && r < words.length - 1 ? " Ostale reči više nije potrebno gledati." : ""}` });
          if (r < words.length - 1) told = true;
          continue;
        }
        f.push({ j, r: words.length - 1, sorted: true, ok: true, hl: ["return abbr;"], say: `${fresh}${text} ne odgovara nijednoj reči. Sve kraće su već otpale, pa je ovo odgovor.` });
        f.push({ j, r: words.length - 1, sorted: true, ok: true, done: true, answer: abbr(target, k), hl: ["pub fn min_abbreviation"], say: `Odgovor je <b>${abbr(target, k)}</b>. ${plural(j + 1, "Proverena je", "Proverene su", "Provereno je")} ${j + 1} od ${all.length}, a napravljene su i uređene sve.` });
        return f;
      }
    },
    draw(f, input) {
      const { target, words } = input, all = f.sorted ? order(target) : range(2 ** target.length), kept = f.j < 0 ? null : all[f.j];
      return [...board(input, { kept, at: f.done || kept == null || !words.length ? undefined : f.r, diffs: false, note: kept == null ? null : (r) => (r <= f.r ? verdictOf(target, words[r], kept) : "") }), ...side(target, kept, f.ok ? "found" : "active", f.done ? "odgovor" : "skraćenica"),
        label("so", 500, 134, f.sorted ? "ispod: uređene po dužini" : "ispod: kako su napravljene"),
        ...grid(target, all, 286, (k, j) => (j === f.j ? (f.ok ? "found" : "active") : j < f.j ? "seen" : f.done ? "dim" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Zadatak ${problem("leetcode_0320_generalized_abbreviation", "Generalized Abbreviation")} nabraja sve skraćenice jedne reči, a ${problem("leetcode_0408_valid_word_abbreviation", "Valid Word Abbreviation")} proverava da li skraćenica odgovara reči. Ovde se samo spoje, i između njih se doda ${concept("sortiranje", "sortiranje")} po dužini.</p>`],
      ["Zašto je tačno", `
        <p>Svaka skraćenica je tačno jedan izbor zadržanih slova, pa petlja od 0 do 2ⁿ − 1 ne propusti nijednu. Red je po dužini, a staje se kod prve koja ne odgovara nijednoj reči. Sve pre nje su kraće ili jednake, i sve su otpale.</p>`],
      ["Kako se računa dužina", `
        <p>Broje se sva zadržana slova, i od svake sakrivene grupe samo prvo slovo. Mesto i zato ulazi u zbir kad ostaje, kad je prvo u reči, ili kad je slovo pre njega ostalo. Tekst za to ne mora da se napravi, i nije važno koliko cifara broj ima.</p>`],
      ["Zašto se u spisku čuva samo broj", `
        <p>Za 21 slovo izbora ima preko dva miliona. Kao gotovi tekstovi bi zauzeli po 24 bajta, i još po jedan komad na heap-u za slova. Ovako je svaki par od 16 bajtova, a tekst se pravi tek kad skraćenica dođe na red.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · 2ⁿ)</b>: u najgorem slučaju se svaka od 2ⁿ skraćenica poredi sa svih m reči, po do n koraka. Samo uređivanje je O(n · 2ⁿ), i ono se plaća uvek. <b>Memorija, O(2ⁿ)</b>: spisak izbora, za 21 slovo oko 32 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi <code>(dužina, izbor)</code> se porede prvo po dužini, pa <code>sort_unstable</code> bez ikakvog dodatka daje traženi red.</li>
        <li><code>word.get(at)</code> vraća <code>None</code> kad broj preskoči kraj reči, pa kraće reči same otpadnu. Vidi ${concept("get", "get")}.</li>
        <li>Provera vodeće nule iz zadatka 408 ovde nije potrebna, jer skraćenice pravi sam program.</li></ul>`],
    ],
  };

  // ---------- 2. sve maske ----------
  const masks = {
    id: "sve_maske", tab: "2. Maske razlika", name: "Maske razlika", file: "all_masks", technique: ["Bitmask"], title: "Reč iz rečnika postaje jedan broj", height: 420,
    time: "O(m · 2ⁿ)", space: "O(m)",
    lead: "Za svaku reč iste dužine se jednom zapiše gde se razlikuje od target. Zatim se prođu svi izbori slova, a provera jedne reči je jedan presek.",
    pro: "Bez uređivanja i bez tekstova; dužina i provera su po nekoliko operacija nad bitovima", con: "Uvek prođe kroz svih 2ⁿ izbora, i kad je odgovor očigledan",
    why: [["Prednost", "Kratak kod, bez rekurzije, i vreme koje skoro ne zavisi od sadržaja reči."], ["Mana", "Za reč od 21 slova prolazi kroz dva miliona izbora i kad je u rečniku samo jedna reč."]],
    frames(input) {
      const { target, words } = input, n = target.length, f = [], all = (1 << n) - 1, D = words.map((w) => diffOf(target, w));
      let win = all, told = false, shown = false;
      f.push({ diffs: 0, k: null, win: null, hl: ["let word = target.as_bytes();"], say: `Slova se više neće porediti stalno iznova. Svaka reč rečnika se jednom prevede u masku: jedinica tamo gde se razlikuje od ${code(target)}.` });
      words.forEach((w, r) => f.push({ diffs: r + 1, at: r, k: null, win: null, hl: D[r] == null ? ["let same_length = dictionary.iter().filter(|w| w.len() == n);"] : ["pairs.fold(0_u32, |d, (i, (a, &b))| d | u32::from(a != b) << i)"], say: D[r] == null ? `${code(w)} ima ${letters(w.length)}, a ne ${n}. Nijedna skraćenica reči ${code(target)} joj ne odgovara, pa se izbacuje.` : `${code(w)}: ${places(D[r]).length === 1 ? "razlika je samo" : "razlike su"} ${quoted(target, D[r])}. Maska, pisana od prvog slova, je ${code(bits(D[r], n))}.` }));
      f.push({ diffs: words.length, k: null, win, hl: ["let (mut best, mut shortest) = (all, n as u32);"], say: `Polazi se od cele reči. Ona uvek vredi, jer ${code(target)} nije u rečniku. Njena dužina je ${n}.` });
      for (let k = 0; k < all; k++) {
        const len = cost(target, k), text = code(abbr(target, k)), old = cost(target, win);
        if (len >= old) { f.push({ diffs: words.length, k, win, skip: true, hl: ["if now < shortest"], say: shown ? `${text}: dužina ${len}, nije kraće od ${old}.` : `${text} ima dužinu ${len}, a najbolja do sada ${old}. Rečnik se zato ni ne gleda: dužina je dva brojanja bitova, a reči može biti hiljadu.` }); shown = true; continue; }
        const r = firstClash(target, words, k);
        if (r >= 0) { f.push({ diffs: words.length, k, win, at: r, fail: true, hl: ["diffs.iter().all(|d| d & kept != 0)"], say: `${text}, dužina ${len}: presek sa maskom reči ${code(words[r])} je prazan${told ? "" : ", dakle nijedno zadržano slovo nije na mestu razlike"}. Otpada.` }); told = true; continue; }
        win = k;
        f.push({ diffs: words.length, k, win, hl: ["(best, shortest) = (kept, now);"], say: `${text}: ${D.some((d) => d != null) ? "presek sa svakom maskom je neprazan" : "nema nijedne maske koja bi smetala"}, a dužina ${len} je manja od ${old}. <b>Nova najbolja.</b>` });
      }
      f.push({ diffs: words.length, k: null, win, done: true, answer: abbr(target, win), hl: ["pub fn min_abbreviation"], say: `Svi izbori su prošli. Odgovor je <b>${abbr(target, win)}</b>, dužine ${cost(target, win)}. Tekst se pravi tek sada, jednom.` });
      return f;
    },
    draw(f, input) {
      const { target, words } = input, n = target.length, kept = f.done ? f.win : f.k;
      return [...board(input, { kept, at: f.at, note: (r) => { const d = diffOf(target, words[r]); return r >= f.diffs ? "" : d == null ? "druga dužina, izbačena" : `maska: ${bits(d, n)}`; } }),
        ...side(target, f.k ?? f.win, f.done || f.k != null && f.k === f.win ? "found" : "active", f.done ? "odgovor" : f.k == null ? (f.win == null ? "skraćenica" : "najbolja do sada") : "skraćenica"),
        label("bs", 500, 134, f.k == null || f.win == null ? "" : `najbolja do sada: ${abbr(target, f.win)}`),
        ...grid(target, range(2 ** n), 286, (k) => (f.win === k ? "found" : k === f.k ? (f.fail ? "compare" : "active") : f.done || (f.k != null && k < f.k) ? "seen" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Provera iz prethodnog rešenja svaki put iznova čita iste reči. A o svakoj je bitno samo gde se razlikuje od target. To se izračuna jednom, i zapiše u jedan broj.</p>`],
      ["Zašto je tačno", `
        <p>Skraćenica razdvaja target i reč w iste dužine tačno kad maska zadržanih slova seče masku razlika. Dokaz je na strani zadatka: ako seku, na tom mestu skraćenica traži slovo koje w nema. Ako ne seku, sva zadržana slova su jednaka u obe reči, a brojevi preskaču ostatak, pa skraćenica odgovara i jednoj i drugoj.</p>
        <p>Petlja prođe sve izbore i pamti najkraći koji seče svaku masku, dakle baš ono što se traži.</p>`],
      ["Dužina iz bitova", `
        <p>Zadržana slova broji ${concept("trailing-zeros-i-count-ones", "count_ones")}. Grupe sakrivenih se broje po svom početku: slovo je sakriveno, a prethodno nije. To je <code>hidden &amp; !(hidden &lt;&lt; 1)</code>. Pomeranjem za jedno mesto svaki bit kaže da li je <i>prethodno</i> slovo sakriveno, pa posle preseka ostane po jedna jedinica iz svake grupe.</p>`],
      ["Zašto prvo dužina, pa rečnik", `
        <p>Dužina se računa u nekoliko operacija, a provera može da prođe kroz hiljadu maski. Čim postoji dobra skraćenica dužine 4, sve duže i jednake otpadaju bez ijednog pogleda u rečnik.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · 2ⁿ)</b>. Zbog uslova iz zadatka to je najviše oko dva miliona preseka, uz još 2ⁿ računanja dužine. <b>Memorija, O(m)</b>: po jedan broj za svaku reč iste dužine.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fold", "fold")} skuplja bitove. <code>u32::from(a != b)</code> je 1 kad se slova razlikuju, pa se pomeri na svoje mesto.</li>
        <li><code>&lt;&lt;</code> ima prednost nad <code>|</code>, pa zagrade nisu potrebne. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li><code>all</code> nad praznim spiskom vraća <code>true</code>, pa prazan rečnik nije poseban slučaj. Vidi ${concept("any-i-all", "any i all")}.</li></ul>`],
    ],
  };

  // ---------- 3. pretraga sa odsecanjem ----------
  /** Celo stablo pretrage, unapred: čvor ima izbor, roditelja, ishod i mesto na slici. */
  const grow = ({ target, words }) => {
    const n = target.length, D = words.map((w) => diffOf(target, w)), nodes = [];
    let win = (1 << n) - 1;
    const go = (kept, banned, parent, depth, bit) => {
      const node = { id: nodes.length, kept, parent, depth, bit, before: win, kids: [] };
      nodes.push(node);
      if (parent) parent.kids.push(node);
      if (cost(target, kept) >= cost(target, win)) { node.end = "cut"; return; }
      const r = D.findIndex((d) => d != null && !(d & kept));
      if (r < 0) { node.end = "win"; win = kept; return; }
      node.r = r; node.open = D[r]; node.banned = banned & D[r];
      for (const i of places(D[r] & ~banned)) { go(kept | (1 << i), banned, node, depth + 1, i); banned |= 1 << i; }
      if (!node.kids.length) node.end = "dead";
    };
    go(0, 0, null, 0, null);
    let leaf = 0;
    const place = (v) => { if (!v.kids.length) v.at = leaf++; else { v.kids.forEach(place); v.at = (v.kids[0].at + v.kids.at(-1).at) / 2; } };
    place(nodes[0]);
    return { nodes, leaves: leaf, win };
  };
  const search = {
    id: "odsecanje", tab: "3. Pretraga sa odsecanjem", name: "Pretraga sa odsecanjem", file: "pruned_search", best: true, technique: ["Backtracking", "Bitmask", "Pruning"], title: "Zadržava se samo slovo koje nekog razdvaja", height: 500,
    time: "O(m · 2ⁿ)", space: "O(m + n)",
    lead: "Kreće se od sakrivene cele reči. Dok postoji reč koju skraćenica ne razdvaja, bira se jedno od slova na kojima se ta reč razlikuje. Grana se napušta čim nije kraća od najbolje nađene.",
    pro: "Broj koraka zavisi od toga koliko se reči prepliću, a ne od 2ⁿ", con: "Najgori slučaj na papiru je isti; kod je duži od obične petlje",
    why: [["Zašto je izabrano", "Slova koja ništa ne razdvajaju se nikad ne probaju, a loše grane se odsecaju odmah."], ["Ključ", "Novo zadržano slovo nikad ne skraćuje skraćenicu, pa je dužina u čvoru donja granica za celu granu."]],
    frames(input) {
      const { target, words } = input, f = [], { nodes, win } = grow(input);
      let cut = false, ban = false, split = false;
      f.push({ seen: 0, node: null, win: (1 << target.length) - 1, hl: ["let mut search = Search {"], say: `Maske razlika su iste kao u prethodnom rešenju. Najbolja za početak je cela reč, dužine ${target.length}. Pretraga kreće od toga da je sve sakriveno.` });
      for (const v of nodes) {
        const text = code(abbr(target, v.kept)), len = cost(target, v.kept), old = cost(target, v.before);
        const come = v.bit == null ? "" : `Ostaje i <b>${target[v.bit]}</b> sa mesta ${v.bit}: `;
        if (v.end === "cut") { f.push({ seen: v.id + 1, node: v.id, win: v.before, hl: ["if length >= self.shortest {"], say: `${come}${text} ima dužinu ${len}, a najbolja ${old}. ${cut ? "Grana se odseca." : "Dalje se ne ide: svako novo slovo dužinu može samo da uveća ili ostavi istom."}` }); cut = true; continue; }
        if (v.end === "win") { f.push({ seen: v.id + 1, node: v.id, win: v.kept, hl: ["(self.best, self.shortest) = (kept, length);"], say: `${come}${text}. Nema više nijedne reči koju ne razdvaja, a dužina ${len} je manja od ${old}. <b>Nova najbolja.</b>` }); continue; }
        const free = places(v.open & ~v.banned).map((i) => target[i]).join(", "), w = code(words[v.r]);
        f.push({ seen: v.id + 1, node: v.id, win: v.before, r: v.r, hl: ["let open = self.diffs.iter().find(|d| *d & kept == 0);"], say: `${come}${text} još odgovara reči ${w}. ${v.end === "dead" ? "Sva slova koja bi je razdvojila su već probana u ranijim granama, pa se ovde nema šta dodati." : `${places(v.open & ~v.banned).length === 1 ? "Izbora nema, mora da ostane:" : split ? "Bira se između:" : "Zato bar jedno slovo sa mesta gde se razlikuju mora da ostane:"} ${free}.`}${v.banned && v.end !== "dead" ? ` Bez ${places(v.banned).map((i) => target[i]).join(", ")}: ${ban ? "to je već probano levo." : "izbori sa tim slovom su svi već obrađeni u grani levo, pa bi se samo ponavljali."}` : ""}` });
        split = true; if (v.banned) ban = true;
      }
      f.push({ seen: nodes.length, node: null, win, done: true, answer: abbr(target, win), hl: ["pub fn min_abbreviation"], say: `Odgovor je <b>${abbr(target, win)}</b>, dužine ${cost(target, win)}. ${plural(nodes.length, "Bio je", "Bila su", "Bilo je")} ${nodes.length} ${plural(nodes.length, "poziv", "poziva", "poziva")}, a svih izbora ima ${2 ** target.length}.` });
      return f;
    },
    draw(f, input) {
      const { target } = input, { nodes, leaves } = grow(input), v = f.node == null ? null : nodes[f.node], kept = f.done ? f.win : v?.kept;
      const lw = Math.min(110, 720 / leaves), w = Math.min(80, lw - 6), at = (u) => ({ x: W / 2 + (u.at - (leaves - 1) / 2) * lw, y: 296 + u.depth * 52 });
      const path = new Set(); for (let u = v; u; u = u.parent) path.add(u.id);
      const tree = nodes.slice(0, f.seen).flatMap((u) => {
        const p = at(u), q = u.parent && at(u.parent), state = u.kept === f.win && u.end === "win" ? "found" : u.id === f.node ? (u.end ? "compare" : "active") : u.end === "cut" || u.end === "dead" ? "ghost" : path.has(u.id) ? "active" : "seen";
        return [...(q ? [mark.link("e" + u.id, q.x, q.y + 30, p.x, p.y, { state: path.has(u.id) ? "active" : "idle" })] : []), mark.cell("v" + u.id, p.x - w / 2, p.y, w, 30, abbr(target, u.kept), { size: 14, state })];
      });
      return [...board(input, { kept, at: f.r, note: (r) => (kept == null || (f.r != null && r > f.r) ? null : verdictOf(target, input.words[r], kept)) }),
        ...side(target, v ? v.kept : f.win, f.done || (v && v.end === "win") ? "found" : "active", f.done ? "odgovor" : v ? "skraćenica" : "najbolja do sada"),
        label("bs", 500, 134, v ? `najbolja do sada: ${abbr(target, f.win)}` : ""), ...tree];
    },
    article: [
      ["Ideja", `
        <p>Prolaz kroz sve izbore troši vreme i na one u kojima ostaje slovo koje nikog ne razdvaja. Ovde se ide obrnuto: prvo se nađe reč koja smeta, pa se slovo bira samo među mestima gde se ona razlikuje. Slova koja su u svim rečima ista nikad ne dođu na red.</p>`],
      ["Zašto se ne propušta najbolja", `
        <p>Reč koja smeta mora da bude razdvojena, dakle bar jedno slovo iz njene maske ostaje u svakom dobrom rešenju. Grane probaju svako od njih, pa je bar jedna na pravom putu.</p>
        <p>Kad nijedna reč više ne smeta, dalje se ne dodaje ništa. To ne gubi ništa, iz istog razloga iz kog radi odsecanje: slovo više ne može da skrati skraćenicu.</p>`],
      ["Zašto novo slovo nikad ne skraćuje", `
        <p>Kad sakriveno slovo postane vidljivo, broj slova poraste za 1. Broj sakrivenih grupa se menja ovako:</p>
        <ul><li>slovo je bilo <b>u sredini</b> grupe: grupa se podeli na dve, ukupno +2;</li>
        <li>bilo je <b>na ivici</b> grupe: grupa ostaje, samo manja, ukupno +1;</li>
        <li>bilo je <b>cela</b> grupa: ona nestane, ukupno 0.</li></ul>
        <p>Nijedan slučaj nije manji od nule. Dužina u čvoru je zato donja granica za sve ispod njega, i to je celo ${concept("odsecanje", "odsecanje")}.</p>`],
      ["Zašto se probana slova zabranjuju", `
        <p>Neka se bira između p i l. Leva grana prođe sve izbore u kojima p ostaje, i sa l i bez njega. Desna zato treba da obradi samo one <b>bez</b> p. Slova iz ranijih grana idu u <code>banned</code>, pa se do svakog izbora stiže najviše jednom, i poziva nikad nema više od 2ⁿ.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · 2ⁿ)</b> u najgorem slučaju, isto kao kod svih maski. U praksi je poziva mnogo manje; koliko, piše u poređenju. <b>Memorija, O(m + n)</b>: maske, i dubina rekurzije do n.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>choices &amp; choices.wrapping_neg()</code> izdvaja najnižu jedinicu. Tip <code>u32</code> nema negativne brojeve, pa se umesto minusa koristi ${concept("wrapping-neg", "wrapping_neg")}.</li>
        <li>Struktura <code>Search</code> čuva ono što je svim pozivima zajedničko, pa kroz rekurziju idu samo dva broja.</li>
        <li>${concept("let-else", "let … else")} odvaja uspeh, kad više niko ne smeta, od daljeg grananja. <code>&amp;open</code> odmah kopira broj, pa maske nisu pozajmljene dok rekurzija menja <code>self</code>.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 411, title: "Minimum Unique Word Abbreviation", difficulty: "Teško", url: "https://leetcode.com/problems/minimum-unique-word-abbreviation/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: brojevi umesto slova se u programima ne sreću, a za kratku jedinstvenu oznaku (skraćeni heš, id) dovoljan je najkraći početak koji se razlikuje od suseda u uređenom spisku; skupovi kao maske su već na kartici skup-osobina",
      summary: "Nađi najkraću skraćenicu reči koja ne odgovara nijednoj reči iz rečnika.",
      topics: ["Bit manipulation", "Strings"],
      techniques: ["Backtracking", "Bitmask", "Brute force", "Pruning", "Sorting"],
      structures: ["Bitmask", "String", "Vec"],
      rust: ["any and all", "Bit shifts", "fold", "get", "let else", "trailing_zeros and count_ones", "wrapping_neg", "zip"],
    },
    input: {
      fields: [{ id: "target", label: "target", size: 8 }, { id: "words", label: "rečnik", size: 30 }],
      presets: [
        { label: "Zamka: manje slova, a duže", values: { target: "apple", words: "apnee, oppie, ample, pear" } },
        { label: "LeetCode 1", values: { target: "apple", words: "blade" } },
        { label: "LeetCode 2", values: { target: "apple", words: "blade, plain, amber" } },
        { label: "Prazan rečnik", values: { target: "apple", words: "" } },
        { label: "Samo druge dužine", values: { target: "sat", words: "sati, sa" } },
        { label: "Svako slovo mora da ostane", values: { target: "rok", words: "sok, rak, rob" } },
      ],
      parse(q) {
        const target = q.target.trim(), words = q.words.split(",").map((s) => s.trim()).filter(Boolean);
        if (!/^[a-z]+$/.test(target) || target.length > MAX_N) throw new Error(`target: za prikaz ima od 1 do ${MAX_N} malih slova engleske abecede.`);
        if (words.length > MAX_WORDS || words.some((w) => !/^[a-z]+$/.test(w) || w.length > MAX_N + 1)) throw new Error(`rečnik: za prikaz najviše ${MAX_WORDS} reči, svaka do ${MAX_N + 1} malih slova, razdvojene zarezom.`);
        if (words.includes(target)) throw new Error("rečnik: target ne sme da bude u rečniku.");
        return { target, words };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), word = (n) => range(n).map(() => "abc"[pick(3)]).join(""), target = word(1 + pick(MAX_N));
        const near = () => { const w = [...target]; for (let i = 0; i <= pick(2); i++) w[pick(w.length)] = "abc"[pick(3)]; return w.join(""); };
        return { target, words: range(pick(MAX_WORDS + 1)).map(() => (rnd() < 0.2 ? word(1 + pick(MAX_N + 1)) : near())).filter((w) => w !== target) };
      },
      /** Nezavisno od scena: skraćenice kao obrasci sa tačkama, bez maski. */
      valid({ target, words }, ans) {
        const fits = (a, w) => new RegExp(`^${a.replace(/\d+/g, (d) => `.{${d}}`)}$`).test(w), len = (a) => a.match(/\d+|[a-z]/g).length;
        const good = (a) => fits(a, target) && !words.some((w) => fits(a, w));
        let all = [""];
        for (const c of target) all = all.flatMap((a) => [a + c, a + "."]);
        const texts = all.map((a) => a.replace(/\.+/g, (d) => d.length));
        return good(ans) && len(ans) === Math.min(...texts.filter(good).map(len));
      },
    },
    scenes: [task, byLength, masks, search],
    compare: {
      nLabel: "broj slova u target",
      layouts: [["one", "jedna reč u rečniku"], ["random", "pun rečnik, slova a i b"], ["close", "pun rečnik, skoro iste reči"]],
      race: [5, 8, 11, 14, 17, 21],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju reč i rečnik. Pun rečnik ima onoliko reči koliko zadatak dozvoljava za tu dužinu: 1.000 do 11 slova, 128 za 14, 16 za 17 i jednu za 21. Skoro iste reči se razlikuju na najviše tri mesta. U vreme ulazi i oslobađanje rečnika, jednako za sva rešenja.",
      verdictTitle: "Izabrano: pretraga sa odsecanjem",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { one: "jedna reč", random: "pun rečnik", close: "skoro iste reči" }, names = { by_length: "od najkraće", all_masks: "maske razlika" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.pruned_search * 0.97).map((k) => `${names[k]}, ${kinds[l]}, ${letters(r.n)}: ${t(r[k])} prema ${t(r.pruned_search)}`)));
        const o = at("one", 21), r = at("random", 14), c = at("close", 17), s = at("random", 5);
        const tight = Object.values(bench).flat().filter((v) => v.n >= 11).sort((a, b) => a.all_masks / a.pruned_search - b.all_masks / b.pruned_search)[0];
        return `<p>U najgorem slučaju je jednako dobra kao prolaz kroz sve maske, a u merenju mnogo brža kad je reč dugačka. Za 21 slovo i jednu reč u rečniku traje ${t(o.pruned_search)}.</p>
        <ul><li><b>Zašto ne sve maske:</b> isti ulaz traje ${t(o.all_masks)}, jer se prođe svih 2.097.152 izbora. Pretraga ima ${num(o.nodes)} ${plural(o.nodes, "poziv", "poziva", "poziva")}. Za 14 slova i pun rečnik je ${t(r.all_masks)} prema ${t(r.pruned_search)}, uz prosečno ${num(r.nodes)} poziva umesto 16.384 izbora.</li>
        <li><b>Zašto ne od najkraće:</b> za 21 slovo ${t(o.by_length)}, još ${x(o.by_length, o.all_masks)} puta sporije od svih maski. Kad su reči skoro iste, mora da ostane mnogo slova, pa se odgovor nađe kasno: za 17 slova ${t(c.by_length)} prema ${t(c.pruned_search)}.</li>
        <li><b>Kad je svejedno:</b> uz reč od 5 slova i 1.000 reči u rečniku sve maske traju ${t(s.all_masks)}, a pretraga ${t(s.pruned_search)}. Tu skoro sve vreme ode na čitanje i oslobađanje rečnika, a izbora ima samo 32.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u ovom merenju ni na jednoj veličini za više od 3 %."} Za reči od bar 11 slova prednost nad svim maskama je najmanje ${x(tight.all_masks, tight.pruned_search)} puta.</li></ul>`;
      },
      article: [
        ["Šta se plaća", `
          <table><thead><tr><th>rešenje</th><th>izbori koji se gledaju</th><th>provera jedne reči</th></tr></thead><tbody>
          <tr><td>od najkraće</td><td>svi se naprave i urede, proveravaju se do prvog dobrog</td><td>slovo po slovo</td></tr>
          <tr><td>maske razlika</td><td>svi, ali se duži od najboljeg ne proveravaju</td><td>jedan presek</td></tr>
          <tr><td>pretraga sa odsecanjem</td><td>samo oni u kojima svako slovo nekog razdvaja</td><td>jedan presek</td></tr></tbody></table>`],
        ["Šta je ovo u stvari", `
          <p>Dati su skupovi mesta, po jedan za svaku reč, a traži se izbor koji iz svakog uzima bar po jedno. To je poznat problem pogađanja skupova (engleski <i>hitting set</i>), ista stvar kao pokrivanje skupovima gledano sa druge strane. Za njega se ne zna način koji je uvek brz, pa se i ovde oslanja na male granice: n je najviše 21.</p>
          <p>Neobična je samo cena. Ne broji se koliko je mesta uzeto, nego i koliko je rupa između njih ostalo. Odsecanje i dalje radi, jer i ta cena sa svakim novim mestom raste ili stoji.</p>`],
        ["Red kojim se reči uzimaju", `
          <p>Pretraga uzima prvu reč koja smeta, redom iz rečnika. Probana su i dva doterivanja: maske unapred uređene po broju jedinica, i u svakom čvoru biranje reči sa najmanje mogućnosti (${concept("najmanje-mogucnosti-prvo", "najmanje mogućnosti prvo")}). Uređivanje je na punom rečniku od 14 slova smanjilo broj poziva oko četiri puta i ubrzalo pretragu. Ali za 1.000 reči i 8 slova je samo ono koštalo više nego što je uštedelo, pa je pretraga gubila od prolaza kroz sve maske. Ostao je najjednostavniji oblik, koji od prolaza kroz sve maske može da zaostane samo za najkraće reči, i to malo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pohlepno biranje:</b> uvek uzmi slovo koje razdvaja najviše reči. Brzo je, ali nije tačno, jer ne vidi ni kasnije preklapanje ni cenu rupa.</li>
          <li><b>Pretraga po dužini:</b> prvo sve skraćenice dužine 1, pa 2, i tako redom. Ne mora sve da napravi unapred, ali za reči koje su skoro iste ipak prođe skoro sve.</li>
          <li><b>Izbacivanje suvišnih maski:</b> reč čija maska sadrži masku druge reči ne donosi ništa novo. Poređenje svih parova za 1.000 reči je pola miliona provera, dakle više nego što cela pretraga traži.</li></ul>`],
      ],
    },
  });
})();
