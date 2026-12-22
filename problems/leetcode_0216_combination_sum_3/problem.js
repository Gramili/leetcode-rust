// Combination Sum III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digitsOf = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const choices = (n) => `${n} ${plural(n, "izbor", "izbora", "izbora")}`;
  const arrive = (n) => `${plural(n, "stiže", "stižu", "stiže")} ${choices(n)}`;
  const span = (a, b) => (a === b ? `${a}` : b === a + 1 ? `${a} i ${b}` : `${a}–${b}`);

  // ---------- račun ----------
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const total = (set) => set.reduce((a, b) => a + b, 0);
  const sumText = (set) => `${set.join(" + ")} = ${total(set)}`;
  const choose = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
  const least = (from, count) => (count * (2 * from + count - 1)) / 2; // from + (from + 1) + ...
  const most = (count) => (count * (19 - count)) / 2; // 9 + 8 + ...
  const fromMask = (mask) => NINE.filter((d) => (mask >> (d - 1)) & 1);
  const solve = (k, n) => Array.from({ length: 512 }, (_, m) => fromMask(m)).filter((c) => c.length === k && total(c) === n).sort((a, b) => { const i = a.findIndex((v, j) => v !== b[j]); return i < 0 ? 0 : a[i] - b[i]; });

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const X = (d) => 20 + (d - 1) * 44;
  const digits = (y, state, name = "ponuđene cifre") => [label("dl", 20, y - 10, name), ...NINE.map((d) => mark.cell("d" + d, X(d), y, 38, 38, d, { size: 18, state: state(d) }))];
  /** Nađeni izbori u redovima po šest; `last` ističe poslednji. */
  const foundRows = (y, found, last) => [
    label("fl", 20, y - 8, found.length ? `nađeno: ${found.length}` : "nađeno: ništa"),
    ...found.map((c, i) => mark.cell("f" + c.join(""), 20 + (i % 6) * 120, y + Math.floor(i / 6) * 34, 114, 28, c.join(" "), { size: c.length > 8 ? 10 : c.length > 6 ? 12 : 14, state: last == null || i === found.length - 1 ? "found" : "seen" }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji zbirovi uopšte mogu da nastanu", height: 290,
    lead: "Od cifara 1 do 9 izaberi tačno k različitih, tako da im zbir bude n. Nabroj sve takve izbore, svaki jednom.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Ponuđene su uvek iste cifre, od 1 do 9, i svaka sme da se uzme najviše jednom. Zadaju se samo dva broja: koliko cifara (k) i koliki zbir (n). Za k = 3 i n = 7 postoji jedan izbor, 1 2 4. Za k = 3 i n = 9 ih je tri: 1 2 6, 1 3 5 i 2 3 4.</p>`],
      ["Šta je isti izbor", `
        <p>Redosled nije važan: 3 8 9 i 9 3 8 su isti izbor, i u rezultatu sme da bude samo jednom. Zato se dogovori red, na primer rastući, pa svaki izbor ima tačno jedan zapis. Vidi ${concept("kombinacije", "Kombinacije")}.</p>`],
      ["Ključno zapažanje", `
        <p>Najmanji zbir k cifara je 1 + 2 + … + k, a najveći 9 + 8 + …, ukupno k sabiraka. Zbir izvan tih granica je nemoguć, i to se vidi bez ikakve pretrage.</p>
        <p>Važi i više: <b>svaki zbir između granica je moguć</b>. Kreni od najmanjeg izbora i podiži po jednu cifru za 1, uvek najveću koja još može. Zbir raste tačno za 1, dakle ne preskače ništa, sve do najvećeg. Pitanje „može li“ tako ima tačan odgovor, a košta dva poređenja.</p>`],
      ["Zašto je to važno usred biranja", `
        <p>Isto pitanje može da se postavi i kad je deo cifara već izabran: može li se sa preostalim ciframa, većim od poslednje, skupiti preostali zbir? I one su uzastopni brojevi, pa važi isto obrazloženje. Zato pretraga nikad ne mora da uđe u granu bez rešenja. Kod proizvoljnih brojeva, kao u <a href="../leetcode_0039_combination_sum/index.html#dostizni">zadatku 39</a>, to nije tako: od brojeva 4, 6 i 8 ne nastaje nijedan neparan zbir, iako je između granica.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>k je od 2 do 9, a n od 1 do 60. Najveći mogući zbir je 45, pa za mnoge dozvoljene ulaze rešenja nema, i vraća se prazan spisak.</li>
        <li>Svih izbora, za sve k zajedno, ima 2⁹ = 512. Zadatak je dakle mali, i svako tačno rešenje je dovoljno brzo. Zanimljivo je koliko posla može da se izbegne.</li></ul>`],
    ],
    frames({ k, n }) {
      const f = [], low = least(1, k), high = most(k), all = solve(k, n);
      f.push({ set: [], say: `Treba izabrati ${k} od devet cifara, tako da zbir bude ${n}. ${k === 9 ? "To je samo jedna grupa, sve cifre." : `Grupa od po ${k} ${plural(k, "cifru", "cifre", "cifara")} ima ${choose(9, k)}. Koliko njih treba pogledati?`}` });
      f.push({ set: NINE.slice(0, k), sum: low, say: `Najmanji mogući zbir daju prve cifre: ${sumText(NINE.slice(0, k))}.${k === 9 ? " To su ujedno i sve, pa je 45 jedini moguć zbir." : ""}${n < low ? ` A traži se ${n}. Manje od ovoga ne može nikako.` : ""}` });
      if (n >= low && k < 9) f.push({ set: NINE.slice(9 - k), sum: high, say: `Najveći zbir daju poslednje: ${sumText(NINE.slice(9 - k))}.${n > high ? ` Više od ovoga ne može nikako, a traži se ${n}.` : ` Traženih ${n} je u granicama.`}`, edge: true });
      if (n < low || n > high) {
        f.push({ set: [], found: [], answer: [], say: `${k === 9 && n > high ? `Traži se ${n}, a više od 45 ne može. ` : ""}Odgovor je prazan spisak, i to bez ijedne isprobane grupe.` });
        return f;
      }
      const cur = NINE.slice(0, k);
      let first = true;
      if (n > low) f.push({ set: [...cur], sum: low, again: true, say: "A zbirovi između? Nazad na najmanji izbor. Najveća cifra se podiže za po 1, i zbir svaki put poraste tačno za 1." });
      for (let p = k - 1; p >= 0 && total(cur) < n; p--) {
        const was = cur[p], by = Math.min(n - total(cur), 9 - (k - 1 - p) - was);
        if (!by) continue;
        cur[p] += by;
        f.push({ set: [...cur], sum: total(cur), moved: cur[p], say: `Cifra ${was} se popne na ${cur[p]}. Usput su prošli svi zbirovi od ${total(cur) - by} do ${total(cur)}.${total(cur) === n ? " Stiglo se do traženog." : first ? " Dalje ne može, pa je na redu cifra pre nje." : ""}` });
        first = false;
      }
      f.push({ set: [...cur], sum: n, reached: true, say: `${low === high ? "" : `Zato je moguć <b>svaki</b> zbir od ${low} do ${high}. `}Dva poređenja su dovoljna da se zna ima li rešenja, i ovde ga ima. Isto pitanje može da se ponovi posle svake izabrane cifre.` });
      f.push({ set: [], found: all, answer: all, say: `Svih izbora ima ${all.length}. Bez tog pitanja bi se do njih došlo tek posle ${choose(9, k)} ${plural(choose(9, k), "grupe", "grupe", "grupa")}.` });
      return f;
    },
    draw(f, { k, n }) {
      const m = digits(34, (d) => (f.set.includes(d) ? (f.reached || f.sum === n ? "found" : d === f.moved ? "active" : "seen") : f.set.length ? "dim" : "idle"));
      m.push(label("goal", 450, 50, `cifara: ${k}`, { size: 16 }), label("goal2", 450, 74, `traženi zbir: ${n}`, { size: 16 }));
      if (f.set.length) m.push(mark.text("sum", 20, 112, sumText(f.set), { size: 18, cls: "strong" }));
      const low = least(1, k), high = most(k);
      if (f.sum != null) m.push(...axis(170, low, f.edge || f.again || f.moved || f.reached ? high : low, f.sum, f.sum === n));
      if (f.reached) m.push(center("every", 250, low === high ? `moguć je samo zbir ${low}` : `moguć je svaki zbir od ${low} do ${high}`));
      if (f.found) m.push(...foundRows(220, f.found));
      return m;
    },
  };
  /** Brojna osa zbirova: traka od najmanjeg do najvećeg mogućeg, i strelica na traženom. */
  const UNIT = 11, AX = (v) => 60 + v * UNIT;
  function axis(y, from, to, at, good) {
    const m = [mark.pointer("need", AX(at), y, String(at), { down: true, state: good ? "found" : "compare" })];
    if (from <= to) {
      m.push(mark.cell("bar", AX(from) - 5, y + 2, (to - from) * UNIT + 10, 14, "", { state: good ? "found" : "idle" }));
      m.push(label("lo", AX(from), y + 32, from, { anchor: "middle", size: 13 }));
      if (to - from > 1) m.push(label("hi", AX(to), y + 32, to, { anchor: "middle", size: 13 }));
    }
    return m;
  }

  // ---------- 1. sve maske ----------
  const masks = {
    id: "sve_maske", tab: "1. Sve maske", name: "Sve maske", file: "all_masks", technique: ["Bitmask", "Brute force"], title: "Svih 512 izbora, pa dva sita", height: 300,
    time: "O(2ⁿ + k · K)", space: "O(1)",
    lead: "Devet cifara, i za svaku „da“ ili „ne“: to je broj od devet bitova. Prođe se kroz svih 512 i zadrže oni koji imaju k jedinica i tačan zbir.",
    pro: "Nekoliko redova, bez rekurzije; nemoguće je preskočiti neki izbor", con: "Uvek pregleda svih 512, i kad rešenja nema nijedno",
    why: [["Prednost", "Za devet cifara sasvim upotrebljivo, i najlakše za proveru."], ["Mana", "Svaka dodatna cifra bi udvostručila posao."]],
    article: [
      ["Ideja", `
        <p>Bit d − 1 kaže da li je uzeta cifra d. Brojevi od 0 do 511 su zato tačno svi izbori, i svaki ima samo jedan zapis. O ponavljanju i redosledu ne mora da se misli. Vidi ${concept("bitmaska", "Bitmaska")}.</p>`],
      ["Dva sita", `
        <p>Prvo se broje jedinice, jer je to jedna naredba procesora. Tek ono što prođe se sabira. Za k = 3 od 512 maski ostanu 84, a za k = 8 samo 9. Obrnut red bi dao isti rezultat, uz mnogo više sabiranja.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> svih 2⁹ maski, i prepisivanje nađenih. Oznaka O(2ⁿ) govori kako bi raslo kad bi ponuđenih brojeva bilo n umesto devet: za 20 već preko milion. <b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Zamke", `
        <ul><li><b>Cifra i bit nisu isti broj.</b> Cifra 1 je bit 0. Pomeranje za <code>d</code> umesto za <code>d - 1</code> bi radilo sa deset bitova i izgubilo cifru 9.</li>
        <li><b>Redosled rezultata.</b> Izbor 1 2 9 je maska 259, a 3 4 5 je 28, pa stiže pre njega. Zadatak dozvoljava bilo koji red.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("trailing-zeros-i-count-ones", "count_ones")} broji jedinice.</li>
        <li><code>digits</code> je zatvorena funkcija koja vraća iterator. Reč <code>move</code> joj je potrebna jer iterator živi duže od poziva, pa masku mora da ponese sa sobom.</li>
        <li>Na kraju stoje dva <code>collect</code>: unutrašnji pravi jedan izbor, a spoljašnji ceo spisak.</li></ul>`],
    ],
    frames({ k, n }) {
      const f = [], found = [];
      let right = 0, wrongCount = false, wrongSum = false;
      f.push({ mask: null, tried: 0, right, found: [], hl: ["(0..1_u32 << 9)"], say: "Svaki izbor cifara je jedan broj od 0 do 511: jedinica znači da je cifra uzeta. Prolazi se kroz sve. Prikazani su samo pogoci i po jedan primer za svako sito." });
      for (let mask = 0; mask < 512; mask++) {
        const set = fromMask(mask), sum = total(set), base = { mask, tried: mask + 1 };
        if (set.length !== k) {
          if (!wrongCount && mask) f.push({ ...base, right, found: [...found], bad: true, hl: [".filter(|mask| mask.count_ones() == k as u32)"], say: `Maska ${mask} uzima samo cifru ${set[0]}, a treba ih ${k}. Otpada na prvom situ, pre ikakvog sabiranja.` });
          if (mask) wrongCount = true;
          continue;
        }
        right++;
        if (sum !== n) {
          if (!wrongSum) f.push({ ...base, right, found: [...found], bad: true, hl: [".filter(|&mask| digits(mask).sum::<i32>() == n)"], say: `Maska ${mask} ima ${digitsOf(k)}, ali je zbir ${sumText(set)}, a treba ${n}. Otpada na drugom situ.` });
          wrongSum = true;
          continue;
        }
        found.push(set);
        f.push({ ...base, right, found: [...found], hl: [".map(|mask| digits(mask).collect())"], say: `Maska ${mask}: ${sumText(set)}. Prošla je oba sita, pa se prepisuje u spisak cifara.` });
      }
      f.push({ mask: null, tried: 512, right, found, done: true, answer: found, hl: ["(0..1_u32 << 9)"], say: `Pregledano je svih 512 maski. Tačan broj cifara imalo je ${right}, a i tačan zbir ${found.length}.${found.length ? "" : " Rešenja nema, a posao je isti kao da ih ima."}` });
      return f;
    },
    draw(f) {
      const set = f.mask == null ? [] : fromMask(f.mask), on = f.bad ? "compare" : "found";
      const m = digits(34, (d) => (set.includes(d) ? on : "idle"));
      m.push(label("bl", 20, 100, f.mask == null ? "maska" : `maska ${f.mask}`), ...NINE.map((d) => mark.cell("b" + d, X(d), 108, 38, 34, f.mask == null ? "" : set.includes(d) ? 1 : 0, { size: 16, state: set.includes(d) ? on : "idle" })));
      m.push(mark.text("c1", 450, 50, `pregledano: ${f.tried} od 512`), mark.text("c2", 450, 78, `tačan broj cifara: ${f.right}`), mark.text("c3", 450, 106, `i tačan zbir: ${f.found.length}`, { cls: "strong" }));
      return [...m, ...foundRows(190, f.found, f.done ? null : true)];
    },
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela po broju i zbiru", file: "sum_table", technique: ["Knapsack"], title: "Svi izbori, razvrstani po broju cifara i zbiru", height: 400,
    time: "O(2ⁿ + k · K)", space: "O(2ⁿ)",
    lead: "Cifre se nude jedna po jedna. Svaka se doda na sve dosadašnje izbore, i dobijeni se svrstaju po tome koliko cifara imaju i koliki im je zbir. Na kraju se pročita jedno polje.",
    pro: "Jedna tabela odgovara na sva pitanja odjednom, za svako manje k i n", con: "Za jedno pitanje pravi i sve ostale odgovore; najsporije od tri rešenja",
    why: [["Prednost", "Isplati se kad pitanja ima mnogo, jer se tabela pravi jednom."], ["Mana", "Puni polja koja u traženi odgovor nikad ne stignu."]],
    article: [
      ["Ideja", `
        <p>Svaki izbor koji sadrži cifru d nastaje od izbora bez nje, koji ima jednu cifru manje i zbir manji za d. To je ${concept("problem-ranca", "problem ranca")} u kom svaka stvar sme da se uzme jednom, a uz zbir se pamti i broj uzetih.</p>`],
      ["Šta je u jednom polju", `
        <p><code>table[c][s]</code> je spisak svih izbora od c cifara sa zbirom s, među do sada ponuđenim. Na slici je upisan samo njihov broj. Kad bi se tražio samo broj, tabela brojeva bi bila dovoljna, i bila bi mnogo manja.</p>`],
      ["Zašto redovi idu unazad", `
        <p>Nova cifra čita iz reda sa jednom cifrom manje. Ako se taj red popravi pre nego što se pročita, u njemu su već izbori sa novom cifrom, pa bi se ona dodala još jednom. Zato se ide od najvećeg broja cifara ka najmanjem.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija:</b> svaki od najviše 2⁹ izbora se napravi jednom i upiše u svoje polje, a uz to se za svaku cifru prođe cela tabela. Zato je i sporije od maski: isti izbori, samo uz zauzimanje memorije za polja.</p>`],
      ["Kad vredi", `
        <p>Kad pitanja stižu jedno za drugim. Tabela za k = 9 i n = 45 se napravi jednom, pa je svaki sledeći odgovor samo čitanje polja. Tako bi radio pomoćnik za ukrštenicu sa brojevima (kakuro), gde se stalno pita „koje tri cifre daju 20“.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čita se iz jednog reda, a upisuje u drugi. ${concept("split-at-mut", "split_at_mut")} podeli tabelu na dva dela koji se sigurno ne preklapaju, pa prevodilac to dozvoli.</li>
        <li>Izbor je maska u <code>u16</code>, a ne <code>Vec</code>. Kopiranje je tada dva bajta, i tek se odgovor pretvara u cifre.</li></ul>`],
    ],
    frames({ k, n }) {
      const f = [], grid = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
      grid[0][0] = 1;
      const copy = () => grid.map((r) => [...r]);
      f.push({ grid: copy(), hl: ["table[0][0].push(0);"], say: `Red kaže koliko je cifara uzeto, a kolona koliki je zbir. U polju je broj izbora. Pre prve cifre postoji samo jedan: ne uzeti ništa, 0 cifara sa zbirom 0. Traži se polje u redu ${k}, u koloni ${n}.` });
      for (const d of NINE) {
        const fresh = [];
        for (let c = k; c >= 1; c--) for (let s = d; s <= n; s++) if (grid[c - 1][s - d]) { grid[c][s] += grid[c - 1][s - d]; fresh.push([c, s, grid[c - 1][s - d]]); }
        const hit = fresh.find(([c, s]) => c === k && s === n), pick = hit ?? fresh[0];
        f.push({ grid: copy(), d, fresh: fresh.map(([c, s]) => `${c}_${s}`), pick, hl: d === 1 ? ["let without = &fewer[count - 1][sum - digit];", "same[0][sum].extend(with);"] : ["same[0][sum].extend(with);"], say: !pick ? `Cifra ${d} je veća od traženog zbira, pa ne može ni u jedan izbor.`
          : `Cifra ${d}${d === 1 ? ": svaki dosadašnji izbor dobija i varijantu sa njom. Ona ima jednu cifru više i veći zbir, pa ide red niže i 1 kolonu udesno. Prazan izbor tako postaje „samo 1“." : `: red niže i ${d} ${plural(d, "kolonu", "kolone", "kolona")} udesno. ${hit ? `U traženo polje ${arrive(pick[2])}` : `Na primer, u red ${pick[0]}, kolonu ${pick[1]} ${arrive(pick[2])}`} iz reda ${pick[0] - 1}, kolone ${pick[1] - d}.`}` });
      }
      const all = solve(k, n);
      f.push({ grid: copy(), done: true, answer: all, hl: ["let found = table[k][n].iter();"], say: `Sve cifre su ponuđene. U traženom polju ${all.length ? `${all.length === 1 ? "je" : "su"} ${choices(all.length)}` : "nema nijednog izbora"}${all.length ? `: ${all.map((c) => c.join(" ")).join("; ")}` : ""}. Sva ostala popunjena polja su odgovori na pitanja koja niko nije postavio.` });
      return f;
    },
    draw(f, { k, n }) {
      const w = Math.min(30, 660 / (n + 1)), x = (s) => 80 + s * w, rh = k > 6 ? 27 : 32, y = (c) => 66 + c * rh, size = Math.min(14, w * 0.75), m = [];
      m.push(label("h", 20, 24, f.d ? `ponuđene cifre: 1${f.d > 1 ? `–${f.d}` : ""}` : f.done ? "ponuđene cifre: 1–9" : "još nijedna cifra nije ponuđena"), label("hs", 740, 24, "kolona: zbir", { anchor: "end" }), label("hc", 20, 56, "cifara"));
      for (let s = 0; s <= n; s++) if (w > 20 || s % 5 === 0) m.push(label("s" + s, x(s) + w / 2, 56, s, { anchor: "middle", size: 12 }));
      for (let c = 0; c <= k; c++) {
        m.push(label("c" + c, 50, y(c) + rh / 2 + 4, c, { anchor: "middle", size: 13 }));
        for (let s = 0; s <= n; s++) {
          const v = f.grid[c][s], id = `${c}_${s}`, goal = c === k && s === n, from = f.pick && c === f.pick[0] - 1 && s === f.pick[1] - f.d, to = f.pick && c === f.pick[0] && s === f.pick[1];
          m.push(mark.cell("g" + id, x(s), y(c), w - 1, rh - 2, v || "", { size, state: f.done ? (goal ? "found" : v ? "dim" : "idle") : from ? "compare" : to ? "active" : f.fresh?.includes(id) ? "seen" : goal ? "ghost" : "idle" }));
        }
      }
      m.push(label("lg", 20, y(k) + rh + 22, f.done ? "istaknuto je traženo polje" : f.pick ? `istaknut primer: ${f.pick[0] - 1} cifara, zbir ${f.pick[1] - f.d}, pa sa cifrom ${f.d}: ${f.pick[0]}, zbir ${f.pick[1]}` : "isprekidano: traženo polje"));
      return m;
    },
  };

  // ---------- 3. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "3. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", best: true, technique: ["Backtracking", "Pruning"], title: "Uđi samo tamo gde ostatak može da se skupi", height: 330,
    time: "O(k · K)", space: "O(k)",
    lead: "Cifre se biraju rastuće. Pre svake se izračuna najmanji i najveći zbir koji preostale cifre mogu da daju. Ako ono što nedostaje nije između, grana se ne otvara.",
    pro: "Svaka otvorena grana sigurno ima rešenje, pa uzaludnog rada nema; najbrže u merenju", con: "Granice se računaju formulom, koju treba izvesti i proveriti",
    why: [["Zašto je izabrano", "Posao zavisi od broja rešenja, a ne od broja mogućih izbora."], ["Kada ne", "Kad ponuđeni brojevi nisu uzastopni: tada granice odsecaju manje, i treba drugačije pitanje."]],
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} dodaje cifru po cifru, i skida je kad su svi nastavci isprobani. Pošto je svaka sledeća veća od prethodne, isti izbor ne može da nastane u dva redosleda.</p>
        <p>Novo je pitanje pre ulaska. Posle cifre <code>digit</code> treba još <code>after</code> cifara, i to sa zbirom <code>rest</code>.</p>`],
      ["Dve granice", `
        <ul><li><b>Najmanje:</b> prve cifre posle nje, <code>digit + 1</code>, <code>digit + 2</code>… Njihov zbir je <code>after · (2 · digit + after + 1) / 2</code>.</li>
        <li><b>Najviše:</b> 9 + 8 + …, ukupno <code>after</code> sabiraka, dakle <code>after · (19 − after) / 2</code>. To ne zavisi od izabrane cifre, pa se računa jednom.</li></ul>
        <p>Obe su zbir uzastopnih brojeva: broj sabiraka puta prvi plus poslednji, pa podeljeno sa dva.</p>`],
      ["Zašto jedno prekida petlju, a drugo ne", `
        <p>Kad se cifra poveća za 1, ono što nedostaje se smanji, a najmanji mogući ostatak poraste. Zato „previše“ važi i za sve veće cifre, i petlja staje: <code>break</code>. „Premalo“ se, naprotiv, sa većom cifrom popravlja, pa se samo ide dalje: <code>continue</code>. Zamena ta dva bi izgubila rešenja.</p>`],
      ["Zašto uzaludnih grana nema", `
        <p>Obično je ${concept("odsecanje", "odsecanje")} samo neophodan uslov: prođe, a rešenja ipak nema. Ovde je odgovor tačan. Preostale cifre su uzastopni brojevi, pa je svaki zbir između granica moguć, kao što pokazuje scena „Zadatak“. Zato svaki poziv vodi bar do jednog izbora. Test u projektu to proverava za sve dozvoljene ulaze.</p>
        <p>Posledica u kodu: kad je izabrano k cifara, zbir se više ne proverava. Za <code>after = 0</code> su obe granice nula, pa je cifra prošla samo ako je ostatak tačno nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · K),</b> gde je K broj rešenja: do svakog vodi put od k poziva, i svaki prolazi kroz najviše devet cifara. Za k = 3 i n = 20 to je 12 poziva, a bez odsecanja 130. Kad rešenja nema, postoji samo prvi poziv. <b>Memorija, O(k),</b> za trenutni izbor i dubinu rekurzije.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Kopija pri upisu.</b> <code>chosen</code> se odmah zatim menja, pa u rezultat ide <code>clone</code>.</li>
        <li><b>Skidanje cifre.</b> Posle poziva mora <code>pop</code>, inače ostaje u svim sledećim izborima.</li>
        <li>Unutrašnja funkcija ne vidi promenljive spoljašnje, pa joj se <code>chosen</code> i <code>found</code> prosleđuju kao <code>&amp;mut</code>.</li></ul>`],
    ],
    frames({ k, n }) {
      const f = [], chosen = [], found = [];
      let calls = 1, cut = 0, toldLow = false, toldHigh = false;
      const snap = (o) => f.push({ chosen: [...chosen], found: found.map((c) => [...c]), calls, cut, ...o });
      const lost = (from, to, after) => { let c = 0; for (let d = from; d <= to; d++) c += choose(9 - d, after); return c; };
      snap({ hl: ["extend(1, k, n, "], say: `Treba ${digitsOf(k)} sa zbirom ${n}. Biraju se rastuće, i pre svake se pita da li ostatak uopšte može da se skupi. Svih grupa od ${k} ima ${choose(9, k)}.` });
      const extend = (from, need, left) => {
        const after = need - 1, hi = most(after);
        if (!after) { // preostala cifra je određena; petlja je nađe i preskoči ostale
          cut += lost(from, 9, 0) - 1; calls++;
          chosen.push(left); found.push([...chosen]);
          snap({ hit: left, from, hl: ["found.push(chosen.clone());"], say: `Nedostaje još jedna cifra, i ona mora da bude tačno ${left}. Izbor ${chosen.join(" ")} ide u rezultat.${found.length === 1 ? " Zbir ne mora ponovo da se proverava." : ""}` });
          chosen.pop();
          return;
        }
        let d = from;
        while (d <= 9 && left - d > hi && left - d >= least(d + 1, after)) d++;
        if (d > from) {
          cut += lost(from, d - 1, after);
          snap({ from, low: [from, d - 1], lo: least(d, after), hi, rest: left - d + 1, hl: ["if rest > most {", "let most = after * (19 - after) / 2;"], say: `${d - from === 1 ? `Cifra ${from} je premala` : `Cifre ${span(from, d - 1)} su premale`}. ${toldLow ? `Posle ${d - 1} nedostaje ${left - d + 1}, a najviše je ${hi}.` : `Posle ${d - 1} bi nedostajalo ${left - d + 1}, a ${after === 1 ? "najveća cifra daje samo 9" : `najveće ${digitsOf(after)} daju samo ${hi}`}. Veća cifra još može da pomogne, pa se ide dalje.`}` });
          toldLow = true;
        }
        for (; d <= 9; d++) {
          const rest = left - d, lo = least(d + 1, after);
          if (rest < lo) {
            cut += lost(d, 9, after);
            snap({ from, high: d, few: d + after > 9, lo, hi, rest, hl: ["if rest < least {", "let least = after * (2 * digit + after + 1) / 2;"], say: `${d + after > 9 ? `Posle ${d} nema ${after === 1 ? "nijedne veće cifre" : `${digitsOf(after)} većih od nje`}.` : toldHigh ? `Posle ${d} nedostaje ${rest}, a najmanje je ${lo}.` : `Posle ${d} bi nedostajalo ${rest}, a najmanji mogući ostatak je ${lo}.`} ${d + after > 9 ? "Petlja staje." : toldHigh ? "Kraj petlje." : "Sa svakom većom cifrom je još gore, pa petlja staje."}` });
            if (d + after <= 9) toldHigh = true;
            return;
          }
          calls++;
          chosen.push(d);
          snap({ from, take: d, lo, hi, rest, hl: ["chosen.push(digit);", "extend(digit + 1, after, rest, chosen, found);"], say: `Cifra ${d}: ostaje zbir ${rest} za ${after === 1 ? "jednu cifru" : `${after} ${plural(after, "cifru", "cifre", "cifara")}`}. ${lo === hi ? `Moguće je samo ${lo}, i baš toliko treba.` : `Moguće je od ${lo} do ${hi}, dakle može.`}${calls === 2 ? " Ulazi se, i rešenje sigurno postoji." : ""}` });
          extend(d + 1, after, rest);
          chosen.pop();
        }
      };
      extend(1, k, n);
      snap({ done: true, answer: found, hl: ["let mut found = Vec::new();"], say: `Gotovo: ${found.length ? `${choices(found.length)}, uz ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.` : "nijedan izbor, i to posle samo jednog poziva."} Od ${choose(9, k)} ${plural(choose(9, k), "moguće grupe", "moguće grupe", "mogućih grupa")}, ${cut} nije ni napravljeno.` });
      return f;
    },
    draw(f, { k, n }) {
      const m = digits(34, (d) => (d === f.take || d === f.hit ? "active" : f.chosen.includes(d) ? "found" : (f.low && d >= f.low[0] && d <= f.low[1]) || (f.high && d >= f.high) ? "compare" : f.done || (f.from && d < f.from) ? "dim" : "idle"));
      const open = k - f.chosen.length;
      m.push(mark.text("c1", 450, 50, `poziva: ${f.calls}`), mark.text("c2", 450, 78, `odsečeno: ${f.cut} od ${choose(9, k)}`));
      if (!f.done) m.push(mark.text("e", 20, 108, `${[...f.chosen, ...Array(open).fill("?")].join(" + ")} = ${n}`, { size: 18, cls: "strong" }));
      if (f.rest != null) {
        if (f.rest >= 0) m.push(...axis(172, f.lo, f.hi, f.rest, f.take != null));
        const text = f.take ? "ostatak je moguć" : f.few ? "nema dovoljno većih cifara" : f.low ? "premalo: više ne može" : "previše: manje ne može";
        m.push(mark.text("v", 450, 106, text, { size: 16, cls: "strong" }));
      }
      return [...m, ...foundRows(246, f.found, f.hit ? true : null)];
    },
  };

  LC.start({
    strict: true,
    number: 216, title: "Combination Sum III", difficulty: "Srednje", url: "https://leetcode.com/problems/combination-sum-iii/",
    meta: {
      date: "2026-12-20",
      card: "sve-kombinacije",
      summary: "Svi izbori k različitih cifara od 1 do 9 čiji je zbir n.",
      topics: ["Combinations", "Recursion"],
      techniques: ["Bitmask", "Brute force", "Pruning", "Knapsack", "Backtracking"],
      structures: ["Bitmask", "Matrix", "Vec"],
      rust: ["clone", "extend", "Bit shifts", "push and pop", "split_at_mut", "sum and product", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "k", label: "k", size: 4 }, { id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Odseca se sa obe strane", values: { k: "3", n: "20" } },
        { label: "LeetCode 1", values: { k: "3", n: "7" } },
        { label: "LeetCode 2", values: { k: "3", n: "9" } },
        { label: "LeetCode 3, nemoguće", values: { k: "4", n: "1" } },
        { label: "Najviše rešenja", values: { k: "4", n: "20" } },
        { label: "Tačno najveći zbir", values: { k: "3", n: "24" } },
        { label: "Za jedan previše", values: { k: "2", n: "18" } },
        { label: "Sve cifre", values: { k: "9", n: "45" } },
      ],
      parse(v) {
        const read = (id, from, to) => { const t = v[id].trim(); if (!/^\d+$/.test(t) || +t < from || +t > to) throw new Error(`${id}: treba ceo broj od ${from} do ${to}.`); return +t; };
        return { k: read("k", 2, 9), n: read("n", 1, 60) };
      },
      random(rnd) { const r = (a) => Math.floor(rnd() * a), k = 2 + r(8); return { k, n: r(4) ? Math.min(60, Math.max(1, least(1, k) - 2 + r(most(k) - least(1, k) + 5))) : 1 + r(60) }; },
      /** Nezavisno od scena: svaki izbor je rastući, od različitih cifara i tačnog zbira, i ima ih koliko treba. */
      valid({ k, n }, ans) {
        const seen = new Set(ans.map((c) => c.join(" ")));
        if (seen.size !== ans.length) return false;
        for (const c of ans) if (c.length !== k || c.some((d, i) => d < 1 || d > 9 || (i && d <= c[i - 1])) || c.reduce((a, b) => a + b, 0) !== n) return false;
        const count = (from, need, left) => { if (!need) return left === 0 ? 1 : 0; let s = 0; for (let d = from; d <= 9; d++) s += count(d + 1, need - 1, left - d); return s; };
        return ans.length === count(1, k, n);
      },
    },
    scenes: [task, masks, table, back],
    compare: {
      nLabel: "traženi zbir",
      race: [10, 20, 30, 45],
      layouts: [["mixed", "slučajan broj cifara, od 2 do 9"], ["three", "tri cifre"], ["four", "četiri cifre"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pravljenje rezultata se meri, a oslobađanje memorije ne. Kad je broj cifara stalan, ponavlja se isti poziv, pa procesor nauči grananja napamet; zato postoji i raspored sa slučajnim brojem cifara.",
      verdictTitle: "Izabrano: vraćanje unazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const r = at("mixed", 20), four = at("four", 20), none = at("four", 45), names = { all_masks: "sve maske", sum_table: "tabela" }, kinds = { mixed: "slučajan broj cifara", three: "tri cifre", four: "četiri cifre" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] < b.backtracking).map((k) => `${names[k]}, ${kinds[l]}, n = ${b.n}: ${t(b[k])} prema ${t(b.backtracking)}`)));
        return `<p>Otvara samo grane koje imaju rešenje, pa posla ima koliko i rezultata. Za zbir 20 i slučajan broj cifara u proseku traje ${t(r.backtracking)}.</p>
        <ul><li><b>Zašto ne sve maske:</b> uvek pregledaju svih 512, pa za isti ulaz traju ${t(r.all_masks)}, ${x(r.all_masks, r.backtracking)} puta više. Kad rešenja ima najviše, za četiri cifre i zbir 20, razlika je ${x(four.all_masks, four.backtracking)} puta, a kad ih nema, za zbir 45, ${x(none.all_masks, none.backtracking)} puta.</li>
        <li><b>Zašto ne tabela:</b> pravi sve izbore do traženog zbira, i još za njih zauzima memoriju: ${t(r.sum_table)}, ${x(r.sum_table, r.backtracking)} puta više. Isplati se tek kad se jednom napravljena koristi za mnogo pitanja, a to ovde nije mereno.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu. Sva tri rešenja su ipak ispod nekoliko desetina mikrosekundi, pa je za jedan poziv svejedno."}</li></ul>`;
      },
      article: [
        ["Tri načina da se izbegne posao", `
          <table><thead><tr><th>rešenje</th><th>šta pravi</th><th>od čega zavisi vreme</th></tr></thead><tbody>
          <tr><td>sve maske</td><td>sve izbore, pa odbacuje</td><td>uvek isto</td></tr>
          <tr><td>tabela</td><td>sve izbore do k cifara i do zbira n</td><td>od k i n</td></tr>
          <tr><td>vraćanje unazad</td><td>samo izbore koji jesu rešenje</td><td>od broja rešenja</td></tr></tbody></table>
          <p>Cifara je uvek devet, pa je strogo uzevši svako rešenje O(1). Oznake zato govore kako bi vreme raslo kad bi ponuđenih brojeva bilo n, a ne devet.</p>`],
        ["Veza sa srodnim zadacima", `
          <ul><li><a href="../leetcode_0077_combinations/index.html#vracanje">Zadatak 77</a>: isti izbori, bez uslova o zbiru. Tamo se odseca samo zato što nema dovoljno većih brojeva.</li>
          <li><a href="../leetcode_0039_combination_sum/index.html#dostizni">Zadatak 39</a> i <a href="../leetcode_0040_combination_sum_2/index.html#dostizni">zadatak 40</a>: brojevi su proizvoljni, pa granice nisu dovoljne, i pita se tabela dostižnih zbirova.</li></ul>
          <p>Ovaj zadatak je srećan slučaj između: uslov je kao u 39, a uzastopne cifre dozvoljavaju da se na njega odgovori formulom.</p>`],
        ["Kako se isto radi u stvarnom programu", `
          <p>Retko se biraju cifre, ali se često bira k stavki čiji zbir mora da padne u zadat raspon. Kad stavke nisu uzastopne, sortiraju se, a najmanji i najveći ostatak se čitaju iz ${concept("prefiksni-zbirovi", "prefiksnih zbirova")}. Uslov tada više nije tačan, samo neophodan: neka grana će proći proveru i ipak ostati bez rešenja. I tako odseca mnogo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Samo maske sa k jedinica.</b> ${concept("gosperov-postupak", "Gosperov postupak")} odmah skače na sledeću takvu, pa ih je za k = 3 samo 84 umesto 512. Zbir se i dalje proverava na svakoj.</li>
          <li><b>Vraćanje unazad bez granica.</b> Najčešći zapis: grana se napušta tek kad zbir pređe n ili cifre nestane. Tačan je, ali otvara i grane iz kojih ništa ne izađe.</li>
          <li><b>Granice kao početak i kraj petlje.</b> Umesto provere svake cifre, najmanja i najveća dobra se izračunaju deljenjem. Isti broj poziva; za devet cifara petlja je kraća od računa.</li>
          <li><b>Tabela svih odgovora upisana u program.</b> Različitih ulaza sa rešenjem ima malo, pa bi i to radilo, ali ne objašnjava ništa.</li></ul>`],
      ],
    },
  });
})();
