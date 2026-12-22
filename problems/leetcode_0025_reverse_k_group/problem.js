// Reverse Nodes in k-Group: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? `<code>${d.join(" → ")}</code>` : "prazna lista");
  /** Mesto na koje dolazi i-ti čvor: obrće se unutar svoje grupe, ako je ona potpuna. */
  const target = (i, len, k) => { const b = Math.floor(i / k) * k; return b + k <= len ? 2 * b + k - 1 - i : i; };
  const reversed = ({ v, k }) => v.map((_, i) => v[target(i, v.length, k)]);
  const groups = (n) => `${n} ${plural(n, "grupa", "grupe", "grupa")}`;

  // Iza poslednjeg čvora je uvek nacrtan i kraj liste, pa mesta ima jedno više.
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + 24 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  /**
   * Čvorovi i veze. place(i) je { at, y, state } za i-ti čvor polazne liste, ili null.
   * links je spisak [od, do]; "kraj" je oznaka None. Čvor zadržava ključ, pa se vidi kako putuje.
   */
  function graph(id, v, place, links, { end = null, endState = "ghost" } = {}) {
    const len = v.length, m = [], pos = v.map((_, i) => place(i));
    pos.forEach((p, i) => p && m.push(mark.cell(id + i, X(p.at, len), p.y, CW, CH, v[i], { size: 19, state: p.state ?? "idle" })));
    if (end != null) m.push(mark.cell(id + "none", X(len, len), end + 6, CW, CH - 12, "None", { size: 13, state: endState }));
    for (const [a, b, state = "idle"] of links) {
      const p = pos[a], q = b === "kraj" ? (end == null ? null : { at: len, y: end }) : pos[b];
      if (!p || !q) continue;
      const x1 = X(p.at, len) + CW + 4, y1 = p.y + CH / 2;
      const flat = p.y === q.y;
      m.push(mark.link(`${id}l${a}`, x1, y1, flat ? X(q.at, len) - 5 : X(q.at, len) + 8, flat ? y1 : q.y < p.y ? q.y + CH + (b === "kraj" ? -2 : 5) : q.y - 5, { arrow: true, state }));
    }
    return m;
  }
  /** Veze duž zadatog redosleda čvorova, do kraja liste. */
  const chain = (order, tail = "kraj") => order.map((i, k) => [i, k + 1 < order.length ? order[k + 1] : tail]);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k);
  /** Redosled čvorova kad je prvih `done` mesta sređeno. */
  const orderAt = (len, k, done) => range(0, len).map((i) => (i < done ? target(i, len, k) : i));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Data je povezana lista i broj <code>k</code>. Obrni svaku grupu od k uzastopnih čvorova. Ako na kraju ostane manje od k čvorova, oni ostaju <b>kako jesu</b>.",
    frames(input) {
      const { v, k } = input, L = v.length, full = Math.floor(L / k), left = L % k, out = reversed(input), f = [];
      f.push({ done: 0, say: `Ulaz je lista ${arrows(v)} i broj <code>k = ${k}</code>. Svaki čvor zna samo za sledećeg, pa se kroz listu ide isključivo sleva nadesno.` });
      f.push({ done: 0, mark: true, say: `Grupe se broje od početka, po ${k}. ${full === 1 ? "Potpuna je jedna" : `Potpunih je ${full}`}${left ? `, a na kraju ${plural(left, "ostaje", "ostaju", "ostaje")} ${nodes(left)}, što nije dovoljno za još jednu` : ", i ništa ne preostaje"}.` });
      f.push({ done: full * k, mark: true, answer: out, say: `${k === 1 ? "Grupa od jednog čvora se obrtanjem ne menja, pa je rezultat ista lista" : "Svaka potpuna grupa se čita unazad"}: ${arrows(out)}.${left ? " Nepotpuna grupa se ne dira. To je najčešća greška: obrne se i ona." : ""} Vrednosti se ne smeju menjati, premeštaju se sami čvorovi.` });
      return f;
    },
    draw(f, input) {
      const { v, k } = input, L = v.length, full = Math.floor(L / k), m = [counter(`k = ${k}`)];
      const state = (i) => (!f.mark ? "idle" : i >= full * k ? "seen" : f.done ? "found" : Math.floor(i / k) % 2 ? "compare" : "active");
      m.push(...graph("a", v, (i) => ({ at: f.done ? target(i, L, k) : i, y: 110, state: state(i) }), chain(orderAt(L, k, f.done)), { end: 110 }));
      if (f.mark) {
        for (let g = 0; g < full; g++) {
          m.push(mark.link("u" + g, X(g * k, L), 170, X(g * k + k - 1, L) + CW, 170, { state: "idle" }));
          m.push(mark.text("g" + g, (mid(g * k, L) + mid(g * k + k - 1, L)) / 2, 198, k === 1 ? `${g + 1}.` : `${g + 1}. grupa`, { anchor: "middle", cls: "strong", size: 16 }));
        }
        if (L % k) m.push(mark.text("gx", (mid(full * k, L) + mid(L - 1, L)) / 2, 198, "ostaje", { anchor: "middle", cls: "label", size: 15 }));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Voz od nekoliko vagona treba podeliti na delove od po k vagona, svaki deo okrenuti, pa ih ponovo spojiti istim redom. Poslednji deo se okreće samo ako je potpun.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5,  k = 2   ->  2 → 1 → 4 → 3 → 5
1 → 2 → 3 → 4 → 5,  k = 3   ->  3 → 2 → 1 → 4 → 5</pre>`],
      ["Dva zadatka u jednom", `
        <ul><li><b>Obrni jedan komad liste.</b> To je poznat postupak, opisan na stranici <a href="../../concepts/obrtanje-povezane-liste.html">Obrtanje povezane liste</a>.</li>
        <li><b>Spoji obrnute komade.</b> Prvi čvor grupe posle obrtanja postaje poslednji. Na njega se zakači sledeća grupa, a ona još nije obrnuta, pa se ne zna čime počinje.</li></ul>
        <p>Težina zadatka je u drugom delu. Rešenja se razlikuju upravo po tome kako spajaju komade.</p>`],
      ["Kako prepoznati nepotpunu grupu", `
        <p>Lista ne zna svoju dužinu. Zato se tek na kraju vidi da poslednjih čvorova nema dovoljno. Može da se prvo prebroji, pa tek onda menja. Mogu i čvorovi da se skupljaju sa strane dok ih ne bude k. Ili se odmah obrće, a nepotpuna grupa se na kraju vrati kako je bila.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>k je od 1 do dužine liste.</b> Bar jedna grupa je uvek potpuna.</li>
        <li><b>Čvorova je od 1 do 5000.</b> Lista nije prazna.</li>
        <li><b>Vrednosti su od 0 do 1000 i smeju da se ponavljaju.</b> Menjaju se čvorovi, a ne vrednosti.</li></ul>
        <p>Uz zadatak stoji i dodatno pitanje: može li sa O(1) dodatne memorije? Za k = 2 ovo je zadatak <a href="../leetcode_0024_swap_pairs/index.html">Swap Nodes in Pairs</a>.</p>`],
    ],
  };

  // ---------- 1. čvorovi u nizu ----------
  const vector = {
    id: "niz", tab: "1. Čvorovi u nizu", name: "Čvorovi u nizu", file: "node_vector", title: "Rastavi listu u niz i obrni komade", height: 380,
    time: "O(n)", space: "O(n)",
    lead: "Komad niza se obrće jednim pozivom. Čvorovi se zato prebace u niz, obrnu se komadi od po k, i zatim se ponovo povežu.",
    pro: "Obrtanje i prepoznavanje nepotpune grupe obavlja biblioteka", con: "U memoriji je odjednom cela lista, kao niz adresa",
    why: [["Prednost", "Ceo zadatak je jedna petlja nad nizom, a ostalo je rastavljanje i sastavljanje."], ["Mana", "Dodatna memorija raste sa dužinom liste, i za najmanje k."]],
    frames(input) {
      const { v, k } = input, L = v.length, full = Math.floor(L / k), left = L % k, out = reversed(input), f = [];
      f.push({ taken: 0, hl: ["let mut nodes = Vec::new()"], say: "Pomoćni niz je na početku prazan. U njega ulaze sami čvorovi, a ne kopije vrednosti." });
      for (let i = 0; i < L; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači od ostatka liste i ulazi u niz.` : i === L - 1 ? `I poslednji čvor, ${v[i]}, je u nizu. Sada se zna i dužina: ${L}.` : `Na redu je čvor ${v[i]}.` });
      for (let g = 0; g < full; g++) f.push({ taken: L, flips: (g + 1) * k, hl: ["for group in nodes.chunks_exact_mut(k as usize)", "group.reverse();"], say: g === 0 ? `<code>chunks_exact_mut(${k})</code> deli niz na komade od tačno ${k}. ${k === 1 ? "Komad od jednog čvora se obrtanjem ne menja." : "<code>reverse</code> obrne prvi od njih: prvi i poslednji menjaju mesta, pa drugi i pretposlednji."}` : `Obrće se ${g + 1}. komad.` });
      if (left) f.push({ taken: L, flips: full * k, alone: true, hl: ["for group in nodes.chunks_exact_mut(k as usize)"], say: `${plural(left, "Preostao je", "Preostala su", "Preostalo je")} ${nodes(left)}. Za komad ih treba ${k}, pa ih <code>chunks_exact_mut</code> izostavi. Baš to zadatak i traži.` });
      for (let i = L - 1; i >= 0; i--) f.push({ taken: L, flips: full * k, built: i, hl: ["node.next = head;", "head = Some(node);"], say: i === L - 1 ? `Povezuje se od poslednjeg. <code>pop</code> daje ${out[i]}, a iza njega je kraj liste.` : i === 0 ? `Poslednji izlazi ${out[0]} i postaje početak liste.` : `Čvor ${out[i]} dobija sve dosad povezano iza sebe.` });
      f.push({ taken: L, flips: full * k, built: 0, done: true, answer: out, hl: ["while let Some(mut node) = nodes.pop()"], say: `Niz je prazan, pa petlja staje. Vraća se ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, k }) {
      const L = v.length, m = [];
      m.push(counter(f.done ? "gotovo" : f.built != null ? "3. poveži čvorove od kraja" : f.flips ? `2. obrni komade od po ${k}` : "1. otkači čvorove"), label("l1", 92, "head"), label("l2", 196, "nodes"), label("l3", 306, "lista"));
      m.push(...graph("a", v, (i) => (i >= f.taken ? { at: i, y: 64 } : null), chain(range(f.taken, L)), { end: 64 }));
      const S = 54, at = (i) => (i < (f.flips ?? 0) ? target(i, L, k) : i);
      for (let i = 0; i < f.taken; i++) {
        const p = at(i);
        if (f.built != null && p >= f.built) continue;
        const now = f.flips && f.built == null && !f.alone && i >= f.flips - k && i < f.flips;
        m.push(mark.cell("v" + i, X(0, L) + p * S + (f.flips ? Math.floor(p / k) * 14 : 0), 168, CW, CH, v[i], { size: 19, sub: p, state: now ? "found" : f.alone && i >= f.flips ? "compare" : f.flips == null && i === f.at ? "active" : "seen" }));
      }
      if (f.built != null) m.push(...graph("r", v, (i) => (at(i) >= f.built ? { at: at(i), y: 278, state: f.done || at(i) === f.built ? "found" : "idle" } : null), chain(orderAt(L, k, L)), { end: 278 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obrtanje komada niza je rešen problem: prvi i poslednji element zamene mesta, pa drugi i pretposlednji, sve do sredine. Ako čvorovi privremeno stoje u nizu, ne treba ni razmišljati o vezama.</p>
        <p>Od rešenja za <a href="../leetcode_0024_swap_pairs/index.html#niz">zamenu parova</a> se razlikuje samo u jednom redu: umesto komada od dva, komadi su od k, a umesto <code>swap</code> stoji <code>reverse</code>.</p>`],
      ["Zašto je tačno", `
        <p>Komadi se uzimaju od početka niza i ne preklapaju se, baš kao grupe u zadatku. Posle obrtanja svih komada niz sadrži čvorove traženim redom. Povezivanje od poslednjeg ka prvom daje listu tim istim redom.</p>
        <p>Nepotpun komad na kraju <code>chunks_exact_mut</code> ne daje petlji, pa ti čvorovi ostaju na svojim mestima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom otkači, najviše jednom promeni mesto u nizu i jednom poveže. Od k vreme ne zavisi: obrtanje svih komada je uvek oko n / 2 zamena.</p>
        <p><b>Memorija, O(n).</b> Za 5000 čvorova to je 40 kilobajta adresa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>chunks_exact_mut</code> daje isečke kroz koje sme da se menja sam niz. Preostali deo se po potrebi dobija metodom <code>into_remainder</code>. Vidi <a href="../../concepts/chunks.html">chunks</a>.</li>
        <li>Za veličinu 0 bi metoda prekinula program. Zadatak garantuje da je k bar 1.</li>
        <li><code>group.reverse()</code> obrće u mestu. Elementi su <code>Box&lt;ListNode&gt;</code>, pa se premeštaju samo adrese.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Sredi ostatak, pa grupu prebaci ispred njega", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Ako je sve iza grupe već sređeno, čvorovi grupe se prebacuju ispred toga jedan po jedan. Prvi prebačen završi na kraju grupe, i tu je već spojen sa ostatkom.",
    pro: "Spajanje grupa se dobija besplatno, jer se grupa gradi na gotov ostatak", con: "Za k = 1 ima jedan poziv po čvoru, pa dugačka lista puni stek",
    why: [["Prednost", "Nema posebnog koraka u kom se traži kraj obrnute grupe."], ["Mana", "Na steku čeka po jedan poziv za svaku grupu."]],
    frames(input) {
      const { v, k } = input, L = v.length, full = Math.floor(L / k), left = L % k, out = reversed(input), f = [];
      f.push({ deep: 0, low: L, hl: ["go(head, k)"], say: "Funkcija <code>go</code> obećava da će vratiti istu listu sa obrnutim grupama. Prvo proverava da li prva grupa uopšte ima dovoljno čvorova." });
      for (let g = 0; g < full; g++) f.push({ deep: g + 1, probe: g, low: L, hl: ["Some(node) => end = &mut node.next", "let mut done = go(end.take(), k)"], say: g === 0 ? `<code>end</code> je prešao ${nodes(k)} i stoji iza grupe, dakle grupa je potpuna. Na tom mestu se lista preseče: <code>take</code> izvadi ostatak i preda ga novom pozivu. Ovaj poziv čeka.` : `${g + 1}. grupa je takođe potpuna, pa se i iza nje lista preseče.` });
      f.push({ deep: full, bottom: true, low: full * k, hl: ["None => return list,"], say: left ? `${full + 1}. poziv je dobio ${nodes(left)}, a treba ih ${k}. Grupa nije potpuna, pa se vraća netaknuta. Odavde kreće povratak.` : `${full + 1}. poziv je dobio praznu listu i vraća je. Odavde kreće povratak.` });
      let said = false;
      for (let g = full - 1; g >= 0; g--) for (let j = 0; j < k; j++) {
        const val = v[g * k + j], behind = out[g * k + k - j];
        f.push({ deep: g + 1, g, moved: j + 1, low: g * k + k - 1 - j, hl: ["list = node.next.take();", "node.next = done;", "done = Some(node);"],
          say: !said ? `Ostatak je sređen. Čvor ${val} se skida sa početka grupe i staje ispred njega${behind != null ? `, pa je već povezan sa ${behind}` : "; iza njega je kraj liste"}. Bio je prvi u grupi, a biće poslednji.` : j === 0 ? `${g + 1}. grupa: prvi čvor, ${val}, staje ispred sređenog dela${behind != null ? `, ispred ${behind}` : ""}.` : `${val} staje ispred ${v[g * k + j - 1]}.${j === k - 1 ? " Grupa je cela prebačena i obrnuta." : ""}` });
        said = true;
      }
      f.push({ deep: 0, low: 0, done: true, answer: out, hl: ["go(head, k)"], say: `Prvi poziv vraća početak cele liste: ${arrows(out)}. Na steku je najviše bilo ${full + 1} ${plural(full + 1, "poziv", "poziva", "poziva")}, po jedan za svaku grupu i poslednji koji je stao.` });
      return f;
    },
    draw(f, { v, k }) {
      const L = v.length, full = Math.floor(L / k), UP = 92, LOW = 226, m = [];
      // U donjem redu je sve od mesta low nadalje, na konačnim mestima.
      const isLow = (i) => target(i, L, k) >= f.low, links = [];
      const upper = range(0, L).filter((i) => !isLow(i)), lower = range(0, L).filter(isLow).sort((a, b) => target(a, L, k) - target(b, L, k));
      upper.forEach((i, n) => {
        const next = upper[n + 1], g = Math.floor(i / k), cut = g < f.deep && (i % k === k - 1);
        if (!cut && (next != null ? next === i + 1 : f.low === L)) links.push([i, next ?? "kraj"]);
      });
      links.push(...chain(lower));
      const lowNow = f.low < L || f.bottom || f.done;
      m.push(counter(f.done ? "gotovo" : `poziva na steku: ${f.deep + (f.bottom ? 1 : 0)}`), label("l1", UP + 27, "list"), label("l2", LOW + 27, "done"));
      m.push(...graph("a", v, (i) => {
        const low = isLow(i), g = Math.floor(i / k);
        return { at: low ? target(i, L, k) : i, y: low ? LOW : UP, state: f.done ? "found" : low ? (g === f.g && i % k === f.moved - 1 ? "found" : "idle") : g === f.g || g === f.probe ? "active" : g < f.deep && g < full ? "seen" : "idle" };
      }, links, { end: lowNow ? LOW : UP }));
      for (let g = 0; g < f.deep; g++) m.push(mark.text("c" + g, (mid(g * k, L) + mid(g * k + k - 1, L)) / 2, UP - 22, k === 1 ? `${g + 1}.` : `${g + 1}. poziv`, { anchor: "middle", cls: "label", size: 15 }));
      if (f.probe != null) m.push(mark.pointer("end", mid(Math.min((f.probe + 1) * k, L), L), UP + 52, "end", { state: "compare" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obična petlja ide od prve grupe, pa mora da spoji obrnutu grupu sa nečim što još nije sređeno. Rekurzija to okrene: prvo sredi sve iza grupe, pa je ono na šta se grupa nadovezuje već u konačnom obliku.</p>
        <p>Obrtanje i spajanje su tada ista radnja. Čvor po čvor se skida sa početka grupe i stavlja na početak sređenog dela.</p>`],
      ["Zašto se grupa time obrne", `
        <p>Ko prvi ode ispred ostatka, ispred njega staju svi koji dođu kasnije. Zato je prvi čvor grupe na kraju poslednji, a poslednji prvi. To je isti postupak kao obrtanje cele liste, samo što ne kreće od praznog, nego od sređenog ostatka.</p>
        <pre>done = C → …     list = A → B
done = A → C → …     list = B
done = B → A → C → …</pre>`],
      ["Zašto je tačno", `
        <p>Nepotpuna grupa se vraća kakva jeste, što zadatak i traži. Za potpunu: ako je ostatak ispravno sređen, ispred njega dolazi grupa obrnutim redom. Lista je u svakom pozivu kraća za k čvorova, pa pozivi sigurno stignu do kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom pređe pri proveri i jednom prebaci.</p>
        <p><b>Memorija, O(n / k)</b> za pozive koji čekaju. Kad je k malo, to je O(n): za k = 1 i 5000 čvorova na steku je 5001 poziv. Za toliko ima mesta, ali za milion čvorova ne bi bilo.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>end</code> je <code>&mut Option&lt;Box&lt;ListNode&gt;&gt;</code>, dakle mesto iza grupe, a ne čvor. Zato <code>end.take()</code> može da preseče listu. Vidi <a href="../../concepts/mut-option.html">&mut Option</a>.</li>
        <li><code>None => return list</code> iznosi listu iako <code>end</code> pokazuje u nju. Kompajler vidi da se na tom putu <code>end</code> više ne koristi, pa dozvoljava.</li>
        <li>Posle preseca u <code>list</code> ostaje tačno k čvorova. Petlja <code>while let</code> zato sama stane na kraju grupe, bez brojanja.</li>
        <li>Pomoćna funkcija je unutar glavne, da bi isti kod radio i na LeetCode-u.</li></ul>`],
    ],
  };

  // ---------- 3. stek ----------
  const stackScene = {
    id: "stek", tab: "3. Stek", name: "Stek", file: "stack", title: "Skupi k čvorova, pa ih vrati obrnutim redom", height: 400,
    time: "O(n)", space: "O(k)",
    lead: "Sa steka se uvek skida ono što je poslednje stavljeno. Kad na njemu bude k čvorova, pražnjenje ih daje baš obrnutim redom.",
    pro: "Jedan prolaz, bez ikakve provere unapred i bez posebnog obrtanja", con: "Za veliko k je na steku skoro cela lista",
    why: [["Prednost", "Pitanje da li je grupa potpuna rešava se samo: ili se stek napuni, ili ne."], ["Mana", "Ako je k jednako dužini liste, memorija je O(n)."]],
    frames(input) {
      const { v, k } = input, L = v.length, out = reversed(input), f = [], left = L % k;
      let stack = [], res = [], said = {};
      const snap = (o) => f.push({ stack: [...stack], res: [...res], ...o });
      snap({ taken: 0, hl: ["let mut tail = &mut result", "let mut stack = Vec::with_capacity(k)"], say: `Rezultat je prazan, a <code>tail</code> je mesto na njegovom kraju, u koje staje sledeći čvor. Na stek će stati najviše k čvorova, pa se toliko mesta, ${k}, zauzme odmah.` });
      for (let i = 0; i < L; i++) {
        stack.push(i);
        const full = stack.length === k;
        snap({ taken: i + 1, push: i, hl: full ? ["stack.push(node);", "if stack.len() == k"] : ["stack.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači od liste i ide na stek.${full ? " Za k = 1 je grupa time već puna." : ""}` : full ? `I ${v[i]} je na steku. Sada ih je ${k}, dakle grupa je potpuna.` : `${v[i]} ide na vrh steka. Ima ih ${stack.length}, a treba ${k}.` });
        if (full) while (stack.length) {
          const x = stack.pop(); res.push(x);
          snap({ taken: i + 1, pop: x, hl: ["while let Some(node) = stack.pop()", "tail = &mut tail.insert(node).next;"], say: !said.pop ? `Sa vrha se skida ${v[x]}, poslednji stavljen, i ide na kraj rezultata. <code>tail</code> zatim prelazi na polje <code>next</code> tog čvora.` : stack.length ? `Sledeći sa vrha je ${v[x]}.` : `Skida se i ${v[x]}. Stek je prazan${k > 1 ? ", a grupa je u rezultatu obrnuta" : ""}.` });
          said.pop = true;
        }
      }
      if (left) {
        const rest = [...stack];
        rest.forEach((x, j) => { stack = rest.slice(j + 1); res.push(x); snap({ taken: L, pop: x, hl: ["for rest in stack", "tail = &mut tail.insert(rest).next"], say: j === 0 ? `Lista je prazna, a na steku ${plural(left, "je ostao", "su ostala", "je ostalo")} ${nodes(left)}, manje od ${k}. Ta grupa se <b>ne sme</b> obrnuti, pa se ne uzima sa vrha, nego od dna: prvi ide ${v[x]}.` : `Za njim ide ${v[x]}.` }); });
      }
      snap({ taken: L, done: true, answer: out, hl: ["let mut result = None"], say: `Stek je prazan, a svi čvorovi su u rezultatu: ${arrows(out)}. Svaki je jednom stavljen na stek i jednom skinut.` });
      return f;
    },
    draw(f, { v, k }) {
      const L = v.length, m = [counter(f.done ? "gotovo" : `na steku: ${f.stack.length} od ${k}`), label("l1", 92, "head"), label("l2", 196, "stack"), label("l3", 316, "result")];
      m.push(...graph("a", v, (i) => {
        if (i >= f.taken) return { at: i, y: 64 };
        const s = f.stack.indexOf(i);
        return s >= 0 ? null : { at: f.res.indexOf(i), y: 288, state: f.done || i === f.pop ? "found" : "idle" };
      }, [...chain(range(f.taken, L)), ...f.res.slice(0, -1).map((i, n) => [i, f.res[n + 1]])], { end: 64 }));
      // Stek: zbijena polja, vrh je desno.
      f.stack.forEach((i, s) => m.push(mark.cell("a" + i, X(0, L) + s * 54, 168, CW, CH, v[i], { size: 19, state: i === f.push ? "active" : "seen" })));
      for (let s = f.stack.length; s < k; s++) m.push(mark.cell("e" + s, X(0, L) + s * 54, 168, CW, CH, "", { state: "ghost" }));
      if (f.stack.length) m.push(mark.pointer("top", X(0, L) + (f.stack.length - 1) * 54 + CW / 2, 220, "vrh", { state: "active" }));
      if (!f.done) m.push(mark.pointer("tail", mid(f.res.length, L), 340, "tail", { state: "compare" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Naslaži k knjiga jednu na drugu, pa ih skidaj sa vrha: dobijaju se obrnutim redom. <a href="../../concepts/stek.html">Stek</a> je dakle najjednostavniji način da se nešto obrne. Ovde se na njega stavljaju čvorovi, i svaki put kad ih se skupi k, stek se isprazni u rezultat.</p>`],
      ["Nepotpuna grupa", `
        <p>Niz čvorova i rekurzija prvo provere da li je grupa potpuna, pa tek onda diraju čvorove. Ovde provera nije potrebna. Čvorovi čekaju na steku i ništa još nije obrnuto. Ako se lista završi pre nego što se stek napuni, ti čvorovi se uzmu od dna ka vrhu, dakle redom kojim su i stigli.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog punjenja je stek prazan, pa na njega stane tačno jedna grupa. Pražnjenje je daje obrnutu, i to odmah iza prethodne. Grupe zato ostaju u istom međusobnom redosledu, a samo je unutrašnjost svake okrenuta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom stavi i jednom skine.</p>
        <p><b>Memorija, O(k).</b> To je malo kad je k malo, ali k sme da bude i cela dužina liste. Na dodatno pitanje iz zadatka, rešenje sa O(1), ovo zato nije odgovor.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>tail.insert(node).next</code>: <code>insert</code> upiše čvor u prazno mesto i vrati referencu na njega, a <code>tail</code> pređe na njegovo polje <code>next</code>. Vidi <a href="../../concepts/dodavanje-na-kraj-liste.html">Dodavanje na kraj liste</a>.</li>
        <li><code>stack.pop()</code> iznosi čvor iz niza, pa on ima samo jednog vlasnika, rezultat. Čvor na steku nema rep, jer mu je <code>next</code> ispražnjen metodom <code>take</code>.</li>
        <li><code>for rest in stack</code> troši ceo niz i ide od početka, dakle od dna steka.</li>
        <li>Ime <code>node</code> u unutrašnjoj petlji je druga promenljiva od one spolja. Spoljna je već predata steku.</li></ul>`],
    ],
  };

  // ---------- 4. izmena u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "4. Izmena u mestu", name: "Izmena u mestu", file: "in_place", best: true, technique: ["In-place modification", "Reversing a linked list"], title: "Obrni, vrati, pređi dalje", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "<code>slot</code> je mesto u kom počinje grupa. Grupa se odatle izvadi, obrne i vrati, a <code>slot</code> pređe na njen kraj. Ako se na kraju liste pokaže da čvorova nije bilo dovoljno, ta jedina grupa se obrne još jednom.",
    pro: "Nikakva dodatna memorija, ma koliko bili n i k", con: "Kraj obrnute grupe mora da se potraži hodanjem, a nepotpuna grupa se obrće dvaput",
    why: [["Prednost", "Odgovara i na dodatno pitanje iz zadatka, rešenje sa O(1) memorije."], ["Cena", "Do kraja obrnute grupe se ide čvor po čvor, jer Rust ne dozvoljava da se na njega unapred zadrži pokazivač."]],
    frames(input) {
      const { v, k } = input, L = v.length, full = Math.floor(L / k), left = L % k, out = reversed(input), f = [];
      const turn = ["rest = node.next.take();", "node.next = group;", "group = Some(node);"];
      f.push({ b: 0, hl: ["let mut slot = &mut head"], say: "<code>slot</code> pamti mesto u kom stoji prvi čvor grupe. Na početku je to <code>head</code>, a kasnije polje <code>next</code> poslednjeg čvora prethodne grupe." });
      for (let g = 0; g < full; g++) {
        const b = g * k, more = b + k < L, next = more ? v[b + k] : "None";
        for (let j = 0; j < k; j++) f.push({ b, moved: j + 1, hl: [...(j ? [] : ["reverse(slot.take(), k)"]), ...turn],
          say: j === 0 ? (g === 0 ? `Lista se izvadi iz mesta i postaje <code>rest</code>. Sa njenog početka se skida ${v[b]}. Grupa je do sada prazna, pa je iza njega privremeno kraj. Da li čvorova ima dovoljno, ne proverava se unapred.` : `Skida se ${v[b]}, i opet je prvi u novoj grupi.`) : `Skida se ${v[b + j]} i staje ispred ${v[b + j - 1]}.${j === 1 && g === 0 ? " Strelica je sada okrenuta: ranije je išla u suprotnom smeru." : j === k - 1 ? " Grupa je puna i obrnuta." : ""}` });
        f.push({ b, moved: k, back: true, hl: ["*slot = group;"], say: `Skinuto je svih ${k}, pa se grupa vraća na svoje mesto${g ? `, iza ${out[b - 1]}` : ""}. Njen prvi čvor je sada ${out[b]}. ${g === 0 ? `Iza poslednjeg, ${v[b]}, još nema ničega, a ostatak liste čeka u <code>rest</code>.` : ""}` });
        f.push({ b: b + k, joined: true, hl: ["slot = &mut slot.as_mut().unwrap().next", "*slot = rest;"], text: `${v[b]} → ${next}`, say: g === 0 ? `<code>slot</code> pređe preko ${k} ${plural(k, "čvora", "čvora", "čvorova")} i stane iza ${v[b]}. Tu se zakači ostatak. Isto mesto je ujedno početak sledeće grupe.` : `<code>slot</code> stiže iza ${v[b]}, i ostatak se ponovo zakači.` });
      }
      const b = full * k;
      if (left) {
        for (let j = 0; j < left; j++) f.push({ b, moved: j + 1, part: left, hl: [...(j ? [] : ["reverse(slot.take(), k)"]), ...turn], say: j === 0 ? `Iza <code>slot</code> ima još čvorova, pa počinje nova grupa. Skida se ${v[b]}.` : `Skida se ${v[b + j]} i staje ispred ${v[b + j - 1]}.` });
        f.push({ b, moved: left, part: left, short: true, hl: ["return (group, None, taken)", "if taken < k"], text: `${left} < ${k}`, say: `Lista je potrošena, a u grupi ${plural(left, "je", "su", "je")} samo ${nodes(left)} od ${k}. Takva grupa mora da ostane kako je bila${left > 1 ? ", a upravo je obrnuta" : ""}.` });
        f.push({ b, moved: left, part: left, undo: true, back: true, hl: ["*slot = reverse(group, taken).0"], say: left > 1 ? `Ista funkcija se pozove nad tom grupom. Dva obrtanja se poništavaju, pa je ${arrows(v.slice(b))} opet u početnom redu i vraća se na svoje mesto. To se dešava najviše jednom, na samom kraju.` : `Ista funkcija se pozove nad tom grupom. Jedan čvor obrnut izgleda isto, i vraća se na svoje mesto.` });
      } else f.push({ b, hl: ["while slot.is_some()"], say: "U <code>slot</code> nema čvora: lista je potrošena, i to tačno na granici grupe. Nema šta da se popravlja." });
      f.push({ b: L, done: true, answer: out, hl: [left ? "break;" : "while slot.is_some()"], say: `Vraća se ${arrows(out)}. ${groups(full)[0].toUpperCase() + groups(full).slice(1)} ${plural(full, "je obrnuta", "su obrnute", "je obrnuto")}, a nijedan dodatni niz ni poziv na steku po grupi nije bio potreban.` });
      return f;
    },
    draw(f, { v, k }) {
      const L = v.length, { b, moved = 0 } = f, UP = 88, LOW = 206, m = [], out = moved > 0 && !f.back;
      const fixed = f.done ? Math.floor(L / k) * k : b;
      const inGroup = (i) => i >= b && i < b + moved, at = (i) => (f.undo ? (i < b ? target(i, L, k) : i) : f.part && inGroup(i) ? 2 * b + f.part - 1 - i : i < fixed || inGroup(i) ? target(i, L, k) : i);
      // Dok je grupa napolju, ili još nije spojena, ostatak stoji u svom redu ispod glavnog.
      const y = (i) => (inGroup(i) && out ? LOW : UP);
      const order = range(0, L).filter((i) => y(i) === UP).sort((p, q) => at(p) - at(q)), links = [];
      order.forEach((i, n) => {
        const next = order[n + 1];
        if (moved && !f.back && i < b) { if (i < b && next != null && next < b) links.push([i, next]); return; }
        if (f.back && !f.undo && next != null && inGroup(i) && !inGroup(next)) return;
        if (f.back && !f.undo && next == null && inGroup(i)) return;
        links.push([i, next ?? "kraj"]);
      });
      if (out) links.push(...chain(range(b, b + moved).reverse(), null).filter(([, q]) => q != null).map(([p, q]) => [p, q, "found"]));
      m.push(counter(f.done ? "gotovo" : f.part ? `nepotpuna grupa: ${moved} od ${k}` : !f.joined && b >= L ? "nema više čvorova" : `k = ${k} · ${Math.min(Math.floor((f.joined ? b - 1 : b) / k) + 1, Math.floor(L / k))}. grupa`));
      m.push(...graph("a", v, (i) => ({ at: at(i), y: y(i), state: f.done ? "found" : inGroup(i) ? (f.undo || f.short ? "seen" : i === b + moved - 1 && out ? "active" : "found") : i < fixed ? "found" : "idle" }), links, { end: UP }));
      if (out) m.push(label("lg", LOW + 27, "group"), mark.cell("hole", X(b, L), UP, CW, CH, "", { state: "ghost" }));
      if (!f.done) m.push(mark.text("sl", mid(b, L), 72, "slot", { anchor: "middle", cls: "strong", size: 16 }));
      if ((out || f.back) && !f.undo && b + moved <= L) m.push(mark.pointer("rest", mid(b + moved, L), UP + 52, "rest", { state: "compare" }));
      return [...m, ...formula(308, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Za svaku grupu se ponavljaju ista tri koraka:</p>
        <ol><li><b>Obrni</b> najviše k čvorova: skidaj ih sa početka i svaki stavi ispred već skinutih. Usput broj.</li>
        <li><b>Vrati</b> obrnutu grupu u isto mesto.</li>
        <li><b>Pređi</b> preko nje i na njen kraj zakači ostatak liste. Tu počinje sledeća grupa.</li></ol>
        <p>Ako je skinuto manje od k čvorova, lista je gotova, a grupa nepotpuna. Ona se obrne još jednom i vrati kakva je bila.</p>`],
      ["Zašto bez provere unapred", `
        <p>Običnije je da se prvo prebroji k čvorova, pa tek onda menja. Takvo rešenje svaki čvor poseti tri puta: pri proveri, pri obrtanju i pri prelasku na kraj grupe. A provera uspe svaki put osim poslednji put.</p>
        <p>Zato se ovde pretpostavi da čvorova ima dovoljno. Kad se pretpostavka pokaže pogrešnom, popravka je jeftina: poziva se ista funkcija, i to najviše jednom u celom zadatku. Tako ostaju dve posete po čvoru. U probi je na velikim grupama to bilo primetno brže od oblika sa proverom.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: sve ispred <code>slot</code> je sređeno, a od njega nadalje je lista netaknuta. Krug obrne tačno k čvorova i pomeri <code>slot</code> iza njih, pa isto važi i posle njega.</p>
        <p>Nepotpuna grupa može da bude samo poslednja, jer se do nje dolazi tek kad se lista potroši. Dva obrtanja istog komada daju početni redosled, pa ona izlazi nepromenjena. Baš to zadatak traži.</p>`],
      ["Zašto se kraj grupe traži hodanjem", `
        <p>Prvi skinut čvor je na kraju grupe. U jeziku sa slobodnim pokazivačima bi se on zapamtio na početku, pa bi se ostatak na njega zakačio odmah. U bezbednom Rustu to ne prolazi: dok postoji promenljiva referenca na taj čvor, on ne sme da se upiše u <code>next</code> sledećeg.</p>
        <p>Zato <code>slot</code> na kraju pređe preko grupe. To je još k koraka, dakle druga poseta svakom čvoru. Složenost se time ne menja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Obrtanje i prelazak su po najviše n koraka, dakle 2n. Nepotpuna grupa umesto prelaska ima drugo obrtanje, pa ni ona ne prelazi dve posete po čvoru. Od k ukupan broj koraka skoro ne zavisi.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa. To je i odgovor na dodatno pitanje iz zadatka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija <code>reverse</code> vraća torku od tri vrednosti, a <code>let (group, rest, taken)</code> ih odmah razdvoji. U pozivu <code>reverse(group, taken).0</code> treba samo prva.</li>
        <li><code>let Some(mut node) = rest else { … }</code> izvadi čvor, a ako ga nema, odmah napusti funkciju. Vidi <a href="../../concepts/let-else.html">let else</a>. Vrednost iz <code>rest</code> je time potrošena, ali se već u sledećem redu u nju upisuje nova.</li>
        <li><code>slot.take()</code> iznosi listu iz mesta i ostavlja <code>None</code>. Bez toga bi mesto ostalo bez vrednosti, što Rust ne dozvoljava.</li>
        <li><code>group</code> je obična promenljiva, a u listu se upisuje tek kad je gotova.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Težak zadatak sa listom se obično raspadne na poznate delove: obrni komad, spoji ga sa ostatkom, sredi kraj. Svaki od njih za sebe je lak. Isti delovi u drugom rasporedu rešavaju i zadatke 92 (obrtanje od mesta do mesta), 61 (pomeranje u krug) i 234 (da li je lista palindrom).</p>`],
    ],
  };

  LC.start({
    number: 25, title: "Reverse Nodes in k-Group", difficulty: "Teško", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste se u Rustu retko prave ručno",
      summary: "Obrni svaku grupu od k uzastopnih čvorova povezane liste.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Appending to a list tail", "In-place modification", "Reversing a linked list", "Recursion"],
      structures: ["Linked list", "Stack", "Vec"],
      rust: ["&mut Option", "chunks", "Option::insert", "Option<Box<T>>", "push and pop", "take", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 20 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Dve grupe i ostatak", values: { v: "5, 2, 9, 4, 7, 1, 8", k: "3" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5", k: "2" } },
        { label: "LeetCode 2", values: { v: "1, 2, 3, 4, 5", k: "3" } },
        { label: "Nedostaje samo jedan", values: { v: "6, 3, 8, 1, 9, 2, 4", k: "4" } },
        { label: "Cela lista", values: { v: "1, 2, 3, 4, 5", k: "5" } },
        { label: "k = 1", values: { v: "7, 7, 3", k: "1" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→-]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 1000) throw new Error(`lista: „${t}“ nije broj od 0 do 1000.`); return +t; });
        if (v.length < 1 || v.length > 7) throw new Error("lista: za prikaz treba od 1 do 7 čvorova.");
        if (!/^\d+$/.test(q.k.trim()) || +q.k < 1 || +q.k > v.length) throw new Error(`k: treba broj od 1 do ${v.length}, koliko lista ima čvorova.`);
        return { v, k: +q.k };
      },
      random(rnd) {
        const v = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => Math.floor(rnd() * (rnd() < 0.5 ? 4 : 1001)));
        return { v, k: 1 + Math.floor(rnd() * v.length) };
      },
      /** Nezavisno od scena: po k se uzima sa početka i obrće samo pun komad. */
      valid({ v, k }, ans) {
        const rest = [...v], want = [];
        while (rest.length >= k) want.push(...rest.splice(0, k).reverse());
        return String(ans) === String([...want, ...rest]);
      },
    },
    scenes: [task, vector, recursive, stackScene, inPlace],
    compare: {
      nLabel: "dužina liste",
      layouts: [["small", "k = 3"], ["large", "k = n / 2"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulazne liste i oslobađanje rezultata se ne mere, a oslobađanje pomoćnih podataka da. Zadatak dozvoljava najviše 5000 čvorova; 10.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: izmena u mestu",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => round(v / 1000);
        const x = (layout, n, f) => { const r = at(layout, n); return round(r[f] / r.in_place); }, a = at("small", 3000), b = at("large", 3000), s = a.stack / a.in_place;
        const names = { node_vector: "niz čvorova", recursive: "rekurzija", stack: "stek" }, faster = Object.keys(names).filter((f) => b[f] < 0.95 * b.in_place).sort((p, q) => b[p] - b[q]);
        return `<p>Sva četiri rešenja su linearna, ali samo ovo ne traži dodatnu memoriju, što zadatak posebno pita. Za k = 3 i 3000 čvorova traje ${us(a.in_place)} µs. To je ${x("small", 3000, "node_vector")} puta brže od niza čvorova i ${x("small", 3000, "recursive")} puta brže od rekurzije.</p>
        <ul><li><b>Zašto ne niz čvorova:</b> u memoriji drži celu listu kao niz, i za k = 2.</li>
        <li><b>Zašto ne rekurzija:</b> za svaku grupu po jedan poziv čeka na steku, pa je za malo k i najsporija i najviše traži.</li>
        <li><b>Zašto ne stek:</b> za malo k je ${s > 0.95 && s < 1.05 ? "jednako brz" : s < 1 ? "čak malo brži" : "malo sporiji"}, ${us(a.stack)} prema ${us(a.in_place)} µs, a kod je kraći. Presudila je memorija: k sme da bude i cela dužina liste, i tada je na steku sve.</li>
        ${faster.length ? `<li><b>Gde izabrano rešenje gubi:</b> kod velikih grupa. Za k = n / 2 i 3000 čvorova traži ${us(b.in_place)} µs, a ${faster.map((f) => `${names[f]} ${us(b[f])}`).join(", ")} µs. Svaki čvor poseti dvaput, a kad je grupa duža od onoga što staje u najbržu memoriju procesora, i druga poseta ga ponovo dovlači.</li>` : ""}</ul>`;
      },
      article: [
        ["Kako se grupe spajaju", `
          <p>Obrtanje jedne grupe je kod svih isto: ko prvi dođe, završi poslednji. Razlika je u spajanju. Niz čvorova sve spaja na kraju, odjednom. Rekurzija gradi od kraja liste, pa grupa uvek staje ispred gotovog dela. Stek dodaje na kraj rezultata. Izmena u mestu obrnutu grupu vrati odakle je uzeta, pa pređe na njen kraj.</p>`],
        ["Koliko puta se čvor poseti", `
          <ul><li><b>Stek:</b> čvor se jednom otkači od liste i jednom upiše u rezultat, a između čeka u nizu.</li>
          <li><b>Izmena u mestu:</b> obrtanje, pa prelazak na kraj grupe. Dve posete.</li></ul>
          <p>Kad su grupe kratke, obe posete padnu jedna za drugom i čvor je još u najbržoj memoriji procesora. Druga poseta je tada skoro besplatna. Kad je grupa dugačka hiljadama čvorova, do druge posete prvi čvorovi budu istisnuti. Uporedi dva rasporeda na grafikonu: isti broj koraka, a različito vreme.</p>`],
        ["Kako čitati grafikon", `
          <p>Sve linije imaju približno isti nagib, jer je složenost svuda O(n). Zanimljivo je kako se razmaci menjaju kad se prebaci raspored. Vreme niza čvorova skoro ne zavisi od k, jer je obrtanje komada u nizu mali deo posla.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Memorija je bitna, ili se traži O(1):</b> izmena u mestu.</li>
          <li><b>k je malo i poznato, a bitna je kratkoća:</b> stek. Najkraći je i nema nikakvu popravku na kraju.</li>
          <li><b>Čvorovi stižu jedan po jedan, bez mogućnosti da se gleda unapred:</b> stek. Dok grupa nije puna, ništa nije ni promenjeno.</li>
          <li><b>Posle obrtanja slede i druge izmene po položaju:</b> niz čvorova.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Provera pre obrtanja.</b> Prvo se prebroji k čvorova, pa se grupa obrne samo ako je potpuna. To je izabrano rešenje sa jednom posetom više, i prvobitno je bilo prikazano ovde. Kod velikih grupa je dodatna poseta bila skupa, pa je zamenjeno.</li>
          <li><b>Brojanje cele liste na početku.</b> Dužina se izbroji jednom, pa se zna koliko je grupa. Opet jedna poseta više, a između brojanja i obrtanja prođe cela lista, pa je dugačka lista već istisnuta iz brze memorije.</li>
          <li><b>Pokazivač na kraj grupe uz <code>unsafe</code>.</b> Štedi drugu posetu, ali ispravnost tada ne proverava kompajler.</li>
          <li><b>Zamena vrednosti.</b> Zadatak je izričito zabranjuje.</li></ul>`],
      ],
    },
  });
})();
