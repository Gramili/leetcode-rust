// Palindrome Partitioning II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 56, GAP = 18, TY = 44;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  /** Sredina razmaka pre slova k; k = 0 je leva ivica, k = n desna. */
  const gapX = (k, n) => (k === 0 ? left(0, n) - GAP / 2 : left(k - 1, n) + S + GAP / 2);
  const q = (t) => `„${esc(t)}“`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const rezova = (k) => `${k} ${plural(k, "rez", "reza", "rezova")}`;

  // ---------- zajedničko ----------
  const isPal = (t) => t === [...t].reverse().join("");
  /** Nezavisno od scena: najmanje delova za svaki prefiks, i jedna najbolja podela. */
  const solve = (s) => {
    const n = s.length, best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(-1); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) if (isPal(s.slice(i, j)) && best[i] + 1 < best[j]) { best[j] = best[i] + 1; from[j] = i; }
    const parts = []; for (let j = n; j > 0; j = from[j]) parts.unshift([from[j], j]);
    return { cuts: best[n] - 1, parts };
  };
  const counter = (text) => mark.text("count", W / 2, 22, text, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const letters = (s, state) => [...s].map((c, i) => mark.cell("l" + i, left(i, s.length), TY, S, S, c, { sub: i, size: 22, state: state(i) }));
  const under = (key, l, r, n, state, y = TY + S + 22) => mark.link(key, left(l, n) + 4, y, left(r - 1, n) + S - 4, y, { state });
  const cut = (k, n, state) => mark.link("cut" + k, gapX(k, n), TY - 8, gapX(k, n), TY + S + 8, { state });
  const partsMarks = (parts, n, state) => parts.flatMap(([l, r], k) => [under("u" + k, l, r, n, state), ...(l ? [cut(l, n, state)] : [])]);
  const inParts = (parts, i) => parts.some(([l, r]) => i >= l && i < r);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 220,
    lead: "Tekst <code>s</code> treba podeliti na uzastopne delove tako da je svaki deo palindrom. Vrati <b>najmanji broj rezova</b> za koji je to moguće.",
    frames({ s }) {
      const n = s.length, { cuts, parts } = solve(s), f = [];
      f.push({ parts: [], say: `Tekst ${q(s)} ima ${n} ${plural(n, "slovo", "slova", "slova")}. Uvek može da se iseče na pojedinačna slova, sa ${rezova(n - 1)}. To je gornja granica.` });
      // Pohlepno: uvek najduži palindrom sa početka.
      const greedy = []; for (let i = 0; i < n;) { let j = n; while (!isPal(s.slice(i, j))) j--; greedy.push([i, j]); i = j; }
      if (greedy.length - 1 > cuts) f.push({ parts: greedy, st: "compare", text: greedy.map(([l, r]) => s.slice(l, r)).join(" | "), say: `Zamka: ako se sa početka uvek odseče <b>najduži</b> palindrom, dobije se ${greedy.map(([l, r]) => q(s.slice(l, r))).join(", ")}, sa ${rezova(greedy.length - 1)}. Ali to nije najmanje. Dug prvi deo može da ostavi nezgodan ostatak.` });
      else f.push({ parts: greedy, st: "seen", text: greedy.map(([l, r]) => s.slice(l, r)).join(" | "), say: `Ovde bi i pohlepno pravilo, „uvek najduži palindrom sa početka“, dalo ${rezova(greedy.length - 1)}. To je slučajnost: za ${q("ababbab")} daje 2 reza, a najbolje je 1.` });
      f.push({ parts, st: "found", done: true, answer: cuts, text: `${parts.map(([l, r]) => s.slice(l, r)).join(" | ")}  →  ${cuts}`, say: cuts === 0 ? `Ceo tekst je palindrom, pa ne treba nijedan rez. Odgovor je 0.` : `Najmanje je ${rezova(cuts)}, na primer ${parts.map(([l, r]) => q(s.slice(l, r))).join(", ")}. Vraća se samo broj rezova, jedan manji od broja delova.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length;
      return [counter(`slova: ${n}`), ...letters(s, (i) => (inParts(f.parts, i) ? f.st : "idle")), ...partsMarks(f.parts, n, f.st), ...formula(180, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto deljenje kao u <a href="../leetcode_0131_palindrome_partitioning/index.html">Palindrome Partitioning</a>, ali se ne traži spisak podela nego samo najbolja: ona sa najmanje delova.</p>
        <pre>s = "aab"  ->  1     aa | b
s = "a"    ->  0
s = "ab"   ->  1     a | b</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 2.000 slova</b>, samo mala engleska slova.</li>
        <li>Za 2.000 slova nabrajanje podela iz prethodnog zadatka ne dolazi u obzir: kod istih slova ih ima 2<sup>1.999</sup>.</li></ul>`],
      ["Zašto ne pohlepno", `
        <p>Pravilo „odseci najduži palindrom sa početka“ izgleda razumno, ali greši. U ${q("ababbab")} je najduži palindrom sa početka ${q("aba")}, a ostatak ${q("bbab")} traži još dva reza. Bolje je odseći samo ${q("a")}, jer je ostatak ${q("babbab")} ceo palindrom. Odluka o prvom delu zavisi od celog ostatka.</p>`],
      ["Gde se greši", `
        <ul><li><b>Vraćen broj delova umesto rezova.</b> Rezova je jedan manje.</li>
        <li><b>Zaboravljeni parni palindromi.</b> ${q("abba")} nema slovo u sredini.</li>
        <li><b>Tabela n × n od <code>i32</code>.</b> Za 2.000 slova to je 16 MB; tabela od <code>bool</code> je 4 MB, a izabrano rešenje ne treba nijednu.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>rekurzija: probaj svaki prvi palindrom, ostatak reši isto;</li>
        <li>tabela palindroma, pa najbolji broj rezova za svaki prefiks;</li>
        <li>pretraga u širinu: mesta su čvorovi, palindromi grane;</li>
        <li>širenje iz centra, koje usput popravlja red rezova.</li></ol>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const SHOWN = 32;
  const rec = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", title: "Probaj svaki prvi palindrom", height: 220,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Najmanje delova za tekst je 1 plus najmanje delova za ostatak, preko svih palindroma kojima tekst može da počne. Ostatak se rešava istim pitanjem.",
    pro: "Doslovno prati definiciju, pa je dobra provera", con: "Isti ostatak rešava iznova, pa je eksponencijalno",
    why: [["Prednost", "Kratko i očigledno tačno."], ["Mana", "Za 20 istih slova već pola miliona poziva."]],
    frames({ s }) {
      const n = s.length, ev = []; let calls = 0;
      const go = (start, path) => {
        calls++;
        if (start === n) { ev.push({ path: [...path], leaf: true, calls }); return 0; }
        let best = Infinity;
        for (let end = start + 1; end <= n; end++) {
          const ok = isPal(s.slice(start, end));
          ev.push({ path: [...path], start, end, ok, calls });
          if (ok) best = Math.min(best, 1 + go(end, [...path, [start, end]]));
        }
        ev.push({ path: [...path], back: true, start, best, calls });
        return best;
      };
      const parts = go(0, []), shown = ev.length > SHOWN + 6 ? [...ev.slice(0, SHOWN), { skip: ev.length - SHOWN - 1, path: [], calls: ev[ev.length - 2].calls }, ev.at(-1)] : ev;
      const f = [{ path: [], calls: 0, hl: ["fn fewest_parts(rest: &[u8]) -> i32 {"], say: "Funkcija dobija ostatak teksta i vraća najmanji broj delova za njega. Za ceo tekst je to odgovor plus jedan." }], seen = new Set, first = tick();
      for (const e of shown) {
        if (e.skip) { f.push({ ...e, hl: ["for end in 1..=rest.len() {"], say: `Preskočeno je ${e.skip} koraka. Ista ostatak-pitanja se postavljaju iznova sa raznih puteva.` }); continue; }
        if (e.leaf) { f.push({ ...e, hl: ["return 0;"], say: first("leaf") ? `Ostatak je prazan: nula delova. Put ${e.path.map(([l, r]) => q(s.slice(l, r))).join(", ")} ima ${e.path.length} ${plural(e.path.length, "deo", "dela", "delova")}.` : `Kraj, ${e.path.length} ${plural(e.path.length, "deo", "dela", "delova")}.` }); continue; }
        if (e.back) { const again = seen.has(e.start); seen.add(e.start); f.push({ ...e, hl: ["best = best.min(1 + fewest_parts(&rest[end..]));"], say: again && first("again") ? `Ostatak od mesta ${e.start} je već bio rešen, ali ga rekurzija ne pamti i računa ponovo. Ovo je ceo razlog sporosti.` : `Ostatak od mesta ${e.start}: najmanje ${e.best} ${plural(e.best, "deo", "dela", "delova")}.` }); continue; }
        f.push({ ...e, hl: ["if is_palindrome(&rest[..end]) {"], say: e.ok ? `${q(s.slice(e.start, e.end))} je palindrom: može da bude sledeći deo, pa se rešava ostatak od mesta ${e.end}.` : `${q(s.slice(e.start, e.end))} nije palindrom.` });
      }
      f.push({ path: solve(s).parts, calls, done: true, answer: parts - 1, text: `${parts} ${plural(parts, "deo", "dela", "delova")}  →  ${rezova(parts - 1)}`, hl: ["fewest_parts(s.as_bytes()) - 1"], say: `Najmanje je ${parts} ${plural(parts, "deo", "dela", "delova")}, dakle ${rezova(parts - 1)}. Funkcija je pozvana ${calls} ${plural(calls, "put", "puta", "puta")}, a različitih ostataka ima samo ${n + 1}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`poziva: ${f.calls}`), ...letters(s, (i) => (f.end != null && i >= f.start && i < f.end ? (f.ok ? "active" : "compare") : inParts(f.path, i) ? (f.done ? "found" : "seen") : f.back && i >= f.start ? "dim" : "idle")), ...partsMarks(f.path, n, f.done ? "found" : "seen")];
      if (f.end != null) m.push(under("try", f.start, f.end, n, f.ok ? "active" : "compare", TY + S + 40));
      return [...m, ...formula(196, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prvi deo je neki palindrom koji počinje na mestu 0. Za svaki takav, ostatak teksta se deli najbolje što može, a bira se najmanji zbir. To je ${concept("rekurzija", "rekurzija")} bez ikakvog pamćenja.</p>`],
      ["Zašto je tačno", `
        <p>Najbolja podela počinje nekim palindromom, a njen ostatak mora da bude najbolja podela ostatka teksta; inače bi se ostatak mogao zameniti boljim. Rekurzija proba sve prve delove, pa nalazi i taj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Kod istih slova je svaki prvi deo palindrom, pa poziva ima 2<sup>n</sup>, a svaka provera palindroma traje do n.</p>
        <p><b>Memorija, O(n)</b>, dubina rekurzije.</p>`],
      ["Gde je višak posla", `
        <p>Ostataka ima samo n + 1: od mesta 0, 1, ..., n. Rekurzija ih rešava stotine hiljada puta. Kad bi se odgovor za svako mesto zapisao, posao bi pao na O(n²) provera. To je ${concept("memoizacija", "memoizacija")}, a zapisana redom kao tabela, sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ostatak se prenosi kao isečak <code>&amp;rest[end..]</code>, bez kopiranja.</li>
        <li><code>i32::MAX</code> kao početni najbolji nikad ne ostaje, jer je prvo slovo uvek palindrom, pa nema prekoračenja u <code>1 + ...</code>.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const MX = 24, MS = 28, MY = 196;
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela palindroma", file: "table_dp", title: "Za svaki prefiks najmanje rezova", height: 470, fromLeft: true,
    time: "O(n²)", space: "O(n²)",
    lead: "Kolona po kolona: za kraj j se popuni koji delovi [i, j] su palindromi, i za svaki se proba rez pre i. Najbolji je cuts[j].",
    pro: "Svaka provera palindroma je jedno čitanje tabele", con: "Tabela od n² polja, i kad je palindroma malo",
    why: [["Prednost", "Klasično rešenje, lako se proveri."], ["Mana", "Za 2.000 slova 4 MB tabele, i višestruko sporije od izabranog."]],
    frames({ s }) {
      const n = s.length, pal = Array.from({ length: n }, () => Array(n).fill(null)), cuts = Array(n).fill(null), f = [], first = tick();
      f.push({ pal: pal.map((r) => [...r]), cuts: [...cuts], hl: ["let mut pal = vec![vec![false; n]; n];"], say: `Tabela ${n} × ${n}: polje (i, j) kaže da li je deo od i do j palindrom. Ispod slova je red ${code("cuts")}: cuts[j] je najmanje rezova za prvih j + 1 slova.` });
      for (let j = 0; j < n; j++) {
        let best = Infinity, from = -1;
        for (let i = 0; i <= j; i++) { pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]); if (pal[i][j]) { const here = i === 0 ? 0 : cuts[i - 1] + 1; if (here < best) { best = here; from = i; } } }
        cuts[j] = best;
        const pals = [...Array(j + 1).keys()].filter((i) => pal[i][j]);
        f.push({ pal: pal.map((r) => [...r]), cuts: [...cuts], col: j, from, text: `cuts[${j}] = ${best}`, hl: ["cuts[j] = best;"], say: first("col") ? `Kolona ${j}: delovi koji se završavaju slovom ${q(s[j])} i jesu palindromi počinju na ${pals.join(", ")}. Za svaki takav početak i važi: ${code("cuts[i − 1] + 1")}, ili 0 ako je i = 0. Najmanje je ${best}.` : from === 0 && best === 0 ? `Kolona ${j}: ${q(s.slice(0, j + 1))} je ceo palindrom, pa nula rezova.` : `Kolona ${j}: palindromi od ${pals.join(", ")}; najbolje je seći pre ${from}, ${rezova(best)}.` });
      }
      f.push({ pal, cuts, done: true, answer: cuts[n - 1], text: `cuts[${n - 1}] = ${cuts[n - 1]}`, hl: ["    cuts[n - 1]"], say: `Poslednje polje reda je odgovor: ${rezova(cuts[n - 1])}. Tabela je imala ${n * n} polja, a palindroma je bilo ${pal.flat().filter(Boolean).length}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.col != null ? `kolona j = ${f.col}` : "tabela palindroma"), ...letters(s, (i) => (f.col == null ? (f.done ? "found" : "idle") : i === f.col ? "active" : i >= f.from && i < f.col ? "seen" : "idle"))];
      f.cuts.forEach((c, j) => m.push(mark.text("c" + j, mid(j, n), TY + S + 50, c == null ? "·" : `${c}`, { anchor: "middle", size: 16, cls: j === f.col || (f.done && j === n - 1) ? "strong" : "label" })));
      m.push(label("lc", 24, TY + S + 50, "cuts"));
      m.push(label("lt", MX, MY - 12, "pal[i][j]"));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = f.pal[i][j]; m.push(mark.cell(`t${i}-${j}`, MX + j * (MS + 2), MY + i * (MS + 2), MS, MS, j < i || v == null ? "" : v ? "da" : "", { size: 11, state: j < i ? "ghost" : j === f.col ? (v ? (i === f.from ? "found" : "active") : "compare") : v ? "seen" : "idle" })); }
      return [...m, ...formula(MY + n * (MS + 2) + 24, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("dinamicko-programiranje", "Dinamičko programiranje")} nad prefiksima. Poslednji deo najbolje podele prvih j + 1 slova je neki palindrom [i, j]. Pre njega je najbolja podela prvih i slova, koja je već izračunata. Dakle cuts[j] = min(cuts[i − 1] + 1) preko svih palindroma [i, j], a 0 ako je ceo prefiks palindrom.</p>`],
      ["Zašto kolona po kolona", `
        <p>Polje (i, j) čita (i + 1, j − 1), iz prethodne kolone. A cuts[j] čita cuts[i − 1] za i ≤ j, takođe već gotove. Zato jedna petlja po j popuni i tabelu i red rezova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki par i ≤ j jedno poređenje: za 2.000 slova oko dva miliona.</p>
        <p><b>Memorija, O(n²).</b> Tabela <code>bool</code> od 2.000 × 2.000 je 4 MB, a ne staje u keš procesora, pa je svaki skok u novi red skup.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo polje kolone.</b> Za i = 0 se ne seče ništa, pa je vrednost 0, a ne cuts[−1] + 1.</li>
        <li><b>Početni najbolji.</b> j rezova, svako slovo posebno; uvek je moguće.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![vec![false; n]; n]</code> je n posebnih redova u memoriji; svaki je jedno zauzimanje.</li>
        <li>Uslov <code>j - i &lt; 2 || pal[i + 1][j - 1]</code> se čita sleva: za kratke delove se tabela ne dira, pa nema čitanja van granica.</li></ul>`],
    ],
  };

  // ---------- 3. pretraga u širinu ----------
  const NY = 210, NS = 30;
  const bfs = {
    id: "sirina", tab: "3. Pretraga u širinu", name: "Pretraga u širinu", file: "bfs", title: "Najkraći put od početka do kraja", height: 300,
    time: "O(n²)", space: "O(n²)",
    lead: "Mesta između slova, od 0 do n, su čvorovi. Palindrom [i, j) je grana od i do j. Najkraći put od 0 do n ima onoliko grana koliko podela delova.",
    pro: "Staje čim prvi put stigne do kraja", con: "Čuva spisak svih palindroma, a kod istih slova ih ima n² / 2",
    why: [["Prednost", "Kad postoji kratak put, nađe ga ne gledajući ostale."], ["Mana", "Spisak grana pravi unapred, ceo; kod istih slova je najsporije."]],
    frames({ s }) {
      const n = s.length, ends = Array.from({ length: n }, () => []), f = [], first = tick();
      for (let c = 0; c < 2 * n - 1; c++) { let l = Math.floor(c / 2), r = l + (c % 2); while (l >= 0 && r < n && s[l] === s[r]) { ends[l].push(r + 1); l--; r++; } }
      const edges = ends.flatMap((js, i) => js.map((j) => [i, j]));
      const dist = Array(n + 1).fill(null); dist[0] = 0; const queue = [0];
      f.push({ dist: [...dist], queue: [...queue], edges, hl: ["ends[l].push(r + 1);"], say: `Prvo se širenjem iz svake sredine nađu svi palindromi: ${edges.length} ${plural(edges.length, "grana", "grane", "grana")}. Svako slovo je jedna kratka grana, pa put do kraja uvek postoji.` });
      while (queue.length) {
        const i = queue.shift(), fresh = [];
        for (const j of [...ends[i]].reverse()) {
          if (dist[j] != null) continue;
          dist[j] = dist[i] + 1; fresh.push(j);
          if (j === n) {
            f.push({ dist: [...dist], queue: [...queue], edges, at: i, fresh, done: true, answer: dist[n] - 1, text: `dist[${n}] = ${dist[n]}  →  ${rezova(dist[n] - 1)}`, hl: ["return dist[j] as i32 - 1;"], say: `Iz mesta ${i} grana ${q(s.slice(i, n))} vodi do kraja. U pretrazi u širinu prvi dolazak je najkraći: ${dist[n]} ${plural(dist[n], "deo", "dela", "delova")}, dakle ${rezova(dist[n] - 1)}.${queue.length ? ` U redu su ostala mesta ${queue.join(", ")}, ali više ne trebaju.` : ""}` });
            return f;
          }
          queue.push(j);
        }
        f.push({ dist: [...dist], queue: [...queue], edges, at: i, fresh, hl: ["while let Some(i) = queue.pop_front() {"], say: first("pop") ? `Iz reda izlazi mesto ${i}. Grane iz njega su palindromi koji tu počinju. ${fresh.length ? `Nova mesta ${fresh.join(", ")} dobijaju rastojanje ${dist[i] + 1} i idu u red.` : "Sva mesta do kojih vode su već viđena."}` : `Mesto ${i}: ${fresh.length ? `nova ${fresh.join(", ")}` : "ništa novo"}.` });
      }
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`u redu: ${f.queue.length ? f.queue.join(", ") : "—"}`), ...letters(s, (i) => (f.at != null && i >= f.at && f.fresh?.some((j) => i < j) ? "active" : "idle"))];
      f.edges.forEach(([i, j]) => { if (j - i > 1) m.push(mark.arc(`e${i}-${j}`, gapX(i, n), gapX(j, n), NY, { state: f.at === i && f.fresh?.includes(j) ? (f.done && j === n ? "found" : "active") : f.dist[i] != null && f.dist[j] != null ? "seen" : "dim", lift: 18 + (j - i) * 7 })); });
      for (let k = 0; k <= n; k++) m.push(mark.cell("v" + k, gapX(k, n) - NS / 2, NY, NS, NS, f.dist[k] ?? "", { size: 14, state: f.done && k === n ? "found" : k === f.at ? "active" : f.fresh?.includes(k) ? "found" : f.dist[k] != null ? "seen" : "idle", sub: k }));
      return [...m, ...formula(282, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Podela teksta je put kroz mesta između slova: od 0 do n, a svaki korak preskoči jedan palindrom. Najmanje delova je najkraći put, a za najkraći put kada svi koraci vrede isto služi ${concept("pretraga-u-sirinu", "pretraga u širinu")}. Lukovi na sceni su palindromi duži od jednog slova; jednoslovni su kratke grane između susednih mesta i nisu nacrtani.</p>`],
      ["Zašto je tačno", `
        <p>Pretraga u širinu obrađuje mesta redom po rastojanju od početka: prvo sva na rastojanju 1, pa 2... Zato prvi put kad stigne do mesta n, stigla je najmanjim brojem koraka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Grana ima koliko i palindroma, najviše n(n + 1) / 2, a pretraga svaku pogleda najviše jednom.</p>
        <p><b>Memorija, O(n²).</b> Spisak grana. Za 2.000 istih slova to je dva miliona brojeva, 16 MB.</p>`],
      ["Kada je brzo, a kada sporo", `
        <p>Kad je tekst nasumičan, palindroma je malo, pa i grana; pretraga je tada mnogo brža od tabele, ali ipak sporija od izabranog rešenja. Kod istih slova pravi ogroman spisak grana, a odgovor (0) je bio vidljiv već iz prve, najduže grane. U merenju je to najsporije rešenje na istim slovima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("VecDeque")} je red: ${code("pop_front")} i ${code("push_back")} su O(1).</li>
        <li><code>usize::MAX</code> znači „neposećeno“. Na kraju se rastojanje pretvara u <code>i32</code> i oduzima jedan, jer rezova je jedan manje od delova.</li>
        <li>Grane se čitaju od najduže (<code>.rev()</code>), pa se do kraja stiže što ranije.</li></ul>`],
    ],
  };

  // ---------- 4. širenje iz centra ----------
  const CY = 196;
  const expand = {
    id: "sirenje", tab: "4. Širenje iz centra", name: "Širenje iz centra", file: "expand_center", best: true, technique: ["Expand around center", "Dynamic programming"], title: "Svaki nađen palindrom popravi jedan rez", height: 300,
    time: "O(n²)", space: "O(n)",
    lead: "Iz svake sredine se palindrom širi dok su krajevi jednaki. Svaki palindrom [l, r] je kandidat za poslednji deo prvih r + 1 slova, pa odmah popravi cuts[r + 1].",
    pro: "Bez tabele: jedan red od n + 1 broja", con: "Kod istih slova i dalje n² / 2 koraka",
    why: [["Zašto je izabrano", "Najbolja složenost, najmanje memorije, i najbrže na svim merenim ulazima."], ["Ključ", "Palindrom se ne pamti: iskoristi se čim se nađe."]],
    frames({ s }) {
      const n = s.length, cuts = Array.from({ length: n + 1 }, (_, k) => k - 1), ev = [];
      for (let c = 0; c < n; c++) for (const [l0, r0] of [[c, c], [c, c + 1]]) {
        let l = l0, r = r0;
        while (r < n && s[l] === s[r]) { const old = cuts[r + 1], cand = cuts[l] + 1; cuts[r + 1] = Math.min(old, cand); ev.push({ c, l, r, old, cand, better: cand < old, cuts: [...cuts] }); if (l === 0) break; l--; r++; }
        if (r < n && l >= 0 && !(s[l] === s[r]) && r > l) ev.push({ c, l, r, stop: true, cuts: [...cuts] });
      }
      const f = [], first = tick(), start = Array.from({ length: n + 1 }, (_, k) => k - 1);
      f.push({ cuts: start, hl: ["let mut cuts: Vec<i32> = (-1..n as i32).collect();"], say: `Red ${code("cuts")} ima ${n + 1} polja: cuts[k] je najmanje rezova za prvih k slova. Na početku je to k − 1, svako slovo posebno, a cuts[0] = −1 je dogovor koji palindromu od samog početka daje 0 rezova.` });
      const shown = ev.length > 38 ? [...ev.filter((e) => !e.stop || first("stop0")).slice(0, 30), { skip: true }, ...ev.slice(-3)] : ev;
      const first2 = tick();
      for (const e of shown) {
        if (e.skip) { f.push({ cuts: ev[ev.length - 4].cuts, hl: ["for center in 0..n {"], say: "Dalje sve ide istim redom; preskočeni su koraci do poslednjih nekoliko." }); continue; }
        if (e.stop) { f.push({ ...e, hl: ["while r < bytes.len() && bytes[l] == bytes[r] {"], say: first2("stop") ? `${q(s[e.l])} i ${q(s[e.r])} se razlikuju, pa se palindrom sa ovom sredinom ne širi dalje. Svi duži bi imali iste te krajeve.` : `${q(s[e.l])} ≠ ${q(s[e.r])}, kraj širenja.` }); continue; }
        const part = s.slice(e.l, e.r + 1);
        f.push({ ...e, text: `cuts[${e.r + 1}] = min(${e.old}, cuts[${e.l}] + 1 = ${e.cand}) = ${Math.min(e.old, e.cand)}`, hl: ["cuts[r + 1] = cuts[r + 1].min(cuts[l] + 1);"], say: first2("first") ? `${q(part)} je palindrom. Može da bude poslednji deo prvih ${e.r + 1} ${plural(e.r + 1, "slova", "slova", "slova")}, a pre njega ide najbolja podela prvih ${e.l}: cuts[${e.l}] + 1.` : e.better && first2("better") ? `${q(part)} je palindrom, i daje bolje: prvih ${e.r + 1} slova sada traži ${rezova(e.cand)} umesto ${e.old}.` : `${q(part)}: ${e.better ? `bolje, ${e.cand}` : `ne popravlja (${e.cand} ≥ ${e.old})`}.` });
      }
      f.push({ cuts: [...cuts], done: true, answer: cuts[n], text: `cuts[${n}] = ${cuts[n]}`, hl: ["    cuts[n]"], say: `Sve sredine su obrađene. cuts[${n}] = ${cuts[n]} je odgovor. Uz tekst je čuvan samo red od ${n + 1} brojeva.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.c != null ? `sredina: ${f.c}` : "red rezova"), ...letters(s, (i) => (f.l != null && i >= f.l && i <= f.r ? (f.stop ? (i === f.l || i === f.r ? "compare" : "seen") : "active") : f.done ? "found" : "idle"))];
      if (f.l != null && !f.stop) m.push(under("pal", f.l, f.r + 1, n, "active"));
      const cx = (k) => gapX(k, n) - NS / 2;
      m.push(label("lc", cx(0) - 8, CY + 20, "cuts", "end"));
      f.cuts.forEach((c, k) => m.push(mark.cell("k" + k, cx(k), CY, NS + 4, NS, c, { size: 14, sub: k, state: f.done && k === n ? "found" : f.r != null && !f.stop && k === f.r + 1 ? (f.better ? "found" : "compare") : f.l != null && !f.stop && k === f.l ? "active" : "idle" })));
      return [...m, ...formula(282, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Tabela iz drugog rešenja služi samo da bi se za svaki kraj j znalo koji delovi [i, j] su palindromi. Ali svaki palindrom je potreban tačno jednom: kad se računa cuts za njegov kraj. ${concept("sirenje-iz-centra", "Širenje iz centra")} nabraja sve palindrome, i svaki se iskoristi čim se nađe, pa se ništa ne pamti.</p>
        <pre>cuts[r + 1] = min(cuts[r + 1], cuts[l] + 1)   za svaki palindrom [l, r]</pre>`],
      ["Zašto redosled nije problem", `
        <p>Pre obrade sredine c, cuts[k] mora da bude konačan za svako k ≤ c. Palindrom koji se završava pre mesta k, dakle na k − 1, ima sredinu najviše k − 1 &lt; c, pa je već obrađen. Zato svaka vrednost koja se čita, cuts[l] sa l ≤ c, više ne može da se popravi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svaki korak širenja je jedan palindrom, a njih ima najviše n(n + 1) / 2. Na nasumičnom tekstu se širenje skoro uvek zaustavi posle jednog koraka, pa je rad bliži linearnom.</p>
        <p><b>Memorija, O(n).</b> Jedan red od n + 1 broja, za 2.000 slova 8 KB.</p>`],
      ["Zašto je toliko brže od tabele", `
        <p>Tabela uvek pregleda svih n² / 2 parova, kakav god bio tekst, i skače po 4 MB memorije. Širenje radi samo onoliko koraka koliko ima palindroma. Na nasumičnom tekstu je to razlika od nekoliko stotina puta, a i na istim slovima, gde su obe kvadratne, širenje radi u kešu i ne zauzima tabelu.</p>`],
      ["Zamke", `
        <ul><li><b>Obe vrste sredina.</b> Bez parnih se ne nađe ${q("bb")}, i ${q("abba")} ispadne 3 reza umesto 0.</li>
        <li><b>Pomeraj za jedan.</b> cuts ima n + 1 polje, pa palindrom [l, r] menja polje r + 1, a čita polje l.</li>
        <li><b>Spuštanje ispod nule.</b> <code>l</code> je <code>usize</code>, pa se pre <code>l -= 1</code> proverava <code>l == 0</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(-1..n as i32).collect()</code> napravi ceo početni red jednim izrazom.</li>
        <li><code>expand</code> je unutar glavne funkcije, pa ceo kod može da se zalepi na LeetCode.</li>
        <li>Parna sredina <code>(center, center + 1)</code> za poslednje slovo ima r = n, pa petlja odmah staje.</li></ul>`],
    ],
  };

  LC.start({
    number: 132, title: "Palindrome Partitioning II", difficulty: "Teško", url: "https://leetcode.com/problems/palindrome-partitioning-ii/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: najmanje rezova na palindrome nema primenu van zagonetki",
      summary: "Najmanji broj rezova tako da je svaki deo teksta palindrom.",
      topics: ["Palindrome", "Strings"],
      techniques: ["Dynamic programming", "Breadth-first search", "Recursion", "Expand around center"],
      structures: ["Matrix", "String", "VecDeque"],
      rust: ["as_bytes", "Slice", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }],
      presets: [
        { label: "Najduži prvi deo je zamka", values: { s: "ababbab" } },
        { label: "LeetCode 1", values: { s: "aab" } },
        { label: "LeetCode 2: jedno slovo", values: { s: "a" } },
        { label: "LeetCode 3", values: { s: "ab" } },
        { label: "Ceo tekst je palindrom", values: { s: "racecar" } },
        { label: "Bez dužih palindroma", values: { s: "abcde" } },
      ],
      parse(v) {
        const s = v.s.trim();
        if (!/^[a-z]+$/.test(s)) throw new Error("s: dozvoljena su samo mala engleska slova, bar jedno.");
        if (s.length > 8) throw new Error("s: za prikaz treba najviše 8 slova.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 8), k = 1 + Math.floor(rnd() * 3);
        return { s: Array.from({ length: n }, () => "abc"[Math.floor(rnd() * k)]).join("") };
      },
      valid: ({ s }, ans) => ans === solve(s).cuts,
    },
    scenes: [task, rec, table, bfs, expand],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["letters", "nasumična od 26 slova"], ["two", "nasumična od 2 slova"], ["same", "sva slova ista"]],
      race: [10, 20, 100, 1000, 2000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Rekurzija je merena do 20 slova, jer kod istih slova svako novo slovo udvostruči broj poziva. Zadatak dozvoljava do 2.000 slova.",
      verdictTitle: "Izabrano: širenje iz centra",
      verdict(bench, num) {
        const at = (l, n = 2000) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10), ms = (v) => num(Math.round(v / 100000) / 10);
        const L = at("letters"), T = at("two"), Sm = at("same"), r20 = at("same", 20);
        return `<p>Najbolja složenost, O(n²) vremena i O(n) memorije, i najbrže na svakom merenom ulazu. Za 2.000 istih slova, najgori slučaj, traje ${ms(Sm.expand_center)} ms; za 2.000 nasumičnih slova samo ${us(L.expand_center)} µs, jer se širenje skoro odmah zaustavi.</p>
        <ul><li><b>Zašto ne tabela:</b> uvek pregleda n² / 2 parova i drži 4 MB. Za 2.000 istih slova je ${x(Sm.table_dp / Sm.expand_center)} puta sporija, a za nasumična ${x(L.table_dp / L.expand_center)} puta.</li>
        <li><b>Zašto ne pretraga u širinu:</b> na nasumičnom tekstu je druga (${x(L.bfs / L.expand_center)} puta sporija), ali za 2.000 istih slova pravi spisak od dva miliona grana i traje ${ms(Sm.bfs)} ms, ${x(Sm.bfs / Sm.expand_center)} puta duže.</li>
        <li><b>Zašto ne rekurzija:</b> već za 20 istih slova ${us(r20.recursion)} µs, prema ${x(r20.expand_center)} ns.</li>
        <li><b>Gde izabrano gubi:</b> nigde u merenju. Na dva slova, gde ima mnogo kratkih palindroma, prednost nad pretragom u širinu je ${x(T.bfs / T.expand_center)} puta.</li></ul>`;
      },
      article: [
        ["Tabela koja nije potrebna", `
          <p>Tabela palindroma je u većini objašnjenja ovog zadatka prvi korak. Ali svaki njen podatak se pročita samo jednom, kad se računa red rezova. Širenje iz centra spaja ta dva koraka: palindrom se nađe i odmah iskoristi. Ista složenost vremena, a memorija pada sa n² na n.</p>`],
        ["Kako čitati grafikon", `
          <p>Izaberi „nasumična od 26 slova“: tabela raste kao n², a širenje i pretraga skoro linearno, jer su palindromi samo pojedinačna slova. Na „sva slova ista“ sva tri rešenja rastu kao n², ali pretraga u širinu ima najveći nagib, jer svaki palindrom pretvara u zapis u memoriji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isto što i tabela, popunjeno odozgo, uz dubinu rekurzije do 2.000.</li>
          <li><b>Manacherov algoritam pa red rezova.</b> Palindromi se nađu u O(n), ali ih i dalje može biti n² / 2, pa red rezova ostaje O(n²). Složenije, bez dobitka u najgorem slučaju.</li>
          <li><b>Nabrajanje svih podela iz zadatka 131.</b> Eksponencijalno; rekurzija ovde pokazuje već i to.</li></ul>`],
      ],
    },
  });
})();
