// Design Add and Search Words Data Structure: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const wordsOf = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const q = (t) => `„${t}“`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX = { ops: 8, word: 5, leaves: 6, nodes: 26 };
  const fits = (word, text) => word.length === text.length && [...text].every((c, i) => c === "." || c === word[i]);
  const dots = (text) => text.split(".").length - 1;
  /** Odgovori tačno po definiciji: spisak reči i poređenje sa svakom. */
  const answers = (ops) => { const words = [], out = []; for (const o of ops) { if (o.kind === "add") words.push(o.text); else out.push(words.some((w) => fits(w, o.text))); } return out; };
  /** Svi čvorovi koji će ikad postojati, po redu nastanka. Koren je 0. */
  function grow(ops) {
    const all = [{ id: 0, path: "", letter: "", parent: null, depth: 0 }], by = new Map([["", 0]]);
    for (const o of ops) if (o.kind === "add") for (let i = 1; i <= o.text.length; i++) {
      const path = o.text.slice(0, i);
      if (!by.has(path)) { by.set(path, all.length); all.push({ id: all.length, path, letter: path.at(-1), parent: by.get(path.slice(0, -1)), depth: i }); }
    }
    return { all, by };
  }
  /** Svaki list ima svoju kolonu, a roditelj stoji iznad sredine svoje dece. Deca su po abecedi, kao u nizu od 26 mesta. */
  function places({ all }) {
    const kids = (id) => all.filter((n) => n.parent === id).sort((a, b) => (a.letter < b.letter ? -1 : 1)), at = new Map();
    const leaves = all.filter((n) => !all.some((m) => m.parent === n.id)).length, step = Math.min(72, 400 / leaves);
    let column = 0;
    const walk = (n) => { const ks = kids(n.id); ks.forEach(walk); at.set(n.id, { x: ks.length ? (at.get(ks[0].id).x + at.get(ks.at(-1).id).x) / 2 : 232 + (column++ - (leaves - 1) / 2) * step, y: 36 + n.depth * 50 }); };
    walk(all[0]);
    return at;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Spisak naredbi desno. f.op je trenutna, f.got odgovori do sada; `ok` znači da je trenutna završena. */
  function list(f, ops) {
    let asked = 0;
    return [label("ol", 480, 26, "naredbe"), ...ops.flatMap((o, i) => {
      const ask = o.kind === "search", over = f.done || i < f.op || (i === f.op && f.ok), res = ask ? f.got[asked++] : null;
      return [mark.cell("o" + i, 480, 36 + i * 27, 170, 23, `${o.kind} ${o.text}`, { size: 13, state: i === f.op && !f.done ? "active" : over ? "seen" : "idle" }),
        ...(over ? [mark.text("r" + i, 662, 52 + i * 27, ask ? String(res) : "dodato", { size: 13, cls: ask ? "strong" : "label" })] : [])];
    })];
  }
  const note = (f, y = 290) => (f.note ? [label("note", 480, y, f.note, { size: 14 })] : []);
  /** Stablo slova. Prsten oko čvora znači „ovde se završava reč“. */
  function trie(f, t) {
    const at = places(t), out = [];
    for (const n of t.all.filter((n) => n.id < f.count)) {
      const { x, y } = at.get(n.id), on = f.path?.includes(n.id), was = f.opened?.includes(n.id);
      if (n.parent != null) {
        const p = at.get(n.parent), sy = n.parent === 0 ? p.y + 14 : p.y, a = Math.atan2(y - sy, x - p.x);
        out.push(mark.link("e" + n.id, p.x + (n.parent ? 20 * Math.cos(a) : 0), sy + (n.parent ? 20 * Math.sin(a) : 0), x - 20 * Math.cos(a), y - 20 * Math.sin(a), { state: on ? "active" : was ? "compare" : "idle" }));
      }
      if (f.ends.includes(n.id)) out.push(mark.cell("w" + n.id, x - 19, y - 19, 38, 38, "", { round: true, state: "found" }));
      const state = n.id === f.at || f.fresh?.includes(n.id) ? "active" : on || was ? "compare" : "idle";
      out.push(n.id ? mark.cell("n" + n.id, x - 14, y - 14, 28, 28, n.letter, { round: true, size: 15, state }) : mark.cell("n0", x - 27, y - 13, 54, 26, "koren", { round: true, size: 12, state }));
    }
    return out;
  }
  /** Jedna reč kao red slova; `look(i)` daje stanje polja. */
  const letters = (key, text, x, y, look, w = 26) => [...text].map((c, i) => mark.cell(`${key}_${i}`, x + i * w, y, w - 2, 26, c, { size: 15, state: look(i) }));
  /** Stanje slova pri poređenju sa obrascem: staje se na prvom različitom. */
  const against = (word, text) => { const bad = [...text].findIndex((c, i) => c !== "." && c !== word[i]); return (i) => (bad >= 0 && i === bad ? "compare" : bad >= 0 && i > bad ? "idle" : "found"); };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tačka važi kao bilo koje slovo", height: 340,
    lead: "Napravi strukturu u koju se dodaju reči, a pita se da li postoji reč <b>ovakvog oblika</b>. U obrascu tačka stoji umesto tačno jednog slova, ma kog.",
    frames({ ops }) {
      const f = [], got = [], words = [];
      let shown = 0, power = false;
      const snap = (o) => f.push({ words: [...words], got: [...got], ...o });
      const lead = ops.findIndex((o) => o.kind === "search");
      ops.slice(0, lead).forEach((o) => words.push(o.text));
      snap({ op: lead - 1, ok: true, say: `Dodato je: ${join(words.map(q))}. Dok u pitanju nema tačaka, ovo je običan skup reči. Tačka to menja: obrazac nije jedna reč, nego opis više njih.` });
      ops.forEach((o, op) => {
        if (op < lead) return;
        if (o.kind === "add") { words.push(o.text); snap({ op, ok: true, say: `Dodaje se i ${q(o.text)}. Naredbe smeju da se smenjuju, pa struktura ne može da čeka da stignu sve reči.` }); return; }
        const same = words.filter((w) => w.length === o.text.length), hits = words.filter((w) => fits(w, o.text)), d = dots(o.text), first = !shown++;
        if (first) snap({ op, ask: o.text, say: `${code(`search ${o.text}`)}. ${same.length < words.length ? `Reči druge dužine odmah otpadaju, jer svaki znak obrasca, i tačka, troši tačno jedno slovo. ${same.length ? `Ostaje: ${join(same.map(q))}.` : "Ne ostaje nijedna."}` : "Sve reči su iste dužine kao obrazac, pa nijedna ne otpada odmah."}` });
        if (d && !power) { power = true; snap({ op, ask: o.text, note: `${o.text}: 26${d > 1 ? " na " + d + "." : ""} = ${26 ** d} tekstova`, say: `Zašto tačka nije sitnica: ${q(o.text)} opisuje ${(26 ** d).toLocaleString("sr-Latn")} različitih tekstova, a svaka nova tačka taj broj množi sa 26. Isprobati ih sve redom je loš plan. Treba poći od reči koje stvarno postoje.` }); }
        got.push(hits.length > 0);
        const longer = words.find((w) => w.length > o.text.length && fits(w.slice(0, o.text.length), o.text));
        snap({ op, ok: true, ask: o.text, test: true, say: hits.length ? `Obrascu ${q(o.text)} ${hits.length > 1 ? "odgovaraju" : "odgovara"} ${join(hits.map(q))}: na mestima sa slovom se slažu, a na mestu tačke sme da stoji bilo šta. Odgovor je <b>true</b>${hits.length > 1 ? ", i za njega je dovoljna jedna" : ""}.` : `${longer ? `Zamka: ${q(longer)} <b>počinje</b> ovako, ali ima slovo više. Traži se cela reč, a ne početak.` : `Svaka reč iste dužine se razlikuje bar na jednom slovu koje nije tačka.`} Odgovor je <b>false</b>.` });
      });
      snap({ op: ops.length, done: true, answer: got, say: `Odgovori su redom: <b>${got.join(", ")}</b>. Da bi se dobilo „ne“, moraju da otpadnu sve reči. Rešenja se razlikuju po tome koliko ih otpadne jednim potezom: jedna, cela grana stabla, ili do 128 odjednom.` });
      return f;
    },
    draw(f, { ops }) {
      const out = [label("wl", 30, f.ask ? 96 : 26, "dodate reči")], y0 = f.ask ? 106 : 36;
      if (f.ask) out.push(label("al", 30, 26, "obrazac"), ...letters("a", f.ask, 30, 36, (i) => (f.ask[i] === "." ? "ghost" : "active")));
      f.words.forEach((w, r) => {
        const same = !f.ask || w.length === f.ask.length;
        out.push(...letters("w" + r, w, 30, y0 + r * 31, same ? (f.test ? against(w, f.ask) : () => "idle") : () => "dim"));
        if (f.test) out.push(label("v" + r, 180, y0 + 18 + r * 31, !same ? "druga dužina" : fits(w, f.ask) ? "odgovara" : "ne odgovara", { size: 13 }));
      });
      return [...out, ...list(f, ops), ...note(f)];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("WordDictionary")} sa dve naredbe. ${code("add_word(word)")} doda reč. ${code("search(word)")} kaže da li postoji dodata reč koja odgovara obrascu. Slovo u obrascu mora da se poklopi, a tačka se poklapa sa svakim slovom.</p>
        <pre>add("bad"), add("dad"), add("mad")
search("pad")  -> false
search("bad")  -> true
search(".ad")  -> true     bad, dad ili mad
search("b..")  -> true     bad</pre>`],
      ["Razlika od zadatka 208", `
        <p>${problem("0208", "implement_trie", "Implement Trie")} pita za celu reč i za početak. Tu svako slovo obrasca tačno kaže kuda dalje. Ovde tačka kaže samo „negde dalje“, i to je jedina nova teškoća.</p>
        <p>Uz to, početak reči ovde nije pogodak. Obrazac i reč moraju da imaju istu dužinu.</p>`],
      ["Koliko tekstova krije jedan obrazac", `
        <p>Jedna tačka je 26 mogućnosti, dve su 676, a tri 17.576. Ako bi se svaka isprobala, vreme ne bi zavisilo od toga koliko reči ima, nego samo od broja tačaka. Za dve tačke to još prolazi, a za pet je to skoro dvanaest miliona pokušaja.</p>
        <p>Zato sva tri rešenja idu obrnuto: kreću od dodatih reči i izbacuju one koje ne mogu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči imaju od 1 do 25 slova, samo mala od a do z.</li>
        <li>Svih poziva zajedno je najviše 10.000. Ako ih je pola dodavanje, reči je najviše pet hiljada.</li>
        <li>U jednom obrascu su <b>najviše dve tačke</b>. Primer na ovoj stranici sme da ima i više, jer sva rešenja rade za bilo koji broj. Vidi se i šta tada koje košta.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Početak umesto cele reči.</b> Za ${q("dots")} i obrazac ${q("do.")} slova se slažu do kraja obrasca, a odgovor je ipak false.</li>
        <li><b>Tačka nije „ništa“.</b> Obrascu ${q("so.")} ne odgovara ${q("so")}. Tačka mora da pojede jedno slovo.</li>
        <li><b>Slova iz različitih reči.</b> Ako postoje ${q("ab")} i ${q("cd")}, obrazac ${q("ad")} nema pogodak, iako neka reč ima a na prvom, a neka d na drugom mestu. Uslove mora da ispuni <b>ista</b> reč.</li>
        <li><b>Povratak posle neuspeha.</b> Kad prva grana posle tačke propadne, treba probati sledeću, a ne odmah odgovoriti false.</li></ul>`],
    ],
  };

  // ---------- 1. po dužini ----------
  const COL = [0, 0, 44, 112, 206, 326];
  const byLength = {
    id: "po_duzini", tab: "1. Spisak po dužini", name: "Spisak po dužini", file: "by_length", title: "Uporedi sa svakom rečju iste dužine", height: 330,
    time: "O(n · L)", space: "O(n · L)",
    lead: "Najjednostavnije što radi: reči se samo čuvaju, razvrstane po dužini. Pretraga ide redom i poredi slovo po slovo, a tačka uvek prolazi.",
    pro: "Najmanje memorije i najbrže dodavanje; za stotinak reči je dovoljno", con: "Kad pogotka nema, pregleda svaku reč iste dužine",
    why: [["Prednost", "Nekoliko redova, i tačke ga ne usporavaju."], ["Mana", "Vreme raste pravo sa brojem reči."]],
    frames({ ops }) {
      const f = [], got = [], words = [];
      let adds = 0, seen = 0, tests = 0, asks = 0;
      const snap = (o) => f.push({ words: [...words], got: [...got], ...o });
      snap({ op: -1, hl: ["by_length: Vec<Vec<u8>>,"], say: `Na početku nema ničega. Biće po jedan niz za svaku dužinu reči, a broj iznad kolone će biti ta dužina.` });
      ops.forEach((o, op) => {
        const L = o.text.length;
        if (o.kind === "add") {
          const again = words.includes(o.text), mates = words.filter((w) => w.length === L).length;
          words.push(o.text);
          snap({ op, ok: true, on: words.length - 1, hl: ["self.by_length[len].extend_from_slice(word.as_bytes());"], say: !adds++ ? `${q(o.text)} ima ${L} ${plural(L, "slovo", "slova", "slova")}, pa ide u niz za dužinu ${L}. U njemu su samo slova, bez razdvajanja: pošto su sve reči tu iste dužine, zna se gde koja počinje.` : again ? `${q(o.text)} se upiše i drugi put. To ne kvari odgovor, samo produži spisak.` : mates ? `${q(o.text)} se dopiše iza ${mates === 1 ? "reči koja je već tu" : "reči koje su već tu"}.` : `${q(o.text)} otvara novu dužinu, ${L}.` });
          return;
        }
        const row = words.map((w, i) => ({ w, i })).filter(({ w }) => w.length === L), first = !asks++;
        let hit = false;
        for (const [k, { w, i }] of row.entries()) {
          tests++;
          hit = fits(w, o.text);
          if (hit) got.push(true);
          const bad = [...o.text].findIndex((c, j) => c !== "." && c !== w[j]);
          snap({ op, ok: hit, ask: o.text, test: i, tests, hl: hit || k ? ["pairs.all(|(&have, want)| want == b'.' || want == have)"] : ["words.chunks_exact(word.len()).any(|stored| {", "pairs.all(|(&have, want)| want == b'.' || want == have)"],
            say: hit ? `${q(w)} prolazi do kraja${dots(o.text) ? ", a na mestu tačke se ništa ne proverava" : ""}. Odgovor je <b>true</b>, i ostale reči se ne gledaju.` : `${k || !first ? "" : `Obrazac ${q(o.text)} se poredi samo sa kolonom ${L}. `}${q(w)}: na mestu ${bad} je ${q(w[bad])}, a traži se ${q(o.text[bad])}. ${k || !first ? (seen++ % 2 ? "Dalje." : "Otpada samo ta jedna reč.") : "Ostatak te reči se ne čita, ide se na sledeću."}` });
          if (hit) break;
        }
        if (!hit) { got.push(false); snap({ op, ok: true, ask: o.text, test: null, tests, hl: ["let Some(words) = self.by_length.get(word.len()) else {"], say: row.length ? `${row.length === 1 ? "Jedina reč te dužine je otpala" : `Otpale su sve reči dužine ${L}, njih ${row.length}`}: <b>false</b>. ${words.some((w) => w.length > L && fits(w.slice(0, L), o.text)) ? "Duža reč koja tako počinje nije ni pogledana, jer je u drugoj koloni." : "„Ne“ je uvek najskuplji odgovor."}` : `Nijedna reč nema ${L} ${plural(L, "slovo", "slova", "slova")}, pa se ništa ne poredi: <b>false</b>.` }); }
      });
      snap({ op: ops.length, done: true, tests, answer: got, hl: ["words.chunks_exact(word.len()).any(|stored| {"], say: `Ukupno poređenja sa celom rečju: ${tests}. Za desetak reči je to zanemarljivo. Sa više hiljada reči svako „ne“ čita hiljade njih, i to je ono što sledeća dva rešenja izbegavaju.` });
      return f;
    },
    draw(f, { ops }) {
      const out = [], rank = {};
      for (const L of new Set(f.words.map((w) => w.length))) out.push(mark.text("h" + L, 24 + COL[L] + L * 11, 92, L, { anchor: "middle", cls: "label", size: 14 }));
      f.words.forEach((w, i) => {
        const L = w.length, r = (rank[L] = (rank[L] ?? -1) + 1), x = 24 + COL[L], on = f.ask && L === f.ask.length;
        out.push(...letters("w" + i, w, x, 102 + r * 29, f.test === i ? against(w, f.ask) : () => (i === f.on ? "active" : f.ask && !on ? "dim" : f.ask && (f.test == null || i < f.test) ? "seen" : "idle"), 22));
      });
      if (f.ask) out.push(label("al", 24 + COL[f.ask.length], 28, "obrazac"), ...letters("a", f.ask, 24 + COL[f.ask.length], 38, (i) => (f.ask[i] === "." ? "ghost" : "active"), 22));
      return [...out, ...list(f, ops), ...(f.tests ? note({ note: `poređenja sa rečju: ${f.tests}` }) : [])];
    },
    article: [
      ["Ideja", `<p>Definicija zadatka je već algoritam: prođi kroz reči i proveri da li se neka slaže sa obrascem. To je ${concept("gruba-sila", "gruba sila")}, uz jedno jeftino poboljšanje. Pošto i tačka troši jedno slovo, dužina reči mora da bude ista, pa se reči čuvaju razvrstane po dužini.</p>`],
      ["Zašto je tačno", `<p>Svaka reč koja bi mogla da odgovara je u jednoj koloni, i svaka iz te kolone se proveri po definiciji. Nema preskakanja, pa nema ni slučaja koji bi promakao.</p>`],
      ["Složenost", `<p><b>Pretraga, O(n · L)</b> u najgorem slučaju: n reči iste dužine, i razlika tek na kraju. Najčešće se reči razlikuju već na prvom ili drugom slovu, pa poređenje stane rano.</p>
        <p><b>Dodavanje, O(L)</b>, samo prepisivanje slova. <b>Memorija, O(n · L)</b>, jedan bajt po slovu i ništa više.</p>`],
      ["Tačka na početku i na kraju", `<p>Za stablo slova je veoma važno gde je tačka, a ovde skoro nije. Tačka samo znači da na tom mestu poređenje ne može da odbaci reč. Kad su prva dva znaka tačke, svaka reč mora da se čita do trećeg slova, i to je sva razlika.</p>`],
      ["Zamke", `<ul><li><b>Poređenje bez dužine.</b> ${code("zip")} staje na kraju kraćeg teksta, pa bi ${q("do.")} i ${q("dots")} ispali jednaki. Ovde to ne može da se desi, jer kolona ima reči samo jedne dužine.</li>
        <li><b>Ista reč dvaput.</b> Biće u spisku dvaput. Odgovor je isti, samo se neuspešna pretraga produži.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("Vec<Vec<u8>>")} umesto ${code("Vec<Vec<String>>")}: slova svih reči iste dužine stoje jedna do drugih, pa čitanje ide pravo kroz memoriju. Niz ${code("String")}-ova bi za svaku reč skočio na drugo mesto.</li>
        <li>${concept("chunks-exact", "chunks_exact")} taj niz ponovo iseče na reči. Dužina isečka ne sme da bude nula, a zadatak garantuje bar jedno slovo.</li>
        <li>${code("get(word.len())")} vraća ${code("None")} za dužinu koja se nikad nije pojavila. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
  };

  // ---------- 2. stablo sa grananjem ----------
  const branching = {
    id: "grananje", tab: "2. Stablo sa grananjem", name: "Stablo slova sa grananjem", file: "branching_trie", title: "Na tački se ide u svako dete", height: 330,
    time: "O(n · L)", space: "O(n · L)",
    lead: "Stablo slova iz zadatka 208, u jednom nizu. Slovo vodi u jedno dete. Na tački se proba svako dete, jedno po jedno, dok neko ne uspe.",
    pro: "Obrazac bez tačaka traži se u O(L), bez obzira na broj reči", con: "Tačke na početku otvaraju stotine grana, a svaki čvor zauzima 108 bajtova",
    why: [["Prednost", "Jedan silazak odbaci sve reči sa drugim početkom."], ["Mana", "Posle dve tačke na početku ostaje i do 676 otvorenih putanja."]],
    frames({ ops }) {
      const t = grow(ops), f = [], got = [], ends = [];
      let count = 1, adds = 0, asks = 0, traps = 0, total = 0, misses = 0;
      const snap = (o) => f.push({ count, ends: [...ends], got: [...got], ...o });
      const kids = (id) => t.all.filter((n) => n.parent === id && n.id < count).sort((a, b) => (a.letter < b.letter ? -1 : 1));
      const name = (id) => (id ? q(t.all[id].path) : "koren");
      snap({ op: -1, at: 0, hl: ["nodes: vec![Node::default()],"], say: `Postoji samo koren. Dodavanje je isto kao u ${problem("0208", "implement_trie", "zadatku 208", "niz_cvorova")}, pa se ovde prikazuje ukratko. Novo je šta radi pretraga.` });
      ops.forEach((o, op) => {
        if (o.kind === "add") {
          const ids = [...o.text].map((_, i) => t.by.get(o.text.slice(0, i + 1))), fresh = ids.filter((id) => id >= count), end = ids.at(-1), again = ends.includes(end);
          count = Math.max(count, end + 1); if (!again) ends.push(end);
          snap({ op, ok: true, at: end, fresh, path: [0, ...ids], hl: fresh.length ? ["self.nodes.push(Node::default());", "self.nodes[at].is_word = true;"] : ["at = next as usize;", "self.nodes[at].is_word = true;"],
            say: again ? `${q(o.text)} je već tu. Nijedan čvor i nijedan prsten se ne dodaje.` : !fresh.length ? `Put za ${q(o.text)} već postoji. Dodaje se samo prsten: tu se sada i završava reč.` : `${!adds++ ? `${q(o.text)} je put od korena, slovo po slovo. Prsten označava da se tu završava reč.` : fresh.length === o.text.length ? `${q(o.text)} počinje slovom koje koren nema, pa nastaje nova grana.` : `${q(o.text)} deli početak ${q(o.text.slice(0, o.text.length - fresh.length))} sa nekom ranijom. ${plural(fresh.length, "Nov je", "Nova su", "Novo je")} samo ${nodes(fresh.length)}.`}` });
          return;
        }
        const text = o.text, opened = [], first = !asks++;
        let told = false;
        const walk = (id, i, path) => {
          const here = [...path, id], rest = text.slice(i), c = rest[0], ks = kids(id);
          opened.push(id);
          const look = (o2) => snap({ op, at: id, path: here, opened: [...opened], note: `${text}: otvoreno ${nodes(opened.length)}`, ...o2 });
          if (!rest) {
            const yes = ends.includes(id);
            if (yes) got.push(true);
            look({ ok: yes, hl: ["[] => node.is_word,"], say: yes ? `Obrazac je potrošen, a na ${name(id)} je prsten: <b>true</b>. ${opened.length < count ? "Ostale grane se ne otvaraju." : ""}` : `${traps++ ? `Na ${name(id)} nema prstena, pa ni ovo nije pogodak.` : `<b>Zamka:</b> obrazac je potrošen, put postoji, ali na ${name(id)} nema prstena. To je samo početak duže reči, pa ova grana ne uspeva.`}` });
            return yes;
          }
          if (c === ".") {
            look({ hl: ["[b'.', rest @ ..] => node", ".any(|&next| next != 0 && self.matches(next, rest)),"], say: `${id ? `Čvor ${name(id)}` : `${code(`search ${text}`)}: koren`}, a sledeći znak je tačka. ${ks.length ? `${ks.length === 1 ? `Dete je samo jedno, ${q(ks[0].letter)}, pa se ide u njega` : `Dolaze u obzir sva deca: ${join(ks.map((k) => q(k.letter)))}. ${told ? "Ide se redom" : "Ne zna se koje je dobro, pa se proba jedno po jedno, po abecedi"}`}.` : "Dece nema, pa se ova grana tu završava."}` });
            told = true;
            return ks.some((k) => walk(k.id, i + 1, here));
          }
          const next = ks.find((k) => k.letter === c);
          look({ hl: ["let next = node.children[usize::from(letter - b'a')];"], say: `${id ? `Čvor ${name(id)}` : `${code(`search ${text}`)}: koren`}, traži se ${q(c)}. ${next ? `${first && !id ? "Slovo je odmah i broj mesta, pa je to jedno čitanje. " : ""}Postoji, silazi se.` : `${!id ? "Nema ga, i nijedna reč tako ne počinje." : misses++ ? "Nema ga, nazad." : "Nema ga, pa se pretraga vraća do poslednje tačke koja još ima neprobano dete, ako takve ima."}`}` });
          return !!next && walk(next.id, i + 1, here);
        };
        const yes = walk(0, 0, []);
        total += opened.length;
        if (!yes) { got.push(false); snap({ op, ok: true, at: null, opened: [...opened], note: `${text}: otvoreno ${nodes(opened.length)}`, hl: ["self.matches(0, word.as_bytes())"], say: `Nijedna otvorena grana nije uspela: <b>false</b>. ${dots(text) ? `${opened.length > text.length + 1 ? `${plural(opened.length, "Otvoren je", "Otvorena su", "Otvoreno je")} ${nodes(opened.length)}, a bez tačaka bi ih bilo najviše ${text.length + 1}: koren i po jedan za svako slovo.` : "Tačka je ovde imala samo jedno dete, pa nije napravila nijednu novu putanju."}` : "Bez tačaka postoji samo jedan put, pa nema gde da se vrati."}` }); }
      });
      const L = Math.max(...ops.filter((o) => o.kind === "search").map((o) => o.text.length)), all = t.all.filter((n) => n.depth <= L && n.id < count), none = !ops.some((o) => o.kind === "add" && o.text.length === L);
      snap({ op: ops.length, done: true, at: null, opened: all.map((n) => n.id), note: `${".".repeat(L)}: do ${nodes(all.length)}`, hl: ["[b'.', rest @ ..] => node"], say: `Najgori obrazac je onaj bez ijednog slova. Za ${q(".".repeat(L))} nijedna grana ne otpada zbog slova, pa može da se otvori svaki čvor do dubine ${L}: ovde ${all.length} od ${count}. ${none ? `Reči te dužine ovde nema, pa bi se stvarno otvorili svi.` : `Staje se na prvoj reči te dužine. Kad takve nema, otvore se svi.`}` });
      snap({ op: ops.length, done: true, at: 0, answer: got, hl: ["self.matches(0, word.as_bytes())"], say: `Za ${got.length} ${plural(got.length, "pretragu", "pretrage", "pretraga")} otvoreno je ukupno ${nodes(total)}. Odgovori: <b>${got.join(", ")}</b>. Slovo na početku obrasca odmah suzi izbor na jednu granu, a tačka na početku ga ne suzi nimalo.` });
      return f;
    },
    draw: (f, { ops }) => [...trie(f, grow(ops)), ...list(f, ops), label("lg", 480, 314, "prsten: tu se završava reč", { size: 13 }), ...note(f)],
    article: [
      ["Ideja", `<p>${concept("trie", "Trie")} čuva svaki zajednički početak jednom, pa jedno slovo obrasca odjednom odbaci sve reči koje tu imaju drugo slovo. Kako se takvo stablo pravi u jednom nizu, objašnjeno je u ${problem("0208", "implement_trie", "zadatku 208", "niz_cvorova")}, i ovde je isto.</p>
        <p>Nova je samo tačka. Pošto ne kaže u koje dete se ide, ide se u svako. To je ${concept("pretraga-u-dubinu", "pretraga u dubinu")}: prvo do kraja jednom granom, pa nazad do poslednje tačke i sledećom.</p>`],
      ["Zašto je tačno", `<p>Funkcija ${code("matches(at, pattern)")} odgovara na jedno pitanje: može li od čvora ${code("at")} da se pročita ostatak obrasca, tako da se završi na kraju reči. Za prazan ostatak odgovor daje oznaka u čvoru. Za slovo je odgovor isti kao za to dete i kraći ostatak, a za tačku je „da“ ako je „da“ za <b>bar jedno</b> dete. To je tačno ono što ${code("any")} računa.</p>`],
      ["Koliko se putanja otvori", `<p>Slovo putanju samo produži, a tačka je umnoži. Posle d tačaka ih je najviše 26ᵈ, ali nikad više nego što ima reči. Važno je <b>gde</b> su tačke:</p>
        <table><thead><tr><th>obrazac</th><th>šta se dešava</th></tr></thead><tbody>
        <tr><td>${code("abcd..")}</td><td>jedan put do „abcd“, pa samo njegova mala podgrana</td></tr>
        <tr><td>${code("..cdef")}</td><td>otvori se vrh stabla, do 676 putanja, i tek onda slovo počne da odbacuje</td></tr>
        <tr><td>${code("......")}</td><td>nijedan znak ne odbacuje; obiđe se svaki čvor do te dubine ako reči te dužine nema</td></tr></tbody></table>
        <p>Vrh stabla je baš mesto gde je grananje najgušće, jer tu skoro svako slovo postoji. Zato su tačke na početku mnogo skuplje od tačaka na kraju.</p>`],
      ["Složenost", `<p><b>Bez tačaka, O(L).</b> <b>Sa d tačaka, O(26ᵈ · L)</b>, a nikad više od broja čvorova, dakle <b>O(n · L)</b>. Uz najviše dve tačke prva granica je 676 · L, i ne zavisi od broja reči.</p>
        <p>To na papiru zvuči bolje nego što jeste. Nekoliko stotina čvorova razbacanih po memoriji je u merenju sporije i od hiljade reči pročitanih redom. Uz to se u svakom čvoru na tački pregleda svih 26 mesta, i prazna.</p>
        <p><b>Memorija, O(n · L)</b> čvorova po 108 bajtova.</p>`],
      ["Zamke", `<ul><li><b>Zaboravljena oznaka kraja.</b> Kad se obrazac potroši, nije dovoljno da čvor postoji. Za ${q("dots")} i ${q("do.")} put do ${q("dot")} postoji, a reči nema.</li>
        <li><b>${code("return")} unutar petlje po deci.</b> Česta greška je da se vrati rezultat prvog deteta, kakav god bio. Sme da se stane samo na „da“.</li>
        <li><b>Nula kao dete.</b> Kod tačke se prolazi kroz svih 26 mesta, pa prazna moraju da se preskoče. Bez uslova ${code("next != 0")} bi se pretraga vratila u koren i krenula ispočetka.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("match pattern")} sa ${concept("sabloni-isecaka", "šablonima isečaka")} ima tri grane: prazno, tačka pa ostatak, slovo pa ostatak. Redosled je bitan, jer bi ${code("letter")} uhvatio i tačku.</li>
        <li>${concept("any-i-all", "any")} je lenj, pa se posle prvog uspeha ostala deca ne otvaraju.</li>
        <li>Rekurzija je duboka najviše koliko i obrazac, dakle 25 poziva.</li></ul>`],
    ],
  };

  // ---------- 3. skupovi po mestu i slovu ----------
  const letterSets = {
    id: "skupovi", tab: "3. Skup za mesto i slovo", name: "Skupovi za mesto i slovo", file: "letter_sets", title: "Slova izbacuju, a tačka se preskoči", height: 340, best: true, technique: ["Bitmask", "Direct addressing"],
    time: "O(n · L / 64)", space: "O(n · L)",
    lead: "Pitanje se okrene: za svako mesto i svako slovo unapred se zna <b>koje reči</b> ga tu imaju. Pretraga je presek tih skupova. Tačka nema uslov, pa nema ni posla.",
    pro: "Svejedno je gde su tačke i koliko ih je; 128 reči se proverava odjednom", con: "Vreme i dalje raste sa brojem reči, pa za obrasce bez tačaka i mnogo reči stablo bude brže",
    why: [["Zašto ovo", "Najbrže je kad tačke stoje na početku, a to je najteži slučaj za stablo."], ["Kada ne", "Kad tačaka uopšte nema: tada je dovoljan skup reči ili stablo."]],
    frames({ ops }) {
      const f = [], got = [], words = [];
      let adds = 0, asks = 0, skipped = 0, traps = 0;
      const groupOf = (L) => words.filter((w) => w.length === L);
      const snap = (o) => f.push({ got: [...got], ...o });
      snap({ op: -1, text: null, group: [], hl: ["by_length: Vec<Group>,"], say: `Reči su i ovde razdvojene po dužini. Ali čuvaju se drugačije: ne „koja slova ima reč“, nego „koje reči imaju ovo slovo na ovom mestu“.` });
      ops.forEach((o, op) => {
        const L = o.text.length;
        if (o.kind === "add") {
          words.push(o.text);
          const g = groupOf(L), k = g.length - 1, mates = [...o.text].flatMap((c, i) => g.slice(0, k).filter((w) => w[i] === c).map((w) => [i, w]));
          snap({ op, ok: true, text: o.text, group: g, fresh: k, rows: L, hl: ["group.sets[block + 26 * place + slot] |= 1 << bit;", "group.count += 1;"],
            say: !adds++ ? `${q(o.text)} je prva reč dužine ${L}, pa dobija kolonu 0. Red je par (mesto, slovo). U ${L} ${plural(L, "red", "reda", "redova")}, po jedan za svako njeno slovo, upisuje se jedinica u njenu kolonu.` : k === 0 ? `${q(o.text)} je prva reč dužine ${L}, pa počinje svoju, novu grupu. Sa rečima druge dužine se nikad ne poredi.` : `${q(o.text)} dobija kolonu ${k}. ${mates.length ? `U redu ${q(`${mates[0][0]}: ${o.text[mates[0][0]]}`)} je već jedinica za ${q(mates[0][1])}: obe reči tu imaju isto slovo, pa su u istom skupu.` : "Nijedno slovo ne deli na istom mestu sa ranijim rečima, pa su u njenim redovima ostale kolone nule."}` });
          return;
        }
        const g = groupOf(L), first = !asks++;
        if (!g.length) { got.push(false); snap({ op, ok: true, text: o.text, group: g, rows: 0, hl: ["let Some(group) = self.by_length.get(word.len()) else {"], say: `Nema nijedne reči dužine ${L}, pa nema ni blokova: <b>false</b>.` }); return; }
        let left = g.map(() => 1);
        snap({ op, text: o.text, group: g, rows: 0, left, hl: ["let mut left = !0;"], say: `${code(`search ${o.text}`)}. ${first ? `Kreće se od toga da svaka reč dužine ${L} odgovara: u redu „ostaje“ su sve jedinice. Uslovi ih onda skidaju.` : `Opet sve jedinice, za ${wordsOf(g.length)} dužine ${L}.`}` });
        for (let i = 0; i < L; i++) {
          const c = o.text[i], before = left;
          if (c !== ".") left = left.map((b, k) => b & (g[k][i] === c ? 1 : 0));
          const gone = g.filter((_, k) => before[k] && !left[k]), stay = g.filter((_, k) => left[k]), none = !stay.length, last = none || i === L - 1;
          if (last) got.push(!none);
          snap({ op, ok: last, text: o.text, group: g, rows: i + 1, left, hl: c === "." ? ["if letter != b'.' {"] : none ? ["left &= sets[usize::from(letter - b'a')];", "if left == 0 {"] : ["left &= sets[usize::from(letter - b'a')];"],
            say: `${c === "." ? `Mesto ${i} je tačka. ${skipped++ ? "Preskače se." : "Uslova nema, pa se nijedan skup i ne čita. Stablo bi se baš ovde granalo."}` : `Mesto ${i}, slovo ${q(c)}: zadržavaju se samo kolone u kojima je tu jedinica. ${gone.length ? `${plural(gone.length, "Otpada", "Otpadaju", "Otpada")} ${join([...new Set(gone)].map(q))}${gone.length > 1 ? ", jednim potezom" : ""}.` : "Niko novi ne otpada."}`}${none ? ` Nije ostala nijedna reč, pa dalje nema šta da se skida: <b>false</b>. ${!traps++ && g.length > 1 && [...o.text].every((x, j) => x === "." || g.some((w) => w[j] === x)) ? "Svako traženo slovo postoji u nekoj reči, ali ni u jednoj sva zajedno." : ""}` : last ? ` Svi uslovi su prošli, a ${stay.length === 1 ? `ostala je ${q(stay[0])}` : `ostale su ${join([...new Set(stay)].map(q))}`}: <b>true</b>.` : ""}` });
          if (none) break;
        }
      });
      const big = Math.max(...ops.filter((o) => o.kind === "search").map((o) => groupOf(o.text.length).length));
      snap({ op: ops.length, done: true, text: null, group: [], answer: got, hl: ["group.sets.chunks_exact(26 * word.len()).any(|block| {"], say: `Odgovori: <b>${got.join(", ")}</b>. Ovde je kolona bilo najviše ${big}, a u programu jedan red bloka ima 128. Presek dva reda je i tada jedan potez, pa se isti posao koji je ovde izbacio nekoliko reči obavi za 128 odjednom.` });
      return f;
    },
    draw(f, { ops }) {
      const out = [], x0 = 96, w = 52, X = (k) => x0 + k * w;
      if (f.text) {
        out.push(label("gl", 16, 26, `reči dužine ${f.text.length}, u bloku od 128`));
        f.group.forEach((g, k) => out.push(mark.cell("g" + k, X(k), 38, w - 4, 26, g, { size: 13, state: k === f.fresh ? "active" : f.left ? (f.left[k] ? (f.ok ? "found" : "idle") : "dim") : "idle" })));
        [...f.text].slice(0, f.left ? f.text.length : f.rows).forEach((c, i) => {
          const y = 78 + i * 36, now = f.left && i === f.rows - 1, done = !f.left || i < f.rows;
          out.push(mark.cell("k" + i, 16, y, 66, 28, c === "." ? `${i}: bilo` : `${i}: ${c}`, { size: 13, state: now ? "active" : c === "." ? "ghost" : "idle" }));
          if (done) f.group.forEach((g, k) => out.push(mark.cell(`b${i}_${k}`, X(k), y, w - 4, 28, c === "." ? "–" : g[i] === c ? 1 : 0, { size: 15, state: c === "." ? "ghost" : k === f.fresh ? "active" : g[i] === c ? (now ? "compare" : "seen") : "idle" })));
        });
        if (f.left) { const y = 88 + f.text.length * 36; out.push(mark.cell("kl", 16, y, 66, 28, "ostaje", { size: 13, state: "idle" }), ...f.left.map((b, k) => mark.cell("l" + k, X(k), y, w - 4, 28, b, { size: 15, state: b ? "found" : "dim" }))); }
      } else out.push(label("gl", 16, 26, f.done ? "sve pretrage su gotove" : "skupovi su prazni"));
      return [...out, ...list(f, ops), label("lg", 480, 314, "1: reč ima to slovo na tom mestu", { size: 13 })];
    },
    article: [
      ["Ideja: okreni tabelu", `<p>Spisak reči odgovara na pitanje „koje slovo ima ova reč na mestu 2“. Obrazac pita obrnuto: „koje reči imaju ovo slovo na mestu 2“. Zato se unapred čuva baš taj odgovor, kao skup reči za svaki par (mesto, slovo).</p>
        <p>Obrazac ${q("c.t")} je tada presek dva skupa: reči sa c na mestu 0 i reči sa t na mestu 2. Mesto 1 se ne pominje. Tako pretraživači traže dokumente koji sadrže više reči odjednom, a raspored se zove <b>obrnuti indeks</b>.</p>`],
      ["Zašto skup kao bitovi", `<p>Reči jedne dužine su numerisane redom dodavanja, pa skup reči može da bude ${concept("bitmaska", "niz bitova")}: bit k kaže da li je k-ta reč unutra. Presek je tada ${code("&")}, i jednim potezom obradi sve reči iz bloka.</p>
        <p>Blok ima 128 reči i 26 · L skupova, po 26 za svako mesto. Sve što jedna pretraga čita iz bloka stoji blizu, a slovo je odmah i broj skupa, što je ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto je tačno", `<p>Posle obrade prvih i mesta u ${code("left")} su tačno one reči iz bloka koje se slažu sa prvih i znakova obrasca. Na početku uslova nema, pa su sve unutra. Slovo zadrži samo one koje ga tu imaju, a tačka ništa ne menja, što i jeste njeno značenje. Na kraju je skup neprazan ako i samo ako neka reč ispunjava sve uslove.</p>
        <p>Uslove uvek proverava ista kolona, dakle ista reč. Zato ${q("ab")} i ${q("cd")} ne mogu zajedno da daju pogodak za ${q("ad")}.</p>`],
      ["Obrazac od samih tačaka", `<p>Tada se nijedan skup ne pročita, i ${code("left")} ostane pun jedinica, i za kolone u koje još nijedna reč nije upisana. Odgovor je ipak tačan: blok postoji samo ako je u njemu bar jedna reč, pa je „da“ opravdano. Čim obrazac ima bar jedno slovo, prazne kolone otpadnu same, jer u njima nema nijedne jedinice.</p>`],
      ["Složenost", `<p><b>Pretraga, O(n · L / 64)</b>: za svaki blok najviše L preseka. Procesor radi sa 64 bita, pa je presek 128 reči zapravo dva takva koraka. Najčešće se blok odbaci ranije, čim ${code("left")} postane nula.</p>
        <p>Broj reči je i dalje u formuli, ali podeljen. Ako je svih 10.000 reči iste dužine, blokova je 79. <b>Dodavanje, O(L)</b>, po jedan bit za svako slovo.</p>
        <p><b>Memorija, O(n · L)</b>: 26 bitova po slovu, oko tri bajta. Prvi blok svake dužine se zauzme ceo, pa je za desetak reči ovo rasipno.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("!0")} je broj sa svim jedinicama. Tip ${code("u128")} se vidi iz sledećeg reda, gde se preseca sa skupom.</li>
        <li>${code("block.chunks_exact(26).zip(word.bytes())")} uz svaki znak obrasca daje 26 skupova njegovog mesta, bez ručnog računanja indeksa. Vidi ${concept("zip", "zip")}.</li>
        <li>${code("return false")} unutar zatvorenja izlazi samo iz njega, dakle iz jednog bloka. ${concept("any-i-all", "any")} onda nastavlja sa sledećim.</li>
        <li>${code("resize")} dodaje nov blok popunjen nulama, što su prazni skupovi. Vidi ${concept("pomeranje-bitova", "pomeranje bitova")} za ${code("1 << bit")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 211, title: "Design Add and Search Words Data Structure", difficulty: "Srednje", url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "pretraga-po-prefiksu",
      summary: "Struktura za reči u kojoj pretraga prima i tačku, umesto bilo kog jednog slova.",
      topics: ["Wildcard matching", "Bit manipulation", "Strings", "Trie"],
      techniques: ["Bitmask", "Direct addressing", "Brute force", "Depth-first search", "Trie"],
      structures: ["Bitmask", "String", "Trie", "Vec"],
      rust: ["any and all", "chunks_exact", "Default", "enumerate", "impl and methods", "let else", "match", "Bit shifts", "Slice patterns", "zip"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe (add, search; tačka je bilo koje slovo)", size: 60 }],
      presets: [
        { label: "Tačke na početku i zamka na kraju", values: { ops: "add bad, add bar, add cat, add cot, add dots, search c.t, search ..s, search do." } },
        { label: "LeetCode primer", values: { ops: "add bad, add dad, add mad, search pad, search bad, search .ad, search b.." } },
        { label: "Samo tačke, a te dužine nema", values: { ops: "add kosa, add kora, add rupa, add ruka, search ..., search ...." } },
        { label: "Slova iz dve različite reči", values: { ops: "add ab, add cd, search ad, search a., add ad, search ad" } },
        { label: "Ista reč dvaput", values: { ops: "add so, add so, add sok, search .o, search ..., search so.." } },
      ],
      parse(v) {
        const ops = v.ops.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^(?:(add)\s+([a-z]+)|(search)\s+([a-z.]+))$/.exec(s);
          if (!m) throw new Error(`„${s.slice(0, 24)}“: naredba je add i mala slova a–z, ili search i slova i tačke.`);
          const text = m[2] ?? m[4];
          if (text.length > MAX.word) throw new Error(`„${text.slice(0, 12)}“: za prikaz treba najviše ${MAX.word} znakova.`);
          return { kind: m[1] ?? m[3], text };
        });
        if (ops.length > MAX.ops) throw new Error(`za prikaz treba najviše ${MAX.ops} naredbi.`);
        if (ops[0]?.kind !== "add") throw new Error("prva naredba neka bude add.");
        if (!ops.some((o) => o.kind === "search")) throw new Error("treba bar jedna naredba search.");
        const { all } = grow(ops);
        if (all.length > MAX.nodes) throw new Error("za prikaz ima previše različitih početaka; skrati reči.");
        if (all.filter((n) => !all.some((m) => m.parent === n.id)).length > MAX.leaves) throw new Error(`za prikaz stablo sme da ima najviše ${MAX.leaves} krajeva.`);
        return { ops };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = rnd() < 0.5 ? "ab" : "aklz";
        const word = () => Array.from({ length: 1 + pick(MAX.word) }, () => abc[pick(abc.length)]).join("");
        const blur = (w) => [...w].map((c) => (rnd() < 0.4 ? "." : c)).join("");
        for (;;) {
          const ops = [{ kind: "add", text: word() }];
          for (let n = pick(MAX.ops - 1); n > 0; n--) ops.push(rnd() < 0.6 ? { kind: "add", text: word() } : { kind: "search", text: blur(word()) });
          ops.push({ kind: "search", text: blur(rnd() < 0.6 ? ops[0].text : word()) });
          const { all } = grow(ops);
          if (all.length <= MAX.nodes && all.filter((n) => !all.some((m) => m.parent === n.id)).length <= MAX.leaves) return { ops };
        }
      },
      /** Nezavisno od scena: spisak reči i poređenje sa svakom. */
      valid: ({ ops }, ans) => JSON.stringify(ans) === JSON.stringify(answers(ops)),
    },
    scenes: [task, byLength, branching, letterSets],
    compare: {
      nLabel: "broj dodatih reči",
      layouts: [["exact", "bez tačaka"], ["back", "dve tačke na kraju"], ["front", "dve tačke na početku"], ["dense", "na početku, nasumična slova"], ["many", "skoro same tačke"], ["add", "dodavanje"]],
      benchNote: "Vreme je po jednoj naredbi. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Reči su od slogova, 4 do 12 slova. Pola obrazaca polazi od dodate reči, a pola od nove. <b>Nasumična slova:</b> sve reči imaju pet slova, pa stablo pri vrhu ima skoro sve grane. <b>Skoro same tačke:</b> slova su samo poslednja dva znaka; to je preko granice od dve tačke iz zadatka. Oslobađanje strukture se ne meri.",
      verdictTitle: "Izabrano: skupovi za mesto i slovo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const f = at("front", 1000), d = at("dense", 10000), m = at("many", 1000), e = at("exact", 10000), b = at("front", 10000), a = at("add", 10000), mem = at("memory", 10000), small = at("memory", 10);
        const names = { by_length: "spisak po dužini", branching_trie: "stablo" }, kinds = { exact: "bez tačaka", back: "tačke na kraju", front: "tačke na početku", dense: "nasumična slova", many: "skoro same tačke", add: "dodavanje" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => bench[l].filter((r) => r[s] < r.letter_sets * 0.9).sort((p, o) => p[s] / p.letter_sets - o[s] / o.letter_sets).slice(0, 1).map((r) => `${names[s]}, ${kinds[l]}, najviše za n = ${num(r.n)}: ${t(r[s])} prema ${t(r.letter_sets)}`)));
        return `<p>U najgorem slučaju sva tri rešenja moraju da uzmu u obzir sve reči, a ovo ih uzima po 128 odjednom. Obrazac sa dve tačke na početku među ${num(1000)} reči traži ${t(f.letter_sets)}, a stablo za isto traži ${t(f.branching_trie)}, ${x(f.branching_trie, f.letter_sets)} puta više.</p>
        <ul><li><b>Zašto ne stablo sa grananjem:</b> tačke na početku otvore vrh stabla. Sa ${num(10000)} reči je ${x(b.branching_trie, b.letter_sets)} puta sporije, a kad su slova nasumična ${x(d.branching_trie, d.letter_sets)} puta. Uz mnogo tačaka, što zadatak ne dozvoljava, odnos ode i do ${x(m.branching_trie, m.letter_sets)} puta. Stablo uz to troši ${x(mem.branching_trie, mem.letter_sets)} puta više memorije.</li>
        <li><b>Zašto ne spisak po dužini:</b> čita reči jednu po jednu. Za ${num(10000)} reči i obrazac bez tačaka je to ${t(e.by_length)} prema ${t(e.letter_sets)}. Ali memorije troši najmanje, ${num(Math.round(mem.by_length))} bajtova po reči prema ${num(Math.round(mem.letter_sets))}.</li>
        <li><b>Gde izabrano gubi</b>, za više od 10 %: ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}.</li>
        <li><b>Koliko to znači:</b> stablo je brže bez tačaka tek kad je reči mnogo, a tada mu je dodavanje ${x(a.branching_trie, a.letter_sets)} puta sporije. Uz to zadatak dozvoljava ukupno ${num(10000)} poziva, pa uz toliko reči za pretrage više i nema mesta. Mali broj reči je druga slaba strana: za deset reči struktura drži ${num(Math.round(small.letter_sets))} bajtova po reči, jer se blok zauzme ceo.</li></ul>`;
      },
      article: [
        ["Tri načina da se reč odbaci", `
          <table><thead><tr><th>rešenje</th><th>šta se odbaci jednim korakom</th><th>šta radi tačka</th></tr></thead><tbody>
          <tr><td>spisak po dužini</td><td>jedna reč</td><td>uvek prođe</td></tr>
          <tr><td>stablo</td><td>sve reči sa drugim početkom</td><td>otvori svu decu</td></tr>
          <tr><td>skupovi</td><td>do 128 reči, ma kakav im bio početak</td><td>preskoči se</td></tr></tbody></table>
          <p>Stablo je najmoćnije kad mu se da slovo, a najslabije kad mu se uskrati. Ostala dva rešenja su ravnodušna prema mestu tačke.</p>`],
        ["Zašto stablo ne pobeđuje, iako je „pravo“ rešenje", `
          <p>Ovaj zadatak se skoro uvek rešava stablom, i ono ga prolazi. Njegova prednost je da vreme ne zavisi od broja reči. Ali zadatak dozvoljava samo 10.000 poziva, pa reči nema dovoljno da se ta prednost naplati. Sa milion reči i obrascima koji počinju slovom, odnos bi bio obrnut.</p>
          <p>Drugi razlog je memorija. Svaki korak kroz stablo je skok na drugo mesto, a presek čita brojeve iz jednog komada.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Do stotinak reči:</b> spisak po dužini. Nema šta da se dobije složenijim.</li>
          <li><b>Hiljade reči, tačka bilo gde:</b> skupovi za mesto i slovo. Takva je pretraga za ukrštene reči, gde su poznata slova razbacana.</li>
          <li><b>Veoma mnogo reči, a nepoznat je samo kraj:</b> stablo, ili uređen spisak kao u ${problem("0208", "implement_trie", "zadatku 208", "uredjen_skup")}. Ako je dužina slobodna, to više i nije ovaj zadatak, nego pretraga po početku.</li>
          <li><b>Zvezdica umesto tačke</b>, dakle bilo koliko znakova: nijedno od ovih. Vidi ${concept("dzokeri-u-obrascu", "džokeri u obrascu")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi obrasci unapred.</b> Pri dodavanju se u ${concept("hashset", "skup")} upiše reč i svaka njena verzija sa jednom i dve tačke, pa je pretraga jedno heširanje. Za reč od 25 slova je to 326 tekstova. Radi samo dok je broj tačaka ograničen, i čuva mnogo više nego što će iko pitati. Istu ideju, sa jednom tačkom, koristi ${problem("0127", "word_ladder", "Word Ladder")}.</li>
          <li><b>Stablo koje zna dužine.</b> Čvor može da pamti na kojim dubinama ispod njega ima krajeva reči. Tada tačke na kraju ne otvaraju ništa. U probi je to ubrzalo tačke na kraju, a tačke na početku nije, pa glavnu manu ne rešava.</li>
          <li><b>Stablo sa mapom dece.</b> Ista pretraga, a na tački nema praznih mesta. Zašto je takav čvor ipak veći i sporiji, izmereno je u ${problem("0208", "implement_trie", "zadatku 208", "mapa_dece")}.</li>
          <li><b>Zamena tačke svakim slovom</b> i 26 običnih pretraga. Stablo radi isto to, ali preskače slova kojih nema.</li></ul>`],
      ],
    },
  });
})();
