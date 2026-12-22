// Interpreter (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  const OPS = ["i", "ili", "ne", "(", ")"];
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const yes = (v) => (v ? "da" : "ne");
  const hue = (v) => (v == null ? "idle" : v ? "found" : "seen");

  // Ista gramatika kao u src/tree.rs. Čvor: { id, kind, word, kids, from, to }, gde su from i to mesta reči.
  const parse = (words) => {
    let at = 0, id = 0;
    const order = [], node = (kind, from, kids, word) => { const n = { id: id++, kind, kids, word, from, to: at - 1 }; order.push(n); return n; };
    const take = (w) => words[at] === w && ++at > 0;
    const or = () => { const from = at; let left = and(); while (take("ili")) { const right = and(); left = node("ili", from, [left, right]); } return left; };
    const and = () => { const from = at; let left = atom(); while (take("i")) { const right = atom(); left = node("i", from, [left, right]); } return left; };
    const atom = () => {
      const from = at;
      if (take("ne")) { const inner = atom(); return node("ne", from, [inner]); }
      if (take("(")) { const inner = or(); if (!take(")")) throw new Error("Zagrada nije zatvorena."); return inner; }
      if (words[at] == null) throw new Error("Pravilo se završava pre vremena, nedostaje reč.");
      if (OPS.includes(words[at])) throw new Error(`Na mestu „${words[at]}“ treba da stoji reč.`);
      at++;
      return node("reč", from, [], words[at - 1]);
    };
    const root = or();
    if (at < words.length) throw new Error(`Višak od „${words[at]}“: između dve reči ide i, ili.`);
    return { root, order };
  };
  /** Čitanje bez prioriteta: ((a ? b) ? c), svaka nova reč se odmah spaja sa svim prethodnim. */
  const leftTree = (words) => {
    let left = null, op = null, no = false;
    for (const w of words) {
      if (w === "i" || w === "ili") op = w; else if (w === "ne") no = !no;
      else { let n = { kind: "reč", word: w, kids: [] }; if (no) n = { kind: "ne", kids: [n] }; no = false; left = left ? { kind: op, kids: [left, n] } : n; }
    }
    return left;
  };
  const value = (n, facts) => n.kind === "reč" ? facts.includes(n.word) : n.kind === "ne" ? !value(n.kids[0], facts) : n.kind === "i" ? value(n.kids[0], facts) && value(n.kids[1], facts) : value(n.kids[0], facts) || value(n.kids[1], facts);
  const show = (n) => n.kind === "reč" ? n.word : n.kind === "ne" ? `ne ${show(n.kids[0])}` : `(${show(n.kids[0])} ${n.kind} ${show(n.kids[1])})`;
  const depth = (n) => 1 + Math.max(0, ...n.kids.map(depth));
  const bare = (words) => words.filter((w) => w !== "(" && w !== ")");
  const scans = ({ words, people }) => (words.includes("(") ? null : people.map((p) => value(leftTree(words), p)));
  const list = (vs) => vs.map(yes).join(", ");
  const who = (p) => (p.length ? p.join(", ") : "ništa");

  // Traka sa rečima pravila; svaka reč zna svoje mesto, pa isto mesto koriste i stablo i trake čitanja.
  const strip = (words, y) => { let x = 24; return words.map((w) => { const s = { x, y, w: w.length * 7.8 + 16, h: 32 }; x += s.w + 6; return s; }); };
  const rule = (m, words, y, look = () => "idle") => strip(words, y).forEach((s, i) => m.push(mark.cell(`w${i}`, s.x, s.y, s.w, s.h, words[i], { size: 13, state: look(i) })));
  const PX = 540, customer = (m, i, p, v, state, y = 104 + i * 70) => m.push(...box(`p${i}`, { x: PX, y, w: 196, h: 54 }, `kupac ${i + 1}${v == null ? "" : `: ${v}`}`, { lines: [who(p)], state }));

  // ---------- 0. zadatak ----------
  /** Pravilo kao ugnežđene kutije: svaka kutija je jedan deo koji se računa za sebe. Vraća širinu. */
  const nest = (m, key, n, x, cy, pad = 8) => {
    if (n.kind === "reč") { const w = n.word.length * 7.8 + 16; m.push(mark.cell(key, x, cy - 15, w, 30, n.word, { size: 13 })); return w; }
    const deep = depth(n), h = 30 + (deep - 1) * 14, at = m.length;
    let cur = x + pad;
    const word = (t) => { m.push(mark.text(`${key}_o`, cur, cy + 5, t, { size: 13, cls: "strong" })); cur += t.length * 7.8 + 8; };
    if (n.kind === "ne") word("ne"); else { cur += nest(m, `${key}a`, n.kids[0], cur, cy, pad) + 8; word(n.kind); }
    cur += nest(m, `${key}b`, n.kids.at(-1), cur, cy, pad) + pad;
    m.splice(at, 0, mark.cell(key, x, cy - h / 2, cur - x, h, "", { state: "idle" }));
    return cur - x;
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravilo popusta zadato tekstom", height: 340,
    lead: "Prodavnica popust opisuje rečenicom, na primer <code>vip ili novi i kupon</code>. Rečenicu piše osoba koja ne programira i menja je kad hoće. Program za svakog kupca treba da kaže da li mu popust pripada.",
    article: [
      ["Šta se tačno traži", `
        <p>Pravilo se sastoji od reči, i tri veznika: <code>ne</code>, <code>i</code>, <code>ili</code>, uz zagrade. Za svakog kupca se zna koje reči za njega važe; ostale ne važe. Odgovor je „da“ ili „ne“ po kupcu.</p>
        <p>Najjače veže <code>ne</code>, zatim <code>i</code>, pa <code>ili</code>. To je isti red kao kod operatora <code>!</code>, <code>&amp;&amp;</code> i <code>||</code> u Rustu. Zagrade menjaju taj red.</p>`],
      ["Zašto prioritet nije formalnost", `
        <p>Rečenica je niz reči, a značenje nije niz. <code>vip ili novi i kupon</code> može da se shvati kao „svaki vip, i još novi sa kuponom“, ili kao „vip ili novi, ali svi sa kuponom“. Za kupca koji je samo vip prvo čitanje daje popust, a drugo ga uskraćuje. Iste reči, isti redosled, suprotan odgovor.</p>
        <p>Zato program prvo mora da otkrije <b>šta je deo čega</b>. Tek onda ima šta da računa.</p>`],
      ["Šta je tu zajedničko, a šta se menja", `
        <p>Pravilo se menja retko, a kupaca ima mnogo. Dobar oblik zato odvaja razumevanje teksta, koje je dovoljno uraditi jednom, od primene na kupca.</p>`],
    ],
    frames({ words, people }) {
      const { root } = parse(words), paren = words.includes("("), other = leftTree(bare(words)), alt = paren ? parse(bare(words)).root : other, f = [];
      f.push({ n: 0, say: `Pravilo je ${code(words.join(" "))}. Desno su kupci i reči koje za njih važe.` });
      people.forEach((p, i) => { const v = value(root, p); f.push({ n: i + 1, say: `Kupac ${i + 1} (${code(who(p))}): popust ${v ? "pripada" : "ne pripada"}, odgovor je ${code(yes(v))}.` }); });
      f.push({ n: people.length, a: true, say: `Kutije pokazuju šta je deo čega. ${root.kids.length ? `Prvo se računa ono što je dublje, a poslednji je ${code(root.kind)} u spoljnoj kutiji.` : "Ovde je samo jedna reč, pa nema šta da se slaže."}` });
      const diff = people.findIndex((p) => value(alt, p) !== value(root, p));
      f.push({ n: people.length, a: true, b: true, diff, say: show(alt) === show(root) ? `Čitanje ${paren ? "bez zagrada" : "redom, sleva nadesno"} ovde daje isto slaganje. To važi za ovo pravilo, a ne uopšte.`
        : `${paren ? "Bez zagrada" : "Redom sleva nadesno"} iste reči se slažu drugačije. ${diff < 0 ? "Ovim kupcima je odgovor slučajno isti." : `<b>Kupac ${diff + 1} tada dobija ${code(yes(value(alt, people[diff])))} umesto ${code(yes(value(root, people[diff])))}.</b>`}` });
      f.push({ n: people.length, a: true, b: true, diff, end: true, answer: list(people.map((p) => value(root, p))), say: `Pravilo sutra može da bude drugo, i stiže kao tekst dok program radi. Zato ne može da se napiše kao ${code("if")}; program mora sam da ga razloži.` });
      return f;
    },
    draw(f, { words, people }) {
      const m = [mark.text("rt", 24, 26, f.end ? "pravilo, stiže kao tekst" : "pravilo", { cls: "label", size: 14 })], { root } = parse(words), paren = words.includes("("), alt = paren ? parse(bare(words)).root : leftTree(words);
      rule(m, words, 38, () => (f.end ? "active" : "idle"));
      people.forEach((p, i) => customer(m, i, p, i >= f.n ? null : f.b && i === f.diff ? `${yes(value(root, p))}, dole ${yes(value(alt, p))}` : yes(value(root, p)), f.b && i === f.diff ? "compare" : i < f.n ? hue(value(root, p)) : "idle"));
      if (f.a) { m.push(mark.text("at", 24, 106, "kako treba", { cls: "label", size: 14 })); nest(m, "A", root, 24, 158, 6); }
      if (f.b) { m.push(mark.text("bt", 24, 226, paren ? "isto, bez zagrada" : "redom, sleva nadesno", { cls: "label", size: 14 })); nest(m, "B", alt, 24, 280, 6); }
      return m;
    },
  };

  // ---------- 1. sleva nadesno ----------
  const scan = {
    id: "redom", tab: "1. Bez obrasca", name: "Čitanje sleva nadesno", file: "scan", title: "Jedna petlja i jedan zbirni rezultat", height: 340,
    time: "O(w) po kupcu", space: "O(1)",
    lead: "Najkraći put: idi kroz reči i svaku odmah spoji sa dosadašnjim rezultatom. Radi za pravila sa jednom vrstom veznika, pa se greška pojavi tek kad se <code>i</code> i <code>ili</code> sretnu u istoj rečenici.",
    pro: "Dvadesetak redova, bez ijednog novog tipa i bez alokacija", con: "Nema prioriteta ni zagrada; neispravno pravilo prolazi bez upozorenja",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prva pravila su obično <code>vip</code>, pa <code>vip ili novi</code>. Za njih je ova petlja tačna, a izgleda i kao čitanje rečenice naglas. Veznik <code>i</code> se doda kasnije, kao još jedna grana.</p>`],
      ["Gde tačno pukne", `
        <p>Promenljiva <code>value</code> drži odgovor za <b>sve dosad pročitano</b>, i to kao jedno „da“ ili „ne“. Kad stigne <code>i kupon</code>, njega treba spojiti samo sa <code>novi</code>. Ali <code>novi</code> kao zasebna vrednost više ne postoji, već je utopljeno u <code>vip ili novi</code>.</p>
        <p>Nije dakle pogrešan redosled naredbi, nego oblik podatka: jedna vrednost ne može da čuva dva nezavršena računa.</p>`],
      ["Može li da se zakrpi", `
        <p>Za prioritet bi trebala druga promenljiva, sa strane odloženi „ili“ deo. Za zagradu bi trebao čitav spisak odloženih računa, pa potprogram koji čita od zagrade do zagrade. Kad se sve to doda, dobija se treće rešenje sa ove stranice.</p>`],
      ["Tiha greška", `
        <p>Petlja ne proverava oblik. <code>vip novi</code> i <code>vip i</code> su besmislice, a ona na njih mirno odgovori. Test u <code>lib.rs</code> pokazuje oba slučaja. Pravilo piše čovek, pa je odbijanje lošeg pravila deo posla, a ne dodatak.</p>`],
      ["Složenost", `<p>Jedan prolaz kroz w reči pravila za svakog kupca, bez dodatne memorije.</p>`],
    ],
    frames(input) {
      const { words, people } = input, { root } = parse(words), f = [{ p: 0, at: -1, v: false, op: "ili", res: [], hl: ["let mut value = false;"], say: `Rezultat kreće od ${code("ne")}, a prvi veznik je ${code("ili")}. Tako prva reč samo upiše svoju vrednost.` }], res = [];
      const bad = words.indexOf("(");
      if (bad >= 0) {
        f.push({ p: 0, at: bad, v: false, op: "ili", res: [], stuck: true, hl: ["_ if word.contains(['(', ')']) => return None,"], say: `Zagrada na mestu ${code(bad + 1)}: račun bi trebalo ostaviti i početi nov, a mesta ima samo za jedan. Funkcija odustaje.` });
        f.push({ p: people.length, at: -1, v: false, op: "ili", res: people.map(() => null), stuck: true, answer: "ne ume", hl: ["pub fn matches(rule: &str, facts: &[&str]) -> Option<bool> {"], say: `Za pravila sa zagradama ovo rešenje nema odgovor, ni za jednog kupca.` });
        return f;
      }
      people.forEach((p, k) => {
        let v = false, op = "ili", no = false;
        if (k) f.push({ p: k, at: -1, v, op, res: [...res], hl: ["let mut negate = false;"], say: `Kupac ${k + 1} (${code(who(p))}): petlja kreće ispočetka.` });
        words.forEach((w, i) => {
          if (w === "i" || w === "ili") { op = w; if (!k) f.push({ p: k, at: i, v, op, no, res: [...res], hl: ['"i" | "ili" => op = word,'], say: `Veznik ${code(w)} se pamti do sledeće reči.${w === "i" && words.slice(0, i).includes("ili") ? ` Ono levo od njega je već svedeno na jednu vrednost, ${code(yes(v))}.` : ""}` }); return; }
          if (w === "ne") { no = !no; if (!k) f.push({ p: k, at: i, v, op, no, res: [...res], hl: ['"ne" => negate = !negate,'], say: `${code("ne")} okreće sledeću reč.` }); return; }
          const fact = p.includes(w) !== no, old = v;
          v = op === "i" ? v && fact : v || fact; no = false;
          if (!k || i === words.length - 1) f.push({ p: k, at: i, v, op, calc: `${yes(old)} ${op} ${yes(fact)} = ${yes(v)}`, res: [...res], hl: [op === "i" ? '"i" => value && fact,' : "_ => value || fact,"], say: k ? `Posle poslednje reči rezultat je ${code(yes(v))}.` : `${code(w)} ovde daje ${code(yes(fact))}: ${code(`${yes(old)} ${op} ${yes(fact)}`)} je ${code(yes(v))}.` });
        });
        const want = value(root, p); res.push(v);
        f.push({ p: k, at: words.length, v, op, done: true, res: [...res], hl: ["Some(value)"], say: v === want ? `Kupac ${k + 1}: ${code(yes(v))}, i to je tačno.` : `Kupac ${k + 1}: ${code(yes(v))}, a treba ${code(yes(want))}. <b>Poslednji veznik je pregazio ceo levi deo</b>, umesto samo reči do sebe.` });
      });
      const wrong = people.filter((p, i) => value(root, p) !== res[i]).length;
      f.push({ p: people.length, at: -1, v: false, op: "ili", res, end: true, answer: list(res), hl: ["for word in rule.split_whitespace() {"], say: wrong ? `Pogrešnih odgovora: ${code(wrong)} od ${people.length}. Petlja pravilo čita kao ${code(show(leftTree(words)))}, a ono znači ${code(show(root))}.`
        : `Svi odgovori su ovog puta tačni.${show(leftTree(words)) === show(root) ? " Ovo pravilo i inače znači isto kad se čita redom." : ` Ali petlja čita ${code(show(leftTree(words)))}, a pravilo znači ${code(show(root))}; drugi kupac bi pokazao razliku.`}` });
      return f;
    },
    draw(f, { words, people }) {
      const { root } = parse(words), m = [mark.text("rt", 24, 26, "pravilo, reč po reč", { cls: "label", size: 14 })];
      rule(m, words, 38, (i) => (i === f.at ? (f.stuck ? "compare" : "active") : i < f.at ? "seen" : "idle"));
      if (f.stuck) m.push(...box("stuck", { x: 24, y: 140, w: 300, h: 60 }, "None", { lines: ["jedan račun, a trebaju dva"], state: "compare" }));
      else if (!f.end) {
        m.push(mark.text("vt", 24, 130, "value: sve dosad", { cls: "label", size: 14 }), mark.cell("v", 24, 142, 130, 54, yes(f.v), { size: 20, state: f.done ? (f.v === value(root, people[f.p]) ? "found" : "compare") : "active" }));
        m.push(mark.text("ot", 190, 130, "op", { cls: "label", size: 14 }), mark.cell("op", 190, 142, 70, 54, f.op, { size: 16, state: "idle" }));
        if (f.no) m.push(mark.text("nt", 296, 130, "negate", { cls: "label", size: 14 }), mark.cell("no", 296, 142, 70, 54, "ne", { size: 16, state: "active" }));
        m.push(mark.text("calc", 24, 240, f.calc ?? "", { size: 16, cls: "strong" }));
      } else {
        m.push(mark.text("lt", 24, 106, "petlja ga čita ovako", { cls: "label", size: 14 })); nest(m, "B", leftTree(words), 24, 158, 6);
        m.push(mark.text("rt2", 24, 226, "a znači ovo", { cls: "label", size: 14 })); nest(m, "A", root, 24, 280, 6);
      }
      people.forEach((p, i) => { const v = f.res[i], want = value(root, p); customer(m, i, p, v === undefined ? null : v === null ? "?" : v === want ? yes(v) : `${yes(v)}, treba ${yes(want)}`, v === undefined ? (i === f.p ? "active" : "idle") : v === want ? hue(v) : "compare"); });
      return m;
    },
  };

  // ---------- 2. stablo ----------
  const AREA = 496, NW = 98, NH = 30;
  /** Mesto svakog čvora: listovi po redu sleva, a čvor je iznad sredine svoje dece. */
  const place = (root) => {
    const pos = new Map(), leaves = []; (function go(n) { n.kids.length ? n.kids.forEach(go) : leaves.push(n); })(root);
    const step = Math.min(150, AREA / leaves.length), gap = Math.min(62, 208 / Math.max(1, depth(root) - 1)), left = 24 + (AREA - step * leaves.length) / 2;
    (function go(n, d) { n.kids.forEach((k) => go(k, d + 1)); const x = n.kids.length ? n.kids.reduce((s, k) => s + pos.get(k.id).x, 0) / n.kids.length : left + step * (leaves.indexOf(n) + 0.5); pos.set(n.id, { x, y: 92 + d * gap }); })(root, 0);
    return pos;
  };
  const MAKE = { reč: "Some(Expr::Word(word.clone()))", ne: "return Some(Expr::Not(Box::new(self.atom()?)));", i: "left = Expr::And(Box::new(left), Box::new(right));", ili: "left = Expr::Or(Box::new(left), Box::new(right));" };
  const EVAL = { reč: "Expr::Word(name) => facts.contains(&name.as_str()),", ne: "Expr::Not(inner) => !inner.eval(facts),", i: "Expr::And(a, b) => a.eval(facts) && b.eval(facts),", ili: "Expr::Or(a, b) => a.eval(facts) || b.eval(facts)," };
  /** Redosled kojim `eval` dobija odgovore, sa preskakanjem desne strane kad je ishod poznat. */
  const visit = (root, facts) => { const out = []; (function go(n) {
    let v, skip = null;
    if (n.kind === "reč") v = facts.includes(n.word);
    else if (n.kind === "ne") v = !go(n.kids[0]);
    else { v = go(n.kids[0]); if (v === (n.kind === "ili")) skip = n.kids[1]; else v = go(n.kids[1]); }
    out.push({ n, v, skip }); return v;
  })(root); return out; };
  const tree = {
    id: "stablo", tab: "2. Interpreter", name: "Stablo izraza", file: "tree", title: "Tekst postane stablo, a stablo odgovara", height: 340,
    time: "O(w) jednom, pa O(čvorova) po kupcu", space: "O(w)", best: true,
    lead: "Pravilo se jednom pretvori u stablo: svaki veznik je čvor, a svaka reč list. Računanje je potom kratko, jer svaki čvor pita svoju decu i spoji njihove odgovore. Prioritet i zagrade su postali oblik stabla.",
    pro: "Tekst se čita jednom za sve kupce; isto stablo može i da se ispiše, proveri ili uprosti", con: "Najviše koda: tipovi čvorova, čitač i računanje; za jedno jedino pravilo je višak",
    article: [
      ["Ideja", `
        <p>Posao se deli na dva. <b>Čitač</b> (<code>Parser</code>) zna gramatiku i od teksta pravi stablo. <b>Računanje</b> (<code>eval</code>) zna samo stablo, i za njega prioriteti više ne postoje: šta je dublje, to je dete, a dete se pita pre nego što roditelj odgovori.</p>
        <p>Knjiga pod obrascem Interpreter podrazumeva samo drugi deo. Kako stablo nastaje, ona namerno ostavlja otvoreno; ovde čitač postoji jer bez njega nema ni animacije ni programa.</p>`],
      ["Zašto čitač poštuje prioritet", `
        <p>Svaki nivo prioriteta ima svoju metodu. <code>or</code> skuplja delove između <code>ili</code>, ali svaki deo traži od <code>and</code>. <code>and</code> se ne vraća dok ne pokupi sve što je spojeno sa <code>i</code>. Zato se <code>novi i kupon</code> sklopi u jedan čvor pre nego što ga <code>or</code> uopšte vidi.</p>
        <p>Zagrada samo pozove <code>or</code> iznova. Sve do zatvorene zagrade tako postane jedan atom, ma koliko dugačko bilo.</p>`],
      ["Preskakanje desne strane", `
        <p>Operatori <code>&amp;&amp;</code> i <code>||</code> ne računaju desnu stranu kad je ishod poznat. Pošto je stablo već napravljeno, to sme: preskače se <i>računanje</i> grane, a ne njeno <i>čitanje</i>. Kod trećeg rešenja ta razlika postaje zamka.</p>`],
      ["Zamke", `
        <ul><li><b>Dubina.</b> I čitanje i računanje su rekurzivni. Pravilo sa sto hiljada otvorenih zagrada prepunilo bi stack, pa čitač za unos sa strane treba da ima granicu dubine.</li>
        <li><b>Nepoznata reč.</b> <code>kupom</code> umesto <code>kupon</code> je ispravno pravilo koje nikad ne važi. Spisak dozvoljenih reči proverava se nad stablom, pre prve upotrebe.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Box</code> je obavezan: <code>And(Expr, Expr)</code> bi sadržao dva izraza, svaki od njih još dva, i veličina tipa ne bi mogla da se odredi. Kroz <code>Box</code> čvor drži samo pokazivače.</p>
        <p>Uloge iz knjige su ovde varijante jednog <code>enum</code>-a, a ne zasebne klase. Gramatika je zatvorena, a operacija nad njom vremenom bude više (<code>eval</code>, <code>show</code>, provera reči), i baš to <code>enum</code> sa <code>match</code> lako podnosi.</p>`],
      ["Složenost", `<p>Čitanje je jedan prolaz kroz w reči. Računanje poseti najviše sve čvorove, a njih ima najviše koliko i reči. Zagrade nestaju, jer su pretvorene u oblik.</p>`],
    ],
    frames({ words, people }) {
      const { root, order } = parse(words), f = [{ made: 0, at: -1, res: [], hl: ["pub fn parse(rule: &str) -> Option<Expr> {"], say: `Čitač kreće od prve reči. Metoda ${code("or")} zove ${code("and")}, ova zove ${code("atom")}, i tek atom uzima reč.` }];
      order.forEach((n, i) => f.push({ made: i + 1, at: n.to, res: [], hl: [MAKE[n.kind]], say: n.kind === "reč" ? `${code(n.word)} postaje list.` : n.kind === "ne" ? `${code("ne")} važi samo za prvi izraz iza sebe i postaje čvor iznad njega.`
        : n.kind === "i" ? `${code("and")} je pokupio obe strane i spaja ih: ${code(show(n))}. To je od sada jedan izraz.` : `${code("or")} spaja dva gotova izraza: ${code(show(n))}.${n === root ? " Ovo je koren." : ""}` }));
      const res = [], vals = people.map((p) => visit(root, p));
      people.forEach((p, k) => {
        const steps = vals[k], slow = k < 2;
        steps.forEach((s, j) => { if (!slow && j < steps.length - 1) return; const last = j === steps.length - 1, seen = steps.slice(0, j + 1);
          if (last) res.push(s.v);
          f.push({ made: order.length, p: k, upto: j, res: [...res], hl: [EVAL[s.n.kind]], say: (slow ? (s.n.kind === "reč" ? `Kupac ${k + 1}: ${code(s.n.word)} je ${code(yes(s.v))}.` : s.skip ? `${code(s.n.kind)} već zna ishod, ${code(yes(s.v))}, jer mu je to dovoljno sa leve strane. ${code(show(s.n.skip ?? s.skip))} se ne računa.` : `${code(s.n.kind)} spaja odgovore dece: ${code(yes(s.v))}.`) : `Kupac ${k + 1} (${code(who(p))}): isto stablo, nove reči, posećeno čvorova: ${code(seen.length)}.`) + (last ? ` Kupac ${k + 1} dobija ${code(yes(s.v))}.` : "") }); });
      });
      f.push({ made: order.length, res, end: true, answer: list(res), hl: ["pub fn show(&self) -> String {"], say: `Tekst je pročitan jednom, a stablo je odgovorilo za kupaca: ${code(people.length)}. Isto stablo ume i da se ispiše sa svim zagradama: ${code(show(root))}.` });
      return f;
    },
    draw(f, { words, people }) {
      const { root, order } = parse(words), pos = place(root), m = [], steps = f.p == null ? [] : visit(root, people[f.p]).slice(0, f.upto + 1), got = new Map(steps.map((s) => [s.n.id, s.v])), now = steps.at(-1)?.n.id;
      const skipped = new Set(); steps.forEach((s) => s.skip && (function go(n) { skipped.add(n.id); n.kids.forEach(go); })(s.skip));
      m.push(mark.text("rt", 24, 22, f.p == null && !f.end ? "tekst se čita jednom" : "tekst više ne treba", { cls: "label", size: 14 }));
      rule(m, words, 32, (i) => (f.p != null || f.end ? "dim" : i === f.at ? "active" : i < f.at ? "seen" : "idle"));
      const made = order.slice(0, f.made), state = (n) => skipped.has(n.id) ? "dim" : got.has(n.id) ? (n.id === now ? (got.get(n.id) ? "found" : "active") : hue(got.get(n.id))) : f.p == null && !f.end && n === made.at(-1) ? "active" : "idle";
      for (const n of made) for (const k of n.kids) { const a = pos.get(n.id), b = pos.get(k.id); m.push(mark.link(`e${k.id}`, a.x, a.y + NH + 1, b.x, b.y - 1, { state: skipped.has(k.id) ? "dim" : got.has(k.id) ? "active" : "idle" })); }
      for (const n of made) { const a = pos.get(n.id), t = n.kind === "reč" ? n.word : n.kind; m.push(mark.cell(`n${n.id}`, a.x - NW / 2, a.y, NW, NH, got.has(n.id) ? `${t}: ${yes(got.get(n.id))}` : t, { size: 13, state: state(n) })); }
      people.forEach((p, i) => customer(m, i, p, f.res[i] == null ? null : yes(f.res[i]), i === f.p && f.res[i] == null ? "active" : f.res[i] == null ? "idle" : hue(f.res[i])));
      return m;
    },
  };

  // ---------- 3. računanje tokom čitanja ----------
  const READ = { reč: "Some(self.facts.contains(word))", ne: "return self.atom().map(|value| !value);", i: "value = value && right;", ili: "value = value || right;" };
  const direct = {
    id: "odmah", tab: "3. Bez stabla", name: "Računanje tokom čitanja", file: "direct", title: "Isti čitač, ali vraća vrednost umesto čvora", height: 340,
    time: "O(w) po kupcu", space: "O(w)",
    lead: "Metode <code>or</code>, <code>and</code> i <code>atom</code> su iste. Umesto čvora vraćaju odmah <code>bool</code>, pa stabla nema. Od pravila na kraju ostane samo odgovor, i za sledećeg kupca tekst se čita od početka.",
    pro: "Prioritet i zagrade rade, a nema tipa za izraz ni alokacije po čvoru", con: "Ponovo čita tekst za svakog kupca; pravilo ne može da se ispiše ni proveri unapred",
    article: [
      ["Šta je ovde drugačije", `
        <p>Stablo iz drugog rešenja nije nestalo, samo nije zapisano. Pozivi metoda imaju tačno njegov oblik: <code>or</code> koji je pozvao <code>and</code> je čvor iznad svog deteta. Trake na slici su ti pozivi. Svaki pokriva deo teksta koji je pročitao, i kad se završi, od njega ostane samo „da“ ili „ne“.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad se izraz računa jednom i baca: kalkulator, vrednost iz podešavanja, jedno polje u tabeli. Tada je stablo posrednik koji niko drugi ne koristi. Isti postupak za račun sa brojevima je u zadatku <a href="../../problems/leetcode_0224_basic_calculator/index.html">224. Basic Calculator</a>.</p>`],
      ["Zamka: desna strana mora da se pročita", `
        <p>Zavodljivo je napisati <code>value = value || self.and()?</code>. Kad je <code>value</code> već „da“, operator <code>||</code> ne poziva desnu stranu. Ali ovde poziv nije samo računanje, on i <b>pomera mesto u tekstu</b>. Reči desno ostale bi nepročitane, i ispravno pravilo bi bilo odbijeno kao da ima višak. Zato prvo <code>let right = self.and()?</code>, pa tek onda spajanje.</p>`],
      ["Gde prestaje da važi", `
        <p>Greška u pravilu se otkrije tek pri prvom kupcu. Nema ni načina da se pita „koje reči pravilo pominje“ a da se ne napiše još jedan čitač. Čim zatreba druga operacija ili mnogo kupaca, ide se na stablo.</p>`],
      ["Složenost", `<p>Za svakog kupca ceo tekst od w reči. Memorija je spisak reči i ugnežđeni pozivi, a nijedan čvor. Ova verzija za svakog kupca i tekst ponovo rastavlja na reči; to bi moglo da se izdvoji, ali bi čitanje ostalo.</p>`],
    ],
    frames({ words, people }) {
      const { root, order } = parse(words), f = [{ p: 0, n: 0, read: 0, res: [], hl: ["let mut reader = Reader {"], say: `Čitač sada nosi i reči kupca, ${code("facts")}, jer će odgovor praviti usput.` }], res = [];
      people.forEach((p, k) => order.forEach((n, i) => {
        if (k && i < order.length - 1) return;
        const v = value(n, p), last = i === order.length - 1, read = k * words.length + (last ? words.length : n.to + 1);
        if (last) res.push(v);
        const moot = n.kind === "ili" ? value(n.kids[0], p) : n.kind === "i" ? !value(n.kids[0], p) : false;
        f.push({ p: k, n: i + 1, read, res: [...res], hl: [READ[n.kind]], say: k ? `Kupac ${k + 1}: ceo tekst ispočetka, još ${code(words.length)} reči i znakova, pa odgovor ${code(yes(v))}.`
          : n.kind === "reč" ? `Pročitana je reč ${code(n.word)}, i odmah postaje ${code(yes(v))}.` : n.kind === "ne" ? `${code("ne")} okreće ono što je pročitano iza njega: ${code(yes(v))}.`
            : `${code(n.kind === "i" ? "and" : "or")} spaja dve vrednosti u ${code(yes(v))}.${moot ? " Ishod je bio poznat i bez desne strane, ali ona je <b>morala da se pročita</b>, da bi čitač stigao iza nje." : ""}` });
      }));
      f.push({ p: people.length, n: 0, read: people.length * words.length, res, end: true, answer: list(res), hl: ["pub fn matches(rule: &str, facts: &[&str]) -> Option<bool> {"], say: `Odgovori su isti kao kod stabla. Pročitano je ${code(people.length * words.length)} delova teksta umesto ${code(words.length)}, a od pravila nije ostalo ništa što bi se moglo ispisati.` });
      return f;
    },
    draw(f, { words, people }) {
      const { root, order } = parse(words), s = strip(words, 38), m = [mark.text("rt", 24, 26, "pravilo, čita se za svakog kupca", { cls: "label", size: 14 })];
      const last = order[f.n - 1], level = new Map(); (function go(n, d) { level.set(n.id, d); n.kids.forEach((k) => go(k, d + 1)); })(root, 0);
      const deep = depth(root), gap = Math.min(44, 176 / deep);
      rule(m, words, 38, (i) => (f.end ? "dim" : last && i <= (f.n === order.length ? words.length : last.to) ? "seen" : "idle"));
      // Najdublji poziv je najbliži tekstu, a spoljni je dole.
      if (!f.end) order.slice(0, f.n).forEach((n) => { const a = s[n.from], b = s[n.to], v = value(n, people[f.p]), w = b.x + b.w - a.x, t = n.kind === "reč" ? yes(v) : n.kind === "ne" ? `ne: ${yes(v)}` : `${n.kind === "i" ? "and" : "or"}: ${yes(v)}`;
        m.push(mark.cell(`c${n.id}`, a.x, 88 + (deep - 1 - level.get(n.id)) * gap, w, Math.min(30, gap - 6), t, { size: 12, state: n === last ? (v ? "found" : "active") : hue(v) })); });
      else m.push(...box("gone", { x: 24, y: 130, w: 400, h: 70 }, "stabla nema", { lines: ["ostali su samo odgovori"], state: "ghost" }));
      m.push(mark.text("rd", 24, 310, `pročitano delova teksta: ${f.read}`, { size: 14, cls: "strong" }));
      people.forEach((p, i) => customer(m, i, p, f.res[i] == null ? null : yes(f.res[i]), i === f.p && f.res[i] == null ? "active" : f.res[i] == null ? "idle" : hue(f.res[i])));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: stablo izraza",
    verdict: () => `<p>Čitanje sleva nadesno otpada: pogrešno je čim se <code>i</code> pojavi posle <code>ili</code>, a zagrade ne ume uopšte. Stablo i računanje tokom čitanja daju iste odgovore. Pravilo se ovde zada jednom, a pita za svakog kupca, pa vredi sačuvati ono što je čitač razumeo.</p>
      <ul><li><b>Gde izabrano gubi:</b> izraz koji se izračuna jednom i baci. Tada je stablo suvišan posrednik, a računanje tokom čitanja kraće.</li>
      <li><b>Pre pisanja svog jezika:</b> proveri da li je dovoljna tabela podešavanja. Pravila „važi ako su ispunjene sve ove stvari“ ne traže ni gramatiku ni čitač.</li>
      <li><b>Brzina nije merena.</b> Razlika u broju čitanja je prebrojana na slici, a ne izmerena satom.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sleva nadesno</th><th>stablo</th><th>bez stabla</th></tr></thead><tbody>
        <tr><td>nov veznik „osim“ (a, ali ne b)</td><td>grana, sa istom greškom prioriteta</td><td>varijanta, grana u <code>eval</code> i <code>show</code>, petlja u čitaču</td><td>samo petlja u čitaču</td></tr>
        <tr><td>poređenje, <code>iznos &gt; 5000</code></td><td>ne uklapa se, jer reč nije samo „da“ ili „ne“</td><td>varijanta, grana u <code>atom</code>, i bogatiji <code>facts</code></td><td>grana u <code>atom</code>, i bogatiji <code>facts</code></td></tr>
        <tr><td>ispiši pravilo sa svim zagradama</td><td>ne može</td><td>već postoji, <code>show</code></td><td>nov čitač</td></tr>
        <tr><td>upozori na nepoznatu reč pri čuvanju</td><td>ne može</td><td>prolaz kroz stablo</td><td>nov čitač</td></tr>
        <tr><td>milion kupaca, jedno pravilo</td><td>tekst se čita milion puta</td><td>tekst se čita jednom</td><td>tekst se čita milion puta</td></tr>
        <tr><td>objasni zašto je odgovor „ne“</td><td>ne može</td><td>nova operacija nad stablom</td><td>teško, delovi su već nestali</td></tr></tbody></table>`],
      ["Gde se ovo sreće", `
        <p>Regularni izraz je najpoznatiji mali jezik. U paketu <code>regex</code> se <code>Regex::new</code> poziva jednom i vraća gotov oblik ili grešku, a <code>is_match</code> se potom zove na mnogo tekstova. To je podela „pročitaj jednom, primeni mnogo puta“ sa ove stranice. Unutra nije obično stablo, nego oblik prerađen za brzo traženje.</p>
        <p>Rust i sam ima mali jezik ove vrste: <code>#[cfg(all(unix, not(test)))]</code>. Umesto prioriteta koristi oblik poziva, <code>all</code>, <code>any</code> i <code>not</code>, pa zabune oko redosleda nema. Za sopstvena pravila u podešavanjima to je često bolji izbor od veznika.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Trait po čvoru,</b> <code>trait Expr { fn eval(…) }</code> i po jedna struktura za reč, <code>ne</code>, <code>i</code>, <code>ili</code>. To je oblik iz knjige. Nov čvor se lako dodaje spolja, ali svaka nova operacija menja sve strukture. Gramatika se menja ređe nego operacije, pa je <code>enum</code> prirodniji.</li>
        <li><b>Dva steka umesto rekurzije.</b> Isti rezultat bez dubokih poziva; vidi zadatak <a href="../../problems/leetcode_0227_basic_calculator_2/index.html#dva_steka">227</a>.</li>
        <li><b>Gotovi alati za gramatike</b> (<code>nom</code>, <code>pest</code>). Zamenjuju čitač, a ne stablo ni računanje.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 30, w: 130, h: 56 }, ctx: { x: 20, y: 186, w: 130, h: 56 }, expr: { x: 290, y: 30, w: 170, h: 56 }, term: { x: 210, y: 186, w: 150, h: 56 }, non: { x: 430, y: 186, w: 190, h: 56 } };
  const structure = {
    label: "Uloge u obrascu Interpreter", height: 270,
    frames: () => [
      { on: ["client", "expr"], w: "a", say: "<b>Client</b> drži koren stabla i pita samo njega. Stablo je sastavio čitač, jednom." },
      { on: ["client", "ctx"], w: "b", say: "<b>Context</b> je sve što se menja od pitanja do pitanja. Ovde su to reči koje za kupca važe, <code>facts</code>." },
      { on: ["term", "expr"], w: "c", say: "<b>TerminalExpression</b> je list, <code>Word</code>. Jedini gleda u kontekst; ostali samo spajaju odgovore." },
      { on: ["non", "expr"], w: "d", say: "<b>NonterminalExpression</b> je čvor: <code>Not</code>, <code>And</code>, <code>Or</code>. Po jedan za svako pravilo gramatike." },
      { on: ["non", "expr"], w: "e", say: "On i <b>drži</b> izraze, kroz <code>Box&lt;Expr&gt;</code>. Dete može opet da bude čvor, i zato rečenica može da bude koliko god složena." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d = "idle") => ({ state: f.w === k ? "active" : d }), by = S.expr.y + S.expr.h + 3;
      return [
        ...box("client", S.client, "klijent", { lines: ["drži koren"], state: st("client") }), ...box("ctx", S.ctx, "facts", { lines: ["Context"], state: st("ctx") }), ...box("expr", S.expr, "Expr", { lines: ["eval(facts)"], state: st("expr") }),
        ...box("term", S.term, "Word", { lines: ["list"], state: st("term") }), ...box("non", S.non, "Not, And, Or", { lines: ["čvor"], state: st("non") }),
        ...wire("a", S.client, S.expr, w("a")), ...wire("b", S.client, S.ctx, w("b")),
        mark.link("c", 320, 184, 320, by, { arrow: true, ...w("c", "ghost") }), mark.link("d", 444, 184, 444, by, { arrow: true, ...w("d", "ghost") }),
        mark.link("e1", 570, 184, 570, 58, w("e")), mark.link("e2", 570, 58, 463, 58, { arrow: true, ...w("e") }), mark.text("en", 580, 126, "Box<Expr>", { size: 12 }),
      ];
    },
  };
  // Jedno stablo, više operacija: stablo je uvek vip ili (novi i kupon).
  const T = { or: [380, 24, "ili"], vip: [250, 94, "vip"], and: [510, 94, "i"], novi: [430, 164, "novi"], kupon: [590, 164, "kupon"] };
  const USE = [
    { t: "eval(novi, kupon)", r: "da", on: { vip: "seen", novi: "found", kupon: "found", and: "found", or: "found" }, say: "Operacija zbog koje je stablo napravljeno: <b>izračunaj</b>. Odgovori idu od listova ka korenu." },
    { t: "show()", r: "(vip ili (novi i kupon))", on: { vip: "active", or: "active", novi: "active", and: "active", kupon: "active" }, say: "Isto stablo se može <b>ispisati</b> sa svim zagradama. Onaj ko je pravilo napisao odmah vidi kako je shvaćeno." },
    { t: "reči pravila", r: "vip, novi, kupon", on: { vip: "active", novi: "active", kupon: "active" }, say: "Mogu se <b>pokupiti listovi</b> i uporediti sa spiskom poznatih reči. Tako se pogrešno otkucana reč nađe pri čuvanju pravila, a ne kod kupca." },
    { t: "uprosti, kupon uvek važi", r: "vip ili novi", on: { vip: "active", or: "active", novi: "active", and: "compare", kupon: "compare" }, say: "Stablo se može i <b>preraditi</b>: ako svi imaju kupon, čvor <code>i</code> nestaje i ostaje kraće pravilo. Iz samog teksta ovo bi bilo sečenje i lepljenje reči." },
  ];
  const operations = {
    label: "Više operacija nad istim stablom", height: 262, frames: () => USE.map((u, i) => ({ i, say: u.say })),
    draw(f) {
      const u = USE[f.i], m = [];
      for (const [a, b] of [["or", "vip"], ["or", "and"], ["and", "novi"], ["and", "kupon"]]) m.push(mark.link(`${a}${b}`, T[a][0], T[a][1] + 35, T[b][0], T[b][1] - 1, { state: "idle" }));
      for (const [k, [x, y, t]] of Object.entries(T)) m.push(mark.cell(k, x - 48, y, 96, 34, t, { size: 14, state: u.on[k] ?? "idle" }));
      m.push(mark.text("ot", 24, 46, u.t, { size: 13, cls: "strong" }), mark.cell("out", 250, 216, 260, 34, u.r, { size: 14, state: "found" }), mark.text("ol", 236, 238, "rezultat", { cls: "label", size: 14, anchor: "end" }));
      return m;
    },
  };

  const split = (text) => text.replace(/[()]/g, " $& ").split(/\s+/).filter(Boolean);
  const check = (words) => {
    const odd = words.find((w) => !OPS.includes(w) && !/^[a-zčćšđž]{1,7}$/.test(w));
    if (odd) throw new Error(`„${odd}“: reč ima do 7 malih slova.`);
    if (!words.length) throw new Error("Pravilo je prazno.");
    if (words.filter((w) => !OPS.includes(w)).length > 4 || words.length > 12) throw new Error("Za prikaz najviše četiri reči i dvanaest delova, računajući veznike i zagrade.");
    if (depth(parse(words).root) > 5) throw new Error("Pravilo je preduboko za prikaz.");
    return words;
  };
  LC.start({
    title: "Interpreter", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Rečenica malog jezika postaje stablo izraza, a svaki čvor ume da odgovori za svoj deo.",
    input: {
      fields: [{ id: "rule", label: "pravilo", size: 34 }, { id: "people", label: "kupci", size: 28 }],
      presets: [
        { label: "Ili pa i", values: { rule: "vip ili novi i kupon", people: "vip; novi, kupon; novi" } },
        { label: "Zagrade", values: { rule: "(vip ili novi) i kupon", people: "vip; novi, kupon" } },
        { label: "Negacija", values: { rule: "ne dug i vip ili kupon", people: "dug, kupon; vip; dug, vip" } },
        { label: "Četiri reči", values: { rule: "a i b ili c i d", people: "a, b; c, d; a, d" } },
        { label: "Jedna reč", values: { rule: "vip", people: "vip; -" } },
      ],
      parse({ rule, people }) {
        const words = check(split(rule));
        const list = people.split(";").map((p) => p.split(/[\s,]+/).filter((w) => w && w !== "-"));
        if (list.length > 3) throw new Error("Za prikaz najviše tri kupca, razdvojena znakom ;");
        for (const p of list) { if (p.length > 3) throw new Error("Kupac ima najviše tri reči."); for (const w of p) if (OPS.includes(w) || !/^[a-zčćšđž]{1,7}$/.test(w)) throw new Error(`„${w}“ ne može da bude reč kupca.`); }
        return { words, people: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], names = ["vip", "novi", "kupon", "dug"];
        const people = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => names.filter(() => rnd() < 0.5).slice(0, 3));
        for (;;) {
          const n = 1 + Math.floor(rnd() * 4), out = [], open = rnd() < 0.4 ? Math.floor(rnd() * n) : -1, close = open + Math.floor(rnd() * (n - open));
          for (let i = 0; i < n; i++) { if (i) out.push(pick(["i", "ili"])); if (rnd() < 0.25) out.push("ne"); if (i === open) out.push("("); out.push(names[i]); if (i === close && open >= 0) out.push(")"); }
          try { return { words: check(out), people }; } catch { /* prevelik za prikaz, pokušaj ponovo */ }
        }
      },
      // Nezavisan račun: pravilo se prepiše u niz slova T i F, pa se svodi po prioritetu dok ne ostane jedno.
      valid({ words, people }, answer, scene) {
        if (scene.id === "redom" && words.includes("(")) return answer === "ne ume";
        const solve = (facts) => {
          let s = words.map((w) => (["i", "ili", "ne", "(", ")"].includes(w) ? w : facts.includes(w) ? "T" : "F")).join(" ");
          if (scene.id === "redom") { s = s.replace(/ne ([TF])/g, (_, v) => (v === "T" ? "F" : "T")); while (s.length > 1) s = s.replace(/^([TF]) (ili|i) ([TF])/, (_, a, o, b) => ((o === "i" ? a + b === "TT" : a + b !== "FF") ? "T" : "F")); return s; }
          while (s.length > 1) {
            const was = s;
            for (const [re, to] of [[/\( ([TF]) \)/, (_, a) => a], [/\bne ([TF])/, (_, a) => (a === "T" ? "F" : "T")], [/([TF]) i ([TF])/, (_, a, b) => (a + b === "TT" ? "T" : "F")], [/(?<!\bi |\bne )([TF]) ili ([TF])(?! i )/, (_, a, b) => (a + b === "FF" ? "F" : "T")]]) { s = s.replace(re, to); if (s !== was) break; }
            if (s === was) return null;
          }
          return s;
        };
        return answer === people.map((p) => ({ T: "da", F: "ne" })[solve(p)]).join(", ");
      },
    },
    scenes: [task, scan, tree, direct],
    compare,
    deep: {
      title: "Interpreter, dublje",
      figures: { "Struktura": structure, "Rešenje": operations },
      article: [
        ["Problem", `
          <p>Neki deo programa mora da se menja češće nego sam program, i menjaju ga ljudi koji ne prevode kod: uslovi za popust, filter nad porukama, formula u tabeli. Takva odluka stiže kao rečenica, pa je pitanje šta program sa njom da radi.</p>
          <p>Rečenice izgledaju kao spisak reči, i to navodi na petlju kroz reči. Ali čim postoje dva veznika različite jačine, delovi rečenice stoje jedan u drugom, a ne jedan za drugim.</p>`],
        ["Rešenje", `
          <p>Za svako pravilo gramatike napravi jedan oblik čvora, i rečenicu predstavi stablom takvih čvorova. Svaki čvor odgovara samo za svoj deo: list pogleda u kontekst, a ostali spoje odgovore svoje dece.</p>
          <p>Dobitak se vidi tek kad operacija bude više. Slika prolazi kroz četiri koje rade nad istim stablom; tri od njih nemaju veze sa računanjem odgovora.</p>`],
        ["Analogija", `
          <p>Analiza rečenice u školi. Dok se ne utvrdi šta je uz šta, „stari učitelj i direktor“ može da znači da su stara obojica, ili samo učitelj. Reči su iste, a podvlačenje je različito. Čitač podvlači, a računanje samo koristi ono što je podvučeno.</p>`],
        ["Struktura", `
          <ul><li><b>AbstractExpression</b>: <code>Expr</code> i njegova metoda <code>eval</code>.</li>
          <li><b>TerminalExpression</b>: <code>Expr::Word</code>.</li>
          <li><b>NonterminalExpression</b>: <code>Expr::Not</code>, <code>Expr::And</code>, <code>Expr::Or</code>.</li>
          <li><b>Context</b>: <code>facts</code>, reči koje za kupca važe.</li>
          <li><b>Client</b>: onaj ko drži koren i zove <code>eval</code>.</li></ul>
          <p><code>Parser</code> nije uloga obrasca. On samo pravi stablo, i mogao bi da ga zameni čitač drugog zapisa, na primer JSON-a.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Jezik je mali: nekoliko veznika i zagrade, gramatika koja staje na pola strane.</li>
          <li>Rečenica se jednom zada, a mnogo puta primeni.</li>
          <li>Nad istom rečenicom treba više stvari: izračunaj, ispiši, proveri, objasni.</li></ul>
          <p>Ne primenjuje se kad gramatika raste ka pravom programskom jeziku, sa promenljivama, petljama i funkcijama. Tada se uzima gotov skriptni jezik koji se ugrađuje u program. Ne treba ni kad je pravilo uvek istog oblika; tada je dovoljna struktura sa poljima.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši gramatiku na papiru, sa jednim redom po nivou prioriteta: <code>or = and { "ili" and }</code>, <code>and = atom { "i" atom }</code>, <code>atom = "ne" atom | "(" or ")" | reč</code>.</li>
          <li>Od svakog različitog oblika napravi varijantu <code>enum</code>-a. Zagrade nemaju varijantu.</li>
          <li>Od svakog reda gramatike napravi jednu metodu čitača. Petlja u redu postaje <code>while self.take(…)</code>.</li>
          <li>Na kraju proveri da je ceo tekst pročitan. Bez toga <code>a b</code> prolazi kao <code>a</code>.</li>
          <li><code>eval</code> neka prima kontekst kao argument. U stablu ne čuvaj ništa što važi za jednog kupca.</li>
          <li>Testiraj tako što praviš pravila i porediš sa operatorima <code>&amp;&amp;</code> i <code>||</code> samog Rusta, za sve kombinacije reči.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> svaki veznik je jedna varijanta i jedna grana od jednog reda, pa se čita kao gramatika.</li>
          <li><b>Za:</b> loše pravilo se odbija pri čuvanju, sa mestom greške, ako se to doda u čitač.</li>
          <li><b>Protiv:</b> čitač je duži od računanja, i najveći deo koda ove stranice je u njemu.</li>
          <li><b>Protiv:</b> dobijaš jezik koji moraš da objasniš korisnicima. Prioritet <code>i</code> pre <code>ili</code> većini ljudi nije očigledan, pa im uvek pokaži ispis sa zagradama.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../composite/index.html"><b>Composite</b></a> je oblik stabla izraza: list i čvor iza istog tipa. Interpreter mu daje značenje, jer je svaki čvor pravilo gramatike.</li>
          <li><a href="../visitor/index.html"><b>Visitor</b></a> izdvaja operacije iz čvorova kad ih bude mnogo. U Rustu to najčešće radi još jedan <code>match</code>.</li>
          <li><a href="../iterator/index.html"><b>Iterator</b></a> može da obiđe stablo kad su potrebni samo listovi, na primer spisak reči.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a> štedi kad se ista reč javlja u hiljadama pravila: listovi tada dele jedan zapis.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> je manji korak: kad korisnik bira između nekoliko gotovih pravila, jezik nije potreban.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Ovaj obrazac refactoring.guru ne obrađuje posebno, jer se ređe sreće. Pregled svih ostalih je na strani <a href="https://refactoring.guru/design-patterns/catalog" target="_blank" rel="noopener">Catalog</a>. Interpreter je opisan u knjizi <i>Design Patterns</i>, u poglavlju o obrascima ponašanja.</p>`],
      ],
    },
  });
})();
