// Maximal Rectangle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 38, P = 42, Y = 48;
  const code = (v) => `<code>${v}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const spot = (r, c) => `(${r}, ${c})`;

  // ---------- zajedničko ----------
  /** Najveći pravougaonik, nezavisno od scena: svi pravougaonici, polje po polje. */
  function largest(g) {
    const m = g.length, n = g[0].length; let best = { area: 0 };
    for (let t = 0; t < m; t++) for (let b = t; b < m; b++) for (let l = 0; l < n; l++) for (let r = l; r < n; r++) {
      const area = (b - t + 1) * (r - l + 1);
      if (area <= best.area) continue;
      let ok = true;
      for (let i = t; i <= b && ok; i++) for (let j = l; j <= r && ok; j++) ok = g[i][j] === 1;
      if (ok) best = { area, t, b, l, r };
    }
    return best;
  }
  const inside = (x, r, c) => x && x.area > 0 && r >= x.t && r <= x.b && c >= x.l && c <= x.r;
  const tall = (x) => x.b - x.t + 1, wide = (x) => x.r - x.l + 1;
  const times = (x) => (x && x.area ? `${tall(x)} · ${wide(x)} = ${x.area}` : "");
  const where = (x) => `redovi ${x.t}–${x.b}, kolone ${x.l}–${x.r}`;

  const left = (n) => W / 2 - (n * P - (P - S)) / 2 + 24;
  const counter = (t) => mark.text("count", 24, 28, t, { cls: "label", size: 15 });
  const right = (t) => mark.text("best", W - 24, 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t, y) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Tabela; look(r, c) daje stanje, ili { state, text }. */
  function grid(g, look) {
    const m = g.length, n = g[0].length, x0 = left(n), out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 7, c, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c < n; c++) { const o = look(r, c), { state, text = g[r][c] } = typeof o === "string" ? { state: o } : o; out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, text, { state, size: 17 })); }
    }
    return out;
  }
  /** Niz ispod tabele, poravnat sa kolonama. */
  function strip(key, y, list, look = () => "idle") {
    const x0 = left(list.length);
    return [mark.text("t" + key, x0 - 14, y + 21, key, { anchor: "end", cls: "label", size: 14 }), ...list.map((v, c) => mark.cell(key + c, x0 + c * P, y, S, 30, v ?? "", { size: 15, state: v == null ? "ghost" : look(c) }))];
  }
  const below = (g) => Y + g.length * P + 10;
  const plain = (g, r, c) => (g[r][c] ? "idle" : "dim");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Data je tabela nula i jedinica. Nađi površinu najvećeg pravougaonika u kom su samo jedinice.",
    frames({ g }) {
      const m = g.length, n = g[0].length, best = largest(g), f = [], ones = g.flat().filter(Boolean).length;
      f.push({ say: `Tabela ima ${m} ${plural(m, "red", "reda", "redova")} i ${n} ${plural(n, "kolonu", "kolone", "kolona")}. Jedinica ima ${ones}. Pravougaonik se sastoji od uzastopnih redova i uzastopnih kolona, i u njemu ne sme da bude nijedna nula.` });
      if (!best.area) { f.push({ answer: 0, say: "Jedinica nema, pa nema ni pravougaonika. Odgovor je 0." }); return f; }
      let row = { area: 0 };
      g.forEach((line, r) => { for (let a = 0; a < n; a++) for (let b = a; b < n && line[b]; b++) if (b - a + 1 > row.area) row = { area: b - a + 1, t: r, b: r, l: a, r: b }; });
      f.push({ x: row, text: times(row), say: `Najduži niz jedinica u jednom redu ima ${row.area} ${plural(row.area, "polje", "polja", "polja")}. To je pravougaonik visine 1.` });
      f.push({ x: best, good: true, answer: best.area, text: times(best), say: best.area === row.area ? `Ni sa više redova se ne dobija više, pa je odgovor ${code(best.area)}.` : `Više redova zajedno daje bolji: ${where(best)}. Površina je ${code(best.area)}, i to je odgovor. Kad se doda red, visina raste, ali širina može samo da se smanji.` });
      return f;
    },
    draw: (f, { g }) => [counter(`${g.length} × ${g[0].length}`), ...grid(g, (r, c) => (inside(f.x, r, c) ? (f.good ? "found" : "active") : plain(g, r, c))), ...formula(f.text, 300)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli plac podeljen na kvadrate. Jedinica je slobodan kvadrat, a nula je zauzet. Na placu treba označiti najveći pravougaoni teren koji je ceo slobodan, i vratiti njegovu površinu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Redova i kolona ima od 1 do 200.</b> Polja je dakle najviše 40.000.</li>
        <li><b>Svako polje je znak</b> <code>'0'</code> ili <code>'1'</code>, a ne broj. U Rustu je to <code>char</code>.</li>
        <li><b>Traži se samo površina</b>, ne i položaj. Kad ih ima više iste površine, svejedno je.</li></ul>`],
      ["Veza sa histogramom", `
        <p>Stani na neki red i gledaj naviše. Iznad svakog polja stoji nekoliko jedinica jedna na drugoj, dok se ne naiđe na nulu. To su stubovi, a red na kom stojiš je tlo. Svaki pravougaonik čije je dno u tom redu je pravougaonik unutar tih stubova.</p>
        <p>Tako se tabela pretvara u m ${concept("histogram", "histograma")}, a za jedan histogram zadatak je već rešen: <a href="../leetcode_0084_largest_rectangle/index.html">Largest Rectangle in Histogram</a>.</p>`],
      ["Ne mešaj sa najvećim kvadratom", `
        <p>Za najveći <b>kvadrat</b> postoji kratka formula: strana kvadrata koji se završava na polju je za jedan veća od najmanje među tri suseda. Za pravougaonik ona ne važi, jer jedan broj po polju nije dovoljan. Na istom polju mogu da se završe i visok uzan i nizak širok pravougaonik, i ne zna se koji će se kasnije isplatiti.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poređenje sa brojem.</b> <code>cell == 1</code> se u Rustu i ne prevodi, a u jezicima koji to dozvoljavaju je tiho netačno.</li>
        <li><b>Visina se ne vrati na nulu.</b> Kad se u koloni pojavi nula, stub pada do tla. Ne smanjuje se za jedan.</li>
        <li><b>Gleda se samo poslednji red.</b> Najbolji pravougaonik može da se završi u bilo kom redu, pa se računa posle svakog.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svako polje je gornji levi ugao", height: 320,
    time: "O(m² · n²)", space: "O(1)",
    lead: "Od svakog polja se ide nadole, red po red. Širina je broj jedinica koje svi pređeni redovi imaju zajedno, od leve ivice.",
    pro: "Bez dodatne memorije, i rano staje kad ima mnogo nula", con: "Kad je tabela puna jedinica, vreme raste sa četvrtim stepenom strane",
    why: [["Prednost", "Za nasumičnu tabelu je posao po uglu mali, jer jedinice brzo nestanu."], ["Mana", "Iste nizove jedinica broji iznova za svaki ugao."]],
    frames({ g }) {
      const m = g.length, n = g[0].length, f = []; let best = { area: 0 }, read = 0, first = true, skipped = 0;
      f.push({ best: 0, read, hl: ["let mut best = 0;"], say: "Svaki pravougaonik ima gornji levi ugao. Polja se obilaze redom, i za svako se traži najveći pravougaonik koji odatle počinje." });
      for (let t = 0; t < m; t++) for (let l = 0; l < n; l++) {
        if (!g[t][l]) { read++; skipped++; continue; }
        let width = n - l, mine = { area: 0 }, stop = m; const widths = [];
        for (let b = t; b < m; b++) {
          let k = 0; while (k < width && g[b][l + k]) k++;
          read += Math.min(width, k + 1); width = k;
          if (!width) { stop = b; break; }
          widths.push(width);
          if (width * (b - t + 1) > mine.area) mine = { area: width * (b - t + 1), t, b, l, r: l + width - 1 };
        }
        const up = mine.area > best.area; if (up) best = mine;
        f.push({ t, l, x: mine, up, best: best.area, read, text: times(mine), hl: ["best = best.max(width * height);"],
          say: first ? `Ugao ${spot(t, l)}. ${widths.length === 1 ? `Samo jedan red može da se koristi, širine ${widths[0]}.` : `Širine su redom ${widths.join(", ")}: svaki novi red može samo da suzi.`} ${stop < m ? `U redu ${stop} je u toj koloni nula, pa se staje. ` : ""}Najbolji odavde je ${code(mine.area)}.`
            : `Ugao ${spot(t, l)}: širine ${widths.join(", ")}. Najbolji je ${code(mine.area)}${up ? ", i to je novi najveći" : ""}.` });
        first = false;
      }
      f.push({ x: best, done: true, up: true, best: best.area, read, answer: best.area, text: times(best), hl: ["best as i32"], say: `Svi uglovi su probani${skipped ? `, a ${skipped} ${plural(skipped, "ugao je odmah otpao", "ugla su odmah otpala", "uglova je odmah otpalo")} jer na njima stoji nula` : ""}. Odgovor je ${code(best.area)}. Pročitano je ${read} polja, iako ih tabela ima ${m * n}.` });
      return f;
    },
    draw: (f, { g }) => [counter(`pročitano polja: ${f.read}`), right(`best: ${f.best}`), ...grid(g, (r, c) => (r === f.t && c === f.l ? "compare" : inside(f.x, r, c) ? (f.up ? "found" : "active") : plain(g, r, c))), ...formula(f.text, 300)],
    article: [
      ["Ideja", `
        <p>Pravougaonik je određen gornjim levim uglom, visinom i širinom. Za dati ugao i visinu najveća širina nije stvar izbora: to je broj kolona u kojima svi redovi imaju jedinice, gledano od leve ivice. Zato su dovoljni ugao i visina, a širina se računa usput.</p>`],
      ["Zašto širina samo pada", `
        <p>Niži pravougaonik mora da sadrži i sve redove iznad. Ako je u prethodnim redovima bilo mesta za četiri kolone, u sledećem ne može za pet. Zato se u novom redu gleda samo dosadašnja širina, isečak <code>row[left..left + width]</code>, a ne ostatak reda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²).</b> Uglova ima m · n, a za svaki se u najgorem slučaju pročita sve ispod i desno. Za punu tabelu 200 × 200 to je oko 400 miliona čitanja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto ume da bude brzo", `
        <p>Čim naiđe na nulu u levoj koloni, staje. Ako su nule česte, od većine uglova se pročita samo nekoliko polja. Vreme zato jako zavisi od ulaza, i to se na grafikonu jasno vidi: na pola praznoj tabeli linija je blizu ostalih, a na punoj odlazi naglo naviše.</p>`],
      ["Šta se ovde baca", `
        <p>Niz jedinica koji počinje na ${code("(1, 0)")} sadrži i niz koji počinje na ${code("(1, 1)")}. Ovde se oba broje, i to za svaki gornji red ponovo. Sledeće rešenje te dužine zapiše jednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take-while", "<code>take_while</code>")}<code>(…).count()</code> broji jedinice do prve nule. Dva znaka <code>&amp;&amp;</code> su tu jer <code>iter</code> daje referencu, a <code>take_while</code> svom uslovu pozajmi još jednu.</li>
        <li>Računa se u <code>usize</code>, jer su širina i visina ujedno i mesta u tabeli. U <code>i32</code> se pretvara tek na kraju.</li></ul>`],
    ],
  };

  // ---------- 2. širine ----------
  const widthsScene = {
    id: "sirine", tab: "2. Širine po redovima", name: "Širine po redovima", file: "row_widths", title: "Za svako polje zapiši koliko jedinica stoji levo", height: 320,
    time: "O(m² · n)", space: "O(m · n)",
    lead: "Uz svako polje piše dužina niza jedinica koji se na njemu završava. Od donjeg desnog ugla se onda samo penje, a širina je najmanji broj u koloni do tada.",
    pro: "Jedna dimenzija manje od grube sile, a i dalje jednostavno", con: "Za visoke stubove jedinica i dalje kvadratno po broju redova",
    why: [["Prednost", "Dužine se računaju jednom, a koriste mnogo puta."], ["Mana", "Iz svakog polja se ponovo prelazi ista kolona."]],
    frames({ g }) {
      const m = g.length, n = g[0].length, f = [], w = []; let best = { area: 0 }, first = true;
      const snap = (o) => f.push({ w: w.map((r) => [...r]), best: best.area, ...o });
      snap({ hl: ["let mut widths"], say: "Umesto nula i jedinica, u tabelu će se upisivati dužine: koliko jedinica zaredom se završava baš na tom polju." });
      for (let b = 0; b < m; b++) {
        let run = 0; w.push(g[b].map((v) => (run = v ? run + 1 : 0)));
        snap({ row: b, hl: ["widths.push(lengths.collect());"], say: b ? `Red ${b}: dužine su ${w[b].join(", ")}. Sada su na redu pravougaonici čije je dno u ovom redu.` : `Red 0: dužine su ${w[0].join(", ")}. Svaka jedinica dodaje jedan, a nula vraća brojanje na početak.` });
        for (let c = 0; c < n; c++) {
          if (!w[b][c]) continue;
          let width = w[b][c], mine = { area: 0 }, t = b; const seen = [];
          for (; t >= 0; t--) { width = Math.min(width, w[t][c]); if (!width) break; seen.push(w[t][c]); if (width * (b - t + 1) > mine.area) mine = { area: width * (b - t + 1), t, b, l: c - width + 1, r: c }; }
          const up = mine.area > best.area; if (up) best = mine;
          if (!up && b && c < n - 1) continue;
          if (!b && !up) continue;
          snap({ row: b, b, c, top: t + 1, x: mine, up, text: times(mine), hl: ["best = best.max(width * height);"],
            say: `${first ? "Polje je sada donji desni ugao. " : ""}Ugao ${spot(b, c)}: naviše u koloni ${seen.length === 1 ? `je samo ${seen[0]}` : `su ${seen.join(", ")}`}. ${seen.length > 1 && first ? "Širina je najmanji broj do tog reda. " : ""}Najbolji je ${code(mine.area)}${up ? ", novi najveći" : ""}.${first ? " Prikazani su samo uglovi koji popravljaju rezultat, i poslednji u redu." : ""}` });
          first = false;
        }
      }
      snap({ x: best, up: true, done: true, answer: best.area, text: times(best), hl: ["for (bottom, row) in matrix.iter().enumerate()"], say: `Poslednji red je obrađen. Odgovor je ${code(best.area)}.` });
      return f;
    },
    draw(f, { g }) {
      return [counter(f.done ? "gotovo" : "broj u polju: dužina niza jedinica"), right(`best: ${f.best}`),
        ...grid(g, (r, c) => { const known = f.w[r]; if (!known) return "ghost"; const text = known[c]; return { text, state: r === f.b && c === f.c ? "compare" : inside(f.x, r, c) ? (f.up ? "found" : "active") : c === f.c && r >= f.top && r <= f.b ? "active" : !text ? "dim" : f.b == null && r === f.row ? "active" : "idle" }; }),
        ...formula(f.text, 300)];
    },
    article: [
      ["Ideja", `
        <p>Gruba sila u svakom redu broji jedinice. Ako se unapred zna koliko ih se završava na svakom polju, brojanje postaje jedno čitanje. Ugao od kog se kreće je sada donji desni, jer dužine gledaju ulevo.</p>
        <pre>red       1  1  0  1  1  1
dužine    1  2  0  1  2  3</pre>`],
      ["Zašto je najmanja dužina baš širina", `
        <p>Pravougaonik sa desnom ivicom u koloni c i širinom k postoji ako u svakom njegovom redu ima bar k jedinica koje se završavaju u koloni c. Najveće takvo k je najmanja od dužina u tim redovima. Penjanjem red po red najmanja se dopunjava jednim poređenjem, isto kao najniži stub kod histograma.</p>`],
      ["To je isti zadatak, okrenut za 90 stepeni", `
        <p>Kolona dužina je histogram koji leži na boku: dužine su stubovi, a kolona je tlo. Penjanje iz svakog polja je tu gruba sila iz zadatka 84. Zato i ovo rešenje može da se ubrza stekom, samo po kolonama umesto po redovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n).</b> Od svakog od m · n polja se penje najviše m redova. Za punu tabelu 200 × 200 to je oko četiri miliona koraka, sto puta manje nego kod grube sile.</p>
        <p><b>Memorija, O(m · n).</b> Po jedan broj za svako polje, najviše 160 KB.</p>
        <p>Ako je redova mnogo više nego kolona, isplati se zameniti uloge, pa pamtiti visine i ići ulevo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Zatvorenje u <code>map</code> menja promenljivu <code>run</code> van sebe. To je dozvoljeno jer je <code>run</code> promenljiva, a niko drugi je ne koristi dok prolaz traje.</li>
        <li><code>widths.iter().rev()</code> ide od poslednjeg dodatog reda naviše, a <code>(1..).zip(…)</code> usput daje visinu.</li>
        <li>Računa se u <code>i32</code>, pa na kraju nema pretvaranja.</li></ul>`],
      ["Može li bez cele tabele", `
        <p>Ne u ovom obliku, jer penjanje čita sve redove iznad. Sledeća dva rešenja od redova iznad pamte samo sažetak: za svaku kolonu po jedan ili tri broja.</p>`],
    ],
  };

  // ---------- 3. granice po kolonama ----------
  const bounds = {
    id: "granice", tab: "3. Visina i granice", name: "Visina i granice", file: "column_bounds", title: "Za svaku kolonu tri broja: visina, levo, desno", height: 420,
    time: "O(m · n)", space: "O(n)",
    lead: "Za svaki stub jedinica se pamti i dokle može da se proširi. Kad se doda red, granice se samo sužavaju, pa je za svaku dovoljno jedno poređenje.",
    pro: "Samo tri niza i dva obična prolaza; najbrže kad nula ima malo", con: "Kad nula ima mnogo, procesor često pogreši granu",
    why: [["Prednost", "Nema steka ni petlje u petlji nepoznate dužine."], ["Zamka", "Kad se stub prekine, granica mora da se vrati na ceo red. Inače stara, uža granica ostane zauvek."]],
    frames({ g }) {
      const m = g.length, n = g[0].length, f = [], hh = Array(n).fill(0), L = Array(n).fill(0), R = Array(n).fill(n); let best = { area: 0 }, resets = true;
      const snap = (o) => f.push({ hh: [...hh], L: [...L], R: [...R], best: best.area, ...o });
      snap({ hl: ["let mut height = vec![0; cols];"], say: `Za svaku kolonu se pamte visina stuba i dva kraja. Pravougaonik te visine pokriva kolone od ${code("left")} do ${code("right")}, bez poslednje. Na početku su visine 0, a granice ceo red.` });
      for (let r = 0; r < m; r++) {
        let zero = n; const before = [...R];
        for (let c = n - 1; c >= 0; c--) if (g[r][c]) R[c] = Math.min(R[c], zero); else { R[c] = n; zero = c; }
        const narrowed = R.map((v, c) => (g[r][c] && v < before[c] ? c : -1)).filter((c) => c >= 0);
        snap({ r, part: "R", changed: narrowed, hl: ["right[c] = right[c].min(zero);"], say: `Red ${r}, zdesna. ${r === 0 ? "Uz svaku jedinicu se upiše mesto najbliže nule desno. " : ""}${narrowed.length ? `Granica se sužava u ${narrowed.length === 1 ? "koloni" : "kolonama"} ${narrowed.join(", ")}.` : "Nijedna granica se ne sužava."}${r > 0 && g[r].includes(0) ? ` Na nulama se vraća na ${n}${resets ? ", jer tu nastaje mesto za nov stub" : ""}.` : ""}` });
        if (r > 0 && g[r].includes(0)) resets = false;
        let start = 0, mine = { area: 0 }, at = -1;
        for (let c = 0; c < n; c++) if (g[r][c]) { hh[c]++; L[c] = Math.max(L[c], start); const area = hh[c] * (R[c] - L[c]); if (area > mine.area) { mine = { area, t: r - hh[c] + 1, b: r, l: L[c], r: R[c] - 1 }; at = c; } } else { hh[c] = 0; L[c] = 0; start = c + 1; }
        const up = mine.area > best.area; if (up) best = mine;
        snap({ r, part: "L", at, x: mine, up, text: at < 0 ? "" : `${hh[at]} · (${R[at]} − ${L[at]}) = ${mine.area}`, hl: ["best = best.max(height[c] * (right[c] - left[c]));"],
          say: at < 0 ? `Red ${r}, sleva. Sve su nule, pa su svi stubovi srušeni.` : `Red ${r}, sleva. Visine rastu za jedan, a ${code("left")} se pomera iza najbliže nule levo. Najbolje je u koloni ${at}: visina ${hh[at]}, od ${L[at]} do ${R[at]}, površina ${code(mine.area)}${up ? ", nova najveća" : ""}.` });
      }
      snap({ x: best, up: true, done: true, answer: best.area, text: times(best), hl: ["best as i32"], say: `Svi redovi su prošli. Odgovor je ${code(best.area)}. Svako polje je pročitano tačno dvaput.` });
      return f;
    },
    draw(f, { g }) {
      const y = below(g), n = g[0].length;
      return [counter(f.done ? "gotovo" : f.r == null ? "pre prvog reda" : `red ${f.r}, ${f.part === "R" ? "zdesna" : "sleva"}`), right(`best: ${f.best}`),
        ...grid(g, (r, c) => (f.r != null && r > f.r ? "ghost" : inside(f.x, r, c) ? (f.up ? "found" : "active") : !g[r][c] ? "dim" : r === f.r ? "compare" : "idle")),
        ...strip("height", y, f.hh, (c) => (f.done ? "idle" : c === f.at ? "active" : "idle")),
        ...strip("left", y + 37, f.L, (c) => (f.done ? "idle" : c === f.at ? "active" : "idle")),
        ...strip("right", y + 74, f.R, (c) => (f.done ? "idle" : c === f.at ? "active" : f.changed?.includes(c) ? "compare" : "idle")),
        ...(n ? formula(f.text, y + 132) : [])];
    },
    article: [
      ["Ideja", `
        <p>Uoči stub jedinica koji stoji na tekućem redu, visok koliko može. Raširi ga levo i desno dokle svi njegovi redovi imaju jedinice. Dobija se jedan pravougaonik po koloni. Najveći od svih takvih, kroz sve redove, je odgovor.</p>
        <p>Za to trebaju tri broja po koloni. Svaki se iz prethodnog reda dobija jednim korakom, pa je ovo ${concept("dinamicko-programiranje", "dinamičko programiranje")} koje pamti samo ${concept("jedan-red-tabele", "jedan red")}.</p>`],
      ["Zašto je dovoljno jedno poređenje", `
        <p>Stub visine k sastoji se od istog stuba visine k − 1 i novog polja. Granica celog stuba je uža od dve: granica dosadašnjeg, i granica u novom redu, a to je najbliža nula. Zato <code>min</code> za desnu i <code>max</code> za levu.</p>`],
      ["Zašto se najbolji ne može promašiti", `
        <p>Uzmi najveći pravougaonik. U redu iznad njega, na njegovoj širini, mora da postoji bar jedna nula, ili je tu kraj tabele. Inače bi mogao da bude viši. Kolona u kojoj je ta nula ima stub visine baš koliko i pravougaonik. Njene granice obuhvataju celu njegovu širinu, pa se u toj koloni, na donjem redu, izračuna tačno najveća površina.</p>`],
      ["Posle prekida granica mora da se vrati", `
        <p>Kad u koloni naiđe nula, stub nestaje, a sa njim i razlog za stare granice. Zato se <code>left</code> vraća na 0, a <code>right</code> na broj kolona. Sledeća jedinica kreće od širokih granica, koje odmah suzi njen red. Ako se to zaboravi, stub iz donjeg dela tabele ostane uzak zbog nule daleko iznad njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se pročita dvaput. Za najveću tabelu to je 80.000 čitanja.</p>
        <p><b>Memorija, O(n).</b> Tri niza po n brojeva, nezavisno od broja redova.</p>`],
      ["Šta košta grananje", `
        <p>U svakom krugu se pita da li je polje jedinica. Kad nula gotovo nema, procesor pogađa skoro uvek, i ovo je najbrže rešenje. Kad je polje nula u pola slučajeva, i bez ikakvog reda, promaši svaki drugi put, u oba prolaza. Proba sa množenjem i <code>min</code>/<code>max</code> umesto <code>if</code> nije pomogla: nasumične tabele su bile malo brže, a pune osetno sporije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>right</code> je prvo mesto koje <b>više ne</b> pripada pravougaoniku, kao kod raspona <code>left..right</code>. Širina je tada prosta razlika, bez dodavanja jedinice.</li>
        <li>Razlika <code>right[c] - left[c]</code> se računa u <code>usize</code>. Za jedinicu je uvek bar 1, jer pravougaonik sadrži bar samu kolonu c, pa oduzimanje ne može da ode ispod nule.</li></ul>`],
    ],
  };

  // ---------- 4. histogrami ----------
  const histograms = {
    id: "histogrami", tab: "4. Histogram po redu", name: "Histogram po redu", file: "row_histograms", best: true, technique: ["Monotonic stack", "Rolling array"], title: "Svaki red je tlo jednog histograma", height: 420,
    time: "O(m · n)", space: "O(n)",
    lead: "Visine stubova se iz reda u red dopunjavaju, a najveći pravougaonik u svakom histogramu nalazi monotoni stek iz zadatka 84.",
    pro: "Spaja dva poznata dela; vreme najmanje zavisi od sadržaja tabele", con: "Kad nula ima malo, granice po kolonama su brže",
    why: [["Zašto je izabrano", "Od dva linearna rešenja ima bolje vreme u najgorem slučaju."], ["Ključ", "Pravougaonik čije je dno u redu r ceo staje u stubove koji stoje na redu r."]],
    frames({ g }) {
      const m = g.length, n = g[0].length, f = [], hh = Array(n).fill(0); let st = [], best = { area: 0 }, id = 0, taught = false;
      const snap = (o) => f.push({ hh: [...hh], st: st.map((s) => ({ ...s })), best: best.area, ...o });
      snap({ hl: ["let mut heights"], say: `Za svaku kolonu se pamti samo visina stuba jedinica koji stoji na tekućem redu. Iznad prvog reda nema ničega, pa su sve visine 0.` });
      for (let r = 0; r < m; r++) {
        const was = [...hh]; g[r].forEach((v, c) => { hh[c] = v ? hh[c] + 1 : 0; });
        const fell = was.map((v, c) => (v && !hh[c] ? c : -1)).filter((c) => c >= 0);
        snap({ r, grow: true, hl: ["*height = if cell"], say: `Red ${r} je novo tlo. Visine su ${hh.join(", ")}.${r === 0 ? " Jedinica podiže stub za jedan." : fell.length ? ` ${fell.length === 1 ? "Stub" : "Stubovi"} u ${fell.length === 1 ? "koloni" : "kolonama"} ${fell.join(", ")} ${fell.length === 1 ? "se ruši" : "se ruše"} do nule, jer bi ${fell.length === 1 ? "visio" : "visili"} iznad nule.` : ""} Sada se u ovom histogramu traži najveći pravougaonik.` });
        st = [];
        for (let i = 0; i <= n; i++) {
          const h = i < n ? hh[i] : 0; let start = i, x = null, up = false; const closed = [];
          while (st.length && st.at(-1).h > h) { const s = st.pop(), y = { area: s.h * (i - s.from), t: r - s.h + 1, b: r, l: s.from, r: i - 1 }; closed.push(`${s.h} · ${i - s.from} = ${y.area}`); if (!x || y.area > x.area) x = y; if (y.area > best.area) { best = y; up = true; x = y; } start = s.from; }
          if (closed.length) {
            snap({ r, i, x, up, text: closed.length > 1 ? `max(${closed.map((t) => t.split(" = ")[1]).join(", ")}) = ${x.area}` : closed[0], hl: ["best = best.max(height * (i - from) as i32);"],
              say: `${i === n ? "Kraj reda zatvara sve što je ostalo" : `Kolona ${i} ima visinu ${h}, niže od vrha steka`}. ${closed.length === 1 ? "Zatvoren je jedan pravougaonik" : `Zatvaraju se ${closed.length} ${plural(closed.length, "pravougaonik", "pravougaonika", "pravougaonika")}, redom`}: ${closed.join("; ")}.${up ? ` Novi najveći je ${code(best.area)}.` : ""}${!taught ? " Ovo je postupak iz zadatka 84, pa su ovde zatvaranja u istoj koloni spojena u jedan korak." : ""}` });
            taught = true;
          }
          st.push({ from: start, h, id: id++ });
        }
        st = [];
      }
      snap({ x: best, up: true, done: true, answer: best.area, text: times(best), hl: ["for row in &matrix"], say: `Obrađeno je ${m} ${plural(m, "histogram", "histograma", "histograma")}, po jedan za svaki red. Odgovor je ${code(best.area)}.` });
      return f;
    },
    draw(f, { g }) {
      const y = below(g), n = g[0].length, x0 = left(n);
      const out = [counter(f.done ? "gotovo" : f.r == null ? "pre prvog reda" : `tlo: red ${f.r}`), right(`best: ${f.best}`),
        // Stubovi koji stoje na tlu su osenčeni, pa se histogram vidi u samoj tabeli.
        ...grid(g, (r, c) => (f.r != null && r > f.r ? "ghost" : inside(f.x, r, c) ? (f.up ? "found" : "active") : f.r == null ? plain(g, r, c) : r > f.r - f.hh[c] ? "seen" : "dim")),
        ...strip("heights", y, f.hh, (c) => (f.done ? "idle" : f.grow ? "active" : c === f.i ? "compare" : "idle")),
        mark.text("topen", x0 - 14, y + 66, "open", { anchor: "end", cls: "label", size: 14 })];
      f.st.forEach((s, k) => out.push(mark.cell("s" + s.id, x0 + k * P, y + 44, S, 32, s.h, { size: 15, sub: `od ${s.from}`, state: "idle" })));
      return [...out, ...formula(f.text, y + 136)];
    },
    article: [
      ["Ideja", `
        <p>Svaki pravougaonik ima donji red. Ako se za svaki red nađe najveći pravougaonik čije je dno baš tu, odgovor je najveći od njih. A za jedan red je to poznat zadatak: stubovi jedinica koji stoje na njemu čine ${concept("histogram", "histogram")}.</p>`],
      ["Visine se ne računaju iz početka", `
        <p>Visina u koloni zavisi samo od visine u redu iznad i od jednog polja: jedinica dodaje jedan, a nula vraća na nulu. Zato je dovoljan jedan niz, koji se dopunjava iz reda u red.</p>
        <pre>red 0    0 1 1 0 1 1     visine   0 1 1 0 1 1
red 1    1 1 1 1 1 0     visine   1 2 2 1 2 0
red 2    1 1 1 1 1 1     visine   2 3 3 2 3 1</pre>`],
      ["Stek iz zadatka 84, ukratko", `
        <p>Na steku su visine koje još mogu da se nastave udesno, od najniže na dnu ka najvišoj na vrhu. Kad naiđe niži stub, viši se zatvaraju: počeli su na mestu koje piše na steku, a završavaju se ovde. Novi stub nasledi početak poslednjeg zatvorenog. Zašto je to tačno objašnjeno je uz <a href="../leetcode_0084_largest_rectangle/index.html#stek">stek u jednom prolazu</a>, a sama tehnika na stranici ${concept("monotoni-stek", "Monotoni stek")}.</p>`],
      ["Zašto je tačno", `
        <p>Pravougaonik od jedinica sa dnom u redu r i visinom k traži da svaka njegova kolona ima bar k jedinica od reda r naviše, dakle da je stub bar toliko visok. I obrnuto, svaki pravougaonik unutar stubova se sastoji samo od jedinica. Dva skupa su ista, pa je i najveći isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za svaki red jedan prolaz koji dopuni visine i jedan sa stekom, u kom se svaka kolona jednom stavi i najviše jednom skine.</p>
        <p><b>Memorija, O(n).</b> Visine i stek, oba dugačka najviše koliko red.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>heights.iter_mut().zip(row)</code> daje visinu za menjanje i polje za čitanje, pa indeksi nisu potrebni. Zvezdica u <code>*height</code> piše kroz referencu.</li>
        <li>${concept("chain", "<code>chain</code>")}<code>([0])</code> na kraj svakog reda doda zamišljen stub visine 0, koji zatvori sve ostale.</li>
        <li><code>copied</code> je potreban jer <code>iter</code> daje reference, a <code>chain</code> traži da oba dela daju isti tip.</li>
        <li><code>open.clear()</code> isprazni stek, ali zadrži zauzetu memoriju. Za sve redove se ona zauzme samo jednom.</li></ul>`],
    ],
  };

  const FILES = [["brute_force", "gruba sila"], ["row_widths", "širine po redovima"], ["column_bounds", "visina i granice"]];
  LC.start({
    number: 85, title: "Maximal Rectangle", difficulty: "Teško", url: "https://leetcode.com/problems/maximal-rectangle/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Najbliži manji ili veći, i najveći pravougaonik",
      summary: "Nađi površinu najvećeg pravougaonika od samih jedinica u tabeli.",
      topics: ["Array", "Histogram"],
      techniques: ["Brute force", "Dynamic programming", "Rolling array", "Monotonic stack", "Nearest smaller element"],
      structures: ["Matrix", "Stack", "Vec"],
      rust: ["chain", "enumerate", "push and pop", "rev", "take_while", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "matrix", size: 34 }],
      presets: [
        { label: "Visok ili širok", values: { g: "011011 111110 111111 001110" } },
        { label: "LeetCode 1", values: { g: "10100 10111 11111 10010" } },
        { label: "Samo nula", values: { g: "0" } },
        { label: "Prekinut stub", values: { g: "01010 00000 11111 11111" } },
        { label: "Same jedinice", values: { g: "11111 11111 11111" } },
        { label: "Nula u sredini", values: { g: "11111 11111 11011 11111 11111" } },
        { label: "Jedan red", values: { g: "01101110" } },
      ],
      parse(v) {
        const rows = v.g.split(/[\s,;[\]"]+/).filter(Boolean);
        if (!rows.length || rows.length > 5) throw new Error("matrix: za prikaz treba od 1 do 5 redova, odvojenih razmakom.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("matrix: red sme da sadrži samo 0 i 1, na primer 0110.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("matrix: svi redovi moraju da budu iste dužine.");
        if (rows[0].length > 8) throw new Error("matrix: za prikaz je najviše 8 kolona.");
        return { g: rows.map((r) => [...r].map(Number)) };
      },
      random(rnd) {
        const m = 1 + Math.floor(rnd() * 5), n = 1 + Math.floor(rnd() * 8), p = rnd();
        return { g: Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd() < p ? 1 : 0))) };
      },
      valid: ({ g }, ans) => ans === largest(g).area,
    },
    scenes: [task, brute, widthsScene, bounds, histograms],
    compare: {
      nLabel: "strana tabele n × n",
      race: [10, 20, 50, 100],
      layouts: [["half", "pola nula"], ["dense", "2 % nula"], ["full", "same jedinice"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tabela je n × n, do najvećih dozvoljenih 200 × 200, i svaki poziv dobija drugu. U vreme ulazi i oslobađanje tabele. Gruba sila za 200 × 200 nije merena kad jedinica ima mnogo, jer bi trajala predugo.",
      verdictTitle: "Izabrano: histogram po redu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(Math.round(v * 10) / 10);
        const time = (ns) => (ns >= 1e6 ? `${num(Math.round(ns / 1e5) / 10)} ms` : ns >= 1e3 ? `${num(Math.round(ns / 100) / 10)} µs` : `${num(Math.round(ns))} ns`);
        const h = at("half", 200), d = at("dense", 200), u = at("full", 200), f = at("full", 100);
        const WHERE = { half: "pola nula", dense: "2 % nula", full: "same jedinice" };
        const lost = Object.entries(bench).map(([l, rows]) => [l, rows.flatMap((q) => FILES.filter(([k]) => q[k] != null && q.row_histograms > q[k] * 1.05).map(([k, name]) => [q.row_histograms / q[k], name, q.n])).sort((a, b) => b[0] - a[0])[0]]).filter(([, w]) => w).map(([l, [ratio, name, n]]) => `${WHERE[l]}: najviše ${x(ratio)} puta, od rešenja „${name}“ za ${n} × ${n}`);
        return `<p>Dva rešenja su linearna po broju polja, i nijedno nije uvek brže. Izabrano je ono čije je <b>najgore</b> vreme bolje: za tabelu 200 × 200 histogram po redu traje najviše ${time(Math.max(h.row_histograms, d.row_histograms, u.row_histograms))}, a visina i granice ${time(Math.max(h.column_bounds, d.column_bounds, u.column_bounds))}. Uz to je lakše obrazložiti, jer ceo teži deo već postoji u zadatku 84.</p>
        <ul><li><b>Zašto ne visina i granice:</b> kad je pola polja nula, ${x(h.column_bounds / h.row_histograms)} puta su sporije (${time(h.column_bounds)} prema ${time(h.row_histograms)}). Ali kad nula ima samo 2 %, traju ${time(d.column_bounds)} prema ${time(d.row_histograms)}, i tu su bolji izbor. Ako unapred znaš da je tabela skoro puna, uzmi njih.</li>
        <li><b>Zašto ne širine po redovima:</b> za punu tabelu 200 × 200 traju ${time(u.row_widths)}, dakle ${num(Math.round(u.row_widths / u.row_histograms))} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> već za punu tabelu 100 × 100 traje ${time(f.brute_force)}, ${num(Math.round(f.brute_force / f.row_histograms))} puta duže. Na pola praznoj tabeli je, nasuprot tome, samo ${x(h.brute_force / h.row_histograms)} puta sporija.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Koliko se pamti o redovima iznad", `
          <p>Sva rešenja idu kroz istu tabelu, a razlikuju se po tome šta su zapamtila:</p>
          <ul><li><b>Gruba sila</b> ništa, pa iste jedinice broji iznova.</li>
          <li><b>Širine</b> jedan broj za svako polje, pa je jedna dimenzija rešena unapred.</li>
          <li><b>Visina i granice</b> tri broja po koloni. U njima je sve što o redovima iznad treba znati.</li>
          <li><b>Histogram</b> jedan broj po koloni. Granice se ne pamte, nego ih stek ponovo nađe u svakom redu.</li></ul>`],
        ["Dva načina da se nađu iste granice", `
          <p>Za stub u koloni c i visina i granice i histogram računaju isto: dokle se ta visina prostire. Prvo rešenje granice nasleđuje odozgo i sužava ih. Drugo ih svaki put nađe poređenjem sa susednim stubovima. Zbir posla je sličan, ali se razlikuje gde procesor greši: kod prvog na svakoj nasumičnoj nuli, a kod drugog na svakoj promeni visine.</p>`],
        ["Kako čitati grafikon", `
          <p>Na vodoravnoj osi je strana tabele, pa i linearna rešenja rastu sa kvadratom: dvostruko veća strana znači četiri puta više polja. Uporedi rasporede. Kod „pola nula“ su sve četiri linije blizu, jer nule rano prekidaju i sporija rešenja. Kod „samih jedinica“ se razdvoje prema složenosti.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak:</b> histogram po redu.</li>
          <li><b>Zna se da nula ima malo:</b> visina i granice.</li>
          <li><b>Redovi stižu jedan po jedan:</b> oba linearna rade i tako, jer stare redove ne čitaju.</li>
          <li><b>Na razgovoru, dok se ne setiš steka:</b> širine po redovima. Kratko je, a kad jedinica ima mnogo i daleko brže od grube sile.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Širine po kolonama sa stekom.</b> Isto što i izabrano, okrenuto za 90 stepeni, ali pamti celu tabelu.</li>
          <li><b>Prefiksni zbirovi.</b> Zbir jedinica u svakom pravougaoniku se dobija iz četiri broja, pa se lako proveri da li je pun. Pravougaonika i dalje ima O(m² · n²), pa najgora složenost ostaje ista kao kod grube sile.</li>
          <li><b>Redovi kao bitovi.</b> Za svaki par redova se bitskim AND dobiju kolone koje su pune, pa se traži najduži niz jedinica. Parova redova ima m²/2, pa je složenost i dalje lošija od linearne. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
