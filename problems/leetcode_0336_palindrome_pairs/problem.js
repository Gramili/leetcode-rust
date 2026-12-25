// Palindrome Pairs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const q = (w) => (w ? `„${esc(w)}“` : "prazan tekst");
  /** Isto, za natpise na slici (tamo se tekst ne tumači kao HTML). */
  const plain = (w) => (w ? `„${w}“` : "prazan tekst");

  // ---------- račun ----------
  const MAX = { words: 5, len: 5 };
  const rev = (w) => [...w].reverse().join("");
  const isPal = (w) => w === rev(w);
  /** Koliko parova slova se slaže od krajeva ka sredini. */
  const matching = (w) => { let k = 0; while (k < Math.floor(w.length / 2) && w[k] === w[w.length - 1 - k]) k++; return k; };
  const pairsText = (list) => (list.length ? `[${list.map(([a, b]) => `[${a}, ${b}]`).join(", ")}]` : "[]");
  const sum = (words) => words.reduce((s, w) => s + w.length, 0);

  // ---------- zajedničko crtanje ----------
  const CX = 372;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const line = (key, y, t, o = {}) => mark.text(key, CX, y, t, { anchor: "middle", size: 14, ...o });
  /** Levo: spisak reči. `on` je reč koja se obrađuje, `other` ona sa kojom se spaja. */
  const wordList = (words, f, title = "reči", show = (w, i) => `${i}: ${w || "\"\""}`) => [
    label("wt", 12, 26, title),
    ...words.map((w, i) => mark.cell("w" + i, 12, 38 + i * 42, 128, 30, show(w, i), { size: 14, state: i === f.on ? "active" : i === f.other ? "compare" : "idle" })),
  ];
  /** Desno: nađeni parovi, po dva u redu. `fresh` je broj parova dodatih u ovom kadru. */
  const pairList = (f) => [
    label("pt", 612, 26, "parovi (i, j)"),
    ...f.found.map(([a, b], k) => mark.cell(`p${a}_${b}`, 612 + (k % 2) * 70, 38 + Math.floor(k / 2) * 29, 64, 24, `${a} + ${b}`, { size: 13, state: f.answer || k >= f.found.length - (f.fresh ?? 0) ? "found" : "seen" })),
  ];
  const S = 34, GAP = 5;
  /** Red slova sa razmakom posle prvih `cut`. Prazan deo je bleda kutija. Vraća oznake i sredine oba dela. */
  function twoParts(a, b, y, state, space = 14) {
    const na = Math.max(a.length, 1), nb = Math.max(b.length, 1), wide = (n) => n * (S + GAP) - GAP, all = wide(na) + space + wide(nb), x0 = CX - all / 2, x1 = x0 + wide(na) + space, m = [];
    const part = (t, x, from, key) => (t ? [...t].forEach((c, k) => m.push(mark.cell(`l${from + k}`, x + k * (S + GAP), y, S, S, c, { size: 18, state: state(from + k) }))) : m.push(mark.cell(key, x, y, S, S, "", { state: "ghost" })));
    part(a, x0, 0, "ea"); part(b, x1, a.length, "eb");
    return { m, ca: x0 + wide(na) / 2, cb: x1 + wide(nb) / 2 };
  }
  const start = (say, extra = {}) => ({ found: [], say, ...extra });

  // ---------- 0. zadatak ----------
  const all = (words) => { const out = []; words.forEach((a, i) => words.forEach((b, j) => { if (i !== j && isPal(a + b)) out.push([i, j]); })); return out; };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Duža reč nosi kraću i palindrom u sredini", height: 340,
    lead: "Date su različite reči. Nađi sve parove (i, j) za koje je <code>words[i] + words[j]</code> palindrom, dakle tekst koji se isto čita sa obe strane.",
    frames({ words }) {
      const found = all(words), f = [];
      f.push(start(`${words.length} ${plural(words.length, "reč", "reči", "reči")}. Bira se koja ide levo, a koja desno, pa je mogućnosti ${words.length} · ${words.length - 1} = ${words.length * (words.length - 1)}. Iste reči se u spisku ne ponavljaju, a reč ne sme da se spoji sama sa sobom.`));
      const kinds = [
        [([i, j]) => words[i].length === words[j].length, (i, j) => `Iste dužine: ${q(words[i])} i ${q(words[j])}. Spoj je palindrom samo ako je jedna reč <b>druga pročitana unazad</b>. Tada važi i obrnut redosled, pa takve dve reči uvek daju dva para.`],
        [([i, j]) => words[i].length < words[j].length, (i, j) => { const n = words[i].length, mid = words[j].slice(0, words[j].length - n); return `Desna je duža: ${q(words[i])} + ${q(words[j])}. Kraj desne reči mora da bude leva unazad. Ono što joj preostaje, ${q(mid)}, našlo se u sredini, pa <b>i samo mora da bude palindrom</b>.`; }],
        [([i, j]) => words[i].length > words[j].length, (i, j) => { const n = words[j].length, mid = words[i].slice(n); return `Leva je duža: ${q(words[i])} + ${q(words[j])}. Isto kao malopre, samo u ogledalu: početak leve je desna unazad, a ostatak ${q(mid)} je sredina i palindrom je.`; }],
      ];
      const shown = [];
      for (const [is, say] of kinds) { const p = found.find(is); if (p) { shown.push(p); f.push({ found: [...shown], fresh: 1, on: p[0], other: p[1], say: say(...p) }); } }
      const one = found.find(([i, j]) => !found.some(([a, b]) => a === j && b === i));
      if (one) f.push({ found: [...shown], on: one[1], other: one[0], say: `Redosled je važan. Par (${one[0]}, ${one[1]}) je dobar, a (${one[1]}, ${one[0]}) nije: ${q(words[one[1]] + words[one[0]])} se unazad čita ${q(rev(words[one[1]] + words[one[0]]))}.` });
      f.push({ found, answer: found, done: true, say: found.length ? `Svi parovi: <b>${pairsText(found)}</b>, u bilo kom redosledu. Za svaku reč partner je potpuno određen: kad se izabere gde se seče, zna se tačno koja reč nedostaje. Zato ne mora da se isprobava svaka sa svakom.` : "Nijedan spoj nije palindrom, pa se vraća prazan spisak." });
      return f;
    },
    draw(f, { words }) {
      const m = [...wordList(words, f), ...pairList(f)];
      if (f.on == null) return [...m, line("t", 170, f.done ? "duža reč = kraća unazad + palindrom" : "koja reč uz koju?", { cls: "strong", size: 16 })];
      const a = words[f.on], b = words[f.other], t = a + b, short = Math.min(a.length, b.length), good = isPal(t);
      const { m: cells, ca, cb } = twoParts(a, b, 120, (k) => (!good ? (t[k] === t[t.length - 1 - k] ? "idle" : "compare") : k < short || k >= t.length - short ? "found" : "active"));
      return [...m, ...cells, label("la", ca, 106, `i = ${f.on}`, { anchor: "middle" }), label("lb", cb, 106, `j = ${f.other}`, { anchor: "middle" }),
        line("t", 196, !good ? "istaknuta slova se ne slažu" : a.length === b.length ? "jedna je druga unazad" : `u sredini preostaje ${plain(a.length > b.length ? a.slice(short) : b.slice(0, b.length - short))}`, { cls: "strong", size: 16 })];
    },
    article: [
      ["Šta se traži", `
        <pre>["bat", "tab", "cat"]                 ->  [[0, 1], [1, 0]]
["abcd", "dcba", "lls", "s", "sssll"] ->  [[0, 1], [1, 0], [3, 2], [2, 4]]
["a", ""]                             ->  [[0, 1], [1, 0]]</pre>
        <p>Vraćaju se redni brojevi, a ne reči. Redosled parova je slobodan, ali redosled <b>u</b> paru nije: [3, 2] znači ${code("s")} levo i ${code("lls")} desno.</p>`],
      ["Ključno zapažanje", `
        <p>Neka je spoj palindrom, i neka je leva reč duža. Prvo slovo spoja mora da bude jednako poslednjem, drugo pretposlednjem, i tako dok se kraća reč ne potroši. Znači: duža reč počinje kraćom pročitanom unazad. Ostatak duže je tada tačno u sredini, i mora sam da bude ${concept("palindrom", "palindrom")}. Kad je desna duža, važi isto u ogledalu.</p>
        <p>Otuda sledi račun: reč od L slova ima samo L + 1 mesto za sečenje, i za svako mesto najviše po jednog partnera sa svake strane. Parova zato nikad nema više od oko dva puta zbir dužina svih reči, ma koliko reči bilo.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči ima od 1 do 5000, svaka ima od 0 do 300 malih engleskih slova.</li>
        <li><b>Sve su različite</b>, pa obrnuta reč ima najviše jednog vlasnika.</li>
        <li>Prazna reč je dozvoljena.</li>
        <li>Novija verzija teksta izričito traži vreme srazmerno <b>zbiru dužina svih reči</b>. To je najviše milion i po slova.</li></ul>
        <p>Tekst zadatka je napisan po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Reč koja je sama palindrom.</b> ${code("s")} unazad je opet ${code("s")}, pa pretraga nađe nju samu. Mora da se proveri i ≠ j.</li>
        <li><b>Prazna reč.</b> Uz nju je dobar svaki palindrom, i to sa obe strane.</li>
        <li><b>Isti par dvaput.</b> Dve reči iste dužine mogu da se nađu i kad se seče na početku i kad se seče na kraju. Jedan od ta dva slučaja mora da se preskoči.</li>
        <li><b>Više partnera za jednu reč.</b> Pretraga se ne prekida posle prvog pogotka: ${code("aaa")} ide i uz ${code("a")} i uz ${code("aa")}.</li></ul>`],
      ["Četiri rešenja", `
        <ol><li>Gruba sila: svaki uređen par.</li>
        <li>Mapa obrnutih reči: svaka reč se seče na svakom mestu, i traži se deo koji nedostaje.</li>
        <li>Kotrljajući heš: isto to, ali se deo reči ne čita ponovo, nego je već broj.</li>
        <li>Stablo slova: sve reči se traže odjednom, jednim silaskom.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaka uz svaku, od krajeva ka sredini", height: 340,
    time: "O(n² · L)", space: "O(1)",
    lead: "Za svaki uređen par se porede prvo i poslednje slovo spoja, pa sledeća dva, dok se ne sretnu ili ne razlikuju.",
    pro: "Bez ikakve pripreme i dodatne memorije; za desetak reči najbrže", con: "Dvadeset pet miliona parova za 5000 reči",
    why: [["Prednost", "Većina parova otpadne na prvom slovu, pa jedan par košta svega nekoliko nanosekundi."], ["Mana", "Broj parova raste sa kvadratom, a reči koje liče jedna na drugu ne otpadaju brzo."]],
    frames({ words }) {
      const n = words.length, f = [], found = [];
      let tries = 0, told = false;
      f.push(start(`Prva petlja bira levu reč, druga desnu. Spoj se ne pravi u memoriji: funkcija ${code("letter")} za svako mesto zna u kojoj je reči.`, { tries, hl: ["let mut pairs = Vec::new();"] }));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const t = words[i] + words[j], k = matching(t), good = k === Math.floor(t.length / 2);
        tries++;
        if (good) found.push([i, j]);
        f.push({ found: [...found], fresh: good ? 1 : 0, on: i, other: j, k, good, tries, hl: good ? ["pairs.push(vec![i as i32, j as i32]);"] : [".all(|k| letter(k) == letter(total - 1 - k))"],
          say: good ? `${q(words[i])} + ${q(words[j])}: ${t.length < 2 ? "jedno slovo je uvek palindrom" : k === 1 ? "jedini par slova se slaže" : k === 2 ? "oba para slova se slažu" : k < 5 ? `sva ${k} para slova se slažu` : `svih ${k} parova slova se slaže`}. Par (${i}, ${j}) je dobar.`
            : `${q(words[i])} + ${q(words[j])}: ${k ? `${k} ${plural(k, "par slova se složio", "para slova su se složila", "parova slova se složilo")}, a zatim su ` : ""}${q(t[k])} i ${q(t[t.length - 1 - k])} ${k ? "" : "su "}različita slova.${told ? "" : (told = true, " Dalje se ne gleda.")}` });
      }
      f.push({ found, answer: found, done: true, tries, hl: ["pub fn palindrome_pairs"], say: `Isprobano je ${tries} ${plural(tries, "par", "para", "parova")}, a dobrih je ${found.length}. Sa deset puta više reči parova bi bilo oko sto puta više.` });
      return f;
    },
    draw(f, { words }) {
      const m = [...wordList(words, f), ...pairList(f), label("c", 12, 300, `parova: ${f.tries}`)];
      if (f.on == null) return [...m, line("t", 170, f.done ? "gotovo" : "i levo, j desno", { cls: "strong", size: 16 })];
      const a = words[f.on], b = words[f.other], n = a.length + b.length;
      const { m: cells, ca, cb } = twoParts(a, b, 120, (p) => { const d = Math.min(p, n - 1 - p); return f.good || d < f.k ? "found" : d === f.k ? "compare" : "idle"; });
      return [...m, ...cells, label("la", ca, 106, `i = ${f.on}`, { anchor: "middle" }), label("lb", cb, 106, `j = ${f.other}`, { anchor: "middle" }), line("t", 196, f.good ? "palindrom" : "različita slova", { cls: "strong", size: 16 })];
    },
    article: [
      ["Ideja", `<p>Piše tačno ono što zadatak kaže. Dve petlje biraju par, a provera ide sa oba kraja spoja ka sredini, kao u svakoj proveri ${concept("palindrom", "palindroma")}. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto je tačno", `<p>Svaki uređen par se pojavi tačno jednom, i za svaki se uporede baš ona slova koja u palindromu moraju da budu jednaka. Uslov ${code("i != j")} izbacuje reč uz samu sebe.</p>`],
      ["Složenost", `<p><b>Vreme, O(n² · L)</b>, gde je L najduža reč. Za 5000 reči to je 24.995.000 parova. Kod slučajnih reči 25 od 26 parova otpadne na prvom poređenju, pa se L skoro i ne oseti. Kod reči od samih slova a, sa po jednim drugačijim, svaki par stigne do stotinak poređenja, i vreme skoči na nekoliko sekundi.</p><p><b>Memorija, O(1)</b> osim odgovora.</p>`],
      ["Gde je ipak najbolje", `<p>Za desetak reči pobeđuje sva ostala rešenja: ona moraju prvo da naprave mapu ili stablo, a ovde je za to vreme već gotovo. Kod dugačkih slučajnih reči to važi i za stotinu.</p>`],
      ["Zamke", `<ul><li><b>Par (i, j) i par (j, i) su dva pitanja.</b> Petlja koja kreće od j = i + 1 bi propustila polovinu.</li><li><b>Pravljenje spoja.</b> ${code("format!(\"{a}{b}\")")} za svaki par znači 25 miliona zauzimanja memorije, iako obično odlučuje jedno slovo.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("letter")} je zatvorenje koje pamti obe reči, pa provera izgleda kao nad jednim tekstom.</li><li>${code("all")} staje na prvoj razlici. Vidi ${concept("any-i-all", "any i all")}.</li></ul>`],
    ],
  };

  // ---------- 2. mapa obrnutih reči ----------
  /** Šta jedan rez nađe: [par ili null] za obe strane, kao u kodu. */
  function cutAt(words, i, cut) {
    const w = words[i], head = w.slice(0, cut), tail = w.slice(cut), find = (part) => words.findIndex((x) => rev(x) === part);
    const right = isPal(tail) ? find(head) : null, left = cut > 0 && isPal(head) ? find(tail) : null;
    return { head, tail, right, left };
  }
  const wordMap = {
    id: "mapa", tab: "2. Mapa obrnutih reči", name: "Mapa obrnutih reči", file: "word_map", title: "Preseci reč i potraži deo koji nedostaje", height: 340,
    time: "O(n · L²)", space: "O(n · L)",
    lead: "Reč se preseče na svakom mestu. Ako je jedan deo palindrom, on može da bude sredina, a uz drugi treba reč koja je baš taj deo pročitan unazad. Mapa odmah kaže da li postoji.",
    pro: "Kratko; svaka reč nalazi svoje partnere bez prolaska kroz ostale", con: "Svaki deo se čita iznova: i pri proveri palindroma i pri heširanju",
    why: [["Prednost", "Broj reči više ne ulazi u kvadrat: za 5000 slučajnih reči više od deset puta je brže od grube sile."], ["Mana", "Kod reči koje se mnogo ponavljaju skoro svaki rez prođe proveru, pa se dugački delovi heširaju stotinama puta."]],
    frames({ words }) {
      const f = [], found = [];
      let cuts = 0, self = false, skip = false;
      f.push(start(`U mapu ide svaka reč <b>pročitana unazad</b>, a uz nju njen broj. Pitanje „koja reč unazad glasi ovako“ tako postaje jedno čitanje.`, { hl: ["let by_reversed"] }));
      words.forEach((w, i) => {
        for (let cut = 0; cut <= w.length; cut++) {
          const { head, tail, right, left } = cutAt(words, i, cut), out = [], notes = [], hl = [];
          cuts++;
          if (right == null) notes.push(`Kraj ${q(tail)} nije palindrom.`);
          else {
            hl.push("by_reversed.get(head)");
            const mid = tail ? `Kraj ${q(tail)} je palindrom` : "Kraj je prazan, i to je palindrom";
            if (right < 0) notes.push(`${mid}, ali ${head ? `nijedna reč unazad nije ${q(head)}` : "prazne reči nema"}.`);
            else if (right === i) notes.push(`${mid}, a ${q(head)} unazad je ista ta reč.${self ? "" : (self = true, " Uz samu sebe ne sme.")}`);
            else { out.push([i, right]); notes.push(`${mid}, a ${q(head)} je${head ? "" : " i"} reč ${right} unazad: par <b>(${i}, ${right})</b>.`); }
          }
          if (cut === 0) { if (!skip) notes.push("Prazan početak se ne gleda, da se isti par ne upiše dvaput."); skip = true; }
          else if (left == null) notes.push(`Početak ${q(head)} nije palindrom.`);
          else {
            hl.push("by_reversed.get(tail)");
            if (left < 0) notes.push(`Početak ${q(head)} je palindrom, ali ${tail ? `nijedna reč unazad nije ${q(tail)}` : "prazne reči nema"}.`);
            else if (left === i) notes.push(`Početak ${q(head)} je palindrom, a ${q(tail)} unazad je ista ta reč.`);
            else { out.push([left, i]); notes.push(`Početak ${q(head)} je palindrom, a ${q(tail)} je reč ${left} unazad, i ide levo: par <b>(${left}, ${i})</b>.`); }
          }
          found.push(...out);
          f.push({ found: [...found], fresh: out.length, on: i, other: out[0]?.find((x) => x !== i), cut, right, left, hl: hl.length ? hl : ["let (head, tail) = word.split_at(cut);"], say: notes.join(" ") });
        }
      });
      f.push({ found, answer: found, done: true, hl: ["pub fn palindrome_pairs"], say: `Rezova je bilo ${cuts}: svaka reč od L slova ima L + 1. Nađeno je ${found.length} ${plural(found.length, "par", "para", "parova")}, a nijedna reč nije poređena sa svim ostalima.` });
      return f;
    },
    draw(f, { words }) {
      const m = [...wordList(words, f, "unazad → broj", (w, i) => `${rev(w) || "\"\""} → ${i}`), ...pairList(f)];
      if (f.on == null) return [...m, line("t", 170, f.done ? "gotovo" : "ključ je reč unazad", { cls: "strong", size: 16 })];
      const { head, tail } = { head: words[f.on].slice(0, f.cut), tail: words[f.on].slice(f.cut) }, h = head.length;
      const hit = (x) => x != null && x >= 0 && x !== f.on;
      const { m: cells, ca, cb } = twoParts(head, tail, 120, (k) => (k < h ? (hit(f.right) ? "found" : f.left != null ? "active" : "idle") : hit(f.left) ? "found" : f.right != null ? "active" : "idle"), 28);
      const row = (key, y, part, side, x) => line(key, y, x == null ? `${side} nije palindrom` : `traži se ${plain(part)}: ${x < 0 ? "nema" : x === f.on ? "ista reč" : `reč ${x}`}`, { cls: hit(x) ? "strong" : "label", size: 15 });
      return [...m, label("on", CX, 70, `reč ${f.on}, rez ${f.cut}`, { anchor: "middle" }), ...cells, label("la", ca, 106, "početak", { anchor: "middle" }), label("lb", cb, 106, "kraj", { anchor: "middle" }),
        row("r1", 196, head, "kraj", f.right), f.cut ? row("r2", 222, tail, "početak", f.left) : line("r2", 222, "prazan početak se preskače", { cls: "label", size: 15 })];
    },
    article: [
      ["Ideja", `<p>Umesto „da li ove dve reči idu zajedno“, pita se „šta ovoj reči nedostaje“. To je ${concept("trazenje-dopune", "traženje dopune")}, kao u zadatku ${problem("0001", "two_sum", "Two Sum")}, samo što dopuna nije broj nego tekst. Kad je sredina izabrana, dopuna je jedna jedina reč, pa je ${concept("hashmap", "HashMap")} nalazi jednim čitanjem.</p>`],
      ["Dve strane jednog reza", `
        <ul><li><b>Kraj je palindrom.</b> On je sredina, reč stoji levo, a desno treba početak pročitan unazad: ${code("sll")} = ${code("s")} + ${code("ll")}, i uz nju desno ide ${code("s")}.</li>
        <li><b>Početak je palindrom.</b> Reč stoji desno, a levo od nje treba kraj pročitan unazad: ${code("lls")} = ${code("ll")} + ${code("s")}, i levo ide ${code("s")}.</li></ul>
        <p>Ključ u mapi je reč već pročitana unazad, pa se deo reči traži takav kakav je, kao isečak, bez okretanja i bez nove memorije.</p>`],
      ["Zašto se svaki par nađe tačno jednom", `
        <p>U svakom paru je jedna reč duža ili su jednake. Par se nađe kad je na redu duža, na rezu koji odvaja kraću unazad od sredine. Kod jednakih je sredina prazna. Tada bi par našle obe: jedna kao „kraj je prazan“, druga kao „početak je prazan“. Zato se prazan početak preskače.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L²)</b> u najgorem slučaju. Reč ima L + 1 rezova, a na svakom se palindrom proverava i deo hešira, što je do L koraka. Kod običnih reči provera stane na prvom slovu i do heširanja retko dođe, pa je vreme blizu O(n · L).</p>
        <p>Kod reči od 299 slova a i jednog drugačijeg to više ne važi: većina delova je palindrom. Merenje „skoro sve a“ pokazuje taj slučaj.</p>
        <p><b>Memorija, O(n · L)</b>: sve reči još jednom, unazad.</p>`],
      ["Zamke", `<ul><li><b>Bez provere j ≠ i</b> svaka reč koja je palindrom prijavi par sama sa sobom.</li><li><b>Bez preskakanja praznog početka</b> se parovi jednake dužine upišu dvaput.</li><li><b>Prazna reč ne traži poseban slučaj.</b> Ona je običan ključ, a nađe je rez na samom kraju ili početku palindroma.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Ključ je ${code("Vec<u8>")}, a traži se isečkom ${code("&[u8]")}. To je dozvoljeno jer se oba isto heširaju i porede.</li>
        <li>${concept("split-at", "split_at")} daje oba dela odjednom, i za rez 0 i za rez na kraju.</li>
        <li>${code("filter(|&&j| j != i)")} nad ${code("Option")} pretvara „našla je samu sebe“ u „nema“.</li></ul>`],
    ],
  };

  // ---------- 3. kotrljajući heš ----------
  const BASE = 31, MOD = 101, val = (c) => c.charCodeAt(0) - 96;
  const hashOf = (w) => [...w].reduce((h, c) => (h * BASE + val(c)) % MOD, 0);
  const rolling = {
    id: "hes", tab: "3. Kotrljajući heš", name: "Kotrljajući heš", file: "rolling_hash", title: "Svaki deo reči je već broj", height: 340,
    time: "O(n · L²)", space: "O(n + L)",
    lead: "Isti rezovi kao kod mape, ali se ništa ne čita dvaput. Palindromski krajevi se izračunaju unapred, a broj bilo kog dela reči se dobija iz brojeva njenih početaka. Slova se čitaju tek kad se brojevi poklope.",
    pro: "Rez bez pogotka košta stalan broj koraka, ma koliko deo bio dug", con: "Za obične reči sporije od mape: računa brojeve koji nikome neće zatrebati",
    why: [["Prednost", "Kod reči koje se mnogo ponavljaju nekoliko puta je brže od mape."], ["Mana", "Svaki pogodak se proverava slovo po slovo, pa je najgori slučaj i dalje O(n · L²) ako parova ima mnogo."]],
    frames({ words }) {
      const f = [], found = [], keys = words.map((w) => hashOf(rev(w)));
      let told = false, looks = 0;
      f.push(start(`Svaka reč se pročita unazad i pretvori u jedan broj: dosadašnji broj puta osnova, plus slovo. Na slici je osnova ${BASE}, a = 1, b = 2, i ostatak pri deljenju sa ${MOD}, da brojevi budu mali. U kodu je modul 2<sup>61</sup> − 1.`, { hl: ["let hash = word.bytes().rev().fold(0, push);"] }));
      words.forEach((w, i) => {
        const L = w.length;
        f.push({ found: [...found], on: i, table: true, hl: ["let ends = palindromic_ends(word);", "hashes.push(reduce(hash));"], say: L === 0 ? "Prazna reč ima samo kolonu 0: broj joj je 0, i palindrom je." : told ? `Reč ${q(w)}: brojevi početaka i dve tabele palindroma.` : (told = true, `Reč ${q(w)}. Prvi red su brojevi njenih početaka: u koloni k je broj prvih k slova, i svaki se dobija iz prethodnog. Druga dva reda kažu koji su početak i koji kraj dužine k palindromi. Dužina 0 uvek jeste.`) });
        const look = (cut, side) => {
          const part = side === "right" ? w.slice(0, cut) : w.slice(cut), h = hashOf(part), same = [];
          // lanac ide od poslednje upisane reči ka prvoj
          for (let j = words.length - 1; j >= 0; j--) if (keys[j] === h) { same.push(j); if (rev(words[j]) === part) break; }
          const hit = same.length && rev(words[same.at(-1)]) === part ? same.at(-1) : null, wrong = same.filter((j) => j !== hit), good = hit != null && hit !== i;
          looks++;
          if (good) found.push(side === "right" ? [i, hit] : [hit, i]);
          const mid = side === "right" ? w.slice(cut) : w.slice(0, cut), L2 = w.length - cut;
          const how = !part ? "Broj praznog dela je 0." : side === "right" ? `Broj početka ${q(part)} je u koloni ${cut}: ${h}.` : `Broj kraja ${q(part)} je broj cele reči bez pomerenog početka: ${hashOf(w)} − ${hashOf(w.slice(0, cut))} · ${BASE}${L2 === 1 ? "" : `<sup>${L2}</sup>`}, ostatak ${h}.`;
          const what = !same.length ? "Taj broj nema nijedna reč." : `${wrong.length ? `Isti broj ima i reč ${wrong.join(", ")}, ali <b>slova se ne slažu</b>: sudar. ` : ""}${hit == null ? "" : hit === i ? "To je ista ta reč, pa se ne računa." : `Reč ${hit} ima isti broj, i slova to potvrđuju: par <b>(${side === "right" ? `${i}, ${hit}` : `${hit}, ${i}`})</b>.`}`;
          f.push({ found: [...found], fresh: good ? 1 : 0, on: i, other: good ? hit : wrong[0] === i ? null : wrong[0], cut, side, h, hit, table: true, result: good ? `reč ${hit}` : hit === i ? "ista reč" : wrong.length ? "sudar" : "nema", hl: [side === "right" ? "partner(hashes[cut], head)" : "partner(rest, tail)"], say: `${mid ? `${side === "right" ? "Kraj" : "Početak"} ${q(mid)} je palindrom.` : "Kraj je prazan."} ${how} ${what}` });
        };
        for (let cut = 0; cut <= L; cut++) { if (isPal(w.slice(cut))) look(cut, "right"); if (cut > 0 && isPal(w.slice(0, cut))) look(cut, "left"); }
      });
      f.push({ found, answer: found, done: true, hl: ["pub fn palindrome_pairs"], say: `Traženja je bilo ${looks}, i svako je krenulo od gotovog broja. Slova su čitana samo kad se broj poklopio. Parova je ${found.length}.` });
      return f;
    },
    draw(f, { words }) {
      const m = [...wordList(words, f, "unazad: broj", (w, i) => `${i}  ${rev(w) || "\"\""}: ${hashOf(rev(w))}`), ...pairList(f)];
      if (!f.table) return [...m, line("t", 170, f.done ? "gotovo" : `broj · ${BASE} + slovo, ostatak sa ${MOD}`, { cls: "strong", size: 16 })];
      const w = words[f.on], x = (k) => 292 + k * 50, cols = [...Array(w.length + 1).keys()], inPart = (k) => (f.side === "right" ? k <= f.cut && k > 0 : f.side === "left" ? k > f.cut : false);
      const yes = (ok, key, k, y, on) => mark.cell(key + k, x(k), y, 42, 30, ok ? "da" : "ne", { size: 13, state: on ? "active" : ok ? "seen" : "dim" });
      cols.forEach((k) => {
        m.push(label("k" + k, x(k) + 21, 58, String(k), { anchor: "middle" }));
        m.push(k ? mark.cell("c" + k, x(k), 70, 42, 34, w[k - 1], { size: 18, state: f.side == null ? "idle" : inPart(k) ? (f.hit != null && f.hit !== f.on ? "found" : "active") : "dim" }) : mark.cell("c0", x(0), 70, 42, 34, "", { state: "ghost" }));
        m.push(mark.cell("h" + k, x(k), 122, 42, 30, hashOf(w.slice(0, k)), { size: 14, state: f.side && (k === f.cut || (f.side === "left" && k === w.length)) ? "compare" : "idle" }));
        m.push(yes(isPal(w.slice(0, k)), "a", k, 170, f.side === "left" && k === f.cut));
        m.push(yes(isPal(w.slice(w.length - k)), "b", k, 218, f.side === "right" && k === w.length - f.cut));
      });
      ["k", "slovo", "broj početka", "početak k", "kraj k"].forEach((t, r) => m.push(label("t" + r, 278, [58, 92, 142, 190, 238][r], t, { anchor: "end" })));
      if (f.side) m.push(line("t", 290, `${plain(f.side === "right" ? w.slice(0, f.cut) : w.slice(f.cut))} je ${f.h}: ${f.result}`, { cls: "strong", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Mapa iz prethodnog rešenja dva puta čita iste delove: jednom da proveri palindrom, drugi put da ih hešira. Oba čitanja mogu da nestanu.</p>
        <ul><li><b>Palindromi unapred.</b> Za svaku reč se jednom izračuna koji su njeni počeci i krajevi palindromi.</li>
        <li><b>Brojevi unapred.</b> ${concept("kotrljajuci-hes", "Kotrljajući heš")} pamti broj svakog početka. Broj kraja se dobija oduzimanjem, bez čitanja slova.</li></ul>`],
      ["Broj kraja iz broja početka", `
        <p>Ceo tekst je početak, pa kraj od m slova. U broju celog teksta početak je pomeren za m mesta, dakle pomnožen sa osnova<sup>m</sup>. Zato važi:</p>
        <pre>broj(kraj) = broj(cela reč) − broj(početak) · osnova^m</pre>
        <p>Isto kao kod ${concept("prefiksni-zbirovi", "prefiksnih zbirova")}, samo što početak prvo mora da se poravna.</p>`],
      ["Koji su krajevi palindromi", `
        <p>Obična reč se proveri prosto: deo čija se spoljna slova razlikuju otpada odmah. Ako se usput skupi više od 4 · L poređenja, reč se mnogo ponavlja, i tada celu tabelu izračuna ${concept("manacherov-algoritam", "Manacherov algoritam")}, u O(L). Tako je najgori slučaj linearan, a obična reč ne plaća pripremu koja joj ne treba. Sam Manacher je na slučajnim rečima bio oko tri puta sporiji od proste provere.</p>`],
      ["Sudar ne kvari odgovor", `
        <p>Različiti tekstovi mogu da imaju isti broj. To rešavaju dva mesta u kodu:</p>
        <ul><li>Kad se brojevi poklope, reči se uporede slovo po slovo. Lažan par ne može da prođe.</li>
        <li>Reči sa istim brojem su ulančane kroz ${code("next")}. Bez toga bi druga reč u mapi prepisala prvu, i pravi par bi se izgubio.</li></ul>
        <p>Na slici je modul samo ${MOD}, pa sudar može i da se vidi. Sa modulom 2<sup>61</sup> − 1 je praktično nemoguć za slučajan ulaz.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: priprema i svi rezovi bez pogotka su O(n · L) u proseku. Svaki pogodak dodaje poređenje slova, do L. Pogodaka po reči može da bude do 2 · L (samo slova a, sve dužine), pa je strogo gledano najgori slučaj O(n · L²). To poređenje je, međutim, najbrži deo posla.</p>
        <p><b>Memorija, O(n + L)</b> pored ulaza za brojeve, i to je manje od mape, koja čuva sve reči unazad.</p>`],
      ["Detalji u Rustu", `<ul><li>Proizvod dva broja od 61 bita ne staje u ${code("u64")}, pa se množi u ${code("u128")}. Ostatak pri deljenju sa 2<sup>61</sup> − 1 ne traži deljenje: gornji bitovi se dodaju donjim.</li>
        <li>${code("push")} ne svodi broj do kraja. Osnova ima samo 30 bita, pa proizvod sigurno staje, a svođenje se radi tek kad broj treba da se uporedi.</li>
        <li>${code("first.insert(...)")} vraća staru vrednost ako je ključ već postojao. Baš to je sledeća karika lanca.</li></ul>`],
    ],
  };

  // ---------- 4. stablo slova ----------
  /** Konačna mesta čvorova; ključ je put od korena. Stablo se gradi istim koracima kao u Rustu. */
  function build(words) {
    const nodes = [{ path: "", kids: {}, waiting: null, word: null, rest: [] }], steps = [];
    const copy = () => nodes.map((n) => ({ ...n, kids: { ...n.kids }, rest: [...n.rest] }));
    /** Kao `advance` u kodu; vraća čvor u koji reč ide dalje, ili null. */
    const advance = (at, j, left, log) => {
      if (isPal(words[j].slice(0, left))) { nodes[at].rest.push(j); log.rest = true; }
      if (left === 0) { nodes[at].word = j; log.end = true; return null; }
      const c = words[j][left - 1], next = nodes[at].kids[c];
      if (next == null) { nodes[at].kids[c] = nodes.length; nodes.push({ path: nodes[at].path + c, kids: {}, waiting: j, word: null, rest: [] }); log.leaf = nodes.length - 1; return null; }
      return next;
    };
    words.forEach((w, j) => {
      let at = 0;
      for (let left = w.length; left >= 0; left--) {
        const other = nodes[at].waiting;
        if (other != null) { nodes[at].waiting = null; const log = { kind: "push", j, other, at, left: words[other].length - (w.length - left) }; advance(at, other, log.left, log); steps.push({ ...log, nodes: copy() }); }
        const log = { kind: "word", j, at, left }, next = advance(at, j, left, log);
        steps.push({ ...log, next, nodes: copy() });
        if (next == null) break;
        at = next;
      }
    });
    return { nodes, steps };
  }
  function places(nodes) {
    const at = new Map(), kids = (n) => Object.keys(n.kids).sort().map((c) => nodes[n.kids[c]]), leaves = nodes.filter((n) => !Object.keys(n.kids).length).length, step = Math.min(86, 420 / leaves);
    let col = 0;
    const walk = (n) => { const ks = kids(n); ks.forEach(walk); at.set(n.path, { x: ks.length ? (at.get(ks[0].path).x + at.get(ks.at(-1).path).x) / 2 : CX + (col++ - (leaves - 1) / 2) * step, y: 40 + n.path.length * 50 }); };
    walk(nodes[0]);
    return at;
  }
  const unread = (words, j, depth) => rev(words[j].slice(0, words[j].length - depth));
  const trie = {
    id: "stablo", tab: "4. Stablo obrnutih reči", name: "Stablo obrnutih reči", file: "trie", best: true, technique: ["Trie", "Manacher's algorithm"], title: "Jedan silazak nađe sve partnere", height: 366,
    time: "O(n · L)", space: "O(n · L)",
    lead: "Sve reči se unazad upišu u jedno stablo slova. Reč se zatim čita unapred i silazi kroz stablo. Svaka reč na koju naiđe je unazad jednaka njenom početku, pa preostaje samo pitanje da li je ostatak palindrom, a to je izračunato unapred.",
    pro: "Vreme srazmerno zbiru dužina, i u najgorem slučaju; bez heširanja i bez sudara", con: "Najduži kod; mnogo parova dugačkih reči sa istim krajem napravi veliko stablo",
    why: [["Zašto je izabrano", "Jedino strogo ispunjava traženo vreme, a u merenju je najbrže na tri od četiri vrste ulaza kad reči nije sasvim malo."], ["Ključ", "Jedan silazak pita za sve partnere odjednom. Pretraga stane čim nijedna reč više ne odgovara, obično posle nekoliko slova."]],
    frames({ words }) {
      const f = [], found = [], { nodes: last, steps } = build(words), first = steps.length ? [{ path: "", kids: {}, waiting: null, word: null, rest: [] }] : last;
      const name = (n) => (n.path ? `čvor ${q(n.path)}` : "koren"), told = {}, once = (k, t) => (told[k] ? "" : ((told[k] = true), t));
      f.push(start(`Stablo je prazno. Unapred je za svaku reč izračunato koji su joj počeci i krajevi palindromi. Sada se reči ubacuju <b>od poslednjeg slova ka prvom</b>, pa put od korena predstavlja reč unazad.`, { nodes: first, phase: "ubacivanje", at: 0, hl: ["let mut nodes = vec![new_node(NONE)];"] }));
      for (const s of steps) {
        const n = s.nodes[s.at], w = words[s.kind === "push" ? s.other : s.j], begin = w.slice(0, s.left), leaf = s.leaf != null ? s.nodes[s.leaf] : null;
        const rest = s.rest && s.left ? ` Ostatak ${q(begin)} je palindrom, pa se reč upisuje u ${code("rest")} za ${name(n)}.${once("rest", " Ko ovde potroši sva svoja slova, dobija je kao partnera.")}` : "";
        const put = leaf ? ` Nastaje list ${q(leaf.path)}${words[leaf.waiting].length > leaf.path.length ? `, a ostala slova (${q(unread(words, leaf.waiting, leaf.path.length))}) čekaju u njemu${once("leaf", ". Ne prave se čvorovi koje niko drugi ne koristi")}.` : ", i tu je reč potrošena."}` : "";
        if (s.kind === "push") f.push({ nodes: s.nodes, found: [], phase: "ubacivanje", on: s.j, other: s.other, at: s.at, hl: ["let other = std::mem::replace(waiting, NONE);"], say: `Reč ${s.j} stiže u list u kom čeka reč ${s.other}. Sada su tu dve, pa list postaje običan čvor, a <b>reč ${s.other} prva kreće dalje</b>.${rest}${s.end ? " Ona se baš tu završava." : put}` });
        else f.push({ nodes: s.nodes, found: [], phase: "ubacivanje", on: s.j, at: s.leaf ?? s.at, hl: s.end ? ["nodes[at as usize].word = j as u32;"] : s.next == null ? ["nodes.push(new_node(j as u32));"] : ["at = advance(&mut nodes, at, j, left);"], step: s.at, say: `Reč ${s.j}, ${q(w)}${s.at || !w ? "" : `, čita se kao ${q(rev(w))}`}.${rest}${s.end ? ` Sva slova su pročitana, i reč se završava u ${n.path ? `čvoru ${q(n.path)}` : "korenu"}.` : s.next == null ? put : ` Dete za slovo ${q(w[s.left - 1])} već postoji, pa se silazi u njega.`}` });
      }
      words.forEach((w, i) => {
        let at = 0;
        for (let d = 0; d <= w.length; d++) {
          const n = last[at], left = w.length - d, snap = (o) => f.push({ nodes: last, found: [...found], phase: "traženje", on: i, at, read: d, ...o });
          if (n.waiting != null) {
            const j = n.waiting, u = unread(words, j, d), mine = w.slice(d), c = Math.min(u.length, mine.length), same = u.slice(0, c) === mine.slice(0, c), mid = mine.length > c ? mine.slice(c) : rev(u.slice(c)), good = same && isPal(mid) && i !== j;
            if (good) found.push([i, j]);
            snap({ other: j === i ? null : j, fresh: good ? 1 : 0, hl: good || same ? ["&& ends[i][left - common].1"] : ["if facing.all(|(a, b)| a == b)"], say: `Reč ${i}, ${q(w)}, stiže u list gde čeka reč ${j}. ${c ? `Porede se ${q(mine)} i ${q(u)}${once("cmp", ", pravo iz reči")}: ${same ? "zajednička slova se slažu" : "ne slažu se"}` : "Jedna od njih je potrošena"}. ${!same ? "Nema para." : i === j ? "Ali to je ista ta reč." : !mid ? `Obe su potrošene: par <b>(${i}, ${j})</b>.` : isPal(mid) ? `U sredini ostaje ${q(mid)}, palindrom: par <b>(${i}, ${j})</b>.` : `U sredini ostaje ${q(mid)}, a to nije palindrom.`}` });
            break;
          }
          if (left === 0) {
            const others = n.rest.filter((j) => j !== i);
            for (const j of others) found.push([i, j]);
            snap({ fresh: others.length, other: others[0], hl: ["let others = node.rest.iter()"], say: `Reč ${i}, ${q(w)}, je potrošena, a stoji se u ${n.path ? `čvoru ${q(n.path)}` : "korenu"}. ${others.length ? `U ${code("rest")} ${others.length === 1 ? "je reč" : "su reči"} ${others.join(", ")}: ${others.length === 1 ? "ostatak joj" : "ostatak im"} je palindrom, i <b>${others.length === 1 ? "daje par" : "sve daju par"}</b> bez ijednog novog poređenja.` : `U ${code("rest")} ${n.rest.length ? "je samo ona sama" : "nema nikoga"}, pa nema para.`}` });
            break;
          }
          const hit = n.word != null && isPal(w.slice(d));
          if (hit) found.push([i, n.word]);
          const next = n.kids[w[d]], ended = n.word == null ? "" : `Ovde se završava reč ${n.word}. Ostatak ${q(w.slice(d))} ${hit ? `je palindrom: par <b>(${i}, ${n.word})</b>. ` : "nije palindrom, pa nema para. "}`;
          snap({ fresh: hit ? 1 : 0, other: hit ? n.word : null, hl: hit ? ["pairs.push(vec![i as i32, node.word as i32]);"] : ["at = node.children[usize::from(word[depth] - b'a')];"], say: `Reč ${i}, ${q(w)}, ${d ? `pročitano ${q(w.slice(0, d))}` : "kreće od korena, prvim slovom"}. ${ended}${next == null ? `Deteta za ${q(w[d])} nema: <b>nijedna</b> reč unazad ne počinje sa ${q(w.slice(0, d + 1))}, pa je pretraga gotova.` : `Dete za ${q(w[d])} postoji, i ide se niže.`}` });
          if (next == null) break;
          at = next;
        }
      });
      f.push({ nodes: last, found, answer: found, done: true, phase: "gotovo", hl: ["pub fn palindrome_pairs"], say: `Nađeno je ${found.length} ${plural(found.length, "par", "para", "parova")}. Stablo ima ${last.length} ${plural(last.length, "čvor", "čvora", "čvorova")}, a reči zajedno ${sum(words)} ${plural(sum(words), "slovo", "slova", "slova")}. Nijedna reč nije čitana ponovo zbog drugog partnera.` });
      return f;
    },
    draw(f, { words }) {
      const at = places(build(words).nodes), out = [], here = f.at == null ? null : f.nodes[f.at];
      for (const n of f.nodes) {
        const { x, y } = at.get(n.path), on = n === here, passed = here && here.path.startsWith(n.path);
        if (n.path) { const p = at.get(n.path.slice(0, -1)), a = Math.atan2(y - p.y, x - p.x); out.push(mark.link("e" + n.path, p.x + 18 * Math.cos(a), p.y + 18 * Math.sin(a), x - 18 * Math.cos(a), y - 18 * Math.sin(a), { state: passed ? "active" : "idle" })); }
        if (n.word != null) out.push(mark.cell("r" + n.path, x - 18, y - 18, 36, 36, "", { round: true, state: "found" }));
        out.push(mark.cell("n" + n.path, x - 14, y - 14, 28, 28, n.path.at(-1) ?? "", { round: true, size: 15, state: on ? "active" : passed ? "compare" : "idle" }));
        if (n.waiting != null) out.push(label("u" + n.path, x, y + 31, `${unread(words, n.waiting, n.path.length) || "–"} → ${n.waiting}`, { anchor: "middle", size: 13 }));
      }
      const info = here ? (here.waiting != null ? `list: čeka reč ${here.waiting}` : `čvor: word = ${here.word ?? "nema"}, rest = [${here.rest.join(", ")}]`) : "prsten: tu se završava reč";
      const read = f.read != null ? `pročitano ${f.read} od ${words[f.on].length}` : "";
      return [...wordList(words, f), ...pairList(f), ...out, line("info", 352, info, { cls: "strong", size: 14 }), label("ph", 12, 300, f.phase), label("rd", 12, 322, read)];
    },
    article: [
      ["Ideja", `
        <p>Mapa odgovara na pitanje „postoji li baš ova reč“, pa se mora pitati posebno za svaki rez. ${concept("trie", "Trie")} odgovara na sve rezove odjednom. Ako su u njemu reči zapisane unazad, a nova reč se čita unapred, posle d slova se stoji u čvoru koji znači „reči koje unazad počinju ovako“. To su tačno oni kandidati koji se sa njom slažu u prvih d parova slova.</p>`],
      ["Dva načina da se reč potroši", `
        <ul><li><b>Prva se potroši druga reč.</b> U čvoru piše da se tu neka reč završava. Ostatak reči koja se čita je sredina, i mora da bude palindrom.</li>
        <li><b>Prva se potroši reč koja se čita.</b> Sve reči ispod tog čvora su kandidati, a sredina je ono što njima preostaje. Da se ne bi obilazilo celo podstablo, svaka reč pri ubacivanju ostavi svoj broj u spisku ${code("rest")} svakog čvora od kog joj je ostatak palindrom.</li></ul>
        <p>Obe potrošene u isto vreme su poseban slučaj drugog pravila: ostatak je prazan, a prazno je palindrom. Zato se svaki par nađe tačno jednom.</p>`],
      ["List u kom reč čeka", `
        <p>U običnom stablu bi 5000 slučajnih reči od 300 slova napravilo oko milion i po čvorova, a posle nekoliko prvih slova kroz svaki prolazi samo jedna reč. Zato se reč zaustavi u prvom čvoru koji je samo njen. Ostala slova se ne prepisuju, nego se po potrebi čitaju iz same reči. Kad u isti list stigne druga reč, prva se spusti za jedan čvor i list postaje običan čvor.</p>
        <p>U probi pre konačnog merenja je stablo bez tog dodatka na dugačkim rečima bilo oko tri puta sporije. Ideja algoritma se ne menja, menja se samo koliko memorije mora da se dotakne.</p>`],
      ["Palindromski krajevi", `
        <p>Pitanje „da li je ostatak palindrom“ mora da ima odgovor u jednom koraku. Zato se za svaku reč unapred popuni tabela: za svaku dužinu, da li su početak i kraj te dužine palindromi. Obična reč se proveri prosto. Ako poređenja ima previše, tabelu popuni ${concept("manacherov-algoritam", "Manacherov algoritam")}: palindrom čija sredina stoji tako da dodiruje početak ili kraj reči je upravo traženi. Bez toga bi reč od 300 slova a tražila oko 45.000 poređenja, umesto nekoliko stotina.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L)</b>, tačnije srazmerno zbiru dužina svih reči. Tabela palindroma je O(L) po reči. Ubacivanje i traženje prelaze svako slovo jednom. Svaki upis u ${code("rest")} se pripisuje jednom slovu, a svaki pročitan daje jedan par odgovora. U listu se slova porede najviše jednom, i tu je pretraga gotova.</p>
        <p><b>Memorija, O(n · L).</b> Čvor ima 26 mesta za decu, i sa ostalim poljima oko 136 bajtova. Najviše ih nastane kad reči idu u parovima koji se razlikuju tek u prvom slovu: za 5000 takvih reči oko 750.000 čvorova, preko 100 MB. To je raspored „parovi blizanaca“ u merenju, i jedini na kom stablo gubi i kad je reči mnogo.</p>`],
      ["Zamke", `
        <ul><li><b>Smer.</b> U stablu su reči unazad, a čita se unapred. Ako se oba okrenu isto, nađu se reči sa istim početkom, a ne parovi.</li>
        <li><b>Samo prvi slučaj.</b> Rešenje bez spiska ${code("rest")} prođe primere sa dužom levom reči, a propusti sve sa dužom desnom.</li>
        <li><b>Reč nađe sebe</b>, i u listu i u spisku, kad je palindrom.</li>
        <li><b>Prazna reč</b> se završava u korenu, i tada koren ima oznaku kraja. Za nju nema posebnog koda.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi su u jednom ${code("Vec")}, a veza je broj, ne ${code("Box")}. ${code("u32")} umesto ${code("usize")} skoro prepolovi čvor, a ${code("NONE")} je broj koji nijedan čvor ne može da ima.</li>
        <li>${concept("mem-replace", "mem::replace")} u jednom potezu uzme reč koja je čekala i upiše da više niko ne čeka. Tako se ne drži pozajmica dok se stablo menja.</li>
        <li>${code("advance")} prima ${code("&mut nodes")} kao argument. Da je zatvorenje samo uzelo pozajmicu, između dva poziva ništa drugo ne bi smelo da dirne ${code("nodes")}.</li>
        <li>${concept("zip", "zip")} staje kad se potroši kraći od dva niza, a to je tačno zajednički deo koji treba uporediti.</li></ul>`],
    ],
  };

  LC.start({
    number: 336, title: "Palindrome Pairs", difficulty: "Teško", url: "https://leetcode.com/problems/palindrome-pairs/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "samo vežba: parovi reči čiji je spoj palindrom se u programima ne traže; korisni delovi su već na karticama za traženje po ključu i po početku teksta",
      summary: "Nađi sve parove različitih reči čiji je spoj palindrom, u vremenu srazmernom zbiru dužina.",
      topics: ["Strings", "Palindrome", "Hash table", "Trie"],
      techniques: ["Brute force", "Complement lookup", "Rolling hash", "Manacher's algorithm", "Trie"],
      structures: ["HashMap", "Trie", "Vec"],
      rust: ["any and all", "enumerate", "split_at", "zip", "take_while", "mem::replace", "rev"],
    },
    input: {
      fields: [{ id: "words", label: "words", size: 34 }],
      presets: [
        { label: "Sve tri vrste parova", values: { words: "sll, s, sssll, lls, cat" } },
        { label: "LeetCode 1", values: { words: "abcd, dcba, lls, s, sssll" } },
        { label: "LeetCode 2", values: { words: "bat, tab, cat" } },
        { label: "Prazna reč", values: { words: "a, , aba, ab" } },
        { label: "Samo slovo a", values: { words: "a, aa, aaa, aaaa" } },
        { label: "Isti krajevi", values: { words: "abcd, bbcd, cbcd, dcb" } },
      ],
      parse(v) {
        const words = v.words.split(",").map((w) => w.trim());
        if (words.length > MAX.words) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX.words} reči.`);
        if (words.some((w) => w.length > MAX.len)) throw new Error(`Za prikaz reč ima najviše ${MAX.len} slova.`);
        if (words.some((w) => !/^[a-z]*$/.test(w))) throw new Error("Dozvoljena su samo mala engleska slova.");
        if (new Set(words).size < words.length) throw new Error("Reči moraju da budu različite.");
        return { words };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX.words), k = 1 + Math.floor(rnd() * 3), words = new Set();
        for (let t = 0; t < n; t++) words.add(Array.from({ length: Math.floor(rnd() * (MAX.len + 1)) }, () => "abc"[Math.floor(rnd() * k)]).join(""));
        return { words: [...words] };
      },
      /** Nezavisno od scena: svaki spoj se proveri slovo po slovo. */
      valid({ words }, ans) {
        const good = [];
        for (let i = 0; i < words.length; i++) for (let j = 0; j < words.length; j++) {
          const t = words[i] + words[j];
          if (i !== j && [...t].every((c, k) => c === t[t.length - 1 - k])) good.push(`${i},${j}`);
        }
        return ans.length === good.length && String(ans.map(String).sort()) === String(good.sort());
      },
    },
    scenes: [task, brute, wordMap, rolling, trie],
    compare: {
      nLabel: "broj reči", race: [100, 1000, 5000],
      layouts: [["short", "kratke (1–8 slova)"], ["long", "slučajne, 300 slova"], ["almost", "skoro sve a, 300 slova"], ["twins", "parovi blizanaca, 300 slova"]],
      benchNote: "Medijana 3 do 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod „skoro sve a“ reč ima 299 slova a i jedno drugačije. „Parovi blizanaca“ su slučajne reči od 300 slova, po dve koje se razlikuju samo u prvom slovu. U vreme ulazi i oslobađanje ulaznih reči, jednako za sva rešenja.",
      verdictTitle: "Izabrano: stablo obrnutih reči",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const N = 5000, kinds = { short: "kratke", long: "slučajne od 300", almost: "skoro sve a", twins: "blizanci" }, names = { brute_force: "gruba sila", word_map: "mapa", rolling_hash: "heš" };
        const worst = (k) => Math.max(...Object.keys(kinds).map((l) => at(l, N)[k])), a = at("almost", N), s = at("short", N), l = at("long", N);
        const loses = Object.keys(kinds).flatMap((g) => bench[g].flatMap((r) => { const k = Object.keys(names).reduce((p, c) => (r[c] < r[p] ? c : p)); return r[k] < r.trie * 0.97 ? [`${kinds[g]}, n = ${num(r.n)}: ${names[k]} ${t(r[k])} prema ${t(r.trie)}`] : []; }));
        return `<p>Jedino koje i u najgorem slučaju strogo ispunjava traženo vreme, srazmerno zbiru dužina. Za ${num(N)} reči od 300 slova treba mu ${t(l.trie)} kad su slučajne i ${t(a.trie)} kad su skoro sve iste. Od četiri merene vrste ulaza, najsporija mu traje ${t(worst("trie"))}; hešu ${t(worst("rolling_hash"))}, mapi ${t(worst("word_map"))}, a gruboj sili ${t(worst("brute_force"))}.</p>
        <ul><li><b>Zašto ne mapa obrnutih reči:</b> za ${num(N)} kratkih reči traje ${x(s.word_map, s.trie)} puta duže, za slučajne od 300 slova ${x(l.word_map, l.trie)} puta, a kad se slova ponavljaju ${x(a.word_map, a.trie)} puta. Ali je mnogo kraća, i za obične reči potpuno dovoljna.</li>
        <li><b>Zašto ne kotrljajući heš:</b> kad se slova ponavljaju, ${x(a.word_map, a.rolling_hash)} puta je brži od mape, a ${x(a.rolling_hash, a.trie)} puta sporiji od stabla. Na slučajnim rečima od 300 slova je sporiji i od mape, jer računa brojeve za sve početke, a zatreba mu tek poneki.</li>
        <li><b>Zašto ne gruba sila:</b> ${x(s.brute_force, s.trie)} puta sporija za ${num(N)} kratkih reči, i ${x(a.brute_force, a.trie)} puta kad se slova ponavljaju.</li>
        <li><b>Gde izabrano gubi</b> (navedeno je najbrže rešenje): ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Mali broj reči ne isplati pripremu, a blizanci prave najveće moguće stablo.</li></ul>`;
      },
      article: [
        ["Šta se čita ponovo", `
          <table><thead><tr><th>rešenje</th><th>kandidati za jednu reč</th><th>da li je sredina palindrom</th><th>poređenje sa partnerom</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>sve reči</td><td colspan="2">zajedno, od krajeva ka sredini</td></tr>
          <tr><td>mapa</td><td>po jedan na svakom rezu</td><td>ispočetka na svakom rezu</td><td>heš celog dela, na svakom dobrom rezu</td></tr>
          <tr><td>heš</td><td>po jedan na svakom rezu</td><td>iz tabele</td><td>broj iz tabele, slova samo kod pogotka</td></tr>
          <tr><td>stablo</td><td>svi odjednom</td><td>iz tabele</td><td>jedan silazak za sve rezove</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <p>Za obične reči iz rečnika mapa je razuman izbor: četrdesetak redova, i blizu je najbržem. Stablo se isplati kad ulaz može da bude zlonameran ili sa mnogo ponavljanja, i kad je vreme srazmerno ulazu uslov, kao ovde. Na razgovoru za posao je razuman put: prvo mapa, pa objasniti šta u njoj čita isto dvaput, i kako stablo to uklanja.</p>`],
        ["Dokle je stiglo doterivanje", `
          <p>Prvo stablo, sa čvorom za svako slovo i decom u lancu, gubilo je od mape na većini slučajnih ulaza. Presudile su tri izmene, sve izmerene:</p>
          <ul><li>reč čeka u listu dok ne naiđe druga sa istim početkom, pa čvorova ima neuporedivo manje;</li>
          <li>deca su niz od 26 mesta umesto lanca; dok je čvorova bilo mnogo, to bi trošilo previše memorije, a sada je kod kratkih reči osetno brže;</li>
          <li>palindromski krajevi se prvo traže prosto, a Manacher se zove samo za reči koje se mnogo ponavljaju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mapa sa skupom dužina.</b> Umesto svih rezova probaju se samo dužine koje među rečima postoje. Pomaže kad su sve reči iste dužine, a najgori slučaj ostaje isti.</li>
          <li><b>Potpuno sabijeno stablo</b> (radix tree), gde grana nosi više slova. Smanjilo bi i blizance, ali spisak ${code("rest")} tada mora da postoji i usred grane.</li>
          <li><b>Uređen spisak obrnutih reči</b> i binarna pretraga umesto stabla. Isti kandidati, uz dodatni log n po rezu.</li>
          <li><b>Palindromi pomoću KMP tabele</b> nad rečju i njenim obrnutim oblikom, kao u ${problem("0214", "shortest_palindrome", "zadatku 214", "kmp")}. Isto O(L), samo jednom za početke i jednom za krajeve.</li></ul>`],
      ],
    },
  });
})();
