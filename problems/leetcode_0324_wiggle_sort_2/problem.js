// Wiggle Sort II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 10, MAX_V = 20;

  // ---------- račun ----------
  /** Odnos koji zadatak traži između mesta i i i + 1. */
  const sign = (i) => (i % 2 ? ">" : "<");
  const holds = (a, b, i) => (i % 2 ? a > b : a < b);
  const wiggles = (a) => a.every((v, i) => !i || holds(a[i - 1], v, i - 1));
  /** Niz kao predmeti: `id` ostaje isti kad se broj preseli, pa stub zaista klizi na novo mesto. */
  const items = (a) => a.map((v, id) => ({ v, id }));
  const sorted = (list) => [...list].sort((x, y) => x.v - y.v || x.id - y.id);
  const swap = (list, i, j) => { const out = [...list]; [out[i], out[j]] = [out[j], out[i]]; return out; };
  const values = (list) => list.map((x) => x.v);
  const show = (list) => `[${values(list).join(", ")}]`;
  /** Mesta redom kojim se pune: svi vrhovi, pa sve doline. */
  const order = (n) => [...range(n).filter((i) => i % 2), ...range(n).filter((i) => i % 2 === 0)];
  /** Najveći brojevi na vrhove, pa ostali u doline: ispravno kad god odgovor postoji. */
  const deal = (list) => { const n = list.length, big = sorted(list).reverse(), out = Array(n); order(n).forEach((i, k) => (out[i] = big[k])); return out; };
  const solvable = (a) => wiggles(values(deal(items(a))));
  /** Postupak iz zadatka 280: jedan prolaz, zamena suseda. */
  const greedy = (l) => { let out = l; for (let i = 1; i < l.length; i++) if (i % 2 ? out[i - 1].v > out[i].v : out[i - 1].v < out[i].v) out = swap(out, i - 1, i); return out; };

  // ---------- crtanje ----------
  const P = 70, B = 42;
  const X = (i, n) => (W - (n * P - (P - B))) / 2 + i * P, mid = (i, n) => X(i, n) + B / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Stubovi sa dnom na `base`; null je mesto koje još čeka. Ispod je mesto i traženi odnos: zelen kad važi, crven kad ne važi. */
  function bars(list, base, look, signs) {
    const n = list.length, m = [];
    list.forEach((x, i) => { const h = x ? 28 + x.v * 6 : 28; m.push(mark.cell(x ? "b" + x.id : "e" + i, X(i, n), base - h, B, h, x ? x.v : "", { size: 17, state: x ? look(i) : "ghost" })); });
    list.forEach((_, i) => m.push(label("i" + i, mid(i, n), base + 24, i, { anchor: "middle", size: 13 })));
    for (let i = 0; i + 1 < n; i++) m.push(mark.cell("s" + i, X(i, n) + B + 2, base + 8, P - B - 4, 24, sign(i), { size: 16, state: signs && list[i] && list[i + 1] ? (holds(list[i].v, list[i + 1].v, i) ? "found" : "compare") : "ghost" }));
    return m;
  }
  /** Niz u koji se upisuje: vrhovi i doline u dve boje. */
  const outBars = (f, base) => bars(f.out, base, (i) => (f.done ? "found" : f.to === i ? "active" : i % 2 ? "compare" : "seen"), true);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Strogo gore, strogo dole", height: 300,
    lead: "Preuredi niz <b>u mestu</b> tako da važi <code>nums[0] &lt; nums[1] &gt; nums[2] &lt; nums[3]</code>, i tako dalje. Jednaki susedi <b>nisu</b> dozvoljeni. Odgovor sigurno postoji, a ako ih ima više, priznaje se svaki.",
    frames({ a }) {
      const l = items(a), n = a.length, f = [], good = deal(l), up = sorted(l), half = Math.ceil(n / 2);
      const bad = (x) => range(n - 1).filter((i) => !holds(x[i].v, x[i + 1].v, i)).length;
      const wrong = (k) => `${k} ${plural(k, "loš odnos", "loša odnosa", "loših odnosa")}`;
      const add = (list, top, say, o = {}) => f.push({ list, top, say, signs: true, ...o });
      add(l, `brojeva: ${n}`, `Dat je niz ${show(l)}. Znaci ispod kažu kakav odnos treba da bude između suseda: strogo manje, pa strogo veće, i tako naizmenično.`, { signs: false });
      add(l, "vrhovi i doline", n === 1 ? "Jedan broj nema suseda, pa je već u redu." : `Neparna mesta (istaknuta) su <b>vrhovi</b>, a parna <b>doline</b>. ${bad(l) ? `Ovde ${plural(bad(l), "postoji", "postoje", "postoji")} ${wrong(bad(l))}, u crvenom.` : "Ovaj niz već ispunjava sve odnose."}`, { peaks: true });
      if (n > 2) {
        const g = greedy(l), k = bad(g);
        add(g, "zamena suseda u jednom prolazu", `Zadatak 280 traži isto, ali dozvoljava jednake susede. Tamo je dovoljan jedan prolaz koji zameni par kad ne valja. Ovde daje ${show(g)}: ${k ? `<b>${wrong(k)}</b>. Zamena dva jednaka broja ništa ne popravlja.` : "ovog puta je dobro, ali samo zato što se jednaki nisu sreli."}`, { peaks: true });
        const plain = range(n).map((i) => (i % 2 ? up[half + (i - 1) / 2] : up[i / 2])), p = bad(plain);
        add(plain, "uređene polovine, preplet unapred", `Druga zamisao: uredi, pa manju polovinu redom u doline, a veću redom na vrhove. Dobija se ${show(plain)}: ${p ? `<b>${wrong(p)}</b>. Broj koji se ponavlja je na <b>kraju</b> manje i na <b>početku</b> veće polovine, pa se njegove kopije sretnu.` : "ovog puta je dobro, jer se nijedan broj ne ponavlja dovoljno puta oko sredine."}`, { peaks: true });
      }
      add(good, "ispravan odgovor", `Ispravan odgovor: <b>${show(good)}</b>. Kopije srednjeg broja su što dalje jedna od druge, i to je ceo zadatak.`, { done: true, answer: values(good) });
      return f;
    },
    draw: (f) => [label("tl", 24, 26, f.top, { size: 15 }), ...bars(f.list, 200, (i) => (f.done ? "found" : !f.peaks ? "idle" : i % 2 ? "active" : "seen"), f.signs), center("tx", 272, show(f.list))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Svaki broj na neparnom mestu mora da bude <b>strogo</b> veći od oba suseda. Ništa se ne vraća, nego se menja sam niz. Za ${code("[1, 5, 1, 1, 6, 4]")} jedan odgovor je ${code("[1, 6, 1, 5, 1, 4]")}, a za ${code("[1, 3, 2, 2, 3, 1]")} može ${code("[2, 3, 1, 3, 1, 2]")}.</p>`],
      ["Šta menja jedna crtica u znaku", `
        <p>U zadatku <a href="../leetcode_0280_wiggle_sort/index.html">280</a> znaci su ≤ i ≥, i jedan prolaz sa zamenom suseda je dovoljan. Ovde za ${code("[2, 2, 1, 1]")} taj prolaz ne zameni ništa, a niz nije ispravan: dva jednaka broja stoje jedan do drugog. Ispravno je ${code("[1, 2, 1, 2]")}, a do toga se ne stiže gledanjem samo suseda. Mora da se zna ko je u manjoj, a ko u većoj polovini.</p>`],
      ["Kada odgovor postoji", `
        <p>Zadatak to garantuje, ali vredi videti zašto je garancija potrebna. Isti brojevi ne smeju da budu susedi, pa jedan broj sme da zauzme najviše polovinu mesta. Kad je dužina neparna, dolina ima jednu više od vrhova. Broj koji ih sve popuni mora da bude najmanji u nizu, jer su svi vrhovi iznad njega. Za ${code("[1, 1, 2]")} odgovor postoji, a za ${code("[1, 2, 2]")} ne.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Od 1 do 50.000 brojeva, svaki od 0 do 5.000.</li>
        <li>Odgovor za dati niz sigurno postoji.</li>
        <li>Dodatno pitanje: može li u O(n) vremena i/ili sa O(1) dodatne memorije?</li></ul>`],
      ["Kako se proverava odgovor koji nije jedini", `
        <p>Testovi ne porede sa jednim očekivanim nizom. Proveravaju da svi odnosi strogo važe i da su brojevi ostali isti. Za svaki niz do sedam brojeva od 0 do 3 je isprobavanjem svih rasporeda utvrđeno da li odgovor uopšte postoji.</p>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Uređene polovine unazad", file: "sorting", technique: ["Sorting"], title: "Manja polovina u doline, veća na vrhove, obe unazad", height: 400,
    time: "O(n log n)", space: "O(n)",
    lead: "Kopija niza se uredi i preseče po sredini. Manja polovina ide u doline, veća na vrhove, ali <b>od kraja ka početku</b>. Tako kopije srednjeg broja odu na suprotne krajeve niza.",
    pro: "Najlakše se pamti i dokazuje; na već uređenom nizu je najbrže", con: "O(n log n) i kopija celog niza",
    why: [["Prednost", "Kad je niz već uređen, sortiranje to prepozna u jednom prolazu, i ostaje samo prepisivanje."], ["Mana", "Plaća se pun redosled, a koristi se samo ko je manji, ko jednak i ko veći od srednjeg broja."]],
    frames({ a }) {
      const l = items(a), n = l.length, up = sorted(l), half = Math.ceil(n / 2), out = Array(n).fill(null), f = [];
      f.push({ top: l, out: [...out], hl: ["let mut sorted = nums.clone();"], say: "Pravi se kopija, jer će se brojevi čitati iz nje, a upisivati u polazni niz. Stare vrednosti u njemu više nisu važne." });
      f.push({ top: up, ready: true, out: [...out], hl: ["sorted.sort_unstable();"], say: `Kopija je uređena: ${show(up)}.` });
      f.push({ top: up, half, out: [...out], hl: ["sorted.split_at(nums.len().div_ceil(2));"], say: `Preseca se po sredini. U manjoj polovini ${plural(half, "je", "su", "je")} ${numbers(half)}, koliko ima dolina, a u većoj ${n - half}, koliko ima vrhova.` });
      for (let k = 0; k < half; k++) {
        const from = half - 1 - k, i = 2 * k; out[i] = up[from];
        f.push({ top: up, half, out: [...out], from, to: i, hl: ["for (slot, &x) in valleys.zip(small.iter().rev()) {"], say: k ? `${up[from].v} ide u dolinu ${i}.` : `Manja polovina ide unazad: njen najveći broj, ${up[from].v}, ide u <b>prvu</b> dolinu, na mesto 0.` });
      }
      for (let k = 0; k < n - half; k++) {
        const from = n - 1 - k, i = 2 * k + 1; out[i] = up[from];
        const near = [out[i - 1], out[i + 1]].filter(Boolean).map((x) => x.v);
        f.push({ top: up, half, out: [...out], from, to: i, hl: ["for (slot, &x) in peaks.zip(large.iter().rev()) {"], say: k ? `${up[from].v} ide na vrh ${i}, ${near.length > 1 && near[0] !== near[1] ? `između ${near[0]} i ${near[1]}` : `pored ${near[0]}`}. Strogo je veći.` : `I veća polovina ide unazad: najveći broj, ${up[from].v}, ide na prvi vrh. Najmanji iz veće polovine će tako dospeti na <b>poslednji</b> vrh, daleko od prve doline.` });
      }
      f.push({ top: up, half, out: [...out], done: true, answer: values(out), hl: ["pub fn wiggle_sort"], say: `Odgovor je <b>${show(out)}</b>.${n > 1 ? "" : " Jedan broj je odmah na svom mestu."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = [label("pl", 24, 30, f.half == null ? (f.ready ? "sorted: uređena kopija" : "sorted: kopija niza") : `sorted: manja polovina (${f.half}) i veća (${n - f.half})`, { size: 15 })];
      f.top.forEach((x, k) => m.push(mark.cell("p" + x.id, X(k, n), 44, B, 38, x.v, { size: 17, state: f.from === k ? "active" : f.half == null ? "idle" : k < f.half ? "seen" : "compare" })));
      return [...m, label("ol", 24, 122, "nums", { size: 15 }), ...outBars(f, 344)];
    },
    article: [
      ["Ideja", `
        <p>Ako je u svakoj dolini broj iz manje polovine, a na svakom vrhu broj iz veće, odnosi važe bar sa jednakošću. Opasni su samo brojevi <b>jednaki</b> srednjem, jer jedino oni mogu da budu u obe polovine. Zato treba udaljiti njihove kopije.</p>`],
      ["Zašto unazad pomaže", `
        <p>U uređenom nizu su kopije srednjeg broja na kraju manje i na početku veće polovine. Čitanjem unazad kraj manje polovine padne u prve doline, a početak veće na poslednje vrhove. Kad se ide unapred, u ${code("[4, 5, 5, 6]")} se dobije ${code("[4, 5, 5, 6]")}, i dve petice su susedi. Unazad se dobije ${code("[5, 6, 4, 5]")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka su s i t redni brojevi dva suseda u uređenom nizu, s u dolini, t na vrhu. Pri čitanju unazad je razlika t − s uvek ⌊n/2⌋ ili jedan više. Kad bi ta dva broja bila jednaka, jednaki bi bili i svi između njih, dakle bar ⌊n/2⌋ + 1 istih. Toliko istih sme da bude samo kad je n neparno i kad je to najmanji broj u nizu. On tada popuni baš sve doline, a na vrhu ga nema. U oba slučaja jednaki susedi nisu mogući.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog ${concept("sortiranje", "sortiranja")}. Za 50.000 brojeva je to oko 800.000 poređenja. <b>Memorija, O(n)</b>: kopija, za isti niz 200 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("iter_mut().step_by(2)")} daje svako drugo mesto, a ${code("skip(1)")} ispred toga ga pomeri na neparna. Vidi ${concept("step-by", "step_by")}.</li>
        <li>${code("div_ceil(2)")} zaokružuje naviše, pa srednji broj neparnog niza ide u manju polovinu, u dolinu.</li>
        <li>${code("small.iter().rev()")} čita unazad bez ijednog dodatnog upisa; ${concept("zip", "zip")} stane kad se potroši kraća strana.</li></ul>`],
    ],
  };

  // ---------- 2. prebrojavanje ----------
  const counting = {
    id: "prebrojavanje", tab: "2. Prebrojavanje", name: "Prebrojavanje", file: "counting", technique: ["Counting"], title: "Od najvećeg ka najmanjem, prvo na vrhove", height: 400,
    time: "O(n + R)", space: "O(R)",
    lead: "Vrednosti su mali brojevi, pa se samo prebroje. Onda se dele od najveće naniže: prvo na sve vrhove, pa u sve doline.",
    pro: "Bez ijednog poređenja brojeva iz niza; na vrlo dugačkom nizu sa mnogo različitih vrednosti je najbrže", con: "Za svaku moguću vrednost po jedan brojač, i kad je niz sasvim kratak; ne radi za velike ni za decimalne brojeve",
    why: [["Prednost", "Vreme ne zavisi od početnog redosleda."], ["Mana", "Zavisi od veličine brojeva: 5.001 brojač se popuni i pregleda i za deset brojeva."]],
    frames({ a }) {
      const n = a.length, top = Math.max(...a), left = Array(top + 1).fill(0), out = Array(n).fill(null), f = [];
      f.push({ left: [...left], out: [...out], hl: ["let mut left = vec![0; top as usize + 1];"], say: `Najveći broj je ${top}, pa treba ${top + 1} ${plural(top + 1, "brojač", "brojača", "brojača")}, za vrednosti od 0 do ${top}.` });
      a.forEach((v, i) => { left[v]++; f.push({ left: [...left], out: [...out], at: v, read: i, hl: ["left[x as usize] += 1;"], say: i ? `${v}: do sada ${left[v]} put${left[v] === 1 ? "" : "a"}.` : `Svaki broj uveća svoj brojač. Prvi je ${v}. Vrednost je ujedno i mesto brojača, pa nema traženja.` }); });
      let v = top;
      order(n).forEach((i, k) => {
        let skipped = 0;
        while (left[v] === 0) { v--; skipped++; }
        left[v]--; out[i] = { v, id: k };
        f.push({ left: [...left], out: [...out], at: v, to: i, hl: ["nums[i] = value as i32;"], say: k === 0 ? `Deli se od najveće vrednosti. Prvi se pune <b>vrhovi</b>: ${v} ide na mesto ${i}.${n === 1 ? " Pošto je broj samo jedan, vrhova nema i to je dolina." : ""}`
          : i === 0 ? `Vrhovi su puni, pa se nastavlja od prve <b>doline</b>: ${v} ide na mesto 0. ${out[1].v > v ? "Sused na mestu 1 je dobio jedan od najvećih brojeva, pa je sigurno veći." : ""}`
            : `${skipped ? `Prethodna vrednost je potrošena, sledeća je ${v}` : `Vrednosti ${v} ima još`}: ide na mesto ${i}.` });
      });
      f.push({ left: [...left], out: [...out], done: true, answer: values(out), hl: ["pub fn wiggle_sort"], say: `Svi brojači su na nuli. Odgovor je <b>${show(out)}</b>, isti kao posle sortiranja, jer je i raspored isti: od najvećeg, prvo vrhovi.` });
      return f;
    },
    draw(f, { a }) {
      const cw = 35, k = f.left.length, x0 = (W - k * cw) / 2;
      const m = [label("ll", 24, 30, f.to != null || f.done ? "left: koliko je ostalo" : f.read != null ? `left: pročitano ${f.read + 1} od ${a.length}` : "left: brojači", { size: 15 })];
      f.left.forEach((c, v) => m.push(mark.cell("c" + v, x0 + v * cw + 1, 44, cw - 2, 34, c, { size: 16, state: f.at === v ? "active" : c ? "seen" : "ghost" }), label("v" + v, x0 + v * cw + cw / 2, 96, v, { anchor: "middle", size: 12 })));
      return [...m, label("ol", 24, 132, "nums", { size: 15 }), ...outBars(f, 350)];
    },
    article: [
      ["Ideja", `
        <p>Sortiranje je ovde poslužilo samo da se brojevi dobiju od najvećeg ka najmanjem. Kad su vrednosti mali celi brojevi, isto se dobija ${concept("prebrojavanje", "prebrojavanjem")}: brojači se čitaju od kraja.</p>`],
      ["Zašto prvo svi vrhovi", `
        <p>Redosled 1, 3, 5, …, pa 0, 2, 4, … daje najveće brojeve vrhovima, a najmanje poslednjim dolinama. Kopije srednjeg broja popune poslednje vrhove i prve doline. To su suprotni krajevi niza, pa se ne dodiruju dok ih nema više od polovine. To je isti raspored kao kod čitanja uređenih polovina unazad.</p>`],
      ["Zašto spoljna petlja ne vrti ukrug", `
        <p>${code("value")} samo opada. Brojača različitih od nule ima dok god ima praznih mesta, jer je zbir brojača na početku n, a svako mesto potroši jedan. Zato ${code("while")} nikad ne siđe ispod nule.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + R)</b>, gde je R najveća vrednost u nizu: jedan prolaz kroz niz, jedan kroz brojače, jedan kroz mesta. <b>Memorija, O(R)</b>: najviše 5.001 brojač, 20 KB.</p>
        <p>Za ograničenja ovog zadatka je R mali broj. Kad bi vrednosti išle do milijardu, ovo rešenje ne bi bilo upotrebljivo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dva opsega sa korakom 2 spaja ${concept("chain", "chain")}, pa je petlja jedna.</li>
        <li>${code("let … else")} pokriva prazan niz, koji nema najveći broj. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("left[value]")} se čita pre svakog upisa: ${concept("direktno-adresiranje", "vrednost je indeks")}.</li></ul>`],
    ],
  };

  // ---------- 3. medijana i tri grupe ----------
  const median = {
    id: "medijana", tab: "3. Medijana i tri grupe", name: "Podela oko medijane", file: "median_partition", best: true, technique: ["Quickselect", "Dutch national flag", "In-place modification"], title: "Holandska zastava, ali drugim redom mesta", height: 430,
    time: "O(n)", space: "O(1)",
    lead: "Pun redosled nije potreban, dovoljne su tri grupe: veći od medijane, jednaki njoj, i manji. Niz se tako i podeli, ali se mesta obilaze redom 1, 3, 5, …, pa 0, 2, 4, …",
    pro: "O(n) za svaki ulaz, bez kopije, i radi za sve što ume da se poredi", con: "Najteže za razumevanje; na uređenom nizu ga sortiranje pobeđuje",
    why: [["Zašto je izabrano", "Jedino je i O(n) i bez dodatne memorije, i pri tom ne zavisi od veličine brojeva."], ["Ključ", "Jednaki srednjem broju završe u sredini tog reda, a sredina reda su poslednji vrhovi i prve doline."]],
    frames({ a }) {
      const l = items(a), n = l.length, f = [], peaks = Math.floor(n / 2), ord = order(n);
      if (n < 2) {
        f.push({ list: l, ord, hl: ["let n = nums.len();"], say: "Niz ima samo jedan broj." });
        f.push({ list: l, ord, done: true, answer: values(l), hl: ["if n < 2 {"], say: `Nema suseda, pa nema ni šta da se menja: <b>${show(l)}</b>.` });
        return f;
      }
      const up = sorted(l), pivot = up[peaks], m = pivot.v, rank = new Map(up.map((x, r) => [x.id, r]));
      let now = l;
      f.push({ list: now, ord, plain: true, hl: ["pub fn wiggle_sort"], say: `Polazi se od ${show(l)}. Donji red su isti brojevi, ali poređani po mestima ${ord.join(", ")}: prvo vrhovi, pa doline. Pored svakog vrha u nizu je dolina, a u donjem redu su te dve daleko.` });
      now = [...l.filter((x) => rank.get(x.id) < peaks), pivot, ...l.filter((x) => rank.get(x.id) > peaks)];
      f.push({ list: now, ord, m, plain: true, hl: ["*nums.select_nth_unstable(peaks).1;"], say: `Medijana je <b>${m}</b>: toliko bi stajalo na mestu ${peaks} u uređenom nizu. Usput su manji ili jednaki otišli levo, a veći ili jednaki desno. Raspored unutar strana u stvarnom izvršavanju može da bude drugačiji nego na slici.` });
      let low = 0, at = 0, high = n; const told = {};
      const snap = (o) => f.push({ list: now, ord, m, low, mid: at, high, ...o });
      snap({ hl: ["let (mut low, mut mid, mut high) = (0, 0, n);"], say: `Sada podela na tri grupe, po donjem redu: veći od ${m} idu na njegov početak, manji na kraj, a jednaki ostaju u sredini. Ništa još nije pregledano.` });
      while (at < high) {
        const x = now[ord[at]].v, [pa, pl] = [ord[at], ord[low]];
        if (x > m) {
          const same = low === at; now = swap(now, pa, pl); low++; at++;
          snap({ hot: [ord[low - 1]], hl: ["nums.swap(place(low), place(mid));"], say: `${x} je veći od ${m}, pa ide u prvu grupu${same ? ". Već je na dobrom mestu, a granica se pomera preko njega" : `, sa mesta ${pa} na mesto ${pl}. Odatle je stigao broj jednak medijani, već pregledan`}. ${told.big ? "" : "Zato se pomeraju i low i mid."}` }); told.big = true;
        } else if (x < m) {
          high--; const ph = ord[high], same = ph === pa; now = swap(now, pa, ph);
          snap({ hot: [ph], hl: ["nums.swap(place(mid), place(high));"], say: `${x} je manji od ${m}, pa ide na kraj donjeg reda, mesto ${ph}.${same ? " To je poslednji nepregledan, i već je tu." : told.small ? "" : ` Odatle je stigao ${now[pa].v}, koji još <b>nije pregledan</b>, pa mid ostaje.`}` }); told.small = true;
        } else {
          at++;
          snap({ hot: [pa], hl: ["let x = nums[place(mid)];"], say: `${x} je jednak medijani i ostaje gde jeste.${told.same ? "" : " Pomera se samo mid."}` }); told.same = true;
        }
      }
      f.push({ list: now, ord, m, low, mid: at, high, done: true, answer: values(now), hl: ["pub fn wiggle_sort"], say: `Nepregledanih nema. Odgovor je <b>${show(now)}</b>. ${high - low > 1 ? `Broj ${m} se ponavlja ${high - low} puta, ali su mu mesta ${ord.slice(low, high).join(", ")}, i nikoja dva nisu susedna.` : "Unutar grupa redosled nije važan."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, group = (k) => (f.low == null ? "idle" : k < f.low ? "compare" : k < f.mid ? "found" : k >= f.high ? "seen" : "idle");
      const state = Object.fromEntries(f.ord.map((i, k) => [i, f.hot?.includes(i) ? "active" : group(k)]));
      const m = [label("tl", 24, 26, f.m == null ? "nums" : `nums, medijana ${f.m}`, { size: 15 }), ...bars(f.list, 192, (i) => (f.done ? "found" : state[i]), !f.plain)];
      m.push(label("rl", 24, 264, "isti brojevi, redom 1, 3, 5, … pa 0, 2, 4, …", { size: 15 }));
      f.ord.forEach((i, k) => { const x = f.list[i]; m.push(mark.cell("r" + x.id, X(k, n), 276, B, 34, x.v, { size: 17, state: state[i] }), label("k" + k, mid(k, n), 328, i, { anchor: "middle", size: 13 })); });
      if (f.low != null) {
        const parts = [["g", 0, f.low, "veći"], ["e", f.low, f.mid, "jednaki"], ["u", f.mid, f.high, "?"], ["s", f.high, n, "manji"]];
        for (const [key, p, q, t] of parts) if (p < q) m.push(mark.link(key, X(p, n), 342, X(q - 1, n) + B, 342), label(key + "t", (X(p, n) + X(q - 1, n) + B) / 2, 362, t, { anchor: "middle", size: 13 }));
      }
      m.push(center("c", 400, f.done ? `gotovo: ${show(f.list)}` : f.low == null ? (f.m == null ? "prvo vrhovi, pa doline" : `medijana: ${f.m}`) : `low = ${f.low}, mid = ${f.mid}, high = ${f.high}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prva dva rešenja dele brojeve od najvećeg ka najmanjem, redom 1, 3, 5, …, 0, 2, 4, …. Važno je samo ko je veći, ko jednak, a ko manji od srednjeg broja. Zato je dovoljna ${concept("medijana", "medijana")}, koju ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")} nađe u O(n), i jedna podela na tri grupe, ${concept("holandska-zastava", "holandska zastava")}.</p>`],
      ["Drugi red mesta", `
        <p>Holandska zastava uređuje niz po mestima 0, 1, 2, …. Ovde treba da uredi po redu 1, 3, 5, …, 0, 2, 4, …. Umesto da se brojevi premeštaju dvaput, prevede se samo broj mesta: ${code("place(k)")} kaže koje je k-to po redu. Postupak se ne menja ni u jednom drugom redu koda.</p>
        <p>Često se sreće zapis ${code("(1 + 2 * k) % (n | 1)")}. Daje ista mesta, ali računa ostatak pri deljenju, a to je spora naredba. Jedan uslov, koji procesor lako pogađa, radi isto.</p>`],
      ["Zašto je tačno", `
        <p>Neka je h = ⌊n/2⌋ broj vrhova. Susedi u nizu su u donjem redu udaljeni h ili h + 1 mesta. Većih od medijane ima najviše h, pa svi staju na vrhove. Većih i jednakih zajedno ima bar h, pa manjih na vrhovima nema. Dva veća, dakle, nisu susedi, a ni dva manja.</p>
        <p>Ostaju jednaki. Oni zauzimaju neprekidan deo donjeg reda. Da bi dva bila susedi u nizu, mora ih biti bar h + 1. Toliko ih sme biti samo kad popune sve doline, a na vrhovima su tada sve veći.</p>`],
      ["Zašto mid nekad stoji", `
        <p>Sa kraja reda stiže broj koji još niko nije pogledao, pa mora da se pregleda na istom mestu. Sa mesta low stiže ili jednak medijani ili sam taj broj, i on je već pregledan. Ko pomeri ${code("mid")} u oba slučaja, na nekim nizovima ostavi veći broj u dolini.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: ${code("select_nth_unstable")} je po dokumentaciji linearan i u najgorem slučaju, a podela svaki broj pregleda tačno jednom. <b>Memorija, O(1).</b> To je potvrdan odgovor na oba dela dodatnog pitanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("select_nth_unstable(k)")} vraća tri dela: levo od mesta k, sam element, i desno. Uzima se ${code(".1")}, i odmah kopira zvezdicom, da pozajmica niza prestane.</li>
        <li>${code("place")} je zatvorenje koje hvata samo ${code("peaks")}, a ne niz, pa sme da se zove unutar ${code("nums.swap(…)")}.</li>
        <li>Bez provere ${code("n < 2")} bi prazan niz prekinuo program, jer nema k-ti element.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 324, title: "Wiggle Sort II", difficulty: "Srednje", url: "https://leetcode.com/problems/wiggle-sort-ii/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: naizmenično penjanje i spuštanje se u programima ne traži; razdvajanje istih stavki pokriva kartica naizmenicno-opsluzivanje, a medijanu najveci-k",
      summary: "Preuredi niz u mestu tako da naizmenično strogo raste i strogo opada.",
      topics: ["Array", "Median", "Sorting"],
      techniques: ["Counting", "Dutch national flag", "In-place modification", "Quickselect", "Sorting"],
      structures: ["Vec"],
      rust: ["chain", "let else", "rev", "split_at", "step_by", "swap and reverse", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Polovina istih", values: { a: "5, 2, 5, 9, 5, 1, 8, 5" } },
        { label: "LeetCode 1", values: { a: "1, 5, 1, 1, 6, 4" } },
        { label: "LeetCode 2", values: { a: "1, 3, 2, 2, 3, 1" } },
        { label: "Najkraća zamka", values: { a: "4, 5, 5, 6" } },
        { label: "Isti u svim dolinama", values: { a: "3, 1, 1, 7, 1, 5, 1" } },
        { label: "Uređen, svi različiti", values: { a: "1, 2, 3, 4, 5, 6, 7, 8, 9" } },
      ],
      parse(q) {
        const list = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!list.length || list.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (list.some((s) => !/^\d+$/.test(s) || +s > MAX_V)) throw new Error(`niz: za prikaz celi brojevi od 0 do ${MAX_V}.`);
        const a = list.map(Number);
        if (!solvable(a)) throw new Error("niz: za ove brojeve odgovor ne postoji, jer se jedan ponavlja previše puta. Zadatak garantuje da postoji.");
        return { a };
      },
      random(rnd) {
        for (;;) {
          const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * MAX_V), a = range(n).map(() => Math.floor(rnd() * (top + 1)));
          if (solvable(a)) return { a };
        }
      },
      /** Bilo koji raspored istih brojeva u kom svi odnosi strogo važe. */
      valid: ({ a }, ans) => wiggles(ans) && String([...ans].sort((x, y) => x - y)) === String([...a].sort((x, y) => x - y)),
    },
    scenes: [task, sorting, counting, median],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni brojevi"], ["few", "tri različite vrednosti"], ["sorted", "uređen niz"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi niz, a pravljenje niza se ne meri. Vrednosti su od 0 do 5.000, osim u rasporedu sa samo tri različite.",
      verdictTitle: "Izabrano: podela oko medijane",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const N = 50000, r = at("random", N), k = at("random", 1000), s = at("sorted", N), names = { sorting: "sortiranje", counting: "prebrojavanje" }, kinds = { random: "slučajni brojevi", few: "tri različite vrednosti", sorted: "uređen niz" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((q) => row[q] < row.median_partition * 0.95).map((q) => `<li>${names[q]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[q])} prema ${t(row.median_partition)}</li>`)));
        return `<p>O(n) vremena i O(1) memorije, za svaki ulaz i svaku veličinu brojeva. Za ${num(N)} slučajnih brojeva traje ${t(r.median_partition)}.</p>
        <ul><li><b>Zašto ne sortiranje:</b> na istim brojevima traje ${t(r.sorting)}, ${x(r.sorting, r.median_partition)} puta duže, i traži kopiju.</li>
        <li><b>Zašto ne prebrojavanje:</b> na istom nizu traje ${t(r.counting)}, a za 1.000 brojeva ${t(k.counting)} prema ${t(k.median_partition)}. Zavisi od toga da su vrednosti male.</li>
        <li><b>Gde izabrano gubi</b> (više od 5 %):${loses.length ? `<ul>${loses.join("")}</ul>` : " ni na jednoj merenoj veličini i rasporedu."}</li>
        <li><b>Uređen niz</b> je najgori slučaj za izabrano u poređenju sa sortiranjem: ${t(s.median_partition)} prema ${t(s.sorting)}. Biblioteka uređen niz prepozna u jednom prolazu.</li>
        <li><b>Isto to, ali prepisivanjem iz kopije:</b> ${t(r.copied)} za ${num(N)} slučajnih brojeva, uz O(n) memorije.</li></ul>`;
      },
      article: [
        ["Koliko reda svako rešenje napravi", `
          <table><thead><tr><th>rešenje</th><th>šta sazna o brojevima</th><th>vreme</th><th>memorija</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>pun redosled</td><td>O(n log n)</td><td>O(n)</td></tr>
          <tr><td>prebrojavanje</td><td>pun redosled, iz brojača</td><td>O(n + R)</td><td>O(R)</td></tr>
          <tr><td>podela oko medijane</td><td>veći, jednak ili manji od srednjeg</td><td>O(n)</td><td>O(1)</td></tr></tbody></table>
          <p>Raspored je kod sva tri isti: veći na početku reda 1, 3, 5, …, 0, 2, 4, …, manji na kraju. Razlikuje se samo koliko se uredi pre toga.</p>`],
        ["Kako su dva zadatka povezana", `
          <p><a href="../leetcode_0280_wiggle_sort/index.html">Wiggle Sort</a> dozvoljava jednake susede, pa je dovoljno popravljati par po par, bez ikakvog znanja o ostatku niza. Strogi znak traži podatak o celom nizu: koji broj je srednji i gde su mu kopije. Zato je ovde najbolje rešenje duže, iako je složenost ista.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podela oko medijane iz kopije.</b> Ista ideja. Pošto se brojevi samo prepisuju, može bez grananja, i to je izmereno iznad. Dobitak je mali u odnosu na kopiju celog niza.</li>
          <li><b>Quickselect sa slučajnim pivotom, napisan ručno.</b> Radi isto što i ${code("select_nth_unstable")}, ali je u najgorem slučaju O(n²).</li>
          <li><b>Hip.</b> Najveći broj može da se vadi iz hipa, redom kojim se pune mesta. To je O(n log n), kao i sortiranje, uz više rada po broju. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
