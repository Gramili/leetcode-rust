// Find All Duplicates in an Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const list = (a) => `[${a.join(", ")}]`;
  const onceOf = () => { const told = new Set(); return (k, long, short) => { const t = told.has(k) ? short : long; told.add(k); return t; }; };
  const MAX_N = 10;

  // ---------- crtanje ----------
  const S = 50, STEP = 66;
  const left = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + 12 + i * STEP;
  const mid = (i, n) => left(i, n) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const center = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  /** Red polja; null je prazno. `ids` čuva identitet broja kad se premešta. */
  const row = (vals, wide, y, look, { key = "a", sub = null, h = S, ids = null } = {}) => vals.map((v, i) => mark.cell(key + (ids ? ids[i] : i), left(i, wide), y, S, h, v == null ? "" : show(v), { size: 20, state: look(i, v) ?? "idle", ...(sub ? { sub: String(sub(i)) } : {}) }));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  /** Odgovor do sada, uvek od leve ivice niza. */
  const result = (vals, n, y, done) => [label("lr", left(0, n), y - 8, vals.length || !done ? "odgovor" : "odgovor je prazan"), ...(vals.length ? row(vals, n, y, (i) => (done ? "found" : i === vals.length - 1 ? "active" : "seen"), { key: "r", h: 40 }) : [mark.cell("r_", left(0, n), y, S, 40, "", { state: "ghost" })])];

  // ---------- račun ----------
  const times = (a, v) => a.filter((x) => x === v).length;
  /** Redom kojim se nailazi na drugi primerak. */
  const met = (a) => a.filter((v, i) => a.indexOf(v) < i);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko se pojavi drugi put", height: 350,
    lead: "Niz ima n brojeva, svaki od 1 do n, i svaki se javlja <b>jednom ili dvaput</b>. Vrati one koji se javljaju dvaput, bilo kojim redom, u O(n) i bez dodatne memorije pored odgovora.",
    frames({ a }) {
      const n = a.length, f = [], once = onceOf(), d = met(a);
      f.push({ put: 0, say: `Niz ima ${numbers(n)}, pa su dozvoljene vrednosti od 1 do ${n}. Donji red ima po jedno polje za svaku od njih, i sva su prazna.` });
      a.forEach((v, i) => {
        const again = a.indexOf(v) < i;
        f.push({ put: i + 1, at: i, say: again ? once("two", `Broj ${v}: njegovo polje je već zauzeto. Znači da je ovo drugi primerak, i ${v} ide u odgovor <b>odmah</b>. Ostatak niza za to ne mora da se zna.`, `Broj ${v} zatiče svoje polje zauzeto, pa i on ide u odgovor.`) : once("one", `Broj ${v} dolazi prvi put i zauzima polje ${v}.`, `Broj ${v}, prvi put.`) });
      });
      f.push({ put: n, plus: true, say: `Za svaki broj je bilo dovoljno jedno pitanje: „da li je polje već zauzeto?“ To je jedan bit po vrednosti, ukupno ${n}. A niz već ima ${n} ${plural(n, "neiskorišćen bit", "neiskorišćena bita", "neiskorišćenih bitova")}: svi brojevi su pozitivni, pa <b>znak ne govori ništa</b> i može da se pozajmi.` });
      f.push({ put: n, done: true, answer: d, say: d.length ? `Odgovor je <b>${list(d)}</b>. Pošto mesta ima koliko i vrednosti, svaki drugi primerak ostavlja jedno polje prazno: ovde ih je ${d.length}. Ta prazna polja su zadatak ${problem("0448_find_all_numbers_disappeared_in_an_array", "448")}.` : "Nijedno polje nije zatečeno zauzeto, pa je odgovor prazan niz. Tada su u nizu tačno svi brojevi od 1 do n." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, seen = a.slice(0, f.put), d = met(seen);
      return [label("la", left(0, n), 32, f.plus ? "nums, sa ispisanim znakom" : "nums"), ...(f.plus ? a.map((v, i) => mark.cell("a" + i, left(i, n), 40, S, S, "+" + v, { size: 18, state: "active" })) : row(a, n, 40, (i) => (f.done ? (d.includes(a[i]) ? "found" : "seen") : i === f.at ? "active" : i < f.put ? "seen" : "idle"))),
        label("lb", left(0, n), 132, "viđeno, po vrednostima"), ...row(range(n).map((i) => times(seen, i + 1) || null), n, 140, (i, c) => (c > 1 ? (f.done || (f.at != null && a[f.at] === i + 1) ? "found" : "compare") : c ? "seen" : "ghost"), { key: "b", sub: (i) => i + 1 }),
        ...result(d, n, 262, f.done)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[4,3,2,7,8,2,3,1]")} se dvaput javljaju 2 i 3. Za ${code("[1,1,2]")} samo 1, a za ${code("[1]")} nijedan, pa se vraća prazan niz. Redosled odgovora nije bitan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 100.000.</li>
        <li><b>Svaki broj je od 1 do n</b>, pa svaka vrednost ima svoje mesto u nizu: v ide uz mesto v − 1.</li>
        <li><b>Nijedan broj se ne javlja triput.</b> Zato je jedan bit po vrednosti dovoljan, i nijedan ne može dvaput da uđe u odgovor.</li></ul>`],
      ["Zašto je jedan bit dovoljan", `
        <p>Kad se stigne do broja v, o svemu što je bilo ranije važi samo jedno pitanje: da li je v već viđen. Koliko puta, na kom mestu i pored koga, nije važno. Dva moguća odgovora staju u jedan bit, a vrednosti ima n. Potrebno je dakle n bitova.</p>
        <p>Niz sa n celih brojeva sadrži i n znakova. Pošto su svi brojevi pozitivni, svi znakovi su isti i ne nose nikakav podatak. To je tačno onoliko praznog prostora koliko treba.</p>`],
      ["Blizanac ovog zadatka", `
        <p>${problem("0448_find_all_numbers_disappeared_in_an_array", "Zadatak 448")} nad istim nizom pita koji brojevi nedostaju. Ovde je duplih tačno onoliko koliko i onih koji nedostaju, jer svaki drugi primerak zauzima mesto nekom drugom.</p>
        <p>Razlika je u tome <b>kada se odgovor zna</b>. Da se broj ponavlja, zna se čim se na njega naiđe drugi put, pa je jedan prolaz dovoljan. Da ga nema, zna se tek kad je pročitan ceo niz.</p>`],
      ["Srodni zadaci", `
        <ul><li>${problem("0287_find_the_duplicate_number", "Find the Duplicate Number")}: ponavlja se samo jedan, ali niz <b>ne sme</b> da se menja, pa oznake nisu dozvoljene.</li>
        <li>${problem("0041_first_missing_positive", "First Missing Positive")}: iste dve tehnike, uz brojeve van opsega i negativne.</li>
        <li>${problem("0268_missing_number", "Missing Number")}: nedostaje tačno jedan, pa je dovoljan zbir.</li></ul>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Sorting"], title: "Jednaki brojevi postanu susedi", height: 300,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad se niz uredi, dva ista broja stoje jedan do drugog. Tada je dovoljno porediti svaki broj sa sledećim.",
    pro: "Dva reda, bez uslova da brojevi budu od 1 do n; na već uređenom nizu je u merenju i nešto brže od oznaka", con: "Na izmešanom nizu radi n log n poređenja, a zadatak traži O(n)",
    why: [["Prednost", "Radi za bilo koje vrednosti, i za velike i za negativne."], ["Mana", "Ne ispunjava traženu složenost."]],
    frames({ a }) {
      const s = [...a].sort((x, y) => x - y), n = a.length, f = [], out = [];
      f.push({ a, out: [], raw: true, hl: ["pub fn find_duplicates"], say: "U izmešanom nizu dva ista broja mogu da budu bilo gde, pa bi svaki morao da se poredi sa svima." });
      f.push({ a: s, out: [], hl: ["nums.sort_unstable();"], say: "Posle uređivanja su jednaki jedan do drugog. Pošto ih je najviše dva, čine tačno jedan par." });
      for (let i = 0; i + 1 < n; i++) {
        const same = s[i] === s[i + 1]; if (same) out.push(s[i]);
        f.push({ a: s, i, same, out: [...out], hl: [same ? "pairs.map(|pair| pair[0]).collect()" : "let pairs = nums.windows(2).filter(|pair| pair[0] == pair[1]);"], say: same ? `${s[i]} i ${s[i + 1]} su jednaki, pa ${s[i]} ide u odgovor.` : `${s[i]} i ${s[i + 1]} se razlikuju.${i === 0 ? ` Prozor od dva polja se pomera za jedno mesto, i takvih prozora ima ${n - 1}.` : ""}` });
      }
      f.push({ a: s, out, done: true, answer: [...out], hl: ["pairs.map(|pair| pair[0]).collect()"], say: out.length ? `Odgovor je <b>${list(out)}</b>, i to uređen, iako se to ne traži.` : "Nijedan par nije jednak, pa je odgovor prazan niz." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      return [label("la", left(0, n), 52, f.raw ? "nums" : "nums, uređen"), ...row(f.a, n, 60, (i, v) => (f.done ? (f.out.includes(v) ? "found" : "seen") : f.i != null && (i === f.i || i === f.i + 1) ? (f.same ? "found" : "compare") : f.i != null && i < f.i ? "seen" : "idle")),
        note("c", 150, f.raw ? "pre uređivanja" : f.done ? "svi susedi su upoređeni" : f.i == null ? "posle uređivanja" : `${f.a[f.i]} ${f.same ? "=" : "≠"} ${f.a[f.i + 1]}`), ...result(f.out, n, 210, f.done)];
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje", "Sortiranje")} skupi jednake vrednosti na jedno mesto. Pitanje „da li se ovaj broj negde ponavlja“ postane „da li je sledeći isti“.</p>`],
      ["Zašto se nijedan ne upiše dvaput", `
        <p>Broj koji se javlja dvaput daje jedan jednak par suseda. Kad bi se javljao triput, dao bi dva para i dvaput ušao u odgovor. Zadatak to isključuje, pa provera nije potrebna.</p>`],
      ["Šta se ovde baca", `
        <p>Sortiranje poređenjem ne koristi podatak da su brojevi baš od 1 do n. Taj podatak kaže tačno na koje mesto svaki broj ide, bez ijednog poređenja. Na tome počivaju preostala tri rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> na izmešanom nizu. Kad je niz već uređen, <code>sort_unstable</code> to prepozna u jednom prolazu, i ukupno ispadne O(n). <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje svaki par suseda kao isečak. Za niz od jednog elementa ne daje ništa, pa granični slučaj ne postoji.</li>
        <li><code>dedup</code> ovde ne pomaže: on ostavi po jedan primerak svakog broja, a traže se baš oni kojih je bilo dva.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela viđenih", name: "Tabela viđenih", file: "seen_table", technique: ["Direct addressing"], title: "Polje broja v kaže da li je v već prošao", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Uz niz se napravi tabela sa jednim „da“ ili „ne“ za svaku vrednost. Ko u svom polju zatekne „da“, ponavlja se.",
    pro: "Jedan prolaz, ne menja vrednosti u nizu i lako se čita", con: "Tabela raste sa n, a zadatak traži stalnu dodatnu memoriju",
    why: [["Prednost", "Za niz bez ponavljanja od 100 brojeva naviše je u merenju najbrža od četiri."], ["Mana", "Krši uslov o memoriji, pa ne može da bude izabrana."]],
    frames({ a }) {
      const n = a.length, seen = Array(n + 1).fill(false), out = [], f = [], once = onceOf();
      const snap = (o) => f.push({ seen: [...seen], out: [...out], ...o });
      snap({ hl: ["let mut seen = vec![false; nums.len() + 1];"], say: `Tabela ima polja od 0 do ${n}. Polje 0 se ne koristi, ali zahvaljujući njemu broj v ide pravo u polje v.` });
      a.forEach((v, i) => {
        const was = seen[v]; seen[v] = true; if (was) out.push(v);
        snap({ i, v, was, hl: was ? ["if std::mem::replace(&mut seen[x as usize], true) {", "twice.push(x);"] : ["if std::mem::replace(&mut seen[x as usize], true) {"], say: was ? once("two", `Broj ${v} u svom polju zatiče „da“. Upis ništa ne menja, ali zatečena vrednost kaže da je ovo drugi primerak: ${v} ide u odgovor.`, `Broj ${v} zatiče „da“, i ide u odgovor.`) : once("one", `U polje ${v} se upisuje „da“, a ${code("replace")} vraća šta je tu bilo: „ne“. Dakle, ${v} je prvi put viđen.`, `Polje ${v} je bilo prazno.`) });
      });
      snap({ done: true, answer: [...out], hl: ["pub fn find_duplicates"], say: `Odgovor je <b>${list(out)}</b>, posle jednog prolaza. Cena je tabela od ${n + 1} ${plural(n + 1, "polja", "polja", "polja")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, w = n + 1, X = (i) => Math.min(62, 700 / w) * (i - (w - 1) / 2) + W / 2 - 23;
      return [label("la", left(0, n), 32, "nums"), ...row(a, n, 40, (i) => (f.done ? (f.out.includes(a[i]) ? "found" : "seen") : i === f.i ? (f.was ? "found" : "active") : i < f.i ? "seen" : "idle")),
        label("ls", X(0), 132, "seen"), ...f.seen.map((s, v) => mark.cell("s" + v, X(v), 140, 46, 46, s ? "da" : "", { sub: String(v), size: 17, state: v === 0 ? "dim" : !f.done && v === f.v ? (f.was ? "compare" : "active") : s ? "seen" : "ghost" })), ...result(f.out, n, 262, f.done)];
    },
    article: [
      ["Ideja", `
        <p>To su polja sa taba „Zadatak“, zapisana kao niz. Broj je ujedno i redni broj polja, pa nema ni heša ni pretrage: ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka u polju v piše „da“ tačno onda kad se v javlja negde levo. Zato prvi primerak zatekne „ne“, a drugi „da“. Trećeg nema.</p>`],
      ["Zašto ne HashSet", `
        <p>Skup bi radio isto, ali za svaki broj računa heš i traži slobodno mesto. Kad su vrednosti od 1 do n, sve to je suvišno. Izmeren je uz ostala rešenja, i brojka je u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(n)</b>: jedan bajt po vrednosti, za 100.000 brojeva oko 100 KB, prema 400 KB samog niza. Sa po jednim bitom bi bilo osam puta manje, ali bi i dalje raslo sa n.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-replace", "mem::replace")} spaja čitanje i upis: vrati staru vrednost, a na njeno mesto stavi novu. Isto što i <code>HashSet::insert</code>, samo obrnuto: ovde <code>true</code> znači „već je bio“.</li>
        <li><code>for x in nums</code> troši niz, i posle petlje ga više nema. Za ovo rešenje bi bio dovoljan i pogled.</li></ul>`],
    ],
  };

  // ---------- 3. svoje mesto ----------
  const place = {
    id: "svoje_mesto", tab: "3. Svoje mesto", name: "Svaki na svoje mesto", file: "own_place", technique: ["Cyclic sort"], title: "Drugi primerak nema kuda", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Zamenama se svaki broj vodi kući, na mesto v − 1. Drugi primerak tamo zatekne prvog, pa ostane na tuđem mestu. Takvi su odgovor.",
    pro: "Bez dodatne memorije; na kraju niz pokazuje i ko je višak i ko nedostaje", con: "Zamene skaču po nizu i svaka čeka prethodnu, pa je na izmešanom nizu sporije od oznaka",
    why: [["Prednost", "Radi i za brojeve bez znaka, gde minus ne postoji."], ["Zamka", "Bez provere jednakih bi se dva ista broja menjala zauvek."]],
    frames({ a: input }) {
      const a = [...input], n = a.length, ids = range(n), f = [], once = onceOf(); let swaps = 0;
      const snap = (o) => f.push({ a: [...a], ids: [...ids], swaps, out: [], ...o });
      const STOP = "if nums[home] == nums[i] {", SWAP = "nums.swap(i, home);";
      snap({ hl: ["for i in 0..nums.len() {"], say: `Ispod svakog mesta piše koji broj tu stanuje: na prvom 1, na drugom 2, i tako do ${n}.` });
      for (let i = 0; i < n; i++) for (;;) {
        const v = a[i], h = v - 1;
        if (a[h] === v) { snap({ i, home: h, stop: true, hl: [STOP], say: h === i ? once("self", `Broj ${v} je već kod kuće. Prelazi se na sledeće mesto.`, `Broj ${v} je kod kuće.`) : once("twin", `Broj ${v} ide na mesto broja ${v}, a tamo <b>već stoji ${v}</b>. Zamena ne bi promenila ništa, i petlja bi se vrtela zauvek. Ovaj primerak ostaje gde jeste.`, `Kod kuće broja ${v} već stoji isti takav, pa i ovaj ostaje.`) }); break; }
        const other = a[h]; [a[i], a[h]] = [a[h], a[i]]; [ids[i], ids[h]] = [ids[h], ids[i]]; swaps++;
        snap({ i, home: h, hl: [SWAP], say: once("swap", `Broj ${v} ide kući, na mesto broja ${v}, i odande istisne ${other}. Pokazivač se ne pomera: sada je red na ${other}.`, `${v} ide kući, a na njegovo mesto dolazi ${other}.`) });
      }
      const out = a.filter((v, i) => v !== i + 1);
      snap({ out, done: true, answer: out, hl: ["let away = placed.filter(|(i, x)| **x as usize != i + 1);"], say: out.length ? `Ko nije kod kuće, drugi je primerak: <b>${list(out)}</b>. Mesta na kojima ti brojevi stoje pripadaju brojevima kojih nema: ${a.map((v, i) => (v !== i + 1 ? i + 1 : 0)).filter(Boolean).join(", ")}. Zamena je bilo ${swaps}.` : `Svi su kod kuće, pa nema nijednog viška. Zamena je bilo ${swaps}.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, swap = f.home != null && !f.stop;
      const m = row(f.a, n, 90, (i, v) => (f.done ? (v === i + 1 ? "seen" : "found") : i === f.home && f.home !== f.i ? (f.stop ? "compare" : "found") : i === f.i ? (f.stop && f.home === f.i ? "found" : "active") : v === i + 1 ? "seen" : "idle"), { key: "n", ids: f.ids });
      range(n).forEach((i) => m.push(label("w" + i, mid(i, n), 160, i + 1, { anchor: "middle", size: 15 })));
      m.push(note("lw", 184, `ispod mesta: ko tu stanuje; zamena do sada: ${f.swaps}`));
      if (f.home != null && f.home !== f.i) m.push(mark.arc("go", mid(f.i, n), mid(f.home, n), 84, { state: swap ? "found" : "compare" }));
      if (f.i != null) m.push(below("i", f.i, n, 196));
      return [...m, ...result(f.out, n, 280, f.done)];
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("ciklicna-zamena", "ciklična zamena")}. Broj sam kaže gde stanuje. Kad svi koji mogu dođu kući, na tuđim mestima ostanu samo drugi primerci.</p>`],
      ["Zašto je tačno", `
        <p>Za svaku vrednost koja postoji, prvi primerak koji krene kući tamo i ostane. Drugi pri dolasku na red zatekne kuću zauzetu i ne pomera se više po svojoj volji. Može još da ga istisne neki drugi broj, ali samo na mesto koje opet nije njegovo. Zato na kraju stoji na tuđem mestu.</p>`],
      ["Zašto je petlja u petlji ipak O(n)", `
        <p>Svaka zamena jedan broj dovede kući, i odatle se on ne pomera. Kuća ima n, pa zamena ne može biti više od n, za sve krugove zajedno.</p>`],
      ["Jedan raspored, dva odgovora", `
        <p>Pogrešno mesto i nosi dva podatka. Broj koji na njemu <b>stoji</b> je višak, i to je odgovor ovde. Broj koji na njemu <b>stanuje</b> nedostaje, i to je odgovor u ${problem("0448_find_all_numbers_disappeared_in_an_array", "zadatku 448")}. Ako su potrebna oba, ovo rešenje ih daje iz istog prolaza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(1)</b> pored odgovora. Raspored niza je trajno promenjen: za razliku od oznaka, vraćanje u prvobitno stanje nije moguće bez kopije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>swap(i, home)</code> menja dva polja istog niza. Dve promenljive pozajmice istog niza Rust ne bi dozvolio.</li>
        <li>U uslovu <code>**x as usize != i + 1</code> su dve zvezdice, jer ${concept("enumerate", "enumerate")} nad <code>iter()</code> daje vezu, a <code>filter</code> još jednu preko nje.</li></ul>`],
    ],
  };

  // ---------- 4. znak ----------
  const signs = {
    id: "oznake", tab: "4. Oznaka u znaku", name: "Oznaka u znaku broja", file: "sign_marks", best: true, technique: ["In-place modification", "Sign as a marker"], title: "Ko zatekne minus, ponavlja se", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Prvi primerak broja v ostavi minus na mestu broja v. Drugi primerak ga tamo zatekne, i time se sam prijavi.",
    pro: "Jedan prolaz, bez dodatne memorije, i brže od premeštanja u svakom merenju", con: "Dok traje, u nizu su izmenjeni znakovi; od tabele je sporije na svakom merenom nizu od 1.000 brojeva naviše",
    why: [["Zašto je izabrano", "Od dva rešenja koja ispunjavaju oba uslova, ovo je brže."], ["Ključ", "Znak je jedini deo pozitivnog broja koji ništa ne govori."]],
    frames({ a: input }) {
      const a = [...input], n = a.length, out = [], f = [], once = onceOf();
      const snap = (o) => f.push({ a: [...a], out: [...out], ...o });
      const READ = "let value = nums[i].abs();", CHECK = "if *mark < 0 {", PUT = "*mark = -*mark;", PUSH = "twice.push(value);";
      snap({ hl: ["let mut twice = Vec::new();"], say: "Svi brojevi su pozitivni, dakle svuda piše „nije viđen“. Ispod svakog mesta je broj čiju oznaku ono čuva." });
      for (let i = 0; i < n; i++) {
        const v = Math.abs(a[i]), hidden = a[i] < 0, p = v - 1, own = p === i, was = a[p] < 0, before = a[p];
        const read = hidden ? once("hidden", `Na redu je ${show(a[i])}. Minus je tuđa oznaka, za broj ${i + 1}, a ne deo ovog broja. Bez znaka je to <b>${v}</b>. `, `${show(a[i])} se čita kao ${v}. `) : `Na redu je ${v}. `;
        if (was) out.push(v); else a[p] = -a[p];
        snap({ i, p, was, hl: was ? [READ, CHECK, PUSH] : [READ, PUT], say: read + (was ? once("two", `Na mestu broja ${v} <b>već je minus</b>. Mogao je da ga ostavi samo raniji primerak, pa ${v} ide u odgovor. Znak se ne dira.`, `Na njegovom mestu je minus, pa i ${v} ide u odgovor.`) : own ? `To mesto je baš njegovo, pa oznaku dobija on sam: ${before} postaje ${show(-before)}.` : once("one", `Mesto broja ${v} još nema minus, pa ga dobija: ${before} postaje ${show(-before)}. Sama vrednost ${before} nije izgubljena.`, `Njegovo mesto dobija minus: ${before} postaje ${show(-before)}.`)) });
      }
      const none = range(n).map((i) => i + 1).filter((v) => a[v - 1] > 0);
      snap({ done: true, answer: [...out], hl: ["pub fn find_duplicates"], say: `Odgovor je <b>${list(out)}</b>, redom kojim su drugi primerci nađeni. ${none.length ? `Bez minusa ${plural(none.length, "je ostalo mesto", "su ostala mesta", "su ostala mesta")} ${none.join(", ")}: ${plural(none.length, "taj broj nedostaje", "ti brojevi nedostaju", "ti brojevi nedostaju")}. ` : ""}Ako niz treba i posle, dovoljno je svakom broju ukloniti znak.` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const m = row(f.a, n, 90, (i, v) => (f.done ? (v < 0 ? "seen" : "idle") : i === f.p ? (f.was ? "compare" : "found") : i === f.i ? "active" : v < 0 ? "seen" : "idle"), { key: "n" });
      range(n).forEach((i) => m.push(label("w" + i, mid(i, n), 160, i + 1, { anchor: "middle", size: 15 })));
      m.push(note("lw", 184, "ispod mesta: broj čiju oznaku ono čuva"));
      if (f.i != null) { if (f.p !== f.i) m.push(mark.arc("go", mid(f.i, n), mid(f.p, n), 84, { state: f.was ? "compare" : "found" })); m.push(below("i", f.i, n, 196)); }
      return [...m, ...result(f.out, n, 280, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Tabela viđenih traži jedan bit po vrednosti, a niz ih već ima: znakove. ${concept("oznaka-u-znaku", "Oznaka u znaku broja")} je ista tabela, samo uklopljena u ulaz. Mesto v − 1 je polje broja v, plus je „ne“, a minus „da“.</p>`],
      ["Zašto je znak dovoljan", `
        <p>Tvrdnja koja važi pre svakog koraka: <b>na mestu v − 1 je minus tačno onda kad se v javlja među već obrađenim brojevima</b>, a sve vrednosti bez znaka su iste kao na početku.</p>
        <ul><li>Na početku nije obrađen nijedan, i nema nijednog minusa.</li>
        <li>Kad dođe v i na njegovom mestu je plus, ranije ga nije bilo. Stavljanjem minusa tvrdnja važi i za sledeći korak.</li>
        <li>Kad je tamo minus, ranije ga je bilo. Ovo je drugi primerak i ide u odgovor. Trećeg nema.</li></ul>
        <p>Drugi deo tvrdnje je jednako važan. Menja se samo znak, pa se broj koji još nije obrađen uvek može pročitati, i kad je u međuvremenu dobio tuđu oznaku.</p>`],
      ["Zamka: čitanje sa znakom", `
        <p>U početnom primeru na red dolazi broj koji je dotle već dobio minus. Bez <code>abs</code> bi se iz njega računalo mesto −3, a to pretvoreno u <code>usize</code> daje ogroman broj i program prekida rad. Na nizu gde svaki broj pokazuje na sebe ili ulevo, kao ${code("[1, 2, 3]")}, greška se ne vidi, pa je takav test nedovoljan.</p>`],
      ["Vraćanje niza u prvobitno stanje", `
        <p>Funkcija na LeetCode-u dobija niz u vlasništvo i na kraju ga briše, pa izmene niko ne vidi. Kad se niz samo pozajmi, <code>&amp;mut [i32]</code>, onaj ko ga je dao zatekao bi minuse. Pošto su svi brojevi bili pozitivni, vraćanje je jedan prolaz:</p>
        <pre>for x in nums.iter_mut() {
    *x = x.abs();
}</pre>
        <p>Vreme ostaje O(n), memorija O(1). U testovima je provereno da je niz posle toga isti kao na početku. Dok oznake traju, niz ne sme da čita niko drugi, pa ovo nije tehnika za podatke koje deli više niti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, po jedno čitanje i najviše jedan upis za svaki broj. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mark = &amp;mut nums[…]</code> je pozajmica jednog polja, pa se do njega ne računa mesto dvaput. Zato je <code>value</code> pročitan pre nje.</li>
        <li>Petlja ide po indeksima, a ne po elementima: dok se čita jedno mesto, menja se drugo, i iterator bi to zabranio.</li>
        <li><code>abs()</code> je bezbedan, jer najmanjeg <code>i32</code>, kome apsolutna vrednost ne staje, ovde ne može da bude.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 442, title: "Find All Duplicates in an Array", difficulty: "Srednje", url: "https://leetcode.com/problems/find-all-duplicates-in-an-array/",
    meta: {
      date: "2026-12-30",
      card: "bez-duplikata",
      summary: "U nizu brojeva od 1 do n, gde se svaki javlja jednom ili dvaput, nađi sve koji se javljaju dvaput, bez dodatne memorije.",
      topics: ["Array", "Hash table"],
      techniques: ["Cyclic sort", "Direct addressing", "In-place modification", "Sign as a marker", "Sorting"],
      structures: ["Vec"],
      rust: ["enumerate", "mem::replace", "swap and reverse", "windows"],
    },
    input: {
      fields: [{ id: "a", label: "nums", size: 30 }],
      presets: [
        { label: "Broj sa tuđom oznakom", values: { a: "5, 2, 6, 5, 3, 2, 1" } },
        { label: "LeetCode 1", values: { a: "4, 3, 2, 7, 8, 2, 3, 1" } },
        { label: "LeetCode 2", values: { a: "1, 1, 2" } },
        { label: "LeetCode 3: jedan broj", values: { a: "1" } },
        { label: "Bez ponavljanja", values: { a: "3, 1, 5, 2, 4" } },
        { label: "Svaki dvaput", values: { a: "6, 4, 2, 6, 2, 4" } },
      ],
      parse(q) {
        const a = q.a.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 1 naviše.`); return +t; });
        if (!a.length || a.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        const bad = a.find((v) => v < 1 || v > a.length);
        if (bad != null) throw new Error(`nums: niz ima ${numbers(a.length)}, pa ${bad} nije u opsegu od 1 do ${a.length}.`);
        const many = a.find((v) => times(a, v) > 2);
        if (many) throw new Error(`nums: ${many} se javlja više od dva puta, a zadatak to ne dozvoljava.`);
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), a = [], pool = range(n).flatMap((i) => [i + 1, i + 1]);
        while (a.length < n) a.push(...pool.splice(Math.floor(rnd() * pool.length), 1));
        return { a };
      },
      /** Nezavisno od scena: bilo koji redosled, bez ponavljanja, i baš oni kojih su dva. */
      valid: ({ a }, ans) => new Set(ans).size === ans.length && ans.every((v) => times(a, v) === 2) && ans.length === a.length - new Set(a).size,
    },
    scenes: [task, sorting, table, place, signs],
    compare: {
      nLabel: "dužina niza",
      layouts: [["mixed", "četvrtina vrednosti dvaput"], ["none", "bez ponavljanja"], ["sorted", "uređen, sa ponavljanjem"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: oznaka u znaku broja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, m = at("mixed", N), z = at("none", N), names = { sorting: "sortiranje", seen_table: "tabela", own_place: "svoje mesto" }, kinds = { mixed: "sa ponavljanjem", none: "bez ponavljanja", sorted: "uređen" };
        const loses = Object.keys(names).flatMap((q) => Object.keys(kinds).flatMap((l) => {
          const rows = bench[l].filter((r) => r[q] < r.sign_marks * 0.97); if (!rows.length) return [];
          const worst = rows.reduce((a, b) => (b.sign_marks / b[q] > a.sign_marks / a[q] ? b : a));
          return [`od rešenja „${names[q]}“, niz ${kinds[l]}, za n = ${rows.map((r) => num(r.n)).join(", ")} (najviše ${x(worst.sign_marks, worst[q])} puta: ${t(worst.sign_marks)} prema ${t(worst[q])})`];
        }));
        const versus = (r) => (r.flip < r.sign_marks ? `${x(r.sign_marks, r.flip)} puta brži` : `${x(r.flip, r.sign_marks)} puta sporiji`);
        return `<p>Jedino uz premeštanje ispunjava oba uslova, O(n) i stalnu dodatnu memoriju, a od njega je brže. Za ${num(N)} brojeva sa ponavljanjem traje ${t(m.sign_marks)}.</p>
        <ul><li><b>Zašto ne svaki na svoje mesto:</b> ista složenost, a za ${num(N)} brojeva ${x(m.own_place, m.sign_marks)} puta sporije sa ponavljanjem i ${x(z.own_place, z.sign_marks)} puta bez njega.</li>
        <li><b>Zašto ne tabela:</b> za ${num(N)} brojeva sa ponavljanjem traje ${t(m.seen_table)}, ali traži još jedan niz. Kad memorija nije uslov, ona je bolji izbor, jer ne dira ulaz.</li>
        <li><b>Zašto ne sortiranje:</b> O(n log n). Za ${num(N)} izmešanih brojeva sa ponavljanjem ${t(m.sorting)}, ${x(m.sorting, m.sign_marks)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde na merenim veličinama."}</li>
        <li><b>Oblik bez grananja</b>, opisan ispod, za ${num(N)} brojeva je sa ponavljanjem ${versus(m)} od izabranog, na uređenom nizu ${versus(at("sorted", N))}, a bez ponavljanja ${versus(z)}.</li>
        <li><b><code>HashSet</code></b> za ${num(N)} brojeva sa ponavljanjem traje ${t(m.hash_set)}, ${x(m.hash_set, m.seen_table)} puta duže od tabele.</li></ul>`;
      },
      article: [
        ["Gde stoji podatak „viđen“", `
          <table><thead><tr><th>rešenje</th><th>gde se pamti</th><th>dodatna memorija</th><th>ulaz posle poziva</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>nigde, jednaki su susedi</td><td>O(1)</td><td>uređen, raspored izgubljen</td></tr>
          <tr><td>tabela</td><td>poseban niz</td><td>O(n)</td><td>isti</td></tr>
          <tr><td>svoje mesto</td><td>u rasporedu brojeva</td><td>O(1)</td><td>premešten, raspored izgubljen</td></tr>
          <tr><td>oznaka u znaku</td><td>u znaku brojeva</td><td>O(1)</td><td>vraća se jednim prolazom</td></tr></tbody></table>`],
        ["Bez grananja: znak se samo okreće", `
          <p>Pošto se broj javlja najviše dvaput, znak može da se okrene svaki put, bez pitanja. Prvi primerak od plusa napravi minus, a drugi od minusa plus. Broj se uvek upiše kao kandidat na kraj odgovora, a dužina odgovora poraste samo ako je zatečen minus.</p>
          <p>Kad ponavljanja ima, procesor više nema šta da pogađa, i ovaj oblik je od 1.000 brojeva naviše u merenju brži. Kad ih nema, grananje je uvek tačno pogođeno, pa je dodatni upis samo trošak, i tada je od 1.000 brojeva naviše sporiji. Izabran je oblik sa <code>if</code>, jer se iz njega odmah vidi zašto je tačan.</p>
          <p>U ${problem("0448_find_all_numbers_disappeared_in_an_array", "zadatku 448")} okretanje <b>ne radi</b>: tamo se odgovor čita tek na kraju, a broj viđen dvaput bi se vratio na plus.</p>`],
        ["Isto u stvarnom programu", `
          <p>Pitanje „koji se zapisi ponavljaju“ je često: dvaput uvezen račun, dva puta poslata poruka. Ključevi tada retko idu od 1 do n, pa se koristi skup viđenih. Ako su to ipak redni brojevi iz poznatog opsega, tabela je i jednostavnija i brža od skupa. Oznake u samim podacima se izbegavaju: čim obrada stane na pola, podaci ostaju pokvareni.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Svaki broj uporediti sa svima iza njega, O(n²). Služi u testovima kao merilo.</li>
          <li><b><code>HashSet</code>.</b> Tabela viđenih sa hešom. Izmeren je, ali ne pokazuje novu ideju.</li>
          <li><b>Dodavanje broja n.</b> Umesto minusa se na mesto v − 1 doda n. Kad se od polja oduzme 1 pa podeli sa n, količnik je broj pojavljivanja, a ostatak čuva staru vrednost. Jače je od znaka, jer broji i preko dva, ali traži deljenje, i mora da se pazi na prekoračenje. Ovde brojanje nije potrebno.</li>
          <li><b>Lanac kao u ${problem("0287_find_the_duplicate_number", "zadatku 287")}.</b> Nalazi jedan ponovljen broj bez menjanja niza. Ovde ponovljenih može da bude više, dakle i više krugova, a ne zna se odakle krenuti u svaki.</li></ul>`],
      ],
    },
  });
})();
