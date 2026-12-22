// Move Zeroes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const onceOf = () => { const told = new Set(); return (k, long, short) => { const t = told.has(k) ? short : long; told.add(k); return t; }; };
  const MAX_N = 10;

  // ---------- račun ----------
  const solved = (nums) => [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)];
  const zerosIn = (nums) => nums.filter((x) => x === 0).length;

  // ---------- crtanje ----------
  const S = 56, STEP = 70;
  const left = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + i * STEP;
  const mid = (i, n) => left(i, n) + S / 2;
  const size = (v) => (String(v ?? "").length > 3 ? 16 : 21);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const center = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  /** Polja vezana za mesto: upis menja broj, a polje stoji. null je prazno mesto. */
  const slots = (a, n, y, look, key = "p") => a.map((v, i) => mark.cell(key + i, left(i, n), y, S, S, v == null ? "" : String(v), { sub: String(i), size: size(v), state: look(i, v) ?? "idle" }));
  /** Polja vezana za broj: kad promeni mesto, polje se pomeri. */
  const items = (a, y, look) => a.map((e, i) => mark.cell("a" + e.id, left(i, a.length), y, S, S, String(e.v), { sub: String(i), size: size(e.v), state: look(i, e.v) ?? "idle" }));
  const above = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state, down: true });
  const below = (key, i, n, y, state = "seen") => mark.pointer(key, mid(i, n), y, key, { state });
  const zero = (v) => (v === 0 ? "ghost" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nule na kraj, ostali istim redom", height: 250,
    lead: "Sve nule treba premestiti na kraj niza. Ostali brojevi zadržavaju međusobni redosled. Radi se u istom nizu, bez kopije.",
    frames({ nums }) {
      const n = nums.length, z = zerosIn(nums), ans = solved(nums), f = [], start = nums.map((v, id) => ({ v, id }));
      // zamena sa krajeva: nula ide na mesto poslednjeg broja koji nije nula
      const wrong = start.map((e) => e);
      for (let i = 0, j = n - 1; ;) { while (i < j && wrong[i].v !== 0) i++; while (i < j && wrong[j].v === 0) j--; if (i >= j) break; [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
      const bad = wrong.some((e, i) => e.v !== ans[i]);
      f.push({ a: start, look: "all", cap: `n = ${n}`, say: `Niz ima ${numbers(n)}. Funkcija ne vraća ništa: menja niz koji je dobila, i taj niz se posle proverava.` });
      f.push({ a: start, look: "zeros", cap: `nula: ${z}`, say: z ? `Nula ima ${z}. One su međusobno iste, pa je svejedno koja će na koje mesto na kraju.` : "Nula nema, pa niz mora da ostane kakav jeste." });
      f.push({ a: start, look: "rest", cap: z < n ? `redosled: ${nums.filter((x) => x).join(", ")}` : "drugih brojeva nema", say: z < n ? `Za ostale, ${numbers(n - z)}, nije svejedno. Ko je bio ispred, mora da ostane ispred.` : "Svi su nule, pa nema ni šta da se premešta." });
      if (z && z < n) f.push({ a: wrong, look: bad ? "bad" : "all", cap: bad ? "redosled je pokvaren" : "ovde slučajno ispravno", say: `Najkraći put je da se nula sa početka zameni brojem sa kraja. ${bad ? "Nule jesu na kraju, ali su ostali brojevi ispremeštani. To nije rešenje." : "Na ovom ulazu to slučajno radi, ali čim na kraju ima više brojeva, redosled se pokvari."}` });
      const moved = [...start.filter((e) => e.v), ...start.filter((e) => !e.v)];
      f.push({ a: moved, look: "done", cap: `[${ans.join(", ")}]`, answer: ans, say: z && z < n ? "Ovako treba: brojevi su se sabili ulevo, istim redom, a nule su popunile ostatak." : "Ovde je odgovor isti kao ulaz." });
      return f;
    },
    draw(f) {
      const looks = { all: () => "idle", zeros: (v) => (v === 0 ? "active" : "dim"), rest: (v) => (v === 0 ? "ghost" : "seen"), bad: (v) => (v === 0 ? "ghost" : "compare"), done: (v) => (v === 0 ? "ghost" : "found") };
      return [label("la", left(0, f.a.length), 50, "nums"), ...items(f.a, 66, (_, v) => looks[f.look](v)), center("cap", 210, f.cap)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na polici stoje knjige, a između njih ima praznina. Pomeri knjige ulevo tako da praznina između njih više nema, i ne menjaj im redosled. Praznine su nule.</p>
        <pre>nums = [0,1,0,3,12]  ->  [1,3,12,0,0]
nums = [0]           ->  [0]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 10.000.</b></li>
        <li><b>Vrednost je bilo koji <code>i32</code></b>, dakle i negativna. „Nije nula“ zato ne sme da se napiše kao <code>x &gt; 0</code>.</li>
        <li><b>Niz se menja u mestu</b>, bez pravljenja kopije.</li>
        <li>Dodatno pitanje: može li sa što manje operacija?</li></ul>`],
      ["Kako se ovo zove", `
        <p>To je ${concept("stabilna-podela", "stabilna podela")}: dve grupe, i redosled unutar grupe ostaje. Opšti oblik je u mestu težak, jer obe grupe moraju da sačuvaju redosled. Ovde je lakše: elementi druge grupe su svi isti, pa njihov redosled ne može ni da se vidi. Zato smeju da se izgube i na kraju napišu ponovo.</p>`],
      ["Veza sa zadatkom 27", `
        <p>${problem("0027_remove_element", "Remove Element")} traži da se zadati broj izbaci, a šta ostane iza zadržanih nije važno. Ovo je isti zadatak za broj 0, uz jednu obavezu više: ostatak mora da bude popunjen nulama.</p>`],
      ["Četiri puta do odgovora", `
        <ol><li>izvadi svaku nulu i dodaj je na kraj;</li>
        <li>prepiši brojeve u nov niz, pa ga vrati;</li>
        <li>sabij brojeve na početak istog niza, pa dopiši nule;</li>
        <li>zameni svaki broj sa prvom nulom ispred njega.</li></ol>`],
    ],
  };

  // ---------- 1. izvadi i dodaj ----------
  const removePush = {
    id: "izvadi", tab: "1. Izvadi i dodaj", name: "Izvadi i dodaj na kraj", file: "remove_push", technique: ["Brute force"], title: "Svaka nula povuče ceo ostatak niza", height: 280,
    time: "O(n²)", space: "O(1)",
    lead: "Ide se redom. Kad se naiđe na nulu, ona se izvadi, sve iza nje se pomeri za jedno mesto ulevo, a ona se doda na kraj.",
    pro: "Čita se kao sam zadatak, i nema granica koje mogu da se pogreše, osim broja krugova", con: "Svaka nula pomera sve iza sebe, pa sa mnogo nula vreme raste sa kvadratom dužine",
    why: [["Prednost", "Dve gotove metode, bez računanja mesta."], ["Mana", "Isti broj se pomera onoliko puta koliko nula ima ispred njega."]],
    frames({ nums }) {
      const n = nums.length, f = [], once = onceOf(), a = nums.map((v, id) => ({ v, id }));
      let i = 0, moves = 0;
      f.push({ a: [...a], i: 0, moves, cap: "krug 0", hl: ["for _ in 0..nums.len() {"], say: `Krugova će biti tačno ${n}, koliko i brojeva. Nule odlaze na kraj istog niza, pa petlja koja bi išla „dok ima nula“ ne bi nikad stala.` });
      for (let k = 1; k <= n; k++) {
        const done = k === n;
        if (a[i].v === 0) {
          const behind = n - 1 - i; moves += behind;
          a.push(a.splice(i, 1)[0]);
          f.push({ a: [...a], i, out: n - 1, moves, cap: `krug ${k}: nula ide na kraj`, done, ...(done ? { answer: a.map((e) => e.v) } : {}), hl: ["let zero = nums.remove(i);", "nums.push(zero);"], say: `Na mestu ${i} je bila nula. ${behind ? once("rm", `${code("remove")} je vadi i pomera ${behind === 1 ? "broj iza nje" : `svih ${behind} iza nje`} za jedno mesto ulevo, a ${code("push")} je vraća na kraj. Mesto ${i} ostaje na redu, jer je na njega stigao nov broj.`, `Pomera se ${numbers(behind)}, a ona ide na kraj.`) : "Ona je već poslednja, pa se ništa ne pomera."}${done ? " To je bio poslednji krug." : ""}` });
        } else {
          f.push({ a: [...a], i, moves, cap: `krug ${k}: ${a[i].v} ostaje`, done, ...(done ? { answer: a.map((e) => e.v) } : {}), hl: ["i += 1;"], say: `${a[i].v} nije nula, pa ostaje na mestu ${i}. ${once("keep", "Tek sada se ide na sledeće mesto.", "Ide se dalje.")}${done ? " To je bio poslednji krug." : ""}` });
          i++;
        }
      }
      return f;
    },
    draw(f) {
      const n = f.a.length;
      return [label("cnt", 24, 30, `pomerenih brojeva: ${f.moves}`), above("i", f.i, n, 90), ...items(f.a, 94, (p, v) => (f.done ? (v === 0 ? "ghost" : "found") : p === f.out ? "compare" : p === f.i ? "active" : p < f.i ? "seen" : zero(v))), center("cap", 240, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak se prepiše skoro od reči do reči: uzmi nulu, stavi je na kraj. ${concept("vec-remove", "Vec::remove")} čuva redosled ostalih, jer sve iza izvađenog mesta pomeri ulevo.</p>`],
      ["Zašto broj krugova mora da bude unapred poznat", `
        <p>Uobičajen oblik, <code>while i &lt; nums.len()</code>, radi u zadatku 27, jer se tamo niz skraćuje. Ovde dužina ostaje ista. Kad i stigne do nula na kraju, vadila bi se i vraćala uvek ista nula, a i se ne bi pomerilo. Svako polazno mesto treba pogledati jednom, i zato ima tačno n krugova.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: mesta ispred i drže brojeve bez nula, istim redom, a na kraju su nule koje su već premeštene. Između su brojevi koji još nisu viđeni, i svaki krug ih ima za jedan manje. Posle n krugova ih nema, pa se dva dela dodiruju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Nula na mestu i pomera sve iza sebe. Kad je u nizu od 10.000 brojeva svaki drugi nula, vađenja je 5.000, a pomeranja oko 37,5 miliona. <b>Memorija, O(1).</b></p>
        <p>Pomeranje je kopiranje celog bloka, i ono je po broju veoma jeftino. Zato kad nula skoro nema, a niz ima do nekoliko stotina brojeva, ovo nije mnogo sporije od izabranog.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>remove</code> vraća izvađeni broj, pa može odmah da se prosledi u <code>push</code>. Pisanje <code>nums.push(nums.remove(i))</code> takođe prolazi; dva reda se lakše čitaju.</li>
        <li><code>push</code> ovde nikad ne zauzima novu memoriju: niz je upravo skraćen za jedan, pa mesta sigurno ima. Vidi ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 2. nov niz ----------
  const extraCopy = {
    id: "nov_niz", tab: "2. Nov niz", name: "Nov niz", file: "extra_copy", technique: ["Auxiliary array"], title: "Prepiši šta ostaje, dopuni nulama", height: 370,
    time: "O(n)", space: "O(n)",
    lead: "U nov niz se redom prepišu svi brojevi osim nula. Zatim se dopuni nulama do stare dužine i prepiše preko starog.",
    pro: "Linearno, i svaki korak je jedna metoda; polazni niz ostaje ceo do poslednjeg reda", con: "Zadatak izričito traži rad bez kopije, a ovo je kopija",
    why: [["Prednost", "Ne može da se pregazi broj koji još nije pročitan."], ["Mana", "Još jedan niz, i svaki broj se prepisuje dvaput."]],
    frames({ nums }) {
      const n = nums.length, f = [], once = onceOf(), moved = [], z = zerosIn(nums), ans = solved(nums), EXT = "moved.extend(nums.iter().filter(|&&x| x != 0));";
      f.push({ a: nums, moved: [], cap: "moved je prazan", hl: ["Vec::with_capacity(nums.len());"], say: `Zauzima se mesto za ${numbers(n)}, ali je niz za sada prazan. Dužina je poznata, pa se kasnije ne zauzima ponovo.` });
      nums.forEach((x, i) => {
        if (x !== 0) moved.push(x);
        f.push({ a: nums, moved: [...moved], i, to: x !== 0 ? moved.length - 1 : null, cap: x !== 0 ? `${x} ide na mesto ${moved.length - 1}` : `mesto ${i}: nula se preskače`, hl: [EXT], say: x !== 0 ? once("keep", `${x} nije nula, pa se dodaje na kraj novog niza. Pošto se čita sleva nadesno, i redosled je isti.`, `${x} se dodaje.`) : once("skip", "Nula se ne prepisuje. Ne treba ni brojati koliko ih je bilo: to će se videti iz dužine.", "I ova nula se preskače.") });
      });
      f.push({ a: nums, moved: ans, filled: moved.length, cap: `dopunjeno nula: ${z}`, hl: ["moved.resize(nums.len(), 0);"], say: z ? `Novom nizu do stare dužine fali ${z}. Tačno toliko je bilo nula, pa se one sada dopišu.` : "Nula nije bilo, pa nema šta da se dopuni." });
      f.push({ a: ans, moved: ans, done: true, answer: ans, cap: "prepisano nazad", hl: ["nums.copy_from_slice(&moved);"], say: "Zadatak gleda stari niz, pa se rezultat prepiše u njega. Bez ovog reda bi funkcija uradila sve, a spolja se ne bi promenilo ništa." });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      return [label("la", left(0, n), 32, "nums"), ...slots(f.a, n, 46, (i, v) => (f.done ? (v === 0 ? "ghost" : "found") : i === f.i ? "active" : f.filled != null || i < f.i ? "dim" : zero(v))),
        label("lb", left(0, n), 176, "moved"), ...slots(range(n).map((i) => f.moved[i]), n, 190, (i) => (i === f.to ? "found" : f.filled != null && i >= f.filled ? "compare" : i < f.moved.length ? "seen" : "ghost"), "m"), center("cap", 330, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Kad postoji drugi niz, nema nikakve opasnosti: iz jednog se samo čita, u drugi se samo piše. ${concept("pomocni-niz", "Pomoćni niz")} je najsigurniji prvi oblik, i dobro je imati ga kao merilo za ostale.</p>`],
      ["Zašto je tačno", `
        <p>Novi niz dobija tačno brojeve koji nisu nula, onim redom kojim su pročitani. Ukupna dužina je n, pa je razlika do n tačno broj preskočenih nula.</p>`],
      ["Najčešća greška", `
        <p>Umesto poslednjeg reda neko napiše ${code("*nums = moved;")}. U Rustu i to radi, jer je ${code("nums")} promenljiva referenca na ceo ${code("Vec")}: stari niz se oslobodi, a novi dođe na njegovo mesto. Ali ${code("nums = &mut moved;")} samo preusmeri lokalnu promenljivu, i spolja se ništa ne vidi. Tu grešku prevodilac ovde ipak uhvati, jer ${code("moved")} ne živi dovoljno dugo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz i jedno prepisivanje. <b>Memorija, O(n)</b>, za 10.000 brojeva 40 KB. Uz to, novi niz mora da se zatraži i oslobodi, što na nizu od desetak brojeva traje duže od samog posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>filter</code> dobija referencu na ono što iterator daje, a iterator daje reference. Zato u uslovu stoji <code>|&amp;&amp;x|</code>: oba omotača se skinu odmah.</li>
        <li>${concept("extend", "extend")} ume da primi i iterator referenci na brojeve, pa <code>copied()</code> nije potreban.</li>
        <li>${concept("copy-from-slice", "copy_from_slice")} traži da dužine budu jednake, inače program stane. Zato <code>resize</code> mora da bude pre njega.</li></ul>`],
    ],
  };

  // ---------- 3. sabij pa dopuni ----------
  const writeFill = {
    id: "sabij", tab: "3. Sabij i dopuni", name: "Sabij i dopuni", file: "write_fill", best: true, technique: ["Read and write pointers", "Stable partition"], title: "Upiši uvek, a pomeri se samo za broj", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Jedan indeks čita ceo niz, a drugi kaže gde ide sledeći broj koji nije nula. Kad se stigne do kraja, sve od tog mesta nadalje se popuni nulama.",
    pro: "Jedan upis po broju i nijedno grananje, pa raspored nula skoro ne menja vreme", con: "Između dva prolaza niz je neispravan: na kraju su stare vrednosti, a ne nule",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže čim niz nije sasvim kratak, osim kad su skoro svi brojevi nule."], ["Ključ", "Nule ne moraju da se čuvaju. Njihova vrednost je poznata, pa se na kraju samo dopišu."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [], once = onceOf();
      let w = 0;
      f.push({ a: [...a], r: 0, w, cap: "sačuvano brojeva: 0", start: true, hl: ["let mut write = 0;"], say: `${code("write")} kaže dve stvari odjednom: koliko je brojeva do sada sačuvano i na koje mesto ide sledeći. Na početku je to 0.` });
      for (let r = 0; r < n; r++) {
        const x = a[r], old = a[w], at = w;
        a[w] = x; if (x !== 0) w++;
        const say = x !== 0
          ? at === r ? once("same", `${x} se upiše na mesto ${r}, dakle preko samog sebe. Dok nema nula, oba indeksa idu zajedno i ništa se ne menja.`, `${x} se upiše preko samog sebe.`)
            : `${once("move", `${x} se prepiše na mesto ${at}. Tamo je bilo ${old}, ali to mesto je već pročitano, pa se ništa ne gubi.`, `${x} ide na mesto ${at}.`)} ${once("stay", `Na mestu ${r} ostaje i stara kopija; nju će pregaziti ili sledeći upis ili nule na kraju.`, "")}`
          : `${once("zero", `Stigla je nula. I ona se upiše, na mesto ${at}, ali ${code("write")} se ne pomera, pa će sledeći broj doći preko nje. Pitanja „da li je nula“ pre upisa nema: odgovor se samo sabere.`, `Nula: upisana na mesto ${at}, a ${code("write")} ostaje ${w}.`)}`;
        f.push({ a: [...a], r, w: at, next: w, cap: `sačuvano brojeva: ${w}`, hl: ["nums[write] = x;", "write += usize::from(x != 0);"], say: say.trim() });
      }
      const rest = n - w, stale = a.slice(w).some((x) => x !== 0);
      f.push({ a: [...a], w, tail: true, cap: rest ? `za popunjavanje: ${rest}` : "nema šta da se popuni", hl: ["for read in 0..nums.len() {"], say: rest ? `Gotovih mesta na početku: ${w}. ${stale ? "Iza njih su ostaci starog niza, a ne nule. Ovo je korak koji se najlakše zaboravi." : "Iza njih su ovde već same nule, ali to je slučajnost ovog ulaza."}` : `Svih ${n} je sačuvano, pa je ${code("write")} stigao do kraja niza.` });
      a.fill(0, w);
      f.push({ a: [...a], w, done: true, answer: [...a], cap: `[${a.join(", ")}]`, hl: ["nums[write..].fill(0);"], say: rest ? `Od mesta ${w} do kraja upišu se nule. Ima ih ${rest}, tačno koliko ih je bilo i na početku.` : `Isečak ${code("nums[write..]")} je prazan, i ${code("fill")} nad njim ne radi ništa. Poseban slučaj nije potreban.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [...slots(f.a, n, 90, (i, v) => (f.done ? (v === 0 ? "ghost" : "found") : f.tail ? (i < f.w ? "seen" : "compare") : i === f.w && !f.start ? "found" : i === f.r ? "active" : i < f.w ? "seen" : i < f.r ? "ghost" : "idle"))];
      if (f.r != null) m.push(above("read", f.r, n, 86));
      if (f.w < n) m.push(below("write", f.w, n, 172, f.tail ? "compare" : "seen"));
      return [...m, center("cap", 266, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Ovo su ${concept("citanje-i-pisanje", "indeks za čitanje i indeks za pisanje")}. Brojevi se ne premeštaju korak po korak, nego svaki odmah stigne na konačno mesto: k-ti broj koji nije nula ide na mesto k. Nule se u prvom prolazu ne prate, jer se zna kako izgledaju.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: prvih <code>write</code> mesta drže sve do tada pročitane brojeve osim nula, istim redom. <code>write</code> raste najviše za jedan po krugu, a <code>read</code> uvek, pa <code>write</code> nikad ne prestigne <code>read</code>. Zato upis nikad ne pogađa broj koji tek treba pročitati.</p>
        <p>Na kraju je <code>write</code> tačan broj sačuvanih, pa preostalih mesta ima koliko i nula.</p>`],
      ["Zašto bez if", `
        <p>Uobičajen oblik pita ${code("if nums[read] != 0")} i upisuje samo tada. To je manje upisa, ali procesor mora da pogađa odgovor pre nego što ga izračuna. Kad su nule na slučajnim mestima, često pogreši i mora da počne ispočetka. Ovde se upisuje uvek, a od uslova zavisi samo da li se dodaje 1 ili 0, pa nema šta da se pogađa.</p>
        <p>Suvišan upis ne smeta: ako je upisana nula, isto mesto dobija i sledeći broj. Koliko to vredi, piše u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Zamka: zaboravljeno popunjavanje", `
        <p>Posle prvog prolaza iza sačuvanih stoje ostaci. Za ${code("[0, 1, 0, 3, 12]")} niz je tada ${code("[1, 3, 12, 3, 12]")}. U zadatku 27 je to bio kraj, jer se ostatak ne gleda. Ovde nije.</p>
        <p>Primer u kom se greška ne vidi: ${code("[1, 2, 0]")}. Nula je već na kraju, i niz je ispravan i bez drugog prolaza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n upisa u prvom prolazu i onoliko u drugom koliko ima nula. Za 10.000 brojeva, od kojih su pola nule, to je 15.000 upisa. <b>Memorija, O(1)</b>: jedan indeks.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("usize::from(x != 0)")} pretvara ${code("bool")} u 1 ili 0. Isto daje i ${code("(x != 0) as usize")}.</li>
        <li>${code("nums[write..]")} za ${code("write == nums.len()")} nije greška, nego prazan isečak. Program bi stao tek za veći početak.</li>
        <li>${concept("fill", "fill")} upisuje više nula odjednom, pa drugi prolaz skoro ništa ne košta.</li>
        <li>Potpis traži ${code("&mut Vec<i32>")}, iako je dovoljan isečak: dužina se ne menja. Biblioteka ima i kraći zapis, ${concept("retain", "retain")} pa ${code("resize")}.</li></ul>`],
    ],
  };

  // ---------- 4. zamena ----------
  const swap = {
    id: "zamena", tab: "4. Zamena", name: "Zamena sa prvom nulom", file: "swap", technique: ["Read and write pointers", "Stable partition"], title: "Blok nula klizi udesno", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Ista dva indeksa, ali se umesto upisa mesta zamene. Nula iz prednjeg dela odlazi tamo odakle je broj došao, pa drugi prolaz nije potreban.",
    pro: "Jedan prolaz, i u nizu su u svakom trenutku isti brojevi kao na početku", con: "Dva upisa po broju umesto jednog, pa je na dužim nizovima nešto sporije od popunjavanja",
    why: [["Prednost", "Radi i kad druga grupa nisu iste vrednosti: ništa se ne gubi, samo druga grupa ne čuva redosled."], ["Mana", "Prenosi nule kroz ceo niz, iako bi bilo dovoljno napisati ih jednom na kraju."]],
    frames({ nums }) {
      const a = nums.map((v, id) => ({ v, id })), n = a.length, f = [], once = onceOf();
      let w = 0;
      f.push({ a: [...a], r: 0, w, start: true, cap: "blok nula je prazan", hl: ["let mut write = 0;"], say: `Između ${code("write")} i ${code("read")} biće samo nule. Na početku je taj blok prazan, jer su oba indeksa na mestu 0.` });
      for (let r = 0; r < n; r++) {
        const x = a[r].v, at = w, done = r === n - 1;
        [a[at], a[r]] = [a[r], a[at]]; if (x !== 0) w++;
        const len = r + 1 - w;
        const say = x === 0
          ? once("zero", `Na mestu ${r} je nula. Zamena se izvrši i sada, ali ${at === r ? "mesto se menja samo sa sobom" : "menjaju se dve nule"}, pa se ne vidi ništa. ${code("write")} ostaje, i blok nula je duži za jedan.`, `Još jedna nula: blok ih sada ima ${len}.`)
          : at === r ? once("same", `${x} se menja sam sa sobom, jer ispred nema nula. Oba indeksa idu dalje.`, `${x} ostaje gde jeste.`)
            : once("move", `${x} menja mesto sa prvom nulom bloka, na mestu ${at}. Ona prelazi na mesto ${r}, dakle na kraj bloka. Blok je iste dužine, samo je kliznuo za jedno mesto udesno.`, `${x} ide na mesto ${at}, a nula na mesto ${r}.`);
        f.push({ a: [...a], r, w: at, moved: x !== 0, done, len, cap: `mesto ${r}: nula u bloku ima ${len}`, ...(done ? { answer: a.map((e) => e.v) } : {}), hl: ["nums.swap(write, read);", "write += usize::from(keep);"], say: `${say}${done ? ` Niz je pročitan do kraja, ${len ? "pa je blok nula tačno na kraju. Popunjavanje nije potrebno." : "a nula nije ni bilo."}` : ""}` });
      }
      return f;
    },
    draw(f) {
      const n = f.a.length, m = items(f.a, 90, (i, v) => (f.done ? (v === 0 ? "ghost" : "found") : f.start ? (i === 0 ? "active" : "idle") : f.moved && i === f.w ? "found" : i <= f.r ? (v === 0 ? "ghost" : "seen") : "idle"));
      m.push(above("read", f.r, n, 86), below("write", f.w, n, 172));
      return [...m, center("cap", 266, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Niz je u svakom trenutku podeljen na tri dela: sačuvani brojevi, blok nula, i ono što još nije pročitano. Broj koji naiđe treba da pređe ispred bloka. Dovoljno je da zameni mesto sa <b>prvom</b> nulom, jer su sve iste i blok posle toga izgleda isto.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: pre svakog kruga su na mestima od <code>write</code> do <code>read</code>, bez poslednjeg, samo nule. Na početku je taj deo prazan. Ako je novi broj nula, deo se produži njom. Ako nije, prva nula ode na njegovo mesto, a <code>write</code> pređe za jedan, pa su u delu opet samo nule. Brojevi prelaze ispred bloka onim redom kojim su pročitani.</p>`],
      ["Zašto sme bez pitanja", `
        <p>Kad je na mestu <code>read</code> nula, zamena spaja dve nule ili mesto samo sa sobom. Ni u jednom slučaju se niz ne menja. Zato uslov nije potreban oko zamene, nego samo za pomeranje granice, kao i u prethodnom rešenju.</p>
        <p>Uslov mora da se izračuna <b>pre</b> zamene. Posle nje je na mestu <code>read</code> nula, pa bi <code>write</code> stajao kad ne treba.</p>`],
      ["Zašto je redosled očuvan, a u holandskoj zastavi nije", `
        <p>U ${concept("holandska-zastava", "holandskoj zastavi")} se menja sa krajem niza, gde stoji nepoznat broj, i on preskoči sve između. Ovde se menja samo sa početkom bloka, a preko nula nema šta da se preskoči.</p>`],
      ["Kad bi druga grupa bila raznolika", `
        <p>Isti kod deli niz po bilo kom uslovu, na primer parni napred. Prva grupa ostaje uređena, a druga ne: njen prvi element svaki put prelazi na kraj. Kad i ona mora da sačuva redosled, potreban je drugi niz ili postupak u O(n log n), oba na stranici ${concept("stabilna-podela", "Stabilna podela")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, jedna zamena po broju, dakle 2n upisa. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-i-reverse", "swap")} sme da dobije dva ista mesta, i tada ne radi ništa.</li>
        <li>Dva upisa u isti niz preko dve promenljive reference prevodilac ne bi pustio. <code>swap</code> prima mesta, a ne reference, pa toga nema.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 283, title: "Move Zeroes", difficulty: "Lako", url: "https://leetcode.com/problems/move-zeroes/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: u programu su to dva reda, retain pa resize; kad i drugu grupu treba sačuvati, dovoljan je sort_by_key po uslovu, jer je stabilan",
      summary: "Premesti sve nule na kraj niza, u mestu, a ostalima sačuvaj redosled.",
      topics: ["Array"],
      techniques: ["Auxiliary array", "Brute force", "In-place modification", "Read and write pointers", "Stable partition", "Two pointers"],
      structures: ["Vec"],
      rust: ["copy_from_slice", "extend", "fill", "push and pop", "swap and reverse", "Vec::remove", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Nule svuda, i jedna do druge", values: { nums: "4, 0, 0, 7, 3, 0, 5" } },
        { label: "LeetCode 1", values: { nums: "0, 1, 0, 3, 12" } },
        { label: "LeetCode 2: samo nula", values: { nums: "0" } },
        { label: "Zamka: nule su već na kraju", values: { nums: "6, 2, 9, 0, 0" } },
        { label: "Bez nula, sa minusom", values: { nums: "-3, 8, -1, 5" } },
        { label: "Sve nule ispred", values: { nums: "0, 0, 0, 0, 1, 2, 3" } },
        { label: "Jedna nula na početku", values: { nums: "0, 1, 2, 3, 4, 5, 6, 7" } },
      ],
      parse(v) {
        const nums = v.nums.replace(/−/g, "-").split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return Number(t) || 0; });
        if (!nums.length || nums.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (nums.some((x) => x < -999 || x > 999)) throw new Error("nums: za prikaz brojevi moraju da budu od −999 do 999.");
        return { nums };
      },
      random(rnd) {
        const share = rnd();
        return { nums: range(1 + Math.floor(rnd() * MAX_N)).map(() => (rnd() < share ? 0 : Math.floor(rnd() * 199) - 99 || 1)) };
      },
      /** Nezavisno od scena: iste vrednosti, nijedan broj iza nule, a redosled brojeva kao u ulazu. */
      valid({ nums }, ans) {
        if (ans.length !== nums.length) return false;
        let at = 0;
        for (const x of nums) if (x !== 0 && ans[at++] !== x) return false;
        return ans.slice(at).every((x) => x === 0);
      },
    },
    scenes: [task, removePush, extraCopy, writeFill, swap],
    compare: {
      nLabel: "dužina niza",
      layouts: [["half", "pola nula, slučajno"], ["few", "oko 1 % nula"], ["many", "oko 99 % nula"], ["front", "sve nule ispred"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, jer bi isti raspored nula procesor naučio napamet. Pravljenje i oslobađanje ulaza se ne mere.",
      verdictTitle: "Izabrano: sabij i dopuni",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, h = at("half", N), w = at("few", N), m = at("many", N), fr = at("front", N), k = at("half", 10), names = { remove_push: "izvadi i dodaj", extra_copy: "nov niz", swap: "zamena" }, kinds = { half: "pola nula", few: "1 % nula", many: "99 % nula", front: "nule ispred" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.write_fill * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.write_fill)}`)));
        return `<p>O(n) vremena, O(1) memorije, i jedan upis po broju. Za ${num(N)} brojeva traje ${t(h.write_fill)} kad je pola nula, a ${t(w.write_fill)} kad ih skoro nema: raspored mu skoro ne smeta.</p>
        <ul><li><b>Zašto ne zamena:</b> ista složenost i jedan prolaz manje, a za ${num(N)} brojeva ${x(h.swap, h.write_fill)} puta sporija. Svaki broj znači dva upisa umesto jednog.</li>
        <li><b>Zašto ne nov niz:</b> ${x(h.extra_copy, h.write_fill)} puta sporije kad je pola nula i ${x(w.extra_copy, w.write_fill)} puta kad ih je malo, a uz to troši O(n) memorije, što zadatak ne dozvoljava.</li>
        <li><b>Zašto ne izvadi i dodaj:</b> za ${num(N)} brojeva sa pola nula ${t(h.remove_push)}, dakle ${x(h.remove_push, h.write_fill)} puta sporije. Sa 1 % nula razlika je ${x(w.remove_push, w.write_fill)} puta, jer vađenja ima samo stotinak.</li>
        <li><b>Koliko vredi upis bez pitanja:</b> isto rešenje sa <code>if</code> za ${num(N)} brojeva i slučajnu polovinu nula traje ${t(h.write_if)} umesto ${t(h.write_fill)}. Kad su sve nule ispred, pa je odgovor lako pogoditi, ${t(fr.write_if)} prema ${t(fr.write_fill)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini, ako se razlika do 3 % ne računa."} Kad je 99 % nula, grananje se pogađa skoro uvek, pa je oblik zamene sa <code>if</code> najbrži od svega merenog: ${t(m.swap_if)} prema ${t(m.write_fill)} za ${num(N)} brojeva. Za 10 brojeva sva tri linearna oblika traju kratko: ${t(k.write_fill)}, ${t(k.swap)} i, zbog zauzimanja memorije, ${t(k.extra_copy)}.</li></ul>`;
      },
      article: [
        ["Šta se kome dešava", `
          <table><thead><tr><th>rešenje</th><th>koliko puta se broj premesti</th><th>upisa</th><th>gde su nule usput</th></tr></thead><tbody>
          <tr><td>izvadi i dodaj</td><td>jednom za svaku nulu ispred njega</td><td>do n²/2</td><td>na kraju niza</td></tr>
          <tr><td>nov niz</td><td>dvaput</td><td>2n</td><td>nigde, dopišu se</td></tr>
          <tr><td>sabij i dopuni</td><td>jednom</td><td>n + broj nula</td><td>nigde, dopišu se</td></tr>
          <tr><td>zamena</td><td>jednom</td><td>2n</td><td>u bloku iza sačuvanih</td></tr></tbody></table>`],
        ["Dodatno pitanje: najmanje operacija", `
          <p>Ako se broje <b>upisi</b>, najbolja je zamena sa dva uslova: samo kad broj nije nula, i samo kad <code>write</code> i <code>read</code> nisu isto mesto. Tada niz bez nula ne dobije nijedan upis. To je odgovor koji se na ovo pitanje obično očekuje.</p>
          <p>Ako se meri <b>vreme</b>, odgovor je drugačiji. Upis u memoriju koja je već u kešu je jeftin, a pogrešno pogođeno grananje nije. Zato rešenje sa više upisa na slučajnom rasporedu bude brže. Broj upisa postaje važan kad je upis skup: zapis na disk, red u bazi, ili objekat čija kopija zauzima memoriju.</p>`],
        ["Kako to izgleda u stvarnom programu", `
          <pre>let n = nums.len();
nums.retain(|&x| x != 0);
nums.resize(n, 0);</pre>
          <p>Isti postupak kao izabrano rešenje, samo što petlju piše biblioteka. Kad i elementi druge grupe nose podatke, na primer završeni zadaci koji treba da odu na dno spiska, uzmi stabilno sortiranje po uslovu:</p>
          <pre>tasks.sort_by_key(|task| task.done);</pre>
          <p>Redosled u obe grupe ostaje, jer je <code>false</code> manje od <code>true</code>, a <code>sort_by_key</code> ne menja mesta jednakima. <code>sort_unstable_by_key</code> to ne obećava.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isti oblici sa <code>if</code>.</b> Ideja je ista, pa nemaju svoju scenu, ali su izmereni i brojke su gore.</li>
          <li><b>Stabilno sortiranje</b> po pitanju „da li je nula“. Tačno i u jednom redu, i zato služi kao uzor u testovima. Za dve grupe, od kojih je jedna sama nula, radi više nego što treba i zauzima pomoćnu memoriju.</li>
          <li><b>Zamena sa krajem niza</b>, kao u zadatku 27. Kvari redosled, što pokazuje i scena „Zadatak“.</li>
          <li><b>Mehurići</b>: nula se menja sa susedom dok ne stigne do kraja. Isti broj koraka kao vađenje, samo bez brzog pomeranja celog bloka.</li></ul>`],
      ],
    },
  });
})();
