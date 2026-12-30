// Guess Number Higher or Lower: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Na LeetCode-u funkciju `guess` daje sajt; ovde stiže kao zatvorenje.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const calls = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 20;

  // ---------- račun ----------
  /** Kao guess na sajtu: 0 pogodak, −1 zamišljeni je manji od pitanog, 1 veći je. */
  const reply = (pick, x) => Math.sign(pick - x);
  const show = (r) => String(r).replace("-", "−");
  const half = (lo, hi) => lo + Math.floor((hi - lo) / 2);
  /** Koliko poziva treba kad je zamišljen svaki broj po jednom: najviše i ukupno. */
  function tally(n, solve) { const all = range(n).map((i) => solve(n, i + 1)); return { most: Math.max(...all), sum: all.reduce((a, b) => a + b, 0) }; }
  const callsHalf = (n, pick) => { let lo = 1, hi = n, k = 0; while (lo < hi) { const m = half(lo, hi), r = reply(pick, m); k++; if (!r) break; if (r < 0) hi = m - 1; else lo = m + 1; } return k; };
  const callsThird = (n, pick) => { let lo = 1, hi = n, k = 0; while (lo < hi) { const t = Math.floor((hi - lo) / 3), a = lo + t, b = hi - t; k++; let r = reply(pick, a); if (!r) break; if (r < 0) { hi = a - 1; continue; } lo = a + 1; k++; r = reply(pick, b); if (!r) break; if (r < 0) hi = b - 1; else lo = b + 1; } return k; };

  // ---------- crtanje ----------
  const P = 36, C = 33, Y = 72, H = 280;
  const X = (v, n) => (W - n * P) / 2 + (v - 1) * P + 1;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /**
   * Brojevi u redu. Ispod pitanog broja stoji ono što je guess vratio; f.lo i f.hi su krajevi opsega u
   * kom je zamišljeni broj, a prigušeno je sve što je isključeno.
   */
  function draw(f, { n, pick }) {
    const m = [label("cn", 24, 28, f.count == null ? `opseg: od 1 do ${n}` : `poziva guess: ${f.count}`, { size: 15 })];
    for (const v of range(n).map((i) => i + 1)) {
      const out = f.lo != null && (v < f.lo || v > f.hi);
      const state = f.done && v === pick ? "found" : v === f.now ? (f.hit ? "found" : "active") : f.marks?.includes(v) ? "compare" : out || f.done ? "dim" : "idle";
      m.push(mark.cell("v" + v, X(v, n), Y, C, C, v, { size: 15, state, sub: f.asked?.includes(v) ? show(reply(pick, v)) : "" }));
    }
    if (f.lo != null && f.lo <= f.hi && !f.done && !f.hit) {
      m.push(mark.cell("span", X(f.lo, n), 142, (f.hi - f.lo) * P + C, 10, "", { state: "active" }));
      m.push(center("sp", 180, f.lo === f.hi ? `ostaje samo ${f.lo}` : `zamišljeni broj je između ${f.lo} i ${f.hi}`, { size: 16 }));
    }
    if (f.text) m.push(center("tx", 216, f.text, { size: 17 }));
    if (f.small) m.push(label("sm", W / 2, 248, f.small, { anchor: "middle" }));
    return m;
  }
  const session = (pick) => { const s = { asked: [], ask: (v) => { s.asked = [...s.asked, v]; return reply(pick, v); }, shot: (o) => ({ asked: s.asked, count: s.asked.length, ...o }) }; return s; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri moguća odgovora, i smer koji se lako pobrka", height: H,
    lead: "Zamišljen je broj od 1 do n. Funkcija <code>guess(x)</code> kaže da li je x pogodak, a ako nije, da li je zamišljeni broj manji ili veći. Nađi ga, uz što manje poziva.",
    frames({ n, pick }) {
      const f = [], m = half(1, n), r = reply(pick, m);
      f.push({ say: `Zamišljen je jedan od ${n} ${plural(n, "broja", "broja", "brojeva")}, i svaki je moguć.` });
      f.push({ asked: [m], now: m, hit: !r, lo: r > 0 ? m + 1 : 1, hi: r < 0 ? m - 1 : n, text: `guess(${m}) = ${show(r)}`, say: `${r ? `<b>Ključ:</b> jedan odgovor isključi ceo jedan kraj. ${r > 0 ? `Za pitanje ${m} se vraća 1: zamišljeni broj je veći, pa ispadaju ${m} i svi pre njega.` : `Za pitanje ${m} se vraća −1: zamišljeni broj je manji, pa ispadaju ${m} i svi posle njega.`}` : `Za pitanje ${m} se vraća 0. To je pogodak iz prvog puta.`}` });
      f.push({ panel: "smer", say: "<b>Prva zamka je smer.</b> Odgovor govori o <b>zamišljenom</b> broju, a ne o pitanom. Vrednost −1 znači „zamišljeni je manji“, dakle pitano je previše. Ko je pročita kao „pitano je premalo“, ide na pogrešnu stranu i broj ispadne iz opsega." });
      f.push({ panel: "zbir", say: "<b>Druga zamka je sredina.</b> n sme da bude 2.147.483.647, najveći broj u 32 bita. Ako je zamišljeni broj u gornjoj polovini, već u drugom krugu zbir low + high ne staje i postane negativan. Razlika high − low uvek staje." });
      f.push({ done: true, answer: pick, asked: [pick], text: `zamišljen je ${pick}`, small: n > 1 ? `najviše poziva: redom ${n - 1}, polovljenjem ${tally(n, callsHalf).most}` : "za jedan jedini broj ne treba nijedan poziv", say: `Odgovor je <b>${pick}</b>. Rešenja koja slede se razlikuju po tome koje brojeve pitaju.` });
      return f;
    },
    draw(f, input) {
      if (f.panel === "smer") {
        const rows = [["guess(x)", "šta znači", "gde se traži dalje"], ["−1", "zamišljeni < x", "levo: high = x − 1"], ["1", "zamišljeni > x", "desno: low = x + 1"], ["0", "zamišljeni = x", "gotovo"]];
        return rows.flatMap((r, i) => [mark.cell("a" + i, 90, 40 + i * 52, 110, 42, r[0], { size: i ? 18 : 14, state: i ? "active" : "dim" }), mark.cell("b" + i, 212, 40 + i * 52, 200, 42, r[1], { size: i ? 16 : 14, state: i ? "idle" : "dim" }), mark.cell("c" + i, 424, 40 + i * 52, 246, 42, r[2], { size: i ? 16 : 14, state: i ? (i === 3 ? "found" : "compare") : "dim" })]);
      }
      if (f.panel === "zbir") {
        const rows = [["low", "1.073.741.825"], ["high", "2.147.483.647"], ["low + high", "3.221.225.472"], ["najviše što staje u i32", "2.147.483.647"]];
        return [...rows.flatMap(([a, b], i) => [label("ta" + i, 360, 50 + i * 30, a, { anchor: "end", size: 15 }), mark.text("tb" + i, 560, 50 + i * 30, b, { anchor: "end", cls: "strong", size: 17 })]),
          mark.cell("w", 90, 180, 280, 44, "−536.870.912", { size: 18, state: "compare" }), mark.cell("g", 390, 180, 280, 44, "1.610.612.736", { size: 18, state: "found" }),
          label("wl", 230, 248, "(low + high) / 2, u 32 bita", { anchor: "middle" }), label("gl", 530, 248, "low + (high − low) / 2", { anchor: "middle" })];
      }
      return draw(f, input);
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Igra je poznata: neko zamisli broj, a na svaki pokušaj kaže „manje“, „više“ ili „tačno“. Za n = 10 i zamišljen broj 6 odgovor je 6. Rešenje broj ne vidi; o njemu saznaje samo preko poziva ${code("guess")}.</p>`],
      ["Smer odgovora", `
        <p>Vrednosti su −1, 1 i 0. Znak je isti kao kod razlike <b>zamišljeni − pitani</b>:</p>
        <ul><li>−1: zamišljeni broj je manji od pitanog, traži se levo;</li>
        <li>1: zamišljeni broj je veći od pitanog, traži se desno;</li>
        <li>0: pogodak.</li></ul>
        <p>Zabuna nastaje jer se rečenica „moj broj je veći“ može razumeti na dva načina, zavisno od toga čiji je „moj“. Zato je sigurnije proveriti na primeru: ako je zamišljen 6, ${code("guess(5)")} mora da vrati 1. Sa okrenutim smerom rešenje ne javlja grešku. Petlja se završi i vrati broj koji nije zamišljen.</p>`],
      ["Sredina bez prekoračenja", `
        <p>Za najveće n je prva sredina 1.073.741.824. Ako je zamišljeni broj veći, <code>low</code> postaje 1.073.741.825, i zbir sa <code>high</code> prelazi 32 bita. U Rustu takav zbir u razvojnoj verziji prekine program, a u optimizovanoj postane negativan, pa se pita za broj kojeg nema u opsegu. Isto je pokazano i u zadatku <a href="../leetcode_0278_first_bad_version/index.html#zadatak">First Bad Version</a>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>1 ≤ zamišljeni broj ≤ n ≤ 2<sup>31</sup> − 1.</li>
        <li>Broj postoji i ne menja se tokom igre. Zato poslednji preostali kandidat ne mora ni da se pita.</li></ul>`],
      ["Potpis u Rustu", `
        <p>Na LeetCode-u ${code("guess")} daje sajt, a rešenje je <code>unsafe fn guessNumber(n: i32) -&gt; i32</code> koje poziva <code>guess(x)</code>. Reč ${code("unsafe")} je tu samo zato što je funkcija spoljna; ništa drugo u rešenju nije nebezbedno. Ovde ${code("guess")} stiže kao ${concept("impl-fn", "zatvorenje")}, da rešenje može da se testira:</p>
        <pre>pub fn guess_number(
    n: i32,
    guess: impl Fn(i32) -&gt; i32,
) -&gt; i32</pre>
        <p>Za slanje treba izbaciti drugi parametar i uzeti ime i potpis sa sajta. Telo ostaje isto.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", technique: ["Brute force"], title: "Broj po broj, do pogotka", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Pita se 1, pa 2, i tako redom. Od tri moguća odgovora se koristi samo jedan: pogodak ili ne.",
    pro: "Smer ne može da se pobrka, jer se ne koristi; za zamišljen broj blizu jedinice nema bržeg", con: "Za najveće n ume da zatraži više od dve milijarde poziva",
    why: [["Prednost", "Ispravno i kad se zna samo da li je pogođeno, bez „manje“ i „više“."], ["Mana", "Svaki odgovor isključi samo jedan broj, iako bi mogao ceo jedan kraj."]],
    frames({ n, pick }) {
      const s = session(pick), f = [s.shot({ lo: 1, hi: n, hl: ["for number in 1..n {"], say: `Kreće se od 1.${n > 1 ? ` Za ${n} ne treba ni pitati: ako nije nijedan pre njega, mora da bude on.` : " Jedini mogući broj je ujedno i poslednji, pa petlja nema šta da pita."}` })];
      for (let v = 1; v < n; v++) {
        const r = s.ask(v);
        f.push(s.shot({ now: v, hit: !r, lo: v + 1, hi: n, text: `guess(${v}) = ${show(r)}`, hl: r ? ["if guess(number) == 0 {"] : ["return number;"], say: r ? (v === 1 ? "Vraća se 1: zamišljeni broj je veći. Ovo rešenje iz toga uzima samo „nije pogodak“." : v === 2 ? "Opet je zamišljeni veći. Kad se ide odozdo, drugačije i ne može, pa odgovor ne donosi ništa novo." : `${v} nije.`) : `Vraća se 0: ${v} je zamišljeni broj.` }));
        if (!r) break;
      }
      const k = s.asked.length, t = tally(n, callsHalf).most;
      f.push(s.shot({ done: true, answer: pick, text: `zamišljen je ${pick}`, hl: [pick === n ? "    n" : "return number;"], say: `Odgovor je <b>${pick}</b>, posle ${calls(k)}.${n > 3 ? ` Polovljenju za ovoliki opseg nikad ne treba više od ${t}.` : ""}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Najprostiji mogući postupak, i mera za ostale. Broj poziva jednak je zamišljenom broju, pa zavisi samo od njega, a ne od veličine opsega.</p>`],
      ["Zašto je tačno", `
        <p>Svaki broj pre n se pita tačno jednom, i petlja staje na prvom pogotku. Ako pogotka nema ni kod jednog, ostaje n, jer zadatak garantuje da broj postoji.</p>`],
      ["Šta se baca", `
        <p>Odgovor ima tri moguće vrednosti, a koriste se dve. Kad se pita od najmanjeg naviše, „zamišljeni je veći“ se unapred zna, pa treća vrednost, −1, nikad i ne stigne. Tek pitanje iz sredine dobije odgovor koji nešto govori.</p>`],
      ["Kad je ipak dobro", `
        <p>Kad je zamišljen jedan od prvih nekoliko brojeva u velikom opsegu. Polovljenje tada kreće od sredine, daleko od njega. U merenju je to raspored „jedan od prvih osam“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše n − 1 poziva, u proseku oko n / 2. Za najveće n je to u proseku oko milijardu poziva. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1..n</code> ne uključuje n. Time se štedi jedan poziv, a petlja nema brojač koji bi mogao da pređe najveći <code>i32</code>.</li></ul>`],
    ],
  };

  // ---------- 2. polovljenje ----------
  const halving = {
    id: "polovljenje", tab: "2. Polovljenje", name: "Polovljenje", file: "binary_search", best: true, technique: ["Binary search"], title: "Pitaj sredinu, i zadrži jednu polovinu", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Pamti se opseg u kom je zamišljeni broj. Pita se sredina: pogodak završava posao, a svaki drugi odgovor odbaci sredinu i celu jednu polovinu.",
    pro: "Najviše 30 poziva za najveće dozvoljeno n, i dokazivo manje ne može", con: "Kad je zamišljen jedan od prvih nekoliko brojeva, prolaz redom stigne do njega sa manje poziva",
    why: [["Zašto je izabrano", "Najmanji broj poziva u najgorem slučaju, a i u proseku manji nego kod tri dela."], ["Ključ", "Sredina je već pitana, pa ispada iz opsega u oba smera: middle − 1 ili middle + 1."]],
    frames({ n, pick }) {
      const s = session(pick), f = []; let lo = 1, hi = n, left = false, right = false, hit = false;
      f.push(s.shot({ lo, hi, hl: ["let (mut low, mut high) = (1, n);"], say: `Zamišljeni broj je negde od 1 do ${n}. Rečenica „broj je između low i high, sa oba kraja“ važiće posle svakog kruga.` }));
      while (lo < hi) {
        const mid = half(lo, hi), from = [lo, hi], r = s.ask(mid);
        const small = `sredina: ${from[0]} + (${from[1]} − ${from[0]}) / 2 = ${mid}`;
        if (!r) { hit = true; f.push(s.shot({ now: mid, hit, lo, hi, text: `guess(${mid}) = 0`, small, hl: ["let middle = low + (high - low) / 2;", "0 => return middle,"], say: `Sredina je ${mid}, i to je pogodak. Dalje nema šta da se traži.` })); break; }
        if (r < 0) hi = mid - 1; else lo = mid + 1;
        const rest = lo === hi ? `Ostaje samo ${lo}.` : `Ostaje ${lo}–${hi}.`;
        f.push(s.shot({ now: mid, lo, hi, text: `guess(${mid}) = ${show(r)}`, small, hl: ["let middle = low + (high - low) / 2;", r < 0 ? "-1 => high = middle - 1," : "_ => low = middle + 1,"], say: r < 0 ? `Vraća se −1: zamišljeni je <b>manji</b> od ${mid}.${left ? "" : " Pomera se gornja granica, i to ispod sredine, jer sredina sigurno nije odgovor."} ${rest}` : `Vraća se 1: zamišljeni je <b>veći</b> od ${mid}.${right ? "" : " Pomera se donja granica, i to iznad sredine."} ${rest}` }));
        if (r < 0) left = true; else right = true;
      }
      f.push(s.shot({ done: true, answer: pick, text: `zamišljen je ${pick}`, hl: [hit ? "0 => return middle," : "while low < high {"], say: `Odgovor je <b>${pick}</b>, posle ${calls(s.asked.length)}.${hit ? "" : n > 1 ? " Poslednji poziv je izostao: kad ostane jedan broj, on je sigurno zamišljen." : " Jedini broj je zamišljen i bez pitanja."}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} bez niza. U <a href="../leetcode_0035_search_insert/index.html#tri_ishoda">Search Insert Position</a> se sredina poredi sa traženim brojem, a ovde to poređenje obavlja ${code("guess")}. U <a href="../leetcode_0278_first_bad_version/index.html#polovljenje">First Bad Version</a> su odgovori samo dva, pa sredina mora da ostane u opsegu. Ovde treći odgovor, 0, to rešava: ako nije pogodak, sredina sme da ispadne.</p>`],
      ["Zašto je tačno", `
        <p>Na početku je broj između 1 i n. Kad je zamišljeni manji od sredine, on je najviše <code>middle - 1</code>, i to postaje novi kraj. Kad je veći, on je najmanje <code>middle + 1</code>. Opseg se u svakom krugu smanji bar za sredinu, pa petlja uvek stane, i broj nikad ne ispadne iz njega.</p>`],
      ["Zašto baš 30", `
        <p>Sa k poziva najviše 2<sup>k</sup> − 1 različitih brojeva može da bude pitano: prvi poziv pita jedan broj, drugi jedan od dva, treći jedan od četiri. Još 2<sup>k</sup> brojeva ostane kao jedini preostali kandidat, i ne moraju da se pitaju. Ukupno je to 2<sup>k + 1</sup> − 1. Za k = 30 je baš 2<sup>31</sup> − 1, dakle najveće dozvoljeno n.</p>
        <p>Isti račun važi za <b>svaki</b> postupak, ma kako birao brojeve. Zato u najgorem slučaju manje od 30 nije moguće.</p>`],
      ["Prekoračenje", `
        <p><code>high - low</code> nikad ne pređe n − 1, a <code>low</code> uvećan za polovinu te razlike nikad ne pređe <code>high</code>. Ni <code>middle - 1</code> i <code>middle + 1</code> nisu opasni. Sredina je uvek manja od <code>high</code>, pa <code>middle + 1</code> staje.</p>`],
      ["Donja granica se ne spušta ispod jedinice", `
        <p>Kad ostanu dva broja, sredina je manji od njih. Odgovor −1 bi tada dao <code>high</code> manji od <code>low</code>, ali on ne može da stigne: zamišljeni broj je u opsegu, pa nije manji od najmanjeg u njemu. Sa okrenutim smerom baš to pukne, i petlja izađe sa pogrešnim brojem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše ⌊log₂ n⌋ poziva. Za 1.000 brojeva 9, za milion 19, za najveće n 30. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("match", "match")} nad celim brojem traži da svaka vrednost bude pokrivena. <code>-1</code> i <code>0</code> su navedeni, a <code>_</code> hvata sve ostalo, u praksi samo 1.</li>
        <li>Grane ne vraćaju istu stvar: jedna izlazi iz funkcije, a dve menjaju promenljivu. To je dozvoljeno, jer <code>return</code> nema vrednost koja bi smetala.</li></ul>`],
    ],
  };

  // ---------- 3. tri dela ----------
  const thirds = {
    id: "tri_dela", tab: "3. Tri dela", name: "Tri dela", file: "three_parts", technique: ["Divide and conquer"], title: "Dve tačke u krugu: manje krugova, više poziva", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Opseg se deli na tri dela, pa posle kruga ostane trećina umesto polovine. Zvuči brže, ali jedan krug ume da košta dva poziva, a dva poziva polovljenja ostave samo četvrtinu.",
    pro: "Manje krugova; korisno kad se dva pitanja mogu postaviti u isto vreme", con: "Do 38 poziva za najveće n, prema 30 kod polovljenja; i u proseku ih je više",
    why: [["Zašto nije izabrano", "Broje se pozivi, a ne krugovi. Dva poziva ovde ostave trećinu, a kod polovljenja četvrtinu."], ["Kad ima smisla", "Kad više pitanja može da se postavi odjednom, pa je važan broj krugova."]],
    frames({ n, pick }) {
      const s = session(pick), f = []; let lo = 1, hi = n, hit = false, round = 0, saved = false;
      f.push(s.shot({ lo, hi, hl: ["let (mut low, mut high) = (1, n);"], say: `Isti opseg i ista rečenica kao kod polovljenja. Razlika je u tome koliko se puta pita u jednom krugu.` }));
      while (lo < hi) {
        round++;
        const t = Math.floor((hi - lo) / 3), a = lo + t, b = hi - t, small = `krug ${round}: tačke ${a} i ${b}`;
        let r = s.ask(a);
        if (!r) { hit = "first"; f.push(s.shot({ now: a, marks: [b], hit, lo, hi, text: `guess(${a}) = 0`, small, hl: ["0 => return first,"], say: `Prva tačka je ${a}, i to je pogodak.` })); break; }
        if (r < 0) {
          hi = a - 1;
          f.push(s.shot({ now: a, marks: [b], lo, hi, text: `guess(${a}) = −1`, small, hl: ["high = first - 1;"], say: `Zamišljeni je manji od ${a}, dakle u levoj trećini.${saved ? "" : ` Tačka ${b} se i ne pita. Ovo je povoljan ishod: trećina za jedan poziv.`} ${lo === hi ? `Ostaje samo ${lo}.` : `Ostaje ${lo}–${hi}.`}` }));
          saved = true; continue;
        }
        lo = a + 1;
        f.push(s.shot({ now: a, marks: b > a ? [b] : [], lo, hi, text: `guess(${a}) = 1`, small, hl: ["_ => low = first + 1,"], say: `Zamišljeni je veći od ${a}. ${round === 1 ? `Isključena je samo trećina, pa mora da se pita i druga tačka, ${b}. Polovljenje bi istim pozivom isključilo pola.` : `Pita se i ${b}.`}` }));
        r = s.ask(b);
        if (!r) { hit = "second"; f.push(s.shot({ now: b, hit, lo, hi, text: `guess(${b}) = 0`, small, hl: ["0 => return second,"], say: `Druga tačka, ${b}, je pogodak.` })); break; }
        if (r < 0) hi = b - 1; else lo = b + 1;
        f.push(s.shot({ now: b, lo, hi, text: `guess(${b}) = ${show(r)}`, small, hl: [r < 0 ? "-1 => high = second - 1," : "_ => low = second + 1,"], say: `Zamišljeni je ${r < 0 ? "manji" : "veći"} od ${b}, pa ostaje ${lo === hi ? `samo ${lo}` : `${lo}–${hi}`}. ${round === 1 ? "Krug je potrošio dva poziva i ostavio trećinu." : "Opet dva poziva u krugu."}` }));
      }
      const A = tally(n, callsHalf), B = tally(n, callsThird), k = s.asked.length, h = callsHalf(n, pick);
      f.push(s.shot({ done: true, answer: pick, text: `zamišljen je ${pick}`, small: `kad se zamisli svaki broj po jednom: tri dela ${B.sum} poziva, polovljenje ${A.sum}`, hl: [hit ? `0 => return ${hit},` : "while low < high {"], say: `Odgovor je <b>${pick}</b>, posle ${calls(k)}. Polovljenju za isti broj ${plural(h, "treba", "treba", "treba")} ${h}.${k < h ? " Ovog puta su tri dela imala sreće, jer je tačka pala blizu broja." : ""}${n > 3 ? ` U najgorem slučaju za ovaj opseg je ${B.most} prema ${A.most}.` : ""}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Ako je dobro prepoloviti, možda je još bolje deliti na tri. Krugova je tada log₃ n, a to je oko 37 % manje nego log₂ n. Greška je u jedinici mere: u krugu se više ne pita jednom.</p>`],
      ["Zašto je tačno", `
        <p>Obe tačke su u opsegu, i svaki odgovor isključi samo ono što nije moguće. Ako je zamišljeni manji od prve, ostaje levi deo. Ako je veći od prve, a manji od druge, ostaje sredina. Inače ostaje desni deo.</p>`],
      ["Račun: šta se dobije za dva poziva", `
        <table><thead><tr><th>dva poziva</th><th>od opsega ostane</th></tr></thead><tbody>
        <tr><td>dva puta polovljenje</td><td>četvrtina</td></tr>
        <tr><td>jedan krug sa tri dela</td><td>trećina</td></tr></tbody></table>
        <p>Pitati dve tačke zaredom isto je što i polovljenje sa lošije izabranim brojevima: prvo pitanje je na trećini umesto na sredini, a drugo na sredini onoga što je ostalo.</p>`],
      ["Najgori slučaj", `
        <p>Najviše oko 2 · log₃ n ≈ 1,26 · log₂ n poziva. Za 1.000 brojeva 12 prema 9, za milion 24 prema 19, a za najveće n 38 prema 30.</p>`],
      ["Prosek", `
        <p>Kad broj padne u levu trećinu, druga tačka se ne pita. Krug zato u proseku košta 5/3 poziva, a ne 2. Kad je svaki broj jednako verovatan, to je za milion brojeva oko 5 % više poziva nego kod polovljenja: 19,4 prema 18,5. Uobičajen zapis koji uvek pita obe tačke, pa tek onda gleda odgovore, gubi i ovu uštedu.</p>`],
      ["Kad je više tačaka ipak bolje", `
        <p>Kad pitanja mogu da idu uporedo. Ako dva čoveka istovremeno provere dve tačke, krug traje koliko jedno pitanje, a ostavi trećinu umesto polovine. Tada se broje krugovi. Iz sličnog razloga B-stablo ima stotine ključeva u čvoru: skupo je pročitati blok, a poređenja unutar bloka su skoro besplatna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, <b>memorija, O(1)</b>. Osnova logaritma u ovom zapisu nestaje, jer menja samo stalni činilac. Zato O-zapis ne vidi razliku između ova dva rešenja, a broj poziva je vidi.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 374, title: "Guess Number Higher or Lower", difficulty: "Lako", url: "https://leetcode.com/problems/guess-number-higher-or-lower/",
    meta: {
      date: "2026-12-30",
      card: "prva-promena-odgovora",
      summary: "Nađi zamišljen broj uz odgovore „manji“, „veći“ i „tačno“; zašto je polovljenje bolje od deljenja na tri dela.",
      topics: ["Binary search"],
      techniques: ["Binary search", "Brute force", "Divide and conquer"],
      structures: ["Array"],
      rust: ["impl Fn", "match"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }, { id: "pick", label: "zamišljeni broj", size: 4 }],
      presets: [
        { label: "Dvadeset brojeva", values: { n: "20", pick: "18" } },
        { label: "LeetCode 1", values: { n: "10", pick: "6" } },
        { label: "LeetCode 2: jedan broj", values: { n: "1", pick: "1" } },
        { label: "LeetCode 3", values: { n: "2", pick: "1" } },
        { label: "Tri dela imaju sreće", values: { n: "20", pick: "7" } },
        { label: "Zamišljen je najveći", values: { n: "16", pick: "16" } },
      ],
      parse(v) {
        const [n, pick] = [v.n, v.pick].map((t) => (/^\s*\d+\s*$/.test(t) ? Number(t) : NaN));
        if (!(n >= 1 && n <= MAX_N)) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}.`);
        if (!(pick >= 1 && pick <= n)) throw new Error("zamišljeni broj: ceo broj od 1 do n.");
        return { n, pick };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * MAX_N); return { n, pick: 1 + Math.floor(rnd() * n) }; },
      valid: ({ n, pick }, ans) => ans === pick && ans >= 1 && ans <= n,
    },
    scenes: [task, linear, halving, thirds],
    compare: {
      nLabel: "najveći mogući broj",
      layouts: [["anywhere", "bilo koji broj"], ["early", "jedan od prvih osam"], ["costly", "skup poziv"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv ima drugi zamišljen broj. U prva dva rasporeda je <code>guess</code> jedno poređenje, a u trećem namerno traje mnogo duže. Prolaz redom nije meren za opsege preko 100.000, odnosno 1.000 kad je poziv skup.",
      verdictTitle: "Izabrano: polovljenje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), d1 = (v) => num(Math.round(v * 10) / 10), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const M = 1e6, a = at("anywhere", M), e = at("early", M), c = at("costly", M), k = at("anywhere", 1000), kc = at("costly", 1000), names = { linear_scan: "redom", three_parts: "tri dela" }, kinds = { anywhere: "bilo koji broj", costly: "skup poziv" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.binary_search * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.binary_search)}`)));
        const pc = (p, q) => num(Math.round((p / q - 1) * 1000) / 10);
        const row = (s, name) => `<tr><td>${name}</td><td>${d1(k["calls_" + s])}</td><td>${a["calls_" + s] == null ? "nije mereno" : d1(a["calls_" + s])}</td><td>${d1(e["calls_" + s])}</td></tr>`;
        return `<p>Prosečan broj poziva, prema tome koji je broj zamišljen:</p>
        <table><thead><tr><th>rešenje</th><th>do 1.000, bilo koji</th><th>do milion, bilo koji</th><th>do milion, jedan od prvih osam</th></tr></thead><tbody>${row("linear_scan", "redom")}${row("binary_search", "polovljenje")}${row("three_parts", "tri dela")}</tbody></table>
        <ul><li><b>Zašto ne redom:</b> za opseg do 1.000 je sa skupim pozivom ${x(kc.linear_scan, kc.binary_search)} puta sporije, i razlika raste sa opsegom.</li>
        <li><b>Zašto ne tri dela:</b> za milion brojeva postavi u proseku ${pc(a.calls_three_parts, a.calls_binary_search)} % više pitanja, a u najgorem slučaju 24 umesto 19. Sa skupim pozivom traje ${d1(c.three_parts / 1e3)} µs prema ${d1(c.binary_search / 1e3)} µs. Kad je poziv samo jedno poređenje, vremena su bliska, ${d1(a.three_parts)} ns prema ${d1(a.binary_search)} ns, i u ponovljenim merenjima je brže čas jedno, čas drugo. Zato odlučuje broj poziva, koji ne zavisi od računara.</li>
        <li><b>Gde izabrano gubi:</b> kad je zamišljen jedan od prvih osam brojeva. Za opseg do milion tada traje ${t(e.binary_search)}, prema ${t(e.linear_scan)} redom i ${t(e.three_parts)} sa tri dela. Prva tačka je kod tri dela bliža početku, pa levi kraj stigne brže. ${loses.length ? `Gubi i ovde: ${loses.join("; ")}.` : "Kad je svaki broj jednako verovatan, ne gubi ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Najviše poziva, prema veličini opsega", `
          <table><thead><tr><th>opseg</th><th>redom</th><th>polovljenje</th><th>tri dela</th></tr></thead><tbody>
          <tr><td>20</td><td>19</td><td>4</td><td>6</td></tr>
          <tr><td>1.000</td><td>999</td><td>9</td><td>12</td></tr>
          <tr><td>1.000.000</td><td>999.999</td><td>19</td><td>24</td></tr>
          <tr><td>2.147.483.647</td><td>2.147.483.646</td><td>30</td><td>38</td></tr></tbody></table>
          <p>Sve su to brojevi poziva, a ne krugova. Tri dela za 1.000 brojeva imaju manje krugova, ali više pitanja.</p>`],
        ["Zašto se broje pozivi", `
          <p>Sabiranje i deljenje u petlji traju nanosekunde. Poziv ume da bude upit bazi, test koji traje minutima ili pitanje čoveku. Tada je broj poziva jedina cena koja se vidi. U merenju to pokazuje raspored „skup poziv“: vreme prati broj poziva skoro tačno.</p>`],
        ["Kad pitanja ne koštaju isto", `
          <p>Ovde je svako pitanje jednako skupo, i zato je sredina najbolja. Čim promašaj sa većim brojem košta više, sredina to više nije. Baš to je sledeći zadatak: <a href="../leetcode_0375_guess_number_higher_or_lower_2/index.html#zadatak">Guess Number Higher or Lower II</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Polovljenje sa dva ishoda.</b> Pita se samo „da li je zamišljeni veći od sredine“, a pogodak se ne izdvaja. Ista složenost, ali petlja nikad ne stane ranije. Taj oblik je u zadatku <a href="../leetcode_0278_first_bad_version/index.html#polovljenje">First Bad Version</a>.</li>
          <li><b>Skokovi 1, 2, 4, 8.</b> Bolji su kad je broj verovatno mali. Radi ih isti zadatak, u sceni <a href="../leetcode_0278_first_bad_version/index.html#skokovi">Skokovi</a>.</li>
          <li><b>Četiri dela i više.</b> Sa m delova krug košta do m − 1 poziva, a ostavi 1/m opsega. Što je m veće, to je najgori slučaj lošiji.</li>
          <li><b>Rekurzija.</b> Isti koraci, uz okvir na stack-u za svaki krug.</li></ul>`],
      ],
    },
  });
})();
