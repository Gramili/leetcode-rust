// H-Index II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const works = (n) => `${n} ${plural(n, "rad", "rada", "radova")}`;
  const cites = (n) => `${n} ${plural(n, "citat", "citata", "citata")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 11;

  // ---------- račun ----------
  const reach = (a, h) => a.filter((c) => c >= h).length;
  const index = (a) => { let h = a.length; while (reach(a, h) < h) h--; return h; };

  // ---------- crtanje ----------
  const STEP = 54, BASE = 236, TOP = 196, H = 356;
  const left = (n) => (W - n * STEP) / 2 + 30, mid = (i, n) => left(n) + i * STEP + STEP / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /**
   * Stub je broj citata, a crta preko njega koliko radova ima odatle do kraja. Uslov važi tamo gde stub
   * stiže do crte. Stub viši od n + 0,5 se odseca; tačan broj piše ispod.
   */
  function scene(a, look, note, { steps = true, tick = () => "idle" } = {}) {
    const n = a.length, u = TOP / (n + 0.5), x = left(n);
    return [
      ...a.map((c, i) => { const px = Math.max(3, Math.min(c, n + 0.5) * u); return mark.cell("b" + i, x + i * STEP + 4, BASE - px, STEP - 8, px, "", { state: look(i) }); }),
      ...(steps ? a.map((_, i) => mark.cell("t" + i, x + i * STEP, BASE - (n - i) * u - 1.5, STEP, 3, "", { state: tick(i), over: true })) : []),
      label("lc", x - 10, BASE + 24, "citata", { anchor: "end" }), ...a.map((c, i) => mark.text("c" + i, mid(i, n), BASE + 24, c, { anchor: "middle", cls: "strong", size: 16 })),
      ...(steps ? [label("ln", x - 10, BASE + 48, "do kraja", { anchor: "end" }), ...a.map((_, i) => mark.text("n" + i, mid(i, n), BASE + 48, n - i, { anchor: "middle", size: 15 }))] : []),
      label("li", x - 10, BASE + 70, "mesto", { anchor: "end", size: 13 }), ...a.map((_, i) => label("i" + i, mid(i, n), BASE + 70, i, { anchor: "middle", size: 13 })),
      mark.text("note", W / 2, 340, note, { anchor: "middle", cls: "strong", size: 16 }),
    ];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stubovi rastu, stepenice padaju", height: H,
    lead: "H-indeks kao u prethodnom zadatku: najveće h za koje bar h radova ima bar h citata. Razlika je u tome što su citati uređeni rastuće, a vreme mora da bude O(log n).",
    frames({ a }) {
      const n = a.length, h = index(a), at = n - h, f = [];
      f.push({ note: `radova: ${n}`, say: `Radovi su već poređani, od najmanje citiranog do najcitiranijeg. Zato stubovi sleva nadesno nigde ne padaju.` });
      f.push({ steps: true, note: "crta: koliko radova ima odatle do kraja", say: `Preko svakog stuba stoji crta na visini koja kaže koliko radova ima od tog mesta do kraja: ${n} za prvi, 1 za poslednji. Svi ti radovi imaju bar koliko i taj na kom se stoji.` });
      f.push({ steps: true, split: at, note: h ? `prvi koji stiže do crte: mesto ${at}` : "nijedan stub ne stiže do crte", say: `Stub koji stiže do svoje crte ispunjava uslov. ${h ? `Prvi takav je na mestu ${at}: ima ${cites(a[at])}, a radova do kraja je ${h}.` : "Ovde ga nema: i poslednji rad ima 0 citata, a trebao bi mu bar jedan."}` });
      f.push({ steps: true, split: at, sides: true, note: at && h ? `mesta 0–${at - 1}: ne, mesta ${at}–${n - 1}: da` : h ? "važi svuda" : "ne važi nigde", say: `Stubovi ne padaju, a crte se spuštaju. Zato se ukrste najviše jednom: levo od granice ne važi <b>nigde</b>, a desno važi <b>svuda</b>. Baš takav raspored je potreban za polovljenje.` });
      f.push({ steps: true, split: at, done: true, answer: h, note: `h-indeks: ${h}`, say: `Odgovor je broj radova od granice do kraja, <b>${h}</b>. Mesto granice i broj citata na njoj su nešto drugo, i kad se slučajno poklope sa njim.` });
      return f;
    },
    draw: (f, { a }) => scene(a, (i) => (f.split == null ? "idle" : f.done ? (i >= f.split ? "found" : "dim") : f.sides ? (i >= f.split ? "active" : "compare") : i === f.split ? "active" : "idle"), f.note, { steps: !!f.steps }),
    article: [
      ["Zadatak svojim rečima", `
        <p>Sve o samom h-indeksu je u zadatku ${problem("0274", "h_index", "H-Index")}. Ovde su primeri</p>
        <pre>[0, 1, 3, 5, 6]  ->  3
[1, 2, 100]      ->  2</pre>
        <p>U prvom tri rada, 3, 5 i 6, imaju bar tri citata.</p>`],
      ["Šta donosi uređenost", `
        <p>U neuređenom nizu je za svako h trebalo prebrojati radove. Ovde se broj čita iz mesta: od mesta i do kraja ima ${code("n - i")} radova, i svi imaju bar ${code("citations[i]")}. Uslov za jedno mesto se zato proverava jednim čitanjem.</p>`],
      ["Zašto se ukrste samo jednom", `
        <p>Kad se ide za jedno mesto udesno, broj citata ostaje isti ili raste, a broj radova do kraja se smanji za jedan. Ako je na nekom mestu citata bilo dovoljno, na sledećem ih je dovoljno sigurno. Niz odgovora je dakle „ne, ne, …, da, da“.</p>`],
      ["Zamke", `
        <ul><li><b>Vraća se n − i, a ne i.</b> Za ${code("[0, 0, 0, 5]")} je granica na mestu 3, a odgovor je 1.</li>
        <li><b>Granica sme da bude iza kraja.</b> Kad nijedan rad nije citiran, h je 0.</li>
        <li><b>Traži se bar, a ne tačno.</b> Pretraga koja stane tek kad je ${code("citations[i] == n - i")} promaši niz ${code("[1, 9, 9, 9]")}: tamo nigde nema jednakosti, a odgovor je 3.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Radova ima od 1 do 100.000, uređeni su rastuće.</li>
        <li>Svaki ima od 0 do 1000 citata, pa ni h nije preko 1000. U najdužem nizu se granica zato nalazi u poslednjem stotom delu.</li></ul>`],
    ],
  };

  // ---------- 1. od kraja ----------
  const linear = {
    id: "od-kraja", tab: "1. Od kraja", name: "Od kraja", file: "from_end", title: "Od najcitiranijeg, rad po rad", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Isti prolaz kao posle uređivanja u prethodnom zadatku, samo što je red rastući, pa se kreće od kraja. Broji se dok svaki sledeći rad ima više citata nego što ih je već izbrojano.",
    pro: "Nema granica koje se pomeraju, i pogleda samo h + 1 rad", con: "Kad je h veliko, ide mesto po mesto; ne ispunjava traženo O(log n)",
    why: [["Prednost", "Za malo h je među najbržima: gotovo je posle nekoliko čitanja."], ["Mana", "Vreme raste srazmerno odgovoru."]],
    frames({ a }) {
      const n = a.length, f = [];
      let h = 0;
      f.push({ h, note: "h = 0", hl: ["let mut h = 0;"], say: "Najcitiraniji je na kraju, pa se kreće odatle. Još nijedan rad nije izbrojan." });
      for (let i = n - 1; i >= 0; i--) {
        if (a[i] <= h) {
          f.push({ h, at: i, stop: true, note: `${a[i]} nije dovoljno, treba ${h + 1}`, hl: ["if c <= h {"], say: `Mesto ${i}: ${cites(a[i])}, a za h = ${h + 1} treba bar ${h + 1}. ${i ? "Levo su samo jednaki ili manji, pa se tu staje." : "To je i poslednje mesto."}` });
          break;
        }
        h++;
        f.push({ h, at: i, note: `h = ${h}`, hl: ["h += 1;"], say: h === 1 ? `Mesto ${i}: ${cites(a[i])}, a do kraja je samo taj jedan rad. h je bar 1.` : `Mesto ${i}: ${cites(a[i])}, a treba bar ${h}. Važi, pa je h bar ${h}.` });
      }
      f.push({ h, done: true, answer: h, note: `h-indeks: ${h}`, hl: ["for &c in citations.iter().rev() {"], say: `Odgovor je <b>${h}</b>. ${plural(Math.min(n, h + 1), "Pročitan je", "Pročitana su", "Pročitano je")} ${works(Math.min(n, h + 1))} od ${n}.` });
      return f;
    },
    draw: (f, { a }) => scene(a, (i) => { const n = a.length, inside = i >= n - f.h; return f.done ? (inside ? "found" : "dim") : i === f.at ? (f.stop ? "compare" : "active") : inside ? "seen" : "idle"; }, f.note),
    article: [
      ["Ideja", `
        <p>Pošto je h izbrojano od kraja, sledeći rad bi bio (h + 1)-vi, i treba mu bar h + 1 citat, dakle više od h. To je drugi deo rešenja ${problem("0274", "h_index", "Uređivanje", "uredjivanje")}; prvi, samo uređivanje, ovde je već obavljen.</p>`],
      ["Zašto sme da stane", `
        <p>Levo od rada koji nije prošao su radovi sa najviše toliko citata, a od njih bi se tražilo još više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, tačnije O(h). Kad svi radovi imaju mnogo citata, prođe se ceo niz. Zbog granice od 1000 citata je to u ovom zadatku najviše 1001 čitanje, čak i za 100.000 radova. <b>Memorija, O(1).</b></p>`],
      ["Zašto ipak nije izabrano", `
        <p>Zadatak izričito traži logaritamsko vreme. Ograničenje na 1000 citata je slučajnost ovog zadatka, i ne sme da bude jedino što rešenje čini brzim.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("iter().rev()")} čita niz od kraja bez kopiranja. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("h")} je ${code("i32")}, kao i brojevi citata, pa poređenje ne traži pretvaranje.</li></ul>`],
    ],
  };

  // ---------- 2. polovljenje ----------
  const halving = {
    id: "polovljenje", tab: "2. Polovljenje", name: "Polovljenje", file: "halving", title: "Prvo mesto na kom važi", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Uslov „citata ima bar koliko i radova do kraja“ levo od granice ne važi nigde, a desno važi svuda. Srednje mesto zato uvek odbaci pola preostalih.",
    pro: "Najviše log₂ n + 1 čitanja, ma kakav bio odgovor", con: "Kreće od sredine celog niza i kad je odgovor pri samom kraju",
    why: [["Prednost", "Najkraći kod koji ispunjava traženo O(log n)."], ["Mana", "Za malo h čita i mesta daleko od granice."]],
    frames({ a }) {
      const n = a.length, f = [];
      let low = 0, high = n, reads = 0;
      f.push({ low, high, note: `granica je između 0 i ${n}`, hl: ["let (mut low, mut high) = (0, n);"], say: `O granici se još ne zna ništa. Može da bude na bilo kom mestu od 0 do ${n}, gde ${n} znači da uslov ne važi nigde.` });
      while (low < high) {
        const m = low + Math.floor((high - low) / 2), ok = a[m] >= n - m;
        reads++;
        f.push({ low, high, m, note: `mesto ${m}: ${a[m]} ${ok ? "≥" : "<"} ${n - m}`, hl: ["if citations[middle] as usize >= n - middle {"], say: `Srednje mesto je ${m}. Od njega do kraja ima ${works(n - m)}, a on ima ${cites(a[m])}. ${ok ? "Dovoljno je." : "Nije dovoljno."}` });
        const cut = ok ? high - m : m + 1 - low;
        if (ok) high = m; else low = m + 1;
        f.push({ low, high, note: low === high ? `granica: ${low}` : `granica je između ${low} i ${high}`, hl: [ok ? "high = middle;" : "low = middle + 1;"], say: ok ? `Tada važi i svuda desno, pa je granica na mestu ${m} ili levo od njega. ${plural(cut, "Odlučeno je", "Odlučena su", "Odlučeno je")} ${cut} ${plural(cut, "mesto", "mesta", "mesta")}.` : `Tada ne važi ni levo: tamo je citata najviše toliko, a radova do kraja više. Granica je desno od mesta ${m}. ${plural(cut, "Odlučeno je", "Odlučena su", "Odlučeno je")} ${cut} ${plural(cut, "mesto", "mesta", "mesta")}.` });
      }
      f.push({ low, high, done: true, answer: n - low, note: `h-indeks: ${n} − ${low} = ${n - low}`, hl: ["(n - low) as i32"], say: `Granica je na mestu ${low}${low === n ? ", iza kraja" : ""}, pa je odgovor ${n} − ${low} = <b>${n - low}</b>. Broj čitanja: ${reads}.` });
      return f;
    },
    draw: (f, { a }) => scene(a, (i) => (f.done ? (i >= f.low ? "found" : "dim") : i === f.m ? "active" : i < f.low ? "dim" : i >= f.high ? "seen" : "idle"), f.note, { tick: (i) => (i === f.m ? "active" : "idle") }),
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} ne traži ovde broj, nego <b>granicu</b> između „ne“ i „da“. Za to je dovoljno da se odgovor na pitanje duž niza promeni samo jednom. Sam niz ne mora ni da sadrži neku određenu vrednost.</p>`],
      ["Šta važi u svakom trenutku", `
        <p>Pre ${code("low")} uslov ne važi nigde, a od ${code("high")} važi svuda. Srednje mesto pomeri jednu od te dve oznake. Kad se izjednače, između njih nema više neodlučenih mesta, i to je granica.</p>`],
      ["Zašto se petlja završava", `
        <p>Srednje mesto je uvek manje od ${code("high")}, pa ${code("high = middle")} stvarno smanji deo. Druga grana postavi ${code("low")} iza srednjeg. U oba slučaja je preostalo mesta bar za jedno manje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: za 100.000 radova najviše 17 čitanja. <b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Početno ${code("high = n - 1")}.</b> Tada granica iza kraja ne može da se dobije, i niz samih nula daje 1.</li>
        <li><b>${code("high = middle - 1")}.</b> Srednje mesto na kom uslov važi može baš da bude granica, i ne sme da se odbaci.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Gotova metoda ${concept("partition-point", "partition_point")} radi isto, ali zatvaraču daje samo vrednost, a ne i mesto. Ovde uslov zavisi i od mesta, pa je petlja napisana ručno.</li>
        <li>${code("low + (high - low) / 2")} ne može da se prelije. Za nizove ove veličine bi i ${code("(low + high) / 2")} bilo ispravno.</li></ul>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const gallop = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi od kraja", file: "gallop", best: true, technique: ["Binary search", "Exponential search"], title: "h = 1, 2, 4, 8, pa polovljenje poslednjeg skoka", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Umesto mesta se traži samo h. Proba se h = 1, 2, 4, 8 dok važi. Kad jedno ne prođe, odgovor je između poslednja dva, i samo se taj deo polovi.",
    pro: "Broj čitanja zavisi od odgovora, a ne od dužine niza: O(log h)", con: "Dve petlje umesto jedne, i do dvaput više čitanja kad je h blizu n",
    why: [["Zašto ovo", "Ista složenost u najgorem slučaju, a kraće kad je h malo u odnosu na broj radova."], ["Kada ne", "Kad je skoro svaki rad mnogo citiran: tada je obično polovljenje jednako dobro i kraće."]],
    frames({ a }) {
      const n = a.length, holds = (h) => a[n - h] >= h, f = [];
      let jump = 1, reads = 0;
      f.push({ low: 0, high: n + 1, note: `h je između 0 i ${n}`, hl: ["let mut jump = 1;"], say: `h = 0 uvek važi. Provera za neko veće h je jedno čitanje: gleda se <b>h-ti rad od kraja</b>, jer je on najmanje citiran među poslednjih h.` });
      while (jump <= n && holds(jump)) {
        reads++;
        f.push({ low: jump, high: n + 1, m: jump, note: `h = ${jump}: ${a[n - jump]} ≥ ${jump}`, hl: ["jump *= 2;"], say: `h = ${jump}: ${jump === 1 ? "poslednji rad" : `${jump}. od kraja`} ima ${cites(a[n - jump])}. Važi, pa se skok udvostručuje na ${jump * 2}.` });
        jump *= 2;
      }
      let low = Math.floor(jump / 2), high = Math.min(jump, n + 1);
      if (jump <= n) { reads++; f.push({ low, high, m: jump, bad: true, note: `h = ${jump}: ${a[n - jump]} < ${jump}`, hl: ["while jump <= n && holds(jump) {"], say: `h = ${jump}: ${jump === 1 ? "poslednji rad" : `${jump}. od kraja`} ima ${cites(a[n - jump])}. Ne važi. ${low ? `Odgovor je bar ${low}, a manji od ${jump}. ` : "Nijedno h veće od 0 ne prolazi. "}${n - jump ? "Sve levo od tog mesta se više ne gleda." : ""}` }); } else f.push({ low, high, over: true, note: `h = ${jump} je preko ${n}`, hl: ["while jump <= n && holds(jump) {"], say: `Skok ${jump} je veći od broja radova. Odgovor je bar ${low}, a najviše ${n}.` });
      while (high - low > 1) {
        const m = low + Math.floor((high - low) / 2), ok = holds(m);
        reads++;
        if (ok) low = m; else high = m;
        f.push({ low, high, m, bad: !ok, note: `h = ${m}: ${a[n - m]} ${ok ? "≥" : "<"} ${m}`, hl: [ok ? "low = middle;" : "high = middle;"], say: `Sredina preostalog dela, h = ${m}: ${m}. od kraja ima ${cites(a[n - m])}. ${ok ? `Važi, pa je h bar ${m}.` : `Ne važi, pa je h manje od ${m}.`}` });
      }
      f.push({ low, high, done: true, answer: low, note: `h-indeks: ${low}`, hl: ["low as i32"], say: `Između ${low}, koje važi, i ${high}, koje ne važi, nema ničega. Odgovor je <b>${low}</b>. Broj čitanja: ${reads}. Da je levo dopisano još hiljadu radova bez citata, ${jump <= n ? "broj čitanja bi ostao isti" : "dodalo bi se tek koje čitanje"}.` });
      return f;
    },
    draw: (f, { a }) => { const n = a.length; return scene(a, (i) => { const h = n - i; return f.done ? (h <= f.low ? "found" : "dim") : h === f.m ? (f.bad ? "compare" : "active") : h <= f.low ? "seen" : h >= f.high ? "dim" : "idle"; }, f.note, { tick: (i) => (n - i === f.m ? "active" : f.over ? "seen" : "idle") }); },
    article: [
      ["Ideja", `
        <p>${concept("eksponencijalna-pretraga", "Eksponencijalna pretraga")} je polovljenje za slučaj kad je granica verovatno blizu jednog kraja. Kod h-indeksa je tako po prirodi: h ne može da bude veće od broja citata najcitiranijeg rada, a radova sme da bude mnogo više.</p>`],
      ["Zašto se traži h, a ne mesto", `
        <p>Uslov ${code("citations[n - h] >= h")} kaže isto što i ranije, samo brojano od kraja. Za h = 0 važi uvek, i kad jednom prestane da važi, više se ne vraća. Zato su dovoljna dva broja: najveće h za koje se zna da važi i najmanje za koje se zna da ne važi.</p>`],
      ["Zašto je tačno", `
        <p>Kad petlja sa skokovima stane, ${code("jump / 2")} je prošlo proveru, ili je nula. ${code("jump")} nije prošlo, ili je veće od n, a tada ni n + 1 ne može da važi. Polovljenje posle toga čuva isto pravilo sve dok dva broja ne postanu susedi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log h)</b>, pošto i skokova i polovljenja ima oko log₂ h. Kako je h najviše n, u najgorem slučaju je to <b>O(log n)</b>. Za 100.000 radova i h = 5 je dovoljno šest čitanja, h = 1, 2, 4 i 8, pa 6 i 5, umesto oko 17. <b>Memorija, O(1).</b></p>`],
      ["Gde gubi", `
        <p>Kad je h blizu n, skokovi prvo prođu sve do kraja, pa polovljenje ponovi toliko koraka. Čitanja je tada do dvaput više nego kod običnog polovljenja. Merenja su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("holds")} je zatvarač koji pozajmljuje ${code("citations")} i pamti ${code("n")}. Uslov je tako napisan na jednom mestu, a koristi se na dva.</li>
        <li>${code("jump <= n")} stoji ispred ${code("holds(jump)")}. Obrnuto bi ${code("n - h")} otišlo ispod nule i prekinulo program.</li>
        <li>${code("jump.min(n + 1)")} skrati poslednji skok na prvo h koje sigurno ne važi.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 275, title: "H-Index II", difficulty: "Srednje", url: "https://leetcode.com/problems/h-index-ii/",
    meta: {
      date: "2026-12-22",
      card: "opseg-u-uredjenom",
      summary: "H-indeks kad su citati već uređeni rastuće, u O(log n).",
      topics: ["Array", "Binary search"],
      techniques: ["Binary search", "Exponential search"],
      structures: ["Vec"],
      rust: ["rev"],
    },
    input: {
      fields: [{ id: "a", label: "citati, rastuće", size: 36 }],
      presets: [
        { label: "Granica u sredini", values: { a: "0, 1, 1, 2, 3, 5, 7, 8, 9" } },
        { label: "LeetCode 1", values: { a: "0, 1, 3, 5, 6" } },
        { label: "LeetCode 2", values: { a: "1, 2, 100" } },
        { label: "Malo h, mnogo radova", values: { a: "0, 0, 0, 0, 0, 0, 0, 0, 1, 40, 60" } },
        { label: "Nigde nema jednakosti", values: { a: "1, 9, 9, 9" } },
        { label: "Važi svuda", values: { a: "12, 15, 20, 20, 31, 40, 55" } },
        { label: "Bez citata", values: { a: "0, 0, 0, 0" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`citati: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d{1,4}$/.test(s) || +s > 1000)) throw new Error("citati: brojevi su celi, od 0 do 1000.");
        const a = items.map(Number), bad = a.findIndex((c, i) => i && a[i - 1] > c);
        if (bad > 0) throw new Error(`citati: niz mora da bude uređen rastuće, a ${a[bad - 1]} stoji pre ${a[bad]}.`);
        return { a };
      },
      random(rnd) {
        const top = [2, 6, 14, 1001][Math.floor(rnd() * 4)];
        return { a: range(1 + Math.floor(rnd() * MAX_N)).map(() => Math.floor(rnd() * top)).sort((x, y) => x - y) };
      },
      /** Po definiciji: ans važi, a sledeće ne. */
      valid: ({ a }, ans) => reach(a, ans) >= ans && reach(a, ans + 1) < ans + 1,
    },
    scenes: [task, linear, halving, gallop],
    compare: {
      nLabel: "broj radova",
      layouts: [["even", "0–1000, ravnomerno"], ["few", "malo citiranih"], ["full", "svi po 1000"]],
      race: [10, 100, 1000, 10000, 100000],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz. Pravljenje nizova i njihovo oslobađanje se ne mere. Najduži nizovi zajedno ne staju u keš procesora, pa se tu meri i čekanje na memoriju.",
      verdictTitle: "Izabrano: skokovi od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), t = (v) => `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns`;
        const x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const names = { from_end: "od kraja", halving: "polovljenje" }, kinds = { even: "ravnomerno", few: "malo citiranih", full: "svi po 1000" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.gallop * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.gallop)}`)));
        const N = 100000, e = at("even", N), s = at("few", N), m = at("few", 1000), l = at("full", 1000);
        return `<p>Skokovi i polovljenje imaju istu složenost u najgorem slučaju, O(log n). Za ${num(N)} radova skokovima treba ${t(e.gallop)} kad su citati ravnomerni, a polovljenju ${t(e.halving)}. Kad je citirano samo nekoliko radova, odnos je ${t(s.gallop)} prema ${t(s.halving)}, dakle polovljenje traje ${x(s.halving, s.gallop)} puta duže.</p>
        <ul><li><b>Zašto ne od kraja:</b> za ${num(N)} radova sa ravnomernim brojem citata traje ${t(e.from_end)}, a ne ispunjava ni traženu složenost.</li>
        <li><b>Najgori slučaj za skokove</b> je kad je h jednako n. Za 1.000 radova sa po 1000 citata skokovima treba ${t(l.gallop)}, a polovljenju ${t(l.halving)}.</li>
        <li><b>Najbolji slučaj</b> je mnogo radova i malo h: za 1.000 radova ${t(m.gallop)} prema ${t(m.halving)}.</li>
        <li><b>Polovljenje samo poslednjih max radova</b>, gde je max najveći broj citata: za ${num(N)} radova ${t(e.bounded)} kad su citati ravnomerni i ${t(s.bounded)} kad je citiranih malo. Nije na stranici, jer je to isto polovljenje uz jednu proveru više; zavisi od najvećeg broja citata, a skokovi od samog odgovora.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Koliko čitanja treba svakom", `
          <table><thead><tr><th>rešenje</th><th>odakle kreće</th><th>čitanja</th></tr></thead><tbody>
          <tr><td>od kraja</td><td>od poslednjeg rada</td><td>h + 1</td></tr>
          <tr><td>polovljenje</td><td>od sredine niza</td><td>oko log₂ n</td></tr>
          <tr><td>skokovi</td><td>od poslednjeg rada</td><td>oko 2 · log₂ h</td></tr></tbody></table>
          <p>Skokovi čitaju manje od polovljenja kad je h manje od otprilike korena iz n. Uz to su njihova prva čitanja sva pri kraju niza, dakle jedno do drugog u memoriji.</p>`],
        ["U odnosu na zadatak 274", `
          <p>Kad niz nije uređen, najbolje je ${problem("0274", "h_index", "brojanje u kante", "brojanje")}, O(n). Uređivanje samo da bi se zatim polovilo se ne isplati: O(n log n) za pripremu je više nego što polovljenje uštedi. Ovaj zadatak ima smisla kad se niz <b>već</b> čuva uređen.</p>`],
        ["Polovljenje po uslovu", `
          <p>Isti oblik važi svuda gde se odgovor na pitanje menja samo jednom: koliko poslednjih merenja je sve iznad praga koji zavisi od njihovog broja, ili od kog izdanja greška postoji. Potreban je uslov koji se menja jednom, a ne uređen niz brojeva.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Polovljenje samo poslednjih max radova</b>, gde je max najveći broj citata. h ne može preko njega, pa se ostatak niza unapred odbaci. Jedan rad sa ogromnim brojem citata poništi tu uštedu. Vreme je navedeno uz izbor.</li>
          <li><b>Polovljenje bez grananja</b>, kao u zadatku ${problem("0035", "search_insert", "Search Insert Position")}. Ista čitanja, drugačiji zapis.</li>
          <li><b>Rekurzivno polovljenje.</b> Isti postupak, uz memoriju za otvorene pozive.</li></ul>`],
      ],
    },
  });
})();
