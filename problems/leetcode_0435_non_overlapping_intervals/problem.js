// Non-overlapping Intervals: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const count = (n) => `${n} ${plural(n, "interval", "intervala", "intervala")}`;
  const MAX_N = 7, MAX_SPAN = 28;

  // ---------- račun ----------
  const v = (x) => (x < 0 ? `−${-x}` : String(x));
  const span = (m) => `[${v(m.s)}, ${v(m.e)}]`;
  const clash = (a, b) => a.s < b.e && b.s < a.e;
  const byEnd = (ms) => [...ms].sort((a, b) => a.e - b.e || a.i - b.i);
  const byStart = (ms) => [...ms].sort((a, b) => a.s - b.s || a.i - b.i);
  /** Najveći izbor bez preklapanja među svima, ili među onima koje `allow` propusti; proba sve podskupove. */
  function largest(ms, allow = () => true) {
    const pool = byEnd(ms).filter(allow); let best = [];
    for (let set = 0; set < 1 << pool.length; set++) {
      const pick = pool.filter((_, i) => (set >> i) & 1);
      if (pick.length > best.length && pick.every((m, i) => i === 0 || pick[i - 1].e <= m.s)) best = pick;
    }
    return best;
  }
  /** Bira redom kojim su intervali dati, i uzima svaki koji ne smeta već uzetima. */
  const pickBy = (list) => list.reduce((out, m) => (out.some((o) => clash(o, m)) ? out : [...out, m]), []);

  // ---------- crtanje ----------
  const X0 = 104, TOP = 24, LANE = 26;
  const low = (ms) => Math.min(...ms.map((m) => m.s)), high = (ms) => Math.max(...ms.map((m) => m.e));
  const U = (ms) => 620 / (high(ms) - low(ms)), X = (ms, x) => X0 + (x - low(ms)) * U(ms);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Intervali kao trake, svaka u svom redu, redom kojim su u `order`; `at` je uspravna linija. */
  function board(order, look, at = null) {
    const base = TOP + order.length * LANE, x = (t) => X(order, t);
    return [...order.map((m, row) => mark.cell("m" + m.i, x(m.s), TOP + row * LANE, (m.e - m.s) * U(order), 20, "", { over: true, state: look(m, row) })),
      ...order.map((m, row) => label("n" + m.i, 14, TOP + row * LANE + 15, span(m), { size: 13 })),
      mark.link("axis", X0 - 4, base + 2, X0 + 624, base + 2, {}),
      ...[...new Set(order.flatMap((m) => [m.s, m.e]))].map((t) => mark.text("x" + t, x(t), base + 18, v(t), { anchor: "middle", size: 12, cls: "label" })),
      ...(at == null ? [] : [mark.link("line", x(at), TOP - 12, x(at), base, { state: "active" })])];
  }
  const below = (n) => TOP + n * LANE + 28;
  /** Red polja sa imenom levo. */
  const strip = (key, y, name, items, w = 72) => [label(key + "_n", 14, y + 21, name, { size: 13 }), ...items.map((o, i) => mark.cell(key + i, X0 + i * w, y, w - 6, 32, o.t, { size: 16, state: o.state, sub: o.sub }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što manje izbaciti znači što više zadržati", height: 300,
    lead: "Dati su intervali na osi. Koliko ih najmanje treba izbaciti da se nikoja dva od preostalih ne preklapaju? Dodir nije preklapanje.",
    frames({ ms }) {
      const f = [], n = ms.length, best = largest(ms), first = byEnd(ms)[0];
      f.push({ say: `Na slici ${plural(n, "je", "su", "je")} ${count(n)}. Umesto „koga izbaciti“ lakše je pitati <b>koliko ih najviše može da ostane</b>: izbačeni su svi ostali.` });
      const pair = ms.flatMap((a, i) => ms.slice(i + 1).map((b) => [a, b])), bad = pair.find(([a, b]) => clash(a, b)), touch = pair.find(([a, b]) => a.e === b.s || b.e === a.s);
      if (bad) f.push({ pair: bad, bad: true, say: `${span(bad[0])} i ${span(bad[1])} imaju zajednički deo, pa bar jedan od njih mora napolje.${bad[0].s === bad[1].s && bad[0].e === bad[1].e ? " Isti su, i to je dozvoljen ulaz: od ponovljenih ostaje najviše jedan." : ""}` });
      if (touch) f.push({ pair: touch, bad: false, say: `${span(touch[0])} i ${span(touch[1])} dele samo jednu tačku. To se ne računa kao preklapanje, pa mogu da ostanu oba.` });
      const short = pickBy([...ms].sort((a, b) => a.e - a.s - (b.e - b.s) || a.i - b.i)), early = pickBy(byStart(ms));
      if (early.length < best.length) f.push({ trap: early, say: `Zamka: uzimati redom one koji <b>najranije počinju</b>. Broj zadržanih je tada samo ${early.length}, jer ${span(early[0])} počinje prvi, ali predugo drži mesto.` });
      if (short.length < best.length) f.push({ trap: short, say: `Zamka: uzimati prvo <b>najkraće</b>. Broj zadržanih je tada ${short.length}, jer kratak interval ume da stoji baš na granici druga dva, pa ih istisne oba.` });
      const other = largest(ms, (m) => m !== first), swap = other[0];
      if (swap && (swap.s !== first.s || swap.e !== first.e)) {
        const free = !other.some((m) => clash(m, first));
        f.push({ trap: other, first, proof: 1, say: `Šta onda uzeti prvo? Najraniji kraj ima ${span(first)}. Neka neko tvrdi da je bolje bez njega, i neka izabere ove: ${other.map(span).join(", ")}.` });
        f.push({ trap: free ? [first, ...other] : [first, ...other.slice(1)], first, gone: free ? null : swap, proof: 2, say: free ? `Taj izbor se sa ${span(first)} uopšte ne preklapa, pa ga možemo samo dodati, i broj poraste. Bez njega dakle nije bilo bolje.` : `Zamenimo mu prvi, ${span(swap)}, sa ${span(first)}. Novi se ne završava kasnije, pa ne smeta nikome iza sebe, a broj je isti. <b>Najraniji kraj zato nikad nije gori izbor.</b>` });
      }
      f.push({ keep: best, done: true, answer: n - best.length, say: `Najviše ${plural(best.length, "može da ostane", "mogu da ostanu", "može da ostane")} ${best.length}, na primer ${best.map(span).join(", ")}. Izbacuje se ${n} − ${best.length} = <b>${n - best.length}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const look = (m) => (f.keep ? (f.keep.includes(m) ? "found" : "ghost") : f.pair ? (f.pair.includes(m) ? (f.bad ? "compare" : "found") : "dim") : f.proof ? (m === f.first ? "active" : m === f.gone ? "ghost" : f.trap.includes(m) ? "compare" : "dim") : f.trap ? (f.trap.includes(m) ? "compare" : "dim") : "idle");
      const note = f.done ? `ostaje ${f.keep.length}, izbačeno ${ms.length - f.keep.length}` : f.pair ? (f.bad ? "preklapaju se" : "samo se dodiruju") : f.proof === 1 ? `izbor bez najranijeg kraja: ${f.trap.length}` : f.proof === 2 ? `sa najranijim krajem: ${f.trap.length}` : f.trap ? `ostaje samo ${f.trap.length}` : null;
      return [...board(ms, look), ...(note ? [center("note", below(ms.length) + 26, note)] : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Za ${code("[[1, 2], [2, 3], [3, 4], [1, 3]]")} odgovor je 1: bez poslednjeg se preostala tri samo dodiruju. Za tri ista intervala ${code("[1, 2]")} odgovor je 2, jer sme da ostane samo jedan.</p>
        <p>Vraća se samo broj. Koji su intervali izbačeni ne piše se, i često ima više jednako dobrih izbora.</p>`],
      ["Isti zadatak sa druge strane", `
        <p>Najmanje izbačenih je isto što i najviše zadržanih. To je klasično pitanje: jedna sala, mnogo prijavljenih termina, koliko ih najviše može da se održi. Ceo postupak je opisan na stranici ${concept("rasporedjivanje-intervala", "Interval scheduling")}.</p>`],
      ["Zašto najraniji kraj nikad nije gori", `
        <p>Neka je <b>E</b> interval sa najranijim krajem, i neka je dat bilo koji ispravan izbor bez njega. Prvi interval u tom izboru je X.</p>
        <ul><li>E se ne završava posle X, jer se niko ne završava pre E.</li>
        <li>Svi ostali u izboru počinju na kraju X ili kasnije, dakle i na kraju E ili kasnije.</li>
        <li>Zato X može da se zameni sa E: i dalje nema preklapanja, a broj je isti.</li></ul>
        <p>Postoji dakle najveći izbor koji počinje sa E. Posle toga ostaju samo intervali koji počinju od kraja E nadalje, i na njih se primeni isto. Ovakav dokaz se zove dokaz zamenom.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Intervala je od 1 do 100.000, i smeju da se ponavljaju.</li>
        <li>Krajevi su celi brojevi od −50.000 do 50.000, dakle i negativni.</li>
        <li>Početak je uvek strogo manji od kraja, pa intervala bez dužine nema.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Najraniji početak i najkraća dužina.</b> Oba pravila zvuče razumno i oba greše; početni primer to pokazuje.</li>
        <li><b>Dodir.</b> U zadatku ${problem("0056", "merge_intervals", "", "Merge Intervals")} se dodir spaja, a ovde ne smeta. Razlika je jedan znak u uslovu.</li>
        <li><b>Brojanje sudara.</b> Broj parova koji se preklapaju nije odgovor: jedan dugačak interval može da smeta svima, a dovoljno je izbaciti samo njega.</li></ul>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const pairs = {
    id: "svi_parovi", tab: "1. Svi prethodnici", name: "Najbolji izbor do svakog, preko svih prethodnika", file: "dp_all_pairs", technique: ["Dynamic programming", "Sorting"], title: "Najviše zadržanih kad je ovaj poslednji", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "Intervali se urede po kraju. Za svaki se računa koliko ih najviše ostaje ako je baš on poslednji: jedan više od najboljeg među onima koji se završavaju pre njegovog početka.",
    pro: "Ne oslanja se ni na kakvo pravilo izbora, i radi i kad intervali nose različitu vrednost", con: "Za 100.000 intervala je to pet milijardi provera",
    why: [["Prednost", "Tačnost se vidi odmah: isproba se svaki mogući prethodnik."], ["Mana", "Kvadratno, pa za najveći dozvoljen ulaz prespor."]],
    frames({ ms }) {
      const f = [], S = byEnd(ms), kept = [];
      f.push({ kept: [], hl: ["spans.sort_unstable_by_key(|span| span.1);"], say: `Intervali su uređeni po kraju. Ko može da stoji <b>ispred</b> nekog intervala, sigurno je iznad njega na slici, pa se računa redom odozgo.` });
      S.forEach((m, i) => {
        const fits = S.slice(0, i).map((_, j) => j).filter((j) => S[j].e <= m.s), before = Math.max(0, ...fits.map((j) => kept[j])), from = fits.find((j) => kept[j] === before);
        kept.push(before + 1);
        f.push({ i, fits, from, kept: [...kept], hl: fits.length ? ["if spans[j].1 <= start {", "before = before.max(kept[j]);"] : ["let mut before = 0;"], say: `${span(m)}: ${i === 0 ? "iznad nema nikoga" : fits.length ? `do ${v(m.s)} se ${plural(fits.length, "završava", "završavaju", "završava")} ${fits.map((j) => `${span(S[j])} (${kept[j]})`).join(", ")}, i najbolji broj je ${before}` : `niko iznad se ne završava do ${v(m.s)}`}. Sa ovim na kraju ${plural(before + 1, "ostaje", "ostaju", "ostaje")} <b>${before + 1}</b>.` });
      });
      const most = Math.max(...kept);
      f.push({ kept, done: true, most, answer: S.length - most, hl: ["let most = kept.into_iter().max().unwrap_or(0);", "spans.len() as i32 - most"], say: `Najveći broj u nizu je ${most}. Ne mora da bude na kraju, zato se traži najveći. Izbacuje se ${S.length} − ${most} = <b>${S.length - most}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byEnd(ms), y = below(ms.length) + 8;
      const look = (m, j) => (f.i == null ? (f.done ? "seen" : "idle") : j === f.i ? "active" : j === f.from ? "found" : f.fits.includes(j) ? "compare" : j < f.i ? "seen" : "dim");
      return [...board(S, look, f.i == null ? null : S[f.i].s), ...strip("k", y, "kept", S.map((m, j) => ({ t: f.kept[j] ?? "", sub: `do ${v(m.e)}`, state: f.done ? (f.kept[j] === f.most ? "found" : "seen") : f.i != null && j <= f.i ? look(m, j) : "ghost" })))];
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("dinamicko-programiranje", "dinamičko programiranje")} nad intervalima uređenim po kraju. Najbolji izbor koji se završava intervalom i sastoji se od njega i najboljeg izbora koji se završava nekim ranijim intervalom koji mu ne smeta.</p>`],
      ["Zašto je tačno", `<p>U svakom ispravnom izboru intervali stoje jedan za drugim, pa svaki osim prvog ima tačno jednog neposrednog prethodnika. Petlja isproba sve moguće prethodnike. Dovoljno je proveriti samo njega: svi još raniji se završavaju pre njegovog početka, dakle i pre ovog.</p>`],
      ["Zašto uređivanje po kraju", `<p>Prethodnik se završava najkasnije na početku ovog intervala, a početak je pre kraja. Kraj prethodnika je zato strogo manji, i prethodnik je u uređenom nizu ranije. Kad dođe red na interval i, svi brojevi koji mu trebaju su već izračunati.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: za interval i pogleda se i prethodnika, ukupno n(n − 1)/2. Za 10.000 intervala je to 50 miliona provera, a za 100.000 pet milijardi. <b>Memorija, O(n)</b>.</p>`],
      ["Kad je baš ovo potrebno", `<p>Kad intervali nisu jednako vredni (termini sa različitom cenom), pohlepni izbor više nije tačan: jedan skup termin ume da vredi više od tri jeftina. Tada ostaje ovaj račun, samo se umesto jedinice dodaje vrednost intervala. U praksi se koristi njegov brži oblik iz sledeće scene.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Svaki ${code("Vec<i32>")} se na početku prepiše u par ${code("(i32, i32)")}. Parovi stoje jedan do drugog u memoriji, pa uređivanje i petlja ne skaču po njoj.</li>
        <li>${code("for (i, &(start, _))")} rastavlja par već u zaglavlju petlje. Vidi ${concept("enumerate", "enumerate")}.</li>
        <li>${code("max()")} nad praznim nizom vraća ${code("None")}, pa ${code("unwrap_or(0)")} pokriva i prazan ulaz, koga po zadatku nema.</li></ul>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const binary = {
    id: "binarna", tab: "2. Prethodnik binarno", name: "Najbolji izbor do svakog, prethodnik binarnom pretragom", file: "dp_binary_search", technique: ["Dynamic programming", "Binary search", "Sorting"], title: "Dovoljan je jedan broj: koliko ih se završava do početka", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Isti račun, ali niz pamti najbolje među prvih i intervala, ko god da je poslednji. Takav niz ne opada, pa je od svih prethodnika dovoljan jedan, a on se nalazi binarnom pretragom.",
    pro: "Radi i za intervale različite vrednosti, u O(n log n)", con: "Za svaki interval jedna pretraga, a pohlepni izbor ima samo jedno poređenje",
    why: [["Prednost", "Opštije od pohlepnog: podnosi i vrednosti."], ["Mana", "Ovde su svi intervali jednako vredni, pa se ta opštost ne koristi."]],
    frames({ ms }) {
      const f = [], S = byEnd(ms), best = [0];
      f.push({ best: [0], hl: ["let mut best = vec![0; spans.len() + 1];"], say: `Redosled je opet po kraju. Polje ${code("best[i]")} kaže koliko ih najviše ostaje među prvih i. Za nijedan je 0.` });
      S.forEach((m, i) => {
        const fits = S.slice(0, i).filter((x) => x.e <= m.s).length, take = best[fits] + 1, old = best[i]; best.push(Math.max(old, take));
        f.push({ i, fits, best: [...best], hl: ["let fits = spans[..i].partition_point(|span| span.1 <= start);", "best[i + 1] = best[i].max(best[fits] + 1);"], say: `${span(m)}: ${fits ? `do ${v(m.s)} se ${plural(fits, "završava", "završavaju", "završava")} ${fits}, i to ${plural(fits, "je prvi", "su prva", "su prvih")}${fits === 1 ? "" : " " + fits} u redu` : `do ${v(m.s)} se ne završava niko`}. Ako se zadrži: ${code(`best[${fits}] + 1`)} = ${take}. Ako se izbaci: ${code(`best[${i}]`)} = ${old}. ${take > old ? `Zadržavanje daje više, ${take}.` : take === old ? `Isto je, ostaje ${old}.` : `Bolje je izbaciti ga, ostaje ${old}.`}` });
      });
      const most = best.at(-1);
      f.push({ best, done: true, answer: S.length - most, hl: ["(spans.len() - best[spans.len()]) as i32"], say: `Poslednje polje važi za sve intervale: najviše ${most}. Izbacuje se ${S.length} − ${most} = <b>${S.length - most}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byEnd(ms), n = S.length, y = below(n) + 8;
      const look = (m, j) => (f.i == null ? (f.done ? "seen" : "idle") : j === f.i ? "active" : j < f.fits ? "compare" : j < f.i ? "seen" : "dim");
      const state = (j) => (f.done ? (j === n ? "found" : "seen") : j >= f.best.length ? "ghost" : f.i == null ? "seen" : j === f.i + 1 ? "active" : j === f.fits || j === f.i ? "compare" : "seen");
      return [...board(S, look, f.i == null ? null : S[f.i].s), ...strip("b", y, "best", Array.from({ length: n + 1 }, (_, j) => ({ t: f.best[j] ?? "", sub: `prvih ${j}`, state: state(j) })), 76)];
    },
    article: [
      ["Ideja", `<p>U prošlom rešenju se za svaki interval traži najveći broj među prethodnicima koji ne smetaju. Prethodnici su uređeni po kraju, pa su oni koji ne smetaju uvek <b>na početku niza</b>. Ako se uz svako mesto čuva najveći broj do tada, umesto cele petlje je dovoljno jedno čitanje.</p>`],
      ["Zašto je tačno", `<p>Najbolji izbor među prvih i + 1 intervala ili ne sadrži poslednji, i tada je to ${code("best[i]")}, ili ga sadrži. Tada svi ostali moraju da se završe do njegovog početka. Takvih je prvih ${code("fits")}, pa je najbolje ${code("best[fits] + 1")}. Trećeg slučaja nema.</p>`],
      ["Zašto sme binarna pretraga", `<p>Uslov ${code("kraj <= start")} u nizu uređenom po kraju važi do nekog mesta, a posle njega više ne. Baš to traži ${concept("partition-point", "partition_point")}: vraća koliko elemenata sa početka ispunjava uslov.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje, pa n pretraga po log n koraka; za 100.000 intervala svaka ima oko 17 koraka. <b>Memorija, O(n)</b>: parovi i niz ${code("best")}.</p>`],
      ["Veza sa pohlepnim izborom", `<p>Ako se prate polja, vidi se da ${code("best")} poraste tačno kad interval počinje posle kraja poslednjeg koji je povećao broj. To je pravilo iz četvrte scene. Pohlepni izbor je dakle ovaj isti račun iz kog je izbačeno sve što se nikad ne pogleda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Traži se samo u ${code("spans[..i]")}. Ceo niz bi dao isti broj, jer se interval ne može završiti do svog početka, ali se ovako vidi da se gleda samo unazad.</li>
        <li>Niz je duži za jedan, pa prvi interval nije poseban slučaj: ${code("best[0]")} je nula.</li></ul>`],
    ],
  };

  // ---------- 3. po početku, manji kraj ----------
  const smaller = {
    id: "manji_kraj", tab: "3. Po početku, manji kraj", name: "Redom po početku, u sudaru ostaje manji kraj", file: "smaller_end", technique: ["Greedy", "Sorting"], title: "U sudaru ispada onaj koji duže traje", height: 280,
    time: "O(n log n)", space: "O(n)",
    lead: "Intervali dolaze redom po početku. Pamti se samo kraj poslednjeg zadržanog. Kad se novi sudari sa njim, jedan mora napolje, i to onaj koji se kasnije završava.",
    pro: "Jedno uređivanje i jedan prolaz; može i kad su podaci već uređeni po početku", con: "U sudaru se predomišlja, pa je dokaz malo duži",
    why: [["Prednost", "Broji izbačene direktno, bez oduzimanja."], ["Mana", "Prvi zadržani nije konačan: kasnije može da ga zameni drugi."]],
    frames({ ms }) {
      const f = [], S = byStart(ms), out = new Set(); let last = null, told = false;
      const snap = (o) => f.push({ out: new Set(out), last, ...o });
      snap({ hl: ["spans.sort_unstable_by_key(|span| span.0);", "let mut last_end = i32::MIN;"], say: `Uređeni su po početku. Kod istog početka redosled nije važan. Nijedan još nije zadržan, pa je kraj poslednjeg najmanji mogući broj.` });
      S.forEach((m, i) => {
        if (!last || m.s >= last.e) {
          const was = last; last = m;
          snap({ i, at: was?.e, hl: ["last_end = end; // nema sudara, zadržava se"], say: was ? `${span(m)} počinje u ${v(m.s)}, a poslednji zadržani se završio u ${v(was.e)}${m.s === was.e ? ", dakle samo se dodiruju" : ""}. Zadržava se.` : `${span(m)} je prvi i nema sa kim da se sudari. Za sada ostaje, ali to još nije konačno.` });
        } else {
          const was = last, swap = m.e < was.e; out.add(swap ? was : m); if (swap) last = m;
          snap({ i, at: was.e, hit: was, hl: ["removed += 1;", "last_end = last_end.min(end);"], say: `${span(m)} počinje u ${v(m.s)}, pre kraja ${v(was.e)}: sudar sa ${span(was)}. ${swap ? `Novi se završava ranije, u ${v(m.e)}, pa ispada <b>stari</b>, a novi zauzima njegovo mesto.` : `Novi se ${m.e === was.e ? "završava u isto vreme, pa je svejedno; ispada" : "završava kasnije, pa ispada"} on.`}${told ? "" : " Ostaje onaj koji pre oslobodi mesto za sledeće."} Izbačenih: ${out.size}.` });
          told = true;
        }
      });
      snap({ done: true, answer: out.size, hl: ["pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {"], say: `Izbačenih je <b>${out.size}</b>, a ostaju ${S.filter((m) => !out.has(m)).map(span).join(", ")}.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byStart(ms);
      const look = (m, j) => (f.done ? (f.out.has(m) ? "ghost" : "found") : f.out.has(m) ? (j === f.i || m === f.hit ? "compare" : "ghost") : j === f.i ? "active" : m === f.last ? "found" : f.i != null && j < f.i ? "seen" : "idle");
      return [...board(S, look, f.at ?? null), center("c", below(S.length) + 26, `izbačeno: ${f.out.size}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Kad se intervali gledaju redom po početku, novi može da se sudari samo sa poslednjim zadržanim: svi raniji su se završili pre nego što je taj počeo. Zato se pamti jedan jedini broj, njegov kraj.</p>`],
      ["Zašto ispada kasniji kraj", `<p>Dva se preklapaju, pa ne mogu ostati oba. Svi koji tek dolaze počinju na mestu novog ili kasnije, dakle oba kandidata su im samo „zauzeto do kraja“. Manji kraj smeta manjem broju njih, i nikome ne smeta više od većeg. To je ista zamena kao u dokazu sa početka, primenjena na par.</p>`],
      ["Veza sa najranijim krajem", `<p>Čim novi interval počne na zapamćenom kraju ili posle njega, prethodni zadržani postaje konačan. U tom trenutku je to baš onaj sa najranijim krajem među svima koji su se sudarali. Ova scena i sledeća zato uvek daju isti broj, i isti niz krajeva.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> za uređivanje, a prolaz je linearan. <b>Memorija, O(n)</b> za parove. Ako su podaci već uređeni po početku, što je u kalendarima često, uređivanje otpada i ostaje O(n).</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen ${code("min")}.</b> Bez njega kraj ostaje od starog intervala, i jedan dugačak na početku izbaci sve druge.</li>
        <li><b>${code("max")} umesto ${code("min")}.</b> To je pravilo za spajanje iz zadatka ${problem("0056", "merge_intervals", "", "Merge Intervals")}, gde se traži dokle seže celina. Petlje su skoro iste, a pitanje je suprotno.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("i32::MIN")} kao početni kraj znači „slobodno od početka“, pa prvi interval prolazi bez posebnog uslova. Vidi ${concept("min-max", "i32::MIN i i32::MAX")}.</li>
        <li>Petlja uzima parove po vrednosti: ${code("for (start, end) in spans")} troši niz, koji posle više ne treba.</li></ul>`],
    ],
  };

  // ---------- 4. najraniji kraj ----------
  const earliest = {
    id: "najraniji_kraj", tab: "4. Najraniji kraj", name: "Uvek najraniji kraj", file: "earliest_end", best: true, technique: ["Greedy", "Interval scheduling", "Sorting"], title: "Uzmi ko se prvi završi, pa sledećeg koji staje", height: 280,
    time: "O(n log n)", space: "O(n)",
    lead: "Intervali se urede po kraju. Svaki koji ne počinje pre kraja poslednjeg zadržanog odmah se zadržava, i ta odluka se više ne menja.",
    pro: "Jedno uređivanje, jedno poređenje po intervalu, i konačne odluke; ne zavisi od veličine brojeva", con: "Važi samo kad su svi intervali jednako vredni",
    why: [["Zašto ovo", "Najjednostavniji oblik pravila koje je dokazano zamenom, i cena mu zavisi samo od broja intervala."], ["Kada ne", "Kad intervali nose različitu vrednost, ili kad ih je mnogo a raspon mali (tabela krajeva)."]],
    frames({ ms }) {
      const f = [], S = byEnd(ms), keep = []; let told = false;
      const snap = (o) => f.push({ keep: [...keep], ...o });
      snap({ hl: ["spans.sort_unstable_by_key(|span| span.1);", "let mut free_from = i32::MIN;"], say: `Uređeni su po kraju: na vrhu je onaj koji se prvi završava. Slobodno je sve, pa će prvi sigurno stati.` });
      S.forEach((m, i) => {
        const last = keep.at(-1), at = last?.e;
        if (!last || m.s >= at) { keep.push(m); snap({ i, at, hl: ["kept += 1;", "free_from = end;"], say: last ? `${span(m)} počinje u ${v(m.s)}, a slobodno je od ${v(at)}${m.s === at ? ": dodir je dozvoljen" : ""}. Zadržava se, i sada je slobodno od ${v(m.e)}.` : `${span(m)} ima najraniji kraj od svih. Zadržava se, i ta odluka je konačna: bilo koji drugi prvi izbor bi zauzeo mesto bar do ${v(m.e)}.` }); }
        else { snap({ i, at, hl: ["if start >= free_from {"], say: `${span(m)} počinje u ${v(m.s)}, a slobodno je tek od ${v(at)}. Preskače se.${told ? "" : " Ne treba razmišljati da li bi bio bolji od zadržanog: završava se kasnije ili u isto vreme, pa nije."}` }); told = true; }
      });
      snap({ done: true, answer: S.length - keep.length, hl: ["spans.len() as i32 - kept"], say: `Zadržanih je ${keep.length}: ${keep.map(span).join(", ")}. Izbacuje se ${S.length} − ${keep.length} = <b>${S.length - keep.length}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byEnd(ms);
      const look = (m, j) => (f.done ? (f.keep.includes(m) ? "found" : "ghost") : j === f.i ? (f.keep.includes(m) ? "active" : "compare") : f.keep.includes(m) ? "found" : f.i != null && j < f.i ? "ghost" : "idle");
      return [...board(S, look, f.at ?? null), center("c", below(S.length) + 26, `zadržano: ${f.keep.length}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Od svih intervala koji mogu da budu prvi, najbolji je onaj koji najpre oslobodi mesto. Kad se on uzme, ostaje isto pitanje za sve koji počinju posle njegovog kraja. ${concept("pohlepni-izbor", "Pohlepni izbor")} je ovde dokazano tačan, a ne samo razuman.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je jača od „broj je isti“: <b>posle svakog zadržanog intervala, k-ti kraj koji daje ovo pravilo nije kasniji od k-tog kraja u bilo kom ispravnom izboru.</b></p>
        <p>Za prvi je to jasno, jer pravilo uzima najraniji kraj od svih. Ako važi za k-ti, onda je (k + 1)-vi interval drugog izbora moguć i ovde: počinje posle svog prethodnika, dakle i posle našeg k-tog kraja. Pravilo bira najraniji kraj među mogućima, pa nije kasnije od njega. Zato drugi izbor nikad ne može da ima jedan interval više.</p>`],
      ["Zašto dužina i početak ne pomažu", `<p>Budućim intervalima smeta samo jedno: dokle je zauzeto. Gde je interval počeo i koliko traje više nikoga ne zanima kad je jednom izabran. Pravilo koje gleda bilo šta drugo osim kraja može da pogreši.</p>`],
      ["Isti kraj", `<p>Kad se dva intervala završavaju na istom mestu, najviše jedan ostaje. Koji je prvi na redu nije važno: ako prvi ne staje, proveri se i drugi, a ako staje, ostavlja isto mesto slobodnim kao i drugi. Zato je dovoljno uređivanje samo po kraju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje, pa jedan prolaz sa jednim poređenjem. <b>Memorija, O(n)</b>: parovi od po 8 bajtova, za 100.000 intervala 800 KB. Kad bi se uređivao sam ulaz, dodatna memorija bi bila O(log n), ali bi se pri svakom poređenju skakalo na poseban ${code("Vec")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} uređuje po izvučenom ključu. Redosled jednakih nije određen, a gore je objašnjeno zašto to ne smeta.</li>
        <li>Petlja ide kroz ${code("&spans")}, a ne kroz ${code("spans")}, jer posle nje treba još ${code("spans.len()")}. Vidi ${concept("into-iter", "into_iter")}.</li></ul>`],
    ],
  };

  // ---------- 5. tabela krajeva ----------
  const table = {
    id: "tabela", tab: "5. Tabela krajeva", name: "Tabela krajeva", file: "end_table", technique: ["Direct addressing", "Greedy", "Interval scheduling"], title: "Najraniji kraj bez uređivanja", height: 340,
    time: "O(n + h)", space: "O(h)",
    lead: "Krajevi su celi brojevi iz malog raspona, pa svaki može da ima svoje mesto u tabeli. Na mestu piše najkasniji početak intervala koji se tu završava, i prolaz sleva ide sam po rastućem kraju.",
    pro: "Nema uređivanja; za 100.000 izmešanih intervala u zadatom rasponu najbrže", con: "Prolazi ceo raspon krajeva i kad je intervala samo nekoliko",
    why: [["Prednost", "Isto pravilo kao u četvrtoj sceni, a uređivanje zamenjuje tabela."], ["Mana", "Cena zavisi od raspona brojeva, a ne samo od broja intervala."]],
    frames({ ms }) {
      const f = [], lo = Math.min(...ms.map((m) => m.e)), hi = high(ms), T = Array(hi - lo + 1).fill(null), keep = []; let free = null, told = false;
      f.push({ T: [...T], keep: [], hl: ["let mut latest_start = vec![i32::MIN; (high - low) as usize + 1];"], say: `Krajevi su od ${v(lo)} do ${v(hi)}, pa tabela ima ${T.length} ${plural(T.length, "mesto", "mesta", "mesta")}. Na početku je prazna.` });
      ms.forEach((m) => {
        const j = m.e - lo, old = T[j], won = old == null || m.s > old; if (won) T[j] = m.s;
        f.push({ T: [...T], keep: [], now: m, j, hl: ["*slot = (*slot).max(v[0]);"], say: `${span(m)}: na mesto ${v(m.e)} ide početak ${v(m.s)}.${old == null ? "" : won ? ` Tamo je bio ${v(old)}, a veći početak lakše staje, pa ga menja.` : ` Tamo je već ${v(old)}, i on ostaje${m.s === old ? ", jer je isti" : ", jer počinje kasnije"}: od dva sa istim krajem ionako ostaje najviše jedan.`}` });
      });
      T.forEach((s, j) => {
        if (s == null) return;
        const ok = free == null || s >= free, was = free, e = lo + j; if (ok) { keep.push(j); free = e; }
        f.push({ T: [...T], keep: [...keep], scan: j, at: was, hl: ok ? ["kept += 1;", "free_from = end;"] : ["if start >= free_from {"], say: `Kraj ${v(e)}, početak ${v(s)}: ${was == null ? "slobodno je sve, pa se zadržava" : ok ? `slobodno je od ${v(was)}, pa se zadržava` : `slobodno je tek od ${v(was)}, pa se preskače`}.${told ? "" : " Prazna mesta nose najmanji broj i nikad ne prođu uslov, pa ih kod ne proverava posebno."}` });
        told = true;
      });
      f.push({ T: [...T], keep, done: true, answer: ms.length - keep.length, hl: ["intervals.len() as i32 - kept"], say: `Zadržanih je ${keep.length}, pa se izbacuje <b>${ms.length - keep.length}</b>. Intervali nisu uređivani: ${ms.length} ${plural(ms.length, "upis", "upisa", "upisa")} i prolaz kroz ${T.length} ${plural(T.length, "mesto", "mesta", "mesta")}.` });
      return f;
    },
    draw(f, { ms }) {
      const lo = Math.min(...ms.map((m) => m.e)), n = f.T.length, w = Math.min(40, 648 / n), y = below(ms.length) + 22, x = (j) => 92 + j * w;
      const wins = (j) => ms.find((m) => m.e === lo + j && m.s === f.T[j]);
      const look = (m) => (f.now ? (m === f.now ? "active" : ms.indexOf(m) < ms.indexOf(f.now) ? "seen" : "idle") : f.scan != null || f.done ? (f.keep.some((j) => wins(j) === m) ? (m === wins(f.scan) ? "active" : "found") : m === wins(f.scan) ? "compare" : "ghost") : "idle");
      const state = (j) => (f.T[j] == null ? "ghost" : j === (f.scan ?? f.j) ? (f.keep.includes(j) ? "active" : "compare") : f.keep.includes(j) ? "found" : "seen");
      return [...board(ms, look, f.at ?? null), label("tn", 14, y + 18, "početak", { size: 13 }), label("ti", 14, y + 42, "kraj", { size: 13 }),
        ...f.T.map((s, j) => mark.cell("t" + j, x(j), y, w - 2, 26, s == null ? "" : v(s), { size: 11, state: state(j) })), ...f.T.map((_, j) => label("i" + j, x(j) + w / 2 - 1, y + 42, v(lo + j), { anchor: "middle", size: 10 }))];
    },
    article: [
      ["Ideja", `<p>Uređivanje služi samo da se intervali obilaze po rastućem kraju. Kad su krajevi celi brojevi iz poznatog raspona, isto se dobija ${concept("direktno-adresiranje", "direktnim adresiranjem")}: kraj je mesto u tabeli, a prolaz kroz tabelu je već uređen.</p>`],
      ["Zašto je dovoljan jedan početak", `<p>Intervali sa istim krajem se svi međusobno preklapaju, jer im je zajednički deo neposredno pre kraja. Ostaje dakle najviše jedan. Mesto posle njega je isto, ma koji da je, pa je najbolji onaj koji najlakše staje: sa najkasnijim početkom.</p>`],
      ["Prazna mesta bez posebnog uslova", `<p>U praznom mestu je ${code("i32::MIN")}, a ${code("free_from")} kreće od broja za jedan većeg. Uslov ${code("start >= free_from")} zato na praznom mestu nikad nije ispunjen. Da oba kreću od istog broja, prvo prazno mesto bi se računalo kao zadržan interval.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + h)</b>, <b>memorija, O(h)</b>, gde je h raspon krajeva, ovde najviše 100.000. To je najviše 400 KB. Tabela je dobra kad je intervala bar koliko i mesta, a loša kad ih je malo: i za deset intervala pročita se ceo raspon.</p>`],
      ["Granice", `<p>Ako krajevi nisu mali celi brojevi, nego recimo milisekunde ili decimalni brojevi, ovo ne može. Pravilo iz četvrte scene traži samo da brojevi mogu da se porede.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("ends")} je zatvaranje koje svaki put napravi nov iterator, jer se kroz krajeve prolazi dvaput: za najmanji i za najveći.</li>
        <li>${concept("let-else", "let else")} sa dva ${code("Some")} odjednom pokriva prazan spisak.</li>
        <li>${code("(low..).zip(latest_start)")} uz svako mesto daje pravi kraj, i za negativne brojeve. Vidi ${concept("zip", "zip")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 435, title: "Non-overlapping Intervals", difficulty: "Srednje", url: "https://leetcode.com/problems/non-overlapping-intervals/",
    meta: {
      date: "2026-12-30",
      card: "najvece-istovremeno",
      summary: "Najmanji broj intervala koje treba izbaciti da se preostali ne preklapaju.",
      topics: ["Array", "Greedy", "Intervals"],
      techniques: ["Binary search", "Direct addressing", "Dynamic programming", "Greedy", "Interval scheduling", "Sorting"],
      structures: ["Vec"],
      rust: ["i32::MIN and i32::MAX", "let else", "partition_point", "sort_unstable_by_key", "zip"],
    },
    input: {
      fields: [{ id: "m", label: "intervali (početak kraj; …)", size: 52 }],
      presets: [
        { label: "Dve zamke, dodir i ponovljen interval", values: { m: "-7 8; 1 4; -6 -2; 3 7; -3 1; 3 7; -2 3" } },
        { label: "LeetCode 1", values: { m: "1 2; 2 3; 3 4; 1 3" } },
        { label: "LeetCode 2: svi isti", values: { m: "1 2; 1 2; 1 2" } },
        { label: "LeetCode 3: samo dodir", values: { m: "1 2; 2 3" } },
        { label: "Jedan smeta svima", values: { m: "0 12; 1 3; 4 6; 7 9; 10 11" } },
        { label: "Isti kraj, različit početak", values: { m: "1 6; 5 6; 4 6; 0 4; 6 9" } },
      ],
      parse(q) {
        const rows = q.m.replace(/−/g, "-").replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`intervali: za prikaz treba od 1 do ${MAX_N}.`);
        const ms = rows.map((t, i) => {
          const p = t.split(/[\s,]+/);
          if (p.length !== 2 || p.some((x) => !/^-?\d{1,2}$/.test(x))) throw new Error(`intervali: „${t}“ treba da bude dva cela broja od −99 do 99, početak i kraj.`);
          const [s, e] = p.map(Number);
          if (s >= e) throw new Error(`intervali: kod „${t}“ početak mora da bude manji od kraja.`);
          return { i, s, e };
        });
        if (high(ms) - low(ms) > MAX_SPAN) throw new Error(`intervali: za prikaz svi moraju da stanu u raspon od ${MAX_SPAN}.`);
        return { ms };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = 3 + r(MAX_SPAN - 3), long = 1 + r(top), from = -r(top + 1);
        return { ms: Array.from({ length: 1 + r(MAX_N) }, (_, i) => { const s = r(top); return { i, s: from + s, e: from + Math.min(top, s + 1 + r(long)) }; }) };
      },
      /** Nezavisno od scena: za svaki podskup proveri sve parove. */
      valid({ ms }, ans) {
        let most = 0;
        for (let set = 0; set < 1 << ms.length; set++) {
          const pick = ms.filter((_, i) => (set >> i) & 1);
          if (pick.length > most && pick.every((a) => pick.every((b) => a === b || a.e <= b.s || b.e <= a.s))) most = pick.length;
        }
        return ans === ms.length - most;
      },
    },
    scenes: [task, pairs, binary, smaller, earliest, table],
    compare: {
      nLabel: "broj intervala",
      layouts: [["short", "kratki, izmešani"], ["long", "dugi, skoro svi smetaju"], ["sorted", "kratki, uređeni po početku"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (kvadratno rešenje za n = 10.000 tri), <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge intervale. Krajevi su od −50.000 do 50.000. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja. Kvadratno rešenje na 100.000 nije mereno.",
      verdictTitle: "Izabrano: uvek najraniji kraj",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 100000, s = at("short", N), l = at("long", N), ten = at("short", 10), mid = at("short", 10000);
        const names = { dp_all_pairs: "svi prethodnici", dp_binary_search: "prethodnik binarno", smaller_end: "manji kraj", end_table: "tabela krajeva" }, kinds = { short: "kratki", long: "dugi", sorted: "uređeni po početku" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).map((r) => [k, r, bench[k].filter((b) => b[r] != null && b[r] < b.earliest_end * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([k, r, rs]) => { const w = rs.reduce((p, q) => (q[r] / q.earliest_end < p[r] / p.earliest_end ? q : p)); return `${names[r]}, ${kinds[k]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(w.n)}` : ""}: ${t(w[r])} prema ${t(w.earliest_end)}`; });
        return `<p>O(n log n) bez obzira na to koliki su brojevi, i jedno poređenje po intervalu posle uređivanja. Za ${num(N)} intervala mu treba ${t(s.earliest_end)} kad su kratki, a ${t(l.earliest_end)} kad su dugi.</p>
        <ul><li><b>Zašto ne svi prethodnici:</b> za ${num(10000)} intervala ${t(mid.dp_all_pairs)} prema ${t(mid.earliest_end)}, a zadatak dozvoljava deset puta više.</li>
        <li><b>Zašto ne prethodnik binarno:</b> isto uređivanje, pa još jedna pretraga po intervalu. Za ${num(N)} je ${t(s.dp_binary_search)} prema ${t(s.earliest_end)}. Bira se kad intervali imaju različitu vrednost, a ovde nemaju.</li>
        <li><b>Zašto ne manji kraj:</b> ista složenost i isto pravilo. Kad su kratki, za ${num(N)} je ${t(s.smaller_end)} prema ${t(s.earliest_end)}, a kad su dugi ${t(l.smaller_end)} prema ${t(l.earliest_end)}. Kad su intervali već uređeni po početku, to je prirodniji izbor.</li>
        <li><b>Zašto ne tabela krajeva:</b> prolazi ceo raspon. Za deset intervala treba joj ${t(ten.end_table)}, a izabranom ${t(ten.earliest_end)}. Za ${num(N)} je odnos obrnut: ${t(s.end_table)} prema ${t(s.earliest_end)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje koristi", `
          <table><thead><tr><th>rešenje</th><th>redosled</th><th>odluka</th><th>različite vrednosti</th></tr></thead><tbody>
          <tr><td>svi prethodnici</td><td>po kraju</td><td>posle svih prethodnika</td><td>da</td></tr>
          <tr><td>prethodnik binarno</td><td>po kraju</td><td>posle jedne pretrage</td><td>da</td></tr>
          <tr><td>manji kraj</td><td>po početku</td><td>može da se promeni u sudaru</td><td>ne</td></tr>
          <tr><td>najraniji kraj</td><td>po kraju</td><td>odmah i konačno</td><td>ne</td></tr>
          <tr><td>tabela krajeva</td><td>po kraju, iz tabele</td><td>odmah i konačno</td><td>ne</td></tr></tbody></table>`],
        ["Isti intervali, različita pitanja", `
          <ul><li>${problem("0252", "meeting_rooms", "", "Meeting Rooms")}: da li je dovoljna jedna sala. Ovde je to pitanje da li je odgovor 0.</li>
          <li>${problem("0253", "meeting_rooms_2", "", "Meeting Rooms II")}: koliko sala treba da stanu svi. Tamo se dodaju sale, a ovde se izbacuju termini.</li>
          <li>${problem("0056", "merge_intervals", "", "Merge Intervals")}: šta je sve pokriveno. Tu se uređuje po početku, a u sudaru se uzima <b>veći</b> kraj.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Što više termina u jednu salu:</b> najraniji kraj.</li>
          <li><b>Podaci već uređeni po početku, ili stižu tim redom:</b> manji kraj, bez uređivanja.</li>
          <li><b>Termini imaju cenu ili prioritet:</b> prethodnik binarno, sa cenom umesto jedinice.</li>
          <li><b>Stotine hiljada termina u minutima ili danima:</b> tabela krajeva.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Izbacivanje onog koji smeta najvećem broju drugih.</b> Zvuči dobro, ali nije tačno za svaki ulaz, a i broj sudara se posle svakog izbacivanja menja.</li>
          <li><b>Po početku, ali zdesna nalevo.</b> Slika u ogledalu izabranog rešenja: uzima se uvek najkasniji početak.</li>
          <li><b>Tabela kad je intervala mnogo, a inače uređivanje.</b> Spojilo bi dobre strane oba rešenja, uz dvostruko duži kod za isto pravilo.</li>
          <li><b>Par spakovan u jedan broj od 64 bita pre uređivanja.</b> U probnom merenju za 10.000 i 100.000 intervala nije donelo stalnu prednost.</li></ul>`],
      ],
    },
  });
})();
