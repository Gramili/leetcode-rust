// Concatenated Words: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${t === "" ? "prazno" : esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const list = (ws) => ws.map(code).join(", ");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_WORDS = 8, MAX_LEN = 14, MAX_LETTERS = 60, LIMIT = 40;

  // ---------- račun ----------
  /** Jedno rastavljanje reči na bar dve reči sa spiska, kao [od, do]; null kad ga nema. */
  function partsOf(word, words) {
    const n = word.length, from = Array(n + 1).fill(null);
    from[0] = 0;
    for (let e = 1; e <= n; e++) for (let b = 0; b < e; b++) if (from[b] !== null && e - b < n && words.includes(word.slice(b, e))) { from[e] = b; break; }
    if (from[n] === null) return null;
    const out = [];
    for (let e = n; e > 0; e = from[e]) out.unshift([from[e], e]);
    return out;
  }
  const answerOf = (words) => words.filter((w) => partsOf(w, words));
  const byLength = (words) => [...words].sort((a, b) => a.length - b.length);
  const cut = (word, parts) => parts.map(([a, b]) => word.slice(a, b)).join(" + ");

  // ---------- crtanje ----------
  const C = 48, S = 40, X = (n, i) => (W - (n + 1) * C + C - S) / 2 + i * C;
  const mid = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", ...o });
  const label = (key, y, t) => mid(key, y, t, { cls: "label", size: 14 });
  const letters = (w, y, state) => [...w].map((c, i) => mark.cell("c" + i, X(w.length, i), y, S, S, c, { size: 18, state: state(i) }));
  /** Mesta 0..n: mesto k je ispred slova k, a poslednje je kraj reči. */
  const spots = (n, y, val, state) => range(n + 1).map((k) => mark.cell("k" + k, X(n, k), y, S, 30, val(k), { size: 14, state: state(k) }));
  const places = (n, y) => range(n + 1).map((k) => mark.text("p" + k, X(n, k) + S / 2, y, k, { anchor: "middle", cls: "label", size: 13 }));
  /** Spisak reči u najviše dva-tri reda. */
  function board(words, y, state, title) {
    const rows = [[]];
    let x = 0;
    for (const w of words) { const wide = w.length * 9 + 18; if (x + wide > 700) { rows.push([]); x = 0; } rows.at(-1).push({ w, wide }); x += wide + 8; }
    let k = 0;
    return [label("bt", y - 10, title), ...rows.flatMap((r, i) => { let at = (W - r.reduce((a, b) => a + b.wide + 8, -8)) / 2; return r.map(({ w, wide }) => { const m = mark.cell("w" + w, at, y + i * 38, wide, 30, w, { size: 14, state: state(w, k++) }); at += wide + 8; return m; }); })];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koje su reči sastavljene od drugih sa spiska", height: 290,
    lead: "Dat je spisak različitih reči. Vrati one koje se mogu iseći na <b>bar dva</b> dela, tako da je svaki deo reč sa istog spiska.",
    frames({ words }) {
      const ans = answerOf(words), f = [], tried = words.filter((w) => !ans.includes(w)).sort((a, b) => b.length - a.length)[0];
      f.push({ done: [], say: `Na spisku ${plural(words.length, "je", "su", "je")} ${words.length} ${plural(words.length, "reč", "reči", "reči")}. Svaka može da bude i odgovor i deo neke druge.` });
      const w0 = words[0];
      f.push({ done: [], word: w0, whole: true, say: `Zamka: svaka reč je sama na spisku, pa bi se ${code(w0)} mogla „rastaviti“ na samu sebe. To je jedan deo, a traže se bar dva. Zato se cela reč <b>nikad ne uzima kao svoj deo</b>.` });
      ans.forEach((w, i) => { const p = partsOf(w, words); f.push({ done: ans.slice(0, i), word: w, parts: p, say: `${code(w)} = ${code(cut(w, p))}. ${i ? "I ona je u odgovoru." : `Svaki deo je na spisku, a ${plural(p.length, "deo je", "dela su", "delova je")} ${p.length}. Reč je u odgovoru.`}` }); });
      if (tried !== undefined) {
        const head = words.filter((w) => w !== tried && w && tried.startsWith(w)).sort((a, b) => b.length - a.length)[0];
        f.push({ done: ans, word: tried, stuck: head?.length ?? 0, say: head ? `${code(tried)} počinje rečju ${code(head)}, ali se ostatak, ${code(tried.slice(head.length))}, ne da rastaviti. <b>Dobar početak nije dovoljan</b>.` : `${code(tried)} ne počinje nijednom drugom rečju sa spiska, pa ne može biti sastavljena.` });
      }
      f.push({ done: ans, end: true, answer: ans, say: ans.length ? `Odgovor: ${list(ans)}. Redosled nije važan.` : "Nijedna reč nije sastavljena od drugih, pa je odgovor prazan spisak." });
      return f;
    },
    draw(f, { words }) {
      const m = board(words, 40, (w) => (w === f.word ? "active" : f.parts?.some(([a, b]) => f.word.slice(a, b) === w) ? "compare" : f.done.includes(w) ? "found" : f.end ? "dim" : "idle"), "spisak");
      if (f.word !== undefined) {
        const n = f.word.length, k = (i) => f.parts?.findIndex(([a, b]) => i >= a && i < b);
        m.push(...[...f.word].map((c, i) => mark.cell("c" + i, X(n, i) + C / 2, 176, S, S, c, { size: 18, state: f.parts ? (k(i) % 2 ? "seen" : "found") : f.whole ? "active" : i < f.stuck ? "seen" : "compare" })));
        m.push(mid("line", 254, f.parts ? cut(f.word, f.parts) : f.whole ? "jedan deo, ne računa se" : "ne može", { size: 17, cls: "strong" }));
      } else m.push(mid("line", 200, f.end ? `u odgovoru: ${f.done.length}` : "koje su sastavljene?", { size: 18, cls: "strong" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Reč ${code("catsdogcats")} je u odgovoru, jer je ${code("cats + dog + cats")}, a i ${code("cats")} i ${code("dog")} su na spisku. Ista kraća reč sme da se upotrebi više puta. Reč ${code("cats")} nije u odgovoru: ${code("cat")} jeste na spisku, ali ${code("s")} nije.</p>`],
      ["Bar dva dela, i svi su kraći", `
        <p>Ako je reč isečena na bar dva neprazna dela, svaki deo je <b>kraći</b> od nje. Zato nijedan ne može da bude ona sama. Važi i obrnuto: ako se ne sme uzeti cela reč, svako sečenje ima bar dva dela. „Bar dva dela“ i „bez same sebe“ su dakle isti uslov, i dovoljno je proveravati jedan.</p>
        <p>Odatle dve mogućnosti. Ili se u proveri preskoči deo koji je cela reč, ili se reči obrađuju po dužini, pa duža u trenutku provere još nije u skupu.</p>`],
      ["Dovoljne su proste reči", `
        <p>Nazovimo prostom reč koja nije sastavljena od drugih. Ako je neki deo i sam sastavljen, može da se zameni svojim delovima. To se ponavlja dok svi delovi ne budu prosti, a mora da stane, jer su delovi sve kraći. Zato svaka reč iz odgovora ima i rastavljanje <b>samo na proste reči</b>, i ostale ne moraju ni da se čuvaju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 10.000 različitih reči, od malih engleskih slova.</li>
        <li>Reč ima od 1 do 30 slova, a sve zajedno najviše 100.000. Zato reči od 30 slova može biti najviše oko 3.300.</li>
        <li>Starija verzija zadatka je dozvoljavala i praznu reč. Ona nije sastavljena ni od čega, a u naivnoj proveri lako ispadne „rastavljena“ na nula delova.</li></ul>`],
      ["Veza sa zadatkom Word Break", `
        <p>Za jednu reč je ovo tačno <a href="../leetcode_0139_word_break/index.html">Word Break</a>. Razlika je u tome što je tekstova koliko i reči, a rečnik je svima isti. Priprema rečnika se zato plaća jednom, a koristi hiljadama puta.</p>`],
    ],
  };

  // ---------- 1. skup i DP ----------
  const dp = {
    id: "skup", tab: "1. Skup i DP", name: "Skup i DP po mestima", file: "set_dp", technique: ["DP over prefixes"], title: "Za svaku reč: do kojih mesta se stiže", height: 330,
    time: "O(D · L²)", space: "O(D)",
    lead: "Sve reči idu u skup. Za svaku reč se redom računa da li se prvih k slova rastavlja. Pri tom se preskače samo jedan deo: cela reč.",
    pro: "Kratko, i ne menja redosled reči", con: "Svaki kandidat se izdvaja i hešira ceo, od prvog slova",
    why: [["Prednost", "Čim se za neko mesto nađe jedan deo, prelazi se na sledeće."], ["Mana", "I spojene reči ostaju u skupu, iako ničemu ne služe."]],
    frames({ words }) {
      const f = [], done = [];
      f.push({ done: [], hl: ["let set: HashSet<&str> = words.iter().map(String::as_str).collect();"], say: `U skup idu sve reči, pa i ona koja se proverava. Zato provera mora sama da je preskoči.` });
      let saidWhole = false;
      for (const w of words) {
        const n = w.length, ok = Array(n + 1).fill(null), start = f.length;
        ok[0] = true;
        for (let e = 1; e <= n; e++) {
          const b = range(e).find((x) => ok[x] && e - x < n && words.includes(w.slice(x, e)));
          ok[e] = b !== undefined;
          if (ok[e] && e < n && f.length < LIMIT - 8) f.push({ done: [...done], word: w, ok: [...ok], at: [b, e], hl: ["ok[from] && !whole && set.contains(&word[from..end])"], say: b ? `Do mesta ${b} se stiže, a ${code(w.slice(b, e))} je u skupu. Zato se stiže i do mesta ${e}.` : `${code(w)}: početak ${code(w.slice(0, e))} je u skupu, pa se stiže do mesta ${e}.` });
        }
        const good = ok[n];
        if (good) done.push(w);
        if (f.length >= LIMIT) continue;
        const only = f.length === start, b = good ? range(n).find((x) => ok[x] && n - x < n && words.includes(w.slice(x))) : null;
        f.push({ done: [...done], word: w, ok: [...ok], at: good ? [b, n] : null, last: true, hl: [good || saidWhole ? "n > 0 && ok[n]" : "let whole = end - from == n;"], say: good ? `Od mesta ${b} do kraja stoji ${code(w.slice(b))}, pa je ok[${n}] istina. ${code(w)} <b>ide u odgovor</b>.` : `${code(w)}: ${only ? (n === 1 ? "od jednog slova ne mogu dva dela" : `nijedan kraći početak nije u skupu`) : `od dostignutih mesta nijedan deo ne vodi do kraja`}.${saidWhole ? "" : " Cela reč jeste u skupu, ali se ona ne računa."} Nije sastavljena.` });
        saidWhole ||= !good;
      }
      f.push({ done: [...done], end: true, answer: done, hl: ["found.cloned().collect()"], say: `U odgovoru ${plural(done.length, "je", "su", "je")} ${done.length} ${plural(done.length, "reč", "reči", "reči")}${done.length ? `: ${list(done)}` : ""}.` });
      return f;
    },
    draw(f, { words }) {
      const m = [];
      if (f.word) {
        const n = f.word.length, on = (i) => f.at && i >= f.at[0] && i < f.at[1];
        m.push(...letters(f.word, 26, (i) => (on(i) ? (f.last ? "found" : "active") : f.last && !f.at ? "dim" : "idle")), ...places(n, 90), label("kl", 112, "ok: da li se rastavlja sve pre tog mesta"),
          ...spots(n, 122, (k) => (f.ok[k] === null ? "" : f.ok[k] ? "da" : "ne"), (k) => (f.ok[k] === null ? "ghost" : f.at && k === f.at[1] ? "found" : f.at && k === f.at[0] ? "active" : f.last && k === n ? "compare" : f.ok[k] ? "seen" : "dim")));
      } else m.push(mid("line", 90, f.end ? `u odgovoru: ${f.done.length}` : "skup svih reči", { size: 18, cls: "strong" }));
      const part = f.word && f.at ? f.word.slice(...f.at) : null;
      return [...m, ...board(words, 206, (w) => (w === part ? "compare" : w === f.word ? "active" : f.done.includes(w) ? "found" : "idle"), "skup; zeleno je već u odgovoru")];
    },
    article: [
      ["Ideja", `
        <p>Reč se seče na mestima između slova. Neka <code>ok[k]</code> kaže da li se prvih k slova rastavlja na reči sa spiska. Poslednji deo prvih k slova počinje na nekom mestu j, a ispred njega mora da stoji početak koji se već rastavlja. To je ${concept("dp-nad-prefiksima", "DP nad prefiksima")}, isti kao u zadatku <a href="../leetcode_0139_word_break/index.html#prefiksi">Word Break</a>.</p>`],
      ["Zašto je preskakanje cele reči dovoljno", `
        <p>Deo dužine n u reči od n slova postoji samo jedan, od mesta 0 do kraja. Kad se on zabrani, <code>ok[n]</code> može da postane istina samo preko nekog mesta strogo između, a to znači bar dva dela. Nijedan drugi deo ne može da bude ta ista reč, jer je kraći.</p>`],
      ["Zamka: prazna reč", `
        <p><code>ok[0]</code> je uvek istina. Za praznu reč je to ujedno i odgovor, pa bi bez uslova <code>n &gt; 0</code> i ona prošla. Današnja verzija zadatka praznu reč ne daje, ali uslov ništa ne košta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(D · L²).</b> D je broj slova u svim rečima, a L najduža reč. Reč od n slova ima n² / 2 delova, i svaki se hešira ceo. Za reč od 30 slova je to najviše 465 delova. <b>Memorija, O(D)</b> za skup, a niz <code>ok</code> je mali.</p>`],
      ["Šta ga ubrzava u praksi", `
        <p>Delovi se probaju samo sa mesta do kojih se stiže. U slučajnoj reči je to obično samo mesto 0, pa se umesto n² / 2 hešira n delova. Osim toga, ${concept("any-i-all", "any")} staje kod prvog pogotka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("hashset", "HashSet")} drži <code>&amp;str</code>, isečke polaznih reči. Zato se reči ne kopiraju dok se ne nađe odgovor.</li>
        <li><code>cloned()</code> tek na kraju pravi kopije reči iz odgovora, jer skup još pozajmljuje originale.</li></ul>`],
    ],
  };

  // ---------- 2. po dužini, pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Po dužini", name: "Po dužini, sa pamćenjem", file: "sorted_memo", technique: ["Memoization", "Sorting"], title: "Skup raste, a slepa mesta se pamte", height: 330,
    time: "O(n log n + D · L²)", space: "O(D)",
    lead: "Reči se obrađuju od najkraće. Kad neka dođe na red, u skupu su samo kraće ili jednako duge, pa ne može da nađe sebe. Rastavljanje se traži u dubinu.",
    pro: "Skup sadrži samo proste reči, pa je manji", con: "Kad odgovor glasi „ne“, isproba svaki deo sa svakog dostignutog mesta",
    why: [["Prednost", "Kad ima mnogo spojenih reči, brže je od skupa svih reči."], ["Mana", "Na rečima koje propadnu tek na kraju je najsporije."]],
    frames({ words }) {
      const f = [], done = [], set = [], order = byLength(words);
      f.push({ done: [], set: [], order, hl: ["words.sort_by_key(String::len);"], say: `Reči su poređane po dužini. Delovi su uvek kraći od cele reči, pa su do njenog reda već obrađeni.` });
      let saidDead = false, saidOut = false, saidRead = false;
      const snap = (o) => { if (f.length < LIMIT) f.push({ done: [...done], set: [...set], order, ...o }); };
      for (const w of order) {
        const n = w.length, dead = Array(n + 1).fill(false);
        let moved = false;
        const go = (at, path) => {
          if (at === n) return true;
          if (dead[at]) { snap({ word: w, dead: [...dead], path, at, read: true, hl: ["if dead[rest.len()] {"], say: `Mesto ${at} je već zapisano kao slepo, pa se odavde ne traži ponovo.${saidRead ? "" : " Bez toga bi se isti ostatak pretraživao za svaki put koji do njega vodi."}` }); saidRead = true; return false; }
          for (let e = at + 1; e <= n; e++) {
            if (!set.includes(w.slice(at, e))) continue;
            moved = true;
            snap({ word: w, dead: [...dead], path: [...path, [at, e]], at: e, hl: ["if set.contains(head) && splits(tail, set, dead) {"], say: `${at ? "Zatim" : `${code(w)}:`} ${code(w.slice(at, e))} je u skupu${e === n ? ", i time je reč potrošena." : `, ostaje ${code(w.slice(e))}.`}` });
            if (go(e, [...path, [at, e]])) return true;
          }
          dead[at] = true;
          if (at) { snap({ word: w, dead: [...dead], path, at, hl: ["dead[rest.len()] = true;"], say: `Ostatak ${code(w.slice(at))} se ne rastavlja. Mesto ${at} se beleži kao slepo.${saidDead ? "" : " Pretraga se vraća korak nazad i proba duži prvi deo."}` }); saidDead = true; }
          return false;
        };
        const good = n > 0 && go(0, []);
        if (good) { done.push(w); snap({ word: w, dead: [...dead], path: partsOf(w, words), good: true, hl: ["answer.push(word);"], say: `${code(w)} ide u odgovor.${saidOut ? "" : " <b>U skup ne ide</b>: ko bi nju upotrebio kao deo, može da upotrebi njene delove."}` }); saidOut = true; }
        else { set.push(w); snap({ word: w, dead: [...dead], path: [], fail: true, hl: ["set.insert(word);"], say: `${code(w)} ${moved ? "nema nijedno rastavljanje" : "ne počinje nijednom rečju iz skupa"}. Prosta je, i ide u skup.` }); }
      }
      f.push({ done: [...done], set: [...set], order, end: true, answer: done, hl: ["let mut answer = Vec::new();"], say: `U odgovoru ${plural(done.length, "je", "su", "je")} ${done.length} ${plural(done.length, "reč", "reči", "reči")}${done.length ? `: ${list(done)}` : ""}. U skupu je na kraju ${set.length}, umesto ${words.length}.` });
      return f;
    },
    draw(f) {
      const m = [];
      if (f.word) {
        const n = f.word.length, k = (i) => f.path.findIndex(([a, b]) => i >= a && i < b), last = f.path.length - 1;
        m.push(...letters(f.word, 26, (i) => (f.good ? "found" : f.fail ? "dim" : k(i) < 0 ? "idle" : k(i) === last ? "active" : "seen")), ...places(n, 90), label("kl", 112, "slepa mesta: odatle se ne stiže do kraja"),
          ...spots(n, 122, (i) => (f.dead[i] ? "slepo" : ""), (i) => (i === f.at ? (f.read ? "compare" : f.dead[i] ? "compare" : i === n ? "found" : "active") : f.dead[i] ? "seen" : "ghost")).map((c) => ({ ...c, size: 12 })),
          mid("act", 174, f.good ? "sastavljena" : f.fail ? "prosta" : f.read ? `ostatak od mesta ${f.at}: već zapisano, ne može` : f.dead[f.at] ? `ostatak od mesta ${f.at}: ne može` : f.at === n ? "stiglo se do kraja" : `traži se ostatak od mesta ${f.at}`, { size: 15, cls: "strong" }));
      } else m.push(mid("line", 90, f.end ? `u odgovoru: ${f.done.length}` : "skup je prazan", { size: 18, cls: "strong" }));
      const part = f.path?.length && !f.good ? f.word.slice(...f.path.at(-1)) : null;
      return [...m, ...board(f.order, 206, (w) => (w === f.word ? "active" : w === part ? "compare" : f.done.includes(w) ? "found" : f.set.includes(w) ? "seen" : "ghost"), "reči po dužini: u skupu, u odgovoru (zeleno), još nisu na redu (bledo)")];
    },
    article: [
      ["Ideja", `
        <p>Kad se reči ${concept("sortiranje", "urede po dužini")}, uslov „bez same sebe“ se ispunjava sam. Za svaku reč se pita da li se rastavlja na ono što je već u skupu. Dve reči iste dužine ne mogu da budu deo jedna druge, jer su različite, pa njihov međusobni redosled nije važan.</p>`],
      ["Pretraga u dubinu sa pamćenjem", `
        <p>Odseče se prvi deo koji je u skupu, pa se isto pita za ostatak. Ako ostatak ne može, proba se duži prvi deo. Ostatak je određen mestom na kom počinje, i zato je dovoljno zapisati slepa mesta: to je ${concept("memoizacija", "Memoization")}. Uspeh se ne pamti, jer se kod prvog uspeha cela pretraga završi.</p>`],
      ["Zamka: bez pamćenja", `
        <p>Neka su na spisku ${code("a")} i ${code("aa")}, i reč od 29 slova a sa b na kraju. Slova a se na te dve reči seku na 832.040 načina, i svaki propadne tek kod b. Sa pamćenjem ima samo 29 slepih mesta. Kad se u skupu drže samo proste reči, ${code("aa")} ne ulazi, pa je baš ovaj primer bezopasan. Ali ${code("aa")} i ${code("aaa")} jesu obe proste, i broj sečenja opet raste eksponencijalno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n + D · L²)</b>: uređivanje, pa za svaku reč najviše n² / 2 delova koji se heširaju. <b>Memorija, O(D)</b> za skup, uz najviše 30 otvorenih poziva.</p>`],
      ["Zašto ume da bude sporije od prethodnog", `
        <p>DP za jedno mesto traži jedan pogodak i staje. Pretraga u dubinu za reč koja se ne rastavlja mora da isproba sve delove sa svakog dostignutog mesta. U merenju sa 3.000 reči od slova a, koje propadnu tek na kraju, to je više nego dvostruko sporije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at", "split_at")} vraća prvi deo i ostatak odjednom, bez kopiranja.</li>
        <li><code>for word in words</code> troši spisak, pa se svaka reč premesti ili u odgovor ili u skup. Nijedna se ne kopira.</li>
        <li>Uslov <code>!word.is_empty()</code> čuva od prazne reči, čiji je ostatak odmah prazan.</li></ul>`],
    ],
  };

  // ---------- 3. trie ----------
  /** Stablo reči nacrtano sleva nadesno; svaki list ima svoj red. */
  function trieOf(words) {
    const nodes = [{ kids: [], ch: "", depth: 0, end: false }];
    for (const w of words) {
      let v = 0;
      for (const c of w) { let k = nodes[v].kids.find((x) => nodes[x].ch === c); if (k === undefined) { k = nodes.length; nodes.push({ kids: [], ch: c, depth: nodes[v].depth + 1, end: false, up: v }); nodes[v].kids.push(k); } v = k; }
      nodes[v].end = true;
    }
    let next = 0;
    (function place(v) { nodes[v].row = next; nodes[v].kids.forEach((k, i) => { if (i) next++; place(k); }); })(0);
    return nodes;
  }
  const trie = {
    id: "trie", tab: "3. Trie", name: "Trie prostih reči", file: "trie", best: true, technique: ["DP over prefixes", "Trie"], title: "Jedan hod niz stablo za sve delove sa istog mesta", height: 470,
    time: "O(n log n + D · L)", space: "O(D)",
    lead: "Proste reči se drže u stablu gde je svaki korak jedno slovo. Sa svakog dostignutog mesta se ide niz reč i niz stablo istovremeno, i svaki kraj reči usput označi novo mesto.",
    pro: "Najbolja složenost: svaki sledeći kandidat košta jedno slovo, a ne heširanje iz početka", con: "Više koda, i stablo sa po jednim čvorom za skoro svako slovo",
    why: [["Zašto je izabrano", "Jedino rešenje kom provera kandidata ne zavisi od njegove dužine, i u merenju skoro svuda najbrže."], ["Gde gubi", "Na mnogo kratkih reči od kojih nijedna nije spojena je heširanje brže."]],
    frames({ words }) {
      const f = [], done = [], simple = [], order = byLength(words);
      f.push({ done: [], simple: [], order, hl: ["let mut nodes = vec![empty];"], say: `Reči su poređane po dužini, a stablo ima samo koren. Kao i ranije, reč se prvo proveri, pa tek onda eventualno upiše.` });
      let saidStop = false, saidOut = false, saidNew = false;
      const snap = (o) => { if (f.length < LIMIT) f.push({ done: [...done], simple: [...simple], order, ...o }); };
      for (const w of order) {
        const n = w.length, nodes = trieOf(simple), reach = Array(n + 1).fill(false);
        reach[0] = true;
        for (let st = 0; st < n && !reach[n]; st++) {
          if (!reach[st]) continue;
          let v = 0, e = st;
          const ends = [];
          for (; e < n; e++) { const k = nodes[v].kids.find((x) => nodes[x].ch === w[e]); if (k === undefined) break; v = k; if (nodes[v].end) { reach[e + 1] = true; ends.push(e + 1); } }
          if (e === st) { if (st) snap({ word: w, reach: [...reach], start: st, end: e, ends, node: 0, hl: ["None => break,"], say: `Od mesta ${st}: nijedna reč u stablu ne počinje sa ${code(w[st])}. Hod se završava odmah.` }); continue; }
          snap({ word: w, reach: [...reach], start: st, end: e, ends, node: v, hl: [ends.length ? "reach[at + 1] = true;" : "Some(next) => node = next,"], say: `${st ? `Od mesta ${st}` : `${code(w)}, od početka`}: stablo prati ${code(w.slice(st, e))}${e < n ? `, a za ${code(w[e])} nema grane` : ""}. ${ends.length ? `Usput ${plural(ends.length, "je prošao", "su prošla", "je prošlo")} ${ends.length} ${plural(ends.length, "kraj", "kraja", "krajeva")} reči, pa se stiže do ${plural(ends.length, "mesta", "mesta", "mesta")} ${ends.join(", ").replace(/, (\d+)$/, " i $1")}.` : "Nijedan kraj reči nije usput, pa nema novog mesta."}${ends.length > 1 && !saidStop ? " Jedan hod je našao više delova." : ""}` });
          if (ends.length > 1) saidStop = true;
        }
        if (reach[n]) { done.push(w); snap({ word: w, reach: [...reach], good: true, hl: ["answer.push(word);"], say: `Do kraja se stiže, pa ${code(w)} ide u odgovor.${saidOut ? "" : " U stablo se ne upisuje, i ono zato ostaje malo."}` }); saidOut = true; }
        else { simple.push(w); snap({ word: w, reach: [...reach], added: w, hl: ["nodes[node].end = true;"], say: `${n ? `Do kraja se ne stiže. ${code(w)} je prosta, pa se upisuje u stablo` : "Prazna reč nije sastavljena ni od čega"}.${saidNew || !n ? "" : " Zeleno polje je čvor na kom se završava reč."}` }); saidNew = true; }
      }
      f.push({ done: [...done], simple: [...simple], order, end: true, answer: done, hl: ["let (mut reach, mut answer) = (Vec::new(), Vec::new());"], say: `U odgovoru ${plural(done.length, "je", "su", "je")} ${done.length} ${plural(done.length, "reč", "reči", "reči")}${done.length ? `: ${list(done)}` : ""}. U stablu su ostale samo proste reči, ${simple.length}.` });
      return f;
    },
    draw(f) {
      const m = [];
      if (f.word) {
        const n = f.word.length, on = f.start !== undefined;
        m.push(...letters(f.word, 14, (i) => (f.good ? "found" : f.added !== undefined ? "dim" : on && i >= f.start && i < f.end ? "active" : on && i === f.end ? "compare" : "idle")), ...places(n, 74),
          ...spots(n, 82, (k) => (f.reach[k] ? "da" : ""), (k) => (f.ends?.includes(k) || (f.good && k === n) ? "found" : k === f.start ? "active" : f.reach[k] ? "seen" : "ghost")));
      } else m.push(mid("line", 70, f.end ? `u odgovoru: ${f.done.length}` : "stablo ima samo koren", { size: 18, cls: "strong" }));
      const nodes = trieOf(f.simple), x = (v) => 14 + nodes[v].depth * 49, y = (v) => 142 + nodes[v].row * 29, path = new Set();
      if (f.node !== undefined) for (let v = f.node; v !== undefined; v = nodes[v].up) path.add(v);
      // Ključ čvora je put od korena, da isti čvor ostane isti i kad stablo naraste.
      const key = (v) => { let k = ""; for (let u = v; u; u = nodes[u].up) k = nodes[u].ch + k; return k; };
      nodes.forEach((node, v) => {
        if (v) m.push(mark.link("l" + key(v), x(node.up) + 34, y(node.up) + 12, x(v), y(v) + 12, { state: path.has(v) ? "active" : "idle" }));
        m.push(mark.cell("n" + key(v), x(v), y(v), 34, 24, v ? node.ch : "", { size: 14, state: path.has(v) ? "active" : node.end ? "found" : v ? "seen" : "idle" }));
      });
      return [...m, ...board(f.order, 386, (w) => (w === f.word ? "active" : f.done.includes(w) ? "found" : f.simple.includes(w) ? "seen" : "ghost"), "reči po dužini: u stablu, u odgovoru (zeleno), još nisu na redu (bledo)")];
    },
    article: [
      ["Ideja", `
        <p>Delovi koji počinju na istom mestu su ${code("c")}, ${code("ca")}, ${code("cat")}, ${code("cats")}: svaki je za jedno slovo duži od prethodnog. Skup svaki hešira ispočetka. ${concept("trie", "Trie")} umesto toga iz čvora za ${code("cat")} jednim korakom stiže do čvora za ${code("cats")}, i usput vidi koji od njih su reči.</p>
        <p>Isto stablo je srce zadataka <a href="../leetcode_0208_implement_trie/index.html">Implement Trie</a> i <a href="../leetcode_0212_word_search_2/index.html">Word Search II</a>.</p>`],
      ["Zašto je tačno", `
        <p>Mesta u reči se obrađuju sleva nadesno. Svaki deo koji se završava na mestu k počinje ranije, pa je <code>reach[k]</code> konačan pre nego što se iz njega krene. Hod nađe tačno one reči iz stabla koje počinju na tom mestu. Do kraja se zato stiže ako i samo ako postoji rastavljanje na proste reči, a u prvoj sceni je pokazano da je to dovoljno.</p>`],
      ["Kada hod staje", `
        <p>Čim za sledeće slovo nema grane, nijedna reč iz stabla ne počinje tim slovima. Skup to ne ume da kaže: „nije reč“ ne znači da neće biti ni duži deo, pa mora da proba sve dužine.</p>`],
      ["Najgori slučaj", `
        <p>Sve od slova a: reči ${code("a")} do ${code("aaa…a")}, i još reči od 27 slova a sa po tri druga slova na kraju. Svako mesto je dostižno, svaki hod je dugačak, i sve propadne tek na kraju. I tada je to najviše 465 koraka po reči od 30 slova, po jedno slovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n + D · L).</b> Za reč od m slova postoji najviše m hodova do m koraka. Zbir m · m po svim rečima je najviše D · L, dakle 100.000 · 30, tri miliona koraka. <b>Memorija, O(D)</b>: najviše jedan čvor po slovu, po 12 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi su u jednom ${concept("vec", "Vec")}, a veze su brojevi. Deca su spisak braće umesto niza od 26 mesta, pa je čvor mali.</li>
        <li>Niz <code>reach</code> je jedan za sve reči: <code>clear</code> i ${concept("resize", "resize")} ga vrate na početak bez novog zauzimanja memorije.</li>
        <li>Reči se obrađuju kao bajtovi, što je ovde ispravno, jer su samo mala engleska slova.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 472, title: "Concatenated Words", difficulty: "Teško", url: "https://leetcode.com/problems/concatenated-words/",
    meta: {
      date: "2026-12-30",
      card: "rastavljanje-na-reci",
      summary: "Nađi reči sa spiska koje su sastavljene od bar dve druge sa istog spiska.",
      topics: ["Dynamic programming", "Strings", "Trie"],
      techniques: ["DP over prefixes", "Depth-first search", "Memoization", "Recursion", "Sorting", "Trie"],
      structures: ["HashSet", "String", "Trie", "Vec"],
      rust: ["any and all", "match", "resize", "split_at"],
    },
    input: {
      fields: [{ id: "w", label: "reči", size: 56 }],
      presets: [
        { label: "LeetCode 1", values: { w: "cat, cats, catsdogcats, dog, dogcatsdog, hippopotamuses, rat, ratcatdogcat" } },
        { label: "LeetCode 2", values: { w: "cat, dog, catdog" } },
        { label: "Isto slovo", values: { w: "aa, aaa, aaaa, aaaaaaa, aaaaaab" } },
        { label: "Najduži početak vara", values: { w: "car, ca, rs, cars" } },
        { label: "Spojena od spojenih", values: { w: "a, b, ab, abab, ababab" } },
        { label: "Nijedna", values: { w: "ab, abc, bc, cd" } },
      ],
      parse(v) {
        const words = [...new Set(v.w.replace(/[[\]"']/g, " ").split(/[\s,]+/).filter(Boolean))];
        if (!words.length) throw new Error("reči: bar jedna reč.");
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("reči: samo mala slova a–z.");
        if (words.length > MAX_WORDS) throw new Error(`reči: za prikaz najviše ${MAX_WORDS}; zadatak dozvoljava do 10.000.`);
        if (words.some((w) => w.length > MAX_LEN)) throw new Error(`reči: za prikaz najviše ${MAX_LEN} slova u reči; zadatak dozvoljava 30.`);
        if (words.join("").length > MAX_LETTERS) throw new Error(`reči: za prikaz najviše ${MAX_LETTERS} slova ukupno.`);
        return { words };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), abc = 1 + r(3), most = 2 + r(6);
        const word = () => Array.from({ length: 1 + r(most) }, () => "abc"[r(abc)]).join("");
        return { words: [...new Set(Array.from({ length: 1 + r(MAX_WORDS) }, word))] };
      },
      /** Nezavisno od scena: svi načini da se postavi bar jedan rez. */
      valid({ words }, ans) {
        const good = words.filter((w) => {
          for (let m = 1; m < 1 << (w.length - 1); m++) {
            const parts = [""];
            [...w].forEach((c, i) => { parts[parts.length - 1] += c; if ((m >> i) & 1) parts.push(""); });
            if (parts.every((p) => words.includes(p))) return true;
          }
          return false;
        });
        return String([...good].sort()) === String([...ans].sort());
      },
    },
    scenes: [task, dp, memo, trie],
    compare: {
      nLabel: "broj reči",
      race: [10, 100, 1000, 10000],
      layouts: [["mixed", "pola spojenih"], ["short", "kratke, bez spojenih"], ["random", "duže, bez spojenih"], ["steps", "slova a, 8 do 15"], ["all_a", "slova a, 1 do 27"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge reči, u izmešanom redosledu, a merenje sadrži i oslobađanje spiska. Pola spojenih: slučajne reči od 3 do 6 slova, i isto toliko sastavljenih od dve ili tri. Kratke: slučajnih 4 slova. Duže: slučajnih 10 slova. Slova a: reči od 8 do 15 (ili od 1 do 27) slova a, a sve ostale su 27 slova a i tri druga, pa propadnu tek na kraju. Tih reči je do 3.000, jer zadatak dozvoljava 100.000 slova ukupno.",
      verdictTitle: "Izabrano: trie prostih reči",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { set_dp: "skup i DP", sorted_memo: "po dužini" }, kinds = { mixed: "pola spojenih", short: "kratke", random: "duže", steps: "slova a, 8 do 15", all_a: "slova a, 1 do 27" };
        const m = at("mixed", 10000), s = at("steps", 3000), a = at("all_a", 3000);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const w = Object.keys(names).filter((p) => b[p] < b.trie * 0.98).sort((p, q) => b[p] - b[q])[0]; return w ? [`${kinds[l]}, ${num(b.n)} ${plural(b.n, "reč", "reči", "reči")}: ${names[w]} ${t(b[w])} prema ${t(b.trie)}`] : []; }));
        return `<p>Najbolja složenost, O(n log n + D · L): sledeći kandidat sa istog mesta košta jedan korak. Za 10.000 reči, od kojih je pola spojeno, traje ${t(m.trie)}.</p>
        <ul><li><b>Zašto ne skup i DP:</b> svaki deo hešira ispočetka. Za 3.000 reči od slova a je ${x(s.set_dp, s.trie)} puta sporije (${t(s.set_dp)} prema ${t(s.trie)}), a kad je pola reči spojeno ${x(m.set_dp, m.trie)} puta.</li>
        <li><b>Zašto ne po dužini, sa pamćenjem:</b> kad je pola reči spojeno zaostaje samo ${x(m.sorted_memo, m.trie)} puta, ali za slova a od 1 do 27 traje ${t(a.sorted_memo)} prema ${t(a.trie)}. Za reč koja propadne isproba sve delove.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kad reči imaju samo četiri slova, a nijedna nije spojena, heširanje je jeftino, a svaki hod pri vrhu stabla prolazi kroz dugačak spisak braće.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Koliko vredi izostavljanje spojenih reči:</b> kad su u stablu sve reči, bez uređivanja, 10.000 reči od kojih je pola spojeno traje ${t(m.whole_trie)} umesto ${t(m.trie)}.</li></ul>`;
      },
      article: [
        ["Dva nezavisna izbora", `
          <table><thead><tr><th>rešenje</th><th>kako izbegne samu reč</th><th>kako nađe delove sa jednog mesta</th></tr></thead><tbody>
          <tr><td>skup i DP</td><td>preskoči deo koji je cela reč</td><td>hešira svaki</td></tr>
          <tr><td>po dužini</td><td>reč još nije u skupu</td><td>hešira svaki</td></tr>
          <tr><td>trie</td><td>reč još nije u stablu</td><td>jedan hod</td></tr></tbody></table>
          <p>Uređivanje po dužini daje i drugu korist: kad reč dođe na red, već se zna koje su kraće proste, pa se ostale ne upisuju.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Najmanje koda:</b> skup i DP. Na 10.000 slučajnih reči je u merenju zaostalo najviše oko dva puta.</li>
          <li><b>Poznat rečnik, mnogo tekstova:</b> trie, jer se priprema plaća jednom.</li>
          <li><b>Traži se i samo rastavljanje, a ne samo „da“:</b> uz <code>ok[k]</code> zapamti i gde počinje poslednji deo. Sva rastavljanja daje <a href="../leetcode_0140_word_break_2/index.html">Word Break II</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga bez pamćenja.</b> Na običnim rečima radi, a sa ${code("aa")}, ${code("aaa")} i dugačkom reči od slova a koja na kraju ima b postaje eksponencijalna.</li>
          <li><b>Trie sa svim rečima.</b> Ista ideja bez uređivanja; tada cela reč mora da se preskoči u hodu. Merena je radi poređenja, i brojka je iznad.</li>
          <li><b>Niz od 26 veza u čvoru.</b> Nalazi dete bez traženja kroz braću, ali za 100.000 čvorova traži oko deset megabajta. Ovde nije mereno; odnos kod jednog rečnika je opisan u zadatku <a href="../leetcode_0139_word_break/index.html#trie">Word Break</a>.</li>
          <li><b>Kotrljajući heš.</b> Heš dužeg dela se dobija iz kraćeg jednim korakom, pa bi i skup imao D · L. Pogodak bi zbog sudara morao da se proveri. Vidi ${concept("kotrljajuci-hes", "Rolling hash")}.</li></ul>`],
      ],
    },
  });
})();
