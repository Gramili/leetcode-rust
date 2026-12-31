// Test against a simple model: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 270, SHOWN = [[3, 216, 0], [4, 1296, 6], [5, 7776, 132]];

  // ---------- operacije i skup, isto kao u Rustu ----------
  /** Isti generator kao `Random` u src/model.rs. */
  const generator = (seed) => () => {
    seed = (seed + 0x9e3779b9) >>> 0;
    let z = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return (z ^ (z >>> 15)) >>> 0;
  };
  const randomOps = (seed, steps) => {
    const next = generator(seed);
    return Array.from({ length: steps }, () => { const add = next() % 2 === 0; return { add, id: 1 + (next() % 3) }; });
  };
  const show = (op) => `${op.add ? "+" : "-"}${op.id}`, line = (ops) => ops.map(show).join(" ");
  const start = () => ({ items: [], place: {} });
  /** Jedna operacija nad skupom sa greškom (ili bez nje, uz `fix`). Vraća novo stanje, odgovor i šta se desilo. */
  const apply = ({ items, place }, { add, id }, fix) => {
    items = [...items]; place = { ...place };
    const known = id in place, at = place[id];
    if (add) {
      if (known) return { items, place, got: false, kind: items.includes(id) ? "had" : "phantom" };
      const twin = items.includes(id);
      place[id] = items.length; items.push(id);
      return { items, place, got: true, kind: twin ? "twin" : "new", at: items.length - 1 };
    }
    if (!known) return { items, place, got: false, kind: items.includes(id) ? "lost" : "none" };
    delete place[id];
    if (at >= items.length) return { items, place, kind: "panic", at };
    const out = items[at], moved = items.at(-1), last = items.length - 1;
    items[at] = moved; items.pop();
    if (fix && at < items.length) place[moved] = at;
    return { items, place, got: true, kind: out !== id ? "wrong" : at === last ? "tail" : "move", at, out, moved, last };
  };
  const applyModel = (model, { add, id }) => {
    const had = model.includes(id);
    return { got: add ? !had : had, model: add ? (had ? model : [...model, id].sort()) : model.filter((x) => x !== id) };
  };
  const equal = (items, model) => String([...items].sort()) === String(model);
  /** Ceo niz do prvog pada: stanja po koracima, i `end` ako skup omane. `lazy`: članovi se porede tek na kraju, kao u ručnom testu. */
  const play = (ops, { lazy = false, blind = false, fix = false } = {}) => {
    const steps = [];
    let set = start(), model = [];
    for (const [i, op] of ops.entries()) {
      const r = apply(set, op, fix), m = applyModel(model, op), check = !lazy || i === ops.length - 1;
      const bad = r.kind === "panic" || (!blind && (r.got !== m.got || (check && !equal(r.items, m.model))));
      steps.push({ ...r, op, model: m.model, want: m.got, bad });
      if (bad) return { steps, end: i + 1 };
      [set, model] = [r, m.model];
    }
    return { steps, end: 0 };
  };
  const failing = (ops) => play(ops).end;
  /** Isto kao `shrink` u Rustu, uz spisak svih pokušaja. */
  const shrink = (ops) => {
    const tries = [];
    for (let smaller = true, pass = 1; smaller; pass++) {
      smaller = false;
      for (let i = 0; i < ops.length;) {
        const fewer = ops.filter((_, k) => k !== i), end = failing(fewer);
        tries.push({ ops, i, fewer, end, pass });
        if (end) { ops = fewer.slice(0, end); smaller = true; } else i++;
      }
    }
    return { least: ops, tries };
  };

  // ---------- zajednički crtež ----------
  const strip = (ops, y, look, title, key = "o") => [label(`${key}l`, 16, y - 8, title), ...ops.map((op, i) => mark.cell(`${key}${i}`, 16 + i * 60, y, 54, 32, show(op), { size: 15, state: look(i) }))];
  const upTo = (k, bad) => (i) => (i < k ? "seen" : i === k ? (bad ? "compare" : "active") : "idle");
  /** Skup iznutra: niz i mapa mesta. Mapa je crvena tamo gde se ne slaže sa nizom. */
  const inside = ({ items, place, at, kind, id }, y = 96) => [
    label("il", 16, y - 8, "skup: niz items"),
    ...items.map((x, i) => mark.cell(`i${i}`, 16 + i * 48, y, 42, 32, x, { size: 15, state: i === at && kind !== "panic" ? (kind === "wrong" ? "compare" : "active") : "idle" })),
    label("pl", 16, y + 54, "skup: mapa place"),
    ...[1, 2, 3].map((n, i) => mark.cell(`p${n}`, 16 + i * 116, y + 62, 108, 32, n in place ? `${n}: mesto ${place[n]}` : `${n}: nema`, { size: 13, state: n in place ? (items[place[n]] === n ? "seen" : "compare") : id === n ? "active" : "dim" })),
  ];
  const beside = (title, cells, y = 96) => [label("ml", 420, y - 8, title), ...cells.map((x, i) => mark.cell(`m${i}`, 420 + i * 48, y, 42, 32, x, { size: 15, state: "found" }))];
  const note = (t, state) => mark.cell("note", 16, 220, 728, 34, t, { size: 14, state });
  const word = (b) => (b ? "true" : "false");
  const members = (list) => (list.length ? list.join(", ") : "ništa");

  /** Šta je operacija uradila skupu, rečima. */
  const told = ({ op, kind, at, out, moved, last, items }) => {
    const id = op.id, name = code(show(op));
    if (kind === "had") return `${name}: broj ${id} je već u skupu, pa se ništa ne menja i odgovor je ${code("false")}.`;
    if (kind === "none") return `${name}: broja ${id} nema, pa je odgovor ${code("false")}.`;
    if (kind === "new") return `${name}: novi član ide na kraj niza, a mapa pamti mesto ${at}.`;
    if (kind === "phantom") return `${name}: mapa kaže da je ${id} već tu, iako ga u nizu nema. Odgovor je ${code("false")}.`;
    if (kind === "twin") return `${name}: mapa ne zna za ${id}, iako u nizu već stoji. Sada je tu dvaput.`;
    if (kind === "lost") return `${name}: broj ${id} je u nizu, ali mapa za njega ne zna. Odgovor je ${code("false")}.`;
    if (kind === "tail") return `${name}: broj ${id} je poslednji u nizu, pa niko ne prelazi na njegovo mesto.`;
    if (kind === "move") return `${name}: na mesto ${at} prelazi poslednji član, ${moved}. Mapa za njega i dalje kaže mesto ${last}.`;
    if (kind === "wrong") return `${name}: mapa kaže mesto ${at}, a tamo stoji ${out}. Izbačen je <b>pogrešan broj</b>.`;
    return `${name}: mapa kaže mesto ${at}, a niz ima članova: ${items.length}. ${code("swap_remove")} obara program.`;
  };
  const ADD = "self.items.push(id);", REMOVE = "self.items.swap_remove(at);";
  const lineOf = ({ kind }) => ({ had: "if self.place.contains_key(&id) {", phantom: "if self.place.contains_key(&id) {", new: ADD, twin: ADD, none: "let Some(at) = self.place.remove(&id) else {", lost: "let Some(at) = self.place.remove(&id) else {" })[kind] ?? REMOVE;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko nizova operacija uopšte pokazuje grešku?", height: 330,
    lead: "Skup brojeva mora da ume i da izvuče slučajnog člana, pa pored mape drži i niz bez rupa. U jednom redu ima grešku. Koji niz poziva će je pokazati?",
    article: [
      ["Šta se tačno traži", `
        <p>Skup ima tri metode. <code>add(id)</code> i <code>remove(id)</code> vraćaju da li se nešto promenilo, a <code>items()</code> daje članove, bilo kojim redom. Polje „ručni test“ je niz takvih poziva: <code>+3</code> dodaje 3, a <code>-3</code> ga briše.</p>
        <p>Traži se test koji pada dok greška postoji, a ne zna se gde je ona. Kad pada, treba da kaže <b>najkraći</b> niz poziva od kog se može krenuti.</p>`],
      ["Zašto skup nije običan HashSet", `
        <p>Slučajan izbor traži redni broj, a <code>HashSet</code> i <code>BTreeSet</code> ga nemaju: do k-tog člana se stiže samo redom. Zato članovi stoje i u nizu. Da brisanje ne bi pomeralo sve ostale, u rupu uskače poslednji član. Ceo postupak je u zadatku <a href="../../problems/leetcode_0380_insert_delete_getrandom_o1/index.html">380</a>.</p>`],
      ["Odakle brojevi na slici", `
        <p>Brojevi su 1, 2 i 3, pa je u svakom koraku mogućih operacija šest. Nizova od četiri operacije ima 6 · 6 · 6 · 6 = 1296. Test <code>every_short_sequence</code> pušta svaki od njih na skupu sa greškom i broji koliko ih je pokaže.</p>`],
    ],
    frames({ hand }) {
      const { steps } = play(hand, { fix: true }), last = steps.at(-1), f = [];
      f.push({ k: -1, ...start(), say: `Ovako skup <b>treba</b> da radi. Niz drži članove, a mapa za svakog pamti mesto. Moraju uvek da govore isto.` });
      steps.forEach((s, k) => f.push({ ...s, k, id: s.op.id, say: s.kind === "move" ? `${code(show(s.op))}: na mesto ${s.at} prelazi poslednji član, ${s.moved}, i mapa to mora da zapiše. Odgovor je ${code("true")}.` : `${told(s)}${s.got ? ` Odgovor je ${code("true")}.` : ""}` }));
      const rest = { ...last, k: hand.length, at: undefined, id: undefined, kind: "" };
      f.push({ ...rest, bars: 1, say: `U pravom kodu je greška u jednom redu. Tri operacije nisu dovoljne: od ${code(216)} nizova te dužine nju ne pokazuje <b>nijedan</b>.` });
      f.push({ ...rest, bars: 2, say: `Od ${code(1296)} nizova dužine četiri pokazuje je ${code(6)}. Ko test piše rukom, treba da pogodi baš jedan od njih.` });
      f.push({ ...rest, bars: 3, answer: `na kraju treba da ostane: ${members(last.model)}`, say: `Od ${code(7776)} nizova dužine pet pokazuje je ${code(132)}, oko 1,7 %. Greška je retka, ali nizova koje računar može da isproba ima mnogo.` });
      return f;
    },
    draw(f, { hand }) {
      const m = [...strip(hand, 28, upTo(f.k), "ručni test"), ...inside(f), ...beside("treba da su članovi", f.model ?? [])];
      m.push(label("cl", 16, 222, "nizova koji pokazuju grešku"));
      SHOWN.forEach(([n, all, bad], i) => {
        const y = 230 + i * 32, on = (f.bars ?? 0) > i;
        m.push(mark.cell(`c${i}`, 16, y, 224, 27, `dužina ${n}`, { size: 13, state: on ? "seen" : "idle" }), mark.cell(`d${i}`, 248, y, 496, 27, on ? `${bad} od ${all}` : "", { size: 13, state: on ? (f.bars === i + 1 ? "active" : "seen") : "ghost" }));
      });
      return m;
    },
  };

  // ---------- 1. ručni test ----------
  const byHand = {
    id: "rucno", tab: "1. Ručni test", name: "Rukom izabrani koraci", file: "by_hand", title: "Test prođe, a skup je već pokvaren", height: H,
    lead: "Test dodaje i briše nekoliko brojeva i proverava odgovore. Na početnom primeru briše i poslednjeg i prvog člana, dakle pokriva oba slučaja kojih se čovek seti.",
    pro: "Kratak, čitljiv i brz; kad padne, odmah se vidi šta je rađeno", con: "Proverava samo ono čega se setio onaj ko je pisao kod",
    article: [
      ["Zašto deluje dovoljno", `
        <p>Brisanje je izvršeno na oba načina: kad se briše poslednji član, i kad u rupu uskače drugi. Red sa <code>swap_remove</code> bi u izveštaju o pokrivenosti bio zelen. Pokrivenost kaže koji su redovi rađeni, ali ne i <b>u kom stanju</b>.</p>`],
      ["Gde je greška", `
        <p>Kad poslednji član pređe u rupu, njegovo mesto se promenilo, a mapa to ne zna. Fali:</p>
<pre><code>if let Some(&amp;moved) = self.items.get(at) {
    self.place.insert(moved, at);
}</code></pre>
        <p>Metoda vrati tačan odgovor i niz sadrži tačne članove. Šteta je samo u mapi, i vidi se tek kad neko sledeći put obriše <b>baš premeštenog</b> člana.</p>`],
      ["Zašto se to ne napiše odmah", `
        <p>Test piše onaj ko je pisao i kod, sa istom slikom u glavi. Da se setio premeštenog člana, setio bi se i reda koji fali. Zato još desetak ručnih testova istog autora često proverava isto što i prvi.</p>`],
      ["Kada je ovo prava mera", `
        <p>Za dogovorene primere, za poznate ivice i za grešku koja je jednom već nađena. Kad primera bude više, idu u spisak: <a href="../table_tests/index.html">Table-driven tests</a>.</p>`],
    ],
    frames({ hand }) {
      const { steps, end } = play(hand, { lazy: true }), f = [];
      f.push({ k: -1, ...start(), note: ["prazan skup", "idle"], hl: ["pub struct IdSet {"], say: `Isti niz poziva, sada nad pravim kodom. Test gleda odgovore, a na kraju i članove. Mapu ne vidi, jer je privatna.` });
      steps.forEach((s, k) => {
        const panic = s.kind === "panic", odd = s.bad && !panic && s.got !== s.want;
        f.push({ ...s, k, id: s.op.id, note: [panic ? "program pada" : `odgovor ${word(s.got)}, očekivano ${word(s.want)}`, panic || odd ? "compare" : "active"], hl: [lineOf(s)], say: told(s) });
      });
      const s = steps.at(-1), broken = Object.keys(s.place).some((n) => s.items[s.place[n]] !== +n);
      f.push({ ...s, k: hand.length, stop: end, at: undefined, kind: "", id: undefined, note: [end ? `test pada kod operacije ${end}` : "test prolazi", end ? "compare" : "found"], answer: end ? `test pao: operacija ${end}` : "test prošao", hl: ["fn adds_and_removes() {"], say: end ? `Ovaj niz poziva pokazuje grešku. Pokušaj da ga nađeš bez gledanja u mapu: takvih je među nizovima od četiri operacije svega ${code(6)}.` : broken ? `Svi odgovori su tačni i članovi su tačni, pa test <b>prolazi</b>. A mapa vodi na pogrešno mesto, i sledeće brisanje tog člana će to pokazati.` : `Test prolazi, i skup je ovog puta zaista ispravan. Greška u kodu je i dalje tu, samo je ovaj niz nije ni dotakao.` });
      return f;
    },
    draw(f, { hand }) {
      return [...strip(hand, 28, f.stop ? (i) => (i < f.stop - 1 ? "seen" : i === f.stop - 1 ? "compare" : "dim") : upTo(f.k, f.bad), "ručni test"), ...inside(f), ...beside("test očekuje članove", f.model ?? []), note(...f.note)];
    },
  };

  // ---------- 2. bez modela ----------
  const noModel = {
    id: "bez", tab: "2. Bez modela", name: "Slučajno, bez modela", file: "no_model", title: "Pogrešan broj je izbačen, a niko ne primeti", height: H,
    lead: "Računar bira operacije umesto čoveka. Test nema očekivane odgovore, jer ih niko nije napisao. Ostaje mu samo jedno pitanje: da li je program pao?",
    pro: "Malo koda, i stigne do stanja na koja niko nije mislio", con: "Vidi samo paniku; pogrešan odgovor prođe kao tačan",
    article: [
      ["Šta je dobijeno", `
        <p>Slučajan niz ne zna šta je autor smatrao važnim. Dodaje broj koji već postoji, briše ono čega nema i ponavlja. Zato stiže do stanja koja ručni testovi zaobiđu.</p>`],
      ["Šta fali", `
        <p>Nema <b>merila</b>: ničega što bi reklo koji je odgovor tačan. <code>set.remove(id)</code> vrati <code>true</code>, i to se odbaci. Na početnom semenu skup izbaci pogrešan broj, i test ne pada.</p>`],
      ["Koliko se tako nađe", `
        <p>Test <code>what_the_model_adds</code> broji semena od 0 do 999 na kojima test padne:</p>
        <table><thead><tr><th>greška</th><th>operacija</th><th>bez modela</th><th>sa modelom</th></tr></thead><tbody>
        <tr><td>mapa se ne popravi</td><td>10</td><td>150</td><td>204</td></tr>
        <tr><td>mapa se ne popravi</td><td>50</td><td>969</td><td>990</td></tr>
        <tr><td><code>remove</code> uvek vraća <code>true</code></td><td>50</td><td>0</td><td>1000</td></tr></tbody></table>
        <p>Prva greška na kraju izazove paniku, pa je duži niz uhvati i bez modela. Druga samo laže, i nikakva dužina ne pomaže.</p>`],
      ["Seme mora da bude ulaz", `
        <p>Isto seme daje iste operacije, pa pad može da se ponovi. Kad bi se seme uzimalo sa sata i nigde ne bi pisalo, test bi pao jednom u nedelji, a ujutru prošao. Isto pravilo kao za vreme: <a href="../inject_clock/index.html">Inject the clock</a>.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad je jedino obećanje da program ne pada: čitanje tuđeg fajla, na primer. Ili kad kod sam proverava svoje stanje, uz <code>debug_assert!</code>, pa se pogrešno stanje pretvori u paniku.</p>`],
    ],
    frames({ seed, steps: count }) {
      const ops = randomOps(seed, count), { steps, end } = play(ops, { blind: true }), f = [];
      f.push({ k: -1, ...start(), note: [`seme ${seed}, operacija: ${count}`, "idle"], hl: ["let mut random = Random(seed);"], say: `Od semena ${code(seed)} nastaje ceo niz operacija, uvek isti. Desno nema ničega: test ne zna šta bi trebalo da bude u skupu.` });
      steps.forEach((s, k) => {
        const panic = s.kind === "panic";
        f.push({ ...s, k, id: s.op.id, note: [panic ? "panika" : `odgovor ${word(s.got)}, odbačen`, panic ? "compare" : "active"], hl: [s.op.add ? "set.add(id);" : "set.remove(id);"], say: `${told(s)}${s.kind === "wrong" ? " Test ide dalje kao da je sve u redu." : ""}` });
      });
      const s = steps.at(-1), wrong = steps.findIndex((x) => x.kind !== "panic" && (x.got !== x.want || !equal(x.items, x.model))) + 1;
      f.push({ ...s, k: count, stop: end, at: undefined, kind: "", id: undefined, note: [end ? `program pada kod operacije ${end}` : "program nije pao, test prolazi", end ? "compare" : "found"], answer: end ? `program pao: operacija ${end}` : "program nije pao", hl: ["for _ in 0..steps {"], say: end ? `Ovog puta je greška izazvala paniku, pa je nađena i bez modela.${wrong ? ` Ali skup je bio pogrešan već kod operacije ${code(wrong)}.` : ""} Ostaje niz od ${code(end)} operacija, i pitanje koje su važne.` : wrong ? `Test je <b>zelen</b>, a skup je pogrešan od operacije ${code(wrong)}. Ništa u ovom testu nije moglo da to kaže.` : `Test prolazi, i skup je na ovom nizu zaista radio kako treba. Drugo seme bi moglo da kaže drugačije.` });
      return f;
    },
    draw(f, { seed, steps }) {
      const ops = randomOps(seed, steps);
      return [...strip(ops, 28, f.stop ? (i) => (i < f.stop - 1 ? "seen" : i === f.stop - 1 ? "compare" : "dim") : upTo(f.k, f.kind === "panic"), "slučajne operacije"), ...inside(f), label("ml", 420, 88, "očekivano"), mark.cell("nomodel", 420, 96, 324, 32, "nema sa čim da se uporedi", { size: 13, state: "dim" }), note(...f.note)];
    },
  };

  // ---------- 3. model ----------
  const model = {
    id: "model", tab: "3. Model i smanjivanje", name: "Model i smanjivanje", file: "model", title: "Prva razlika, pa najkraći put do nje", height: H, best: true,
    lead: "Svaka operacija ide na dve strane: na skup koji se proverava i na <code>BTreeSet</code>, koji je spor za izvlačenje, ali očigledno tačan. Posle prve razlike test izbacuje jednu po jednu operaciju dok god ostatak i dalje pada.",
    pro: "Nađe i tihu grešku i vrati niz koji staje u jedan red", con: "Traži prostiju verziju istog ponašanja, i više koda od samog ručnog testa",
    article: [
      ["Ideja", `
        <p>Tačan odgovor ne mora da se zna unapred, ako postoji neko ko ga ume da izračuna. Prostija verzija sme da bude spora i da troši više memorije. Od nje se traži samo da se na prvi pogled vidi da je tačna. Ovde je to <code>BTreeSet</code> iz standardne biblioteke, i cela provera je jedan red po operaciji.</p>`],
      ["Šta se poredi", `
        <p>Sve što korisnik može da vidi: odgovor operacije i spisak članova. Redosled u nizu nije obećan, pa se članovi pre poređenja urede. Kad bi se poredio i redosled, test bi padao i na ispravnom skupu.</p>
        <p>Poredi se <b>posle svake operacije</b>. Provera samo na kraju bi propustila razliku koju kasnija operacija slučajno poništi.</p>`],
      ["Kako radi smanjivanje", `
        <p>Izbaci se jedna operacija i ceo niz se pusti ispočetka, nad novim skupom. Ako i dalje pada, ta operacija nije bila važna i ostaje napolju, zajedno sa svim što dolazi posle pada. Ako prođe, vraća se. Krug se ponavlja dok se u celom krugu ništa ne izbaci.</p>
        <p>Na kraju važi: <b>nijedna pojedinačna operacija ne može da ispadne</b>. To nije isto što i najkraći mogući niz. Kad bi dve operacije morale da odu zajedno, ovo ih ne bi našlo. Za ovu grešku stiže do četiri sa svakog semena od 0 do 999 koje je pokaže, i to je zaista najmanje; testovi <code>shrinking_reaches_four</code> i <code>every_short_sequence</code>.</p>`],
      ["Zašto svaki deo niza mora da bude dozvoljen", `
        <p>Kad se izbaci <code>+3</code>, kasnije <code>-3</code> briše nešto čega nema. Ovde je to u redu: i skup i model kažu <code>false</code>. Kad operacija ima preduslov, na primer „čitaj samo iz otvorenog fajla“, ona mora da se preskoči ako uslov ne važi. Inače test padne zbog zabranjenog poziva, a ne zbog greške.</p>`],
      ["Manji niz ume da padne drugačije", `
        <p>Na početnom primeru je razlika tiha: izbačen je pogrešan broj. Smanjen niz obara program panikom <code>swap_remove index (is 1) should be &lt; len (is 1)</code>. Uzrok je isti, a posledica druga. Zato <code>failing_step</code> i paniku računa kao pad.</p>
        <p>Može da se desi i da smanjivanje sklizne na sasvim drugu grešku. Posle popravke se zato ponovo pušta i početno seme, a ne samo kratak niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>catch_unwind</code> hvata paniku samo kad program odmotava stack. Uz <code>panic = "abort"</code> nema šta da se uhvati.</li>
        <li>Poruka svake uhvaćene panike se i dalje ispiše, pa pad uz smanjivanje ima dugačak izlaz. Važna je poslednja poruka, ona sa semenom.</li>
        <li><code>AssertUnwindSafe</code> je ovde opravdan: skup i model nastaju unutar zatvorenja, a <code>step</code> je običan broj.</li>
        <li>Generator ima svega nekoliko redova, i nije za tajne. Za test je važno samo da isto seme da isti niz.</li></ul>`],
    ],
    frames({ seed, steps: count }) {
      const ops = randomOps(seed, count), { steps, end } = play(ops), f = [], RUN = "failing_step::<S>(&fewer)";
      f.push({ k: -1, ...start(), model: [], note: [`seme ${seed}, operacija: ${count}`, "idle"], hl: ["let mut ops = random_ops(seed, steps, 3);"], say: `Isto seme i iste operacije kao malopre. Desno je sada model, i on kreće prazan, kao i skup.` });
      steps.forEach((s, k) => {
        const panic = s.kind === "panic", diff = !equal(s.items, s.model);
        const n = panic ? ["skup je pao, model nije", "compare"] : s.got !== s.want ? [`odgovor: skup ${word(s.got)}, model ${word(s.want)}`, "compare"] : diff ? [`članovi: skup ${members([...s.items].sort())}; model ${members(s.model)}`, "compare"] : [`isto: ${word(s.got)}; ${members(s.model)}`, "found"];
        f.push({ ...s, k, id: s.op.id, note: n, hl: [s.bad ? (panic ? "if matches!(run, Ok(true)) {" : "answers && items.iter().eq(model.iter())") : s.op.add ? "Op::Add(id) => set.add(id) == model.insert(id)," : "Op::Remove(id) => set.remove(id) == model.remove(&id),"], say: s.bad ? `${told(s)} ${panic ? "Model istu operaciju uradi bez problema" : "Model kaže drugačije"}, i test staje kod operacije ${code(k + 1)}.` : `${told(s)}${s.kind === "move" ? " Spolja se to još ne vidi." : ""} Obe strane se slažu.` });
      });
      if (!end) {
        const s = steps.at(-1);
        f.push({ ...s, k: count, at: undefined, kind: "", id: undefined, note: ["nema razlike, test prolazi", "found"], answer: "bez razlike", hl: ["if let Some(end) = failing_step::<S>(&ops) {"], say: `Nijedna razlika, iako greška <b>postoji</b>. Jedno seme nije dokaz. Zato test pušta mnogo semena: sa po 50 operacija grešku nađe ${code("990 od 1000")}.` });
        return f;
      }
      const { least, tries } = shrink(ops.slice(0, end));
      f.push({ cut: { ops: ops.slice(0, end) }, note: [`za smanjivanje, operacija: ${end}`, "active"], hl: ["let least = shrink::<S>(ops);"], say: `${end < count ? "Ono posle pada se odseče." : "Pad je na samom kraju niza."} Ostaje operacija: ${code(end)}. Koje su od njih zaista važne?` });
      tries.forEach((t, n) => {
        const name = code(show(t.ops[t.i])), again = n && tries[n - 1].pass !== t.pass, panics = (list) => play(list).steps.at(-1).kind === "panic", turned = t.end && panics(t.fewer) && !panics(t.ops), kept = t.end ? t.fewer.slice(0, t.end).length : t.ops.length;
        f.push({ cut: t, n: n + 1, note: [t.end ? `pada i bez ${show(t.ops[t.i])}; ostaje operacija: ${kept}` : `bez ${show(t.ops[t.i])} prolazi, pa se vraća`, t.end ? "found" : "compare"], hl: t.end ? ["fewer.truncate(end);", RUN] : ["i += 1;", RUN], say: `${again ? "Nešto je izbačeno, pa ide još jedan krug. " : ""}Bez ${name} ${t.end ? `skup i dalje omane, kod operacije ${code(t.end)}${turned ? ", ali sada panikom" : ""}. Ta operacija nije važna.` : "razlike nema. Ta operacija mora da ostane."}` });
      });
      f.push({ cut: { ops: least }, done: true, note: [`seme ${seed}, najkraće: ${line(least)}`, "found"], answer: `najkraće: ${line(least)}`, hl: ['panic!("seme {seed}, najkraće: {least:?}");'], say: `Od ${code(end)} operacija ostale su ${code(least.length)}: dodaj dva broja, obriši prvi, pa drugi. Drugi je onaj koji se <b>premestio</b>, i to je već objašnjenje greške.` });
      return f;
    },
    draw(f, { seed, steps }) {
      if (!f.cut) return [...strip(randomOps(seed, steps), 28, upTo(f.k, f.bad), "slučajne operacije"), ...inside(f), ...beside("model: BTreeSet", f.model), note(...f.note)];
      const { ops, i, fewer, end } = f.cut, m = strip(ops, 28, (k) => (f.done ? "found" : k === i ? "active" : "seen"), f.done ? "najkraći nađen niz" : "niz koji pada");
      if (fewer) m.push(...strip(fewer, 96, (k) => (!end ? "idle" : k < end - 1 ? "seen" : k === end - 1 ? "compare" : "dim"), `pokušaj ${f.n}: bez ${show(ops[i])}`, "t"));
      return [...m, note(...f.note)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: model i smanjivanje",
    verdict: () => `<p>Ručni test ne stigne do stanja u kom se greška vidi. Slučajne operacije stignu, ali bez modela nema ko da kaže da je odgovor pogrešan. Model to kaže, a smanjivanje od dugačkog slučajnog niza napravi primer koji može da se pročita.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad prostije verzije nema. Za funkciju od deset redova model bi bio ista ta funkcija, i ponovio bi istu grešku. Tu su bolji ručno izračunati primeri.</li>
      <li><b>Kad je pogrešno shvaćen zahtev:</b> skup i model piše isti čovek. Ako veruje da <code>add</code> postojećeg broja treba da vrati <code>true</code>, slagaće se i kod i model.</li>
      <li><b>Kad je ulaza malo:</b> probaj ih sve. Takav obilazak, opisan ispod, nema ni seme ni smanjivanje, a nađe zaista najkraći niz.</li>
      <li><b>Ručni test ostaje.</b> On govori šta skup radi, i u njega ide svaki kratak niz koji je model našao.</li>
      <li><b>Brzina nije merena.</b> Rešenja su tri načina provere istog skupa.</li></ul>`,
    article: [
      ["Probaj sve kratke nizove", `
        <p>Sa tri broja ima šest operacija, pa nizova dužine do četiri ima ukupno 1554. To se obiđe redom, od najkraćih, i prvi koji padne je najkraći mogući. Za ovu grešku je to i <b>bolje</b> od slučajnog izbora: ishod je uvek isti i ništa se ne smanjuje.</p>
        <p>Prestaje da važi čim greška traži duži niz. Nizova od deset operacija je 60.466.176. A greška pri rastu niza traži bar onoliko dodavanja koliko staje pre rasta. Slučajan niz od 50 operacija, uz brojeve od 1 do 10, pređe četiri člana na 987 od 1000 semena, a obilazak svih nizova dotle ne stigne.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ručni test</th><th>bez modela</th><th>model</th></tr></thead><tbody>
        <tr><td>nova metoda <code>clear</code></td><td>novi primeri</td><td>grana u <code>run</code></td><td>grana u <code>Op</code> i u <code>same</code></td></tr>
        <tr><td>iznutra drugačiji skup, isto ponašanje</td><td>ostaje</td><td>ostaje</td><td>ostaje, i odmah proverava novi</td></tr>
        <tr><td>pad na serveru, treba ga ponoviti</td><td>prepiši korake</td><td>dovoljno je seme</td><td>seme, i kratak niz</td></tr>
        <tr><td>da li <code>add</code> vraća tačan odgovor</td><td>za izabrane korake</td><td>ne vidi se</td><td>za svaki korak</td></tr>
        <tr><td>objasni skup novom čitaocu</td><td>najbolji</td><td>ne pomaže</td><td>slabo: vidi se samo da je „kao <code>BTreeSet</code>“</td></tr></tbody></table>
        <p>Drugi red je najčešći razlog da se model uopšte napiše. Kad se prostija verzija zameni bržom, stara ne mora da se obriše: ona je gotov model.</p>`],
      ["U poznatim programima", `
        <ul><li><b>SQLite</b> milione istih upita pušta i na sebi i na drugim bazama, između ostalih PostgreSQL i MySQL, i traži iste odgovore: <a href="https://www.sqlite.org/testing.html" target="_blank" rel="noopener">How SQLite Is Tested</a>, SQL Logic Test. Model je tu tuđ program.</li>
        <li><b>proptest</b> ima gotove generatore i smanjivanje, a dodatak <code>proptest-state-machine</code> radi baš ovo: niz prelaza nad modelom i nad pravim kodom. Smanjuje i brojeve u operacijama, ne samo njihov broj. Paket ovde nije pokretan; opis je iz <a href="https://proptest-rs.github.io/proptest/proptest/state-machine.html" target="_blank" rel="noopener">njegove dokumentacije</a>.</li>
        <li><b>U ovom projektu</b> tekst u strukturi <a href="../../data_structures/gap_buffer/index.html">Gap buffer</a> proverava <code>Vec&lt;char&gt;</code>: isti pozivi, pa isti tekst posle svakog.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Svojstvo umesto modela.</b> Ponekad se tačan odgovor ne zna, ali se zna šta mora da važi: upiši pa pročitaj daje isto. Takav primer je <a href="../from_str_display/index.html">FromStr and Display round trip</a>.</li>
        <li><b>Smanjivanje brojeva.</b> Uz izbacivanje operacija može i svaki broj da se zameni manjim. Ovde su brojevi već od 1 do 3.</li>
        <li><b>Izbacivanje po pola niza.</b> Kad niz ima hiljade operacija, prvo se probaju veliki delovi, pa pojedinačne.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PATH = [["+1", "1", "1", 1], ["+2", "1 2", "1 2", 1], ["-1", "2", "2", 0], ["+3", "2 3", "2 3", 0], ["-2", "2", "3", 0]];
  const inner = {
    label: "Kada greška nastane, a kada se vidi", height: 262,
    frames: () => [
      { n: 1, say: "Prvi broj ide na mesto 0. Spolja se porede članovi, a iznutra da li mapa za svaki broj pokazuje mesto na kom on zaista stoji." },
      { n: 2, say: "Dva broja, i sve se slaže, i spolja i iznutra." },
      { n: 3, say: "Greška nastaje <b>ovde</b>: broj 2 je prešao na mesto 0, a mapa kaže 1. Članovi su tačni, pa poređenje sa modelom ne vidi ništa." },
      { n: 4, say: "Broj 3 staje na mesto 1, i mapa sada za dva broja kaže isto mesto. Spolja je i dalje sve u redu." },
      { n: 5, say: "Tek brisanje broja 2 izbaci pogrešnog. Model to vidi dve operacije kasnije nego provera iznutra. Test <code>damage_comes_before_the_symptom</code>." },
    ],
    draw({ n }) {
      const m = [label("h0", 16, 24, "operacija"), label("h1", 130, 24, "skup"), label("h2", 244, 24, "model"), label("h3", 358, 24, "spolja"), label("h4", 556, 24, "mapa i niz")];
      PATH.forEach(([op, set, want, ok], i) => {
        const y = 34 + i * 45, on = i < n, st = i === n - 1 ? "active" : "seen", same = set === want;
        m.push(mark.cell(`o${i}`, 16, y, 98, 37, op, { size: 14, state: on ? st : "idle" }), mark.cell(`s${i}`, 130, y, 98, 37, on ? set : "", { size: 14, state: on ? (same ? "seen" : "compare") : "ghost" }), mark.cell(`m${i}`, 244, y, 98, 37, on ? want : "", { size: 14, state: on ? "seen" : "ghost" }),
          mark.cell(`e${i}`, 358, y, 184, 37, on ? (same ? "isto" : "razlika") : "", { size: 14, state: on ? (same ? "found" : "compare") : "ghost" }), mark.cell(`w${i}`, 556, y, 188, 37, on ? (ok ? "slažu se" : "ne slažu se") : "", { size: 14, state: on ? (ok ? "found" : "compare") : "ghost" }));
      });
      return m;
    },
  };
  const RANGE = [["3", 990], ["30", 698], ["300", 24], ["1.000.000", 0]];
  const range = {
    label: "Iz kog opsega se biraju brojevi", height: 232,
    frames: () => [
      { n: 1, say: "Hiljadu semena, svako sa po 50 operacija. Kad se brojevi biraju između 1 i 3, grešku nađe skoro svako." },
      { n: 2, say: "Između 1 i 30 isti broj se ređe ponovi. Mnoga brisanja promaše, jer tog broja nema u skupu." },
      { n: 3, say: "Između 1 i 300 grešku nađe jedva koje seme. Test radi isti posao, a proverava uglavnom brisanje nečega čega nema." },
      { n: 4, say: "Iz opsega do milion nijedno seme ne nađe ništa. Test je zelen, izgleda temeljno, a brisanje nikad ne pogodi člana posle premeštanja. Test <code>range_of_ids_decides</code>." },
    ],
    draw({ n }) {
      const m = [label("h0", 16, 24, "brojevi od 1 do"), label("h1", 170, 24, "semena koja nađu grešku, od 1000")];
      RANGE.forEach(([t, k], i) => {
        const y = 36 + i * 48, on = i < n;
        m.push(mark.cell(`r${i}`, 16, y, 138, 38, t, { size: 14, state: on ? (i === n - 1 ? "active" : "seen") : "idle" }), mark.cell(`n${i}`, 170, y, 70, 38, on ? k : "", { size: 14, state: on ? (k > 500 ? "found" : "compare") : "ghost" }));
        if (on && k) m.push(mark.cell(`b${i}`, 252, y + 8, Math.round((k / 1000) * 490), 22, "", { state: k > 500 ? "found" : "compare" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Test against a simple model", group: "Modules and testing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Iste slučajne operacije idu na brz kod i na prost, očigledno tačan model; niz koji pokaže razliku se smanji na nekoliko koraka.",
    input: {
      fields: [{ id: "hand", label: "ručni test", size: 26 }, { id: "seed", label: "seme", size: 9 }, { id: "steps", label: "slučajnih operacija", size: 3 }],
      presets: [
        { label: "Tiha greška", values: { hand: "+1 +2 +3 -3 -1", seed: "44", steps: "10" } },
        { label: "Pad i bez modela", values: { hand: "+1 +1 -2 -1", seed: "3", steps: "10" } },
        { label: "Seme koje ne nađe ništa", values: { hand: "+1 +2 -2 -1", seed: "1", steps: "10" } },
        { label: "Ručni test koji pogodi", values: { hand: "+1 +2 -1 -2", seed: "37", steps: "12" } },
      ],
      parse({ hand, seed, steps }) {
        const list = hand.split(/[\s,]+/).filter(Boolean).map((t) => {
          const m = /^([+-])([123])$/.exec(t);
          if (!m) throw new Error(`„${t}“: piše se +1 za dodavanje ili -1 za brisanje, sa brojem 1, 2 ili 3.`);
          return { add: m[1] === "+", id: Number(m[2]) };
        });
        if (!list.length || list.length > 8) throw new Error("Ručni test: od jedne do osam operacija, odvojenih razmakom.");
        if (!/^\s*\d{1,9}\s*$/.test(seed)) throw new Error("Seme: ceo broj do devet cifara.");
        if (!/^\s*\d{1,2}\s*$/.test(steps) || +steps < 1 || +steps > 12) throw new Error("Slučajnih operacija: od 1 do 12.");
        return { hand: list, seed: Number(seed), steps: Number(steps) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { hand: Array.from({ length: 1 + int(8) }, () => ({ add: rnd() < 0.55, id: 1 + int(3) })), seed: int(1e9), steps: 1 + int(12) };
      },
      // Posebna, kraća izvedba skupa sa greškom: vraća redni broj operacije koja padne, ili 0.
      valid({ hand, seed, steps }, answer, { id }) {
        const run = (ops, look) => {
          const items = [], place = new Map(), real = new Set();
          for (const [k, { add, id: x }] of ops.entries()) {
            const want = add ? !real.has(x) : real.has(x), got = add ? !place.has(x) : place.has(x);
            if (add) real.add(x); else real.delete(x);
            if (add && got) place.set(x, items.push(x) - 1);
            if (!add && got) {
              const at = place.get(x), end = items.pop();
              place.delete(x);
              if (at > items.length || end === undefined) return k + 1;
              if (at < items.length) items[at] = end;
            }
            const same = items.length === real.size && items.every((v) => real.has(v)) && new Set(items).size === items.length;
            if (look !== "panika" && (got !== want || ((look === "sve" || k === ops.length - 1) && !same))) return k + 1;
          }
          return 0;
        };
        const ops = randomOps(seed, steps);
        if (id === "zadatak") return answer === `na kraju treba da ostane: ${[1, 2, 3].filter((n) => hand.findLast((o) => o.id === n)?.add).join(", ") || "ništa"}`;
        if (id === "rucno") { const k = run(hand, "kraj"); return answer === (k ? `test pao: operacija ${k}` : "test prošao"); }
        if (id === "bez") { const k = run(ops, "panika"); return answer === (k ? `program pao: operacija ${k}` : "program nije pao"); }
        if (!run(ops, "sve")) return answer === "bez razlike";
        const least = answer.replace("najkraće: ", "").split(" ").map((t) => ({ add: t[0] === "+", id: +t[1] }));
        return least.length === 4 && run(least, "sve") === 4 && least.every((_, i) => !run(least.filter((_, k) => k !== i), "sve"));
      },
    },
    scenes: [task, byHand, noModel, model],
    compare,
    deep: {
      figures: { Struktura: inner, "Kako se implementira": range },
      article: [
        ["Problem", `
          <p>Struktura sa stanjem ne greši u jednom pozivu, nego u <b>nizu</b> poziva. Jedan pokvari stanje, a tek neki kasniji to pokaže. Nizova ima previše da bi se birali rukom, a onaj koji je zaista zanimljiv je baš onaj kog se niko nije setio.</p>`],
        ["Rešenje", `
          <p>Računar bira nizove, prostija verzija sudi, a seme čuva ponovljivost. Kad se nađe razlika, isti sud se koristi još jednom, za smanjivanje: „da li i kraći niz pada“ je pitanje na koje test već ume da odgovori.</p>`],
        ["Analogija", `
          <p>Nova kasa u prodavnici neko vreme radi uporedo sa sveskom. Svaki račun se upiše na oba mesta, i uveče se porede zbirovi. Sveska je spora i niko ne želi da je vodi zauvek, ali joj se veruje. Kad se zbirovi raziđu, ne gleda se ceo dan. Precrtavaju se računi koji ne utiču na razliku, dok ne ostane onaj zbog kog je nastala.</p>`],
        ["Struktura", `
          <ul><li><b>Operacija</b>: <code>enum Op</code>. Jedan poziv, zapisan kao podatak, pa niz može da se čuva, ispiše i skrati.</li>
          <li><b>Generator</b>: od semena pravi niz operacija.</li>
          <li><b>Model</b>: prostija verzija, ovde <code>BTreeSet&lt;u32&gt;</code>.</li>
          <li><b>Poređenje</b>: <code>same</code>. Jedino mesto koje zna šta je obećano.</li>
          <li><b>Smanjivanje</b>: <code>shrink</code>. Ne zna ništa o skupu, samo pita da li niz pada.</li>
          <li><b>Provera iznutra</b>, po želji: da li se polja međusobno slažu. Animacija pokazuje koliko ranije ona vidi štetu. Cena je što mora da stoji u istom modulu, i da se menja sa poljima.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Strukture sa stanjem: keš, red, indeks, sopstveni bafer.</li>
          <li>Zamena spore verzije bržom: stara je gotov model.</li>
          <li>Kod sa <code>unsafe</code> ili sa ručnim računanjem mesta u nizu.</li>
          <li><b>Ne</b> kad bi model bio prepisan isti kod, i ne kad odgovor zavisi od vremena ili mreže koji nisu ulaz.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Popiši operacije u <code>enum</code>, sa podacima koje primaju.</li>
          <li>Nađi model. Najčešće je to <code>Vec</code>, <code>BTreeMap</code> ili <code>BTreeSet</code>, i kod od jednog reda po operaciji.</li>
          <li>Brojeve biraj iz <b>malog</b> opsega. Inače se operacije mimoilaze i test ne proverava ništa; to pokazuje animacija. Ali ni premali nije dobar: sa tri broja skup nikad nema više od tri člana, pa se rast niza ne proveri. Zato pusti isti test i sa 3 i sa 10 brojeva; test <code>three_ids_never_grow</code>.</li>
          <li>Namerno pokvari kod i proveri da test padne. Zelen test koji nikad nije bio crven ne znači mnogo.</li>
          <li>U test stavi petlju nad stalnim spiskom semena, da ishod ne zavisi od dana. Nova semena puštaj posebno, i ispiši ih.</li>
          <li>Kad padne, kratak niz prepiši u običan test. Seme važi samo uz isti generator: čim se opseg promeni sa 3 na 4, seme 44 daje druge operacije i ne nađe ništa. Test <code>a_seed_is_tied_to_the_generator</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nađe grešku koju autor nije mogao da zamisli, i vrati je u četiri koraka.</li>
          <li><b>Za:</b> unutrašnjost skupa može cela da se zameni, a test ostaje isti.</li>
          <li><b>Protiv:</b> zeleno znači samo da ova semena nisu našla razliku. Seme 1 sa deset operacija prolazi i na pokvarenom skupu.</li>
          <li><b>Protiv:</b> generator, poređenje i smanjivanje su kod koji i sam može da ima grešku. Zato korak sa namernim kvarom nije ukras.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: spisak poznatih slučajeva. Tu završava svaki niz koji model nađe.</li>
          <li><a href="../inject_clock/index.html"><b>Inject the clock</b></a>: i vreme i slučajnost su ulaz, inače pad ne može da se ponovi.</li>
          <li><a href="../from_str_display/index.html"><b>FromStr and Display round trip</b></a>: provera svojstva, kad modela nema.</li>
          <li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: zašto test spolja ne vidi mapu, i ko sme da je pokvari.</li>
          <li><a href="../safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: mesto na kom ovakav test najviše vredi.</li>
          <li><a href="../../data_structures/gap_buffer/index.html"><b>Gap buffer</b></a>: struktura proverena baš ovako.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/panic/fn.catch_unwind.html" target="_blank" rel="noopener">catch_unwind</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove" target="_blank" rel="noopener">Vec::swap_remove</a>, <a href="https://doc.rust-lang.org/std/collections/struct.BTreeSet.html" target="_blank" rel="noopener">BTreeSet</a> i <a href="https://proptest-rs.github.io/proptest/proptest/state-machine.html" target="_blank" rel="noopener">proptest, State Machine testing</a>.</p>`],
      ],
    },
  });
})();
