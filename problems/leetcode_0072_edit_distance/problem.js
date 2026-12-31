// Edit Distance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, H = 450, MAX = 9;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(t === "" ? "prazno" : esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const edits = (n) => `${n} ${plural(n, "izmena", "izmene", "izmena")}`;
  const big = (n) => n.toLocaleString("sr-Latn");

  /** Cela tabela rastojanja početaka, nezavisno od scena. */
  function full(a, b) {
    const t = [[...Array(b.length + 1).keys()]];
    for (let i = 1; i <= a.length; i++) {
      t.push([i]);
      for (let j = 1; j <= b.length; j++) t[i].push(Math.min(t[i - 1][j - 1] + (a[i - 1] !== b[j - 1]), t[i - 1][j] + 1, t[i][j - 1] + 1));
    }
    return t;
  }
  /** Jedan najbolji put od kraja ka početku, sa imenima izmena. */
  function trace(t, a, b) {
    let i = a.length, j = b.length;
    const way = [[i, j]], steps = [];
    while (i || j) {
      if (i && j && t[i][j] === t[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) { if (a[i - 1] !== b[j - 1]) steps.unshift({ kind: "zameni", i: i - 1, j: j - 1, say: `${a[i - 1]} → ${b[j - 1]}` }); i--; j--; }
      else if (i && t[i][j] === t[i - 1][j] + 1) { steps.unshift({ kind: "obriši", i: i - 1, j, say: a[i - 1] }); i--; }
      else { steps.unshift({ kind: "dodaj", i, j: j - 1, say: b[j - 1] }); j--; }
      way.unshift([i, j]);
    }
    return { way, steps };
  }
  const told = (steps) => steps.map((s) => `${s.kind} ${code(s.say)}`).join(", ");

  // ---------- zajedničko crtanje ----------
  const pitch = (a) => (a.length > 7 ? 34 : 41), TOP = 62;
  const origin = (a, b) => C - ((b.length + 1) * pitch(a)) / 2;
  /** Tabela (m + 1) × (n + 1) sa slovima iznad i levo. look(i, j) daje { text, state }. */
  function table(a, b, look) {
    const P = pitch(a), S = P - 4, x0 = origin(a, b), out = [];
    [...b].forEach((c, j) => out.push(mark.text("b" + j, x0 + (j + 1) * P + S / 2, TOP - 12, c, { anchor: "middle", size: 19 })));
    [...a].forEach((c, i) => out.push(mark.text("a" + i, x0 - 16, TOP + (i + 1) * P + S / 2 + 6, c, { anchor: "middle", size: 19 })));
    for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++) {
      const { text = "", state = "idle" } = look(i, j);
      out.push(mark.cell(`v${i},${j}`, x0 + j * P, TOP + i * P, S, S, text, { state, size: String(text).length > 4 ? 10 : String(text).length > 2 ? 13 : 17 }));
    }
    return out;
  }
  /** Mesto ispod tabele, da tekst ne visi daleko od nje. */
  const under = (a) => TOP + (a.length + 1) * pitch(a);
  const line = (t, y) => mark.text("line", C, y, t, { anchor: "middle", cls: "label", size: 14 });
  const calc = (t, y) => mark.text("calc", C, y, t, { anchor: "middle", size: 18 });
  const note = (key, y, t) => mark.text(key, 16, y, t, { cls: "label", size: 14 });
  const on = (list, i, j) => list.some(([r, c]) => r === i && c === j);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko izmena deli dve reči", height: 330,
    lead: "Dozvoljeno je dodati slovo, obrisati slovo ili zameniti jedno slovo drugim. Koliko je najmanje takvih izmena potrebno da prva reč postane druga?",
    frames({ a, b }) {
      const t = full(a, b), best = t[a.length][b.length], { steps } = trace(t, a, b), f = [];
      f.push({ now: a, say: `Od reči ${q(a)} treba napraviti ${q(b)}. Svaka izmena košta 1, bez obzira na vrstu.` });
      if (a && b) {
        const naive = [...a].filter((c, i) => c !== b[i]).length + Math.max(0, b.length - a.length);
        f.push({ now: a, pairs: true, say: `Prva pomisao: uporedi slova na istim mestima. Tako ${naive === 1 ? "je potrebna" : "su potrebne"} ${edits(naive)}. ${naive > best ? "<b>To nije najmanje.</b> Jedno dodato ili obrisano slovo pomeri sve iza sebe, pa se posle njega slova poklope na drugim mestima." : "Ovde je to slučajno najbolje. Čim se neko slovo doda ili obriše u sredini, ovo pravilo promaši."}` });
      }
      let now = [...a], shift = 0;
      steps.forEach((s, k) => {
        const at = s.i + shift;
        if (s.kind === "obriši") { now.splice(at, 1); shift--; } else if (s.kind === "dodaj") { now.splice(at, 0, b[s.j]); shift++; } else now[at] = b[s.j];
        f.push({ now: now.join(""), at: s.kind === "obriši" ? -1 : at, n: k + 1, text: `${s.kind} ${s.say}`, say: `${k + 1}. izmena: ${s.kind} ${code(s.say)}. Sada piše ${q(now.join(""))}.` });
      });
      f.push({ now: b, ok: true, n: best, answer: best, say: `Najmanje: <b>${best}</b>. ${best ? "Sa manje ne može. Redova izmena te dužine obično ima više, a traži se samo njihov broj." : "Reči su iste, pa nema šta da se menja."}` });
      return f;
    },
    draw(f, { a, b }) {
      const P = 50, row = (key, word, y, state) => [...word].map((c, i) => mark.cell(key + i, C - (Math.max(a.length, b.length, 1) * P) / 2 + i * P, y, 44, 44, c, { state: state(i) }));
      const x = C - (Math.max(a.length, b.length, 1) * P) / 2 - 14;
      return [mark.text("ln", x, 108, "sada", { anchor: "end", cls: "label", size: 15 }), ...row("n", f.now, 80, (i) => (f.ok ? "found" : f.pairs ? (f.now[i] === b[i] ? "seen" : "compare") : i === f.at ? "active" : "idle")),
        mark.text("lb", x, 198, "cilj", { anchor: "end", cls: "label", size: 15 }), ...row("b", b, 170, (i) => (f.ok ? "found" : f.pairs ? (f.now[i] === b[i] ? "seen" : "compare") : "idle")),
        ...(f.text ? [mark.text("calc", C, 264, f.text, { anchor: "middle", size: 19 })] : []), mark.text("line", C, 304, f.n ? `izmena: ${f.n}` : "izmena: 0", { anchor: "middle", cls: "label", size: 15 })];
    },
    article: [
      ["Šta se traži", `
        <p>Date su dve reči. U jednom potezu se sme:</p>
        <ul><li><b>dodati</b> jedno slovo, na bilo koje mesto;</li>
        <li><b>obrisati</b> jedno slovo;</li>
        <li><b>zameniti</b> jedno slovo drugim.</li></ul>
        <p>Vraća se najmanji broj poteza. Primeri sa LeetCode-a:</p>
        <pre>horse     -> ros         3    h → r, obriši r, obriši e
intention -> execution   5</pre>
        <p>Taj broj se zove ${concept("rastojanje-izmene", "rastojanje izmene")}, ili Levenštajnovo rastojanje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Obe reči imaju od 0 do 500 slova. <b>Prazna reč je dozvoljena</b>, i tada je odgovor dužina druge.</li>
        <li>Slova su samo mala engleska, od a do z. Jednom od rešenja to pojednostavljuje pripremu.</li>
        <li>Rastojanje nikad nije veće od duže reči: zameni sva zajednička mesta, a višak dodaj ili obriši.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Poređenje po mestima.</b> Od ${code("obala")} do ${code("balon")} se na svih pet mesta slova razlikuju, a dovoljne su tri izmene. Brisanje prvog slova pomeri ostala, i tri se poklope.</li>
        <li><b>Brojanje zajedničkih slova.</b> ${code("ab")} i ${code("ba")} imaju ista slova, a rastojanje je 2. Redosled je bitan.</li>
        <li><b>Najduži zajednički niz slova.</b> Bez zamene bi rastojanje bilo m + n minus dva puta taj niz. Zamena vredi i brisanje i dodavanje za jednu cenu, pa taj obrazac daje previše.</li></ul>`],
      ["Kako se zadatak smanjuje", `
        <p>Nije potrebno razmišljati o pravim izmenama teksta. Pitanje je samo kako upariti slova: svako slovo prve reči je ili upareno sa slovom druge, ili obrisano, a svako neupareno slovo druge je dodato. Parovi se ne smeju ukrštati.</p>
        <p>Zato se odlučuje na samom kraju (ili početku) obe reči, gde postoje samo tri mogućnosti:</p>
        <pre>upari poslednja slova     +0 ako su ista, +1 ako nisu
obriši slovo prve reči    +1
dodaj slovo druge reči    +1</pre>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOW = 14;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Kod svake razlike probaj sve tri izmene", height: H,
    time: "O(3ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Ista prva slova se preskoče. Kad su različita, rekurzija proba zamenu, brisanje i dodavanje, pa zadrži najjeftiniji ishod.",
    pro: "Pravilo zadatka, prepisano u kod", con: "Isti par ostataka se rešava ogroman broj puta",
    why: [["Prednost", "Iz nje se direktno čita pravilo za tabelu."], ["Mana", "Već za dve različite reči od deset slova su to milioni poziva."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, t = full([...a].reverse(), [...b].reverse()), dist = (i, j) => t[m - i][n - j], f = [];
      // Koliko puta se koje polje poziva: svaki poziv se prosledi svojoj deci.
      const visits = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
      visits[0][0] = 1;
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        visits[i + 1][j + 1] += visits[i][j];
        if (a[i] !== b[j]) { visits[i + 1][j] += visits[i][j]; visits[i][j + 1] += visits[i][j]; }
      }
      const total = visits.flat().reduce((x, y) => x + y, 0), count = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
      let calls = 0, again = false, split = false;
      const snap = (way, hl, say, o = {}) => f.push({ way: [...way], count: count.map((r) => [...r]), calls, hl, say, ...o });
      const walk = (i, j, way) => {
        if (calls >= SHOW) return;
        calls++; count[i][j]++;
        const here = [...way, [i, j]], left = `${q(a.slice(i))} u ${q(b.slice(j))}`, seen = count[i][j] > 1 && !again;
        if (seen) again = true;
        const rep = seen ? " <b>Ovaj par ostataka je već rešavan.</b> Rekurzija to ne zna, pa kreće iz početka." : "";
        if (i === m || j === n) return snap(here, ["_ => (a.len() + b.len()) as i32,"], `Ostalo je: ${left}. Jedna strana je prazna, pa je cena dužina druge: ${m - i + n - j}.${rep}`);
        if (a[i] === b[j]) { snap(here, ["if x == y => edits(a, b),"], `Ostalo je: ${left}. Prvo slovo je isto, pa se preskače besplatno.${rep}`); return walk(i + 1, j + 1, here); }
        snap(here, ["let replace = edits(rest_a, rest_b);", "let delete = edits(rest_a, b);", "let insert = edits(a, rest_b);"], `Ostalo je: ${left}. Slova ${code(a[i])} i ${code(b[j])} su različita.${split ? "" : " Probaju se tri izmene: zamena pomera obe reči (ukoso), brisanje samo prvu (nadole), a dodavanje samo drugu (udesno)."}${rep}`);
        split = true;
        walk(i + 1, j + 1, here); walk(i + 1, j, here); walk(i, j + 1, here);
      };
      walk(0, 0, []);
      const ans = dist(0, 0);
      if (total > calls) f.push({ way: [], count: visits, calls: total, hl: ["1 + replace.min(delete).min(insert)"], say: `Prikazano je prvih ${calls} poziva, a ukupno ih je <b>${big(total)}</b>. U poljima sada piše koliko puta je koji par ostataka rešavan. Različitih parova ima samo ${(m + 1) * (n + 1)}.` });
      f.push({ way: [[0, 0]], count: visits, calls: total, ok: true, answer: ans, hl: ["edits(word1.as_bytes(), word2.as_bytes())"], say: `Najmanji ishod od početka je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const last = f.way.at(-1) ?? [-1, -1];
      return [...table(a, b, (i, j) => ({ text: f.count[i][j] ? (f.count[i][j] > 9999 ? "10⁴+" : f.count[i][j]) : "", state: i === last[0] && j === last[1] ? (f.ok ? "found" : "active") : on(f.way, i, j) ? "seen" : f.count[i][j] > 1 ? "compare" : f.count[i][j] ? "idle" : "ghost" })),
        note("calls", 30, `poziva: ${big(f.calls)}`), line("broj u polju: koliko puta je taj par ostataka rešavan", under(a) + 26)];
    },
    article: [
      ["Ideja", `
        <p>Gledaju se prva slova obe reči. Ako su ista, najbolje je upariti ih i nastaviti sa ostatkom. Ako nisu, nešto mora da se plati, a ne zna se unapred šta je najbolje. Zato se probaju sva tri poteza:</p>
        <pre>zamena      ostatak prve, ostatak druge
brisanje    ostatak prve, cela druga
dodavanje   cela prva,    ostatak druge</pre>`],
      ["Zašto se ista slova smeju upariti odmah", `
        <p>Možda bi se isplatilo ostaviti slovo za kasnije? Ne. Uzmimo najbolje rešenje u kom prva dva ista slova nisu međusobno uparena. Najviše jedno od njih je upareno sa nekim daljim slovom, jer se parovi ne ukrštaju. Taj par se raskine, a prva dva spoje. Jedno slovo ostaje bez para, ali je drugo dobilo besplatan par, pa cena nije porasla.</p>`],
      ["Zašto je tako sporo", `
        <p>Položaj u rekurziji opisuju samo dva broja: koliko slova je potrošeno u prvoj i koliko u drugoj reči. Takvih parova je (m + 1) · (n + 1). Ipak, do istog para vodi mnogo puteva: brisanje pa dodavanje, dodavanje pa brisanje, ili jedna zamena. Svaki put se ostatak rešava iznova.</p>
        <p>U poslednjim kadrovima se vidi koliko puta je koje polje rešavano.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(3ᵐ⁺ⁿ)</b> kao gornja granica: tri grane po pozivu, a dubina najviše m + n. Za dve nasumične reči od deset slova je to već u milisekundama, a od petnaest bi trajalo minutima.</p>
        <p><b>Memorija, O(m + n)</b> za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Prazna reč.</b> Kad je jedna strana potrošena, ostatak druge se ne sme zaboraviti. Njegova dužina je cena.</li>
        <li><b>Zamena troši oba slova.</b> Ako se posle zamene pomeri samo jedna reč, slova se uparuju pogrešno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sabloni-isecaka", "Šablon isečka")} ${code("[x, a @ ..]")} u jednom potezu proveri da isečak nije prazan, da ime prvom elementu i ostatku.</li>
        <li>${concept("match", "match")} nad parom isečaka pokriva sva tri slučaja, a uslov ${code("if x == y")} odvaja ista od različitih slova.</li>
        <li>Rekurzija radi nad pozajmljenim isečcima, pa se nijedan tekst ne kopira.</li></ul>`],
    ],
  };

  // ---------- 2. jedan red ----------
  const row = {
    id: "jedan_red", tab: "2. Jedan red", name: "Jedan red tabele", file: "one_row", title: "Reši sve parove početaka, red po red", height: H,
    time: "O(m · n)", space: "O(n)",
    lead: "U polju (i, j) stoji rastojanje prvih i slova prve reči od prvih j slova druge. Svako polje se dobija od tri suseda, pa je dovoljno pamtiti jedan red.",
    pro: "Petnaestak redova koda, radi za bilo kakve znakove i cene", con: "Računa celu tabelu i kad su reči skoro iste",
    why: [["Prednost", "Svaki par početaka se reši tačno jednom."], ["Mana", "Polje čeka levo polje, pa procesor ne može da računa više njih odjednom."]],
    frames({ a, b }) {
      const t = full(a, b), m = a.length, n = b.length, f = [];
      f.push({ i: 0, j: n, whole: true, hl: ["let mut row: Vec<i32> = (0..=target.len() as i32).collect();"], say: `Prvi red: od praznog teksta do prvih j slova reči ${q(b)} vodi tačno j dodavanja.` });
      let eq = false, ne = false;
      for (let i = 1; i <= m; i++) {
        f.push({ i, j: 0, hl: ["row[0] = i as i32 + 1;"], say: `${i === 1 ? "Nov red, za prvo slovo. " : ""}Do praznog teksta se stiže brisanjem: ${i}.${i === 1 ? " Pre upisa je stari broj sačuvan u <code>corner</code>, jer je to polje gore levo za sledeći korak." : ""}` });
        for (let j = 1; j <= n; j++) {
          const same = a[i - 1] === b[j - 1], d = t[i - 1][j - 1], u = t[i - 1][j], l = t[i][j - 1], v = t[i][j];
          let say;
          if (same) { say = `${code(a[i - 1])} je isto u obe reči, pa se par ne plaća: ostaje ${d} iz polja gore levo.${eq ? "" : " Druga dva suseda tada ne mogu da budu bolja."}`; eq = true; }
          else { say = `${code(a[i - 1])} i ${code(b[j - 1])} su različita. ${ne ? "" : "Zamena dolazi iz polja gore levo, brisanje odozgo, a dodavanje sleva, i svaka košta 1. "}Najmanji od ${d}, ${u} i ${l} je ${v - 1}, pa je ovde ${v}.`; ne = true; }
          f.push({ i, j, same, calc: same ? `${d} + 0 = ${v}` : `min(${d}, ${u}, ${l}) + 1 = ${v}`, hl: same ? ["let pair = corner + i32::from(x != y);"] : ["row[j + 1] = pair.min(above.min(row[j]) + 1);"], say });
        }
      }
      const { way, steps } = trace(t, a, b);
      f.push({ i: m, j: n, ok: true, way, answer: t[m][n], hl: ["row[target.len()]"], say: `Poslednje polje je odgovor: <b>${t[m][n]}</b>.${steps.length ? ` Označen je i jedan najjeftiniji put: ${told(steps)}. Za njega je potrebna cela tabela, a program čuva samo jedan red, pa zna samo broj.` : ""}` });
      return f;
    },
    draw(f, { a, b }) {
      const t = full(a, b);
      return [...table(a, b, (i, j) => {
        const done = i < f.i || (i === f.i && j <= f.j), here = i === f.i && j === f.j && !f.whole;
        const near = !f.ok && f.j > 0 && !f.whole && (f.same ? i === f.i - 1 && j === f.j - 1 : (i === f.i - 1 && (j === f.j || j === f.j - 1)) || (i === f.i && j === f.j - 1));
        return { text: done ? t[i][j] : "", state: f.ok ? (on(f.way, i, j) ? "found" : "dim") : here || (f.whole && i === 0) ? "active" : near ? "compare" : !done ? "idle" : i < f.i - 1 || (i === f.i - 1 && j < f.j - 1) ? "dim" : "seen" };
      }), line("bleda polja više nisu u memoriji", under(a) + 18), ...(f.calc ? [calc(f.calc, under(a) + 44)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Umesto da isti ostatak rešava hiljade puta, svaki par početaka se reši jednom i zapiše. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}. Pravilo je isto kao u gruboj sili, samo gleda poslednja slova umesto prvih:</p>
        <pre>isto slovo:      polje = gore levo
različito slovo: polje = 1 + min(gore levo, gore, levo)
                             zamena     brisanje dodavanje</pre>`],
      ["Kako se čita tabela", `
        <p>Korak nadole troši slovo prve reči, korak udesno slovo druge, a korak ukoso po jedno iz obe. Put od gornjeg levog do donjeg desnog ugla je zato jedan način da se prva reč pretvori u drugu. Isto ${concept("kretanje-po-mrezi", "kretanje po mreži")} je i u zadatku <a href="../leetcode_0064_minimum_path_sum/index.html">Minimum Path Sum</a>, uz dodatni kosi korak, koji je ponekad besplatan.</p>`],
      ["Dovoljan je jedan red", `
        <p>Polju trebaju tri suseda: gore, levo i gore levo. Prva dva su u ${concept("jedan-red-tabele", "jednom redu koji se prepisuje")} i sama. Polje gore levo je pregaženo jedan korak ranije, pa ga čuva promenljiva ${code("corner")}.</p>`],
      ["Zašto je tačno", `
        <p>Uzmimo najbolji način da se od prvih i slova jedne reči napravi prvih j slova druge. Poslednje slovo svake reči je ili u paru sa drugim, ili obrisano, ili dodato. U svakom slučaju ono što ostane je manji par početaka, i on mora da bude rešen najjeftinije, inače bi se i ceo način popravio. Tri suseda pokrivaju sve mogućnosti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za dve reči od 500 slova je to 250.000 polja, svako sa nekoliko poređenja.</p>
        <p><b>Memorija, O(n)</b>, jedan broj po slovu druge reči.</p>
        <p>Posebno brže od kvadrata, bar za opšti slučaj, niko ne zna, i postoje dobri razlozi da se veruje da ne može. Sledeća dva rešenja zato ne menjaju kvadrat, nego koriste nešto posebno: male odgovore, ili male razlike između suseda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::from(x != y)")} pretvara istinito u 1, a netačno u 0. Time nestaje ${code("if")}, a sa njim i grananje koje procesor ne može da pogodi.</li>
        <li>${concept("as-bytes", "as_bytes")} daje bajtove, što je za mala engleska slova isto što i znakovi. Za tekst sa kvačicama bi trebalo ići po ${code("chars")}, jer tamo jedno slovo ima više bajtova.</li>
        <li>Opseg ${code("0..=n")} se odmah skuplja u vektor, pa posebna petlja za prvi red ne treba.</li></ul>`],
    ],
  };

  // ---------- 3. dijagonale ----------
  /** Talasi: za svako polje najmanji talas koji ga je pokrio. */
  const diagonals = {
    id: "dijagonale", tab: "3. Dijagonale", name: "Talasi po dijagonalama", file: "diagonals", title: "Dokle se stiže sa 0, 1, 2... izmena", height: H,
    time: "O(n · d)", space: "O(m + n)",
    lead: "Kosi korak preko istih slova je besplatan. Zato se za svaki broj izmena pamti samo dokle se najdalje stiže na svakoj dijagonali, dok jedna ne stigne do cilja.",
    pro: "Ubedljivo najbrže kad su reči slične; d je broj izmena", con: "Kad su reči potpuno različite, sporije je od obične tabele",
    why: [["Prednost", "Posao zavisi od odgovora: za malo izmena gleda samo uzak pojas oko dijagonale."], ["Mana", "Za različite reči je pojas širok koliko i cela tabela."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, f = [], reach = new Map(), wave = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
      const snap = (o) => f.push({ wave: wave.map((r) => [...r]), ...o });
      const slide = (r, c) => { while (r < m && c < n && a[r] === b[c]) { r++; c++; } return r; };
      const fill = (k, from, to, e) => { const got = []; for (let r = from; r <= to; r++) if (wave[r][r + k] === null) { wave[r][r + k] = e; got.push([r, r + k]); } return got; };
      const goal = n - m;
      let r0 = slide(0, 0), e = 0;
      reach.set(0, r0);
      snap({ e, now: fill(0, 0, r0, 0), d: 0, hl: ["reach[zero] = slide(0, 0) as i32;"], say: `Bez ijedne izmene se iz ugla ide samo ukoso, i to dok su slova ista. ${r0 ? `Ovde je to ${r0} ${plural(r0, "slovo", "slova", "slova")}.` : "Prva slova se razlikuju (ili je reč prazna), pa se ne stiže nikud."}` });
      let first = true;
      while ((reach.get(goal) ?? -1) < m) {
        e++;
        const old = new Map(reach), lo = Math.max(-m, -e), hi = Math.min(n, e);
        for (let k = lo; k <= hi; k++) {
          const g = (x) => old.get(x) ?? -Infinity, ins = g(k - 1), rep = g(k) + 1, del = g(k + 1) + 1, raw = Math.max(ins, rep, del);
          if (raw < 0) continue;
          const row = Math.min(raw, m, n - k), to = slide(row, row + k), before = old.get(k);
          reach.set(k, to);
          const now = fill(k, before === undefined ? Math.max(0, -k) : before + 1, to, e);
          if (!now.length) continue;
          const how = raw === rep ? "zamenom, sa iste dijagonale" : raw === ins ? "dodavanjem, sa leve dijagonale" : "brisanjem, sa desne dijagonale", free = to - row;
          snap({ e, d: k, now, hl: ["let row = left.max(reach[d] + 1).max(reach[d + 1] + 1);", ...(free ? ["reach[d] = slide(row, row + d - zero) as i32;"] : [])], say: `${first ? `Talas ${e}: svaka dijagonala uzima najbolje od tri mogućnosti, sopstvenu i dve susedne iz prošlog talasa. ` : `Talas ${e}. `}Ovde se najdalje stiže ${how}, do reda ${row}.${free ? ` Zatim ${free === 1 ? "se još jedno slovo poklapa" : `se još ${free} ${plural(free, "slovo", "slova", "slova")} poklapa${free < 5 ? "ju" : ""}`}, pa se klizi besplatno do reda ${to}.` : ""}` });
          first = false;
        }
      }
      const left = wave.flat().filter((v) => v === null).length;
      snap({ e, ok: true, now: [[m, n]], d: goal, answer: e, hl: ["edits as i32"], say: `Cilj je dostignut u talasu ${e}, pa je odgovor <b>${e}</b>. Manji talasi do njega nisu stigli. ${left ? `Praznih polja je ostalo ${left}: za njih nikad nije ni pitano.` : "Ovde su reči toliko različite da je pokrivena cela tabela."}` });
      return f;
    },
    draw: (f, { a, b }) => [...table(a, b, (i, j) => ({ text: f.wave[i][j] ?? "", state: on(f.now, i, j) ? (f.ok ? "found" : "active") : f.wave[i][j] === null ? "ghost" : f.wave[i][j] === f.e ? "seen" : j - i === f.d && !f.ok ? "compare" : "idle" })),
      note("wave", 30, `talas: ${f.e}`), line("broj u polju: talas koji je do njega stigao", under(a) + 26)],
    article: [
      ["Ideja", `
        <p>Tabela se gleda naopako. Umesto „kolika je cena ovog polja“ pita se „<b>koja polja mogu da se dostignu po ceni e</b>“. Cena 0 je besplatno klizanje iz početnog ugla. Cena 1 je sve do čega se stiže jednom izmenom, pa opet besplatnim klizanjem. I tako dok se ne dostigne cilj.</p>
        <p>To je ${concept("pretraga-u-sirinu", "pretraga u širinu")}: talas po talas, a prvi koji dodirne cilj daje odgovor. Isti način razmišljanja je u zadatku <a href="../leetcode_0045_jump_game_2/index.html">Jump Game II</a>.</p>`],
      ["Zašto je dovoljno najdalje mesto", `
        <p>Na istoj dijagonali se kretanjem ukoso nikad ne gubi: ko je stigao do reda 5, ima sve mogućnosti onoga ko je stigao do reda 3, ili bolje. Rastojanje duž dijagonale ne opada. Zato se za svaku dijagonalu i svaki talas pamti samo jedan broj, najdalji red.</p>`],
      ["Odakle se stiže", `
        <ul><li><b>Zamena</b> ostaje na istoj dijagonali i prelazi u sledeći red.</li>
        <li><b>Brisanje</b> prelazi u sledeći red, ali dolazi sa dijagonale desno.</li>
        <li><b>Dodavanje</b> ostaje u istom redu, a dolazi sa dijagonale levo.</li></ul>
        <p>Posle talasa e može da bude dostignuto najviše 2e + 1 dijagonala, pa talas košta malo dok je e malo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · d)</b>, gde je d odgovor. Na 2d + 1 dijagonala svaki red se preklizi najviše jednom, a pored toga ide d talasa po najviše 2d + 1 računa. Za dve reči od 500 slova sa dvadesetak izmena to je nekoliko hiljada koraka umesto 250.000.</p>
        <p><b>U najgorem slučaju</b> je d jednako dužini i dobija se opet kvadrat, samo sa skupljim korakom. Na nasumičnim rečima se to i vidi u merenju.</p>
        <p><b>Memorija, O(m + n)</b>, po jedan broj za dijagonalu.</p>`],
      ["Zamke", `
        <ul><li><b>Stara i nova vrednost.</b> Niz se prepisuje u mestu, pa leva dijagonala u trenutku čitanja već pripada novom talasu. Zato njenu staru vrednost čuva ${code("left")}.</li>
        <li><b>Izlazak iz tabele.</b> Dijagonala se završava na kraju jedne ili druge reči. ${code("last")} zaustavlja red na tom mestu.</li>
        <li><b>Nedostignuta dijagonala.</b> Njena vrednost mora da bude toliko mala da joj ni dodata jedinica ne pomogne, a da se pri tom ne prelije.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("slide")} je zatvorenje (closure): vidi ${code("a")} i ${code("b")} iz okoline, pa ih ne treba prosleđivati.</li>
        <li>${concept("const", "const")} unutar funkcije važi samo u njoj. ${code("i32::MIN / 2")} ostavlja mesta za sabiranje.</li>
        <li>Dijagonale mogu da budu negativne, a indeksi ne. Pomeraj ${code("zero")} sve prebaci u pozitivne brojeve.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const HB = 480;
  const bits = {
    id: "bitovi", tab: "4. Kolona u bitovima", name: "Kolona kao bitovi", file: "bit_columns", best: true, technique: ["Myers' bit-parallel algorithm"], title: "64 polja tabele jednom naredbom", height: HB,
    time: "O(m · n / 64)", space: "O(m)",
    lead: "Susedna polja se razlikuju najviše za jedan. Kolona se zato ne pamti kao brojevi, nego kao dva niza bitova: gde raste i gde opada. Cela sledeća kolona se dobije sa petnaestak naredbi.",
    pro: "Vreme ne zavisi od reči, a desetine puta je manje od obične tabele", con: "Naredbe se ne vide iz zadatka; radi samo kad svaka izmena košta isto",
    why: [["Zašto je izabrano", "Najbolji najgori slučaj: za najduže dozvoljene reči je daleko ispred svih."], ["Kada ne", "Za vrlo slične reči su talasi po dijagonalama brži, a za kratke je dovoljan jedan red."]],
    frames({ a, b }) {
      const [x, y] = a.length >= b.length ? [a, b] : [b, a], m = x.length, n = y.length, t = full(x, y), f = [];
      const snap = (o) => f.push({ x, y, ...o });
      const swap = a.length >= b.length ? "" : ` Druga reč je duža, pa su zamenile mesta: rastojanje je isto u oba smera.`;
      if (!n) { snap({ c: 0, ok: true, answer: m, hl: ["return long.len() as i32;"], say: m ? `Kraća reč je prazna, pa je odgovor dužina duže: <b>${m}</b>.` : "Obe reči su prazne. Odgovor je <b>0</b>." }); return f; }
      snap({ c: 0, hl: ["up: u64::MAX,"], say: `Duža reč ${q(x)} ide nadole, po jedan bit za svako slovo.${swap} Prva kolona tabele je 0, 1, 2, 3..., dakle svako polje je za 1 veće od onog iznad. Zato u njoj svuda piše +1, a sam broj se pamti samo za dno: ${m}.` });
      for (let j = 1; j <= n; j++) {
        const hits = [...x].filter((c) => c === y[j - 1]).length, s0 = t[m][j - 1], s1 = t[m][j], one = j === 1;
        snap({ c: j - 1, next: j, stage: 1, hl: ["let same = block.places[usize::from(c - b'a')];"], say: `Slovo ${code(y[j - 1])}. ${one ? "Unapred je zapisano na kojim mestima duge reči stoji koje slovo, pa se red bitova samo pročita. " : ""}${hits ? `Jedinica ${hits === 1 ? "je jedna" : `ima ${hits}`}.` : "Tog slova nema, pa su svi bitovi nula."}` });
        snap({ c: j - 1, next: j, stage: 2, hl: ["let equal = (((free & up).wrapping_add(up)) ^ up) | free | down;"], say: one ? `Sledeće pitanje za svaki red: da li je novo polje <b>jednako polju gore levo</b>? Jeste kad je slovo isto, ali i kad je susedno polje već manje. Druga mogućnost se prenosi niz kolonu, red po red, i baš to radi prenos pri običnom sabiranju.` : "Redovi u kojima je novo polje jednako onom gore levo. Prenos kroz uzastopne +1 obavi sabiranje." });
        snap({ c: j, stage: 3, hl: ["block.up = minus_above | !(touched | plus_above);", s1 > s0 ? "score += (plus >> last_bit & 1) as i32;" : s1 < s0 ? "score -= (minus >> last_bit & 1) as i32;" : "block.down = plus_above & touched;"], say: `${one ? "Iz toga se, samo bitovskim naredbama, dobiju razlike prema levoj koloni, a iz njih nova kolona razlika. " : "Nova kolona razlika. "}U poslednjem redu je razlika prema levoj koloni ${s1 > s0 ? "+1" : s1 < s0 ? "−1" : "0"}, pa je na dnu ${s0 === s1 ? `i dalje ${s1}` : `sada ${s1}`}.` });
      }
      snap({ c: n, ok: true, answer: t[m][n], hl: ["// Od cele kolone treba"], say: `Sva slova kraće reči su pročitana. Broj na dnu poslednje kolone je odgovor: <b>${t[m][n]}</b>. Ostala polja tabele nikad nisu ni izračunata kao brojevi.` });
      return f;
    },
    draw(f) {
      const { x, y } = f, m = x.length, n = y.length, t = full(x, y), P = m > 7 ? 33 : 40, S = P - 4, top = 56, gap = 24;
      const wide = (n + 1) * P + gap + 3 * 48, x0 = C - wide / 2 + 14, out = [], sign = (d) => (d > 0 ? "+1" : d < 0 ? "−1" : "0");
      [...y].forEach((c, j) => out.push(mark.text("b" + j, x0 + (j + 1) * P + S / 2, top - 12, c, { anchor: "middle", size: 19 })));
      [...x].forEach((c, i) => out.push(mark.text("a" + i, x0 - 16, top + i * P + S / 2 + 6, c, { anchor: "middle", size: 19 })));
      for (let j = 0; j <= n; j++) {
        for (let i = 1; i <= m; i++) {
          const d = t[i][j] - t[i - 1][j], done = j <= f.c;
          out.push(mark.cell(`v${i},${j}`, x0 + j * P, top + (i - 1) * P, S, S, done ? sign(d) : "", { size: 14, state: !done ? "ghost" : f.ok ? "dim" : j < f.c ? "dim" : f.stage === 3 ? "active" : "seen" }));
        }
        const show = j <= f.c;
        out.push(mark.cell(`s${j}`, x0 + j * P, top + m * P + 10, S, S, show ? t[m][j] : "", { size: 16, state: !show ? "ghost" : f.ok && j === n ? "found" : j < f.c ? "dim" : j === f.c ? (f.stage === 3 ? "active" : "idle") : "idle" }));
      }
      out.push(mark.text("ls", x0 - 8, top + m * P + 10 + S / 2 + 5, "dno", { anchor: "end", cls: "label", size: 14 }));
      const xb = x0 + (n + 1) * P + gap, j = f.next ?? f.c;
      if (f.stage) ["isto", "koso", "levo"].forEach((name, k) => {
        if (f.stage < k + 1) return;
        out.push(mark.text("h" + k, xb + k * 48 + S / 2, top - 12, name, { anchor: "middle", cls: "label", size: 14 }));
        for (let i = 1; i <= m; i++) {
          const v = k === 0 ? +(x[i - 1] === y[j - 1]) : k === 1 ? +(t[i][j] === t[i - 1][j - 1]) : t[i][j] - t[i][j - 1];
          out.push(mark.cell(`h${k},${i}`, xb + k * 48, top + (i - 1) * P, S, S, k === 2 ? sign(v) : v, { size: 14, state: !v ? "ghost" : f.stage === k + 1 ? "compare" : "seen" }));
        }
      });
      return [...out, mark.text("line", C, top + (m + 1) * P + 38, "u tabeli: razlika prema polju iznad; levo: razlika prema levoj koloni", { anchor: "middle", cls: "label", size: 14 }), mark.text("line2", C, top + (m + 1) * P + 58, f.stage ? "isto: slovo je isto; koso: polje je jednako onom gore levo" : "u memoriji je uvek samo jedna kolona", { anchor: "middle", cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `
        <p>U tabeli rastojanja se dva susedna polja, gornje i donje ili levo i desno, razlikuju <b>najviše za 1</b>: jedno slovo više menja odgovor najviše za jednu izmenu. Kolona od 500 brojeva se zato može zapisati kao 500 razlika, a svaka je +1, 0 ili −1.</p>
        <p>Za tri mogućnosti su dovoljna dva bita. ${code("up")} ima jedinicu tamo gde je +1, a ${code("down")} gde je −1. Šezdeset četiri reda staju u dva broja od 64 bita, i sa njima se računa odjednom. Postupak je objavio Džin Majers (Gene Myers) 1999. godine.</p>`],
      ["Od kolone do kolone", `
        <p>Za svako slovo kraće reči, i za sva 64 reda istovremeno:</p>
        <ol><li>Pročitaj gde u dugoj reči stoji to slovo (${code("same")}).</li>
        <li>Odredi gde je novo polje jednako polju gore levo (${code("equal")}).</li>
        <li>Iz toga i starih razlika po redovima dobij razlike prema levoj koloni (${code("plus")} i ${code("minus")}).</li>
        <li>Pomeri ih za jedan red, pa iz njih dobij nove razlike po redovima.</li></ol>
        <p>Koraci 3 i 4 su čista logika. Primer: ako je gornje staro polje za 1 veće od polja iznad sebe, a novo je jednako onom gore levo, onda je novo za 1 <b>manje</b> od levog. U kodu je to ${code("minus = up &amp; equal")}.</p>`],
      ["Zašto sabiranje", `
        <p>Drugi korak je jedini u kom red zavisi od reda iznad u istoj koloni. Ako je na nekom mestu polje jednako gore levom, a ispod njega stara kolona raste za 1, onda to važi i za sledeći red, i tako dok god se nižu jedinice u ${code("up")}.</p>
        <p>Tačno tako se ponaša prenos pri sabiranju: jedinica dodata na početak niza jedinica putuje do njegovog kraja. Procesor taj prenos kroz 64 bita obavi jednom naredbom.</p>
        <pre>up            0 1 1 1 1 0     čita se zdesna
pogodak       0 0 0 0 1 0
zbir          1 0 0 0 0 0     prenos je prošao kroz sve</pre>`],
      ["Reč duža od 64 slova", `
        <p>Kolona se podeli na blokove od po 64 reda. Iz jednog u sledeći prelaze samo dva bita: razlika prema levoj koloni u poslednjem redu bloka, ${code("plus_in")} i ${code("minus_in")}. Isti posao radi prenos kod ${concept("sabiranje-po-blokovima", "sabiranja po blokovima")}.</p>
        <p>U prvi blok odozgo uvek ulazi +1. Iznad njega je nulti red tabele, 0, 1, 2, 3..., a on udesno raste.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n / 64).</b> Za dve reči od 500 slova je to 8 blokova puta 500 slova, dakle 4.000 koraka umesto 250.000. Deljenje stalnim brojem se obično ne piše, ali je ovde ono cela razlika. Isto važi za zadatak <a href="../leetcode_0044_wildcard_matching/index.html">Wildcard Matching</a>.</p>
        <p><b>Memorija, O(m).</b> Po bloku 28 brojeva: 26 za slova i dva za razlike. Za 500 slova je to 1,8 KB.</p>
        <p>Duža reč namerno ide u bitove. Za 500 i 10 slova je to 8 · 10 = 80 koraka, a obrnuto bi bilo 1 · 500.</p>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Prenos sme da ispadne sa vrha broja. Obično ${code("+")} bi u probnoj verziji prekinulo program, pa stoji ${concept("wrapping-add", "wrapping_add")}.</li>
        <li><b>Višak bitova.</b> Kad dužina nije deljiva sa 64, bitovi iznad kraja reči sadrže besmislene vrednosti. Ne smetaju, jer sve ide samo naviše, a čita se tačno bit ${code("last_bit")}.</li>
        <li><b>Prazna reč.</b> Bez blokova nema ni poslednjeg bita, pa se taj slučaj reši odmah.</li>
        <li><b>Samo za jednake cene.</b> Kad bi zamena koštala 2 ili 3, razlike suseda više ne bi bile ograničene na tri vrednosti. Tada važi običan red tabele.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Struktura ${code("Block")} je definisana unutar funkcije, jer nikom drugom ne treba, a i da bi se kod mogao nalepiti u LeetCode.</li>
        <li>${concept("chunks", "chunks(64)")} deli reč na komade, a poslednji sme da bude kraći.</li>
        <li>${code("(plus_in, minus_in) = (...)")} dodeljuje dve postojeće promenljive odjednom.</li>
        <li>Kod ${concept("pomeranje-bitova", "pomeranja")} je redosled računanja drugačiji nego u jeziku C: ${code("plus &gt;&gt; 5 &amp; 1")} prvo pomera, pa tek onda maskira.</li></ul>`],
    ],
  };

  LC.start({
    number: 72, title: "Edit Distance", difficulty: "Srednje", url: "https://leetcode.com/problems/edit-distance/",
    meta: {
      date: "2026-12-13",
      card: "slican-tekst",
      summary: "Najmanji broj dodavanja, brisanja i zamena slova od jedne reči do druge.",
      topics: ["Grid traversal", "Bit manipulation", "Edit distance", "Recursion", "Strings"],
      techniques: ["Dynamic programming", "Brute force", "Rolling array", "Myers' bit-parallel algorithm", "Breadth-first search", "Recursion"],
      structures: ["Matrix", "Array", "String", "Vec"],
      rust: ["as_bytes", "chunks", "const", "enumerate", "match", "match guards", "Bit shifts", "Slice patterns", "wrapping_add"],
    },
    input: {
      fields: [{ id: "word1", label: "word1", size: 12 }, { id: "word2", label: "word2", size: 12 }],
      presets: [
        { label: "Pomerena slova", values: { word1: "obala", word2: "balon" } },
        { label: "LeetCode 1", values: { word1: "horse", word2: "ros" } },
        { label: "LeetCode 2", values: { word1: "intention", word2: "execution" } },
        { label: "Jedna greška", values: { word1: "programer", word2: "pogramer" } },
        { label: "Ništa zajedničko", values: { word1: "kula", word2: "more" } },
        { label: "Prazna reč", values: { word1: "", word2: "abc" } },
        { label: "Iste reči", values: { word1: "sat", word2: "sat" } },
      ],
      parse(v) {
        const [a, b] = ["word1", "word2"].map((k) => {
          const s = v[k].trim().replace(/^"|"$/g, "");
          if (!/^[a-z]*$/.test(s)) throw new Error(`${k}: dozvoljena su samo mala slova od a do z.`);
          if (s.length > MAX) throw new Error(`${k}: za prikaz treba najviše ${MAX} slova.`);
          return s;
        });
        return { a, b };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), k = 1 + r(5), word = () => Array.from({ length: r(8) }, () => "abcde"[r(k)]).join(""); return { a: word(), b: word() }; },
      /** Pretraga u širinu po parovima (i, j), bez tabele. */
      valid({ a, b }, v) {
        let now = new Set(["0,0"]), seen = new Set();
        for (let e = 0; ; e++) {
          const todo = [...now], next = new Set();
          for (const k of todo) {
            if (seen.has(k)) continue;
            seen.add(k);
            const [i, j] = k.split(",").map(Number);
            if (i === a.length && j === b.length) return v === e;
            if (i < a.length && j < b.length) { if (a[i] === b[j]) todo.push(`${i + 1},${j + 1}`); else next.add(`${i + 1},${j + 1}`); }
            if (i < a.length) next.add(`${i + 1},${j}`);
            if (j < b.length) next.add(`${i},${j + 1}`);
          }
          now = next;
        }
      },
    },
    scenes: [task, brute, row, diagonals, bits],
    compare: {
      nLabel: "dužina prve reči",
      layouts: [["random", "nasumične reči"], ["typos", "kopija sa retkim greškama"], ["short", "druga je deset puta kraća"]],
      race: [5, 10],
      benchNote: "Svaki poziv dobija druge dve reči. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pravljenje reči se ne meri, a oslobađanje da, isto za sva rešenja. Gruba sila je merena do 10 slova. Zadatak dozvoljava do 500.",
      verdictTitle: "Izabrano: kolona kao bitovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("random", 500), t = at("typos", 500), s = at("random", 5), g = at("random", 10);
        return `<p>Jedino ima najgori slučaj koji nije pun kvadrat, i vreme mu ne zavisi od toga kakve su reči. Za dve reči od 500 slova traje ${us(a.bit_columns)} µs.</p>
        <ul><li><b>Zašto ne jedan red:</b> ${x(a.one_row / a.bit_columns)} puta sporije, ${us(a.one_row)} µs. Ipak, to je rešenje koje treba znati napamet: kratko je, radi za svaku vrstu teksta i za različite cene izmena. Na razgovoru za posao piši njega.</li>
        <li><b>Zašto ne dijagonale:</b> na nasumičnim rečima su ${x(a.diagonals / a.bit_columns)} puta sporije.</li>
        <li><b>Gde izabrano gubi:</b> kad su reči skoro iste. Sa jednom greškom na oko dvadeset slova dijagonale za 500 slova traju ${us(t.diagonals)} µs, a bitovi ${us(t.bit_columns)} µs, dakle ${x(t.bit_columns / t.diagonals)} puta duže. Ako unapred znaš da su tekstovi slični, kao kod poređenja dve verzije istog fajla, uzmi dijagonale. Gubi i na rečima od nekoliko slova, jer priprema tabelu za 26 slova: za 5 slova ${x(s.bit_columns)} ns prema ${x(s.one_row)} ns kod jednog reda.</li>
        <li><b>Zašto ne gruba sila:</b> za 10 nasumičnih slova traje ${us(g.brute_force / 1000)} ms.</li></ul>`;
      },
      article: [
        ["Jedna tabela, četiri načina", `
          <p>Sva rešenja zapravo traže najjeftiniji put kroz istu mrežu.</p>
          <ul><li><b>Gruba sila</b> prođe svaki put posebno.</li>
          <li><b>Jedan red</b> obiđe svako polje jednom, red po red.</li>
          <li><b>Dijagonale</b> obiđu samo polja do kojih se jeftino stiže.</li>
          <li><b>Bitovi</b> obiđu sva polja, ali 64 odjednom.</li></ul>`],
        ["Dve različite uštede", `
          <p>Dijagonale koriste osobinu <b>ulaza</b>: ako su reči slične, većina tabele nije bitna. Kad ta osobina izostane, uštede nema, a ostaje složeniji korak, pa su tada sporije i od obične tabele.</p>
          <p>Bitovi koriste osobinu <b>tabele</b>: susedi se uvek razlikuju najviše za jedan, kakve god reči bile. Zato im je vreme isto za svaki ulaz iste veličine.</p>
          <p>Ozbiljne biblioteke kombinuju obe ideje: računaju samo blokove bitova u pojasu oko dijagonale.</p>`],
        ["Redosled kriterijuma na delu", `
          <p>Na sličnim rečima su dijagonale brže, pa izbor nije očigledan. Presuđuje najgori slučaj: za najduže dozvoljene reči bez ičeg zajedničkog bitovi su najmanje jedan red veličine ispred svih, a na sličnim zaostaju za desetak mikrosekundi.</p>
          <p>Cena je čitljivost. Iz petnaest redova logike se ne vidi šta rade, i bez komentara i testova to niko ne bi smeo da menja. Zato testovi posebno proveravaju dužine oko 64 i 128, gde blokovi prelaze jedan u drugi.</p>`],
        ["Gde se koristi", `
          <p>Predlozi za pogrešno otkucanu reč, poređenje verzija fajla, traženje sličnih imena u bazi, poređenje delova DNK. Za reči iz rečnika je običan red tabele sasvim dovoljan. Bitovi i dijagonale zatrebaju kad su tekstovi dugački ili kad ih ima na milione.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela m × n.</b> Isti račun kao jedan red, uz više memorije. Potrebna je kad se traže i same izmene, jer se one čitaju unazad kroz tabelu, kao na kraju scene <a href="#jedan_red">Jedan red</a>.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Isti parovi početaka, drugim redosledom i uz skuplje pozive. Vidi ${concept("memoizacija", "memoizaciju")}.</li>
          <li><b>Skraćivanje zajedničkog početka i kraja.</b> Korisna priprema za svako od rešenja, ali nije poseban pristup.</li>
          <li><b>Hiršbergov postupak.</b> Daje i same izmene uz O(n) memorije, što zadatak ne traži.</li>
          <li><b>Metoda četiri Rusa.</b> Deli tabelu na male kvadrate sa unapred izračunatim odgovorima. Istorijski važna, a u praksi sporija od bitova.</li>
          <li><b>Samo umetanje i brisanje, bez zamene.</b> To je drugi zadatak, onaj koji rešava <code>git diff</code>: <a href="../../algorithms/myers_diff/index.html">Myers diff</a>.</li></ul>`],
      ],
    },
  });
})();
