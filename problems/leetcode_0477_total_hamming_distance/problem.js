// Total Hamming Distance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 6, BITS = 16;

  // ---------- račun ----------
  const bit = (v, p) => Math.floor(v / 2 ** p) % 2;
  const ones = (a, p) => a.filter((v) => bit(v, p)).length;
  const share = (a, p) => ones(a, p) * (a.length - ones(a, p));
  const apart = (x, y) => range(BITS).filter((p) => bit(x, p) !== bit(y, p));
  const pairsOf = (a) => a.flatMap((_, i) => range(a.length).filter((j) => j > i).map((j) => ({ i, j, d: apart(a[i], a[j]).length })));
  const total = (a) => range(BITS).reduce((s, p) => s + share(a, p), 0);
  const diffs = (n) => `${n} ${plural(n, "razlika", "razlike", "razlika")}`;
  const count = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const zeros = (n) => `${n} ${plural(n, "nula", "nule", "nula")}`;
  const pairs = (n) => `${n} ${plural(n, "par", "para", "parova")}`;

  // ---------- crtanje ----------
  const TOP = 48, RH = 30, X = (p) => 146 + (BITS - 1 - p) * 37 + (p < 8 ? 8 : 0);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /** Brojevi kao redovi bitova; `look(red, mesto)` daje stanje polja, a `on(mesto)` ističe broj mesta. */
  const grid = (a, look, name = () => undefined) => [label("pl", 14, 34, "mesto"), ...range(BITS).map((p) => label("p" + p, X(p) + 16, 34, p, { anchor: "middle", size: 12 })),
    ...a.flatMap((v, r) => [mark.text("v" + r, 112, TOP + r * RH + 19, fmt(v), { anchor: "end", size: 15, state: name(r) }), ...range(BITS).map((p) => mark.cell(`b${r}_${p}`, X(p), TOP + r * RH, 33, 26, bit(v, p), { size: 15, state: look(r, p) }))])];
  const under = (a) => TOP + a.length * RH;
  /** Red ispod kolona: po jedan broj za svako mesto, prazno dok nije poznat. */
  const sums = (key, y, name, list, look) => [label(key + "n", 14, y + 18, name, { size: 13 }), ...range(BITS).map((p) => mark.cell(key + p, X(p), y, 33, 26, list[p] ?? "", { size: 15, state: list[p] == null ? "ghost" : look(p) }))];
  /** Spisak parova: polje je rastojanje, ispod su redni brojevi dva reda. */
  const pairStrip = (y, all, got, now) => [label("qn", 14, y - 9, "rastojanje para (redni brojevi)"), ...all.map((q, k) => mark.cell("q" + k, 14 + k * 48, y, 44, 30, k < got ? q.d : "", { size: 16, sub: `${q.i}-${q.j}`, state: k === now ? "active" : k < got ? "seen" : "ghost" }))];
  const busiest = (a) => range(BITS).reduce((b, p) => (share(a, p) > share(a, b) ? p : b), 0);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti zbir, čitan po parovima i po mestima", height: 390,
    lead: "Rastojanje dva broja je broj mesta na kojima se razlikuju njihovi binarni zapisi. Treba sabrati rastojanja <b>svih parova</b> iz niza, a parova ima mnogo više nego brojeva.",
    frames({ a }) {
      const n = a.length, f = [], all = pairsOf(a), T = total(a), b = busiest(a);
      f.push({ say: `Brojevi su zapisani jedan ispod drugog, a prikazano je ${BITS} najnižih mesta. ${n === 1 ? "Broj je samo jedan, pa nema nijednog para." : `Od ${n} ${plural(n, "broja", "broja", "brojeva")} ${plural(all.length, "nastaje", "nastaju", "nastaje")} ${pairs(all.length)}.`}` });
      if (n > 1) {
        const on = apart(a[0], a[1]);
        f.push({ pair: all[0], got: 1, now: 0, say: `Prvi par, redovi 0 i 1: ${on.length ? `razlikuju se na ${on.length === 1 ? "mestu" : "mestima"} ${on.join(", ")}, dakle rastojanje je ${on.length}.` : "brojevi su isti, i rastojanje je 0."} To je ${problem("0461", "hamming_distance", "zadatak", "zadatak 461")}.` });
        if (n > 2) f.push({ got: all.length, say: `Isto za sve parove: ${all.map((q) => q.d).join(" + ")} = <b>${T}</b>. To je traženi broj, ali se za njega svaki red čitao ${n - 1} puta.` });
        const j = ones(a, b), z = n - j;
        f.push({ got: all.length, col: b, prod: { [b]: j * z }, say: T ? `Sada ista tabela, ali po kolonama. Na mestu ${b} ima ${count(j)} i ${zeros(z)}. Par se tu razlikuje samo ako je jedan broj iz prve grupe, a drugi iz druge. Takvih parova je ${j} · ${z} = <b>${j * z}</b>, i nijedan ne mora da se napiše.` : `Sada ista tabela, ali po kolonama. Na mestu ${b} su svi bitovi isti. Par se razlikuje samo kad je jedan bit 1, a drugi 0, pa ova kolona ne daje ništa.` });
      }
      f.push({ got: all.length, prod: Object.fromEntries(range(BITS).map((p) => [p, share(a, p)])), done: true, answer: T, say: n === 1 ? "Bez parova nema ni razlika: svaka kolona ima jednu vrstu bita, i zbir je <b>0</b>." : `Svaka kolona daje svoje jedinice puta nule. Zbir reda ispod tabele je <b>${T}</b>, isti kao zbir po parovima. Kolona ima uvek isto toliko, a parova sve više.` });
      return f;
    },
    draw(f, { a }) {
      const y = under(a), all = pairsOf(a);
      const look = (r, p) => (f.pair ? (r > 1 ? "dim" : bit(a[0], p) !== bit(a[1], p) ? "compare" : "idle") : f.col != null ? (p !== f.col ? "dim" : bit(a[r], p) ? "active" : "compare") : f.done && share(a, p) ? (bit(a[r], p) ? "active" : "compare") : f.done ? "dim" : "idle");
      const m = [...grid(a, look), ...sums("s", y + 8, "1 · 0", f.prod ?? {}, (p) => (f.done ? "found" : p === f.col ? "found" : "seen"))];
      if (all.length && f.got) m.push(...pairStrip(y + 70, all, f.got, f.now));
      if (f.done) m.push(center("c", y + 146, `odgovor: ${total(a)}`));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Za ${code("[4, 14, 2]")} odgovor je 6: zapisi su 0100, 1110 i 0010, i svaki od tri para se razlikuje na dva mesta. Za ${code("[4, 14, 4]")} je 4, jer su dva broja ista. Svaki par se računa jednom, bez obzira na redosled.</p>`],
      ["Zašto sme da se menja redosled sabiranja", `
        <p>Napravi zamišljenu tabelu: red za svaki par, kolona za svako mesto. U polje upiši 1 ako se par na tom mestu razlikuje, a inače 0.</p>
        <ul><li>Zbir jednog <b>reda</b> je rastojanje tog para. Zbir svih redova je odgovor.</li>
        <li>Zbir jedne <b>kolone</b> je broj parova koji se na tom mestu razlikuju. Zbir svih kolona je zbir istih polja, dakle isti odgovor.</li></ul>
        <p>Konačan zbir ne zavisi od redosleda sabiranja, pa se bira onaj koji je lakši. Ovde je to kolona.</p>`],
      ["Zašto je kolona jedinice puta nule", `
        <p>Neka na mestu p ima j jedinica i n − j nula. Par se razlikuje tačno kad je jedan član među jedinicama, a drugi među nulama. Za prvog ima j izbora, za drugog n − j, i svaki takav izbor je drugi par. Zato ih je <b>j · (n − j)</b>. Dve jedinice ili dve nule daju razliku nula.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 10.000 brojeva, svaki od 0 do 1.000.000.000. To je manje od 2<sup>30</sup>, pa je zauzeto najviše 30 mesta.</li>
        <li>Odgovor staje u 32 bita. To nije samo obećanje, nego se može i proveriti: j · (n − j) je najviše n² / 4, dakle za 30 mesta 30 · 25.000.000 = 750.000.000.</li></ul>`],
      ["Zamka: prelivanje kod dužeg niza", `
        <p>Granica od 750 miliona važi samo za 10.000 brojeva. Zbir raste sa kvadratom dužine: od 16.922 broja naviše može da pređe 2.147.483.647. U svom programu zato sabiraj u ${concept("i64-from", "i64")}, a ne u ${code("i32")}.</p>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const brute = {
    id: "svi_parovi", tab: "1. Svaki par", name: "XOR i count_ones za svaki par", file: "all_pairs", technique: ["Brute force", "XOR"], title: "Rastojanje svakog para, pa zbir", height: 370,
    time: "O(n²)", space: "O(1)",
    lead: "Rešenje zadatka 461, ponovljeno za svaki par: XOR označi mesta razlike, a <b>count_ones</b> ih prebroji.",
    pro: "Najjednostavnije, i najbrže za dva ili četiri broja", con: "Za 10.000 brojeva je to skoro 50 miliona parova",
    why: [["Prednost", "Usput se zna i rastojanje svakog para posebno, ako i ono zatreba."], ["Mana", "Svaki broj se čita n − 1 put, i svaki put se iz njega vadi isto."]],
    frames({ a }) {
      const f = [], all = pairsOf(a); let sum = 0;
      f.push({ got: 0, sum, hl: ["let mut total = 0;"], say: a.length === 1 ? "Broj je samo jedan. Iza njega nema nijednog, pa unutrašnja petlja neće napraviti nijedan krug." : `Spoljna petlja uzima broj, a unutrašnja sve <b>iza</b> njega. Tako se svaki od ${pairs(all.length)} pojavi jednom.` });
      all.forEach((q, k) => {
        sum += q.d; const on = apart(a[q.i], a[q.j]);
        f.push({ q, got: k + 1, sum, hl: ["total += (x ^ y).count_ones() as i32;"], say: `Redovi ${q.i} i ${q.j}: ${on.length ? `${diffs(on.length)}${on.length <= 4 ? `, na ${on.length === 1 ? "mestu" : "mestima"} ${on.join(", ")}` : ""}` : "isti brojevi, bez razlike"}. Zbir je ${sum}.${k === 0 && on.length ? ` ${code("x ^ y")} ima jedinicu baš na istaknutim mestima.` : ""}` });
      });
      f.push({ got: all.length, sum, done: true, answer: sum, hl: ["pub fn total_hamming_distance"], say: `Odgovor je <b>${sum}</b>, posle ${pairs(all.length)}. Za 10.000 brojeva bi ih bilo 49.995.000.` });
      return f;
    },
    draw(f, { a }) {
      const y = under(a), q = f.q, all = pairsOf(a), here = (r) => q && (r === q.i || r === q.j);
      const m = grid(a, (r, p) => (f.done ? "seen" : !q ? "idle" : !here(r) ? "dim" : bit(a[q.i], p) !== bit(a[q.j], p) ? "compare" : "idle"));
      if (all.length) m.push(...pairStrip(y + 34, all, f.got, f.done ? null : f.got - 1));
      return [...m, center("c", y + 116, f.done ? `odgovor: ${f.sum}` : `total = ${f.sum}`)];
    },
    article: [
      ["Ideja", `<p>Zadatak je zbir nad parovima, a rastojanje jednog para je poznato: ${code("(x ^ y).count_ones()")}. Vidi ${problem("0461", "hamming_distance", "count_ones", "zadatak 461")}. Ovde se to samo ponovi za sve parove.</p>`],
      ["Zašto je svaki par uračunat jednom", `<p>Unutrašnja petlja ide kroz ${code("nums[i + 1..]")}, dakle samo kroz brojeve iza x. Par (i, j) se pojavi samo kad je spoljna petlja na manjem od dva mesta. Kad bi išla kroz ceo niz, zbir bi bio tačno dvostruk.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 parova. Za 10.000 brojeva je to 49.995.000, i za svaki XOR i brojanje jedinica. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `<p>Za svaki par se iznova utvrđuje šta je na kom mestu. A za razliku je dovoljno znati da li je bit 1 ili 0; čiji je, uopšte nije važno. Zato mogu da se broje umesto da se uparuju.</p>`],
      ["Kad je ipak potrebno", `<p>Kad se traži nešto o <b>pojedinačnim</b> parovima: najbliži par, svi parovi na rastojanju manjem od tri, ili tabela rastojanja. Zbir po mestima tu ne pomaže, jer zna samo ukupan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("x ^ y")} radi i nad vezama ${code("&i32")}, pa zvezdica nije potrebna.</li>
        <li>${code("&nums[i + 1..]")} je za poslednji broj prazan ${concept("isecak", "isečak")}, a ne greška: granica sme da bude jednaka dužini.</li>
        <li>Bez naredbe POPCNT, kako Rust podrazumevano prevodi, ${concept("trailing-zeros-i-count-ones", "count_ones")} je desetak operacija. Sa njom bi ovo bilo brže, ali i dalje kvadratno.</li></ul>`],
    ],
  };

  // ---------- 2. mesto po mesto ----------
  const columns = {
    id: "po_mestu", tab: "2. Mesto po mesto", name: "Jedinice puta nule, mesto po mesto", file: "bit_counts", technique: ["Counting bits by position"], title: "Za svako mesto prebroj jedinice", height: 374,
    time: "O(n · w)", space: "O(1)",
    lead: "Za jedno mesto se prođe ceo niz i prebroje jedinice. Ostalo su nule. Proizvod ta dva broja je doprinos tog mesta, i to je sve što o njemu treba znati.",
    pro: "Kratko, bez dodatne memorije, i linearno po dužini niza", con: "Niz se čita 30 puta, po jednom za svako mesto",
    why: [["Prednost", "Petlja od dva reda, koju je lako proveriti i dokazati."], ["Mana", "Za svako mesto se čita ceo broj, a koristi se jedan njegov bit."]],
    frames({ a }) {
      const n = a.length, f = [], prod = {}, ON = "let ones: i32 = nums.iter().map(|x| (x >> place) & 1).sum();", ADD = "total += ones * (n - ones);"; let sum = 0, told = false;
      const snap = (o) => f.push({ prod: { ...prod }, sum, ...o });
      snap({ hl: ["let n = nums.len() as i32;"], say: `Parovi se više ne prave. Za svako mesto se broje samo jedinice, a nula je ${code("n - ones")}, gde je n = ${n}.` });
      let first = true;
      for (let p = 0; p < BITS;) {
        let q = p; while (q < BITS && !ones(a, q)) q++;
        if (q > p) {
          for (let k = p; k < q; k++) prod[k] = 0;
          snap({ from: p, to: q - 1, hl: [ADD], say: `${q - p === 1 ? `Na mestu ${p} nema` : `Na mestima od ${p} do ${q - 1} nema`} nijedne jedinice. Proizvod je 0 · ${n} = 0, i zbir ostaje ${sum}.` });
          p = q; continue;
        }
        const j = ones(a, p), add = j * (n - j);
        if (first) { snap({ from: p, to: p, hl: [ON], say: `Mesto ${p}: iz svakog broja se uzima samo taj bit, i bitovi se saberu. ${j === 1 ? "Jedinica je" : j < 5 ? "Jedinice su" : "Jedinica je"} ${j}, dakle nula je ${n - j}.` }); first = false; }
        prod[p] = add; sum += add;
        let say = `Mesto ${p}: ${count(j)} puta ${zeros(n - j)} je ${add}. Zbir je ${sum}.`;
        if (j === n && !told) { told = true; say = `Mesto ${p}: jedinicu ima svaki broj, a nula nema, pa se nijedan par ne razlikuje. ${n} · 0 = 0.`; }
        snap({ from: p, to: p, hl: [ADD], say });
        p++;
      }
      snap({ done: true, answer: sum, hl: ["pub fn total_hamming_distance"], say: `Odgovor je <b>${sum}</b>. Preostala mesta, od ${BITS} do 29, su kod ovih brojeva prazna. Posla je bilo 30 prolaza kroz niz, ma koliko parova da ima.` });
      return f;
    },
    draw(f, { a }) {
      const y = under(a), here = (p) => f.from != null && p >= f.from && p <= f.to;
      const known = Object.fromEntries(range(BITS).filter((p) => f.prod[p] != null || here(p)).map((p) => [p, ones(a, p)]));
      return [...grid(a, (r, p) => (here(p) ? (bit(a[r], p) ? "active" : "compare") : f.done ? "seen" : f.from == null ? "idle" : "dim")),
        ...sums("o", y + 12, "jedinica", known, (p) => (here(p) ? "active" : "seen")),
        ...sums("z", y + 42, "nula", Object.fromEntries(Object.entries(known).map(([p, v]) => [p, a.length - v])), (p) => (here(p) ? "compare" : "seen")),
        ...sums("s", y + 72, "proizvod", f.prod, (p) => (f.done || here(p) ? "found" : "seen")),
        center("c", y + 126, f.done ? `odgovor: ${f.sum}` : `total = ${f.sum}`)];
    },
    article: [
      ["Ideja", `<p>Umesto „za svaki par, za svako mesto“ radi se „za svako mesto, za svaki par“. Unutrašnji deo tada ne mora da se nabraja: broj parova koji se razlikuju na jednom mestu je proizvod dva broja. To je ${concept("brojanje-bitova-po-mestu", "brojanje bitova po mestu")}.</p>`],
      ["Zašto je tačno", `<p>Mesta su nezavisna: razlika na mestu 3 ne utiče na mesto 4. Ukupan zbir je zbir po mestima, a za jedno mesto je broj različitih parova tačno jedinice puta nule. Dokaz oba dela je u tabu Zadatak.</p>`],
      ["Razlika prema zadatku 137", `<p>U zadatku ${problem("0137", "single_number_2", "bitovi", "Single Number II")} se na isti način broje jedinice po mestima, ali se od broja uzima ostatak pri deljenju sa 3, da bi se otkrio jedan broj. Ovde treba ceo broj jedinica, jer ulazi u proizvod. Zato trik iz tog zadatka, da se pamte samo ostaci, ovde ne pomaže.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · w)</b>, gde je w broj mesta, ovde 30. Za 10.000 brojeva je to 300.000 čitanja bita umesto 50 miliona parova. <b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Broj krugova.</b> 10<sup>9</sup> staje u 30 bitova, pa je ${code("0..30")} dovoljno. Za bilo koji ${code("i32")} koji nije negativan treba 31, a uz negativne 32.</li>
        <li><b>Broj n.</b> Nule se broje kao ${code("n - ones")}, i vodeće nule kratkih brojeva su već tu. Ko broji samo cifre koje se vide u zapisu, izgubi ih.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum()")} mora da zna tip rezultata, i zato uz ${code("ones")} stoji ${code(": i32")}. Vidi ${concept("sum-i-product", "sum and product")}.</li>
        <li>Unutrašnja petlja nema grananje, pa prevodilac po nekoliko brojeva obrađuje jednom naredbom. Zato 30 prolaza nije 30 puta skuplje od jednog.</li></ul>`],
    ],
  };

  // ---------- 3. četiri mesta odjednom ----------
  const packed = {
    id: "cetiri_mesta", tab: "3. Četiri mesta odjednom", name: "Četiri brojača u jednom broju", file: "packed_counts", best: true, technique: ["Bit packing", "Counting bits by position"], title: "Jedno sabiranje povećava četiri brojača", height: 400,
    time: "O(n · w)", space: "O(1)",
    lead: "Isto brojanje, ali brojači za mesta p, p + 8, p + 16 i p + 24 stoje jedan do drugog u istom broju, svaki u svojih osam bita. Osam prolaza tako zameni trideset.",
    pro: "Tri puta brže od brojanja mesto po mesto na nizu od 1.000 brojeva, bez ijedne posebne naredbe", con: "Mora da se pazi da brojač od osam bita ne prepuni, pa niz ide u grupama",
    why: [["Zašto je izabrano", "Ista složenost kao mesto po mesto, a u merenju najbrže od 30 brojeva naviše."], ["Kada ne", "Kad brzina nije važna: prethodno rešenje ima dva reda i nijednu granicu na koju treba paziti."]],
    frames({ a }) {
      const n = a.length, f = [], cnt = {}, sums4 = (p, k = n) => [3, 2, 1, 0].map((l) => (p + 8 * l < BITS ? ones(a.slice(0, k), p + 8 * l) : 0));
      const snap = (o) => f.push({ cnt: { ...cnt }, ...o });
      snap({ hl: ["const LANES: i32 = 0x0101_0101;"], say: `Broj ${code("LANES")} ima po jednu jedinicu u svakom od četiri bajta. ${code("(x >> place) & LANES")} zato iz x izvadi četiri bita odjednom, i svaki ostavi na dnu svog bajta.` });
      a.forEach((v, k) => snap({ p: 0, rows: k + 1, row: k, word: sums4(0, k + 1), hl: [".fold(0_i32, |all, x| all.wrapping_add((x >> place) & LANES));"], say: k === 0 ? `Mesta 0, 8, 16 i 24. Iz prvog broja, ${fmt(v)}, ${bit(v, 0) + bit(v, 8) === 0 ? "dolaze same nule, pa zbir ostaje nula" : `${bit(v, 0) + bit(v, 8) === 1 ? "dolazi jedinica" : "dolaze jedinice"} za ${[0, 8].filter((p) => bit(v, p)).map((p) => `mesto ${p}`).join(" i ")}`}. Prva dva bajta su ovde uvek prazna, jer su prikazani brojevi manji od 65.536.` : `Red ${k}, broj ${fmt(v)}: jedno sabiranje, a ${bit(v, 0) + bit(v, 8) === 0 ? "nijedan brojač se nije promenio" : bit(v, 0) + bit(v, 8) === 1 ? "porastao je jedan brojač" : "porasla su oba brojača"}.` }));
      cnt[0] = ones(a, 0); cnt[8] = ones(a, 8);
      snap({ p: 0, rows: n, word: sums4(0), split: true, hl: ["ones[place + 8 * lane] += i32::from(count);"], say: `Kraj prolaza. Zbir se podeli na bajtove, i svaki se doda brojaču svog mesta: mesto 0 dobija ${cnt[0]}, a mesto 8 dobija ${cnt[8]}. Bajt staje do 255, pa bi se posle svakih 255 brojeva moralo stati baš ovako i isprazniti ga.` });
      for (let p = 1; p < 8; p++) {
        cnt[p] = ones(a, p); cnt[p + 8] = ones(a, p + 8);
        snap({ p, rows: n, word: sums4(p), split: true, hl: ["for place in 0..8 {", "ones[place + 8 * lane] += i32::from(count);"], say: `${p === 1 ? "Isto za sledeća četiri mesta, jednim prolazom. " : ""}Mesta ${p} i ${p + 8}: ${cnt[p]} i ${cnt[p + 8]}.${p === 7 ? " To su bila sva mesta, posle osam prolaza." : ""}` });
      }
      const T = total(a);
      snap({ prod: true, done: true, answer: T, hl: ["ones.iter().map(|ones| ones * (n - ones)).sum()"], say: `Na kraju je sve isto kao pre: za svako mesto jedinice puta nule, pa zbir. Odgovor je <b>${T}</b>, a niz je pročitan 8 puta umesto 30.` });
      return f;
    },
    draw(f, { a }) {
      const y = under(a), here = (p) => f.p != null && (p === f.p || p === f.p + 8);
      const m = grid(a, (r, p) => (f.done ? "seen" : f.p == null ? "idle" : !here(p) ? "dim" : r === f.row || f.split ? (bit(a[r], p) ? "active" : "compare") : r < f.rows ? "seen" : "idle"));
      const word = f.word ?? [0, 0, 0, 0], at = f.p ?? 0;
      m.push(label("wn", 14, y + 34, "zbir, 32 bita", { size: 13 }), ...word.map((v, k) => { const p = at + 8 * (3 - k), on = f.word && p < BITS; return mark.cell("w" + k, 146 + k * 150, y + 14, 146, 32, f.word ? v : "", { size: 18, sub: `mesto ${p}`, state: f.done || !f.word ? "ghost" : f.split && on ? "found" : on && (f.row == null || bit(a[f.row], p)) ? "active" : "idle" }); }));
      m.push(...sums("o", y + 80, "ones", f.cnt, (p) => (here(p) ? "found" : "seen")), ...sums("s", y + 112, "proizvod", f.prod ? Object.fromEntries(range(BITS).map((p) => [p, share(a, p)])) : {}, () => "found"));
      return [...m, center("c", y + 166, f.done ? `odgovor: ${total(a)}` : f.p == null ? "osam prolaza, po četiri mesta" : `prolaz ${f.p + 1} od 8`, { size: 17 })];
    },
    article: [
      ["Ideja", `<p>Brojač jedinica za niz od nekoliko stotina brojeva ne treba da ima 32 bita. Ako mu je dovoljno osam, u jedan ${code("i32")} staju četiri brojača. Jedno sabiranje tada poveća sva četiri. To je ${concept("pakovanje-u-bite", "pakovanje u bite")}, upotrebljeno za brojanje.</p>`],
      ["Zašto se brojači ne mešaju", `<p>Posle ${code("& LANES")} svaki bajt je 0 ili 1. Zbir jednog bajta posle k brojeva je najviše k. Dok je k ≤ 255, on staje u svojih osam bita, i u susedni bajt ne prelazi ništa. Zato je zbir četiri nezavisna zbira, zapisana jedan do drugog.</p>`],
      ["Zamka: 256 brojeva", `<p>Kad bi grupa imala 256 brojeva sa jedinicom na istom mestu, bajt bi postao 0, a u susedni bi prešla jedinica. Dva brojača bi bila pogrešna, i to samo za neke nizove. Zato ${code("chunks(255)")}, a ne okruglih 256. U testovima su baš nizovi od 254 do 257 i 510 i 511 jednakih brojeva.</p>`],
      ["Zašto osam, a ne četiri ili šesnaest bita", `<p>Sa četiri bita bi stalo osam brojača i trebalo bi četiri prolaza, ali bi se praznili posle svakih 15 brojeva. Sa šesnaest bi grupa bila duga, a prolaza 16. Bajt je sredina, a uz to se brojači čitaju bez pomeranja, jednim pozivom ${code("to_le_bytes")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · w)</b>, isto kao mesto po mesto. Razlika je u broju prolaza: 8 umesto 30, plus pražnjenje na svakih 255 brojeva. <b>Memorija, O(1)</b>: 32 brojača, ma koliko niz bio dug.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("wrapping-add", "wrapping_add")} je potreban zbog najvišeg bajta: kad njegov brojač pređe 127, zbir pređe u negativne. Bitovi su i tada tačni, a obično sabiranje bi u razvojnoj verziji prekinulo program.</li>
        <li>${code("to_le_bytes")} vraća bajtove od najnižeg, pa je ${code("lane")} baš broj koji se množi sa 8. Vidi ${concept("from-be-bytes-i-to-be-bytes", "from_be_bytes and to_be_bytes")}.</li>
        <li>${concept("chunks", "chunks")} poslednju grupu daje kraću, i nije potreban poseban ostatak.</li>
        <li>Brojača je 32, iako brojevi zauzimaju 30 mesta. Poslednja dva ostanu 0, i u zbir ne unose ništa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 477, title: "Total Hamming Distance", difficulty: "Srednje", url: "https://leetcode.com/problems/total-hamming-distance/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zbir razlika bitova po svim parovima se u programima skoro ne traži; ideja da se zbir po parovima čita po kolonama je na stranici pojma Counting bits by position",
      summary: "Zbir Hamingovih rastojanja svih parova brojeva iz niza.",
      topics: ["Array", "Bit manipulation", "Hamming distance"],
      techniques: ["Bit packing", "Brute force", "Counting bits by position", "XOR"],
      structures: ["Binary representation"],
      rust: ["Bit shifts", "chunks", "fold", "from_be_bytes and to_be_bytes", "sum and product", "trailing_zeros and count_ones", "wrapping_add"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Pet brojeva, deset parova", values: { a: "300, 14, 263, 6, 1290" } },
        { label: "LeetCode 1", values: { a: "4, 14, 2" } },
        { label: "LeetCode 2", values: { a: "4, 14, 4" } },
        { label: "Svi isti", values: { a: "77, 77, 77, 77" } },
        { label: "Dva suprotna", values: { a: "0, 65535" } },
        { label: "Jedan broj", values: { a: "9" } },
      ],
      parse(q) {
        const items = q.a.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean);
        if (!items.length || items.length > MAX) throw new Error(`niz: za prikaz treba od 1 do ${MAX} brojeva.`);
        if (items.some((t) => !/^\d{1,5}$/.test(t) || +t >= 2 ** BITS)) throw new Error(`niz: za prikaz su brojevi od 0 do ${fmt(2 ** BITS - 1)}.`);
        return { a: items.map(Number) };
      },
      random(rnd) {
        const top = 2 ** (1 + Math.floor(rnd() * BITS));
        return { a: Array.from({ length: 1 + Math.floor(rnd() * MAX) }, () => Math.floor(rnd() * top)) };
      },
      /** Nezavisno od scena: zapisi kao tekst, par po par. */
      valid({ a }, ans) {
        const texts = a.map((v) => v.toString(2).padStart(32, "0")); let sum = 0;
        texts.forEach((s, i) => texts.slice(0, i).forEach((t) => { for (let k = 0; k < 32; k++) if (s[k] !== t[k]) sum++; }));
        return ans === sum;
      },
    },
    scenes: [task, brute, columns, packed],
    compare: {
      nLabel: "dužina niza",
      layouts: [["wide", "brojevi do milijarde"], ["small", "brojevi do 15"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, bez naredbe POPCNT. Svaki poziv dobija drugačiji niz. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: četiri brojača u jednom broju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 10000, w = at("wide", N), k = at("wide", 1000), h = at("wide", 100), names = { all_pairs: "svaki par", bit_counts: "mesto po mesto" }, kinds = { wide: "brojevi do milijarde", small: "brojevi do 15" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((r) => bench[l].filter((b) => b[r] < b.packed_counts * 0.9).map((b) => `${names[r]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[r])} prema ${t(b.packed_counts)}`)));
        return `<p>Linearno po dužini niza. Za ${num(N)} brojeva mu treba ${t(w.packed_counts)}.</p>
        <ul><li><b>Zašto ne svaki par:</b> za ${num(N)} brojeva traje ${t(w.all_pairs)}, ${x(w.all_pairs, w.packed_counts)} puta duže. Za sto brojeva je razlika već ${x(h.all_pairs, h.packed_counts)} puta.</li>
        <li><b>Zašto ne mesto po mesto:</b> ista složenost, ali 30 prolaza umesto 8. Za 1.000 brojeva je ${t(k.bit_counts)} prema ${t(k.packed_counts)}, a za ${num(N)} ${t(w.bit_counts)} prema ${t(w.packed_counts)}, dakle ${x(w.bit_counts, w.packed_counts)} puta duže. Kad brzina nije važna, to rešenje je jednostavnije i mirno može da ga zameni.</li>
        <li><b>Jedan prolaz sa 30 brojača</b>, opisan ispod: za ${num(N)} brojeva ${t(w.one_pass)}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice nigde."}</li></ul>`;
      },
      article: [
        ["Šta se nabraja", `
          <table><thead><tr><th>rešenje</th><th>prolaza kroz niz</th><th>jedan korak daje</th><th>za 10.000 brojeva</th></tr></thead><tbody>
          <tr><td>svaki par</td><td>oko n / 2</td><td>rastojanje jednog para</td><td>49.995.000 parova</td></tr>
          <tr><td>mesto po mesto</td><td>30</td><td>jedan bit jednog broja</td><td>300.000 koraka</td></tr>
          <tr><td>četiri mesta odjednom</td><td>8</td><td>četiri bita jednog broja</td><td>80.000 koraka</td></tr></tbody></table>`],
        ["Zamena redosleda sabiranja kao alat", `
          <p>Isti potez radi kad god se sabira nešto po svim parovima, a doprinos može da se podeli na nezavisne delove. Zbir se tada čita po delovima, a za svaki deo je dovoljno prebrojati koga ima.</p>
          <ul><li>Zbir razlika |x − y| svih parova: posle uređivanja se za svaki razmak između suseda broji koliko je brojeva levo, a koliko desno od njega.</li>
          <li>U koliko parova se dva člana razlikuju po gradu, polu ili odeljenju: svi parovi manje parovi unutar iste grupe.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0461", "hamming_distance", "zadatak", "Hamming Distance")}: jedan jedini par. Tamo je XOR sa brojanjem jedinica najbolji izbor, a ovde je najgori za dugačak niz.</li>
          <li>${problem("0137", "single_number_2", "bitovi", "Single Number II")}: isti brojači po mestima, ali se gleda njihov ostatak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedan prolaz, 30 brojača.</b> Spoljna petlja ide kroz brojeve, a unutrašnja kroz mesta. Isti broj koraka kao mesto po mesto, samo drugi redosled petlji. Vredi kad brojevi stižu jedan po jedan i ne čuvaju se. Izmereno je kao merilo.</li>
          <li><b>Odgovor posle svakog novog broja.</b> Ako se brojači već pamte, novi broj na mestu sa jedinicom doprinosi onoliko koliko ima nula do sada, i obrnuto. Isto to, samo se zbir dopunjuje usput.</li>
          <li><b>Brojači raspoređeni po ciframa.</b> Jedan broj čuva najnižu cifru svih 32 brojača, drugi sledeću. Tako se novi broj dodaje svim mestima odjednom, ali treba više logičkih operacija i pražnjenje je složenije. Vidi kraj stranice ${concept("brojanje-bitova-po-mestu", "Counting bits by position")}.</li></ul>`],
      ],
    },
  });
})();
