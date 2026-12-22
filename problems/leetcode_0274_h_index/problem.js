// H-Index: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const works = (n) => `${n} ${plural(n, "rad", "rada", "radova")}`;
  const cites = (n) => `${n} ${plural(n, "citat", "citata", "citata")}`;
  const withCites = (n) => `sa ${n} ${plural(n, "citatom", "citata", "citata")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 8;

  // ---------- račun ----------
  const reach = (a, h) => a.filter((c) => c >= h).length;
  /** Po definiciji: od najvećeg h, prvo koje važi. */
  const index = (a) => { let h = a.length; while (reach(a, h) < h) h--; return h; };
  /** Mesta radova od najcitiranijeg; jednaki ostaju u datom redu. */
  const down = (a) => range(a.length).sort((x, y) => a[y] - a[x] || x - y);

  // ---------- crtanje ----------
  const U = 32, BASE = 330, H = 400;
  const left = (n) => (W - n * U) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (t) => mark.text("note", W / 2, 386, t, { anchor: "middle", cls: "strong", size: 16 });
  /**
   * Stub po radu. Širina stuba i visina jednog citata su iste, pa je h radova sa h citata kvadrat.
   * Stub viši od n + 1 se odseca: više od n citata za h ne menja ništa. Tačan broj piše ispod.
   */
  function bars(a, order, look) {
    const n = a.length, x = left(n);
    return [label("cl", x - 12, BASE + 20, "citata", { anchor: "end" }), ...order.flatMap((id, at) => {
      const px = Math.max(3, Math.min(a[id], n + 1) * U);
      return [mark.cell("b" + id, x + at * U, BASE - px, U, px, "", { state: look(id, at) }), mark.text("c" + id, x + at * U + U / 2, BASE + 21, a[id], { anchor: "middle", cls: "strong", size: 15 })];
    })];
  }
  /** Vodoravna crta na visini h, sa natpisima sa obe strane. */
  const level = (n, h, right) => [mark.cell("line", left(n) - 8, BASE - h * U - 1, n * U + 16, 3, "", { state: "compare", over: true }), mark.text("lh", left(n) - 18, BASE - h * U + 5, `h = ${h}`, { anchor: "end", cls: "strong", size: 16 }), label("lr", left(n) + n * U + 18, BASE - h * U + 5, right, { size: 15 })];
  const square = (n, h, state) => (h ? [mark.cell("square", left(n), BASE - h * U, h * U, h * U, "", { state, over: true })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći kvadrat ispod stubova", height: H,
    lead: "Za svaki rad je dat broj citata. H-indeks je najveći broj h takav da bar h radova ima bar h citata.",
    frames({ a }) {
      const n = a.length, h = index(a), own = range(n), sorted = down(a), f = [], more = reach(a, h + 1);
      f.push({ order: own, note: `radova: ${n}`, say: `Svaki stub je jedan rad, a visina je broj citata. Traži se jedan broj koji meri i koliko radova ima i koliko su citirani.${Math.max(...a) > n + 1 ? " Najviši stubovi su odsečeni, jer im tačna visina neće biti važna; pravi broj piše ispod." : ""}` });
      if (h) f.push({ order: own, h, note: `treba ${h}, ima ${reach(a, h)}`, say: `Proba za h = ${h}. Do te visine ${plural(reach(a, h), "stiže", "stižu", "stiže")} ${works(reach(a, h))}, a treba bar ${h}. <b>Važi.</b>` });
      if (h < n) f.push({ order: own, h: h + 1, bad: true, note: `treba ${h + 1}, ima ${more}`, say: `Proba za h = ${h + 1}. Sada ${more ? `${plural(more, "stiže", "stižu", "stiže")} samo ${works(more)}` : "ne stiže nijedan rad"}, a treba bar ${h + 1}. Ne važi. Za još veće h stubova koji stižu ne može biti više, a traži ih se više, pa ne važi ni jedno veće.` });
      else f.push({ order: own, h, top: true, note: `h ne može preko ${n}`, say: `Veće od ${n} ne može: tražilo bi više radova nego što ih ima.` });
      f.push({ order: sorted, note: "od najcitiranijeg", say: "Kad se stubovi poređaju od najvišeg, radovi koji stižu do neke visine stoje jedan do drugog, uz levu ivicu." });
      f.push({ order: sorted, done: true, answer: h, note: `h-indeks: ${h}`, say: h ? `Zato h radova sa bar h citata čini kvadrat h × h ispod stubova. <b>H-indeks je stranica najvećeg takvog kvadrata</b>, ovde ${h}.` : "Nijedan rad nema nijedan citat, pa ne staje ni kvadrat 1 × 1. H-indeks je <b>0</b>." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      return [...bars(a, f.order, (id) => (f.h ? (a[id] >= f.h ? "active" : "idle") : f.done ? "seen" : "idle")), ...(f.h ? level(n, f.h, f.top ? "najviše moguće" : f.bad ? "nedovoljno radova" : "dovoljno radova") : []), ...(f.done ? square(n, f.answer, "found") : []), note(f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>H-indeks se koristi kao mera naučnog rada. Naučnik sa sto radova bez citata ima h = 0, a onaj sa jednim radom i hiljadu citata ima h = 1. Za h = 10 treba bar deset radova, i svaki od tih deset mora da ima bar deset citata.</p>
        <pre>[3, 0, 6, 1, 5]  ->  3
[1, 3, 1]        ->  1</pre>
        <p>U prvom primeru tri rada (3, 6 i 5) imaju bar tri citata, a četiri rada sa bar četiri citata ne postoje.</p>`],
      ["Zašto postoji jedna granica", `
        <p>Kad h raste, dešavaju se dve stvari: traži se više radova, a uslov ispunjava sve manje njih. Zato „važi“ jednom pređe u „ne važi“ i više se ne vraća. Odgovor je mesto tog prelaza. Na tome počivaju sva rešenja, samo što do prelaza dolaze različitim putem.</p>`],
      ["Zamke", `
        <ul><li><b>h ne mora da bude broj iz niza.</b> Za ${code("[9, 9, 9, 1]")} je odgovor 3, a nijedan rad nema tačno tri citata.</li>
        <li><b>„Bar“, a ne „tačno“.</b> Radova sa bar h citata sme da bude i više od h. Za ${code("[4, 4, 4, 4, 4]")} je odgovor 4, iako takvih radova ima pet.</li>
        <li><b>Nula je dozvoljen odgovor</b>, kad nijedan rad nije citiran.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Radova ima od 1 do 5000.</li>
        <li>Svaki rad ima od 0 do 1000 citata.</li></ul>
        <p>Odgovor je zato najviše 1000, a uvek i najviše n.</p>`],
      ["Nastavak", `
        <p>${problem("0275", "h_index_2", "H-Index II")} postavlja isto pitanje za niz koji je već uređen, i tada odgovor može da se nađe bez čitanja celog niza.</p>`],
    ],
  };

  // ---------- 1. svako h ----------
  const brute = {
    id: "svako-h", tab: "1. Svako h", name: "Svako h", file: "brute_force", title: "Od najvećeg h naniže, uz novo brojanje", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Kreni od h = n i za svako h prebroj radove koji imaju bar toliko citata. Prvo h koje važi je najveće, pa je to odgovor.",
    pro: "Prepisana definicija, bez dodatne memorije; za desetak radova je i brzo", con: "Za svako h se ponovo čitaju svi radovi",
    why: [["Prednost", "Ne menja ulaz i nema šta da se pogreši."], ["Mana", "Susedna h broje skoro iste radove, a ništa se ne pamti."]],
    frames({ a }) {
      const n = a.length, order = range(n), f = [];
      let read = 0;
      f.push({ order, note: "pročitano brojeva: 0", hl: ["for h in (1..=citations.len() as i32).rev() {"], say: `Više od ${n} h ne može da bude, jer radova nema više. Kreće se odatle, naniže.` });
      for (let h = n; h; h--) {
        const have = reach(a, h), ok = have >= h;
        read += n;
        f.push({ order, h, right: `treba ${h}, ima ${have}`, note: `pročitano brojeva: ${read}`, hl: ["let enough = citations.iter().filter(|&&c| c >= h).count();"], say: `h = ${h}: do te visine ${plural(have, "stiže", "stižu", "stiže")} ${works(have)}. ${ok ? "To je dovoljno." : h === n ? "Nije dovoljno, pa se proba manje h. Brojanje kreće ispočetka." : "Nije dovoljno."}` });
        if (ok) { f.push({ order, h, done: true, right: `treba ${h}, ima ${have}`, note: `h-indeks: ${h}`, answer: h, hl: ["return h;"], say: `Sva veća h su već otpala, pa je <b>${h}</b> najveće koje važi. Pročitano je ${read} brojeva, a u nizu ih je ${n}.` }); return f; }
      }
      f.push({ order, done: true, note: "h-indeks: 0", answer: 0, hl: ["for h in (1..=citations.len() as i32).rev() {"], say: `Ni h = 1 ne važi, dakle nijedan rad nema citata. Odgovor je <b>0</b>.` });
      return f;
    },
    draw: (f, { a }) => [...bars(a, f.order, (id) => (f.h ? (a[id] >= f.h ? (f.done ? "found" : "active") : "idle") : f.done ? "seen" : "idle")), ...(f.h ? level(a.length, f.h, f.right) : []), note(f.note)],
    article: [
      ["Ideja", `
        <p>Traži se najveće h, pa je prirodno krenuti od najvećeg mogućeg. Prvo koje prođe proveru je odgovor, i manja se ne gledaju. To je ${concept("gruba-sila", "gruba sila")} po svim kandidatima.</p>`],
      ["Zašto je tačno", `
        <p>Provera je doslovno definicija: bar h radova sa bar h citata. Kandidati idu redom od n ka 1, pa pre odgovora nijedan nije preskočen. Ako ne prođe nijedan, ostaje 0, koje uvek važi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: do n kandidata, a za svakog n čitanja. Najgore je kad je h malo. Za 5000 radova sa po najviše tri citata je to oko 25 miliona čitanja. <b>Memorija, O(1).</b></p>`],
      ["Može li prečicom", `
        <p>Pošto „važi“ samo jednom pređe u „ne važi“, h može da se traži i ${concept("binarna-pretraga", "polovljenjem")}: O(n log n), i dalje bez dodatne memorije i bez izmene ulaza. Sledeća rešenja su od toga ili brža ili jednostavnija.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("filter(|&&c| c >= h)")}: ${code("iter()")} daje ${code("&i32")}, a ${code("filter")} zatvaraču daje vezu ka tome. Zato su dva znaka ${code("&")}.</li>
        <li>${code("(1..=n).rev()")} ide od n do 1. Za prazan niz ne uradi ništa, i ostaje 0. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 2. uređivanje ----------
  const sort = {
    id: "uredjivanje", tab: "2. Uređivanje", name: "Uređivanje", file: "sort", title: "Od najcitiranijeg, dok kvadrat raste", height: H,
    time: "O(n log n)", space: "O(1)",
    lead: "Uredi radove od najcitiranijeg. Kvadrat poraste za jedan red i jednu kolonu svaki put kad sledeći rad ima više citata nego što je radova ispred njega.",
    pro: "Kratko, i lako se vidi da je tačno", con: "Uređuje i radove koji na odgovor nemaju uticaja",
    why: [["Prednost", "Posle uređivanja je jedan prolaz dovoljan, i to samo do granice."], ["Mana", "Od celog reda je potreban samo podatak gde je granica."]],
    frames({ a }) {
      const n = a.length, own = range(n), order = down(a), f = [];
      let h = 0;
      f.push({ order: own, h, note: "radovi u datom redu", hl: ["pub fn h_index(mut citations: Vec<i32>) -> i32 {"], say: "U datom redu se za rad ne vidi koliko njih je citiranije. To daje uređivanje." });
      f.push({ order, h, sorted: true, note: "h = 0", hl: ["citations.sort_unstable_by(|a, b| b.cmp(a));"], say: `Radovi su poređani od najcitiranijeg. Sada je mesto rada ujedno i broj radova koji su ispred, a svi oni imaju bar koliko i on.` });
      for (const id of order) {
        if (a[id] <= h) {
          f.push({ order, h, at: h, stop: true, note: `${a[id]} nije više od ${h}`, hl: ["if c <= h {"], say: `Sledeći rad ima ${cites(a[id])}, a za h = ${h + 1} bi trebalo bar ${h + 1}. ${h + 1 < n ? "Oni posle njega nemaju više od njega, pa ne moraju ni da se gledaju." : "To je i poslednji rad."}` });
          break;
        }
        h++;
        f.push({ order, h, at: h - 1, note: `h = ${h}`, hl: ["h += 1;"], say: h === 1 ? `Prvi rad ima ${cites(a[id])}, dakle više od 0. Jedan rad sa bar jednim citatom: h je bar 1.` : `Rad ima ${cites(a[id])}, a ispred ${plural(h - 1, "je", "su", "je")} ${h - 1}. Zajedno ih je ${h}, i svaki ima bar ${h}, pa kvadrat raste.` });
      }
      f.push({ order, h, done: true, note: `h-indeks: ${h}`, answer: h, hl: ["for c in citations {"], say: `Odgovor je <b>${h}</b>${h === n ? ", koliko ima i radova" : ""}. Posle uređivanja ${plural(Math.min(n, h + 1), "je pogledan", "su pogledana", "je pogledano")} ${works(Math.min(n, h + 1))} od ${n}.` });
      return f;
    },
    draw: (f, { a }) => [...bars(a, f.order, (id, at) => (f.done ? (at < f.h ? "seen" : "dim") : at === f.at ? (f.stop ? "compare" : "active") : at < f.h ? "seen" : "idle")), ...square(a.length, f.h, f.done ? "found" : "active"), note(f.note)],
    article: [
      ["Ideja", `
        <p>Posle ${concept("sortiranje", "sortiranja")} opadajuće, rad na mestu i (brojano od nule) ima ispred sebe i radova sa bar toliko citata. Ako i sam ima bar i + 1 citata, njih i + 1 ispunjava uslov za h = i + 1.</p>`],
      ["Zašto sme da stane na prvom koji ne važi", `
        <p>Broj citata duž niza ne raste, a broj koji se traži raste za jedan na svakom mestu. Kad ga jedan rad ne dostigne, nijedan posle njega neće.</p>`],
      ["Zamka: pomeranje za jedan", `
        <p>Mesto je i, a traži se i + 1 citat. Uslov ${code("c > h")} i uslov ${code("c >= h + 1")} su isto, dok bi ${code("c >= h")} primio i rad kome nedostaje jedan citat: za niz samih nula bi vratio 1 umesto 0.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja; prolaz posle njega je najviše O(n). <b>Memorija, O(1)</b>: uređuje se u samom nizu, pa se ulaz menja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sort_unstable_by(|a, b| b.cmp(a))")} uređuje opadajuće, jer su ${code("a")} i ${code("b")} zamenjeni. Vidi ${concept("sort-by", "sort_by")}.</li>
        <li>Obično ${code("sort_unstable()")} pa ${code("iter().rev()")} radi isto. Tako izgleda ulaz u zadatku 275.</li>
        <li>${code("sort_unstable")} ne traži pomoćnu memoriju. Redosled jednakih nije očuvan, a ovde nije ni važan.</li></ul>`],
    ],
  };

  // ---------- 3. podela ----------
  const select = {
    id: "podela", tab: "3. Podela", name: "Podela na pola", file: "select", title: "Srednji rad na mesto, pa samo jedna strana", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Uređivanje celog niza nije potrebno. Dovoljno je dovesti srednji rad na njegovo mesto: levo od njega su citiraniji, desno manje citirani. Zatim se odbaci strana za koju je odgovor već poznat.",
    pro: "Linearno, bez dodatne memorije", con: "Premeštanje radova košta više od brojanja, i ulaz se menja",
    why: [["Prednost", "Jedino od četiri koje ima i O(n) vremena i O(1) memorije."], ["Mana", "U merenju ga brojanje pretiče, iako zauzima dodatni niz."]],
    frames({ a }) {
      const n = a.length, f = [];
      let order = range(n), lo = 0, hi = n;
      f.push({ order, lo, hi, sure: 0, note: "ništa nije odlučeno", hl: ["let mut rest = citations.as_mut_slice();"], say: `Neodlučenih radova ima ${n}. Granica h je negde između 0 i ${n}.` });
      while (lo < hi) {
        const at = lo + Math.floor((hi - lo) / 2), part = order.slice(lo, hi), mid = down(part.map((id) => a[id])).map((i) => part[i])[at - lo];
        const rank = new Map(down(part.map((id) => a[id])).map((i, k) => [part[i], k])), first = f.length === 1;
        const more = part.filter((id) => rank.get(id) < at - lo), fewer = part.filter((id) => rank.get(id) > at - lo);
        order = [...order.slice(0, lo), ...more, mid, ...fewer, ...order.slice(hi)];
        const c = a[mid], ok = c > at, single = hi - lo === 1;
        f.push({ order, lo, hi, at, sure: lo, note: `na mestu ${at + 1} od najcitiranijeg: ${cites(c)}`, hl: ["rest.select_nth_unstable_by(middle, |a, b| b.cmp(a));"], say: single ? `Ostao je jedan neodlučen rad, na mestu ${at + 1}, ${withCites(c)}.` : `${first ? `Na mesto ${at + 1} dolazi rad koji bi tu stajao i posle uređivanja. ` : `Isto se radi sa preostalima, a ima ih ${hi - lo}: na mesto ${at + 1} dolazi rad ${withCites(c)}. `}Levo od njega su citiraniji ili jednaki, desno manje citirani ili jednaki.${first ? " Redosled unutar strana nije određen, i nije ni potreban." : ""}` });
        const was = [lo, hi];
        if (ok) lo = at + 1; else hi = at;
        f.push({ order, lo, hi, sure: lo, note: ok ? `h je bar ${lo}` : `h je najviše ${hi}`, hl: ok ? ["h += middle + 1;", "rest = fewer;"] : ["rest = more;"], say: ok ? `Do mesta ${at + 1} ih je ${at + 1}, i svi imaju bar ${c}, što nije manje od ${at + 1}. Zato je h bar ${lo}. ${at - was[0] ? "Radovi levo od njega se više ne gledaju." : ""}` : `Za h = ${at + 1} bi ovaj rad morao da ima bar ${at + 1}, a ima ${c}. Pošto oni desno nemaju više, h je najviše ${at}. ${was[1] - at - 1 ? "I ovaj i svi desno od njega otpadaju." : "Rad otpada."}` });
      }
      f.push({ order, lo, hi, sure: lo, done: true, answer: lo, note: `h-indeks: ${lo}`, hl: ["h as i32"], say: `Neodlučenih više nema. Odgovor je <b>${lo}</b>. ${n > 2 ? "Svaka podela je radila nad najviše pola radova iz prethodne, pa je ukupan posao srazmeran broju radova." : ""}` });
      return f;
    },
    draw: (f, { a }) => [...bars(a, f.order, (id, at) => (at === f.at ? "active" : at < f.lo ? "seen" : at >= f.hi ? "dim" : f.at != null ? "compare" : "idle")), ...square(a.length, f.sure, f.done ? "found" : "seen"), note(f.note)],
    article: [
      ["Ideja", `
        <p>U uređenom nizu bi granica mogla da se nađe ${concept("binarna-pretraga", "polovljenjem")}, a svako polovljenje pogleda samo jedan, srednji rad. Da bi taj rad bio poznat, niz ne mora da bude uređen. Dovoljan je ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, koji usput i podeli ostale na veće i manje.</p>`],
      ["Zašto je linearno", `
        <p>Prva podela obrađuje n radova, druga najviše n/2, treća n/4. Zbir n + n/2 + n/4 + … je manji od 2n. Uređivanje bi u svakom krugu obrađivalo <b>obe</b> strane, i odatle mu log n.</p>`],
      ["Zašto se strana sme odbaciti", `
        <p>Pre svakog kruga važi: ${code("h")} radova levo je sigurno u odgovoru, a oni odbačeni desno sigurno nisu. Ako srednji rad ima dovoljno citata za svoje mesto, imaju ih i svi levo, jer su citiraniji, a stoje na manjem mestu. Ako nema, nemaju ni oni desno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> i u najgorem slučaju: dokumentacija za ${code("select_nth_unstable")} obećava O(n), a polovljenje dodaje samo množilac 2. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("select_nth_unstable_by")} vraća tri dela: isečak levo, vezu ka srednjem i isečak desno. Dva ${concept("isecak", "isečka")} se ne preklapaju, pa prevodilac dozvoljava izmenu oba.</li>
        <li>${code("&mut c")} u šablonu odmah iskopira broj, i ${code("c")} je običan ${code("i32")}.</li>
        <li>${code("rest")} se u svakom krugu zameni manjim isečkom istog niza. Ništa se ne kopira u novu memoriju.</li></ul>`],
    ],
  };

  // ---------- 4. brojanje ----------
  const CW = 58, bx = (i, n) => (W - (n + 1) * CW) / 2 + i * CW;
  const counting = {
    id: "brojanje", tab: "4. Brojanje", name: "Brojanje", file: "counting", best: true, technique: ["Counting", "Value buckets"], title: "Koliko radova ima koliko citata", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "H je najviše n, pa su svi brojevi od n naviše jednako dobri. Zato je dovoljno n + 1 kanti. Zbir kanti od kraja govori koliko radova ima bar h citata.",
    pro: "Svaki rad se čita jednom, i ništa se ne poredi ni ne premešta", con: "Dodatni niz od n + 1 brojeva",
    why: [["Zašto ovo", "Linearno, i najbrže u merenju čim radova ima iole više."], ["Ključ", "Sve preko n ide u istu kantu, pa veličina niza ne zavisi od broja citata."]],
    frames({ a }) {
      const n = a.length, p = Array(n + 1).fill(0), f = [];
      let sum = 0, told = false;
      f.push({ p: [...p], used: 0, hl: ["let mut papers = vec![0_u32; n + 1];"], say: `Radova je ${n}, pa su kante od 0 do ${n}. Poslednja prima sve radove sa ${n} ili više citata.` });
      a.forEach((c, i) => {
        const to = Math.min(c, n), big = c > n;
        p[to]++;
        f.push({ p: [...p], used: i, now: i, to, hl: ["papers[(c as usize).min(n)] += 1;"], say: big && !told ? `${cites(c)} je više od ${n}. H ne može biti veće od ${n}, pa za odgovor nema razlike između ${n} i ${c}. Rad ide u <b>poslednju kantu</b>.` : `Rad ${withCites(c)} ide u ${big ? "poslednju kantu" : `kantu ${to}`}${p[to] > 1 ? `. U njoj ih je sada ${p[to]}.` : "."}` });
        if (big) told = true;
      });
      for (let h = n; h; h--) {
        sum += p[h];
        const ok = sum >= h;
        f.push({ p: [...p], used: n, h, sum, ok, hl: ["at_least += papers[h] as usize;"], say: `${h === n ? `Sada od kraja. Bar ${n} ${plural(n, "citat", "citata", "citata")} ${plural(sum, "ima", "imaju", "ima")} ${works(sum)}` : `Kanta ${h} dodaje ${p[h]}, pa bar ${h} ${plural(h, "citat", "citata", "citata")} ${plural(sum, "ima", "imaju", "ima")} ${works(sum)}`}. Treba ih ${h}. ${ok ? "Dovoljno je." : "Premalo."}` });
        if (ok) { f.push({ p: [...p], used: n, h, sum, ok, done: true, answer: h, hl: ["return h as i32;"], say: `Idući od najvećeg, ovo je prvo h koje važi. Odgovor je <b>${h}</b>. Svaki rad je pročitan jednom, a ${plural(n + 1 - h, "sabrana je", "sabrane su", "sabrano je")} ${n + 1 - h} od ${n + 1} kanti.` }); return f; }
      }
      f.push({ p: [...p], used: n, h: 0, sum: n, done: true, answer: 0, hl: ["for h in (1..=n).rev() {"], say: "Nijedna kanta od 1 naviše nema rad. Odgovor je <b>0</b>; kantu 0 ne treba ni gledati." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, x0 = (W - n * CW) / 2;
      return [label("la", W / 2, 24, "citations", { anchor: "middle" }), ...a.map((c, i) => mark.cell("a" + i, x0 + i * CW, 36, CW - 6, 38, c, { size: 17, state: i === f.now ? "active" : i < f.used ? "seen" : "idle" })),
        label("lp", W / 2, 124, "papers: broj radova u kanti; ispod je broj citata", { anchor: "middle" }),
        ...f.p.map((v, i) => mark.cell("p" + i, bx(i, n), 138, CW - 6, 44, v, { size: 19, sub: i === n ? `${n}+` : String(i), state: f.h != null ? (f.done && i === f.h ? "found" : i === f.h ? "active" : i > f.h ? "seen" : "idle") : i === f.to ? "active" : "idle" })),
        ...(f.h ? [label("sl", W / 2, 240, `radova sa bar ${f.h} ${plural(f.h, "citat", "citata", "citata")}`, { anchor: "middle" }), mark.cell("sum", W / 2 - 40, 252, 80, 40, f.sum, { size: 20, state: f.done ? "found" : f.ok ? "active" : "compare" }), mark.text("cmp", W / 2, 322, `${f.sum} ${f.ok ? "≥" : "<"} ${f.h}`, { anchor: "middle", cls: "strong", size: 17 })] : [mark.text("cmp", W / 2, 322, f.done ? "h-indeks: 0" : `raspoređeno: ${f.now == null ? 0 : f.now + 1} od ${n}`, { anchor: "middle", cls: "strong", size: 16 })])];
    },
    article: [
      ["Ideja", `
        <p>Za odgovor nije važno koji rad ima koliko citata, nego samo koliko ih ima svaki broj. To je ${concept("prebrojavanje", "prebrojavanje")}, a pošto su ključevi mali celi brojevi, umesto mape služe ${concept("kante-po-vrednosti", "kante po vrednosti")}. Zbir kanti od h do kraja je broj radova sa bar h citata.</p>`],
      ["Zašto se veliki brojevi smeju odseći", `
        <p>Pitanje za svako h je „da li je broj citata bar h“, a h nije veće od n. Rad sa 1000 citata i rad sa n citata na sva ta pitanja odgovaraju isto. Zato ${code("min(c, n)")} ne menja odgovor, a niz kanti ostaje dugačak n + 1, ma koliko citata bilo.</p>`],
      ["Zašto prvo h od kraja", `
        <p>Pre provere za h u ${code("at_least")} su sve kante od h naviše, dakle baš broj radova sa bar h citata. Kandidati idu od najvećeg, pa je prvi koji prođe ujedno i najveći.</p>`],
      ["Zamke", `
        <ul><li><b>Kanti je n + 1, a ne n.</b> Broj citata ide od 0 do n, uključujući oba kraja.</li>
        <li><b>Bez odsecanja</b> bi rad sa 1000 citata u nizu od pet radova pisao van granica, i program bi se prekinuo.</li>
        <li><b>Provera „kanta h ima bar h radova“</b> nije isto. Broje se svi od h naviše, a ne samo oni sa tačno h.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n upisa u kante i najviše n sabiranja. <b>Memorija, O(n)</b>: za 5000 radova je to 5001 broj, sa ${code("u32")} oko 20 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![0_u32; n + 1]")} dobija već očišćenu memoriju, pa se nule ne upisuju posebno kad je niz veliki.</li>
        <li>${code("(c as usize).min(n)")}: pretvaranje je bezbedno jer broj citata nije negativan.</li>
        <li>Petlja ${code("(1..=n).rev()")} ne obuhvata nulu, pa se 0 vraća tek posle nje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 274, title: "H-Index", difficulty: "Srednje", url: "https://leetcode.com/problems/h-index/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: h-indeks je mera koja se van nauke retko računa, a prebrojavanje u kante sa zajedničkom poslednjom je već na stranici pojma Value buckets",
      summary: "Najveće h za koje bar h radova ima bar h citata.",
      topics: ["Array", "Sorting"],
      techniques: ["Binary search", "Brute force", "Counting", "Quickselect", "Sorting", "Value buckets"],
      structures: ["Vec"],
      rust: ["rev", "Slice", "sort_by"],
    },
    input: {
      fields: [{ id: "a", label: "citati po radu", size: 32 }],
      presets: [
        { label: "Jedan rad sa mnogo citata", values: { a: "4, 0, 9, 3, 6, 1, 5" } },
        { label: "LeetCode 1", values: { a: "3, 0, 6, 1, 5" } },
        { label: "LeetCode 2", values: { a: "1, 3, 1" } },
        { label: "h nije u nizu", values: { a: "9, 9, 9, 1" } },
        { label: "Više od h radova", values: { a: "4, 4, 4, 4, 4" } },
        { label: "Bez citata", values: { a: "0, 0, 0" } },
        { label: "Jedan rad", values: { a: "99" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`citati: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d{1,2}$/.test(s))) throw new Error("citati: za prikaz su brojevi celi, od 0 do 99.");
        return { a: items.map(Number) };
      },
      random(rnd) {
        const top = [2, 5, 10, 100][Math.floor(rnd() * 4)];
        return { a: range(1 + Math.floor(rnd() * MAX_N)).map(() => Math.floor(rnd() * top)) };
      },
      /** Po definiciji: ans važi, a sledeće ne. */
      valid: ({ a }, ans) => reach(a, ans) >= ans && reach(a, ans + 1) < ans + 1,
    },
    scenes: [task, brute, sort, select, counting],
    compare: {
      nLabel: "broj radova",
      layouts: [["even", "0–1000, ravnomerno"], ["skewed", "većina ima malo"], ["few", "najviše tri citata"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, u slučajnom redu. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: brojanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const e = at("even", 5000), s = at("skewed", 5000);
        const names = { brute_force: "svako h", sort: "uređivanje", select: "podela na pola" }, kinds = { even: "ravnomerno", skewed: "većina ima malo", few: "najviše tri citata" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.counting * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.counting)}`)));
        return `<p>Dva rešenja su linearna, brojanje i podela na pola. Brojanje je brže: za 5.000 radova sa ravnomernim brojem citata ${t(e.counting)} prema ${t(e.select)}.</p>
        <ul><li><b>Zašto ne svako h:</b> za 5.000 radova traje ${t(e.brute_force)}, dakle ${x(e.brute_force, e.counting)} puta duže.</li>
        <li><b>Zašto ne uređivanje:</b> ${t(e.sort)}, ${x(e.sort, e.counting)} puta duže. Kad većina radova ima malo citata, mnogo je jednakih brojeva i uređivanje je lakše: ${t(s.sort)} prema ${t(s.counting)}.</li>
        <li><b>Zašto ne podela na pola:</b> bolja je po memoriji, O(1) umesto O(n), ali premešta radove. Vreme odlučuje pre memorije, a dodatni niz ovde ima najviše 5.001 broj.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kad je h blizu n, to rešenje stane posle nekoliko kratkih čitanja, a brojanje uvek zauzme niz za kante.` : "ni na jednom merenom rasporedu i veličini."}</li></ul>`;
      },
      article: [
        ["Kako svako rešenje dolazi do granice", `
          <table><thead><tr><th>rešenje</th><th>odakle zna koliko radova ima bar h</th><th>menja ulaz</th></tr></thead><tbody>
          <tr><td>svako h</td><td>prebroji ih svaki put</td><td>ne</td></tr>
          <tr><td>uređivanje</td><td>iz mesta u uređenom nizu</td><td>da</td></tr>
          <tr><td>podela na pola</td><td>iz mesta srednjeg rada</td><td>da</td></tr>
          <tr><td>brojanje</td><td>iz zbira kanti od kraja</td><td>ne</td></tr></tbody></table>`],
        ["Odsecanje na n je šira ideja", `
          <p>Kad odgovor ne može da pređe neku granicu, ni ulazni podaci preko nje ne moraju da se razlikuju. Isti postupak čini brojanje mogućim i kad su vrednosti ogromne. Srodno je u zadatku ${problem("0041", "first_missing_positive", "First Missing Positive")}: odgovor je između 1 i n + 1, pa se sve van toga zanemari.</p>`],
        ["Kad je niz mali", `
          <p>Za desetak radova razlike su desetine nanosekundi, i pravi izbor je onaj koji se najlakše čita. To je uređivanje, ili sama definicija.</p>`],
        ["Kad citati stalno pristižu", `
          <p>Ako se posle svakog novog citata pita za h, kante se čuvaju. Jedan citat premesti jedan rad u susednu kantu, a h može da poraste najviše za jedan. Dovoljno je dodatno pamtiti koliko radova ima bar h + 1 citata, i tada nijedan upit ne prolazi kroz ceo niz.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Polovljenje po h uz brojanje.</b> O(n log n) i O(1) memorije, a ulaz se ne menja. Po složenosti gubi od podele na pola, a ideja polovljenja je ista.</li>
          <li><b>Gomila od najcitiranijih.</b> Vade se redom dok kvadrat raste: O(n + h log n). To je uređivanje koje se prekine na granici.</li>
          <li><b>1001 kanta, po najvećem broju citata.</b> Radi samo zato što zadatak ograničava citate na 1000. Odsecanje na n radi uvek.</li></ul>`],
      ],
    },
  });
})();
