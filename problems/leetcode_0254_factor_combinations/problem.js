// Factor Combinations: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ways = (n) => `${n} ${plural(n, "rastavljanje", "rastavljanja", "rastavljanja")}`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const MAX_N = 100;

  // ---------- račun ----------
  const times = (a) => a.join(" · ");
  const divisors = (n) => range(2, n - 1).filter((d) => n % d === 0);
  /** Najveći broj čiji kvadrat staje u n. */
  const root = (n) => { let r = 1; while ((r + 1) * (r + 1) <= n) r++; return r; };
  /** Sva rastavljanja sa rastućim činiocima, redom po prvom činiocu. */
  const solve = (n, from = 2) => range(from, root(n)).filter((d) => n % d === 0).flatMap((d) => [[d, n / d], ...solve(n / d, d).map((t) => [d, ...t])]);
  /** Koliko ih ima, drugim putem: činioci se nude jedan po jedan, kao u rancu. */
  const count = (n) => {
    const w = Array(n + 1).fill(0);
    w[1] = 1;
    for (let d = 2; d <= n; d++) for (let p = d; p <= n; p += d) w[p] += w[p / d];
    return n === 1 ? 0 : w[n] - 1;
  };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Izabrani činioci i ostatak, kao proizvod. */
  const product = (y, chosen, rest, o = {}) => {
    const all = [...chosen, rest], m = [label("pl", 20, y - 10, o.name ?? "izabrano · ostatak")];
    all.forEach((v, i) => {
      const last = i === all.length - 1;
      m.push(mark.cell(last ? "rest" : "c" + i, 20 + i * 66, y, 50, 40, v, { size: 18, state: last ? o.state ?? "compare" : "seen" }));
      if (!last) m.push(mark.text("x" + i, 78 + i * 66, y + 26, "·", { anchor: "middle", size: 20 }));
    });
    return m;
  };
  /** Nađena rastavljanja, po šest u redu; `last` ističe poslednje. */
  const foundRows = (y, found, last) => [
    label("fl", 20, y - 9, found.length ? `nađeno: ${found.length}` : "nađeno: ništa"),
    ...found.map((c, i) => mark.cell("f" + c.join("_"), 20 + (i % 6) * 120, y + Math.floor(i / 6) * 36, 114, 30, times(c), { size: Math.min(14, Math.floor((106 / (times(c).length * 0.6)) * 2) / 2), state: !last || i === found.length - 1 ? "found" : "seen" }))];
  /** Red kandidata od 2 do korena; stanje zavisi od početka i ostatka. */
  const candidates = (y, list, state, name) => [label("kl", 20, y - 10, name), ...list.map((d, i) => mark.cell("k" + d, 20 + i * 52, y, 46, 36, d, { size: 17, state: state(d) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki činilac ima svog para", height: 330,
    lead: "Broj n treba napisati kao proizvod na sve moguće načine, od činilaca većih od 1 i manjih od n. Redosled činilaca nije važan.",
    frames({ n }) {
      const all = solve(n), d = divisors(n), f = [];
      if (!all.length) {
        f.push({ say: n === 1 ? "Broj 1 nema nijedan činilac veći od 1." : `Traže se brojevi između 1 i ${n} koji dele ${n}.` });
        f.push({ done: true, answer: [], say: n === 1 ? "Odgovor je <b>prazan spisak</b>." : `Nema nijednog: ${n} je prost broj. Zapis „${n}“ sam za sebe se ne računa, jer činioci moraju da budu manji od n. Odgovor je <b>prazan spisak</b>.` });
        return f;
      }
      const r = root(n), square = r * r === n, more = all.find((t) => t.length === 3), mixed = all.find((t) => new Set(t).size > 1);
      f.push({ show: "all", say: `Broj ${n} deli ${d.length} ${plural(d.length, "broj", "broja", "brojeva")} između 1 i ${n}: ${d.join(", ")}. Svaki činilac svakog rastavljanja mora da bude jedan od njih.` });
      f.push({ show: "pairs", say: `Delioci idu u parovima, spolja ka sredini: ${d.slice(0, Math.ceil(d.length / 2)).map((v) => `${v} · ${n / v}`).join(", ")}.${square ? ` Broj ${r} je par sam sebi, jer je ${n} kvadrat.` : ""} Proizvod para je uvek ${n}.` });
      f.push({ show: "small", say: `U svakom paru jedan nije veći od korena iz ${n}, a to je ${square ? r : `između ${r} i ${r + 1}`}. Da su oba veća, i proizvod bi bio veći od ${n}. <b>Dovoljno je zato probati brojeve do ${r}</b>, a veći iz para se dobije deljenjem.` });
      if (more) f.push({ show: "deep", three: more, say: `Od svakog para nastaju duža rastavljanja kad se i veći deli dalje: ${more[0]} · ${n / more[0]}, pa ${times(more)}. To je isti zadatak nad manjim brojem.` });
      if (mixed) f.push({ show: "order", mixed, say: `Zamka: ${times([...mixed].reverse())} i ${times(mixed)} su isto rastavljanje. Ako <b>nijedan činilac nije manji od prethodnog</b>, svako ima samo jedan zapis i ne može da se ponovi.` });
      f.push({ done: true, answer: all, say: `Ukupno: <b>${ways(all.length)}</b>. Sam broj ${n} se ne računa.` });
      return f;
    },
    draw(f, { n }) {
      const d = divisors(n), k = d.length, x = (i) => (W - k * 62) / 2 + i * 62, small = (v) => v * v <= n;
      const m = [center("n", 34, `n = ${n}`, 20)];
      if (f.done) return [...m, ...(k ? [] : [center("e", 130, "nema nijednog rastavljanja", 18)]), ...foundRows(180, f.answer)];
      if (!k) return m;
      const paired = f.show !== "all", look = (v) => (!paired ? "idle" : small(v) ? "active" : f.show === "pairs" ? "compare" : "dim");
      m.push(...d.map((v, i) => mark.cell("d" + v, x(i), 130, 56, 40, v, { size: 18, state: look(v) })));
      if (paired) d.slice(0, Math.floor(k / 2)).forEach((v, i) => m.push(mark.arc("a" + v, x(i) + 28, x(k - 1 - i) + 28, 126, { state: "seen", lift: 14 + (Math.floor(k / 2) - i) * 11 })));
      if (f.show === "small") m.push(center("t", 226, "plavi se isprobavaju, ostali se dobiju deljenjem", 16));
      if (f.three) m.push(center("t1", 226, `${f.three[0]} · ${n / f.three[0]}`), center("t2", 262, times(f.three)));
      if (f.mixed) m.push(center("o1", 226, `${times([...f.mixed].reverse())}  =  ${times(f.mixed)}`), label("o2", W / 2, 260, "zadržava se samo zapis u kom činioci ne opadaju", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code(12)} su tri rastavljanja: 2 · 6, 3 · 4 i 2 · 2 · 3. Za ${code(37)} i ${code(1)} nema nijednog. Činioci moraju da budu veći od 1 i manji od n, pa se ni 1 · 12 ni samo 12 ne računaju.</p>`],
      ["Ključno zapažanje", `
        <p>Ako je n = a · b i a ≤ b, onda je a · a ≤ n. Manji činilac zato nikad nije veći od korena, a veći je određen deljenjem. Za n = 10.000.000 to znači 3.161 proba umesto deset miliona.</p>
        <p>Isto važi i usred posla: kad je deo činilaca već izabran, preostali broj se deli po istom pravilu, do <b>svog</b> korena.</p>`],
      ["Šta je isto rastavljanje", `
        <p>Redosled ne pravi razliku, pa se dogovori jedan zapis: činioci ne opadaju. Isti dogovor je i kod ${concept("kombinacije", "kombinacija")}. Jednaki susedni smeju, jer je 2 · 2 · 3 ispravno. Zato sledeći činilac kreće od prethodnog, a ne od prvog većeg.</p>`],
      ["Koliko rastavljanja može da bude", `
        <p>Obično malo, ali ima izuzetaka. Za 96 ih je 18, za 5.040 ih je 391, a od svih dozvoljenih brojeva najviše ih ima 9.979.200: čak 129.295. Za takav broj najveći deo vremena odlazi na upisivanje samog odgovora.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 10.000.000, pa kvadrat svakog probanog činioca staje u 32 bita.</li>
        <li>Rastavljanja smeju da budu bilo kojim redom, a i činioci u njima.</li></ul>`],
    ],
  };

  // ---------- 1. svi brojevi ----------
  const every = {
    id: "svi_brojevi", tab: "1. Svi brojevi", name: "Svi brojevi redom", file: "all_factors", technique: ["Backtracking", "Brute force"], title: "Deli dok ne ostane 1", height: 340,
    time: "O(n · K)", space: "O(log n)",
    lead: "Sledeći činilac je bilo koji broj od prethodnog do ostatka, ako ga deli. Kad od ostatka ostane 1, rastavljanje je gotovo.",
    pro: "Najkraći opis zadatka, bez ikakvog zapažanja o korenu", con: "Prelazi milione brojeva koji ne mogu da dele ostatak",
    why: [["Prednost", "Dobar uzor za proveru bržih rešenja na malim brojevima."], ["Mana", "I za prost broj prođe kroz sve brojeve do njega samog."]],
    frames({ n }) {
      const f = [], found = [], chosen = [];
      let tried = 0, toldEmpty = false, toldLeaf = false;
      const snap = (o) => f.push({ chosen: [...chosen], found: found.map((c) => [...c]), tried, ...o });
      snap({ rest: n, from: 2, hl: ["split(2, n, &mut Vec::new(), &mut found);"], say: n === 1 ? "Ostatak je već 1, a ništa nije izabrano." : `Ništa nije izabrano, i ostatak je ceo broj ${n}. Probaće se svaki broj od 2 do ${n}.` });
      const split = (from, rest) => {
        if (rest === 1) {
          if (chosen.length > 1) {
            found.push([...chosen]);
            snap({ rest, from, leaf: true, hl: ["found.push(chosen.clone());"], say: `Ostalo je 1, pa je ${times(chosen)} gotovo.${toldLeaf ? "" : " Upisuje se kopija, jer se <code>chosen</code> odmah zatim menja."}` });
            toldLeaf = true;
          } else if (n > 1) snap({ rest, from, alone: true, hl: ["if chosen.len() > 1 {"], say: `Na red je došao i sam broj ${n}. Ostatak je 1, ali je činilac samo jedan, pa se to <b>ne upisuje</b>.` });
          return;
        }
        if (from > rest) {
          snap({ rest, from, empty: true, hl: ["for d in from..=rest {"], say: `Ostatak ${rest} je manji od poslednjeg činioca, ${from}. Nema šta da se proba${toldEmpty ? "." : ": rastavljanje sa manjim činiocem na kraju je već nađeno drugim redom."}` });
          toldEmpty = true;
          return;
        }
        const start = tried;
        for (let d = from; d <= rest; d++) {
          tried++;
          if (rest % d) continue;
          chosen.push(d);
          if (d < rest) snap({ rest: rest / d, from: d, hit: d, hl: ["chosen.push(d);", "split(d, rest / d, chosen, found);"], say: `Broj ${d} deli ${rest}, i ostaje ${rest / d}. ${f.length < 2 ? `Dalje se traži od ${d} naviše, da se isti proizvod ne bi javio i drugim redom.` : `Dalje od ${d}.`}` });
          split(d, rest / d);
          chosen.pop();
        }
        if (chosen.length === 0) snap({ rest, from, over: true, hl: ["for d in from..=rest {"], say: `Kraj spoljašnje petlje. Samo ona je probala ${rest - from + 1} ${plural(rest - from + 1, "broj", "broja", "brojeva")}, a sa svim unutrašnjim ih je ${tried - start}.` });
      };
      split(2, n);
      snap({ rest: n, from: 2, done: true, answer: found.map((c) => [...c]), hl: ["pub fn get_factors"], say: found.length ? `${found.length === 1 ? "Nađeno je" : "Nađeno ih je"} <b>${found.length}</b>, uz ${tried} ${plural(tried, "probu", "probe", "proba")}.` : `Rastavljanja nema: <b>prazan spisak</b>${n > 1 ? `, posle ${tried} ${plural(tried, "probe", "probe", "proba")}` : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const m = [...product(44, f.done ? [] : f.chosen, f.rest, { name: f.done ? "n" : "izabrano · ostatak", state: f.leaf ? "found" : f.alone || f.empty ? "ghost" : "compare" }), label("tr", 740, 34, `proba do sada: ${f.tried}`, { anchor: "end" })];
      // traka svih brojeva od 2 do n; istaknut je deo kroz koji prolazi trenutna petlja
      const x = (v) => 20 + ((v - 2) / Math.max(1, n - 1)) * 720, live = !f.leaf && !f.alone && !f.empty && !f.done && f.rest > 1;
      const t = f.done ? "kraj" : f.leaf ? "ostatak je 1" : f.alone ? "samo jedan činilac" : f.empty ? `od ${f.from} do ${f.rest}: nijedan broj` : f.rest === 1 ? "nema šta da se deli" : `petlja sada ide od ${f.from} do ${f.rest}`;
      m.push(label("bl", 20, 122, t));
      if (n > 1) {
        m.push(mark.cell("bar", 20, 132, 720, 20, "", { state: "idle" }));
        if (live) m.push(mark.cell("part", x(f.from), 134, x(f.rest + 1) - x(f.from), 16, "", { state: "compare" }));
        m.push(label("b0", 20, 172, 2, { size: 12 }), label("b1", 740, 172, n, { anchor: "end", size: 12 }));
      }
      return [...m, ...foundRows(214, f.found, !f.done && f.leaf)];
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")}: izaberi činilac, podeli broj njime, reši isti zadatak za ostatak, pa činilac skini i probaj sledeći. Početak petlje je poslednji izabrani činilac, i zato proizvod ne može da se javi u dva redosleda.</p>`],
      ["Zašto je tačno", `
        <p>Svako rastavljanje, kad se činioci poređaju tako da ne opadaju, odgovara tačno jednom nizu izbora. Petlja ne preskače nijedan broj od prethodnog činioca do ostatka, pa ne može da promaši nijedan od tih nizova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K)</b>, gde je K broj rastavljanja: svaki poziv može da prođe do n brojeva. To je gruba gornja granica, jer je ostatak u dubljim pozivima mnogo manji. Najskuplja je spoljašnja petlja, sa n − 1 proba, i nju plaća i prost broj. <b>Memorija, O(log n)</b> pored rezultata: činilaca je najviše koliko puta n može da se prepolovi, za deset miliona 23.</p>`],
      ["Zamka: broj n sam", `
        <p>Petlja ide do ostatka uključivo, pa u prvom pozivu stigne i do samog n. Tada je ostatak 1, i izgleda kao gotovo rastavljanje sa jednim činiocem. Uslov <code>chosen.len() &gt; 1</code> ga odbacuje. Isti uslov pokriva i n = 1, gde nije izabrano ništa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Opseg <code>from..=rest</code> je prazan kad je početak veći od kraja, pa taj slučaj ne traži poseban uslov.</li>
        <li><code>found.push(chosen.clone())</code>: bez kopije bi <code>chosen</code> bio premešten u rezultat, i prevodilac to ne dozvoljava. Vidi ${concept("clone", "clone")}.</li></ul>`],
    ],
  };

  // ---------- 2. do korena ----------
  const toRoot = {
    id: "do_korena", tab: "2. Do korena", name: "Do korena", file: "up_to_root", technique: ["Backtracking", "Pruning", "Trial division"], title: "Svaki pogodak je odmah i rešenje", height: 340,
    time: "O(K · √n)", space: "O(log n)",
    lead: "Kad d deli ostatak, par (d, ostatak / d) je već gotov završetak. Upiše se odmah, a petlja staje čim d pređe koren ostatka.",
    pro: "Nekoliko redova više, a na velikim brojevima hiljade puta manje proba; najbrže za sasvim male brojeve", con: "U svakom pozivu iznova isprobava i brojeve koji ne dele n",
    why: [["Prednost", "Prost broj se odbaci posle √n proba, a prazni pozivi ne koštaju ništa."], ["Mana", "Ako 7 ne deli n, ne deli ni ostatak, a ipak se proba u svakom pozivu."]],
    frames: ({ n }) => bounded(n, null),
    draw: (f, { n }) => drawBounded(f, n, range(2, root(n)), "kandidati, do korena iz n"),
    article: [
      ["Ideja", `
        <p>Prethodno rešenje veći činilac traži petljom, iako je određen: to je <code>rest / d</code>. Ovde se rastavljanje upisuje čim se nađe manji, a tek onda se proverava može li i veći da se podeli dalje.</p>`],
      ["Zašto petlja sme da stane kod korena", `
        <p>Kad je <code>d · d &gt; rest</code>, drugi činilac bi bio manji od d. Niz bi tada opadao, a takvi su već upisani u drugom redosledu. Uslov je tačan i za sve veće brojeve, pa se petlja prekida, a ne preskače samo jedan broj. To je ${concept("odsecanje", "odsecanje")} koje ne može da izgubi rešenje.</p>`],
      ["Zašto prazne grane ništa ne koštaju", `
        <p>Za 2 · 2 · 25 ostatak je 25, a početak 2. Za 4 · 25 je početak 4, i nalazi se 5 · 5. Za 5 · 20 je početak 5, a 5 · 5 je već veće od 20: petlja ne napravi nijedan korak. Svaki poziv osim prvog je nastao posle jednog upisanog rezultata, pa poziva ima tačno K + 1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(K · √n):</b> K + 1 poziv, i u svakom najviše √n proba. Za prost broj je K nula i ostaje samo prvi poziv. <b>Memorija, O(log n)</b> pored rezultata.</p>`],
      ["Zamka: kvadrat", `
        <p>Uslov je <code>d * d &lt;= rest</code>, sa jednakošću. Bez nje bi za 100 nestalo 10 · 10, a za 25 rastavljanje 5 · 5. Greška se ne vidi na primeru 12, jer on nema nijedan takav par.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>d * d</code> ovde staje u <code>i32</code>, jer je n najviše deset miliona. Za ulaz do granice tipa kvadrat ume da pređe 32 bita, i tada treba <code>d &lt;= rest / d</code>.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah uzme tačnu dužinu, pa se rastavljanje upisuje jednim zauzimanjem memorije.</li></ul>`],
    ],
  };

  /** Zajednički kadrovi za rešenja 2 i 3; `small` su unapred nađeni delioci, ili null. */
  function bounded(n, small) {
    const f = [], found = [], chosen = [];
    let tried = small ? Math.max(0, root(n) - 1) : 0, toldHit = false, toldStop = false, toldNone = false, toldSquare = false;
    const snap = (o) => f.push({ chosen: [...chosen], found: found.map((c) => [...c]), tried, ...o });
    const list = small ?? range(2, root(n)), STOP = small ? "if d * d > rest {" : "while d * d <= rest {", none = root(n) < 2;
    if (small) {
      const out = range(2, root(n)).filter((d) => n % d);
      f.push({ chosen: [], found: [], tried: 0, rest: n, sieve: 0, hl: ["(2..).take_while(|d| d * d <= n)"], say: none ? `Broj ${n} je premali: već je 2 · 2 = 4 veće od njega, pa kandidata nema.` : `Prvo jedan prolaz kroz brojeve do korena iz ${n}, dakle do ${root(n)}. Rekurzije još nema.` });
      if (!none) snap({ rest: n, sieve: 1, hl: [".filter(|d| n % d == 0)"], say: small.length ? `Ostaju samo delioci: ${small.join(", ")}. ${out.length ? `${out.length === 1 ? "Broj" : "Brojevi"} ${out.join(", ")} ${out.length === 1 ? "ne deli" : "ne dele"} ${n}, pa ne ${out.length === 1 ? "može da deli" : "mogu da dele"} ni ijedan ostatak. <b>Više se ne ${out.length === 1 ? "proverava" : "proveravaju"} nijednom.</b>` : "Ovde dele svi, pa se ništa ne dobija."}` : `Nijedan ne deli ${n}, dakle to je prost broj. Spisak je prazan.` });
    } else snap({ rest: n, from: 2, hl: ["split(2, n, &mut Vec::new(), &mut found);"], say: none ? `Broj ${n} je premali: već je 2 · 2 = 4 veće od njega.` : `Ostatak je ceo broj ${n}, a proba se od 2 do ${root(n)}, jer je ${root(n) + 1} · ${root(n) + 1} već više od ${n}.` });
    const split = (from, rest) => {
      const mine = list.filter((d) => d >= from), top = root(rest), usable = mine.filter((d) => d <= top);
      const missed = [];
      for (const d of usable) {
        tried++;
        if (rest % d) { missed.push(d); continue; }
        found.push([...chosen, d, rest / d]);
        snap({ rest, from, hit: d, missed: [...missed], hl: ["if rest % d == 0 {", "found.push(whole);"], say: `${missed.length && !toldNone ? (toldNone = true, `${missed.length === 1 ? "Broj" : "Brojevi"} ${missed.join(", ")} ${missed.length === 1 ? "ne deli" : "ne dele"} ${rest}. `) : ""}Broj ${d} deli ${rest}, a par mu je ${rest / d}. Gotovo: <b>${times([...chosen, d, rest / d])}</b>.${toldHit ? "" : ` Zatim se vidi može li i ${rest / d} da se podeli dalje, od ${d} naviše.`}${d * d === rest && !toldSquare ? (toldSquare = true, " Par je sam sebi, i zato uslov ima jednakost.") : ""}` });
        toldHit = true;
        chosen.push(d);
        split(d, rest / d);
        chosen.pop();
      }
      const next = mine.find((d) => d > top), at = small ? next : Math.max(from, top + 1), inside = chosen.length > 0;
      if (!usable.length) {
        if (inside || (!small && !none)) snap({ rest, from, stop: true, missed: [], hl: [STOP], say: `Ostatak je ${rest}, a početak ${from}. ${at == null ? "Većih delilaca nema." : `Već je ${at} · ${at} = ${at * at}, više od ${rest}, pa nema nijedne probe.`}${toldStop ? "" : " Dalje deljenje bi dalo manji činilac posle većeg."}` });
      } else snap({ rest, from, stop: true, missed: [...missed], hl: [STOP], say: `${inside ? `Ostatak ${rest}: ` : found.length ? `Opet ceo broj ${rest}: ` : `Nijedan od njih ne deli ${rest}, a `}${at == null ? "spisak delilaca je iscrpljen" : `${at} · ${at} = ${at * at} je više od ${rest}`}, pa petlja staje.${inside ? ` Činilac ${chosen.at(-1)} se skida.` : ""}` });
      toldStop = true;
    };
    if (list.length) split(2, n);
    snap({ rest: n, from: 2, done: true, answer: found.map((c) => [...c]), hl: ["pub fn get_factors"], say: found.length ? `${found.length === 1 ? "Nađeno je" : "Nađeno ih je"} <b>${found.length}</b>, uz ${tried} ${plural(tried, "probu", "probe", "proba")}${small ? `, od toga ${root(n) - 1} u prvom prolazu` : ""}.` : `Rastavljanja nema: <b>prazan spisak</b>${tried ? `, posle ${tried} ${plural(tried, "probe", "probe", "proba")}` : ""}.` });
    return f;
  }
  function drawBounded(f, n, list, name) {
    const top = root(f.rest), sieving = f.sieve != null;
    const m = [...product(44, f.done ? [] : f.chosen, f.rest, { name: f.done || sieving ? "n" : "izabrano · ostatak" }), label("tr", 740, 34, `proba do sada: ${f.tried}`, { anchor: "end" })];
    const look = (d) => (sieving ? (f.sieve === 0 ? "idle" : n % d ? "ghost" : "found") : f.done ? "dim" : d < f.from ? "ghost" : d > top ? "dim" : d === f.hit ? "found" : f.missed?.includes(d) ? "compare" : f.stop ? "seen" : "idle");
    m.push(...(list.length ? candidates(126, list, look, name) : [label("kl", 20, 116, "nema kandidata")]));
    const t = f.done ? "kraj" : sieving ? (f.sieve ? "zadržavaju se samo delioci" : "jedan prolaz, za ceo posao") : f.stop ? `od ${f.from}, do korena iz ${f.rest}: gotovo` : f.hit ? `${f.hit} · ${f.rest / f.hit} = ${f.rest}` : `od ${f.from}, do korena iz ${f.rest}`;
    m.push(label("st", 20, 184, t));
    return [...m, ...foundRows(222, f.found, !f.done && f.hit)];
  }

  // ---------- 3. samo delioci ----------
  const onlyDivisors = {
    id: "samo_delioci", tab: "3. Samo delioci", name: "Samo delioci", file: "divisors_only", best: true, technique: ["Backtracking", "Pruning", "Trial division"], title: "Ono što ne deli n ne deli ni ostatak", height: 340,
    time: "O(√n + K · D)", space: "O(D)",
    lead: "Kroz obične brojeve se prođe samo jednom, i zadrže se delioci do korena. Sve što sledi bira samo među njima.",
    pro: "Obični brojevi se prolaze jednom, ma koliko rastavljanja bilo; najbrže za velike brojeve", con: "Spisak delilaca se plaća i kad ga jedva ima ko da koristi",
    why: [["Zašto je izabrano", "Najbolja složenost, i najmanje vreme za veće brojeve, baš tamo gde ono nešto znači."], ["Gde gubi", "Za n do oko sto je bez spiska malo brže, jer priprema tada košta više od uštede."]],
    frames: ({ n }) => bounded(n, range(2, root(n)).filter((d) => n % d === 0)),
    draw(f, { n }) {
      const all = range(2, root(n));
      return drawBounded(f, n, f.sieve != null ? all : all.filter((d) => n % d === 0), f.sieve != null ? "svi brojevi do korena iz n" : "small: delioci do korena iz n");
    },
    article: [
      ["Ideja", `
        <p>Ostatak je uvek n podeljeno nečim. Ako d deli ostatak, deli i n. Obrnuto: broj koji ne deli n nikad više ne mora da se proba. Spisak se pravi jednom, a rekurzija posle ide po njemu.</p>`],
      ["Zašto su dovoljni delioci do korena", `
        <p>Rekurzija bira samo manji činilac iz para, a on nije veći od korena ostatka, pa ni od korena iz n. Veći činioci se u rezultat upisuju kao <code>rest / d</code>. Zato <code>small</code> ne sadrži 20, 25 i 50 za n = 100, iako se oni u odgovoru javljaju.</p>`],
      ["Zašto se deljivost ipak proverava", `
        <p>Iz „d deli n“ ne sledi „d deli ostatak“. Za n = 100, posle 4 ostaje 25, a 10 deli 100 i ne deli 25. Spisak samo odbacuje one koji sigurno ne mogu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n + K · D)</b>, gde je D broj delilaca do korena. On je mali: za brojeve do deset miliona najviše 224, prema 3.161 običnih kandidata. <b>Memorija, O(D)</b> pored rezultata: spisak, i činioci trenutnog izbora, kojih nikad nema više nego svih delilaca zajedno.</p>`],
      ["Zamka: odakle se nastavlja", `
        <p>Dalje se šalje <code>&amp;small[i..]</code>, od istog mesta. Sa <code>i + 1</code> nijedan činilac ne bi mogao da se ponovi, pa bi nestali 2 · 2 · 25 i 2 · 2 · 5 · 5. Parovi kao 10 · 10 bi ostali, i zato greška ume da se previdi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(2..)</code> je opseg bez kraja, a ${concept("take-while", "take_while")} ga prekida kod korena. Ništa se ne računa dok <code>collect</code> ne počne da uzima brojeve.</li>
        <li>Redosled je važan: prvo <code>take_while</code>, pa <code>filter</code>. Obrnuto bi za prost broj petlja morala da stigne do njega samog, jer je to prvi sledeći delilac koji bi je prekinuo.</li>
        <li>Prazan <code>Vec</code> ne zauzima memoriju, pa prost broj prođe bez ijednog zauzimanja.</li>
        <li><code>&amp;small[i..]</code> je ${concept("isecak", "isečak")}: ništa se ne kopira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 254, title: "Factor Combinations", difficulty: "Srednje", url: "https://leetcode.com/problems/factor-combinations/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: programu od svih rastavljanja trebaju najviše parovi (redovi puta kolone), a za njih je dovoljna jedna petlja do korena",
      summary: "Svi načini da se broj napiše kao proizvod manjih činilaca, svaki jednom.",
      topics: ["Combinations", "Math", "Recursion"],
      techniques: ["Backtracking", "Brute force", "Pruning", "Recursion", "Trial division"],
      structures: ["Vec"],
      rust: ["Slice", "clone", "enumerate", "extend", "push and pop", "take_while", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 8 }],
      presets: [
        { label: "Kvadrat, sa ponavljanjem", values: { n: "100" } },
        { label: "LeetCode: 12", values: { n: "12" } },
        { label: "LeetCode: prost broj", values: { n: "37" } },
        { label: "LeetCode: jedinica", values: { n: "1" } },
        { label: "Stepen dvojke", values: { n: "32" } },
        { label: "Najviše do sto", values: { n: "96" } },
      ],
      parse(q) {
        const n = Number(q.n.trim());
        if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}.`);
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: svako ispravno, nijedno dvaput, i broj im je tačan. */
      valid: ({ n }, ans) => ans.length === count(n) && new Set(ans.map(String)).size === ans.length
        && ans.every((t) => t.length > 1 && t.every((v, i) => v > 1 && (!i || v >= t[i - 1])) && t.reduce((a, b) => a * b, 1) === n),
    },
    scenes: [task, every, toRoot, onlyDivisors],
    compare: {
      nLabel: "gornja granica za broj",
      layouts: [["random", "bilo koji broj"], ["rich", "najviše rastavljanja"], ["prime", "prost broj"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su iz gornje polovine opsega do n: slučajni, ili pet sa najviše rastavljanja, ili pet najvećih prostih. Oslobađanje rezultata se ne meri. Za prvo rešenje iznad 100.000 su rađena tri merenja.",
      verdictTitle: "Izabrano: samo delioci",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000000, r = at("random", N), h = at("rich", N), p = at("prime", N);
        const names = { all_factors: "svi brojevi", up_to_root: "do korena" }, kinds = { random: "bilo koji", rich: "najviše rastavljanja", prime: "prost" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.divisors_only * 0.97).map((k) => `${names[k]}, ${kinds[l]}, do ${num(q.n)}: ${t(q[k])} prema ${t(q.divisors_only)}`)));
        return `<p>Za slučajan broj do deset miliona mu treba ${t(r.divisors_only)}, a za najbogatije ${t(h.divisors_only)}.</p>
        <ul><li><b>Zašto ne svi brojevi:</b> isti slučajni brojevi traju ${t(r.all_factors)}, a najbogatiji ${t(h.all_factors)}. I prost broj traži ${t(p.all_factors)}, prema ${t(p.divisors_only)}.</li>
        <li><b>Zašto ne samo do korena:</b> za slučajan broj do deset miliona je ${x(r.up_to_root, r.divisors_only)} puta sporije, ${t(r.up_to_root)}. Za prost broj nema razlike vredne pomena (${t(p.up_to_root)} prema ${t(p.divisors_only)}), jer oba urade isti jedan prolaz.</li>
        <li><b>Gde je razlika manja nego što bi se očekivalo:</b> kod najbogatijih brojeva, ${t(h.up_to_root)} prema ${t(h.divisors_only)}. Tu većinu vremena odnosi upisivanje rastavljanja, a ono je isto.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni u jednom merenom slučaju."} Kod malih brojeva je razlog zauzimanje memorije za spisak delilaca. Isproban je i niz stalne dužine na stack-u, ali nije bio brži: njegovo popunjavanje nulama košta isto toliko, i to i kod prostih brojeva.</li></ul>`;
      },
      article: [
        ["Šta se u kom rešenju proba", `
          <table><thead><tr><th>rešenje</th><th>kandidati u jednom pozivu</th><th>proba za n = 100</th></tr></thead><tbody>
          <tr><td>svi brojevi</td><td>od prethodnog činioca do ostatka</td><td>${(() => { const go = (a, r) => (r === 1 ? 0 : range(a, r).reduce((s, d) => s + 1 + (r % d ? 0 : go(d, r / d)), 0)); return go(2, 100); })()}</td></tr>
          <tr><td>do korena</td><td>od prethodnog činioca do korena ostatka</td><td>21</td></tr>
          <tr><td>samo delioci</td><td>delioci broja n u tom istom opsegu</td><td>21, od toga 9 unapred</td></tr></tbody></table>
          <p>Za 100 su drugo i treće izjednačeni. Za 5.040 je već 948 prema 748, a za slučajne velike brojeve odlučuje to što se dugačka petlja u trećem izvrši samo jednom.</p>`],
        ["Rastavljanje na proste činioce", `
          <p>Nameće se i drugačiji put: nađi proste činioce, pa ih grupiši. Za 100 su to 2, 2, 5, 5. Problem je što se jednaki činioci ne razlikuju, pa isto grupisanje nastaje na više načina i mora da se izbacuje. Biranje celih činilaca u rastućem redu taj problem nema.</p>
          <p>Prosti činioci bi mogli da ubrzaju samo pravljenje spiska delilaca. U najgorem slučaju, za prost broj, i to je √n proba.</p>`],
        ["Kad su dovoljni parovi", `
          <p>Za raspored slika u mrežu ili podelu tabele na listove treba samo n = redovi · kolone. To je prva petlja iz drugog rešenja, bez rekurzije: za svaki d do korena koji deli n, par je (d, n / d). Vidi ${concept("probno-deljenje", "Trial division")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela po deliocima</b>, kao kod ${concept("problem-ranca", "ranca")}: za svaki delilac broja n spisak svih njegovih rastavljanja, pa se od manjih prave veća. Tačno je, ali čuva i sve međurezultate, a traži se samo poslednji. Kad treba samo <b>broj</b> rastavljanja, to je dobar put, i testovi u projektu ga tako i koriste.</li>
          <li><b>Pamćenje rešenja za ostatak.</b> Isti ostatak sa različitim početkom ima različit odgovor, pa bi se pamtilo po paru. Rezultat i dalje mora da se prepiše ceo.</li>
          <li><b>Obilazak u širinu</b>, sa redom nezavršenih rastavljanja. Isti posao, a u redu stoje svi izbori odjednom.</li></ul>`],
      ],
    },
  });
})();
