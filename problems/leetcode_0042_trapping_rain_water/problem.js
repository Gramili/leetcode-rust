// Trapping Rain Water: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 54, BAR = 48, BASE = 228, TOP = 168;
  const left = (i, n) => (W - n * STEP) / 2 + 20 + i * STEP;
  const mid = (i, n) => left(i, n) + BAR / 2;
  const code = (v) => `<code>${v}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const units = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;

  // ---------- zajedničko ----------
  /** Voda iznad svakog stuba, računata nezavisno od scena: nivo po nivo. */
  const waterOf = (h) => {
    const out = h.map(() => 0);
    for (let level = 1; level <= Math.max(...h); level++) {
      const a = h.findIndex((v) => v >= level), b = h.findLastIndex((v) => v >= level);
      for (let i = a; i <= b; i++) if (h[i] < level) out[i]++;
    }
    return out;
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const highestOf = (h) => h.lastIndexOf(Math.max(...h));

  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const total = (w) => mark.text("total", W - 24, 30, `water: ${w}`, { anchor: "end", cls: "strong", size: 16 });
  const formula = (text, y) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const unit = (h) => TOP / Math.max(...h, 1);
  /** Stubovi; ispod svakog je visina, a ispod nje mesto. */
  function bars(h, state) {
    const n = h.length, u = unit(h), m = [mark.text("lh", 16, BASE + 20, "height", { cls: "label", size: 14 }), mark.text("li", 16, BASE + 40, "mesto", { cls: "label", size: 14 })];
    h.forEach((v, i) => {
      const px = Math.max(3, v * u), s = state(i);
      m.push(mark.cell("b" + i, left(i, n), BASE - px, BAR, px, "", { state: s }));
      m.push(mark.text("h" + i, mid(i, n), BASE + 21, v, { anchor: "middle", cls: s === "dim" ? "label" : "strong", size: 17 }));
      m.push(mark.text("i" + i, mid(i, n), BASE + 40, i, { anchor: "middle", cls: "label", size: 14 }));
    });
    return m;
  }
  /** Voda iznad stubova: niz količina, ili null dok nije poznata. */
  const columns = (h, amounts, now, good) => amounts.flatMap((w, i) => (w ? [mark.cell("w" + i, left(i, h.length), BASE - (h[i] + w) * unit(h), BAR, w * unit(h), w, { size: 16, state: good || i === now ? "found" : "active" })] : []));
  const below = (key, i, n, state, text = key) => mark.pointer(key, mid(i, n), BASE + 50, text, { state });
  const level = (key, h, value, a, b, state) => mark.link(key, left(a, h.length), BASE - value * unit(h), left(b, h.length) + BAR, BASE - value * unit(h), { state });
  const LOW = 340;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: LOW,
    lead: "Date su visine stubova širine 1, jedan do drugog. Posle kiše voda ostane u udubinama između njih. Vrati koliko je jedinica ostalo ukupno.",
    frames({ h }) {
      const w = waterOf(h), all = sum(w), f = [];
      f.push({ say: `Stubova ima ${h.length}. Broj ispod stuba je njegova visina. Stubovi stoje tesno jedan uz drugi, a levo i desno od njih nema ničega, pa tamo voda otiče.` });
      if (!all) { f.push({ w, answer: 0, say: "Nijedan stub nema višeg i sa leve i sa desne strane. Voda nema gde da se zadrži, pa je odgovor 0." }); return f; }
      const i = w.findIndex((x) => x), a = Math.max(...h.slice(0, i)), b = Math.max(...h.slice(i + 1)), li = h.indexOf(a), ri = h.lastIndexOf(b);
      f.push({ at: i, li, ri, w: w.map((x, k) => (k === i ? x : 0)), text: `min(${a}, ${b}) − ${h[i]} = ${w[i]}`, say: `Pogledaj samo stub na mestu ${i}, visine ${h[i]}. Najviši levo od njega je ${a}, a najviši desno ${b}. Voda se diže do <b>nižeg</b> od ta dva, jer bi se preko njega prelila. Iznad ovog stuba je dakle ${units(w[i])}.` });
      f.push({ w, good: true, say: `Isto važi za svaki stub posebno. Broj u vodi je količina iznad tog stuba. Nije važno šta je između stuba i njegovih ivica: voda se izravna.` });
      f.push({ w, good: true, answer: all, text: `${w.filter(Boolean).join(" + ")} = ${all}`, say: `Zbir po svim stubovima je ${code(all)}, i to se vraća.` });
      return f;
    },
    draw(f, { h }) {
      const m = [counter(`stubova: ${h.length}`)];
      if (f.w) m.push(...columns(h, f.w, -1, f.good));
      m.push(...bars(h, (i) => (i === f.at ? "active" : i === f.li || i === f.ri ? "compare" : "idle")));
      return [...m, ...formula(f.text, 318)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli presek kroz red zidova različite visine. Pada kiša, sve što može da otekne otekne, a ostatak stoji u udubinama. Odgovor je površina te vode, u kvadratima širine 1.</p>`],
      ["Voda iznad jednog stuba", `
        <p>Ceo zadatak se svodi na jednu rečenicu: voda iznad stuba stoji do <b>nižeg</b> od dva najviša stuba, levog i desnog.</p>
        <pre>water[i] = min(najviši levo, najviši desno) − height[i]</pre>
        <p>Ako se u „najviši levo“ i „najviši desno“ uračuna i sam stub, razlika nikad nije negativna. Najviši stub tada sam sebi bude ivica, i iznad njega je nula.</p>
        <p>Sva rešenja osim jednog računaju baš ovo. Razlikuju se samo po tome kako dolaze do dva maksimuma.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Stubova ima od 1 do 20.000.</b> Sa manje od tri stuba vode nema.</li>
        <li><b>Visine su od 0 do 100.000.</b> Visina 0 je rupa do tla, i u njoj voda može da stoji.</li>
        <li><b>Najveći mogući odgovor je 1.999.800.000.</b> To staje u <code>i32</code>, ali jedva: granica je nešto preko 2.147.000.000.</li></ul>`],
      ["Po čemu se razlikuje od zadatka 11", `
        <p>U zadatku <a href="../leetcode_0011_container_with_most_water/index.html">Container With Most Water</a> se biraju dve linije, a ostale se uklone. Ovde svi stubovi ostaju, imaju debljinu, i voda stoji iznad svakog od njih.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Gledaju se samo susedi.</b> Ivica udubine može da bude daleko. Za <code>[3, 0, 1, 0, 3]</code> i iznad srednjeg stuba ima vode.</li>
        <li><b>Uzima se viša ivica.</b> Voda se preliva preko niže.</li>
        <li><b>Zaboravlja se sam stub.</b> Stub zauzima deo prostora, pa se njegova visina oduzima.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki stub pogledaj celu levu i celu desnu stranu", height: LOW,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki stub se pregleda sve levo i sve desno od njega, i nađe najviši na svakoj strani. Iz ta dva broja se voda dobija oduzimanjem.",
    pro: "Doslovno prepisana definicija vode iznad stuba", con: "Iste maksimume računa iznova za svaki stub",
    why: [["Prednost", "Nema šta da se pogreši, i korisno je za proveru ostalih."], ["Mana", "Za n stubova pročita oko n² visina."]],
    frames({ h }) {
      const n = h.length, f = [], w = h.map(() => 0); let read = 0;
      f.push({ w: [...w], read, hl: ["let mut water = 0"], say: "Za svaki stub posebno se traže dve ivice: najviši stub levo i najviši desno." });
      for (let i = 0; i < n; i++) {
        const a = Math.max(...h.slice(0, i + 1)), b = Math.max(...h.slice(i));
        read += n + 1; w[i] = Math.min(a, b) - h[i];
        f.push({ i, li: h.indexOf(a), ri: h.lastIndexOf(b), w: [...w], read, text: `min(${a}, ${b}) − ${h[i]} = ${w[i]}`, hl: ["water += left.min(right) - h"],
          say: w[i] ? `Stub ${i}: najviši levo je ${a}, najviši desno ${b}. Niža ivica je ${Math.min(a, b)}, a stub je visok ${h[i]}, pa je iznad njega ${units(w[i])}.` : `Stub ${i}: ${a === h[i] ? "levo" : "desno"} nema višeg od njega, pa je sam sebi ivica i iznad njega nema vode.${i === 0 ? " Krajnji stubovi nikad nemaju vodu, jer sa jedne strane nema ničega." : ""}` });
      }
      f.push({ w, read, done: true, answer: sum(w), text: `odgovor: ${sum(w)}`, hl: ["for (i, &h) in height.iter().enumerate()"], say: `Svi stubovi su obrađeni. Ukupno je ${code(sum(w))}, a za to je pročitano ${read} visina, iako stubova ima ${n}. Susedni stubovi imaju skoro iste ivice, i to se ovde ne koristi.` });
      return f;
    },
    draw(f, { h }) {
      return [counter(`pročitano visina: ${f.read}`), total(sum(f.w)), ...columns(h, f.w, f.i, f.done), ...bars(h, (i) => (i === f.i ? "active" : i === f.li || i === f.ri ? "compare" : "idle")), ...formula(f.text, 318)];
    },
    article: [
      ["Ideja", `
        <p>Formula iz zadatka se primeni onako kako piše. Dve najviše ivice se nađu čitanjem svih stubova sa te strane.</p>`],
      ["Zašto obe strane uključuju i sam stub", `
        <p>Isečak <code>height[..=i]</code> ide od početka do stuba <code>i</code>, zajedno sa njim, a <code>height[i..]</code> od njega do kraja. Time se rešavaju dve stvari odjednom: nijedan isečak nije prazan, pa <code>max()</code> uvek ima odgovor, a razlika na kraju nikad nije negativna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki stub se pročitaju obe strane, zajedno n + 1 visina. Za 20.000 stubova to je 400 miliona čitanja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Šta se ovde baca", `
        <p>Najviši levo od stuba i + 1 je ili najviši levo od stuba i, ili sam novi stub. Jedno poređenje bi bilo dovoljno, a ovde se sve čita iz početka. Baš to popravlja sledeće rešenje.</p>`],
    ],
  };

  // ---------- 2. prefiksni maksimumi ----------
  const prefix = {
    id: "maksimumi", tab: "2. Maksimumi unapred", name: "Maksimumi unapred", file: "prefix_maxima", title: "Najviši levo se zapiše jednom za sva mesta", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Prolaz sleva za svako mesto zapiše najviši stub do tada. Zatim se ide zdesna, i tu je za desnu ivicu dovoljan jedan broj.",
    pro: "Dva jednostavna prolaza, a formula ostaje vidljiva u kodu", con: "Pamti jedan broj za svaki stub",
    why: [["Prednost", "Svaki maksimum se izračuna iz prethodnog, jednim poređenjem."], ["Mana", "Zauzima još jedan niz iste dužine."]],
    frames({ h }) {
      const n = h.length, f = [], lm = [], w = h.map(() => 0); let top = 0;
      f.push({ lm: [], w: [...w], hl: ["let left: Vec<i32> = height"], say: `Niz ${code("left")} će za svako mesto pamtiti najviši stub od početka do njega. Popunjava se sleva, i za svako mesto je dovoljno jedno poređenje.` });
      for (let i = 0; i < n; i++) { const up = h[i] > top; top = Math.max(top, h[i]); lm.push(top); f.push({ i, lm: [...lm], w: [...w], up, hl: ["*top = (*top).max(h)"], say: up ? `Stub ${i} je visok ${h[i]}, više od svega ranije, pa je novi maksimum ${top}.` : `Stub ${i} je visok ${h[i]}. Maksimum ostaje ${top}${i === 1 || (i > 1 && lm[i - 1] !== lm[i - 2]) ? ": ivica za ovaj stub je negde levo" : ""}.` }); }
      let right = 0;
      f.push({ lm, w: [...w], right, hl: ["let mut right = 0"], say: `Za desnu stranu ne treba novi niz. Ako se i voda računa zdesna, najviši desno se usput pamti u jednom broju.` });
      for (let i = n - 1; i >= 0; i--) {
        right = Math.max(right, h[i]); w[i] = Math.min(lm[i], right) - h[i];
        f.push({ j: i, lm, w: [...w], right, text: `min(${lm[i]}, ${right}) − ${h[i]} = ${w[i]}`, hl: ["water += left.min(right) - h"], say: `Mesto ${i}: levo je najviše ${lm[i]}, što piše u nizu, a desno ${right}. ${w[i] ? `Niža ivica je ${Math.min(lm[i], right)}, pa je vode ${w[i]}.` : "Stub je visok koliko i niža ivica, pa vode nema."}` });
      }
      f.push({ lm, w, right, done: true, answer: sum(w), text: `odgovor: ${sum(w)}`, hl: ["for (&h, &left) in height.iter().zip(&left).rev()"], say: `Ukupno je ${code(sum(w))}. Svaki stub je pročitan dvaput, jednom sleva i jednom zdesna.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, at = f.i ?? f.j, m = [counter(f.right == null ? "prolaz sleva" : f.done ? "gotovo" : `prolaz zdesna, right: ${f.right}`), total(sum(f.w))];
      m.push(...columns(h, f.w, f.j, f.done), ...bars(h, (i) => (i === at ? (f.up ? "found" : "active") : f.right == null && f.i != null && i > f.i ? "idle" : f.done ? "idle" : f.right != null && f.j != null && i > f.j ? "seen" : "idle")));
      if (f.i != null) m.push(level("lt", h, f.lm[f.i], 0, f.i, "compare"));
      if (f.right && f.j != null) m.push(level("rt", h, f.right, f.j, n - 1, "compare"), level("lt", h, f.lm[f.j], 0, f.j, "compare"));
      m.push(mark.text("ll", 16, 310, "left", { cls: "label", size: 14 }));
      h.forEach((_, i) => m.push(mark.cell("l" + i, left(i, n), 288, BAR, 34, f.lm[i] ?? "", { size: 17, state: f.lm[i] == null ? "ghost" : i === at ? "compare" : "idle" })));
      return [...m, ...formula(f.text, 366)];
    },
    article: [
      ["Ideja", `
        <p>Najviši stub do mesta i je veći od dva broja: najvišeg do mesta i − 1, koji je već poznat, i samog stuba i. Tako ceo niz <a href="../../concepts/prefiksni-maksimumi.html">prefiksnih maksimuma</a> nastaje u jednom prolazu.</p>
        <pre>height   0  3  1  0  2  1  4  2
left     0  3  3  3  3  3  4  4</pre>`],
      ["Zašto je za desnu stranu dovoljan jedan broj", `
        <p>Uobičajeno rešenje pravi i niz desnih maksimuma, pa tek onda sabira vodu u trećem prolazu. Ali prolaz koji računa desne maksimume ide zdesna i u svakom trenutku zna baš onaj koji je potreban. Voda može da se računa u istom tom prolazu, pa drugi niz otpada.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, po nekoliko koraka za svaki stub.</p>
        <p><b>Memorija, O(n).</b> Jedan broj po stubu, za 20.000 stubova 80 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/scan.html"><code>scan</code></a> je <code>map</code> koji nosi stanje kroz prolaz. Ovde je stanje najviši stub do sada, a svaki korak ga i dopuni i vrati.</li>
        <li><code>height.iter().zip(&amp;left).rev()</code> obilazi oba niza zajedno, od kraja ka početku. <a href="../../concepts/rev.html"><code>rev</code></a> posle <a href="../../concepts/zip.html"><code>zip</code></a> radi jer oba niza znaju svoju dužinu.</li>
        <li>Ime <code>left</code> u petlji zaklanja niz istog imena. Unutar petlje je to broj, jedan njegov element.</li></ul>`],
      ["Može li bez niza", `
        <p>Niz služi da bi se levi maksimum znao i kad se ide zdesna. Dva poslednja rešenja pokazuju da je za svaki stub dovoljno znati <b>samo nižu</b> ivicu, i da se ona može saznati bez pamćenja.</p>`],
    ],
  };

  // ---------- 3. monotoni stek ----------
  const stack = {
    id: "stek", tab: "3. Monotoni stek", name: "Monotoni stek", file: "monotonic_stack", title: "Udubina se puni kad naiđe njena desna ivica", height: 410,
    time: "O(n)", space: "O(n)",
    lead: "Na steku su stubovi koji još čekaju višeg zdesna. Kad viši naiđe, skida ih jednog po jednog, i svaki put doda jedan vodoravan sloj vode.",
    pro: "Jedan prolaz, a stubovi mogu da stižu jedan po jedan", con: "Najviše koda i najsporije od linearnih rešenja",
    why: [["Prednost", "Za svaku udubinu se zna i gde je, i koliko je široka."], ["Zamka", "Kad ispod skinutog stuba nema nikoga, voda ističe ulevo i sloja nema."]],
    frames({ h }) {
      const f = [], st = [], layers = []; let water = 0;
      const snap = (o) => f.push({ st: [...st], layers: layers.map((l) => [...l]), water, ...o });
      snap({ hl: ["let mut stack: Vec<usize> = Vec::new()"], say: "Na steku će biti mesta stubova od kojih nijedan nije viši od onog ispod sebe. Dok visine padaju, udubina se tek otvara, i voda još ne može da se računa." });
      h.forEach((v, i) => {
        let popped = 0;
        while (st.length && h[st.at(-1)] < v) {
          const b = st.pop(); popped++;
          if (!st.length) { snap({ i, b, leak: true, hl: ["let Some(&left) = stack.last() else {"], say: `Stub ${b}, visine ${h[b]}, niži je od novog i skida se. Ispod njega na steku nema nikoga, dakle levo nema ivice. Voda bi iznad njega istekla ulevo, pa sloja nema.` }); break; }
          const l = st.at(-1), top = Math.min(h[l], v), hh = top - h[b], ww = i - l - 1;
          water += hh * ww; if (hh) layers.push([l + 1, i - 1, h[b], top, hh * ww]);
          snap({ i, b, l, now: hh ? layers.length - 1 : -1, text: `(min(${h[l]}, ${v}) − ${h[b]}) · ${ww} = ${hh} · ${ww} = ${hh * ww}`, hl: ["water += level * width"], say: hh ? `${popped === 1 ? `Stub ${i} je visok ${v}, više od vrha steka. Vrh, mesto ${b}, je dno udubine. ` : `I mesto ${b} je niže od ${v}, pa se skida. `}Leva ivica je mesto ${l}, desna mesto ${i}. Sloj ide od visine ${h[b]} do ${top} i širok je ${ww}, dakle ${hh * ww}.` : `Mesto ${b} se skida, ali je ispod njega na steku stub iste visine, ${h[l]}. Sloj ima visinu 0, a vodu iznad oba će izračunati sledeći skinuti.` });
        }
        st.push(i);
        snap({ i, push: true, hl: ["stack.push(i)"], say: st.length === 1 ? `Stub ${i} ide na stek. Sam je, pa je moguća leva ivica.` : `Stub ${i}, visine ${v}, ide na stek${popped ? ". Ispod njega su samo oni koji nisu niži" : `, jer nije viši od prethodnog, ${h[st.at(-2)]}`}.` });
      });
      snap({ done: true, answer: water, text: `odgovor: ${water}`, hl: ["for (i, &h) in height.iter().enumerate()"], say: `Svi stubovi su prošli. Na steku ${plural(st.length, "je ostao", "su ostala", "je ostalo")} ${st.length} ${plural(st.length, "stub koji nije dočekao višeg", "stuba koja nisu dočekala višeg", "stubova koji nisu dočekali višeg")} zdesna, pa iznad ${st.length === 1 ? "njega" : "njih"} nema vode. Ukupno je ${code(water)}.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, u = unit(h), m = [counter(f.done ? "gotovo" : "stubovi sleva nadesno"), total(f.water)];
      f.layers.forEach(([a, b, lo, hi, w], k) => m.push(mark.cell("y" + k, left(a, n), BASE - hi * u, (b - a) * STEP + BAR, (hi - lo) * u, w, { size: 16, state: f.done || k === f.now ? "found" : "active" })));
      m.push(...bars(h, (i) => (f.done ? "idle" : i === f.i ? "active" : i === f.b ? "compare" : i === f.l ? "found" : f.st.includes(i) ? "seen" : "idle")));
      m.push(mark.text("ls", 16, 300, "stack (dno je levo)", { cls: "label", size: 14 }));
      f.st.forEach((s, k) => m.push(mark.cell("k" + s, 16 + k * 48, 310, 42, 36, s, { size: 17, state: f.done ? "dim" : s === f.i ? "active" : s === f.l ? "found" : "seen" })));
      return [...m, ...formula(f.text, 384)];
    },
    article: [
      ["Ideja", `
        <p>Ostala rešenja vodu dele na uspravne stubiće, po jedan iznad svakog stuba. Ovo je deli na <b>vodoravne slojeve</b>. Sloj postoji između dve ivice, iznad nekog dna. Kad se pojavi desna ivica, sve troje je poznato.</p>
        <p>Stek na kom visine od dna ka vrhu ne rastu zove se <a href="../../concepts/monotoni-stek.html">monotoni stek</a>. On u svakom trenutku čuva baš one stubove koji još mogu nekome da budu leva ivica ili dno.</p>`],
      ["Šta se dešava pri skidanju", `
        <p>Novi stub je viši od vrha steka. Tada su poznata tri stuba:</p>
        <ul><li><b>skinuti</b> je dno sloja;</li>
        <li><b>onaj ispod njega</b> je leva ivica, jer je prvi levo koji nije niži od dna;</li>
        <li><b>novi</b> je desna ivica, prvi viši desno.</li></ul>
        <p>Svi stubovi između dve ivice su već skinuti, pa su niži ili jednaki dnu, a voda do visine dna je iznad njih već sabrana. Zato novi sloj ide preko cele širine, i računa se jednim množenjem.</p>`],
      ["Stubovi iste visine", `
        <p>Petlja staje kad je vrh <b>bar</b> toliko visok kao novi, pa na steku mogu da stoje dva ista jedan na drugom. Kad se gornji skine, dobije se sloj visine 0. To nije greška: donji posle njega ima istu visinu dna, a širina sloja tada obuhvati oba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Petlja u petlji izgleda kao O(n²), ali svaki stub jednom uđe na stek i najviše jednom siđe. Ukupno je zato najviše 2n koraka.</p>
        <p><b>Memorija, O(n).</b> Kad visine stalno padaju, na steku su svi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>while let Some(&amp;bottom) = stack.last()</code> čita vrh bez skidanja. Skida se tek kad je jasno da je niži od novog.</li>
        <li><code>i - left - 1</code> je broj stubova <b>između</b> ivica, bez njih samih. Računa se u <code>usize</code>, pa se pretvara pre množenja sa visinom.</li>
        <li><code>let Some(&amp;left) = stack.last() else { break }</code> završava skidanje kad ivice nema. Posle toga se novi stub normalno stavlja na stek.</li></ul>`],
    ],
  };

  // ---------- 4. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "4. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", title: "Pomeraj stranu na kojoj je niži stub", height: LOW,
    time: "O(n)", space: "O(1)",
    lead: "Pokazivači kreću sa krajeva. Na strani nižeg stuba je niža ivica već poznata, pa voda iznad njega može odmah da se izračuna.",
    pro: "Jedan prolaz i četiri broja", con: "Zašto je tačno ne vidi se iz koda, a grananje zavisi od podataka",
    why: [["Prednost", "Za svaki stub je dovoljna samo niža od dve ivice."], ["Cena", "Procesor mora da pogađa koja se strana pomera."]],
    frames({ h }) {
      const n = h.length, f = [], w = h.map(() => 0); let l = 0, r = n - 1, lt = 0, rt = 0, firstL = true, firstR = true;
      const snap = (o) => f.push({ w: [...w], l, r, lt, rt, ...o });
      snap({ hl: ["let (mut left, mut right) = (0, height.len() - 1)"], say: n === 1 ? "Stub je samo jedan, pa su oba pokazivača na njemu i petlja ne počinje." : `Pokazivači su na krajevima, na mestima 0 i ${n - 1}. Uz svaki ide i najviši stub koji je pređen sa te strane.` });
      while (l < r) {
        const a = h[l], b = h[r];
        if (a < b) {
          lt = Math.max(lt, a); w[l] = lt - a;
          snap({ now: l, text: `${lt} − ${a} = ${w[l]}`, hl: ["water += left_top - height[left]"], say: firstL ? `Levi stub je ${a}, desni ${b}. Desno dakle postoji stub viši od levog, pa voda iznad mesta ${l} zavisi samo od leve ivice, ${lt}. ${w[l] ? `Vode ima ${w[l]}.` : "Stub je sam ta ivica, pa vode nema."} Pomera se levi.` : `${a} < ${b}, pa se obrađuje levi. Najviši sleva je ${lt}: ${w[l] ? `vode ima ${w[l]}` : "vode nema"}.` });
          firstL = false; l++;
        } else {
          rt = Math.max(rt, b); w[r] = rt - b;
          snap({ now: r, text: `${rt} − ${b} = ${w[r]}`, hl: ["water += right_top - height[right]"], say: firstR ? `Desni stub, ${b}, nije viši od levog, ${a}. Levo dakle postoji ivica koja nije niža, pa voda iznad mesta ${r} zavisi samo od desne, ${rt}. ${w[r] ? `Vode ima ${w[r]}.` : "Stub je sam ta ivica, pa vode nema."} Pomera se desni.` : `${b} ${a === b ? "=" : "<"} ${a}, pa se obrađuje desni. Najviši zdesna je ${rt}: ${w[r] ? `vode ima ${w[r]}` : "vode nema"}.` });
          firstR = false; r--;
        }
      }
      snap({ done: true, answer: sum(w), text: `odgovor: ${sum(w)}`, hl: ["while left < right"], say: `Pokazivači su se sreli na mestu ${l}. ${h[l] === Math.max(...h) ? "Tu je najviši stub, a iznad njega vode nema, pa ne mora da se obradi." : ""} Ukupno je ${code(sum(w))}.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, m = [counter(f.done ? "gotovo" : `left_top: ${f.lt}, right_top: ${f.rt}`), total(sum(f.w))];
      m.push(...columns(h, f.w, f.now, f.done), ...bars(h, (i) => (f.done ? "idle" : i === f.now ? "active" : i === f.l || i === f.r ? "compare" : i < f.l || i > f.r ? "seen" : "idle")));
      if (f.lt && !f.done) m.push(level("lt", h, f.lt, 0, f.l, "compare"));
      if (f.rt && !f.done) m.push(level("rt", h, f.rt, f.r, n - 1, "compare"));
      if (f.l === f.r) m.push(below("left", f.l, n, "active", "left = right"));
      else m.push(below("left", f.l, n, "active"), below("right", f.r, n, "active"));
      return [...m, ...formula(f.text, 330)];
    },
    article: [
      ["Ideja", `
        <p>Formula traži nižu od dve ivice. Da bi se znalo <b>koja</b> je niža i kolika je, ne moraju da se znaju obe. Dovoljno je da se za jednu zna tačna vrednost, a za drugu samo da nije niža.</p>`],
      ["Zašto je tačno", `
        <p>Neka je <code>height[left] &lt; height[right]</code>. Za stub <code>left</code> najviši desno je sigurno viši od njega, jer je takav bar stub <code>right</code>. Treba još pokazati da je najviši desno i viši od <code>left_top</code>.</p>
        <p>Pokazivač se pomera samo kad je na njegovoj strani niži stub. Zato je stub koji je dao <code>left_top</code> bio preskočen tek kad je na desnoj strani stajao viši od njega. Desni pokazivač se od tada možda pomerio, ali samo ulevo. Taj viši stub zato stoji ili na mestu <code>right</code>, ili desno od njega. U oba slučaja je desna ivica viša, i voda zavisi samo od <code>left_top</code>.</p>
        <p>Za desnu stranu važi isto, u ogledalu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> U svakom koraku se obradi jedan stub, pa je koraka n − 1.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Šta košta grananje", `
        <p>Koja se strana pomera zavisi od podataka. Kad visine stalno rastu ka sredini, uz male neravnine, strane se smenjuju bez pravila i procesor često pogreši. U rasporedu „uzvišenje“ je zato sporije od rešenja koje unapred zna kojim redom ide.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>height.len() - 1</code> je bezbedno jer zadatak garantuje bar jedan stub. Za prazan niz bi program bio prekinut.</li>
        <li><code>right -= 1</code> ne može ispod nule: telo petlje se izvršava samo dok je <code>left &lt; right</code>.</li></ul>`],
      ["Veza sa zadatkom 11", `
        <p>I tamo se pomera niža strana, iz sličnog razloga: ona određuje nivo vode. Tamo se odbacuje linija koja više ne može da učestvuje u boljem paru, a ovde se završava stub čija je voda konačna. Više primera je na stranici <a href="../../concepts/dva-pokazivaca.html">Dva pokazivača</a>.</p>`],
    ],
  };

  // ---------- 5. ka najvišem ----------
  const highest = {
    id: "ka_najvisem", tab: "5. Ka najvišem", name: "Ka najvišem stubu", file: "toward_highest", best: true, technique: ["Two pointers"], title: "Najviši stub je ivica za obe strane", height: LOW,
    time: "O(n)", space: "O(1)",
    lead: "Kad se zna gde je najviši stub, svaki stub levo od njega već ima desnu ivicu, i obrnuto. Ostaje da se sa oba kraja krene ka njemu i pamti najviši do sada.",
    pro: "Dve jednostavne petlje bez grananja, i lako se dokazuje", con: "Niz se čita dvaput: jednom za najviši, jednom za vodu",
    why: [["Zašto je izabrano", "Stalna memorija, najjednostavniji dokaz i ukupno najbrže u merenju."], ["Ključ", "Niža ivica za svaki stub je ona sa njegove, spoljne strane."]],
    frames({ h }) {
      const n = h.length, p = highestOf(h), f = [], w = h.map(() => 0);
      const snap = (o) => f.push({ w: [...w], p, ...o });
      snap({ find: true, hl: ["let highest = (0..height.len())"], say: `Prvo se nađe najviši stub: mesto ${p}, visina ${h[p]}.${h.indexOf(h[p]) !== p ? " Ima ih više iste visine, i svejedno je koji se uzme." : ""} Za svaki stub levo od njega najviši desno je baš on, i isto tako za svaki desno od njega. Viša ivica je dakle svima poznata, i preostaje samo niža.` });
      let top = 0;
      for (let i = 0; i < p; i++) { const up = h[i] > top; top = Math.max(top, h[i]); w[i] = top - h[i]; snap({ i, top, from: 0, to: i, text: `${top} − ${h[i]} = ${w[i]}`, hl: ["water += top - h;"], say: `${i === 0 ? "Leva strana se prelazi sleva, ka najvišem. " : ""}Stub ${i} je visok ${h[i]}. ${up ? `To je novi najviši sa ove strane, pa iznad njega vode nema.` : w[i] ? `Najviši do sada je ${top}, pa je iznad njega ${w[i]}.` : `Najviši do sada je isto toliki, pa vode nema.`}` }); }
      if (p === 0) snap({ hl: ["fill(height[..highest].iter())"], say: "Levo od najvišeg nema nijednog stuba, pa je leva strana prazna i daje 0." });
      top = 0;
      for (let i = n - 1; i > p; i--) { const up = h[i] > top; top = Math.max(top, h[i]); w[i] = top - h[i]; snap({ i, top, from: i, to: n - 1, text: `${top} − ${h[i]} = ${w[i]}`, hl: ["water += top - h;"], say: `${i === n - 1 ? "Desna strana se prelazi zdesna, opet ka najvišem. Ista funkcija dobija stubove obrnutim redom. " : ""}Stub ${i} je visok ${h[i]}. ${up ? "Novi najviši sa ove strane, bez vode." : w[i] ? `Najviši do sada je ${top}, pa je iznad njega ${w[i]}.` : "Visok je koliko i najviši do sada, pa vode nema."}` }); }
      snap({ done: true, answer: sum(w), text: `${sum(w.slice(0, p))} + ${sum(w.slice(p))} = ${sum(w)}`, hl: ["fill(height[..highest].iter()) + fill("], say: `Levo od najvišeg je ${units(sum(w.slice(0, p)))}, desno ${sum(w.slice(p))}. Ukupno ${code(sum(w))}.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, m = [counter(f.done ? "gotovo" : f.top != null ? `top: ${f.top}` : "traži se najviši"), total(sum(f.w))];
      m.push(...columns(h, f.w, f.i, f.done), ...bars(h, (i) => (i === f.p ? "found" : i === f.i ? "active" : f.i != null && i >= f.from && i <= f.to ? "seen" : "idle")));
      if (f.top && !f.done) m.push(level("top", h, f.top, f.from, f.to, "compare"));
      m.push(below("highest", f.p, n, "found"));
      return [...m, ...formula(f.text, 330)];
    },
    article: [
      ["Ideja", `
        <p>Dva pokazivača u svakom koraku proveravaju koja je strana niža. A postoji mesto za koje se to zna bez provere: kad se stigne do najvišeg stuba, sa druge strane sigurno nema višeg. Ako se on nađe unapred, pitanje „koja je ivica niža“ ima isti odgovor za celu levu stranu, i isti za celu desnu.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koji stub levo od najvišeg. Najviši desno od njega je visine H, jer je najviši stub desno. Najviši levo nije veći od H, pošto od H ništa nije veće. Niža od dve ivice je zato uvek leva, a nju prolaz sleva ima u promenljivoj <code>top</code>.</p>
        <p>Za desnu stranu važi isto, samo se ide zdesna. Iznad najvišeg stuba vode nema.</p>`],
      ["Više najviših stubova", `
        <p>Ako ih ima dva ili više, dovoljno je uzeti bilo koji. Recimo da je uzet desni. Kad prolaz sleva pređe levi od njih, <code>top</code> postane H, i voda između njih se računa do visine H, što je tačno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz za najviši stub, i još jedan, iz dva dela, za vodu. Za 20.000 stubova to je 40.000 čitanja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto je brže iako čita dvaput", `
        <p>U petlji za vodu nema odluke o tome šta se radi: svaki stub ide kroz isti <code>max</code>, oduzimanje i sabiranje. Redosled čitanja je unapred poznat. Kod dva pokazivača svaki korak prvo mora da odluči koju stranu pomera, i pogrešno pogađanje košta više od celog jednog čitanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/max-by-key.html"><code>max_by_key</code></a> nad <b>mestima</b> vraća mesto, a poredi visine. Kad ih je više jednakih, vraća poslednje.</li>
        <li>Pomoćna funkcija prima <code>impl Iterator&lt;Item = &amp;i32&gt;</code>, pa ista radi i za stubove sleva i za <code>rev()</code>. Prevodilac za svaki poziv pravi posebnu verziju, bez gubitka brzine.</li>
        <li>Oznaka <code>'a</code> kaže koliko dugo žive pozajmljene visine. Kod <code>impl Iterator</code> u argumentu mora da se navede. Više na stranici <a href="../../concepts/zivotni-vek.html">Životni vek</a>.</li>
        <li>Desni isečak sadrži i najviši stub. To ne smeta: kad prolaz stigne do njega, dobija se razlika 0. Zauzvrat isečak nije prazan ni kad je najviši poslednji.</li></ul>`],
    ],
  };

  LC.start({
    number: 42, title: "Trapping Rain Water", difficulty: "Teško", url: "https://leetcode.com/problems/trapping-rain-water/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: oblik zadatka se ne sreće van vežbanja",
      summary: "Izračunaj koliko vode ostane između stubova posle kiše.",
      topics: ["Array"],
      techniques: ["Brute force", "Prefix maxima", "Monotonic stack", "Two pointers", "Forward and backward passes"],
      structures: ["Stack", "Vec"],
      rust: ["enumerate", "Slice", "let else", "max_by_key", "push and pop", "rev", "scan", "while let", "zip", "Lifetimes"],
    },
    input: {
      fields: [{ id: "h", label: "height", size: 30 }],
      presets: [
        { label: "Dve udubine", values: { h: "0, 3, 1, 0, 2, 1, 4, 2, 0, 2, 3, 1" } },
        { label: "LeetCode 1", values: { h: "0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1" } },
        { label: "LeetCode 2", values: { h: "4, 2, 0, 3, 2, 5" } },
        { label: "Ivice daleko", values: { h: "5, 0, 1, 0, 2, 0, 1, 0, 5" } },
        { label: "Visine samo rastu", values: { h: "1, 2, 3, 4, 5" } },
        { label: "Uzvišenje", values: { h: "1, 0, 2, 1, 5, 3, 4, 1, 2" } },
        { label: "Jednake visine", values: { h: "3, 1, 1, 1, 3, 1, 3" } },
      ],
      parse(v) {
        const h = v.h.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`height: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!h.length || h.length > 12) throw new Error("height: za prikaz treba od 1 do 12 stubova.");
        if (h.some((x) => x > 20)) throw new Error("height: za prikaz je najveća visina 20.");
        return { h };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), top = 1 + Math.floor(rnd() * 8);
        return { h: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ h }, ans) => ans === sum(waterOf(h)),
    },
    scenes: [task, brute, prefix, stack, pointers, highest],
    compare: {
      nLabel: "broj stubova",
      layouts: [["random", "nasumične visine"], ["valley", "udubljenje"], ["hill", "uzvišenje"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Kod „udubljenja“ visine padaju do sredine pa rastu, a kod „uzvišenja“ obrnuto, uz male neravnine. Gruba sila nije merena za 20.000 stubova, jer bi trajala predugo.",
      verdictTitle: "Izabrano: ka najvišem stubu",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(Math.round(v * 10) / 10);
        const r = at("random", 10000), h = at("hill", 10000), big = at("random", 20000);
        const NAMES = { random: "nasumičnih", valley: "udubljenja", hill: "uzvišenja" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((q) => q.toward_highest > q.two_pointers * 1.05).map((q) => `${q.n} stubova kod ${NAMES[l]} (${num(Math.round(q.toward_highest))} prema ${num(Math.round(q.two_pointers))} ns)`));
        return `<p>Linearno je, ne traži dodatnu memoriju, a od dva takva rešenja je brže na dugim nizovima i lakše se objašnjava. Za 20.000 nasumičnih visina, najviše dozvoljeno, traje ${us(big.toward_highest)} µs.</p>
        <ul><li><b>Zašto ne dva pokazivača:</b> ista složenost, i razlika je mala: za 10.000 nasumičnih visina ${us(r.two_pointers)} prema ${us(r.toward_highest)} µs. Najviše zaostaju kad visine rastu ka sredini, ${us(h.two_pointers)} prema ${us(h.toward_highest)} µs, jer se tada strane smenjuju bez pravila.${lost.length ? ` Negde su i brža: ${lost.join("; ")}.` : ""}</li>
        <li><b>Zašto ne maksimumi unapred:</b> ${x(r.prefix_maxima / r.toward_highest)} puta sporije za 10.000 nasumičnih, i traži još jedan niz. Formula se zato najlepše vidi, pa je dobro kao prvo rešenje.</li>
        <li><b>Zašto ne monotoni stek:</b> ${x(r.monotonic_stack / r.toward_highest)} puta sporije. Isplati se samo kad stubovi stižu jedan po jedan, ili kad treba znati oblik svake udubine.</li>
        <li><b>Zašto ne gruba sila:</b> za 10.000 stubova traje ${num(Math.round(r.brute_force / 1e6))} ms, dakle ${num(Math.round(r.brute_force / r.toward_highest))} puta duže.</li></ul>`;
      },
      article: [
        ["Od dve ivice do jedne", `
          <p>Sva rešenja osim steka računaju istu formulu, a svako zna malo manje od prethodnog:</p>
          <ul><li><b>Gruba sila</b> svaki put iznova nađe obe ivice.</li>
          <li><b>Maksimumi unapred</b> znaju obe, ali jednu za sva mesta čuvaju u nizu.</li>
          <li><b>Dva pokazivača</b> znaju samo nižu, i u svakom koraku proveravaju koja je to.</li>
          <li><b>Ka najvišem</b> zna samo nižu, i ne mora da proverava, jer je strana poznata unapred.</li></ul>
          <p>Za dobro rešenje zato nije trebalo brže računati, nego primetiti šta nije potrebno znati.</p>`],
        ["Uspravno i vodoravno", `
          <p>Stek vodu sabira po slojevima. Rezultat je isti, kao kad se površina zida računa po kolonama ili po redovima cigala. Slojevi traže množenje i stek, pa su skuplji, ali daju podatak koji ostali nemaju: granice svake udubine.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak:</b> ka najvišem stubu.</li>
          <li><b>Niz sme da se čita samo jednom, ali sa oba kraja:</b> dva pokazivača.</li>
          <li><b>Visine stižu sleva jedna po jedna, i međurezultat treba odmah:</b> stek.</li>
          <li><b>Treba voda iznad svakog stuba, a ne samo zbir:</b> bilo koje osim steka. Maksimumi unapred su tu najčitljiviji.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Nivo po nivo.</b> Za svaku visinu od 1 do najveće se nađu prvi i poslednji stub koji je dostižu, pa se prebroje niži između. Vreme zavisi od visina, do 100.000 nivoa. U testovima služi kao nezavisna provera.</li>
          <li><b>Dva niza maksimuma.</b> Uobičajeni oblik drugog rešenja, sa jednim nizom i jednim prolazom više.</li>
          <li><b>Površina minus stubovi.</b> Saberu se nivoi vode za sve stubove, pa se na kraju oduzme zbir visina. Ista ideja, drugačije napisana. Taj zbir ume da pređe opseg <code>i32</code>.</li></ul>`],
      ],
    },
  });
})();
