// Shuffle an Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 8;
  const show = (v) => String(v).replace("-", "−");
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));

  // ---------- generator: isti postupak kao `next` i `below` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    const next = () => {
      state = (state + 0x9E3779B97F4A7C15n) & MASK;
      let z = state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
      return z ^ (z >> 31n);
    };
    const below = (n) => {
      const big = BigInt(n);
      for (;;) {
        const wide = next() * big, low = wide & MASK;
        if (low >= big || low >= (1n << 64n) % big) return Number(wide >> 64n);
      }
    };
    return { next, below };
  }
  /** Ispravno mešanje; koristi ga scena „Zadatak“. */
  const mix = (nums, below) => { const a = [...nums]; for (let i = 0; i < a.length - 1; i++) { const k = i + below(a.length - i); [a[i], a[k]] = [a[k], a[i]]; } return a; };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const STEP = 78, NW = 66, X = (i, n) => (W - (n * STEP - (STEP - NW))) / 2 + i * STEP, mid = (i, n) => X(i, n) + NW / 2;
  /** Red brojeva; broj nosi svoju vrednost kao key, pa se vidi kuda ide. */
  const row = (nums, n, y, look, sub = true) => nums.map((v, i) => mark.cell("v" + v, X(i, n), y, NW, 40, show(v), { size: 16, ...(sub ? { sub: String(i) } : {}), state: look(v, i) ?? "idle" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki raspored mora da bude jednako verovatan", height: 270,
    lead: "Dat je niz različitih brojeva. <b>shuffle</b> vraća njegov slučajan raspored, a <b>reset</b> početni. Svih n! rasporeda mora da ima istu šansu.",
    frames({ nums, seed }) {
      const n = nums.length, { below } = generator(seed), a = mix(nums, below), b = mix(nums, below), f = [];
      let ways = 1; for (let i = 2; i <= n; i++) ways *= i;
      f.push({ now: nums, line: "početni niz", say: `Broj elemenata: ${n}. Klasa ga pamti, jer će ${code("reset")} tražiti baš ovaj redosled.` });
      f.push({ now: a, line: "shuffle()", say: `Prvo mešanje. Isti su brojevi, samo na drugim mestima${n === 1 ? "; ovde drugog mesta nema" : ""}. Nijedan se ne gubi i ne ponavlja.` });
      f.push({ now: b, line: "shuffle(), ponovo", say: `Drugo mešanje kreće opet od početnog niza i ne zavisi od prvog. Sme da ispadne bilo šta, pa i isti raspored.` });
      f.push({ now: nums, line: "reset()", say: `${code("reset")} vraća početni redosled. Zato mešanje radi nad kopijom, a original se ne dira.` });
      f.push({ now: nums, ways: true, done: true, answer: a, line: `rasporeda ima ${ways.toLocaleString("sr-Latn")}`, say: n === 1 ? `Jedan broj ima samo jedan raspored, pa je ovde svako pravilo pošteno.` : `Na prvo mesto može da dođe bilo koji od ${n}, na sledeće bilo ko od preostalih, i tako do kraja. Ukupno rasporeda: ${code(`${n}! = ${ways}`)}. Traži se da <b>svaki</b> ima šansu ${code(`1/${ways}`)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [center("t", 32, f.line), ...row(f.now, n, 60, () => (f.done ? "idle" : f.now === nums ? "seen" : "found"))];
      if (f.ways) m.push(label("wl", W / 2, 162, "koliko brojeva može da dođe na to mesto", { anchor: "middle" }), ...range(n).map((i) => mark.cell("w" + i, X(i, n), 176, NW, 34, String(n - i), { size: 15, state: "active" })), ...range(n - 1).map((i) => mark.text("x" + i, X(i, n) + NW + 6, 198, "·", { anchor: "middle", size: 16 })), label("wn", W / 2, 240, "svi se množe, jer je izbor za svako mesto nezavisan od toga ko je levo", { anchor: "middle", size: 13 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("Solution")} dobije niz različitih brojeva. ${code("shuffle()")} vraća slučajan raspored tih brojeva, a ${code("reset()")} niz kakav je bio na početku:</p>
        <pre>niz [1, 2, 3]
shuffle()  -> na primer [3, 1, 2]
reset()    -> [1, 2, 3]
shuffle()  -> na primer [1, 3, 2]</pre>
        <p>Brojeva je od 1 do 50, svaki između −1.000.000 i 1.000.000, a poziva najviše 10.000.</p>`],
      ["Šta tačno znači pošteno", `<p>Nije dovoljno da svaki broj ima istu šansu za svako mesto. Zamisli da se niz samo zavrti za slučajan broj mesta. Tada svaki broj dolazi na svako mesto jednako često, a ipak se pojavljuje samo n rasporeda od mogućih n!. Traži se da <b>svaki raspored</b> ima istu šansu.</p>`],
      ["Koliko je to rasporeda", `<p>Za tri broja 6, za deset 3.628.800, a za 52 karte više nego što ima atoma na Zemlji. Zato se pravilnost mešanja ne može proveriti gledanjem rezultata. Mora da se dokaže, ili da se za mali n prebroje svi ishodi, kao u kartici ${code("Zamka")}.</p>`],
      ["Gde se to sreće", `<p>Redosled pitanja u testu, pesama u spisku, igrača u kolu. Podela podataka na deo za učenje i deo za proveru. Slučajan redosled servera, da ne bi svi klijenti prvo zvali istog.</p>`],
      ["Slučajni brojevi", `<p>Generator je isti kao u zadatku ${problem("0380", "insert_delete_getrandom_o1", "zadatak", "380")}: kratak, bez spoljnog paketa, sa semenom koje može da se zada. Kako radi, piše na stranici ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
    ],
  };

  // ---------- 1. izvlačenje iz spiska ----------
  const draw = {
    id: "izvlacenje", tab: "1. Izvlačenje", name: "Izvlačenje iz spiska", file: "draw_from_list", technique: ["Simulation"], title: "Kao cedulje iz šešira: ko je izvučen, ne vraća se", height: 280,
    time: "O(n²)", space: "O(n)",
    lead: "Svi brojevi su u spisku preostalih. Izvuče se slučajan, <b>izvadi</b> iz spiska i dopiše na kraj rezultata. Kad se spisak isprazni, rezultat je gotov.",
    pro: "Vidi se na prvi pogled da je pošteno", con: "Posle svakog vađenja svi iza rupe se pomere za jedno mesto",
    why: [["Prednost", "Doslovno je ono što se radi sa ceduljama u šeširu, pa dokaz nije potreban."], ["Mana", "Dva niza, i u proseku oko n²/4 pomeranja."]],
    frames({ nums, seed }) {
      const n = nums.length, { below } = generator(seed), rest = [...nums], mixed = [], told = {}; let moved = 0;
      const f = [{ rest: [...rest], mixed: [], hl: ["let mut rest = self.original.clone();"], line: `preostalo: ${n}`, say: `Gore su preostali, dole rezultat. Spisak preostalih je kopija, da bi original ostao za ${code("reset")}.` }];
      while (rest.length) {
        const k = below(rest.length), v = rest[k];
        f.push({ rest: [...rest], mixed: [...mixed], pick: v, hl: ["let k = self.below(rest.len());"], line: `k = ${k} od mogućih ${rest.length}`, say: `Bira se mesto od 0 do ${rest.length - 1}, i ispalo je ${k}. Na njemu je ${show(v)}.${never(told, "p", ` Svaki preostali ima šansu ${code(`1/${rest.length}`)}.`)}` });
        rest.splice(k, 1); mixed.push(v); const shift = rest.length - k; moved += shift;
        f.push({ rest: [...rest], mixed: [...mixed], fresh: v, from: k, hl: ["mixed.push(rest.remove(k));"], line: `pomereno: ${shift}, ukupno ${moved}`, say: `${show(v)} prelazi u rezultat. ${shift ? `Iza rupe: ${numbers(shift)}, i ${plural(shift, "pomera se", "pomeraju se", "pomera se")} ulevo.${never(told, "s", " To je posao koji sledeća rešenja izbegavaju.")}` : rest.length ? "Bio je poslednji, pa se niko ne pomera." : "Spisak je prazan."}` });
      }
      f.push({ rest: [], mixed: [...mixed], done: true, answer: [...mixed], hl: ["while !rest.is_empty() {"], line: `pomeranja ukupno: ${moved}`, say: `Rezultat je gotov. Šanse su bile ${code(range(n).map((i) => `1/${n - i}`).join(" · "))}, a to je baš ${code(`1/${n}!`)}, ma koji raspored da je ispao.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [center("t", 28, f.line), label("rl", 12, 56, "preostali"), ...range(n).map((i) => mark.cell("g" + i, X(i, n), 68, NW, 40, "", { state: "ghost" })), ...f.rest.map((v, i) => mark.cell("v" + v, X(i, n), 68, NW, 40, show(v), { size: 16, sub: String(i), state: v === f.pick ? "active" : f.from != null && i >= f.from ? "compare" : "idle" })),
        label("ml", 12, 166, "rezultat"), ...range(n).map((i) => mark.cell("h" + i, X(i, n), 178, NW, 40, "", { state: "ghost" })), ...f.mixed.map((v, i) => mark.cell("v" + v, X(i, n), 178, NW, 40, show(v), { size: 16, sub: String(i), state: v === f.fresh || f.done ? "found" : "seen" }))];
    },
    article: [
      ["Ideja", `<p>Slučajan raspored se gradi sleva nadesno. Na svako mesto dolazi neko od onih koji još nisu izvučeni, sa jednakom šansom. To je ${concept("simulacija", "simulacija")} izvlačenja cedulja iz šešira.</p>`],
      ["Zašto je svaki raspored jednako verovatan", `<p>Uzmi bilo koji raspored. Da bi ispao, prvo izvlačenje mora da pogodi jedan određeni broj od n, drugo jedan od n − 1, i tako do kraja. Proizvod je ${code("1/n · 1/(n−1) · … · 1/1 = 1/n!")}, a isti je za svaki raspored.</p>`],
      ["Zašto je sporo", `<p>${concept("vec-remove", "Vec::remove")} zatvara rupu tako što sve iza nje pomeri za jedno mesto. U proseku je to pola preostalih, pa ukupno oko ${code("n²/4")}. Za 50 brojeva je to oko 600 pomeranja, i jedva se primeti, jer se memorija pomera u velikim komadima. Za 100.000 brojeva bi bilo dve i po milijarde.</p>`],
      ["Pogled ka boljem rešenju", `<p>Redosled preostalih nije važan, pa rupa ne mora da se zatvara pomeranjem. Dovoljno je da u nju pređe bilo ko, na primer prvi ili poslednji od preostalih. Kad se to primeti, vidi se i da drugi niz nije potreban: izvučeni tačno popunjavaju mesta koja se oslobađaju. To je Fišer-Jejtsov postupak.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> po mešanju, od čega je n slučajnih brojeva. <b>Memorija, O(n):</b> kopija i rezultat, dva niza umesto jednog.</p>`],
    ],
  };

  // ---------- 2. slučajni ključevi ----------
  const keyed = {
    id: "kljucevi", tab: "2. Slučajni ključevi", name: "Uređivanje po slučajnom ključu", file: "random_keys", technique: ["Sorting"], title: "Svakom broju slučajan ključ, pa uredi po ključu", height: 200,
    time: "O(n log n)", space: "O(n)",
    lead: "Svaki broj dobije svoj slučajan ključ, kao kad svako u redu izvuče broj. Zatim se svi <b>poređaju po ključu</b>. Ko je dobio najmanji, prvi je.",
    pro: "Jedan prolaz i gotovo sortiranje; radi i u bazi i nad podacima na više računara", con: "Sortiranje radi više nego što je potrebno, a ključevi zauzimaju dodatnu memoriju",
    why: [["Prednost", "Ključ može da se dodeli svakom redu posebno, bez pristupa ostalima."], ["Mana", "Tačno je samo dok su ključevi različiti; sa 64 bita je sudar zanemarljivo redak."]],
    frames({ nums, seed }) {
      const n = nums.length, { next } = generator(seed), keys = new Map(), told = {};
      const text = (k) => { const v = Number((k * 1000n) >> 64n); return `0,${String(v).padStart(3, "0")}`; };
      const f = [{ now: nums, keys: {}, line: "ključeva još nema", hl: ["let mut keyed: Vec<(u64, i32)> ="], say: `Umesto da se bira ko ide na koje mesto, svakom broju će se dodeliti slučajan ključ. O rasporedu će odlučiti ključevi.` }];
      const shown = {};
      nums.forEach((v, i) => { const k = next(); keys.set(v, k); shown[v] = text(k); f.push({ now: nums, keys: { ...shown }, on: v, line: `ključ za ${show(v)}: ${shown[v]}`, hl: ["self.original.iter().map(|&x| (self.next(), x)).collect();"], say: `${show(v)} dobija ključ ${shown[v]}.${i === 0 ? " Ključ je ceo broj od 64 bita; na slici je prikazan kao razlomak, sa tri decimale." : i === 1 ? " Ključ se bira jednom i više se ne menja." : ""}` }); });
      const sorted = [...nums].sort((a, b) => (keys.get(a) < keys.get(b) ? -1 : 1));
      f.push({ now: sorted, keys: shown, moved: true, line: "uređeno po ključu", hl: ["keyed.sort_unstable_by_key(|&(key, _)| key);"], say: `Parovi se urede po ključu, od najmanjeg.${never(told, "s", " Vrednosti brojeva se ne porede nijednom, pa redosled ne zavisi od njih.")}` });
      f.push({ now: sorted, keys: {}, done: true, answer: sorted, line: "ključevi se odbace", hl: ["keyed.into_iter().map(|(_, x)| x).collect()"], say: `Ostaju samo brojevi. Svaki redosled ključeva je jednako verovatan, pa je i svaki raspored brojeva jednako verovatan.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [center("t", 32, f.line), ...row(f.now, n, 62, (v) => (f.done || f.moved ? "found" : v === f.on ? "active" : "idle"), false)];
      f.now.forEach((v, i) => m.push(mark.cell("k" + v, X(i, n), 108, NW, 30, f.keys[v] ?? "", { size: 13, state: f.keys[v] ? (v === f.on ? "active" : "seen") : "ghost" })));
      return [...m, label("kl", W / 2, 172, "gore broj, dole njegov slučajan ključ", { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Slučajan redosled je isto što i uređen redosled slučajnih ključeva. Tako mešanje postaje ${concept("sortiranje", "sortiranje")}, za koje već postoji gotova funkcija.</p>`],
      ["Zašto je pošteno", `<p>Ključevi su nezavisni i svi iz iste raspodele. Ako se dva broja zamene, ništa se u šansama ne menja, pa nijedan redosled ključeva nije u prednosti. Pošto ima n! redosleda, svaki ima šansu 1/n!, pod uslovom da su ključevi <b>različiti</b>.</p>`],
      ["Kad su ključevi jednaki", `<p>Tada o redosledu odlučuje sortiranje, a ne slučaj. Sa ključem od 64 bita i 50 brojeva šansa da se neka dva poklope je oko jedan prema 15 hiljada biliona. Sa ključem od 8 bita, naprotiv, poklapanje bi bilo skoro sigurno, i rezultat bi vukao ka početnom redu.</p>`],
      ["Zamka: slučajno poređenje umesto slučajnog ključa", `<p>Poznata prečica je sortirati sa funkcijom koja za svaka dva broja baci novčić. To nije isto. Odgovori tada protivreče jedan drugom (a ispred b, b ispred c, c ispred a), pa raspodela zavisi od algoritma sortiranja i nije ravnomerna. U Rustu ${code("sort_by")} traži doslednu funkciju, a kad primeti da nije takva, sme i da prekine program. Ključ se zato izvlači <b>jednom po broju</b>, pre sortiranja. Ni ${code("sort_by_key")} sa izvlačenjem u samom ključu nije dobar, jer funkciju za ključ zove više puta za isti broj.</p>`],
      ["Kad je ovo pravi izbor", `<p>Kad podaci nisu u jednom nizu u memoriji. U SQL-u je to ${code("ORDER BY RANDOM()")}. Kad su redovi na više računara, svaki računar svojima dodeli ključeve, a zajedničko sortiranje uradi ostalo. Fišer-Jejtsov postupak traži pristup bilo kom mestu u nizu, pa se tu ne može primeniti.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n).</b> <b>Memorija, O(n):</b> par od ključa i broja zauzima 16 bajtova, četiri puta više od samog broja.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} ne čuva red jednakih. Ovde to ne smeta, jer jednakih ključeva praktično nema.</li><li>Tip ${code("Vec<(u64, i32)>")} mora da se napiše, da bi ${code("collect")} znao šta pravi.</li></ul>`],
    ],
  };

  // ---------- 3. Fišer-Jejts ----------
  const fisher = {
    id: "fiser_jejts", tab: "3. Fišer-Jejts", name: "Fišer-Jejtsovo mešanje", file: "fisher_yates", best: true, technique: ["Fisher-Yates shuffle"], title: "Na svako mesto redom slučajan od preostalih, zamenom u istom nizu", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Isto izvlačenje kao iz šešira, ali u jednom nizu. Levo od mesta i su izvučeni, a od i nadalje preostali. Izabrani <b>zameni mesto</b> sa onim koji stoji na i.",
    pro: "Jedan slučajan broj i jedna zamena po mestu", con: "Granice izbora su osetljive: pogrešne i dalje daju rezultat koji izgleda dobro",
    why: [["Zašto ovo", "Svaki raspored je tačno jednako verovatan, a posla je najmanje moguće: n − 1 bacanje."], ["Memorija", "Dodatni niz je samo rezultat koji se ionako vraća. Kad original ne treba, meša se u mestu, bez ičega."]],
    frames({ nums, seed }) {
      const n = nums.length, { below } = generator(seed), a = [...nums], told = {}, f = [{ now: [...a], i: 0, line: "kopija početnog niza", hl: ["let mut nums = self.original.clone();"], say: `Radi se nad kopijom. Na početku nijedno mesto nije rešeno, i svi brojevi su „u šeširu“.` }];
      for (let i = 0; i < n - 1; i++) {
        const k = i + below(n - i), v = a[k], w = a[i];
        f.push({ now: [...a], i, k, line: `i = ${i}, bira se od ${i} do ${n - 1}: k = ${k}`, hl: ["let k = i + self.below(nums.len() - i);"], say: `Za mesto ${i} bira se neko od ${numbers(n - i)}, od mesta ${i} nadalje. Ispalo je ${k}, a tu je ${show(v)}.${never(told, "r", " Mesto i je i samo u izboru: broj sme da ostane gde jeste.")}${i === 1 ? " Levo se više ne bira, jer je ono što je tamo već izvučeno." : ""}` });
        [a[i], a[k]] = [a[k], a[i]];
        f.push({ now: [...a], i: i + 1, fresh: i, back: k === i ? null : k, line: k === i ? `${show(v)} ostaje na mestu ${i}` : `${show(v)} i ${show(w)} menjaju mesta`, hl: ["nums.swap(i, k);"], say: k === i ? `Izabran je baš broj koji je već na mestu ${i}, pa se ne pomera niko. I to je izvlačenje kao i svako drugo.` : `${show(v)} dolazi na mesto ${i} i tu ostaje. ${show(w)} prelazi na njegovo staro mesto, među preostale.${never(told, "w", " Rupa je popunjena jednom zamenom, bez pomeranja ostalih.")}` });
      }
      f.push({ now: [...a], i: n, done: true, answer: [...a], line: "gotovo", hl: ["for i in 0..nums.len().saturating_sub(1) {"], say: n === 1 ? `Jedan broj ima samo jedan raspored, pa bacanja i nema.` : `Poslednjem broju ostaje jedno jedino mesto, pa se za njega ne baca. Ukupno bacanja: ${n - 1}, a zamena najviše toliko.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [center("t", 32, f.line), ...row(f.now, n, 96, (v, j) => (f.done || j === f.fresh ? "found" : j === f.k ? "active" : j === f.back ? "compare" : j < f.i ? "seen" : "idle"))];
      if (f.k != null && f.k !== f.i) m.push(mark.arc("s", mid(f.i, n), mid(f.k, n), 94, { state: "active", lift: 28 }));
      if (!f.done) {
        const y = 182;
        if (f.i > 0) m.push(mark.cell("done", X(0, n), y, f.i * STEP - 12, 28, f.i > 1 ? "izvučeni" : "", { size: 13, state: "seen" }));
        if (f.i < n) m.push(mark.cell("rest", X(f.i, n), y, (n - f.i) * STEP - 12, 28, n - f.i > 1 ? "preostali" : "", { size: 13, state: "ghost" }));
      }
      return m;
    },
    article: [
      ["Ideja", `<p>Izvlačenje iz spiska ima dva niza, a u svakom trenutku izvučenih i preostalih zajedno ima tačno n. Zato oba staju u jedan: levo izvučeni, desno preostali, a granica je i. Izvući nekog znači dovesti ga na mesto i. Onaj ko je tu bio prelazi na upražnjeno mesto. Postupak nosi ime ${concept("fiser-jejtsovo-mesanje", "Fisher-Yates shuffle")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre koraka i važi: na mestima 0 do i − 1 su izvučeni, a od i nadalje preostali, bilo kojim redom. Izbor k je ravnomeran među n − i preostalih, a to je isto izvlačenje kao iz šešira. Redosled preostalih se menja, ali on nije važan, jer se bira ravnomerno.</p>
        <p>Drugi pogled je brojanje. Nizova bacanja ima ${code("n · (n−1) · … · 2 = n!")}, i svaki daje drugačiji raspored. Rasporeda je takođe n!. Dakle svaki raspored izlazi iz <b>tačno jednog</b> niza bacanja.</p>`],
      ["Zamka: od kog mesta se bira", `
        <ul><li><b>Od svih n mesta:</b> i već rešena mesta se diraju, i raspodela nije ravnomerna. Slika je u kartici ${code("Zamka")}.</li>
        <li><b>Od i + 1:</b> nijedan broj ne sme da ostane na svom mestu. Dobijaju se samo rasporedi koji su jedan veliki krug, i ima ih ${code("(n−1)!")} umesto n!. To je poznat postupak (Satolov), ali za drugi zadatak.</li></ul>`],
      ["Prvih k", `<p>Posle k koraka prvih k mesta je slučajan izbor od k različitih brojeva, u slučajnom redosledu. Ako treba samo deset od milion, stane se posle deset koraka. To je bolje od desetostrukog nezavisnog izvlačenja, gde isti broj može da ispadne dvaput.</p>`],
      ["Složenost", `<p><b>Vreme, O(n):</b> n − 1 slučajan broj i najviše toliko zamena. <b>Memorija, O(n)</b> samo zato što se vraća nov niz; samo mešanje ne traži ništa. Za najveći ulaz, 10.000 poziva sa 50 brojeva, to je pola miliona koraka.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("swap-i-reverse", "swap")} prima dva mesta i dozvoljava da budu ista, pa poseban slučaj nije potreban.</li><li>${code("saturating_sub(1)")} čuva prazan niz: ${code("0 - 1")} bi kod ${code("usize")} prekinulo program.</li><li>${code("shuffle")} dobija ${code("&self")}, pa je stanje generatora u ${code("Cell")}. Kako to radi, piše na stranici <a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>.</li></ul>`],
    ],
  };

  // ---------- 4. zamka ----------
  const ORDERS = ["123", "132", "213", "231", "312", "321"];
  /** Prolazi sva bacanja za tri broja; `first(i)` je najmanje dozvoljeno mesto. Vraća broj ishoda po rasporedu, posebno za svako prvo bacanje. */
  function outcomes(first) {
    const by = [];
    const go = (a, i, t) => { if (i === 3) { by[t][ORDERS.indexOf(a.join(""))]++; return; } for (let k = first(i); k < 3; k++) { const b = [...a]; [b[i], b[k]] = [b[k], b[i]]; if (i === 0) by[k] = Array(6).fill(0); go(b, i + 1, i === 0 ? k : t); } };
    go([1, 2, 3], 0, 0);
    return by;
  }
  const trap = {
    id: "zamka", tab: "Zamka", title: "Zamena sa bilo kojim mestom: 27 ishoda ne može na 6 jednakih delova", height: 360,
    lead: "Jedan red drugačije: umesto od preostalih, k se bira od <b>svih</b> mesta. Rezultat i dalje izgleda izmešano. Za tri broja mogu da se prebroje svi ishodi, i vidi se da nije pošteno.",
    frames(input) {
      const wrong = outcomes(() => 0), right = outcomes((i) => i), sum = (rows) => ORDERS.map((_, j) => rows.reduce((s, r) => s + r[j], 0)), all = sum(wrong), f = [];
      f.push({ bars: Array(6).fill(0), of: 27, line: "tri broja, tri bacanja od po tri mesta", say: `Brojevi 1, 2, 3, i šest mogućih rasporeda. Pogrešno pravilo za svako od tri mesta baca od 0 do 2, pa nizova bacanja ima ${code("3 · 3 · 3 = 27")}. Svi su jednako verovatni.` });
      wrong.forEach((_, k) => f.push({ bars: sum(wrong.slice(0, k + 1)), add: wrong[k], of: 27, line: `prvo bacanje ${k}: još 9 ishoda`, say: k === 0 ? `Prvo su prebrojani ishodi u kojima je prvo bacanje 0. Ostala dva bacanja daju 9 mogućnosti, i svaka završi u jednom rasporedu.` : k === 1 ? `Još 9 ishoda, sa prvim bacanjem 1. Stupci rastu nejednako.` : `I poslednjih 9. Svih 27 ishoda je raspoređeno.` }));
      f.push({ bars: all, of: 27, final: true, line: "pogrešno pravilo: 5 ili 4 od 27", say: `Tri rasporeda izlaze ${all[1]} puta, a tri ${all[0]} puta. Jednako ne može ni da bude: <b>27 nije deljivo sa 6</b>. Raspored 132 je za četvrtinu češći od 123.` });
      f.push({ bars: sum(right), of: 6, final: true, answer: fisher.frames(input).at(-1).answer, line: "ispravno pravilo: svaki tačno jednom", say: `Kad se bira samo od preostalih, nizova bacanja je ${code("3 · 2 · 1 = 6")}. Svaki daje drugi raspored, pa svaki ima tačno ${code("1/6")}.` });
      return f;
    },
    draw(f) {
      const BASE = 268, CW = 96, x = (j) => (W - 6 * 112 + 16) / 2 + j * 112, unit = f.of === 27 ? 36 : 162, m = [center("t", 32, f.line)];
      ORDERS.forEach((o, j) => {
        const h = Math.max(2, f.bars[j] * unit), odd = f.final && f.of === 27 && f.bars[j] === 5;
        m.push(mark.cell("b" + j, x(j), BASE - h, CW, h, "", { over: true, state: f.final ? (f.of === 6 ? "found" : odd ? "compare" : "active") : "seen" }), mark.text("n" + j, x(j) + CW / 2, BASE + 15, `${f.bars[j]}/${f.of}`, { anchor: "middle", size: 14 }), mark.cell("o" + j, x(j), 288, CW, 34, [...o].join(" "), { size: 15, state: "idle" }));
      });
      if (f.of === 27 && f.final) m.push(mark.link("avg", x(0) - 14, BASE - 4.5 * unit, x(5) + CW + 14, BASE - 4.5 * unit, { state: "ghost" }));
      return [...m, label("l", W / 2, 346, f.of === 27 && f.final ? "raspored; crta je poštena visina, 4,5 od 27" : "raspored", { anchor: "middle" })];
    },
    article: [
      ["Dokaz da ne može da bude pošteno", `<p>Pogrešno pravilo ima ${code("n · n · … · n = nⁿ")} jednako verovatnih nizova bacanja, a rasporeda je n!. Da bi svi rasporedi bili jednako verovatni, ${code("nⁿ")} bi moralo da bude deljivo sa n!. Za n veće od 2 to nikad nije: n! je deljivo sa n − 1, a ${code("nⁿ")} nije, jer n i n − 1 nemaju zajednički delilac veći od 1.</p>`],
      ["Zašto se ne primeti", `<p>Svi rasporedi se pojavljuju, brojevi su očigledno pomešani, a kod tri broja svaki raspored odstupa od poštene šanse za samo jedanaest procenata. Za dva broja je pravilo čak i tačno: 4 ishoda na 2 rasporeda. Zato test sa dva broja prolazi, a test „da li su isti brojevi unutra“ ne otkriva ništa ni za hiljadu.</p>`],
      ["Kako test ovo hvata", `<p>Za mali n se prođu <b>svi</b> nizovi bacanja, kao na slici, i prebroje rasporedi. Tu nema slučajnosti: ispravno pravilo za pet brojeva daje svaki od 120 rasporeda tačno jednom. Za samu klasu, gde se bacanja ne mogu zadati, meša se 120.000 puta četiri broja i računa se hi-kvadrat. Ispravna rešenja prolaze, a pogrešno pravilo pređe granicu više od dvadeset puta.</p>`],
      ["Šteta u stvarnom programu", `<p>U kartaškoj igri neki rasporedi špila izlaze primetno češće, i ko to zna, ima prednost. Kod podele podataka na učenje i proveru, neki redovi sistematski završavaju na istoj strani. Ispravka je jedna reč u kodu: donja granica i umesto 0.</p>`],
      ["Srodna greška", `<p>U zadatku ${problem("0382", "linked_list_random_node", "ista_sansa", "Linked List Random Node")} novčić za svaki čvor daje prednost kraju liste. U oba slučaja svaki pojedinačni izbor jeste ravnomeran, ali broj mogućnosti nije onaj koji treba u tom koraku.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 384, title: "Shuffle an Array", difficulty: "Srednje", url: "https://leetcode.com/problems/shuffle-an-array/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Slučajan raspored niza, tako da je svih n! rasporeda jednako verovatno.",
      topics: ["Array", "Math", "Permutations", "Random numbers"],
      techniques: ["Fisher-Yates shuffle", "Simulation", "Sorting"],
      structures: ["Array", "Vec"],
      rust: ["Vec::remove", "clone", "impl and methods", "into_iter", "sort_unstable_by_key", "swap and reverse", "wrapping_add"],
    },
    input: {
      fields: [{ id: "nums", label: "niz", size: 34 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "Šest brojeva", values: { nums: "10, 20, 30, 40, 50, 60", seed: "4" } },
        { label: "LeetCode primer", values: { nums: "1, 2, 3", seed: "1" } },
        { label: "Broj ostaje na svom mestu", values: { nums: "10, 20, 30, 40, 50, 60", seed: "3" } },
        { label: "Jedan broj", values: { nums: "7", seed: "1" } },
        { label: "Osam, sa negativnima", values: { nums: "-8, 0, 15, -23, 42, 4, 16, 99", seed: "12" } },
      ],
      parse(q) {
        const parts = q.nums.replace(/[[\]]/g, "").split(/[,\s]+/).filter(Boolean);
        if (!parts.length || parts.length > MAX) throw new Error(`niz: od 1 do ${MAX} brojeva, razdvojenih zarezom.`);
        const nums = parts.map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`niz: „${LC.esc(t)}“ nije ceo broj.`);
          const v = Number(t) || 0;
          if (Math.abs(v) > 9999) throw new Error("niz: za prikaz su brojevi od −9999 do 9999.");
          return v;
        });
        if (new Set(nums).size !== nums.length) throw new Error("niz: svi brojevi treba da budu različiti, kako zadatak garantuje.");
        const seed = Number(q.seed);
        if (!Number.isInteger(seed) || seed < 0 || seed > 999999) throw new Error("seme: ceo broj od 0 do 999999.");
        return { nums, seed };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), count = 1 + r(MAX), nums = new Set();
        while (nums.size < count) nums.add(r(19999) - 9999);
        return { nums: [...nums], seed: r(1000) };
      },
      /** Nezavisno od scena: isti brojevi, svaki tačno jednom. */
      valid: ({ nums }, got) => got.length === nums.length && nums.every((v) => got.includes(v)),
    },
    scenes: [task, draw, keyed, fisher, trap],
    compare: {
      nLabel: "brojeva",
      layouts: [["shuffle", "jedno mešanje"]],
      benchNote: "Vreme je za jedno <code>shuffle</code>, zajedno sa kopiranjem početnog niza i oslobađanjem rezultata. Zadatak dozvoljava najviše 50 brojeva; veće dužine pokazuju kako vreme raste. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K.",
      verdictTitle: "Izabrano: Fišer-Jejtsovo mešanje",
      verdict(bench, num) {
        const at = (n) => bench.shuffle.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { draw_from_list: "izvlačenje", random_keys: "slučajni ključevi" };
        const loses = Object.keys(names).flatMap((v) => { const rows = bench.shuffle.filter((r) => r[v] < r.fisher_yates * 0.95); return rows.length ? [`${names[v]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[v])} prema ${t(r.fisher_yates)})`).join(", ")}`] : []; });
        const top = at(50), big = at(100000), small = at(10);
        return `<p>Sva tri rešenja su poštena, a ovo jedino radi u O(n). Za najveći niz iz zadatka, 50 brojeva, jedno mešanje traje ${t(top.fisher_yates)}.</p>
        <ul><li><b>Zašto ne izvlačenje iz spiska:</b> isti broj bacanja, ali i drugi niz i pomeranje posle svakog vađenja: ${t(top.draw_from_list)} za 50 brojeva, ${x(top.draw_from_list, top.fisher_yates)} puta duže. Za 100.000 je ${t(big.draw_from_list)} prema ${t(big.fisher_yates)}.</li>
        <li><b>Zašto ne slučajni ključevi:</b> sortiranje je posao koji ne treba: ${t(top.random_keys)} za 50 brojeva, a ${t(big.random_keys)} za 100.000. Uz to troši još 16 bajtova po broju.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj dužini"}.</li>
        <li><b>Koliko košta kopija:</b> isto mešanje u mestu, bez novog niza, za deset brojeva traje ${t(small.in_place)} umesto ${t(small.fisher_yates)}, a za 50 ${t(top.in_place)} umesto ${t(top.fisher_yates)}. Zadatak traži da original ostane, pa kopija mora da postoji.</li></ul>
        <p>Ostatak su bacanja i zamene, po jedno za svako mesto. Bacanja ne može da bude manje, jer izbor za svako mesto mora da bude nov.</p>`;
      },
      article: [
        ["Tri rešenja, isti izbor", `
          <table><thead><tr><th>rešenje</th><th>vreme</th><th>dodatno, osim rezultata</th><th>bacanja</th></tr></thead><tbody>
          <tr><td>izvlačenje iz spiska</td><td>O(n²)</td><td>još jedan niz</td><td>n</td></tr>
          <tr><td>slučajni ključevi</td><td>O(n log n)</td><td>niz parova</td><td>n</td></tr>
          <tr><td>Fišer-Jejts</td><td>O(n)</td><td>ništa</td><td>n − 1</td></tr></tbody></table>
          <p>Prvo i treće prave isti izbor istim redom. Razlika je samo u tome kako se zatvara rupa: pomeranjem svih, ili zamenom sa jednim. Isti trik, ${concept("swap-remove", "swap_remove")}, stoji i iza zadatka ${problem("0380", "insert_delete_getrandom_o1", "niz_i_mapa", "Insert Delete GetRandom O(1)")}.</p>`],
        ["Da li generator može da da sve rasporede", `<p>Stanje generatora ovde ima 64 bita, dakle najviše ${code("2⁶⁴")} različitih početaka. Rasporeda za 21 broj ima više od toga. Zato se iz jednog semena, za duže nizove, većina rasporeda nikad ne može pojaviti kao prvo mešanje. Za igru, test ili podelu podataka to ne smeta. Za ulog u novcu je potreban generator sa većim stanjem, i to takav da se ne može predvideti.</p>`],
        ["Mešanje i uzorak", `<p>Izbor k različitih članova je prvih k koraka istog postupka. Ako članovi stižu iz toka i ne staju u memoriju, isti posao radi ${concept("rezervoarsko-uzorkovanje", "Reservoir sampling")}. Ako je potreban samo jedan član, dovoljan je jedan slučajan indeks.</p>`],
        ["U pravom projektu", `<p>Paket ${code("rand")} ima gotovo mešanje isečka, po istom postupku. Sopstveno je opravdano kad se spoljni paket ne želi, ili kad isto seme mora da daje isti raspored i posle promene verzije paketa.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mešanje od kraja ka početku.</b> Isti postupak u drugom smeru, i češće se tako piše. Ovde ide od početka, jer se tada vidi veza sa izvlačenjem i sa prvih k.</li>
          <li><b>Mešanje pri dodavanju</b>: i-ti broj se upiše na slučajno mesto od 0 do i, a ko je tu bio ide na kraj. Radi i kad se dužina ne zna unapred, a broj bacanja je isti.</li>
          <li><b>Izbor rednog broja rasporeda</b> od 0 do n! − 1, pa njegovo ispisivanje, kao u zadatku ${problem("0060", "permutation_sequence", "zadatak", "Permutation Sequence")}. Za 50 brojeva n! ne staje ni u 128 bita.</li></ul>`],
      ],
    },
  });
})();
