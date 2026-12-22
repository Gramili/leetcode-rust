// Implement Queue using Stacks: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Dva steka su nacrtana dnom uz isti zid: levom je vrh levo, desnom desno. Presipanje zato ne menja redosled sleva nadesno.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const moves = (n) => `${n} ${plural(n, "prebacivanje", "prebacivanja", "prebacivanja")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX_OPS = 12;
  const longest = (ops) => { let d = 0, most = 1; for (const o of ops) { d += o.op === "push" ? 1 : o.op === "pop" ? -1 : 0; most = Math.max(most, d); } return most; };
  const answerText = (out) => `[null, ${out.map((v) => v ?? "null").join(", ")}]`;
  /** Nezavisan uzor: niz i indeks čela. Vraća LeetCode izlaz bez konstruktora. */
  function run(ops) {
    const items = []; let front = 0;
    return ops.map((o) => (o.op === "push" ? (items.push(o.val), null) : o.op === "pop" ? items[front++] : o.op === "peek" ? items[front] : front === items.length));
  }

  // ---------- crtanje ----------
  const OW = 56, OG = 4, WALL = W / 2, Y = 132, H = 42;
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, (W - (ops.length * (OW + OG) - OG)) / 2 + i * (OW + OG), 14, OW, 30, o.op === "push" ? `push ${o.val}` : o.op, {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? (f.before ? 0 : ops.length)) ? "seen" : "idle", sub: f.out?.[i] != null ? `${f.out[i]}` : "" }));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /**
   * Levi i desni stek, oba zapisana od dna ka vrhu. Element ima isti ključ u oba, pa se vidi kako prelazi.
   * Ispod elementa piše koliko je puta prebačen. `front` je čelo reda, ma gde bilo.
   */
  function stacks(f, slots, [left, right]) {
    const step = Math.min(52, Math.floor(344 / slots)), w = step - 4;
    const x = (side, k) => (side < 0 ? WALL - 8 - (k + 1) * step + 4 : WALL + 8 + k * step), m = [mark.cell("wall", WALL - 3, Y - 12, 6, H + 24, "", { state: "dim" })];
    for (const [side, items] of [[-1, f.L], [1, f.R]]) {
      for (let k = 0; k < slots; k++) m.push(mark.cell(`g${side}_${k}`, x(side, k), Y, w, H, "", { state: "ghost" }));
      items.forEach((e, k) => {
        m.push(mark.cell("e" + e.id, x(side, k), Y, w, H, e.val, { size: 18, state: e.id === f.hit ? "active" : e.id === f.good ? "found" : e.id === f.front ? "compare" : "idle", sub: e.n ? `${e.n}×` : "" }));
        if (e.id === f.front) m.push(mark.pointer("front", x(side, k) + w / 2, Y - 8, "čelo", { down: true }));
      });
    }
    return [...m, label("nl", WALL - 16, Y + 92, left, { anchor: "end" }), label("nr", WALL + 16, Y + 92, right)];
  }
  const foot = (f) => [...(f.gone ? [label("gt", 100, 284, "skinut", { anchor: "end" }), mark.cell("e" + f.gone.id, 112, 262, 44, 34, f.gone.val, { size: 16, state: "found", sub: f.gone.n ? `${f.gone.n}×` : "" })] : []),
    ...(f.note ? [label("nt", W - 30, 284, f.note, { anchor: "end" })] : [])];

  /** Zajednički deo sve tri scene: dva steka, brojanje prebacivanja i kadrovi. */
  function machine(frames, frontOf) {
    const s = { L: [], R: [], out: [], total: 0, most: 0, spent: 0, id: 0 };
    const copy = (e) => ({ ...e });
    s.snap = (o) => { const front = frontOf(s); frames.push({ L: s.L.map(copy), R: s.R.map(copy), front: front?.id, out: [...s.out], note: `ukupno: ${moves(s.total)}, najskuplja naredba: ${s.most}`, ...o }); };
    s.fresh = (val) => ({ id: s.id++, val, n: 0 });
    s.begin = () => { s.spent = 0; };
    s.move = (from, to) => { const e = from.pop(); e.n++; to.push(e); s.total++; s.most = Math.max(s.most, ++s.spent); return e; };
    return s;
  }
  const names = { left: "vrh levo", right: "vrh desno" };
  const scene = (left, right) => (f, { ops }) => [...strip(f, ops), ...stacks(f, longest(ops), [`${left}, ${names.left}`, `${right}, ${names.right}`]), ...foot(f)];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Presipanje okreće stek naopako", height: 310,
    lead: "Napravi red koristeći samo dva steka. Stek daje ono što je stiglo poslednje, a red mora da vrati ono što je stiglo prvo.",
    frames({ ops }) {
      const f = [], out = run(ops), es = ops.filter((o) => o.op === "push").slice(0, 4).map((o, id) => ({ id, val: o.val, n: 0 })), n = es.length;
      const snap = (o) => f.push({ before: true, L: [], R: [], ...o }), over = (xs) => [...xs].reverse().map((e) => ({ ...e, n: 1 }));
      if (!n) snap({ say: "Nema nijednog upisa, pa su oba steka prazna." });
      else {
        const first = es[0], last = es.at(-1), fresh = { id: 99, val: last.val === 9 ? 1 : last.val + 1, n: 0 };
        snap({ R: es, front: 0, hit: n > 1 ? last.id : undefined, say: n > 1 ? `Upisani su ${join(es.map((e) => e.val))}. Red mora da vrati ${first.val}, a to je na dnu steka, uz zid. Stek nudi ${last.val}, sa vrha. <b>Čelo reda je na pogrešnom kraju.</b>` : `Upisan je samo ${first.val}. Dok je element jedan, dno i vrh su isto mesto.` });
        if (n > 1) snap({ L: over([last]), R: es.slice(0, -1), front: 0, hit: last.id, say: `Drugi stek je prislonjen dnom uz isti zid. Element sa vrha prvog, ${last.val}, staje na dno drugog, dakle odmah s druge strane zida.` });
        snap({ L: over(es), front: 0, good: 0, say: n > 1 ? `Kad pređu svi, ${first.val} je na vrhu drugog steka i može da se skine. Pogledaj redosled sleva nadesno: isti je kao pre. <b>Presipanje je samo pomerilo zid na drugi kraj.</b>` : `Prešao je na drugu stranu zida, i tamo je opet i dno i vrh.` });
        snap({ L: over(es), R: [fresh], front: 0, hit: 99, say: `Stiže nov element, recimo ${fresh.val}. Njemu je mesto na kraju reda, sasvim desno, dakle u prvom steku. ${n > 1 ? "Stariji u drugom steku ne moraju da se diraju" : `${first.val} ne mora da se dira`}: oba steka zajedno, čitana sleva nadesno, jesu red.` });
        snap({ L: [...over(es), { ...fresh, n: 1 }], front: 99, hit: 99, say: `Zamka: ako se ${fresh.val} odmah presipe, staje na vrh, ispred svih starijih, i izlazi prvi. Zato se <b>presipa samo kad je drugi stek prazan</b>.` });
        snap({ L: [{ ...fresh, n: 1 }], front: 99, good: 99, say: `Ispravno: prvo se drugi stek isprazni, pa tek onda pređe ${fresh.val}. Nijedan element se nikad ne vraća, pa svaki pređe zid <b>tačno jednom</b>, koliko god naredbi bilo.` });
      }
      const left = []; ops.forEach((o, id) => { if (o.op === "push") left.push({ id: "s" + id, val: o.val, n: 0 }); else if (o.op === "pop") left.shift(); });
      f.push({ L: [], R: left, front: left[0]?.id, out, answer: out, say: `Naredbe iz primera treba da vrate ${code(answerText(out))}. Prvi ${code("null")} je za konstruktor, a ${code("push")} ne vraća ništa. Na slici je ono što na kraju ostaje u redu${left.length ? "" : ": ništa"}.` });
      return f;
    },
    draw: (f, { ops }) => [...strip(f, ops), ...stacks(f, Math.max(5, longest(ops)), ["drugi stek, vrh levo", "prvi stek, vrh desno"])],
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("MyQueue")} sa četiri naredbe: ${code("push(x)")} dodaje na kraj reda, ${code("pop()")} skida čelo i vraća ga, ${code("peek()")} ga samo vraća, a ${code("empty()")} kaže da li je red prazan. LeetCode ih poziva redom:</p>
        <pre>["MyQueue", "push", "push", "peek", "pop", "empty"]
[[],        [1],    [2],    [],     [],    []]
izlaz: [null, null, null, 1, 1, false]</pre>
        <p>Sme da se koriste samo dva ${concept("stek", "steka")}, i samo njihove obične radnje: stavi na vrh, skini sa vrha, pogledaj vrh, veličina, da li je prazan.</p>`],
      ["Zašto je jedan stek malo", `
        <p>Najstariji element je na dnu, a do dna se stiže tek kad se sve iznad skloni. Sklonjeno negde mora da stoji, i to je posao drugog steka. A čim se nešto presipe iz steka u stek, redosled se obrne, jer prvi skinut prvi legne na dno. Ovde je to baš ono što treba: stek obrće jednom, presipanje drugi put, i dva obrtanja daju prvobitni red.</p>`],
      ["Kako se čita slika", `
        <p>Oba steka su položena i dnom prislonjena uz isti zid. Levom je vrh levo, desnom desno. Zato se ceo red čita sleva nadesno, preko zida: prvo levi stek od vrha ka dnu, pa desni od dna ka vrhu. Broj ispod elementa kaže koliko je puta prešao zid. Po tom broju se rešenja i razlikuju.</p>`],
      ["Zamke", `
        <ul><li><b>Presipanje u stek koji nije prazan.</b> Noviji tada legnu preko starijih i izađu pre njih. Ne primeti se dok se upisi i čitanja ne izmešaju.</li>
        <li><b>${code("peek")} koji skida.</b> Posle dva uzastopna ${code("peek")} mora da se dobije isti broj.</li>
        <li><b>${code("empty")} koji gleda samo jedan stek.</b> Red je prazan tek kad su prazna oba.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vrednosti su od 1 do 9, a poziva je najviše 100. Za toliko je brzo svako rešenje.</li>
        <li>${code("pop")} i ${code("peek")} se zovu samo nad nepraznim redom.</li>
        <li>Dodatno pitanje: može li svaka naredba da bude O(1) <b>u proseku</b>, to jest da n naredbi ukupno traje O(n), makar neka od njih bila skupa? Može, i to je izabrano rešenje.</li></ul>`],
      ["Obrnut zadatak", `
        <p>Stek od redova je zadatak ${problem("0225", "implement_stack_using_queues", "zadatak", "Implement Stack using Queues")}. Teži je, jer presipanje iz reda u red ne menja redosled, pa tamo sa dva reda prosek O(1) nije postignut ni u jednom prikazanom rešenju.</p>`],
    ],
  };

  // ---------- 1. posao pri upisu ----------
  const eager = {
    id: "pri-upisu", tab: "1. Presipanje pri upisu", name: "Presipanje pri upisu", file: "eager_push", title: "Nov element se podvlači ispod svih starijih", height: 310,
    time: "O(n)", space: "O(n)",
    lead: "U glavnom steku je čelo uvek na vrhu, pa je čitanje jedan korak. Zato nov element mora na dno, a do dna se stiže samo kad se svi sklone. Vreme gore je za <code>push</code>; ostale naredbe su O(1).",
    pro: "pop i peek su jedan korak, uvek, a peek ništa ne menja", con: "Svaki upis dvaput prebaci sve što je u redu",
    why: [["Prednost", "Dobro kad se jednom upiše, a mnogo puta gleda čelo."], ["Mana", "Cena upisa raste sa dužinom reda, i stariji se prebacuju iznova i iznova."]],
    frames({ ops }) {
      const f = [], s = machine(f, (q) => q.L.at(-1)); let saidWhy = false;
      s.snap({ before: true, hl: ["stack: Vec::new(),"], say: `Dva prazna steka. U ${code("stack")} je čelo reda uvek na vrhu, a ${code("helper")} služi samo kao odlagalište dok traje jedan upis.` });
      ops.forEach((o, at) => {
        s.begin();
        if (o.op === "push") {
          const k = s.L.length, front = s.L.at(-1)?.id, e = s.fresh(o.val);
          for (let i = 0; i < k; i++) { const m = s.move(s.L, s.R); s.snap({ at, hit: m.id, front, hl: ["while let Some(older) = self.stack.pop() {", "self.helper.push(older);"], say: i === 0 ? `${code(`push(${o.val})`)}: mesto mu je na dnu, a tamo ${k === 1 ? "već neko stoji" : `stoje ${k === 2 ? "dva starija" : "svi stariji"}`}. ${m.val} se sklanja.` : `Sklanja se i ${m.val}.${i === k - 1 ? " Glavni stek je prazan, i dno je slobodno." : ""}` }); }
          s.L.push(e); s.out[at] = null;
          s.snap({ at, hit: e.id, front: front ?? e.id, hl: ["self.stack.push(x);"], say: k ? `${o.val} leže na dno, i to je kraj reda.` : `${code(`push(${o.val})`)}: red je prazan, pa je nov element odmah i na dnu i na vrhu.` });
          for (let i = 0; i < k; i++) { const m = s.move(s.R, s.L); s.snap({ at, hit: m.id, front, hl: ["while let Some(older) = self.helper.pop() {", "self.stack.push(older);"], say: `${m.val} se vraća.${i === k - 1 ? ` Na vrhu je opet ${m.val}.${saidWhy ? "" : " Presipanje tamo obrne redosled, a presipanje nazad ga ispravi, pa stariji stoje kao pre."}` : ""}` }); }
          if (k) saidWhy = true;
          return;
        }
        if (o.op === "empty") { s.out[at] = !s.L.length; s.snap({ at, hl: ["self.stack.is_empty()"], say: `${code("empty()")}: ${s.L.length ? "glavni stek nije prazan, pa false" : "glavni stek je prazan, pa true"}.` }); return; }
        if (o.op === "peek") { const e = s.L.at(-1); s.out[at] = e.val; s.snap({ at, good: e.id, hl: ["*self.stack.last().unwrap()"], say: `${code("peek()")} čita vrh: ${e.val}. Ništa se ne pomera.` }); return; }
        const e = s.L.pop(); s.out[at] = e.val;
        s.snap({ at, gone: e, hl: ["self.stack.pop().unwrap()"], say: `${code("pop()")} skida vrh, ${e.val}.${s.L.length ? ` Ispod je već ${s.L.at(-1).val}, sledeći na redu.` : " Red je prazan."}` });
      });
      s.snap({ answer: s.out, hl: ["stack: Vec<i32>,"], say: `Izlaz: ${code(answerText(s.out))}. Ukupno ${moves(s.total)}, sva pri upisu.` });
      return f;
    },
    draw: scene("stack", "helper"),
    article: [
      ["Ideja", `
        <p>Pravilo je da glavni stek stalno bude u obliku koji čitanju odgovara: najstariji na vrhu, najnoviji na dnu. Skidanje i gledanje čela su tada obične radnje steka. Ceo trud pada na upis, koji pravilo mora da sačuva.</p>`],
      ["Zašto je tačno", `
        <p>Neka pre upisa pravilo važi. Svi stariji pređu u pomoćni stek, pa je glavni prazan i nov element legne na samo dno. Zatim se stariji vrate. Svako presipanje obrne redosled, a dva ga vrate na početno, pa iznad novog stoje isto kao pre. Pravilo važi i posle upisa.</p>`],
      ["Složenost", `
        <p><b>${code("push")} je O(n), ostalo O(1).</b> Upis u red od k elemenata traži 2k prebacivanja. Punjenje reda sa n elemenata zato traži n · (n − 1) prebacivanja: za 50 elemenata 2.450, za 100 elemenata 9.900.</p>
        <p><b>Memorija, O(n)</b>: u toku upisa svaki element je u tačno jednom od dva steka, ali oba zadrže mesto koje su jednom zauzela.</p>`],
      ["Šta je dobro kod ovog rešenja", `
        <p>${code("peek")} prima ${code("&self")}: samo čita, i dva čitaoca mogu da ga zovu u isto vreme. Kod ostala dva rešenja gledanje čela menja strukturu. Ako se čelo gleda mnogo češće nego što se upisuje, i trošak je na pravom mestu.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen povratak.</b> Ako stariji ostanu u pomoćnom steku, sledeće čitanje uzme najnoviji element, jedini u glavnom.</li>
        <li><b>Nov element preko starijih.</b> Upis pre sklanjanja ga ostavi na vrhu, i izlazi prvi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("stek", "Stek")} je ${concept("vec", "Vec")}: ${code("push")} i ${code("pop")} rade na kraju niza. Vidi ${concept("push-i-pop", "push i pop")}.</li>
        <li>${concept("while-let", "while let")} prazni stek bez brojanja: ${code("pop()")} na praznom vrati ${code("None")} i petlja stane.</li>
        <li>Običan ${code("self.stack.insert(0, x)")} radi isto u jednom redu i jednim pomeranjem memorije, ali to nije radnja steka.</li></ul>`],
    ],
  };

  // ---------- 2. posao pri čitanju ----------
  const round = {
    id: "tamo-i-nazad", tab: "2. Tamo i nazad pri čitanju", name: "Tamo i nazad pri čitanju", file: "round_trip", title: "Svako čitanje okrene ceo stek, pa ga vrati", height: 310,
    time: "O(n)", space: "O(n)",
    lead: "Upis je obično stavljanje na vrh. Kad treba čelo, sve se presipa u pomoćni stek, uzme se ono što je isplivalo na vrh, pa se ostatak vrati. Vreme gore je za <code>pop</code> i <code>peek</code>; ostale naredbe su O(1).",
    pro: "Upis je jedan korak, a stanje između naredbi je najjednostavnije moguće", con: "Svako čitanje plaća ceo red dvaput, pa i samo gledanje čela",
    why: [["Prednost", "Vidi se tačno koji je korak suvišan: povratak."], ["Mana", "Redosled koji je čitanje upravo napravilo odmah se i pokvari."]],
    frames({ ops }) {
      const f = [], s = machine(f, (q) => q.R[0]); let saidWaste = false;
      s.snap({ before: true, hl: ["stack: Vec::new(),"], say: `Dva prazna steka. U ${code("stack")} su elementi redom kojim su stigli: čelo je na dnu, uz zid, a kraj reda na vrhu.` });
      ops.forEach((o, at) => {
        s.begin();
        if (o.op === "push") { const e = s.fresh(o.val); s.R.push(e); s.out[at] = null; s.snap({ at, hit: e.id, hl: ["pub fn push(&mut self, x: i32) {"], say: `${code(`push(${o.val})`)}: na vrh, i gotovo.` }); return; }
        if (o.op === "empty") { s.out[at] = !s.R.length; s.snap({ at, hl: ["self.stack.is_empty()"], say: `${code("empty()")}: stek ${s.R.length ? "nije prazan, pa false" : "je prazan, pa true"}.` }); return; }
        const name = code(`${o.op}()`), k = s.R.length, first = s.R[0];
        for (let i = 0; i < k; i++) { const m = s.move(s.R, s.L); s.snap({ at, hit: m.id, front: first.id, hl: ["while let Some(x) = self.stack.pop() {", "self.helper.push(x);"], say: i === 0 ? `${name}: traži se ${first.val}, sa dna.${k > 1 ? ` ${m.val} prelazi prvi.` : " Jedini je, i prelazi."}` : `Prelazi ${m.val}.${i === k - 1 ? " Dno je postalo vrh." : ""}` }); }
        s.out[at] = first.val;
        if (o.op === "pop") { s.L.pop(); s.snap({ at, gone: { ...first }, front: s.L.at(-1)?.id, hl: ["let front = self.helper.pop().unwrap();"], say: `Skida se ${first.val}.${s.L.length ? ` ${s.L.at(-1).val} je sada na vrhu, i bio bi spreman za sledeće čitanje.` : " Red je prazan, pa nema šta da se vraća."}` }); }
        else s.snap({ at, good: first.id, front: first.id, hl: ["let front = *self.helper.last().unwrap();"], say: `Pročitano je ${first.val}, ali ostaje u steku. ${code("peek")} ne sme da skida.` });
        const back = s.L.length, gone = o.op === "pop" ? { ...first } : undefined, next = s.L.at(-1)?.id;
        for (let i = 0; i < back; i++) { const m = s.move(s.L, s.R); s.snap({ at, gone, hit: m.id, front: next, hl: ["while let Some(x) = self.helper.pop() {"], say: `${m.val} se vraća.${i === back - 1 ? `${saidWaste ? "" : " Stek je kao pre, spreman za upis. Ali dobar redosled za čitanje je upravo <b>pokvaren</b>, pa sledeće čitanje sve radi ponovo."}` : ""}` }); }
        if (back) saidWaste = true;
      });
      s.snap({ answer: s.out, hl: ["stack: Vec<i32>,"], say: `Izlaz: ${code(answerText(s.out))}. Ukupno ${moves(s.total)}, sva pri čitanju.` });
      return f;
    },
    draw: scene("helper", "stack"),
    article: [
      ["Ideja", `
        <p>Ovo je obrnut izbor od prethodnog. Glavni stek je u obliku koji odgovara <b>upisu</b>, a čitanje ga na trenutak okrene, uzme šta mu treba i vrati sve na mesto.</p>`],
      ["Zašto je tačno", `
        <p>Presipanje dovodi dno na vrh, pa je na vrhu pomoćnog steka najstariji element, dakle čelo reda. Posle povratka su preostali opet redom kojim su stigli. Između dve naredbe pomoćni stek je uvek prazan, pa nema o čemu da se vodi računa.</p>`],
      ["Gde se gubi", `
        <p>Povratak služi samo tome da sledeći ${code("push")} stavi nov element na pravo mesto. Ali ako novi ode u <b>drugi</b> stek, povratak nije potreban. Cela razlika između ovog rešenja i izabranog je u tih nekoliko redova koji nedostaju.</p>`],
      ["Složenost", `
        <p><b>${code("pop")} i ${code("peek")} su O(n), ostalo O(1).</b> Skidanje iz reda od k elemenata prebaci k elemenata tamo i k − 1 nazad. Pražnjenje reda od n elemenata zato traži n² prebacivanja: za 50 elemenata 2.500. Svaki ${code("peek")} dodaje još 2k.</p>
        <p><b>Memorija, O(n)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>${code("peek")} napisan kao ${code("pop")}.</b> Čelo se tada izgubi, jer se vrati sve osim njega. Najlakša je provera sa dva uzastopna ${code("peek")}.</li>
        <li><b>Povratak samo kod ${code("pop")}.</b> Ako ${code("peek")} ostavi elemente u pomoćnom steku, sledeći ${code("push")} ih zatekne razdvojene, a ovaj kod to ne očekuje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("turn_over")} i ${code("turn_back")} su privatne metode. Pozivaju se sa ${code("self.")}, i ne smetaju LeetCode-u, koji zove samo četiri javne. Vidi ${concept("impl-i-metode", "impl i metode")}.</li>
        <li>${code("last()")} vraća referencu na vrh, a zvezdica uzme kopiju broja. Bez nje bi pozajmica trajala i dok se stek vraća, pa prevodilac to ne bi dozvolio.</li></ul>`],
    ],
  };

  // ---------- 3. lenjo ----------
  const lazy = {
    id: "lenjo", tab: "3. Lenjo presipanje", name: "Lenjo presipanje", file: "lazy_transfer", title: "Presipa se samo kad je izlazni stek prazan", height: 310, best: true, technique: ["Two stacks"],
    time: "O(1)", space: "O(n)",
    lead: "Jedan stek samo prima, drugi samo daje. Presipa se u jednom smeru, i tek kad drugi ostane prazan. Vreme gore je prosek po naredbi; pojedinačan <code>pop</code> ili <code>peek</code> koji presipa je O(n).",
    pro: "Svaki element pređe zid najviše jednom, pa n naredbi ukupno traje O(n)", con: "Poneko čitanje plati presipanje za sve koji su čekali",
    why: [["Zašto ovo", "Jedino kod kog cena naredbe u proseku ne zavisi od dužine reda."], ["Kada ne", "Kad svaka pojedina naredba mora da bude brza, a ne samo prosek."]],
    frames({ ops }) {
      const f = [], s = machine(f, (q) => q.L.at(-1) ?? q.R[0]); let saidStay = false, saidWait = false, saidOnce = false;
      s.snap({ before: true, hl: ["inbox: Vec::new(),", "outbox: Vec::new(),"], say: `Dva prazna steka. U ${code("inbox")} se samo upisuje, iz ${code("outbox")} se samo čita. Ceo red je sleva nadesno: ${code("outbox")}, pa ${code("inbox")}.` });
      ops.forEach((o, at) => {
        s.begin();
        if (o.op === "push") {
          const e = s.fresh(o.val); s.R.push(e); s.out[at] = null;
          const wait = s.L.length && !saidWait; if (wait) saidWait = true;
          s.snap({ at, hit: e.id, hl: ["self.inbox.push(x);"], say: `${code(`push(${o.val})`)}: na vrh ulaznog steka.${wait ? ` U izlaznom još ${s.L.length === 1 ? "čeka stariji" : "čekaju stariji"}, i <b>ne ${s.L.length === 1 ? "dira se" : "diraju se"}</b>.` : ""}` }); return;
        }
        if (o.op === "empty") { const none = !s.L.length && !s.R.length; s.out[at] = none; s.snap({ at, hl: ["self.inbox.is_empty() && self.outbox.is_empty()"], say: `${code("empty()")}: ${none ? "oba steka su prazna, pa true" : "bar jedan stek nije prazan, pa false"}.` }); return; }
        const name = code(`${o.op}()`); let poured = 0;
        if (!s.L.length) {
          const k = s.R.length, first = s.R[0];
          for (let i = 0; i < k; i++) { const m = s.move(s.R, s.L); poured++; s.snap({ at, hit: m.id, front: first.id, hl: ["if self.outbox.is_empty() {", "while let Some(x) = self.inbox.pop() {", "self.outbox.push(x);"], say: i === 0 ? `${name}: izlazni stek je prazan, pa se presipa sve iz ulaznog. Prelazi ${m.val}.` : `Prelazi ${m.val}.${i === k - 1 ? ` To je čelo reda, i sada je na vrhu.` : ""}` }); }
        }
        const e = s.L.at(-1); s.out[at] = e.val;
        const free = !poured ? (saidStay ? "" : `izlazni stek nije prazan, pa se <b>ništa ne presipa</b>: ono u njemu je starije od svega u ulaznom. `) : "";
        if (!poured) saidStay = true;
        if (o.op === "peek") { s.snap({ at, good: e.id, hl: ["*self.outbox.last().unwrap()"], say: `${poured ? "Pročitano" : `${name}: ${free}${free ? "Pročitano" : "pročitano"}`} je ${e.val}, i ostaje gde jeste.${poured ? " Presuti elementi se ne vraćaju, pa će sledeće čitanje biti jedan korak." : ""}` }); return; }
        s.L.pop();
        const once = e.n === 1 && !saidOnce && !poured; if (once) saidOnce = true;
        s.snap({ at, gone: e, hl: ["self.outbox.pop().unwrap()"], say: `${poured ? "Skida" : `${name}: ${free}${free ? "Skida" : "skida"}`} se ${e.val}.${once ? " Ispod piše 1×: prešao je zid jednom, i više se u redu ne pojavljuje." : ""}` });
      });
      s.snap({ answer: s.out, hl: ["inbox: Vec<i32>,", "outbox: Vec<i32>,"], say: `Izlaz: ${code(answerText(s.out))}. Ukupno ${moves(s.total)} za ${ops.filter((o) => o.op === "push").length} ${plural(ops.filter((o) => o.op === "push").length, "upis", "upisa", "upisa")}: nikad više od jednog po elementu. Najskuplja pojedinačna naredba ${s.most ? `ih je imala ${s.most}` : "nije imala nijedno"}.` });
      return f;
    },
    draw: scene("outbox", "inbox"),
    article: [
      ["Ideja", `
        <p>Kad se stek jednom okrene, čelo je na vrhu, ispod njega sledeći, pa sledeći. Taj redosled ostaje dobar za sva naredna čitanja, i nema razloga da se kvari vraćanjem. Novi elementi za to vreme mogu da čekaju u drugom steku. To je postupak ${concept("dva-steka", "Dva steka")}.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo koje važi između naredbi: red je ${code("outbox")} od vrha ka dnu, pa ${code("inbox")} od dna ka vrhu. ${code("push")} dodaje na kraj tog niza. ${code("pop")} skida sa početka, ako ${code("outbox")} nije prazan. Ako jeste, ceo red je u ${code("inbox")}, a presipanje ga prenese na drugu stranu zida u istom redosledu. Nijedna od te tri radnje ne menja međusobni položaj elemenata.</p>`],
      ["Zašto samo kad je prazan", `
        <p>Pravilo kaže da je sve u ${code("outbox")} starije od svega u ${code("inbox")}. Presipanje stavlja nove elemente na <b>vrh</b>, dakle ispred starijih. Primer: u izlaznom su 2 i 3 (2 je na vrhu), a u ulaznom 4. Posle pogrešnog presipanja vrh je 4, i red vrati 4 pre 2. Kad je izlazni prazan, nema koga da preskoče.</p>
        <p>Presipa se uvek <b>sve</b>. Ako bi nešto ostalo u ulaznom, bilo bi to ono sa dna, dakle najstarije, a ono mora da izađe prvo.</p>`],
      ["Zašto je O(1) u proseku", `
        <p>Umesto po naredbama, broji se po elementima. Svaki element u životu ima najviše četiri radnje steka: ulaz u ${code("inbox")}, izlaz iz njega, ulaz u ${code("outbox")}, izlaz iz njega. Nazad se ne vraća. Zato n upisanih elemenata ukupno ne može da košta više od 4n radnji, kako god da su naredbe raspoređene.</p>
        <p>Nema rasporeda koji bi skupo presipanje ponavljao iz naredbe u naredbu. Da bi se opet presipalo k elemenata, mora pre toga k puta da se upiše. To nije prosek po sreći, kao kod ${concept("hes-tabela", "heš tabele")}, nego garancija za svaki niz naredbi. Zove se <b>amortizovana</b> složenost.</p>`],
      ["Najskuplja pojedinačna naredba", `
        <p>Prosek ne govori ništa o jednoj naredbi. Upiši 100 elemenata, pa pozovi ${code("pop")}: taj jedan poziv prebaci svih 100, a sledećih 99 nijedan. <b>Najgori slučaj jedne naredbe je O(n)</b>, isto kao kod ostala dva rešenja. Razlika je što se ovde dogodi jednom na n elemenata, a kod njih svaki put. U poređenju postoji posebno merenje za to.</p>`],
      ["Zamke", `
        <ul><li><b>${code("peek")} mora da presipa isto kao ${code("pop")}.</b> Ako samo pogleda ${code("outbox")}, na praznom izlaznom steku nema šta da vrati, iako red nije prazan. Zato je presipanje izdvojeno u ${code("refill")}.</li>
        <li><b>${code("empty")} pita oba steka.</b></li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek")} prima ${code("&mut self")}, jer sme da presipa. Pozivaocu to smeta ako ima samo deljenu referencu. Tada se uz red pamti i vrednost sa dna ulaznog steka, i ${code("peek")} ne menja ništa.</li>
        <li>Presipanje bi bilo kraće kao ${code("mem::swap")} pa ${code("outbox.reverse()")}, bez rasta niza, ali ${code("reverse")} nije radnja steka.</li>
        <li>${concept("vec", "Vec")} posle pražnjenja zadrži mesto, pa kasnija presipanja ne zauzimaju novu memoriju.</li>
        <li>${concept("default", "Default")} je tu zbog Clippy-ja, koji ga traži uz ${code("new()")} bez argumenata.</li></ul>`],
    ],
  };

  LC.start({
    number: 232, title: "Implement Queue using Stacks", difficulty: "Lako", url: "https://leetcode.com/problems/implement-queue-using-stacks/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: red je u svakom jeziku gotov (u Rustu VecDeque), i nema razloga da se pravi od stekova",
      summary: "Red sa push, pop, peek i empty, napravljen od samo dva steka.",
      topics: ["Queue", "Stack"],
      techniques: ["Two stacks"],
      structures: ["Stack", "Vec"],
      rust: ["Default", "impl and methods", "push and pop", "while let"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe", size: 60 }],
      presets: [
        { label: "Upis dok stariji još čekaju", values: { ops: "push(4) push(7) push(2) peek pop push(9) pop pop pop empty" } },
        { label: "LeetCode 1", values: { ops: "push(1) push(2) peek pop empty" } },
        { label: "Sve unutra, pa sve napolje", values: { ops: "push(7) push(3) push(9) push(5) pop pop pop pop empty" } },
        { label: "Naizmenično", values: { ops: "push(3) push(6) pop push(1) pop push(8) pop push(2) pop pop" } },
        { label: "Samo gledanje čela", values: { ops: "push(5) push(9) push(1) peek peek peek pop peek" } },
        { label: "Osam upisa, pa jedno čitanje", values: { ops: "push(1) push(2) push(3) push(4) push(5) push(6) push(7) push(8) pop pop" } },
      ],
      parse({ ops }) {
        const list = [], re = /(push)\s*\(\s*(-?\d+)\s*\)|(pop|peek|empty)(?:\s*\(\s*\))?/gi;
        let d = 0;
        const rest = ops.replace(re, (_, push, val, other) => {
          if (push) {
            if (+val < 1 || +val > 9) throw new Error("push: po zadatku su vrednosti od 1 do 9.");
            list.push({ op: "push", val: +val }); d++;
          } else {
            const op = other.toLowerCase();
            if (!d && op !== "empty") throw new Error(`${op}: red je prazan, a zadatak to ne dozvoljava.`);
            list.push({ op }); if (op === "pop") d--;
          }
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: oblik je push(x), pop, peek ili empty, odvojeni razmakom.");
        if (!list.length || list.length > MAX_OPS) throw new Error(`naredbe: za prikaz od 1 do ${MAX_OPS} naredbi.`);
        return { ops: list };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_OPS), ops = [], bias = 0.35 + rnd() * 0.5; let d = 0;
        while (ops.length < n) {
          const r = rnd();
          if (r < bias) { ops.push({ op: "push", val: 1 + Math.floor(rnd() * 9) }); d++; } else if (d && rnd() < 0.6) { ops.push({ op: "pop" }); d--; } else ops.push({ op: d && rnd() < 0.6 ? "peek" : "empty" });
        }
        return { ops };
      },
      valid: ({ ops }, ans) => JSON.stringify(ans) === JSON.stringify(run(ops)),
    },
    scenes: [task, eager, round, lazy],
    compare: {
      nLabel: "najveća dužina reda", race: [10, 30, 100, 1000, 3000],
      layouts: [["fill", "sve unutra, pa sve napolje"], ["swing", "upis i čitanje naizmenično"], ["worst", "najskuplja pojedinačna naredba"]],
      benchNote: "Prva dva prikaza su vreme po naredbi, uz pravljenje i brisanje reda. „Sve unutra, pa sve napolje“: n puta <code>push</code>, pa n puta <code>peek</code> i <code>pop</code>. „Naizmenično“: prvo n upisa, pa 2n puta <code>push</code>, <code>peek</code>, <code>pop</code>. Treći je jedna jedina naredba nad redom od n elemenata, za svako rešenje ona koja mu je najskuplja: <code>push</code> kod presipanja pri upisu, inače <code>pop</code>. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Zadatak dozvoljava najviše 100 poziva, pa su veće dužine tu samo da pokažu rast.",
      verdictTitle: "Izabrano: lenjo presipanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v * 10) / 10), us = (v) => num(Math.round(v / 100) / 10);
        const kinds = { fill: "sve unutra pa napolje", swing: "naizmenično", worst: "jedna naredba" }, others = { eager_push: "presipanje pri upisu", round_trip: "tamo i nazad" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(others).flatMap((s) => bench[l].filter((b) => b[s] < b.lazy_transfer * 0.95).map((b) => `${others[s]}, ${kinds[l]}, n = ${num(b.n)}: ${ns(b[s])} prema ${ns(b.lazy_transfer)} ns`)));
        const f = at("fill", 100), s = at("swing", 100), F = at("fill", 3000), S = at("swing", 3000), w = at("worst", 100), V = at("worst", 3000);
        return `<p>Jedino kod kog prosečna naredba ne poskupljuje sa dužinom reda. Za red od 100 elemenata traje ${ns(f.lazy_transfer)} ns po naredbi kad se napuni pa isprazni, a ${ns(s.lazy_transfer)} ns kad se upisi i čitanja smenjuju. Za 3.000 elemenata je ${ns(F.lazy_transfer)} i ${ns(S.lazy_transfer)} ns.</p>
        <ul><li><b>Zašto ne presipanje pri upisu:</b> za 100 elemenata je ${x(f.eager_push, f.lazy_transfer)} i ${x(s.eager_push, s.lazy_transfer)} puta sporije, a za 3.000 već ${x(F.eager_push, F.lazy_transfer)} i ${x(S.eager_push, S.lazy_transfer)} puta.</li>
        <li><b>Zašto ne tamo i nazad:</b> za 100 elemenata je ${x(f.round_trip, f.lazy_transfer)} i ${x(s.round_trip, s.lazy_transfer)} puta sporije. Svaki ${code("peek")} pred ${code("pop")} okrene ceo red još jednom.</li>
        <li><b>Najskuplja pojedinačna naredba:</b> i ovde je O(n). Jedan ${code("pop")} koji presipa 100 elemenata traje ${ns(w.lazy_transfer)} ns, a 3.000 elemenata ${us(V.lazy_transfer)} µs, što je ${num(Math.round(V.lazy_transfer / F.lazy_transfer))} puta više od prosečne naredbe na toj dužini. Najskuplja naredba kod presipanja pri upisu traje ${us(V.eager_push)} µs, a kod tamo i nazad ${us(V.round_trip)} µs. Izabrano dakle ne uklanja skupu naredbu, nego je čini retkom.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni od jednog drugog rešenja nije sporije za više od 5 %, ni u proseku ni u najskupljoj naredbi."}</li>
        <li><b>Koliko košta samo ograničenje:</b> ${code("VecDeque")}, bez ijednog steka, za 100 elemenata traje ${ns(f.plain)} i ${ns(s.plain)} ns po naredbi. Izabrano je ${x(f.lazy_transfer, f.plain)} i ${x(s.lazy_transfer, s.plain)} puta sporije, i uz to povremeno mora da presipa. U programu se zato uzima ${code("VecDeque")}.</li></ul>`;
      },
      article: [
        ["Ko plaća prebacivanje", `
          <table><thead><tr><th>rešenje</th><th>push</th><th>pop</th><th>peek</th><th>100 upisa, pa 100 pop</th></tr></thead><tbody>
          <tr><td>pri upisu</td><td>O(n)</td><td>O(1)</td><td>O(1)</td><td>9.900 prebacivanja</td></tr>
          <tr><td>tamo i nazad</td><td>O(1)</td><td>O(n)</td><td>O(n)</td><td>10.000</td></tr>
          <tr><td>lenjo</td><td>O(1)</td><td>O(1) u proseku</td><td>O(1) u proseku</td><td>100</td></tr></tbody></table>
          <p>Prva dva posle svake naredbe vraćaju strukturu u jedan te isti oblik. Lenjo dozvoljava dva oblika odjednom, i otuda razlika.</p>`],
        ["Prosek i pojedinačna naredba", `
          <p>„O(1) u proseku“ je obećanje o zbiru. Ako program obradi milion poruka, ukupno vreme je srazmerno milionu, i to je sve što većini treba. Ali ako svaka pojedina poruka ima rok (zvuk, igra, upravljanje motorom), jedno dugo presipanje ga probije, a prosek to sakrije.</p>
          <p>Ista priča važi i za ${concept("vec", "Vec")} i ${concept("vecdeque", "VecDeque")}: kad popune zauzeto mesto, jedan ${code("push")} preseli sve na veće. Tamo pomaže ${concept("with-capacity", "with_capacity")}, jer se mesto obezbedi unapred. Presipanje se tako ne može izbeći.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stvaran program:</b> ${concept("vecdeque", "VecDeque")}.</li>
          <li><b>Zadatak na razgovoru:</b> lenjo, uz rečenicu zašto svaki element pređe najviše jednom. To je ono što se zapravo pita.</li>
          <li><b>Isti raspored, stvarna korist:</b> red koji uz elemente zna i njihov maksimum, najveći zajednički delilac ili bilo šta drugo što se lako dodaje, a ne može da se oduzme. Objašnjeno na stranici ${concept("dva-steka", "Dva steka")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedan stek i rekurzija.</b> ${code("pop")} skine vrh, pozove sam sebe, pa vrh vrati. Drugi stek nije nestao, nego je postao stack poziva. Posao je isti kao kod tamo i nazad.</li>
          <li><b>Zapamćeno čelo.</b> Uz dno ulaznog steka se čuva i njegova vrednost, pa ${code("peek")} nikad ne presipa. Korisna sitnica, ali isto rešenje.</li>
          <li><b>O(1) i za svaku pojedinačnu naredbu.</b> Moguće je, tako što se presipa po malo uz svaku naredbu, pre nego što izlazni stek ostane prazan. Dok to traje, postoje i stara i nova verzija reda, pa treba više od dva steka, a zadatak dozvoljava dva.</li></ul>`],
      ],
    },
  });
})();
