// Largest Divisible Subset: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const list = (v) => v.join(", ");
  const MAX_N = 9, MAX_V = 99999, DETAIL = 11;

  // ---------- račun ----------
  const sorted = (a) => [...a].sort((x, y) => x - y);
  /** Tabela kao u Rustu, nad uređenim nizom: dužina, prethodnik i broj deljenja. */
  function table(s) {
    const len = s.map(() => 1), prev = range(s.length); let divisions = 0;
    for (let i = 1; i < s.length; i++) for (let j = 0; j < i; j++) if (len[j] >= len[i]) { divisions++; if (s[i] % s[j] === 0) { len[i] = len[j] + 1; prev[i] = j; } }
    return { len, prev, divisions };
  }
  /** Mesta lanca koji se završava na mestu i, od najmanjeg člana. */
  const chain = ({ len, prev }, i) => { const out = []; for (let k = len[i]; k > 0; k--) { out.unshift(i); i = prev[i]; } return out; };
  const lastMax = (v) => v.lastIndexOf(Math.max(...v));
  const best = (s) => { const t = table(s); return chain(t, lastMax(t.len)); };
  /** Uzimaj redom svaki broj deljiv poslednjim uzetim. */
  const greedy = (s) => s.reduce((t, x, i) => (!t.length || x % s[t.at(-1)] === 0 ? [...t, i] : t), []);

  // ---------- crtanje ----------
  const CW = 74, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 8) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const fit = (v) => (String(v).length > 4 ? 15 : 18);
  /** Red polja; ključ je sama vrednost, pa se pri uređivanju polja premeštaju. */
  const row = (y, v, look) => v.map((x, i) => mark.cell("v" + x, X(i, v.length), y, CW - 8, 40, x, { size: fit(x), state: look(i) }));
  const under = (key, y, v, n, look) => v.map((t, i) => mark.cell(key + i, X(i, n), y, CW - 8, 34, t ?? "", { size: 16, state: t == null ? "ghost" : look(i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "U svakom paru jedan mora da deli drugi", height: 250,
    lead: "Iz spiska različitih pozitivnih brojeva treba izabrati što više njih, tako da u <b>svakom</b> izabranom paru jedan broj deli drugi bez ostatka.",
    frames({ a }) {
      const s = sorted(a), n = s.length, b = best(s), g = greedy(s), v = b.map((i) => s[i]), f = [];
      f.push({ order: a, note: `brojeva: ${n}`, say: `${plural(n, "Dat je", "Data su", "Dato je")} ${n} ${plural(n, "različit broj", "različita broja", "različitih brojeva")}, bez ikakvog reda. Ako se izabere k brojeva, uslov važi za svaki od k · (k − 1) / 2 parova, a ne samo za susedne.` });
      f.push({ order: s, note: "od najmanjeg ka najvećem", say: "Traži se skup, pa redosled u ulazu nije važan i sme da se promeni. Posle uređivanja za svaki par je jasno ko koga može da deli: samo manji većeg." });
      if (v.length > 2) {
        const [x, y, z] = v;
        f.push({ order: s, arcs: [[b[0], b[1]], [b[1], b[2]]], on: b.slice(0, 3), note: `${y} = ${y / x} · ${x},   ${z} = ${z / y} · ${y}`, say: `Uzmi ${x}, ${y} i ${z}. Broj ${x} deli ${y}, a ${y} deli ${z}. Da li treba proveriti i treći par, ${x} i ${z}?` });
        f.push({ order: s, arcs: [[b[0], b[1]], [b[1], b[2]], [b[0], b[2]]], on: b.slice(0, 3), note: `${z} = ${z / y} · (${y / x} · ${x}) = ${z / x} · ${x}`, say: `Ne treba. Kad se jedno ubaci u drugo, vidi se da je ${z} umnožak broja ${x}. <b>Ko deli poslednjeg, preko njega deli i sve posle.</b> Zato je za nov broj dovoljno pitati samo poslednjeg izabranog.` });
      }
      const short = g.length < b.length;
      f.push({ order: s, on: g, note: `uzimanje redom: ${list(g.map((i) => s[i]))}`, say: `Najprostiji pokušaj: kreni od najmanjeg i uzimaj svaki broj koji je deljiv poslednjim uzetim. Dobije se ${list(g.map((i) => s[i]))}, ukupno ${g.length}. ${short ? "<b>Zamka:</b> prvi koji odgovara ume da zatvori put boljima." : "Ovde je to dovoljno, ali samo slučajno."}` });
      f.push({ order: s, on: b, done: true, answer: v, note: `najviše: ${v.length}`, say: `Najviše može da se izabere <b>${v.length}</b>: ${list(v)}. ${b.at(-1) < n - 1 ? "Najveći broj iz ulaza ne mora da bude među njima. " : ""}Ako ima više skupova te veličine, prihvata se bilo koji.` });
      return f;
    },
    draw(f) {
      const n = f.order.length, on = new Set(f.on ?? []), m = [label("t", X(0, n), 96, "nums"), ...row(108, f.order, (i) => (on.has(i) ? (f.done ? "found" : "active") : f.on ? "dim" : "idle"))];
      (f.arcs ?? []).forEach(([i, j], k) => m.push(mark.arc("a" + k, mid(i, n) + 6, mid(j, n) - 6, 104, { state: k === 2 ? "found" : "active", lift: k === 2 ? 70 : 28 })));
      m.push(center("c", 206, f.note));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 2, 3]")} može da se vrati [1, 2] ili [1, 3], a ne sva tri, jer 2 i 3 ne dele jedan drugog. Za ${code("[1, 2, 4, 8]")} su dobri svi. Vraća se sam skup, a ne samo njegova veličina, i redosled u njemu nije važan.</p>`],
      ["Zašto je posle uređivanja dovoljno pitati poslednjeg", `
        <p>Neka su izabrani brojevi a₁ &lt; a₂ &lt; … &lt; aₖ, i neka svaki deli sledećeg. Treba pokazati da i svaki raniji aᵢ deli svaki kasniji aⱼ.</p>
        <p>Pošto aᵢ deli sledećeg, on je njegov umnožak: aᵢ₊₁ = p · aᵢ. Isto tako je aᵢ₊₂ = q · aᵢ₊₁, a to je q · p · aᵢ. Tako se nastavlja do aⱼ, i svaki je umnožak broja aᵢ. Deljivost se, dakle, prenosi kroz lanac.</p>
        <p>Važi i obrnuto. Ako je u skupu svaki par dobar, onda su dobri i susedi, a manji deli većeg, jer veći broj ne može da deli manji pozitivan. Zato su dobri skupovi i lanci deljivosti <b>ista stvar</b>, i umesto skupa može da se traži lanac.</p>`],
      ["Zašto bez uređivanja ne ide", `
        <p>U redosledu 4, 8, 2 lanac počinje od 4 i 8. Broj 2 nije deljiv sa 8, pa bi provera „da li poslednji deli novog“ rekla ne, iako 2 deli oba. Morao bi da se proverava i drugi smer, a pravo mesto broja 2 je na početku. Uređivanje sve to ukloni.</p>`],
      ["Koliko lanac može da bude dugačak", `
        <p>Svaki sledeći član je bar dvaput veći od prethodnog. Brojevi su najviše 2 · 10⁹, što je manje od 2³¹, pa lanac ima <b>najviše 31 član</b>: 1, 2, 4, … Koliko god ulaz bio veliki, odgovor je mali.</p>`],
      ["Granice", `
        <p>Brojeva je od 1 do 1.000, svi su različiti i pozitivni, do 2 · 10⁹. Podskupova je do 2¹⁰⁰⁰, a parova oko pola miliona.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "svi_lanci", tab: "1. Svi lanci", name: "Svi lanci", file: "take_or_skip", technique: ["Backtracking", "Brute force"], title: "Svaki lanac deljivih brojeva, jedan po jedan", height: 260,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Lanac se produžava svakim većim brojem koji je deljiv poslednjim, pa se korak poništi i proba sledeći. Pamti se najduži.",
    pro: "Pamti samo trenutni i najbolji lanac, i ne može da promaši", con: "Kad ima mnogo delilaca, broj lanaca raste eksponencijalno",
    why: [["Prednost", "Na slučajnim velikim brojevima lanaca skoro i nema, pa nije sporije od tabele."], ["Mana", "Isti nastavak posle istog broja traži ponovo, za svaki put kojim se do njega stiglo."]],
    frames({ a }) {
      const s = sorted(a), n = s.length, visits = [], f = [], TEST = "if chain.last().is_none_or(|last| x % last == 0) {";
      const go = (from, t) => { visits.push(t); for (let i = from; i < n; i++) if (!t.length || s[i] % s[t.at(-1)] === 0) go(i + 1, [...t, i]); };
      go(0, []);
      let top = [], hidden = false;
      f.push({ order: s, seen: 0, best: 0, hl: ["nums.sort_unstable();"], say: "Brojevi se urede, pa lanac može da se gradi od manjeg ka većem. Na početku je prazan, i sme da krene od bilo kog broja." });
      visits.slice(1).forEach((t, k) => {
        const better = t.length > top.length, v = t.map((i) => s[i]);
        if (better) top = t;
        if (k >= DETAIL && !better) { hidden = true; return; }
        f.push({ order: s, on: t, seen: k + 1, best: top.length, hl: better ? [TEST, "best.clone_from(chain);"] : [TEST], say: `${hidden ? "Lanci koji nisu duži od najboljeg su preskočeni na slici. " : ""}${t.length === 1 ? `Lanac počinje brojem ${v[0]}.` : `${v.at(-1)} je deljivo sa ${v.at(-2)}, pa je lanac ${list(v)}.`}${better ? (k ? " <b>To je najduži do sada.</b>" : " Prvi je, pa je za sada i najduži.") : ""}` });
        hidden = false;
      });
      f.push({ order: s, on: top, seen: visits.length - 1, best: top.length, done: true, answer: top.map((i) => s[i]), hl: ["extend(&nums, &mut Vec::new(), &mut best);"], say: `Najduži je <b>${list(top.map((i) => s[i]))}</b>. Lanaca ima ${visits.length - 1}, i svaki je napravljen posebno.` });
      return f;
    },
    draw(f) {
      const n = f.order.length, on = new Set(f.on ?? []);
      return [label("t", X(0, n), 48, "nums, uređeno"), ...row(60, f.order, (i) => (on.has(i) ? (f.done ? "found" : "active") : f.on ? "dim" : "idle")),
        center("c", 150, f.on ? `lanac: ${list(f.on.map((i) => f.order[i]))}` : "lanac je prazan"), label("s", W / 2, 192, `napravljeno lanaca: ${f.seen}`, { anchor: "middle" }), label("b", W / 2, 222, `najduži do sada: ${f.best}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} nad jednim zajedničkim nizom: dodaj broj, istraži sve što može posle njega, skloni ga i probaj sledeći. Od svih podskupova se obilaze samo oni koji su dobri, jer se loš nikad i ne započne.</p>`],
      ["Zašto je tačno", `
        <p>Svaki dobar skup je, kad se uredi, lanac u kom svaki član deli sledećeg. Funkcija posle svakog broja proba <b>sve</b> veće koji su njime deljivi, pa će doći i do tog lanca. Najduži se zapamti kad se prvi put pojavi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ)</b> u najgorem slučaju: ako su brojevi 1, 2, 4, 8, …, svaki podskup je lanac. Takvih brojeva u <code>i32</code> ima najviše 31, ali i to je dve milijarde lanaca. Kad skoro niko nikoga ne deli, lanaca je oko n, i ostaje samo provera svih parova.</p>
        <p><b>Memorija, O(n)</b>, a zapravo i manje: lanac i dubina rekurzije nikad ne prelaze 31.</p>`],
      ["Šta se radi uzalud", `
        <p>Najduži nastavak posle broja 12 je isti, bilo da se do njega stiglo preko 3 ili preko 4. Ovde se traži oba puta. Dovoljno je zapamtiti ga jednom za svaki broj, a to rade sledeća dva rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>best.clone_from(chain)</code> prepisuje sadržaj u već zauzetu memoriju, dok bi <code>*best = chain.clone()</code> svaki put zauzelo novu.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_none_or")} spaja „lanac je prazan“ i „poslednji deli broj“ u jedan uslov.</li>
        <li><code>&amp;rest[i + 1..]</code> je pogled na ostatak niza, bez prepisivanja. Za poslednje mesto je prazan, i to nije greška.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const dp = {
    id: "tabela", tab: "2. Tabela", name: "Tabela po poslednjem članu", file: "best_ending_here", technique: ["Dynamic programming", "Sorting"], title: "Najduži lanac koji se završava baš ovim brojem", height: 340,
    time: "O(n²)", space: "O(n)",
    lead: "Za svaki broj, od najmanjeg, traži se delilac sa najdužim lancem. Uz dužinu se pamti i na kom je mestu taj delilac, da bi se lanac na kraju pročitao unazad.",
    pro: "Kratko, i isti oblik radi za svaki uslov koji se prenosi duž lanca", con: "Pregleda sve manje brojeve, i one koji su preveliki da bi bili delioci",
    why: [["Prednost", "Dva obična niza i dve petlje, bez rekurzije."], ["Mana", "Delioca traži od najmanjeg broja, pa dugačke lance nađe tek na kraju."]],
    frames({ a }) {
      const s = sorted(a), n = s.length, t = table(s), { len, prev } = t, f = [], IF = "if lengths[j] >= lengths[i] && nums[i] % nums[j] == 0 {";
      f.push({ order: s, made: 1, at: 0, hl: ["let mut lengths = vec![1; nums.len()];", "let mut previous: Vec<usize> = (0..nums.len()).collect();"], say: `Brojevi su uređeni. Svaki je za početak lanac za sebe, dužine 1, i prethodnik mu je on sam. Za najmanji, ${s[0]}, tako i ostaje.` });
      for (let i = 1; i < n; i++) {
        const div = range(i).filter((j) => s[i] % s[j] === 0), from = prev[i], alone = from === i;
        f.push({ order: s, made: i + 1, at: i, div, from: alone ? null : from, hl: alone ? [IF] : [IF, "previous[i] = j;"], say: alone ? `Broj ${s[i]}: nijedan manji ga ne deli, pa ostaje sam, dužina 1.` : `Broj ${s[i]}: ${plural(div.length, "deli ga", "dele ga", "deli ga")} ${list(div.map((j) => s[j]))}. ${div.length > 1 ? `Najduži lanac ima ${s[from]}, dužine ${len[from]}` : `Njegov lanac ima dužinu ${len[from]}`}, pa je ovde <b>${len[i]}</b>.${from !== div.at(-1) && len[div.at(-1)] < len[from] ? ` Najbliži delilac, ${s[div.at(-1)]}, nije i najbolji.` : ""}` });
      }
      const end = lastMax(len), c = chain(t, end);
      f.push({ order: s, made: n, picked: [end], hl: ["max_by_key(|&i| lengths[i])"], say: `Najveća dužina je ${len[end]}, kod broja ${s[end]}. ${end < n - 1 ? `Nije poslednja u nizu: ${s[n - 1]} ima samo ${len[n - 1]}.` : "Ovde je baš poslednja, ali ne mora da bude."} Sada treba i sam lanac.` });
      f.push({ order: s, made: n, picked: c, done: true, answer: c.map((i) => s[i]).reverse(), hl: ["at = previous[at];"], say: `Unazad po prethodnicima: ${c.map((i) => s[i]).reverse().join(" ← ")}. Odgovor ima <b>${c.length}</b> ${plural(c.length, "član", "člana", "članova")}. Do njega ${plural(t.divisions, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${t.divisions} ${plural(t.divisions, "deljenje", "deljenja", "deljenja")} za ${(n * (n - 1)) / 2} ${plural((n * (n - 1)) / 2, "par", "para", "parova")}${t.divisions < (n * (n - 1)) / 2 ? ", jer se kraći lanci preskaču bez deljenja" : ""}.` });
      return f;
    },
    draw(f) {
      const s = f.order, n = s.length, { len, prev } = table(s), on = new Set(f.picked ?? []), div = new Set(f.div ?? []);
      const m = [label("t", X(0, n), 96, "nums"), ...row(108, s, (i) => (on.has(i) ? "found" : i === f.at ? "active" : div.has(i) ? "compare" : f.done ? "dim" : f.at != null && i > f.at ? "idle" : "seen")),
        label("l", X(0, n), 176, "lengths: najduži lanac do tu"), ...under("l", 186, len.map((v, i) => (i < f.made ? v : null)), n, (i) => (on.has(i) ? "found" : i === f.at ? "active" : i === f.from ? "compare" : "seen")),
        label("p", X(0, n), 246, "prethodnik; crtica znači da ga nema"), ...under("p", 256, prev.map((v, i) => (i < f.made ? (v === i ? "–" : s[v]) : null)), n, (i) => (on.has(i) && f.done ? "found" : i === f.at ? "active" : "seen"))];
      if (f.from != null) m.push(mark.arc("from", mid(f.from, n), mid(f.at, n), 104, { state: "active" }));
      if (f.done) f.picked.slice(1).forEach((j, k) => m.push(mark.arc("c" + k, mid(f.picked[k], n) + 5, mid(j, n) - 5, 104, { state: "found" })));
      m.push(label("c", W / 2, 324, f.from != null ? `${len[f.from]} + 1 = ${len[f.at]}` : f.at != null ? "nema delioca: 1" : f.done ? `članova: ${f.picked.length}` : `najveća dužina: ${len[f.picked[0]]}`, { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>„Najduži lanac među prvih i brojeva“ ne kaže čime se lanac završava, pa ni šta može da dođe posle. Zato se pitanje suzi: najduži lanac koji se <b>završava baš brojem</b> na mestu i. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}, sa istim izborom kao u zadatku <a href="../leetcode_0300_longest_increasing_subsequence/index.html#po_poslednjem">Longest Increasing Subsequence</a>. Samo je „manji od“ zamenjeno sa „deli“.</p>`],
      ["Zašto je tačno", `
        <p>Lanac koji se završava brojem x ima ispred njega neki njegov delilac y, ili nema ništa. Kad se x ukloni, ostane lanac koji se završava na y. Najduži takav je već u tabeli, jer je y manji i ranije obrađen. Zato je dovoljno uzeti najbolji y i dodati jedan. Da x posle y ne kvari ništa pokazuje dokaz iz scene „Zadatak“: ko deli y, deli i x.</p>`],
      ["Zašto se pamti prethodnik", `
        <p>Dužina nije dovoljna, jer se vraća sam skup. Uz svaki broj se zapiše mesto iz kog je produžen. Od kraja najdužeg lanca se onda ide unazad, tačno onoliko koraka koliko je dužina. Čuvanje celog lanca uz svaki broj bi radilo isto, ali uz stalno prepisivanje.</p>`],
      ["Redosled dva uslova", `
        <p>Deljenje je na ovom procesoru višestruko skuplje od poređenja. Zato se prvo pita da li bi lanac uopšte bio duži, a tek onda da li je broj deljiv. Kad je jedan dobar delilac nađen, svi sa kraćim lancem se preskaču bez deljenja. Rezultat je isti, a koliko se dobija piše u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: parova je n · (n − 1) / 2, za 1.000 brojeva 499.500. Uređivanje, O(n log n), je prema tome zanemarljivo. <b>Memorija, O(n)</b>: dve vrednosti po broju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("max-by-key", "max_by_key")} za jednake vrednosti vraća poslednju. Ovde je svejedno, jer se prihvata bilo koji najduži skup.</li>
        <li>${concept("let-else", "let else")} obrađuje prazan ulaz, za koji najveće vrednosti nema. LeetCode ga ne daje.</li>
        <li><code>previous[i] = i</code> za prve članove znači da nikakav poseban znak za „nema“ nije potreban.</li></ul>`],
    ],
  };

  // ---------- 3. grupe ----------
  const FIND = "small.position(|(y, _)| x % y == 0)", RH = 30, GY = 122;
  /** Isto što i Rust: za svaki broj koje su grupe pregledane, šta je deljeno i gde je nađen delilac. */
  function grouped(s) {
    const groups = [], steps = [];
    for (const x of s) {
      const tried = [], big = []; let level = 0, prev = 0, hit = null;
      for (let k = groups.length - 1; k >= 0 && !hit; k--) for (let i = 0; i < groups[k].length; i++) {
        const y = groups[k][i].x;
        if (y > Math.floor(x / 2)) { big.push(...groups[k].slice(i).map((e) => e.x)); break; }
        tried.push(y);
        if (x % y === 0) { level = k + 1; prev = i; hit = y; break; }
      }
      const before = groups.map((g) => g.map((e) => e.x));
      (groups[level] ??= []).push({ x, prev });
      steps.push({ x, tried, big, hit, level, before, after: groups.map((g) => g.map((e) => e.x)) });
    }
    const out = []; let at = 0;
    for (const g of [...groups].reverse()) { out.push(g[at].x); at = g[at].prev; }
    return { steps, answer: out, divisions: steps.reduce((c, t) => c + t.tried.length, 0) };
  }
  const byLength = {
    id: "grupe", tab: "3. Grupe po dužini", name: "Grupe po dužini lanca", file: "by_length", best: true, technique: ["Dynamic programming", "Sorting"], title: "Prvo pitaj one sa najdužim lancem", height: 440,
    time: "O(n²)", space: "O(n)",
    lead: "Brojevi se slažu u grupe po dužini svog najdužeg lanca. Za nov broj se delilac traži od grupe sa najdužim lancima, i <b>prvi nađeni je odmah najbolji</b>.",
    pro: "Staje na prvom deliocu, i ne deli brojevima većim od polovine", con: "Svaka grupa je poseban niz, pa je za desetak brojeva sporije od tabele",
    why: [["Zašto je izabrano", "Ista složenost kao tabela, a najmanje deljenja, i najbrže na velikom ulazu."], ["Ključ", "Pravi delilac broja x nije veći od x / 2, a prvi nađen u najvišoj grupi se ne može popraviti."]],
    frames({ a }) {
      const s = sorted(a), { steps, answer, divisions } = grouped(s), f = []; let toldBig = false, toldHit = false;
      f.push({ order: s, groups: [], done: [], hl: ["let mut groups: Vec<Vec<(i32, usize)>> = Vec::new();"], note: "grupa još nema", say: "Brojevi su uređeni, a grupa još nema. U grupi za dužinu k će biti brojevi čiji najduži lanac ima tačno k članova." });
      steps.forEach((t, i) => {
        const big = t.big.length && !toldBig, first = t.hit != null && !toldHit;
        if (t.before.length) f.push({ order: s, at: i, groups: t.before, tried: t.tried, big: t.big, hit: t.hit, hl: t.tried.length ? [FIND] : ["let mut small = group.iter().take_while(|(y, _)| *y <= x / 2);"], note: t.hit != null ? `${t.x} = ${t.x / t.hit} · ${t.hit}` : `${t.x}: nema delioca`, say: `Broj ${t.x}. ${t.tried.length ? `Od najduže grupe naniže se ${plural(t.tried.length, "proba", "probaju", "proba")} ${list(t.tried)}. ` : ""}${big ? `${plural(t.big.length, "Broj", "Brojevi", "Brojevi")} ${list(t.big)} ${plural(t.big.length, "se preskače, jer je veći", "se preskaču, jer su veći", "se preskaču, jer su veći")} od ${t.x} / 2 = ${Math.floor(t.x / 2)}, a delilac manji od samog broja ne može da bude veći od polovine. ` : ""}${t.hit != null ? `${t.x} je deljivo sa <b>${t.hit}</b>, i traženje staje.${first ? " Sve ostalo je u istoj ili nižoj grupi, pa ne može da da duži lanac." : ""}` : "Delioca nema."}` });
        if (t.big.length) toldBig = true; if (t.hit != null) toldHit = true;
        const opens = t.after.length > t.before.length;
        f.push({ order: s, at: i, groups: t.after, placed: t.x, hl: opens ? ["groups.push(Vec::new());", "groups[level].push((x, previous));"] : ["groups[level].push((x, previous));"], note: `${t.x} ide u grupu ${t.level + 1}`, say: `${t.hit != null ? `Lanac se produžava sa ${t.level} na ${t.level + 1}` : "Lanac je samo taj broj"}, pa ${t.x} ide u grupu ${t.level + 1}.${opens && i ? " Tolikog lanca do sada nije bilo, i otvara se nova grupa." : ""}` });
      });
      f.push({ order: s, groups: steps.at(-1).after, path: answer, finish: true, answer, hl: ["for group in groups.iter().rev() {", "at = previous;"], note: answer.join(" ← "), say: `Iz najviše grupe se uzme bilo koji broj, a uz svaki piše koji mu je delilac u grupi ispod. Odgovor je <b>${list(answer)}</b>, uz ${divisions} ${plural(divisions, "deljenje", "deljenja", "deljenja")}, dok ih je u tabeli bilo ${table(s).divisions}.` });
      return f;
    },
    draw(f) {
      const s = f.order, tried = new Set(f.tried ?? []), big = new Set(f.big ?? []), path = new Set(f.path ?? []);
      const m = [label("t", X(0, s.length), 24, "nums, uređeno"), ...row(34, s, (i) => (f.finish ? (path.has(s[i]) ? "found" : "dim") : i === f.at ? "active" : f.at != null && i < f.at ? "seen" : "idle"))];
      if (f.groups.length) m.push(label("g", 24, GY - 10, "grupe, po dužini najdužeg lanca"));
      f.groups.forEach((g, k) => {
        m.push(label("n" + k, 24, GY + k * RH + 18, `dužina ${k + 1}`, { size: 13 }));
        g.forEach((x, i) => m.push(mark.cell("g" + x, 112 + i * 70, GY + k * RH, 64, RH - 5, x, { size: 14, state: path.has(x) ? "found" : f.finish ? "dim" : x === f.placed ? "active" : x === f.hit ? "found" : tried.has(x) ? "compare" : big.has(x) ? "ghost" : "seen" })));
      });
      m.push(center("c", 422, f.note, 16));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Tabela za svaki broj traži delioca sa <b>najdužim</b> lancem, ali manje brojeve obilazi po veličini. Dugački lanci su među njima razbacani. Ako se brojevi umesto toga drže u grupama po dužini lanca, može da se krene od najduže. Čim se u njoj nađe delilac, bolji ne postoji.</p>`],
      ["Zašto je prvi nađeni najbolji", `
        <p>U grupi k su brojevi čiji najduži lanac ima tačno k članova. Ako u višim grupama nema delioca broja x, nijedan lanac duži od k se ne završava deliocem broja x. Zato je sa deliocem iz grupe k dužina k + 1 najveća moguća, svejedno koji je iz te grupe.</p>`],
      ["Zašto je dovoljna polovina", `
        <p>Ako y deli x i y nije x, količnik je bar 2, pa je y najviše x / 2. Brojevi se u grupe dodaju od manjeg ka većem, dakle svaka grupa je uređena. Zato čim se naiđe na broj veći od polovine, ostatak grupe može da se preskoči.</p>`],
      ["Zašto ne može i binarna pretraga", `
        <p>U zadatku <a href="../leetcode_0300_longest_increasing_subsequence/index.html#repovi">Longest Increasing Subsequence</a> iz svake grupe je dovoljno pamtiti samo najmanji kraj, jer sve što može posle većeg može i posle manjeg. Kod deljivosti to ne važi. Neka su u istoj grupi 4 i 6. Broj 4 je manji, ali 18 može samo posle 6, a 8 samo posle 4. Nijedan ne zamenjuje drugog, pa cela grupa mora da ostane i da se pregleda redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Kad niko nikoga ne deli, svi su u prvoj grupi, i za svaki broj se probaju svi koji nisu veći od njegove polovine. Kad delilaca ima mnogo, traženje staje rano. <b>Memorija, O(n)</b>: svaki broj je u tačno jednoj grupi, uz mesto svog prethodnika. Grupa je najviše 31.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take-while", "take_while")} staje na prvom broju većem od polovine, a ${concept("position", "position")} na prvom deliocu. Zajedno daju mesto u grupi, bez brojača.</li>
        <li><code>groups.iter().enumerate().rev()</code> ide od najduže grupe, a brojevi grupa ostaju pravi. Obrnut redosled, <code>rev().enumerate()</code>, bi ih brojao od kraja.</li>
        <li>Prethodnik je mesto u grupi ispod, a ne veza ka broju. Zato grupe smeju da rastu i da se premeštaju u memoriji.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 368, title: "Largest Divisible Subset", difficulty: "Srednje", url: "https://leetcode.com/problems/largest-divisible-subset/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: najveći skup međusobno deljivih brojeva se u programima ne traži; najduži lanac po uslovu koji se prenosi je isti postupak kao na kartici najmanje-premestanja",
      summary: "Najveći skup brojeva u kom u svakom paru jedan deli drugi.",
      topics: ["Array", "Dynamic programming", "Math", "Subsets"],
      techniques: ["Backtracking", "Brute force", "Dynamic programming", "Sorting"],
      structures: ["Vec"],
      rust: ["is_some_and and is_none_or", "let else", "max_by_key", "position", "push and pop", "rev", "take_while"],
    },
    input: {
      fields: [{ id: "a", label: "brojevi", size: 40 }],
      presets: [
        { label: "Uzimanje redom greši", values: { a: "16, 3, 50, 9, 48, 4, 12, 8" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3" } },
        { label: "LeetCode 2: svi su dobri", values: { a: "1, 2, 4, 8" } },
        { label: "Niko nikoga ne deli", values: { a: "11, 7, 13, 5" } },
        { label: "Više najdužih", values: { a: "6, 2, 3, 12, 18, 36" } },
        { label: "Najduži lanac na slici", values: { a: "256, 1, 64, 4, 32, 2, 128, 16, 8" } },
        { label: "Jedan broj", values: { a: "7" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`brojevi: za prikaz treba od 1 do ${MAX_N}, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s < 1 || +s > MAX_V)) throw new Error(`brojevi: za prikaz treba celi, od 1 do ${MAX_V}.`);
        const a = items.map(Number);
        if (new Set(a).size < a.length) throw new Error("brojevi: svi moraju da budu različiti.");
        return { a };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 1 + r(MAX_N), top = [12, 40, 200, MAX_V][r(4)], set = new Set();
        while (set.size < n) set.add(1 + r(top));
        return { a: [...set].sort(() => rnd() - 0.5) };
      },
      /** Nezavisno od scena: svaki podskup se proverava po parovima; odgovor mora da bude dobar i iste veličine kao najveći. */
      valid({ a }, ans) {
        const good = (v) => v.every((x, i) => v.slice(0, i).every((y) => x % y === 0 || y % x === 0));
        if (new Set(ans).size < ans.length || !ans.every((x) => a.includes(x)) || !good(ans)) return false;
        for (let mask = 1; mask < 1 << a.length; mask++) { const v = a.filter((_, i) => (mask >> i) & 1); if (v.length > ans.length && good(v)) return false; }
        return true;
      },
    },
    scenes: [task, brute, dp, byLength],
    compare: {
      nLabel: "koliko brojeva",
      layouts: [["random", "slučajni do 2 · 10⁹"], ["dense", "svi od 1 do n"], ["smooth", "mnogo delilaca"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, u slučajnom redosledu. „Mnogo delilaca“ su slučajni proizvodi činilaca 2, 3, 5 i 7. U vreme ulazi i uređivanje. Svi lanci za 100 i više takvih brojeva nisu mereni.",
      verdictTitle: "Izabrano: grupe po dužini lanca",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 1000), d = at("dense", 1000), s = at("smooth", 1000);
        const names = { take_or_skip: "svi lanci", best_ending_here: "tabela" }, kinds = { random: "slučajni", dense: "od 1 do n", smooth: "mnogo delilaca" };
        const loses = Object.keys(names).flatMap((k) => Object.keys(kinds).flatMap((l) => { const e = bench[l].filter((e) => e[k] != null && e[k] < e.by_length * 0.95).at(-1); return e ? [`${names[k]}, ${kinds[l]}, do n = ${num(e.n)}: tu ${t(e[k])} prema ${t(e.by_length)}`] : []; }));
        return `<p>Za 1.000 brojeva mu treba ${t(r.by_length)} kad skoro niko nikoga ne deli, a ${t(s.by_length)} kad delilaca ima mnogo. Sva tri rešenja su tačna, a po najgorem slučaju su tabela i grupe izjednačene.</p>
        <ul><li><b>Zašto ne svi lanci:</b> za brojeve od 1 do 1.000 traju ${t(d.take_or_skip)}, ${x(d.take_or_skip, d.by_length)} puta duže. Na slučajnim velikim brojevima lanaca skoro nema, i tamo su izjednačeni sa tabelom: ${t(r.take_or_skip)} prema ${t(r.best_ending_here)}.</li>
        <li><b>Zašto ne tabela:</b> za 1.000 brojeva je sporija ${x(r.best_ending_here, r.by_length)}, ${x(d.best_ending_here, d.by_length)} i ${x(s.best_ending_here, s.by_length)} puta, redom po rasporedima iz grafikona.</li>
        <li><b>Odakle dolazi razlika:</b> deo je samo preskakanje brojeva većih od polovine. Tabela sa tim dodatkom traje ${t(r.half_table)}, ${t(d.half_table)} i ${t(s.half_table)}. Na slučajnim brojevima je to sve što grupe donose, a kad delilaca ima, ostatak dolazi od traženja po dužini.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `na malom ulazu, jer se svaka grupa posebno zauzima u memoriji: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta je zajedničko", `
          <p>Sva tri rešenja počivaju na istom dokazu: posle uređivanja je dobar skup isto što i lanac u kom svaki član deli sledećeg. Razlikuju se samo po tome kako traže najduži lanac.</p>
          <table><thead><tr><th>rešenje</th><th>šta pamti za svaki broj</th><th>kojim redom traži delioca</th></tr></thead><tbody>
          <tr><td>svi lanci</td><td>ništa</td><td>svaki put ispočetka</td></tr>
          <tr><td>tabela</td><td>dužinu i prethodnika</td><td>od najmanjeg broja</td></tr>
          <tr><td>grupe</td><td>dužinu (mesto grupe) i prethodnika</td><td>od najdužeg lanca</td></tr></tbody></table>`],
        ["Cena jednog deljenja", `
          <p>Kod ovih petlji se skoro sve vreme troši na ostatak pri deljenju, jednu od najsporijih operacija nad celim brojevima. Zato vredi svako deljenje koje se izbegne. Tabela koja deli za svaki par, bez prethodnog poređenja dužina, izmerena je uz ostale. Na slučajnim brojevima nema razlike, jer su sve dužine jednake. Kad delilaca ima, poređenje dužina uštedi oko trećine vremena.</p>`],
        ["Kada je lakše nego što izgleda", `
          <p>Najgori slučaj za svako rešenje traži da brojevi budu gusto povezani deljivošću. Slučajni veliki brojevi to nisu: među 1.000 slučajnih brojeva do 2 · 10⁹ obično nema nijednog para u kom jedan deli drugi, pa je odgovor 1. Program koji je proban samo na takvim podacima ne otkriva da je broj lanaca eksponencijalan.</p>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0300_longest_increasing_subsequence/index.html">Longest Increasing Subsequence</a>: isti oblik, ali je uslov „veći od“ uređen u jednom smeru, pa može i brže od O(n²).</li>
          <li><a href="../leetcode_0354_russian_doll_envelopes/index.html">Russian Doll Envelopes</a>: i tamo prvo uređivanje učini da je dovoljno gledati poslednjeg.</li></ul>
          <p>Zajedničko pravilo: ako se uslov prenosi (iz „a pre b“ i „b pre c“ sledi „a pre c“), dovoljno je proveravati susede. Ako se ne prenosi, mora se proveravati svaki par, i ovakva tabela ne važi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa ${concept("memoizacija", "pamćenjem")}.</b> Za svaki broj najduži nastavak naviše, zapamćen. To je tabela popunjena drugim redom, sa istim brojem parova.</li>
          <li><b>Traženje delilaca u ${concept("hes-tabela", "heš tabeli")}.</b> Za svaki broj se nabroje svi njegovi delioci i potraže u tabeli. Za broj od dve milijarde je to do 44.721 proba, a ovde ima najviše 1.000 kandidata, pa se ne isplati.</li>
          <li><b>Čuvanje celog lanca uz svaki broj.</b> Kod je kraći za jednu petlju, ali se lanci stalno prepisuju.</li>
          <li><b>Tabela sa granicom na polovini.</b> Ista tabela, sa jednim prekidom petlje više. Izmerena je, i brojke su u obrazloženju izbora.</li></ul>`],
      ],
    },
  });
})();
