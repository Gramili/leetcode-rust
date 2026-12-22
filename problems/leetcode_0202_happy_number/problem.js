// Happy Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  const digits = (n) => [...String(n)].map(Number);
  const step = (n) => digits(n).reduce((s, d) => s + d * d, 0);
  const squares = (n) => digits(n).map((d) => `${d}²`).join(" + ");
  /** Svi različiti brojevi lanca, i mesto na koje poslednji vodi nazad. */
  function chain(n) {
    const nodes = [];
    let at = n;
    while (!nodes.includes(at)) { nodes.push(at); at = step(at); }
    return { nodes, start: nodes.indexOf(at) };
  }
  /** Redni broj čvora posle k koraka. */
  const after = ({ nodes, start }, k) => (k < nodes.length ? k : start + ((k - start) % (nodes.length - start)));
  const happy = (n) => chain(n).nodes.includes(1);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, ...o });
  const CX = 612, CY = 262, R = 104, NW = 46, NH = 32;
  /** Sredina čvora i. Ulaz u krug je na vrhu kruga, a rep mu prilazi odozgo, u najviše dva reda. */
  function place({ nodes, start }, i) {
    if (i >= start) { const t = -Math.PI / 2 + ((i - start) * 2 * Math.PI) / (nodes.length - start); return [CX + R * Math.cos(t), CY + R * Math.sin(t)]; }
    const j = start - 1 - i;
    return j < 8 ? [CX - 68 * j, 88] : [CX - 68 * 7 + 68 * (j - 8), 34];
  }
  function box(c, i) {
    const [x, y] = place(c, i), w = Math.max(NW, String(c.nodes[i]).length * 8 + 12), upper = c.start - 1 - i >= 8;
    const left = i < c.start && w > NW ? (upper ? x - NW / 2 : x + NW / 2 - w) : x - w / 2;
    return { x: left, y: y - NH / 2, w, h: NH };
  }
  /** Lanac do čvora `shown`; `look(i)` je stanje čvora. Kad je otkriven ceo, crta se i povratna strelica. */
  function chainMarks(c, shown, look, { closed = shown >= c.nodes.length - 1 } = {}) {
    const { nodes, start } = c, out = [];
    range(Math.min(shown + 1, nodes.length)).forEach((i) => {
      if (i) out.push(...LC.diagram.wire("w" + i, box(c, i - 1), box(c, i)));
      out.push(mark.cell("n" + i, ...Object.values(box(c, i)), nodes[i], { size: String(nodes[i]).length > 4 ? 13 : 16, round: true, state: look(i) }));
    });
    if (closed && nodes.length - start > 1) out.push(...LC.diagram.wire("back", box(c, nodes.length - 1), box(c, start), { state: "active" }));
    if (closed && nodes.length - start === 1) {
      const b = box(c, start), x = b.x + b.w / 2;
      out.push(mark.arc("loop", x + 12, x - 12, b.y + NH + 2, { lift: -34, state: "active" }), mark.pointer("tip", x - 12, b.y + NH + 2, "", { state: "active" }));
    }
    return out;
  }
  /** Cifre broja i njihovi kvadrati, levo od kruga. */
  function calc(v, y = 148) {
    const ds = digits(v);
    return [label("ct", 24, y - 10, `cifre broja ${fmt(v)} i njihovi kvadrati`), ...ds.map((d, i) => mark.cell("d" + i, 24 + i * 44, y, 38, 32, d, { size: 16, state: "compare", sub: String(d * d) })), strong("cs", 24, y + 80, `zbir: ${step(v)}`)];
  }
  /** Brojevi od `from`, po dvadeset u redu. */
  const block = (from, to, look) => range(to - from + 1).map((i) => mark.cell("g" + i, 22 + (i % 20) * 36, 60 + Math.floor(i / 20) * 40, 33, 32, from + i, { size: 12, state: look(from + i) }));

  // ---------- 0. zadatak ----------
  const BOUNDS = [1, 2, 3, 4, 10].map((d) => ({ d, top: 10 ** d - 1, sum: 81 * d }));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Lanac koji uvek uđe u krug", height: 390,
    lead: "Broj se zameni zbirom kvadrata svojih cifara, pa isto sa rezultatom, i tako dalje. Ako se stigne do 1, broj je <b>srećan</b>. Ako se nikad ne stigne, nije. Vrati da li je <code>n</code> srećan.",
    frames({ n }) {
      const c = chain(n), { nodes, start } = c, ok = happy(n), f = [], len = nodes.length - start, last = nodes.at(-1);
      f.push({ shown: 0, calc: n, say: n === 1 ? "Broj 1 ima jednu cifru, i 1² = 1. On vodi sam u sebe, pa je već na cilju." : `Jedan korak: svaka cifra se digne na kvadrat i sve se sabere. ${squares(n)} = ${step(n)}.${step(n) > n ? " Broj je time porastao, što kod malih brojeva nije retko." : ""}` });
      if (nodes.length > 3) f.push({ shown: 2, calc: nodes[1], say: `Isto se ponavlja sa rezultatom: od ${nodes[1]} se dobije ${nodes[2]}. Svaki broj ima tačno jednog sledbenika, pa brojevi čine lanac.` });
      if (nodes.length > 1) f.push({ shown: nodes.length - 1, ring: true, say: ok ? `Lanac stiže do 1, a 1 vodi sam u sebe. I to je krug, samo dužine jedan. Broj ${fmt(n)} je srećan.`
        : `Iz ${last} se dobije ${nodes[start]}, a taj broj je već bio. Odatle se ponavlja isti red, pa se 1 nikad neće pojaviti.${start ? ` Krug ne prolazi kroz početni broj: ${fmt(n)} se više ne vraća. Zato nije dovoljno proveravati da li se stiglo nazad na početak.` : ""}` });
      f.push({ bounds: true, say: `Može li lanac da raste bez kraja, pa da kruga i nema? Ne može. Zbir je najveći kad su sve cifre devetke, 81 po cifri. Za tri cifre je to 243, a za deset 810. Broj od <b>tri ili više cifara</b> uvek padne; za one od 100 do 243 je to i provereno, jedan po jedan. Najveći ulaz ima deset cifara, pa posle prvog koraka nijedan broj nije veći od 810.` });
      f.push({ bounds: true, pigeon: true, say: `Dakle: koraka može da bude koliko hoćeš, a različitih brojeva najviše 810. Neki mora da se ponovi, i tu se lanac zatvori. Pitanje zadatka je samo <b>u kom krugu</b> završi: u onom sa jedinicom, ili u nekom drugom.` });
      f.push({ shown: nodes.length - 1, ring: true, done: true, answer: ok, say: `Za ${fmt(n)} je odgovor <b>${ok}</b>: ${ok ? (n === 1 ? "broj je već na cilju." : `do 1 se stiže za ${steps(nodes.length - 1)}.`) : `lanac ulazi u krug od ${numbers(len)} u kom nema jedinice.`}` });
      return f;
    },
    draw(f, { n }) {
      if (f.bounds) {
        const x = [90, 230, 470], out = [["cifara", 0], ["najveći broj", 1], ["zbir kvadrata", 2]].map(([t, i]) => label("h" + i, x[i] + [40, 95, 60][i], 40, t, { anchor: "middle" }));
        BOUNDS.forEach(({ d, top, sum }, r) => {
          const y = 54 + r * 48, grows = sum > top;
          out.push(mark.cell("bd" + r, x[0], y, 80, 36, d, { size: 16 }), mark.cell("bt" + r, x[1], y, 190, 36, fmt(top), { size: 16 }), mark.cell("bs" + r, x[2], y, 120, 36, sum, { size: 16, state: f.pigeon ? (r === 4 ? "found" : "dim") : grows ? "compare" : "seen" }), label("bn" + r, 606, y + 23, grows ? "može da poraste" : "uvek padne"));
        });
        out.push(strong("bc", W / 2, 340, f.pigeon ? "brojeva najviše 810, koraka beskonačno" : "posle prvog koraka: najviše 810", { anchor: "middle" }));
        return out;
      }
      const c = chain(n), ok = happy(n);
      const out = chainMarks(c, f.shown, (i) => (f.ring && i >= c.start ? (f.done ? "found" : "active") : f.calc === c.nodes[i] ? "compare" : "seen"), { closed: !!f.ring || n === 1 });
      if (f.calc) out.push(...calc(f.calc));
      if (f.ring) out.push(strong("rc", 24, 190, f.done ? `odgovor: ${ok}` : ok ? "krug: 1 → 1" : `krug od ${numbers(c.nodes.length - c.start)}`), label("rt", 24, 220, c.start ? `pre kruga: ${numbers(c.start)}` : "početni broj je već u krugu"));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na LeetCode-u su dva primera. Broj 19 je srećan, jer 19 → 82 → 68 → 100 → 1. Broj 2 nije: 2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4, i dalje ukrug.</p>`],
      ["Zašto lanac ne raste bez kraja", `
        <p>Broj sa d cifara ima zbir kvadrata najviše 81 · d. Za tri cifre je to 243, a najmanji trocifren broj je 100. Nije odmah jasno da i brojevi od 100 do 243 padnu, ali proverljivo je: u testovima je prošao svaki broj od 100 do dva miliona. Za četiri i više cifara je 81 · d manje i od najmanjeg broja sa toliko cifara.</p>
        <p>Ulaz ima najviše deset cifara, pa je posle prvog koraka broj najviše 810. Za tip ${code("i32")} je granica još niža: najveći zbir ima 1.999.999.999, i to je 730.</p>`],
      ["Zašto mora da nastane krug", `
        <p>Ovo je ${concept("golubiji-princip", "Golubiji princip")}. Posle prvog koraka svi brojevi su između 1 i 810, a lanac nema kraj. Najkasnije u 811. koraku neki broj se pojavi drugi put. Pošto svaki broj ima samo jednog sledbenika, od tog mesta se sve ponavlja istim redom.</p>
        <p>U stvarnosti se krug zatvori mnogo ranije: od bilo kog broja do 810 prođe najviše 11 koraka dok se ne uđe u krug.</p>`],
      ["Ista slika kao povezana lista", `
        <p>„Svaki broj ima jednog sledbenika“ je isto što i lista u kojoj svaki čvor zna sledeći. Zato ovde rade postupci iz zadatka ${problem("0141", "linked_list_cycle", "Linked List Cycle")}, iako nikakve liste nema: sledeći broj se računa, a ne čita.</p>`],
      ["Zamke", `
        <ul><li><b>Krug ne sadrži početak.</b> Provera „da li smo se vratili na n“ za 57 nikad ne uspe, i petlja se ne završi.</li>
        <li><b>n = 1</b> je srećan bez ijednog koraka.</li>
        <li><b>Nule.</b> Ne menjaju zbir, ali broj kao 100 mora da stigne do 1, a ne da se odbaci.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>${code("1 <= n <= 2^31 - 1")}. Nule i negativnih brojeva nema. Zbir kvadrata zato nikad nije nula, i uvek staje u ${code("i32")}.</p>`],
    ],
  };

  // ---------- 1. skup viđenih ----------
  const seenSet = {
    id: "skup", tab: "1. Skup viđenih", name: "Skup viđenih", file: "seen_set", technique: ["Hash table"], title: "Zapiši svaki broj kroz koji se prođe", height: 390,
    time: "O(log n)", space: "O(1)",
    lead: "Svaki broj lanca se upiše u skup. Ako se naiđe na broj koji je već unutra, krug je zatvoren i jedinice u njemu nema.",
    pro: "Ne traži nikakvo znanje o ovom lancu, i odmah daje i početak kruga", con: "Zauzima memoriju na heap-u i hešira svaki broj; ubedljivo najsporije",
    why: [["Prednost", "Stane čim se krug zatvori: nijedan broj se ne računa dvaput."], ["Mana", "Upis u skup košta mnogo više od samog zbira kvadrata."]],
    frames({ n }) {
      const c = chain(n), { nodes, start } = c, ok = happy(n), f = [], GO = ["while at != 1 && seen.insert(at) {", "at = step(at);"];
      f.push({ shown: 0, seen: 0, hl: ["let mut seen = HashSet::new();", "let mut at = n;"], say: `Skup je prazan, a lanac kreće od ${fmt(n)}.` });
      const last = ok ? nodes.length - 1 : nodes.length;
      for (let i = 0; i < last; i++) f.push({ at: i, shown: i + 1, seen: i + 1, hl: GO, say: i === 0 ? `${fmt(nodes[0])} nije 1 i nije u skupu, pa se upiše. Sledeći broj je ${squares(nodes[0])} = ${step(nodes[0])}.` : i === 1 ? `Ni ${nodes[1]} nije viđen. ${code("insert")} ga upiše i vrati ${code("true")}, pa petlja ide dalje, na ${step(nodes[1])}.` : `${nodes[i]} je nov. Zatim ${squares(nodes[i])} = ${step(nodes[i])}.` });
      f.push({ shown: nodes.length, seen: last, hit: ok ? nodes.length - 1 : start, done: true, answer: ok, hl: ["while at != 1 && seen.insert(at) {", "at == 1"], say: ok ? `Stiglo se do 1, i petlja staje pre upisa. Odgovor je <b>true</b>.` : `${fmt(nodes[start])} je već u skupu: ${code("insert")} vraća ${code("false")}. Krug je zatvoren, a 1 se nije pojavilo. Odgovor je <b>false</b>, uz ${numbers(last)} u skupu.` });
      return f;
    },
    draw(f, { n }) {
      const c = chain(n), out = chainMarks(c, f.shown, (i) => (i === f.hit ? "found" : i === f.at ? "active" : i < f.seen ? "seen" : "compare"), { closed: f.shown >= c.nodes.length || n === 1 });
      if (f.at != null) out.push(...calc(c.nodes[f.at]));
      else out.push(strong("rc", 24, 180, f.done ? `odgovor: ${f.answer}` : "skup je prazan"));
      out.push(label("st", 24, 258, `seen, ${numbers(f.seen)}`));
      let x = 24, y = 268;
      range(f.seen).forEach((i) => { const t = String(c.nodes[i]), w = Math.max(46, t.length * 8 + 12); if (x + w > 455) { x = 24; y += 34; } out.push(mark.cell("s" + i, x, y, w, 28, t, { size: 13, state: i === f.hit ? "found" : i === f.at ? "active" : "seen" })); x += w + 5; });
      return out;
    },
    article: [
      ["Ideja", `
        <p>Ko ostavlja trag za sobom, zna da se vrti u krug čim naiđe na sopstveni trag. Trag je ovde ${concept("hashset", "HashSet")} brojeva. Metoda ${code("insert")} radi i proveru i upis: vrati ${code("false")} kad je vrednost već unutra.</p>`],
      ["Zašto je tačno", `
        <p>Petlja staje u dva slučaja. Ako je stigla do 1, broj je srećan. Ako je naišla na viđen broj, lanac se od tog mesta ponavlja. Sve što će se ikad pojaviti već je u skupu, a 1 nije među njima, jer bi petlja na njoj stala.</p>
        <p>Treća mogućnost, da ne stane nikad, otpada: različitih brojeva posle prvog koraka ima najviše 810.</p>`],
      ["Redosled uslova", `
        <p>Uslov ${code("at != 1")} stoji ispred ${code("seen.insert(at)")}. Operator ${code("&&")} drugi deo ne računa kad prvi nije ispunjen, pa se jedinica ne upisuje. Obrnut redosled bi i dalje bio tačan, uz jedan suvišan upis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Prvi korak prođe kroz sve cifre, a njih ima oko log<sub>10</sub> n. Svi dalji brojevi su najviše 810, a od njih do kraja kruga ima najviše 19 brojeva, ma koliki n bio.</p>
        <p><b>Memorija, O(1).</b> Skup drži najviše 20 brojeva, ma koliki n bio. Često se navodi O(log n), ali to je gruba granica; ovde je prebrojano. Za nepoznat lanac bi memorija rasla sa njegovom dužinom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Podrazumevani heš u Rustu je otporan na napade, a ne brz. Za dvadesetak malih brojeva bi običan ${code("Vec")} i ${code("contains")} verovatno bio brži; to ovde nije mereno.</li>
        <li>Pomoćna funkcija ${code("step")} je unutar glavne, da bi se rešenje kopiralo u jednom komadu.</li></ul>`],
    ],
  };

  // ---------- 2. spori i brzi ----------
  const floyd = {
    id: "flojd", tab: "2. Spori i brzi", name: "Spori i brzi", file: "floyd", technique: ["Slow and fast pointers"], title: "U krugu brzi uvek sustigne sporog", height: 390,
    time: "O(log n)", space: "O(1)",
    lead: "Dva broja idu istim lancem. Spori pravi jedan korak, a brzi dva. Pošto lanac uvek uđe u krug, brzi će tamo sustići sporog. Ako se sretnu na 1, broj je srećan.",
    pro: "Ne pamti ništa i ne koristi nikakvo znanje o krugu", con: "Svaki krug petlje računa tri zbira kvadrata, i nastavlja i kad je brzi već našao 1",
    why: [["Prednost", "Dva broja umesto skupa, i radi za svaki ovakav lanac."], ["Mana", "Do susreta izračuna više zbirova nego što lanac ima brojeva."]],
    frames({ n }) {
      const c = chain(n), { nodes, start } = c, ok = happy(n), f = [], len = nodes.length - start, v = (k) => nodes[after(c, k)];
      let k = 0, told = false, waits = 0;
      const gap = () => { const s = after(c, k), q = after(c, 2 * k + 1); return s >= start && q >= start ? (((s - q) % len) + len) % len : null; };
      f.push({ k, gap: gap(), hl: ["let (mut slow, mut fast) = (n, step(n));"], say: `Spori kreće od ${fmt(n)}, a brzi korak ispred, od ${v(1)}. ${n === 1 ? "Iz 1 se stiže u 1, pa su odmah jednaki." : "Da oba krenu sa istog mesta, bili bi jednaki pre prvog koraka, i petlja bi odmah stala."}` });
      while (v(k) !== v(2 * k + 1)) {
        const was = gap(); k++;
        const g = gap();
        let say = `Spori je na ${v(k)}, a brzi na ${v(2 * k + 1)}.`;
        if (g === 0) say = ok ? `Brzi je već stajao na 1 i čekao. Sada je stigao i spori.` : `Oba su na ${v(k)}. Brzi je sustigao sporog.`;
        else if (g != null && !told) { told = true; say += ` Sada su oba u krugu, i brzom do sporog ${plural(g, "treba", "trebaju", "treba")} ${steps(g)}. <b>U svakom krugu petlje to rastojanje se smanji za jedan</b>: brzi pređe dva, a spori pobegne za jedan.`; }
        else if (g != null && was != null) say += ` Rastojanje je sa ${was} palo na ${g}.`;
        else if (after(c, 2 * k + 1) >= start && len === 1) say += waits++ ? " Brzi i dalje čeka." : " Brzi je stigao do 1 i odatle se ne pomera, jer 1 vodi u 1. Petlja ipak čeka sporog.";
        else if (k === 1) say += " Brzi preskače po jedan broj, a spori ide redom.";
        else if (after(c, 2 * k + 1) >= start) say += " Brzi već kruži, a spori je još u repu.";
        f.push({ k, gap: g, hl: ["slow = step(slow);", "fast = step(step(fast));"], say });
      }
      f.push({ k, gap: 0, done: true, answer: ok, hl: ["slow == 1"], say: ok ? `Susret je na 1, u krugu dužine jedan. Odgovor je <b>true</b>.` : `Susret je na ${v(k)}, a ne na 1. U krugu u kom su se sreli jedinice nema, jer 1 vodi samo u sebe. Odgovor je <b>false</b>, posle ${k} ${plural(k, "kruga", "kruga", "krugova")} petlje.` });
      return f;
    },
    draw(f, { n }) {
      const c = chain(n), s = after(c, f.k), q = after(c, 2 * f.k + 1), out = chainMarks(c, 2 * f.k + 1, (i) => (i === s && i === q ? "found" : i === s ? "active" : i === q ? "compare" : "seen"), { closed: 2 * f.k + 1 >= c.nodes.length });
      const two = (key, y, t, i, state) => [label(key + "l", 24, y + 24, t, { size: 16 }), mark.cell(key, 100, y, 110, 36, c.nodes[i], { size: 18, state: s === q ? "found" : state })];
      out.push(...two("slow", 150, "spori", s, "active"), ...two("fast", 200, "brzi", q, "compare"));
      out.push(label("g", 24, 276, f.gap == null ? "spori još nije u krugu" : f.gap ? `brzom do sporog: ${steps(f.gap)}` : "na istom su mestu", { size: 15 }), strong("c", 24, 330, f.done ? `odgovor: ${f.answer}` : `krugova petlje: ${f.k}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Na kružnoj stazi brži trkač uvek sustigne sporijeg, ma gde da su krenuli. ${concept("spori-i-brzi-pokazivac", "Spori i brzi pokazivač")} je isto to, samo što staza ima rep kojim se prvo stiže do kruga.</p>`],
      ["Zašto ga ne preskoči", `
        <p>Kad su oba u krugu, neka brzom do sporog treba d koraka. Posle jednog kruga petlje brzi je prešao dva, a spori jedan, pa ostaje d − 1. Broj pada tačno po jedan i zato mora da prođe kroz nulu. Da brzi ide za tri koraka, rastojanje bi padalo za dva, pa bi u nekim krugovima mogao da ga preskoči.</p>`],
      ["Zašto nema provere za kraj", `
        <p>Kod povezane liste mora da se pazi da brzi ne izađe iz nje. Ovde kraja nema: svaki broj ima sledbenika. I srećan broj ulazi u krug, 1 → 1. Petlja zato ima samo jedan uslov, a odgovor je pitanje gde su se sreli.</p>`],
      ["Može li ranije da stane", `
        <p>Može: čim brzi stigne do 1, odgovor je poznat. Uslov ${code("fast != 1 && slow != fast")} štedi nekoliko koraka na srećnim brojevima, ali ih je manje nego nesrećnih: 19 od prvih 99. Ostavljen je oblik sa jednim uslovom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> prvi koraci prođu kroz cifre ulaza, a dalje su brojevi najviše 810. Susret se desi najkasnije kad spori završi prvi obilazak kruga. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("step(step(fast))")} su dva koraka. Svaki pozvan zbir je nov račun, jer se ništa ne pamti.</li>
        <li>Vrednosti su ${code("i32")}, pa se prosto kopiraju. Kod liste bi na ovom mestu bile veze ka čvorovima.</li></ul>`],
    ],
  };

  // ---------- 3. poznat krug ----------
  const known = {
    id: "poznat", tab: "3. Poznat krug", name: "Poznat krug", file: "known_cycle", technique: ["Simulation"], title: "Postoje samo dva kraja: 1 i krug sa brojem 4", height: 390,
    time: "O(log n)", space: "O(1)",
    lead: "Nesrećni brojevi ne završavaju u raznim krugovima, nego uvek u istom, i u njemu je broj 4. Dovoljno je pratiti lanac dok se ne pojavi 1 ili 4.",
    pro: "Najkraći kod, bez memorije, i bez suvišnih zbirova", con: "Broj 4 izgleda kao čarolija dok se ne objasni, a važi samo za osnovu 10 i kvadrate",
    why: [["Prednost", "Ako treba nešto prosto i dovoljno brzo, ovo je pravi izbor."], ["Mana", "Nesrećan broj mora da uđe u krug i da dođe baš do četvorke, pa se neki brojevi kruga računaju bez potrebe."]],
    frames({ n }) {
      const c = chain(n), { nodes } = c, ok = happy(n), f = [], end = nodes.findIndex((v) => v === 1 || v === 4), LOOP = ["while at != 1 && at != 4 {", "at += digit * digit;"];
      f.push({ shown: 0, at: 0, hl: ["let mut at = n;"], say: `Lanac kreće od ${fmt(n)}. Pre toga treba znati gde sve može da se završi.` });
      f.push({ grid: true, hl: ["while at != 1 && at != 4 {"], say: `Broj od tri ili više cifara uvek padne, pa svaki lanac pre ili kasnije ima član ispod 100. Zato je dovoljno ispitati brojeve od 1 do 99. Ispitani su: istaknutih 19 stiže do 1, a <b>svih ostalih 80 stiže do 4</b>. Trećeg kraja nema.` });
      for (let i = 0; i < end; i++) f.push({ shown: i + 1, at: i, calc: true, hl: LOOP, say: `${i === 0 ? `${fmt(nodes[0])} nije ni 1 ni 4. ` : ""}${squares(nodes[i])} = ${nodes[i + 1]}.${i && i === c.start && !ok ? " Lanac je već u krugu, ali petlja to ne zna: čeka baš četvorku." : ""}` });
      f.push({ shown: end, at: end, done: true, answer: ok, hl: ["at == 1"], say: ok ? `Stiglo se do 1. Odgovor je <b>true</b>.` : `${end ? "Stiglo se do 4" : "Početni broj je već 4"}, a iz te tačke se kruži: 4, 16, 37, 58, 89, 145, 42, 20, pa opet 4. Odgovor je <b>false</b>, posle ${steps(end)}.` });
      return f;
    },
    draw(f, { n }) {
      if (f.grid) return [label("gt", 22, 44, "brojevi od 1 do 99"), ...block(1, 99, (v) => (happy(v) ? "found" : v === 4 ? "compare" : "idle")), strong("gc", W / 2, 310, "19 stiže do 1, a 80 do 4", { anchor: "middle" })];
      const c = chain(n), out = chainMarks(c, f.shown, (i) => (f.done && i === f.at ? "found" : i === f.at ? "active" : i < f.at ? "seen" : "compare"), { closed: false });
      if (f.calc) out.push(...calc(c.nodes[f.at]));
      out.push(strong("c", 24, 300, f.done ? `odgovor: ${f.answer}` : `at = ${fmt(c.nodes[f.at])}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Kad se unapred zna kako izgleda krug, ne treba ga otkrivati. Dovoljno je čekati jedan njegov član.</p>`],
      ["Zašto postoji samo jedan krug", `
        <p>Dokaz je kratak i ima jedan ručni deo:</p>
        <ul><li>Broj od 100 naviše uvek ima manjeg sledbenika. Lanac zato ne može stalno da bude iznad 99: svaki krug sadrži bar jedan broj ispod 100.</li>
        <li>Za svih 99 brojeva od 1 do 99 je provereno da stižu do 1 ili do 4. Proveru radi test ${code("only_two_endings")}.</li></ul>
        <p>Krug sa četvorkom ima osam članova: 4, 16, 37, 58, 89, 145, 42, 20.</p>`],
      ["Zašto baš 4", `
        <p>Može bilo koji od osam članova. Četvorka je najmanja i najlakše se pamti. Izbor malo utiče na brzinu: koliko koraka kroz krug treba do njega, zavisi od mesta na kom lanac uđe.</p>`],
      ["Kada ovo nije dobro rešenje", `
        <p>Kad se pravilo promeni. Za zbir kubova cifara krugova ima više, a za drugu osnovu su drugačiji. Skup viđenih i dva pokazivača tada rade bez izmene, a ovde bi petlja mogla da se vrti zauvek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> cifre ulaza, pa najviše dvadesetak zbirova malih brojeva. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p>${code("at")} ima dve uloge: dok traje unutrašnja petlja, u njemu se skuplja novi zbir, a stari broj troši ${code("rest")}. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}.</p>`],
    ],
  };

  // ---------- 4. mala tabela ----------
  const table = {
    id: "tabela", tab: "4. Mala tabela", name: "Mala tabela", file: "small_table", best: true, technique: ["Direct addressing"], title: "Jedan korak, pa pročitaj gotov odgovor", height: 390,
    time: "O(log n)", space: "O(1)",
    lead: "Broj je srećan tačno kad je srećan njegov sledbenik. A sledbenik je najviše 810, pa odgovori za sve moguće sledbenike staju u malu tabelu, izračunatu već pri prevođenju.",
    pro: "Uvek jedan zbir kvadrata i jedno čitanje, i za srećne i za nesrećne", con: "Tabela od 811 bajtova u programu, i više koda nego što zadatak traži",
    why: [["Zašto je izabrano", "Složenost je ista, a ostala rešenja prolaze kroz ceo lanac, broj po broj."], ["Na šta paziti", "Veličina tabele zavisi od tipa: 811 važi za brojeve do deset cifara."]],
    frames({ n }) {
      const m = step(n), ok = happy(n), f = [], c = chain(m), end = c.nodes.findIndex((v) => v === 1 || v === 4), from = Math.floor((m - 1) / 100) * 100 + 1;
      f.push({ digits: 9999999999, hl: ["const HAPPY: [bool; 811] = {"], say: "Koliko velika tabela treba? Najveći mogući zbir daje deset devetki: 10 · 81 = 810. Nijedan ulaz ne može da pređe to, pa je dovoljno 811 mesta, od 0 do 810." });
      f.push({ walk: m, hl: ["while at != 1 && at != 4 {", "happy[start] = at == 1;"], say: end ? `Tabelu popunjava prevodilac. Za svaki broj do 810 prati lanac do 1 ili do 4, kao u prethodnom rešenju. Ovako izgleda lanac za ${m}: završava na ${c.nodes[end]}, pa na mesto ${m} ide ${code(ok)}. Dok program radi, ovo se više ne računa.` : `Tabelu popunjava prevodilac: za svaki broj do 810 prati lanac do 1 ili do 4. Broj ${m} je već kraj, pa na njegovo mesto odmah ide ${code(ok)}. Dok program radi, ovo se više ne računa.` });
      f.push({ digits: n, hl: ["HAPPY[step(n as usize)]"], say: `Tek sada dolazi ulaz. Za ${fmt(n)} se izračuna jedan korak: ${squares(n)} = ${m}.` });
      f.push({ from, look: m, hl: ["HAPPY[step(n as usize)]"], say: `Deo tabele od ${from} do ${Math.min(810, from + 99)}; istaknuti brojevi su srećni. Čita se mesto ${m}.` });
      f.push({ from, look: m, done: true, answer: ok, hl: ["HAPPY[step(n as usize)]"], say: `Na mestu ${m} piše ${code(ok)}. ${m === n ? "Broj vodi sam u sebe, pa poseban slučaj ne treba" : `${fmt(n)} i ${m} su u istom lancu, pa imaju isti kraj`}. Odgovor je <b>${ok}</b>, bez ijednog daljeg koraka.` });
      return f;
    },
    draw(f, { n }) {
      if (f.digits) return [...digits(f.digits).map((d, i, all) => mark.cell("d" + i, W / 2 - all.length * 30 + i * 60 + 3, 110, 54, 50, d, { size: 22, state: "compare", sub: String(d * d) })), label("dt", W / 2, 90, f.digits === n ? `cifre broja ${fmt(n)}` : "najveći zbir: deset devetki", { anchor: "middle", size: 15 }), strong("ds", W / 2, 240, `zbir kvadrata: ${step(f.digits)}`, { anchor: "middle", size: 20 }), label("dn", W / 2, 280, f.digits === n ? "to je mesto u tabeli" : "tabela ima mesta od 0 do 810", { anchor: "middle", size: 15 })];
      if (f.walk) {
        const c = chain(f.walk), end = c.nodes.findIndex((v) => v === 1 || v === 4);
        return [...chainMarks(c, end, (i) => (i === end ? "found" : i === 0 ? "active" : "seen"), { closed: false }), label("wt", 24, 200, "računa prevodilac, unapred"), strong("wc", 24, 240, `HAPPY[${f.walk}] = ${happy(f.walk)}`)];
      }
      const to = Math.min(810, f.from + 99);
      return [label("gt", 22, 44, `HAPPY, mesta od ${f.from} do ${to}`), ...block(f.from, to, (v) => (v === f.look ? (f.done ? "found" : "active") : happy(v) ? "seen" : f.done ? "dim" : "idle")), strong("gc", W / 2, 320, f.done ? `odgovor: ${f.answer}` : `HAPPY[${f.look}]`, { anchor: "middle", size: 20 })];
    },
    article: [
      ["Ideja", `
        <p>Svi ulazi, a ima ih preko dve milijarde, posle jednog koraka padnu među 810 brojeva. Za toliko malo mogućnosti se odgovor može izračunati unapred, pa je ${concept("direktno-adresiranje", "broj ujedno i mesto u tabeli")}.</p>`],
      ["Zašto je tačno", `
        <p>Broj i njegov sledbenik su u istom lancu. Ako sledbenik stigne do 1, stiže i broj, i obrnuto. Jedini broj koji bi mogao da odstupi je 1, jer je srećan bez koraka, a on je sam svoj sledbenik. Zato poseban slučaj nije potreban.</p>`],
      ["Zašto je tabela dovoljno velika", `
        <p>Najveći ${code("i32")} ima deset cifara, a deset devetki daje 810. Pravi najveći zbir za ovaj tip je 730, jer najveći ${code("i32")} počinje dvojkom. Ostavljena je granica koja se vidi bez računa, a radi i za ${code("u32")}. Za ${code("u64")}, sa dvadeset cifara, trebalo bi 1.621 mesto.</p>`],
      ["Pri prevođenju, a ne pri prvom pozivu", `
        <p>${concept("const", "const")} blok izvrši prevodilac i u program upiše gotovih 811 bajtova. Nema pripreme pri prvom pozivu, ni zaključavanja kad ga istovremeno zove više niti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> jedan prolaz kroz cifre, najviše deset. Broj deljenja je isti za srećne i nesrećne brojeve. <b>Memorija, O(1):</b> 811 bajtova u samom programu, jednom za sve pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("const fn")} sme da se pozove i pri prevođenju i dok program radi. Zato se isti ${code("step")} koristi na oba mesta.</li>
        <li>U ${code("const")} bloku petlja ${code("for")} nije dozvoljena, pa stoji ${code("while")}.</li>
        <li>${code("HAPPY[...]")} proverava da li je mesto unutar tabele. Da je granica pogrešno izračunata, program bi stao, a ne pročitao tuđu memoriju.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 202, title: "Happy Number", difficulty: "Lako", url: "https://leetcode.com/problems/happy-number/",
    meta: {
      date: "2026-12-20",
      card: "krug-u-lancu",
      summary: "Da li se stalnim sabiranjem kvadrata cifara stiže do 1 ili se vrti u krug?",
      topics: ["Hash table", "Math"],
      techniques: ["Digit by digit", "Direct addressing", "Hash table", "Simulation", "Slow and fast pointers"],
      structures: ["HashSet", "Array"],
      rust: ["const"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 12 }],
      presets: [
        { label: "Krug ne prolazi kroz početak", values: { n: "57" } },
        { label: "LeetCode 1: srećan", values: { n: "19" } },
        { label: "LeetCode 2: nesrećan", values: { n: "2" } },
        { label: "Jedinica", values: { n: "1" } },
        { label: "Najduži lanac do 810", values: { n: "269" } },
        { label: "Najveći zbir za i32", values: { n: "1999999999" } },
        { label: "Nule ne smetaju", values: { n: "1000000000" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "");
        if (!/^\d{1,10}$/.test(t) || Number(t) < 1 || Number(t) > MAX) throw new Error("n: ceo broj od 1 do 2147483647.");
        return { n: Number(t) };
      },
      random(rnd) { return { n: 1 + Math.floor(rnd() * Math.min(MAX, 10 ** (1 + Math.floor(rnd() * 10)))) % MAX }; },
      /** Nezavisno od scena: sto koraka je više nego što ijedan lanac traži. */
      valid({ n }, ans) { let at = n; for (let i = 0; i < 100; i++) { let sum = 0; for (; at; at = Math.floor(at / 10)) sum += (at % 10) ** 2; at = sum; } return ans === (at === 1); },
    },
    scenes: [task, seenSet, floyd, known, table],
    compare: {
      nLabel: "broj cifara",
      race: [1, 3, 5, 10],
      layouts: [["random", "slučajni brojevi"], ["happy", "samo srećni"], ["unhappy", "samo nesrećni"]],
      benchNote: "Ovde je n broj cifara, a vreme je za jedan broj. Medijana 15 merenja nad 20.000 slučajnih brojeva, <code>cargo run --release</code>, Intel i7-3930K. Jednocifrenih ima samo devet, pa se tu ulazi ponavljaju.",
      verdictTitle: "Izabrano: mala tabela",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((r) => r.n === n)[k], x = (a, b) => num(Math.round((a / b) * 10) / 10), t = (v) => `${num(Math.round(v * 10) / 10)} ns`;
        const ratio = (k) => { const all = Object.values(bench).flatMap((rows) => rows.map((r) => r[k] / r.small_table)); return `od ${num(Math.round(Math.min(...all) * 10) / 10)} do ${num(Math.round(Math.max(...all)))} puta`; };
        const loses = Object.values(bench).some((rows) => rows.some((r) => Math.min(r.seen_set, r.floyd, r.known_cycle) < r.small_table));
        return `<p>Sva rešenja imaju istu složenost, pa odlučuje merenje. Za slučajan broj od deset cifara tabeli treba ${t(at("random", 10, "small_table"))}, i skoro sve to vreme ode na cifre samog ulaza.</p>
        <ul><li><b>Zašto ne poznat krug:</b> ${ratio("known_cycle")} sporije, jer prolazi kroz lanac. Za deset cifara je to ${t(at("random", 10, "known_cycle"))}. Ipak, ovo je najprostiji kod, i dobar je izbor kad brzina nije važna.</li>
        <li><b>Zašto ne spori i brzi:</b> ${ratio("floyd")} sporije. Od poznatog kruga je za deset cifara sporije ${x(at("random", 10, "floyd"), at("random", 10, "known_cycle"))} puta, jer isti lanac prelazi dvaput.</li>
        <li><b>Zašto ne skup viđenih:</b> ${ratio("seen_set")} sporije. Skoro sve vreme odlazi na heširanje i na memoriju za skup.</li>
        <li><b>Gde izabrano gubi:</b> ${loses ? "na nekim merenim ulazima; vidi tabelu." : "ni na jednom merenom ulazu."} Cena je 811 bajtova u programu i duži kod.</li></ul>`;
      },
      article: [
        ["Šta ko zna o lancu", `
          <table><thead><tr><th>rešenje</th><th>šta mora da se zna unapred</th><th>zbirova kvadrata za 57</th></tr></thead><tbody>
          <tr><td>skup viđenih</td><td>da se lanac ne širi bez kraja</td><td>12</td></tr>
          <tr><td>spori i brzi</td><td>isto</td><td>22</td></tr>
          <tr><td>poznat krug</td><td>da je krug samo jedan, i jedan njegov član</td><td>10</td></tr>
          <tr><td>mala tabela</td><td>i najveći zbir kvadrata</td><td>1</td></tr></tbody></table>
          <p>Što se više zna o problemu, to je manje posla dok program radi. Ali svako takvo znanje je i pretpostavka koja može da prestane da važi.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Nepoznat lanac</b>, kao niz preusmeravanja ili stanja nekog programa: skup viđenih, jer usput daje i ceo krug za poruku o grešci.</li>
          <li><b>Nepoznat lanac, a stanja su velika ili ih ima mnogo:</b> spori i brzi, jer ne pamti ništa.</li>
          <li><b>Malo mogućih stanja i mnogo pitanja:</b> tabela.</li></ul>
          <p>Gotovi oblici za prva dva slučaja su u projektu na kartici ${code("krug-u-lancu")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brentov postupak.</b> I on traži krug bez pamćenja, ali poziva korak ređe od sporog i brzog. Ista zamisao; pominje je kartica o krugu.</li>
          <li><b>Granica broja koraka.</b> Posle dvadeset koraka bez jedinice broj je sigurno nesrećan. Tačno je, ali je to poznat krug sa težim dokazom i više posla.</li>
          <li><b>Pretvaranje u tekst.</b> Cifre se mogu čitati i iz ${code("n.to_string()")}. Svaki korak tada zauzima memoriju, a deljenje sa 10 daje isto.</li>
          <li><b>Dve cifre odjednom.</b> Deljenje sa 100 i tabela od sto kvadrata prepolovili bi broj deljenja. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
