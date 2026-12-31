// Custom iterator instead of returning a Vec: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const HORIZON = 30, LAST = 56, H = 330; // rok je isti kao u src/eager.rs; LAST je poslednji dan koji staje na crtež
  /** Dani po pravilu, redom, uz polja `Days` posle svakog; `stop(dan, svi)` prekida pre tog dana. */
  const walk = ({ start, gaps, skip }, stop) => {
    const out = [];
    let day = start, gap = 0;
    while (day != null && !stop(day, out)) {
      const next = gaps.length ? day + gaps[gap] : null;
      if (gaps.length) gap = (gap + 1) % gaps.length;
      out.push({ day, skipped: skip.includes(day), next, gap });
      day = next;
    }
    return out;
  };
  /** Dani koje lenj obilazak pogleda dok ne nađe `n` termina od dana `from`. */
  const looked = (input, from = input.from, n = input.n) => walk(input, (_, out) => out.filter((d) => !d.skipped && d.day >= from).length === n);
  const hits = (input, list) => list.filter((d) => !d.skipped && d.day >= input.from).slice(0, input.n).map((d) => d.day);
  const show = (days) => days.join(", ") || "nema";
  const opt = (v) => (v == null ? "None" : `Some(${v})`);

  // ---------- zajednički crtež: dani na pravoj ----------
  const X = (day) => 30 + day * 12.5;
  /** `days` je spisak [dan, stanje]; `from` i `horizon` su strelice ispod i iznad prave. */
  const line = (days, { from, horizon, title = "dani po pravilu" } = {}) => {
    const m = [label("tl", 16, 28, title), mark.link("axis", 13, 100, 747, 100, { state: "idle" })];
    for (const [d, state] of days) m.push(mark.cell(`d${d}`, X(d) - 17, 60, 34, 32, d, { size: 14, state }));
    if (from != null) m.push(mark.link("fa", X(from), 124, X(from), 104, { arrow: true, state: "active" }), mark.text("ft", Math.min(710, Math.max(56, X(from))), 140, `od dana ${from}`, { anchor: "middle", size: 13 }));
    if (horizon) m.push(mark.text("ht", X(HORIZON), 28, `rok: ${HORIZON}`, { anchor: "middle", size: 13 }), mark.link("ha", X(HORIZON), 34, X(HORIZON), 56, { arrow: true, state: "compare" }));
    return m;
  };
  const results = (days, want) => [label("rl", 16, 290, "rezultat"), ...Array.from({ length: want }, (_, i) => mark.cell(`r${i}`, 100 + i * 54, 268, 46, 34, days[i] ?? "", { size: 15, state: days[i] == null ? "ghost" : "found" }))];
  const count = (n) => mark.text("cnt", 744, 160, `pogledano dana: ${n}`, { anchor: "end", size: 14 });

  // ---------- 0. zadatak ----------
  const FAR = 365;
  const asks = (input) => [["prvi termin uopšte", looked(input, 0, 1).length], [`termina: ${input.n}, od dana ${input.from}`, looked(input).length], [`prvi od dana ${FAR}`, looked(input, FAR, 1).length]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Termin koji se ponavlja, bez datuma kraja", height: H,
    lead: "Trening je svakog ponedeljka i četvrtka, dok neko ne kaže drugačije. Kalendar pita za narednih nekoliko termina, podsetnik samo za prvi, a pravilo samo ne zna gde se završava.",
    article: [
      ["Šta se tačno traži", `
        <p>Pravilo ima prvi dan, razmake koji se ponavljaju ukrug i dane kada termina nema. Dani su brojevi, od nekog dogovorenog početka. Razmaci <code>3, 4</code> su dva termina nedeljno. Pravilo bez razmaka je jednokratan termin.</p>
        <p>Traži se narednih <code>n</code> termina počev od dana <code>from</code>, uključujući i njega. Ako ih nema toliko, vraća se koliko ih ima.</p>`],
      ["Zašto nije dovoljno računanje jednim množenjem", `
        <p>Za jedan stalan razmak, k-ti termin je <code>start + k · razmak</code>. Ovde razmaka ima više, a neki dani se preskaču, pa se do termina najlakše stiže redom, od prvog. Zato je pitanje samo <b>ko odlučuje kada da se stane</b>: onaj ko računa ili onaj ko pita.</p>`],
      ["Šta zna koja strana", `
        <p>Pravilo zna kako se dolazi do sledećeg dana. Koliko dana treba, ne zna. Pozivalac zna koliko mu treba, a ne bi trebalo da zna za razmake i preskočene dane. Dobra podela posla svakome ostavlja ono što zna.</p>`],
    ],
    frames(input) {
      const { start, gaps, skip, from, n } = input, list = looked(input), f = [], out = hits(input, list);
      f.push({ k: 1, say: `Prvi termin je u danu ${code(start)}. ${gaps.length ? `Razmaci do sledećih su ${code(gaps.join(", "))}, ukrug.` : "Razmaka nema, pa je termin jednokratan."}` });
      if (list.length > 1) f.push({ k: 2, say: `Na ${code(start)} se doda prvi razmak, ${code(gaps[0])}, i dobije se dan ${code(list[1].day)}.` });
      if (list.length > 2) f.push({ k: list.length, say: `Dalje isto, razmaci idu ukrug. Dan ${code(list.at(-1).day)} nije poslednji: posle njega uvek postoji sledeći.` });
      if (list.some((d) => d.skipped)) f.push({ k: list.length, skip: true, say: `Na spisku za preskakanje su dani ${code(skip.join(", "))}. Oni na koje je pravilo naišlo ispadaju, a brojanje razmaka se nastavlja kao da su tu.` });
      f.push({ k: list.length, skip: true, from: true, say: `Pozivalac pita od dana ${code(from)}. Sve pre toga mora da se prođe, jer se svaki dan računa iz prethodnog, ali u odgovor ne ulazi.` });
      f.push({ k: list.length, skip: true, from: true, found: true, answer: show(out), say: `Traženo je termina: ${n}. Odgovor je ${code(show(out))}${out.length < n ? ", jer ih pravilo više i nema" : ""}.` });
      f.push({ k: list.length, skip: true, from: true, found: true, asks: true, answer: show(out), say: gaps.length
        ? `Isto pravilo, tri pitanja, a dana koje treba pogledati je redom ${asks(input).map(([, c]) => code(c)).join(", ")}. Zavisi od pitanja, pa onaj ko piše pravilo taj broj ne može da pogodi unapred. Tražimo oblik u kome ne mora.`
        : `Jednokratno pravilo ima samo jedan dan, pa mu je svejedno ko pita. Čim postoji razmak, kraja nema, a broj potrebnih dana zavisi od pitanja.` });
      return f;
    },
    draw(f, input) {
      const list = looked(input), out = hits(input, list);
      const m = line(list.slice(0, f.k).map((d, i) => [d.day, f.skip && d.skipped ? "ghost" : f.found && out.includes(d.day) ? "found" : f.from && d.day < input.from ? "seen" : i === f.k - 1 && !f.from ? "active" : "idle"]), { from: f.from ? input.from : null });
      if (!f.asks) return f.found ? [...m, ...results(out, input.n)] : m;
      const rows = asks(input), top = Math.max(...rows.map((r) => r[1]));
      m.push(label("al", 16, 176, "koliko dana treba pogledati"));
      rows.forEach(([t, c], i) => m.push(mark.text(`at${i}`, 16, 212 + i * 42, t, { size: 14 }), mark.cell(`ab${i}`, 260, 194 + i * 42, Math.max(4, 400 * c / top), 28, "", { state: i === 1 ? "found" : "compare" }), mark.text(`an${i}`, 272 + Math.max(4, 400 * c / top), 214 + i * 42, c, { size: 16, cls: "strong" })));
      return m;
    },
  };

  // ---------- 1. ceo Vec ----------
  const eager = {
    id: "vec", tab: "1. Ceo Vec", name: "Vraća Vec", file: "eager", title: "Sve do roka, pa neka pozivalac bira", height: H,
    time: "O(r · s)", space: "O(r)",
    lead: "Funkcija <code>days</code> vraća gotov niz. Pravilo nema kraj, a niz mora da ga ima, pa neko mora da izmisli rok. Ovde je to 30 dana.",
    pro: "Najprostije za čitanje i za test; rezultat sme da se prolazi više puta, unazad i po indeksu", con: "Rok je pogađanje: kad je kratak, odgovor je nepotpun i niko to ne javi, a kad je dug, posao je uzaludan",
    article: [
      ["Zašto se ovako počinje", `
        <p><code>Vec</code> je najočigledniji odgovor na „daj mi termine“. Za kolekciju koja ima kraj i koja će se cela iskoristiti, to je i najbolji odgovor. Nevolja je u ova dva uslova, i nijedan se iz potpisa ne vidi.</p>`],
      ["Kratak rok daje pogrešan odgovor", `
        <p>Kad je traženi termin posle roka, niz ga nema. <code>take(2)</code> nad nizom u kome je ostao samo jedan element vrati taj jedan, bez greške. Pozivalac ne može da razlikuje „pravilo se završilo“ od „rok je bio kratak“: oba izgledaju kao kraći spisak.</p>`],
      ["Dug rok to ne popravlja", `
        <p>Veći broj samo pomera dan od kog se greška vidi, a posao dobijaju i oni kojima je trebao samo prvi termin. Rok može i da se preda kao parametar, ali tada ga pogađa pozivalac, koji za razmake i preskočene dane ne zna.</p>`],
      ["Složenost", `
        <p>Sa r dana do roka i s preskočenih, <code>days</code> uvek uradi najviše r · s poređenja i čuva do r brojeva, i kad je traženo samo prvo. <code>skip.contains</code> prolazi kroz spisak; za dugačak spisak bi to bio <code>HashSet</code>, u sva tri rešenja.</p>`],
    ],
    frames(input) {
      const { from, n } = input, list = walk(input, (d) => d > HORIZON), all = list.filter((d) => !d.skipped), need = looked(input), want = hits(input, need), got = hits(input, list), f = [];
      f.push({ k: 0, hl: ["const HORIZON: u32 = 30;"], say: `Pre prvog računanja mora da se zna gde se staje. Izabran je dan ${code(HORIZON)}, a o pitanju „od dana ${from}“ se tu još ništa ne zna.` });
      list.forEach((d, i) => f.push({ k: i + 1, hl: [d.skipped ? "if !rule.skip.contains(&day) {" : "all.push(day);"], say: d.skipped ? `Dan ${code(d.day)} je na spisku za preskakanje i ne upisuje se.` : `Dan ${code(d.day)} se upisuje u niz${i === 0 ? ". Da li će ikome trebati, funkcija ne zna" : ""}.` }));
      f.push({ k: list.length, all: true, hl: ["while let Some(day) = next.filter(|&day| day <= until) {"], say: list.at(-1)?.next != null ? `Sledeći bi bio ${code(list.at(-1).next)}, a to je posle roka. Niz je gotov, termina u njemu: ${code(all.length)}.` : list.length ? `Razmaka nema, pa sledećeg dana nema. Niz je gotov.` : `Već je prvi dan posle roka, pa niz ostaje prazan.` });
      const waste = all.length - got.length;
      f.push({ k: list.length, all: true, pick: true, hl: [".skip_while(|&day| day < from)", ".take(n)"], say: `Tek sada pozivalac bira. Od termina u nizu iskorišćeno je ${code(got.length)}, a izračunato bez potrebe ${code(waste)}.` });
      const same = show(got) === show(want);
      f.push({ k: list.length, all: true, pick: true, done: true, answer: show(got), hl: ["let all = days(rule, HORIZON);"], say: same
        ? `Odgovor je tačan, ${code(show(got))}, jer je sve traženo stalo pre dana ${code(HORIZON)}. Probaj da pomeriš početni dan.`
        : `Treba ${code(show(want))}, a dobijeno je ${code(show(got))}. <b>Ni greške ni upozorenja nema:</b> kraći spisak izgleda isto kao pravilo koje se završilo.` });
      return f;
    },
    draw(f, input) {
      const list = walk(input, (d) => d > HORIZON), all = list.filter((d) => !d.skipped).map((d) => d.day), got = hits(input, list), want = hits(input, looked(input)), missing = f.done ? want.filter((d) => d > HORIZON) : [];
      const m = line([...list.slice(0, f.k).map((d, i) => [d.day, d.skipped ? "ghost" : f.pick ? (got.includes(d.day) ? "found" : "seen") : i === f.k - 1 && !f.all ? "active" : "seen"]), ...missing.map((d) => [d, "compare"])], { horizon: true, from: f.pick ? input.from : null });
      const now = list.slice(0, f.k).filter((d) => !d.skipped);
      m.push(label("vl", 16, 180, "Vec<u32>"), ...now.map((d, i) => mark.cell(`v${i}`, 100 + i * 50, 164, 44, 34, d.day, { size: 14, state: f.pick ? (got.includes(d.day) ? "found" : "dim") : i === now.length - 1 && !f.all ? "active" : "idle" })));
      if (!now.length) m.push(mark.text("ve", 100, 184, f.all ? "prazan" : "još prazan", { size: 14 }));
      if (f.all) m.push(mark.text("vc", 100, 224, `izračunato termina: ${all.length}${f.pick ? `, iskorišćeno: ${got.length}` : ""}`, { size: 14 }));
      if (f.pick) m.push(...results(got, input.n));
      if (f.done && !missing.length) m.push(mark.text("mis", 744, 290, "ništa ne nedostaje", { anchor: "end", size: 15 }));
      if (missing.length) m.push(mark.text("mis", 744, 290, `posle roka: ${missing.join(", ")}`, { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2 i 3: lanac koji vuče po jedan ----------
  /** Kutije u redu, sa strelicama ka pozivaocu. `parts` je [naslov, redovi, širina, stanje]. */
  const chain = (parts) => {
    const gap = 26, m = [];
    let x = 16, before = null;
    parts.forEach(([title, lines, w, state], i) => {
      const b = { x, y: 176, w, h: 64 };
      m.push(...box(`p${i}`, b, title, { lines, state }));
      if (before) m.push(...wire(`pw${i}`, before, b, { state: state === "idle" ? "idle" : "active" }));
      before = b; x += w + gap;
    });
    return m;
  };
  /** Kadrovi jednog obilaska: po jedan za svaki pogledan dan, pa kraj. */
  const steps = (input) => {
    const list = looked(input), out = [];
    let found = 0;
    list.forEach((d, i) => {
      const kind = d.skipped ? "skip" : d.day < input.from ? "early" : "hit";
      if (kind === "hit") found++;
      out.push({ k: i + 1, d, kind, found, first: !out.some((o) => o.kind === kind) });
    });
    return { list, out, ended: found < input.n };
  };
  const dayStates = (f, input, list) => list.slice(0, f.k).map((d, i) => [d.day, d.skipped ? "ghost" : d.day >= input.from ? "found" : i === f.k - 1 && !f.over ? "active" : "seen"]);
  const tail = (f, input) => [
    ["skip_while", [`dan < ${input.from}`], 150, f.kind === "early" ? "compare" : f.kind === "hit" ? "active" : "idle"],
    ["take", [`uzeto ${f.found ?? 0} od ${input.n}`], 150, f.kind === "hit" ? "active" : f.over ? "found" : "idle"],
  ];

  const position = {
    id: "struktura", tab: "2. Sopstveni tip", name: "Struktura sa next", file: "position", title: "Struktura koja pamti dokle se stiglo", height: H,
    time: "O(k · s)", space: "O(1)",
    lead: "Umesto niza vraća se mala struktura: pozajmljeno pravilo, sledeći dan i redni broj razmaka. Svaki <code>next</code> odradi taman toliko da nađe jedan termin.",
    pro: "Tip ima ime: može u polje strukture, u potpis i u IntoIterator, pa radi for day in &rule; može da dobije i svoje metode", con: "Više pisanja: struktura i pet impl blokova umesto jedne funkcije; međustanje mora ručno da se pretvori u polja",
    article: [
      ["Ideja", `
        <p>Petlja iz prvog rešenja ima dve promenljive koje žive kroz krugove: koji je dan sledeći i koji je razmak na redu. Kad te dve promenljive postanu polja, petlja može da se zaustavi posle svakog termina i nastavi kad je neko pozove. <code>next</code> je jedan krug te petlje.</p>
        <p>Napisana je samo jedna metoda. <code>skip_while</code>, <code>take</code>, <code>find</code>, <code>zip</code>, <code>step_by</code> i ostale su podrazumevane metode trait-a <code>Iterator</code> i rade čim ona postoji.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog poziva važi: <code>day</code> je prvi dan koji još nije proveren, a <code>gap</code> razmak koji iz njega vodi dalje. Na početku važi, a svaki krug uzme dan i odmah izračuna sledeći, pa opet važi. Zato nijedan dan ne može da se vrati dvaput ni da se izgubi, ma koliko vremena prošlo između dva poziva.</p>`],
      ["Pravilo nije iterator", `
        <p><code>Repeat</code> namerno nema <code>next</code>. Da ga ima, prva petlja <code>for day in rule</code> bi ga potrošila, a druga više ne bi mogla ni da se napiše (E0382). Ovako je pravilo podatak, a svaki poziv <code>days()</code> nov obilazak. Isto rade <code>Vec</code> i njegov <code>iter()</code>.</p>
        <p>Da bi radilo <code>for day in &amp;rule</code>, treba <code>impl IntoIterator for &amp;Repeat</code>. Bez njega prevodilac kaže <code>&amp;Repeat is not an iterator</code>, E0277.</p>`],
      ["Posle None", `
        <p>Trait ne obećava da posle prvog <code>None</code> stiže samo <code>None</code>. Ovde to važi samo od sebe: kad dana nema, polje <code>day</code> ostaje <code>None</code>, i upitnik svaki put odmah izlazi. Zato sme da se napiše <code>impl FusedIterator</code>. To je prazan <code>impl</code>, dakle obećanje koje niko ne proverava, pa neka stoji samo kad je tačno.</p>`],
      ["Zamke", `
        <ul><li><b>Preskakanje sa <code>if</code> umesto petlje.</b> <code>next</code> koji za preskočen dan vrati <code>None</code> prekine sve posle njega. Zato je unutra <code>loop</code>.</li>
        <li><b>Beskonačan iterator bez <code>take</code>.</b> <code>collect</code>, <code>count</code>, <code>max</code> i <code>last</code> ovde traju dok dani ne stignu do kraja opsega <code>u32</code>.</li>
        <li><b>Razmak nula.</b> Isti dan bi se vraćao zauvek, a ako je i preskočen, <code>next</code> se nikad ne bi završio. Zato je razmak <code>NonZeroU32</code>.</li>
        <li><b>Pravilo je pozajmljeno.</b> Dok obilazak traje, <code>rule.skip.push(…)</code> se ne prevodi (E0502).</li></ul>`],
      ["Složenost", `
        <p>Za k pogledanih dana i s preskočenih najviše k · s poređenja. Sam obilazak zauzima tri polja, ma koliko dana prošao. Niz u kome je rezultat pravi tek <code>collect</code> kod pozivaoca, i to samo za <code>n</code> termina.</p>`],
    ],
    frames(input) {
      const { list, out, ended } = steps(input), f = [];
      f.push({ k: 0, field: [opt(input.start), 0], hl: ["day: Some(self.start),"], say: `${code("days()")} samo popuni strukturu: sledeći dan je ${code(input.start)}, razmak na redu je prvi, sa indeksom ${code(0)}. Nijedan dan još nije proveren.` });
      for (const o of out) {
        const { d } = o, now = `U poljima sada piše ${code(opt(d.next))} i ${code(d.gap)}`;
        f.push({ ...o, field: [opt(d.next), d.gap], hl: o.kind === "skip" ? ["if !self.rule.skip.contains(&day) {"] : ["return Some(day);"], say: o.kind === "skip"
          ? `Dan ${code(d.day)} se preskače. ${o.first ? `Pozivalac to i ne sazna: petlja unutar istog ${code("next")} odmah uzima sledeći dan.` : `Petlja opet ide dalje, u istom pozivu.`}`
          : o.kind === "early" ? `${code("next")} vraća ${code(d.day)}. ${o.first ? `${code("skip_while")} ga odbacuje, jer je pre dana ${input.from}, i pita ponovo. ${now}, i to je sve što se pamti.` : `Prerano je, pa ga ${code("skip_while")} odbacuje.`}`
          : `${code("next")} vraća ${code(d.day)}, i ${code("take")} ga propušta: ${o.found} od ${input.n}. ${o.found < input.n ? "Traži se još." : "Više neće pitati."}` });
      }
      const ans = show(hits(input, list)), last = list.at(-1);
      if (ended) f.push({ k: list.length, found: out.at(-1).found, none: true, field: ["None", last.gap], hl: ["let day = self.day?;"], say: `Pita se još jednom, ali u polju ${code("day")} je ${code("None")}, pa upitnik odmah vraća ${code("None")}. I svaki sledeći poziv bi dobio isto.` });
      const field = [opt(last.next), last.gap];
      f.push({ k: list.length, found: out.at(-1).found, over: true, field, answer: ans, hl: ["rule.days().skip_while(|&day| day < from).take(n).collect()"], say: `Rezultat je ${code(ans)}. ${ended ? "Pravilo se zaista završilo, i to se vidi: stigao je pravi <code>None</code>, a ne kraj izmišljenog roka." : `Rok nigde ne piše: stalo se kad je pozivalac dobio svoje. Dan ${code(last.next)} je upisan u polje, ali ga niko nije proverio.`}` });
      f.push({ k: list.length, found: out.at(-1).found, over: true, again: true, field, answer: ans, hl: ["impl<'a> IntoIterator for &'a Repeat {"], say: `Pravilo je i dalje celo. ${code("for day in &rule")} napravi <b>nov</b> ${code("Days")}, opet od dana ${code(input.start)}, i stari mu ne smeta.` });
      return f;
    },
    draw(f, input) {
      const { list } = steps(input);
      const m = [...line(dayStates(f, input, list), { from: input.from }), count(f.k),
        ...chain([["Days", [`day: ${f.field[0]}`, `gap: ${f.field[1]}`], 190, f.none ? "compare" : f.over ? "seen" : "active"], ...tail(f, input)]),
        ...results(hits(input, list).slice(0, f.found ?? 0), input.n)];
      if (f.again) m.push(...box("again", { x: 470, y: 262, w: 274, h: 56 }, "for day in &rule", { lines: [`nov Days, day: Some(${input.start})`], state: "found" }));
      return m;
    },
  };

  const closure = {
    id: "zatvorenje", tab: "3. from_fn", name: "from_fn i impl Iterator", file: "closure", title: "Isto stanje, u zatvorenju umesto u strukturi", height: H, best: true,
    time: "O(k · s)", space: "O(1)",
    lead: "<code>from_fn</code> od zatvorenja koje vraća <code>Option</code> napravi iterator. Promenljive koje zatvorenje ponese su ista ona polja, a strukturu piše prevodilac.",
    pro: "Jedna funkcija umesto tipa sa pet impl blokova; preskakanje je gotov filter", con: "Tip nema ime, pa ne može u IntoIterator, a u polje strukture samo kao parametar ili u kutiji",
    article: [
      ["Ideja", `
        <p><code>std::iter::from_fn</code> prima zatvorenje i zove ga za svaki <code>next</code>. Zatvorenje sa <code>move</code> preuzme <code>next</code> i <code>gaps</code> i menja ih iz poziva u poziv. Prevodilac od toga napravi strukturu sa tim poljima, istu kao u drugom rešenju, samo bez imena.</p>
        <p>I redni broj razmaka je nestao: <code>iter().cycle()</code> već jeste iterator koji pamti gde je, a nad praznim nizom odmah daje <code>None</code>.</p>`],
      ["Kako se čita potpis", `
        <p><code>impl Iterator&lt;Item = u32&gt; + '_</code> kaže tri stvari: vraća se <i>neki</i> iterator, daje <code>u32</code>, i drži pozajmljeno pravilo. U izdanju 2021 bez <code>+ '_</code> se dobija E0700, <i>captures lifetime that does not appear in bounds</i>. Od izdanja 2024 se pozajmica podrazumeva i dodatak nije potreban.</p>`],
      ["Kada je dovoljan successors", `
        <p>Kad sledeća vrednost sledi samo iz prethodne, <code>successors</code> je još kraći:</p>
        <pre><code>successors(Some(3), |day| day.checked_add(7))</code></pre>
        <p>Ovde nije dovoljan, jer se uz dan pamti i koji je razmak na redu. Moguće je nositi par, ali se tada svaka vrednost posle raspakuje. A kad je razmak samo jedan, ne treba ni to: <code>(3..=u32::MAX).step_by(7)</code>.</p>`],
      ["Zamke", `
        <ul><li><b><code>from_fn</code> nije sam od sebe završen.</b> Posle <code>None</code> zove zatvorenje i dalje, pa ono može opet da vrati vrednost. Ovde <code>next</code> ostaje <code>None</code>, a kad to nije sigurno, dodaj <code>.fuse()</code>.</li>
        <li><b>Zaboravljen <code>move</code>.</b> Promenljive bi ostale u funkciji koja se upravo završava, a zatvorenje bi držalo pozajmicu na njih. Prevodilac to odbija: E0373.</li>
        <li><b>Lenjost.</b> <code>days(rule);</code> sam za sebe ne radi ništa. Prevodilac na to upozorava: <i>iterators are lazy and do nothing unless consumed</i>.</li></ul>`],
      ["Složenost", `
        <p>Ista kao kod strukture: k pogledanih dana, najviše k · s poređenja, i stalan broj promenljivih bez ijednog niza.</p>`],
    ],
    frames(input) {
      const { list, out, ended } = steps(input), f = [];
      f.push({ k: 0, bare: true, next: opt(input.start), hl: ["let mut next = Some(rule.start);", "let mut gaps = rule.gaps.iter().cycle();"], say: `Dve obične promenljive: sledeći dan i razmaci ukrug. To su ona dva polja iz strukture ${code("Days")}.` });
      f.push({ k: 0, next: opt(input.start), hl: ["from_fn(move || {"], say: `${code("move")} ih premesti u zatvorenje, pa nadžive funkciju ${code("days")}. ${code("from_fn")} od njega pravi iterator. Ni ovde još nijedan dan nije pogledan.` });
      for (const o of out) f.push({ ...o, next: opt(o.d.next), hl: [o.kind === "skip" ? ".filter(|day| !rule.skip.contains(day))" : o.kind === "early" ? "next = gaps.next().and_then(|gap| day.checked_add(gap.get()));" : "Some(day)"], say: o.kind === "skip"
        ? `Zatvorenje daje ${code(o.d.day)}, a ${code("filter")} ga zadrži.${o.first ? " Petlju za preskakanje niko nije pisao: <code>filter</code> sam pita ponovo." : ""}`
        : o.kind === "early" ? `Dan ${code(o.d.day)} je prerano.${o.first ? ` Zatvorenje je već zapisalo šta je sledeće: ${code(opt(o.d.next))}.` : ""}`
        : `Dan ${code(o.d.day)} prolazi ceo lanac: ${o.found} od ${input.n}.` });
      const ans = show(hits(input, list)), found = out.at(-1).found, next = opt(list.at(-1).next);
      if (ended) f.push({ k: list.length, found, none: true, next: "None", hl: ["let day = next?;"], say: `${code("next")} je ${code("None")}, i upitnik izlazi iz zatvorenja. Za lanac je to kraj.` });
      f.push({ k: list.length, found, over: true, next, answer: ans, hl: ["days(rule).skip_while(|&day| day < from).take(n).collect()"], say: `Isti rezultat, ${code(ans)}, i isti broj pogledanih dana, ${code(list.length)}. Red kod pozivaoca je takođe isti.` });
      f.push({ k: list.length, found, over: true, limit: true, next, answer: ans, hl: ["pub fn days(rule: &Repeat) -> impl Iterator<Item = u32> + '_ {"], say: `Granica: tip nema ime. ${code("type IntoIter = impl Iterator<…>")} se ne prevodi, pa nema ni ${code("for day in &rule")}. Ko to hoće, piše strukturu.` });
      return f;
    },
    draw(f, input) {
      const { list } = steps(input), m = [...line(dayStates(f, input, list), { from: input.from }), count(f.k)];
      if (f.bare) return [...m, ...box("v0", { x: 16, y: 176, w: 160, h: 64 }, "next", { lines: [f.next], state: "active" }), ...box("v1", { x: 200, y: 176, w: 200, h: 64 }, "gaps", { lines: [input.gaps.length ? `${input.gaps.join(", ")}, ukrug` : "prazno"], state: "active" })];
      m.push(...chain([["from_fn", [`next: ${f.next}`], 160, f.none ? "compare" : f.over ? "seen" : "active"], ["filter", ["bez preskočenih"], 140, f.kind === "skip" ? "compare" : f.kind ? "active" : "idle"], ...tail(f, input)]), ...results(hits(input, list).slice(0, f.found ?? 0), input.n));
      if (f.limit) m.push(...box("lim", { x: 430, y: 262, w: 314, h: 56 }, "E0658", { lines: ["impl Trait in associated types", "is unstable"], state: "compare" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: from_fn iza impl Iterator",
    verdict: () => `<p>Niz otpada jer za pravilo bez kraja mora da izmisli rok, a kad ga promaši, vrati kraći spisak bez ikakvog znaka. Struktura i zatvorenje rade isto, dan po dan. Zadatak traži samo da se termini uzimaju redom, pa je dovoljan kraći oblik: jedna funkcija umesto tipa sa pet <code>impl</code> blokova.</p>
      <ul><li><b>Gde izabrano gubi od strukture:</b> čim tip mora da ima ime. To je <code>for day in &amp;rule</code>, polje u drugoj strukturi, sopstvena metoda (na primer „skoči na dan 365“) ili tačan <code>size_hint</code>.</li>
      <li><b>Gde izabrano gubi od niza:</b> kad spisak ima kraj i ceo će se koristiti, pogotovo više puta. <code>Vec</code> zna dužinu, čita se po indeksu i unazad, i ne drži pozajmljeno pravilo. Tada vrati <code>Vec</code>.</li>
      <li><b>Brzina nije merena.</b> Brojevi na slikama su pogledani dani, a ne vreme.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ceo Vec</th><th>struktura</th><th>from_fn</th></tr></thead><tbody>
        <tr><td>termin posle dana 30</td><td>veći rok, za sve</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>samo prvi termin</td><td>izračuna sve do roka</td><td><code>.next()</code></td><td><code>.next()</code></td></tr>
        <tr><td><code>for day in &amp;rule</code></td><td>može, uz <code>IntoIter = vec::IntoIter</code></td><td>već radi</td><td>ne može</td></tr>
        <tr><td>nastavi sutra odakle se stalo</td><td>čuva niz i indeks</td><td><code>Days</code> u polju</td><td><code>Box&lt;dyn Iterator&gt;</code> ili parametar tipa</td></tr>
        <tr><td>poslednji termin pre roka</td><td><code>.last()</code></td><td><code>.take_while(…).last()</code></td><td><code>.take_while(…).last()</code></td></tr>
        <tr><td>pravilo se menja usred obilaska</td><td>može, niz je zaseban</td><td>ne prevodi se</td><td>ne prevodi se</td></tr></tbody></table>
        <p>U poslednjem redu niz dobija: on je kopija, pa ne drži pozajmicu. Cena je što posle izmene prikazuje staro stanje.</p>`],
      ["Kako bira standardna biblioteka", `
        <ul><li><b>Iterator:</b> <code>str::chars</code>, <code>str::split</code>, <code>HashMap::keys</code>, <code>fs::read_dir</code>. Pozivalac često stane ranije ili samo broji.</li>
        <li><b>Imenovan tip:</b> iza njih su strukture <code>Chars</code>, <code>Split</code>, <code>Keys</code> i <code>ReadDir</code> (poslednja u <code>Result</code>), pa korisnik biblioteke sme da ih upiše u svoje polje.</li>
        <li><b>Niz:</b> <code>slice::to_vec</code> i <code>str::to_owned</code> vraćaju gotovu kopiju, i to im je u imenu.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Rok kao parametar.</b> <code>days(rule, until)</code> je pošten oblik kad pozivalac zaista ima rok, recimo kraj meseca. Za „narednih n“ ga nema.</li>
        <li><b><code>Box&lt;dyn Iterator&lt;Item = u32&gt; + '_&gt;</code>.</b> Daje tipu ime uz jednu alokaciju i poziv preko tabele. Potreban je kad funkcija vraća čas jedan, čas drugi lanac.</li>
        <li><b>Povratni poziv, <code>for_each_day(|day| …)</code>.</b> I on nema niz, ali pozivalac ne može lako da stane, niti da spoji dva obilaska.</li>
        <li><b><code>gen</code> blokovi.</b> Pisanje iteratora kao obične petlje sa <code>yield</code> u stabilnom Rustu 1.91 ne postoji.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const RULE = { x: 20, y: 86, w: 190, h: 84 }, DA = { x: 420, y: 24, w: 210, h: 66 }, DB = { x: 420, y: 160, w: 210, h: 66 };
  const roles = {
    label: "Pravilo je podatak, a obilazak je mesto u njemu", height: 250,
    frames: () => [
      { say: "<code>Repeat</code> opisuje termine. Nema polje „dokle sam stigao“, jer to nije osobina pravila." },
      { a: 3, say: "<code>rule.days()</code> napravi <code>Days</code>. Isprekidana strelica je pozajmica: razmaci i preskočeni dani se ne kopiraju." },
      { a: 10, say: "Posle dva poziva <code>next</code> obilazak stoji na danu 10. Pravilo se nije promenilo ni za bajt." },
      { a: 10, b: 3, say: "Drugi obilazak kreće od početka. Zato dva dela programa, ili dve petlje jedna u drugoj, mogu da čitaju isto pravilo." },
      { a: 10, b: 3, push: true, say: "Dok obilasci žive, pravilo ne može da se menja: <code>rule.skip.push(10)</code> daje E0502. Dan koji je već prošao ne može naknadno da nestane." },
    ],
    draw(f) {
      const m = box("r", RULE, "Repeat", { lines: ["start: 3", "gaps: 3, 4", "skip: 20, 27"], state: f.push ? "compare" : f.a ? "seen" : "active" });
      for (const [k, b, v] of [["a", DA, f.a], ["b", DB, f.b]]) if (v) m.push(...box(k, b, "Days", { lines: [`day: Some(${v})`, "rule: &Repeat"], state: "active" }), ...wire(`w${k}`, b, RULE, { state: "ghost" }));
      if (f.push) m.push(mark.text("e", 20, 206, "rule.skip.push(10): E0502", { size: 14, cls: "strong" }));
      return m;
    },
  };
  const LOG = [["next()", "None", "None"], ["send(7)", "", ""], ["next()", "Some(7)", "None"], ["next()", "None", "None"]];
  const fused = {
    label: "Šta stiže posle prvog None", height: 250,
    frames: () => [
      { to: 0, say: "<code>try_iter()</code> čita poruke iz kanala. Kanal je prazan, pa <code>next</code> vraća <code>None</code>. To ovde znači „trenutno nema“." },
      { to: 1, say: "Druga nit pošalje poruku. Iterator o tome ne zna ništa dok ga neko ne pita." },
      { to: 2, say: "Posle <code>None</code> stiže <code>Some(7)</code>! Trait to dozvoljava. <code>fuse()</code> je zapamtio prvi <code>None</code> i izvor više ne pita." },
      { to: 3, say: "Ko sam zove <code>next</code> i posle kraja, neka doda <code>fuse()</code>. Petlja <code>for</code> to ne mora: staje na prvom <code>None</code> i više ne pita." },
    ],
    draw(f) {
      const m = [label("a", 20, 26, "poziv"), label("b", 230, 26, "try_iter()"), label("c", 470, 26, "try_iter().fuse()")];
      LOG.slice(0, f.to + 1).forEach(([t, x, y], i) => {
        const Y = 40 + i * 50, on = i === f.to;
        m.push(mark.cell(`t${i}`, 20, Y, 170, 38, t, { size: 14, state: on ? "active" : "seen" }));
        if (x) m.push(mark.cell(`x${i}`, 230, Y, 200, 38, x, { size: 14, state: x === "None" ? "idle" : "compare" }), mark.cell(`y${i}`, 470, Y, 200, 38, y, { size: 14, state: on ? "found" : "idle" }));
      });
      return m;
    },
  };
  const HINT = [[1, 4], [4, 4], [5, 8], [9, 16], [10, 16]];
  const hint = {
    label: "size_hint: koliko mesta collect traži za 10 brojeva", height: 230,
    frames: () => [
      { at: -1, say: "Isti brojevi, dva iteratora. Gore je <code>size_hint</code> podrazumevan, <code>(0, None)</code>: ne zna se ništa. Dole je napisan i vraća <code>(10, Some(10))</code>." },
      { at: 0, say: "Prvi broj. Gore se traži najmanji komad, 4 mesta. Dole odmah 10." },
      { at: 2, say: "Peti broj gore više ne staje, pa se traži 8 mesta i prethodna četiri se presele." },
      { at: 3, say: "Deveti opet ne staje: 16 mesta. Dole se nije desilo ništa." },
      { at: 4, say: "Kraj: 16 mesta naspram tačno 10. Pogrešan <code>size_hint</code> ne kvari memoriju, ali kvari procenu, pa se piše samo kad se broj zaista zna. Uz njega može i <code>ExactSizeIterator</code>, koji daje <code>len()</code>." },
    ],
    draw(f) {
      const [n, cap] = HINT[f.at] ?? [0, 0], m = [];
      for (const [k, y, t, size, st] of [["u", 60, "(0, None)", cap, "active"], ["w", 160, "(10, Some(10))", n ? 10 : 0, "found"]]) {
        m.push(label(`${k}l`, 20, y - 14, `size_hint: ${t}`), mark.text(`${k}c`, 720, y - 14, `mesta: ${size}`, { anchor: "end", size: 14 }));
        for (let i = 0; i < size; i++) m.push(mark.cell(`${k}${i}`, 20 + i * 44, y, 38, 34, i < n ? i + 1 : "", { size: 14, state: i < n ? st : "ghost" }));
      }
      return m;
    },
  };

  const numbers = (text, name, most) => {
    const list = text.split(/[\s,]+/).filter(Boolean), bad = list.find((t) => !/^\d{1,2}$/.test(t));
    if (bad) throw new Error(`${name}: „${bad}“ nije ceo broj od 0 do 99.`);
    if (list.length > most) throw new Error(`${name}: za prikaz najviše ${most}.`);
    return list.map(Number);
  };
  const one = (text, name, lo, hi) => {
    if (!/^\s*\d{1,3}\s*$/.test(text) || +text < lo || +text > hi) throw new Error(`${name} je ceo broj od ${lo} do ${hi}.`);
    return +text;
  };
  const fits = (input) => looked(input).at(-1).day <= LAST;

  LC.start({
    title: "Custom iterator instead of returning a Vec", group: "Iterators", home: "rust_patterns/index.html", strict: true,
    summary: "Umesto celog niza vraća se iterator koji pamti dokle je stigao, pa pozivalac odlučuje koliko se računa, i kad kraja nema.",
    input: {
      fields: [{ id: "start", label: "prvi dan", size: 4 }, { id: "gaps", label: "razmaci", size: 8 }, { id: "skip", label: "bez termina", size: 10 }, { id: "from", label: "od dana", size: 4 }, { id: "n", label: "koliko", size: 3 }],
      presets: [
        { label: "Drugi termin je posle roka", values: { start: "3", gaps: "3, 4", skip: "20, 27", from: "22", n: "2" } },
        { label: "Samo prvi", values: { start: "3", gaps: "3, 4", skip: "20, 27", from: "0", n: "1" } },
        { label: "Sve posle roka", values: { start: "2", gaps: "7", skip: "37", from: "31", n: "2" } },
        { label: "Jednokratan termin", values: { start: "12", gaps: "", skip: "", from: "5", n: "2" } },
        { label: "Dva preskočena zaredom", values: { start: "1", gaps: "5", skip: "6, 11", from: "4", n: "3" } },
      ],
      parse(v) {
        const input = { start: one(v.start, "Prvi dan", 0, 35), gaps: numbers(v.gaps, "Razmaci", 4), skip: numbers(v.skip, "Bez termina", 5), from: one(v.from, "Od dana", 0, 50), n: one(v.n, "Koliko", 1, 4) };
        if (input.gaps.some((g) => g < 3 || g > 20)) throw new Error("Za prikaz je razmak od 3 do 20 dana.");
        if (!fits(input)) throw new Error(`Za prikaz: poslednji traženi termin mora da bude do dana ${LAST}.`);
        return input;
      },
      random(rnd) {
        const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), list = (n, a, b) => Array.from({ length: n }, () => int(a, b));
        for (;;) {
          const input = { start: int(0, 35), gaps: list(int(0, 3), 3, 12), skip: list(int(0, 5), 0, 50), from: int(0, 45), n: int(1, 4) };
          if (fits(input)) return input;
        }
      },
      // Ceo Vec zaista vidi samo termine do roka, pa se od njega toliko i traži.
      valid({ start, gaps, skip, from, n }, answer, scene) {
        const all = [];
        for (let day = start, i = 0; day <= 200; day += gaps[i++ % gaps.length]) { if (!skip.includes(day)) all.push(day); if (!gaps.length) break; }
        const until = scene.id === "vec" ? 30 : 200;
        return answer === (all.filter((d) => d >= from && d <= until).slice(0, n).join(", ") || "nema");
      },
    },
    scenes: [task, eager, position, closure],
    compare,
    deep: {
      title: "Custom iterator instead of returning a Vec, dublje",
      figures: { "Struktura": roles, "Rešenje": fused, "Kako se implementira": hint },
      article: [
        ["Problem", `
          <p>Funkcija koja vraća <code>Vec</code> donosi dve odluke umesto pozivaoca: koliko će se izračunati i da će sve stajati u memoriji odjednom. Kad se uzima samo prvi pogodak, ili kad spisak nema kraj, obe su pogrešne.</p>`],
        ["Rešenje", `
          <p>Vraća se opis obilaska umesto rezultata obilaska. Posao se radi u <code>next</code>, jedan komad po pozivu, i staje čim pozivalac prestane da pita. Dogovor o kraju je <code>None</code>.</p>
          <p>Šta stiže <i>posle</i> prvog <code>None</code>, dogovor ne propisuje. Mnogi iteratori iz biblioteke ostaju na <code>None</code> i to obećavaju sa <code>FusedIterator</code>. Slika pokazuje jedan koji ne ostaje.</p>`],
        ["Analogija", `
          <p>Obeleživač u knjizi. Knjiga je pravilo, a obeleživač obilazak: tanak je, ne prepisuje strane, i dva čitaoca imaju svaki svoj. <code>Vec</code> je fotokopija prvih trideset strana: zgodna je kad baš toliko treba, a o trideset prvoj ne govori ništa.</p>`],
        ["Struktura", `
          <ul><li><b>Pravilo ili kolekcija</b>, <code>Repeat</code>: podaci, bez položaja.</li>
          <li><b>Iterator</b>, <code>Days&lt;'a&gt;</code>: pozajmica i položaj. Jedini ima <code>next</code>.</li>
          <li><b><code>days()</code></b> daje nov iterator, a <code>IntoIterator for &amp;Repeat</code> to isto nudi petlji <code>for</code>.</li></ul>
          <p>Kolekcija koja <i>poseduje</i> elemente obično ima tri takva ulaza: <code>&amp;T</code> za čitanje, <code>&amp;mut T</code> za izmenu i <code>T</code> za preuzimanje. Pravilo svoje dane računa, pa mu je dovoljan prvi.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Niz vrednosti nema kraj, ili se kraj ne zna.</li>
          <li>Pozivaoci često staju ranije: prvi pogodak, prvih n, „ima li ijedan“.</li>
          <li>Rezultat ionako odmah ulazi u sledeći lanac, pa bi <code>Vec</code> između bio samo usputna stanica.</li></ul>
          <p>Ne primenjuje se kad se rezultat čuva, uređuje, broji pa opet čita, ili šalje dalje dok se izvor menja. Tu je <code>Vec</code> pravi odgovor.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši običnu petlju koja puni niz. Promenljive koje žive kroz krugove su buduće stanje.</li>
          <li>Probaj redom: gotov adapter ili <code>step_by</code>, pa <code>successors</code>, pa <code>from_fn</code>. Vrati <code>impl Iterator</code>.</li>
          <li>Tek ako tip mora da ima ime, promenljive prebaci u polja, a telo petlje u <code>next</code>.</li>
          <li>Dodaj <code>IntoIterator for &amp;T</code> i <code>FusedIterator</code> ako važi.</li>
          <li><code>size_hint</code> napiši kad je broj preostalih poznat. Podrazumevani <code>(0, None)</code> je uvek ispravan, samo ništa ne kazuje. Ovde je i ostavljen, jer se broj preskočenih ne zna unapred.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> jedna funkcija služi i podsetniku koji traži jedan termin i kalendaru koji traži četiri.</li>
          <li><b>Za:</b> nema izmišljenog roka, pa ni tihog kraćeg odgovora.</li>
          <li><b>Protiv:</b> pozajmica traje koliko i obilazak, pa se pravilo za to vreme ne menja.</li>
          <li><b>Protiv:</b> dužina se ne zna, a drugi prolaz znači novo računanje.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: druga strana istog dogovora, kako se iterator troši.</li>
          <li><a href="../../patterns/iterator/index.html"><b>Iterator</b></a> iz knjige: obilazak kolekcije sa praznim delovima, gde su gotovi adapteri dovoljni.</li>
          <li><a href="../../memory/iterator_chains/index.html"><b>Iterator chains</b></a>: kako lanac izgleda na stack-u i kad <code>collect</code> traži memoriju.</li>
          <li><a href="../associated_types/index.html"><b>Associated types vs generic parameters</b></a>: zašto <code>Item</code> nije parametar.</li>
          <li><a href="../../concepts/impl-iterator.html"><b>impl Iterator</b></a> i <a href="../../concepts/peekable.html"><b>peekable</b></a>: pojmovi, sa zadacima u kojima se koriste.</li><li><a href="../into_iterator/index.html"><b>IntoIterator for your own type</b></a>: tri oblika petlje za sopstvenu zbirku, kad je gotov iterator dovoljan.</li><li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: kad je iterator izabran, šta napisati kao povratni tip.</li><li><a href="../default_methods/index.html"><b>Small required core, default methods</b></a>: zašto je dovoljno napisati <code>next</code>.</li><li><a href="../from_iterator/index.html"><b>FromIterator and Extend for your own type</b></a>: druga strana lanca: sopstveno odredište umesto sopstvenog izvora</li><li><a href="../peekable_lexer/index.html"><b>Peekable instead of a flag</b></a>: kad čitač iteratora mora da vidi sledeći element, a ne sme da ga pojede.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/iter/index.html#implementing-iterator" target="_blank" rel="noopener">Implementing Iterator</a>, <a href="https://doc.rust-lang.org/std/iter/fn.from_fn.html" target="_blank" rel="noopener">from_fn</a>, <a href="https://doc.rust-lang.org/std/iter/fn.successors.html" target="_blank" rel="noopener">successors</a>, <a href="https://doc.rust-lang.org/std/iter/trait.FusedIterator.html" target="_blank" rel="noopener">FusedIterator</a> i <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.size_hint" target="_blank" rel="noopener">size_hint</a>.</p>`],
      ],
    },
  });
})();
