// Rotate Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const slots = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  /** „poslednji broj“, „poslednja 4“, „poslednjih 6“, i glagol uz to. */
  const some = (stem, n, one, few, many = one) => (n === 1 ? `${stem}i broj ${one}` : `${stem}${plural(n, "ih", "a", "ih")} ${n} ${plural(n, many, few, many)}`);
  const sg = (v) => (v < 0 ? `−${-v}` : String(v));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  // ---------- račun ----------
  /** Elementi sa stalnim id, da ih motor prati dok se premeštaju. */
  const items = (v) => v.map((x, id) => ({ v: x, id }));
  const rotated = (a, r) => [...a.slice(a.length - r), ...a.slice(0, a.length - r)];
  const vals = (a) => a.map((x) => x.v);
  /** Prvi kadar svakog rešenja: koliko je k posle oduzimanja punih krugova. */
  const turn = (k, n) => (k < n ? `k = ${k} je manje od dužine ${n}, pa ostaje isto.` : `Posle svakih ${n} mesta niz je isti kao na početku, pa se od ${k} gleda samo ostatak pri deljenju sa ${n}: ${k % n}.`);

  // ---------- crtanje ----------
  const grid = (n) => { const w = Math.min(58, Math.floor(690 / n)); return { w, x0: (W - n * w) / 2 }; };
  const X = (i, n) => { const { w, x0 } = grid(n); return x0 + i * w; };
  const mid = (i, n) => X(i, n) + (grid(n).w - 4) / 2;
  const cell = (key, i, y, n, text, state) => mark.cell(key, X(i, n), y, grid(n).w - 4, 40, text, { size: 16, state });
  const row = (key, a, y, n, look, at = (i) => i) => a.map((x, i) => cell(key + x.id, at(i), y, n, sg(x.v), look(i, x)));
  const indices = (y, n) => Array.from({ length: n }, (_, i) => mark.text("i" + i, mid(i, n), y, i, { anchor: "middle", cls: "label", size: 11 }));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  /** Crta ispod mesta od a do b, sa natpisom. */
  const under = (key, a, b, y, n, t, state = "idle") => [mark.link(key, X(a, n), y, X(b, n) - 4, y, { state }), mark.text(key + "t", (X(a, n) + X(b, n) - 4) / 2, y + 20, t, { anchor: "middle", cls: "label", size: 13 })];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Krug ostaje isti, pomera se početak", height: 380,
    lead: "Pomeri niz za <code>k</code> mesta udesno. Ono što ispadne na kraju vraća se na početak. Menja se sam niz, po mogućstvu bez drugog, a <code>k</code> sme da bude veće od dužine.",
    frames({ v, k }) {
      const n = v.length, r = k % n, f = [], a = items(v), ans = vals(rotated(a, r));
      f.push({ say: `Niz ima ${nums(n)}, a pomera se za k = ${k}. Broj sa mesta 0 ide na mesto ${k}${k >= n ? ", a takvog mesta nema" : ""}.` });
      if (n > 1) f.push({ ring: true, start: 0, say: `Zamisli da kraj niza dodiruje početak, pa brojevi stoje ukrug. Strelica pokazuje odakle se niz čita. Pomeranje udesno za jedno mesto ovde znači samo da se početak pomeri za jedno mesto unazad.` });
      if (k >= n) f.push({ ring: n > 1, start: 0, full: true, say: `Posle ${n} ${plural(n, "pomeranja", "pomeranja", "pomeranja")} početak obiđe ceo krug i vrati se gde je bio. Zato je važan samo ostatak: ${k} = ${Math.floor(k / n)} · ${n} + ${r}, dakle ${r === 0 ? "niz ostaje isti" : `pomera se za ${r}`}.` });
      if (r) {
        f.push({ ring: true, start: n - r, say: `Početak se vrati za ${r} i stane na ${sg(v[n - r])}. Nijedan broj u krugu se nije pomerio i niko nije promenio suseda.` });
        f.push({ ring: true, start: n - r, cut: true, say: `U nizu to izgleda ovako: presečen je na jednom mestu, i dva dela su zamenila mesta. ${some("Poslednj", r, "ide", "idu")} napred, a ${some("prv", n - r, "ide", "idu")} iza. Unutar delova redosled je isti.` });
        f.push({ ring: true, start: n - r, cut: true, trap: true, say: `Teškoća je u tome što je mesto zauzeto. Kad bi se ${sg(v[0])} odmah upisao na mesto ${r}, nestao bi ${sg(v[r])}, koji tek treba da se premesti. Svako rešenje taj broj čuva na svoj način.` });
      }
      f.push({ ring: n > 1, start: r ? n - r : 0, cut: true, done: true, answer: ans, say: `Odgovor je <b>[${ans.map(sg).join(", ")}]</b>.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, r = k % n, a = items(v), cx = 180, cy = 190, RR = 126, at = (i, rad) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + rad * Math.cos(t), cy + rad * Math.sin(t)]; };
      const side = (i) => (i >= n - r ? "active" : "compare"), out = [];
      const w = f.ring ? Math.min(40, Math.floor(390 / n)) : 48, x0 = f.ring ? 355 : 380 - (n * w) / 2, y = 90;
      const put = (key, arr, y, look) => arr.map((x, i) => mark.cell(key + x.id, x0 + i * w, y, w - 4, 34, sg(x.v), { size: 13, state: look(i, x) }));
      if (f.ring) {
        a.forEach((x, i) => { const [px, py] = at(i, RR); out.push(mark.cell("r" + i, px - 21, py - 14, 42, 28, sg(x.v), { size: 13, round: true, state: f.cut && r ? side(i) : i === f.start ? "active" : "idle" })); });
        const [ax, ay] = at(f.start, 48), [bx, by] = at(f.start, RR - 26);
        out.push(mark.link("s", ax, ay, bx, by, { arrow: true, state: "active" }), label("st", cx, cy + 5, f.full ? `krug: ${n}` : "početak", { anchor: "middle", size: 13 }));
      }
      out.push(label("t", x0, y - 28, "nums"), ...a.map((_, i) => label("i" + i, x0 + i * w + (w - 4) / 2, y - 8, i, { anchor: "middle", size: 11 })), ...put("a", a, y, (i) => (f.trap ? (i === 0 ? "active" : i === r ? "compare" : "dim") : f.done ? "dim" : f.cut && r ? side(i) : "idle")));
      out.push(mark.text("k", x0, y + 66, r === k || (!f.full && !f.cut && f.start !== n - r) ? `k = ${k}` : `k = ${k}, ostatak ${r}`, { size: 15, cls: "strong" }));
      if (f.cut) out.push(label("u", x0, 204, f.done ? "odgovor" : "posle pomeranja"), ...put("b", rotated(a, r), 214, (i, x) => (f.done ? "found" : f.trap ? (x.id === 0 ? "active" : x.id === r ? "compare" : "dim") : side(x.id))));
      if (f.trap) out.push(label("tr", x0, 280, `mesto ${r}: treba ${sg(v[0])}, a stoji ${sg(v[r])}`));
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Broj sa mesta ${code("i")} ide na mesto ${code("(i + k) mod n")}. Funkcija ništa ne vraća, nego menja niz koji je dobila:</p>
        <pre>[1, 2, 3, 4, 5, 6, 7], k = 3   ->   [5, 6, 7, 1, 2, 3, 4]
[-1, -100, 3, 99],     k = 2   ->   [3, 99, -1, -100]</pre>
        <p>Uz zadatak stoji i pitanje: možeš li sa O(1) dodatne memorije, i na koliko načina?</p>`],
      ["Krug", `
        <p>Kad se kraj niza spoji sa početkom, pomeranje ne menja raspored, nego samo mesto od kog se čita. Otuda dve korisne posledice:</p>
        <ul><li>pomeranje za n mesta ne radi ništa, pa je bitan samo ostatak ${code("k mod n")};</li>
        <li>rezultat je uvek niz presečen na jednom mestu, sa zamenjenim delovima.</li></ul>`],
      ["Zašto uopšte pomerati", `
        <p>Ako podatke samo treba <b>čitati</b> ukrug, ne mora ništa da se premešta: dovoljno je zapamtiti početak i računati ${code("(start + i) mod n")}. Tako radi ${concept("vecdeque", "VecDeque")}. Zadatak traži pravo premeštanje, jer onaj ko dobije niz očekuje običan redosled.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina od 1 do 100.000, ${code("k")} od 0 do 100.000.</li>
        <li>Vrednosti su proizvoljni ${code("i32")}, pa nijedna ne može da posluži kao oznaka „prazno“ ili „već premešteno“.</li></ul>
        <p>Niz nikad nije prazan. Da jeste, već ${code("k % n")} bi prekinulo program zbog deljenja nulom.</p>`],
      ["Zamke", `
        <ul><li><b>k veće od dužine.</b> Za dva broja i k = 3 pomera se za jedno mesto.</li>
        <li><b>k deljivo dužinom.</b> Ostatak je 0, i niz mora da ostane isti, bez greške na praznom delu.</li>
        <li><b>Smer.</b> Udesno za k je isto što i ulevo za n − k.</li></ul>`],
    ],
  };

  // ---------- 1. rep na stranu ----------
  const aside = {
    id: "rep", tab: "1. Rep na stranu", name: "Rep na stranu", file: "tail_aside", title: "Sačuvaj samo ono što bi se pregazilo", height: 300,
    time: "O(n)", space: "O(k)",
    lead: "Poslednjih k brojeva se prepiše u pomoćni niz. Tada ostali mogu odjednom da se pomere udesno, a sačuvani rep se vrati na oslobođen početak.",
    pro: "Tri reda bez ijednog računa sa ostatkom; kopiraju se celi delovi odjednom", con: "Traži memoriju za k brojeva, a k može da bude skoro n",
    why: [["Prednost", "Svaki red radi jednu jasnu stvar, i svaki je gotova metoda."], ["Mana", "Za k = 99.999 pomoćni niz je dugačak skoro kao ulaz."]],
    frames({ v, k }) {
      const n = v.length, r = k % n, a = items(v), f = [], rest = n - r;
      f.push({ a, hl: ["let k = k as usize % n;"], say: turn(k, n) });
      if (r) {
        f.push({ a, tail: true, hl: ["let tail = nums[n - k..].to_vec();"], say: `Ostali će se pomeriti za ${r} i pregaziti baš ${r === 1 ? "poslednje mesto" : `poslednj${plural(r, "ih", "a", "ih")} ${slots(r)}`}. Zato se samo ${r === 1 ? "taj broj prepiše" : `${plural(r, "taj", "ta", "tih")} ${nums(r)} ${plural(r, "prepiše", "prepišu", "prepiše")}`} na stranu. Sve ostalo je bezbedno tu gde jeste.` });
        f.push({ a, tail: true, moved: true, hl: ["nums.copy_within(..n - k, k);"], say: `${some("Prv", rest, "se pomeri", "se pomere")} udesno za ${r}. Na početku su ostale stare vrednosti, ali one više nikome ne trebaju: ${rest >= r ? "njihove kopije su već desno" : "što je trebalo, prepisano je"}.` });
        f.push({ a, tail: true, moved: true, back: true, hl: ["nums[..k].copy_from_slice(&tail);"], say: `Sačuvani rep dođe na početak, preko starih vrednosti.` });
      }
      const ans = rotated(a, r);
      f.push({ a: ans, done: true, answer: vals(ans), hl: r ? ["nums[..k].copy_from_slice(&tail);"] : ["let tail = nums[n - k..].to_vec();"], say: r ? `Gotovo: [${vals(ans).map(sg).join(", ")}]. Rep je kopiran dvaput, ostali jednom, ukupno ${n + r} upisa.` : `Rep je prazan i pomera se za 0 mesta, pa sva tri reda ostave niz kakav jeste. Poseban uslov ne treba.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, r = k % n, rest = n - r, out = [center("t", 30, "nums"), ...indices(54, n)];
      if (f.done) out.push(...row("a", f.a, 64, n, () => "found"));
      else if (!f.moved) out.push(...row("a", f.a, 64, n, (i) => (f.tail && i >= rest ? "active" : "idle")));
      else {
        out.push(...row("a", f.a.slice(0, rest), 64, n, () => (f.back ? "idle" : "active"), (i) => i + r));
        if (f.back) out.push(...row("a", f.a.slice(rest), 64, n, () => "active"));
        else out.push(...f.a.slice(0, r).map((x, i) => (i < rest ? x : f.a[i])).map((x, i) => cell("old" + i, i, 64, n, sg(x.v), "dim")), center("o", 130, "zatamnjeno: stare vrednosti, smeju da se pregaze"));
      }
      if (f.tail) out.push(center("u", 182, "tail, pomoćni niz"), ...f.a.slice(rest).map((x, i) => cell("t" + x.id, i + (n - r) / 2, 194, n, sg(x.v), f.back ? "seen" : "compare")));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Najjednostavniji oblik sa ${concept("pomocni-niz", "pomoćnim nizom")} napravi ceo novi niz, upiše svaki broj na ${code("(i + k) mod n")} i prepiše sve nazad. Ali kad se prvih n − k pomeri udesno, pregazi se samo poslednjih k mesta. Dovoljno je sačuvati njih.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog reda su vrednosti sa kraja na sigurnom. Drugi red premešta ${code("nums[0..n−k]")} na ${code("[k..n]")}: i izvor i odredište imaju n − k mesta, i time je desni deo konačan. Na prvih k mesta treba da dođe baš sačuvani rep.</p>`],
      ["Preklapanje kod pomeranja", `
        <p>Izvor i odredište se preklapaju kad je k manje od n − k. Ko bi kopirao sleva, već posle k brojeva bi čitao ono što je upravo upisao. ${concept("copy-within", "copy_within")} to rešava: ponaša se kao da je sve prvo pročitano, pa tek onda upisano.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n + k upisa, u tri velika kopiranja. <b>Memorija, O(k)</b>: za k = 99.999 i ${code("i32")} skoro 400 KB.</p>
        <p>Umesto repa sme da se sačuva <b>kraći</b> od dva dela, pa je pomoćni niz najviše n/2. Kod je tada duži za jednu granu. Baš to radi biblioteka, kad je kraći deo mali.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled.</b> Pomeranje pre čuvanja repa uništi rep.</li>
        <li><b>${code("split_off")} umesto kopije.</b> ${code("nums.split_off(n - k)")} skrati niz, pa rep posle mora da se umetne na početak, što opet pomera sve.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("to_vec")} napravi nov ${code("Vec")} od isečka, i time prestaje pozajmica niza. Da je ${code("tail")} samo pogled, sledeći red se ne bi preveo.</li>
        <li>${concept("copy-from-slice", "copy_from_slice")} traži da obe strane budu iste dužine, i ovde jesu: po k.</li></ul>`],
    ],
  };

  // ---------- 2. krugovi ----------
  const cycles = {
    id: "krugovi", tab: "2. Krugovi", name: "Krugovi zamena", file: "cycles", title: "Svako istisne onog ko mu stoji na mestu", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Uzmi broj u ruku i odnesi ga na njegovo mesto. Onaj koji je tu stajao ide u ruku, pa na svoje mesto, i tako dok se krug ne zatvori. Ako ima još nesmeštenih, kreni od sledećeg mesta.",
    pro: "Svaki broj se upiše tačno jednom, odmah na konačno mesto", con: "Skače po nizu, a svaki korak čeka prethodni, pa je najsporije ili među najsporijima",
    why: [["Prednost", "Najmanji mogući broj upisa: vredi kad su elementi veliki, a premeštanje skupo."], ["Mana", "Procesor ne može da kopira više brojeva odjednom, a kod velikih nizova ni da iskoristi keš."]],
    frames({ v, k }) {
      const n = v.length, r = k % n, a = items(v), f = [], set = new Set(), rounds = gcd(n, r);
      const snap = (o) => f.push({ a: [...a], set: [...set], ...o });
      snap({ hl: ["let k = k as usize % n;"], say: `${turn(k, n)}${r ? " Broj sa mesta i ide na i + " + r + ", a preko kraja opet od početka." : ""}` });
      let start = 0, first = true;
      while (set.size < n) {
        let hand = a[start], at = start, from = start;
        a[start] = null;
        snap({ hand, start, hl: ["let mut hand = nums[start];"], say: start === 0 ? `Broj ${sg(hand.v)} ide u ruku. Njegovo mesto je sada slobodno, ali će se popuniti tek na kraju kruga.` : `Krug se zatvorio, a smešteno je ${set.size} od ${n}. Novi krug kreće od mesta ${start}, sa brojem ${sg(hand.v)}.` });
        do {
          from = at; at = (at + r) % n;
          const out = a[at], placed = hand; a[at] = hand; hand = out; set.add(at);
          const closed = at === start, wrap = from + r >= n && r;
          snap({ hand, start, hop: from === at ? null : [from, at], at, hl: ["swap(&mut hand, &mut nums[at]);"], say: closed ? (r ? `${sg(placed.v)} ide na mesto ${at}, odakle je krug krenuo. Ruka je prazna i krug je zatvoren.` : `Pomeraj je 0, pa se ${sg(placed.v)} vraća na isto mesto. Krug ima samo jedan broj.`) : `${sg(placed.v)} seda na mesto ${at}${wrap ? `, jer je ${from} + ${r} − ${n} = ${at}` : ""}. ${first ? `Tu je stajao ${sg(hand.v)}, i on sada ide u ruku. Upis ga nije uništio.` : `U ruku ide ${sg(hand.v)}.`}` });
          first = false;
        } while (at !== start);
        start++;
      }
      snap({ done: true, answer: vals(a), hl: ["while placed < n {"], say: `Smešteno je svih ${n}, pa je gotovo: [${vals(a).map(sg).join(", ")}]. ${rounds === 1 ? "Jedan krug je obišao ceo niz." : `Krugova je bilo ${rounds}, koliko je najveći zajednički delilac brojeva ${n} i ${r}. Jedan krug ne bi bio dovoljan.`}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, y = 150;
      return [label("hl", W / 2 - 40, 43, "u ruci", { anchor: "end" }), mark.cell("slot", W / 2 - 30, 18, 60, 40, "", { state: "ghost", over: true }),
        ...(f.hand ? [mark.cell("x" + f.hand.id, W / 2 - (grid(n).w - 4) / 2, 18, grid(n).w - 4, 40, sg(f.hand.v), { size: 16, state: "active", over: true })] : []),
        ...(f.hop ? [mark.arc("hop", mid(f.hop[0], n), mid(f.hop[1], n), y - 4, { state: "active", lift: 50 })] : []),
        ...f.a.map((x, i) => (x ? cell("x" + x.id, i, y, n, sg(x.v), f.done ? "found" : i === f.at ? "compare" : f.set.includes(i) ? "seen" : "idle") : cell("e" + i, i, y, n, "", "ghost"))),
        ...indices(y + 58, n), ...(f.start != null ? [mark.pointer("start", mid(f.start, n), y + 66, "start")] : []),
        center("c", 300, `smešteno ${f.set.length} od ${n}`)];
    },
    article: [
      ["Ideja", `
        <p>Za svaki broj se zna konačno mesto. Upis na njega ugrozi samo jedan broj, onaj koji tu stoji, pa je dovoljno da se on na trenutak sačuva. Zatim je on na redu. To je ${concept("ciklicna-zamena", "ciklična zamena")}; jedina razlika je što ovde mesto kaže položaj broja, a ne njegova vrednost.</p>`],
      ["Zašto se krug uvek zatvori na početku", `
        <p>Na svako mesto dolazi tačno jedan broj, i sa svakog odlazi tačno jedan. Zato put ne može da uđe u mesto na kom je već bio, osim u ono od kog je krenuo: svako drugo je svog prethodnika već imalo.</p>`],
      ["Koliko ima krugova", `
        <p>Posle t skokova se stiže na ${code("t · k mod n")}. Na početak se prvi put vrati kad je ${code("t · k")} deljivo sa n, a to je za t = n / NZD(n, k). Svaki krug ima toliko mesta, pa je krugova NZD(n, k). Za n = 10 i k = 4 su to dva kruga po pet: parna i neparna mesta.</p>
        <p>Susedna mesta 0, 1, …, NZD − 1 su uvek u različitim krugovima, pa je dovoljno da se novi početak pomeri za jedan. Kod ne računa ${concept("najveci-zajednicki-delilac", "NZD")}, nego broji smeštene i stane na n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: tačno n zamena sa rukom. <b>Memorija, O(1)</b>: jedan broj i tri brojača.</p>
        <p>Po broju upisa je ovo najštedljivije, ali merenje kaže drugo. Svaki skok zavisi od prethodnog, a kod velikog niza gotovo svaki traži drugi komad memorije.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedan krug.</b> Sa n = 7 i k = 3 radi, jer je NZD 1, i baš to je primer iz zadatka. Za n = 4 i k = 2 polovina niza ostane nepomerena.</li>
        <li><b>Uslov na početku petlje.</b> Sa ${code("while at != start")} se krug ne bi ni pokrenuo. Zato je provera na kraju: ${code("loop")} i ${code("break")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-swap", "mem::swap")} zameni ruku i mesto u nizu. Dve promenljive pozajmice su dozvoljene, jer je ruka posebna promenljiva, van niza.</li>
        <li>Oduzimanje ${code("n")} umesto ostatka pri deljenju radi jer je korak manji od n, pa se kraj pređe najviše jednom. Deljenje je za procesor mnogo skuplje od poređenja.</li></ul>`],
    ],
  };

  // ---------- 3. tri obrtanja ----------
  const reversals = {
    id: "tri_obrtanja", tab: "3. Tri obrtanja", name: "Tri obrtanja", file: "three_reversals", title: "Sve naopako, pa svaki deo ispravi", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Obrtanje celog niza dovede rep na početak, ali naopako. Posebno obrtanje svakog od dva dela vrati im redosled.",
    pro: "Najlakše se pamti, i vreme ne zavisi od k; za srednje dužine čak i brže od biblioteke", con: "Svaki broj premesti dvaput, i kad je k = 1",
    why: [["Prednost", "Tri poziva iste gotove metode, bez indeksa i bez uslova za posebne slučajeve."], ["Mana", "Za mali pomeraj je dovoljno jedno pomeranje celog bloka, a ovde se sve radi dvaput."]],
    frames({ v, k }) {
      const n = v.length, r = k % n, a = items(v), f = [], snap = (o) => f.push({ a: [...a], ...o });
      snap({ hl: ["let k = k as usize % nums.len();"], say: `${turn(k, n)} Crte ispod niza pokazuju dva dela koja treba da zamene mesta.` });
      const flip = (from, to, part, text) => { for (let l = from, e = to - 1, c = 0; l < e; l++, e--, c++) { [a[l], a[e]] = [a[e], a[l]]; snap({ part, pair: [l, e], hl: [["nums.reverse();", "tail.reverse();", "rest.reverse();"][part]], say: c === 0 ? text : `Mesta ${l} i ${e}.` }); } };
      flip(0, n, 0, `Prvo obrtanje, ceo niz: krajevi menjaju mesta, pa se ide ka sredini.`);
      snap({ part: 0, split: true, hl: ["let (tail, rest) = nums.split_at_mut(k);"], say: r ? `${some("Poslednj", r, "je", "su")} sada na početku, a ${some("prv", n - r, "je", "su")} iza. Dakle, svaki deo je na svom mestu, samo naopako. Niz se deli na mestu ${r}.` : "Pomeraj je 0, pa je prvi deo prazan, a drugi je ceo niz. Drugo obrtanje će poništiti prvo." });
      flip(0, r, 1, `Drugo obrtanje, samo ${r === 1 ? "prvi broj" : `prv${plural(r, "ih", "a", "ih")} ${r}`}. Preko granice se ne prelazi.`);
      flip(r, n, 2, `${r > 1 ? "Treće" : "Sledeće"} obrtanje, ${r ? `samo ostatak od ${n - r}` : "opet ceo niz"}.`);
      snap({ split: true, done: true, answer: vals(a), hl: ["rest.reverse();"], say: `Oba dela su ispravljena: [${vals(a).map(sg).join(", ")}]. Zamena je bilo ${(n >> 1) + (r >> 1) + ((n - r) >> 1)}, a svaki broj je premešten najviše dvaput.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, r = k % n, y = 110, cut = f.split || f.part ? r : n - r, names = f.split || f.part ? ["rep", "ostatak"] : ["ostatak", "rep"];
      const range = f.part === 0 ? [0, n] : f.part === 1 ? [0, r] : [r, n];
      return [center("t", 40, f.done ? "gotovo" : f.part == null ? "nums" : f.split ? "ceo niz je obrnut" : ["1. obrtanje: ceo niz", "2. obrtanje: rep", "3. obrtanje: ostatak"][f.part]), ...indices(y - 10, n),
        ...row("a", f.a, y, n, (i) => (f.done ? "found" : f.pair ? (f.pair.includes(i) ? "active" : i < range[0] || i >= range[1] ? "dim" : i < f.pair[0] || i > f.pair[1] ? "seen" : "idle") : f.split ? (i < r ? "active" : "compare") : i >= n - r ? "active" : "compare")),
        ...(f.part === 0 && !f.split ? under("whole", 0, n, y + 56, n, `svih ${n}`) : [...(cut > 0 ? under("p0", 0, cut, y + 56, n, grid(n).w * cut > 60 ? names[0] : "") : []), ...(cut < n ? under("p1", cut, n, y + 56, n, grid(n).w * (n - cut) > 60 ? names[1] : "") : [])]),
        ...(f.pair ? [mark.arc("sw", mid(f.pair[0], n), mid(f.pair[1], n), y - 24, { state: "active", lift: 30 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Neka je niz A B, gde je B poslednjih k brojeva. Obrnuto A se piše Aʳ. Obrtanje celog niza obrne i redosled delova i sadržaj svakog:</p>
        <pre>(A B)ʳ  =  Bʳ Aʳ
obrni svaki deo:  B A</pre>
        <p>Dvaput obrnuto je kao da nije ni dirano, pa ostane samo zamena mesta.</p>`],
      ["Gde se to još vidi", `
        <p>Isti postupak nad rečima umesto nad dva dela rešava <a href="../leetcode_0186_reverse_words_in_a_string_2/index.html#dva_obrtanja">Reverse Words in a String II</a>: ceo niz naopako, pa svaka reč. Nad povezanom listom je u zadatku <a href="../leetcode_0061_rotate_list/index.html#tri_obrtanja">Rotate List</a>.</p>`],
      ["Da li je svejedan redosled", `
        <p>Jeste: prvo delovi, pa ceo niz, daje isto. Razlika je samo u granici. Ako se prvo obrću delovi, presek je na mestu n − k, a posle obrtanja celog niza je na mestu k. Mešanje ta dva je najčešća greška.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n/2 zamena za ceo niz i još najviše n/2 za delove, dakle najviše n zamena. <b>Memorija, O(1)</b>.</p>
        <p>Iako premešta dvaput više nego što mora, u merenju je među najbržima. Pristup memoriji je pravilan, sa oba kraja ka sredini, pa prevodilac obrće više brojeva odjednom, a keš unapred dovlači sledeće.</p>`],
      ["Zamke", `
        <ul><li><b>Granica posle prvog obrtanja.</b> Deli se na k, a ne na n − k.</li>
        <li><b>${code("k")} pre ostatka.</b> Bez ${code("% n")} bi ${code("split_at_mut(k)")} prekinuo program za k veće od dužine.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at-mut", "split_at_mut")} vraća dva dela koji smeju da se menjaju, pa su imena ${code("tail")} i ${code("rest")} umesto opsega sa indeksima.</li>
        <li>Prazan deo i deo od jednog broja su dozvoljeni, pa za k = 0 i k = 1 nema posebnih uslova. Vidi ${concept("swap-i-reverse", "reverse")}.</li></ul>`],
    ],
  };

  // ---------- 4. zamena blokova ----------
  const blocks = {
    id: "blokovi", tab: "4. Zamena blokova", name: "Zamena blokova", file: "block_swap", title: "Kraći deo odmah sedne na svoje mesto", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Kraći deo zameni mesto sa jednako dugim komadom dužeg. Time početak dobija konačan sadržaj, a iza njega ostaje isti zadatak, samo manji: opet dva dela koja treba da zamene mesta.",
    pro: "Posle svakog koraka je prefiks gotov; kad su delovi veliki, radi sa velikim blokovima", con: "Za k = 1 su blokovi od po jednog broja, i tada je najsporije",
    why: [["Prednost", "Svaka zamena bar jedan blok odnese na konačno mesto, pa posla nema dvaput."], ["Mana", "Dužina bloka je dužina kraćeg dela, a ona ume da bude 1."]],
    frames({ v, k }) {
      const n = v.length, r0 = k % n, a = items(v), f = []; let right = r0, left = n - r0, from = 0, count = 0, moves = 0;
      const snap = (o) => f.push({ a: [...a], from, left, right, ...o });
      snap({ hl: ["let mut right = k as usize % nums.len();"], say: `${turn(k, n)} Levi deo ima ${nums(left)}, a desni ${right}. Treba da zamene mesta.` });
      while (left && right) {
        const b = Math.min(left, right), same = left === right;
        snap({ block: b, hl: ["let block = left.min(right);"], say: count === 0 ? `Kraći deo ima ${nums(b)}. Na prvih ${slots(b)} treba da dođe početak desnog dela, dakle ${vals(a.slice(from + left, from + left + b)).map(sg).join(", ")}. ${same ? "Delovi su jednaki, pa će jedna zamena biti dovoljna." : "Toliko se menja odjednom."}` : `Ostali su delovi od ${left} i ${right}, pa je blok ${b}.` });
        for (let i = 0; i < b; i++) [a[from + i], a[from + left + i]] = [a[from + left + i], a[from + i]];
        from += b; moves += b;
        if (left > right) left -= b; else right -= b;
        count++;
        snap({ swapped: b, hl: ["a[..block].swap_with_slice(&mut b[..block]);"], say: left && right ? `${b === 1 ? "Prvo slobodno mesto je gotovo" : `${slots(b)[0].toUpperCase()}${slots(b).slice(1)} ${plural(b, "je gotovo", "su gotova", "je gotovo")}`} i više se ne ${plural(b, "dira", "diraju", "dira")}. ${count === 1 ? `Iza su opet dva dela koja treba da zamene mesta, od ${left} i ${right}: od dužeg je oduzet kraći.` : `Ostaje ${left} i ${right}.`}` : `Oba dela su bila iste dužine, pa su i poslednja mesta gotova.` });
      }
      snap({ done: true, answer: vals(a), hl: ["while left > 0 && right > 0 {"], say: `${count ? `Jedan deo je prazan, pa nema šta da se menja: ` : "Desni deo je prazan, pa petlja ne počinje: "}[${vals(a).map(sg).join(", ")}].${count ? ` Krugova je bilo ${count}, a zamena ukupno ${moves}.` : ""}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, y = 100, end = f.from + f.left + f.right, cut = f.from + f.left;
      const inFront = (i) => f.block && i >= f.from && i < f.from + f.block, inBack = (i) => f.block && i >= cut && i < cut + f.block;
      const wide = (c) => grid(n).w * c > 56;
      return [center("t", 34, f.block ? `blok od ${f.block}` : f.done ? "gotovo" : f.swapped ? "posle zamene" : "nums"), ...indices(y - 10, n),
        ...row("a", f.a, y, n, (i) => (f.done ? "found" : i < f.from ? "seen" : inFront(i) ? "active" : inBack(i) ? "compare" : "idle")),
        ...(f.left && !f.done ? under("L", f.from, cut, y + 56, n, wide(f.left) ? `levi, ${f.left}` : `${f.left}`) : []), ...(f.right && !f.done ? under("R", cut, end, y + 56, n, wide(f.right) ? `desni, ${f.right}` : `${f.right}`) : []),
        ...(f.block ? [mark.link("down1", mid(f.from + (f.block - 1) / 2, n), y + 88, mid(f.from + (f.block - 1) / 2, n), y + 118, {}), mark.link("bus", mid(f.from + (f.block - 1) / 2, n), y + 118, mid(cut + (f.block - 1) / 2, n), y + 118, {}), mark.link("down2", mid(cut + (f.block - 1) / 2, n), y + 118, mid(cut + (f.block - 1) / 2, n), y + 88, { arrow: true }), center("sw", y + 142, "menjaju mesta, broj za broj")] : []),
        center("g", 290, `gotovo: ${f.from} od ${n}`)];
    },
    article: [
      ["Ideja", `
        <p>Da su delovi iste dužine, bilo bi dovoljno da zamene mesta broj za broj. Kad nisu, uradi se koliko može: kraći se zameni sa jednako dugim komadom dužeg. Posle toga je početak konačan, a ostatak je isti zadatak sa manjim delovima.</p>
        <pre>6 + 4  →  2 + 4  →  2 + 2  →  gotovo</pre>`],
      ["Zašto je početak konačan", `
        <p>Na početku rezultata stoji početak desnog dela. Baš ti brojevi se donose u prvom koraku. Za ostatak postoje dva slučaja:</p>
        <ul><li><b>Desni je kraći.</b> Ceo je stigao napred. Na njegovo mesto, na kraj, otišao je početak levog dela, a treba da stoji <b>ispred</b> ostatka levog dela. Dakle, opet dva dela u pogrešnom redosledu.</li>
        <li><b>Levi je kraći.</b> Ceo je otišao iza prvog komada desnog dela, a treba da bude iza celog desnog dela. Opet isto.</li></ul>`],
      ["Veza sa Euklidovim algoritmom", `
        <p>Od dužeg dela se u svakom krugu oduzme kraći, dok se ne izjednače. To je ${concept("najveci-zajednicki-delilac", "Euklidov algoritam")} sa oduzimanjem, i poslednji blok ima dužinu NZD(n, k). Za 6 i 4 su blokovi redom 4, 2 i 2, i NZD je 2, isti broj koji kod krugova kaže koliko ih ima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka zamena dva broja bar jedan stavi na konačno mesto, pa ih je manje od n. <b>Memorija, O(1)</b>.</p>
        <p>Broj krugova zavisi od odnosa delova. Za k = n/2 je jedan, a za k = 1 ih je n − 1, sa blokom od jednog broja. Zbir je isti, ali n − 1 poziva košta mnogo više od jednog.</p>`],
      ["Zamke", `
        <ul><li><b>Pogrešan deo se smanji.</b> Posle zamene se od dužeg oduzme kraći, a kraći ostane iste dužine: na njegovom mestu je sada komad dužeg koji čeka.</li>
        <li><b>Jednaki delovi.</b> Tada je posle zamene sve gotovo. U kodu se desni svede na 0, i petlja stane.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("swap_with_slice")} zameni sadržaj dva isečka iste dužine. Prevodilac zna da se ne preklapaju, jer su došli iz ${concept("split-at-mut", "split_at_mut")}, pa sme da menja po više brojeva odjednom.</li>
        <li>${code("open = &mut open[block..]")} skrati pogled na deo koji nije sređen. Zato nema promenljive „odakle“ koja bi se svuda dodavala.</li></ul>`],
    ],
  };

  // ---------- 5. biblioteka ----------
  const FITS = 64;
  const library = {
    id: "biblioteka", tab: "5. rotate_right", name: "Gotova metoda rotate_right", file: "library", best: true, technique: ["In-place modification"], title: "Biblioteka bira postupak prema dužini kraćeg dela", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Isečci u Rustu imaju metodu koja radi baš ovo. Iznutra ne koristi jedan postupak, nego bira: kratak deo stavi na stranu, a duge menja u blokovima. Ostaje samo da se k svede na ostatak.",
    pro: "Jedan red, bez dodatne memorije na heap-u, i na velikim nizovima najbrže ili izjednačeno", con: "Za dužine od nekoliko stotina do nekoliko hiljada tri obrtanja umeju da budu brža",
    why: [["Zašto ovo", "Spaja prednosti ostalih: mali pomeraj je jedno kopiranje, a veliki ne traži memoriju."], ["Kada ne", "Kad se na razgovoru traži da se postupak napiše: tada tri obrtanja."]],
    frames({ v, k }) {
      const n = v.length, r = k % n, l = n - r, a = items(v), ans = rotated(a, r), f = [], short = Math.min(l, r), tail = r <= l;
      const call = ["nums.rotate_right(k);"];
      f.push({ a, hl: ["let k = k as usize % nums.len();"], say: `${turn(k, n)} Ovo mora da se uradi pre poziva: za pomeraj veći od dužine ${code("rotate_right")} prekida program.` });
      if (r) {
        f.push({ a, parts: true, hl: call, say: `Poziv podeli niz na dva dela, od ${l} i ${r}. Dalje je posao biblioteke. Opisan je izvorni kod verzije 1.91; dokumentacija obećava samo rezultat i vreme O(n).` });
        f.push({ a, parts: true, choose: true, hl: call, say: `Prvo se gleda kraći deo, ovde ${nums(short)}. Na steku je spremno 256 bajtova, što je ${FITS} broja tipa i32. Kraći deo staje, pa se koristi prvi postupak.` });
        f.push({ a, parts: true, choose: true, saved: true, hl: call, say: `Kraći deo, ${tail ? "desni" : "levi"}, kopira se na stek. ${tail ? "To je isto što i rep na stranu, samo bez traženja memorije." : "Rešenje „rep na stranu“ bi ovde čuvalo duži deo, i to u novoj memoriji."}` });
        f.push({ a, choose: true, saved: true, moved: true, hl: call, say: `Duži deo se pomeri odjednom, kao jedan blok, za ${slots(short)} ${tail ? "udesno" : "ulevo"}.` });
        f.push({ a: ans, choose: true, back: true, hl: call, say: `Sačuvani deo se vrati na ispražnjeno mesto. Svaki broj iz dužeg dela je pomeren samo jednom.` });
      }
      f.push({ a: ans, choose: true, done: true, answer: vals(ans), hl: call, say: `${r ? `Rezultat: [${vals(ans).map(sg).join(", ")}]. ` : "Pomeraj je 0, pa metoda odmah izlazi i niz ostaje isti. "}Kad kraći deo ima više od ${FITS} broja, biblioteka umesto toga menja blokove. Treći postupak, krugovi, za ${code("i32")} se nikad ne izabere.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, r = k % n, l = n - r, y = 60, tail = r <= l, short = Math.min(l, r), inShort = (i) => (tail ? i >= l : i < l);
      const out = [center("t", 24, "nums"), ...indices(y - 10, n)];
      if (f.moved) {
        const long = f.a.filter((_, i) => !inShort(i));
        out.push(...row("a", long, y, n, () => "compare", (i) => (tail ? i + r : i)), ...Array.from({ length: short }, (_, i) => cell("e" + i, tail ? i : n - short + i, y, n, "", "ghost")));
      } else out.push(...row("a", f.a, y, n, (i, x) => (f.done ? "found" : f.back ? (inShort(x.id) ? "active" : "seen") : f.saved ? (inShort(i) ? "dim" : "idle") : f.parts ? (inShort(i) ? "active" : "compare") : "idle")));
      if (f.saved) out.push(...f.a.filter((_, i) => inShort(i)).map((x, i) => cell("b" + x.id, i + (n - short) / 2, 136, n, sg(x.v), "active")), label("bl", W / 2, 196, "na steku", { anchor: "middle" }));
      if (f.choose) {
        const rows = [[`kraći deo staje u 256 bajtova (${FITS} broja i32)`, "na stranu, pa jedno pomeranje"], ["inače, element do 32 bajta", "zamena blokova"], ["inače, veliki elementi", "krugovi"]];
        out.push(label("q", 60, 230, "šta biblioteka bira"));
        rows.forEach(([when, what], i) => { const on = i === 0 && r > 0; out.push(mark.cell("w" + i, 60, 244 + i * 44, 400, 34, when, { size: 13, state: on ? "active" : "idle" }), mark.link("wl" + i, 462, 261 + i * 44, 476, 261 + i * 44, { arrow: true, state: on ? "active" : "idle" }), mark.cell("h" + i, 480, 244 + i * 44, 250, 34, what, { size: 13, state: on ? "active" : "idle" })); });
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Pomeranje ukrug je dovoljno česta potreba da postoji u standardnoj biblioteci, na svakom ${concept("isecak", "isečku")}. Uz ${code("rotate_right")} ide i ${code("rotate_left")}. Kako se koriste i na šta treba paziti je na stranici ${concept("rotate-left-i-rotate-right", "rotate_left i rotate_right")}.</p>`],
      ["Tri postupka iznutra", `
        <p>Izvorni kod (${code("core/src/slice/rotate.rs")}, Rust 1.91) bira ovim redom:</p>
        <ul><li><b>Kraći deo staje u 256 bajtova.</b> Kopira se na stek, duži se pomeri jednim ${code("memmove")}, i kraći se vrati. To je prvo rešenje ove stranice, bez zauzimanja memorije.</li>
        <li><b>Element veći od 32 bajta, ili ukupno manje od 24 elementa.</b> Krugovi: kod velikih elemenata se isplati da se svaki premesti samo jednom.</li>
        <li><b>Ostalo.</b> Zamena blokova.</li></ul>
        <p>Za ${code("i32")} srednji slučaj ne može da nastupi. Ako kraći deo ima bar 65 brojeva, ukupno ih je bar 130, a element je samo 4 bajta.</p>`],
      ["Zašto baš takva podela", `
        <p>Zamena blokova je loša kad je blok mali. Baš tada kraći deo staje na stek, pa je prvi postupak pokrije. Zato biblioteka nema slabu tačku koju četvrto rešenje ima za k = 1. Ipak, ni blokovi posle nekoliko krugova ne moraju da ostanu veliki, i tu se gubi nešto vremena u odnosu na tri obrtanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, i to dokumentacija garantuje. <b>Memorija, O(1)</b>: 256 bajtova na steku, bez obzira na n.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeraj veći od dužine.</b> Metoda ne uzima ostatak sama, nego prekida program. Za k jednako dužini je dozvoljeno i ne radi ništa.</li>
        <li><b>Zavisnost od unutrašnjosti.</b> Koji se postupak bira je detalj koji sledeća verzija sme da promeni. Na to se ne oslanja kod, nego samo objašnjenje brzine.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("k as usize")} je bezbedno jer zadatak daje k od 0 naviše. Negativan broj bi postao ogroman, i rezultat bi bio pogrešan bez ikakve poruke.</li>
        <li>Potpis traži ${code("&mut Vec<i32>")}, iako bi ${code("&mut [i32]")} bio dovoljan: dužina se ne menja. Zato clippy u običnom kodu predlaže isečak.</li></ul>`],
    ],
  };

  LC.start({
    number: 189, title: "Rotate Array", difficulty: "Srednje", url: "https://leetcode.com/problems/rotate-array/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "samo vežba: isečci već imaju rotate_right, a za stalno pomeranje postoji VecDeque",
      summary: "Pomeri niz za k mesta udesno, ukrug i u mestu.",
      topics: ["Math", "Array"],
      techniques: ["Cyclic sort", "Cycle and stride", "In-place modification", "Greatest common divisor", "Auxiliary array"],
      structures: ["Vec"],
      rust: ["copy_from_slice", "copy_within", "Slice", "mem::swap", "rotate_left and rotate_right", "split_at_mut", "swap and reverse"],
    },
    input: {
      fields: [{ id: "v", label: "nums", size: 34 }, { id: "k", label: "k", size: 6 }],
      presets: [
        { label: "Dva kruga, k veće od n", values: { v: "10 20 30 40 50 60 70 80 90 100", k: "14" } },
        { label: "LeetCode 1", values: { v: "1 2 3 4 5 6 7", k: "3" } },
        { label: "LeetCode 2", values: { v: "-1 -100 3 99", k: "2" } },
        { label: "Samo jedno mesto", values: { v: "1 2 3 4 5 6 7 8", k: "1" } },
        { label: "Rep duži od ostatka", values: { v: "5 1 4 2 3 9 8 7", k: "6" } },
        { label: "Pun krug", values: { v: "7 8 9", k: "6" } },
      ],
      parse(x) {
        const v = x.v.replace(/[[\]]/g, "").replace(/−/g, "-").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || +t > 999 || +t < -100) throw new Error(`nums: „${t}“ nije ceo broj od -100 do 999.`); return +t; });
        if (!v.length || v.length > 12) throw new Error("nums: za prikaz treba od 1 do 12 brojeva.");
        if (!/^\d{1,6}$/.test(x.k.trim()) || +x.k > 100000) throw new Error("k: potreban je ceo broj od 0 do 100000.");
        return { v, k: +x.k };
      },
      random(rnd) { const r = (t) => Math.floor(rnd() * t), n = 1 + r(12); return { v: Array.from({ length: n }, () => r(60) - 20), k: r(10) ? r(2 * n + 2) : r(100001) }; },
      /** Nezavisno od scena: pravilo iz zadatka, mesto po mesto. */
      valid: ({ v, k }, ans) => ans.length === v.length && v.every((x, i) => ans[(i + k) % v.length] === x),
    },
    scenes: [task, aside, cycles, reversals, blocks, library],
    compare: {
      nLabel: "dužina niza",
      layouts: [["any", "bilo koji pomeraj"], ["small", "pomeraj od 1 do 3"], ["half", "pomeraj oko polovine"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji pomeraj. Pravljenje ulaza i oslobađanje memorije se ne mere, a zauzimanje pomoćnog niza da.",
      verdictTitle: "Izabrano: gotova metoda rotate_right",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const a = at("any", 100000), s = at("small", 100000);
        const names = { tail_aside: "rep na stranu", cycles: "krugovi", three_reversals: "tri obrtanja", block_swap: "zamena blokova" }, kinds = { any: "bilo koji", small: "mali", half: "srednji" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => {
          const worse = bench[l].filter((b) => b.library > b[k] * 1.1), most = Math.max(...worse.map((b) => b.library / b[k]));
          return worse.length ? `${names[k]}, ${kinds[l]} pomeraj: n = ${worse.map((b) => num(b.n)).join(", ")}, najviše ${x(most, 1)} puta` : null;
        })).filter(Boolean);
        return `<p>Jedan red, a nema pomeraja kod kog je mnogo sporija od drugih rešenja. Niz od 100.000 brojeva pomeri za ${t(a.library)} kad je pomeraj bilo koji, a za ${t(s.library)} kad je mali.</p>
        <ul><li><b>Zašto ne tri obrtanja:</b> na 100.000 brojeva i bilo kom pomeraju im treba ${t(a.three_reversals)}, dakle skoro isto. Kod malog pomeraja im treba ${t(s.three_reversals)}, ${x(s.three_reversals, s.library)} puta više, jer sve premeštaju dvaput.</li>
        <li><b>Zašto ne zamena blokova:</b> za veliki pomeraj je to isti postupak, ali za mali traje ${t(s.block_swap)}, ${x(s.block_swap, s.library)} puta duže.</li>
        <li><b>Zašto ne krugovi:</b> najmanje upisa, a ${x(a.cycles, a.library)} puta sporije na najvećem ulazu (${t(a.cycles)}).</li>
        <li><b>Zašto ne rep na stranu:</b> brz je kod malog pomeraja (${t(s.tail_aside)}), ali inače traži memoriju i na najvećem ulazu traje ${t(a.tail_aside)}.</li>
        <li><b>Gde je izabrano sporije bar 10 %:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Pet načina da se sačuva pregaženi broj", `
          <table><thead><tr><th>rešenje</th><th>gde čeka onaj kome je mesto zauzeto</th><th>upisa po broju</th></tr></thead><tbody>
          <tr><td>rep na stranu</td><td>u pomoćnom nizu, svih k</td><td>1 ili 2</td></tr>
          <tr><td>krugovi</td><td>u ruci, jedan po jedan</td><td>1</td></tr>
          <tr><td>tri obrtanja</td><td>na mestu onog sa kojim se zamenio</td><td>najviše 2</td></tr>
          <tr><td>zamena blokova</td><td>na mestu bloka sa kojim se zamenio</td><td>zavisi od odnosa delova</td></tr>
          <tr><td>biblioteka</td><td>na steku ili na mestu bloka, prema dužini</td><td>kao gore</td></tr></tbody></table>`],
        ["Najmanje upisa nije najbrže", `
          <p>Krugovi svaki broj upišu jednom, a najsporiji su na većini merenih ulaza. Tri obrtanja upišu dvaput i među najbržima su. Presuđuje redosled pristupa memoriji: kad se ide redom, procesor obrađuje više brojeva jednom naredbom i unapred dovlači sledeće. Kod krugova se sledeće mesto zna tek kad se završi prethodni skok.</p>`],
        ["Šta uzeti kad biblioteke nema", `
          <p>Tri obrtanja. Lako se pamte, teško se pogreše i vreme im ne zavisi od k. Ako su elementi veliki, recimo strukture od stotinak bajtova, vredi izmeriti i krugove: tada je svaki ušteđeni upis skup. To ovde nije mereno.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>k puta pomeri za jedno mesto.</b> O(n · k), dakle pet milijardi premeštanja za n = 100.000 i k = 50.000.</li>
          <li><b>Ceo nov niz.</b> Upis na ${code("(i + k) mod n")} u drugi niz dužine n. Rep na stranu je isto to, samo čuva manje; a opšti oblik je na stranici ${concept("pomocni-niz", "Pomoćni niz")}.</li>
          <li><b>Umetanje repa na početak</b>, sa ${code("split_off")} i ${code("splice")}. Opet pomoćni niz od k brojeva, uz mogućnost da ${code("Vec")} mora i da poraste.</li></ul>`],
      ],
    },
  });
})();
