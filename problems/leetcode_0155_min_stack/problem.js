// Min Stack: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je spisak naredbi, a svaka scena ih izvršava
// redom nad svojom strukturom.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;

  // ---------- zajedničko ----------
  const OW = 58, OG = 4, SY = 14, SH = 32;
  const opX = (i, n) => (W - (n * (OW + OG) - OG)) / 2 + i * (OW + OG);
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const opShort = (o) => (o.op === "push" ? `push ${show(o.val)}` : o.op);
  const opCode = (o) => (o.op === "push" ? `push(${show(o.val)})` : o.op === "getMin" ? "getMin()" : `${o.op}()`);
  const SW = 52, SG = 8, ROW1 = 128, ROW2 = 214;

  /** Traka sa naredbama na vrhu: tekuća je aktivna, a ispod izvršenih top i getMin stoji rezultat. */
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, opX(i, ops.length), SY, OW, SH, opShort(o), {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? ops.length) ? "seen" : "idle",
    sub: f.out?.[i] != null ? `→ ${show(f.out[i])}` : "",
  }));

  /** Najveća dubina steka za dati spisak, da mesta budu stalna kroz sve kadrove. */
  const depth = (ops) => { let d = 0, most = 1; for (const o of ops) { d += o.op === "push" ? 1 : o.op === "pop" ? -1 : 0; most = Math.max(most, d); } return most; };
  const slotX = (k, d) => (W - (d * (SW + SG) - SG)) / 2 + k * (SW + SG);

  /** Red steka: mesta su stalna, a svaki element ima ključ po rednom broju svog push-a. */
  function stackRow(items, d, y, look, prefix = "e") {
    const m = [];
    for (let k = 0; k < d; k++) m.push(mark.cell("slot" + prefix + k, slotX(k, d), y, SW, 44, "", { state: "ghost" }));
    items.forEach((it, k) => m.push(mark.cell(prefix + it.id, slotX(k, d), y, SW, 44, it.text, { size: it.size ?? 17, ...look(it, k) })));
    return m;
  }
  /** Oznaka vrha iznad poslednjeg elementa i natpis dna. */
  const topMark = (count, d, y) => (count ? [mark.pointer("vrh", slotX(count - 1, d) + SW / 2, y - 10, "vrh", { down: true, state: "active" })] : []);
  /** Natpis uz levu ivicu steka, a ne uz ivicu scene, da se vidi i na telefonu. */
  const label = (key, y, text, d) => mark.text(key, Math.max(24, Math.min(slotX(0, d), W / 2 - 150)), y, text, { cls: "label", size: 14 });

  /** Nezavisan uzor: najmanji se svaki put traži iznova. Vraća LeetCode izlaz bez konstruktora. */
  function reference(ops) {
    const st = [], out = [];
    for (const o of ops) {
      if (o.op === "push") { st.push(o.val); out.push(null); } else if (o.op === "pop") { st.pop(); out.push(null); } else if (o.op === "top") out.push(st[st.length - 1]); else out.push(Math.min(...st));
    }
    return out;
  }
  const answerText = (out) => `[null, ${out.map((v) => (v == null ? "null" : v)).join(", ")}]`;
  const done = (out) => out.map((v) => v ?? null);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Napravi stek koji pored <code>push</code>, <code>pop</code> i <code>top</code> ume i <code>getMin</code>: da kaže najmanji element koji je trenutno na steku. Sve četiri naredbe treba da budu O(1).",
    article: [
      ["Zadatak svojim rečima", `
        <p>${concept("stek", "Stek")} je zbirka sa jednim krajem: <code>push</code> stavlja na vrh, <code>pop</code> skida sa vrha, a <code>top</code> kaže šta je na vrhu. Zadatak dodaje četvrtu naredbu, <code>getMin</code>, koja vraća najmanju vrednost na celom steku, ne samo na vrhu.</p>
        <p>LeetCode daje kostur strukture <code>MinStack</code> i redom poziva njene metode:</p>
        <pre>["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"]
[[],         [-2],   [0],    [-3],   [],       [],    [],    []]
izlaz: [null, null, null, null, -3, null, 0, -2]</pre>
        <p><code>null</code> stoji za konstruktor i za svaku naredbu koja ništa ne vraća (<code>push</code> i <code>pop</code>). U Rust kosturu se <code>getMin</code> zove <code>get_min</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Vrednosti su ceo opseg <code>i32</code></b>, od −2<sup>31</sup> do 2<sup>31</sup> − 1. Ovo je važno za jedno od rešenja: razlika dve takve vrednosti ne staje u <code>i32</code>.</li>
        <li><b><code>pop</code>, <code>top</code> i <code>getMin</code> se zovu samo nad nepraznim stekom.</b> Rešenja zato ne moraju da vraćaju nikakvu posebnu vrednost za prazan stek.</li>
        <li><b>Najviše 3 · 10<sup>4</sup> poziva</b> ukupno. Traži se da svaka naredba bude O(1), ali sa ovim ograničenjem bi i O(n) po <code>getMin</code> prošlo na LeetCode-u: najviše oko 2 · 10<sup>8</sup> poređenja.</li></ul>`],
      ["Zašto nije dovoljna jedna promenljiva", `
        <p>Prva ideja je da se uz stek drži jedna promenljiva <code>min</code>, i da se ažurira pri svakom <code>push</code>. To radi dok se samo dodaje. Ali kad <code>pop</code> skine baš najmanji element, promenljiva ne zna koji je sledeći najmanji. Taj podatak je postojao kad je skinuti element stavljen, a jedna promenljiva ga je zaboravila.</p>
        <p>Zato svako rešenje mora da pamti <b>istoriju</b> minimuma, ili da ga posle <code>pop</code> izračuna iznova. Četiri rešenja su četiri načina da se to uradi.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Najmanji je na steku više puta.</b> Posle <code>push 2, push 2, pop</code> najmanji je i dalje 2. Rešenje koje pamti najmanje samo kad je novi strogo manji, pa ih skida pri svakom <code>pop</code> jednakog, ovde greši. Početni primer to proverava.</li>
        <li><b>Prelivanje.</b> Kod rešenja sa razlikom: <code>i32::MAX − i32::MIN</code> je skoro 2<sup>32</sup>.</li>
        <li><b>Stek se isprazni pa ponovo puni.</b> Ništa od starog minimuma ne sme da preživi.</li></ul>`],
      ["Četiri načina", `
        <ol><li><b>Prolaz za minimum:</b> ništa se ne pamti, <code>getMin</code> pregleda ceo stek. O(n).</li>
        <li><b>Uređen multiskup:</b> pored steka, <code>BTreeMap</code> sa brojem primeraka svake vrednosti. O(log n).</li>
        <li><b>Par sa minimumom:</b> svaki element pamti najmanji od dna do sebe. O(1).</li>
        <li><b>Razlika od minimuma:</b> jedan broj po elementu, iz kog se izračunaju i vrednost i stari minimum. O(1).</li></ol>`],
    ],
    frames(input) {
      const { ops } = input, out = [], f = [];
      let st = [], id = 0;
      f.push({ st, out: [...out], say: "Stek je prazan. Na vrhu su naredbe koje LeetCode poziva redom. Stek raste udesno: levo je dno, desno vrh. Ispod izvršenih <code>top</code> i <code>getMin</code> piše šta su vratile." });
      ops.forEach((o, i) => {
        if (o.op === "push") { st = [...st, { id: id++, val: o.val }]; out[i] = null; f.push({ at: i, st, out: [...out], hit: st[st.length - 1].id, say: `<code>${opCode(o)}</code> stavlja ${show(o.val)} na vrh.` }); return; }
        if (o.op === "pop") { const gone = st[st.length - 1]; st = st.slice(0, -1); out[i] = null; const min = st.length ? Math.min(...st.map((e) => e.val)) : null; f.push({ at: i, st, out: [...out], gone, say: `<code>pop()</code> skida ${show(gone.val)} sa vrha.${gone.val < (min ?? Infinity) ? ` To je bio najmanji element, pa se najmanji menja u ${show(min)}. Odakle struktura to zna, a da ne pregleda ceo stek? To je ceo zadatak.` : min != null && st.some((e) => e.val === gone.val) ? ` Isti broj je i dalje na steku, pa najmanji ostaje ${show(min)}.` : ""}` }); return; }
        if (o.op === "top") { out[i] = st[st.length - 1].val; f.push({ at: i, st, out: [...out], hit: st[st.length - 1].id, say: `<code>top()</code> vraća vrh, ${show(out[i])}, i ne menja stek.` }); return; }
        const min = Math.min(...st.map((e) => e.val)); out[i] = min;
        f.push({ at: i, st, out: [...out], mins: st.filter((e) => e.val === min).map((e) => e.id), say: `<code>getMin()</code> vraća ${show(min)}, najmanji na celom steku${st.filter((e) => e.val === min).length > 1 ? ", koji je tu više puta" : ""}. Stek se ne menja.` });
      });
      f.push({ st, out: [...out], answer: done(out), say: `LeetCode izlaz je <code>${answerText(out)}</code>. Teško nije dobiti ove brojeve, nego dobiti ih u O(1): posle <code>pop</code> najmanjeg elementa mora odmah da se zna sledeći najmanji.` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), m = [...strip(f, ops), label("l1", ROW1 - 26, "stek, od dna ka vrhu", d)];
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.val) })), d, ROW1, (e) => ({ state: f.mins?.includes(e.id) ? "found" : e.id === f.hit ? "active" : "idle" })), ...topMark(f.st.length, d, ROW1));
      if (f.gone) m.push(mark.cell("e" + f.gone.id, slotX(f.st.length, d), ROW2, SW, 40, show(f.gone.val), { size: 15, state: "dim", sub: "skinut" }));
      return m;
    },
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz za minimum", name: "Prolaz za minimum", file: "scan_min", title: "Običan stek; najmanji se traži kad se pita", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Stek je običan <code>Vec</code>, a <code>getMin</code> pregleda sve elemente. Ništa se ne pamti, pa nema šta ni da se pokvari. Ovde je n broj elemenata na steku, a vreme je za jedan <code>getMin</code>.",
    pro: "Najkraći kod; push, pop i top su najjeftiniji mogući", con: "Svaki getMin prolazi kroz ceo stek",
    why: [["Prednost", "Nema dodatne memorije ni dodatnog posla pri push i pop."], ["Mana", "getMin je O(n), a zadatak traži O(1)."]],
    article: [
      ["Ideja", `
        <p>Najprostije što radi: stek je samo ${concept("vec", "Vec")}, <code>push</code> i <code>pop</code> su njegove metode, a najmanji se izračuna kad zatreba, prolazom kroz ceo niz.</p>
        <p>Rešenje ne ispunjava uslov zadatka, jer <code>getMin</code> nije O(1). Ovde je kao merilo: očigledno je tačno, i pokazuje koliko košta kad se ništa ne pamti.</p>`],
      ["Zašto je tačno", `
        <p><code>iter().min()</code> pregleda tačno elemente koji su trenutno na steku. Nema nikakvog stanja koje bi moglo da zastari posle <code>pop</code>, pa je odgovor uvek tačan.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> <code>push</code>, <code>pop</code> i <code>top</code> su O(1), a <code>getMin</code> O(n). Ako se <code>getMin</code> zove posle svakog <code>push</code>, ukupno je to O(n²): za 15.000 elemenata oko 10<sup>8</sup> poređenja.</p>
        <p><b>Memorija, O(n)</b>: samo sam stek, 4 bajta po elementu. Od svih rešenja ovo troši najmanje.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad se <code>getMin</code> zove retko, a stek je mali. Prolaz kroz nekoliko desetina susednih brojeva je brz: procesor ih poredi po više odjednom. U merenju je za stack od 10 elemenata ovo u rangu ostalih rešenja, a za 10.000 elemenata stotinama puta sporije.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan stek.</b> <code>min()</code> vraća <code>Option</code>, i za prazan stek <code>None</code>. Zadatak garantuje da se <code>getMin</code> ne zove nad praznim, pa je <code>unwrap</code> ovde bezbedan.</li>
        <li><b>Vrh je poslednji element</b>, ne prvi: <code>Vec</code> raste na kraju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>iter().min()</code> vraća <code>Option&lt;&amp;i32&gt;</code>, referencu na element, pa je potrebno <code>*</code>.</li>
        <li><code>top</code> i <code>get_min</code> primaju <code>&amp;self</code>, jer ne menjaju stek. Tako ih piše i LeetCode kostur.</li>
        <li><code>impl Default</code> je tu zbog Clippy-ja: javna struktura sa <code>new()</code> bez argumenata treba da ima i ${concept("default", "Default")}. LeetCode-u ne smeta.</li></ul>`],
    ],
    frames({ ops }) {
      let st = [], id = 0;
      const out = [], f = [{ st, out: [], hl: ["values: Vec::new()"], say: "Prazan <code>Vec</code>. Vrh steka je kraj niza, desno." }];
      ops.forEach((o, i) => {
        if (o.op === "push") { st = [...st, { id: id++, val: o.val }]; out[i] = null; f.push({ at: i, st, out: [...out], hit: st[st.length - 1].id, hl: ["self.values.push(val)"], say: `<code>${opCode(o)}</code>: samo <code>Vec::push</code>. Nikakav dodatni posao.` }); return; }
        if (o.op === "pop") { const gone = st[st.length - 1]; st = st.slice(0, -1); out[i] = null; f.push({ at: i, st, out: [...out], gone, hl: ["self.values.pop()"], say: `<code>pop()</code> skida ${show(gone.val)}. Ništa se ne ažurira, jer se ništa ni ne pamti.` }); return; }
        if (o.op === "top") { out[i] = st[st.length - 1].val; f.push({ at: i, st, out: [...out], hit: st[st.length - 1].id, hl: ["self.values[self.values.len() - 1]"], say: `<code>top()</code> čita poslednji element: ${show(out[i])}.` }); return; }
        const min = Math.min(...st.map((e) => e.val)); out[i] = min;
        f.push({ at: i, st, out: [...out], scanAll: true, best: st.find((e) => e.val === min).id, hl: [".iter().min()"], say: `<code>getMin()</code> pregleda ${st.length === 1 ? "jedini element" : `svih ${st.length} elemenata`} i nalazi ${show(min)}. ${st.length > 2 ? "Što je stek dublji, to je ovaj korak duži." : ""}` });
      });
      f.push({ st, out: [...out], answer: done(out), hl: ["values: Vec::new()"], say: `Gotovo: <code>${answerText(out)}</code>. Svaki <code>getMin</code> je pregledao ceo stek; za 30.000 naredbi to je i dalje dovoljno brzo za LeetCode, ali nije O(1).` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), m = [...strip(f, ops), label("l1", ROW1 - 26, "values: Vec<i32>", d)];
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.val) })), d, ROW1, (e) => ({ state: e.id === f.best ? "found" : f.scanAll ? "compare" : e.id === f.hit ? "active" : "idle" })), ...topMark(f.st.length, d, ROW1));
      if (f.scanAll) m.push(mark.text("cnt", W / 2, ROW2, `poređenja: ${f.st.length}`, { anchor: "middle", cls: "strong", size: 15 }));
      if (f.gone) m.push(mark.cell("e" + f.gone.id, slotX(f.st.length, d), ROW2, SW, 40, show(f.gone.val), { size: 15, state: "dim", sub: "skinut" }));
      return m;
    },
  };

  // ---------- 2. BTreeMap ----------
  const btree = {
    id: "multiskup", tab: "2. Uređen multiskup", name: "BTreeMap sa brojačima", file: "btree_counts", title: "Pored steka, uređena mapa vrednost → broj primeraka", height: 320,
    time: "O(log n)", space: "O(n)",
    lead: "Stek je i dalje <code>Vec</code>, a uz njega <code>BTreeMap</code> pamti koliko je puta koja vrednost na steku. Mapa je uređena po ključu, pa je najmanja vrednost uvek prvi ključ.",
    pro: "Uopštava se: zna i drugi najmanji, najveći, broj manjih od x", con: "Svaki push i pop menja stablo: O(log n) i mnogo skakanja po memoriji",
    why: [["Prednost", "Mapa ne zavisi od redosleda na steku, pa lako odgovara i na druga pitanja o vrednostima."], ["Mana", "Za samo jedan minimum je preskupa: stablo se menja pri svakoj naredbi."]],
    article: [
      ["Ideja", `
        <p>Problem prve ideje sa jednom promenljivom je što posle <code>pop</code> najmanjeg ne zna sledeći najmanji. ${concept("uravnotezeno-stablo", "Uređena struktura")} to zna uvek: ako su sve vrednosti sa steka u njoj po redu, najmanja je na početku, a kad se ona ukloni, sledeća je odmah iza.</p>
        <p>Ista vrednost može da bude na steku više puta, pa struktura mora da bude <b>multiskup</b>. Rust nema gotov multiskup, ali <code>BTreeMap&lt;i32, u32&gt;</code> sa brojem primeraka radi isto.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo koje važi posle svake naredbe: za svaku vrednost x, <code>counts[x]</code> je tačno koliko puta je x na steku, a ključeva sa nulom nema. <code>push</code> povećava broj, <code>pop</code> smanjuje broj baš one vrednosti koja je skinuta, i briše ključ kad padne na nulu. Prvi ključ je zato najmanja vrednost koja je stvarno na steku.</p>`],
      ["Zamke", `
        <ul><li><b>Ključ se briše tek sa poslednjim primerkom.</b> Kad bi <code>pop</code> uvek brisao ključ, posle <code>push 2, push 2, pop</code> mapa bi bila prazna, iako je 2 i dalje na steku.</li>
        <li><b>Šta je skinuto, zna samo stek.</b> Mapa nema redosled; zato je <code>Vec</code> i dalje potreban, i <code>pop</code> iz njega daje vrednost koja se oduzima.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b> za <code>push</code> i <code>pop</code>, gde je n broj različitih vrednosti na steku. <code>first_key_value</code> se spušta do najlevljeg lista, takođe O(log n). <code>top</code> je O(1).</p>
        <p><b>Memorija, O(n)</b>: stek, plus po jedan ključ za svaku različitu vrednost. Čvorovi B-stabla imaju do 11 ključeva i dosta praznog mesta, pa je to u praksi i više od steka parova.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad pitanje nije samo „najmanji“: najveći, k-ti najmanji, koliko vrednosti je ispod praga. Par sa minimumom zna samo minimum. Ako zatreba i maksimum, može se dodati treće polje, ali za k-ti najmanji treba uređena struktura.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>*self.counts.entry(val).or_insert(0) += 1</code> je jedan pristup mapi i za „ključ postoji“ i za „ključ je nov“. Vidi ${concept("entry", "entry")}.</li>
        <li><code>get_mut</code> daje <code>&amp;mut u32</code> u mapi; broj se smanji na mestu, bez vađenja.</li>
        <li><code>first_key_value()</code> vraća <code>Option&lt;(&amp;K, &amp;V)&gt;</code>, najmanji ključ sa vrednošću.</li>
        <li><code>let Some(val) = self.values.pop() else { return; };</code> je ${concept("let-else", "let else")}: prazan stek se ne očekuje, ali ni ne obara program.</li></ul>`],
    ],
    frames({ ops }) {
      let st = [], id = 0, counts = new Map();
      const out = [], snap = (o) => ({ st, counts: new Map(counts), out: [...out], ...o });
      const f = [snap({ hl: ["counts: BTreeMap::new()"], say: "Dve strukture: <code>values</code> je sam stek, a <code>counts</code> uređena mapa vrednost → koliko puta je na steku. Mapa je ispod, poređana po vrednosti." })];
      ops.forEach((o, i) => {
        if (o.op === "push") {
          st = [...st, { id: id++, val: o.val }]; out[i] = null;
          const had = counts.get(o.val) ?? 0; counts.set(o.val, had + 1);
          f.push(snap({ at: i, hit: st[st.length - 1].id, key: o.val, hl: ["self.values.push(val)", "*self.counts.entry(val).or_insert(0) += 1"], say: `<code>${opCode(o)}</code>: vrednost ide na stek, a u mapi ${had ? `broj za ${show(o.val)} raste sa ${had} na ${had + 1}` : `nastaje ključ ${show(o.val)} sa brojem 1`}. Stablo ostaje uređeno: novi ključ ulazi na svoje mesto po veličini, ne na kraj.` }));
          return;
        }
        if (o.op === "pop") {
          const gone = st[st.length - 1]; st = st.slice(0, -1); out[i] = null;
          const c = counts.get(gone.val) - 1;
          if (c) counts.set(gone.val, c); else counts.delete(gone.val);
          f.push(snap({ at: i, gone, key: gone.val, hl: c ? ["self.values.pop() else", "*count -= 1"] : ["self.values.pop() else", "*count -= 1", "self.counts.remove(&val)"], say: c ? `<code>pop()</code> skida ${show(gone.val)}, a broj u mapi pada na ${c}. Ključ ostaje, jer je ${show(gone.val)} još na steku.` : `<code>pop()</code> skida ${show(gone.val)}. Broj u mapi pada na nulu, pa ključ ${show(gone.val)} nestaje.` }));
          return;
        }
        if (o.op === "top") { out[i] = st[st.length - 1].val; f.push(snap({ at: i, hit: st[st.length - 1].id, hl: ["self.values[self.values.len() - 1]"], say: `<code>top()</code> čita kraj steka: ${show(out[i])}. Mapa za to ne treba.` })); return; }
        const min = Math.min(...counts.keys()); out[i] = min;
        f.push(snap({ at: i, key: min, first: true, hl: ["first_key_value()"], say: `<code>getMin()</code> uzima prvi ključ mape: ${show(min)}. Nema prolaza kroz stek, ali se stablo spušta do najlevljeg lista, O(log n).` }));
      });
      f.push(snap({ answer: done(out), hl: ["counts: BTreeMap::new()"], say: `Gotovo: <code>${answerText(out)}</code>. Svaki <code>push</code> i <code>pop</code> je menjao i stablo, i to je cena ovog rešenja.` }));
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), m = [...strip(f, ops), label("l1", ROW1 - 26, "values: Vec<i32>", d)];
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.val) })), d, ROW1, (e) => ({ state: e.id === f.hit ? "active" : "idle" })), ...topMark(f.st.length, d, ROW1));
      const keys = [...f.counts].sort((a, b) => a[0] - b[0]), w = 64, g = 10, kx = (j) => (W - (Math.max(keys.length, 1) * (w + g) - g)) / 2 + j * (w + g);
      m.push(mark.text("l2", kx(0), ROW2 - 26, "counts: vrednost ×broj", { cls: "label", size: 14 }));
      keys.forEach(([k, c], j) => m.push(mark.cell("k" + k, kx(j), ROW2 - 18, w, 40, `${show(k)} ×${c}`, { size: 15, state: k === f.key ? (f.first ? "found" : "active") : "seen", sub: j === 0 ? "prvi" : "" })));
      if (!keys.length) m.push(mark.text("knone", W / 2, ROW2 + 6, "prazna", { anchor: "middle", cls: "label", size: 14 }));
      if (f.gone) m.push(mark.cell("e" + f.gone.id, slotX(f.st.length, d), 270, SW, 34, show(f.gone.val), { size: 14, state: "dim" }));
      return m;
    },
  };

  // ---------- 3. par sa minimumom ----------
  const pairs = {
    id: "par", tab: "3. Par sa minimumom", name: "Par (vrednost, minimum)", file: "pair_stack", title: "Svaki element pamti najmanji od dna do sebe", height: 320, best: true, technique: ["Prefix maxima"],
    time: "O(1)", space: "O(n)",
    lead: "Uz svaku vrednost na stek ide i najmanja vrednost od dna do nje. Najmanji na celom steku je onda zapisan na vrhu, a posle <code>pop</code> je na novom vrhu zapisan najmanji za stek bez skinutog elementa.",
    pro: "Najkraći O(1) kod, bez grananja pri pop i getMin, bez zamke sa prelivanjem", con: "Dvostruko više memorije od običnog steka",
    why: [["Prednost", "Nema grananja ni računa pri pop: stari minimum je već zapisan ispod."], ["Mana", "Minimum se piše uz svaki element, i kad se ne menja."]],
    article: [
      ["Ideja", `
        <p>Stek se menja samo na vrhu. Zato se sve ispod vrha nikad ne menja dok vrh ne ode, pa ni najmanji od dna do bilo kog elementa. To je ${concept("prefiksni-maksimumi", "prefiksni minimum")}: za element na mestu i, najmanji od mesta 0 do i.</p>
        <p>Ako se taj broj zapiše uz element kad se stavlja, <code>getMin</code> samo pročita broj na vrhu. A <code>pop</code> ne mora da računa ništa: novi vrh već nosi najmanji za stek bez skinutog elementa, izračunat kad je on stavljan.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: za svaki par na steku, drugi broj je najmanja vrednost od dna do tog para. Za prvi par je to sama vrednost. Za svaki sledeći je to manji od dva: nova vrednost i najmanji ispod nje, koji piše u paru ispod. <code>pop</code> ne menja nijedan preostali par, a stek ispod svakog para je isti kao kad je par stavljen. Zato tvrdnja važi i posle <code>pop</code>, a drugi broj na vrhu je najmanji na celom steku.</p>`],
      ["Ponavljanje najmanjeg", `
        <p>Zamka iz zadatka (najmanji je na steku više puta) ovde ne postoji: svaki element nosi svoju kopiju minimuma. Posle <code>push 2, push 2, pop</code> preostali par je (2, 2), i <code>getMin</code> vraća 2. Nema poređenja „manje ili jednako“ koje bi moglo da se pogreši.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b> za svaku naredbu, i to svaki put, ne u proseku (osim povremenog rasta <code>Vec</code>-a, koji se deli na sve <code>push</code> pozive).</p>
        <p><b>Memorija, O(n)</b>: 8 bajtova po elementu, dvostruko više od običnog steka. Za 3 · 10<sup>4</sup> elemenata to je 240 KB.</p>`],
      ["Varijanta sa dva steka", `
        <p>Uobičajena varijanta drži drugi stek u koji se minimum stavlja samo kad se promeni (nova vrednost ≤ trenutni najmanji), i skida se kad <code>pop</code> skine vrednost jednaku njemu. Troši manje memorije kad se minimum retko menja, ali dodaje grananje u svaki <code>push</code> i <code>pop</code>, i baš tu je zamka sa ponavljanjem: poređenje mora da bude ≤, a ne &lt;. Ideja je ista kao ovde, pa nema posebnu scenu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>match self.pairs.last()</code> razlikuje prazan stek (<code>None</code>) od nepraznog i odmah raspakuje par: <code>Some(&amp;(_, below))</code> uzima drugi broj, a prvi preskače sa <code>_</code>.</li>
        <li><code>below.min(val)</code> je metoda <code>Ord::min</code>, bez <code>if</code>.</li>
        <li><code>Vec&lt;(i32, i32)&gt;</code> drži parove jedan do drugog u memoriji; <code>.0</code> i <code>.1</code> su polja para.</li></ul>`],
    ],
    frames({ ops }) {
      let st = [], id = 0;
      const out = [], f = [{ st, out: [], hl: ["pairs: Vec::new()"], say: "Stek parova: gore je vrednost, a ispod nje najmanji od dna do nje. Na početku je prazan." }];
      ops.forEach((o, i) => {
        if (o.op === "push") {
          const below = st.length ? st[st.length - 1].min : null, min = below == null ? o.val : Math.min(below, o.val);
          st = [...st, { id: id++, val: o.val, min }]; out[i] = null;
          f.push({ at: i, st, out: [...out], hit: st[st.length - 1].id, newMin: below == null || o.val < below, hl: below == null ? ["None => val", "self.pairs.push((val, min))"] : ["below.min(val)", "self.pairs.push((val, min))"], say: below == null ? `<code>${opCode(o)}</code>: stek je prazan, pa je ${show(o.val)} sam svoj najmanji. Par je (${show(o.val)}, ${show(o.val)}).` : `<code>${opCode(o)}</code>: najmanji ispod piše na vrhu, ${show(below)}. Manji od ${show(below)} i ${show(o.val)} je ${show(min)}${o.val < below ? ", nov najmanji" : o.val === below ? "; jednak je, pa ga i ovaj element pamti" : ", isti kao ranije"}. Par (${show(o.val)}, ${show(min)}) ide na vrh.` });
          return;
        }
        if (o.op === "pop") {
          const gone = st[st.length - 1]; st = st.slice(0, -1); out[i] = null;
          f.push({ at: i, st, out: [...out], gone, hl: ["self.pairs.pop()"], say: `<code>pop()</code> skida par (${show(gone.val)}, ${show(gone.min)}). ${st.length ? `Novi vrh već nosi najmanji za ovaj kraći stek, ${show(st[st.length - 1].min)}${gone.min !== st[st.length - 1].min ? `: skinut je baš najmanji, a ipak se ništa ne računa` : ""}.` : "Stek je prazan."}` });
          return;
        }
        const top = st[st.length - 1];
        if (o.op === "top") { out[i] = top.val; f.push({ at: i, st, out: [...out], hit: top.id, part: "val", hl: ["self.pairs[self.pairs.len() - 1].0"], say: `<code>top()</code> čita prvi broj para na vrhu: ${show(top.val)}.` }); return; }
        out[i] = top.min;
        f.push({ at: i, st, out: [...out], hit: top.id, part: "min", hl: ["self.pairs[self.pairs.len() - 1].1"], say: `<code>getMin()</code> čita drugi broj para na vrhu: ${show(top.min)}. Jedno čitanje, koliko god da je stek dubok.` });
      });
      f.push({ st, out: [...out], answer: done(out), hl: ["pairs: Vec::new()"], say: `Gotovo: <code>${answerText(out)}</code>. Svaka naredba je bila jedno čitanje ili jedan upis na kraju niza.` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), m = [...strip(f, ops), label("l1", ROW1 - 26, "pairs: vrednost", d)];
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.val) })), d, ROW1, (e) => ({ state: e.id === f.hit && f.part !== "min" ? "active" : "idle" })), ...topMark(f.st.length, d, ROW1));
      m.push(label("l2", ROW2 - 12, "i najmanji od dna dovde", d));
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.min) })), d, ROW2, (e) => ({ state: e.id === f.hit ? (f.part === "min" ? "found" : f.newMin ? "found" : "seen") : "seen" }), "m"));
      if (f.gone) m.push(mark.cell("e" + f.gone.id, slotX(f.st.length, d), ROW1, SW, 44, show(f.gone.val), { size: 15, state: "dim" }), mark.cell("m" + f.gone.id, slotX(f.st.length, d), ROW2, SW, 44, show(f.gone.min), { size: 15, state: "dim", sub: "skinut" }));
      return m;
    },
  };

  // ---------- 4. razlika od minimuma ----------
  const diff = {
    id: "razlika", tab: "4. Razlika od minimuma", name: "Razlika od minimuma", file: "min_diff", title: "Jedan broj po elementu: koliko je veći od minimuma pre njega", height: 330,
    time: "O(1)", space: "O(n)",
    lead: "Na stek ide samo razlika <code>val − min</code>, gde je <code>min</code> najmanji pre ovog elementa, a najmanji na celom steku je jedna promenljiva. Negativna razlika znači da je element postao nov najmanji, i iz nje se vraća stari.",
    pro: "Jedan broj po elementu; u merenju jednako brzo kao par", con: "Traži i64 i pažnju sa prelivanjem; nije manje memorije od para i32",
    why: [["Prednost", "Istorija minimuma nije zapisana posebno, nego je skrivena u znaku razlike."], ["Mana", "Razlika dva i32 ne staje u i32, pa je element i64: isto 8 bajtova kao par."]],
    article: [
      ["Ideja", `
        <p>Par sa minimumom piše minimum uz svaki element, iako se on menja retko. Ovde se umesto vrednosti piše <b>razlika</b> <code>d = val − min</code>, gde je <code>min</code> najmanji <i>pre</i> ovog elementa. Iz nje se može izvući sve što treba:</p>
        <ul><li>ako je <code>d ≥ 0</code>, element nije promenio minimum, a vrednost je <code>min + d</code>;</li>
        <li>ako je <code>d &lt; 0</code>, element je postao nov najmanji. Njegova vrednost je sada <code>min</code>, a stari minimum je <code>min − d</code>.</li></ul>
        <p>To je ${concept("razlika-od-minimuma", "razlika od minimuma")}: podatak koji bi trebalo pamtiti posebno (stari minimum) skriven je u znaku i veličini broja koji se ionako čuva.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo posle svake naredbe: <code>min</code> je najmanji na steku, a svaki zapis <code>d</code> je vrednost elementa minus najmanji ispod njega (za dno 0). <code>push</code> upisuje baš to, pa ažurira <code>min</code> ako je vrednost manja. Pri <code>pop</code>, ako je <code>d &lt; 0</code>, skinuti element je bio trenutni <code>min</code>, a minimum ispod njega je <code>val − d = min − d</code>; inače se minimum ne menja. Ostali zapisi ostaju tačni, jer se ono ispod njih ne menja.</p>`],
      ["Zamka: prelivanje", `
        <p>Vrednosti su ceo opseg <code>i32</code>. Ako je <code>min = −2<sup>31</sup></code> i stavi se <code>2<sup>31</sup> − 1</code>, razlika je 2<sup>32</sup> − 1, što ne staje u <code>i32</code>. Zato su i razlike i <code>min</code> tipa <code>i64</code>. U Rustu bi <code>i32</code> račun u debug prevodu prekinuo program, a u release prevodu se tiho preliva i daje pogrešan odgovor. Test <code>extreme_values</code> to proverava.</p>
        <p>Posledica: zapis je 8 bajtova, isto koliko i par dva <code>i32</code>. Ušteda memorije, zbog koje se ovaj trik obično navodi, ovde ne postoji.</p>`],
      ["Ponavljanje najmanjeg", `
        <p>Kad se stavi vrednost jednaka trenutnom minimumu, razlika je 0, ne negativna. Pri <code>pop</code> se minimum zato ne menja, i to je tačno, jer je isti broj i ispod. Poređenje mora da bude strogo: <code>val &lt; self.min</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b> za svaku naredbu. <b>Memorija, O(n)</b>: 8 bajtova po elementu, plus jedna promenljiva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i64::from(val)</code> je pretvaranje koje ne može da izgubi vrednost; vidi ${concept("i64-from", "i64::from")}.</li>
        <li><code>self.min as i32</code> pri čitanju je bezbedno: <code>min</code> je uvek neka stvarna vrednost sa steka, pa staje u <code>i32</code>.</li>
        <li>Prvi element ima poseban slučaj: ne postoji „minimum pre njega“, pa se upisuje razlika 0 i <code>min</code> postaje sama vrednost.</li></ul>`],
    ],
    frames({ ops }) {
      let st = [], id = 0, min = null;
      const out = [], snap = (o) => ({ st, min, out: [...out], ...o });
      const f = [snap({ hl: ["min: 0"], say: "Na stek idu samo razlike. Ispod je, bledo, stvarna vrednost koju razlika predstavlja; nju struktura ne čuva, nego je izračuna kad zatreba. Dole desno je promenljiva <code>min</code>." })];
      ops.forEach((o, i) => {
        if (o.op === "push") {
          out[i] = null;
          if (!st.length) { min = o.val; st = [{ id: id++, d: 0, val: o.val }]; f.push(snap({ at: i, hit: st[0].id, minHit: true, hl: ["self.diffs.push(0)"], say: `<code>${opCode(o)}</code>: prvi element. <code>min</code> postaje ${show(o.val)}, a upisuje se razlika 0.` })); return; }
          const d = o.val - min; st = [...st, { id: id++, d, val: o.val }];
          if (o.val < min) { const old = min; min = o.val; f.push(snap({ at: i, hit: st[st.length - 1].id, minHit: true, hl: ["self.diffs.push(val - self.min)", "if val < self.min"], say: `<code>${opCode(o)}</code>: razlika je ${show(o.val)} − ${show(old)} = ${show(d)}, negativna, jer je ${show(o.val)} nov najmanji. <code>min</code> postaje ${show(o.val)}. Stari minimum, ${show(old)}, nigde nije zapisan, ali se može izračunati: ${show(min)} − (${show(d)}) = ${show(old)}.` })); return; }
          f.push(snap({ at: i, hit: st[st.length - 1].id, hl: ["self.diffs.push(val - self.min)"], say: `<code>${opCode(o)}</code>: razlika je ${show(o.val)} − ${show(min)} = ${show(d)}${d === 0 ? ", nula, a ne negativna: jednak minimumu nije nov minimum" : ", nenegativna"}. <code>min</code> se ne menja.` }));
          return;
        }
        if (o.op === "pop") {
          const gone = st[st.length - 1]; st = st.slice(0, -1); out[i] = null;
          if (gone.d < 0) { const old = min; min = min - gone.d; f.push(snap({ at: i, gone, minHit: true, hl: ["self.diffs.pop() else", "self.min -= diff"], say: `<code>pop()</code> skida razliku ${show(gone.d)}. Negativna je, dakle skida se baš najmanji, ${show(old)}. Stari minimum se vraća: ${show(old)} − (${show(gone.d)}) = ${show(min)}.` })); return; }
          f.push(snap({ at: i, gone, hl: ["self.diffs.pop() else"], say: `<code>pop()</code> skida razliku ${show(gone.d)}. Nije negativna, pa skinuti element nije menjao minimum, i <code>min</code> ostaje ${show(min)}.` }));
          return;
        }
        const top = st[st.length - 1];
        if (o.op === "top") { out[i] = top.d < 0 ? min : min + top.d; f.push(snap({ at: i, hit: top.id, hl: ["if diff < 0 { self.min }"], say: top.d < 0 ? `<code>top()</code>: razlika na vrhu je negativna, pa je vrh sam najmanji: ${show(min)}.` : `<code>top()</code>: vrh je ${show(min)} + ${show(top.d)} = ${show(out[i])}.` })); return; }
        out[i] = min;
        f.push(snap({ at: i, minHit: true, hl: ["self.min as i32"], say: `<code>getMin()</code> vraća promenljivu: ${show(min)}.` }));
      });
      f.push(snap({ answer: done(out), hl: ["min: 0"], say: `Gotovo: <code>${answerText(out)}</code>. Istorija minimuma nije bila zapisana nigde posebno, nego u znaku razlika.` }));
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), m = [...strip(f, ops), label("l1", ROW1 - 26, "diffs: Vec<i64>", d)];
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.d) })), d, ROW1, (e) => ({ state: e.id === f.hit ? "active" : e.d < 0 ? "compare" : "idle" })), ...topMark(f.st.length, d, ROW1));
      m.push(label("l2", ROW2 - 12, "stvarna vrednost (ne čuva se)", d));
      m.push(...stackRow(f.st.map((e) => ({ id: e.id, text: show(e.val), size: 15 })), d, ROW2, () => ({ state: "dim" }), "v"));
      m.push(mark.cell("min", W - 100, 270, 76, 36, f.min == null ? "—" : show(f.min), { size: 17, state: f.minHit ? "found" : "seen", sub: "min" }));
      if (f.gone) m.push(mark.cell("e" + f.gone.id, slotX(f.st.length, d), ROW1, SW, 44, show(f.gone.d), { size: 15, state: "dim" }), mark.cell("v" + f.gone.id, slotX(f.st.length, d), ROW2, SW, 44, show(f.gone.val), { size: 15, state: "dim", sub: "skinut" }));
      return m;
    },
  };

  LC.start({
    number: 155, title: "Min Stack", difficulty: "Srednje", url: "https://leetcode.com/problems/min-stack/",
    meta: {
      date: "2026-12-17",
      card: "najnize-stanje",
      summary: "Stek sa push, pop, top i getMin, gde je svaka naredba O(1).",
      topics: ["Stack"],
      techniques: ["Brute force", "Prefix maxima", "Difference from minimum"],
      structures: ["Stack", "Balanced tree", "Vec"],
      rust: ["Default", "entry", "i64::from", "impl and methods", "let else", "push and pop"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe", size: 60 }],
      presets: [
        { label: "Ponovljen najmanji", values: { ops: "push(3) push(5) push(2) push(2) getMin pop getMin pop getMin top" } },
        { label: "LeetCode 1", values: { ops: "push(-2) push(0) push(-3) getMin pop top getMin" } },
        { label: "Sve manji", values: { ops: "push(9) push(7) push(4) push(1) getMin pop getMin pop getMin pop getMin" } },
        { label: "Prazni pa puni", values: { ops: "push(-5) getMin pop push(8) push(6) getMin pop top getMin" } },
      ],
      parse({ ops }) {
        const list = [], re = /(push)\s*\(\s*(-?\d+)\s*\)|(pop|top|getMin)(?:\s*\(\s*\))?/gi;
        let d = 0;
        const rest = ops.replace(re, (_, push, val, other) => {
          if (push) {
            if (Math.abs(+val) > 99) throw new Error("Za prikaz vrednosti idu od −99 do 99.");
            list.push({ op: "push", val: +val }); d++;
          } else {
            const op = other.toLowerCase() === "getmin" ? "getMin" : other.toLowerCase();
            if (!d) throw new Error(`${op}: stek je prazan, a zadatak to ne dozvoljava.`);
            list.push({ op }); if (op === "pop") d--;
          }
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: oblik je push(x), pop, top ili getMin, odvojeni razmakom.");
        if (!list.length || list.length > 12) throw new Error("naredbe: za prikaz od 1 do 12 naredbi.");
        return { ops: list };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), spread = 2 + Math.floor(rnd() * 18), ops = [];
        let d = 0;
        while (ops.length < n) {
          const r = rnd();
          if (!d || r < 0.4) { ops.push({ op: "push", val: Math.floor(rnd() * spread) - Math.floor(spread / 2) }); d++; } else if (r < 0.6) { ops.push({ op: "pop" }); d--; } else ops.push({ op: r < 0.75 ? "top" : "getMin" });
        }
        return { ops };
      },
      /** Nezavisno od scena: uzor koji svaki put traži najmanji. */
      valid: (input, ans) => JSON.stringify(ans) === JSON.stringify(reference(input.ops)),
    },
    scenes: [task, scan, btree, pairs, diff],
    compare: {
      nLabel: "najveća dubina steka", race: [100, 1000, 10000],
      layouts: [["random", "nasumične vrednosti"], ["falling", "svaka vrednost nov najmanji"]],
      benchNote: "Vreme po jednoj naredbi, uz pravljenje i brisanje steka. Jedan krug je 5n naredbi: n puta <code>push</code>, <code>getMin</code> i <code>top</code>, pa n puta <code>getMin</code> i <code>pop</code>. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Prolaz za minimum nije meren za 30.000, jer je O(n²) za ceo krug.",
      verdictTitle: "Izabrano: par sa minimumom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v * 10) / 10);
        const big = at("random", 30000), fall = at("falling", 30000), mid = at("random", 10000), small = at("random", 10);
        const loses = ["random", "falling"].flatMap((l) => bench[l].flatMap((r) => { const other = Math.min(...["scan_min", "btree_counts", "min_diff"].map((k) => r[k] ?? Infinity)); return other < r.pair_stack * 0.97 ? [`${l === "random" ? "nasumično" : "sve manje"}, n = ${r.n} (${Math.round((1 - other / r.pair_stack) * 100)} %)`] : []; }));
        return `<p>Svaka naredba je O(1). Za stack od 30.000 nasumičnih vrednosti ${ns(big.pair_stack)} ns po naredbi, a razlika od minimuma, isto O(1), ${ns(big.min_diff)} ns.</p>
        <ul><li><b>Zašto ne prolaz za minimum:</b> kod 10.000 elemenata ${x(mid.scan_min, mid.pair_stack)} puta sporije, jer svaki <code>getMin</code> prolazi kroz ceo stek. Kod 10 elemenata je razlika mala: ${ns(small.scan_min)} prema ${ns(small.pair_stack)} ns, jer tada vreme odnese pravljenje steka.</li>
        <li><b>Zašto ne BTreeMap:</b> svaki <code>push</code> i <code>pop</code> menja stablo; za 30.000 nasumičnih vrednosti ${x(big.btree_counts, big.pair_stack)} puta sporije.</li>
        <li><b>Zašto ne razlika od minimuma:</b> ista složenost i ista memorija (8 bajtova po elementu, jer razlika mora da bude <code>i64</code>), a u konačnom merenju i ista brzina: kad je svaka vrednost nov minimum ${ns(fall.min_diff)} prema ${ns(fall.pair_stack)} ns. U probnim merenjima je razlika bila brža za desetak do dvadesetak procenata, u konačnom nije. Kad je brzina ista, odlučuje jednostavnost, a par je kraći, nema grananja pri <code>top</code> i nema zamku sa prelivanjem.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Gde se čuva istorija minimuma", `
          <table><thead><tr><th>rešenje</th><th>istorija minimuma je u</th><th>getMin</th><th>push / pop</th><th>bajtova po elementu</th></tr></thead><tbody>
          <tr><td>prolaz</td><td>nigde, računa se iznova</td><td>O(n)</td><td>O(1)</td><td>4</td></tr>
          <tr><td>BTreeMap</td><td>uređenom multiskupu vrednosti</td><td>O(log n)</td><td>O(log n)</td><td>4 + čvor stabla</td></tr>
          <tr><td>par</td><td>drugom broju svakog para</td><td>O(1)</td><td>O(1)</td><td>8</td></tr>
          <tr><td>razlika</td><td>znaku razlike</td><td>O(1)</td><td>O(1)</td><td>8 (i64)</td></tr></tbody></table>`],
        ["Par ili razlika", `
          <p>Par i razlika su oba O(1) i troše isto memorije, jer razlika mora da bude <code>i64</code>. Par je kraći, nema grananja pri <code>top</code> i nema zamku sa prelivanjem; u merenju su jednako brzi. U probnim merenjima je razlika bila nešto brža, verovatno zato što <code>push</code> ne mora da čita prethodni element (<code>min</code> je u promenljivoj, a ne na vrhu steka), ali se to u konačnom merenju nije ponovilo. Izabran je par, po pravilu da kod iste složenosti i brzine odlučuje jednostavnost.</p>
          <p>Kad bi opseg vrednosti bio manji (recimo do 10<sup>9</sup>, pa razlika staje u <code>i32</code>), razlika bi štedela i pola memorije. Tada bi razlika bila bolji izbor.</p>`],
        ["Kada je drugačije bolje", `
          <ul><li><b>Stek je mali, a getMin redak:</b> prolaz. Bez ikakve dodatne memorije i koda.</li>
          <li><b>Treba i maksimum, k-ti najmanji ili broj manjih od x:</b> uređen multiskup u <code>BTreeMap</code>.</li>
          <li><b>Minimum se retko menja, a elemenata je mnogo:</b> varijanta sa dva steka, gde drugi stek dobija zapis samo kad se minimum promeni.</li>
          <li><b>Red sa minimumom (prvi unutra, prvi napolje):</b> dva ovakva steka čine red čiji se minimum zna u O(1) u proseku; tako se dobija i najmanji u kliznom prozoru.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva steka</b> (vrednosti, i minimumi samo kad se promene). Ista ideja kao par: prefiksni minimum, zapisan ređe. Opisano u sceni para.</li>
          <li><b>BinaryHeap sa lenjim brisanjem.</b> Hip daje najmanji, a skinute vrednosti se brišu tek kad dođu na vrh. O(log n) kao BTreeMap, sa više koda; nije mereno ovde.</li>
          <li><b>Jedna promenljiva <code>min</code> i ponovni prolaz samo kad se skine najmanji.</b> Brže od prolaza u proseku, ali u najgorem slučaju (vrednosti sve manje, pa sve <code>pop</code>) isto O(n) po naredbi.</li></ul>`],
      ],
    },
  });
})();
