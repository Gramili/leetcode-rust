// Rotate List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const big = (n) => n.toLocaleString("sr-Latn");
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const rotated = (v, s) => [...v.slice(v.length - s), ...v.slice(0, v.length - s)];

  // ---------- zajedničko crtanje ----------
  // Iza poslednjeg čvora je nacrtan i kraj liste, pa mesta ima jedno više.
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /**
   * Niz povezanih čvorova od mesta `at`. `ids` su redni brojevi u polaznoj listi, pa čvor zadržava ključ
   * i vidi se kako putuje. Svaki čvor crta vezu ka sledećem; poslednji ka None ako je `none`.
   */
  function chain(v, ids, at, y, state = () => "idle", { none = false, id = "a" } = {}) {
    const len = v.length, m = [];
    ids.forEach((n, i) => {
      m.push(mark.cell(id + n, X(at + i, len), y, CW, CH, v[n], { size: String(v[n]).length > 3 ? 15 : 19, state: state(n) }));
      if (i + 1 < ids.length || none) m.push(mark.link(`${id}l${n}`, X(at + i, len) + CW + 4, y + CH / 2, X(at + i + 1, len) - 5, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell(`${id}none${y}`, X(at + ids.length, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  /** Objašnjenje ostatka; koristi ga svako rešenje. */
  const turns = (k, n) => (k < n ? `k = ${big(k)} je manje od dužine, pa ostaje isto` : `${big(k)} = ${big(Math.floor(k / n))} · ${n} + ${k % n}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Data je povezana lista i broj <code>k</code>. Pomeri listu za <code>k</code> mesta udesno: čvor koji ispadne sa kraja vraća se na početak.",
    frames({ v, k }) {
      const n = v.length, f = [];
      if (!n) return [{ s: 0, answer: [], say: `Lista je prazna, pa nema šta da se pomera. Odgovor je prazna lista, ma koliko bilo k. Ovaj slučaj mora da se obradi posebno, jer se inače deli nulom.` }];
      const s = k % n, out = rotated(v, s);
      f.push({ s: 0, say: `Lista je ${arrows(v)}, a k = ${big(k)}. Jedno pomeranje znači: poslednji čvor, ${v[n - 1]}, prelazi na početak, a svi ostali se pomere za jedno mesto udesno.` });
      f.push({ s: 0, text: k < n ? `k = ${k}` : `${big(k)} = ${big(Math.floor(k / n))} · ${n} + ${s}`, say: k < n ? `Pošto je k manje od dužine ${n}, pomeranja ima tačno ${k}.` : `Posle ${n} ${plural(n, "pomeranja", "pomeranja", "pomeranja")} svaki čvor je opet na svom mestu. Zato je važan samo ostatak: ${turns(k, n)}. Dovoljno je pomeriti za ${places(s)}.` });
      if (s) f.push({ s: 0, mark: s, text: `pomeraj: ${s}`, say: s === 1 ? `Na početak prelazi samo poslednji čvor, ${v[n - 1]}.` : `Na početak prelazi poslednjih ${nodes(s)}, i to <b>istim redom</b> kojim stoje: ${arrows(v.slice(n - s))}. Pomeranje jedan po jedan ih ne obrće, iako tako može da izgleda.` });
      f.push({ s, mark: s, done: true, answer: out, text: `pomeraj: ${s}`, say: s ? `Rezultat je ${arrows(out)}. Lista je samo presečena na jednom mestu, i dva dela su zamenila mesta.` : `Lista ostaje ista: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, ids = rotated(range(0, n), f.s);
      return [counter(n ? `čvorova: ${n}` : "prazna lista"), ...chain(v, ids, 0, 90, (i) => (f.mark && i >= n - f.mark ? (f.done ? "found" : "active") : "idle"), { none: true }), ...formula(200, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red ljudi na traci koja se vrti ukrug. Za jedno pomeranje poslednji u redu pređe na čelo. Posle k pomeranja na čelu je poslednjih k ljudi, i dalje u istom međusobnom redosledu.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5,  k = 2   ->  4 → 5 → 1 → 2 → 3
0 → 1 → 2,          k = 4   ->  2 → 0 → 1</pre>`],
      ["k je mnogo veće od liste", `
        <p>Lista ima najviše 500 čvorova, a k ide do 2.000.000.000. Pošto se posle n pomeranja sve vraća na početno stanje, bitan je samo ostatak ${code("k % n")}. To je ista misao kao na stranici ${concept("ciklus-i-korak", "Ciklus i korak")}.</p>
        <p>Ko to previdi, dobije program koji za najveće k radi dve milijarde krugova, a rezultat bi bio isti i posle najviše 499.</p>`],
      ["Zamke", `
        <ul><li><b>Prazna lista.</b> Dužina je nula, a ${code("k % 0")} prekida program. Zadatak prazne liste dozvoljava.</li>
        <li><b>Ceo broj krugova.</b> Za k = n ostatak je nula, i lista se ne menja. Rešenje koje bez provere traži „nov poslednji čvor“ tu lako ode korak predaleko.</li>
        <li><b>Smer.</b> Pomera se udesno. Pomeranje za s udesno je isto što i za n − s ulevo, i ta dva broja se lako zamene.</li></ul>`],
      ["Gde se seče", `
        <p>Sa ostatkom s = ${code("k % n")}, ispred reza ostaje n − s čvorova, a iza njega je s čvorova. Rezultat se dobija kad drugi deo stane ispred prvog:</p>
        <pre>A B C | D E     n = 5, s = 2
D E | A B C</pre>
        <p>Menjaju se samo tri mesta: početak liste, veza na rezu i veza na kraju. Sve ostale veze su već dobre.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 500, a vrednosti su od −100 do 100 i smeju da se ponavljaju.</li>
        <li>k je od 0 do 2 · 10⁹, i to staje u ${code("i32")}, čiji je najveći broj 2.147.483.647.</li></ul>`],
    ],
  };

  // ---------- 1. jedan po jedan ----------
  const oneByOne = {
    id: "jedan_po_jedan", tab: "1. Jedan po jedan", name: "Jedan po jedan", file: "one_by_one", title: "Uradi tačno ono što piše", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako pomeranje se nađe poslednji čvor, izvadi se i stavi na početak. Pre toga se od k uzme samo ostatak.",
    pro: "Prati tekst zadatka od reči do reči i ne traži dodatnu memoriju", con: "Za svako pomeranje se ponovo hoda kroz celu listu",
    why: [["Prednost", "Teško je pogrešiti, pa služi kao provera ostalih rešenja."], ["Mana", "Za 500 čvorova i 250 pomeranja to je 125.000 koraka, a dovoljno je hiljadu."]],
    frames({ v, k }) {
      const n = v.length, f = [];
      let order = range(0, n), walked = 0;
      const snap = (o) => f.push({ order: [...order], walked, ...o });
      walked = n;
      snap({ hl: ["length += 1;"], say: n ? `Prvo se izbroje čvorovi. Ima ih ${n}. Bez toga ne bi moglo da se zna koliko pomeranja je suvišno.` : "Brojanje odmah staje, jer čvorova nema." });
      if (!n) { snap({ answer: [], done: true, hl: ["if length == 0 {"], say: "Dužina je nula, pa se vraća prazna lista. Bez ove provere bi sledeći red delio nulom." }); return f; }
      const s = k % n;
      snap({ text: turns(k, n), hl: ["for _ in 0..k % length {"], say: s ? `Broji se samo ostatak: ${turns(k, n)}. Krugova petlje će biti ${s}.` : `${turns(k, n)}. Ostatak je nula, pa se petlja ne izvrši nijednom.` });
      for (let i = 0; i < s; i++) {
        const last = order[n - 1];
        walked += n;
        snap({ slot: n - 1, i, hl: ["while slot.as_ref().unwrap().next.is_some() {"], say: i === 0 ? `Poslednji čvor se ne vidi sa početka. Do njega se ide čvor po čvor, i tako ${code("slot")} stigne do mesta u kom stoji ${v[last]}.` : `Opet isti hod od početka do kraja. Sada je poslednji ${v[last]}.` });
        order = [last, ...order.slice(0, -1)];
        snap({ moved: last, i, hl: ["let mut last = slot.take().unwrap();", "last.next = head;", "head = Some(last);"], say: i === 0 ? `${code("take")} ga izvadi, a na njegovom mestu ostane ${code("None")}, pa je lista odmah pravilno završena. Zatim se cela lista zakači iza njega, i on postaje početak.` : `${v[last]} prelazi na početak.` });
      }
      snap({ done: true, answer: order.map((i) => v[i]), hl: ["for _ in 0..k % length {"], say: `Pomeranja su gotova: ${arrows(order.map((i) => v[i]))}. Ukupno je pređeno ${big(walked)} ${plural(walked, "čvor", "čvora", "čvorova")}, računajući i brojanje.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(`pređeno čvorova: ${f.walked}`), ...chain(v, f.order, 0, 100, (i) => (f.done ? "found" : f.slot != null && i === f.order[n - 1] ? "active" : i === f.moved ? "found" : "idle"), { none: true })];
      if (f.slot != null) m.push(spot("slot", f.slot, n, 84, "slot"));
      if (f.i != null) m.push(mark.text("round", W / 2, 190, `${f.i + 1}. pomeranje`, { anchor: "middle", cls: "label", size: 15 }));
      return [...m, ...formula(230, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak opisuje pomeranje za jedno mesto. Program radi baš to, onoliko puta koliko treba. Nema nikakvog zaključivanja unapred gde će koji čvor završiti.</p>`],
      ["Zašto je tačno", `
        <p>Jedan krug petlje je po definiciji jedno pomeranje. Posle n krugova je svaki čvor prošao kroz sva mesta i vratio se, pa se uzima samo ostatak. Više ništa nema da se dokazuje, i zato je ovo rešenje dobro za proveru drugih.</p>`],
      ["Gde odlazi vreme", `
        <p>Skupo je samo traženje kraja. Samo premeštanje su tri upisa. Ali čvor zna jedino za sledećeg, pa do poslednjeg nema prečice, i hod se ponavlja za svako pomeranje.</p>
        <p>Još je gore to što se svaki put prolazi kroz iste čvorove. Za s pomeranja bi bilo dovoljno jednom doći do mesta gde počinje poslednjih s čvorova. To je ideja četvrtog rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Najviše n − 1 pomeranje, i svako pređe n čvorova. Za 500 čvorova i pomeraj 499 to je blizu 250.000 koraka.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa.</p>
        <p>Bez ostatka bi vreme bilo O(k · n). Za najveće dozvoljeno k i n to je bilion koraka, dakle bar sat vremena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U petlji ${code("while")} se prvo gleda kroz ${code("as_ref")}, a tek onda pomera kroz ${code("as_mut")}. Uslov sme samo da čita, jer bi promenljiva referenca iz uslova smetala onoj iz tela. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("last.next = head")} preuzme celu listu, pa je ${code("head")} na trenutak prazan. Već sledeći red u njega upisuje novu vrednost, i kompajler to prihvata.</li>
        <li>${code("unwrap")} ovde ne može da prekine program: dužina je bar jedan, a petlja staje na čvoru iza kog nema drugog.</li></ul>`],
    ],
  };

  // ---------- 2. čvorovi u nizu ----------
  const vector = {
    id: "niz", tab: "2. Čvorovi u nizu", name: "Čvorovi u nizu", file: "node_vector", title: "Neka pomera gotova metoda", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi se otkače i stanu u <code>Vec</code>. Isečci imaju metodu <code>rotate_right</code>, koja radi tačno ono što zadatak traži. Zatim se čvorovi ponovo povežu.",
    pro: "Sam pomeraj je jedan red, i dužina se zna bez brojanja", con: "Zauzima niz i ponovo pravi sve veze, a menjaju se samo tri",
    why: [["Prednost", "Jedini deo koji se lako pogreši prepušten je standardnoj biblioteci."], ["Mana", "Za svaki čvor se čuva još jedna adresa."]],
    frames({ v, k }) {
      const n = v.length, f = [{ taken: 0, hl: ["let mut nodes = Vec::new()"], say: "Pomoćni niz je na početku prazan. U njega ulaze sami čvorovi, dakle njihove adrese, a ne kopije vrednosti." }];
      for (let i = 0; i < n; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači od ostatka i uđe u niz. ${code("take")} je izvadio sve što je bilo iza njega, pa čvor u niz ulazi sam.` : i === n - 1 ? `I poslednji čvor, ${v[i]}, je u nizu. Dužina ${n} se sada čita iz samog niza.` : `Na redu je čvor ${v[i]}.` });
      if (!n) { f.push({ taken: 0, done: true, answer: [], hl: ["if nodes.is_empty() {"], say: "Niz je ostao prazan, pa se odmah vraća prazna lista. Sledeći red bi delio nulom." }); return f; }
      const s = k % n, out = rotated(v, s);
      f.push({ taken: n, text: turns(k, n), hl: ["let shift = k as usize % nodes.len();"], say: `${turns(k, n)}. Ostatak ovde nije samo ušteda: ${code("rotate_right")} prekida program ako dobije više od dužine niza.` });
      f.push({ taken: n, s, spun: true, hl: ["nodes.rotate_right(shift);"], say: s ? `Poslednjih ${nodes(s)} prelazi na početak, a ostali se pomere za ${places(s)} udesno. Menjaju se samo adrese u nizu. Sami čvorovi u memoriji ostaju gde jesu.` : "Pomeraj je nula, pa se u nizu ništa ne menja." });
      for (let i = n - 1; i >= 0; i--) f.push({ taken: n, s, spun: true, built: i, hl: ["node.next = head;", "head = Some(node);"], say: i === n - 1 ? `Povezuje se od kraja. ${code("pop")} daje ${out[i]}, i iza njega je kraj liste.` : i === 0 ? `Poslednji izlazi ${out[0]}, i on je početak nove liste.` : `Čvor ${out[i]} dobija sve dosad povezano iza sebe.` });
      f.push({ taken: n, s, spun: true, built: 0, done: true, answer: out, hl: ["while let Some(mut node) = nodes.pop()"], say: `Niz je prazan, pa petlja staje. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, order = rotated(range(0, n), f.s ?? 0), m = [counter(f.done ? "gotovo" : f.built != null ? "3. poveži čvorove od kraja" : f.spun ? "2. pomeri niz" : "1. otkači čvorove")];
      m.push(label("1", 48, "head"), label("2", 148, "nodes"), label("3", 250, "nova lista"));
      if (f.built == null) m.push(...chain(v, range(f.taken, n), f.taken, 56, () => "idle", { none: true }));
      const S = 56, left = W / 2 - (n * S) / 2;
      order.forEach((i, p) => { if (i < f.taken && (f.built == null || p < f.built)) m.push(mark.cell("v" + i, left + p * S, 156, CW, CH, v[i], { size: String(v[i]).length > 3 ? 15 : 19, sub: p, state: f.spun ? (i >= n - f.s ? "found" : "seen") : i === f.at ? "active" : "seen" })); });
      if (f.built != null) m.push(...chain(v, order.slice(f.built), f.built, 262, (i) => (f.done || i === order[f.built] ? "found" : "idle"), { none: true, id: "r" }));
      return [...m, ...formula(300, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pomeranje je teško samo zato što se do kraja liste ne može doći odmah. U nizu taj problem ne postoji, a standardna biblioteka ima gotovu metodu: ${concept("rotate-left-i-rotate-right", "rotate_right")}. Cena je prelazak iz liste u niz i nazad.</p>`],
      ["Zašto je tačno", `
        <p>Redosled u nizu je isti kao u listi. Metoda premešta poslednjih ${code("shift")} elemenata na početak, i ne menja međusobni redosled ni jednog ni drugog dela. Povezivanje od poslednjeg ka prvom daje listu baš tim redom.</p>`],
      ["Kako radi gotova metoda", `
        <p>Ne pravi drugi niz. U zavisnosti od veličina bira između nekoliko postupaka, od kojih je jedan zamena blokova, a drugi kretanje po ciklusima kao kod ${concept("ciklicna-zamena", "ciklične zamene")}. Svaki element se premesti stalan broj puta, pa je vreme O(n), a dodatna memorija mala i stalna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tri prolaza: otkači, pomeri, poveži. Za 500 čvorova je to oko 1.500 koraka, bez obzira na k.</p>
        <p><b>Memorija, O(n)</b> za niz adresa. Za 500 čvorova je to 4.000 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Niz je tipa ${code("Vec&lt;Box&lt;ListNode&gt;&gt;")}. ${code("rotate_right")} pomera adrese od po 8 bajtova.</li>
        <li>${code("while let Some(mut node) = head")} preuzme čvor iz ${code("head")}, a u istom krugu se u ${code("head")} upiše ostatak. Zato je sledeći krug dozvoljen. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("k as usize")} je ovde bezbedno, jer zadatak garantuje da k nije negativno.</li></ul>`],
    ],
  };

  // ---------- 3. tri obrtanja ----------
  const reversals = {
    id: "tri_obrtanja", tab: "3. Tri obrtanja", name: "Tri obrtanja", file: "three_reversals", title: "Obrni sve, pa svaki deo posebno", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Kad se cela lista obrne, poslednjih s čvorova dođe napred, ali naopako. Još jedno obrtanje svakog dela vrati im pravi redosled.",
    pro: "Koristi samo jednu operaciju, i dodatne memorije nema", con: "Svaki čvor se premesti dvaput, a većina veza na kraju ostaje ista",
    why: [["Prednost", "Isti trik radi i za nizove, gde se često i traži."], ["Mana", "Upisuje 2n veza tamo gde su dovoljne tri."]],
    frames({ v, k }) {
      const n = v.length, f = [], s = n ? k % n : 0, all = range(0, n).reverse();
      const MOVE = ["node.next = onto;", "onto = Some(node);"];
      f.push({ phase: 0, from: range(0, n), onto: [], hl: ["reverse(head, i32::MAX)"], say: n ? `Funkcija ${code("reverse")} skida čvorove sa početka jedne liste i slaže ih na početak druge. Ko je prvi skinut, završi najdublje, pa se redosled obrne. Prvo ide cela lista.` : `${code("reverse")} nema šta da skine i vraća dužinu nula.` });
      if (!n) { f.push({ phase: 0, from: [], onto: [], done: true, answer: [], hl: ["if length == 0 {"], say: "Lista je prazna, pa se vraća prazna lista, pre nego što bi došlo do deljenja nulom." }); return f; }
      for (let i = 0; i < n; i++) f.push({ phase: 1, from: range(i + 1, n), onto: range(0, i + 1).reverse(), now: i, hl: MOVE, say: i === 0 ? `Čvor ${v[0]} se skida sa stare liste i postaje jedini u novoj.` : i === n - 1 ? `Poslednji je ${v[i]}, i sada je on na početku. Usput je izbrojano i da čvorova ima ${n}, pa poseban prolaz za brojanje ne treba.` : `${v[i]} ide ispred ${v[i - 1]}.` });
      f.push({ phase: 1, from: [], onto: all, split: s, text: turns(k, n), hl: ["let shift = k % length;"], say: s ? `${turns(k, n)}. Prvih ${nodes(s)} u obrnutoj listi su baš oni koji treba da budu napred, samo naopako.` : `${turns(k, n)}. Pomeraj je nula, pa će drugo obrtanje biti prazno, a treće će samo vratiti listu u početno stanje.` });
      for (let i = 1; i <= s; i++) f.push({ phase: 2, from: all.slice(i), onto: all.slice(0, i).reverse(), now: all[i - 1], split: s, hl: i === 1 ? ["reverse(reversed, shift)"] : MOVE, say: i === 1 ? `Drugo obrtanje: samo prvih ${s}. Čvor ${v[all[0]]} kreće novu listu.` : `${v[all[i - 1]]} ide ispred ${v[all[i - 2]]}.${i === s ? ` Prvi deo je gotov: ${arrows(v.slice(n - s))}.` : ""}` });
      const front = range(n - s, n), rest = all.slice(s);
      for (let i = 1; i <= rest.length; i++) f.push({ phase: 3, front, from: rest.slice(i), onto: rest.slice(0, i).reverse(), now: rest[i - 1], split: s, hl: i === 1 ? ["reverse(back, length)"] : MOVE, say: i === 1 ? `Treće obrtanje: ostatak liste. Kreće od ${v[rest[0]]}.` : `${v[rest[i - 1]]} ide ispred ${v[rest[i - 2]]}.${i === rest.length ? " I drugi deo je u dobrom redosledu." : ""}` });
      const out = rotated(v, s);
      f.push({ phase: 4, order: rotated(range(0, n), s), answer: out, split: s, hl: ["slot = &mut node.next;", "*slot = back;"], say: s ? `Još se dođe do kraja prvog dela, i tu se zakači drugi. Rezultat: ${arrows(out)}.` : `Prvi deo je prazan, pa je drugi cela lista: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(["", "1. obrni sve", "2. obrni prvi deo", "3. obrni ostatak", "spoji delove"][f.phase])];
      const own = (i) => (f.split != null && i >= n - f.split ? "active" : "idle");
      if (f.phase === 4) return [...m, ...chain(v, f.order, 0, 70, () => "found", { none: true })];
      if (!n) return [...m, ...chain(v, [], 0, 70, undefined, { none: true })];
      m.push(label("1", 62, f.phase < 2 ? "stara lista" : "još nije okrenuto"), label("2", 168, "nova lista"));
      const at = n - f.from.length;
      if (f.from.length) m.push(...chain(v, f.from, at, 72, f.phase < 2 ? () => "idle" : own, { none: true }));
      if (f.onto.length) m.push(...chain(v, f.onto, 0, 178, (i) => (i === f.now ? "found" : f.split != null && f.phase === 1 ? own(i) : "seen"), { none: true }));
      if (f.front?.length) m.push(label("3", 252, "prvi deo, gotov"), ...chain(v, f.front, 0, 262, () => "active", { none: true }));
      return [...m, ...formula(284, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Lista je A B, gde je B poslednjih s čvorova. Treba dobiti B A. Obrtanjem cele liste se dobije obrnuto B, pa obrnuto A. Delovi su na pravim mestima, a unutar svakog je redosled pogrešan. Još jedno obrtanje svakog dela ga popravi.</p>
        <pre>1 2 3 | 4 5      A B
5 4 | 3 2 1      sve obrnuto
4 5 | 1 2 3      svaki deo obrnut</pre>`],
      ["Zašto je tačno", `
        <p>Dva obrtanja jedno za drugim se poništavaju. Svaki čvor učestvuje u tačno dva: u obrtanju cele liste i u obrtanju svog dela. Zato je redosled unutar dela na kraju isti kao na početku. Promenilo se jedino to koji deo je prvi, a to je uradilo prvo obrtanje.</p>`],
      ["Odakle ovaj trik", `
        <p>Kod nizova je ovo uobičajen način da se elementi pomere bez drugog niza, jer se obrtanje niza radi zamenom krajeva. Kod liste ta prednost nestaje. Veza na rezu se može promeniti direktno, pa obrtanje nije potrebno. Ovde stoji jer pokazuje istu misao na drugoj strukturi, i jer se pomoćna funkcija koristi tri puta bez izmene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se premesti dvaput, a na kraju se još pređe prvi deo. Za 500 čvorova i pomeraj 250 to je 1.250 koraka, i u 1.000 od njih se menja veza.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa, nezavisno od dužine.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija preuzima listu i vraća tri stvari: obrnut deo, ostatak i broj premeštenih. Vraćanje trojke je prirodnije od promenljivih referenci, jer vlasništvo i inače prelazi.</li>
        <li>${code("let Some(mut node) = from else { break };")} izlazi iz petlje kad liste nestane. Zato se prvi put može tražiti ${code("i32::MAX")} čvorova, dakle svi. Vidi ${concept("let-else", "let else")}.</li>
        <li>Skidanje sa jedne i stavljanje na drugu listu je obično ${concept("obrtanje-povezane-liste", "obrtanje povezane liste")}, samo sa ograničenim brojem koraka.</li></ul>`],
    ],
  };

  // ---------- 4. jedan rez ----------
  const cut = {
    id: "jedan_rez", tab: "4. Jedan rez", name: "Jedan rez", file: "cut_and_join", best: true, technique: ["In-place modification"], title: "Preseci na pravom mestu i zameni delove", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Poslednjih s čvorova već stoji zajedno i u dobrom redosledu. Dovoljno je otkačiti ih odjednom i staviti ih ispred ostalih.",
    pro: "Menja tačno tri veze, a ostale ni ne dira", con: "Kroz listu se prođe dvaput: jednom za dužinu, jednom do reza i kraja",
    why: [["Prednost", "Posao ne zavisi od toga da li se pomera jedan čvor ili pola liste."], ["Zamka", "Prazna lista i ceo broj krugova se rešavaju pre reza."]],
    frames({ v, k }) {
      const n = v.length, f = [];
      f.push({ step: "count", hl: ["length += 1;"], say: n ? `Prvi prolaz samo broji: ${nodes(n)}. Mesto reza se računa od kraja, a kraj se u povezanoj listi ne vidi dok se do njega ne dođe.` : "Brojanje odmah staje, jer čvorova nema." });
      if (!n) { f.push({ step: "done", answer: [], hl: ["if length == 0 {"], say: "Dužina je nula, pa se vraća prazna lista. Bez ove provere bi se delilo nulom." }); return f; }
      const s = k % n, out = rotated(v, s);
      f.push({ step: "count", text: turns(k, n), hl: ["let shift = k % length;"], say: `${turns(k, n)}. ${s ? `Na početak prelazi poslednjih ${nodes(s)}, a ispred reza ostaje ${n} − ${s} = ${n - s}.` : "Ostatak je nula."}` });
      if (!s) { f.push({ step: "done", answer: out, hl: ["if shift == 0 {"], say: `Pomeraj je ceo broj krugova, pa je lista već tačna i vraća se netaknuta: ${arrows(out)}.` }); return f; }
      f.push({ step: "walk", at: 0, text: `do reza: ${n - s}`, hl: ["let mut cut = &mut head;"], say: `${code("cut")} nije čvor, nego <b>mesto</b> u kom čvor stoji. Na početku je to ${code("head")}. Treba ga pomeriti ${n - s} ${plural(n - s, "put", "puta", "puta")}.` });
      for (let i = 1; i <= n - s; i++) f.push({ step: "walk", at: i, text: `do reza: ${n - s - i}`, hl: ["cut = &mut cut.as_mut().unwrap().next;"], say: i === 1 ? `Korak napred: ${code("cut")} je sada polje ${code("next")} čvora ${v[0]}.` : i === n - s ? `${code("cut")} je polje ${code("next")} čvora ${v[i - 1]}. On će u rezultatu biti poslednji, i baš ova veza se prekida.` : `Sada je polje ${code("next")} čvora ${v[i - 1]}.` });
      f.push({ step: "cut", hl: ["let mut tail = cut.take();"], say: `${code("take")} odnese sve iza reza, a na mestu ostavi ${code("None")}. Time je prvi deo već pravilno završen, pa nema posebnog koraka „postavi kraj“.` });
      for (let i = 1; i <= s; i++) f.push({ step: "cut", end: i, hl: ["end = &mut node.next;"], say: i === 1 ? `Sada treba doći do kraja otkačenog dela, da bi se tu zakačio stari početak. ${code("end")} prelazi iza ${v[n - s]}.` : `${code("end")} prelazi iza ${v[n - s + i - 1]}.${i === s ? " To je kraj." : ""}` });
      f.push({ step: "done", s, answer: out, hl: ["*end = head;"], say: `Na kraj otkačenog dela upisuje se stari početak, i vraća se ${code("tail")}: ${arrows(out)}. Promenjene su samo dve veze i početak liste.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [];
      m.push(counter({ count: "1. izbroj čvorove", walk: "2. nađi mesto reza", cut: "3. preseci i nađi kraj", done: "gotovo" }[f.step]));
      if (f.step === "done") return [...m, ...chain(v, rotated(range(0, n), f.s ?? 0), 0, 90, () => "found", { none: true })];
      if (f.step !== "cut") {
        m.push(...chain(v, range(0, n), 0, 90, () => "idle", { none: true }));
        if (f.at != null) m.push(spot("cut", f.at, n, 74, "cut"));
        return [...m, ...formula(220, f.text)];
      }
      const p = f.split;
      return [...m, label("h", 92, "head"), label("t", 182, "tail"), ...chain(v, range(0, p), 0, 90, () => "idle", { none: true }), ...chain(v, range(p, n), p, 180, (i) => (f.end && i === p + f.end - 1 ? "active" : "compare"), { none: true, id: "a" }), ...(f.end ? [spot("end", p + f.end, n, 250, "end")] : [])];
    },
    article: [
      ["Ideja", `
        <p>Posle svih pomeranja, redosled unutar poslednjih s čvorova je isti kao pre, a isto važi i za prvih n − s. Dakle, veze unutar ta dva dela su već dobre. Pogrešne su samo dve: ona između delova, i ona na kraju liste. Uz njih se menja i početak.</p>
        <pre>head → 1 → 2 → 3 → 4 → 5 → None
                 ^ rez
tail → 4 → 5 → 1 → 2 → 3 → None</pre>`],
      ["Zašto je mesto reza baš n − s", `
        <p>Na početak prelazi s čvorova sa kraja, pa ih ispred reza ostaje n − s. Pošto je s između 1 i n − 1, oba dela imaju bar po jedan čvor. Zato ${code("unwrap")} pri hodu do reza ne može da prekine program, a ni otkačeni deo nije prazan. Slučaj s = 0 je rešen ranije.</p>`],
      ["Zašto se ne pravi prsten", `
        <p>U drugim jezicima se ovaj zadatak najčešće rešava ovako: poslednji čvor se poveže sa prvim, pa lista postane krug, i onda se krug preseče na pravom mestu. Lepo je, ali u Rustu ne može sa ovim tipom.</p>
        <p>${code("Box")} je jedini vlasnik onoga na šta pokazuje. Kad bi poslednji čvor posedovao prvi, svaki čvor u krugu bi na kraju posedovao sam sebe. Niko spolja ga ne bi držao, pa se do liste više ne bi moglo doći, niti bi ikad bila oslobođena. Da bi se krug napravio, prvi čvor bi morao da se preuzme iz ${code("head")}, a istovremeno se preko ${code("head")} stoji na poslednjem. Kompajler to odbija.</p>
        <p>Krug je moguć sa ${code("Rc&lt;RefCell&lt;…&gt;&gt;")} ili sa sirovim pokazivačima, ali LeetCode zadaje ${code("Option&lt;Box&lt;ListNode&gt;&gt;")}. Srećom, krug je samo međukorak. Ako se prvo preseče, pa tek onda spoji, svaki čvor u svakom trenutku ima tačno jednog vlasnika. Koraci su isti, promenio se samo redosled.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Prvi prolaz pređe n čvorova, a drugi opet tačno n: n − s do reza i s do kraja. Za 500 čvorova je to 1.000 koraka, ma koliko bilo k.</p>
        <p><b>Memorija, O(1).</b> Nekoliko brojeva i adresa.</p>`],
      ["Može li bez dva prolaza", `
        <p>Ne sasvim. Mesto reza zavisi od ${code("k % n")}, a n se ne zna dok se ne stigne do kraja. Ono što se može uštedeti je drugi hod do kraja, ako se pri brojanju zapamti poslednji čvor. U Rustu bi to bila druga promenljiva referenca na istu listu, dok se istovremeno menja mesto reza, pa bezbedan kod to ne dozvoljava.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("cut")} je tipa ${code("&mut Option&lt;Box&lt;ListNode&gt;&gt;")}, dakle pokazuje na mesto. Da pokazuje na čvor, ne bi moglo da se iz njega izvadi ostatak bez posebnog slučaja za početak. Vidi ${concept("mut-option", "&mut Option")}.</li>
        <li>${code("cut.take()")} radi dva posla odjednom: preuzme drugi deo i završi prvi. Vidi ${concept("take", "take")}.</li>
        <li>Brojanje ide kroz ${code("&head")}, običnu referencu. Ona prestaje da važi pre nego što se traži ${code("&mut head")}, pa se ne sudaraju.</li>
        <li>${code("*end = head")} upisuje preko ${code("None")}, tako da se pri upisu ništa ne oslobađa.</li></ul>`],
    ],
  };
  // Kadrovima posle reza treba i mesto reza; računa se jednom, iz ulaza.
  const cutFrames = cut.frames;
  cut.frames = (input) => cutFrames(input).map((f) => ({ ...f, split: input.v.length ? input.v.length - (input.k % input.v.length) : 0 }));

  LC.start({
    number: 61, title: "Rotate List", difficulty: "Srednje", url: "https://leetcode.com/problems/rotate-list/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: za niz postoji rotate_right, a povezane liste su retke",
      summary: "Pomeri povezanu listu za k mesta udesno.",
      topics: ["Linked list"],
      techniques: ["Brute force", "Cycle and stride", "In-place modification", "Reversing a linked list"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "as_mut and as_ref", "let else", "Option<Box<T>>", "rotate_left and rotate_right", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "k", label: "k", size: 10 }],
      presets: [
        { label: "k veće od dužine", values: { v: "1, 2, 3, 4, 5", k: "8" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5", k: "2" } },
        { label: "LeetCode 2", values: { v: "0, 1, 2", k: "4" } },
        { label: "Najveće k", values: { v: "3, -1, 7, 7, 2, 9, 4", k: "2000000000" } },
        { label: "Ceo broj krugova", values: { v: "5, 6, 7", k: "6" } },
        { label: "Prazna lista", values: { v: "", k: "1" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100) throw new Error(`lista: „${t}“ nije broj od −100 do 100.`); return +t; });
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        const t = q.k.trim().replace(/[._]/g, "");
        if (!/^\d+$/.test(t) || +t > 2e9) throw new Error("k mora da bude od 0 do 2.000.000.000.");
        return { v, k: +t };
      },
      random: (rnd) => {
        const v = Array.from({ length: Math.floor(rnd() * 8) }, () => Math.floor(rnd() * 201) - 100);
        return { v, k: rnd() < 0.7 ? Math.floor(rnd() * 15) : Math.floor(rnd() * 2e9) };
      },
      /** Nezavisno od scena: čvor sa mesta i završava na (i + k) % n. */
      valid({ v, k }, ans) {
        const want = [];
        v.forEach((x, i) => { want[(i + k) % v.length] = x; });
        return ans.length === v.length && String(ans) === String(want);
      },
    },
    scenes: [task, oneByOne, vector, reversals, cut],
    compare: {
      nLabel: "dužina liste",
      layouts: [["half", "pomeraj pola dužine"], ["one", "pomeraj jedan"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 500 čvorova; duže liste pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: jedan rez",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, us = (v) => num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1000));
        const h = at("half", 500), t = at("half", 10), o = at("one", 500);
        const loses = ["half", "one"].flatMap((l) => bench[l].flatMap((r) => ["one_by_one", "node_vector", "three_reversals"].filter((s) => r[s] != null && r[s] < r.cut_and_join * 0.95).map(() => `n = ${num(r.n)}`)));
        return `<p>Menja samo ono što mora, i ne traži dodatnu memoriju. Za 500 čvorova, koliko zadatak najviše dozvoljava, i pomeraj od pola liste traje ${us(h.cut_and_join)} µs.</p>
        <ul><li><b>Zašto ne jedan po jedan:</b> za isti ulaz traje ${us(h.one_by_one)} µs, dakle ${x(h.one_by_one, h.cut_and_join)} puta duže, jer se do kraja liste hoda za svako pomeranje. Kad je pomeraj jedan, radi isti posao kao jedan rez: ${us(o.one_by_one)} prema ${us(o.cut_and_join)} µs.</li>
        <li><b>Zašto ne čvorovi u nizu:</b> kratke liste plaćaju zauzimanje niza, pa je za 10 čvorova ${x(t.node_vector, t.cut_and_join)} puta sporije. Za 500 čvorova je odnos ${x(h.node_vector, h.cut_and_join)}, ali niz i dalje traži memoriju.</li>
        <li><b>Zašto ne tri obrtanja:</b> prepisuje veze koje su već bile dobre. Za 500 čvorova traje ${x(h.three_reversals, h.cut_and_join)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `na nekim dužinama je drugo rešenje brže za više od 5 %: ${[...new Set(loses)].join(", ")}.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Isti rezultat, različit broj izmena", `
          <p>Sva četiri rešenja daju istu listu, a razlikuju se po tome koliko veza promene i koliko čvorova pređu. Za n = 500 i pomeraj 250:</p>
          <table><thead><tr><th>rešenje</th><th>pređenih čvorova</th><th>upisanih veza</th></tr></thead><tbody>
          <tr><td>jedan po jedan</td><td>oko 125.000</td><td>oko 500</td></tr>
          <tr><td>čvorovi u nizu</td><td>1.000, i pomeranje niza</td><td>1.000</td></tr>
          <tr><td>tri obrtanja</td><td>1.250</td><td>oko 1.000</td></tr>
          <tr><td>jedan rez</td><td>1.000</td><td>3</td></tr></tbody></table>`],
        ["Zašto razlika među linearnim rešenjima nije veća", `
          <p>Upis je jeftin, a skupo je stići do čvora. Dok procesor ne pročita ${code("next")}, ne zna gde je sledeći čvor, pa ne može da radi unapred. Svako rešenje to čekanje plaća bar jednom po čvoru. Zato jedan rez nije stotinama puta brži, iako menja stotinama puta manje veza.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Povezana lista u tvom vlasništvu:</b> jedan rez.</li>
          <li><b>Podaci su već u nizu:</b> ${code("rotate_right")}, bez ikakvog svog koda. Lista tada nije ni potrebna.</li>
          <li><b>Često se vrti ukrug:</b> ${concept("vecdeque", "VecDeque")}. On ima svoje ${code("rotate_right")}, a za pomeraj od jednog mesta je dovoljno ${code("pop_back")} i ${code("push_front")}, bez hoda.</li></ul>`],
        ["Veza sa drugim zadacima", `
          <p>Dužina pa hod do mesta brojanog od kraja je isti postupak kao u zadatku <a href="../leetcode_0019_remove_nth/index.html#dva_prolaza">Remove Nth Node From End</a>. Tamo se sa tog mesta vadi jedan čvor, a ovde ceo ostatak liste.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prsten.</b> Uobičajeno rešenje u drugim jezicima. Zašto u Rustu ne može, piše uz četvrto rešenje. Broj koraka je isti kao kod jednog reza.</li>
          <li><b>Spori i brzi pokazivač.</b> Brzi odmakne s čvorova, pa oba idu zajedno. Ne štedi ništa, jer je zbog ${code("k % n")} dužina ionako potrebna pre toga.</li>
          <li><b>Pomeranje vrednosti umesto čvorova.</b> Vrednosti se prepišu u niz, pomere i vrate u iste čvorove. LeetCode bi to prihvatio. Ista je ideja kao drugo rešenje, samo što se kopiraju podaci, i to postaje skupo kad čvor nosi više od jednog broja.</li>
          <li><b>k pomeranja bez ostatka.</b> Za najveće k i najdužu listu bi trajalo bar sat vremena.</li></ul>`],
      ],
    },
  });
})();
