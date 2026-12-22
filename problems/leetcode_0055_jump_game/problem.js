// Jump Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 48, GAP = 20;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (a) => a.join(", ");

  // ---------- zajedničko ----------
  /** Nezavisno od scena: skup dostižnih mesta se širi dok ima novih. */
  const reachable = (nums) => {
    const ok = nums.map((_, i) => i === 0);
    for (let more = true; more;) { more = false; ok.forEach((x, i) => { if (x) for (let k = 1; k <= nums[i] && i + k < nums.length; k++) if (!ok[i + k]) { ok[i + k] = true; more = true; } }); }
    return ok;
  };
  /** Jedan put do kraja, od kraja unazad: uvek najraniji prethodnik. Pretpostavlja da put postoji. */
  const pathOf = (nums) => { const ok = reachable(nums), p = [nums.length - 1]; while (p[0] > 0) p.unshift(nums.findIndex((v, i) => ok[i] && i + v >= p[0])); return p; };
  const ROW = 104;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state) => nums.map((v, i) => mark.cell("c" + i, left(i, nums.length), ROW, S, S, v, { sub: i, size: 20, state: state(i) }));
  const hop = (a, b, n, state = "found") => mark.arc(`a${a}-${b}`, mid(a, n), mid(b, n), ROW - 6, { state });
  const hops = (path, n, state) => path.slice(1).map((b, k) => hop(path[k], b, n, state));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  const reachOf = (nums, i) => Math.min(nums.length - 1, i + nums[i]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 220,
    lead: "Broj na svakom mestu kaže koliko <b>najviše</b> mesta udesno može da se skoči sa njega. Može li se od prvog mesta stići do poslednjeg?",
    frames({ nums }) {
      const n = nums.length, ok = reachable(nums), ans = ok.at(-1), f = [];
      f.push({ path: [0], say: n === 1 ? "Niz ima samo jedno mesto. Na cilju smo od početka." : `Kreće se sa mesta 0, a cilj je mesto ${n - 1}.` });
      if (n > 1) f.push({ path: [0], from: 0, reach: reachOf(nums, 0), say: nums[0] ? `Na mestu 0 je ${nums[0]}. ${nums[0] > 1 ? `Sme da se skoči za bilo koliko od 1 do ${nums[0]}, a ne samo za ${nums[0]}.` : "Sme da se skoči samo na sledeće mesto."}` : "Na mestu 0 je nula, pa sa njega nema skokova." });
      const zero = nums.findIndex((v, i) => !v && i < n - 1);
      if (zero > 0) f.push({ path: [zero], bad: true, say: `Na mestu ${zero} je nula: ko tamo stane, ne može dalje. Pitanje je da li se nula može <b>preskočiti</b>. Sve dok nula nema, do kraja se uvek stiže.` });
      if (ans) f.push({ path: pathOf(nums), done: true, answer: true, text: "true", say: `Može, na primer preko mesta ${list(pathOf(nums))}. Vraća se samo ${code("true")}, a ne put ni broj skokova.` });
      else f.push({ path: ok.flatMap((x, i) => (x ? [i] : [])), stuck: true, done: true, answer: false, text: "false", say: `Ne može. Dostižna su samo obojena mesta, od 0 do ${ok.lastIndexOf(true)}, i sa njih nijedan skok ne vodi dalje. Vraća se ${code("false")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(`mesta: ${n}`), ...(f.reach ? Array.from({ length: f.reach }, (_, k) => hop(0, k + 1, n, "active")) : f.done && !f.stuck ? hops(f.path, n) : []), ...row(nums, (i) => (f.path.includes(i) ? (f.bad || f.stuck ? "compare" : f.done ? "found" : "active") : f.reach && i <= f.reach ? "seen" : "idle")), ...formula(204, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Igra se na traci sa poljima. Broj na polju je najduži dozvoljen skok sa njega, uvek udesno. Sme da se skoči i kraće. Nula znači da se sa tog polja ne može nikud.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Mesta ima od 1 do 10.000.</b> Sa jednim mestom je odgovor uvek ${code("true")}, i kad je na njemu nula.</li>
        <li><b>Skokovi su od 0 do 100.000.</b> Skok sme da bude mnogo duži od niza.</li></ul>`],
      ["Veza sa zadatkom 45", `
        <p>Traka i pravila su ista kao u zadatku <a href="../leetcode_0045_jump_game_2/index.html">Jump Game II</a>. Tamo put sigurno postoji, a traži se najmanji broj skokova. Ovde se pita samo da li put postoji, pa je dovoljno i manje znanja.</p>`],
      ["Važna osobina skokova", `
        <p>Dozvoljen je i svaki kraći skok. Zato, ako se stiže do nekog mesta, stiže se i do <b>svih pre njega</b>. Dostižna mesta su uvek neprekidan deo od početka trake, bez rupa. Ceo odgovor je tada u jednom broju: dokle taj deo ide.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Uvek najduži skok.</b> Može da odvede na nulu, iako bi kraći skok uspeo.</li>
        <li><b>Nula odmah znači neuspeh.</b> Nula se može preskočiti, a na poslednjem mestu uopšte ne smeta.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOWN = 30;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj svaki skok sa svakog mesta", height: 220,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Do kraja se stiže sa nekog mesta ako se stiže bar sa jednog od onih na koja se sa njega može skočiti. To je isto pitanje, samo za kraći niz.",
    pro: "Prati tekst zadatka, i staje čim nađe prvi put", con: "Kad puta nema, isproba sve, i ista mesta ispituje bezbroj puta",
    why: [["Prednost", "Jasna osnova od koje polaze i brža rešenja."], ["Mana", "Nula pred krajem dugog niza je dovoljna da nikad ne završi."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, events = []; let calls = 0;
      const walk = (path) => {
        calls++; const at = path.at(-1);
        if (at >= last) { events.push({ path: [...path.slice(0, -1), last], end: true, calls, over: at > last ? at : null }); return true; }
        for (let k = 1; k <= nums[at]; k++) if (walk([...path, at + k])) return true;
        events.push({ path, dead: true, calls, zero: !nums[at] }); return false;
      };
      const ans = walk([0]), f = [{ path: [0], calls: 1, hl: ["fn reaches(nums: &[i32], from: usize) -> bool {"], say: "Funkcija dobija mesto, a vraća da li se sa njega može stići do kraja. Za mesto 0 to je odgovor." }];
      const shown = events.length > SHOWN + 6 ? [...events.slice(0, SHOWN), { skip: events.length - SHOWN - 1 }, events.at(-1)] : events, seen = new Set;
      shown.forEach((e, q) => {
        if (e.skip) { f.push({ path: [0], calls, hl: ["(1..=nums[from] as usize).any(|jump| reaches(nums, from + jump))"], say: `Dalje se sve odvija isto. Preskočeno je još ${e.skip} ovakvih koraka. Ista mesta se ispituju iznova na svakom putu, i baš zato je ovaj postupak spor.` }); return; }
        const at = e.path.at(-1), final = q === shown.length - 1, again = seen.has(at); seen.add(at);
        if (e.end) f.push({ ...e, done: true, answer: true, text: "true", hl: ["return true;"], say: at === 0 ? "Početak je ujedno i poslednje mesto, pa je odgovor odmah <code>true</code>." : `Put ${list(e.path)} stiže do cilja. ${code("any")} staje čim jedan skok uspe, pa se ${code("true")} odmah vraća do početka. Funkcija je pozvana ${calls} ${plural(calls, "put", "puta", "puta")}.` });
        else f.push({ ...e, ...(final ? { done: true, answer: false, text: "false" } : {}), hl: ["(1..=nums[from] as usize).any(|jump| reaches(nums, from + jump))"], say: final ? `Nijedan skok sa mesta 0 ne vodi do kraja, pa je odgovor ${code("false")}. Funkcija je pozvana ${calls} ${plural(calls, "put", "puta", "puta")}, a mesta ima samo ${n}.` : again ? `Opet mesto ${at}, sada drugim putem. Odgovor je isti, ${code("false")}, ali se računao iznova.` : e.zero ? `Na mestu ${at} je nula. Opseg skokova je prazan, pa ${code("any")} nema šta da isproba i vraća ${code("false")}.` : `Isprobani su svi skokovi sa mesta ${at}, i nijedan ne vodi do kraja. Vraća se korak nazad.` });
      });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, at = f.path.at(-1), good = f.done && f.answer;
      return [counter(`poziva: ${f.calls}`), ...hops(f.path, n, good ? "found" : f.dead ? "compare" : "active"), ...row(nums, (i) => (i === at ? (good ? "found" : f.dead ? "compare" : "active") : f.path.includes(i) ? (good ? "found" : "seen") : "idle")), ...formula(204, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ako sa mesta može da se skoči na tri druga, dovoljno je da jedno od ta tri vodi do kraja. Za svako se postavi isto pitanje. To je <a href="../../concepts/rekurzija.html">rekurzija</a>, a zaustavljaju je dolazak na kraj i nula.</p>`],
      ["Zašto vreme toliko zavisi od ulaza", `
        <p>Dok put postoji, prvi pokušaj ga često i nađe. Kad puta nema, mora da se proveri svaki mogući niz skokova. Ovo rešenje je zato nekad vrlo brzo, a nekad neupotrebljivo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Kad su skokovi dugi a kraj nedostižan, svako mesto između može da se poseti ili preskoči. Svako novo mesto skoro udvostruči broj puteva.</p>
        <p><b>Memorija, O(n).</b> Toliko poziva može da bude otvoreno istovremeno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/any-i-all.html"><code>any</code></a> vraća ${code("true")} čim funkcija prvi put vrati ${code("true")}, i ostale ne ispituje. Za prazan opseg vraća ${code("false")}.</li>
        <li>Uslov <code>from + 1 &gt;= nums.len()</code> pokriva i poslednje mesto i skok koji ga preleti, pa se iz niza nikad ne čita van granica.</li></ul>`],
      ["Gde je višak posla", `
        <p>Za mesto od kog se ne može dalje odgovor je uvek isti, bez obzira na to kako se do njega došlo. Pitanja ima samo n. Ako se odgovori zapišu, nema ponavljanja.</p>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela dostižnih", file: "reach_table", title: "Do kojih se mesta može stići?", height: 280,
    time: "O(n²)", space: "O(n)",
    lead: "Za svako mesto se pamti da li je dostižno. Mesta se obrađuju sleva, i svako dostižno označi sva do kojih se sa njega može skočiti.",
    pro: "Radi i kad dozvoljeni skokovi nisu neprekidan opseg", con: "Ista polja se označavaju mnogo puta",
    why: [["Prednost", "Na kraju se zna odgovor za svako mesto, a ne samo za poslednje."], ["Mana", "Skoro svi upisi ponavljaju ono što već piše."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, can = nums.map((_, i) => i === 0), f = []; let writes = 0;
      const snap = (o) => f.push({ can: [...can], writes, ...o });
      snap({ hl: ["can[0] = true"], say: "Na početku je dostižno samo mesto 0, jer se od njega kreće." });
      for (let i = 0; i < last; i++) {
        if (!can[i]) { snap({ i, skip: true, hl: ["continue;"], say: `Do mesta ${i} se ne stiže, pa ni skok sa njega nije moguć. Broj ${nums[i]} na njemu ništa ne znači.` }); continue; }
        const r = reachOf(nums, i), fresh = []; for (let j = i; j <= r; j++) { writes++; if (!can[j]) fresh.push(j); can[j] = true; }
        snap({ i, r, fresh, hl: ["can[from..=reach].fill(true)"], say: !nums[i] ? `Mesto ${i} je dostižno, ali je na njemu nula, pa se ništa novo ne označava.` : `Sa mesta ${i} se stiže do mesta ${r}. ${fresh.length ? `${fresh.length === 1 ? `Novo dostižno je ${fresh[0]}` : `Nova dostižna su ${list(fresh)}`}.` : "Sva ta mesta su već bila označena."}` });
      }
      snap({ done: true, answer: can[last], text: String(can[last]), hl: ["    can[last]"], say: can[last] ? `Poslednje polje je označeno, pa je odgovor ${code("true")}. Za ${n} ${plural(n, "mesto", "mesta", "mesta")} je bilo ${writes} ${plural(writes, "upis", "upisa", "upisa")}.` : `Poslednje polje nije označeno, pa je odgovor ${code("false")}. Primeti da su označena polja jedno do drugog, bez rupa.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`upisa: ${f.writes}`)];
      if (f.r != null) for (let j = f.i + 1; j <= f.r; j++) m.push(hop(f.i, j, n, f.fresh.includes(j) ? "found" : "seen"));
      m.push(...row(nums, (i) => (i === f.i ? (f.skip ? "compare" : "active") : f.i != null && i < f.i ? "seen" : "idle")), label("lt", 196, "can: da li se stiže do tog mesta"));
      f.can.forEach((v, j) => m.push(mark.cell("t" + j, left(j, n), 208, S, 40, v ? "da" : "", { size: 17, state: f.done && j === n - 1 ? (v ? "found" : "compare") : f.fresh?.includes(j) ? "found" : v ? "seen" : "ghost" })));
      return [...m, ...formula(272, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a> sa najjednostavnijom mogućom tabelom: za svako mesto samo da ili ne. Pošto se skače samo udesno, kad petlja stigne do mesta, sva sa kojih se na njega moglo doći su već obrađena. Njegov odgovor je tada konačan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako mesto označava onoliko polja koliko je dug skok, a skok sme da bude duži od niza. Za 10.000 mesta to je do pedeset miliona upisa.</p>
        <p><b>Memorija, O(n).</b> Jedan bajt po mestu.</p>`],
      ["Detalji u Rustu", `
        <p><code>can[from..=reach].fill(true)</code> popuni ceo deo tabele jednom naredbom. Prevodilac je za bajtove zameni brzim kopiranjem u blokovima, pa duži skok ne košta mnogo više od kratkog. Složenost ostaje ista.</p>`],
      ["Šta se vidi u tabeli", `
        <p>Pogledaj donji red u bilo kom trenutku: prvo idu sva polja sa „da“, pa sva prazna. Nikad nema rupe. Tabela od n polja čuva dakle samo <b>jedan</b> podatak: gde se „da“ završava. To koristi poslednje rešenje.</p>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const back = {
    id: "od_kraja", tab: "3. Od kraja", name: "Od kraja unazad", file: "backwards", title: "Koliko je daleko najbliže dobro mesto?", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Dobro mesto je ono sa kog se stiže do kraja. Ide se zdesna i pamti samo koliko je daleko najbliže dobro. Ko do njega dobaci, i sam je dobar.",
    pro: "Jedno poređenje po mestu, bez ijednog izlaza iz petlje", con: "Uvek pročita ceo niz, i kad se odgovor vidi sa prvog mesta",
    why: [["Prednost", "Kad mora da se pročita ceo niz, brže je od prolaza sleva."], ["Mana", "Dug skok na početku mu ništa ne znači."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, f = [], good = [last]; let need = 1, told = 0;
      f.push({ goal: last, good: [...good], need, hl: ["let mut need = 1"], say: n === 1 ? "Jedino mesto je i početak i cilj, pa je dobro." : `Dobro je za sada samo poslednje mesto, ${last}. Sa prvog levo od njega treba skok dužine 1.` });
      for (let i = last - 1; i >= 0; i--) {
        const ok = nums[i] >= need, goal = good[0], used = need; if (ok) { good.unshift(i); need = 1; } else need++;
        f.push({ i, goal, ok, need: used, next: need, good: [...good], text: `${nums[i]} ${ok ? "≥" : "<"} ${used}`, hl: ["need = if jump >= need { 1 } else { need + 1 }"],
          say: ok ? `Sa mesta ${i} treba skok dužine ${used} do mesta ${goal}, a dozvoljeno je ${nums[i]}. Mesto ${i} je dobro.${told++ ? "" : " Ono je bliže svima levo od sebe, pa mesta iza njega više nisu važna: ko bi dobacio do njih, dobacio bi i do njega."}` : `Sa mesta ${i} treba skok dužine ${used}, a dozvoljeno je ${nums[i]}. Ne dobacuje, pa sa sledećeg levo treba ${need}.` });
      }
      const ans = need === 1;
      f.push({ goal: good[0], good, need, done: true, answer: ans, text: `need = ${need}  →  ${ans}`, hl: ["    need == 1"], say: ans ? `Poslednje obrađeno mesto je 0. Pošto je ${code("need")} jednako 1, ono je dobro, i odgovor je ${code("true")}.` : `Mesto 0 nije dobro: najbliže dobro je ${good[0]}, a do njega se ne dobacuje. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`need: ${f.need}`)];
      if (f.done && f.answer) m.push(...hops(f.good, n));
      else if (f.i != null) m.push(hop(f.i, f.goal, n, f.ok ? "found" : "compare"));
      m.push(...row(nums, (i) => (f.good.includes(i) ? (i === f.i ? "active" : "found") : i === f.i ? "compare" : i > (f.i ?? (f.done ? -1 : n)) ? "dim" : "idle")));
      if (!f.done) m.push(below("goal", f.goal, n, 176, "found", "najbliže dobro"));
      return [...m, ...formula(258, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pita se obrnuto: sa kojih mesta se stiže do kraja? Poslednje je sigurno dobro. Za svako levo od njega je dovoljno proveriti da li dobacuje do <b>najbližeg</b> dobrog mesta.</p>`],
      ["Zašto je dovoljno najbliže", `
        <p>Skok sme da bude i kraći. Ko dobaci do nekog daljeg dobrog mesta, može da stane i na najbližem. Zato se o svim daljim ne mora pamtiti ništa. To je <a href="../../concepts/pohlepni-izbor.html">pohlepni izbor</a> koji nikad ne greši.</p>`],
      ["Zašto se pamti razdaljina, a ne mesto", `
        <p>Češći zapis pamti mesto najbližeg dobrog i pita <code>i + jump &gt;= goal</code>. Isti postupak. Sa razdaljinom nije potreban redni broj, pa je petlja kraća.</p>
        <p>Postoji i razlika u brzini. Kad se pamti mesto, prevodilac je u probnom merenju napravio grananje, pa je na izmešanim ulazima zapis bio preko dva puta sporiji. Razdaljina se u svakom krugu menja, pa se prevodi bez grananja, i vreme ne zavisi od brojeva. O tome govori stranica <a href="../../concepts/pretraga-bez-grananja.html">Pretraga bez grananja</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Uvek tačno n − 1 krugova. Ranog izlaza nema: dok se ne stigne do mesta 0, odgovor se ne zna.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums[..last].iter().rev()</code> izostavlja poslednje mesto, jer je ono već dobro, i čita ostala zdesna.</li>
        <li><code>if</code> je u Rustu izraz, pa može da stoji sa desne strane dodele.</li></ul>`],
    ],
  };

  // ---------- 4. najdalje ----------
  const far = {
    id: "najdalje", tab: "4. Najdalje mesto", name: "Najdalje mesto", file: "farthest", best: true, technique: ["Greedy"], title: "Pamti samo dokle se može stići", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Dostižna mesta su uvek neprekidan deo od početka. Dovoljno je pamtiti gde se završava. Svako dostižno mesto taj kraj može da pomeri.",
    pro: "Staje čim se cilj vidi, ili čim se zapne", con: "Kad su svi skokovi kratki, mora da pročita skoro ceo niz",
    why: [["Zašto je izabrano", "Najbolja složenost, i jedino ne čita više nego što mora."], ["Ključ", "Ne bira se gde skočiti, nego se prati dokle se može."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, f = []; let far = 0, up1 = 0;
      f.push({ far, hl: ["let mut farthest = 0"], say: "Na početku je dostižno samo mesto 0, pa je i najdalje mesto 0." });
      for (let i = 0; i < n; i++) {
        if (i > far) { f.push({ i, far, stuck: true, done: true, answer: false, text: `${i} > ${far}  →  false`, hl: ["return false;"], say: `Mesto ${i} je iza najdaljeg dostižnog, ${far}. Sva dostižna mesta su pregledana i nijedno ne vodi dalje, pa je odgovor ${code("false")}. Ostatak niza se ne čita.` }); return f; }
        const to = i + nums[i], old = far; far = Math.max(far, to);
        if (far >= last) { f.push({ i, far, hop: to >= last, done: true, answer: true, text: n === 1 ? "true" : `${i} + ${nums[i]} = ${to} ≥ ${last}  →  true`, hl: ["if farthest >= last {"], say: n === 1 ? "Mesto 0 je i poslednje, pa je odgovor <code>true</code>." : `Sa mesta ${i} se stiže do ${to}, a cilj je ${last}. Odgovor je ${code("true")}.${last - i > 1 ? ` Mesta posle ${i} nisu ni pročitana.` : ""}` }); return f; }
        f.push({ i, far, up: far > old, hop: to > i, text: `max(${old}, ${i} + ${nums[i]}) = ${far}`, hl: ["farthest = farthest.max(i + jump as usize)"], say: !nums[i] ? `Na mestu ${i} je nula. Sa njega se ne može dalje, ali to ne smeta dok je ${far > i ? `najdalje mesto ${far} iza njega` : "nešto drugo pomerilo kraj"}.${far === i ? " Ovde nije: kraj je baš ovde." : ""}` : far > old ? `Sa mesta ${i} se stiže do ${to}, dalje nego do sada. Dostižna su sva mesta do ${far}${up1++ ? "" : ", jer sme da se skoči i kraće"}.` : `Sa mesta ${i} se stiže do ${to}. Nije dalje od ${old}, pa se ništa ne menja.` });
      }
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, end = Math.min(f.far, n - 1), m = [counter(`farthest: ${f.far}`)];
      if (f.hop) m.push(hop(f.i, reachOf(nums, f.i), n, f.up || f.done ? "found" : "compare"));
      m.push(...row(nums, (i) => (f.stuck ? (i <= end ? "seen" : i === f.i ? "compare" : "dim") : f.done && i === n - 1 ? "found" : i === f.i ? "active" : i <= end ? (f.i != null && i < f.i ? "dim" : "seen") : "idle")));
      m.push(mark.link("span", left(0, n), 188, left(end, n) + S, 188, { state: f.stuck ? "compare" : "found" }), label("ls", 210, `dostižno: ${end ? `mesta 0 do ${end}` : "samo mesto 0"}`, left(0, n)));
      return [...m, ...formula(268, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pošto sme da se skoči i kraće, sa mesta i se stiže do svih mesta od i do <code>i + nums[i]</code>. Dostižna mesta su zato uvek jedan neprekidan deo od početka. Umesto tabele se pamti samo njegov kraj, <code>farthest</code>.</p>
        <pre>mesto      0  1  2  3  4  5  6
skok       2  0  3  1  1  0  4
farthest   2  2  5  5  5  5      mesto 6 je iza 5, dakle false</pre>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: pre obrade mesta i, dostižna su tačno mesta od 0 do <code>farthest</code>, računajući skokove sa mesta pre i. Na početku je to samo mesto 0.</p>
        <p>Ako je i u tom delu, sa njega se stiže do <code>i + nums[i]</code>, i kraj se po potrebi pomeri. Ako nije, onda su <b>sva</b> dostižna mesta već pregledana, i nijedno nije vodilo dalje. Tada ni kasnija ne mogu da pomognu, jer se do njih ne stiže.</p>`],
      ["Zašto se ne bira skok", `
        <p>Postupak se zove <a href="../../concepts/pohlepni-izbor.html">pohlepni</a>, ali se ne skače nikuda. Prolazi se kroz sva dostižna mesta i pamti najbolje. Zato ne može da se pogreši kao sa pravilom „uvek skoči najdalje“, koje u početnom primeru stane na nuli.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše jedan prolaz. Uz dug skok ili neprelaznu nulu blizu početka, pročita se samo nekoliko brojeva, bez obzira na dužinu niza.</p>
        <p><b>Memorija, O(1).</b> Jedan broj.</p>`],
      ["Zamke", `
        <ul><li><b>Provera mora da bude pre pomeranja kraja.</b> Inače bi i mesto do kog se ne stiže pomerilo kraj.</li>
        <li><b>Poredi se sa poslednjim mestom, n − 1,</b> a ne sa dužinom niza. Na poslednje mesto treba stati, a ne preći ga.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>jump as usize</code> je bezbedno, jer skokovi nisu negativni. Zbir je najviše 110.000.</li>
        <li><code>break</code> pa <code>true</code> na kraju: petlja se završava samo kad je cilj dohvatljiv. Na poslednjem mestu se sigurno izađe, ili zbog prve ili zbog druge provere.</li></ul>`],
      ["Od ovoga do zadatka 45", `
        <p>Da bi se prebrojali i skokovi, uz najdalje mesto se pamti i gde se završava sadašnji skok. To je rešenje <a href="../leetcode_0045_jump_game_2/index.html#slojevi">Slojevi</a> iz zadatka Jump Game II.</p>`],
    ],
  };

  LC.start({
    number: 55, title: "Jump Game", difficulty: "Srednje", url: "https://leetcode.com/problems/jump-game/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: dostižnost skokovima se ne sreće u tom obliku",
      summary: "Može li se skokovima stići do poslednjeg mesta u nizu?",
      topics: ["Array"],
      techniques: ["Brute force", "Recursion", "Dynamic programming", "Greedy"],
      structures: ["Vec"],
      rust: ["any and all", "enumerate", "rev", "Slice"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Najduži skok vodi na nulu", values: { nums: "3, 1, 2, 0, 3, 0, 0, 1" } },
        { label: "LeetCode 1: može", values: { nums: "2, 3, 1, 1, 4" } },
        { label: "LeetCode 2: ne može", values: { nums: "3, 2, 1, 0, 4" } },
        { label: "Zapne tek pred krajem", values: { nums: "2, 3, 2, 3, 2, 1, 0, 5" } },
        { label: "Jedan skok do kraja", values: { nums: "9, 0, 0, 0, 0, 0" } },
        { label: "Samo jedno mesto", values: { nums: "0" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 mesta.");
        if (nums.some((x) => x > 999)) throw new Error("nums: za prikaz skok sme da bude najviše 999.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), top = 1 + Math.floor(rnd() * 5);
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ nums }, ans) => ans === reachable(nums).at(-1),
    },
    scenes: [task, brute, table, back, far],
    compare: {
      nLabel: "broj mesta",
      layouts: [["short", "skokovi od 1 do 5"], ["mixed", "nule i poneki dug skok"], ["long", "skokovi od 1 do 1.000"], ["wall", "kraj je nedostižan"]],
      race: [10, 20],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 20 mesta, jer kad puta nema, svako novo mesto skoro udvostruči vreme.",
      verdictTitle: "Izabrano: najdalje mesto",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const s = at("short", 10000), l = at("long", 1000), b = at("wall", 20), all = Object.values(bench).flat(), worst = Math.max(...all.map((r) => r.farthest / r.backwards));
        return `<p>Linearno je, pamti jedan broj, i staje čim se zna odgovor. Za 1.000 mesta sa dugim skokovima traje ${x(l.farthest)} ns. Kad su skokovi kratki pa mora da pročita sve, za 10.000 mesta, najviše što zadatak dozvoljava, traje ${us(s.farthest)} µs.</p>
        <ul><li><b>Zašto ne od kraja:</b> ista složenost i memorija, ali uvek pročita ceo niz. Na 1.000 mesta sa dugim skokovima je zato ${x(l.backwards / l.farthest)} puta sporije. Zadatak dozvoljava skokove do 100.000, pa je rani izlaz čest.</li>
        <li><b>Gde izabrano gubi:</b> kad ranog izlaza nema. Tada je prolaz od kraja brži, najviše ${x(worst)} puta, jer u svakom krugu ima jednu proveru umesto tri. Za 10.000 mesta je to ${us(s.backwards)} prema ${us(s.farthest)} µs. Ako znaš da su skokovi kratki, uzmi njega.</li>
        <li><b>Zašto ne tabela:</b> O(n²) u najgorem slučaju i n bajtova memorije. Za 10.000 mesta sa kratkim skokovima je ${x(s.reach_table / s.farthest)} puta sporija.</li>
        <li><b>Zašto ne gruba sila:</b> kad je kraj nedostižan, već za 20 mesta traje ${us(b.brute_force)} µs, prema ${x(b.farthest)} ns.</li></ul>`;
      },
      article: [
        ["Od puta do jednog broja", `
          <p>Svako sledeće rešenje odbacuje nešto što za odgovor nije potrebno.</p>
          <ul><li><b>Gruba sila</b> pamti ceo put do sadašnjeg mesta.</li>
          <li><b>Tabela</b> zaboravi put, i za svako mesto pamti samo da ili ne.</li>
          <li><b>Od kraja</b> i <b>najdalje mesto</b> zaborave i tabelu, i pamte samo jednu granicu.</li></ul>
          <p>Poslednji korak je moguć zato što dozvoljeni skokovi nemaju rupe. Da je skok morao da bude <b>tačno</b> zadate dužine, dostižna mesta bi bila razbacana i tabela bi ostala najbolje rešenje.</p>`],
        ["Sleva ili zdesna", `
          <p>Dva linearna rešenja su slika u ogledalu. Jedno prati dokle se stiže od početka, a drugo odakle se stiže do kraja. Razlika je u tome što prvo na pola puta može da zna odgovor, i to oba: i „može“ i „ne može“. Drugo ne može da zna ništa dok ne stigne do početka.</p>
          <p>Za to znanje prvo plaća dve provere po mestu. Na grafikonu se to vidi kao stalan razmak u rasporedima u kojima se čita ceo niz.</p>`],
        ["Kako čitati raspored sa dugim skokovima", `
          <p>Izaberi „skokovi od 1 do 1.000“. Linija izabranog rešenja je prvo skoro ravna, jer već prvih nekoliko skokova prelazi ceo niz. Kad mesta bude mnogo više od najdužeg skoka, do kraja više ne dobacuje niko sa početka, i linija krene naviše.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> To je tabela, popunjena drugim redom.</li>
          <li><b>Pretraga u širinu ili dubinu.</b> Mesta su čvorovi, a skokovi veze. Opštije, ali ovde nepotrebno; prikazana je uz <a href="../leetcode_0045_jump_game_2/index.html#red">Jump Game II</a>.</li>
          <li><b>Provera svake nule posebno.</b> Za svaku nulu se pogleda da li je neko mesto levo od nje preskače. To je isti uslov kao <code>farthest</code>, samo proveren samo kod nula.</li>
          <li><b>„Gorivo“.</b> Pamti se koliko koraka još može da se napravi: u svakom koraku se troši jedan, a dopunjava do broja na tom mestu. To je <code>farthest − i</code>, dakle isto rešenje.</li></ul>`],
      ],
    },
  });
})();
