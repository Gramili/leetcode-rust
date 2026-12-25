// Self Crossing: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const MAX_N = 10, MAX_D = 9;

  // ---------- put ----------
  const STEP = [[0, 1], [-1, 0], [0, -1], [1, 0]], SIDE = ["sever", "zapad", "jug", "istok"];
  /** Deonice kao [x1, y1, x2, y2], redom kojim se hoda. */
  function walk(d) {
    let x = 0, y = 0;
    return d.map((v, i) => { const [dx, dy] = STEP[i % 4], from = [x, y]; x += dx * v; y += dy * v; return [...from, x, y]; });
  }
  /** Zajednička tačka deonica `a` i `b` najbliža početku deonice `b`, ili null. */
  function meet(a, b) {
    const at = [0, 1].map((k) => { const lo = Math.max(Math.min(a[k], a[k + 2]), Math.min(b[k], b[k + 2])), hi = Math.min(Math.max(a[k], a[k + 2]), Math.max(b[k], b[k + 2])); return lo > hi ? null : Math.abs(lo - b[k]) <= Math.abs(hi - b[k]) ? lo : hi; });
    return at.includes(null) ? null : at;
  }
  const reach = (p, s) => Math.abs(p[0] - s[0]) + Math.abs(p[1] - s[1]);
  /** Prva deonica koja nešto dodirne, i šta dodirne prvo: { i, j, at }, ili null. */
  function firstHit(d) {
    const s = walk(d);
    for (let i = 3; i < d.length; i++) {
      const hits = range(0, i - 2).map((j) => ({ i, j, at: meet(s[j], s[i]) })).filter((h) => h.at).sort((p, q) => reach(p.at, s[i]) - reach(q.at, s[i]));
      if (hits.length) return hits[0];
    }
    return null;
  }

  // ---------- crtanje ----------
  const HEIGHT = 386, BOX = { x: 60, y: 18, w: 640, h: 256 };
  /**
   * Put do deonice `f.upto`, ispod njega niz dužina. `f.st[i]` boji i deonicu i njeno polje; `f.at` je tačka dodira,
   * a `f.limit` dužina koju sledeća deonica ne sme da dostigne (isprekidana crta).
   */
  function picture(f, input) {
    const d = f.d ?? input.d, s = walk(d), last = firstHit(d)?.i ?? d.length - 1, seen = s.slice(0, last + 1), xs = seen.flatMap((v) => [v[0], v[2]]), ys = seen.flatMap((v) => [v[1], v[3]]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], u = Math.min(40, BOX.w / Math.max(1, x1 - x0), BOX.h / Math.max(1, y1 - y0));
    const X = (x) => BOX.x + BOX.w / 2 + (x - (x0 + x1) / 2) * u, Y = (y) => BOX.y + BOX.h / 2 - (y - (y0 + y1) / 2) * u;
    const dot = (key, [x, y], r, state) => mark.cell(key, X(x) - r, Y(y) - r, 2 * r, 2 * r, "", { round: true, over: true, state }), m = [];
    range(0, f.upto + 1).forEach((i) => m.push(mark.link("s" + i, X(s[i][0]), Y(s[i][1]), X(s[i][2]), Y(s[i][3]), { arrow: i === f.upto, state: f.st?.[i] ?? "idle" })));
    if (f.limit) { const [, , x, y] = s[f.upto], [dx, dy] = STEP[(f.upto + 1) % 4]; m.push(mark.link("limit", X(x), Y(y), X(x + dx * f.limit), Y(y + dy * f.limit), { state: "ghost" })); }
    m.push(dot("start", [0, 0], 5, "seen"));
    if (f.at) m.push(dot("hit", f.at, 8, "found"));
    m.push(mark.text("note", W / 2, 302, f.note, { anchor: "middle", cls: "strong", size: 16 }), mark.text("dl", 120, 338, "distance", { anchor: "end", cls: "label", size: 14 }));
    d.forEach((v, i) => m.push(mark.cell("d" + i, 140 + i * 54, 316, 46, 34, v, { size: 17, state: i > f.upto ? "ghost" : f.st?.[i] ?? "idle" }), mark.text("i" + i, 163 + i * 54, 368, i, { anchor: "middle", cls: "label", size: 12 })));
    return m;
  }
  const all = (n, state) => Object.fromEntries(range(0, n).map((i) => [i, state]));
  const YES = "true: put dodiruje sebe", NO = "false: put se ne dodiruje";

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Spirala koja ne sme da dotakne svoj trag", height: HEIGHT,
    lead: "Kreni iz jedne tačke na sever, pa skreni ulevo posle svake deonice: zapad, jug, istok, pa opet sever. Dužine su zadate. Da li put negde dodirne ono što je već nacrtano?",
    frames({ d }) {
      const f = [], hit = firstHit(d), last = hit?.i ?? d.length - 1;
      f.push({ upto: -1, note: "polazak", say: `Zadato je ${d.length} ${plural(d.length, "dužina", "dužine", "dužina")}, a smer se ne zadaje: uvek je sever, zapad, jug, istok, i ispočetka.` });
      for (let i = 0; i <= last; i++) {
        const end = i === last, bad = end && hit;
        f.push({ upto: i, st: { [i]: "active", ...(bad ? { [hit.j]: "compare" } : {}) }, at: bad ? hit.at : null, note: `deonica ${i}: ${SIDE[i % 4]}, ${d[i]}`,
          say: bad ? `Deonica ${i} ide na ${SIDE[i % 4]} i dotakne deonicu ${hit.j}, ${reach(hit.at, walk(d)[i]) === d[i] ? `tačno na svom kraju, posle ${d[i]}` : `već posle ${reach(hit.at, walk(d)[i])} od svojih ${d[i]}`}.`
            : i === 0 ? `Prvo ${d[0]} na sever.` : i < 3 ? `Zatim ${d[i]} na ${SIDE[i]}.${i === 2 ? " Tri deonice nikad ne mogu da se dodirnu na zabranjen način: svaka se samo nastavlja na prethodnu, a prva i treća su uporedne." : ""}`
            : d[i] > d[i - 2] ? `Na ${SIDE[i % 4]}, ${d[i]}. To je više od prethodne uporedne deonice, ${d[i - 2]}.` : `Na ${SIDE[i % 4]}, ${d[i]}. Prethodna uporedna deonica je bila ${d[i - 2]}, pa ova ne odlazi dalje od nje.${range(2, i).every((k) => d[k] > d[k - 2]) ? " Zato će sledeća skrenuti <b>unutra</b>, u već ograđen prostor." : ""}` });
      }
      f.push({ d: [2, 1, 2, 1], upto: 3, st: { 0: "compare", 3: "active" }, at: [0, 0], note: "i dodir se računa", say: `<b>Zamka</b>, na drugom putu: 2, 1, 2, 1. Poslednja deonica ništa ne preseca, samo se završi u polaznoj tački. I to je dodir, pa je odgovor ${code("true")}. Zato sva poređenja dužina moraju da uhvate i jednakost.` });
      f.push({ upto: last, st: hit ? { ...all(last, "seen"), [hit.j]: "found", [hit.i]: "found" } : all(d.length, "found"), at: hit?.at, note: hit ? YES : NO, answer: !!hit, say: hit ? `Odgovor je ${code("true")}.${last < d.length - 1 ? " Ostatak niza više nije važan." : ""}` : `Sve deonice su nacrtane, a nijedna nije dotakla raniju. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: picture,
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[2, 1, 1, 2]     -> true
[1, 2, 3, 4]     -> false
[1, 1, 1, 2, 1]  -> true</pre>
        <p>Odgovor je samo da ili ne. Mesto dodira se ne traži.</p>`],
      ["Kako izgleda put bez dodira", `
        <p>Pošto se uvek skreće ulevo, put je spirala. Dok je svaka deonica duža od prethodne uporedne, spirala se širi i ide spoljašnjom stranom. Tamo nema ničega, pa nema ni šta da se dodirne.</p>
        <p>Čim jedna deonica bude kraća ili jednaka, sledeća skreće <b>unutra</b>, u prostor ograđen starim tragom. Odatle nema izlaza bez dodira. Put od tada može samo da se skuplja.</p>
        <p>Dakle, put bez dodira ima najviše dve faze: prvo širenje, pa skupljanje. Nikad obrnuto.</p>`],
      ["Zamke", `
        <ul><li><b>Dodir je isto što i presek.</b> Dovoljno je da se deonica završi tačno na starom tragu, ili da nalegne na njega.</li>
        <li><b>Najbliži zid nije uvek deonica tri mesta ranije.</b> U početnom primeru deonica 6 udari u deonicu 1, pet mesta ranije. Provera samo jednog oblika tu odgovara ${code("false")}.</li>
        <li><b>Početak spirale je tačka.</b> Pre deonice 0 nema ničega, pa prvih nekoliko provera nema sve članove koje formula pominje.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Deonica je od 1 do 100.000.</li>
        <li>Svaka je dugačka od 1 do 100.000. Nula ne postoji, pa put nikad ne stoji u mestu.</li>
        <li>Koordinate mogu da pređu ${code("i32")}: 25.000 deonica na sever po 100.000 je 2,5 milijardi. Rešenja koja porede samo dužine tu brigu nemaju, jer sabiraju najviše dve.</li></ul>`],
    ],
  };

  // ---------- 1. svaki par ----------
  const MOVE = ["0 => y += i64::from(d),", "1 => x -= i64::from(d),", "2 => y -= i64::from(d),", "_ => x += i64::from(d),"];
  const pairs = {
    id: "svaki_par", tab: "1. Svaka sa svakom", name: "Svaka sa svakom", file: "every_pair", technique: ["Brute force"], title: "Nova deonica protiv svih ranijih", height: HEIGHT,
    time: "O(n²)", space: "O(n)",
    lead: "Pamte se koordinate svih deonica. Za svaku novu se proveri da li ima zajedničku tačku sa nekom od ranijih, osim sa prethodne dve.",
    pro: "Ne oslanja se na oblik puta: radi za svaki izlomljen put uporedan sa osama", con: "Za 100.000 deonica bez dodira je to skoro pet milijardi poređenja",
    why: [["Prednost", "Lako se proverava, i dobar je uzor za testiranje brzih rešenja."], ["Mana", "Poredi i sa deonicama do kojih put odavno ne može da stigne."]],
    frames({ d }) {
      const f = [], s = walk(d); let count = 0;
      for (let i = 0; i < d.length; i++) {
        if (i < 3) f.push({ upto: i, st: { [i]: "active" }, note: `poređenja: ${count}`, hl: [MOVE[i]], say: i === 0 ? `Deonica 0 ide na sever: od (0, 0) do (0, ${d[0]}). Pamte se njeni krajevi po obe ose.` : i === 1 ? "Deonica 1 polazi sa kraja deonice 0. Ta zajednička tačka nije dodir, nego skretanje, pa se <b>prethodna uvek preskače</b>." : "Deonica 2 je uporedna sa deonicom 0, a između njih je deonica 1, duga bar 1. Zato se i <b>pretprošla preskače</b>." });
        for (let j = 0; j < i - 2; j++) {
          count++;
          const at = meet(s[j], s[i]), parallel = (i - j) % 2 === 0;
          f.push({ upto: i, st: { [i]: "active", [j]: at ? "found" : "compare" }, at, note: `poređenja: ${count}`, ...(at ? { answer: true } : {}), hl: at ? [".any(|old|", "return true;"] : [".any(|old|"],
            say: at ? `Deonica ${i} i deonica ${j}: imaju zajedničko i po x i po y, u tački (${String(at[0]).replace("-", "−")}, ${String(at[1]).replace("-", "−")}). Odgovor je ${code("true")}, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")}.`
              : j === 0 ? `Deonica ${i} ide na ${SIDE[i % 4]}, ${d[i]}. Prvo protiv deonice 0: bar po jednoj osi nemaju ništa zajedničko, pa se ne dodiruju.${i === 3 ? " Presek u ravni postoji samo kad postoji po <b>obe</b> ose." : ""}` : `Protiv deonice ${j}${parallel ? ", koja je uporedna" : ""}: ni tu nema dodira.` });
          if (at) return f;
        }
      }
      f.push({ upto: d.length - 1, st: all(d.length, "found"), note: NO, answer: false, hl: ["pub fn is_self_crossing"], say: `Nijedan par se ne dodiruje. Odgovor je ${code("false")}, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")}. Sve deonice su morale da se pamte do kraja.` });
      return f;
    },
    draw: picture,
    article: [
      ["Ideja", `
        <p>Deonica uporedna sa osom je pravougaonik kome je jedna strana nula. Dva takva imaju zajedničku tačku tačno kad im se ${concept("intervali", "intervali")} preklapaju i po x i po y. To je isto pitanje kao u <a href="../leetcode_0223_rectangle_area/index.html">zadatku 223</a>, samo što je ovde i dodir dovoljan.</p>`],
      ["Zašto se dve prethodne preskaču", `
        <p>Prethodna deonica uvek ima zajedničku tačku sa novom, i to je skretanje. Sledeća ranija je uporedna sa novom i udaljena za dužinu one između njih, a ta je bar 1. Dakle, sa prvom je dodir uvek dozvoljen, a sa drugom nemoguć.</p>
        <p>Za deonice pre toga nema izuzetka: svaki dodir je pravi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: oko n² / 2 poređenja kad dodira nema. Za 10.000 deonica je to pedeset miliona. <b>Memorija, O(n)</b>: četiri broja od po 8 bajtova za svaku deonicu.</p>`],
      ["Kada je ovo ipak pravi izbor", `
        <p>Kad put ne skreće uvek na istu stranu, sledeća dva rešenja ne važe, jer računaju na spiralu. Ovo važi za svaki izlomljen put sa stranama uporednim sa osama, uz jednu izmenu: ako sme i da se okrene nazad, i pretprošla deonica mora da se proveri.</p>
        <p>Za mnogo deonica se tada koristi ${concept("pokretna-linija", "pokretna linija")}: deonice se obrađuju po koordinati, a poredi se samo sa onima koje su trenutno pod linijom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&lines[..i.saturating_sub(2)]")} je prazan isečak dok je i manje od 3. Obično oduzimanje bi za i = 0 i 1 prekinulo program.</li>
        <li>Koordinate su ${code("i64")}. Najdalja tačka može da bude 2,5 milijardi od početka, a ${code("i32")} staje na oko 2,1.</li></ul>`],
    ],
  };

  // ---------- 2. tri oblika ----------
  const shapes = {
    id: "tri_oblika", tab: "2. Tri oblika", name: "Tri oblika", file: "three_shapes", technique: ["Simulation"], title: "Prvi dodir je uvek sa deonicom tri, četiri ili pet ranije", height: HEIGHT,
    time: "O(n)", space: "O(1)",
    lead: "Koordinate nisu potrebne. Dok dodira nema, nova deonica može da stigne samo do tri bliske ranije. Za svaku postoji uslov nad nekoliko poslednjih dužina.",
    pro: "Svaka deonica se proverava nezavisno, i na svaku može da se pokaže prstom zašto je pala", con: "Tri uslova sa mnogo indeksa, i lako se zaboravi treći",
    why: [["Prednost", "Ne pamti se u kojoj je fazi spirala; dovoljno je šest poslednjih dužina."], ["Mana", "Do osam poređenja po deonici, a dovoljno je jedno."]],
    frames({ d }) {
      const f = [], n = d.length, s = walk(d), told = {};
      const once = (k, t) => (told[k] ? "" : ((told[k] = true), t)), yes = (b) => (b ? "da" : "ne");
      f.push({ upto: Math.min(n, 3) - 1, note: "prve tri ne mogu ništa da dodirnu", hl: ["(3..d.len()).any(|i| {"], say: `${n < 3 ? "Deonica je manje od četiri" : "Prve tri deonice ne mogu da se dodirnu"}, pa provera počinje tek od deonice 3.` });
      for (let i = 3; i < n; i++) {
        const tests = [{ j: i - 3, ok: d[i] >= d[i - 2] && d[i - 1] <= d[i - 3], use: "fourth", hl: ["let fourth = d[i] >= d[i - 2] && d[i - 1] <= d[i - 3];"],
          say: `${once("a", `Prvi oblik: deonica ${i} dođe pravo na deonicu ${i - 3}. Za to mora da bude bar toliko duga koliko i uporedna pre nje, a da deonica ${i - 1} ne prebaci kraj deonice ${i - 3}. `)}Deonica ${i} protiv ${i - 3}: ${d[i]} ≥ ${d[i - 2]}, ${yes(d[i] >= d[i - 2])}; ${d[i - 1]} ≤ ${d[i - 3]}, ${yes(d[i - 1] <= d[i - 3])}. ${d[i] >= d[i - 2] && d[i - 1] <= d[i - 3] ? "Oba važe." : "Potrebna su oba."}` }];
        if (i >= 4) tests.push({ j: i - 4, ok: d[i - 1] === d[i - 3] && d[i] + d[i - 4] >= d[i - 2], use: "fifth", hl: ["let fifth = i >= 4 && d[i - 1] == d[i - 3] && d[i] + d[i - 4] >= d[i - 2];"],
          say: `${once("b", `Drugi oblik: deonice ${i} i ${i - 4} leže na istoj pravoj i idu u istom smeru, pa nova odozdo nalegne na staru. Na istoj su pravoj samo kad su deonice ${i - 1} i ${i - 3} jednake. `)}Deonica ${i} protiv ${i - 4}: ${d[i - 1]} = ${d[i - 3]}, ${yes(d[i - 1] === d[i - 3])}.${d[i - 1] === d[i - 3] ? ` Na istoj su pravoj, a ${d[i]} + ${d[i - 4]} ≥ ${d[i - 2]}: ${yes(d[i] + d[i - 4] >= d[i - 2])}.` : " Nisu na istoj pravoj."}` });
        if (i >= 5) {
          const c = [[`${d[i - 2]} ≥ ${d[i - 4]}`, d[i - 2] >= d[i - 4]], [`${d[i]} + ${d[i - 4]} ≥ ${d[i - 2]}`, d[i] + d[i - 4] >= d[i - 2]], [`${d[i - 1]} ≤ ${d[i - 3]}`, d[i - 1] <= d[i - 3]], [`${d[i - 1]} + ${d[i - 5]} ≥ ${d[i - 3]}`, d[i - 1] + d[i - 5] >= d[i - 3]]], bad = c.find((x) => !x[1]);
          tests.push({ j: i - 5, ok: !bad, use: "sixth", hl: ["let sixth = i >= 5", "&& d[i - 1] + d[i - 5] >= d[i - 3];"], say: `${once("c", `Treći oblik: deonica ${i} stigne do deonice ${i - 5}, sa starijeg, unutrašnjeg kruga. Četiri uslova moraju da važe zajedno. `)}Deonica ${i} protiv ${i - 5}: ${bad ? `ne važi ${bad[0]}, i ostali uslovi se ni ne gledaju.` : `${c.map((x) => x[0]).join(", ")}, sve važi.`}` });
        }
        for (const t of tests) {
          const at = t.ok ? meet(s[t.j], s[i]) : null;
          f.push({ upto: i, st: { [i]: "active", [t.j]: t.ok ? "found" : "compare" }, at, note: `${t.use}: ${t.ok ? "da" : "ne"}`, hl: t.hl, ...(t.ok ? { answer: true } : {}), say: `${t.say}${t.ok ? ` Dodir postoji, odgovor je ${code("true")}.` : ""}` });
          if (t.ok) return f;
        }
      }
      f.push({ upto: n - 1, st: all(n, "found"), note: NO, answer: false, hl: ["fourth || fifth || sixth"], say: `Nijedna deonica nije ispunila nijedan od uslova. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: picture,
    article: [
      ["Ideja", `
        <p>Posmatra se <b>prvi</b> dodir. Sve pre njega je uredna spirala, a u urednoj spirali je blizu nove deonice samo nekoliko poslednjih. Zato je dovoljno ispitati tri, a ne sve.</p>`],
      ["Odakle ta tri", `
        <ul><li><b>Deonica ${code("i - 3")}</b> je zid ispred nove deonice kad se put skuplja: prethodna je skrenula unutra i nije prešla preko nje.</li>
        <li><b>Deonica ${code("i - 5")}</b> je zid kad je put upravo prestao da se širi. Unutar poslednjeg kruga je tada još ceo prethodni krug, i njegova ivica je bliža.</li>
        <li><b>Deonica ${code("i - 4")}</b> je granični slučaj: poslednje dve uporedne su jednake, pa nova deonica ide tačno po pravoj stare.</li></ul>
        <p>Deonice ${code("i - 1")} i ${code("i - 2")} ne mogu da se dodirnu nedozvoljeno, a sve starije od ${code("i - 5")} su ograđene ovima. Da bi se do njih stiglo, neka od bližih bi morala da bude pređena.</p>`],
      ["Kako se čita uslov za treći oblik", `
        <p>Uzmi da je deonica i okrenuta na jug. Tada su i − 2 i − 4 na sever i jug, a i − 1, i − 3 i − 5 na istok i zapad.</p>
        <ul><li>${code("d[i] + d[i - 4] >= d[i - 2]")}: spušta se dovoljno nisko da stigne do visine deonice i − 5.</li>
        <li>${code("d[i - 1] + d[i - 5] >= d[i - 3]")}: otišla je dovoljno daleko u stranu da bude iznad nje.</li>
        <li>${code("d[i - 1] <= d[i - 3]")}: ali ne predaleko, inače je napolju.</li>
        <li>${code("d[i - 2] >= d[i - 4]")}: polazi sa spoljne strane, a ne iznutra.</li></ul>`],
      ["Zašto se ne proverava „tačno prvi“", `
        <p>Uslovi su izvedeni za put koji do tada nije imao dodir. Posle dodira bi mogli da kažu bilo šta, ali to nije važno: ${code("any")} stane na prvom ispunjenom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše osam poređenja po deonici. <b>Memorija, O(1)</b>: čita se samo ulaz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov ${code("i >= 5")} stoji ispred ostalih, a ${code("&&")} staje na prvom neispunjenom, pa se ${code("d[i - 5]")} nikad ne računa za manje i. Od ${code("usize")} se ne sme oduzeti više nego što ima.</li>
        <li>Zbir dve dužine je najviše 200.000, pa je ${code("i32")} dovoljan.</li>
        <li>${concept("any-i-all", "any")} nad opsegom ${code("3..d.len()")} radi i kad je deonica manje od tri: opseg je tada prazan.</li></ul>`],
    ],
  };

  // ---------- 3. dve faze ----------
  const GROW = "while i < n && d[i] > d[i - 2] {", SHRINK = "while i < n && d[i] < limit {";
  const phases = {
    id: "dve_faze", tab: "3. Dve faze", name: "Dve faze", file: "two_phases", best: true, technique: ["Simulation"], title: "Dok se širi, pa dok se skuplja", height: HEIGHT,
    time: "O(n)", space: "O(1)",
    lead: "Prva petlja prati širenje. Kad jednom stane, izračuna se koliko je daleko najbliži zid. Druga petlja prati skupljanje, i svaka deonica mora da stane pre zida.",
    pro: "Jedno poređenje po deonici; najbrže od tri", con: "Jedan prelomni trenutak između petlji, i sva pažnja mora da ode na njega",
    why: [["Zašto je izabrano", "Ista složenost kao tri oblika, a manje posla po deonici, i u merenju je na dugačkom putu brže."], ["Ključ", "Put bez dodira ne može ponovo da počne da se širi."]],
    frames({ d }) {
      const f = [], n = d.length, s = walk(d);
      f.push({ upto: Math.min(n, 2) - 1, note: "širenje", hl: ["let mut i = 2;"], say: "Prve dve deonice nemaju sa čim da se uporede. Pretpostavka je da se put širi." });
      let i = 2;
      for (; i < n && d[i] > d[i - 2]; i++) f.push({ upto: i, st: { [i]: "active", [i - 2]: "compare" }, note: `širenje: ${d[i]} > ${d[i - 2]}`, hl: [GROW], say: i === 2 ? `Deonica 2 je duža od deonice 0: ${d[2]} > ${d[0]}. Prošla je pored nje, pa sledeća skreće <b>spolja</b>, gde nema ničega.` : i === 3 ? `Isto za deonicu 3: ${d[3]} > ${d[1]}. Dok je tako, do starog traga ne može da se dođe, pa nema šta da se proverava.` : `Deonica ${i}: ${d[i]} > ${d[i - 2]}, i dalje spolja.` });
      if (i >= n) {
        f.push({ upto: n - 1, st: all(n, "found"), note: NO, answer: false, hl: ["return false;"], say: `Put se širio do kraja. Odgovor je ${code("false")}.` });
        return f;
      }
      f.push({ upto: i, st: { [i]: "active", [i - 2]: "compare" }, note: `prelom: ${d[i]} ≤ ${d[i - 2]}`, hl: [GROW], say: `Deonica ${i} nije duža od deonice ${i - 2}: ${d[i]} ≤ ${d[i - 2]}. Širenje je gotovo. Sledeća skreće <b>unutra</b>, i od sada pred sobom uvek ima zid.` });
      const wall = i >= 4 ? d[i - 4] : 0, old = d[i] >= d[i - 2] - wall, cut = old && i >= 3 ? d[i - 3] : 0;
      let limit = d[i - 1] - cut;
      f.push({ upto: i, limit, st: { [i]: "active", [i - 1]: "compare" }, note: `limit = ${cut ? `${d[i - 1]} − ${cut} = ` : ""}${limit}`, hl: old ? ["limit -= if i >= 3 { d[i - 3] } else { 0 };"] : ["let mut limit = d[i - 1];"],
        say: old ? cut ? `Koliko je daleko zid? Deonica ${i} je stala iznad starijeg kruga: ${d[i]} ≥ ${d[i - 2]} − ${wall}. Zato zid nije tek na ${d[i - 1]}, nego je bliži za ${cut}: na <b>${limit}</b> (isprekidana crta).` : `Zid je na ${limit}, koliko je duga deonica ${i - 1}. Starijeg kruga nema, pa nema šta da ga primakne.`
          : `Koliko je daleko zid? Deonica ${i} je kratka: ${d[i]} &lt; ${d[i - 2]}${wall ? ` − ${wall}` : ""}, pa nije stigla ni do starijeg kruga. Slobodan prostor je ceo, <b>${limit}</b>, koliko je duga deonica ${i - 1}.` });
      for (i++; i < n && d[i] < limit; i++) {
        const next = d[i - 1];
        f.push({ upto: i, limit: next, st: { [i]: "active", [i - 1]: "compare" }, note: `${d[i]} < ${limit}, novi limit = ${next}`, hl: [SHRINK], say: `Deonica ${i} je ${d[i]}, a zid je bio na ${limit}: stala je pre njega. Za sledeću je zid deonica ${i - 2}, udaljena ${next}, koliko je duga deonica ${i - 1}.` });
        limit = next;
      }
      if (i < n) {
        const h = firstHit(d);
        f.push({ upto: i, st: { [i]: "active", [h.j]: "found" }, at: h.at, note: `${d[i]} ≥ ${limit}: dodir`, answer: true, hl: [SHRINK], say: `Deonica ${i} je ${d[i]}, a zid je na ${limit}. ${d[i] === limit ? "Stigla je tačno do njega, a i to je dodir." : "Prolazi kroz njega."} Petlja stane pre kraja niza, i odgovor je ${code("true")}.` });
      } else f.push({ upto: n - 1, st: all(n, "found"), note: NO, answer: false, hl: [SHRINK], say: `Niz je pročitan do kraja, i svaka deonica je stala pre svog zida. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: picture,
    article: [
      ["Ideja", `
        <p>Put bez dodira se prvo širi, pa skuplja. Umesto da se to znanje pri svakoj deonici iznova pogađa iz šest poslednjih dužina, kod ga upiše u svoj oblik: dve petlje, jedna za drugom.</p>`],
      ["Zašto širenje ne treba proveravati", `
        <p>Kad je svaka deonica duža od prethodne uporedne, ona završava izvan svega dotad nacrtanog. Sledeća zato ide celom dužinom spoljašnjom stranom. Koliko god da je duga, ne može ništa da dodirne.</p>`],
      ["Zašto posle preloma nema povratka", `
        <p>Prva deonica koja nije duža od prethodne uporedne ostaje u njenoj senci. Sledeća skreće unutra, u prostor koji je sa svih strana ograđen tragom. Iz njega se ne izlazi bez dodira. Svaka naredna deonica taj prostor podeli i ostane u manjem delu.</p>
        <p>U tom prostoru je zid ispred nove deonice uvek ona tri mesta ranije, a do njega je tačno onoliko koliko je duga deonica dva mesta ranije. Otuda ${code("limit = d[i - 1]")} za sledeći korak.</p>`],
      ["Prelom, jedino teško mesto", `
        <p>Samo za prvu deonicu posle preloma zid može da bude bliži. Unutar poslednjeg kruga je još ceo prethodni. Ako je prelomna deonica dovoljno duga da stane iznad njega, sledeća udara u njega, a ne u daleku stranu.</p>
        <ul><li>Stala je iznad starijeg kruga kad je ${code("d[i] >= d[i - 2] - d[i - 4]")}.</li>
        <li>On je tada bliži za ${code("d[i - 3]")}, pa je zid na ${code("d[i - 1] - d[i - 3]")}.</li>
        <li>Pre početka puta nema ničega, i ti članovi su 0. Polazna tačka se tada ponaša kao krug veličine nula: ${code("[1, 1, 1, 1]")} je dotakne.</li></ul>
        <p>U početnom primeru je baš taj slučaj: zid je na 5 − 3 = 2, a ne na 5. Bez oduzimanja bi deonica dužine 3 prošla kao dobra.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka deonica se pročita u tačno jednoj petlji i uporedi jednom. <b>Memorija, O(1)</b>: mesto u nizu i jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Obe petlje dele isto ${code("i")}, pa je običan ${code("while")} jasniji od dva iteratora koji bi morali da se nadovežu.</li>
        <li>Za jednu ili dve deonice je ${code("i = 2")} već na kraju niza ili iza njega, pa se vraća ${code("false")} bez ijednog čitanja.</li>
        <li>Poslednji red je ${code("i < n")}: ako je petlja stala pre kraja, stala je zbog dodira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 335, title: "Self Crossing", difficulty: "Teško", url: "https://leetcode.com/problems/self-crossing/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: rešenje važi samo za put koji uvek skreće na istu stranu za 90 stepeni; za pravi izlomljen put (putanja mašine, obris oblasti) treba opšta provera preseka duži iz biblioteke za geometriju",
      summary: "Put koji posle svake deonice skreće ulevo: da li negde dodirne sopstveni trag.",
      topics: ["Array", "Intervals", "Math"],
      techniques: ["Brute force", "Simulation"],
      structures: ["Array", "Vec"],
      rust: ["any and all", "i64::from", "match", "Slice"],
    },
    input: {
      fields: [{ id: "d", label: "dužine deonica", size: 32 }],
      presets: [
        { label: "Udari u stariji krug", values: { d: "1, 2, 3, 4, 5, 3, 3" } },
        { label: "LeetCode 1", values: { d: "2, 1, 1, 2" } },
        { label: "LeetCode 2: samo se širi", values: { d: "1, 2, 3, 4" } },
        { label: "LeetCode 3", values: { d: "1, 1, 1, 2, 1" } },
        { label: "Nalegne na početak", values: { d: "1, 1, 2, 1, 1" } },
        { label: "Samo se skuplja", values: { d: "6, 7, 5, 6, 4, 5, 3, 4, 2" } },
        { label: "Širi se, pa stane u unutrašnjosti", values: { d: "1, 2, 3, 4, 5, 1, 4" } },
      ],
      parse(q) {
        const items = q.d.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`dužine: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s < 1 || +s > MAX_D)) throw new Error(`dužine: za prikaz su od 1 do ${MAX_D}.`);
        return { d: items.map(Number) };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 1 + pick(MAX_N), grow = pick(8), d = [];
        for (let i = 0; i < n; i++) d.push(i < 2 ? 1 + pick(grow > 2 ? 3 : MAX_D) : i < grow ? Math.min(MAX_D, d[i - 2] + 1 + pick(2)) : Math.max(1, Math.min(MAX_D, d[i - 2] - pick(3) + (pick(6) ? 0 : 1))));
        return { d };
      },
      /** Nezavisno od scena: hod tačku po tačku, i skup svih posećenih. */
      valid({ d }, ans) {
        let x = 0, y = 0, touched = false;
        const seen = new Set(["0,0"]);
        d.forEach((v, i) => { for (let k = 0; k < v; k++) { x += [0, -1, 0, 1][i % 4]; y += [1, 0, -1, 0][i % 4]; if (seen.has(`${x},${y}`)) touched = true; seen.add(`${x},${y}`); } });
        return ans === touched;
      },
    },
    scenes: [task, pairs, shapes, phases],
    compare: {
      nLabel: "broj deonica",
      layouts: [["grow", "stalno se širi"], ["shrink", "stalno se skuplja"], ["random", "slučajne dužine"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji put. Na prva dva oblika dodira nema, pa se čita ceo niz. Kod slučajnih dužina dodir je posle nekoliko deonica. „Svaka sa svakom“ za 100.000 deonica nije merena, a slučajne dužine su merene do 10.000.",
      verdictTitle: "Izabrano: dve faze",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, g = at("grow", N), s = at("shrink", N), p = at("shrink", 10000), names = { every_pair: "svaka sa svakom", three_shapes: "tri oblika" }, kinds = { grow: "širenje", shrink: "skupljanje", random: "slučajne dužine" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.two_phases * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.two_phases)}`)));
        return `<p>O(n) vremena i O(1) memorije, uz jedno poređenje po deonici. Za ${num(N)} deonica mu treba ${t(g.two_phases)} kad se put širi i ${t(s.two_phases)} kad se skuplja.</p>
        <ul><li><b>Zašto ne tri oblika:</b> ista složenost, ali za svaku deonicu ispituje više uslova. Na ${num(N)} deonica je to ${x(g.three_shapes, g.two_phases)} puta sporije pri širenju i ${x(s.three_shapes, s.two_phases)} puta pri skupljanju.</li>
        <li><b>Zašto ne svaka sa svakom:</b> za 10.000 deonica traje ${t(p.every_pair)}, a izabrano ${t(p.two_phases)}.</li>
        <li><b>Koordinate, ali samo tri ranije deonice:</b> gruba sila koja gleda samo tri, četiri i pet mesta ranije je takođe linearna, a za ${num(N)} deonica traje ${t(g.last_three)} pri širenju. Računanje i poređenje koordinata košta više nego poređenje dužina.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zna o putu", `
          <table><thead><tr><th>rešenje</th><th>na šta se oslanja</th><th>poređenja po deonici</th></tr></thead><tbody>
          <tr><td>svaka sa svakom</td><td>ni na šta</td><td>do 4 · n</td></tr>
          <tr><td>tri oblika</td><td>prvi dodir je blizu</td><td>do 8</td></tr>
          <tr><td>dve faze</td><td>put se prvo širi, pa skuplja</td><td>1</td></tr></tbody></table>
          <p>Svaki red zna nešto više o obliku puta od prethodnog, i zato radi manje.</p>`],
        ["Kako su uslovi provereni", `
          <p>U ovakvom zadatku je lako napisati uslov koji izgleda dobro, a promaši jedan položaj. Testovi zato hodaju tačku po tačku i pamte sve posećene, za <b>sve</b> puteve do sedam deonica sa dužinama od 1 do 4. To je oko 22.000 puteva. Pored njih idu i dugački slučajni putevi koji se prvo šire, pa skupljaju.</p>`],
        ["Kada koje", `
          <ul><li><b>Uvek se skreće na istu stranu:</b> dve faze.</li>
          <li><b>Treba reći sa kojom deonicom:</b> tri oblika, jer svaki uslov imenuje svoju.</li>
          <li><b>Skretanja su proizvoljna:</b> svaka sa svakom, a za mnogo deonica pokretna linija.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup posećenih tačaka.</b> Najprostije, i koristi se u testovima. Ali put može da ima deset milijardi tačaka, pa ni vreme ni memorija nisu dovoljni.</li>
          <li><b>Gruba sila ograničena na tri ranije deonice.</b> Isto zapažanje kao kod tri oblika, samo sa koordinatama. Izmerena je uz ostala rešenja.</li>
          <li><b>Pokretna linija.</b> O(n log n) za bilo koji raspored deonica. Ovde je oblik puta poznat, pa se plaća nešto što nije potrebno.</li></ul>`],
      ],
    },
  });
})();
