// Evaluate Reverse Polish Notation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const OPS = ["+", "-", "*", "/"], MAX_TOKENS = 15, LIMIT = 2 ** 31;
  const isOp = (t) => OPS.includes(t);
  const calc = (op, a, b) => (op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : Math.trunc(a / b));
  const sign = (op) => ({ "+": "+", "-": "−", "*": "·", "/": "/" })[op];
  const num = (v) => (v < 0 ? `−${-v}` : String(v));
  const show = (t) => (isOp(t) ? sign(t) : num(Number(t)));

  /**
   * Za svaki znak: početak podizraza koji se na njemu završava, vrednost, običan zapis,
   * i za operator granice levog i desnog operanda. Stablo izraza ima čvor po znaku.
   */
  function analyse(tokens) {
    const stack = [], info = [];
    tokens.forEach((t, i) => {
      if (!isOp(t)) { const v = Number(t); info[i] = { start: i, value: v, infix: v < 0 ? `(${num(v)})` : num(v), node: { id: i, val: show(t), left: null, right: null } }; }
      else {
        const r = stack.pop(), l = stack.pop(), value = calc(t, l.value, r.value);
        info[i] = { start: l.start, value, left: [l.start, r.start - 1], right: [r.start, i - 1], infix: `(${l.infix} ${sign(t)} ${r.infix})`, node: { id: i, val: sign(t), left: l.node, right: r.node } };
      }
      stack.push(info[i]);
    });
    return info;
  }
  const outer = (s) => (s.startsWith("(") && s.endsWith(")") && analyseDepth(s) ? s.slice(1, -1) : s);
  /** Da li prva zagrada zatvara tek na kraju, pa sme da se skine. */
  function analyseDepth(s) { let d = 0; for (let i = 0; i < s.length; i++) { d += s[i] === "(" ? 1 : s[i] === ")" ? -1 : 0; if (d === 0 && i < s.length - 1) return false; } return true; }

  // ---------- zajedničko crtanje ----------
  const CW = 44, STEP = 48;
  const tx = (i, n) => (W - (n * STEP - (STEP - CW))) / 2 + i * STEP;
  /** Red znakova izraza; `look(i)` vraća stanje i natpis ispod. */
  const tokenRow = (tokens, y, look) => tokens.map((t, i) => mark.cell("t" + i, tx(i, tokens.length), y, CW, 40, show(t), { size: show(t).length > 3 ? 13 : 18, ...look(i) }));
  const caption = (key, y, text, cls = "label", size = 15) => mark.text(key, W / 2, y, text, { anchor: "middle", cls, size });
  /** Stek brojeva; ključ broja je redni broj znaka koji ga je ostavio. */
  function stackRow(items, y, look, slots) {
    const w = 64, step = 70, left = (W - slots * step + (step - w)) / 2;
    const m = [mark.text("sl", W / 2, y - 12, "stek, vrh je desno", { anchor: "middle", cls: "label", size: 14 })];
    items.forEach(([key, v], k) => m.push(mark.cell("k" + key, left + k * step, y, w, 40, num(v), { size: num(v).length > 7 ? 11 : num(v).length > 4 ? 14 : 18, ...look(k) })));
    if (!items.length) m.push(mark.text("se", W / 2, y + 26, "prazan", { anchor: "middle", cls: "label", size: 15 }));
    return m;
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Operator iza operanada", height: 250,
    lead: "Dat je izraz kao niz znakova u obrnutoj poljskoj notaciji: svaki operator stoji iza svoja dva operanda. Treba izračunati njegovu vrednost; deljenje odseca ka nuli.",
    frames({ tokens }) {
      const info = analyse(tokens), f = [], n = tokens.length, ops = tokens.map((t, i) => i).filter((i) => isOp(tokens[i]));
      f.push({ hl: [], say: ops.length ? `Ovo je ${concept("obrnuta-poljska-notacija", "obrnuta poljska notacija")}: nema zagrada, a redosled računanja je zapisan samim redosledom znakova. Svaki operator deluje na dva izraza tik ispred sebe.` : "Izraz je samo jedan broj, i on je ujedno i vrednost." });
      let first = true;
      for (const i of ops) {
        const x = info[i], l = info[x.left[1]], r = info[i - 1];
        f.push({ op: i, hl: [], say: `${first ? `Operator ${code(sign(tokens[i]))} na mestu ${i} uzima dva izraza neposredno ispred sebe. Desni (D) je ono što se završava tik ispred njega, a levi (L) ono pre toga. ` : ""}${code(`${l.infix} ${sign(tokens[i])} ${r.infix}`)} = ${num(x.value)}.${tokens[i] === "/" && x.value * r.value !== l.value ? ` Deljenje odseca ka nuli, pa se ostatak odbacuje.` : ""}${tokens[i] === "-" && first ? " Kod oduzimanja je redosled bitan: levi je onaj koji je napisan ranije." : ""}` });
        first = false;
      }
      const last = info[n - 1];
      f.push({ done: true, answer: last.value, hl: [], say: `U običnom zapisu, sa svim zagradama: ${code(outer(last.infix))}. Vrednost je ${num(last.value)}.` });
      return f;
    },
    draw(f, { tokens }) {
      const info = analyse(tokens), x = f.op != null ? info[f.op] : null, n = tokens.length;
      const inside = (span, i) => span && i >= span[0] && i <= span[1];
      const m = tokenRow(tokens, 70, (i) => ({ sub: String(i), state: f.done ? "found" : i === f.op ? "active" : inside(x?.left, i) ? "compare" : inside(x?.right, i) ? "seen" : x && i < x.start ? "dim" : "idle" }));
      if (x) {
        const mid = (s) => (tx(s[0], n) + tx(s[1], n) + CW) / 2;
        m.push(mark.text("L", mid(x.left), 56, "L", { anchor: "middle", cls: "strong", size: 15 }), mark.text("D", mid(x.right), 56, "D", { anchor: "middle", cls: "strong", size: 15 }));
        m.push(caption("formula", 160, `${num(info[x.left[1]].value)}  ${sign(tokens[f.op])}  ${num(info[f.op - 1].value)}  =  ${num(x.value)}`, "strong", 18));
      }
      const whole = outer(info[n - 1].infix);
      if (f.done) m.push(caption("formula", 160, `vrednost: ${num(info[n - 1].value)}`, "strong", 18));
      if (f.done && whole.length <= 36) m.push(caption("infix", 195, whole, "label", 15));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Izraz je zadat kao niz znakova (${code('["2", "1", "+", "3", "*"]')}). Svaki znak je ceo broj ili jedan od operatora ${code("+ - * /")}. Treba vratiti vrednost izraza.</p>
        <p>U ${concept("obrnuta-poljska-notacija", "obrnutoj poljskoj notaciji")} operator stoji <b>iza</b> svojih operanada: ${code("2 1 + 3 *")} je ${code("(2 + 1) * 3")}. Zagrade nisu potrebne, jer redosled znakova već kaže šta se računa prvo.</p>`],
      ["Kako se čita", `
        <p>Operator deluje na dva izraza tik ispred sebe. Desni operand je izraz koji se završava neposredno pre operatora; levi je onaj koji se završava neposredno pre desnog. Oba mogu da budu i sama složena: u ${code("4 13 5 / +")} desni operand znaka ${code("+")} je ${code("13 5 /")}.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled operanada.</b> ${code("5 2 -")} je 3, a ne −3. Kod ${code("+")} i ${code("*")} se greška ne vidi.</li>
        <li><b>Negativni brojevi.</b> ${code("-11")} je broj, a ${code("-")} operator. Ne sme se gledati samo prvi znak.</li>
        <li><b>Deljenje.</b> Odseca ka nuli: ${code("6 / -132")} je 0, a ${code("-7 / 2")} je −3, ne −4.</li>
        <li><b>Jedan broj.</b> Izraz bez ijednog operatora je dozvoljen.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Znakova je od 1 do 10.000.</li><li>Broj je od −200 do 200.</li>
        <li>Izraz je ispravan: operatoru uvek prethode dva izraza, i na kraju ostaje jedan.</li>
        <li>Nema deljenja nulom, a svi međurezultati i rezultat staju u ${code("i32")}.</li></ul>
        <p>Ograničenja su napisana po sećanju i nisu proverena na LeetCode-u.</p>`],
      ["Izraz kao stablo", `
        <p>Svaki izraz je ${concept("binarno-stablo", "binarno stablo")}: operator je čvor, a operandi deca. Ovaj zapis je obilazak tog stabla redom levo, desno, čvor, kao u <a href="../leetcode_0145_postorder_traversal/index.html">zadatku 145</a>. Zato je vrednost čvora poznata tek kad su obe dece gotova, i zato drugo rešenje može da čita izraz od kraja, od korena.</p>`],
    ],
  };

  // ---------- 1. stek ----------
  const HL_OP = { "+": '"+" => apply(&mut stack, |a, b| a + b),', "-": '"-" => apply(&mut stack, |a, b| a - b),', "*": '"*" => apply(&mut stack, |a, b| a * b),', "/": '"/" => apply(&mut stack, |a, b| a / b),' };
  const stacked = {
    id: "stek", tab: "1. Stek", name: "Stek brojeva", file: "stack", title: "Broj na stek, operator sa steka", height: 290, best: true, technique: [],
    time: "O(n)", space: "O(n)",
    lead: "Čita se sleva nadesno. Broj ide na stek; operator skida dva broja, računa, i vraća rezultat. Na kraju na steku ostaje jedan broj.",
    pro: "Jedan prolaz, bez rekurzije, ne zavisi od oblika izraza", con: "Stek može da naraste do polovine izraza",
    why: [["Prednost", "Najbrže za svaki izraz od stotinak znakova naviše, i ne može da prepuni stack programa."], ["Mana", "Za izraz od tri znaka je sporije od rekurzije, jer zauzima memoriju za stek."]],
    frames({ tokens }) {
      const f = [], stack = [], info = analyse(tokens);
      const snap = (o) => f.push({ stack: stack.map((s) => [...s]), ...o });
      snap({ read: -1, hl: ["let mut stack: Vec<i32> = Vec::with_capacity(tokens.len() / 2 + 1);"], say: `Stek je prazan. Unapred se zauzme mesto za ${Math.floor(tokens.length / 2) + 1}: brojeva ima najviše za jedan više od operatora, pa se stek nikad ne mora povećavati.` });
      let nums = 0, opsSeen = 0;
      tokens.forEach((t, i) => {
        if (!isOp(t)) {
          stack.push([i, Number(t)]);
          snap({ read: i, top: "active", hl: ["number => number.parse().expect(\"ceo broj\"),", "stack.push(value);"], say: nums++ === 0 ? `${code(t)} nije operator, pa je broj. ${code("parse")} ga prevede iz teksta, i on ide na vrh steka. ${Number(t) < 0 ? "Znak minus uz cifre ga ne čini operatorom: poredi se ceo znak, a ne prvo slovo." : ""}` : `${code(t)} je broj${Number(t) < 0 && t.length > 1 ? ", i to negativan, a ne operator" : ""}: na stek.` });
          return;
        }
        const [rk, r] = stack.at(-1), [lk, l] = stack.at(-2), v = info[i].value;
        snap({ read: i, take: [lk, rk], hl: [HL_OP[t], "let right = stack.pop().expect(\"operator bez desnog broja\");", "let left = stack.pop().expect(\"operator bez levog broja\");"], formula: `${num(l)} ${sign(t)} ${num(r)}`, say: opsSeen === 0 ? `${code(t)} je operator. Skida dva broja: prvo izlazi ${num(r)}, i to je <b>desni</b> operand, jer je napisan kasnije; zatim ${num(l)}, levi.` : `${code(t)}: desni ${num(r)}, levi ${num(l)}.` });
        stack.pop(); stack.pop(); stack.push([i, v]);
        snap({ read: i, top: "found", hl: ["op(left, right)", "stack.push(value);"], formula: `${num(l)} ${sign(t)} ${num(r)} = ${num(v)}`, say: `${num(l)} ${sign(t)} ${num(r)} = ${num(v)}${t === "/" && v * r !== l ? ", jer deljenje odseca ka nuli" : ""}. Rezultat ide na stek, gde zamenjuje ceo podizraz.${opsSeen === 0 ? " Od dva broja je nastao jedan, pa operator smanjuje stek za jedan." : ""}` });
        opsSeen++;
      });
      const ans = stack[0][1];
      const most = Math.max(1, ...f.map((x) => x.stack.length));
      snap({ read: tokens.length, done: true, answer: ans, hl: ["stack[0]"], say: `Svi znakovi su pročitani, a na steku je tačno jedan broj: ${num(ans)}. Najviše je odjednom bilo ${most} ${most < 5 && most > 1 ? "broja" : "brojeva"}.` });
      for (const x of f) x.most = most;
      return f;
    },
    draw(f, { tokens }) {
      const m = tokenRow(tokens, 50, (i) => ({ sub: String(i), state: f.done ? "dim" : i === f.read ? "active" : i < f.read ? "dim" : "idle" }));
      m.push(...stackRow(f.stack, 150, (k) => ({ state: f.done ? "found" : f.take?.includes(f.stack[k][0]) ? "compare" : k === f.stack.length - 1 && f.top ? f.top : "seen" }), f.most));
      if (f.formula) m.push(caption("formula", 240, f.formula, "strong", 18));
      if (f.done) m.push(caption("formula", 240, `rezultat: ${num(f.answer)}`, "strong", 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Operator deluje na dva poslednja završena izraza ispred sebe. Svaki završen izraz se može zameniti jednim brojem, svojom vrednošću. Ako se ti brojevi čuvaju na ${concept("stek", "steku")}, dva poslednja završena su baš dva na vrhu.</p>
        <p>Zato je cela obrada jedno pravilo po znaku: broj ide na stek, a operator skine dva, izračuna i vrati jedan.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: posle svakog znaka, stek sadrži vrednosti završenih izraza, redom kako su napisani. Broj je završen izraz za sebe. Operator spaja dva poslednja završena izraza u jedan, a na steku zamenjuje dve vrednosti jednom. U ispravnom izrazu je na kraju sve jedan izraz, pa je na steku jedan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se pogleda jednom, i radi se najviše dva skidanja i jedno stavljanje. Za 10.000 znakova to je oko 15.000 operacija nad stekom.</p>
        <p><b>Memorija, O(n).</b> Kod izraza ${code("1 2 3 ... + + +")} na steku je u jednom trenutku polovina svih znakova, za 10.000 znakova 5.000 brojeva, odnosno 20 KB. Kod ${code("1 2 + 3 + 4 + ...")} su stalno najviše dva.</p>`],
      ["Zamke", `
        <ul><li><b>Desni izlazi prvi.</b> Ko napiše ${code("stack.pop() - stack.pop()")}, dobije desni minus levi.</li>
        <li><b>Operator po prvom znaku.</b> ${code("-11")} počinje minusom, ali je broj. ${code("match")} ovde poredi ceo tekst.</li>
        <li><b>Deljenje.</b> U Rustu ${code("/")} nad celim brojevima odseca ka nuli, baš kao što zadatak traži; ${code("div_euclid")} bi zaokruživao naniže i za −7 / 2 dao −4.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match token.as_str()")} poredi ${code("String")} sa tekstovima. Poslednja grana, ${code("number =>")}, hvata sve ostalo i daje mu ime. Vidi ${concept("match", "match")}.</li>
        <li>${code("number.parse()")} zna da treba ${code("i32")} jer grane moraju da imaju isti tip, a ostale vraćaju ${code("i32")}. Vidi ${concept("parse", "parse")}.</li>
        <li>Pomoćna ${code("apply")} prima operaciju kao ${code("impl Fn(i32, i32) -> i32")}. Za svaku od četiri zatvorene funkcije prevodilac napravi posebnu kopiju, pa nema poziva preko pokazivača. Vidi ${concept("impl-fn", "impl Fn")}.</li>
        <li>${code("Vec::with_capacity")} zauzme mesto jednom. Vidi ${concept("with-capacity", "with_capacity")} i ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija od kraja ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija od kraja", file: "recursive", title: "Poslednji znak je koren", height: 490,
    time: "O(n)", space: "O(d)",
    lead: "Poslednji znak je operator koji se računa poslednji. Ispred njega je zapisan desni operand, a ispred desnog levi, pa funkcija čita od kraja i poziva samu sebe.",
    pro: "Prati strukturu izraza; najbrže za sasvim kratke izraze", con: "Dubina poziva je dubina izraza, do 5.000 za dozvoljen ulaz",
    why: [["Prednost", "Nema nikakve pomoćne zbirke."], ["Mana", "Sporije od steka čim izraz ima stotinak znakova, a dubok izraz troši stack programa."]],
    frames({ tokens }) {
      const info = analyse(tokens), f = [], open = [], val = {};
      let end = tokens.length, first = true, sawNum = false;
      const snap = (o) => f.push({ end, open: [...open], val: { ...val }, ...o });
      snap({ hl: ["let mut end = tokens.len();"], say: `${code("end")} pokazuje iza poslednjeg znaka. Svaki poziv će izračunati izraz koji se završava tik ispred ${code("end")} i pomeriti ${code("end")} na njegov početak.` });
      const ev = () => {
        end -= 1;
        const i = end, t = tokens[i];
        open.push(i);
        if (!isOp(t)) {
          val[i] = Number(t);
          snap({ at: i, hl: ["return token.parse().expect(\"ceo broj\");"], say: sawNum ? `${code(t)} je broj: poziv ga vraća.` : `${code(t)} je broj, a broj je ceo izraz za sebe. Ovaj poziv odmah vraća ${num(Number(t))}, i ${code("end")} je sada na njemu: sledeći poziv čita ispred.` });
          sawNum = true;
          open.pop();
          return;
        }
        snap({ at: i, hl: ["let right = eval(tokens, end);"], say: first ? `Poslednji znak je ${code(sign(t))}, operator koji se računa poslednji: koren izraza. Odmah ispred njega se završava njegov <b>desni</b> operand, pa se on računa prvi.` : `${code(sign(t))}: prvo desni operand, ispred njega.` });
        first = false;
        ev();
        snap({ at: i, hl: ["let left = eval(tokens, end);"], say: `Desni operand znaka ${code(sign(t))} je ${num(val[info[i].right[1]])}. Sve ispred njegovog početka pripada levom.` });
        ev();
        val[i] = info[i].value;
        const l = val[info[i].left[1]], r = val[i - 1];
        snap({ at: i, hl: ["match token {"], say: `${num(l)} ${sign(t)} ${num(r)} = ${num(val[i])}${t === "/" && val[i] * r !== l ? ", jer deljenje odseca ka nuli" : ""}. Poziv za ${code(sign(t))} vraća taj broj.` });
        open.pop();
      };
      ev();
      const ans = info[tokens.length - 1].value;
      f.push({ end, open: [], val: { ...val }, done: true, answer: ans, hl: ["eval(&tokens, &mut end)"], say: `Prvi poziv je vratio ${num(ans)}, a ${code("end")} je stigao do početka: svaki znak je pročitan tačno jednom. Najdublje je bilo ${Math.max(...f.map((x) => x.open.length))} otvorenih poziva.` });
      return f;
    },
    draw(f, { tokens }) {
      const info = analyse(tokens), n = tokens.length, root = info[n - 1].node, open = new Set(f.open);
      const m = tokenRow(tokens, 30, (i) => ({ sub: String(i), state: f.done ? "dim" : i === f.at ? "active" : i >= f.end ? (f.val[i] != null ? "seen" : "compare") : "idle" }));
      m.push(mark.pointer("end", f.end < n ? tx(f.end, n) - 2 : tx(n - 1, n) + CW + 2, 92, "end", { state: "active" }));
      m.push(...tree.marks(root, { y: 150, dy: 42, dx: 48, size: 30, key: "x", look: (node) => ({ state: f.done ? "found" : node.id === f.at ? "active" : open.has(node.id) ? "compare" : f.val[node.id] != null ? "seen" : "ghost", sub: isOp(tokens[node.id]) && f.val[node.id] != null ? `= ${num(f.val[node.id])}` : "" }) }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Izraz je ${concept("binarno-stablo", "stablo")}, a ovaj zapis je njegov obilazak levo, desno, čvor. Poslednji znak je zato koren. Ako je broj, ceo izraz je taj broj. Ako je operator, ispred njega je zapisan njegov desni operand, a ispred desnog levi.</p>
        <p>To je ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")} sa jednim pravilom (izraz je broj, ili izraz, izraz, operator), čitano od kraja. ${concept("rekurzija", "Rekurzija")} sama vodi računa gde se koji operand završava: poziv za desni operand pomeri ${code("end")} tačno na njegov početak.</p>`],
      ["Zašto je tačno", `
        <p>Po dužini izraza. Za jedan znak, broj, poziv vraća taj broj i pomera ${code("end")} za jedno mesto. Za duži izraz, poziv za desni operand po pretpostavci tačno izračuna izraz koji se završava ispred operatora i ostavi ${code("end")} na njegovom početku; zatim isto važi za levi. Operator se primeni na njih redom levi, desni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak čita tačno jedan poziv.</p>
        <p><b>Memorija, O(d)</b>, gde je d dubina izraza. Kod ${code("1 1 + 1 + ...")} i kod ${code("1 1 1 ... + + +")} sa 10.000 znakova to je 5.000 otvorenih poziva. Na ovom računaru to staje u stek, ali duplo duži izraz bi u niti sa manjim stekom mogao da ga prepuni.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled poziva.</b> Čita se od kraja, pa se prvo računa <b>desni</b>. Zamenjeni pozivi daju pogrešan rezultat za ${code("-")} i ${code("/")}.</li>
        <li><b>Stanje između poziva.</b> ${code("end")} je ${code("&mut usize")}, zajednički za sve pozive. Kad bi se prenosio po vrednosti, pozivalac ne bi znao gde se desni operand završio.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code('matches!(token, "+" | "-" | "*" | "/")')} pita da li tekst odgovara nekom od obrazaca. Vidi ${concept("matches", "matches!")}.</li>
        <li>Pomoćna funkcija prima ${code("&[String]")}, isečak, pa se niz ne kopira ni kod jednog poziva.</li>
        <li>${code("*end -= 1")} menja zajedničku promenljivu kroz referencu.</li></ul>`],
    ],
  };

  // ---------- 3. sažimanje ----------
  const reduce = {
    id: "sazimanje", tab: "3. Sažimanje", name: "Sažimanje u mestu", file: "reduce", title: "Tri znaka postaju jedan", height: 260,
    time: "O(n²)", space: "O(n)",
    lead: "Nađe se prvi operator. Ispred njega su sigurno dva broja, pa se ta tri znaka zamene rezultatom. Ponavlja se dok ne ostane jedan broj.",
    pro: "Najbliže računanju na papiru", con: "Svako sažimanje pomera ostatak niza, pa je O(n²)",
    why: [["Prednost", "Ne treba ni stek ni rekurzija; sve se radi u jednom nizu."], ["Mana", "Kod operatora posle svakog broja, za 10.000 znakova, desetinama puta sporije od steka."]],
    frames({ tokens }) {
      const f = [], info = analyse(tokens);
      let items = tokens.map((t, i) => ({ key: i, text: show(t), op: isOp(t) ? t : null, v: isOp(t) ? null : Number(t) })), moved = 0, at = 0, firstFind = true;
      const snap = (o) => f.push({ items: items.map((x) => ({ ...x })), moved, ...o });
      snap({ hl: ["let mut at = 0;"], say: "Znakovi se prvo prevedu u niz brojeva i operatora. Zatim se traži prvi operator; levo od mesta na kom se traži nikad nema operatora, pa pretraga ne počinje ispočetka." });
      while (items.length > 1) {
        while (!items[at].op) at++;
        const op = items[at], l = items[at - 2], r = items[at - 1], v = info[op.key].value;
        snap({ pick: [l.key, r.key], at: op.key, hl: ["let Item::Op(op) = items[at] else {"], say: firstFind ? `Prvi operator je ${code(sign(op.op))} na mestu ${at}. Ispred prvog operatora ne može da bude ništa osim brojeva, pa su dva tik ispred njega baš njegovi operandi: ${num(l.v)} i ${num(r.v)}.` : `Sledeći operator: ${code(sign(op.op))}, sa ${num(l.v)} i ${num(r.v)}.` });
        const shift = items.length - at - 1;
        items = [...items.slice(0, at - 2), { key: l.key, text: num(v), op: null, v }, ...items.slice(at + 1)];
        moved += shift;
        snap({ fresh: l.key, hl: ["items.drain(at - 1..=at);"], say: `${num(l.v)} ${sign(op.op)} ${num(r.v)} = ${num(v)}. Tri mesta postaju jedno, ${shift ? `a ${shift} ${shift === 1 ? "znak iza njih se pomera" : shift < 5 ? "znaka iza njih se pomeraju" : "znakova iza njih se pomera"} dva mesta ulevo.` : "a iza njih nema ničega, pa se ništa ne pomera."}${firstFind && shift ? " To pomeranje je cena ovog rešenja." : ""}` });
        firstFind = false;
        at -= 1;
      }
      const ans = items[0].v;
      snap({ done: true, answer: ans, hl: ["Item::Num(value) => value,"], say: `Ostao je jedan broj, ${num(ans)}. Usput je ukupno pomereno ${moved} ${moved % 10 === 1 && moved % 100 !== 11 ? "znak" : "znakova"}; kod dugog izraza sa operatorom posle svakog broja to raste sa kvadratom dužine.` });
      return f;
    },
    draw(f) {
      const n = f.items.length;
      const m = f.items.map((x, i) => mark.cell("t" + x.key, tx(i, n), 70, CW, 40, x.text, { size: x.text.length > 3 ? 13 : 18, state: f.done ? "found" : x.key === f.at ? "active" : f.pick?.includes(x.key) ? "compare" : x.key === f.fresh ? "found" : x.op ? "idle" : "seen" }));
      m.push(caption("moved", 180, `pomereno do sada: ${f.moved}`, "label", 15));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prvi operator u izrazu ima dva broja tik ispred sebe: ispred njega nema drugih operatora, pa su njegovi operandi najprostiji mogući izrazi. Kad se ta tri znaka zamene rezultatom, ostaje ispravan izraz kraći za dva znaka, sa istom vrednošću. Tako se nastavlja dok ne ostane jedan broj.</p>
        <p>Ovo je ${concept("gruba-sila", "gruba sila")}: tačno radi ono što bi čovek radio olovkom, prepisujući izraz posle svakog koraka.</p>`],
      ["Zašto je tačno", `
        <p>Zamena podizraza njegovom vrednošću ne menja vrednost celog izraza. Posle zamene levo od mesta ${code("at - 1")} i dalje nema operatora, pa pretraga sme da nastavi odatle.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Pretraga je ukupno O(n), ali ${code("drain")} pomera sve iza sažetog mesta. Kad operator stoji posle svakog broja (${code("1 1 + 1 + 1 + ...")}), svako sažimanje je na početku i pomera skoro ceo niz: za 10.000 znakova oko 5.000 · 10.000 / 2 = 25 miliona pomeranja.</p>
        <p>Kad su svi operatori na kraju (${code("1 1 1 ... + + +")}), sažima se pri kraju niza i pomera se malo. Zato je taj oblik u merenju znatno brži, ali i dalje sporiji od steka.</p>
        <p><b>Memorija, O(n)</b> za niz prevedenih znakova.</p>`],
      ["Zamke", `
        <ul><li><b>Pretraga ispočetka.</b> Ko svaki put traži od nule, dodaje još O(n²) čitanja.</li>
        <li><b>Brisanje jednog po jednog.</b> Dva poziva ${code("remove")} pomeraju ostatak dvaput; ${code("drain")} to radi jednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("enum Item")} drži broj ili operator u istom nizu. Vidi ${concept("enum", "enum")}.</li>
        <li>${code("let &[Item::Num(left), Item::Num(right)] = &items[at - 2..at] else")} rastavi dva susedna elementa jednim obrascem. Vidi ${concept("sabloni-isecaka", "šabloni isečaka")}.</li>
        <li>${code("items.drain(at - 1..=at)")} izbaci dva elementa i pomeri ostatak jednom. Vidi ${concept("drain", "Vec::drain")}.</li></ul>`],
    ],
  };

  // ---------- ulaz ----------
  function parseTokens(text) {
    const tokens = text.replace(/[[\]"']/g, " ").split(/[\s,]+/).filter(Boolean);
    if (!tokens.length) throw new Error("izraz: treba bar jedan znak.");
    if (tokens.length > MAX_TOKENS) throw new Error(`izraz: za prikaz treba najviše ${MAX_TOKENS} znakova.`);
    const values = [];
    for (const t of tokens) {
      if (isOp(t)) {
        if (values.length < 2) throw new Error(`izraz: operator ${t} nema dva broja ispred sebe.`);
        const r = values.pop(), l = values.pop();
        if (t === "/" && r === 0) throw new Error("izraz: deljenje nulom nije dozvoljeno.");
        const v = calc(t, l, r);
        if (v >= LIMIT || v < -LIMIT) throw new Error("izraz: međurezultat ne staje u i32.");
        values.push(v);
      } else {
        if (!/^-?\d+$/.test(t)) throw new Error(`izraz: "${t}" nije ni broj ni operator.`);
        const v = Number(t);
        if (v < -200 || v > 200) throw new Error("izraz: brojevi su od −200 do 200.");
        values.push(v);
      }
    }
    if (values.length !== 1) throw new Error(`izraz: na kraju ostaje ${values.length} brojeva umesto jednog.`);
    return tokens;
  }

  LC.start({
    number: 150, title: "Evaluate Reverse Polish Notation", difficulty: "Srednje", url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: korisnik formulu piše u običnom zapisu sa zagradama, pa je stvaran problem prevođenje tog zapisa (gotov parser izraza ili rastavljanje po gramatici); gotov niz u obrnutoj poljskoj notaciji se van kalkulatora i bajtkoda retko sreće",
      summary: "Izračunaj izraz zapisan u obrnutoj poljskoj notaciji, gde operator stoji iza svoja dva operanda.",
      topics: ["Math", "Reverse Polish notation"],
      techniques: ["Brute force", "Recursive descent parsing", "Recursion"],
      structures: ["Stack", "Vec"],
      rust: ["enum", "impl Fn", "match", "matches!", "parse", "push and pop", "Slice patterns", "Vec::drain", "with_capacity"],
    },
    input: {
      fields: [{ id: "e", label: "izraz, znakovi odvojeni razmakom", size: 40 }],
      presets: [
        { label: "Minus i deljenje", values: { e: "10 6 9 3 + -11 * / * 17 + 5 +" } },
        { label: "LeetCode 1", values: { e: "2 1 + 3 *" } },
        { label: "LeetCode 2", values: { e: "4 13 5 / +" } },
        { label: "Redosled operanada", values: { e: "5 2 1 - -" } },
        { label: "Operator posle svakog broja", values: { e: "1 2 + 3 + 4 + 5 + 6 +" } },
        { label: "Operatori na kraju", values: { e: "1 2 3 4 5 6 + + + + +" } },
        { label: "Jedan broj", values: { e: "-7" } },
      ],
      parse: (q) => ({ tokens: parseTokens(q.e) }),
      random(rnd) {
        const n = 1 + 2 * Math.floor(rnd() * 8), numbers = (n + 1) / 2, tokens = [], values = [];
        let pushed = 0;
        while (tokens.length < n) {
          if (values.length < 2 || (pushed < numbers && rnd() < 0.5)) {
            const v = Math.floor(rnd() * 41) - 20;
            values.push(v); tokens.push(String(v)); pushed++;
            continue;
          }
          const r = values.pop(), l = values.pop();
          let op = OPS[Math.floor(rnd() * 4)];
          if (op === "/" && r === 0) op = "+";
          values.push(calc(op, l, r)); tokens.push(op);
        }
        return { tokens };
      },
      /** Nezavisno od scena: zameni prvi operator i dva broja ispred njega, preko indeksa u običnom nizu. */
      valid({ tokens }, ans) {
        const a = tokens.map((t) => (isOp(t) ? t : Number(t)));
        for (let i = a.findIndex((t) => typeof t === "string"); i >= 0; i = a.findIndex((t) => typeof t === "string")) a.splice(i - 2, 3, calc(a[i], a[i - 2], a[i - 1]));
        return a.length === 1 && ans === a[0];
      },
    },
    scenes: [task, stacked, recursive, reduce],
    compare: {
      nLabel: "broj znakova", race: [101, 1001, 9999],
      layouts: [["random", "nasumičan izraz"], ["left", "operator posle svakog broja"], ["right", "prvo brojevi, pa operatori"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi izraz. Pravljenje izraza se ne meri, a oslobađanje njegovih znakova se odlaže do posle merenja, jer traje duže od samog računanja. Zadatak dozvoljava do 10.000 znakova.",
      verdictTitle: "Izabrano: stek brojeva",
      verdict(bench, fmt) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => fmt(Math.round((a / b) * 100) / 100), us = (v) => fmt(Math.round(v / 100) / 10);
        const big = { random: at("random", 9999), left: at("left", 9999), right: at("right", 9999) }, names = { recursive: "rekurzija", reduce: "sažimanje" }, kinds = { random: "nasumičan izraz", left: "operator posle svakog broja", right: "operatori na kraju" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.stack * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${fmt(b.n)}: ${fmt(Math.round(b[s]))} prema ${fmt(Math.round(b.stack))} ns`)));
        return `<p>Stek i rekurzija su linearni, a sažimanje je O(n²), pa ono otpada prvo. Između dva linearna odlučuje merenje: za 10.000 znakova stek izračuna nasumičan izraz za ${us(big.random.stack)} µs, a rekurziji treba ${x(big.random.recursive, big.random.stack)} puta toliko.</p>
        <ul><li><b>Zašto ne rekurzija:</b> svaki znak plaća poziv funkcije, a stek samo upis u niz. Razlika je najveća kad su svi operatori na kraju: ${x(big.right.recursive, big.right.stack)} puta, jer je tada i dubina poziva najveća. Uz to dubina do 5.000 poziva troši stack programa, a stek brojeva je obična memorija.</li>
        <li><b>Zašto ne sažimanje:</b> kod operatora posle svakog broja, za 10.000 znakova, traje ${x(big.left.reduce, big.left.stack)} puta koliko stek, jer svako sažimanje pomera ostatak niza. I kad su operatori na kraju, gde se skoro ništa ne pomera, sporije je ${x(big.right.reduce, big.right.stack)} puta: niz se prvo ceo prevodi, pa tek onda sažima.</li>
        <li><b>Gde izabrano gubi</b> (za više od 5 %): ${loses.length ? `${loses.join("; ")}. Za izraz od nekoliko znakova preteže jedno zauzimanje memorije za stek, koje rekurzija nema.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Tri načina da se nađu operandi", `
          <table><thead><tr><th>rešenje</th><th>kako zna gde su operandi</th><th>cena</th></tr></thead><tbody>
          <tr><td>stek</td><td>dva broja na vrhu</td><td>niz od najviše n/2 brojeva</td></tr>
          <tr><td>rekurzija</td><td>poziv za desni pomeri kraj na početak desnog</td><td>poziv po znaku, dubina do n/2</td></tr>
          <tr><td>sažimanje</td><td>dva znaka tik ispred prvog operatora</td><td>pomeranje ostatka posle svakog koraka</td></tr></tbody></table>`],
        ["Isto u stvarnim programima", `
          <p>Kalkulator ili program sa formulama obično ne dobija ovaj zapis, nego običan sa zagradama. Tada se izraz prvo prevede (Dijkstrin algoritam ranžirne stanice ili ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")}), a ovaj stek brojeva je drugi korak. Prevođenje se uradi jednom, a računanje mnogo puta, za razne vrednosti promenljivih.</p>
          <p>Kad ulaz dolazi od korisnika, umesto ${code("expect")} treba vratiti grešku, a umesto ${code("+ - * /")} koristiti ${code("checked_add")} i srodne, jer prekoračenje i deljenje nulom inače prekidaju program.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek u samom ulaznom nizu.</b> Brojevi se upisuju preko već pročitanih znakova, pa ne treba nov niz. Isto što i prvo rešenje, a ulaz je ${code("Vec<String>")}, pa ušteda nije velika.</li>
          <li><b>Stablo izraza.</b> Napravi se stablo, pa se izračuna obilaskom od dece ka roditelju. Ista ideja kao stek, uz zauzimanje čvora za svaki znak.</li>
          <li><b>Sažimanje ispočetka.</b> Pretraga prvog operatora svaki put od nule: ista ideja kao treće rešenje, samo sporije.</li></ul>`],
      ],
    },
  });
})();
