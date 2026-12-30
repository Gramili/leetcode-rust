// Data Stream as Disjoint Intervals: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const ranges = (n) => `${n} ${plural(n, "opseg", "opsega", "opsega")}`;
  const TOP = 17, MAX_CALLS = 12, MAX_N = 9;

  // ---------- račun ----------
  const seenBefore = (calls, upto) => new Set(calls.slice(0, upto).filter((c) => c !== "?"));
  /** Opsezi iz skupa viđenih brojeva: [[početak, kraj], ...]. */
  function group(set) {
    const out = [];
    for (const x of [...set].sort((a, b) => a - b)) { const last = out.at(-1); if (last && last[1] + 1 === x) last[1] = x; else out.push([x, x]); }
    return out;
  }
  const answers = (calls) => calls.flatMap((c, i) => (c === "?" ? [group(seenBefore(calls, i))] : []));
  const show = (r) => `[${r[0]}, ${r[1]}]`;
  const showAll = (list) => (list.length ? list.map(show).join(", ") : "prazan spisak");
  const allAnswers = (calls) => answers(calls).map(showAll).join("; ");

  // ---------- crtanje ----------
  const HEIGHT = 330, U = 39, X = (v) => 11 + v * U;
  const label = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14, ...o });
  const note = (t) => mark.text("note", W / 2, 314, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Pozivi redom. `at` je poziv koji se izvršava, `ok` da li je završen. */
  function strip({ calls }, f) {
    const step = 58, left = (W - calls.length * step + 6) / 2;
    return [label("cl", 18, "pozivi redom: broj se dodaje, ? traži opsege"),
      ...calls.map((c, i) => mark.cell("c" + i, left + i * step, 28, 52, 32, String(c), { size: 15, state: i < f.at || (i === f.at && f.ok) ? (c === "?" ? "found" : "seen") : i === f.at ? "active" : "idle" }))];
  }
  /** Brojevna osa od 0 do TOP: stigli brojevi su puni, ostali prazni. */
  const line = (f, look = () => null) => [label("ll", 92, "stigli brojevi na brojevnoj osi"),
    ...Array.from({ length: TOP + 1 }, (_, v) => mark.cell("v" + v, X(v), 102, U - 4, 32, String(v), { size: 15, state: look(v) ?? (f.set.has(v) ? "seen" : "ghost") }))];
  /** Red opsega; svaki pamti svoj id, pa se kroz kadrove kreće isti predmet. */
  function boxes(list, y, look, { text = (r) => show([r.s, r.e]), index = false, empty = "još nema opsega", w = 76 } = {}) {
    const step = w + 6, left = (W - list.length * step + 6) / 2;
    return list.length ? list.map((r, i) => mark.cell("r" + r.id, left + i * step, y, w, 38, text(r), { size: 15, state: look(r, i), sub: index ? String(i) : undefined })) : [label("empty", y + 25, empty)];
  }
  const between = (r, v) => v >= r.s && v <= r.e;

  // ---------- opsezi kroz pozive ----------
  /**
   * Kako broj menja spisak: `kind` je "inside", "both", "left" (nadovezuje se na levog), "right" ili "new".
   * `at` je prvi opseg koji se ne završava pre v - 1. Vraća nov spisak; stari ostaje isti.
   */
  function insert(list, v, id) {
    const at = list.filter((r) => r.e < v - 1).length, r = list[at], next = list[at + 1];
    const put = (i, change) => list.map((x, k) => (k === i ? { ...x, ...change } : x));
    if (r && r.s <= v) {
      if (r.e >= v) return { at, kind: "inside", list, id: r.id };
      if (next && next.s === v + 1) return { at, kind: "both", list: put(at, { e: next.e }).filter((x) => x !== next), id: r.id, left: r, right: next };
      return { at, kind: "left", list: put(at, { e: v }), id: r.id, left: r };
    }
    if (r && r.s === v + 1) return { at, kind: "right", list: put(at, { s: v }), id: r.id, right: r };
    return { at, kind: "new", list: [...list.slice(0, at), { id, s: v, e: v }, ...list.slice(at)], id };
  }

  // ---------- 0. zadatak ----------
  const FATE = {
    inside: (v, r) => `Broj ${v} je već unutar ${code(show(r))}, pa se ništa ne menja.`,
    new: (v) => `Ni ${v - 1} ni ${v + 1} nisu stigli, pa ${v} pravi nov opseg.`.replace("Ni -1 ni 1 nisu stigli", "Broj 1 nije stigao"),
    left: (v) => `Broj ${v - 1} je tu, a ${v + 1} nije: opseg levo se produži za jedan.`,
    right: (v) => `Broj ${v + 1} je tu, a ${v ? v - 1 : "manjeg"} ${v ? "nije" : "nema"}: opseg desno sada počinje ranije.`,
    both: (v) => `Tu su i ${v - 1} i ${v + 1}. Broj ${v} popunjava rupu, i <b>dva opsega postaju jedan</b>.`,
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta je sve do sada stiglo, što kraće napisano", height: HEIGHT,
    lead: "Brojevi stižu jedan po jedan, bez reda i sa ponavljanjem. Kad neko pita, treba mu dati uređen spisak <b>opsega</b> koji pokrivaju tačno viđene brojeve, i nijedan više.",
    frames({ calls }) {
      const f = [{ at: -1, set: new Set(), list: [], note: "ništa još nije stiglo", say: `Dve su vrste poziva: ${code("add_num")} prima broj, a ${code("get_intervals")} (ovde znak ?) traži opsege. Susedni brojevi, kao 3, 4 i 5, čine jedan opseg ${code("[3, 5]")}. Broj bez suseda je opseg od jednog člana.` }];
      const told = {}; let list = [], k = 0;
      calls.forEach((c, i) => {
        if (c !== "?") {
          const r = insert(list, c, i), first = !told[r.kind]; told[r.kind] = true; list = r.list;
          // Svaka od pet sudbina se pokaže jednom; ostali brojevi se vide kod sledećeg pitanja.
          if (first) f.push({ at: i, ok: true, set: seenBefore(calls, i + 1), list, now: c, hot: r.id, note: { inside: "ponovljen broj: bez promene", new: "nov opseg", left: "produžen udesno", right: "produžen ulevo", both: "dva opsega spojena u jedan" }[r.kind], say: `${FATE[r.kind](c, [list[r.at].s, list[r.at].e])}` });
          return;
        }
        const got = group(seenBefore(calls, i)); k++;
        f.push({ at: i, ok: true, set: seenBefore(calls, i), list, asked: true, note: `odgovor ${k}: ${got.length ? ranges(got.length) : "prazan spisak"}`, say: got.length ? `Pitanje. Odgovor je <b>${showAll(got)}</b>.${k === 1 ? " Između svaka dva opsega fali bar jedan broj; inače bi bili jedan." : ""}` : "Pitanje pre prvog broja. Odgovor je prazan spisak, i to nije greška." });
      });
      f.push({ at: calls.length, set: seenBefore(calls, calls.length), list, done: true, answer: answers(calls), note: "broj utiče samo na opsege uz sebe", say: `Odgovori redom: <b>${allAnswers(calls)}</b>. Primeti da nijedan broj nije promenio više od dva opsega: za broj v su važni samo v − 1 i v + 1.` });
      return f;
    },
    draw(f, input) {
      return [...strip(input, f), ...line(f, (v) => (v === f.now ? "active" : null)), label("rl", 194, "opsezi"), ...boxes(f.list, 206, (r) => (f.asked || f.done ? "found" : r.id === f.hot ? "active" : "idle")), note(f.note)];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("SummaryRanges")} sa tri funkcije. Primer sa LeetCode-a, skraćen:</p>
        <pre>new()
add_num(1)  add_num(3)  add_num(7)   get_intervals() -> [1, 1], [3, 3], [7, 7]
add_num(2)                           get_intervals() -> [1, 3], [7, 7]
add_num(6)                           get_intervals() -> [1, 3], [6, 7]</pre>`],
      ["Pet stvari koje broj može da uradi", `
        <table><thead><tr><th>v je već stigao</th><th>v − 1 je tu</th><th>v + 1 je tu</th><th>šta se desi</th><th>broj opsega</th></tr></thead><tbody>
        <tr><td>da</td><td>svejedno</td><td>svejedno</td><td>ništa</td><td>isti</td></tr>
        <tr><td>ne</td><td>ne</td><td>ne</td><td>nov opseg [v, v]</td><td>+1</td></tr>
        <tr><td>ne</td><td>da</td><td>ne</td><td>levi se produži</td><td>isti</td></tr>
        <tr><td>ne</td><td>ne</td><td>da</td><td>desni se produži</td><td>isti</td></tr>
        <tr><td>ne</td><td>da</td><td>da</td><td>dva se spoje</td><td>−1</td></tr></tbody></table>
        <p>Ovo je potpun spisak. Rešenje koje obradi svih pet redova je tačno, a greške se prave u prvom i poslednjem.</p>`],
      ["Razlika prema srodnim zadacima", `
        <p>U zadatku ${problem("0228", "summary_ranges", "", "Summary Ranges")} su svi brojevi dati odjednom i već uređeni, pa je dovoljan jedan prolaz. U zadatku ${problem("0057", "insert_interval", "", "Insert Interval")} se u spisak ubacuje ceo opseg, koji može da pokrije mnogo starih. Ovde stiže jedan po jedan broj, i spajaju se najviše dva.</p>
        <p>Još jedna razlika: tamo se opsezi ${code("[1, 2]")} i ${code("[3, 4]")} ne dodiruju, jer su krajevi tačke na pravoj. Ovde su to celi brojevi, između 2 i 3 nema ničega, pa <b>moraju</b> da se spoje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vrednosti su celi brojevi od 0 do 10.000.</li>
        <li>Svih poziva je najviše 30.000, a među njima ${code("get_intervals")} najviše 100.</li></ul>
        <p>Obe granice su važne za izbor rešenja. Mogućih vrednosti je malo, a pita se retko.</p>
        <p>Dodatno pitanje: šta ako se opsezi stalno spajaju, pa ih je mnogo manje nego brojeva? Tada se isplati čuvati same opsege, kao u drugom i trećem rešenju.</p>`],
      ["Koliko opsega može da bude", `
        <p>Između dva opsega fali bar jedan broj. Zato ih u rasponu od R vrednosti ne može biti više od polovine, zaokruženo naviše: za 10.001 vrednost najviše 5.001. Toliko ih je kad su stigli svi parni brojevi. Toliko dugačak je tada i sam odgovor, i nijedno rešenje ne može da ga napiše brže.</p>`],
    ],
  };

  // ---------- 1. skup brojeva ----------
  const numberSet = {
    id: "skup", tab: "1. Skup brojeva", name: "Uređen skup brojeva", file: "number_set", technique: ["Grouping consecutive runs"], title: "Pamti brojeve, a grupiši kad neko pita", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Čuvaju se sami brojevi, u uređenom skupu. Kad stigne pitanje, prođe se kroz sve i uzastopni se skupe u opsege, kao da su svi dati odjednom.",
    pro: "Najmanje mesta za grešku: ponovljen broj i spajanje rade sami od sebe", con: "Pitanje prolazi kroz svaki broj, i kad je odgovor samo jedan opseg",
    why: [["Prednost", "Dodavanje ne zna ništa o opsezima, pa nema posebnih slučajeva."], ["Mana", "Pamti hiljadu brojeva i kad bi dva broja, početak i kraj, bila dovoljna."]],
    frames({ calls }) {
      const f = [], step = "Some(last) if last[1] + 1 == x => last[1] = x,", fresh = "_ => ranges.push(vec![x, x]),"; let work = 0, asked = 0; const told = {};
      const list = (set) => [...set].sort((a, b) => a - b);
      f.push({ at: -1, set: new Set(), hl: ["numbers: BTreeSet<i32>,"], note: "prazan skup", say: `Počinje se praznim uređenim skupom. O opsezima se do prvog pitanja ne vodi računa.` });
      calls.forEach((c, i) => {
        const set = seenBefore(calls, i);
        if (c !== "?") {
          const had = set.has(c), first = !told[had]; told[had] = true;
          f.push({ at: i, ok: true, set: new Set([...set, c]), now: c, hl: ["self.numbers.insert(value);"], note: had ? `${c} je već u skupu` : `u skupu: ${numbers(set.size + 1)}`, say: had ? `${c} je već tu. ${first ? "Skup ponovljen broj odbaci sam, bez ijedne provere u našem kodu." : "Skup ostaje isti."}` : first ? `${c} ulazi u skup. Mesto po veličini mu nalazi samo stablo.` : `${c} ulazi u skup, na svoje mesto po veličini.` });
          return;
        }
        asked++; work += set.size;
        const all = list(set);
        if (asked === 1) all.forEach((x, k) => {
          const got = group(new Set(all.slice(0, k + 1))), joins = k > 0 && all[k - 1] + 1 === x;
          f.push({ at: i, set, read: k, got, hl: [joins ? step : fresh], note: joins ? `${x} nastavlja ${all[k - 1]}` : k ? `između ${all[k - 1]} i ${x} je rupa` : `prvi broj: ${x}`, say: joins ? `${x} dolazi odmah iza ${all[k - 1]}, pa se poslednji opseg produži: ${show(got.at(-1))}.` : k ? `${x} nije ${all[k - 1]} + 1. Tu je rupa, i počinje nov opseg.` : `Pitanje. Brojevi se čitaju od najmanjeg. Prvi, ${x}, otvara opseg ${show([x, x])}.` });
        });
        const got = group(set);
        f.push({ at: i, ok: true, set, got, all: true, hl: ["for &x in &self.numbers {", ...(asked === 1 ? [] : [step, fresh])], note: `pročitano ${numbers(set.size)}, opsega: ${got.length}`, say: !all.length ? "Skup je prazan, pa petlja ne uradi ništa. Odgovor je prazan spisak." : asked === 1 ? `Odgovor je <b>${showAll(got)}</b>. Kroz skup se prošlo jednom, a sledeće pitanje će krenuti ispočetka.` : `Pitanje, i opet ceo prolaz: ${numbers(set.size)}, od najmanjeg. Odgovor je <b>${showAll(got)}</b>.` });
      });
      f.push({ at: calls.length, set: seenBefore(calls, calls.length), done: true, answer: answers(calls), hl: ["pub fn get_intervals(&self) -> Vec<Vec<i32>> {"], note: `pročitano ukupno: ${work}`, say: `Odgovori: <b>${allAnswers(calls)}</b>. ${asked === 1 ? "Pitanje je bilo jedno, i pročitalo je" : `Kroz ${asked} pitanja je pročitano`} ${numbers(work)}.${asked > 1 ? " Ono što je saznalo prethodno pitanje nigde nije ostalo zapisano." : ""}` });
      return f;
    },
    draw(f, input) {
      const all = [...f.set].sort((a, b) => a - b), step = 58, left = (W - all.length * step + 6) / 2, got = f.got ?? [];
      return [...strip(input, f), label("sl", 92, "numbers, od najmanjeg ka najvećem"),
        ...(all.length ? all.map((x, k) => mark.cell("n" + x, left + k * step, 104, 52, 38, String(x), { size: 17, state: f.done ? "seen" : f.read != null ? (k === f.read ? "active" : k < f.read ? "seen" : "idle") : f.all ? "seen" : x === f.now ? "active" : "idle" })) : [label("none", 130, "još nema brojeva")]),
        ...(got.length ? [label("rl", 194, "ranges: odgovor na pitanje"), ...boxes(got.map((r) => ({ id: r[0], s: r[0], e: r[1] })), 206, (r, k) => (f.ok ? "found" : k === got.length - 1 ? "active" : "idle"))] : []), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak se razdvoji na dva koja su već poznata. Čuvanje različitih brojeva po veličini je posao za ${concept("btreeset", "BTreeSet")}, a pretvaranje uređenog niza u opsege je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}, isto kao u zadatku ${problem("0228", "summary_ranges", "", "Summary Ranges")}.</p>`],
      ["Zašto je tačno", `
        <p>Skup u svakom trenutku ima tačno viđene brojeve, svaki jednom. Pri čitanju se poslednji opseg produži samo kad je sledeći broj za jedan veći od njegovog kraja. Zato svaki opseg nema rupa, a između dva susedna sigurno ima.</p>`],
      ["Zašto uređen skup, a ne HashSet", `
        <p>${concept("hashset", "HashSet")} bi brže primao brojeve, ali nema redosled, pa bi svako pitanje moralo prvo sve da uredi. Postoji i način bez uređivanja: za svaki broj čiji prethodnik nije u skupu kreni udesno dok ima brojeva. Tako se nađu svi opsezi, kao u zadatku ${problem("0128", "longest_consecutive", "", "Longest Consecutive Sequence")}, ali izađu ispremeštani, a ovde se traži uređen spisak.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} je O(log n), a ${code("get_intervals")} O(n), gde je n broj <b>različitih</b> brojeva. Različitih je najviše 10.001, pa sto pitanja pročita do milion brojeva. <b>Memorija, O(n)</b>.</p>`],
      ["Kada je dovoljno", `
        <p>Kad se pita retko, a brojevi se ionako čuvaju zbog nečeg drugog. Prednost je i to što se broj lako <b>izbaci</b>: obriše se iz skupa, i sledeće pitanje vidi rupu. Rešenja koja čuvaju opsege bi tada morala opseg da podele na dva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("insert")} na skupu vraća ${code("false")} kad je broj već tu. Ovde to nikome ne treba, pa se odgovor zanemari.</li>
        <li>${concept("last-mut", "last_mut")} daje poslednji opseg koji sme da se menja, ili ${code("None")} kad ih još nema. Drugi krak hvata oba slučaja: nema opsega, i ima rupa.</li>
        <li>Uslov ${code("if last[1] + 1 == x")} iza obrasca je ${concept("match-sa-uslovom", "dodatni uslov")}. Zbir ne može da se prelije, jer su vrednosti do 10.000.</li></ul>`],
    ],
  };

  // ---------- 2. uređen niz opsega ----------
  const FIND = "let at = self.ranges.partition_point(|r| r.1 < value - 1);";
  const DO = { inside: ["return; // broj je već u opsegu"], both: ["self.ranges[at].1 = far;", "self.ranges.remove(at + 1);"], left: ["_ => self.ranges[at].1 = value,"], right: ["self.ranges[at].0 = value;"], new: ["_ => self.ranges.insert(at, (value, value)),"] };
  const sorted = {
    id: "uredjen_niz", tab: "2. Uređen niz opsega", name: "Uređen niz opsega", file: "sorted_ranges", technique: ["Binary search"], title: "Čuvaj odgovor, i popravi ga na jednom mestu", height: HEIGHT,
    time: "O(k)", space: "O(k)",
    lead: "Umesto brojeva se čuvaju gotovi opsezi, uređeni u nizu. Nov broj polovljenjem nađe jedino mesto na kom nešto može da promeni.",
    pro: "Pitanje samo prepiše niz, a memorija zavisi od broja opsega, ne od broja brojeva", con: "Nov opseg na početku pomera sve ostale",
    why: [["Prednost", "Sa malo opsega je najbrže, i kad je brojeva stiglo mnogo."], ["Mana", "Kad je opsega na hiljade, umetanje i brisanje pomeraju pola niza."]],
    frames({ calls }) {
      const f = []; let list = [], moved = 0; const told = {};
      f.push({ at: -1, list: [], set: new Set(), hl: ["ranges: Vec<(i32, i32)>,"], note: "prazan niz", say: "Pravilo koje stalno važi: opsezi su uređeni, i između svaka dva fali bar jedan broj." });
      calls.forEach((c, i) => {
        const set = seenBefore(calls, i);
        if (c === "?") {
          f.push({ at: i, ok: true, list, set, asked: true, hl: ["self.ranges.iter().map(|r| vec![r.0, r.1]).collect()"], note: list.length ? `prepisano: ${ranges(list.length)}` : "prazan spisak", say: list.length ? `Pitanje. Niz <b>jeste</b> odgovor${told.ask ? "" : ", samo ga treba prepisati"}: ${showAll(list.map((r) => [r.s, r.e]))}.` : "Pitanje pre prvog broja: niz je prazan, pa je i odgovor prazan." });
          told.ask = true;
          return;
        }
        const r = insert(list, c, i), here = list[r.at], after = new Set([...set, c]);
        if (list.length) f.push({ at: i, list, set, now: c, place: r.at, hl: [FIND], note: `manje od ${c - 1} se završava: ${r.at}, dakle at = ${r.at}`,
          say: `${c}: ${r.at === 0 ? `nijedan opseg se ne završava pre ${c - 1}` : r.at === 1 ? `jedan opseg se završava pre ${c - 1}, i on sigurno nije sused` : `${ranges(r.at)} se ${plural(r.at, "završava", "završavaju", "završava")} pre ${c - 1}, i oni sigurno nisu susedi`}. ${here ? `Prvi koji može da bude je ${show([here.s, here.e])}, na mestu ${r.at}.${told.find ? "" : " Granica je baš v − 1, jer se opseg sa tim krajem dodiruje sa v."}` : "Drugih nema."}` });
        if (list.length) told.find = true;
        const shift = r.kind === "new" ? list.length - r.at : r.kind === "both" ? list.length - r.at - 2 : 0; moved += shift;
        const text = {
          inside: () => `Opseg ${show([here.s, here.e])} već sadrži ${c}. ${told.inside ? "Ništa se ne menja." : "Provera mora da postoji: bez nje bi broj iz sredine opsega pomerio kraj ulevo i opseg bi se skratio."}`,
          new: () => (list.length ? `${here ? `${show([here.s, here.e])} ne dodiruje ${c}` : "Suseda nema"}, pa se na mesto ${r.at} ubaci ${show([c, c])}. ${shift ? `Za jedno mesto se ${plural(shift, "pomera", "pomeraju", "pomera")} ${ranges(shift)}.` : "Iza njega nema nikoga, pa se ništa ne pomera."}` : `Prvi broj, ${c}, postaje opseg ${show([c, c])}.`),
          left: () => `${show([here.s, here.e])} se završava baš na ${c - 1}, a sledeći ne počinje na ${c + 1}. Kraj se pomeri: ${show([here.s, c])}.`,
          right: () => `${show([here.s, here.e])} počinje na ${c + 1}, odmah iza. Početak se pomeri ulevo: ${show([c, here.e])}. ${told.right ? "" : "Red ostaje isti, jer niko drugi nije između."}`,
          both: () => `${show([here.s, here.e])} se završava na ${c - 1}, a sledeći, ${show([r.right.s, r.right.e])}, počinje na ${c + 1}. Prvi preuzme njegov kraj i postane <b>${show([here.s, r.right.e])}</b>, a drugi se izbaci.`,
        }[r.kind]();
        list = r.list;
        f.push({ at: i, ok: true, list, set: after, now: c, hot: r.id, hl: DO[r.kind], note: { inside: "bez promene", new: `nov opseg, pomereno: ${shift}`, left: "kraj pomeren udesno", right: "početak pomeren ulevo", both: `dva opsega su jedan, pomereno: ${shift}` }[r.kind], say: text });
        told[r.kind] = true;
      });
      f.push({ at: calls.length, list, set: seenBefore(calls, calls.length), done: true, answer: answers(calls), hl: ["pub fn add_num(&mut self, value: i32) {"], note: `pomeranja ukupno: ${moved}`, say: `Odgovori: <b>${allAnswers(calls)}</b>. U nizu je na kraju ${ranges(list.length)}, a pomeranja opsega je bilo ${moved}.` });
      return f;
    },
    draw(f, input) {
      return [...strip(input, f), ...line(f, (v) => (v === f.now ? "active" : null)), label("rl", 194, "ranges, sa mestima ispod"),
        ...boxes(f.list, 206, (r, i) => (f.done ? "seen" : f.asked ? "found" : r.id === f.hot ? "active" : f.place == null ? "idle" : i < f.place ? "dim" : i === f.place ? "compare" : "idle"), { index: true }), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Između dva pitanja se stari odgovor ne baca. On se čuva u nizu i popravlja za svaki nov broj. Pošto broj utiče samo na opsege koje dodiruje, popravka je uvek na jednom mestu.</p>`],
      ["Zašto se traži kraj manji od v − 1", `
        <p>Opseg čiji je kraj manji od v − 1 ne sadrži v i ne dodiruje ga. Takvi su svi na početku niza, jer krajevi rastu zajedno sa počecima. Zato sme ${concept("binarna-pretraga", "binarna pretraga")}, i prvi opseg posle njih je <b>jedini</b> koji može da sadrži v ili da se završi na v − 1. Ako počinje na v + 1, on je desni sused.</p>
        <p>Da je granica ${code("r.1 < value")}, opseg koji se završava na v − 1 bi bio preskočen, i morao bi posebno da se proverava jedan ulevo.</p>`],
      ["Zamka: spajanje", `
        <p>Kad se levi opseg produži do v, lako je stati i zaboraviti da sledeći možda počinje na v + 1. Spisak tada ima ${code("[3, 5]")} i ${code("[6, 8]")}, brojevi su tačni, a odgovor nije. Sledeći opseg se zato gleda <b>pre</b> nego što se kraj upiše.</p>`],
      ["Najgori ulaz", `
        <p>Kad stižu parni brojevi od najvećeg ka najmanjem, svaki pravi nov opseg na početku niza i pomera sve ostale. Za 5.001 takav broj je to oko 12,5 miliona pomeranja. Pomeranje je kopiranje jednog komada memorije, pa je mnogo jeftinije nego što broj zvuči, ali se u merenju ipak vidi: to je raspored „samo novi opsezi“.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: traženje je O(log k), ali umetanje i brisanje su O(k), gde je k broj opsega. ${code("get_intervals")} je O(k). <b>Memorija, O(k)</b>: dva broja po opsegu, bez obzira na to koliko je brojeva u njemu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} vraća koliko opsega sa početka ispunjava uslov. To je ujedno i mesto za umetanje.</li>
        <li>${code("get(at).copied()")} prepiše par brojeva. Tako niz više nije pozajmljen, i u kracima sme da se menja.</li>
        <li>Za v = 0 je ${code("value - 1")} jednako −1. Sa tipom ${code("i32")} je to u redu, a sa neoznačenim bi program stao.</li>
        <li>${concept("vec-insert", "Vec::insert")} i ${concept("vec-remove", "Vec::remove")} sami pomere ostatak.</li></ul>`],
    ],
  };

  // ---------- 3. mapa ----------
  const LOOKUP = "if let Some((&s, &end)) = self.ranges.range(..=value).next_back() {", REMOVE = "let end = self.ranges.remove(&(value + 1)).unwrap_or(value);", PUT = "self.ranges.insert(start, end);";
  const map = {
    id: "mapa", tab: "3. Uređena mapa", name: "Uređena mapa početak → kraj", file: "range_map", technique: [], title: "Desni sused se traži tačno po ključu", height: HEIGHT,
    time: "O(k)", space: "O(k)",
    lead: "Isti opsezi, ali u uređenoj mapi: ključ je početak, a vrednost kraj. Levi sused je poslednji ključ koji nije veći od broja, a desni može da postoji samo pod ključem v + 1.",
    pro: "Dodavanje je O(log k) za svaki redosled brojeva, i ništa se ne pomera", con: "Svako dodavanje dva do tri puta prolazi kroz stablo, pa je sa malo opsega sporije od niza",
    why: [["Prednost", "Kad raspon vrednosti nije poznat, a opsega ima mnogo, ovo je pravi izbor."], ["Ključ", "Bez posebnog slučaja za spajanje: levi daje početak, desni daje kraj, i upiše se jedan par."]],
    frames({ calls }) {
      const f = []; let list = [], removed = 0; const told = {};
      const pair = (r) => code(`${r.s} → ${r.e}`);
      f.push({ at: -1, list: [], set: new Set(), hl: ["ranges: BTreeMap<i32, i32>,"], note: "prazna mapa", say: "Ključ je početak opsega, vrednost je njegov kraj. Mapa ključeve drži uređene." });
      calls.forEach((c, i) => {
        const set = seenBefore(calls, i);
        if (c === "?") {
          f.push({ at: i, ok: true, list, set, asked: true, hl: ["self.ranges.iter().map(|(&s, &e)| vec![s, e]).collect()"], note: list.length ? `prepisano: ${ranges(list.length)}` : "prazan spisak", say: list.length ? `Pitanje. Prolaz kroz mapu ide od najmanjeg ključa, pa je odgovor već uređen: ${showAll(list.map((r) => [r.s, r.e]))}.` : "Pitanje pre prvog broja: mapa je prazna, pa je i odgovor prazan." });
          return;
        }
        const r = insert(list, c, i), left = list.filter((x) => x.s <= c).at(-1), right = list.find((x) => x.s === c + 1);
        const leftSays = !left ? `nijedan početak nije ${c} ili manji, pa levog suseda nema` : left.e >= c ? `poslednji koji počinje do ${c} je ${pair(left)}` : left.e === c - 1 ? `poslednji koji počinje do ${c} je ${pair(left)}, i završava se baš na ${c - 1}: početak će biti <b>${left.s}</b>` : `poslednji koji počinje do ${c} je ${pair(left)}, ali se završava pre ${c - 1}, pa nije sused`;
        if (list.length) f.push({ at: i, list, set, now: c, left: left?.id, near: left && left.e >= c - 1, hl: [LOOKUP], note: left ? `levo od ${c}: ${left.s} → ${left.e}` : `levo od ${c}: ništa`, say: `${c}: ${leftSays}.` });
        list = r.list;
        if (r.kind === "inside") { f.push({ at: i, ok: true, list, set, now: c, hot: left.id, hl: ["return; // broj je već u opsegu"], note: "bez promene", say: `Kraj ${left.e} nije manji od ${c}, dakle ${c} je već unutra. ${told.inside ? "Kraj posla." : "Izlazi se odmah, pre nego što se mapa dirne."}` }); told.inside = true; return; }
        if (right) removed++;
        const start = left && left.e === c - 1 ? left.s : c, end = right ? right.e : c;
        f.push({ at: i, ok: true, list, set: new Set([...set, c]), now: c, hot: r.id, hl: [REMOVE, PUT], note: `upisano ${start} → ${end}${right ? `, izbrisan ključ ${c + 1}` : ""}`,
          say: `${!list.length || (list.length === 1 && r.kind === "new") ? `Prvi broj: suseda nema, i upiše se ${code(`${start} → ${end}`)}.` : right ? `Ključ ${c + 1} postoji. Briše se, a njegov kraj, ${right.e}, preuzima novi opseg: ${code(`${start} → ${end}`)}.${r.kind === "both" ? ` <b>Dva opsega su postala jedan</b>, a poseban slučaj za to nije bio potreban.` : ""}` : `Ključa ${c + 1} nema, pa je kraj ${c}. ${r.kind === "left" ? `Upis pod postojećim ključem ${start} samo zameni kraj: ` : "Upiše se nov par: "}${code(`${start} → ${end}`)}.`}` });
      });
      f.push({ at: calls.length, list, set: seenBefore(calls, calls.length), done: true, answer: answers(calls), hl: ["pub fn add_num(&mut self, value: i32) {"], note: `izbrisanih ključeva: ${removed}`, say: `Odgovori: <b>${allAnswers(calls)}</b>. U mapi je na kraju ${ranges(list.length)}. Svaki broj je imao najviše tri obraćanja mapi: traženje levog, brisanje desnog i upis.` });
      return f;
    },
    draw(f, input) {
      return [...strip(input, f), ...line(f, (v) => (v === f.now ? "active" : null)), label("rl", 194, "ranges: početak → kraj"),
        ...boxes(f.list, 206, (r) => (f.done ? "seen" : f.asked ? "found" : r.id === f.hot ? "active" : r.id === f.left ? (f.near ? "compare" : "dim") : "idle"), { text: (r) => `${r.s} → ${r.e}`, empty: "mapa je prazna" }), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Uređen niz brzo nalazi mesto, a sporo umeće. ${concept("btreemap", "BTreeMap")} i jedno i drugo radi u O(log k). Pitanja o susedima se lepo prevode na mapu: levi je poslednji ključ do v, a desni ima ključ tačno v + 1.</p>`],
      ["Zašto se desni traži samo pod v + 1", `
        <p>Ako v još nije stigao, opseg koji ga dodiruje sa desne strane mora da počne na v + 1. Drugačije ne može: da počinje kasnije, ne bi bio sused, a da počinje ranije, sadržao bi v. Zato nema pretrage opsega, nego jedno obično traženje po ključu.</p>`],
      ["Zašto nema posebnog slučaja za spajanje", `
        <p>Novi opseg ima početak levog suseda, ako ga ima, inače v. Ima kraj desnog suseda, ako ga ima, inače v. Ta dva izbora su nezavisna, pa sve četiri kombinacije daje isti kod. Upis pod ključem levog suseda samo zameni njegov kraj.</p>`],
      ["Zamka: redosled", `
        <p>Provera da li je broj već unutra mora da dođe <b>pre</b> brisanja i upisa. Bez nje bi broj 4 u opsegu ${code("[3, 6]")} upisao i ${code("4 → 4")}, pa bi se u odgovoru pojavila dva preklopljena opsega.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} je O(log k). ${code("get_intervals")} je O(k), koliko i sam odgovor. <b>Memorija, O(k)</b>. To je odgovor na dodatno pitanje: kad se opsezi stalno spajaju, k je malo, i ni vreme ni memorija ne zavise od broja primljenih brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("range(..=value).next_back()")} čita opseg ključeva otpozadi, dakle daje najveći koji nije veći od v.</li>
        <li>${code("remove")} vraća ${code("Some(kraj)")} ako je ključ postojao. ${code("unwrap_or(value)")} zato jednim redom spoji brisanje i izbor kraja.</li>
        <li>Obrazac ${code("Some((&s, &end))")} prepiše brojeve iz mape, pa ona posle toga sme da se menja.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const EDGES = "let mut edges = word ^ (word << 1 | before);", OPEN = "None => open = Some(v),", CLOSE = "Some(start) => ranges.push(vec![start, v - 1]),";
  const bits = {
    id: "bitovi", tab: "4. Tabela bitova", name: "Tabela bitova", file: "bit_table", best: true, technique: ["Clearing the lowest set bit", "Direct addressing", "XOR"], title: "Jedan bit po vrednosti, i samo ivice", height: HEIGHT,
    time: "O(R)", space: "O(R)",
    lead: "Vrednosti su od 0 do 10.000, pa svaka može da ima svoj bit: stigla ili nije. Pitanje čita po 64 bita odjednom i traži samo <b>ivice</b>, mesta na kojima se bit razlikuje od prethodnog.",
    pro: "Dodavanje je jedan upis, bez traženja i bez posebnih slučajeva; memorija je uvek 1.256 bajtova", con: "Raspon mora da bude poznat i mali, a pitanje pregleda celu tabelu i kad je opseg samo jedan",
    why: [["Zašto je izabrano", "Dodavanje je O(1), a u najgorem slučaju ni pitanje nije skuplje nego kod drugih."], ["Ključ", "Zadatak ograničava i vrednosti (10.001) i broj pitanja (100). Baš to ova tabela koristi."]],
    frames({ calls }) {
      const f = []; let asked = 0; const told = {};
      f.push({ at: -1, set: new Set(), hl: ["words: [u64; WORDS],"], note: "157 reči po 64 bita, sve nule", say: `Svaka vrednost ima jedan bit. Za 10.001 vrednost je dovoljno 157 reči po 64 bita. Na slici je samo početak prve reči, bitovi od 0 do ${TOP + 1}.` });
      calls.forEach((c, i) => {
        const set = seenBefore(calls, i);
        if (c !== "?") {
          const had = set.has(c), first = !told[had]; told[had] = true;
          f.push({ at: i, ok: true, set: new Set([...set, c]), now: c, hl: ["self.words[v / 64] |= 1 << (v % 64);"], note: had ? `bit ${c} je već bio 1` : `bit ${c} postaje 1`, say: had ? `Bit ${c} je već jedinica. ${first ? "Upis jedinice preko jedinice ne menja ništa, pa provera nije potrebna." : "Ostaje kako jeste."}` : `${c}: ${first ? `reč ${c} / 64 = 0, bit ${c} % 64 = ${c}. Upiše se jedinica, i to je sve što dodavanje radi. Susedi se ne gledaju.` : `upiše se jedinica${told.join !== true && set.has(c - 1) && set.has(c + 1) ? (told.join = true, `. Time su se spojila dva opsega, a kod to i ne zna.`) : "."}`}` });
          return;
        }
        asked++;
        const got = group(set), edges = got.flatMap((r) => [r[0], r[1] + 1]);
        f.push({ at: i, set, edges, hl: [EDGES], note: `ivica ima ${edges.length}`, say: `${asked === 1 ? "Pitanje. Reč se uporedi sa samom sobom pomerenom za jedno mesto: XOR daje jedinicu tamo gde se bit razlikuje od prethodnog." : "Pitanje. Opet se traže ivice."} ${edges.length ? `Ivice su ${edges.join(", ")}.` : "Svi bitovi su nule, pa ivica nema."}` });
        if (asked === 1) got.forEach((r, k) => {
          f.push({ at: i, set, edges, done_: k, from: r[0], hl: [OPEN], note: `početak: ${r[0]}`, say: `${k ? "Sledeća" : "Najniža"} jedinica među ivicama je ${r[0]}. Nijedan opseg nije otvoren, pa tu <b>počinje</b> nov.` });
          f.push({ at: i, set, edges, done_: k + 1, close: r[1] + 1, hl: [CLOSE, "edges &= edges - 1; // skini najnižu jedinicu"], got: got.slice(0, k + 1), note: `kraj: ${r[1] + 1} − 1 = ${r[1]}`, say: `Sledeća ivica je ${r[1] + 1}. Opseg je otvoren, dakle ovo je prvi broj <b>iza</b> njega, i kraj je ${r[1]}. Gotov je ${show(r)}.` });
        });
        else if (got.length) f.push({ at: i, ok: true, set, edges, done_: got.length, got, hl: [OPEN, CLOSE], note: `odgovor: ${ranges(got.length)}`, say: `Ivice se uzimaju po dve: početak, pa prvi broj iza kraja. Odgovor je <b>${showAll(got)}</b>.` });
      });
      f.push({ at: calls.length, set: seenBefore(calls, calls.length), done: true, answer: answers(calls), hl: ["pub fn get_intervals(&self) -> Vec<Vec<i32>> {"], note: "memorija: i dalje 157 reči", say: `Odgovori: <b>${allAnswers(calls)}</b>. Ni za ponovljen broj ni za spajanje nema posebnog koda, jer se opsezi nigde ne čuvaju, nego se pročitaju iz bitova.` });
      return f;
    },
    draw(f, input) {
      const all = Array.from({ length: TOP + 2 }, (_, v) => v), row = (key, y, text, look, sub) => all.map((v) => mark.cell(key + v, X(v), y, U - 4, 30, text(v), { size: 15, state: look(v), sub: sub ? String(v) : undefined }));
      const edge = new Set(f.edges ?? []), used = new Set((f.edges ?? []).slice(0, 2 * (f.done_ ?? 0))), got = f.got ?? [];
      return [...strip(input, f), label("bl", 86, "word: bitovi 0, 1, 2... sleva nadesno"), ...row("b", 94, (v) => (f.set.has(v) ? "1" : "0"), (v) => (v === f.now ? "active" : f.set.has(v) ? "seen" : "ghost"), true),
        ...(f.edges ? [label("el", 168, "edges: gde se bit razlikuje od prethodnog"), ...row("e", 176, (v) => (edge.has(v) ? "1" : "0"), (v) => (v === f.from || v === f.close ? "active" : used.has(v) ? "dim" : edge.has(v) ? "compare" : "ghost"))] : []),
        ...(got.length ? [label("rl", 234, "ranges"), ...boxes(got.map((r) => ({ id: r[0], s: r[0], e: r[1] })), 244, (r, k) => (f.ok ? "found" : k === got.length - 1 ? "found" : "seen"))] : []), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Kad je raspon vrednosti mali, sam broj može da bude mesto u tabeli. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. Ovde je za svaku vrednost dovoljan jedan bit, pa cela tabela staje u 1.256 bajtova. Sav račun o opsezima se odloži do pitanja, a tada se radi nad po 64 vrednosti odjednom.</p>`],
      ["Kako XOR nalazi ivice", `
        <p>${code("word << 1")} pomeri svaki bit za jedno mesto naviše, pa na mestu v stoji bit vrednosti v − 1. ${concept("xor", "XOR")} dva jednaka bita je nula, a dva različita jedinica. Rezultat zato ima jedinice tačno tamo gde se nešto menja: iz nule u jedinicu (početak opsega) ili iz jedinice u nulu (prvi broj iza njega).</p>
        <pre>word       0 1 1 1 0 0 1 0      bitovi 0 do 7, sleva nadesno
word &lt;&lt; 1  0 0 1 1 1 0 0 1
edges      0 1 0 0 1 0 1 1      opsezi [1, 3] i [6, 6]</pre>`],
      ["Zašto su ivice naizmenične", `
        <p>Ispred prve vrednosti se računa nula. Prva promena je zato uvek početak, sledeća mora da bude kraj, pa opet početak. Dovoljno je pamtiti da li je opseg otvoren. Iza vrednosti 10.000 u poslednjoj reči ostaju nule, pa se i opseg koji ide do samog kraja uredno zatvori.</p>`],
      ["Zamka: granica između dve reči", `
        <p>Pomeranje gubi vezu sa prethodnom reči: na najniže mesto uvek uđe nula. Opseg koji ide preko granice, na primer od 60 do 70, tada bi bio presečen na 64. Zato se pamti najviši bit prethodne reči, ${code("word >> 63")}, i ubaci na to mesto. Test ima brojeve 62 do 65 baš zbog ovoga.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} je O(1). ${code("get_intervals")} je O(R): pregleda 157 reči i još po dve ivice za svaki opseg. Kad je stiglo malo brojeva, to je više posla nego prepisati gotov spisak. Kad ih je mnogo, sam odgovor ima do 5.001 opseg, i 157 reči je prema tome sitnica. Tada više smeta što se broj opsega ne zna unapred, pa niz za odgovor raste i seli se. Prebrojavanje ivica pre toga bi to izbeglo, ali bi svako kratko pitanje bilo skuplje. <b>Memorija, O(R)</b>, uvek ista: 157 · 8 = 1.256 bajtova. Uređen niz sa 5.001 opsegom zauzima bar 40.000.</p>`],
      ["Kada ne može", `
        <p>Za proizvoljne 32-bitne brojeve bi tabela imala četiri milijarde bitova, dakle 512 MB, i svako pitanje bi je pročitalo celu. Tada se čuvaju opsezi: ${`<a href="#mapa">uređena mapa</a>`}. Između te dve krajnosti stoje gotove strukture koje raspon dele na delove i za svaki posebno biraju zapis, kao Roaring bitmap (nije meren ovde).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} daje mesto najniže jedinice, a ${concept("brisanje-najnizeg-bita", "edges & (edges - 1)")} je skida. Petlja se zato ponovi samo onoliko puta koliko ima ivica.</li>
        <li>Reč bez ijedne ivice se odmah preskače. Ona je cela od nula ili cela od jedinica, i ista kao bit pre nje, pa ${code("before")} ostaje kakav je bio. U posebnoj probi je prazna tabela sa ovim redom čitana preko dva puta brže nego bez njega.</li>
        <li>${code("open.take()")} u jednom potezu pročita otvoreni početak i ostavi ${code("None")}, dakle zatvori opseg.</li>
        <li>${code("[u64; WORDS]")} je niz stalne dužine u samoj strukturi, pa ona ne zauzima ništa na heap-u.</li>
        <li>U Rustu se prvo pomera, pa tek onda radi ${code("|")}, i zato ${code("word << 1 | before")} ne traži dodatne zagrade.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 352, title: "Data Stream as Disjoint Intervals", difficulty: "Teško", url: "https://leetcode.com/problems/data-stream-as-disjoint-intervals/",
    meta: {
      date: "2026-12-29",
      card: "spajanje-opsega",
      summary: "Brojevi stižu jedan po jedan, a na zahtev se svi viđeni vraćaju kao uređen spisak razdvojenih opsega.",
      topics: ["Binary search", "Intervals"],
      techniques: ["Binary search", "Clearing the lowest set bit", "Direct addressing", "Grouping consecutive runs", "XOR"],
      structures: ["Bitmask", "BTreeMap", "BTreeSet", "Vec"],
      rust: ["Bit shifts", "Default", "if let", "impl and methods", "last_mut", "match guards", "partition_point", "trailing_zeros and count_ones", "Vec::insert", "Vec::remove"],
    },
    input: {
      fields: [{ id: "c", label: "brojevi redom, a ? je pitanje", size: 48 }],
      presets: [
        { label: "Ponovljen broj i dva spajanja", values: { c: "5, 9, 3, ?, 4, 9, 11, 10, ?, 8, 6, ?" } },
        { label: "LeetCode primer", values: { c: "1, ?, 3, ?, 7, ?, 2, ?, 6, ?" } },
        { label: "Samo novi opsezi", values: { c: "16, 14, 12, 10, 8, ?, 6, 4, ?" } },
        { label: "Sve u jedan", values: { c: "0, 2, 4, 6, ?, 1, 3, 5, ?" } },
        { label: "Broj unutar opsega", values: { c: "?, 7, 8, 9, 8, 7, ?" } },
      ],
      parse(q) {
        const calls = q.c.replace(/\?/g, " ? ").split(/[\s,]+/).filter(Boolean).map((t) => {
          if (t === "?") return t;
          if (!/^\d+$/.test(t) || +t > TOP) throw new Error(`„${LC.esc(t)}“: za prikaz su dozvoljeni celi brojevi od 0 do ${TOP} i znak ?.`);
          return Number(t);
        });
        if (calls.length > MAX_CALLS || calls.filter((c) => c !== "?").length > MAX_N) throw new Error(`za prikaz najviše ${MAX_CALLS} poziva, a među njima najviše ${MAX_N} brojeva.`);
        if (!calls.includes("?")) throw new Error("dodaj bar jedno pitanje, znak ?.");
        if (calls.every((c) => c === "?")) throw new Error("dodaj bar jedan broj.");
        return { calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = [5, 10, TOP + 1][r(3)], calls = [r(top)], size = 2 + r(MAX_CALLS - 2);
        while (calls.length < size - 1) calls.push(r(3) && calls.filter((c) => c !== "?").length < MAX_N ? r(top) : "?");
        if (!r(6)) calls.unshift("?");
        return { calls: [...calls.slice(0, MAX_CALLS - 1), "?"] };
      },
      /** Nezavisno od scena: opsezi pokrivaju tačno viđene brojeve, a između svaka dva fali bar jedan. */
      valid({ calls }, got) {
        const asks = calls.flatMap((c, i) => (c === "?" ? [i] : []));
        return got.length === asks.length && asks.every((i, k) => {
          const list = got[k], here = (v) => calls.slice(0, i).includes(v);
          return list.every(([s, e], j) => s <= e && (!j || list[j - 1][1] + 1 < s)) && Array.from({ length: TOP + 2 }, (_, v) => v).every((v) => here(v) === list.some(([s, e]) => s <= v && v <= e));
        });
      },
    },
    scenes: [task, numberSet, sorted, map, bits],
    compare: {
      nLabel: "dodatih brojeva",
      layouts: [["rare", "slučajni, pitanje na 300 brojeva"], ["each", "slučajni, pitanje posle svakog"], ["apart", "samo novi opsezi"], ["runs", "malo opsega, pitanje posle svakog"]],
      benchNote: "Vreme je za sve pozive nad jednom strukturom, zajedno sa njenim pravljenjem i oslobađanjem. Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu. „Pitanje na 300“ znači i jedno na kraju kad brojeva ima manje; za 30.000 brojeva je to 100 pitanja, praktično najviše što zadatak dozvoljava (30.000 poziva ukupno). „Samo novi opsezi“ su opadajući parni brojevi, sa pitanjem na 300; posle 5.001 kreću ispočetka i svi su ponovljeni. „Malo opsega“ je deset nizova koji rastu naizmenično. Pitanje posle svakog broja je za više od 100 brojeva preko ograničenja zadatka, i izmereno je da se vidi cena samog pitanja.",
      verdictTitle: "Izabrano: tabela bitova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b, w = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); return `${num(w)} ${w % 10 === 1 && w % 100 !== 11 ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { number_set: "skup brojeva", sorted_ranges: "uređen niz", range_map: "mapa" }, kinds = { rare: "slučajni, retka pitanja", each: "slučajni, pitanje posle svakog", apart: "samo novi opsezi", runs: "malo opsega" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => { const s = Object.keys(names).reduce((a, b) => (r[b] < r[a] ? b : a)); return r[s] < r.bit_table * 0.95 ? [`${kinds[l]}, n = ${num(r.n)}: ${names[s]} ${t(r[s])} prema ${t(r.bit_table)}`] : []; }));
        const r = at("rare", 30000), a = at("apart", 5000), m = at("runs", 9000), u = at("rare", 1000);
        return `<p>Dodavanje je O(1), a pitanje O(R). U najgorem slučaju opsega ima R / 2, pa ni ostala rešenja tada ne mogu da odgovore brže od O(R). Za 30.000 slučajnih brojeva i 100 pitanja, praktično najviše što zadatak dozvoljava, tabeli treba ${t(r.bit_table)}.</p>
        <ul><li><b>Zašto ne skup brojeva:</b> svako pitanje čita sve brojeve. Za isti ulaz traje ${t(r.number_set)}.</li>
        <li><b>Zašto ne uređen niz opsega:</b> traje ${t(r.sorted_ranges)}, a kad je svaki broj nov opseg na početku niza, za 5.000 brojeva ${t(a.sorted_ranges)} prema ${t(a.bit_table)}.</li>
        <li><b>Zašto ne mapa:</b> traje ${t(r.range_map)}. Za 1.000 slučajnih brojeva je ${x(u.range_map, u.bit_table)} sporija, jer svako dodavanje više puta prolazi kroz stablo.</li>
        <li><b>Gde izabrano gubi za više od 5 %</b> (navedeno je samo najbrže od ostalih): ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li>Dodatno pitanje, <b>malo opsega a mnogo brojeva</b>: za 9.000 brojeva sa pitanjem posle svakog niz opsega traje ${t(m.sorted_ranges)}, mapa ${t(m.range_map)}, tabela bitova ${t(m.bit_table)}, a skup brojeva ${t(m.number_set)}. Tu se vidi zašto se isplati čuvati opsege.</li></ul>`;
      },
      article: [
        ["Šta se čuva, i ko plaća", `
          <table><thead><tr><th>rešenje</th><th>šta se čuva</th><th>add_num</th><th>get_intervals</th><th>memorija</th></tr></thead><tbody>
          <tr><td>skup brojeva</td><td>svaki broj</td><td>O(log n)</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>uređen niz</td><td>opsezi</td><td>O(k)</td><td>O(k)</td><td>O(k)</td></tr>
          <tr><td>uređena mapa</td><td>opsezi</td><td>O(log k)</td><td>O(k)</td><td>O(k)</td></tr>
          <tr><td>tabela bitova</td><td>bit za svaku moguću vrednost</td><td>O(1)</td><td>O(R)</td><td>O(R)</td></tr></tbody></table>
          <p>n je broj različitih brojeva, k broj opsega, a R raspon vrednosti. Uvek je k ≤ n ≤ R, a k nije veće od polovine R.</p>`],
        ["Kako birati u svom programu", `
          <ul><li><b>Raspon je mali i poznat</b> (delovi datoteke, sedišta, dani u godini): tabela bitova.</li>
          <li><b>Raspon je velik, a opsega malo</b> (redni brojevi primljenih paketa, skoro svi stižu redom): uređen niz opsega.</li>
          <li><b>Raspon je velik, i opsega mnogo:</b> uređena mapa.</li>
          <li><b>Brojevi se i povlače:</b> skup brojeva ili tabela bitova. U njima je brisanje isto tako prosto kao dodavanje.</li></ul>`],
        ["Zašto brojke liče jedna na drugu", `
          <p>Odgovor je ${code("Vec<Vec<i32>>")}, pa svaki opseg zauzima svoj komad memorije na heap-u. Za hiljade opsega je pravljenje odgovora veći deo vremena, i to plaća svako rešenje. Da potpis dozvoljava ${code("Vec<(i32, i32)>")}, pitanja bi bila mnogo jeftinija, a razlike između rešenja veće.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${concept("disjunktni-skupovi", "Union-Find")}.</b> Svaki broj se spoji sa susedima, a koren pamti kraj opsega. Dodavanje je skoro O(1), ali skupovi nemaju redosled, pa pitanje opet prolazi kroz sve vrednosti, i to jednu po jednu umesto po 64. Ista ideja kao tabela bitova, sa 32 puta više memorije. Izmereno je kao dodatak: na malom ulazu je višestruko sporije, jer se 40 KB popunjava i čita i za deset brojeva, a na najvećem je blizu.</li>
          <li><b>Dve heš mape, početak → kraj i kraj → početak.</b> Dodavanje je O(1) i lepo spaja opsege, kao u zadatku ${problem("0128", "longest_consecutive", "", "Longest Consecutive Sequence")}, ali odgovor mora da se uredi za svako pitanje.</li>
          <li><b>Neuređen spisak, uređen i spojen na pitanje.</b> Isto što i prvo rešenje, samo sa uređivanjem pri svakom pitanju. To je postupak iz zadatka ${problem("0056", "merge_intervals", "", "Merge Intervals")}.</li>
          <li><b>Tabela od po jednog bajta po vrednosti.</b> Isto kao bitovi, sa osam puta više memorije, i bez čitanja 64 vrednosti odjednom.</li></ul>`],
      ],
    },
  });
})();
