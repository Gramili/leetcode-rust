// Group Shifted Strings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const q = (t) => `„${esc(t)}“`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const MAX_N = 8, MAX_K = 5;

  // ---------- račun ----------
  const num = (c) => c.charCodeAt(0) - 97;
  const around = (from, to) => (num(to) + 26 - num(from)) % 26;
  const shifts = (a, b) => [...a].map((c, i) => around(c, b[i]));
  const steps = (w) => [...w].slice(1).map((c, i) => around(w[i], c));
  const distances = (w) => [...w].map((c) => around(w[0], c));
  const same = (a, b) => a.length === b.length && shifts(a, b).every((s, _, all) => s === all[0]);
  const signed = (v) => (v < 0 ? `−${-v}` : String(v));
  const compare = (a, b) => { const x = steps(a), y = steps(b), at = x.findIndex((v, i) => v !== y[i]); return a.length - b.length || (at < 0 ? 0 : x[at] - y[at]); };
  function grouped(words) {
    const out = [];
    words.forEach((w, i) => { const g = out.find((x) => same(words[x[0]], w)); if (g) g.push(i); else out.push([i]); });
    return out;
  }
  const answerOf = (words, groups) => groups.map((g) => g.map((i) => words[i]));

  // ---------- crtanje ----------
  const HEIGHT = 505, WW = 82, GAP = 8, GY = 206, GH = 36, GW = 66, KW = 118;
  const wx = (k, n) => (W - n * (WW + GAP) + GAP) / 2 + k * (WW + GAP);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  /** Reči gore, grupe dole. Na mestu reči koja je otišla u grupu ostaje prazno polje. */
  function board(words, { groups = [], keys = [], order, under, at, rep, hot, pair, good, answer }) {
    const n = words.length, o = [], where = new Map(), slot = order ?? words.map((_, i) => i);
    const wide = Math.max(...grouped(words).map((g) => g.length)) * GW, GX = (W - wide + (keys.length ? KW : 0)) / 2;
    groups.forEach((g, r) => g.forEach((i, c) => where.set(i, [r, c])));
    slot.forEach((i, k) => {
      const spot = where.get(i), x = wx(k, n);
      if (spot) o.push(mark.cell("hole" + i, x, 40, WW, 34, "", { state: "ghost" }));
      const state = answer ? "found" : pair?.includes(i) ? (good ? "found" : "compare") : i === at ? "active" : i === rep ? "compare" : spot ? (spot[0] === hot ? "found" : "seen") : "idle";
      o.push(mark.cell("w" + i, spot ? GX + spot[1] * GW : x, spot ? GY + spot[0] * GH : 40, spot ? GW - 6 : WW, spot ? GH - 6 : 34, words[i], { size: 17, state }));
      if (under) o.push(mark.text("u" + i, x + WW / 2, 92, under[i] || "bez koraka", { anchor: "middle", cls: "label", size: 12 }));
    });
    groups.forEach((g, r) => keys[r] != null && o.push(mark.cell("k" + r, GX - KW, GY + r * GH, KW - 12, GH - 6, keys[r], { size: 13, state: r === hot ? "found" : "idle" })));
    return o;
  }
  /** Red polja u sredini: broj, a ispod njega od čega je nastao. */
  function letterRow(name, items) {
    const CW = 64, x = (k) => (W - items.length * CW) / 2 + k * CW;
    return [mark.text("rowname", x(0) - 14, 140, name, { anchor: "end", cls: "label", size: 14 }), ...items.map((it, k) => mark.cell("n" + k, x(k) + 2, 118, CW - 4, 34, it.t, { size: 18, sub: it.sub, state: it.state }))];
  }
  const shiftRow = (a, b, values = shifts(a, b).map(String), state = () => "found") => letterRow("pomeraj", values.map((t, k) => ({ t, sub: `${a[k]}→${b[k]}`, state: state(k) })));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sva slova za isti broj mesta", height: HEIGHT,
    lead: "Reč se pomera tako što svako slovo pređe na sledeće u azbuci, a posle <b>z</b> opet dolazi <b>a</b>. Spoji u grupe reči koje se pomeranjem dobijaju jedna iz druge.",
    frames({ words }) {
      const gs = grouped(words), pairs = words.flatMap((_, i) => words.slice(i + 1).map((_, k) => [i, i + 1 + k])), f = [];
      f.push({ say: `Na ulazu ${plural(words.length, "je", "su", "je")} ${count(words.length, "reč", "reči", "reči")}, samo od malih engleskih slova.` });
      const raw = ([i, j]) => [...words[i]].map((c, k) => num(words[j][k]) - num(c));
      const alike = pairs.filter(([i, j]) => same(words[i], words[j])), plain = alike.find((p) => words[p[0]] !== words[p[1]]) ?? alike[0];
      const torn = alike.find((p) => new Set(raw(p)).size > 1), near = pairs.find(([i, j]) => words[i].length === words[j].length && !same(words[i], words[j]));
      if (plain) {
        const [a, b] = plain.map((i) => words[i]), by = shifts(a, b)[0];
        f.push({ pair: plain, good: true, row: { values: shifts(a, b).map(String) }, say: a === b ? `Reč ${q(a)} se javlja dvaput. To je pomeraj 0, dakle ista grupa, a u rezultatu ostaju oba primerka.` : `${q(a)} i ${q(b)} su ista grupa: svako slovo je pomereno za ${by}.` });
      }
      if (torn) { const [a, b] = torn.map((i) => words[i]), d = raw(torn); f.push({ pair: torn, row: { values: d.map(signed), raw: true }, say: `Zamka: ako se kod reči ${q(a)} i ${q(b)} samo oduzmu mesta u azbuci, razlike su ${d.map(signed).join(", ")}, i izgleda kao da nisu ista grupa. Ali azbuka je <b>krug</b> od 26 slova: ${-d.find((v) => v < 0)} unazad je isto što i ${26 + d.find((v) => v < 0)} unapred. Zato se svuda računa ostatak pri deljenju sa 26.` }); }
      if (near) { const [a, b] = near.map((i) => words[i]); f.push({ pair: near, row: { values: shifts(a, b).map(String) }, say: `${q(a)} i ${q(b)} nisu ista grupa: pomeraji su ${shifts(a, b).join(", ")}, a moraju svi da budu jednaki.` }); }
      f.push({ groups: gs, done: true, answer: answerOf(words, gs), say: `${plural(gs.length, "Nastaje", "Nastaju", "Nastaje")} ${count(gs.length, "grupa", "grupe", "grupa")}. Svaka reč je u tačno jednoj, a ona bez para ostaje sama. Redosled grupa i reči u njima nije važan.` });
      return f;
    },
    draw: (f, { words }) => [counter(f.done ? "grupe" : `reči: ${words.length}`), ...board(words, { ...f, answer: f.done }), ...(f.row ? shiftRow(...f.pair.map((i) => words[i]), f.row.values, (k) => (f.good || (!f.row.raw && f.row.values[k] === f.row.values[0]) ? "found" : "compare")) : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Uzmi ${code("abc")}. Kad se svako slovo pomeri za jedno mesto, dobije se ${code("bcd")}, pa ${code("cde")}, i tako do ${code("xyz")}. Posle toga dolazi ${code("yza")}, jer se iza z nastavlja od a. Tih 26 reči čini krug, i sve pripadaju istoj grupi.</p>
        <pre>["abc", "bcd", "acef", "xyz", "az", "ba", "a", "z"]
  ->  [["acef"], ["a", "z"], ["abc", "bcd", "xyz"], ["az", "ba"]]</pre>`],
      ["Kad su dve reči u istoj grupi", `
        <p>Kad su iste dužine i kad je pomeraj <b>isti na svakom mestu</b>. Odatle sledi i drugi opis: razmaci između slova <b>u istoj reči</b> moraju da budu isti. Pomeranje menja sva slova, ali ne i razmake među njima, kao što se melodija odsvirana u drugom tonalitetu i dalje prepoznaje.</p>
        <p>Prvi opis poredi dve reči. Drugi opisuje jednu, pa može da posluži kao oznaka po kojoj se reči razvrstavaju. To je ${concept("kanonski-oblik", "kanonski oblik")}, i na njemu počivaju drugo i treće rešenje.</p>`],
      ["Zamka: azbuka je krug", `
        <p>Od a do z ima 25 koraka, a od b do a jedan korak unazad. U krugu od 26 slova je jedan unazad isto što i 25 unapred, pa su ${code("az")} i ${code("ba")} ista grupa. Ko poredi obične razlike, dobije 25 i −1 i razdvoji ih.</p>
        <p>Računanje u krugu ima svoje ime, ${concept("modularna-aritmetika", "modularna aritmetika")}. Ovde se svodi na jedan izraz: ${code("(b + 26 - a) % 26")}.</p>`],
      ["Zamka: jedno slovo", `
        <p>Sve reči od jednog slova su u istoj grupi, jer se od svakog slova pomeranjem stiže do svakog drugog. Zato su ${code("a")} i ${code("z")} zajedno.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči ima od 1 do 200, a svaka ima od 1 do 50 slova.</li>
        <li>Slova su samo mala engleska, njih 26.</li>
        <li>Redosled rezultata je slobodan, pa testovi ovde prvo urede i grupe i reči u njima.</li></ul>`],
    ],
  };

  // ---------- 1. sa svakom grupom ----------
  const pairwise = {
    id: "sa_svakom_grupom", tab: "1. Sa svakom grupom", name: "Sa svakom grupom", file: "pairwise", technique: ["Brute force"], title: "Da li je pomeraj svuda isti?", height: HEIGHT,
    time: "O(k · n²)", space: "O(1)",
    lead: "Za svaku reč se redom pitaju postojeće grupe: da li se tvoja prva reč jednim pomerajem pretvara u ovu? Prazno polje znači da se do tog slova nije ni stiglo.",
    pro: "Bez mape i bez ključeva; najbrže kad je grupa malo", con: "Kad je grupa mnogo, svaka reč se poredi sa svima",
    why: [["Prednost", "Reči različite dužine se odbace bez čitanja ijednog slova."], ["Mana", "Broj poređenja raste sa kvadratom broja reči."]],
    frames({ words }) {
      const groups = [], f = [];
      let asked = 0, saidLen = false, saidRep = false, saidStop = false, saidAll = false;
      const snap = (o) => f.push({ groups: groups.map((g) => [...g]), asked, ...o });
      words.forEach((w, i) => {
        let home = -1;
        for (let g = 0; g < groups.length && home < 0; g++) {
          const rep = words[groups[g][0]];
          asked++;
          if (rep.length !== w.length) {
            snap({ at: i, rep: groups[g][0], hl: ["if a.len() != b.len() {"], say: `${q(w)} i ${q(rep)}: dužine su ${w.length} i ${rep.length}.${saidLen ? " Nisu ista grupa." : " Pomeranje ne menja dužinu, pa slova ne moraju ni da se čitaju."}` });
            saidLen = true;
            continue;
          }
          const s = shifts(rep, w), bad = s.findIndex((v) => v !== s[0]);
          if (bad < 0) home = g;
          snap({ at: i, rep: groups[g][0], bad, hl: [bad < 0 ? "Some(group) => group.push(word)," : "shifts.all(|shift| Some(shift) == first)"], say: bad < 0 ? `Od ${q(rep)} do ${q(w)} je pomeraj ${s[0]}${s.length > 1 ? " na svakom mestu" : ", a drugog slova nema"}. Ista grupa.${saidRep ? "" : " Dovoljno je pitati prvu reč grupe, jer su sve ostale pomerene u odnosu na nju."}` : `Od ${q(rep)} do ${q(w)}: prvo slovo je pomereno za ${s[0]}, a ${bad + 1}. za ${s[bad]}. ${saidStop ? "Nisu ista grupa." : `Nisu ista grupa${bad < s.length - 1 ? ", i ostala slova se ne gledaju" : ""}.`}` });
          if (bad < 0) saidRep = true; else saidStop = true;
        }
        if (home >= 0) { groups[home].push(i); return; }
        const none = !groups.length;
        groups.push([i]);
        snap({ hot: groups.length - 1, hl: ["None => groups.push(vec![word]),"], say: none ? `Grupa još nema, pa ${q(w)} počinje prvu.` : `Nijedna postojeća grupa ne odgovara, pa ${q(w)} počinje novu.${saidAll ? "" : " Da bi se to utvrdilo, morale su da se pitaju sve."}` });
        if (!none) saidAll = true;
      });
      snap({ done: true, answer: answerOf(words, groups), hl: ["pub fn group_strings"], say: `${plural(groups.length, "Nastala je", "Nastale su", "Nastalo je")} ${count(groups.length, "grupa", "grupe", "grupa")}, uz ${count(asked, "poređenje", "poređenja", "poređenja")}. Za 200 reči od kojih je svaka sama bilo bi ih 19.900.` });
      return f;
    },
    draw(f, { words }) {
      const a = words[f.rep], b = words[f.at];
      return [counter(`${f.done ? "gotovo, " : ""}poređenja reči: ${f.asked}`), ...board(words, { ...f, answer: f.done }), ...(f.bad == null ? [] : shiftRow(a, b, shifts(a, b).map((v, k) => (f.bad >= 0 && k > f.bad ? "" : String(v))), (k) => (f.bad < 0 ? "found" : k === f.bad ? "compare" : k > f.bad ? "ghost" : "active")))];
    },
    article: [
      ["Ideja", `
        <p>Najdirektnije rešenje drži spisak grupa i za svaku reč redom proveri da li negde pripada. Provera je sam uslov iz zadatka: za koliko je pomereno prvo slovo, i da li su i sva ostala pomerena za toliko.</p>`],
      ["Zašto je dovoljna prva reč", `
        <p>Pomeraji se nadovezuju. Ako je druga reč pomerena za 3 u odnosu na prvu, a treća za 5 u odnosu na drugu, onda je treća za 8 pomerena u odnosu na prvu. Zato se nijedna reč ne slaže sa delom grupe: ili joj odgovaraju sve, ili nijedna.</p>
        <p>Iz istog razloga najviše jedna grupa može da odgovara, pa se staje na prvoj koja se pronađe.</p>`],
      ["Kad je brzo", `
        <p>Poređenje je jeftino. Različite dužine se odbace odmah, a reči iste dužine se u slučajnom tekstu razlikuju već kod drugog slova. Tek kad reči imaju isti početak, kao reči od 50 slova koje se razlikuju na samom kraju, svako poređenje čita sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n²)</b> u najgorem slučaju, gde je k dužina reči: 200 reči bez ijednog para je 19.900 poređenja, puta do 50 slova. Ako je grupa samo g, poređenja je najviše g · n.</p>
        <p><b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("shifts.next()")} uzme prvi pomeraj, a ${code("all")} nastavi od drugog, jer je to isti iterator. Vidi ${concept("any-i-all", "any i all")}.</li>
        <li>Poredi se ${code("Some(shift) == first")}, pa prazna reč ne traži poseban slučaj.</li>
        <li>${code("to + 26 - from")} se računa sleva nadesno, pa ${code("u8")} ni u jednom trenutku ne padne ispod nule. Najveći međurezultat je 122 + 26 = 148, i staje. Izraz ${code("to - from + 26")} bi za b → a u razvojnoj verziji prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorted = {
    id: "sortiranje", tab: "2. Sortiranje po koracima", name: "Sortiranje po koracima", file: "sort_steps", technique: ["Sorting", "Grouping consecutive runs"], title: "Ista grupa, jedna do druge", height: HEIGHT,
    time: "O(k · n log n)", space: "O(1)",
    lead: "Svaku reč opisuju koraci od slova do sledećeg slova. Kad se spisak uredi po dužini i tim koracima, cele grupe stoje zajedno, pa se pokupe u jednom prolazu.",
    pro: "Nijedan ključ se ne čuva, i grupe izlaze uvek istim redom", con: "Koraci iste reči se računaju iznova pri svakom poređenju",
    why: [["Prednost", "Kad skoro svaka reč ima svoju grupu, može da bude brže i od mape."], ["Mana", "Dugačke reči sa istim početkom se porede do kraja, i to mnogo puta."]],
    frames({ words }) {
      const f = [], n = words.length, under = words.map((w) => steps(w).join(" ")), order = words.map((_, i) => i).sort((a, b) => compare(words[a], words[b]) || a - b), groups = [];
      const long = words.findIndex((w) => w.length > 1), torn = words.find((w) => [...w].some((c, i) => i && c < w[i - 1]));
      f.push({ phase: "ulazni redosled", hl: ["strings.sort_unstable_by(|a, b| compare(a, b));"], say: "Spisak se uređuje u mestu, ali ne po abecedi, nego po pravilu iz funkcije <code>compare</code>." });
      f.push({ phase: "koraci između susednih slova", under, hl: ["pairs.map(|pair| (pair[1] + 26 - pair[0]) % 26)"], say: long < 0 ? "Reč od jednog slova nema nijedan korak, pa su sve takve jednake." : `Ispod svake reči su koraci od slova do sledećeg. ${q(words[long])} ima ${steps(words[long]).join(", ")}. Kad se cela reč pomeri, koraci ostaju isti.${torn ? ` Korak unazad se broji ukrug: kod ${q(torn)} je korak od ${esc([...torn].find((c, i) => torn[i + 1] < c))} do ${esc([...torn].find((c, i) => i && c < torn[i - 1]))} jednak ${steps(torn)[[...torn].findIndex((c, i) => torn[i + 1] < c)]}.` : ""}` });
      const pair = words.flatMap((_, i) => words.slice(i + 1).map((_, k) => [i, i + 1 + k])).find(([i, j]) => words[i].length === words[j].length && compare(words[i], words[j]));
      if (pair) {
        const [a, b] = pair.map((i) => words[i]), x = steps(a), y = steps(b), at = x.findIndex((v, i) => v !== y[i]);
        f.push({ phase: "jedno poređenje", under, pair, hl: ["by_len.then_with(|| steps(a).cmp(steps(b)))"], say: `Poređenje ${q(a)} i ${q(b)}: dužina je ista, pa odlučuju koraci. ${at + 1}. korak je ${x[at]} prema ${y[at]}, i ${q(x[at] < y[at] ? a : b)} ide ranije. Dalje se ne računa.` });
      }
      f.push({ phase: "uređeno", order, under, hl: ["strings.sort_unstable_by(|a, b| compare(a, b));"], say: "Posle uređivanja su reči sa istim koracima jedna do druge. Redosled među njima nije važan." });
      order.forEach((i, k) => {
        const told = groups.length > 1, fits = k > 0 && !compare(words[order[k - 1]], words[i]);
        if (fits) groups.at(-1).push(i); else groups.push([i]);
        f.push({ phase: "skupljanje grupa", order, under, groups: groups.map((g) => [...g]), hot: groups.length - 1, hl: [fits ? "group.push(word);" : "_ => groups.push(vec![word]),"], say: fits ? `${q(words[i])} ima iste korake kao ${q(words[groups.at(-1)[0]])}, prva reč poslednje grupe. Ide kod nje.` : k ? `${q(words[i])} se razlikuje od poslednje grupe, pa počinje novu.${told ? "" : " Prethodna je sigurno gotova: niko njen ne može da dođe kasnije."}` : `${q(words[i])} je prva, i počinje prvu grupu.` });
      });
      f.push({ phase: "gotovo", order, under, groups, done: true, answer: answerOf(words, groups), hl: ["pub fn group_strings"], say: `${plural(groups.length, "Nastala je", "Nastale su", "Nastalo je")} ${count(groups.length, "grupa", "grupe", "grupa")}. Za skupljanje ${plural(n, "je bila dovoljna jedna reč", "je bilo dovoljno", "je bilo dovoljno")}${n % 10 === 1 && n % 100 !== 11 ? "" : ` ${n - 1} poređenja sa poslednjom grupom`}.` });
      return f;
    },
    draw: (f, { words }) => [counter(f.phase), ...board(words, { ...f, answer: f.done })],
    article: [
      ["Ideja", `
        <p>Ako su reči iste grupe jedna do druge, grupisanje je jedan prolaz: uporedi reč sa poslednjom grupom. Do tog redosleda se stiže ${concept("sortiranje", "sortiranjem")} po nečemu što je za celu grupu isto. Sama slova nisu, a koraci između susednih slova jesu.</p>`],
      ["Zašto koraci dobro opisuju grupu", `
        <p>Prvo, pomeranje ih ne menja: i ${code("abc")} i ${code("xyz")} imaju korake 1, 1. Drugo, iz prvog slova i koraka se cela reč može ponovo sastaviti. Zato se dve reči sa istim koracima razlikuju samo po prvom slovu, dakle po pomeraju. Isti koraci znače istu grupu, i obrnuto.</p>`],
      ["Zašto se prvo poredi dužina", `
        <p>Reč od k slova ima k − 1 korak, pa bi za neprazne reči i sami koraci bili dovoljni. Dužina se ipak pita prva iz dva razloga: jeftinija je, a uz to razdvaja praznu reč od reči sa jednim slovom, jer obe imaju nula koraka. Zadatak praznu reč ne daje, ali kod zbog nje ne mora da bude pogrešan.</p>`],
      ["Šta se računa više puta", `
        <p>Koraci se ne pamte, nego se prave dok poređenje traje, i staju na prvoj razlici. Kad se reči razlikuju već na početku, to je skoro besplatno. Kad dugačke reči imaju zajednički početak, svako od oko n · log₂ n poređenja ga prođe ponovo. Mapa u trećem rešenju svaku reč pročita stalan broj puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n log n)</b>: za 200 reči oko 1.500 poređenja, od po najviše 49 koraka. <b>Memorija, O(1)</b> pored rezultata, jer se spisak uređuje u mestu, a iteratori ne prave nizove.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Iteratori imaju ${code("cmp")}, koji ih poredi član po član, kao reči u rečniku. Vidi ${concept("leksikografski-poredak", "Leksikografski poredak")}.</li>
        <li>${code("then_with")} prima zatvorenje i pozove ga samo ako su dužine iste. Obično ${code("then")} bi korake poredilo uvek. Vidi ${concept("ordering", "Ordering")}.</li>
        <li>${concept("windows", "windows(2)")} daje sve parove susednih bajtova, a za reč od jednog slova nijedan.</li>
        <li>Isto pravilo služi i za uređivanje i za pitanje „da li je ista grupa“, pa ta dva ne mogu da se raziđu.</li></ul>`],
    ],
  };

  // ---------- 3. mapa ----------
  const map = {
    id: "udaljenost_od_prvog", tab: "3. Udaljenost kao ključ", name: "Udaljenost od prvog slova kao ključ", file: "distance_key", best: true, technique: ["Canonical form"], title: "Vrati reč unazad dok ne počne sa a", height: HEIGHT,
    time: "O(k · n)", space: "O(k · n)",
    lead: "Za svako slovo se izračuna koliko je daleko od prvog, ukrug. Cela grupa ima iste brojeve, pa su oni ključ u mapi, a vrednost je spisak reči.",
    pro: "Svaka reč se obradi jednom, bez obzira na broj grupa i na zajednički početak", con: "Za kratke spiskove je sporije od poređenja sa grupama, zbog ključa i mape",
    why: [["Zašto je izabrano", "Vreme raste samo sa ukupnim brojem slova: nema ni kvadrata broja reči ni logaritma."], ["Ključ", "Prvi broj je uvek 0. Ostali kažu kako reč izgleda kad počne sa a."]],
    frames({ words }) {
      const f = [], groups = [], keys = [];
      let wrapped = false, found = false;
      const snap = (o) => f.push({ groups: groups.map((g) => [...g]), keys: [...keys], ...o });
      snap({ hl: ["groups.entry(key).or_default().push(word);"], say: `Mapa je prazna. Ključ će biti oblik reči, a vrednost spisak reči tog oblika. Mesta u njoj odmah ima za ${count(words.length, "grupu", "grupe", "grupa")}, jer ih više ne može ni biti.` });
      words.forEach((w, i) => {
        const d = distances(w), k = d.join(" "), g = keys.indexOf(k), down = [...w].findIndex((c) => c < w[0]);
        snap({ at: i, word: i, hl: ["let distance = |letter| (letter + 26 - first) % 26;"], say: `${q(w)}: udaljenosti od slova ${esc(w[0])} su ${d.join(", ")}.${i ? "" : " Prva je uvek 0, jer je to udaljenost slova od samog sebe."}${down > 0 && !wrapped ? ` Slovo ${esc(w[down])} je u azbuci pre ${esc(w[0])}, pa se do njega ide preko z: ${num(w[down])} + 26 − ${num(w[0])} = ${d[down]}.` : ""}` });
        if (down > 0) wrapped = true;
        const at = g < 0 ? groups.length : g;
        if (g < 0) { groups.push([i]); keys.push(k); } else groups[g].push(i);
        snap({ word: i, hot: at, hl: ["groups.entry(key).or_default().push(word);"], say: g < 0 ? `Ključ ${code(k)} nije u mapi, pa nastaje nov prazan spisak i ${q(w)} ulazi u njega.` : `Ključ ${code(k)} već postoji, i ${q(w)} ide kod reči ${q(words[groups[g][0]])}.${found ? "" : " Nijedna druga grupa nije ni pogledana."}` });
        if (g >= 0) found = true;
      });
      snap({ done: true, answer: answerOf(words, groups), hl: ["groups.into_values().collect()"], say: `Ključevi se odbace, a ${plural(groups.length, "ostaje", "ostaju", "ostaje")} ${count(groups.length, "spisak", "spiska", "spiskova")}. Svaka reč je pročitana samo kad je na nju došao red. Mapa ih u stvarnosti vraća proizvoljnim redom.` });
      return f;
    },
    draw: (f, { words }) => [counter(`grupa u mapi: ${f.groups.length}`), ...board(words, { ...f, keys: f.keys, answer: f.done }), ...(f.word == null ? [] : letterRow("udaljenost", distances(words[f.word]).map((v, k) => ({ t: String(v), sub: words[f.word][k], state: f.at == null ? "found" : "active" }))))],
    article: [
      ["Ideja", `
        <p>Od svih 26 pomeraja jedne reči izaberi jedan dogovoren: onaj koji počinje slovom a. Do njega se stiže tako što se od svakog slova oduzme prvo. Reč ${code("xyz")} postaje 0, 1, 2, dakle ${code("abc")}, a isto dobija i svaka druga reč te grupe.</p>
        <p>Takav dogovoren predstavnik je ${concept("kanonski-oblik", "kanonski oblik")}. Isti postupak je kod zadatka <a href="../leetcode_0049_group_anagrams/index.html">Group Anagrams</a>, gde je oblik broj svakog slova. Mapa je ista, a menja se samo ono što se smatra jednakim.</p>`],
      ["Zašto je tačno", `
        <p><b>Ista grupa daje isti ključ:</b> kad se sva slova pomere za s, i prvo se pomeri za s, pa se u razlici s poništi. <b>Isti ključ znači istu grupu:</b> ako dve reči imaju iste udaljenosti od prvog slova, svako slovo druge je pomereno za isto koliko i prvo.</p>
        <p>Oba važe samo kad se računa u krugu. Bez ostatka pri deljenju sa 26 prva tvrdnja ne važi čim neko slovo pređe preko z.</p>`],
      ["Udaljenost od prvog ili od prethodnog", `
        <p>I jedno i drugo je ispravan ključ, i iz jednog se dobija drugo. Ovde je uzeta udaljenost od prvog, jer se lako čita: to je reč vraćena da počne sa a. Koraci iz drugog rešenja su zgodniji kad se ključ poredi postepeno. Broj operacija je isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b> u proseku: za svaku reč jedan prolaz za ključ i jedan za heš, pa pristup mapi. Za 200 reči od 50 slova je to 10.000 slova po prolazu. <b>Memorija, O(k · n)</b>: najviše n ključeva dužine k.</p>`],
      ["Mesto zauzeto unapred", `
        <p>Mapa koja raste mora više puta da se premesti u veću, i da pri tom svaki ključ ponovo hešira. Ovde se unapred zna da grupa nema više nego reči, pa ${concept("with-capacity", "with_capacity")} to ukloni. Kad je grupa malo, deo tog mesta ostane neiskorišćen, a za najviše 200 reči to nije važno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("collect()")} pravi ${code("Vec<u8>")}, a da to nigde ne piše: tip se vidi iz ${code("entry(key)")} nad mapom sa takvim ključem.</li>
        <li>${concept("entry", "entry")} i ${concept("or-default", "or_default")} pokrivaju i nov i postojeći ključ jednim redom.</li>
        <li>${code("unwrap_or(b'a')")} se koristi samo za praznu reč, kojoj ključ i tako ostane prazan.</li>
        <li>${concept("into-values", "into_values")} preda spiskove bez kopiranja ijedne reči.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 249, title: "Group Shifted Strings", difficulty: "Srednje", url: "https://leetcode.com/problems/group-shifted-strings/",
    meta: {
      date: "2026-12-22",
      card: "grupisanje",
      summary: "Spoji u grupe reči koje se jedna iz druge dobijaju pomeranjem svih slova za isti broj mesta, ukrug.",
      topics: ["Hash table", "Modular arithmetic", "Strings"],
      techniques: ["Brute force", "Canonical form", "Grouping consecutive runs", "Sorting"],
      structures: ["HashMap", "String", "Vec"],
      rust: ["any and all", "as_bytes", "entry", "into_values", "last_mut", "match guards", "or_default", "Ordering", "sort_by", "windows", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "words", label: "strings", size: 38 }],
      presets: [
        { label: "Preko z, i zamka az / ab", values: { words: "abc, az, xyz, ba, ab, bdf, zab" } },
        { label: "LeetCode 1", values: { words: "abc, bcd, acef, xyz, az, ba, a, z" } },
        { label: "LeetCode 2: jedna reč", values: { words: "a" } },
        { label: "Sve u istoj grupi", values: { words: "ab, bc, za, xy, ab" } },
        { label: "Niko nema para", values: { words: "aa, ab, ac, ad, ae, af" } },
        { label: "Razlika tek na kraju", values: { words: "abcde, bcdef, abcdf, yzabd" } },
      ],
      parse(v) {
        const words = v.words.replace(/[[\]]/g, "").split(",").map((w) => w.trim().replace(/^["'„](.*)["'“]$/, "$1"));
        if (words.length > MAX_N) throw new Error(`strings: za prikaz treba najviše ${MAX_N} reči, odvojenih zarezom.`);
        for (const w of words) if (!new RegExp(`^[a-z]{1,${MAX_K}}$`).test(w)) throw new Error(`strings: „${w}“ nije reč od 1 do ${MAX_K} malih engleskih slova.`);
        return { words };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n);
        return { words: Array.from({ length: 1 + r(MAX_N) }, () => { let at = r(26); return Array.from({ length: 1 + r(rnd() < 0.2 ? MAX_K : 3) }, (_, i) => String.fromCharCode(97 + (at = (at + (i ? [0, 1, 25][r(3)] : 0)) % 26))).join(""); }) };
      },
      /** Nezavisno od scena: pomeraj reč slovo po slovo, 26 puta, i vidi da li se stiže do druge. */
      valid({ words }, ans) {
        const next = (w) => [...w].map((c) => (c === "z" ? "a" : String.fromCharCode(c.charCodeAt(0) + 1))).join("");
        const reach = (a, b) => { for (let i = 0; i < 26; i++, a = next(a)) if (a === b) return true; return false; };
        if (ans.flat().sort().join() !== [...words].sort().join() || ans.some((g) => !g.length)) return false;
        return ans.every((g, i) => g.every((w) => reach(g[0], w)) && ans.every((h, j) => i === j || !reach(g[0], h[0])));
      },
    },
    scenes: [task, pairwise, sorted, map],
    compare: {
      nLabel: "broj reči", race: [10, 30, 100, 200],
      layouts: [["short", "četiri po grupi"], ["one_group", "sve u istoj grupi"], ["distinct", "bez parova"], ["late", "dugačke, razlika na kraju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu i prolazi kroz više različitih spiskova. Reči imaju od 3 do 8 slova, u rasporedu „sve u istoj grupi“ po 8, a „dugačke“ po 50 i razlikuju se tek u poslednja dva ili tri. Pravljenje rezultata se meri, a njegovo oslobađanje ne. Zadatak dozvoljava do 200 reči; 1.000 je tu da se vidi rast.",
      verdictTitle: "Izabrano: udaljenost od prvog slova kao ključ",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { pairwise: "sa svakom grupom", sort_steps: "sortiranje" }, kinds = { short: "četiri po grupi", one_group: "sve u istoj grupi", distinct: "bez parova", late: "dugačke, razlika na kraju" };
        const S = at("short", 200), O = at("one_group", 200), D = at("distinct", 200), L = at("late", 200);
        const loses = Object.keys(kinds).map((l) => [l, bench[l].filter((r) => r.n <= 200).flatMap((r) => Object.keys(names).filter((k) => r[k] < r.distance_key * 0.97).map((k) => `${r.n} reči, ${names[k]} ${t(r[k])} prema ${t(r.distance_key)}`))]).filter(([, a]) => a.length);
        return `<p>Najbolja složenost: vreme raste samo sa ukupnim brojem slova, kako god da su reči raspoređene. Za najveći ulaz, 200 reči od 50 slova, treba mu ${t(L.distance_key)}.</p>
        <ul><li><b>Zašto ne sa svakom grupom:</b> na tom istom ulazu traje ${t(L.pairwise)}, dakle ${x(L.pairwise, L.distance_key)} puta duže. Kad su reči kratke i bez parova, odnos je ${x(D.pairwise, D.distance_key)}.</li>
        <li><b>Zašto ne sortiranje:</b> zajednički početak se čita pri svakom poređenju, pa je na dugačkim rečima ${x(L.sort_steps, L.distance_key)} puta sporije. Sa četiri kratke reči po grupi odnos je ${x(S.sort_steps, S.distance_key)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `na kratkim spiskovima i kad je grupa malo, jer pravi ključ i računa heš i kad bi jedno poređenje bilo dovoljno. Za 200 reči u istoj grupi je ${t(O.pairwise)} prema ${t(O.distance_key)}. Svi slučajevi preko 3 %, do 200 reči:<ul>${loses.map(([l, a]) => `<li>${kinds[l]}: ${a.join("; ")}</li>`).join("")}</ul>Sve te razlike su u mikrosekundama.` : "ni u jednom rasporedu do 200 reči."}</li>
        <li><b>Bez mesta zauzetog unapred</b> je ista mapa za 200 reči bez parova ${t(D.growing)} umesto ${t(D.distance_key)}.</li></ul>`;
      },
      article: [
        ["Kako se prepoznaje, a kako skuplja", `
          <table><thead><tr><th>rešenje</th><th>opis reči</th><th>skupljanje</th><th>koliko puta se reč čita</th></tr></thead><tbody>
          <tr><td>sa svakom grupom</td><td>nema ga, porede se dve reči</td><td>pretraga redom</td><td>do broja grupa</td></tr>
          <tr><td>sortiranje po koracima</td><td>korak do sledećeg slova</td><td>uređivanje</td><td>oko 2 · log₂ n, do prve razlike</td></tr>
          <tr><td>udaljenost kao ključ</td><td>udaljenost od prvog slova</td><td>mapa</td><td>stalno</td></tr></tbody></table>
          <p>Opis i skupljanje su nezavisni izbori: i udaljenosti bi mogle da se sortiraju, i koraci da budu ključ.</p>`],
        ["Dva oblika istog pitanja", `
          <p>„Da li su ove dve iste“ je pitanje o paru, a parova je oko n² / 2. „Kakvog je oblika ova“ je pitanje o jednoj, i ima ih n. Prelazak sa prvog na drugo je ono što je ovde zaista ubrzanje. Mapa ga samo iskoristi.</p>`],
        ["Isto do pomeraja, van zadatka", `
          <p>Slova su ovde samo primer. Isti postupak prepoznaje:</p>
          <ul><li>melodiju u drugom tonalitetu: razmaci između tonova, bez ostatka ako je važna oktava, sa ostatkom 12 ako nije;</li>
          <li>isti raspored koji počinje drugog dana u nedelji: ostatak je 7;</li>
          <li>isti crtež na drugom mestu table: od svake tačke se oduzme prva, i tu ostatka nema.</li></ul>
          <p>Kod svakog od njih odluka je ista: šta se oduzima i da li je vrednost na krugu ili na pravoj.</p>`],
        ["Ključ stalne veličine", `
          <p>Dužina reči je ovde ograničena na 50, pa ključ može da bude ${code("[u8; 50]")}, bez zauzimanja memorije za svaku reč. Ako se uz to u mapi drži samo redni broj grupe, za 200 dugačkih reči je u merenju bilo primetno brže od izabranog, a za sve u istoj grupi približno isto. Nije izabrano jer radi samo do te dužine: za dužu reč bi ostatak tiho bio odsečen, i spojile bi se različite grupe.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Koraci kao ključ mape.</b> Isto rešenje sa drugim, jednako dobrim opisom.</li>
          <li><b>Koraci spojeni u tekst</b>, kao <code>1,1</code>. Uobičajeno u jezicima gde niz ne može da bude ključ. Bez zareza bi 1 pa 12 bilo isto što i 11 pa 2.</li>
          <li><b>Svih 26 pomeraja, pa najmanji po abecedi.</b> Ispravan opis, ali 26 puta više posla. U testovima služi kao nezavisna provera.</li>
          <li><b>${concept("trie", "Trie")} po koracima.</b> Grupa je na kraju puta. Složenost je ista kao kod mape, a čvorovi zauzimaju znatno više memorije od ključeva.</li></ul>`],
      ],
    },
  });
})();
