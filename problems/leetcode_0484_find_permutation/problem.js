// Find Permutation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => (n === 1 ? "jednom" : n === 2 ? "dvaput" : `${n} puta`);
  const big = (n) => n.toLocaleString("sr-Latn");
  const S = 46, GAP = 18, PITCH = S + GAP, MAX = 10;
  const left = (i, n) => (W - (n * PITCH - GAP)) / 2 + i * PITCH;
  const list = (a) => code(`[${a.join(", ")}]`);
  const smaller = (d) => (d === 1 ? "jedan manji broj" : `${d} ${plural(d, "manji broj", "manja broja", "manjih brojeva")}`);
  const letters = (d) => `${d} ${plural(d, "slovo", "slova", "slova")} D`;

  // ---------- račun ----------
  /** Deonice brojeva: [prvo, poslednje mesto], od nule. Granica je svako I i kraj. */
  const blocks = (s) => { const out = []; let from = 0; for (let i = 0; i <= s.length; i++) if (s[i] !== "D") { out.push([from, i]); from = i + 1; } return out; };
  const SMALLEST = (s) => blocks(s).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => b + 1 - k));
  /** Najveći redosled koji odgovara: najmanji za obrnuta slova, pa svaki broj zamenjen sa n + 1 − broj. */
  const LARGEST = (s) => SMALLEST([...s].map((c) => (c === "D" ? "I" : "D")).join("")).map((v) => s.length + 2 - v);
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
  /** Koliko je redosleda pre ovog, po rečničkom poretku. */
  const rank = (a) => a.reduce((r, x, i) => r + a.slice(i + 1).filter((y) => y < x).length * factorial(a.length - 1 - i), 0);
  const unrank = (r, n) => { const free = Array.from({ length: n }, (_, i) => i + 1); return Array.from({ length: n }, (_, i) => { const f = factorial(n - 1 - i), k = Math.floor(r / f); r %= f; return free.splice(k, 1)[0]; }); };
  /** Prvi par koji ne odgovara svom slovu, ili -1. */
  const wrongAt = (a, s) => [...s].findIndex((c, i) => (a[i] > a[i + 1]) !== (c === "D"));

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 26, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 26, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Slova stoje iznad razmaka između brojeva koje vezuju. */
  const signs = (s, n, y, state = () => "idle") => [...s].map((c, i) => mark.cell("s" + i, left(i, n) + S + GAP / 2 - 14, y, 28, 26, c, { size: 16, round: true, state: state(i) }));
  /** Red brojeva; prazno mesto je isprekidano. Isti broj kroz kadrove je isti predmet, pa se vidi kako putuje. */
  const numbers = (a, y, state, base = 0) => a.flatMap((v, i) => [mark.cell("slot" + i, left(i, a.length), y, S, S, "", { state: "ghost", sub: i + base }), ...(v == null ? [] : [mark.cell("n" + v, left(i, a.length), y, S, S, v, { size: 20, state: state(i, v) })])]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najmanji redosled sa zadatim usponima i padovima", height: 230,
    lead: "Dat je tekst od slova <code>I</code> i <code>D</code>. Brojeve od 1 do n, gde je n za jedan veće od dužine teksta, treba poređati tako da na mestu slova I sledeći broj bude veći (<i>increase</i>), a na mestu slova D manji (<i>decrease</i>). Od svih takvih redosleda traži se <b>rečnički najmanji</b>.",
    frames({ s }) {
      const n = s.length + 1, best = SMALLEST(s), other = LARGEST(s), empty = Array(n).fill(null), f = [];
      f.push({ a: empty, title: "raspored slova", note: `brojevi od 1 do ${n}`, say: `${s.length} ${plural(s.length, "slovo vezuje", "slova vezuju", "slova vezuje")} ${n} ${plural(n, "broj", "broja", "brojeva")}, jer svako stoji između dva suseda. Na mesta idu brojevi od 1 do ${n}, svaki jednom.` });
      if (String(other) !== String(best)) f.push({ a: other, title: "odgovara, ali nije najmanji", note: "svako slovo je ispunjeno", say: `${list(other)} ispunjava sva slova. Nije odgovor, jer postoji redosled koji počinje manjim brojem, a u rečničkom poretku odlučuje <b>prvo mesto</b> na kom se dva redosleda razlikuju.` });
      const a = [...empty];
      blocks(s).forEach(([from, to], k) => {
        const d = to - from;
        for (let i = from; i <= to; i++) a[i] = best[i];
        f.push({ a: [...a], from, to, title: d ? `${letters(d)} zaredom` : "nijedno slovo D", note: d ? `iza prvog treba ${smaller(d)}` : "najmanji slobodan broj",
          say: d
            ? `Iza mesta ${from} ${plural(d, "sledi", "slede", "sledi")} ${letters(d)}, pa iza njega mora da ${plural(d, "stoji", "stoje", "stoji")} ${smaller(d)}. ${k ? `Slobodni su brojevi od ${from + 1} naviše, pa` : "Zato"} ovde ne može ništa manje od <b>${best[from]}</b>. ${d === 1 ? "Iza njega dolazi jedini manji slobodan broj." : "Manji slobodni moraju redom da opadaju, i to može samo na jedan način."}`
            : `Iza mesta ${from} ${to === n - 1 ? "nema više ničega" : "sledi rast"}, pa nijedan manji broj ne mora da se čuva. Ide najmanji slobodan, <b>${best[from]}</b>.` });
      });
      f.push({ a: best, answer: best, title: "odgovor", note: `${blocks(s).length} ${plural(blocks(s).length, "deonica", "deonice", "deonica")}`, say: `Odgovor je ${list(best)}. Na svakom mestu je bio najmanji mogući broj, pa manji redosled ne postoji.` });
      return f;
    },
    draw: (f, { s }) => [...head(`n = ${s.length + 1}`, f.title), ...signs(s, s.length + 1, 50, (i) => (f.answer ? "seen" : f.from != null && i >= f.from && i < f.to ? "active" : "idle")), ...numbers(f.a, 92, (i) => (f.answer ? "found" : f.from == null ? "idle" : i >= f.from ? "active" : "seen")), note(206, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>"I"      ->  [1, 2]
"DI"     ->  [2, 1, 3]        (i [3, 1, 2] odgovara, ali je veći)
"DDIID"  ->  [3, 2, 1, 4, 6, 5]</pre>
        <p>Redosled svih brojeva od 1 do n je ${concept("permutacije", "permutacija")}. Tekst opisuje samo odnose suseda, a takvih permutacija obično ima mnogo. Zato se pita za tačno određenu, najmanju po ${concept("leksikografski-poredak", "leksikografskom poretku")}.</p>`],
      ["Deonice", `
        <p>Slova D koja stoje zaredom vezuju brojeve u <b>deonicu</b>: d slova vezuje d + 1 broj, i svi oni redom opadaju. Između dve deonice je uvek bar jedno I. Broj kog ne dodiruje nijedno D je deonica od jednog člana. Tako je ceo niz podeljen, i svako mesto pripada tačno jednoj deonici.</p>`],
      ["Dokaz da je ovo najmanji redosled", `
        <p>Neka tekst počinje sa d slova D, pa zatim I ili kraj.</p>
        <ol><li><b>Prvi broj je bar d + 1.</b> Iza njega redom opada d različitih brojeva, i svi su manji od njega. Dakle postoji bar d manjih brojeva.</li>
        <li><b>Ako je prvi baš d + 1, cela deonica je određena.</b> Manjih od njega ima tačno d: 1, 2, …, d. Svi moraju u deonicu, i to opadajući, dakle d, d − 1, …, 1.</li>
        <li><b>Ostatak je isti zadatak.</b> Na redu su brojevi od d + 2 do n, a svi su veći od poslednjeg u deonici. Zato je slovo I na granici ispunjeno samo od sebe i ne nameće ništa ostatku. Ostatak ima manje mesta, pa se isti razlog ponavlja do kraja niza.</li></ol>
        <p>U rečničkom poretku manji početak pobeđuje bez obzira na nastavak. Pošto je svako mesto redom najmanje moguće, ceo redosled je najmanji. To je ${concept("pohlepni-izbor", "pohlepni izbor")} koji nikad ne mora da se ispravlja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 100.000 slova, samo I i D.</li><li>Odgovor uvek postoji: gornji postupak ga napravi za svaki tekst.</li></ul>
        <p>Zadatak je na LeetCode-u uz pretplatu. Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Brojeva je za jedan više nego slova.</b> Poslednja deonica se završava bez slova I iza sebe, pa obrada koja čeka na I preskoči kraj.</li>
        <li><b>Prvi broj nije uvek 1.</b> Za tekst koji počinje sa D jedinica ne može na prvo mesto, jer manjeg od nje nema.</li>
        <li><b>Dve deonice nemaju zajednički broj.</b> U „DID“ su to 2 1 i 4 3, iako ih deli samo jedno slovo.</li></ul>`],
      ["Četiri rešenja", `
        <ol><li>Proba svih redosleda po veličini.</li><li>Stek koji se prazni na svakom I.</li><li>Rastući niz u kom se svaka deonica obrne.</li><li>Račun iz broja slova D sa obe strane, bez obrtanja.</li></ol>
        <p>Srodni su ${problem("0031", "next_permutation", "zadatak 31")} (sledeći redosled po veličini), ${problem("0280", "wiggle_sort", "280")} i ${problem("0324", "wiggle_sort_2", "324")}, gde se usponi i padovi smenjuju, a brojevi su zadati.</p>`],
    ],
  };

  // ---------- 1. proba redosleda ----------
  const orders = {
    id: "redom", tab: "1. Redom svi", name: "Proba redosleda po veličini", file: "all_orders", technique: ["Brute force"], title: "Od najmanjeg, dok jedan ne odgovara", height: 230,
    time: "O(n · n!)", space: "O(1)",
    lead: "Redosledi se obilaze od najmanjeg ka najvećem. Prvi koji ispunjava sva slova je odgovor, jer su svi manji već odbijeni.",
    pro: "Da je odgovor najmanji ne treba dokazivati: to sledi iz reda kojim se ide", con: "Broj redosleda raste kao n!, pa već za petnaestak brojeva ne završava",
    why: [["Prednost", "Služi kao merilo: po samoj definiciji daje najmanji."], ["Mana", "Za sva slova D odgovor je poslednji redosled, pa se obiđu svi."]],
    frames({ s }) {
      const n = s.length + 1, best = SMALLEST(s), R = rank(best), f = [], total = factorial(n);
      const why = (a) => { const i = wrongAt(a, s); return `mesta ${i} i ${i + 1}: ${a[i]} pa ${a[i + 1]}, a slovo je ${code(s[i])}`; };
      const shown = [...new Set([0, 1, 2, 3, R - 1])].filter((r) => r >= 0 && r < R);
      f.push({ a: Array(n).fill(null), title: "još ništa", note: `${n}! = ${big(total)}`, hl: ["let mut nums: Vec<i32>"], say: `Brojevi od 1 do ${n} mogu da se poređaju na ${n}! = ${big(total)} ${plural(total, "način", "načina", "načina")}. Kreće se od rastućeg, a to je najmanji.` });
      shown.forEach((r, k) => {
        const a = unrank(r, n), skipped = k ? r - shown[k - 1] - 1 : 0;
        f.push({ a, wrong: wrongAt(a, s), title: `${big(r + 1)}. redosled`, note: "ne odgovara", hl: r ? ["nums.swap(i, j);", "nums[i + 1..].reverse();"] : ["while !fits(&nums)"], say: `${skipped ? `Preskočeno je ${big(skipped)} ${plural(skipped, "korak", "koraka", "koraka")}, i svi su odbijeni. ` : ""}${r ? `Sledeći po veličini je ${list(a)}.` : `Prvi je ${list(a)}.`} Ne odgovara: ${why(a)}.${r === 1 ? ` Kako se nalazi sledeći, objašnjeno je u ${problem("0031", "next_permutation", "zadatku 31", "obrtanje")}.` : ""}` });
      });
      f.push({ a: best, answer: best, title: `${big(R + 1)}. redosled`, note: "odgovara", hl: ["while !fits(&nums)"], say: `${list(best)} ispunjava sva slova. Pronađen je u ${big(R + 1)}. pokušaju${R ? ", a svi pre njega su manji i odbijeni" : ""}, dakle najmanji je.` });
      return f;
    },
    draw: (f, { s }) => [...head("proba:", f.title), ...signs(s, s.length + 1, 50, (i) => (f.answer ? "found" : f.wrong == null ? "idle" : i < f.wrong ? "found" : i === f.wrong ? "compare" : "dim")), ...numbers(f.a, 92, (i) => (f.answer ? "found" : i === f.wrong || i === f.wrong + 1 ? "compare" : "idle")), note(206, f.note)],
    article: [
      ["Ideja", `<p>Kad se traži najmanji od svih koji ispunjavaju uslov, dovoljno je obići ih po veličini i stati na prvom. Vidi ${concept("gruba-sila", "Gruba sila")}. Obilazak po veličini daje postupak iz ${problem("0031", "next_permutation", "zadatka 31", "obrtanje")}: nađi poslednje mesto koje može da poraste, stavi na njega prvi veći broj, i ostatak složi rastuće.</p>`],
      ["Zašto uvek stane", `<p>Za svaki tekst postoji bar jedan redosled koji mu odgovara, što pokazuje dokaz na prvom tabu. Obilazak prolazi kroz sve redoslede, pa do njega mora da stigne. Zato je ${code("break")} u kodu tu samo zbog potpunosti: do njega se ne dolazi.</p>`],
      ["Koliko pokušaja treba", `<p>Broj pokušaja zavisi od teksta. Za same I odgovara prvi redosled. Za same D odgovara poslednji, n!-ti. Važno je i gde stoje slova D: na početku teksta teraju velike brojeve na prva mesta, a tamo svaki korak vredi (n − 1)! redosleda.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · n!)</b> u najgorem slučaju: n! redosleda, a za svaki se proverava do n − 1 par. Za 10 brojeva je to 3.628.800 redosleda, za 13 već preko šest milijardi. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li><code>nums.windows(2).zip(signs)</code> uz svaki par suseda daje slovo koje ga opisuje: ${concept("windows", "windows")} i ${concept("zip", "zip")}. Parova ima tačno koliko i slova.</li><li>${code("(pair[0] > pair[1]) == (sign == b'D')")} poredi dve istine, pa ista provera važi i za D i za I.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stack = {
    id: "stek", tab: "2. Stek", name: "Stek", file: "stack", technique: ["Greedy"], title: "Čekaj dok traje pad", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Brojevi 1, 2, 3… redom idu na stek. Dok sledi D, čekaju, jer pre njih mora da izađe neko veći. Na slovu I niko više ne mora da čeka, pa stek izađe ceo, od poslednjeg ka prvom.",
    pro: "Jedan prolaz, i slova mogu da stižu jedno po jedno", con: "Svaki broj se upiše dvaput, a za same D ceo niz čeka na steku",
    why: [["Prednost", "Obrtanje se dešava samo, zato što stek vraća obrnutim redom."], ["Mana", "Traži još jedan niz, a svako stavljanje i skidanje proverava veličinu."]],
    frames({ s }) {
      const n = s.length + 1, f = [], out = Array(n).fill(null);
      let waiting = [], at = 0, told = false;
      const snap = (o) => f.push({ out: [...out], waiting: [...waiting], ...o });
      snap({ i: -1, title: "stek je prazan", hl: ["let mut waiting = Vec::new();"], say: `Na kraj teksta se dodaje još jedno ${code("I")}. Posle poslednjeg broja nema pada, pa i poslednja deonica mora da izađe.` });
      for (let i = 0; i < n; i++) {
        const v = i + 1, last = i === n - 1, up = last || s[i] === "I";
        waiting.push(v);
        if (!up) { snap({ i, title: `broj ${v}, sledi D`, hl: ["waiting.push(number);"], say: `Posle broja ${v} treba da dođe manji, a ${i ? `svi manji su već ${waiting.length === v ? "na steku" : waiting.length > 1 ? "na steku ili u odgovoru" : "u odgovoru"}` : "manjeg od jedinice nema"}. Zato ${v} čeka da pre njega izađe ${v + 1}.` }); continue; }
        if (waiting.length > 1) snap({ i, title: `broj ${v}, sledi ${last ? "dodato I" : "I"}`, hl: ["waiting.push(number);"], say: `${v} ide na stek. Iza njega ${last ? "je kraj, a dodato I kaže da se čekanje završava" : "je rast, pa se čekanje završava"}.` });
        const group = [...waiting].reverse();
        for (const x of group) out[at++] = x;
        waiting = [];
        snap({ i, fresh: group, title: group.length === 1 ? `izlazi ${v}` : `izlaze od ${group[0]} do ${group.at(-1)}`, hl: ["while let Some(top) = waiting.pop()"], say: group.length > 1 ? `Stek se prazni od vrha: ${group.join(", ")}. Upravo zato je redosled opadajući.${told || last ? "" : (told = true, " Stek je opet prazan, i sve što dolazi je veće od svega što je izašlo.")}` : `${v} stane na stek i odmah izađe, jer iza njega ${last ? "je kraj" : "ide rast"}.` });
      }
      snap({ i: n, answer: SMALLEST(s), title: "gotovo", hl: ["pub fn find_permutation"], say: `Odgovor je ${list(out)}. Svaki od ${n} ${plural(n, "broja", "broja", "brojeva")} je jednom stavljen i jednom skinut.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length + 1;
      return [...head("korak:", f.title), ...signs(s, n, 50, (i) => (f.i === i ? "active" : i < f.i ? "seen" : "idle")),
        ...numbers(f.out, 92, (i, v) => (f.answer ? "found" : f.fresh?.includes(v) ? "active" : "seen")),
        label("wl", left(0, n), 206, f.waiting.length ? "stek (vrh je desno)" : "stek je prazan"), ...f.waiting.map((v, i) => mark.cell("n" + v, left(i, n), 226, S, S, v, { size: 20, state: i === f.waiting.length - 1 ? "active" : "compare" }))];
    },
    article: [
      ["Ideja", `<p>Brojevi stižu od najmanjeg. Da nema slova D, svaki bi odmah išao u odgovor. Slovo D traži da neko veći izađe pre broja koji je upravo stigao, a takav još nije stigao. Zato broj čeka na ${concept("stek", "steku")}. Kad naiđe I, najveći koji čeka je na vrhu, i svi izlaze opadajući.</p>`],
      ["Zašto je tačno", `<p>Između dva pražnjenja na stek uđu tačno brojevi jedne deonice, a to su najmanji koji još nisu potrošeni. Izlaze opadajući, kako slova D i traže. Sledeća deonica sadrži samo veće brojeve, pa je i I na granici ispunjeno. To je isti redosled za koji je na prvom tabu dokazano da je najmanji.</p>`],
      ["Kada je baš stek pravi izbor", `<p>Kad slova stižu jedno po jedno, a odgovor treba slati čim je siguran. Stek čuva samo trenutnu deonicu, i sve pre nje je već izašlo. Rešenja koja kreću od gotovog niza moraju unapred da znaju celu dužinu.</p>`],
      ["Šta stek ovde ne radi", `<p>Liči na ${concept("monotoni-stek", "monotoni stek")}, ali nije: nijedan broj se ne poredi sa vrhom. O pražnjenju odlučuje samo slovo. Zato bi umesto steka bio dovoljan i jedan broj, početak deonice, i to je sledeće rešenje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaki broj jednom uđe i jednom izađe, koliko god petlji bilo u kodu. <b>Memorija, O(n)</b> pored odgovora u najgorem slučaju, kad su sva slova D. Za slučajan tekst je stek kratak.</p>`],
      ["Detalji u Rustu", `<ul><li><code>s.bytes().chain([b'I'])</code> dodaje slovo na kraj bez pravljenja novog teksta: ${concept("chain", "chain")}.</li><li><code>(1..).zip(…)</code> broji od jedan i staje kad stane tekst.</li><li><code>while let Some(top) = waiting.pop()</code> prazni stek do kraja: ${concept("while-let", "while let")} i ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 3. obrtanje ----------
  const reverse = {
    id: "obrtanje", tab: "3. Obrtanje deonica", name: "Obrtanje deonica", file: "reverse_runs", best: true, technique: ["Greedy", "Grouping consecutive runs", "In-place modification"], title: "Rastući niz, pa obrni gde treba pad", height: 240,
    time: "O(n)", space: "O(1)",
    lead: "Niz 1, 2, …, n je najmanji od svih i već ispunjava svako I. Treba popraviti samo slova D: gde ih stoji nekoliko zaredom, brojevi koje vezuju se obrnu.",
    pro: "Dira samo mesta na kojima nešto treba da se promeni, u mestu, i lako se proverava", con: "Kad se I i D smenjuju bez reda, procesor ne može da pogodi kraj deonice",
    why: [["Zašto je izabrano", "Najkraći put od najmanjeg niza do odgovora, bez dodatne memorije, i u merenju najbrže na sva tri rasporeda sa pravilnošću."], ["Zamka", "Obrće se jedan broj više nego što ima slova: d slova vezuje d + 1 broj."]],
    frames({ s }) {
      const n = s.length + 1, a = Array.from({ length: n }, (_, i) => i + 1), f = [];
      let i = 0, told = false;
      f.push({ a: [...a], at: -1, title: "rastući niz", note: "sva slova I su već ispunjena", hl: ["let mut nums: Vec<i32>"], say: `Polazi se od ${list(a)}. Od ovog redosleda nema manjeg, a svako ${code("I")} već važi. Ostaju samo slova ${code("D")}.` });
      while (i < s.length) {
        if (s[i] === "I") {
          f.push({ a: [...a], at: i, title: `slovo ${i}: I`, note: "ostaje kako jeste", hl: ["if signs[i] == b'I'"], say: `Slovo ${i} je ${code("I")}: ${a[i]} pa ${a[i + 1]} već raste.${i && s[i - 1] === "D" ? " Obrtanje pre ovog mesta ga nije pokvarilo, jer su svi brojevi iza deonice veći od svih u njoj." : ""}` });
          i++; continue;
        }
        const start = i;
        while (i < s.length && s[i] === "D") i++;
        const d = i - start;
        f.push({ a: [...a], run: [start, i], bad: true, title: `mesta ${start}–${i}`, note: `${letters(d)}, ${d + 1} ${plural(d + 1, "broj", "broja", "brojeva")}`, hl: ["while i < signs.len() && signs[i] == b'D'"], say: `Od slova ${start} ${plural(d, "stoji", "stoje", "stoji")} ${letters(d)}${d > 1 ? " zaredom" : ""}. ${plural(d, "Vezuje", "Vezuju", "Vezuje")} brojeve na mestima od ${start} do ${i}, dakle ${d + 1}, za jedan više nego što ima slova.` });
        for (let l = start, r = i; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
        f.push({ a: [...a], run: [start, i], title: `mesta ${start}–${i}`, note: "obrnuto", hl: ["nums[start..=i].reverse();"], say: `Posle obrtanja je tu ${a.slice(start, i + 1).join(", ")}.${told ? "" : (told = true, " Isti brojevi su ostali na istim mestima kao grupa, pa ostatak niza ne oseća promenu.")}` });
      }
      f.push({ a: [...a], answer: SMALLEST(s), at: n, title: "gotovo", note: `${blocks(s).filter(([x, y]) => y > x).length} ${plural(blocks(s).filter(([x, y]) => y > x).length, "obrtanje", "obrtanja", "obrtanja")}`, hl: ["pub fn find_permutation"], say: `Odgovor je ${list(a)}.` });
      return f;
    },
    draw: (f, { s }) => [...head(`n = ${s.length + 1}`, f.title), ...signs(s, s.length + 1, 50, (i) => (f.answer ? "seen" : f.run ? (i >= f.run[0] && i < f.run[1] ? "active" : i < f.run[0] ? "seen" : "idle") : f.at === i ? "active" : i < f.at ? "seen" : "idle")),
      ...numbers(f.a, 92, (i) => (f.answer ? "found" : f.run && i >= f.run[0] && i <= f.run[1] ? (f.bad ? "compare" : "active") : i <= (f.run ? f.run[0] - 1 : f.at) ? "seen" : "idle")), note(212, f.note)],
    article: [
      ["Ideja", `<p>Umesto da se redosled gradi, polazi se od najboljeg mogućeg i kvari se što manje. Rastući niz je najmanja permutacija. Slova I u njemu već važe. Svaka grupa slova D traži pad, a najjeftiniji pad je isti skup brojeva, samo obrnut.</p>`],
      ["Zašto je tačno", `
        <p><b>Slova D.</b> Unutar deonice su brojevi rasli, pa posle obrtanja opadaju.</p>
        <p><b>Slova I.</b> Deonica zadržava iste brojeve na istim mestima kao grupa. Svi levo od nje su manji, a svi desno veći od svakog njenog člana. Granica zato raste i posle obrtanja.</p>
        <p><b>Najmanji.</b> Rezultat je deonica po deonica isti kao u dokazu na prvom tabu: deonica od mesta a do mesta b sadrži brojeve od a + 1 do b + 1, opadajući.</p>`],
      ["Za jedan više nego slova", `<p>U kodu posle unutrašnje petlje ${code("i")} pokazuje na prvo slovo koje nije D, ili iza kraja teksta. Isti broj je i mesto poslednjeg člana deonice, jer slovo na mestu j vezuje brojeve j i j + 1. Zato je opseg ${code("start..=i")}, sa znakom jednakosti. Brojeva ima za jedan više nego slova, pa ${code("i")} i na kraju teksta pokazuje na postojeće mesto.</p>`],
      ["Kad je najsporije", `<p>Obrtanje dugačke deonice biblioteka radi brzo. Skupo je otkrivanje gde deonica počinje i gde se završava. Za slučajna slova je svaki ishod pola-pola, procesor u predviđanju često pogreši, i svaka greška košta petnaestak taktova. U merenju je zato isti posao na slučajnom tekstu nekoliko puta sporiji nego na pravilnom, iako je broj koraka sličan. Sledeće rešenje tu grešku nema.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svako slovo se pročita jednom ili dvaput, a svaki broj učestvuje u najviše jednom obrtanju. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li><code>nums[start..=i].reverse()</code> obrće deo niza u mestu: ${concept("swap-i-reverse", "swap i reverse")}.</li><li>Provera ${code("i < signs.len()")} stoji ispred čitanja. Obrnut redosled bi na kraju teksta prekinuo program.</li><li>Isto može i kraće, sa <code>chunk_by</code> nad slovima, ali tada mesto u nizu mora da se vodi posebno.</li></ul>`],
    ],
  };

  // ---------- 4. račun iz dva prolaza ----------
  const passes = {
    id: "racun", tab: "4. Račun bez obrtanja", name: "Dva prolaza, bez obrtanja", file: "two_passes", technique: ["Forward and backward passes"], title: "Mesto, plus D iza, minus D ispred", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Koji broj stoji na nekom mestu zavisi samo od toga koliko slova D stoji odmah iza i odmah ispred njega. Jedan prolaz zdesna broji ona iza, drugi sleva ona ispred.",
    pro: "Trajanje ne zavisi od rasporeda slova, jer nema šta da se pogađa; najbrže na slučajnom tekstu", con: "Prolazi kroz ceo niz dvaput i tamo gde ništa ne treba menjati",
    why: [["Prednost", "Svako mesto ima formulu, pa može da se izračuna i pojedinačno."], ["Mana", "Na pravilnom tekstu je sporije od obrtanja."]],
    frames({ s }) {
      const n = s.length + 1, f = [], after = Array(n).fill(null), res = Array(n).fill(null);
      let c = 0, told = false;
      const snap = (o) => f.push({ after: [...after], res: [...res], ...o });
      snap({ at: -1, title: "prvi prolaz, zdesna", hl: ["let mut after = 0;"], say: `U deonici od mesta a do b stoje brojevi b, b − 1, …, a, ako se mesta broje od 1. Na mestu p je zato <b>a + b − p</b>, a to je isto što i p + (b − p) − (p − a): mesto, plus slova D iza, minus slova D ispred.` });
      after[n - 1] = 0;
      for (let i = n - 2; i >= 0; i--) {
        c = s[i] === "D" ? c + 1 : 0; after[i] = c;
        snap({ at: i, title: "prvi prolaz, zdesna", hl: ["after = if sign == b'D' { after + 1 } else { 0 };"], say: s[i] === "D" ? `Slovo iza mesta ${i + 1} je ${code("D")}, pa ih je zaredom ${c}.` : `Slovo iza mesta ${i + 1} je ${code("I")}, pa brojanje kreće od nule.${i === n - 2 ? " Iza poslednjeg mesta nema slova, i tu je 0." : ""}` });
      }
      let b = 0;
      for (let i = 0; i < n; i++) {
        res[i] = i + 1 + after[i] - b;
        snap({ at: i, second: true, before: b, title: "drugi prolaz, sleva", hl: i < n - 1 ? ["*slot += place - before;"] : ["answer[signs.len()] = signs.len() as i32 + 1 - before;"], say: `Mesto ${i + 1}: ${i + 1} + ${after[i]} − ${b} = <b>${res[i]}</b>.${!told && b ? (told = true, ` Ispred ${plural(b, "je", "su", "je")} ${letters(b)}, i ${b === 1 ? "ono spušta" : "svako spušta"} broj za jedan.`) : ""}${i === n - 1 ? " Poslednje mesto nema svoje slovo, pa stoji van petlje." : ""}` });
        b = s[i] === "D" ? b + 1 : 0;
      }
      snap({ at: n, answer: SMALLEST(s), title: "gotovo", hl: ["pub fn find_permutation"], say: `Odgovor je ${list(res)}. Nijedan broj nije premeštan: svaki je odmah izračunat na svom mestu.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length + 1, x = left(0, n);
      return [...head("korak:", f.title), ...signs(s, n, 44, (i) => (f.answer ? "seen" : f.second ? (i < f.at && i >= f.at - f.before ? "active" : "idle") : i === f.at ? "active" : "idle")),
        label("la", x, 98, "slova D odmah iza"), ...f.after.map((v, i) => mark.cell("a" + i, left(i, n), 108, S, 38, v ?? "", { size: 18, state: v == null ? "ghost" : f.at === i && !f.answer ? "active" : "seen" })),
        label("lr", x, 182, "broj na mestu (mesta od 1)"), ...f.res.map((v, i) => mark.cell("r" + i, left(i, n), 194, S, S, v ?? "", { size: 20, sub: i + 1, state: v == null ? "ghost" : f.answer ? "found" : f.at === i ? "active" : "seen" })),
        note(304, f.second && f.at < n && !f.answer ? `${f.at + 1} + ${f.after[f.at]} − ${f.before} = ${f.res[f.at]}` : f.answer ? "mesto + D iza − D ispred" : "prvo se samo broji")];
    },
    article: [
      ["Od deonice do formule", `<p>Mesta se ovde broje od 1. Deonica od a do b sadrži baš brojeve od a do b, opadajući. Zbir prvog i poslednjeg, drugog i pretposlednjeg i tako dalje je uvek a + b, pa na mestu p stoji a + b − p.</p><p>Slova D odmah iza mesta p ima b − p, a odmah ispred p − a. Zato je a + b − p = p + (b − p) − (p − a). Deonica više ne mora da se traži kao celina.</p>`],
      ["Zašto dva prolaza", `<p>Kad se ide sleva, zna se koliko je slova D ostalo iza leđa, ali ne i koliko ih tek dolazi. Zdesna je obrnuto. Tako rade i drugi zadaci gde mesto zavisi od obe strane: ${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza u suprotnim smerovima")}, na primer ${problem("0238", "product_of_array_except_self", "proizvod svih osim jednog")}.</p>`],
      ["Zašto je na slučajnom tekstu brže", `<p>Brojač postaje ili za jedan veći ili nula. Prevodilac to pretvori u izbor jedne od dve vrednosti, bez skoka u programu, pa procesor nema šta da pogreši. Svako mesto traži isti posao, ma kakva bila slova. Cena je što i na tekstu od samih I, gde je odgovor gotov od početka, radi dva puna prolaza.</p>`],
      ["Gde se čuva prvi prolaz", `<p>Brojevi iz prvog prolaza stoje u samom nizu odgovora, a drugi prolaz na njih dodaje ostatak. Poseban niz sa slike u kodu ne postoji: na slici su dva reda samo da bi se videlo odakle šta dolazi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: dva prolaza bez ugnježdenih petlji. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li><code>answer.iter_mut().zip(signs).rev()</code> obilazi parove od kraja. Niz je za jedan duži od teksta, i ${concept("rev", "rev")} zato prvo izjednači dužine, pa poslednje mesto ostaje nedirnuto.</li><li>Međurezultat ${code("place - before")} nikad nije manji od 1, jer ispred mesta p ima najviše p − 1 slova.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 484, title: "Find Permutation", difficulty: "Srednje", url: "https://leetcode.com/problems/find-permutation/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: redosled zadat samo usponima i padovima se u programima ne traži; obrtanje dela niza u mestu je gotova metoda reverse, a nalaženje uzastopnih deonica je na kartici najduzi-deo",
      summary: "Najmanji redosled brojeva od 1 do n u kom susedi rastu i opadaju kako tekst kaže. Premium zadatak.",
      topics: ["Array", "Lexicographic order", "Permutations", "Stack", "Strings"],
      techniques: ["Brute force", "Forward and backward passes", "Greedy", "Grouping consecutive runs", "In-place modification"],
      structures: ["Stack", "String", "Vec"],
      rust: ["any and all", "as_bytes", "chain", "let else", "push and pop", "rev", "rposition", "swap and reverse", "while let", "windows", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }],
      presets: [
        { label: "Dve deonice", values: { s: "DDIID" } },
        { label: "LeetCode 1", values: { s: "I" } },
        { label: "LeetCode 2", values: { s: "DI" } },
        { label: "Jedno I između", values: { s: "DIDID" } },
        { label: "Samo D: jedan mogući redosled", values: { s: "DDDDDD" } },
        { label: "Samo I", values: { s: "IIIII" } },
        { label: "Duža deonica u sredini", values: { s: "IDDDDIIDD" } },
      ],
      parse(v) {
        const s = v.s.trim().toUpperCase();
        if (!/^[ID]+$/.test(s)) throw new Error("Tekst ima bar jedno slovo, i sva su I ili D.");
        if (s.length > MAX) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX} slova.`);
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), down = rnd();
        return { s: Array.from({ length: n }, () => (rnd() < down ? "D" : "I")).join("") };
      },
      /** Nezavisno od deonica: na svakom mestu najmanji slobodan broj od kog ostatak još može da se završi. */
      valid({ s }, ans) {
        const n = s.length + 1;
        if (ans.length !== n || new Set(ans).size !== n || ans.some((v) => v < 1 || v > n) || wrongAt(ans, s) >= 0) return false;
        // Koliko redosleda preostalih brojeva odgovara zavisi samo od toga koliko ih je manjih, a koliko većih od poslednjeg.
        const can = (i, low, high) => i === s.length || Array.from({ length: s[i] === "D" ? low : high }, (_, k) => k).some((k) => (s[i] === "D" ? can(i + 1, k, low - 1 - k + high) : can(i + 1, low + k, high - 1 - k)));
        const free = Array.from({ length: n }, (_, i) => i + 1);
        return ans.every((v, i) => {
          const at = free.findIndex((x, k) => (i === 0 || (x > ans[i - 1]) === (s[i - 1] === "I")) && can(i, k, free.length - 1 - k));
          return free.splice(at, 1)[0] === v;
        });
      },
    },
    scenes: [task, orders, stack, reverse, passes],
    compare: {
      nLabel: "dužina teksta",
      race: [8],
      layouts: [["random", "slučajna slova"], ["runs", "deonice do 60"], ["down", "samo D"], ["up", "samo I"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj tekst. „Deonice do 60“: naizmenično I i D, svaka deonica duga od 1 do 60 slova. Proba redosleda je merena samo za osam slova, pa je i trka na toj veličini.",
      verdictTitle: "Izabrano: obrtanje deonica",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, R = at("random", N), U = at("runs", N), D8 = at("down", 8), kinds = { random: "slučajna slova", runs: "deonice", down: "samo D", up: "samo I" }, names = { all_orders: "proba redosleda", stack: "stek", two_passes: "dva prolaza" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.reverse_runs * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.reverse_runs)}`)));
        return `<p>O(n) vremena i O(1) memorije pored odgovora. Za ${num(N)} slova mu treba od ${t(Math.min(...Object.keys(kinds).map((l) => at(l, N).reverse_runs)))} do ${t(Math.max(...Object.keys(kinds).map((l) => at(l, N).reverse_runs)))}, zavisno od rasporeda slova.</p>
        <ul><li><b>Zašto ne proba redosleda:</b> već za osam slova D traje ${t(D8.all_orders)}, prema ${t(D8.reverse_runs)}.</li>
        <li><b>Zašto ne stek:</b> ista složenost po vremenu, ali svaki broj ide kroz još jedan niz. Za ${num(N)} slova je sporiji ${x(R.stack, R.reverse_runs)} puta na slučajnom tekstu, a ${x(U.stack, U.reverse_runs)} puta na deonicama.</li>
        <li><b>Dva prolaza bez obrtanja</b> traju približno isto za svaki raspored. Na deonicama su za ${num(N)} slova ${x(U.two_passes, U.reverse_runs)} puta sporiji od obrtanja, na samim I ${x(at("up", N).two_passes, at("up", N).reverse_runs)} puta. Na slučajnim slovima je obrnuto: tamo je obrtanje sporije ${x(R.reverse_runs, R.two_passes)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>
        <p>Ako su slova stvarno slučajna, dva prolaza su bolji izbor. Obrtanje je izabrano jer je brže na ostala tri rasporeda, a kod se čita kao sama ideja.</p>`;
      },
      article: [
        ["Četiri puta do istog niza", `
          <table><thead><tr><th>rešenje</th><th>odakle dolazi pad</th><th>upisa po broju</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>proba redosleda</td><td>čeka se da naiđe</td><td>do n!</td><td>nema</td></tr>
          <tr><td>stek</td><td>izlazi obrnutim redom</td><td>dva</td><td>do n brojeva</td></tr>
          <tr><td>obrtanje deonica</td><td>obrne se gotov deo</td><td>jedan ili dva</td><td>nema</td></tr>
          <tr><td>dva prolaza</td><td>izračuna se iz mesta</td><td>dva</td><td>nema</td></tr></tbody></table>`],
        ["Raspored slova menja redosled brzina", `<p>Obrtanje i dva prolaza imaju istu složenost, a pobednik zavisi od ulaza. Obrtanje radi malo posla po slovu, ali posle svakog kraja deonice procesor mora ponovo da pogađa. Kad su deonice dugačke, takvih mesta je malo. Kad su slova slučajna, prosečna deonica je kratka i pogađanja je mnogo. Dva prolaza rade više, ali uvek isto. Sličan izbor postoji u ${problem("0485", "max_consecutive_ones", "zadatku 485", "poredjenje")}.</p>`],
        ["Provera da li je najmanji", `<p>Testovi porede sva rešenja na svim tekstovima do osam slova. Do sedam slova među njima je i proba redosleda, koja je najmanja po samoj definiciji. Za duže tekstove je uzor pohlepni izbor: na svako mesto ide najmanji slobodan broj iza kog ostaje dovoljno manjih za slova D koja slede.</p>`],
        ["Ako se traži najveći redosled", `<p>Zameni sva I i D, reši isti zadatak, pa svaki broj v zameni sa n + 1 − v. Zamena obrne svako poređenje, pa najmanji postaje najveći. Tako je dobijen drugi kadar na prvom tabu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Upis unazad umesto obrtanja.</b> Kad se deonica završi, u odgovor se odmah dopišu njeni brojevi od većeg ka manjem: počinje od dužine već upisanog, uvećane za jedan. Jedan prolaz i nijedan broj se ne upisuje dvaput. Suština je ista kao kod obrtanja, pa nema svoju scenu. Merena je: brojke su u <code>bench.json</code> pod imenom <code>fill_blocks</code>. Od obrtanja je sporija na samim I, a na deonicama od 1.000 slova naviše, jer i deonica od jednog broja prolazi kroz isti dopis.</li>
          <li><b>Vraćanje unazad</b> (${concept("vracanje-unazad", "backtracking")}): na svako mesto redom najmanji slobodan broj, pa nazad kad nastavak ne može. Dokaz na prvom tabu kaže unapred koji broj ide, pa povratak nikad nije potreban.</li>
          <li><b>Topološko sortiranje.</b> Svako slovo je strelica od manjeg ka većem mestu. Uz red po prioritetu se dobija neki ispravan redosled, ali O(n log n), i za najmanji treba još pažnje.</li></ul>`],
      ],
    },
  });
})();
