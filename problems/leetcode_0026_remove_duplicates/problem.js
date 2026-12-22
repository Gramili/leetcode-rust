// Remove Duplicates from Sorted Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const arr = (a) => code(`[${a.join(", ")}]`);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const unique = (nums) => [...new Set(nums)];

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  /** Polja vezana za mesto u nizu: upis menja broj u polju, a polje stoji. */
  const slots = (a, y, state, key = "p") => a.map((v, i) => mark.cell(key + i, left(i, a.length), y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state, down: true });
  const below = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state });
  const result = (nums) => ({ k: unique(nums).length, nums: unique(nums) });
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Niz <code>nums</code> je već sortiran. U <b>istom nizu</b> ostavi svaku vrednost samo jednom, na prvih <code>k</code> mesta, i vrati <code>k</code>.",
    frames({ nums }) {
      const u = unique(nums), n = nums.length, rest = n - u.length, f = [];
      f.push({ nums, say: `Niz od ${numbers(n)}, poređan od najmanjeg ka najvećem. Pošto je sortiran, jednake vrednosti stoje jedna do druge, u grupama.` });
      const dup = nums.findIndex((x, i) => i && x === nums[i - 1]);
      if (dup > 0) f.push({ nums, hit: nums.map((x, i) => (x === nums[dup] ? i : -1)).filter((i) => i >= 0), say: `Vrednost ${nums[dup]} se ponavlja. Od cele grupe treba da ostane jedan primerak. Svejedno je koji, jer su isti.` });
      f.push({ nums, keep: nums.map((x, i) => i === 0 || x !== nums[i - 1]), say: `Različitih vrednosti je ${u.length}, pa je ${code(`k = ${u.length}`)}. One treba da se nađu na prvih ${u.length} mesta, u istom redosledu.` });
      f.push({ nums, keep: nums.map((x, i) => i === 0 || x !== nums[i - 1]), out: u, answer: result(nums), say: rest ? `Ovako se proverava odgovor: gleda se vraćeno ${code("k")} i prvih ${u.length} mesta. Preostalih ${rest} se <b>ne gleda</b>, pa tamo sme da ostane bilo šta. Niz ne mora ni da se skrati.` : "Duplikata nema, pa niz ostaje kakav je bio, a <code>k</code> je njegova cela dužina." });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [counter(`brojeva: ${n}`), mark.text("a", 24, 62, "pre", { cls: "label", size: 15 }), ...slots(f.nums, 74, (i) => (f.hit ? (f.hit.includes(i) ? "compare" : "idle") : f.keep ? (f.keep[i] ? "found" : "dim") : "idle"))];
      if (f.out) {
        m.push(mark.text("b", 24, 194, "posle", { cls: "label", size: 15 }));
        for (let i = 0; i < n; i++) m.push(mark.cell("o" + i, left(i, n), 206, S, S, i < f.out.length ? f.out[i] : "?", { sub: i, size: 22, state: i < f.out.length ? "found" : "ghost" }));
        m.push(mark.text("k", W / 2, 308, `k = ${f.out.length}`, { anchor: "middle", cls: "strong", size: 18 }));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Spisak je uređen, ali se neke stavke ponavljaju. Treba ga prečistiti tako da svaka ostane jednom, i to bez drugog spiska: sve se dešava u istom nizu.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 1, 2]                       ->  k = 2, [1, 2, _]
[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]  ->  k = 5, [0, 1, 2, 3, 4, _, _, _, _, _]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz je sortiran.</b> To je najvažnija rečenica u zadatku. Zbog nje je dovoljno gledati susede.</li>
        <li><b>Niz ima od 1 do 30.000 brojeva.</b> Nikad nije prazan, pa prvi broj sigurno postoji.</li>
        <li><b>Vrednosti su između −100 i 100.</b> Različitih zato može da bude najviše 201, koliko god niz bio dug. Na dugom nizu ponavljanja su neizbežna.</li></ul>`],
      ["Zašto se vraća samo broj", `
        <p>U jezicima kao što je C niz ne zna svoju dužinu i ne može da se skrati. Funkcija zato menja sadržaj, a dužinu korisnog dela javlja povratnom vrednošću. Zadatak je napisan tako da važi za sve jezike.</p>
        <p>U Rustu <code>Vec</code> može da se skrati, i neka rešenja na ovoj stranici to i rade. Provera to ne primećuje: gleda samo prvih <code>k</code> mesta.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Vrati se niz umesto broja</b>, ili se vrati tačan broj, a niz ostane nepromenjen. Proveravaju se oba.</li>
        <li><b>Pomešaju se mesto i vrednost.</b> Upoređuju se brojevi u nizu, a pomeraju mesta.</li>
        <li><b>Preskoči se poslednja grupa.</b> Petlja koja stane jedan korak ranije to ne pokaže na svakom primeru.</li></ul>`],
    ],
  };

  // ---------- 1. izbacivanje ----------
  const shift = {
    id: "izbacivanje", tab: "1. Izbacivanje", name: "Izbacivanje", file: "shift_left", title: "Izbaci duplikat i pomeri ostatak", height: 260,
    time: "O(n²)", space: "O(1)",
    lead: "Čim se naiđe na broj jednak prethodnom, izbaci se iz niza. Sve iza njega se pomeri za jedno mesto ulevo.",
    pro: "Radi tačno ono što zadatak opisuje; bez duplikata ne pomera ništa", con: "Svako izbacivanje pomera ceo ostatak niza",
    why: [["Prednost", "Niz je na kraju zaista skraćen, pa nema mesta sa nevažnim sadržajem."], ["Zamka", "Posle izbacivanja se mesto i ne pomera, jer je na njega stigao nov broj."]],
    frames({ nums }) {
      const d = nums.map((v, id) => ({ v, id })), total = d.length, f = [];
      let i = 1, moved = 0, first = true, keepSaid = false;
      const snap = (o) => f.push({ d: [...d], total, moved, ...o });
      snap({ i: total > 1 ? 1 : undefined, hl: ["let mut i = 1"], say: "Prvi broj nema prethodnika, pa sigurno ostaje. Provera kreće od mesta 1." });
      while (i < d.length) {
        if (d[i].v === d[i - 1].v) {
          const gone = d[i].v, after = d.length - i - 1;
          snap({ i, st: "compare", text: `${gone} = ${d[i - 1].v}`, hl: ["if nums[i] == nums[i - 1]"], say: `Na mestu ${i} je ${gone}, isto kao pre njega. To je duplikat.` });
          d.splice(i, 1); moved += after;
          snap({ i: i < d.length ? i : undefined, hl: ["nums.remove(i);"], say: `Izbačen je, a ${after ? `${numbers(after)} iza njega ${plural(after, "prelazi", "prelaze", "prelazi")} za mesto ulevo` : "iza njega nema nikoga, pa se ništa ne pomera"}. ${first && i < d.length ? `Mesto ${i} se sada gleda ponovo, jer je na njemu novi broj. Da se i uvećalo, taj broj bi ostao neproveren.` : ""}` });
          if (i < d.length) first = false;
        } else {
          snap({ i, st: "found", text: `${d[i].v} ≠ ${d[i - 1].v}`, hl: ["i += 1;"], say: `${d[i].v} se razlikuje od ${d[i - 1].v}, pa ostaje. ${keepSaid ? "" : "Tek sada se ide na sledeće mesto."}` });
          keepSaid = true; i++;
        }
      }
      snap({ answer: { k: d.length, nums: d.map((e) => e.v) }, hl: ["nums.len() as i32"], say: `Ostalo je ${numbers(d.length)}, i to je ${code("k")}. Ukupno je bilo ${moved} pomeranja. Kod dugog niza sa mnogo duplikata taj broj raste sa kvadratom dužine.` });
      return f;
    },
    draw(f) {
      // Mesta se računaju prema polaznoj dužini, da se vidi kako niz ostaje kraći.
      const m = [counter(`pomeranja: ${f.moved}`), ...f.d.map((e, i) => mark.cell("a" + e.id, left(i, f.total), 74, S, S, e.v, { sub: i, size: 22, state: f.answer ? "found" : i === f.i ? f.st || "active" : i < (f.i ?? f.d.length) ? "seen" : "idle" }))];
      if (f.i != null) m.push(below("i", f.i, f.total, 160));
      return [...m, ...formula(236, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Duplikat se prepozna po tome što je jednak broju pre sebe. Kad se nađe, izbaci se. U nizu ne sme da ostane rupa, pa svi brojevi iza njega prelaze za jedno mesto ulevo.</p>`],
      ["Zašto se i ne uvećava posle izbacivanja", `
        <p>Posle <code>nums.remove(i)</code> na mestu <code>i</code> stoji broj koji je do tada bio na <code>i + 1</code>. On još nije proveren. Ako se i uveća, taj broj se preskoči, i od tri jednaka ostanu dva. Primer je <code>[0, 1, 1, 1]</code>.</p>
        <p>Zato ovde stoji <code>while</code>, a ne <code>for</code>: samo ponekad se ide na sledeće mesto. Uz to <code>for i in 1..nums.len()</code> dužinu pročita jednom, na početku, pa bi kasnije čitao mesta kojih više nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Jedno izbacivanje pomera sve iza sebe. Ako je u nizu od 30.000 brojeva skoro svaki duplikat, to je oko 30.000 izbacivanja sa prosečno 15.000 pomeranja, dakle oko 450 miliona.</p>
        <p>Pomeranje bloka memorije je brza operacija, pa to nije toliko strašno koliko zvuči. Ipak raste sa kvadratom.</p>
        <p><b>Memorija, O(1).</b> Sve se dešava u istom nizu.</p>`],
      ["Kad nema šta da se izbaci", `
        <p>Ako su svi brojevi različiti, ništa se ne pomera. Ostaje samo prolaz sa jednim poređenjem po broju, i tu je ovo rešenje sasvim u redu. Njegov problem nije najbolji, nego najgori slučaj.</p>`],
      ["Gde je višak posla", `
        <p>Isti broj se pomera više puta: jednom za svaki duplikat ispred sebe. A unapred se zna gde će završiti. Ako je ispred njega izbačeno pet brojeva, njegovo mesto je pet ulevo. Četvrto rešenje ga tamo premesti odjednom.</p>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const set = {
    id: "uredjen_skup", tab: "2. Uređen skup", name: "Uređen skup", file: "ordered_set", title: "Prepusti duplikate skupu", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Skup svaku vrednost čuva jednom, a uređen skup je i vraća po veličini. Svi brojevi se ubace u njega, pa se prepišu nazad.",
    pro: "Radi i kad niz nije sortiran", con: "Troši memoriju i ne koristi to što su jednaki brojevi već jedan do drugog",
    why: [["Prednost", "Nema indeksa, pa nema ni šta da se pomeša."], ["Mana", "Sortiranost, najvredniji podatak iz zadatka, ostaje neiskorišćena."]],
    frames({ nums }) {
      const a = [...nums], list = [], f = [];
      let dup = false, fresh = false;
      const snap = (o) => f.push({ a: [...a], list: [...list], ...o });
      snap({ hl: ["let distinct: BTreeSet<i32>"], say: `Pravi se prazan <code>BTreeSet</code>. U njega redom idu svi brojevi.` });
      nums.forEach((v, i) => {
        const has = list.includes(v);
        if (!has) list.push(v);
        snap({ i, hot: v, st: has ? "compare" : "found", hl: ["let distinct: BTreeSet<i32>"], say: has ? `${v} je već u skupu, pa se ne dodaje. ${dup ? "" : "Skup to proverava sam: prolazi kroz svoje elemente polovljenjem i vidi da takav postoji."}` : `${v} je nova vrednost i ulazi u skup. ${fresh ? "" : "Skup čuva red po veličini, bez obzira na to kojim redom brojevi stižu."}` });
        if (has) dup = true; else fresh = true;
      });
      list.forEach((v, i) => {
        a[i] = v;
        snap({ w: i, hot: v, st: "found", hl: ["*slot = value;"], say: `${v} se upisuje na mesto ${i}. ${i ? "" : "Niz koji se vraća mora da bude onaj isti, pa skup nije dovoljan: rezultat se prepisuje na početak."}` });
      });
      snap({ done: true, answer: { k: list.length, nums: a.slice(0, list.length) }, hl: ["distinct.len() as i32"], say: `Skup ima ${list.length} ${plural(list.length, "element", "elementa", "elemenata")}, i to je ${code("k")}. ${list.length < nums.length ? "Na ostalim mestima je ostao stari sadržaj." : "Duplikata nije bilo."}` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [counter(`u skupu: ${f.list.length}`), ...slots(f.a, 70, (i) => (f.done ? (i < f.list.length ? "found" : "dim") : i === f.i ? f.st : i === f.w ? "found" : f.w != null ? (i < f.w ? "seen" : "dim") : f.i != null && i < f.i ? "dim" : "idle"))];
      m.push(mark.text("sl", 24, 200, "skup", { cls: "label", size: 15 }));
      if (!f.list.length) m.push(mark.text("snone", 80, 200, "prazan", { cls: "label", size: 15 }));
      f.list.forEach((v, i) => m.push(mark.cell("s" + v, left(i, n), 216, S, 46, v, { size: 20, state: v === f.hot ? f.st : "seen" })));
      if (f.w != null) m.push(mark.link("w", mid(f.w, n), 212, mid(f.w, n), 150, { arrow: true, state: "found" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Uklanjanje duplikata je baš ono čemu skup služi. <code>BTreeSet</code> uz to drži elemente po veličini, pa se iz njega čita u istom redosledu u kom treba da se vrati.</p>
        <p>Ostaje samo prepisivanje na početak niza. To je bezbedno jer su svi brojevi već sačuvani u skupu, pa nema šta da se izgubi.</p>`],
      ["Zašto ne HashSet", `
        <p><code>HashSet</code> takođe odbacuje duplikate, ali elemente vraća nasumičnim redom. Rezultat bi posle toga morao da se sortira. Ovde se traži rastući redosled, pa je uređen skup prirodniji.</p>
        <p>Druga mogućnost je da se heš skup koristi samo za pitanje „da li sam ovo već video“, a da se brojevi upisuju redom kojim se čitaju. Tada redosled ostaje, ali je skup suvišan: kod sortiranog niza na isto pitanje odgovara prethodni broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Svako ubacivanje traži mesto u stablu, za šta je potrebno oko log n poređenja. Pri pravljenju iz celog iteratora standardna biblioteka brojeve prvo skupi i sortira, pa stablo gradi odjednom. Granica je ista.</p>
        <p><b>Memorija, O(n).</b> Zadatak traži izmenu u mestu, odnosno O(1) dodatne memorije. Odgovor bi bio prihvaćen, jer se memorija ne proverava strogo, ali uputstvo nije ispoštovano.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums.iter().copied()</code> daje brojeve umesto referenci na njih, pa je skup tipa <code>BTreeSet&lt;i32&gt;</code>.</li>
        <li><code>nums.iter_mut().zip(&distinct)</code> spaja mesto u nizu sa vrednošću iz skupa i staje kad se skup potroši. Više o tome: <a href="../../concepts/zip.html">zip</a>.</li>
        <li><code>*slot = value</code> upisuje u niz. <code>slot</code> je promenljiva referenca, pa bez zvezdice ne bi bilo jasno da se menja ono na šta pokazuje.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad niz nije sortiran, a rezultat treba da bude uređen. Tada se bira između ovoga i sortiranja, posle kog može bilo koje drugo rešenje sa ove stranice.</p>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const jump = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi do kraja grupe", file: "jump_search", title: "Preskoči celu grupu odjednom", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Kad se zna vrednost grupe, ne mora da se čita svaki njen član. Skače se 1, 2, 4, 8 mesta unapred, a tačan kraj se nađe polovljenjem.",
    pro: "Kod dugih grupa pročita samo mali deo niza", con: "Kod kratkih grupa su skokovi čist gubitak, a kod je složeniji",
    why: [["Prednost", "Grupa od hiljadu jednakih brojeva se preskoči za dvadesetak čitanja."], ["Mana", "Za svaki pojedinačan broj ima više provera nego običan prolaz."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [];
      let read = 0, write = 0, reads = 0, jumped = false, cut = false, wrote = false;
      const snap = (o) => f.push({ a: [...a], read, write, reads, ...o });
      snap({ hl: ["let mut read = 0", "let mut write = 0"], say: `<code>read</code> će uvek stajati na početku neke grupe jednakih brojeva, a <code>write</code> na mestu za sledeću različitu vrednost.` });
      while (read < n) {
        const value = a[read];
        reads++; a[write] = value;
        const at = write; write++;
        snap({ write: at, wrote: at, hl: ["nums[write] = value;"], say: `Nova grupa: ${value}. Upisuje se na mesto ${at}. ${wrote ? "" : "Posle toga ova vrednost više nije zanimljiva, i traži se gde njena grupa prestaje."}` });
        wrote = true;
        let step = 1;
        while (read + step < n && nums[read + step] === value) {
          reads++;
          snap({ probe: read + step, st: "found", text: `korak ${step}`, hl: ["while read + step < n"], say: `Na mestu ${read + step} je opet ${value}. ${jumped ? `Korak postaje ${step * 2}.` : `Grupa dakle ide bar dotle, jer je niz sortiran. Sledeći skok je dvostruko duži: ${step * 2}.`}` });
          jumped = true; step *= 2;
        }
        const out = read + step >= n;
        if (!out) reads++;
        snap({ probe: out ? undefined : read + step, st: "compare", text: `korak ${step}`, hl: ["while read + step < n"], say: out ? `Skok od ${step} bi izašao iz niza, pa kraj grupe mora da bude pre toga.` : `Na mestu ${read + step} je ${nums[read + step]}, dakle druga grupa. Granica je negde pre toga.` });
        const from = read + Math.floor(step / 2), to = Math.min(n, read + step);
        let end = from; while (end < to && nums[end] === value) end++;
        // partition_point polovi deo od `to - from` polja.
        reads += Math.ceil(Math.log2(to - from + 1));
        snap({ range: [from, to], next: end, text: to - from > 1 ? `granica je između ${from} i ${to}` : undefined, hl: ["let from = read + step / 2;", "let to = n.min(read + step);", "partition_point"], say: to - from > 1 ? `Poslednji uspešan skok je bio na mesto ${from}, a sledeći je promašio. Deo od ${from} do ${to - 1} se pretražuje polovljenjem${cut ? "" : ", jer su u njemu prvo svi brojevi jednaki, a posle njih svi veći"}. Nova grupa počinje na mestu ${end}${end === n ? ", a to je kraj niza" : ""}.` : `Između nema drugih mesta, pa je granica odmah poznata: ${end}${end === n ? ", a to je kraj niza" : ""}.` });
        if (to - from > 1) cut = true;
        read = end;
      }
      snap({ done: true, answer: { k: write, nums: a.slice(0, write) }, hl: ["write as i32"], say: `Nađeno je ${write} ${plural(write, "grupa", "grupe", "grupa")}, pa je ${code(`k = ${write}`)}. Čitanja je bilo oko ${reads}, a brojeva ${n}. ${reads < n ? "Deo niza uopšte nije pročitan." : "Na kratkom nizu se skokovi ne isplate. Grupe treba da imaju bar desetak članova."}` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const st = (i) => (f.done ? (i < f.write ? "found" : "dim") : f.range && i >= f.range[0] && i < f.range[1] ? "active" : i === f.probe ? f.st : i === f.read ? "active" : i === f.wrote ? "found" : i < f.read && i >= f.write ? "dim" : i < f.write ? "seen" : "idle");
      const m = [counter(`čitanja: oko ${f.reads}`), ...slots(f.a, 112, st)];
      if (!f.done) {
        if (f.read < n) m.push(above("read", f.read, n, 102));
        if (f.write < n) m.push(below("write", f.write, n, 196, "found"));
        if (f.probe != null) m.push(mark.arc("jump", mid(f.read, n), mid(f.probe, n), 108, { state: f.st, lift: 34 }));
        if (f.next != null && f.next < n) m.push(mark.pointer("next", mid(f.next, n), 102, "granica", { state: "compare", down: true }));
      }
      return [...m, ...formula(290, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Sortiran niz se sastoji od grupa. Za svaku grupu su bitne samo dve stvari: koja je vrednost i gde počinje sledeća. Običan prolaz do sledeće stiže korak po korak. A u sortiranom nizu može i brže: ako je na mestu <code>read + 8</code> ista vrednost, sve između je takođe isto i ne mora da se gleda.</p>`],
      ["Zašto skokovi, a ne odmah binarna pretraga", `
        <p>Granica bi mogla da se traži polovljenjem celog ostatka niza. To je dobro za duge grupe, ali za niz bez duplikata znači oko 15 koraka za svaki od 30.000 brojeva.</p>
        <p>Skokovi se prilagode dužini grupe. Za grupu od g članova potrebno je oko log g skokova i još toliko polovljenja, bez obzira na to koliko je ostatak niza dug. Postupak se zove i eksponencijalna pretraga, a ista ideja se sreće u zadatku <a href="../leetcode_0029_divide_integers/index.html#udvostrucavanje">Divide Two Integers</a>. Opšte objašnjenje je na stranici <a href="../../concepts/udvostrucavanje.html">Udvostručavanje</a>.</p>`],
      ["Zašto je granica tačna", `
        <p>Kad petlja stane, zna se dvoje. Na mestu <code>read + step / 2</code> je još tražena vrednost, jer je to bio poslednji uspešan skok. Na mestu <code>read + step</code> više nije, ili je to već izvan niza. Između ta dva mesta su prvo svi jednaki, pa svi veći brojevi, a to je tačno oblik koji traži <a href="../../concepts/partition-point.html">partition_point</a>.</p>
        <p>Za <code>step = 1</code> je <code>step / 2</code> jednako nuli, pa deo za pretragu ima samo jedan član, sam početak grupe. Poseban slučaj nije potreban.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju.</b> Za grupu od g brojeva cena je srazmerna sa log g + 1, što nikad nije više od nekoliko puta g. Zbir po svim grupama zato ne prelazi red veličine n.</p>
        <p>U ovom zadatku različitih vrednosti ima najviše 201. Za 30.000 brojeva grupa tada u proseku ima oko 150 članova, i svaka se preskoči za petnaestak čitanja. To je ukupno oko 3.000 čitanja umesto 30.000.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto upis ne kvari čitanje", `
        <p>Upisuje se na mesto <code>write</code>, a ono nikad nije desno od <code>read</code>: svaka grupa ima bar jednog člana, a upisuje se tačno jedan broj. Sve od <code>read</code> nadalje je zato još netaknuto.</p>`],
    ],
  };

  // ---------- 4. čitanje i pisanje ----------
  const rw = {
    id: "citanje_i_pisanje", tab: "4. Čitanje i pisanje", name: "Čitanje i pisanje", file: "read_write", best: true, technique: ["Read and write pointers"], title: "Jedan indeks čita, drugi piše", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "<code>read</code> prolazi kroz ceo niz. <code>write</code> pokazuje gde ide sledeći različit broj, i pomera se samo kad je upisana vrednost nova.",
    pro: "Jedan prolaz, bez dodatne memorije; vreme ne zavisi od rasporeda duplikata", con: "Pročita svaki broj, i kad su grupe veoma duge",
    why: [["Prednost", "Svaki broj ide pravo na konačno mesto, umesto da se pomera za svaki duplikat ispred sebe."], ["Zašto je bezbedno", "write nikad nije ispred read, pa se ne može prebrisati nešto nepročitano."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [];
      let write = 1, dup = false, over = false, stay = false;
      const snap = (o) => f.push({ a: [...a], write, ...o });
      snap({ hl: ["let mut write = 1", "let mut previous = nums[0]"], say: `Broj na mestu 0 nema prethodnika, pa je sigurno nov i već je na svom mestu. Zato ${code("write")} kreće od 1, a ${code("previous")} pamti ${a[0]}.` });
      for (let read = 1; read < n; read++) {
        const v = a[read], prev = nums[read - 1], fresh = v !== prev, at = write;
        a[at] = v;
        snap({ read, at, st: fresh ? "found" : "compare", prev, text: fresh ? `${v} ≠ ${prev}   →   write + 1` : `${v} = ${prev}   →   write + 0`, hl: ["nums[write] = value;", "write += usize::from(value != previous);"],
          say: fresh
            ? `${v} se upisuje na mesto ${at}${at === read ? ", dakle na samo sebe" : ""}. Razlikuje se od prethodnog, ${prev}, pa upis važi i ${code("write")} prelazi na ${at + 1}. ${at === read ? (stay ? "" : "Dok nema duplikata, dva indeksa idu zajedno.") : over ? "" : "Na tom mestu je bio duplikat, i on je sada prebrisan."}`
            : `${v} se upisuje na mesto ${at}, ali je isto kao prethodni broj. ${dup ? `${code("write")} zato stoji.` : `Zato ${code("write")} ostaje na ${at}, i ovaj upis ne važi: sledeći broj ide preko njega. Provera je pretvorena u sabiranje sa 0 ili 1, pa nema grananja.`}` });
        if (fresh) { write++; if (at === read) stay = true; else over = true; } else dup = true;
      }
      snap({ done: true, answer: { k: write, nums: a.slice(0, write) }, hl: ["write as i32"], say: `Kraj niza. ${code("write")} je ${write}, a to je ujedno i broj različitih vrednosti. ${write < n ? `Na ${plural(n - write, "preostalom mestu", "preostala " + (n - write) + " mesta", "preostalih " + (n - write) + " mesta")} je ostalo šta bilo, i to niko ne gleda.` : "Duplikata nije bilo, pa je to cela dužina."}` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const st = (i) => (f.done ? (i < f.write ? "found" : "dim") : i === f.at ? f.st : i === f.read ? "active" : i < f.write ? "seen" : i < f.read ? "dim" : "idle");
      const m = [counter(`sređeno: ${f.write + (f.st === "found" ? 1 : 0)}`), ...slots(f.a, 108, st)];
      if (f.prev != null) m.push(mark.text("prev", W - 24, 32, `previous = ${f.prev}`, { anchor: "end", cls: "strong", size: 16 }));
      if (!f.done) {
        if (f.read != null) m.push(above("read", f.read, n, 98));
        if (f.write < n) m.push(below("write", f.write, n, 192, f.st || "found"));
        if (f.at != null && f.at !== f.read) m.push(mark.arc("move", mid(f.read, n), mid(f.at, n), 104, { state: f.st, lift: 30 }));
      }
      return [...m, ...formula(284, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Niz se deli na tri dela. Levo od <code>write</code> je gotov rezultat. Između <code>write</code> i <code>read</code> je sadržaj koji više nikome ne treba. Od <code>read</code> nadalje su brojevi koji još nisu viđeni.</p>
        <p>Ovaj raspored se ponavlja u mnogim zadacima, pa ima svoju stranicu: <a href="../../concepts/citanje-i-pisanje.html">Čitanje i pisanje</a>. Sledeći zadatak, <a href="../leetcode_0027_remove_element/index.html#citanje_i_pisanje">Remove Element</a>, koristi isti kod sa drugačijim uslovom.</p>`],
      ["Zašto je dovoljno pogledati prethodni broj", `
        <p>Niz je sortiran. Kad bi se trenutna vrednost već pojavila ranije, svi brojevi između ta dva mesta bi morali da budu jednaki njoj, pa i onaj neposredno ispred. Ako se od njega razlikuje, ranijeg primerka nema.</p>
        <p>Bez sortiranosti ovo ne važi: u <code>[1, 2, 1]</code> bi drugo 1 prošlo kao novo.</p>`],
      ["Običniji oblik, sa if", `
        <p>Isti postupak se obično piše ovako, i sasvim je ispravan:</p>
        <pre>for read in 1..nums.len() {
    if nums[read] != nums[read - 1] {
        nums[write] = nums[read];
        write += 1;
    }
}</pre>
        <p>Razlika je u tome što procesor unapred pogađa ishod uslova, a kad pogreši, odbaci započet posao. Kod kratkih grupa nasumične dužine greši često. U probi je oblik sa <code>if</code> na takvom nizu bio oko pet puta sporiji. Na vrlo dugim grupama je bio nešto brži, jer tada skoro uvek pogodi, a uz to ne upisuje uzalud.</p>
        <p>Oblik bez grananja uvek radi isti posao, pa mu vreme ne zavisi od toga kako su duplikati raspoređeni.</p>`],
      ["Zašto se prethodni broj čuva u promenljivoj", `
        <p>U obliku sa <code>if</code> može da se čita <code>nums[read - 1]</code>. Ovde ne može. Upis se dešava pre poređenja, i baš to mesto je možda upravo prebrisano.</p>
        <p>Primer je <code>[1, 1, 2]</code>. Kad je <code>read = 2</code>, <code>write</code> je 1, pa se broj 2 upiše na mesto 1. Da se sada čita <code>nums[1]</code>, poredilo bi se 2 sa 2, i nova vrednost bi bila proglašena duplikatom. Zato se vrednost zapamti pre nego što može da nestane.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n − 1 krug, i u svakom po jedno čitanje, upis i poređenje. Za 30.000 brojeva to je 29.999 krugova, bez obzira na to koliko duplikata ima.</p>
        <p><b>Memorija, O(1).</b> Dva indeksa i jedan zapamćen broj.</p>`],
      ["Isto u biblioteci", `
        <p>U stvarnom programu se ovo ne piše ručno. <code>Vec</code> ima metodu <a href="../../concepts/dedup.html">dedup</a>, koja radi isti postupak i na kraju skrati niz:</p>
        <pre>nums.dedup();
nums.len() as i32</pre>
        <p>LeetCode bi i to prihvatio. Ovde je petlja ispisana jer je ona sadržaj zadatka. Testovi koriste <code>dedup</code> kao nezavisnu proveru.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>usize::from(value != previous)</code> pretvara <code>bool</code> u broj: <code>true</code> je 1, a <code>false</code> je 0. To je garantovano, i isto je što i <code>(value != previous) as usize</code>.</li>
        <li><code>nums[write]</code> je uvek unutar niza, jer <code>write</code> nikad nije veći od <code>read</code>.</li>
        <li><code>nums[0]</code> bi na praznom nizu prekinulo program. Zadatak garantuje bar jedan broj, pa je ovde dozvoljeno.</li>
        <li><code>write as i32</code> je pretvaranje zbog potpisa. Dužina do 30.000 sigurno staje.</li></ul>`],
    ],
  };

  LC.start({
    number: 26, title: "Remove Duplicates from Sorted Array", difficulty: "Lako", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
    meta: {
      date: "2026-12-13",
      card: "bez-duplikata",
      summary: "U sortiranom nizu ostavi svaku vrednost samo jednom.",
      topics: ["Array"],
      techniques: ["Read and write pointers", "In-place modification", "Two pointers", "Doubling", "Binary search"],
      structures: ["Vec"],
      rust: ["dedup", "partition_point", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "LeetCode 2: grupe raznih dužina", values: { nums: "0, 0, 1, 1, 1, 2, 2, 3, 3, 4" } },
        { label: "LeetCode 1", values: { nums: "1, 1, 2" } },
        { label: "Duga grupa", values: { nums: "5, 5, 5, 5, 5, 5, 5, 5, 5, 8" } },
        { label: "Bez duplikata", values: { nums: "-3, -1, 0, 2, 7" } },
        { label: "Sve isto", values: { nums: "4, 4, 4, 4, 4, 4" } },
        { label: "Jedan broj", values: { nums: "9" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 brojeva.");
        if (nums.some((x) => Math.abs(x) > 100)) throw new Error("nums: brojevi treba da budu između −100 i 100.");
        if (nums.some((x, i) => i && x < nums[i - 1])) throw new Error("nums: niz mora da bude sortiran, od najmanjeg ka najvećem.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), range = 1 + Math.floor(rnd() * 8);
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * range) - 3).sort((a, b) => a - b) };
      },
      valid: ({ nums }, ans) => ans.k === unique(nums).length && same(ans.nums, unique(nums)),
    },
    scenes: [task, shift, set, jump, rw],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["bounded", "od −100 do 100"], ["few", "pet vrednosti"], ["pairs", "kratke grupe"], ["distinct", "bez duplikata"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prva dva rasporeda su nizovi kakve zadatak dozvoljava. U druga dva vrednosti na dužim nizovima izlaze iz dozvoljenog opsega od −100 do 100. Tu su da pokažu kako se rešenja ponašaju kad ponavljanja ima malo.",
      verdictTitle: "Izabrano: čitanje i pisanje",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f, g = "read_write") => round(at(layout, n)[f] / at(layout, n)[g]), us = (v) => round(v / 1000);
        const b = at("bounded", 30000), d = at("distinct", 30000);
        return `<p>Jedan prolaz, dva indeksa i nijedno grananje, pa vreme skoro da ne zavisi od ulaza. Za 30.000 brojeva, što je granica zadatka, traje ${us(b.read_write)} µs. Izbacivanje tada traje ${us(b.shift_left)} µs, dakle ${x("bounded", 30000, "shift_left")} puta duže, a uređen skup ${x("bounded", 30000, "ordered_set")} puta duže.</p>
        <ul><li><b>Zašto ne izbacivanje:</b> za svaki duplikat pomera ceo ostatak niza. Ako duplikata nema, nema ni pomeranja, i tada je ravnopravno: ${us(d.shift_left)} prema ${us(d.read_write)} µs.</li>
        <li><b>Zašto ne uređen skup:</b> traži dodatnu memoriju i ponovo uređuje ono što je već uređeno.</li>
        <li><b>Zašto ne skokovi:</b> ista granica u najgorem slučaju, ali složeniji kod i vreme koje mnogo zavisi od ulaza. Kad su grupe kratke, za 30.000 brojeva su ${x("pairs", 30000, "jump_search")} puta sporiji. Sporiji su i na dozvoljenim nizovima do hiljadu brojeva, kad se u njima javljaju vrednosti iz celog opsega: za 300 takvih brojeva ${x("bounded", 300, "jump_search")} puta.</li>
        <li><b>Gde izabrano gubi:</b> na najdužim dozvoljenim nizovima. Tamo su grupe duge, jer različitih vrednosti ima najviše 201, pa su skokovi za 30.000 brojeva ${x("bounded", 30000, "read_write", "jump_search")} puta brži. Sa samo pet različitih vrednosti su brži ${x("few", 30000, "read_write", "jump_search")} puta. Razlika je ipak manja od ${num(Math.ceil((b.read_write - b.jump_search) / 10000) * 10)} µs, pa je prednost dobilo jednostavnije rešenje, koje ni na jednom ulazu nije loše.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri moraju da odgovore na isto pitanje: da li je ovaj broj već viđen? Skup to pita strukturu. Ostala tri koriste to što je niz sortiran, pa je odgovor u susednom broju.</p>
          <p>Razlikuju se po tome šta rade sa odgovorom. Izbacivanje odmah pomera ceo ostatak. Čitanje i pisanje svaki broj odnese pravo na konačno mesto. Skokovi idu i korak dalje, pa ne čitaju ni sve članove grupe.</p>`],
        ["Ista složenost, različiti ulazi", `
          <p>Skokovi i običan prolaz imaju istu granicu, O(n), a ipak se na grafikonu razilaze. Prebaci raspored na „pet vrednosti“: linija skokova se jedva penje, jer se duge grupe preskaču. Prebaci na „bez duplikata“: sada je iznad, jer svaki broj plaća i skok i polovljenje, a ništa se ne preskoči.</p>
          <p>O(n) opisuje samo najgori slučaj. Kad se o ulazu zna više, kao ovde da različitih vrednosti ima najviše 201, to znanje može da promeni izbor.</p>`],
        ["Zašto grananje ponekad košta", `
          <p>U rasporedu „kratke grupe“ je svaki sledeći broj nov sa verovatnoćom jedan prema dva. Procesor unapred pogađa ishod uslova, a ovde nema po čemu da pogodi, pa često odbacuje započet posao. Izabrano rešenje nema uslov u petlji, i zato mu je taj raspored isti kao svaki drugi.</p>
          <p>Merenje je zato pažljivo: svaki poziv dobija drugačiji niz. Kad se meri stalno isti, procesor kraće nizove nauči napamet, i rešenja sa grananjem izgledaju brža nego što jesu.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Stvaran program:</b> <code>nums.dedup()</code>. Isti postupak kao izabrano rešenje, u jednom redu.</li>
          <li><b>Ogroman niz sa malo različitih vrednosti</b>, na primer zapisi sortirani po danu: skokovi.</li>
          <li><b>Niz nije sortiran, a redosled rezultata nije bitan:</b> prvo sortiraj, pa <code>dedup</code>.</li>
          <li><b>Niz nije sortiran, a redosled mora da ostane:</b> heš skup viđenih vrednosti, uz isto čitanje i pisanje.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>dedup</code> kao posebno rešenje.</b> Isti postupak, samo iz biblioteke. Opisan je na svojoj stranici i koristi se u testovima.</li>
          <li><b>Tabela od 201 polja.</b> Pošto su vrednosti između −100 i 100, može da se obeleži koja se pojavila, pa da se prođe kroz tabelu. Svaki broj se i dalje čita, a rešenje zavisi od opsega.</li>
          <li><b>Čitanje i pisanje sa <code>if</code>.</b> Ista ideja u običnijem obliku. Opisana je uz <a href="#citanje_i_pisanje">izabrano rešenje</a>, zajedno sa time kada je brža, a kada sporija.</li>
          <li><b>Nov niz pa prepisivanje.</b> Isto čitanje i pisanje, samo sa nepotrebnom kopijom. U sledećem zadatku je prikazano kao posebno rešenje.</li></ul>`],
      ],
    },
  });
})();
