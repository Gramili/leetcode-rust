// Longest Repeating Character Replacement: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const changes = (n) => `${n} ${plural(n, "izmena", "izmene", "izmena")}`;
  const needs = (n) => `${n} ${plural(n, "izmenu", "izmene", "izmena")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const S = 50, GAP = 8, Y = 92, MAX = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);

  // ---------- račun ----------
  const tally = (t) => { const c = {}; for (const x of t) c[x] = (c[x] ?? 0) + 1; return c; };
  /** Najčešće slovo dela i koliko ga ima: [slovo, broj]. */
  const top1 = (t) => Object.entries(tally(t)).reduce((b, e) => (e[1] > b[1] ? e : b), ["", 0]);
  const cost = (t) => t.length - top1(t)[1];
  /** Prvi najduži dobar deo, po definiciji: [početak, dužina]. */
  const LONGEST = (s, k) => {
    let best = [0, 0];
    for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (cost(s.slice(from, to)) <= k && to - from > best[1]) best = [from, to - from];
    return best;
  };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const top = (a, b) => [label("tl", W / 2 - 14, 30, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 30, b, { cls: "strong", size: 16 })];
  /** Tekst kao red polja, a prozor [l, r] kao okvir. `f.over`: traži previše izmena. `f.keep`: slovo koje ostaje, pa su ostala isprekidana. */
  function row(s, f) {
    const n = s.length, m = [], inside = (i) => f.l != null && i >= f.l && i <= f.r;
    if (f.l != null && f.r >= f.l) m.push(mark.cell("window", left(f.l, n) - 4, Y - 4, (f.r - f.l + 1) * (S + GAP) - GAP + 8, S + 8, "", { state: f.answer ? "found" : f.over ? "compare" : "active" }));
    [...s].forEach((c, i) => {
      const state = f.gone?.includes(i) ? "compare" : !inside(i) ? (f.l != null && (i < f.l || f.answer) ? "dim" : "idle") : f.keep && c !== f.keep ? "ghost" : f.answer ? "found" : f.keep ? "seen" : "idle";
      m.push(mark.cell("c" + i, left(i, n), Y, S, S, c, { sub: i, size: 20, state }));
    });
    return m;
  }
  const ends = (s, f) => (f.answer ? [] : [
    ...(f.l != null && f.l < s.length ? [mark.pointer("L", left(f.l, s.length) + 13, Y - 12, "L", { down: true, state: "active" })] : []),
    ...(f.r != null && f.r >= 0 ? [mark.pointer("R", left(f.r, s.length) + S - 13, Y - 12, "R", { down: true, state: f.over ? "compare" : "active" })] : []),
  ]);
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const answerFrame = (s, k) => { const [l, len] = LONGEST(s, k), [keep] = top1(s.slice(l, l + len)); return { l, r: l + len - 1, keep, answer: [len] }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najduži deo koji se popravi sa k izmena", height: 230,
    lead: "Dat je tekst <code>s</code> od velikih slova i broj <code>k</code>. Najviše <code>k</code> slova sme da se zameni bilo kojim drugim. Vrati <b>dužinu</b> najdužeg dela koji tada može da bude od jednog istog slova.",
    frames({ s, k }) {
      const [from, len] = LONGEST(s, k), part = s.slice(from, from + len), [keep, many] = top1(part), f = [];
      f.push({ title: "ceo tekst", note: `sme najviše ${changes(k)}`, say: `Slova se ne menjaju stvarno. Pita se samo koliko dug deo <b>bi mogao</b> da postane od jednog slova, ako sme najviše ${changes(k)}.` });
      const [c, n] = top1(s);
      f.push({ l: 0, r: s.length - 1, keep: c, over: s.length - n > k, title: "ceo tekst", note: `ostaje ${c}: treba ${changes(s.length - n)}`, say: `Koje slovo ostaje? Uvek ono kog u delu ima najviše, jer se tada menja najmanje drugih. U celom tekstu je to ${code(c)}, ${n} od ${s.length}, pa treba ${changes(s.length - n)}${s.length - n > k ? `. To je više od ${k}` : ", i to je dozvoljeno"}.` });
      f.push({ l: from, r: from + len - 1, keep, title: "najduži deo", note: `${len} − ${many} = ${len - many}, najviše ${k}`, say: `Zato važi pravilo: <b>dužina dela − broj najčešćeg slova = potreban broj izmena</b>. Za ${code(part)} je to ${len} − ${many} = ${len - many}, što je dozvoljeno.` });
      if (len < s.length) {
        const [l, r] = from + len < s.length ? [from, from + len] : [from - 1, from + len - 1], big = s.slice(l, r + 1), [k2, m2] = top1(big);
        f.push({ l, r, keep: k2, over: true, title: "za jedan duži", note: `${big.length} − ${m2} = ${big.length - m2}, a sme ${k}`, say: `Za jedno slovo duži deo, ${code(big)}, traži ${big.length} − ${m2} = ${needs(big.length - m2)}. Kad je deo jednom predug, predugi su i <b>svi koji ga sadrže</b>: novo slovo dužinu uvek poveća za jedan, a broj najčešćeg najviše za jedan.` });
      }
      f.push({ ...answerFrame(s, k), title: "odgovor", note: `${len}`, say: `Vraća se samo dužina: <b>${len}</b>. Isprekidana slova su ona koja bi se menjala.` });
      return f;
    },
    draw: (f, { s, k }) => [...top(`k = ${k}`, f.title), ...row(s, f), note(206, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>s = "ABAB",    k = 2  ->  4    (sve u A, ili sve u B)
s = "AABABBA", k = 1  ->  4    (AABA u A, ili BABB u B)</pre>
        <p>Deo je neprekidan. Koje slovo ostaje, bira onaj ko menja, i može da bude drugačije za svaki deo.</p>`],
      ["Od menjanja do brojanja", `
        <p>O samim izmenama ne treba razmišljati. U delu dužine L u kom se najčešće slovo javlja m puta, ostalih je L − m, i svako traži tačno jednu izmenu. Deo je <b>dobar</b> ako je L − m ≤ k. Zadatak je time: najduži dobar deo.</p>`],
      ["Osobina na kojoj sve počiva", `
        <p>Kad se delu doda jedno slovo, L poraste za 1, a m za 0 ili 1. Razlika L − m zato <b>nikad ne opada</b>. Deo koji nije dobar ne može produžavanjem da postane dobar, a svaki deo dobrog dela je i sam dobar. To je uslov za ${concept("klizni-prozor", "klizni prozor")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 100.000 slova, samo A–Z.</li><li>k je od 0 do dužine teksta.</li></ul><p>Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>k = 0.</b> Tada se traži najduži niz istih slova, i odgovor je bar 1.</li>
        <li><b>k je bar n − 1.</b> Odgovor je ceo tekst, a ne k + 1. Izmena sme da ostane neiskorišćena.</li>
        <li><b>Slovo koje ostaje nije uvek ono na početku</b>, a ni ono koje je najčešće u celom tekstu.</li></ul>`],
      ["Tri rešenja", `
        <ol><li>Svi delovi: iz svakog početka dokle ide.</li><li>Prozor za svako slovo: unapred se kaže koje ostaje.</li><li>Jedan prozor koji se nikad ne skuplja.</li></ol>
        <p>Srodni su ${problem("0003", "longest_substring", "zadatak 3")} (nijedno slovo dvaput), ${problem("0340", "longest_k_distinct", "340")} (najviše k vrsta) i ${problem("0395", "longest_substring_at_least_k_repeating", "395")} (svako slovo bar k puta, gde prozor više nije dovoljan).</p>`],
    ],
  };

  // ---------- 1. svi delovi ----------
  const brute = {
    id: "svi_delovi", tab: "1. Svi delovi", name: "Svi delovi", file: "brute_force", technique: ["Brute force", "Counting"], title: "Iz svakog početka dokle ide", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki položaj se isprobava kao početak. Deo se produžava slovo po slovo, a vode se brojači i najveći među njima.",
    pro: "Prati definiciju, i nema stanja koje se prenosi između početaka", con: "Dug dobar deo se čita ponovo za svaki svoj početak",
    why: [["Prednost", "Kad su dobri delovi kratki, prekida se rano i nije sporo."], ["Mana", "Ako je ceo tekst dobar, za 100.000 slova je to pet milijardi koraka."]],
    frames({ s, k }) {
      const n = s.length, f = [];
      let best = 0, reads = 0, told = false;
      f.push({ best, start: -1, hl: ["for start in 0..bytes.len()"], say: `Početak ide od 0 do ${n - 1}. Za svaki se brojači prave iznova. Najveći brojač ne mora da se traži: samo onaj koji je upravo porastao može da ga prestigne.` });
      for (let i = 0; i < n; i++) {
        let to = i;
        while (to < n && cost(s.slice(i, to + 1)) <= k) to++;
        const part = s.slice(i, to), len = to - i, better = len > best, cut = to < n;
        reads += len + (cut ? 1 : 0);
        if (better) best = len;
        f.push({ best, start: i, l: i, r: to - 1, keep: top1(part)[0], hl: cut ? ["if len - most > k"] : ["best = best.max(len);"], say: `Od ${i}: ${code(part)}. ${cut ? `Sa sledećim slovom, ${code(s[to])}, deo bi tražio ${needs(cost(s.slice(i, to + 1)))}, pa je tu kraj.` : "Stiglo se do kraja teksta."} Dužina ${len}${better ? ", najveća do sada" : ""}.${!told && i && len > 2 ? (told = true, " Skoro sva ova slova je pročitao i prethodni početak.") : ""}` });
      }
      f.push({ ...answerFrame(s, k), best, hl: ["pub fn character_replacement"], say: `Najduže je <b>${best}</b>. Za ${n} ${plural(n, "slovo", "slova", "slova")} teksta je bilo ${reads} ${plural(reads, "čitanje", "čitanja", "čitanja")}.` });
      return f;
    },
    draw: (f, { s }) => [...top(f.answer ? "gotovo" : f.start < 0 ? "početak: –" : `početak: ${f.start}`, `najduže do sada: ${f.best}`), ...row(s, f), ...(f.answer || f.start < 0 ? [] : [mark.pointer("L", left(f.start, s.length) + S / 2, Y - 12, "start", { down: true, state: "active" })]), note(206, f.keep ? `ostaje ${f.keep}` : "")],
    article: [
      ["Ideja", `<p>Najduži dobar deo negde počinje. Ako se sa svakog mesta ide dokle može, taj početak ne može da se propusti. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto sme da se stane", `<p>Razlika dužine i najčešćeg slova produžavanjem ne opada. Čim pređe k, prelazi ga i svaki duži deo sa istim početkom, pa ${code("break")} ne gubi ništa.</p>`],
      ["Najčešće slovo bez pretrage", `<p>U ovom rešenju brojači samo rastu. Zato je najveći uvek ili dosadašnji, ili onaj koji je upravo povećan, i dovoljno je jedno poređenje umesto prolaza kroz 26 brojača. U prozoru iz kog slova i <b>izlaze</b> to više ne važi, i oko toga se vrti treće rešenje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · D)</b>, gde je D dužina najdužeg dobrog dela; u najgorem slučaju O(n²). <b>Memorija, O(1)</b>: 26 brojača.</p>`],
      ["Detalji u Rustu", `<ul><li><code>(1..).zip(&amp;bytes[start..])</code> uz svako slovo daje i dužinu dela koji se njime završava, od jedan. Vidi ${concept("zip", "zip")}.</li><li>${code("byte - b'A'")} je redni broj slova, od 0 do 25: ${concept("direktno-adresiranje", "direktno adresiranje")}.</li></ul>`],
    ],
  };

  // ---------- 2. prozor za svako slovo ----------
  const perLetter = {
    id: "prozor_po_slovu", tab: "2. Prozor po slovu", name: "Prozor za svako slovo", file: "window_per_letter", technique: ["Sliding window", "Brute force"], title: "Prvo izaberi slovo koje ostaje", height: 270,
    time: "O(n · 26)", space: "O(1)",
    lead: "Ako se unapred zna koje slovo ostaje, sva ostala su ista: smetnje. Traži se najduži deo sa najviše <code>k</code> smetnji, i to za svako slovo koje se u tekstu javlja.",
    pro: "Jedan brojač, i prozor je posle svakog koraka stvarno dobar deo", con: "Ceo tekst se čita po jednom za svako slovo koje se u njemu javlja",
    why: [["Prednost", "Kad je slovo koje ostaje poznato unapred, ovo je celo rešenje, u jednom prolazu."], ["Mana", "Sa svih 26 slova je u merenju sporije i od svih delova, kad su dobri delovi kratki."]],
    frames({ s, k }) {
      const n = s.length, f = [], kinds = [...new Set(s)].sort();
      let best = 0, told = false;
      f.push({ best, hl: ["for letter in b'A'..=b'Z'"], say: `Proba se svako slovo od A do Z, a ona kojih nema se preskaču. Ovde ${plural(kinds.length, "ostaje", "ostaju", "ostaje")} ${kinds.length} ${plural(kinds.length, "slovo", "slova", "slova")}: ${kinds.map(code).join(", ")}.` });
      kinds.forEach((c, turn) => {
        let l = 0, others = 0, longest = null;
        for (let r = 0; r < n; r++) {
          const odd = s[r] !== c, from = l;
          if (odd) others++;
          const now = others;
          while (others > k) { if (s[l] !== c) others--; l++; }
          const len = r + 1 - l, better = len > best, base = { l, r, keep: c, turn: c, others };
          if (!longest || len > longest.len) longest = { ...base, len };
          if (turn) continue;
          best = Math.max(best, len);
          if (l > from) f.push({ ...base, best, gone: range(l - from).map((x) => x + from), hl: ["others -= usize::from(bytes[left] != letter);", "left += 1;"], say: `${code(s[r])} je ${now}. smetnja, a sme ih biti ${k}. Levi kraj ide do ${l}, i dužina je ${len}.${told ? "" : (told = true, k ? ` Izlazi sve do prve smetnje, zajedno sa njom. Ostala slova ispred nje, i kad su ${code(c)}, ne mogu da ostanu, jer je deo neprekidan.` : " Za k = 0 izlazi i ona sama, pa prozor ostaje prazan.")}` });
          else f.push({ ...base, best, hl: ["best = best.max(right + 1 - left);"], say: `${r === 0 ? `Prvo se računa da ostaje ${code(c)}. ` : ""}${odd ? `${code(s[r])} je smetnja, ${others}. od dozvoljenih ${k}.` : `${code(s[r])} ostaje, i ne košta ništa.`} Dužina ${len}${better ? ", najveća do sada" : ""}.` });
        }
        if (!turn) return;
        const { len, ...at } = longest, better = len > best;
        best = Math.max(best, len);
        f.push({ ...at, best, hl: ["best = best.max(right + 1 - left);"], say: `Isti prolaz iz početka, a ostaje ${code(c)}. Najduži prozor je od ${at.l} do ${at.r}, sa ${at.others} ${plural(at.others, "smetnjom", "smetnje", "smetnji")}: dužina ${len}${better ? ", najveća do sada" : len === best ? ", koliko i najveća do sada" : `, manje od ${best}`}.` });
      });
      f.push({ ...answerFrame(s, k), best, hl: ["best as i32"], say: `Najduže je <b>${best}</b>, posle ${kinds.length} ${plural(kinds.length, "prolaza", "prolaza", "prolaza")} kroz tekst. U svakom od njih oba kraja idu samo napred.` });
      return f;
    },
    draw: (f, { s, k }) => [...top(f.answer ? "gotovo" : f.turn ? `ostaje: ${f.turn}` : `k = ${k}`, `najduže do sada: ${f.best}`), ...row(s, f), ...ends(s, f), note(214, f.answer ? `odgovor: ${f.best}` : f.turn ? `smetnji u prozoru: ${f.others} od ${k}` : "smetnja je svako drugo slovo"), ...(f.turn && !f.answer ? [label("ln", W / 2, 246, `dužina prozora: ${f.r + 1 - f.l}`, { anchor: "middle" })] : [])],
    article: [
      ["Ideja", `<p>Teškoća je u tome što se najčešće slovo menja dok se prozor pomera. Ako se umesto toga slovo utvrdi unapred, ostaje običan zadatak: najduži deo sa najviše k elemenata koji ne odgovaraju. Najbolji odgovor je najveći među 26 takvih.</p>`],
      ["Zašto je tačno", `<p>Najduži dobar deo ima neko najčešće slovo c. Kad se obrađuje baš c, u tom delu je najviše k smetnji, pa ga prozor za c nađe. Obrnuto, svaki prozor sa najviše k smetnji je dobar deo, jer može da se popravi u svoje slovo. Zato odgovor nije ni premali ni preveliki.</p>`],
      ["Zašto slova kojih nema mogu da se preskoče", `<p>Za takvo slovo je svako mesto smetnja, pa je najbolja dužina najmanje od k i n. Bilo koje slovo koje se javlja daje bar toliko: isti deo, samo proširen ili pomeren tako da uhvati i to slovo.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 26)</b>: po jedan prolaz za svako prisutno slovo. Sa dva različita slova su to dva prolaza. <b>Memorija, O(1)</b>.</p>`],
      ["Kada ipak uzeti baš ovo", `<ul><li><b>Slovo koje ostaje je poznato.</b> „Najduži period u kom je sistem radio, uz najviše tri prekida“: ostaje samo jedan prolaz.</li><li><b>Treba i sam deo</b>, a ne samo dužina: ovaj prozor je uvek ispravan, pa se početak i kraj samo prepišu.</li></ul>`],
      ["Detalji u Rustu", `<ul><li><code>b'A'..=b'Z'</code> je opseg bajtova, uključujući i poslednji.</li><li>${code("usize::from(byte != letter)")} pretvara poređenje u 0 ili 1, pa kod sabiranja nema grananja.</li></ul>`],
    ],
  };

  // ---------- 3. prozor koji se ne skuplja ----------
  const counterRow = (s, f) => {
    const kinds = [...new Set(s)].sort(), w = 44, x0 = 60;
    return [label("cl", x0, 196, "counts: slova u prozoru"), ...kinds.map((c, i) => mark.cell("k" + c, x0 + i * (w + 10), 208, w, 40, f.counts[c] ?? 0, { size: 18, sub: c, state: !f.answer && f.look === c ? "active" : f.counts[c] ? "seen" : "ghost" }))];
  };
  const steady = {
    id: "stalni_prozor", tab: "3. Prozor koji se ne skuplja", name: "Prozor koji se ne skuplja", file: "steady_window", best: true, technique: ["Sliding window", "Counting", "Direct addressing"], title: "Rekord se pamti, i ne ispravlja se", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Jedan prozor i brojači slova u njemu. Umesto tačnog broja najčešćeg slova vodi se <b>rekord</b>: najveći broj koji je ikad viđen. Kad je prozor predug, izlazi samo jedno slovo, pa se on pomeri, a nikad ne smanji.",
    pro: "Jedan prolaz i stalan posao po slovu; najbrže od rešenja sa stranice na svakom merenom ulazu", con: "Na kraju se zna samo dužina: ni prozor ni rekord ne moraju da odgovaraju stvarnom stanju",
    why: [["Zašto je izabrano", "Najbolja složenost, bez zavisnosti od broja različitih slova, i najmanje vreme u merenju."], ["Ključ", "Duži prozor može da donese samo veći rekord. Zato zastareo rekord ne može da nanese štetu."]],
    frames({ s, k }) {
      const n = s.length, f = [], counts = {};
      let l = 0, most = 0, toldSlide = false, toldStale = false, toldGrow = false;
      const snap = (o) => f.push({ l, most, counts: { ...counts }, ...o });
      snap({ r: -1, len: 0, hl: ["let mut most = 0;"], say: `Brojači su prazni, a rekord ${code("most")} je 0. Pravilo je: ako je prozor posle ulaska slova duži od <b>rekord + k</b>, jedno slovo izlazi.` });
      for (let r = 0; r < n; r++) {
        const c = s[r];
        counts[c] = (counts[c] ?? 0) + 1;
        const record = counts[c] > most;
        if (record) most = counts[c];
        const full = r + 1 - l;
        if (full > most + k) {
          const g = s[l];
          counts[g]--; l++;
          const part = s.slice(l, r + 1), real = top1(part)[1], stale = real < most, len = r + 1 - l, bad = len - real > k;
          snap({ r, len, look: c, gone: [l - 1], over: bad, real, hl: ["if right + 1 - left > most + k", "left += 1;"], say: `${code(c)} ulazi, i dužina bi bila ${full}, a sme ${most} + ${k} = ${most + k}. Izlazi jedno slovo, ${code(g)}, pa je dužina opet ${len}.${toldSlide ? "" : (toldSlide = true, " Prozor se <b>pomerio</b>, nije se smanjio.")}${stale ? (toldStale ? ` Rekord ${most} je zastareo, stvarno je ${real}.` : (toldStale = true, ` U prozoru najčešćeg slova sada ima ${real}, a rekord i dalje kaže ${most}. <b>Ne ispravlja se</b>: dužina ${len} je već postignuta ranije, sa pravih ${most}, a za veću treba veći rekord.`)) : ""}` });
        } else {
          const part = s.slice(l, r + 1), real = top1(part)[1], len = r + 1 - l;
          snap({ r, len, look: c, real, record, over: len - real > k, hl: record ? ["most = most.max(*slot);"] : ["*slot += 1;"], say: `${code(c)} ulazi, i sada ga ima ${counts[c]}. ${record ? `To je nov rekord, pa sme dužina ${most} + ${k} = ${most + k}.` : `Rekord ostaje ${most}, a dužina ${len} nije veća od ${most} + ${k}.`} Levi kraj miruje, prozor raste na ${len}.${record && l && !toldGrow ? (toldGrow = true, " Raste baš zato što je rekord oboren.") : ""}` });
        }
      }
      const len = n - l, end = s.slice(l), real = top1(end)[1];
      snap({ ...answerFrame(s, k), len, real, hl: ["(bytes.len() - left) as i32"], say: `Kraj teksta. Levi kraj je stao na ${l}, pa je odgovor ${n} − ${l} = <b>${len}</b>. ${len - real > k ? `Sam prozor na kraju, ${code(end)}, nije dobar deo: tražio bi ${needs(len - real)}. Zelen je pravi najduži deo, koji je ostao iza njega. Tačna je samo dužina, a ona se i traži.` : "Ovde je i sam prozor na kraju dobar deo, ali to nije pravilo."}` });
      return f;
    },
    draw(f, { s, k }) {
      const m = [...top(f.answer ? "gotovo" : `k = ${k}`, `dužina prozora: ${f.len}`), ...row(s, f), ...ends(s, f), ...counterRow(s, f)], x = 440;
      m.push(label("ml", x, 196, "rekord (most)"), mark.cell("most", x, 208, 70, 40, f.most, { size: 18, state: f.record ? "found" : f.real != null && f.real < f.most ? "compare" : "seen" }));
      if (f.real != null) m.push(label("rl", x + 130, 196, "stvarno u prozoru"), mark.cell("real", x + 130, 208, 70, 40, top1(s.slice(f.l, f.r + 1))[1], { size: 18, state: "idle" }));
      m.push(note(310, f.answer ? `odgovor: ${f.len}` : f.r < 0 ? "dužina sme do rekord + k" : `sme najviše ${f.most} + ${k} = ${f.most + k}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Tačan prozor bi posle svakog izlaska morao ponovo da nađe najčešće slovo, dakle da pregleda 26 brojača. Ovde se to preskače. Pamti se rekord ${code("most")}, najveći brojač koji je ikad viđen, i on samo raste.</p>
        <p>Prozor je predug kad mu je dužina veća od ${code("most + k")}. Tada izlazi tačno jedno slovo. Dužina zato nikad ne opada, a poraste samo kad to rekord dozvoli.</p>`],
      ["Odgovor nije prevelik: zašto zastareo rekord ne smeta", `
        <p>Dužina prozora nikad ne prelazi ${code("most + k")}. Neka je rekord M postavljen na mestu r, slovom c. U tom trenutku je u prozoru bilo <b>stvarno</b> M slova c, a prozor je bio dug najviše M + k.</p>
        <p>Uzmi bilo koju dužinu L koju prozor kasnije dostigne dok rekord važi. Ona je najviše M + k, i ne prelazi dužinu teksta. Prozor sa mesta r može da se raširi, ulevo ili udesno, do dela dužine tačno L. U njemu je i dalje bar M slova c, pa ostalih ima najviše L − M ≤ k. Dakle <b>dobar deo dužine L stvarno postoji</b>, samo ne mora da bude tamo gde je prozor sada.</p>`],
      ["Odgovor nije premali", `
        <p>Neka najduži dobar deo ide od a do b. Tvrdnja: dok desni kraj ne pređe b, levi ne prelazi a. Da bi levi otišao sa a, prozor od a do nekog r ≤ b morao bi da bude duži od ${code("most + k")}. Ali rekord je bar koliko i stvarni broj najčešćeg slova u prozoru, a taj prozor je početak dobrog dela, pa je i sam dobar. Zato mu je dužina najviše stvarni broj + k, i ne izlazi niko.</p>
        <p>Kad desni kraj stigne do b, prozor obuhvata ceo taj deo. Posle toga se ne smanjuje.</p>`],
      ["Šta bi se dobilo ispravljanjem rekorda", `
        <p>Ništa za odgovor. Manji rekord bi samo tražio kraći prozor, a kraći od već postignutog nikoga ne zanima. Nova, veća dužina je moguća tek kad neko slovo dostigne broj veći od rekorda, i baš to se proverava pri svakom ulasku. Isti razlog stoji iza prozora u zadatku ${problem("0340", "longest_k_distinct", "340", "stalni_prozor")}.</p>`],
      ["k = 0 i k veće od teksta", `
        <p>Za k = 0 prozor sme da bude dug koliko i rekord, a to je dužina najdužeg niza istih slova. Za k od n − 1 naviše uslov nikad nije ispunjen, levi kraj ostaje na 0, i odgovor je n. Nijedan slučaj ne treba izdvajati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svako slovo jednom uđe i najviše jednom izađe, a unutrašnje petlje nema. <b>Memorija, O(1)</b>: 26 brojača i tri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov je napisan kao ${code("right + 1 - left > most + k")}, a ne sa oduzimanjem rekorda. Dužina prozora sme da bude manja od rekorda + k, i tada bi oduzimanje brojeva bez znaka prekinulo program.</li>
        <li>Pozajmica ${code("slot")} se završava kod ${code("most.max(*slot)")}, pre nego što se dira brojač slova koje izlazi. To mogu da budu isti brojač.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 424, title: "Longest Repeating Character Replacement", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    meta: {
      date: "2026-12-30",
      card: "najduzi-deo",
      summary: "Dužina najdužeg dela teksta koji sa najviše k izmena može da bude od jednog slova.",
      topics: ["Sliding window", "Strings"],
      techniques: ["Brute force", "Counting", "Direct addressing", "Sliding window"],
      structures: ["Array", "String"],
      rust: ["as_bytes", "enumerate", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Rekord zastari, pa bude oboren", values: { s: "AAABCBDDDDE", k: "1" } },
        { label: "LeetCode 1", values: { s: "ABAB", k: "2" } },
        { label: "LeetCode 2", values: { s: "AABABBA", k: "1" } },
        { label: "Prozor na kraju nije dobar", values: { s: "BBABBCDEFA", k: "1" } },
        { label: "k = 0", values: { s: "ABBBCCA", k: "0" } },
        { label: "k veće od dužine", values: { s: "ABCD", k: "9" } },
      ],
      parse(v) {
        const s = v.s.trim().toUpperCase(), k = Number(v.k);
        if (!s.length) throw new Error("Tekst ima bar jedno slovo.");
        if (s.length > MAX) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX} slova.`);
        if (!/^[A-Z]+$/.test(s)) throw new Error("Tekst je od velikih slova A–Z.");
        if (new Set(s).size > 6) throw new Error("Za prikaz je dozvoljeno najviše 6 različitih slova.");
        if (!/^\d+$/.test(String(v.k).trim()) || k > MAX) throw new Error(`Za prikaz je k ceo broj od 0 do ${MAX}.`);
        return { s, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), many = 1 + Math.floor(rnd() * 6);
        return { s: Array.from({ length: n }, () => "ABCDEF"[Math.floor(rnd() * many)]).join(""), k: Math.floor(rnd() * (rnd() < 0.7 ? 4 : MAX + 1)) };
      },
      /** Nezavisno od scena: za svaku dužinu, od najveće, i svako slovo, da li postoji deo sa najviše k drugih. */
      valid({ s, k }, [ans]) {
        for (let len = s.length; len > 0; len--) for (let i = 0; i + len <= s.length; i++) for (const c of new Set(s)) {
          if ([...s.slice(i, i + len)].filter((x) => x !== c).length <= k) return ans === len;
        }
        return false;
      },
    },
    scenes: [task, brute, perLetter, steady],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["random", "26 slova, k = 10"], ["two", "samo A i B, k = 10"], ["runs", "ponovljena slova, k = 10"], ["rare", "retke smetnje, k = 1 %"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. „Ponovljena slova“: svako slovo se javi 1 do 12 puta zaredom. „Retke smetnje“: skoro sve je A, a u proseku svako stoto mesto je slučajno slovo; k je stoti deo dužine, pa su dobri delovi dugi kao i ceo tekst. Svi delovi za 100.000 slova tu nisu mereni.",
      verdictTitle: "Izabrano: prozor koji se ne skuplja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, R = at("random", N), T = at("two", N), q = at("rare", 10000), kinds = { random: "26 slova", two: "samo A i B", runs: "ponovljena slova", rare: "retke smetnje" }, names = { brute_force: "svi delovi", window_per_letter: "prozor po slovu" };
        const mine = Object.keys(kinds).map((l) => at(l, N).steady_window), small = at("random", 10);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.steady_window * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.steady_window)}`)));
        return `<p>O(n) vremena u jednom prolazu. Za ${num(N)} slova mu treba od ${t(Math.min(...mine))} do ${t(Math.max(...mine))}, zavisno od rasporeda.</p>
        <ul><li><b>Zašto ne prozor po slovu:</b> čita tekst onoliko puta koliko ima različitih slova. Za ${num(N)} slova je sa svih 26 sporiji ${x(R.window_per_letter, R.steady_window)} puta, a sa samo dva ${x(T.window_per_letter, T.steady_window)} puta.</li>
        <li><b>Zašto ne svi delovi:</b> O(n²) u najgorem slučaju. Kad su smetnje retke, za 10.000 slova ${x(q.brute_force, q.steady_window)} puta sporije. Na slučajnih 26 slova su dobri delovi kratki, pa je za ${num(N)} slova ${x(R.brute_force, R.steady_window)} puta sporije, i tu je brže od prozora po slovu.</li>
        <li><b>Koliko košta tačan broj umesto rekorda:</b> isti prozor koji najčešće slovo svaki put traži među 26 brojača je na ${num(N)} slučajnih slova ${x(R.exact_most, R.steady_window)} puta sporiji.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} ${small.by_length < small.steady_window ? `Binarna pretraga po dužini, opisana ispod, za deset slova i k = 10 traje ${t(small.by_length)} prema ${t(small.steady_window)}, jer odmah vidi da staje ceo tekst.` : ""} Izabrano gubi i u onome što zna na kraju: poznata je dužina, a ne i mesto.</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>najčešće slovo</th><th>levi kraj</th><th>prolaza kroz tekst</th></tr></thead><tbody>
          <tr><td>svi delovi</td><td>tačno, jer brojači samo rastu</td><td>svaki redom</td><td>do n</td></tr>
          <tr><td>prozor po slovu</td><td>zadato unapred</td><td>dok treba</td><td>po jedan za svako slovo</td></tr>
          <tr><td>prozor koji se ne skuplja</td><td>rekord, sme da zastari</td><td>najviše za jedan</td><td>jedan</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Zna se šta treba da ostane</b> (sistem radi, temperatura je u granicama), uz najviše k izuzetaka: prozor po slovu, ali samo za tu jednu vrednost.</li>
          <li><b>Ne zna se, i treba samo dužina</b> (najduži period u kom je stanje bilo praktično isto, ma koje): prozor koji se ne skuplja.</li>
          <li><b>Ne zna se, a treba i koji je to deo:</b> isti prozor, uz pamćenje mesta. Kad rekord poraste, upamti vrednost koja ga je postavila i njeno mesto; najduži deo se dobija širenjem oko njega, kao u dokazu.</li></ul>`],
        ["Kad vrednosti nisu slova", `
          <p>Tabela od 26 brojača postaje ${concept("hashmap", "HashMap")}. Rekord tada vredi još više: tražiti najveći među hiljadama brojača posle svakog koraka bilo bi preskupo, a jedno poređenje košta isto.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga po dužini.</b> Ako postoji dobar deo dužine 8, postoji i dužine 7, pa može da se traži granica (${concept("pretraga-po-odgovoru", "pretraga po odgovoru")}), a svaka proba je prozor stalne širine. O(n log n). Merena je uz ostala rešenja: na dugačkom tekstu je višestruko sporija od izabranog.</li>
          <li><b>Prozor sa tačnim najčešćim slovom.</b> Posle svakog koraka prolazi kroz 26 brojača i skuplja se dok ne postane dobar. Isti odgovor, a brojka je gore.</li>
          <li><b>Spisak mesta za svako slovo.</b> Za slovo c sa mestima p<sub>0</sub>, p<sub>1</sub>, … prozor ide po spisku umesto po tekstu, pa je ukupno O(n) za sva slova. Traži O(n) memorije i pažnju na krajevima teksta; nije mereno ovde.</li></ul>`],
      ],
    },
  });
})();
