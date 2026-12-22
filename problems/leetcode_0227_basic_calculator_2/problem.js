// Basic Calculator II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc, tree } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const num = (v) => (v < 0 ? `−${-v}` : String(Math.abs(v)));
  const show = (t) => ({ "-": "−", "*": "·" })[t] ?? t;
  const MAX_TOKENS = 15, MAX_VALUE = 9999;

  // ---------- račun ----------
  const isNumber = (t) => /^\d/.test(t), isStrong = (t) => t === "*" || t === "/";
  const calc = (op, a, b) => (op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : Math.trunc(a / b)) + 0;
  /** Sabirci: znak, mesto prvog i poslednjeg člana, i vrednost posle svakog koraka. */
  function termsOf(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length; i += 2) {
      const op = tokens[i - 1], v = Number(tokens[i]);
      if (isStrong(op)) { const t = out.at(-1); t.to = i; t.steps.push(calc(op, t.steps.at(-1), v)); } else out.push({ from: i, to: i, minus: op === "-", steps: [v] });
    }
    return out;
  }
  const value = (tokens) => termsOf(tokens).reduce((a, t) => a + (t.minus ? -1 : 1) * t.steps.at(-1), 0);
  const leftToRight = (tokens) => { let v = Number(tokens[0]); for (let i = 1; i < tokens.length; i += 2) v = calc(tokens[i], v, Number(tokens[i + 1])); return v; };
  /** Da li svi međurezultati staju u sliku. */
  function small(tokens) {
    let sum = 0;
    for (const t of termsOf(tokens)) { if (t.steps.some((v) => v > MAX_VALUE)) return false; sum += (t.minus ? -1 : 1) * t.steps.at(-1); if (Math.abs(sum) > MAX_VALUE) return false; }
    return true;
  }
  function tokenize(text) {
    const bad = /[^\d+\-*/\s−·]/.exec(text);
    if (bad) throw new Error(`izraz: znak „${bad[0]}“ nije dozvoljen. ${"()".includes(bad[0]) ? "Zagrade su u zadatku 224." : "Dozvoljene su cifre i + − * /."}`);
    if (/\d\s+\d/.test(text)) throw new Error("izraz: između dva broja nema operatora.");
    const tokens = (text.replaceAll("−", "-").replaceAll("·", "*").match(/\d+|[+\-*/]/g) ?? []).map((t) => (isNumber(t) ? String(Number(t)) : t));
    if (!tokens.length) throw new Error("izraz: treba bar jedan broj.");
    if (tokens.length > MAX_TOKENS) throw new Error(`izraz: za prikaz treba najviše ${(MAX_TOKENS + 1) / 2} brojeva.`);
    tokens.forEach((t, i) => {
      if (isNumber(t) !== (i % 2 === 0)) throw new Error(`izraz: „${show(t)}“ nema broj ispred sebe; ovde nema negativnih brojeva.`);
      if (isNumber(t) && t.length > 3) throw new Error("izraz: za prikaz brojevi idu do 999.");
      if (t === "0" && tokens[i - 1] === "/") throw new Error("izraz: deljenje nulom nije dozvoljeno.");
    });
    if (tokens.length % 2 === 0) throw new Error("izraz: iza poslednjeg operatora nema broja.");
    if (!small(tokens)) throw new Error(`izraz: za prikaz međurezultati idu do ${MAX_VALUE}.`);
    return tokens;
  }

  // ---------- zajedničko crtanje ----------
  const CH = 36;
  const grid = (n) => { const step = Math.min(50, 716 / n), w = step - 6; return { step, w, x: (i) => (W - (n * step - 6)) / 2 + i * step }; };
  const fit = (t, w, most = 18) => Math.min(most, Math.floor((w - 2) / (String(t).length * 0.6)));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, anchor: "middle", ...o });
  const note = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", size: 17, ...o });
  const answerText = (y, v) => mark.text("answer", W / 2, y, `vrednost: ${num(v)}`, { anchor: "middle", cls: "strong", size: 20 });
  const row = (tokens, y, look) => { const g = grid(tokens.length); return tokens.map((t, i) => mark.cell("t" + i, g.x(i), y, g.w, CH, show(t), { size: fit(show(t), g.w), ...look(i) })); };
  const box = (key, x, y, w, t, state, h = CH) => mark.cell(key, x, y, w, h, t, { size: fit(t, w), state });
  const text = (tokens) => tokens.map(show).join(" ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kada je sabirak gotov", height: 330,
    lead: "Dat je izraz sa celim brojevima i četiri operacije, bez zagrada. Množenje i deljenje idu pre sabiranja i oduzimanja, a deljenje odseca decimale.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst je, na primer, ${code("3+2*2")}, i odgovor je 7. U <a href="../leetcode_0224_basic_calculator/index.html#zadatak">zadatku 224</a> su redosled menjale zagrade. Ovde zagrada nema, a redosled menja <b>jačina operatora</b>.</p>`],
      ["Dva nivoa", `
        <p>Izraz je zbir <b>sabiraka</b>, a svaki sabirak je niz brojeva povezanih množenjem i deljenjem. Granice između sabiraka su tačno znakovi ${code("+")} i ${code("-")}. Unutar sabirka se računa sleva nadesno, i zbir takođe. Sabirci jedan na drugog ne utiču.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Kad se pročita ${code("14 - 3")}, oduzimanje još ne sme da se izvrši: ako sledi ${code("* 5")}, oduzima se 15, a ne 3. Ali kad sledi ${code("+")} ili ${code("-")}, sabirak je sigurno gotov, jer ga ništa iza toga ne može promeniti. <b>O sudbini broja odlučuje znak iza njega.</b> Dovoljno je zato da čeka samo poslednji sabirak; sve pre njega je već običan zbir.</p>`],
      ["Zamke", `
        <ul><li><b>Redom sleva, bez obzira na jačinu.</b> Početni primer tako daje 11 umesto 9.</li>
        <li><b>Deljenje pre množenja.</b> Jednake su jačine, pa odlučuje redosled: ${code("3 * 5 / 2")} je 7, a ${code("3 * (5 / 2)")} je 6.</li>
        <li><b>Odsecanje ka nuli.</b> Ako se uz sabirak čuva i njegov minus, deli se negativan broj: −15 / 2 mora da bude −7. U jezicima u kojima celobrojno deljenje ide naniže, kao ${code("//")} u Pythonu, ispadne −8.</li>
        <li><b>Poslednji broj</b> nema znak iza sebe, pa ga lako niko ne doda.</li>
        <li><b>Broj od više cifara i razmaci,</b> i na početku i na kraju teksta.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 300.000 znakova: cifre, ${code("+ - * /")} i razmak.</li>
        <li>Izraz je ispravan, brojevi su od 0 do 2³¹ − 1, i nema minusa ispred broja.</li>
        <li>Odgovor staje u ${code("i32")}.</li></ul>
        <p>Ograničenja su napisana po sećanju i nisu proverena na LeetCode-u. O međurezultatima se tu ništa ne obećava, pa rešenja računaju u ${code("i64")}: ${code("2147483647 * 4 / 8")} staje, iako proizvod ne staje u ${code("i32")}. Tri takva činioca zaredom ne bi stala ni u ${code("i64")}.</p>`],
    ],
    frames({ tokens }) {
      const terms = termsOf(tokens), ans = value(tokens), wrong = leftToRight(tokens), f = [], long = terms.findIndex((t, k) => k && t.to > t.from);
      f.push({ say: `Izraz ${code(text(tokens))}. Množenje i deljenje su jači od sabiranja i oduzimanja, pa ne može prosto redom.` });
      if (wrong !== ans) f.push({ wrong, say: `Ako se ipak računa redom, kao na najjeftinijem džepnom računaru, izađe ${num(wrong)}. Plus i minus su dobili brojeve koji im ne pripadaju.` });
      if (long > 0) {
        const t = terms[long];
        f.push({ read: t.from, say: `Pročitano je ${code(text(tokens.slice(0, t.from + 1)))}. Sme li ${tokens[t.from - 1] === "-" ? "da se oduzme" : "da se doda"} ${tokens[t.from]}? Još ne: iza stoji ${code(show(tokens[t.from + 1]))}, i taj broj se prvo ${tokens[t.from + 1] === "*" ? "množi" : "deli"}. <b>O broju odlučuje znak iza njega.</b>` });
      }
      f.push({ cut: true, upto: 0, say: terms.length > 1 ? `Znakovi + i − seku izraz na sabirke, ovde ih je ${terms.length}. Ono što je iza takvog znaka ne može više da promeni sabirak ispred njega.` : "Nema ni + ni −, pa je ceo izraz jedan sabirak." });
      let told = false;
      terms.forEach((t, k) => {
        const ops = tokens.slice(t.from, t.to + 1);
        let cuts = "";
        for (let i = 1; i < t.steps.length; i++) if (tokens[t.from + 2 * i - 1] === "/" && t.steps[i] * Number(tokens[t.from + 2 * i]) !== t.steps[i - 1]) cuts = ` Pri deljenju ${t.steps[i - 1]} / ${tokens[t.from + 2 * i]} ostatak se odbacuje.`;
        f.push({ cut: true, upto: k + 1, at: k, say: t.steps.length === 1 ? `Sabirak ${code(t.steps[0])} je već gotov.` : `Sabirak ${code(text(ops))}${told ? "" : " se računa sleva nadesno"}: ${t.steps.join(", pa ")}.${cuts}` });
        if (t.steps.length > 1) told = true;
      });
      f.push({ cut: true, upto: terms.length, done: true, answer: ans, say: `Ostaje zbir: ${terms.map((t, k) => `${k ? (t.minus ? " − " : " + ") : ""}${t.steps.at(-1)}`).join("")} = ${num(ans)}. Dok se čita sleva, <b>u svakom trenutku čeka samo jedan sabirak, poslednji</b>.` });
      return f;
    },
    draw(f, { tokens }) {
      const terms = termsOf(tokens), g = grid(tokens.length), Y = 70, m = [];
      if (f.cut) terms.forEach((t, k) => m.push(mark.cell("g" + k, g.x(t.from) - 4, Y - 8, g.x(t.to) + g.w + 8 - g.x(t.from), CH + 16, "", { state: f.done ? "found" : k === f.at ? "active" : "idle" })));
      m.push(...row(tokens, Y, (i) => {
        const t = f.cut && terms[f.at];
        return { state: f.read != null ? (i === f.read ? "active" : i === f.read + 1 ? "compare" : i < f.read ? "seen" : "dim") : t && i >= t.from && i <= t.to ? "active" : f.cut && !isNumber(tokens[i]) && !isStrong(tokens[i]) ? "compare" : "idle" };
      }));
      if (f.wrong != null) m.push(note("t", 170, `redom sleva nadesno: ${num(f.wrong)}, pogrešno`));
      if (f.read != null) m.push(mark.pointer("ask", g.x(f.read + 1) + g.w / 2, Y + CH + 8, "odlučuje", { state: "compare" }));
      if (f.upto) {
        const step = Math.min(84, 720 / terms.length), x = (W - (terms.length * step - 8)) / 2;
        m.push(label("vl", W / 2, 180, "vrednosti sabiraka"), ...terms.slice(0, f.upto).map((t, k) => { const v = `${t.minus ? "−" : "+"}${t.steps.at(-1)}`; return box("v" + k, x + k * step, 192, step - 8, v, f.done ? "found" : k === f.at ? "active" : "seen"); }));
      }
      if (f.done) m.push(answerText(290, f.answer));
      return m;
    },
  };

  // ---------- 1. podela ----------
  function treeOf(tokens, from = 0, to = tokens.length) {
    const part = tokens.slice(from, to), weak = part.findLastIndex((t) => t === "+" || t === "-"), at = from + (weak >= 0 ? weak : part.findLastIndex(isStrong));
    if (at < from) return { id: from, val: tokens[from], left: null, right: null, from, to, result: Number(tokens[from]) };
    const left = treeOf(tokens, from, at), right = treeOf(tokens, at + 1, to);
    return { id: at, val: tokens[at], left, right, from, to, result: calc(tokens[at], left.result, right.result) };
  }
  const TOP = 120, DY = 42, NODE = 34;
  const split = {
    id: "podela", tab: "1. Podela", name: "Podela po poslednjem", file: "split_last", technique: ["Divide and conquer", "Recursion"], title: "Pođi od operatora koji se računa poslednji", height: 460,
    time: "O(n²)", space: "O(n)",
    lead: "Umesto pitanja šta se računa prvo, pita se šta se računa <b>poslednje</b>. Taj operator deli izraz na levi i desni deo, a svaki deo je isti zadatak, samo kraći.",
    pro: "Pravilo prednosti stoji na jednom mestu, i vidi se stablo izraza", con: "Svaki deo se ponovo pretražuje, a dubina poziva raste sa brojem operatora",
    why: [["Prednost", "Direktan prevod definicije: lako se proveri da je tačno."], ["Mana", "Dugačak proizvod je kvadratno spor, a na dugačkom izrazu je rekurzija duboka koliko ima operatora."]],
    article: [
      ["Ideja", `
        <p>U ${code("14 - 3 * 5 / 2 + 8 / 3")} se na samom kraju izvrši plus. Sve levo od njega mora do tada da bude jedan broj, i sve desno takođe. To su dva manja izraza istog oblika, pa ih računa ista funkcija. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}, gde mesto podele određuje sam izraz.</p>`],
      ["Koji operator je poslednji", `
        <ul><li><b>Slabiji pre jačeg.</b> Ako postoji + ili −, poslednji je neki od njih, jer se * i / izvrše ranije.</li>
        <li><b>Među jednakima najdesniji.</b> Računa se sleva, pa najdesniji čeka sve ostale. Podela po levom bi ${code("10 - 4 - 3")} računala kao ${code("10 - (4 - 3)")}.</li></ul>
        <p>Obrnuto od očekivanog: jači operator se traži <b>kasnije</b>, jer je dublje u stablu.</p>`],
      ["Stablo izraza", `
        <p>Podele prave ${concept("binarno-stablo", "binarno stablo")}: operator je čvor, a delovi su mu deca. Na slici je svaki čvor tačno ispod svog znaka. Vrednost se računa ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}. Isto stablo stoji i iza <a href="../leetcode_0150_evaluate_rpn/index.html#rekurzija">obrnute poljske notacije iz zadatka 150</a>, samo je tamo već zapisano pravim redom.</p>`],
      ["Zašto je sporo", `
        <p>Kod izraza od samih množenja svaki poziv prvo uzalud traži + i − kroz ceo svoj deo, a onda odseče samo poslednji broj. Dužine su n, pa malo manje od n, i tako redom, ukupno oko n² / 4 pročitanih znakova kad su brojevi jednocifreni. Kod samih sabiranja se operator nađe odmah, i vreme je linearno.</p>`],
      ["Dubina", `
        <p>I kad vreme nije problem, svaki operator istog nivoa je jedan poziv u drugom. U 300.000 znakova staje 150.000 operatora. U probi na ovom računaru, sa stack-om od 8 MB, optimizovan program je to izdržao, a neoptimizovan je pao već na 60.000.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u najgorem slučaju. <b>Memorija, O(n)</b>, za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rposition")} traži zdesna i vraća mesto brojano sleva. Vidi ${concept("rposition", "rposition")}.</li>
        <li>${code("or_else")} drugu pretragu pokreće samo ako prva ništa ne nađe.</li>
        <li>Delovi su ${concept("isecak", "isečci")} istog teksta, pa se ništa ne kopira.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], shown = {}, root = treeOf(tokens);
      let toldOp = false, toldStrong = false, toldLeaf = false;
      const snap = (o) => f.push({ shown: { ...shown }, ...o });
      snap({ from: 0, to: tokens.length, hl: ["value(s.as_bytes()) as i32"], say: "Prvi poziv dobija ceo izraz. Pita se: koja operacija će se izvršiti poslednja?" });
      const walk = (n) => {
        if (!n.left) {
          shown[n.id] = num(n.result);
          snap({ from: n.from, to: n.to, at: n.id, hl: ["digits.fold(0, |number, c| number * 10"], say: toldLeaf ? `Broj ${n.val}.` : `U delu nema operatora, pa je to broj ${n.val}. Ovde se podela zaustavlja.` });
          toldLeaf = true;
          return;
        }
        shown[n.id] = show(n.val);
        const strong = isStrong(n.val), part = code(text(tokens.slice(n.from, n.to)));
        snap({ from: n.from, to: n.to, at: n.id, hl: ["if let Some(at) = last(b'+', b'-').or_else(|| last(b'*', b'/')) {"], say: strong ? (toldStrong ? `U ${part} je poslednji ${code(show(n.val))}.` : `U ${part} nema + ni −. Tek tada se gledaju jači operatori, i opet najdesniji: ${code(show(n.val))}. Zato je on u stablu niže.`) : toldOp ? `U ${part} je najdesniji među + i − znak ${code(show(n.val))}.` : `Među + i − najdesniji je ${code(show(n.val))}. On se izvršava poslednji, jer mu treba gotova i leva i desna strana. Prvo se računa leva.` });
        if (strong) toldStrong = true; else toldOp = true;
        walk(n.left); walk(n.right);
        shown[n.id] = num(n.result);
        const [a, b] = [n.left.result, n.right.result];
        snap({ from: n.from, to: n.to, at: n.id, back: true, hl: [{ "+": "b'+' => left + right,", "-": "b'-' => left - right,", "*": "b'*' => left * right,", "/": "_ => left / right," }[n.val]], say: `Obe strane su poznate: ${code(`${num(a)} ${show(n.val)} ${num(b)}`)} = ${num(n.result)}${n.val === "/" && n.result * b !== a ? ", uz odbačen ostatak" : ""}.` });
      };
      walk(root);
      snap({ from: 0, to: tokens.length, done: true, answer: root.result, hl: ["value(s.as_bytes()) as i32"], say: `Koren stabla je vrednost celog izraza: ${num(root.result)}. Što je operator jači, to je dublje, i zato je izračunat ranije.` });
      return f;
    },
    draw(f, { tokens }) {
      const g = grid(tokens.length), root = treeOf(tokens);
      const m = row(tokens, 24, (i) => ({ state: f.done ? "dim" : i === f.at && !isNumber(tokens[i]) ? "active" : i >= f.from && i < f.to ? "compare" : "dim" }));
      const marks = tree.marks(root, { y: TOP, dy: DY, dx: g.step, width: 740, size: NODE, look: (n) => { const t = f.shown[n.id] ?? ""; return { size: fit(t || "0", NODE - 2, 16), state: f.done ? (n === root ? "found" : "seen") : n.id === f.at ? (f.back || !n.left ? "found" : "active") : t && t !== show(n.val) ? "seen" : n.left ? "idle" : "seen" }; } });
      for (const n of marks) { const id = n.key.slice(1); if (!(id in f.shown)) continue; m.push(n.type === "cell" ? { ...n, text: f.shown[id] } : n); }
      if (f.done) m.push(answerText(446, f.answer));
      return m;
    },
  };

  // ---------- 2. dva steka ----------
  const twoStacks = {
    id: "dva_steka", tab: "2. Dva steka", name: "Dva steka", file: "two_stacks", technique: [], title: "Operator čeka dok se ne pojavi slabiji ili jednak", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi idu na jedan stek, operatori na drugi. Kad stigne nov operator, izvrši se sve što je jače ili jednako, a on sam stane na red da čeka desnu stranu.",
    pro: "Opšti postupak: zagrade, još jačih operatora i funkcije ulaze bez promene ideje", con: "Za samo dva nivoa jačine nosi više posla nego što treba",
    why: [["Prednost", "Ovo je rešenje koje treba znati kad izraz ima više od četiri operacije."], ["Mana", "Svaki broj i operator prolaze kroz stek, pa je u merenju sporije od izabranog."]],
    article: [
      ["Ideja", `
        <p>Operator ne može da se izvrši čim se pročita, jer mu desna strana još nije poznata, a i kad bude, možda pripada jačem operatoru iza nje. Zato čeka. <b>Novi operator je signal:</b> ako je slabiji ili jednak onom koji čeka, taj stariji više nema šta da čeka i računa se odmah.</p>
        <p>Postupak je smislio Edsger Dajkstra, i zove se <i>shunting yard</i>, ranžirna stanica: operatori skrenu na sporedni kolosek i puste brojeve da prođu.</p>`],
      ["Zašto i jednak", `
        <p>Kod ${code("10 - 4 - 3")} drugi minus nalazi prvi na steku. Jednaki su, a računa se sleva, pa prvi mora odmah: 6, pa 3. Da se čekalo na strogo slabiji, izvršili bi se obrnuto i izašlo bi 10 − (4 − 3) = 9. Samo kod stepenovanja, koje ide zdesna, uslov je strogo veći.</p>`],
      ["Veza sa obrnutom poljskom notacijom", `
        <p>Ako se umesto računanja operator samo <b>ispiše</b> kad dođe na red, a brojevi ispisuju odmah, dobije se isti izraz u ${concept("obrnuta-poljska-notacija", "obrnutoj poljskoj notaciji")}. Njega računa <a href="../leetcode_0150_evaluate_rpn/index.html#stek">zadatak 150</a>. Ovde su oba koraka spojena, pa se međuzapis ne pravi. Kad se ista formula računa mnogo puta, za različite vrednosti, baš taj zapis vredi sačuvati.</p>`],
      ["Koliko su stekovi visoki", `
        <p>Operator staje samo na <b>slabiji</b> od sebe, jer sve ostalo pre toga izbaci. Jačina zato od dna ka vrhu strogo raste, a nivoa su dva. Na steku su najviše dva operatora, i najviše tri broja. Memorija je O(1), bez obzira na dužinu. Sa zagradama to prestaje da važi: svaka otvorena zagrada počinje nov takav niz.</p>`],
      ["Složenost", `<p><b>Vreme, O(n):</b> svaki operator jednom stane na stek i jednom siđe. <b>Memorija, O(1)</b>, iz razloga iznad.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Desni broj izlazi prvi</b>, jer je stavljen kasnije. Kod * i + se greška ne primeti.</li>
        <li><b>Ono što ostane na steku</b> posle poslednjeg broja mora da se izvrši. Bez toga ${code("3+2*2")} vrati 3.</li>
        <li>${code("operators.last().is_some_and(ready)")} je netačno i za prazan stek, pa posebna provera ne treba. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>${code("ready")} pamti samo ${code("operator")}, a ne i stek, pa petlja sme da menja stek.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], numbers = [], ops = [], said = new Set();
      const snap = (i, o) => f.push({ i, numbers: numbers.map((x) => [...x]), ops: ops.map((x) => [...x]), ...o });
      const once = (k, long, short) => (said.has(k) ? short : (said.add(k), long));
      const rank = (t) => (isStrong(t) ? 2 : 1);
      const apply = (i, why, hl) => {
        const [op] = ops.pop(), [b] = numbers.pop(), [a, key] = numbers.pop(), v = calc(op, a, b);
        numbers.push([v, key]);
        snap(i, { fresh: true, formula: `${num(a)} ${show(op)} ${num(b)} = ${num(v)}`, hl, say: `${why} ${code(`${num(a)} ${show(op)} ${num(b)}`)} = ${num(v)}${op === "/" && v * b !== a ? ", ostatak se odbacuje" : ""}.` });
      };
      snap(-1, { hl: ["let (mut numbers, mut operators) = (Vec::new(), Vec::new());"], say: "Oba steka su prazna. Brojevi čekaju operaciju, a operatori desnu stranu." });
      tokens.forEach((t, i) => {
        if (isNumber(t)) { numbers.push([Number(t), i]); snap(i, { top: "n", hl: [HL_DIGIT], say: once("n", `Broj ${t} ide na stek brojeva. U programu se to desi čim naiđe operator iza njega, jer se tek tada zna da je broj gotov.`, `Broj ${t} na stek.`) }); return; }
        while (ops.length && rank(ops.at(-1)[0]) >= rank(t)) {
          const top = ops.at(-1)[0];
          apply(i, rank(top) > rank(t) ? once("gt", `Stiže ${code(show(t))}, a na vrhu čeka jači ${code(show(top))}. On više nema šta da čeka, pa se računa:`, `${code(show(top))} je jači od ${code(show(t))}:`) : once("eq", `Stiže ${code(show(t))}, a na vrhu je ${code(show(top))}, <b>iste jačine</b>. Računa se sleva, pa raniji ide prvi:`, `${code(show(top))} je iste jačine, a raniji:`), ["let ready = |&top: &u8| rank(top) >= rank(operator);", "while operators.last().is_some_and(ready) {"]);
        }
        const under = ops.at(-1)?.[0];
        ops.push([t, i]);
        snap(i, { top: "o", hl: ["operators.push(operator);"], say: under ? once("on", `${code(show(t))} je jači od ${code(show(under))} na vrhu, pa staje iznad njega. Onaj ispod mora da sačeka: njegova desna strana nije gotova.`, `${code(show(t))} je jači, pa staje iznad ${code(show(under))}.`) : once("empty", `Stek operatora je prazan, pa ${code(show(t))} staje i čeka desnu stranu.`, `${code(show(t))} staje na prazan stek.`) });
      });
      while (ops.length) apply(tokens.length, once("end", "Tekst je pročitan, pa niko više ne može da se umeša. Izvršava se ono što je ostalo, od vrha:", "Zatim:"), ["while !operators.is_empty() {"]);
      const ans = numbers[0][0];
      snap(tokens.length, { done: true, answer: ans, hl: ["numbers[0] as i32"], say: `Na steku je ostao jedan broj, ${num(ans)}. Na steku operatora nikad nisu bila više od dva: iznad slabijeg staje samo jači, a jačine su dve.` });
      return f;
    },
    draw(f, { tokens }) {
      const m = row(tokens, 30, (i) => ({ state: f.done || i < f.i ? "dim" : i === f.i ? "active" : "idle" }));
      m.push(label("nl", 230, 122, "brojevi, vrh je desno"), label("ol", 560, 122, "operatori, vrh je desno"));
      f.numbers.forEach(([v, key], k) => m.push(box("n" + key, 116 + k * 78, 134, 70, num(v), f.done || (f.fresh && k === f.numbers.length - 1) ? "found" : f.top === "n" && k === f.numbers.length - 1 ? "active" : "seen", 40)));
      f.ops.forEach(([t, key], k) => m.push(box("o" + key, 506 + k * 58, 134, 50, show(t), f.top === "o" && k === f.ops.length - 1 ? "active" : "compare", 40)));
      if (!f.numbers.length) m.push(label("ne", 230, 160, "prazan", { size: 15 }));
      if (!f.ops.length) m.push(label("oe", 560, 160, "prazan", { size: 15 }));
      if (f.formula) m.push(note("formula", 225, f.formula));
      if (f.done) m.push(answerText(290, f.answer));
      return m;
    },
  };
  const HL_DIGIT = "number = number * 10 + i64::from(byte - b'0')";

  // ---------- 3. poslednji sabirak ----------
  const lastTerm = {
    id: "poslednji", tab: "3. Poslednji sabirak", name: "Poslednji sabirak", file: "last_term", best: true, technique: [], title: "Čeka samo ono što još može da se promeni", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Svi sabirci osim poslednjeg su završeni, pa su već u zbiru. Poslednji čeka po strani: * i / menjaju njega, a + i − ga pošalju u zbir i počnu nov.",
    pro: "Četiri promenljive, bez ikakve zbirke, i u merenju najbrže za sve dužine i rasporede", con: "Vezano za tačno dva nivoa jačine i izraz bez zagrada",
    why: [["Zašto je izabrano", "Jedan prolaz, bez dodatne memorije, a najbrže je i na najkraćem i na najdužem ulazu."], ["Kada ne", "Čim se doda zagrada ili stepenovanje, pravilo više ne staje u četiri promenljive."]],
    article: [
      ["Ideja", `
        <p>Zapažanje iz scene „Zadatak“: kad iza broja stoji + ili −, sabirak pre tog znaka je konačan. Zato se izraz u svakom trenutku može sažeti na <b>zbir + poslednji sabirak</b>, i samo drugi deo još može da se promeni.</p>
        <p>Dva steka iz prethodnog rešenja imaju najviše dva operatora i tri broja. Ovde su to iste vrednosti, samo svaka u svojoj promenljivoj.</p>`],
      ["Operator se primenjuje sa zakašnjenjem", `
        <p>Kad naiđe operator, broj ispred njega je pročitan do kraja. Tada se primenjuje operator <b>ispred tog broja</b>, zapamćen u ${code("before")}, a novi se samo zapamti. Najčešća greška je primeniti upravo pročitani: njegova desna strana još ne postoji.</p>
        <p>Prvi broj nema operator ispred sebe, pa se računa kao da je plus.</p>`],
      ["Minus pripada sabirku", `
        <p>Kod minusa se u ${code("last")} upiše negativan broj. Posle toga se sve samo sabira. Množenje ne smeta: −3 · 5 = −(3 · 5). Kod deljenja je to tačno <b>samo zato što se odseca ka nuli</b>: −15 / 2 = −7 = −(15 / 2). Sa zaokruživanjem naniže bi izašlo −8, i zbir bi bio za jedan manji. U Rustu operator ${code("/")} odseca, a naniže ide ${concept("div-euclid", "div_euclid")} za pozitivan delilac.</p>`],
      ["Dodati plus na kraju", `
        <p>Broj obrađuje operator koji dolazi iza njega, a iza poslednjeg broja nema ničega. Umesto da se obrada prepiše još jednom posle petlje, na kraj se dopiše zamišljeni plus. On završi poslednji broj, a sam se nikad ne primeni. Na slici je to poslednje, bledo polje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n):</b> jedan prolaz, i po jedna operacija za svaki broj. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("s.bytes().chain([b'+'])")} nadoveže još jedan bajt, bez kopiranja teksta. Vidi ${concept("chain", "chain")}.</li>
        <li>${code("(sum, last) = (sum + last, number)")} prvo izračuna desnu stranu, pa tek onda upiše obe vrednosti. U dva odvojena reda je redosled bitan.</li>
        <li>Poslednja grana, ${code("operator =>")}, hvata sve što nije cifra ni razmak i daje mu ime. Vidi ${concept("match", "match")}.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], said = new Set(), n = tokens.length;
      let sum = 0, last = 0, number = 0, before = "+", from = 0;
      const snap = (i, o) => f.push({ i, sum, last, number, before, from, ...o });
      const once = (k, long, short) => (said.has(k) ? short : (said.add(k), long));
      snap(-1, { hl: ["let (mut sum, mut last, mut number) = (0_i64, 0_i64, 0_i64);", "let mut before = b'+';"], say: "Završen zbir i poslednji sabirak su nula, a ispred prvog broja se zamišlja plus. Na kraj teksta je dopisan još jedan plus, bledo polje desno." });
      [...tokens, "+"].forEach((t, i) => {
        if (isNumber(t)) { number = Number(t); snap(i, { hot: "number", hl: [HL_DIGIT], say: once("n", `Pročitan je broj ${t}. Ispred njega je ${code(show(before))}, ali se ne primenjuje dok se broj ne završi.`, `Broj ${t}, a ispred njega ${code(show(before))}.`) }); return; }
        const was = last, used = before, closed = sum;
        let text;
        if (isStrong(used)) {
          last = calc(used, last, number);
          const cut = used === "/" && last * number !== was;
          text = `Primenjuje se ${code(show(used))} na poslednji sabirak: ${code(`${num(was)} ${show(used)} ${number}`)} = ${num(last)}. ${cut && was < 0 ? once("cut", "<b>Odseca se ka nuli</b>; zaokruživanje naniže bi dalo za jedan manje.", "Odseca se ka nuli.") : once("same", "Završen zbir se ne dira.", "")}`;
        } else {
          sum += last; last = used === "-" ? -number : number; from = i - 1;
          text = i === 1 ? `Ispred prvog broja je zamišljeni plus, pa ${number} postaje poslednji sabirak. U zbir još ne ulazi.` : `Ispred broja je bio ${code(show(used))}, dakle počeo je <b>nov sabirak</b>. Prethodni, ${num(was)}, je sigurno gotov i ide u zbir: ${num(closed)} + ${was < 0 ? `(${num(was)})` : num(was)} = ${num(sum)}. Sada čeka ${num(last)}.`;
        }
        before = t; number = 0;
        snap(i, { hot: isStrong(used) ? "last" : "sum", hl: [{ "+": "b'+' => (sum, last) = (sum + last, number),", "-": "b'-' => (sum, last) = (sum + last, -number),", "*": "b'*' => last *= number,", "/": "_ => last /= number," }[used], "(before, number) = (operator, 0);"], say: `${i === n ? "Dopisani plus završava poslednji broj. " : ""}${text}${i < n ? ` ${isStrong(t) ? `Zapamćen je ${code(show(t))}, pa sabirak još nije gotov.` : `Zapamćen je ${code(show(t))}.`}` : ""}` });
      });
      sum += last;
      f.push({ i: n + 1, sum: sum - last, last, number: 0, before, from, done: true, answer: sum, hl: ["(sum + last) as i32"], say: `Kraj: završenom zbiru se doda i poslednji sabirak, ${code(`${num(sum - last)} + ${last < 0 ? `(${num(last)})` : num(last)}`)} = ${num(sum)}. Dopisani plus je zapamćen, ali nikad primenjen.` });
      return f;
    },
    draw(f, { tokens }) {
      const n = tokens.length, all = [...tokens, "+"];
      const m = row(all, 34, (i) => ({ state: f.done ? "dim" : i === f.i ? "active" : i === n ? "ghost" : i > f.i ? "idle" : i < f.from ? "dim" : "seen" }));
      const w = 130, x = (k) => 102 + k * 142;
      [["sum", "završen zbir", num(f.sum)], ["last", "poslednji sabirak", num(f.last)], ["before", "operator", show(f.before)], ["number", "broj", num(f.number)]].forEach(([id, name, v], k) => m.push(
        label("l" + id, x(k) + w / 2, 128, name),
        box(id, x(k), 140, w, v, f.done ? (k < 2 ? "found" : "dim") : f.hot === id || (f.hot === "sum" && id === "last") ? "active" : id === "last" ? "compare" : "seen", 44)));
      if (!f.done) m.push(note("now", 225, `do sada: ${num(f.sum)} + ${f.last < 0 ? `(${num(f.last)})` : num(f.last)}`)); else m.push(answerText(270, f.answer));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 227, title: "Basic Calculator II", difficulty: "Srednje", url: "https://leetcode.com/problems/basic-calculator-ii/",
    meta: {
      date: "2026-12-20",
      card: "izraz-iz-teksta",
      summary: "Vrednost izraza zadatog tekstom, sa četiri operacije i prednošću množenja i deljenja.",
      topics: ["Math", "Stack", "Strings"],
      techniques: ["Divide and conquer", "Recursion"],
      structures: ["Stack", "String", "Vec"],
      rust: ["as_bytes", "chain", "fold", "i64::from", "Slice", "is_some_and and is_none_or", "match", "matches!", "push and pop", "rposition"],
    },
    input: {
      fields: [{ id: "s", label: "izraz", size: 30 }],
      presets: [
        { label: "Sabirak usred izraza", values: { s: "14 - 3 * 5 / 2 + 8 / 3" } },
        { label: "LeetCode 1", values: { s: "3+2*2" } },
        { label: "LeetCode 2", values: { s: " 3/2 " } },
        { label: "LeetCode 3", values: { s: " 3+5 / 2 " } },
        { label: "Redosled oduzimanja", values: { s: "10 - 4 - 3" } },
        { label: "Samo * i /", values: { s: "100 / 10 / 5 * 7" } },
        { label: "Negativan rezultat", values: { s: "1 - 7 / 2 * 3" } },
        { label: "Jedan broj", values: { s: "42" } },
      ],
      parse: (v) => ({ tokens: tokenize(v.s) }),
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        for (;;) {
          const tokens = [String(r(100))];
          for (let k = r(8); k > 0; k--) { const op = "+-*/"[r(4)]; tokens.push(op, String(op === "/" ? 1 + r(12) : r(r(2) ? 12 : 300))); }
          if (small(tokens)) return { tokens };
        }
      },
      /** Nezavisno od scena: prvi jači operator se zameni rezultatom dok ih ima, pa tako i slabiji. */
      valid({ tokens }, ans) {
        const a = tokens.map((t) => (isNumber(t) ? Number(t) : t));
        for (const level of [["*", "/"], ["+", "-"]]) for (let i; (i = a.findIndex((t) => level.includes(t))) > 0;) {
          const [l, op, r] = a.slice(i - 1, i + 2);
          a.splice(i - 1, 3, op === "*" ? l * r : op === "/" ? (l - (l % r)) / r : op === "+" ? l + r : l - r);
        }
        return a.length === 1 && a[0] === ans;
      },
    },
    scenes: [task, split, twoStacks, lastTerm],
    compare: {
      nLabel: "broj znakova u tekstu",
      race: [10, 100, 1000, 10000],
      layouts: [["mixed", "sve četiri operacije"], ["sums", "samo + i −"], ["products", "samo * i /"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji izraz. Pravljenje ulaza i oslobađanje memorije se ne mere. Najduži tekst ima 300.000 znakova, koliko zadatak dozvoljava; podela je merena samo do 10.000.",
      verdictTitle: "Izabrano: poslednji sabirak",
      verdict(bench, fmt) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return fmt(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${fmt(Math.round(v))} ns` : v < 1e6 ? `${fmt(Math.round(v / 100) / 10)} µs` : `${fmt(Math.round(v / 1e5) / 10)} ms`);
        const N = 300000, big = { mixed: at("mixed", N), sums: at("sums", N), products: at("products", N) }, tiny = at("mixed", 10), slow = at("products", 10000), fast = at("sums", 10000);
        const names = { split_last: "podela", two_stacks: "dva steka" }, kinds = { mixed: "sve četiri operacije", sums: "samo + i −", products: "samo * i /" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] != null && b[k] < b.last_term * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${fmt(b.n)}: ${t(b[k])} prema ${t(b.last_term)}`)));
        return `<p>Jedan prolaz i četiri promenljive. Najduži dozvoljen tekst, 300.000 znakova, izračuna za ${t(Math.min(...Object.values(big).map((b) => b.last_term)))} do ${t(Math.max(...Object.values(big).map((b) => b.last_term)))}.</p>
        <ul><li><b>Zašto ne dva steka:</b> ista složenost, ali svaki broj i operator idu preko memorije. Za najduži izmešan tekst traju ${x(big.mixed.two_stacks, big.mixed.last_term)} puta duže, a za tekst od deset znakova ${x(tiny.two_stacks, tiny.last_term)} puta, jer tada preteže zauzimanje memorije za oba steka.</li>
        <li><b>Zašto ne podela:</b> sporija je i kad je linearna: za 10.000 znakova samo sa + i − je odnos ${x(fast.split_last, fast.last_term)}. Za isto toliko samih množenja i deljenja traje ${t(slow.split_last)}, ${x(slow.split_last, slow.last_term)} puta duže. Uz to je rekurzija duboka koliko ima operatora, pa najduži tekst u neoptimizovanom programu prepuni stack.</li>
        <li><b>Gde izabrano gubi</b> (za više od 5 %): ${loses.length ? `${loses.join("; ")}.` : "nigde u ovom merenju."}</li></ul>`;
      },
      article: [
        ["Isto pitanje sa tri strane", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>odgovor daje</th></tr></thead><tbody>
          <tr><td>podela</td><td>šta se računa poslednje?</td><td>najdesniji među najslabijima</td></tr>
          <tr><td>dva steka</td><td>sme li operator sa vrha sada?</td><td>jačina operatora koji upravo stiže</td></tr>
          <tr><td>poslednji sabirak</td><td>može li ovaj sabirak još da se promeni?</td><td>ne, čim iza njega stoji + ili −</td></tr></tbody></table>`],
        ["Kada dva steka ipak", `
          <p>Izabrano je najbolje za tačno ovaj zadatak, ali se loše širi. Za zagrade bi sve četiri promenljive morale na stek, a za stepenovanje bi trebao još jedan „poslednji“ nivo. Dva steka u oba slučaja dobiju samo nov red u tabeli jačina ili jednu granu više. Zato kalkulatori i programi sa formulama koriste njih ili ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")}. Gotov oblik, sa zagradama, imenima i porukom o grešci, je na kartici <code>izraz-iz-teksta</code>.</p>`],
        ["Dve stepenice istog problema", `
          <p>U <a href="../leetcode_0224_basic_calculator/index.html#znakovi">zadatku 224</a> su zagrade, a operatori su iste jačine: pamti se znak oko zagrade, pa memorija zavisi od dubine. Ovde je dubina stalna, jer nivoa jačine ima samo dva, pa su dovoljne promenljive. Treća stepenica, zagrade i prednost zajedno, traži oba: vrednost zagrade mora da se izračuna, a ne samo otvori.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek sabiraka.</b> Najpoznatije rešenje: svaki sabirak ide na stek sa svojim znakom, * i / menjaju vrh, a na kraju se stek sabere. Menja se samo vrh, pa sve ispod njega može odmah da se sabere, i ostane izabrano rešenje. Stek pritom naraste do broja sabiraka, O(n).</li>
          <li><b>Dva prolaza.</b> Prvo se izvrše sve * i /, pa se sabere ono što ostane. Ista ideja, sa pomoćnim nizom.</li>
          <li><b>Poseban prevod u obrnutu poljsku notaciju.</b> Dva steka rade isti posao bez međuzapisa.</li></ul>`],
      ],
    },
  });
})();
