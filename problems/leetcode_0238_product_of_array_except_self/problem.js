// Product of Array Except Self: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const MAX_N = 9;

  // ---------- račun ----------
  /** Proizvod u 32 bita, kao wrapping_mul u Rustu. */
  const mul = (a, b) => Math.imul(a, b);
  const product = (a) => a.reduce(mul, 1);
  const exact = (a) => a.reduce((p, x) => p * BigInt(x), 1n);
  const lefts = (a) => a.map((_, i) => product(a.slice(0, i)));
  const rights = (a) => a.map((_, i) => product(a.slice(i + 1)));
  const results = (a) => a.map((_, i) => mul(product(a.slice(0, i)), product(a.slice(i + 1))));
  const spilled = (a) => { const v = exact(a); return v > 2147483647n || v < -2147483648n; };
  const factor = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const times = (a) => (a.length ? a.map((v, i) => (i ? factor(v) : show(v))).join(" · ") : "1");
  const equals = (a) => (a.length > 1 ? `${times(a)} = ${show(product(a))}` : times(a));

  // ---------- crtanje ----------
  const CW = 72, X = (i, n) => (W - n * CW) / 2 + 24 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const fit = (t) => Math.min(17, Math.floor(((CW - 8) / (String(t).length * 0.6)) * 2) / 2);
  /** Red polja; null je prazno mesto. Ime reda stoji iznad, levo. */
  const row = (key, y, name, values, look) => [label(key + "_", 24, y - 8, name), ...values.map((v, i) => mark.cell(key + i, X(i, values.length), y, CW - 4, 38, v == null ? "" : show(v), { size: v == null ? 17 : fit(show(v)), state: v == null ? "ghost" : look(i) }))];
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sve levo, puta sve desno", height: 290,
    lead: "Za svako mesto niza treba proizvod svih ostalih brojeva. Vreme mora da bude O(n), a <b>deljenje nije dozvoljeno</b>.",
    frames({ a }) {
      const n = a.length, f = [], L = lefts(a), R = rights(a), A = results(a), at = n > 2 ? 1 : 0;
      f.push({ plain: true, say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}, pa i odgovor ima toliko. Na mestu i će stajati proizvod svih brojeva <b>osim</b> onog na mestu i.` });
      f.push({ at, say: `Mesto ${at}: broj ${show(a[at])} se izostavlja. On preseče niz na dva dela. Levo je ${at ? equals(a.slice(0, at)) : "prazno, a proizvod ničega je 1"}, desno je ${equals(a.slice(at + 1))}. Odgovor je njihov proizvod, ${show(A[at])}.` });
      f.push({ at: at + 1, moved: true, say: `Sledeće mesto: levi deo je dobio baš izostavljeni broj ${show(a[at])}, a desni je izgubio ${show(a[at + 1])}. Sve ostalo je isto. Zato se levi proizvod dobija iz prethodnog <b>jednim množenjem</b>, a ne ispočetka.` });
      f.push({ trap: true, say: "Zašto ne „sve pomnoži, pa podeli“? Uzmi drugi niz, sa nulom: ukupan proizvod je 0. Za mesta 0 i 2 deljenje još radi. Za mesto 1 je 0 / 0, a tačan odgovor je 10. Iz nule se ne vidi šta je bilo pomnoženo." });
      f.push({ done: true, answer: A, say: `Odgovor je <b>[${A.map(show).join(", ")}]</b>. ${a.filter((x) => x === 0).length > 1 ? "Nula je više, pa kod svakog mesta bar jedna ostaje među ostalima, i sve je nula." : a.includes(0) ? "Nula je jedna, pa samo njeno mesto ima odgovor koji nije nužno nula." : "Svaki je proizvod jednog levog i jednog desnog dela."}` });
      return f;
    },
    draw(f, { a }) {
      if (f.trap) {
        const m = [...row("t", 60, "drugi niz", [2, 0, 5], (i) => (i === 1 ? "compare" : "idle")), ...index(3, 112), label("p", 24, 148, "ukupan proizvod: 2 · 0 · 5 = 0"), ...row("q", 184, "ukupno / broj", ["0/2", "0/0", "0/5"], (i) => (i === 1 ? "compare" : "seen")), center("c", 262, "na mestu 1 treba 2 · 5 = 10, a deljenje ga ne daje")];
        return m;
      }
      const n = a.length, A = results(a), m = [...row("a", 40, "nums", a, (i) => (f.at == null ? (f.done ? "seen" : "idle") : i === f.at ? "ghost" : i < f.at ? "active" : "compare")), ...index(n, 92)];
      if (f.at != null) {
        const L = a.slice(0, f.at), R = a.slice(f.at + 1), box = (key, x, w, t, v, state) => [label(key + "l", x, 138, t), mark.cell(key, x, 148, w, 44, show(v), { size: 20, state })];
        m.push(...box("L", 90, 180, "sve levo", product(L), "active"), mark.text("x", 290, 178, "·", { anchor: "middle", size: 26 }), ...box("R", 310, 180, "sve desno", product(R), "compare"), mark.text("e", 510, 178, "=", { anchor: "middle", size: 24 }), ...box("A", 530, 180, `odgovor za mesto ${f.at}`, A[f.at], "found"));
        const tl = `levo: ${times(L)}`, tr = `desno: ${times(R)}`;
        m.push(label("ll", 90, 228, tl, { size: 15 }), label("lr", 90, 254, tr, { size: 15 }));
      }
      if (f.done) m.push(...row("r", 150, "odgovor", A, () => "found"), center("c", 240, "svako mesto: levo · desno"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za niz ${code("[1, 2, 3, 4]")} odgovor je ${code("[24, 12, 8, 6]")}: 24 = 2 · 3 · 4, pa 12 = 1 · 3 · 4, i tako redom. Za ${code("[-1, 1, 0, -3, 3]")} je ${code("[0, 0, 9, 0, 0]")}.</p>`],
      ["Ključno zapažanje", `
        <p>„Svi osim ovog“ zvuči kao da ima rupu u sredini, i kao da se za svako mesto mora krenuti ispočetka. Ali rupa uvek ostavlja dva cela dela: sve levo i sve desno. Levi delovi susednih mesta se razlikuju za jedan broj. Isto važi i za desne. Zato je za sve njih dovoljno oko n množenja sa svake strane.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 2 do 100.000 brojeva, svaki od −30 do 30.</li>
        <li><b>Svaki odgovor staje u 32 bita.</b> Starija verzija teksta je to obećavala i za proizvod svakog početka i svakog kraja niza. Nova pominje samo odgovore. Razlika je važna; vidi sledeći odeljak.</li>
        <li>Dodatno pitanje traži O(1) memorije, pri čemu se niz odgovora ne računa.</li></ul>`],
      ["Zamka: međurezultat koji ne staje", `
        <p>Neka je niz 31 dvojka. Svaki odgovor je 2<sup>30</sup> i staje, a proizvod celog niza je 2<sup>31</sup> i ne staje. Još gore je sa dve nule: svi odgovori su nula, a ispred prve može da stoji proizvod hiljadu tridesetica, koji ne staje ni u jedan tip.</p>
        <p>Rešenja zato množe sa <code>${concept("wrapping-add", "wrapping_mul")}</code>. Ono odbacuje sve iznad 32 bita, dakle računa ostatak pri deljenju sa 2<sup>32</sup>. Ostatak proizvoda zavisi samo od ostataka činilaca, pa je i na kraju tačan. A kad pravi odgovor staje u 32 bita, ostatak <b>jeste</b> odgovor. Obično množenje bi u razvojnoj verziji prekinulo program.</p>`],
      ["Zašto deljenje ne prolazi", `
        <ul><li><b>Zadatak ga izričito zabranjuje.</b></li>
        <li><b>Jedna nula:</b> ukupan proizvod je nula, i na njenom mestu bi se računalo 0 / 0.</li>
        <li><b>Dve nule:</b> isto, samo na dva mesta.</li>
        <li><b>Prelivanje:</b> množenje sme da odbaci bitove iznad 32, jer se ostatak ne kvari. Deljenje ne sme: kad je ukupno 2<sup>31</sup>, u <code>i32</code> ostane −2<sup>31</sup>, a to podeljeno sa 2 daje pogrešan znak.</li></ul>
        <p>Nule mogu da se prebroje i obrade posebno, pa deljenje radi i sa njima. To je izmereno uz ostala rešenja, i navedeno u poređenju.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Za svako mesto sve ostale, ispočetka", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako mesto se prođe ceo niz i pomnoži sve osim tog jednog broja. Ništa se ne pamti od prethodnog mesta.",
    pro: "Piše tačno ono što zadatak traži; radi za svaku operaciju", con: "Za 100.000 brojeva je to deset milijardi koraka",
    why: [["Prednost", "Za niz od nekoliko brojeva je dovoljno brzo, i nema šta da se pogreši."], ["Mana", "Susedna mesta množe skoro iste brojeve, svaki put iznova."]],
    frames({ a }) {
      const n = a.length, A = results(a), f = [];
      let count = 0;
      f.push({ made: 0, count, hl: ["let mut answer = Vec::with_capacity(nums.len());"], say: "Niz odgovora je prazan. Svako mesto će dobiti svoj prolaz kroz ceo niz." });
      const others = range(n).slice(1);
      others.forEach((i, k) => { count++; f.push({ made: 0, count, skip: 0, upto: i, value: product(a.slice(1, i + 1)), hl: ["product = product.wrapping_mul(x);"], say: k === 0 ? `Mesto 0 se preskače. Proizvod kreće od 1 i množi se sa ${show(a[1])}.` : `Puta ${factor(a[i])}, i proizvod je ${show(product(a.slice(1, i + 1)))}.` }); });
      range(n).forEach((s) => {
        if (s) count += n - 1;
        const rest = a.filter((_, i) => i !== s);
        f.push({ made: s + 1, count, skip: s, upto: n - 1, value: A[s], full: true, hl: ["answer.push(product);"], say: s === 0 ? `Prvi odgovor je ${show(A[0])}. Za njega ${plural(n - 1, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${n - 1} ${plural(n - 1, "množenje", "množenja", "množenja")}.` : s === 1 ? `Mesto 1, opet od jedinice: ${equals(rest)}.${n > 3 ? ` Deo ${times(a.slice(2))} je izračunat po drugi put.` : ""}` : `Mesto ${s}: ${equals(rest)}.` });
      });
      f.push({ made: n, count, done: true, answer: A, hl: ["pub fn product_except_self"], say: `Odgovor je <b>[${A.map(show).join(", ")}]</b>, posle ${n} · ${n - 1} = ${count} množenja. Svaki broj je učestvovao u ${n - 1} od njih.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, A = results(a);
      return [...row("a", 40, "nums", a, (i) => (f.skip == null ? (f.done ? "seen" : "idle") : i === f.skip ? "ghost" : i <= f.upto ? "active" : "idle")), ...index(n, 92),
        ...row("r", 136, "answer", A.map((v, i) => (i < f.made ? v : null)), (i) => (f.done ? "found" : i === f.made - 1 && f.full ? "found" : "seen")),
        center("p", 214, f.value == null ? (f.done ? "gotovo" : "product = 1") : `product = ${show(f.value)}`), label("c", W / 2, 248, `množenja do sada: ${f.count}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Spoljna petlja bira mesto koje se preskače, a unutrašnja množi sve ostale. Proizvod kreće od 1, jer množenje jedinicom ne menja ništa.</p>`],
      ["Zašto je tačno", `
        <p>Za svako mesto <code>skip</code> unutrašnja petlja dođe do svakog broja jednom, a uslov <code>i != skip</code> izostavi baš taj. Poređenje je po <b>mestu</b>, a ne po vrednosti: u nizu ${code("[2, 2, 5]")} za prvu dvojku druga mora da ostane.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n − 1) množenja. Za 10.000 brojeva je to sto miliona, a za 100.000 deset milijardi. <b>Memorija, O(1)</b> osim niza odgovora.</p>`],
      ["Šta se radi uzalud", `
        <p>Mesta 0 i 1 imaju zajedničko sve od mesta 2 do kraja. Mesta n − 2 i n − 1 imaju zajedničko sve sa početka. Ovo rešenje te zajedničke delove računa n puta, a sledeća dva jednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1_i32</code> na početku određuje tip, jer metodu <code>wrapping_mul</code> prevodilac ne ume da nađe dok ne zna nad kojim je tipom zove.</li>
        <li>Tvrdnja „svaki odgovor staje“ je ovde jedina potrebna: i kad se proizvod usput prelije, ostatak na kraju je tačan.</li></ul>`],
    ],
  };

  // ---------- 2. dva niza ----------
  const arrays = {
    id: "dva_niza", tab: "2. Dva niza", name: "Dva niza", file: "two_arrays", technique: ["Prefix products"], title: "Svi levi i svi desni proizvodi unapred", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Jedan prolaz sleva zapiše za svako mesto proizvod svega levo od njega. Drugi, zdesna, zapiše proizvod svega desno. Odgovor je proizvod dva broja jedan ispod drugog.",
    pro: "Tri nezavisna koraka, pa se lako proverava; isti oblik radi za bilo koju operaciju", con: "Dva dodatna niza, i sporije od računanja u jednom",
    why: [["Prednost", "Levi i desni proizvodi ostaju sačuvani, ako zatrebaju i za nešto drugo."], ["Mana", "Na dugačkom nizu se memorija mora i zauzeti i pročitati, a nije potrebna."]],
    frames({ a }) {
      const n = a.length, f = [], L = lefts(a), R = rights(a), A = results(a), zero = a.indexOf(0);
      let drowned = false;
      f.push({ l: 1, r: 0, m: 0, hl: ["let mut left = vec![1_i32; n];"], say: "Levo od prvog broja nema ničega. Prazan proizvod je 1, jer množenje jedinicom ništa ne menja. Nula bi pokvarila sve redom." });
      for (let i = 1; i < n; i++) {
        const spill = spilled(a.slice(0, i)), z = zero >= 0 && i === zero + 1;
        f.push({ l: i + 1, r: 0, m: 0, at: i, hl: ["left[i] = left[i - 1].wrapping_mul(nums[i - 1]);"], say: i === 1 ? `Levo od mesta 1 je samo broj ${show(a[0])}. Uzima se prethodni levi proizvod i množi prethodnim brojem: 1 · ${factor(a[0])} = ${show(L[1])}.` : z ? `Iza nule je svaki levi proizvod 0. To je tačno: svako mesto desno od nje ima nulu među ostalima.` : spill && !drowned ? (drowned = true, `Pravi proizvod više ne staje u 32 bita. Ostaje ostatak, ${show(L[i])}. Odgovori će ipak biti tačni.`) : `${show(L[i - 1])} · ${factor(a[i - 1])} = ${show(L[i])}.` });
      }
      f.push({ l: n, r: 1, m: 0, hl: ["let mut right = vec![1_i32; n];"], say: `Isto od kraja. Desno od poslednjeg broja nema ničega, pa je tu 1.` });
      for (let i = n - 2; i >= 0; i--) f.push({ l: n, r: n - i, m: 0, at: i, hl: ["right[i - 1] = right[i].wrapping_mul(nums[i]);"], say: i === n - 2 ? `Desno od mesta ${i} je samo ${show(a[n - 1])}. Sada se uzima proizvod sa mesta <b>desno</b>: 1 · ${factor(a[n - 1])} = ${show(R[i])}.` : `${show(R[i + 1])} · ${factor(a[i + 1])} = ${show(R[i])}.` });
      for (let i = 0; i < n; i++) f.push({ l: n, r: n, m: i + 1, at: i, join: true, hl: ["both.map(|(l, r)| l.wrapping_mul(*r)).collect()"], say: i === 0 ? `Mesto 0: levo ${show(L[0])}, desno ${show(R[0])}, dakle ${show(A[0])}. Sam broj ${show(a[0])} nije ni u jednom od ta dva.` : `Mesto ${i}: ${show(L[i])} · ${factor(R[i])} = ${show(A[i])}.${i === zero && a.lastIndexOf(0) === zero ? " Jedino ovde je nula izostavljena." : ""}` });
      f.push({ l: n, r: n, m: n, done: true, answer: A, hl: ["pub fn product_except_self"], say: `Odgovor je <b>[${A.map(show).join(", ")}]</b>. Množenja je bilo ${n - 1} sleva, ${n - 1} zdesna i ${n} na kraju, ukupno ${3 * n - 2}${n > 3 ? `, umesto ${n * (n - 1)} kod grube sile` : ""}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, L = lefts(a), R = rights(a), A = results(a), goL = f.r === 0, goR = f.r > 0 && f.m === 0;
      const src = f.at == null || f.join ? -1 : goL ? f.at - 1 : f.at + 1;
      return [...row("a", 36, "nums", a, (i) => (f.join && i === f.at ? "ghost" : i === src ? "compare" : "idle")), ...index(n, 88),
        ...row("l", 126, "left: sve levo", L.map((v, i) => (i < f.l ? v : null)), (i) => (goL ? (i === (f.at ?? 0) ? "active" : i === src ? "compare" : "seen") : f.join && i === f.at ? "active" : "seen")),
        ...row("r", 206, "right: sve desno", R.map((v, i) => (n - i <= f.r ? v : null)), (i) => (goR ? (i === (f.at ?? n - 1) ? "active" : i === src ? "compare" : "seen") : f.join && i === f.at ? "active" : "seen")),
        ...row("z", 286, "odgovor: left · right", A.map((v, i) => (i < f.m ? v : null)), (i) => (f.done || i === f.at ? "found" : "seen")),
        center("c", 370, f.done ? `množenja: ${3 * n - 2}` : f.join ? `${show(L[f.at])} · ${factor(R[f.at])} = ${show(A[f.at])}` : goL ? "prolaz sleva nadesno" : "prolaz zdesna nalevo")];
    },
    article: [
      ["Ideja", `
        <p>Ono što je kod ${concept("prefiksni-zbirovi", "prefiksnih zbirova")} zbir od početka, ovde je proizvod od početka. Razlika je u tome šta se od njega traži. Kod zbira se ostatak dobija oduzimanjem, a ovde se ne sme deliti, pa se i drugi kraj računa posebno. Vidi ${concept("prefiksni-proizvodi", "Prefiksni proizvodi")}.</p>`],
      ["Zašto je tačno", `
        <p><code>left[i]</code> je proizvod brojeva pre mesta i. Za prvo mesto je to 1. Ako je tačno za i − 1, množenjem sa <code>nums[i - 1]</code> postaje tačno za i. Isto važi zdesna. Brojevi pre i brojevi posle mesta i zajedno su svi ostali, svaki tačno jednom.</p>`],
      ["Šta bude sa nulama", `
        <p>Nema posebnog slučaja. Sa jednom nulom su levi proizvodi posle nje 0, i desni pre nje 0. Samo na njenom mestu su oba različita od nule. Sa dve nule na svakom mestu bar jedna strana ima nulu. Ništa ne mora da se broji ni da se proverava.</p>`],
      ["Zamka: pomeranje za jedno mesto", `
        <p>Uobičajena greška je da <code>left[i]</code> uključi i sam broj na mestu i. Tada se on nađe i u odgovoru za svoje mesto. Pravilo: u svoj odgovor broj ne ulazi ni sa jedne strane, pa se uvek množi <b>susednim</b>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: tri prolaza. <b>Memorija, O(n)</b>: dva niza pored odgovora, za 100.000 brojeva oko 800 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(1..n).rev()</code> ide od n − 1 do 1 i piše na mesto <code>i - 1</code>. Oblik <code>(0..n - 1).rev()</code> bi radio isto, ali bi za prazan niz oduzimao od nule. Vidi ${concept("rev", "rev")}.</li>
        <li>${concept("zip", "zip")} spaja levi i desni proizvod istog mesta bez indeksa.</li></ul>`],
    ],
  };

  // ---------- 3. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "3. U nizu odgovora", name: "U nizu odgovora", file: "in_place", best: true, technique: ["Forward and backward passes", "Prefix products"], title: "Drugi prolaz dovrši ono što je prvi zapisao", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Levi proizvodi se upišu pravo u niz odgovora. Drugi prolaz ide zdesna i svako mesto pomnoži desnim proizvodom, a njega pamti kao jedan jedini broj.",
    pro: "Nijedan niz osim onog koji se vraća, i dva množenja po broju; najbrže od tri", con: "Dok traje drugi prolaz, niz je pola gotov a pola nije, pa je redosled koraka važan",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najmanje vreme u merenju."], ["Ključ", "Desni proizvod je na svakom mestu potreban samo jednom, baš kad se do njega stigne."]],
    frames({ a }) {
      const n = a.length, f = [], L = lefts(a), R = rights(a), A = results(a);
      let told = false;
      const PUSH = "answer.push(left);", GROW = "left = left.wrapping_mul(x);", DONE = "*slot = slot.wrapping_mul(right);", BACK = "right = right.wrapping_mul(x);";
      f.push({ made: 0, run: 1, name: "left", hl: ["let mut left = 1_i32;"], say: `Prvi prolaz. Proizvod svega levo se ne pamti za sva mesta, nego u jednom broju ${code("left")}. Pre prvog broja je 1.` });
      for (let i = 0; i < n; i++) {
        if (i === 0) {
          f.push({ made: 1, at: 0, run: 1, name: "left", hl: [PUSH], say: "Prvo se upiše ono što je levo od mesta 0, dakle 1. Sam broj u to još nije ušao, i ne sme." });
          f.push({ made: 1, at: 0, run: product(a.slice(0, 1)), name: "left", grew: true, hl: [GROW], say: `Tek sada se množi sa ${show(a[0])}. Obrnut redosled bi broj ubacio u sopstveni odgovor.` });
        } else {
          const spill = !told && spilled(a.slice(0, i + 1)); if (spill) told = true;
          f.push({ made: i + 1, at: i, run: product(a.slice(0, i + 1)), name: "left", grew: true, hl: [PUSH, GROW], say: `Na mesto ${i} ide ${show(L[i])}, pa se množi sa ${factor(a[i])}.${spill ? ` Pravi proizvod tu prelazi 32 bita i ostaje samo ostatak, ${show(product(a.slice(0, i + 1)))}. Odgovore to ne kvari.` : i === n - 1 ? " Taj poslednji proizvod više nikome ne treba." : ""}` });
        }
      }
      f.push({ made: n, fin: 0, run: 1, name: "right", hl: ["let mut right = 1_i32;"], say: `Svako mesto ima svoju levu polovinu odgovora, a u broju ${code("left")} više nema ničeg potrebnog. Drugi prolaz ide zdesna, sa jednim brojem ${code("right")}.` });
      for (let i = n - 1; i >= 0; i--) {
        const run = product(a.slice(i));
        if (i >= n - 2) {
          f.push({ made: n, fin: n - i, at: i, run: R[i], name: "right", hl: [DONE], say: i === n - 1 ? `Mesto ${i}: ${show(L[i])} · 1 = ${show(A[i])}.` : `Na mestu ${i} čeka levi deo ${show(L[i])}, a ${code("right")} je baš ono desno od njega: ${show(R[i])}. Proizvod je ${show(A[i])}. <b>Upisuje se preko starog</b>, jer levi deo ovog mesta više nikome ne treba.` });
          f.push({ made: n, fin: n - i, at: i, run, name: "right", grew: true, hl: [BACK], say: i === n - 1 ? `Zatim ${code("right")} dobije broj ${show(a[i])}, i spreman je za mesto levo.` : `Pa i broj ${show(a[i])} uđe u ${code("right")}: ${show(run)}.` });
        } else f.push({ made: n, fin: n - i, at: i, run, name: "right", grew: true, hl: [DONE, BACK], say: `Mesto ${i}: ${show(L[i])} · ${factor(R[i])} = ${show(A[i])}.${a[i] === 0 ? " Zatim nula uđe u proizvod, i dalje ulevo sve postaje 0." : ""}` });
      }
      f.push({ made: n, fin: n, done: true, answer: A, hl: ["pub fn product_except_self"], say: `Odgovor je <b>[${A.map(show).join(", ")}]</b>. Za ${n} ${plural(n, "broj", "broja", "brojeva")} je bilo ${4 * n} množenja i dva dodatna broja u memoriji, ma koliko niz bio dugačak.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, L = lefts(a), A = results(a), back = f.name === "right", ready = (i) => f.fin != null && n - i <= f.fin;
      const m = [...row("a", 40, "nums", a, (i) => (i === f.at ? (f.grew ? "compare" : "ghost") : "idle")), ...index(n, 92),
        ...row("r", 136, "answer", A.map((v, i) => (i >= f.made ? null : ready(i) ? v : L[i])), (i) => (f.done ? "found" : i === f.at && !f.grew ? "active" : ready(i) ? "found" : i === f.at ? "active" : "seen"))];
      if (f.done) return [...m, center("c", 236, "svako mesto: levo · desno")];
      m.push(label("k", W / 2, 200, f.fin == null ? "upisano je samo ono levo" : "zeleno je gotovo, ostalo čeka desni deo", { anchor: "middle" }));
      m.push(label("rl", 280, 232, `${f.name}: ${back ? "sve desno, u jednom broju" : "sve levo, u jednom broju"}`), mark.cell("run", 280, 242, 200, 44, show(f.run), { size: 20, state: f.grew ? "active" : "idle" }));
      m.push(mark.text("dir", back ? 560 : 160, 270, back ? "← zdesna" : "sleva →", { size: 16, anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Iz prethodnog rešenja se vidi da se oba pomoćna niza čitaju samo jednom. Levi može da bude odmah niz odgovora. Desni ne mora ni da postoji: kad se i u završnom prolazu ide zdesna, potreban je samo njegov trenutni član, a on se usput produžava.</p>`],
      ["Zašto upis preko starog ništa ne gubi", `
        <p>Drugi prolaz na mestu i čita dve stvari: <code>answer[i]</code>, dakle levi deo baš tog mesta, i <code>right</code>. Levi delovi drugih mesta se ne čitaju. Zato sme da ostavi gotov odgovor na istom mestu. Da je <code>right</code> računat iz niza <code>answer</code>, a ne iz <code>nums</code>, ovo ne bi važilo.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka prvog prolaza <code>left</code> je proizvod svega pre mesta na kom se stoji. Pre svakog koraka drugog <code>right</code> je proizvod svega posle njega. Oba se prvo iskoriste, pa tek onda prošire brojem na tom mestu, i zato on ne uđe u svoj odgovor.</p>`],
      ["Šta ovde znači O(1) memorije", `
        <p>Niz odgovora mora da postoji, jer se vraća, pa se po dogovoru iz zadatka ne računa. Dodatna su samo dva broja. Ulazni niz se ne menja, i ne sme da se prepiše odgovorom: drugi prolaz ga čita ponovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza, po dva množenja za svaki broj. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>answer.iter_mut().zip(&amp;nums).rev()</code> ide od poslednjeg para ka prvom. Pošto su dužine jednake, parovi se poklapaju i kad se kreće od kraja. Vidi ${concept("rev", "rev")} i ${concept("zip", "zip")}.</li>
        <li><code>slot</code> je veza ka polju koja sme da ga menja, pa zvezdica stoji ispred: <code>*slot = …</code>.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah uzme tačnu dužinu, i polja se ne popunjavaju jedinicama koje bi ionako bile prepisane.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 238, title: "Product of Array Except Self", difficulty: "Srednje", url: "https://leetcode.com/problems/product-of-array-except-self/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: za zbir i proizvod je dovoljno ukupno bez ovog člana; spajanje svih osim jednog za operacije bez obrnute (prava bez jedne uloge) je ređe, a gotov oblik je na stranici pojma Prefiksni proizvodi",
      summary: "Za svako mesto niza proizvod svih ostalih brojeva, u O(n) i bez deljenja.",
      topics: ["Array"],
      techniques: ["Forward and backward passes", "Brute force", "Prefix products"],
      structures: ["Vec"],
      rust: ["enumerate", "rev", "with_capacity", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Bez nule, sa minusom", values: { a: "3, 2, -1, 4, 5" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3, 4" } },
        { label: "LeetCode 2: jedna nula", values: { a: "-1, 1, 0, -3, 3" } },
        { label: "Dve nule", values: { a: "2, 0, 4, 0, 5" } },
        { label: "Dva broja", values: { a: "7, -3" } },
        { label: "Zamka: međurezultat ne staje", values: { a: "30, 30, 30, 30, 30, 30, 30, 0, 0" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (items.length < 2 || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 2 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 30)) throw new Error("niz: brojevi su celi, od −30 do 30.");
        const a = items.map((s) => Number(s) || 0);
        if (a.some((_, i) => spilled(a.filter((_, j) => j !== i)))) throw new Error("niz: neki odgovor ne staje u 32 bita, a zadatak garantuje da staju.");
        return { a };
      },
      random(rnd) {
        for (;;) {
          const n = 2 + Math.floor(rnd() * (MAX_N - 1)), top = 1 + Math.floor(rnd() * 30), zeros = Math.floor(rnd() * 3);
          const a = Array.from({ length: n }, () => Math.floor(rnd() * (2 * top + 1)) - top || 1);
          for (let z = 0; z < zeros; z++) a[Math.floor(rnd() * n)] = 0;
          if (!a.some((_, i) => spilled(a.filter((_, j) => j !== i)))) return { a };
        }
      },
      /** Nezavisno od scena: tačan proizvod svih ostalih, u brojevima bez granice. */
      valid: ({ a }, ans) => ans.length === a.length && ans.every((v, i) => BigInt(v) === exact(a.filter((_, j) => j !== i))),
    },
    scenes: [task, brute, arrays, inPlace],
    compare: {
      nLabel: "dužina niza",
      layouts: [["plain", "bez nule"], ["zero", "jedna nula"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Brojevi su 1 i −1, uz najviše pet većih, jer inače odgovori ne bi stali u 32 bita. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja. Gruba sila za 100.000 brojeva nije merena.",
      verdictTitle: "Izabrano: u nizu odgovora",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, p = at("plain", N), m = at("plain", 1000), b = at("plain", 10000), z = at("zero", 1000);
        const names = { brute_force: "gruba sila", two_arrays: "dva niza" }, kinds = { plain: "bez nule", zero: "jedna nula" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.in_place * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.in_place)}`)));
        return `<p>O(n) vremena i O(1) memorije pored odgovora. Za ${num(N)} brojeva mu treba ${t(p.in_place)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 10.000 brojeva traje ${t(b.brute_force)}, dakle ${x(b.brute_force, b.in_place)} puta duže.</li>
        <li><b>Zašto ne dva niza:</b> ista složenost po vremenu, a ${x(m.two_arrays, m.in_place)} puta sporije za 1.000 brojeva i ${x(p.two_arrays, p.in_place)} puta za ${num(N)}. Broj množenja nije razlog, ima ih čak i manje. Razlog je memorija koja mora da se zauzme, popuni i ponovo pročita.</li>
        <li><b>Koliko bi vredelo deljenje</b>, da je dozvoljeno i da se nule broje: bez nule ${t(m.division)} za 1.000 brojeva, ${x(m.division, m.in_place)} puta sporije od izabranog, jer svaki odgovor traži pravo deljenje. Sa jednom nulom se deljenje preskače, i tada je ${t(z.division)} prema ${t(z.in_place)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Njegov oblik sa oba smera u istoj petlji, opisan ispod, za 1.000 brojeva traje ${t(m.one_loop)} prema ${t(m.in_place)}.</li></ul>`;
      },
      article: [
        ["Šta se pamti, a šta računa ponovo", `
          <table><thead><tr><th>rešenje</th><th>levi deo</th><th>desni deo</th><th>množenja za n brojeva</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ispočetka za svako mesto</td><td>ispočetka za svako mesto</td><td>n · (n − 1)</td></tr>
          <tr><td>dva niza</td><td>niz</td><td>niz</td><td>3n − 2</td></tr>
          <tr><td>u nizu odgovora</td><td>niz odgovora</td><td>jedan broj</td><td>4n</td></tr></tbody></table>`],
        ["Oba smera u istoj petlji", `
          <p>Dva prolaza mogu da se izvedu zajedno. Niz odgovora se popuni jedinicama, pa se u krugu i pomnoži mesto i levim proizvodom, a mesto n − 1 − i desnim. Svako mesto tako bude pomnoženo dvaput, jednom sa svake strane.</p>
          <p>Množenja su ista, a petlja je u merenju bila brža na nizovima od 100 brojeva naviše. Levi i desni proizvod su dva lanca koji ne čekaju jedan drugog, pa ih procesor računa istovremeno. Na stranici je ostao oblik sa dva prolaza, jer se u njemu vidi šta u kom trenutku stoji na kom mestu. Srodan primer je <a href="../leetcode_0152_max_product_subarray/index.html#od_pocetka_i_kraja">zadatak 152</a>.</p>`],
        ["Nije samo za proizvod", `
          <p>Nigde nije iskorišćeno da je operacija baš množenje. Dovoljno je da grupisanje ne menja rezultat i da postoji vrednost koja ne menja ništa, kao 1 ovde. Isti kod zato radi i za:</p>
          <ul><li>najveći zajednički delilac svih osim jednog;</li>
          <li>uniju ili presek skupova bez jednog, na primer prava korisnika kad mu se oduzme jedna uloga;</li>
          <li>podešavanja sastavljena od slojeva, kad se jedan sloj isključi; tu je važan i redosled, i on ostaje očuvan.</li></ul>
          <p>Za te operacije obrnuta radnja ne postoji, pa „sve, pa poništi jedan“ nije ni moguće. Kad postoji, kao kod zbira, ono je jednostavnije: ukupno minus broj. Više o tome na stranici ${concept("prefiksni-proizvodi", "Prefiksni proizvodi")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Deljenje sa brojanjem nula.</b> Proizvod svih koji nisu nula, i tri slučaja: bez nule, jedna, dve ili više. Zadatak ga zabranjuje, a uz to traži i da ukupan proizvod stane u tip. Izmereno je kao merilo.</li>
          <li><b>Logaritmi.</b> Zbir logaritama minus jedan, pa stepenovanje. Decimalni račun zaokružuje, a nula i minus nemaju logaritam.</li>
          <li><b>Rekurzija</b> koja nosi levi proizvod naniže, a vraća desni. Ista dva smera u jednom potezu, ali za 100.000 brojeva ide 100.000 poziva u dubinu i može da prepuni stack.</li>
          <li><b>Stablo proizvoda.</b> Ima smisla tek kad se brojevi između pitanja menjaju: promena je tada O(log n) umesto novog prolaza.</li></ul>`],
      ],
    },
  });
})();
