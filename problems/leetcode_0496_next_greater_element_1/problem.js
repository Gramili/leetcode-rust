// Next Greater Element I: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const reads = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;
  const list = (a) => a.join(", ").replace(/, (\d+)$/, " i $1");
  const MAX = 11, TOP = 14, S = 42, P = 50, X = 132;

  // ---------- račun ----------
  const nextOf = (b, x) => b.slice(b.indexOf(x) + 1).find((y) => y > x) ?? -1;
  const answerOf = ({ a, b }) => a.map((x) => nextOf(b, x));

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 28, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 28, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, items, state, o = {}) => [label(key + "l", X - 14, y + 26, name, { anchor: "end" }), ...items.map((v, i) => mark.cell(key + i, X + i * P, y, S, S, v ?? "", { size: 18, state: state(i, v), ...(o.sub ? { sub: o.sub(i) } : {}) }))];
  /** Pitanja i odgovori, jedan ispod drugog. */
  const asked = (y, { a }, f) => [
    ...row("q", y, "nums1", a, (i) => (f.answer ? "seen" : i === f.ask ? "active" : i < (f.ans?.length ?? 0) ? "seen" : "idle")),
    ...row("r", y + 50, "odgovor", a.map((_, i) => f.ans?.[i]), (i) => (f.answer || (f.ans && i === f.ans.length - 1 && i === f.ask) ? "found" : i < (f.ans?.length ?? 0) ? "seen" : "ghost"))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prvi veći desno", height: 310,
    lead: "Niz <code>nums1</code> je izbor brojeva iz niza <code>nums2</code>. Za svaki od njih nađi prvi veći broj koji u <code>nums2</code> stoji desno od njega. Ako takvog nema, odgovor je −1.",
    frames(input) {
      const { a, b } = input, f = [], ans = [];
      f.push({ ans: [], title: "pitanja", note: `brojeva: ${b.length}, pitanja: ${a.length}`, say: "Gornji niz određuje ko je gde. Donji samo kaže za koje brojeve se pita, a njegov redosled određuje jedino redosled odgovora." });
      a.forEach((x, k) => {
        const i = b.indexOf(x), y = nextOf(b, x), j = y < 0 ? b.length : b.indexOf(y), top = Math.max(...b.slice(i + 1), -1); ans.push(y);
        f.push({ ask: k, at: i, to: j, ok: y >= 0, ans: [...ans], title: `pitanje: ${x}`, note: y < 0 ? `desno od ${x} nema većeg` : `prvi veći je ${y}`, say: y < 0 ? `${x} ${i === b.length - 1 ? "je na samom kraju, pa desno nema ničega" : `je veći od svega što stoji desno od njega`}. Odgovor je −1.` : `Desno od ${x} se ide do prvog većeg, a to je ${y}${j === i + 1 ? ", odmah pored" : `. Preskočeno je manje: ${list(b.slice(i + 1, j))}`}. ${top > y ? `Dalje stoji i ${top}, ali traži se <b>prvi</b> veći, a ne najveći.` : ""}` });
      });
      f.push({ answer: ans, ans, title: "odgovor", note: `[${ans.join(", ")}]`, say: `Odgovori, redom kao u ${code("nums1")}: <b>[${ans.join(", ")}]</b>.` });
      return f;
    },
    draw: (f, input) => [...head(f.answer ? "gotovo" : "nums2", f.title), ...row("b", 56, "nums2", input.b, (i) => (f.at == null ? "idle" : i === f.at ? "active" : i === f.to && f.ok ? "found" : i > f.at && i < f.to ? "compare" : "dim")), note(142, f.note), ...asked(180, input, f)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>nums1 = [4, 1, 2]   nums2 = [1, 3, 4, 2]   ->  [-1, 3, -1]
nums1 = [2, 4]      nums2 = [1, 2, 3, 4]   ->  [3, -1]</pre>
        <p>Isto pitanje se u podacima kroz vreme postavlja stalno: kada je cena posle ovoga prvi put bila viša, koliko dana se čeka na topliji dan, koji je sledeći skuplji posao u redu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Oba niza imaju od 1 do 1.000 brojeva, od 0 do 10.000.</li>
        <li><b>Svi brojevi u nizu su različiti.</b> Zato broj jednoznačno određuje mesto.</li>
        <li>Svaki broj iz ${code("nums1")} postoji u ${code("nums2")}.</li></ul>
        <p>Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Prvi veći, a ne najveći</b>, i ne ni najmanji od većih.</li>
        <li><b>Samo desno.</b> Veći broj sa leve strane ne vredi.</li>
        <li><b>Mesto se gleda u nums2.</b> Raspored u ${code("nums1")} nema veze sa odgovorom.</li></ul>`],
      ["Dva pitanja u jednom", `<p>Za svaki broj treba saznati <b>gde stoji</b> i <b>šta je prvo veće posle njega</b>. Drugo rešenje ubrzava prvo pitanje, a treće i četvrto oba.</p>`],
      ["Srodni zadaci", `<p>Isti stek nalazi krajeve pravougaonika u ${problem("0084", "largest_rectangle", "zadatku 84", "stek")}, dna u koja se skuplja voda u ${problem("0042", "trapping_rain_water", "zadatku 42", "stek")}, i cifre koje treba obrisati u ${problem("0402", "remove_k_digits", "zadatku 402", "stek")}. Postoji i oblik u kom se posle poslednjeg broja nastavlja od početka, zadatak 503: tada se kroz niz prolazi dvaput.</p>`],
    ],
  };

  // ---------- 1. pravo iz teksta ----------
  const brute = {
    id: "pravo_iz_teksta", tab: "1. Pravo iz teksta", name: "Pravo iz teksta", file: "brute_force", technique: ["Brute force"], title: "Nađi broj, pa idi udesno", height: 310,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svako pitanje se <code>nums2</code> čita od početka: prvo dok se ne nađe traženi broj, a zatim dok se ne naiđe na veći.",
    pro: "Jedan izraz, bez ijedne pomoćne strukture; za desetak brojeva i najbrže", con: "Svako pitanje čita isti niz iznova",
    why: [["Prednost", "Kad su nizovi kratki, nema pripreme koja bi trebalo da se isplati."], ["Mana", "Za hiljadu pitanja nad hiljadu brojeva i do milion čitanja."]],
    frames(input) {
      const { a, b } = input, f = []; const ans = []; let count = 0;
      f.push({ ans: [], count, title: "početak", note: "još ništa nije pročitano", hl: [".map(|x| {"], say: `Pitanja se rešavaju jedno po jedno, i svako kreće od početka ${code("nums2")}.` });
      a.forEach((x, k) => {
        const i = b.indexOf(x); count += i + 1;
        f.push({ ask: k, at: i, skip: true, ans: [...ans], count, title: `pitanje: ${x}`, note: `${x} je na mestu ${i}`, hl: [".skip_while(|y| *y != x)"], say: `Traži se ${x}. ${i ? `Pre njega ${plural(i, "je", "su", "je")} ${i} ${plural(i, "broj koji ničemu ne služi", "broja koji ničemu ne služe", "brojeva koji ničemu ne služe")}` : "Stoji na samom početku"}.` });
        const y = nextOf(b, x), j = y < 0 ? b.length : b.indexOf(y); count += Math.min(j, b.length - 1) - i; ans.push(y);
        f.push({ ask: k, at: i, to: j, ok: y >= 0, ans: [...ans], count, title: `pitanje: ${x}`, note: y < 0 ? "stiglo se do kraja: −1" : `${y} > ${x}`, hl: y < 0 ? [".unwrap_or(-1)"] : [".find(|y| *y > x)"], say: y < 0 ? `Do kraja nema većeg od ${x}, pa je odgovor −1.` : `Udesno od ${x} prvi veći je ${y}. Dalje se ne čita.` });
      });
      f.push({ answer: ans, ans, count, title: "gotovo", note: `[${ans.join(", ")}]`, hl: [".collect()"], say: `Odgovor je <b>[${ans.join(", ")}]</b>, posle ${count} ${plural(count, "čitanja", "čitanja", "čitanja")} niza od ${b.length} ${plural(b.length, "broja", "broja", "brojeva")}.` });
      return f;
    },
    draw: (f, input) => [...head(`čitanja: ${f.count}`, f.title), ...row("b", 56, "nums2", input.b, (i) => (f.at == null ? "idle" : i === f.at ? "active" : i < f.at ? (f.skip ? "compare" : "dim") : f.skip ? "idle" : i === f.to && f.ok ? "found" : i < f.to ? "compare" : "dim")), note(142, f.note), ...asked(180, input, f)],
    article: [
      ["Ideja", `<p>Pitanje se prevede u kod reč po reč: preskoči sve do traženog broja, pa nađi prvi veći. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto sam broj ne smeta", `<p>${code("skip_while")} staje <b>na</b> traženom broju, pa ga i ${code("find")} vidi prvog. Broj nije veći od sebe, i zato ne može da bude pogrešno vraćen.</p>`],
      ["Najgori slučaj", `<p>Kad je ${code("nums2")} opadajući, nijedan broj nema većeg desno. Za svako pitanje se tada pročita ceo niz: hiljadu puta po hiljadu.</p>`],
      ["Šta se ponavlja", `<p>Dve stvari. Svako pitanje ponovo traži mesto broja, a hod udesno od susednih brojeva prolazi kroz iste članove. Prvo se uklanja mapom, a drugo stekom.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>, gde je m broj pitanja, a n dužina ${code("nums2")}. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li>Ceo hod je jedan lanac i ništa ne pravi u memoriji. ${code("find")} staje čim nađe.</li><li>${code("copied")} od ${code("Option<&i32>")} pravi ${code("Option<i32>")}, da bi ${code("unwrap_or(-1)")} dobio broj.</li></ul>`],
    ],
  };

  // ---------- 2. mapa mesta ----------
  const places = {
    id: "mapa_mesta", tab: "2. Mapa mesta", name: "Mapa mesta, pa udesno", file: "position_map", technique: ["Hash table"], title: "Mesto se zna odmah, a hod ostaje", height: 310,
    time: "O(m · n)", space: "O(n)",
    lead: "U jednom prolazu se zapamti na kom mestu stoji svaki broj. Pitanje zatim kreće odmah iza svog broja, i ide udesno do prvog većeg.",
    pro: "Traženje mesta više ništa ne košta, a kod ostaje jednostavan", con: "Hod udesno je i dalje dugačak kad većeg nema",
    why: [["Prednost", "U slučajnom nizu je prvi veći obično blizu, pa je hod kratak."], ["Mana", "Za opadajući niz je i dalje kvadratno."]],
    frames(input) {
      const { a, b } = input, f = [], ans = []; let count = b.length;
      f.push({ ans: [], count, title: "mapa mesta", note: b.length > 1 ? `${b[0]} → 0, ${b[1]} → 1, …` : `${b[0]} → 0`, hl: ["HashMap<i32, usize> = numbered.collect();"], say: `Jedan prolaz kroz ${code("nums2")}, i za svaki broj se zna mesto. Brojevi su različiti, pa se nijedan upis ne prepisuje.` });
      a.forEach((x, k) => {
        const i = b.indexOf(x), y = nextOf(b, x), j = y < 0 ? b.length : b.indexOf(y), n = Math.min(j, b.length - 1) - i; count += n; ans.push(y);
        f.push({ ask: k, at: i, to: j, ok: y >= 0, ans: [...ans], count, title: `pitanje: ${x}`, note: y < 0 ? "stiglo se do kraja: −1" : `${y} > ${x}`, hl: ["let after = places[x] + 1;", y < 0 ? "found.copied().unwrap_or(-1)" : ".find(|y| *y > x);"], say: `Mapa kaže da je ${x} na mestu ${i}, pa se kreće od mesta ${i + 1}. ${y < 0 ? (n ? `${plural(n, "Pročitan je", "Pročitana su", "Pročitano je")} ${n} ${plural(n, "broj", "broja", "brojeva")} do kraja, i nijedan nije veći. Odgovor je −1.` : "To je već iza kraja, pa je odgovor −1.") : `Prvi veći je ${y}, posle ${n} ${plural(n, "čitanja", "čitanja", "čitanja")}.`}` });
      });
      f.push({ answer: ans, ans, count, title: "gotovo", note: `[${ans.join(", ")}]`, hl: ["pub fn next_greater_element"], say: `Odgovor je <b>[${ans.join(", ")}]</b>, uz ${reads(count)}: ${b.length} za mapu i ${count - b.length} u hodu udesno.` });
      return f;
    },
    draw: (f, input) => [...head(`čitanja: ${f.count}`, f.title), ...row("b", 56, "nums2", input.b, (i) => (f.at == null ? (f.answer ? "idle" : "seen") : i === f.at ? "active" : i < f.at ? "dim" : i === f.to && f.ok ? "found" : i < f.to ? "compare" : "dim"), { sub: (i) => i }), note(158, f.note), ...asked(188, input, f)],
    article: [
      ["Ideja", `<p>Pitanje „gde je ovaj broj“ se postavlja mnogo puta nad istim nizom. Zato se odgovor pripremi jednom, u ${concept("hashmap", "HashMap")} od broja ka mestu.</p>`],
      ["Zašto to nije dovoljno", `<p>Hod udesno se i dalje radi za svako pitanje posebno. U opadajućem nizu 9, 8, 7, 6, … svaki od njih stigne do kraja, pa je čitanja oko n²/2. Mapa je prepolovila posao, a nije promenila njegov rast.</p>`],
      ["Kad je hod kratak", `<p>U slučajnom nizu je svaki sledeći broj sa priličnom verovatnoćom veći, pa se od većine brojeva stigne do odgovora u nekoliko koraka. Dugačko idu samo oni najveći, a njih je malo.</p>`],
      ["Samo ono što se pita", `<p>Ovo rešenje radi samo za tražene brojeve. Kad je pitanja malo, a niz dugačak, to ide u njegovu korist: stek uvek obradi ceo niz.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b> u najgorem slučaju. <b>Memorija, O(n)</b> za mapu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("zip(0..)")} svakom broju doda mesto: ${concept("zip", "zip")}. Od parova ${code("collect")} pravi mapu, a tip rezultata joj kaže koju.</li><li>${code("places[x]")} zaustavlja program ako ključa nema. Zadatak garantuje da ga ima.</li><li>Za poslednji broj je ${code("after")} jednak dužini niza. ${code("nums2[n..]")} je tada ispravan prazan ${concept("isecak", "isečak")}, a ne greška.</li></ul>`],
    ],
  };

  // ---------- 3. stek i mapa ----------
  const stackMap = {
    id: "stek", tab: "3. Monotoni stek", name: "Monotoni stek i mapa", file: "stack_map", technique: ["Monotonic stack", "Hash table"], title: "Broj čeka dok ne naiđe veći", height: 400,
    time: "O(m + n)", space: "O(n)",
    lead: "Kroz <code>nums2</code> se ide jednom. Broj koji još nije video većeg čeka na steku. Kad naiđe veći, on je odgovor za sve manje koji čekaju, i oni odlaze.",
    pro: "Jedan prolaz daje odgovor za svaki broj, i u najgorem slučaju", con: "Heširanje pri svakom upisu i svakom pitanju je najskuplji deo posla",
    why: [["Prednost", "Broj koraka ne zavisi od rasporeda. Radi i za velike ili negativne brojeve."], ["Mana", "Mapa košta više od samog steka."]],
    frames(input) {
      const { a, b } = input, f = [], wait = [], next = {}; let told = false, moves = 0;
      const snap = (o) => f.push({ wait: [...wait], next: { ...next }, moves, ans: [], ...o });
      snap({ title: "početak", note: "stek je prazan", hl: ["let mut waiting: Vec<i32> = Vec::new();"], say: `Na steku čekaju brojevi kojima se još ne zna odgovor. Odgovori se upisuju u mapu ${code("next")}, na slici ispod svakog broja.` });
      b.forEach((x, i) => {
        while (wait.length && wait.at(-1) < x) {
          const y = wait.pop(); next[y] = x; moves++;
          snap({ i, got: y, title: `stiže ${x}`, note: `${y} → ${x}`, hl: ["next.insert(top, x);", "waiting.pop();"], say: `${x} je veći od ${y} na vrhu. ${told ? `Odgovor za ${y} je ${x}, i on odlazi.` : (told = true, `Između njih nije bilo nijednog većeg od ${y}, jer bi ga on već skinuo. Zato je ${x} baš <b>prvi</b> veći, i ${y} odlazi sa steka.`)}` });
        }
        const top = wait.at(-1); wait.push(x); moves++;
        snap({ i, pushed: true, title: `stiže ${x}`, note: `${x} čeka`, hl: top == null ? ["waiting.push(x);"] : ["break; // ispod su samo još veći", "waiting.push(x);"], say: top == null ? `Na steku nema nikoga, pa ${x} staje na dno i čeka.` : `Na vrhu je ${top}, veći od ${x}. ${wait.length > 2 ? "Ispod njega su još veći, pa se dalje ne gleda. " : ""}${x} staje na vrh i čeka.` });
      });
      snap({ left: true, title: "kraj niza", note: `bez većeg: ${list(wait)}`, hl: ["// ko je ostao da čeka, nije ni upisan"], say: `Niz je pročitan. Na steku ${plural(wait.length, "je ostao", "su ostala", "je ostalo")} ${list(wait)}: ${plural(wait.length, "njemu", "njima", "njima")} veći nikad nije naišao, pa u mapi ${plural(wait.length, "nema upisa", "nemaju upis", "nemaju upis")}.` });
      const ans = answerOf(input);
      snap({ answer: ans, ans, title: "gotovo", note: `[${ans.join(", ")}]`, hl: [".map(|x| next.get(x).copied().unwrap_or(-1))"], say: `Svako pitanje je jedno čitanje mape. Odgovor je <b>[${ans.join(", ")}]</b>. Stavljanja i skidanja je bilo ${moves}, a za ${b.length} ${plural(b.length, "broj", "broja", "brojeva")} ih ne može biti više od ${2 * b.length}.` });
      return f;
    },
    draw: (f, input) => [...head(`na steku: ${f.wait.length}`, f.title), ...row("b", 50, "nums2", input.b, (i, v) => (i === f.i ? "active" : v === f.got ? "found" : f.i != null && i > f.i ? "idle" : f.wait.includes(v) ? "compare" : "dim")),
      ...row("n", 100, "next", input.b.map((x) => f.next[x]), (i, v) => (v == null ? "ghost" : input.b[i] === f.got ? "found" : "seen")),
      ...row("w", 162, "stek", f.wait, (i) => (f.left ? "compare" : f.pushed && i === f.wait.length - 1 ? "active" : "seen")), note(238, f.note), ...asked(270, input, f)],
    article: [
      ["Ideja", `<p>Pitanje se okrene. Umesto da svaki broj traži svog većeg, svaki broj po dolasku pita: <b>kome sam ja prvi veći?</b> To su brojevi koji čekaju, a manji su od njega. Tehnika se zove ${concept("monotoni-stek", "monotoni stek")}.</p>`],
      ["Zašto su na steku uvek opadajući", `<p>Broj se stavlja tek kad su svi manji od njega skinuti. Ispod njega zato ostaju samo veći. Najmanji je uvek na vrhu, pa ako ni on nije manji od novog, nije nijedan ispod, i odmah se staje.</p>`],
      ["Zašto je odgovor baš prvi veći", `<p>Neka je y na steku, a x ga skida. Da je između njih stigao neki broj veći od y, on bi y skinuo ranije. Pošto je y dočekao x, takvog nije bilo. A ko ostane na steku do kraja, većeg nema.</p>`],
      ["Zašto je ukupno O(n)", `
        <p>Petlja u petlji izgleda kvadratno, ali broji korake steka, a ne petlje:</p>
        <ul><li>svaki broj <b>uđe tačno jednom</b>, jer se stavlja kad na njega dođe red u ${code("nums2")};</li>
        <li>svaki <b>izađe najviše jednom</b>, jer se skinut broj nikad ne vraća.</li></ul>
        <p>Skidanja zato ne može da bude više nego stavljanja, i ukupno ih je najviše 2n. Unutrašnja petlja uz to po jednom broju uradi najviše jedno poređenje koje ne skida nikoga. Jedan broj može da skine sve odjednom, ali tada za one posle njega nema koga.</p>`],
      ["Složenost", `<p><b>Vreme, O(m + n)</b>: jedan prolaz i jedno čitanje mape po pitanju. <b>Memorija, O(n)</b> za stek i mapu. Najviše ih čeka kad je niz opadajući: svih n.</p>`],
      ["Detalji u Rustu", `<ul><li>Na steku su same vrednosti. Pošto su različite, mesto nije potrebno. Kad se vrednosti ponavljaju, na stek idu mesta.</li><li>${code("while let Some(&top) = waiting.last()")} spaja dva uslova: da stek nije prazan, i čitanje vrha. Vidi ${concept("while-let", "while let")}.</li><li>${code("HashMap::with_capacity")} odmah zauzme dovoljno mesta, pa mapa ne raste usput.</li></ul>`],
    ],
  };

  // ---------- 4. stek i tabela ----------
  const TP = 39, TS = 34, TX = X;
  const stackTable = {
    id: "stek_tabela", tab: "4. Stek i tabela", name: "Monotoni stek i tabela", file: "stack_table", best: true, technique: ["Monotonic stack", "Direct addressing"], title: "Broj je sam svoje mesto u tabeli", height: 400,
    time: "O(n + R)", space: "O(n + R)",
    lead: "Isti stek, a umesto mape stoji niz: odgovor za broj 5 je na mestu 5. Brojevi su najviše 10.000, pa takav niz sigurno staje. Nula u njemu znači da većeg nema.",
    pro: "Upis i pitanje su po jedan pristup nizu, bez heširanja", con: "Tabela je duga koliko najveći broj, i kad je brojeva samo nekoliko",
    why: [["Zašto je izabrano", "Na najvećem dozvoljenom ulazu, 1.000 brojeva, višestruko je brže od ostalih u tri od četiri merena rasporeda. U opadajućem malo gubi od steka sa mapom."], ["Gde nije najbolje", "Za desetak brojeva do 10.000 priprema prazne tabele traje duže od samog posla."]],
    frames(input) {
      const { a, b } = input, top = Math.max(...b), f = [], wait = [], table = Array(top + 1).fill(0), ans = [];
      const snap = (o) => f.push({ wait: [...wait], table: [...table], hot: [], ans: [...ans], ...o });
      snap({ title: "prazna tabela", note: `mesta od 0 do ${top}`, hl: ["let mut next = vec![0_u16; largest as usize + 1];"], say: `Najveći broj je ${top}, pa tabela ima ${top + 1} ${plural(top + 1, "mesto", "mesta", "mesta")}. Svuda je 0, što znači „nema većeg“. Nula ne može da bude pravi odgovor, jer nije veća ni od jednog broja.` });
      b.forEach((x, i) => {
        const off = [];
        while (wait.length && wait.at(-1) < x) { const y = wait.pop(); table[y] = x; off.push(y); }
        const under = wait.at(-1); wait.push(x);
        snap({ i, hot: off, title: `stiže ${x}`, note: off.length ? `next[${off.join("], next[")}] = ${x}` : `${x} čeka`, hl: off.length ? ["next[top as usize] = x as u16;", "waiting.push(x);"] : ["waiting.push(x);"], say: off.length ? `${x} skida ${list(off)}, i upisuje se na ${plural(off.length, "to mesto", "ta mesta", "ta mesta")} u tabeli. ${under == null ? "Stek je ostao prazan" : `Ispod je ${under}, koji je veći`}, pa sada čeka ${x}.` : under == null ? `Niko ne čeka. ${x} staje na stek.` : `Na vrhu je ${under}, veći od ${x}, pa se ne skida niko. ${x} čeka.` });
      });
      a.forEach((x, k) => { const v = table[x]; ans.push(v || -1); snap({ ask: k, hot: [x], title: `pitanje: ${x}`, note: v ? `next[${x}] = ${v}` : `next[${x}] = 0, dakle −1`, hl: ["match next[x as usize]", v ? "greater => i32::from(greater)," : "0 => -1,"], say: v ? `Na mestu ${x} piše ${v}, i to je odgovor.` : `Na mestu ${x} je ostala nula: ${x} nikad nije skinut sa steka. Odgovor je −1.` }); });
      snap({ answer: [...ans], title: "gotovo", note: `[${ans.join(", ")}]`, hl: [".collect()"], say: `Odgovor je <b>[${ans.join(", ")}]</b>. Koraci na steku su isti kao u prethodnom rešenju, samo se odgovori čuvaju na drugom mestu.` });
      return f;
    },
    draw: (f, input) => [...head(`na steku: ${f.wait.length}`, f.title), ...row("b", 46, "nums2", input.b, (i, v) => (i === f.i ? "active" : f.i != null && f.hot.includes(v) ? "found" : f.i != null && i > f.i ? "idle" : f.wait.includes(v) ? "compare" : "dim")),
      ...row("w", 100, "stek", f.wait, (i) => (f.i != null && i === f.wait.length - 1 ? "active" : "seen")),
      label("tbl", TX - 14, 180, "next", { anchor: "end" }), ...f.table.map((v, i) => mark.cell("t" + i, TX + i * TP, 158, TS, 34, v, { size: 15, sub: i, state: f.hot.includes(i) ? (f.i != null || v ? "found" : "compare") : v ? "seen" : "ghost" })),
      note(248, f.note), ...asked(276, input, f)],
    article: [
      ["Ideja", `<p>Mapa rešava opšti slučaj, u kom ključ može da bude bilo šta. Ovde su ključevi mali celi brojevi, i zadatak kaže koliko najviše mogu da budu. Tada sam broj može da bude mesto u nizu: ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto nula sme da znači „nema“", `<p>Odgovor je uvek veći od nekog broja koji je bar 0, pa je bar 1. Nula zato nikad nije pravi odgovor. Od toga ima koristi: niz popunjen nulama se dobija brže nego niz popunjen sa −1, jer za velike nizove sistem već daje memoriju sa nulama. Na kraju se nula samo prevede u −1.</p>`],
      ["Stek je ostao isti", `<p>Dokaz iz ${problem("0496", "next_greater_element_1", "prethodnog rešenja", "stek")} važi bez izmene: svaki broj uđe jednom i izađe najviše jednom, a onaj koji nekoga skida je njegov prvi veći. Promenjeno je samo gde se to zapiše.</p>`],
      ["Kada se ne isplati", `
        <p>Cela tabela mora da se pripremi pre prvog upisa. Za najveći broj 10.000 to je 20 KB, bilo da je brojeva hiljadu ili tri. Zato na nizu od deset takvih brojeva gubi; brojke su u poređenju.</p>
        <p>Kad vrednosti nisu ograničene, ili su to identifikatori od nekoliko milijardi, tabela ne dolazi u obzir. Tada mapa, ili sažimanje: ${concept("sazimanje-koordinata", "Coordinate compression")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + R)</b>, gde je R najveći broj. Pitanja je najviše n, pa su uračunata. <b>Memorija, O(n + R)</b>. U ovom zadatku je R najviše 10.000.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("u16")} ide do 65.535, a brojevi su do 10.000, pa staju. Tabela je time upola manja, i njena priprema upola kraća. Za veće vrednosti ovo mora nazad na ${code("i32")}, jer ${code("as u16")} višak bitova odbaci bez upozorenja.</li><li>${code("fold")} traži najveći broj i za prazan niz bi vratio 0: ${concept("fold", "fold")}.</li><li>Pretvaranje ${code("as usize")} je ispravno samo za brojeve od nule naviše. Negativan bi postao ogroman, i program bi stao na pristupu nizu.</li><li>${code("match")} sa ${code("0 => -1")} pokriva i sve ostale vrednosti preko imena ${code("greater")}: ${concept("match", "match")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 496, title: "Next Greater Element I", difficulty: "Lako", url: "https://leetcode.com/problems/next-greater-element-i/",
    meta: {
      date: "2026-12-30",
      card: "najblizi-dogadjaj",
      summary: "Za izabrane brojeve nađi prvi veći koji u drugom nizu stoji desno od njih.",
      topics: ["Array", "Hash table", "Stack"],
      techniques: ["Brute force", "Direct addressing", "Hash table", "Monotonic stack"],
      structures: ["HashMap", "Stack", "Vec"],
      rust: ["fold", "match", "push and pop", "Slice", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "nums1", size: 18 }, { id: "b", label: "nums2", size: 26 }],
      presets: [
        { label: "Prvi veći, a ne najveći", values: { a: "3, 1, 7, 4, 5", b: "7, 3, 5, 1, 2, 6, 4, 8" } },
        { label: "LeetCode 1", values: { a: "4, 1, 2", b: "1, 3, 4, 2" } },
        { label: "LeetCode 2", values: { a: "2, 4", b: "1, 2, 3, 4" } },
        { label: "Opadajući: niko nema većeg", values: { a: "9, 7, 5, 2", b: "9, 8, 7, 6, 5, 4, 3, 2" } },
        { label: "Jedan skida sve", values: { a: "6, 2, 9", b: "6, 5, 4, 3, 2, 9, 1" } },
        { label: "Rastući", values: { a: "5, 1, 3", b: "1, 2, 3, 4, 5" } },
        { label: "Jedan broj", values: { a: "0", b: "0" } },
      ],
      parse(v) {
        const read = (name) => {
          const t = v[name === "nums1" ? "a" : "b"].split(/[\s,]+/).filter(Boolean);
          if (!t.length || t.length > MAX) throw new Error(`${name}: za prikaz treba od 1 do ${MAX} brojeva, razdvojenih zarezom.`);
          if (t.some((x) => !/^\d+$/.test(x) || +x > TOP)) throw new Error(`${name}: za prikaz brojevi su celi, od 0 do ${TOP}.`);
          const n = t.map(Number);
          if (new Set(n).size !== n.length) throw new Error(`${name}: brojevi moraju da budu različiti.`);
          return n;
        };
        const a = read("nums1"), b = read("nums2"), lost = a.find((x) => !b.includes(x));
        if (lost != null) throw new Error(`nums1: broj ${lost} ne postoji u nums2.`);
        return { a, b };
      },
      random(rnd) {
        const mix = (items) => { for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; } return items; };
        const b = mix(Array.from({ length: TOP + 1 }, (_, i) => i)).slice(0, 1 + Math.floor(rnd() * MAX));
        return { a: mix([...b]).slice(0, 1 + Math.floor(rnd() * b.length)), b };
      },
      /** Nezavisno od scena: iz svih većih desno uzima onaj sa najmanjim mestom. */
      valid: ({ a, b }, ans) => ans.length === a.length && a.every((x, k) => {
        const where = b.map((y, j) => (y > x && j > b.indexOf(x) ? j : Infinity)), j = Math.min(...where);
        return ans[k] === (j === Infinity ? -1 : b[j]);
      }),
    },
    scenes: [task, brute, places, stackMap, stackTable],
    compare: {
      nLabel: "dužina oba niza",
      layouts: [["random", "slučajno, do 10.000"], ["down", "opadajuće"], ["up", "rastuće"], ["small", "slučajno, od 0 do n − 1"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pita se za svaki broj, slučajnim redom. U opadajućem i rastućem nizu su takođe slučajni brojevi do 10.000. Svaki poziv dobija svoj ulaz. U vreme ulazi i oslobađanje oba niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: monotoni stek i tabela",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1000, R = at("random", N), D = at("down", N), S1 = at("small", N), T = at("random", 10), mine = "stack_table";
        const kinds = { random: "slučajno do 10.000", down: "opadajuće", up: "rastuće", small: "slučajno od 0 do n − 1" }, names = { brute_force: "pravo iz teksta", position_map: "mapa mesta", stack_map: "stek i mapa" };
        const loses = Object.keys(names).flatMap((k) => Object.keys(kinds).flatMap((l) => { const w = bench[l].filter((r) => r[k] < r[mine] * 0.97); return w.length ? [`${names[k]}, ${kinds[l]}, n = ${w.map((r) => num(r.n)).join(", ")} (najviše ${num(Math.round(Math.max(...w.map((r) => r[mine] / r[k])) * 10) / 10)} puta brže)`] : []; }));
        return `<p>Jedan prolaz i po jedan pristup nizu za svaki upis i svako pitanje. Za ${num(N)} slučajnih brojeva do 10.000 mu treba ${t(R[mine])}, a za ${num(N)} brojeva od 0 do 999, gde je i tabela mala, ${t(S1[mine])}.</p>
        <ul><li><b>Zašto ne pravo iz teksta:</b> za ${num(N)} slučajnih brojeva traje ${t(R.brute_force)}, a za opadajuće ${t(D.brute_force)}.</li>
        <li><b>Zašto ne mapa mesta:</b> na slučajnom nizu od ${num(N)} brojeva je ${x(R.position_map, R[mine])} puta sporija, a na opadajućem, gde uvek hoda do kraja, ${x(D.position_map, D[mine])} puta.</li>
        <li><b>Zašto ne stek i mapa:</b> isti stek, a ${x(R.stack_map, R[mine])} puta sporije za ${num(N)} slučajnih brojeva. Razlika je heširanje.</li>
        <li><b>Uređeni parovi umesto mape</b>, uz traženje polovljenjem: ${t(R.sorted_pairs)} za ${num(N)} slučajnih brojeva, prema ${t(R.stack_map)} sa mapom.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Za 10 slučajnih brojeva je ${t(T[mine])} prema ${t(T.brute_force)} kod prvog rešenja, jer se priprema tabela od deset hiljada mesta. U opadajućem nizu niko ne biva skinut, pa je mapa prazna, a čitanje prazne mape ne računa ni heš.</li></ul>
        <p>Izbor se oslanja na granicu od 10.000 iz zadatka. Bez nje bi izabrano bilo treće rešenje.</p>`;
      },
      article: [
        ["Šta koje rešenje uklanja", `
          <table><thead><tr><th>rešenje</th><th>gde broj stoji</th><th>prvi veći</th><th>najteži ulaz</th></tr></thead><tbody>
          <tr><td>pravo iz teksta</td><td>čita od početka</td><td>hod udesno</td><td>opadajući niz</td></tr>
          <tr><td>mapa mesta</td><td>mapa</td><td>hod udesno</td><td>opadajući niz</td></tr>
          <tr><td>stek i mapa</td><td>ne treba</td><td>jedan prolaz za sve</td><td>slučajan niz, jer je u mapi najviše upisa</td></tr>
          <tr><td>stek i tabela</td><td>ne treba</td><td>jedan prolaz za sve</td><td>malo brojeva, a velike vrednosti</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Desetak brojeva:</b> pravo iz teksta.</li>
          <li><b>Zapisi iz dnevnika ili tabele:</b> odgovor treba za svaki zapis, a ne za izabrane vrednosti. Tada na steku stoje mesta, odgovor se upisuje u niz iste dužine, i ne treba ni mapa ni tabela.</li>
          <li><b>Pitanje za samo nekoliko brojeva u dugačkom nizu:</b> hod udesno od poznatog mesta, bez steka.</li></ul>`],
        ["Kako se menja za srodna pitanja", `
          <ul><li><b>Prvi manji</b> umesto prvog većeg: obrnuto poređenje. Vidi ${concept("najblizi-manji", "Nearest smaller element")}.</li>
          <li><b>Levo</b> umesto desno: odgovor je broj koji ostane na vrhu posle skidanja, u trenutku stavljanja.</li>
          <li><b>Koliko daleko</b> umesto koji: na steku mesta, a odgovor je razlika mesta.</li>
          <li><b>Kružni niz:</b> isti stek, a niz se prođe dvaput.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek zdesna nalevo.</b> Svaki broj skine manje od sebe, a ono što ostane na vrhu je njegov odgovor. Isti broj koraka i ista mapa.</li>
          <li><b>Skokovi umesto steka.</b> Zdesna nalevo, preko već poznatih odgovora: ako sused nije veći, pogledaj njegovog prvog većeg. Isto O(n), a stek je sakriven u nizu odgovora.</li>
          <li><b>Uređeni parovi</b> umesto mape. Mereno, i navedeno gore. O(n log n), ali radi za brojeve bilo koje veličine.</li></ul>`],
      ],
    },
  });
})();
