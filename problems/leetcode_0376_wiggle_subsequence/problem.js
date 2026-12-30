// Wiggle Subsequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12;
  const signed = (d) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "0");

  // ---------- račun ----------
  /** Mesta jednog najdužeg podniza: isti smer pomera poslednjeg, nov smer dodaje novog. */
  function turns(a) {
    let dir = 0; const t = [0];
    for (let i = 1; i < a.length; i++) {
      const s = Math.sign(a[i] - a[i - 1]);
      if (!s) continue;
      if (s === dir) t[t.length - 1] = i; else t.push(i);
      dir = s;
    }
    return t;
  }
  /** Pokušaj bez pomeranja: uzmi svaki koji nastavlja smenjivanje u odnosu na poslednjeg uzetog. */
  function eager(a) {
    let dir = 0; const t = [0];
    for (let i = 1; i < a.length; i++) { const s = Math.sign(a[i] - a[t.at(-1)]); if (s && s !== dir) { t.push(i); dir = s; } }
    return t;
  }

  // ---------- crtanje ----------
  const CW = 58, BW = 44, X = (i, n) => (W - n * CW) / 2 + 14 / 2 + i * CW, mid = (i, n) => X(i, n) + BW / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const HILL = { top: 34, floor: 178 };
  /** Niz kao putanja: veći broj je više. Visina je po redosledu vrednosti, pa se vide i male razlike. */
  function hill(a, look = () => "idle", step = () => undefined) {
    const n = a.length, order = [...new Set(a)].sort((x, y) => x - y), gap = order.length > 1 ? (HILL.floor - HILL.top - 26) / (order.length - 1) : 0;
    const y = (i) => HILL.floor - 26 - order.indexOf(a[i]) * gap;
    return [label("hl", 12, 20, "nums, veći broj je više"),
      ...range(n - 1).map((i) => mark.link("h" + i, X(i, n) + BW, y(i) + 13, X(i + 1, n), y(i + 1) + 13, { state: step(i) })),
      ...range(n).map((i) => mark.cell("n" + i, X(i, n), y(i), BW, 26, a[i], { size: 15, state: look(i) }))];
  }
  /** Podniz ispod putanje, svaki član u svojoj koloni, a između članova razlika. */
  const picked = (a, t, y, name, state = "found") => [label("pl", 12, y, name),
    ...t.map((i, k) => mark.cell("p" + k, X(i, a.length), y + 10, BW, 28, a[i], { size: 15, state: typeof state === "function" ? state(k) : state })),
    ...t.slice(1).map((i, k) => mark.text("d" + k, (mid(i, a.length) + mid(t[k], a.length)) / 2, y + 58, signed(a[i] - a[t[k]]), { anchor: "middle", size: 13 }))];
  /** Red tabele ispod kolona niza. */
  const line = (key, y, name, values, look, n) => [label(key + "l", 12, y - 6, name), ...range(n).map((i) => mark.cell(key + i, X(i, n), y, BW, 28, values[i] ?? "", { size: 15, state: values[i] == null ? "ghost" : look(i) }))];

  const members = (a, t) => t.map((i) => a[i]).join(", ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gore, dole, gore, dole", height: 290,
    lead: "Iz niza se obriše koliko god brojeva, a ostali zadrže redosled. Koliko najviše može da ostane, tako da se razlike susednih <b>smenjuju po znaku</b>: posle penjanja spuštanje, posle spuštanja penjanje?",
    frames({ a }) {
      const best = turns(a), rush = eager(a), f = [], flat = range(a.length - 1).filter((i) => a[i] === a[i + 1]);
      f.push({ say: `Niz ima ${a.length} ${plural(a.length, "broj", "broja", "brojeva")}, nacrtan kao putanja preko brda. Jedan broj sam za sebe je uvek ispravan podniz, a i dva, ako su različita.` });
      if (a.length > 1) f.push({ steps: true, pick: range(a.length), name: "ceo niz i razlike suseda", say: `Ispod su razlike suseda. Da se znakovi stalno smenjuju, odgovor bi bio ceo niz. Ovde ${best.length === a.length ? "je baš tako" : "nije tako, pa nešto mora da se obriše"}.` });
      if (flat.length) f.push({ steps: true, flat, pick: range(a.length), name: "ravni delovi", say: `<b>Zamka: jednaki susedi.</b> Razlika nula nije ni penjanje ni spuštanje, pa dva jednaka broja ne mogu da stoje jedan do drugog u podnizu. Isti broj sme ponovo tek kad se između njih ode na drugu vrednost.` });
      if (rush.length < best.length) f.push({ pick: rush, wrong: true, name: "uzimaj čim znak odgovara", say: `Prvi pokušaj: uzmi svaki broj koji u odnosu na poslednjeg uzetog menja smer. Dobije se ${members(a, rush)}, dužine ${rush.length}. <b>Nije najduže:</b> sa padine ili uspona je uzet početak, a ne kraj, pa neka kasnija promena smera u odnosu na uzeti broj ne postoji.` });
      f.push({ pick: best, answer: best.length, done: true, name: "najduži podniz", say: best.length === 1 ? `Nema nijedne razlike koja nije nula, pa ostaje jedan broj: odgovor je <b>1</b>.` : `Najduži je ${members(a, best)}, i odgovor je <b>${best.length}</b>. To su krajevi niza${best.length > 2 ? ", a između njih samo vrhovi i doline. Brojevi na padini ne donose ništa" : ": putanja nijednom ne menja smer"}.` });
      return f;
    },
    draw(f, { a }) {
      const on = new Set(f.pick ?? []), flat = new Set(f.flat ?? []);
      return [...hill(a, (i) => (f.steps ? (flat.has(i) || flat.has(i - 1) ? "compare" : "idle") : on.has(i) ? (f.wrong ? "compare" : "found") : f.pick ? "seen" : "idle"), (i) => (flat.has(i) ? "compare" : undefined)),
        ...(f.pick ? picked(a, f.pick, 212, f.name, f.steps ? "idle" : f.wrong ? "compare" : "found") : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Podniz je „talasast“ ako se razlike susednih članova strogo smenjuju po znaku. Prva razlika sme da bude i pozitivna i negativna. Traži se samo najveća dužina:</p>
        <pre>1 7 4 9 2 5                  -> 6   ceo niz: +6 −3 +5 −7 +3
1 17 5 10 13 15 10 5 16 8    -> 7   na primer 1 17 10 13 10 16 8
1 2 3 4 5 6 7 8 9            -> 2   nema nijednog spuštanja</pre>
        <p>Niz ima od 1 do 1.000 brojeva, a svaki je od 0 do 1.000. U zadatku se kao dodatak pita da li može u linearnom vremenu.</p>`],
      ["Podniz, a ne deo niza", `<p>Kao i kod ${problem("0300", "longest_increasing_subsequence", "zadatak", "najdužeg rastućeg podniza")}, ${concept("podniz", "podniz")} ne mora da bude neprekidan. Zato se ne gledaju samo susedi iz niza: posle brisanja susedi postaju brojevi koji su bili daleko.</p>`],
      ["Zamka: jednaki brojevi", `<p>Dva jednaka suseda daju razliku nula. Ona prekida smenjivanje isto kao i dva penjanja zaredom. Ali <b>ne briše</b> ono što je do tada postignuto: od dva jednaka se jedan preskoči i ide se dalje istim smerom. Program koji nulu shvati kao „novi smer“ broji previše, a program koji na nuli zaboravi stari smer greši na nizu 1, 4, 4, 6, gde je odgovor 2, a ne 3.</p>`],
      ["Zamka: kratki nizovi", `<p>Za jedan broj odgovor je 1. Za dva različita je 2, a za dva jednaka 1. Zato brojanje ne sme da krene od pretpostavke da postoje bar dva kraja.</p>`],
      ["Šta se vidi sa slike", `<p>Na dugoj padini je svejedno koliko brojeva ima: iz nje u podniz ulaze samo njen početak i njen kraj. To je zapažanje iza oba brza rešenja, samo što jedno do njega dolazi kroz tabelu, a drugo pravo sa slike.</p>`],
    ],
  };

  // ---------- 1. dve tabele ----------
  const tables = {
    id: "dve_tabele", tab: "1. Dve tabele", name: "Dve tabele", file: "two_tables", technique: ["Dynamic programming"], title: "Za svaki broj: najduži koji se tu završava", height: 330,
    time: "O(n²)", space: "O(n)",
    lead: "Za svako mesto se pamte dva broja: najduži podniz koji se tu završava <b>penjanjem</b> i najduži koji se tu završava <b>spuštanjem</b>. Novi broj pregleda sve ranije.",
    pro: "Radi po definiciji, pa se lako prilagođava: pragu, težinama, ispisu samog podniza", con: "Pregleda sve parove, a skoro svi daju isto što i sused",
    why: [["Prednost", "Isti oblik kao kod najdužeg rastućeg podniza, bez ijednog novog zapažanja."], ["Mana", "Za 1.000 brojeva je to pola miliona parova, a dovoljno ih je 999."]],
    frames({ a }) {
      const n = a.length, up = [1], down = [1], f = [{ i: 0, up: [1], down: [1], hl: ["let (mut up, mut down) = (vec![1; n], vec![1; n]);"], say: `Prvi broj je sam za sebe podniz dužine 1. Ne zna se kojim smerom će se dalje, pa jedinica stoji <b>u obe tabele</b>.` }], told = {};
      for (let i = 1; i < n; i++) {
        const low = range(i).filter((j) => a[j] < a[i]), high = range(i).filter((j) => a[j] > a[i]), same = i - low.length - high.length;
        up.push(1 + Math.max(0, ...low.map((j) => down[j]))); down.push(1 + Math.max(0, ...high.map((j) => up[j])));
        const parts = [];
        if (low.length) parts.push(`${low.length === 1 ? `Manji je ${a[low[0]]}` : `Manjih je ${low.length}`}, a najbolji među njima ima down ${up[i] - 1}: up je ${up[i] - 1} + 1 = <b>${up[i]}</b>.`);
        else parts.push(`Manjih nema, pa up ostaje 1.`);
        if (high.length) parts.push(`${high.length === 1 ? `Veći je ${a[high[0]]}` : `Većih je ${high.length}`}, sa najboljim up ${down[i] - 1}: down je <b>${down[i]}</b>.`);
        else parts.push(`Većih nema, pa down ostaje 1.`);
        if (low.length && !told.why) { told.why = true; parts.push(`Penjanje sme samo na podniz koji se završio spuštanjem, zato se gleda tabela down.`); }
        if (same && !told.same) { told.same = true; parts.push(`${same === 1 ? "Jednak broj se" : "Jednaki brojevi se"} ne ${same === 1 ? "nastavlja" : "nastavljaju"}.`); }
        f.push({ i, low, high, up: [...up], down: [...down], hl: [low.length ? "up[i] = up[i].max(down[j] + 1);" : "down[i] = down[i].max(up[j] + 1);"], say: `Broj ${a[i]}. ${parts.join(" ")}` });
      }
      const top = Math.max(...up, ...down);
      f.push({ up, down, top, answer: top, hl: ["longest = longest.max(up[i]).max(down[i]);"], say: `Najveći broj u obe tabele je <b>${top}</b>. ${n > 1 ? `Parova je bilo ${n * (n - 1) / 2}.` : "Parova nije ni bilo."} ${n > 3 ? "A najbolji rezultat do sada nijednom nije porastao za više od jedan. To je znak da većina parova nije ni bila potrebna." : ""}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, low = new Set(f.low), high = new Set(f.high);
      const look = (v, from) => (i) => (f.top ? (v[i] === f.top ? "found" : "seen") : i === f.i ? "active" : from.has(i) ? "compare" : "idle");
      return [...hill(a, (i) => (f.top ? "seen" : i === f.i ? "active" : low.has(i) || high.has(i) ? "compare" : i > f.i ? "ghost" : "idle")),
        ...line("u", 214, "up: poslednja razlika je penjanje", f.up, look(f.up, high), n), ...line("w", 284, "down: poslednja razlika je spuštanje", f.down, look(f.down, low), n)];
    },
    article: [
      ["Ideja", `<p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} po poslednjem članu, isto kao kod ${problem("0300", "longest_increasing_subsequence", "po_poslednjem", "najdužeg rastućeg podniza")}. Razlika je u tome što jedan broj po mestu nije dovoljan. Da bi se znalo sme li podniz dalje naviše, mora da se zna kojim se smerom završio.</p>`],
      ["Kako se popunjava", `<p>Za mesto i se gleda svako ranije j. Ako je tamo manji broj, korak j → i je penjanje i nastavlja podniz iz ${code("down[j]")}. Ako je veći, korak je spuštanje i nastavlja ${code("up[j]")}. Jednaki se preskaču.</p>`],
      ["Zašto je tačno", `<p>Najduži podniz koji se završava u i penjanjem ima svog pretposlednjeg člana na nekom j, i do njega je došao spuštanjem, ili je j prvi član. U oba slučaja mu je dužina bez poslednjeg najviše ${code("down[j]")}. Pregledani su svi j, pa ni najbolji nije mogao da promakne.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²):</b> n(n − 1)/2 parova, za 1.000 brojeva 499.500. <b>Memorija, O(n):</b> dve tabele, za 1.000 brojeva oko 8 KB.</p>`],
      ["Kada baš ovo treba", `<p>Kad uslov za korak nije samo „veće ili manje“. Na primer ako se računaju samo promene od bar 5, ili svaki član ima svoju vrednost, a traži se najveći zbir. Tada zapažanje o vrhovima i dolinama ne važi u istom obliku, a tabela se menja u jednom redu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("vec![1; n]")} dvaput u jednoj zagradi pravi dve odvojene tabele.</li><li>${code("up[i].max(down[j] + 1)")} čita dve tabele i upisuje u jednu. To prolazi jer su ${code("up")} i ${code("down")} različite promenljive.</li></ul>`],
    ],
  };

  // ---------- 2. dva broja ----------
  const numbers = {
    id: "dva_broja", tab: "2. Dva broja", name: "Dva broja, up i down", file: "two_numbers", best: true, technique: ["Dynamic programming", "State machine DP"], title: "Od dve tabele ostaju dva broja", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Umesto po jednog broja za svako mesto, pamti se samo <b>najbolje do sada</b>: najduži podniz sa penjanjem na kraju i najduži sa spuštanjem. Za novi broj je dovoljno pogledati njegovog suseda.",
    pro: "Jedan prolaz, bez memorije, i nijedan slučaj se ne obrađuje posebno", con: "Nije očigledno zašto je dovoljan samo sused; to mora da se dokaže",
    why: [["Zašto ovo", "Linearno je, a dva reda bez grananja su u merenju najbrža u svakom rasporedu."], ["Ključ", "Penjanje daje up = down + 1, spuštanje down = up + 1, a jednak sused ništa."]],
    frames({ a }) {
      const n = a.length, up = [1], down = [1], told = {}, f = [{ i: 0, up: [1], down: [1], hl: ["let (mut up, mut down) = (1, 1);"], say: `Kreće se od jedinice za oba smera. Program pamti samo poslednju kolonu; ranije su nacrtane bledo, da se vidi kako se menjaju.` }];
      for (let i = 1; i < n; i++) {
        const s = Math.sign(a[i] - a[i - 1]), u = up.at(-1), d = down.at(-1);
        up.push(s > 0 ? d + 1 : u); down.push(s < 0 ? u + 1 : d);
        const grew = s > 0 ? up[i] > u : s < 0 ? down[i] > d : false;
        let say;
        if (!s) say = `${a[i]} je jednak susedu. Nijedan uslov ne važi, pa <b>oba broja ostaju ista</b>.${told.flat || u === d ? "" : ` Smer se time ne zaboravlja: ${u > d ? "up je i dalje veći, dakle poslednje je bilo penjanje" : "down je i dalje veći, dakle poslednje je bilo spuštanje"}.`}`;
        else {
          const [me, other, from] = s > 0 ? ["up", "down", d] : ["down", "up", u];
          say = `${a[i - 1]} → ${a[i]} je ${s > 0 ? "penjanje" : "spuštanje"}: ${me} = ${other} + 1 = ${from} + 1 = <b>${from + 1}</b>. ${grew ? (told.grew ? "Smer se promenio, pa je broj porastao." : `Najduži podniz koji se završio ${s > 0 ? "spuštanjem" : "penjanjem"} dobio je još jednog člana.`) : told.same ? "Isti smer kao pre, pa nema rasta." : `Isto kao i pre: ${other} se nije promenio, jer smer traje. Padina ne donosi novog člana, samo pomera poslednjeg.`}`;
          if (grew) told.grew = true; else told.same = true;
        }
        if (!s && u !== d) told.flat = true;
        f.push({ i, s, up: [...up], down: [...down], hl: s > 0 ? ["if x > before { down + 1 } else { up },"] : s < 0 ? ["if x < before { up + 1 } else { down },"] : ["for pair in nums.windows(2) {"], say });
      }
      const top = Math.max(up.at(-1), down.at(-1));
      f.push({ i: n - 1, up, down, top, answer: top, hl: ["up.max(down)"], say: `Veći od dva broja je odgovor: <b>${top}</b>. ${n > 1 ? `Za ${n} ${plural(n, "broj", "broja", "brojeva")} ${plural(n - 1, "bio je dovoljan", "bila su dovoljna", "bilo je dovoljno")} ${n - 1} ${plural(n - 1, "korak", "koraka", "koraka")}, bez ijedne tabele.` : "Petlja se nije ni izvršila, i jedinica sa početka je tačna."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, now = (key) => (i) => (i < f.i ? "dim" : f.top ? ((key === "u" ? f.up : f.down)[i] === f.top ? "found" : "seen") : (f.s > 0 && key === "u") || (f.s < 0 && key === "w") ? "found" : "active");
      const m = [...hill(a, (i) => (f.top ? "seen" : i === f.i ? "active" : i === f.i - 1 ? "compare" : i > f.i ? "ghost" : "seen"), (i) => (!f.top && i === f.i - 1 ? "active" : undefined)),
        ...line("u", 214, "up: najduži do sada sa penjanjem na kraju", f.up, now("u"), n), ...line("w", 284, "down: najduži do sada sa spuštanjem na kraju", f.down, now("w"), n)];
      return m;
    },
    article: [
      ["Ideja", `<p>U dve tabele se pri svakom koraku traži najbolji od svih ranijih. Zato se umesto cele tabele pamti samo njen najveći broj do sada. Ostaje pitanje: najbolji raniji podniz se možda završio brojem koji novi član <b>ne može</b> da nastavi. Ispostavlja se da tada uvek postoji drugi, jednako dug, koji može.</p>`],
      ["Zašto je dovoljan sused", `
        <p>Neka je sused manji, dakle ide se naviše, sa broja p na x. Uzmi najduži podniz koji se završio spuštanjem, na nekom broju v.</p>
        <ul><li>Ako je v manje od x, x se samo dopiše.</li>
        <li>Ako je v bar koliko x, onda je veće i od p. Zato se v sme zameniti sa p: spuštanje je samo duže, a p dolazi kasnije. Sada se x dopiše iza p.</li></ul>
        <p>U oba slučaja postoji penjući podniz dužine ${code("down + 1")}. Duži ne može: kad mu se skine poslednji član, ostane podniz koji se završava spuštanjem, a takvi imaju najviše ${code("down")}.</p>`],
      ["Zašto se drugi broj ne menja", `<p>Pri penjanju sa p na x možda postoji nov podniz koji se spuštanjem završava baš na x. Ali njegov pretposlednji član je veći od x, pa i od p, i umesto x može da stoji p. Iste je dužine, a već je uračunat. Za spuštanje važi isto, samo obrnuto.</p>`],
      ["Kao automat sa dva stanja", `<p>Ovo je i ${concept("dp-sa-stanjima", "DP sa stanjima")}: stanje je smer poslednje razlike, a za svako se pamti najbolja dužina. Isti oblik ima ${problem("0309", "best_time_to_buy_and_sell_stock_with_cooldown", "zadatak", "kupovina akcija sa pauzom")}, gde su stanja „imam“, „nemam“ i „čekam“.</p>`],
      ["Zašto ne match", `<p>Prvi oblik ovog rešenja je birao između tri slučaja sa ${concept("match", "match")} po ${concept("ordering", "Ordering")}. Prevodilac je od toga napravio skok, a na slučajnim brojevima procesor ne može da pogodi kuda će. Kad se oba broja računaju svaki put, svaki svojim izborom vrednosti, skoka nema. Razlika je izmerena i stoji u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n):</b> za 1.000 brojeva 999 koraka. <b>Memorija, O(1):</b> dva broja.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("(up, down) = (..., ...)")} prvo izračuna obe desne strane, pa tek onda upiše. Bez toga bi drugi red video već promenjen ${code("up")}. Ovde bi i to prošlo, jer nikad ne važe oba uslova, ali ne mora da se dokazuje.</li><li>${concept("windows", "windows(2)")} za niz od jednog broja ne daje nijedan par, pa poseban slučaj nije potreban.</li></ul>`],
    ],
  };

  // ---------- 3. vrhovi i doline ----------
  const peaks = {
    id: "vrhovi_i_doline", tab: "3. Vrhovi i doline", name: "Vrhovi i doline", file: "turning_points", technique: ["Greedy"], title: "Broji samo mesta gde se smer menja", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Prvi broj se računa. Posle toga se dodaje jedan svaki put kad putanja krene suprotno od poslednjeg smera. Ravan deo se preskače, a <b>zapamćen smer ostaje</b>.",
    pro: "Objašnjava se jednom slikom i lako daje i sam podniz", con: "Smer mora da se pamti preko ravnih delova; ko poredi samo tri uzastopna broja, pogreši",
    why: [["Prednost", "Jedan brojač i jedan smer, i odmah se vidi zašto je tačno."], ["Mana", "Prevedeno je u nešto duži korak od dva broja, pa je sporije, ali iste složenosti."]],
    frames({ a }) {
      const n = a.length, t = [0], told = {}, f = [{ i: 0, t: [0], dir: 0, hl: ["let mut count = 1;", "let mut direction = Ordering::Equal;"], say: `Prvi broj uvek ulazi, pa je brojač 1. Smer još ne postoji. Program pamti samo brojač i smer; podniz na slici je nacrtan da se vidi <b>šta</b> se broji.` }];
      let dir = 0;
      for (let i = 1; i < n; i++) {
        const s = Math.sign(a[i] - a[i - 1]), was = dir;
        let say, hl = ["if step != Ordering::Equal && step != direction {"];
        if (!s) say = `${a[i]} je jednak susedu: korak je ravan i preskače se. ${was ? `Smer ostaje „${was > 0 ? "gore" : "dole"}“${told.flat ? "" : ". Da se ovde zaboravi, nastavak u istom smeru bi se računao kao nov"}.` : "Smera i dalje nema."}`;
        else if (s === was) { t[t.length - 1] = i; say = `${a[i - 1]} → ${a[i]}: i dalje ${s > 0 ? "gore" : "dole"}. Brojač stoji, a poslednji član se pomera na ${a[i]}.${told.move ? "" : ` ${s > 0 ? "Viši" : "Niži"} kraj je uvek bar jednako dobar: sa njega je lakše ${s > 0 ? "sići" : "popeti se"}.`}`; told.move = true; } else {
          t.push(i); dir = s; hl = ["count += 1;", "direction = step;"];
          say = was ? `${a[i - 1]} → ${a[i]}: smer se promenio, sada je ${s > 0 ? "gore" : "dole"}. Broj ${a[i - 1]} ostaje kao <b>${s > 0 ? "dolina" : "vrh"}</b>, a ${a[i]} je novi poslednji: brojač je ${t.length}.` : `${a[i - 1]} → ${a[i]}: prvi pravi smer je ${s > 0 ? "gore" : "dole"}. Brojač je ${t.length}.`;
        }
        if (!s && was) told.flat = true;
        f.push({ i, s, dir, t: [...t], hl, say });
      }
      f.push({ done: true, i: n, dir, t, answer: t.length, hl: ["let step = pair[1].cmp(&pair[0]);"], say: `Izbrojano je <b>${t.length}</b>: ${t.length === 1 ? "samo prvi broj" : t.length === 2 ? "dva kraja, bez ijednog vrha i doline između" : `dva kraja i ${t.length - 2} ${plural(t.length - 2, "mesto", "mesta", "mesta")} na kojima se smer menja`}. Podniz je ${members(a, t)}.` });
      return f;
    },
    draw(f, { a }) {
      const on = new Set(f.t);
      return [...hill(a, (i) => (f.done ? (on.has(i) ? "found" : "seen") : i === f.i ? "active" : i > f.i ? "ghost" : on.has(i) ? "found" : "seen"), (i) => (!f.done && i === f.i - 1 ? "active" : undefined)),
        ...picked(a, f.t, 206, "podniz do sada, i razlike", (k) => (k === f.t.length - 1 && !f.done ? "active" : "found")),
        center("c", 296, `count = ${f.t.length}, smer: ${f.dir > 0 ? "gore" : f.dir < 0 ? "dole" : "još nema"}`)];
    },
    article: [
      ["Ideja", `<p>Putanja je sastavljena od uspona i padina. Iz jednog uspona u podniz mogu da uđu najviše njegov početak i kraj, jer bi treći broj dao dva penjanja zaredom. Najduži podniz je zato: prvi broj, svi vrhovi i sve doline, i poslednji broj. ${concept("pohlepni-izbor", "Pohlepno")} se uzima svaki.</p>`],
      ["Zašto ne može više", `<p>Uzmi bilo koji ispravan podniz i dva njegova uzastopna koraka, na primer gore pa dole. Između ta tri člana niz je prvo negde rastao, pa negde opadao, dakle između njih postoji bar jedan vrh. Za svaku promenu smera u podnizu postoji posebna promena smera u nizu. Zato podniz nema više promena nego niz, a dužina je broj promena plus dva kraja.</p>`],
      ["Zamka: ravno na padini", `<p>Čest kratak oblik gleda tri uzastopna broja i pita da li je srednji veći od oba suseda. Kod niza 1, 6, 6, 2 nijedna šestica nije veća od oba, pa vrh promakne. Ako se umesto toga dozvoli „veći ili jednak“, onda se vrh broji dvaput. Pamćenje poslednjeg <b>pravog</b> smera rešava i jedno i drugo.</p>`],
      ["Veza sa dva broja", `<p>Oba rešenja u stvari rade isto. Posle prvog pravog koraka ${code("up")} i ${code("down")} se uvek razlikuju za tačno jedan, veći od njih je ${code("count")}, a koji je veći kaže smer. Razlikuje se dokaz: tamo se polazi od tabele i skraćuje, a ovde od slike.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, jedan prolaz. <b>Memorija, O(1).</b> Ako treba i sam podniz, dovoljno je pamtiti članove koji se ovde broje: isti smer zameni poslednjeg, a nov smer doda jednog.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("ordering", "Ordering")} iz ${code("cmp")} ima tačno tri vrednosti koje trebaju: manje, jednako i veće. Početno ${code("Equal")} znači „smera još nema“, pa se prvi pravi korak uvek broji.</li><li>Poređenje umesto oduzimanja ne može da prekorači opseg, ma koliki brojevi bili.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 376, title: "Wiggle Subsequence", difficulty: "Srednje", url: "https://leetcode.com/problems/wiggle-subsequence/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: traži se samo dužina naizmeničnog podniza; prave serije imaju šum, pa se promene smera broje tek uz prag, a to je drugi zadatak",
      summary: "Najduži podniz u kom se penjanja i spuštanja smenjuju.",
      topics: ["Array", "Dynamic programming", "Subsequence and subarray"],
      techniques: ["Dynamic programming", "Greedy", "State machine DP"],
      structures: ["Vec"],
      rust: ["Ordering", "windows"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Ravni delovi i zamka na usponu", values: { a: "5, 5, 17, 9, 12, 12, 15, 13, 16, 8" } },
        { label: "LeetCode primer 1", values: { a: "1, 7, 4, 9, 2, 5" } },
        { label: "LeetCode primer 2", values: { a: "1, 17, 5, 10, 13, 15, 10, 5, 16, 8" } },
        { label: "LeetCode primer 3: samo raste", values: { a: "1, 2, 3, 4, 5, 6, 7, 8, 9" } },
        { label: "Ravno na padini i na vrhu", values: { a: "1, 4, 4, 6, 6, 2, 2" } },
        { label: "Sve jednako", values: { a: "7, 7, 7, 7" } },
        { label: "Jedan broj", values: { a: "42" } },
      ],
      parse(q) {
        const parts = q.a.replace(/[[\]]/g, "").split(/[\s,;]+/).filter(Boolean), a = parts.map(Number);
        if (!a.length || a.length > MAX_N || a.some((x) => !Number.isInteger(x) || x < 0 || x > 1000)) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} celih brojeva, svaki od 0 do 1000.`);
        return { a };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = [3, 8, 1001][r(3)];
        return { a: Array.from({ length: 1 + r(MAX_N) }, () => r(top)) };
      },
      /** Nezavisno od scena: prođe kroz sve podnizove, uzmi ili preskoči. */
      valid({ a }, got) {
        const go = (i, last, dir) => {
          if (i === a.length) return 0;
          const skip = go(i + 1, last, dir), s = last == null ? 0 : Math.sign(a[i] - last);
          return last != null && (!s || s === dir) ? skip : Math.max(skip, 1 + go(i + 1, a[i], s));
        };
        return got === go(0, null, 0);
      },
    },
    scenes: [task, tables, numbers, peaks],
    compare: {
      layouts: [["random", "slučajni brojevi"], ["flat", "samo 0, 1 i 2, mnogo jednakih suseda"], ["slopes", "duge padine"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, da procesor ne nauči ulaz napamet. Zadatak dozvoljava najviše 1.000 brojeva; 10.000 je izmereno da se vidi rast.",
      verdictTitle: "Izabrano: dva broja, up i down",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { two_tables: "dve tabele", turning_points: "vrhovi i doline" }, kinds = { random: "slučajni", flat: "jednaki susedi", slopes: "padine" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((v) => r[v] < r.two_numbers * 0.95).map((v) => `${names[v]}, ${kinds[k]}, n = ${num(r.n)} (${t(r[v])} prema ${t(r.two_numbers)})`)));
        const r = at("random", 1000), s = at("slopes", 1000), fl = at("flat", 1000);
        return `<p>Linearno, bez dodatne memorije, i sa najkraćim korakom. Za 1.000 slučajnih brojeva traje ${t(r.two_numbers)}.</p>
        <ul><li><b>Zašto ne dve tabele:</b> za istih 1.000 brojeva traju ${t(r.two_tables)}, ${x(r.two_tables, r.two_numbers)} puta duže.</li>
        <li><b>Zašto ne vrhovi i doline:</b> iste su složenosti i lakše se objašnjavaju, ali je odnos u merenju ${x(r.turning_points, r.two_numbers)} za slučajne brojeve i ${x(s.turning_points, s.two_numbers)} za duge padine.</li>
        <li><b>Koliko znači oblik koda:</b> ista dva broja, napisana sa ${code("match")}, traju ${t(r.with_match)} za slučajne, ${t(fl.with_match)} kad ima mnogo jednakih suseda i ${t(s.with_match)} za padine. Bez grananja je ${t(r.two_numbers)}, ${t(fl.two_numbers)} i ${t(s.two_numbers)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>
        <p>Za objašnjavanje na tabli vrhovi i doline su bolji izbor. Oba prolaza rade isti posao, i za ograničenja zadatka je razlika među njima nevažna.</p>`;
      },
      article: [
        ["Tri pogleda na isto", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>zašto je tačno</th></tr></thead><tbody>
          <tr><td>dve tabele</td><td>po dva broja za svako mesto</td><td>pregledan je svaki par</td></tr>
          <tr><td>dva broja</td><td>najbolje do sada, za oba smera</td><td>poslednji član sme da se zameni susedom</td></tr>
          <tr><td>vrhovi i doline</td><td>brojač i smer</td><td>iz jedne padine ulaze samo krajevi</td></tr></tbody></table>`],
        ["Zašto ovde ne treba binarna pretraga", `<p>Kod ${problem("0300", "longest_increasing_subsequence", "repovi", "najdužeg rastućeg podniza")} tabela O(n²) se skraćuje samo do O(n log n), jer za svaku dužinu mora da se pamti najbolji poslednji broj. Ovde je dovoljno pogledati suseda: posle promene smera niko ne mora da pamti koliko je visok bio stari vrh.</p>`],
        ["Srodan zadatak", `<p>${problem("0324", "wiggle_sort_2", "zadatak", "Wiggle Sort II")} traži da se brojevi <b>premeste</b> tako da se penjanje i spuštanje smenjuju. Tamo redosled sme da se menja, pa je pitanje kako rasporediti jednake. Ovde redosled stoji, a sme samo da se briše.</p>`],
        ["U stvarnim merenjima", `<p>Broj vrhova i dolina liči na ono što se traži u merenjima: koliko je puta temperatura promenila smer. Ali prava merenja drhte, i skoro svaki korak bi bio promena. Tada se smer menja tek kad se od poslednjeg vrha padne za više od zadatog praga. To je druga petlja: pamti se vrh, a ne sused.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uzmi ili preskoči, svi podnizovi.</b> Eksponencijalno; služi samo kao provera u testovima, za kratke nizove.</li>
          <li><b>Brisanje uzastopnih jednakih, pa brojanje lokalnih vrhova.</b> Isto što i vrhovi i doline, ali sa još jednim nizom ili prolazom.</li>
          <li><b>Uzimanje čim znak odgovara, bez pomeranja poslednjeg.</b> Netačno, što se vidi na prvom primeru u kartici „Zadatak“.</li></ul>`],
      ],
    },
  });
})();
