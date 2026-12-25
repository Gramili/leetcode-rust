// Minimum Size Subarray Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  // ---------- račun ----------
  const MAX_N = 10;
  const sum = (a, from = 0, to = a.length) => a.slice(from, to).reduce((s, x) => s + x, 0);
  /** Za svaki početak prvi kraj (uključen) do kog je zbir dovoljan, ili null. */
  const ends = ({ a, target }) => a.map((_, s) => { for (let e = s, t = 0; e < a.length; e++) { t += a[e]; if (t >= target) return e; } return null; });
  /** Deo [from, to) kao zbir, npr. „6 + 2 + 7 = 15“. */
  const added = (a, from, to) => (to - from < 2 ? String(sum(a, from, to)) : `${a.slice(from, to).join(" + ")} = ${sum(a, from, to)}`);

  // ---------- crtanje ----------
  const CW = 60, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), y, CW - 4, 40, v, { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), y - 8, i, { anchor: "middle", size: 11 })]);
  const inside = (f, i, on = "active") => (f.from != null && i >= f.from && i < f.to ? on : "idle");
  /**
   * Zbir kao dužina: brojevi dela [from, to) stoje jedan do drugog, svaki širok koliko vredi,
   * a cilj je crta. Deo je dovoljan kad pređe crtu.
   */
  function scale(f, { a, target }, y) {
    const k = 660 / Math.max(target, sum(a)), x0 = 50, tx = x0 + target * k, total = f.from == null ? 0 : sum(a, f.from, f.to), ok = total >= target;
    let at = x0;
    const blocks = [];
    if (f.from != null) for (let i = f.from; i < f.to; i++) {
      const w = a[i] * k, wide = String(a[i]).length * 14 * 0.6 + 4 <= w - 2;
      blocks.push(mark.cell("b" + i, at, y, w - Math.min(2, w / 2), 30, wide ? a[i] : "", { size: 14, state: ok ? (f.done ? "found" : "active") : "compare" }));
      at += w;
    }
    const cy = Math.max(x0 + 30, Math.min(W - 60, tx));
    return [label("goal", cy, y - 18, `cilj ${target}`, { anchor: "middle" }), mark.link("g1", tx, y - 13, tx, y - 3, { state: "active" }), mark.link("g2", tx, y + 33, tx, y + 43, { state: "active" }),
      ...blocks, mark.text("total", x0, y + 62, f.from == null || f.to === f.from ? "deo je prazan, zbir 0" : `zbir ${total} ${ok ? "≥" : "<"} ${target}: ${ok ? `dovoljno, dužina ${f.to - f.from}` : "nije dovoljno"}`, { size: 15, cls: "strong" })];
  }
  const bestText = (y, b) => label("best", W - 50, y, b == null ? "najkraći do sada: nema" : `najkraći do sada: ${b}`, { anchor: "end" });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kraj nikad ne ide unazad", height: 400,
    lead: "Dat je niz pozitivnih brojeva i cilj. Koliko je dugačak najkraći neprekidan deo čiji je zbir <b>najmanje</b> toliki? Ako takvog nema, odgovor je 0.",
    frames({ a, target }) {
      const n = a.length, e = ends({ a, target }), f = [], one = Math.max(...a) >= target;
      const snap = (o) => f.push({ rows: 0, ...o });
      snap({ say: `Niz ima ${nums(n)}, a cilj je ${target}. Deo mora da bude neprekidan: brojevi se ne biraju, nego se bira samo odakle dokle.` });
      if (e[0] == null) snap({ from: 0, to: n, say: `Saberi sve: ${added(a, 0, n)}. Ni ceo niz nije dovoljan. Brojevi su pozitivni, pa je svaki kraći deo još manji, i dalje nema šta da se traži.` });
      else {
        snap({ rows: 1, from: 0, to: e[0] + 1, say: `Kreni od mesta 0 i dodaj dok ne bude dovoljno: ${added(a, 0, e[0] + 1)}. Traka ispod niza je taj deo, a broj u njoj dužina. Duži deo od istog početka ne treba gledati, jer se traži najkraći.` });
        if (n > 1) {
          const before = e[0] ? sum(a, 0, e[0]) : 0, less = e[0] ? sum(a, 1, e[0]) : 0;
          const why = e[0] === 0 ? `Prethodni deo je imao samo jedan broj, pa kraj svakako ide dalje.`
            : e[0] === 1 ? `Kraj ne može da bude ispred početka, pa je na mestu 1 ili dalje.`
              : `Može li kraj sada da bude ranije od mesta ${e[0]}? Ne može: do mesta ${e[0] - 1} je i sa brojem ${a[0]} bilo samo ${before}, a bez njega je ${less}.`;
          snap({ rows: 2, from: 1, to: (e[1] ?? n - 1) + 1, say: `Početak se pomeri na mesto 1. <b>${why}</b> ${e[1] == null ? "Ovog puta ni do kraja niza nije dovoljno." : `Dovoljno je tek do mesta ${e[1]}.`}` });
        }
        const miss = e.findIndex((x) => x == null);
        if (n > 2) snap({ rows: n, say: `Isto važi za svaki sledeći početak: kad se skine pozitivan broj, zbir samo opadne. Zato desni krajevi traka idu kao stepenice, samo udesno ili pravo naniže, nikad ulevo. ${miss > 0 ? `Od mesta ${miss} ni do kraja niza nije dovoljno, pa ni od jednog kasnijeg.` : ""}` });
      }
      const len = e.map((x, i) => (x == null ? Infinity : x - i + 1)), best = Math.min(...len), at = len.indexOf(best), ans = best === Infinity ? 0 : best;
      snap({ rows: n, done: true, from: ans ? at : null, to: ans ? at + best : null, pick: at, answer: ans, say: ans ? `Najkraća traka ima dužinu <b>${ans}</b>: ${added(a, at, at + best)}. ${one ? "Jedan broj je već dovoljan, pa kraće ne može." : `Zbir ne mora da bude tačno ${target}, dovoljno je da ga dostigne.`}` : `Takvog dela nema, pa je odgovor <b>0</b>. Nula ovde nije dužina, nego dogovor za „ne postoji“.` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length, e = ends(input), out = [...row(a, 50, (i) => inside(f, i, f.done ? "found" : "active"))];
      for (let s = 0; s < Math.min(f.rows, n); s++) if (e[s] != null) out.push(mark.cell("r" + s, X(s, n), 106 + s * 17, (e[s] - s + 1) * CW - 4, 14, e[s] - s + 1, { size: 10, state: f.done ? (s === f.pick ? "found" : "dim") : s === f.rows - 1 && f.rows < n ? "active" : "compare" }));
      return [...out, ...scale(f, input, 316)];
    },
    article: [
      ["Šta se traži", `
        <p>Od niza pozitivnih brojeva i pozitivnog cilja treba naći najkraći neprekidan deo čiji je zbir veći ili jednak cilju, i vratiti samo njegovu dužinu:</p>
        <pre>cilj 7,  [2, 3, 1, 2, 4, 3]   ->  2      (4 + 3)
cilj 4,  [1, 4, 4]            ->  1      (4 je sam dovoljan)
cilj 11, [1, 1, 1, 1, 1]      ->  0      (zbir svih je 5)</pre>
        <p>Uz zadatak stoji i dodatak: kad nađeš rešenje u O(n), napiši i ono u O(n log n). Zato su ovde i dva takva.</p>`],
      ["Zašto se levi kraj nikad ne vraća", `
        <p>Za svaki početak L neka je R(L) prvi kraj do kog je zbir dovoljan. Pre R(L) zbir od L je premali. Kad se početak pomeri na L + 1, iz svih tih zbirova je izašao jedan pozitivan broj, pa su još manji. Nijedan od ranijih krajeva zato ne može da postane dovoljan: R(L + 1) je isti ili dalji.</p>
        <p>Isto se vidi i sa druge strane. Kad se desni kraj pomeri udesno, a od početka L se već odustalo jer je kraći deo bio dovoljan, vraćanje na L bi dalo samo duži deo. Oba kraja idu samo napred, pa ukupno naprave najviše 2n koraka.</p>`],
      ["Zašto mora da budu pozitivni", `
        <p>Uzmi cilj 5 i niz ${code("[3, −2, 5]")}. Odgovor je 1, sam broj 5. Običan prozor ide ovako: 3, pa 1, pa 6, što je dovoljno sa dužinom 3. Skine levu trojku, ostane 3, što nije dovoljno, i stane. A da je skinuo još −2, zbir bi <b>porastao</b> na 5.</p>
        <p>Sa negativnim brojem „skini levi, zbir opada“ više ne važi, i ceo dokaz padne. Tada se za isti cilj koriste ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} i ${concept("monotoni-red", "monotoni red")}. Nula ne kvari ništa: zbir tada ne opadne, ali i ne poraste.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina niza je od 1 do 100.000, brojevi su od 1 do 10.000.</li>
        <li>Cilj je od 1 do 10⁹. Zbir celog niza je najviše isto toliko, pa ${code("i32")} ne može da se prelije.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Cilj koji se ne dostiže.</b> Vraća se 0, a ne dužina niza i ne početna vrednost „beskonačno“.</li>
        <li><b>„Najmanje“, a ne „tačno“.</b> Ako je cilj 7, deo sa zbirom 8 je u redu.</li>
        <li><b>Jedan broj je dovoljan.</b> Odgovor je tada 1, i prozor posle toga mora da sme da ostane prazan.</li>
        <li><b>Sortiranje.</b> Najveći brojevi bi dali najkraći zbir, ali više ne bi stajali jedan do drugog.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Od svakog početka sabiraj ispočetka", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki početak se dodaje broj po broj dok zbir ne dostigne cilj. Prvi pogodak je za taj početak i najkraći, pa se tu staje.",
    pro: "Vidi se odmah da je tačna, i radi bez dodatne memorije", con: "Kad je potreban dugačak deo, isti brojevi se sabiraju hiljadama puta",
    why: [["Prednost", "Kad je za cilj dovoljno nekoliko brojeva, rano stajanje je spase: vreme raste linearno."], ["Mana", "Kad cilj ne može da se dostigne, svaki početak ide do kraja niza."]],
    frames({ a, target }) {
      const n = a.length, e = ends({ a, target }), f = [];
      let best = null, steps = 0;
      f.push({ best, steps, hl: ["let mut best = usize::MAX;"], say: `Još nema nijednog dovoljnog dela. Zato ${code("best")} počinje od najveće vrednosti koja postoji, da bi svaki pravi deo bio bolji.` });
      for (let s = 0; s < n; s++) {
        const stop = e[s] ?? n - 1;
        if (s === 0) for (let i = 0; i < stop; i++) { steps++; f.push({ from: 0, to: i + 1, best, steps, hl: ["sum += x;"], say: i === 0 ? `Od mesta 0: prvi broj je ${a[0]}. Do crte još nedostaje ${target - a[0]}.` : `Dodat je ${a[i]}, zbir je ${sum(a, 0, i + 1)}. Još ${target - sum(a, 0, i + 1)}.` }); }
        steps += s === 0 ? 1 : stop - s + 1;
        const len = stop - s + 1, before = best;
        if (e[s] != null) best = best == null ? len : Math.min(best, len);
        f.push({ from: s, to: stop + 1, best, steps, hl: e[s] == null ? ["sum += x;"] : ["best = best.min(i + 1);", "break;"], say: e[s] == null
          ? `${s === 0 ? "Došlo se do kraja niza" : `Od mesta ${s} do kraja niza`}: ${added(a, s, n)}, a cilj je ${target}. ${s === 0 ? "Gruba sila iz toga ništa ne zaključuje i ide na sledeći početak." : "Opet ništa."}`
          : s === 0 ? `Sa ${a[stop]} je zbir ${sum(a, 0, stop + 1)} i crta je pređena. Petlja staje: duži deo od istog početka nije zanimljiv.`
            : `${s === 1 ? `Početak 1, i zbir opet od nule. Svi brojevi osim prvog se sabiraju po drugi put: ` : `Početak ${s}: `}${added(a, s, stop + 1)}. ${before == null || len < before ? `Dužina ${len} je nova najkraća.` : `Dužina ${len} nije bolja od ${before}.`}` });
      }
      const ans = best ?? 0;
      f.push({ best, steps, done: true, answer: ans, hl: ["if best == usize::MAX { 0 } else { best as i32 }"], say: best == null ? `Nijedan početak nije uspeo i ${code("best")} je ostao netaknut, pa se vraća <b>0</b>. Sabiranja je bilo ${steps}, a već prvo bi otkrilo isto: ako ni ceo niz nije dovoljan, nije ni jedan njegov deo.` : `Najkraći ima <b>${ans}</b>. Sabiranja je bilo ${steps}, a brojeva ima ${n}. Višak je ponavljanje: zbir od sledećeg početka se od prethodnog razlikuje samo za jedan broj.` });
      return f;
    },
    draw: (f, input) => [...row(input.a, 50, (i) => inside(f, i)), label("steps", 50, 122, `sabiranja: ${f.steps}`), bestText(122, f.best), ...scale(f, input, 180)],
    article: [
      ["Ideja", `<p>Isprobaj svaki početak i dodaj broj po broj. Delovi se tako gledaju od kraćeg ka dužem, pa je prvi dovoljan od tog početka i najkraći. ${code("break")} na tom mestu nije samo ušteda, nego i razlog što ne treba treća petlja.</p>`],
      ["Zašto je tačno", `<p>Najkraći deo negde počinje. Kad spoljna petlja dođe do tog mesta, unutrašnja stane baš na njegovom kraju, jer bi raniji kraj značio još kraći deo. Zato se on sigurno uporedi sa ${code("best")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · d)</b>, gde je d prosečna dužina do koje se sabira. Kad je d malo, to je skoro linearno. Kad cilj ne može da se dostigne, d je u proseku pola niza, pa je ukupno <b>O(n²)</b>: za 100.000 brojeva oko 5 milijardi sabiranja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `<p>Od mesta 0 je sabrano a₀ + a₁ + … + aₖ. Od mesta 1 se sabira a₁ + … + aₖ, isti zbir bez jednog člana, a kreće se od nule. Dva rešenja ispod to popravljaju oduzimanjem: jedno pamti sve zbirove od početka niza, a drugo drži jedan zbir i menja ga.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("nums[start..].iter().enumerate()")} broji od nule unutar ${concept("isecak", "isečka")}, pa je dužina ${code("i + 1")}, bez oduzimanja početka.</li>
        <li>${code("usize::MAX")} kao „još nema“ radi zato što se samo poredi sa ${code("min")}. Da se na njega nešto doda, prelio bi se.</li></ul>`],
    ],
  };

  // ---------- 2. pretraga dužine ----------
  /** Deo date dužine: prvi koji je dovoljan, ili onaj sa najvećim zbirom. */
  const tryLength = ({ a, target }, len) => {
    let top = 0;
    for (let s = 0; s + len <= a.length; s++) { const t = sum(a, s, s + len); if (t >= target) return { hit: true, from: s, tried: s + 1 }; if (t > sum(a, top, top + len)) top = s; }
    return { hit: false, from: top, tried: a.length - len + 1 };
  };
  const byLength = {
    id: "duzina", tab: "2. Pogađanje dužine", name: "Pogađanje dužine", file: "by_length", title: "Pitaj za dužinu, a ne za mesto", height: 330,
    time: "O(n log n)", space: "O(1)",
    lead: "Postoji li deo od 5 brojeva koji dostiže cilj? Ako postoji, postoji i od 6. Odgovori su zato redom „ne, ne, da, da, da“, i granica se nalazi polovljenjem.",
    pro: "Svaka provera je jednostavan prolaz, bez dodatne memorije", con: "Niz se čita oko log n puta",
    why: [["Prednost", "Radi za svaki uslov koji duži deo ne može da pokvari."], ["Mana", "Prozor u jednom prolazu sazna sve što ovo sazna u osamnaest."]],
    frames({ a, target }) {
      const n = a.length, f = [], input = { a, target };
      let short = 0, long = n + 1;
      const snap = (o) => f.push({ short, long, ...o });
      const all = sum(a) >= target;
      snap({ len: n, from: 0, to: n, hl: ["if !reaches(nums.len()) {"], say: `Prvo najveća moguća dužina, ceo niz: ${added(a, 0, n)}. ${all ? "Dovoljno je, pa odgovor postoji." : "Ni to nije dovoljno, dakle nijedna dužina nije."}` });
      if (!all) { short = n; snap({ done: true, answer: 0, hl: ["return 0;"], say: `Vraća se <b>0</b>. Nijedna kraća dužina nije ni proverena.` }); return f; }
      long = n;
      let rounds = 0, passes = 1, slid = false;
      snap({ hl: ["let (mut short, mut long) = (0, nums.len());"], say: n === 1 ? `Dužina 1 je dovoljna, a dužina 0 nikad nije, jer je cilj bar 1. Između njih nema ničega.` : `Dužina 0 sigurno nije dovoljna, jer je cilj bar 1, a dužina ${n} jeste. Negde između je granica.` });
      while (long - short > 1) {
        const m = (short + long) >> 1, r = tryLength(input, m); rounds++; passes++;
        const slide = !slid && r.tried > 1;
        if (slide) for (let s = 0; s < r.tried - (r.hit ? 1 : 0); s++) snap({ len: m, from: s, to: s + m, hl: [s === 0 ? "let mut sum: i32 = nums[..len].iter().sum();" : "sum += new - old;"], say: s === 0 ? `${rounds === 1 ? `Proveri sredinu, dužinu ${m}.` : `Sredina je sada ${m}, i tu odgovor nije na samom početku.`} Prvih ${m} daje ${sum(a, 0, m)}, što nije dovoljno.` : `Deo se pomeri za jedno mesto: uđe ${a[s + m - 1]}, izađe ${a[s - 1]}. Zbir je ${sum(a, s, s + m)}${s === 1 ? ", a nije sabiran ispočetka" : ""}.` });
        if (r.hit) long = m; else short = m;
        const lead = slide ? "" : rounds === 1 ? `Proveri sredinu, dužinu ${m}. ` : `Sredina je sada ${m}. `;
        slid ||= slide;
        snap({ len: m, from: r.from, to: r.from + m, hl: [r.hit ? "long = middle;" : "short = middle;"], say: r.hit ? `${lead}Od mesta ${r.from}: ${added(a, r.from, r.from + m)}. Dužina ${m} uspeva, pa uspeva i svaka veća. Ostaju samo manje.` : `${lead}Nijedan deo od ${m} ne dostiže cilj; najbolji ima zbir ${sum(a, r.from, r.from + m)}. ${m > 1 ? "Kraći deo bi bio još manji" : "Jedan broj nije dovoljan"}, pa odgovor mora da bude veći od ${m}.` });
      }
      const r = tryLength(input, long);
      snap({ from: r.from, to: r.from + long, done: true, answer: long, hl: ["long as i32"], say: `${short} nije dovoljno, a ${long} jeste, i između nema ničega. Odgovor je <b>${long}</b>. Kroz niz se prošlo ${passes} ${plural(passes, "put", "puta", "puta")}.` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length;
      return [...row(a, 50, (i) => inside(f, i, f.done ? "found" : "active")), label("ll", W / 2, 126, "dužina: zatamnjene nisu dovoljne, zelene jesu", { anchor: "middle" }),
        ...a.map((_, i) => { const l = i + 1; return mark.cell("l" + l, X(i, n), 138, CW - 4, 30, l, { size: 14, round: true, state: f.done && l === f.long ? "active" : l <= f.short ? "dim" : l >= f.long ? "found" : l === f.len ? "active" : "idle" }); }),
        ...scale(f, input, 230)];
    },
    article: [
      ["Ideja", `<p>Umesto „koliko je dugačak najkraći“, pitaj „da li je dužina L dovoljna“. Na to se odgovara jednim prolazom sa ${concept("klizni-prozor", "prozorom")} stalne dužine. Zatim se L traži ${concept("binarna-pretraga", "binarnom pretragom")}.</p>`],
      ["Zašto sme da se polovi", `<p>Ako neki deo dužine L dostiže cilj, proširi ga za jedan broj, levo ili desno. Brojevi su pozitivni, pa zbir poraste, i dužina L + 1 takođe uspeva. Odgovori su zato uvek „ne“ do neke dužine, a posle nje „da“. Traži se prvo „da“.</p>
        <p>Sa negativnim brojevima to ne važi: za ${code("[5, −4]")} i cilj 5 dužina 1 uspeva, a dužina 2 ne.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za 100.000 brojeva najviše 18 prolaza. Provera koja uspe stane čim nađe deo, pa je prolaz često kraći. <b>Memorija, O(1)</b>: dva broja i zbir.</p>`],
      ["Zašto je ipak brzo", `<p>Na papiru ima isti red veličine kao rešenje sa prefiksnim zbirovima, a u merenju je na svakoj veličini preko 10 brojeva bilo osetno brže od njega. Prolaz ide pravo kroz niz i radi jedno sabiranje i jedno oduzimanje po broju. Tamo svaki početak skače po nizu zbirova.</p>`],
      ["Zamke", `<ul><li><b>Ceo niz se proverava prvi.</b> Bez toga bi petlja na kraju vratila dužinu niza i kad cilj ne može da se dostigne.</li>
        <li><b>Granice.</b> ${code("short")} uvek ne uspeva, a ${code("long")} uvek uspeva. Dok to važi posle svakog koraka, ne treba razmišljati o plus i minus jedan.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("reaches")} je zatvorena funkcija: koristi ${code("nums")} i ${code("target")} bez prosleđivanja.</li>
        <li>${code("nums[len..].iter().zip(&nums)")} spaja broj koji ulazi sa onim koji izlazi. ${concept("zip", "zip")} stane kad se potroši kraći spisak, a to je ovde onaj koji ulazi.</li></ul>`],
    ],
  };

  // ---------- 3. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksi", tab: "3. Prefiksni zbirovi", name: "Prefiksni zbirovi", file: "prefix_sums", title: "Kraj se traži u uređenom nizu zbirova", height: 350,
    time: "O(n log n)", space: "O(n)",
    lead: "Zapiši zbir od početka niza do svakog mesta. Zbir bilo kog dela je razlika dva takva, a pošto samo rastu, najbliži dovoljan kraj se nalazi binarnom pretragom.",
    pro: "Za svaki početak odmah daje njegov najbliži kraj; to je O(n log n) iz dodatka zadatka", con: "Još jedan niz, i najsporije od tri brza rešenja",
    why: [["Prednost", "Zbirovi se računaju jednom, a odgovaraju na pitanje za bilo koji početak i bilo koji cilj."], ["Mana", "Svaka pretraga kreće od celog niza, iako se zna da kraj ne ide unazad."]],
    frames({ a, target }) {
      const n = a.length, S = [0], f = [];
      for (const x of a) S.push(S.at(-1) + x);
      let best = null;
      const snap = (o) => f.push({ made: n + 1, best, ...o });
      snap({ made: 1, hl: ["sums.push(0);"], say: `Na mestu 0 je zbir nijednog broja, dakle 0. Zbog njega i deo koji počinje od prvog broja može da se izračuna kao razlika.` });
      snap({ hl: ["sums.push(sums[sums.len() - 1] + x);"], say: `Svaki sledeći je prethodni plus jedan broj. Niz zbirova stalno raste, jer se dodaju samo pozitivni brojevi. To je sve što ${concept("binarna-pretraga", "binarnoj pretrazi")} treba.` });
      let start = 0;
      for (; start < n; start++) {
        const need = S[start] + target;
        const probes = []; let lo = 0, hi = n + 1;
        while (lo < hi) { const m = (lo + hi) >> 1; probes.push(m); if (S[m] < need) lo = m + 1; else hi = m; }
        const end = lo;
        if (start === 0) {
          snap({ start, need, hl: ["let needed = sums[start] + target;"], say: `Deo od mesta 0 je dovoljan kad zbir na kraju bude bar ${S[0]} + ${target} = ${need}. Traži se prvi takav.` });
          probes.forEach((m, i) => snap({ start, need, probe: m, seen: probes.slice(0, i), hl: ["let end = sums.partition_point(|&sum| sum < needed);"], say: `${S[m]} ${S[m] < need ? `je manje od ${need}, pa je traženi desno` : `je bar ${need}, pa je traženi tu ili levo od njega`}.` }));
        }
        if (end > n) { snap({ start, need, seen: probes, hl: ["if end == sums.len() {"], say: `Od mesta ${start} treba ${need}, a najveći zbir je ${S[n]}. Nema ga. Sledeći početak bi tražio još više, pa petlja staje.` }); break; }
        const len = end - start, before = best; best = best == null ? len : Math.min(best, len);
        snap({ start, need, end, from: start, to: end, seen: probes.filter((m) => m !== end), hl: ["best = best.min(end - start);"], say: start === 0 ? `Prvi dovoljan je ${S[end]}, na mestu ${end}. Razlika mesta je dužina dela: ${end} − 0 = ${len}.` : `Početak ${start}: treba ${S[start]} + ${target} = ${need}, a prvi dovoljan je ${S[end]}. ${S[end]} − ${S[start]} = ${S[end] - S[start]}, dužina ${end} − ${start} = ${len}. ${before == null || len < before ? "Novi najkraći." : "Nije kraće."}` });
      }
      const ans = best ?? 0;
      snap({ done: true, answer: ans, hl: ["if best == usize::MAX { 0 } else { best as i32 }"], say: best == null ? `Već prvi početak nije uspeo, pa se vraća <b>0</b>.` : `Odgovor je <b>${ans}</b>. ${n > 3 ? "Pogledaj koliko puta je pretraga gledala ista mesta: svaki put je krenula od celog niza zbirova." : ""}` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length, S = [0], w = 52; for (const x of a) S.push(S.at(-1) + x);
      const sx = (i) => X(i, n) - 2 - w / 2;
      return [...row(a, 50, (i) => inside(f, i)), label("sl", W / 2, 116, "sums: zbir svega levo od tog mesta", { anchor: "middle" }),
        ...S.slice(0, f.made).map((s, i) => mark.cell("s" + i, sx(i), 126, w, 32, s, { size: 14, sub: i, state: i === f.end ? "found" : i === f.start ? "active" : i === f.probe ? "compare" : f.seen?.includes(i) ? "seen" : "idle" })),
        label("need", 50, 204, f.need == null ? "" : `treba bar ${f.need}`), bestText(204, f.best), ...scale(f, input, 258)];
    },
    article: [
      ["Ideja", `<p>Neka je ${code("sums[i]")} zbir prvih i brojeva. Zbir dela od mesta ${code("start")} do pre mesta ${code("end")} je ${code("sums[end] − sums[start]")}, jer se početak potre. Uslov „zbir je bar cilj“ postaje „${code("sums[end]")} je bar ${code("sums[start] + target")}“, a desna strana je za dati početak poznat broj.</p>`],
      ["Zašto je tačno", `<p>Zbirovi strogo rastu, pa su za dati početak prvo svi premali, a zatim svi dovoljni. ${concept("partition-point", "partition_point")} vraća baš mesto te promene. Pošto je cilj bar 1, kraj je uvek posle početka.</p>
        <p>Kad ni poslednji zbir nije dovoljan, za sledeći početak se traži još veći, pa petlja sme da stane.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za svaki od n početaka najviše 17 poređenja kad je niz dugačak 100.000. <b>Memorija, O(n)</b>: još 100.001 broj, oko 400 KB.</p>`],
      ["Šta bi ga ubrzalo", `<p>Kraj za sledeći početak nije ispred kraja za prethodni. Ako pretraga krene odatle umesto od nule, i ide korak po korak, dobija se klizni prozor, samo sa nepotrebnim nizom zbirova pored sebe.</p>`],
      ["Kad je baš ovo potrebno", `<p>Kad nad istim nizom dolazi mnogo pitanja sa raznim ciljevima ili početcima. Zbirovi se izračunaju jednom, a svaki par (početak, cilj) je jedna pretraga. Sa negativnim brojevima zbirovi više nisu uređeni, i pretraga ne sme da se koristi; vidi ${concept("prefiksni-zbirovi", "Prefiksni zbirovi")}.</p>`],
      ["Detalji u Rustu", `<ul><li>Zbir ide najviše do 10⁹, a ${code("needed")} do 2 · 10⁹. Oba staju u ${code("i32")}, koji ide do oko 2,147 · 10⁹. Za veće granice bi trebao ${code("i64")}.</li>
        <li>${code("Vec::with_capacity(nums.len() + 1)")}: tačna dužina se zna, pa se niz nijednom ne premešta.</li></ul>`],
    ],
  };

  // ---------- 4. klizni prozor ----------
  const sliding = {
    id: "prozor", tab: "4. Klizni prozor", name: "Klizni prozor", file: "sliding_window", title: "Prozor koji se samo skraćuje", height: 310, best: true, technique: ["Sliding window"],
    time: "O(n)", space: "O(1)",
    lead: "Desni kraj dodaje, levi skida dok je dovoljno. Kad se nađe dužina 4, zanimljivi su samo delovi od 3, pa prozor više nikad ne sme da naraste do 4.",
    pro: "Jedan prolaz i tri broja u memoriji; najbrže u merenju", con: "Tačno je samo dok su brojevi pozitivni",
    why: [["Zašto ovo", "Svaki broj jednom uđe i najviše jednom izađe."], ["Kada ne", "Čim niz može da ima negativan broj, odgovor može da bude pogrešan, bez ikakve greške u radu."]],
    frames({ a, target }) {
      const n = a.length, f = [], all = sum(a);
      let best = n, left = 0, s = 0, skips = 0, hits = 0, outs = 0;
      const snap = (o) => f.push({ best, from: left, ...o });
      f.push({ best: null, from: 0, to: n, all: true, hl: ["if nums.iter().sum::<i32>() < target {"], say: `Prvo ceo niz: ${added(a, 0, n)}. ${all >= target ? `Dovoljno je, pa odgovor postoji i nije veći od ${n}.` : "Ni to nije dovoljno."}` });
      if (all < target) { f.push({ best: null, from: null, done: true, answer: 0, hl: ["return 0;"], say: `Brojevi su pozitivni, pa nijedan deo ne može da ima veći zbir od celine. Vraća se <b>0</b>, i prozor se i ne otvara.` }); return f; }
      f.push({ best, from: 0, to: 0, hl: ["let mut best = nums.len();"], say: `Zato ${code("best")} kreće od ${n}, i to je prava dužina, a ne oznaka „još nema“. Od sada se traži samo nešto kraće. Prozor je prazan.` });
      for (let r = 0; r < n; r++) {
        s += a[r];
        const len = r + 1 - left, same = len === best;
        snap({ to: r + 1, right: r, hl: ["sum += x;"], say: `Ulazi ${a[r]}, zbir je ${s}. ${same ? (skips ? `Dužina je opet ${best}.` : `Ali prozor sada ima ${len}, koliko i najbolji do sada. Ma koliki da mu je zbir, to nije napredak.`) : s >= target ? `Dovoljno je, sa ${nums(len)}, a to je kraće od ${best}.` : r === 0 ? "Nije dovoljno, pa desni kraj ide dalje." : "Još nije dovoljno."}` });
        if (same) {
          s -= a[left]; left++;
          snap({ to: r + 1, right: r, hl: ["if right + 1 - left == best {"], say: `Zato ${a[left - 1]} izlazi, bez pitanja o zbiru. ${s >= target ? `Ostalo je ${s}, i to je još dovoljno: našlo se nešto kraće.` : skips++ ? `Zbir je ${s}, nema boljeg.` : `Ostalo je ${s}. Prozor se time samo pomerio za jedno mesto, a dužina mu je ostala ${best - 1}.`}` });
        }
        while (s >= target) {
          best = r + 1 - left; s -= a[left]; left++; hits++;
          snap({ to: r + 1, right: r, hl: ["best = right + 1 - left;"], say: `Zapisana je dužina ${best}, i odmah se proba bez levog broja: ${a[left - 1]} izlazi. ${left > r ? "Prozor je prazan. Kraće od 1 ne postoji, pa se više ništa ne može popraviti." : s >= target ? `Zbir ${s} je i dalje dovoljan.` : `Zbir ${s} više nije dovoljan. ${outs++ ? "" : `Na mesto ${left - 1} se levi kraj neće vratiti: od njega je najkraći već nađen.`}`}` });
        }
      }
      f.push({ best, from: null, done: true, answer: best, hl: ["best as i32"], say: `Kraj niza. Odgovor je <b>${best}</b>. Ušlo je ${n}, a izašlo ${left}: ukupno ${n + left} promena zbira, najviše dve po broju. Rekorda je bilo ${hits}, i samo tada je petlja ${code("while")} nešto radila.` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length, out = [...row(a, 50, (i) => inside(f, i, f.all ? "compare" : "active"))];
      if (f.right != null) {
        if (f.from === f.right) out.push(mark.pointer("right", mid(f.right, n), 96, "left = right", { state: "active" }));
        else out.push(mark.pointer("left", mid(f.from, n), 96, "left", { state: "compare" }), mark.pointer("right", mid(f.right, n), 96, "right", { state: "active" }));
      }
      return [...out, label("bl", W - 50, 164, f.best == null ? "best: još nije postavljen" : `best = ${f.best}`, { anchor: "end" }), ...scale({ ...f, to: f.to ?? 0 }, input, 216)];
    },
    article: [
      ["Ideja", `<p>Prozor je deo od ${code("left")} do ${code("right")}, uz njegov zbir. Desni kraj ga širi, a kad je zbir dovoljan, levi ga skraćuje i usput beleži dužinu. Obični oblik ovog rešenja je samo to:</p>
        <pre>sum += x;
while sum >= target {
    best = best.min(right + 1 - left);
    sum -= nums[left];
    left += 1;
}</pre>
        <p>Ovde je dodat jedan uslov: prozor ne sme da bude dugačak kao najbolji do sada. Takav ne bi mogao ništa da popravi, pa se odmah skrati za jedan.</p>`],
      ["Zašto levi kraj ne mora nazad", `<p>Početak se napušta iz dva razloga. Ili je od njega upravo nađen najkraći dovoljan deo, pa bi svaki kasniji kraj dao duži. Ili je deo od njega već dugačak kao najbolji, pa ni on ni duži od njega ne mogu da budu rekord. U oba slučaja sa tog mesta nema više šta da se dobije.</p>`],
      ["Zašto se ništa kraće ne preskače", `<p>Pretpostavi da na mestu ${code("right")} završava dovoljan deo kraći od ${code("best")}. Prozor tada ima ${code("best")} − 1 broj, ili manje ako je još na početku niza, pa taj deo leži ceo u njemu. Brojevi su pozitivni, dakle i zbir prozora je dovoljan. Petlja zato krene i skida sleva sve dok deo ostaje dovoljan, a baš tu je najkraći.</p>`],
      ["Šta dodatni uslov donosi", `<p>U običnom obliku se oba kraja stalno smenjuju, i procesor kod nasumičnih brojeva stalno pogrešno pogađa koliko će puta ${code("while")} da se okrene. Ovde ${code("while")} radi samo kad se nađe novi rekord, a to se dešava retko. Sve ostalo je jedno sabiranje i jedno oduzimanje po broju.</p>
        <p>Na ovom računaru je to na nizovima od 1.000 brojeva naviše bilo oko tri do šest puta brže od običnog oblika, uz isto O(n). Merenje je rađeno posebno i nije u tabeli.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: iako je petlja u petlji, ${code("left")} samo raste, pa unutrašnja za ceo niz napravi najviše n koraka. <b>Memorija, O(1).</b></p>`],
      ["Zamke", `<ul><li><b>Zapiši, pa skini.</b> Dužina se beleži pre skidanja levog broja. Obrnutim redom bi zapisan bio deo koji možda više nije dovoljan.</li>
        <li><b>${code("while")}, a ne ${code("if")}.</b> Kad uđe veliki broj, sa leve strane može da otpadne više njih odjednom, kao u početnom primeru.</li>
        <li><b>Negativni brojevi.</b> Nema greške ni upozorenja, samo pogrešan odgovor. Vidi „Zašto mora da budu pozitivni“ u tabu Zadatak.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("nums.iter().sum::<i32>()")}: ${concept("sum-i-product", "sum")} ne zna u koji tip da sabira dok mu se ne kaže.</li>
        <li>${code("right + 1 - left")} je bezbedno za ${code("usize")} jer ${code("left")} nikad nije veće od ${code("right + 1")}. Obrnut redosled, ${code("right - left + 1")}, pukne u režimu sa proverama čim je prozor prazan.</li></ul>`],
    ],
  };

  LC.start({
    number: 209, title: "Minimum Size Subarray Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-size-subarray-sum/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "najduzi-deo",
      summary: "Dužina najkraćeg neprekidnog dela pozitivnih brojeva čiji je zbir najmanje zadati cilj, ili 0.",
      topics: ["Sliding window", "Array", "Subsequence and subarray"],
      techniques: ["Binary search", "Brute force", "Sliding window", "Prefix sums"],
      structures: ["Vec"],
      rust: ["enumerate", "Slice", "partition_point", "sum and product", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "t", label: "cilj", size: 4 }, { id: "a", label: "niz", size: 30 }],
      presets: [
        { label: "Rekord pada triput", values: { t: "15", a: "4, 1, 3, 5, 6, 2, 7, 1, 9, 6" } },
        { label: "LeetCode primer", values: { t: "7", a: "2, 3, 1, 2, 4, 3" } },
        { label: "Jedan broj je dovoljan", values: { t: "4", a: "1, 4, 4" } },
        { label: "Cilj se ne dostiže", values: { t: "11", a: "1, 1, 1, 1, 1, 1, 1, 1" } },
        { label: "Tek ceo niz", values: { t: "20", a: "2, 3, 4, 5, 6" } },
        { label: "Mnogo malih, pa jedan veliki", values: { t: "12", a: "1, 2, 1, 1, 2, 1, 1, 12, 1" } },
      ],
      parse(q) {
        const t = q.t.trim(), items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!/^\d+$/.test(t) || +t < 1 || +t > 99) throw new Error("cilj: za prikaz treba ceo broj od 1 do 99.");
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s < 1 || +s > 30)) throw new Error("niz: za prikaz brojevi treba da budu od 1 do 30. Zadatak ne dozvoljava nulu ni negativne.");
        return { target: +t, a: items.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * 30);
        return { target: 1 + Math.floor(rnd() * Math.min(99, n * top)), a: Array.from({ length: n }, () => 1 + Math.floor(rnd() * top)) };
      },
      /** Nezavisno od scena: sve dužine redom, svaki deo sabran ispočetka. */
      valid({ a, target }, ans) {
        for (let len = 1; len <= a.length; len++) for (let s = 0; s + len <= a.length; s++) { let t = 0; for (let i = s; i < s + len; i++) t += a[i]; if (t >= target) return ans === len; }
        return ans === 0;
      },
    },
    scenes: [task, brute, byLength, prefix, sliding],
    compare: {
      nLabel: "dužina niza",
      layouts: [["half", "cilj je oko pola zbira"], ["short", "dovoljno je desetak brojeva"], ["never", "cilj se ne dostiže"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su nasumični, od 1 do 10.000, i svaki poziv dobija drugačiji niz. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja. Gruba sila za 100.000 brojeva nije merena kad joj treba dugačak deo.",
      verdictTitle: "Izabrano: klizni prozor",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, h = at("half", N), s = at("short", N), b = at("half", 10000), bs = at("short", N);
        const names = { brute_force: "gruba sila", by_length: "pogađanje dužine", prefix_sums: "prefiksni zbirovi" }, kinds = { half: "pola zbira", short: "desetak brojeva", never: "ne dostiže se" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.sliding_window * 0.9).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.sliding_window)}`)));
        return `<p>Jedino ima O(n) u najgorem slučaju, i uz to O(1) memorije. Za ${num(N)} brojeva mu treba ${t(h.sliding_window)} kad je potrebna polovina niza, a ${t(s.sliding_window)} kad je dovoljno desetak brojeva.</p>
        <ul><li><b>Zašto ne gruba sila:</b> već za 10.000 brojeva i cilj od pola zbira traje ${t(b.brute_force)}, dakle ${num(Math.round(b.brute_force / b.sliding_window))} puta duže. Kad je dovoljno desetak brojeva, razlika je mnogo manja: ${x(bs.brute_force, bs.sliding_window)} puta za ${num(N)} brojeva.</li>
        <li><b>Zašto ne pogađanje dužine:</b> ${x(h.by_length, h.sliding_window)} puta sporije za pola zbira i ${x(s.by_length, s.sliding_window)} puta za kratak deo, jer niz čita više puta.</li>
        <li><b>Zašto ne prefiksni zbirovi:</b> ${x(h.prefix_sums, h.sliding_window)} i ${x(s.prefix_sums, s.sliding_window)} puta sporije, uz još jedan niz iste dužine. Uz zadatak se traže kao dodatak, i korisni su kad nad istim nizom dolazi mnogo pitanja.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."} Kad cilj ne može da se dostigne, i ono i pogađanje dužine stanu posle jednog sabiranja celog niza, pa su praktično jednaki.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje zna o krajevima", `
          <table><thead><tr><th>rešenje</th><th>šta traži</th><th>šta iskoristi od pozitivnih brojeva</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>za svaki početak njegov kraj, ispočetka</td><td>ništa</td></tr>
          <tr><td>pogađanje dužine</td><td>najmanju dužinu koja uspeva</td><td>duži deo ima veći zbir</td></tr>
          <tr><td>prefiksni zbirovi</td><td>za svaki početak njegov kraj, polovljenjem</td><td>zbirovi od početka rastu</td></tr>
          <tr><td>klizni prozor</td><td>za svaki kraj najbliži početak</td><td>nijedan kraj ne ide unazad</td></tr></tbody></table>
          <p>Svako sledeće rešenje koristi jaču posledicu iste osobine. Zato je samo gruba sila tačna i kad ima negativnih brojeva: prvi pogodak od datog početka je najkraći, ma šta bilo posle njega. Ostala tri tada mogu da promaše.</p>`],
        ["Dva rešenja sa istim O(n log n)", `
          <p>Pogađanje dužine i prefiksni zbirovi imaju isti red veličine, a u merenju su daleko jedno od drugog. Prvo ide pravo kroz niz i ponovi to najviše osamnaest puta. Drugo za svaki početak skače po nizu zbirova, a svaki skok je grananje koje procesor ne može da pogodi. Oznaka O ne vidi tu razliku.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Pozitivni brojevi, jedno pitanje:</b> klizni prozor.</li>
          <li><b>Isti niz, mnogo ciljeva:</b> prefiksni zbirovi se izračunaju jednom, ali i tada svaki cilj traži n pretraga. Prozor za svaki cilj je i dalje jednostavniji i brži.</li>
          <li><b>Isti niz, pitanje za jedan zadat početak:</b> prefiksni zbirovi, jer je odgovor jedna pretraga.</li>
          <li><b>Uslov nije zbir, ali ga duži deo ne kvari</b> (na primer „sadrži bar tri različita proizvoda“): prozor, ako element ume i da se skine; ako ne ume, pogađanje dužine.</li>
          <li><b>Ima negativnih:</b> prefiksni zbirovi i ${concept("monotoni-red", "monotoni red")}, ili za tačan zbir mapa zbirova.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0076", "minimum_window", "Minimum Window Substring")} je isti prozor: najkraći deo koji nešto ispunjava, samo je uslov „sadrži sva slova“. U zadatku ${problem("0003", "longest_substring", "Longest Substring Without Repeating Characters")} se traži najduži, pa se levi kraj pomera kad deo <b>prestane</b> da bude ispravan, a dužina se beleži posle toga.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Običan oblik prozora</b>, bez uslova za dužinu. Ista ideja i isto O(n), prikazan je u tekstu četvrtog rešenja. Sporiji je, a jedini dobitak su tri reda manje.</li>
          <li><b>Prefiksni zbirovi sa krajem koji se pamti.</b> Pretraga koja nastavlja od prethodnog kraja je klizni prozor sa dodatnim nizom.</li>
          <li><b>Podeli pa vladaj.</b> Najkraći deo je levo, desno, ili prelazi sredinu. Ispravno je i O(n log n), ali ne donosi ništa što pogađanje dužine već nema.</li></ul>`],
      ],
    },
  });
})();
