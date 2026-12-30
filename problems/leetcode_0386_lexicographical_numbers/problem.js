// Lexicographical Numbers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 200;

  // ---------- račun ----------
  /** Traženi redosled, uređivanjem tekstova. */
  const sorted = (n) => range(n).map((i) => String(i + 1)).sort().map(Number);
  /** Broj i svi njegovi počeci: 123 daje 1, 12, 123. */
  const path = (x) => [...String(x)].map((_, i, a) => Number(a.slice(0, i + 1).join("")));
  const brief = (a) => (a.length > 24 ? `${a.slice(0, 14).join(", ")}, …, ${a.slice(-4).join(", ")}` : a.join(", "));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const COLS = 20, STEP = 36;
  /** Brojevi u redovima po dvadeset; kad ih je više od tri reda, vide se tri do reda u kom je `at`. */
  const grid = (values, y, look, at = 0) => {
    const top = Math.max(0, Math.floor(at / COLS) - 2);
    return values.slice(top * COLS, (top + 3) * COLS).map((v, i) => mark.cell("o" + v, 20 + (i % COLS) * STEP, y + Math.floor(i / COLS) * 29, 33, 25, v, { size: 12, state: look(v, top * COLS + i) }));
  };
  const X = (digit) => 122 + digit * 62, Y = (level) => 34 + level * 58;
  /**
   * Stablo cifara, samo deo oko tekućeg broja: po jedan red braće za svaki nivo na putu do njega.
   * Kolona je poslednja cifra. Brojevi veći od n su isprekidani, jer ne postoje.
   */
  const tree = (n, x, look) => {
    const p = path(x), out = [];
    p.forEach((on, level) => {
      const first = Math.floor(on / 10) * 10 || 1, count = level ? 10 : 9;
      out.push(label("tl" + level, 12, Y(level) + 20, level ? `počinju sa ${Math.floor(on / 10)}` : "jedna cifra", { size: 13 }));
      for (const v of range(count).map((i) => first + i)) out.push(mark.cell("t" + v, X(v % 10), Y(level), 54, 30, v, { size: 15, state: v > n ? "ghost" : look(v, level) }));
      if (level) out.push(mark.link("tk" + level, X(p[level - 1] % 10) + 27, Y(level - 1) + 32, X(on % 10) + 27, Y(level) - 2, { arrow: true, state: "active" }));
    });
    return out;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Brojevi poređani kao reči u rečniku", height: 330,
    lead: "Brojeve od 1 do n treba poređati kao što su poređane reči u rečniku: odlučuje prva cifra koja se razlikuje. Traži se O(n) vremena i O(1) dodatne memorije.",
    frames({ n }) {
      const f = [], order = sorted(n), ones = order.filter((v) => String(v)[0] === "1");
      f.push({ view: "plain", say: `Brojevi od 1 do ${n} u uobičajenom redosledu, po veličini.${n > 60 ? " Na slici je prvih 60." : ""}` });
      if (n >= 10) f.push({ view: "pair", say: "Uporedi 10 i 9 kao dve reči. Već prvi znakovi se razlikuju: 1 je pre 9. Tu se staje, pa je <b>10 pre 9</b>. To što 10 ima dve cifre nije ni stiglo na red." });
      f.push({ view: "group", say: n >= 10 ? `Zato svi brojevi koji počinju jedinicom idu zajedno, ispred dvojke. Ima ih ${ones.length}, a prvi među njima je sama jedinica: kad se jedna reč završi, a druga se nastavlja, kraća je prva.` : "Svi brojevi imaju po jednu cifru, pa niko nikome nije početak. Redosled ostaje običan." });
      if (n >= 10) f.push({ view: "tree", x: 10, say: "Isto to kao stablo: ispod svakog broja su oni koji nastaju kad mu se dopiše još jedna cifra. Broj 1 ima nastavke od 10 do 19, a oni veći od n ne postoje. Traženi redosled je: broj, pa sve ispod njega, pa tek onda njegov sused desno." });
      f.push({ view: "done", answer: order, say: `Odgovor je <b>[${brief(order)}]</b>.` });
      return f;
    },
    draw(f, { n }) {
      const order = sorted(n);
      if (f.view === "plain") return [label("l", 20, 40, `po veličini, od 1 do ${n}`), ...grid(range(n).map((i) => i + 1), 56, () => "idle")];
      if (f.view === "pair") {
        const row = (key, y, text) => [...text].map((c, i) => mark.cell(key + i, 330 + i * 56, y, 50, 46, c, { size: 24, state: i ? "dim" : "compare" }));
        return [label("p1", 270, 86, "broj 10"), ...row("a", 56, "10"), label("p2", 270, 156, "broj 9"), ...row("b", 126, "9"), center("c", 230, "1 je pre 9, dakle 10 je pre 9")];
      }
      if (f.view === "tree") return [...tree(n, f.x, (v, level) => (level ? "active" : v === 1 ? "compare" : "idle")), center("c", 190, "prvo broj 1, pa ceo drugi red, pa tek onda broj 2", 16), label("g", W / 2, 222, `isprekidani su veći od ${n}`, { anchor: "middle" })];
      return [label("l", 20, 40, "kao u rečniku"), ...grid(order, 56, (v) => (f.view === "done" ? "found" : String(v)[0] === "1" ? "active" : "idle"))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("n = 13")} odgovor je ${code("[1, 10, 11, 12, 13, 2, 3, 4, 5, 6, 7, 8, 9]")}, a za ${code("n = 2")} je ${code("[1, 2]")}. Tako računar poređa nazive ${code("slika1, slika2, slika10")} kad brojeve u njima vidi kao tekst: desetka dođe ispred dvojke.</p>`],
      ["Pravilo poređenja", `
        <p>To je ${concept("leksikografski-poredak", "leksikografski poredak")}. Dva zapisa se čitaju sleva, znak po znak.</p>
        <ul><li>Na prvoj razlici odlučuje manja cifra.</li>
        <li>Ako razlike nema, a jedan zapis se završio, on je prvi. Zato je 1 pre 10, a 10 pre 100.</li></ul>`],
      ["Ključno zapažanje: stablo cifara", `
        <p>Broj x ima najviše deset nastavaka: od 10x do 10x + 9. Svi oni počinju ciframa broja x, pa dolaze odmah iza njega. Ispred sledećeg broja iste dužine, x + 1, stignu i oni i svi njihovi nastavci. Kad se brojevi tako povežu, dobija se devet stabala, sa korenima od 1 do 9. To je isto što i ${concept("trie", "prefiksno stablo")} zapisa svih brojeva, a traženi redosled je njegov ${concept("obilazak-stabla", "obilazak")} u kome je čvor pre dece.</p>
        <p>Stablo ne mora da se pravi. Deca, roditelj i sused se izračunaju: 10x, x / 10 i x + 1.</p>`],
      ["Granice iz zadatka", `
        <p>n je od 1 do 50.000. Dodatno pitanje je O(n) vremena i O(1) memorije, pri čemu se niz koji se vraća ne računa.</p>`],
      ["Zamke", `
        <ul><li><b>n ispod 10.</b> Nema nijednog nastavka, i redosled je običan.</li>
        <li><b>n koje se završava nulom.</b> Broj 2 za ${code("n = 20")} ima samo jedan nastavak, 20. Posle njega se ne nastavlja na 21, nego na 3.</li>
        <li><b>Prelaz posle devetke.</b> Posle 19 dolazi 2, a ne 20. Broj 20 je tek nastavak dvojke. Isto tako posle 199 ne dolazi 200, nego opet 2, dve cifre kraći.</li></ul>`],
    ],
  };

  // ---------- 1. tekstovi ----------
  const texts = {
    id: "tekstovi", tab: "1. Uređivanje tekstova", name: "Uređivanje tekstova", file: "sort_texts", technique: ["Sorting", "Lexicographic order"], title: "Pretvori u tekst, uredi, vrati u brojeve", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Tekstovi se u Rustu već porede kao u rečniku. Zato je dovoljno da se svaki broj zapiše kao tekst, i da se tekstovi urede.",
    pro: "Tri reda koda, i nema šta da se pogreši", con: "Za svaki broj poseban tekst u memoriji, i uređivanje koje ne zna da su brojevi redom",
    why: [["Prednost", "Tačnost sledi iz same definicije redosleda, pa služi i kao provera za ostala rešenja."], ["Mana", "Ne ispunjava nijedan od dva dodatna zahteva: ni O(n), ni O(1) memorije."]],
    frames({ n }) {
      const f = [], order = sorted(n);
      const pairs = [["1", "2"], ["10", "9"], ["1", "10"], ["19", "2"]].filter((p) => p.every((t) => Number(t) <= n));
      f.push({ view: "made", hl: ["let mut texts: Vec<String>"], say: `Svaki broj postaje tekst.${n > 60 ? " Na slici je prvih 60." : ""} Svaki tekst je poseban komad memorije na heap-u, pa ih za ovo n ima ${n}.` });
      const notes = {
        "1-2": "Tekstovi „1“ i „2“: razlikuju se na prvom znaku, i 1 je manje.",
        "10-9": "Tekstovi „10“ i „9“: opet odlučuje prvi znak, pa je „10“ prvi. Kod brojeva bi bilo obrnuto.",
        "1-10": "Tekstovi „1“ i „10“: prvi znak je isti, a „1“ se tu završava. Kraći je prvi.",
        "19-2": "Tekstovi „19“ i „2“: jedinica je pre dvojke, pa devetka na drugom mestu nije važna.",
      };
      for (const p of pairs) f.push({ view: "pair", pair: p, hl: ["texts.sort_unstable();"], say: notes[p.join("-")] });
      for (let d = 1; d <= Math.min(9, n); d++) {
        const last = order.findLastIndex((v) => String(v)[0] === String(d)), many = order.filter((v) => String(v)[0] === String(d)).length;
        f.push({ view: "sorted", upto: d, at: last, hl: ["texts.sort_unstable();"], say: d === 1 ? `Kad se uređivanje završi, na početku su tekstovi koji počinju sa 1. Ima ih ${many}. Slika prikazuje samo ishod, po grupama. Kojim redom se porede, bira biblioteka.` : `${many === 1 ? "Zatim jedini tekst koji počinje" : `Zatim ${many} ${plural(many, "tekst koji počinje", "teksta koji počinju", "tekstova koji počinju")}`} sa ${d}.` });
      }
      f.push({ view: "done", at: 0, answer: order, hl: ["texts.iter().map(|text| text.parse().unwrap()).collect()"], say: `Tekstovi se vrate u brojeve, i to je odgovor: <b>[${brief(order)}]</b>.` });
      return f;
    },
    draw(f, { n }) {
      if (f.view === "made") return [label("l", 20, 40, "texts, pre uređivanja"), ...grid(range(n).map((i) => i + 1), 56, () => "idle")];
      if (f.view === "pair") {
        const [a, b] = f.pair, at = [...a].findIndex((c, i) => c !== b[i]), first = at < 0 ? a.length : at;
        const row = (key, y, t) => [...t].map((c, i) => mark.cell(key + i, 330 + i * 56, y, 50, 46, c, { size: 24, state: i === first ? "compare" : i < first ? "seen" : "dim" }));
        return [label("p1", 270, 86, "prvi"), ...row("a", 56, a), label("p2", 270, 156, "drugi"), ...row("b", 126, b), center("c", 230, `„${a}“ je pre „${b}“`)];
      }
      const order = sorted(n);
      return [label("l", 20, 40, f.view === "done" ? "brojevi" : "texts, posle uređivanja"), ...grid(order, 56, (v) => { const d = Number(String(v)[0]); return f.view === "done" ? "found" : d === f.upto ? "active" : d < f.upto ? "seen" : "dim"; }, f.at)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak ne opisuje novi redosled, nego postojeći: onaj po kome se porede tekstovi. Treba ga samo primeniti. Poređenje tekstova u Rustu ide bajt po bajt, a cifre imaju kodove od 48 do 57, istim redom kao vrednosti.</p>`],
      ["Zašto je tačno", `
        <p>Pretvaranje u tekst ne gubi ništa, i svaki broj ima tačno jedan zapis bez vodećih nula. Zato vraćanje u broj daje polaznu vrednost, a redosled je onaj iz definicije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> poređenja. Svako pregleda najviše pet cifara, jer je n do 50.000, pa je to ovde stalan broj. Kad n ne bi bilo ograničeno, trebalo bi dodati i činilac log n za dužinu zapisa.</p>
        <p><b>Memorija, O(n)</b>. Jedan ${code("String")} je 24 bajta u nizu, i još poseban komad na heap-u za cifre. Sam broj je 4 bajta.</p>`],
      ["Šta se radi uzalud", `
        <p>Uređivanje pretpostavlja da o redosledu ne zna ništa, pa sve saznaje poređenjem. Ovde se zna sve: posle x dolaze 10x, 10x + 1 i tako dalje. Sledeća dva rešenja zato ne porede ništa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sort_unstable")} sme da zameni mesta jednakim elementima. Ovde jednakih nema.</li>
        <li>${concept("parse", "parse")} vraća ${code("Result")}, jer tekst uopšte ne mora da bude broj. Ovde je tekst nastao od broja, pa je ${code("unwrap")} opravdan.</li>
        <li>Tip u koji se pretvara prevodilac zaključi iz potpisa funkcije, ${code("Vec<i32>")}.</li></ul>`],
    ],
  };

  // ---------- 2. stablo cifara ----------
  const recursion = {
    id: "stablo", tab: "2. Stablo cifara", name: "Stablo cifara", file: "digit_tree", technique: ["Depth-first search", "Recursion", "Tree traversal"], title: "Broj, pa svi njegovi nastavci, pa sused", height: 330,
    time: "O(n)", space: "O(log n)",
    lead: "Funkcija prođe kroz deset brojeva koji se razlikuju samo u poslednjoj cifri. Svaki upiše, pa pre prelaska na sledeći pozove samu sebe za njegove nastavke.",
    pro: "Svaki broj se upiše jednom i ništa se ne poredi; kod prati sliku stabla", con: "Za svaki broj jedan poziv, a većina odmah vidi da nastavaka nema",
    why: [["Prednost", "Najjasniji put od zapažanja do koda."], ["Mana", "Mesta na koja se treba vratiti stoje na stack-u, pa memorija nije O(1)."]],
    frames({ n }) {
      const f = [], order = sorted(n);
      let empty = false, back = false;
      f.push({ count: 0, x: 1, hl: ["visit(1, n, &mut order);"], say: `Kreće se od broja 1. Taj poziv prolazi kroz ${n < 9 ? `brojeve od 1 do ${n}, jer je n manje od 9` : "brojeve od 1 do 9"}.` });
      order.forEach((x, i) => {
        const has = x * 10 <= n, deep = String(x).length, up = i ? String(order[i - 1]).length - deep : 0;
        const why = up > 0 ? `${up === 1 ? "Opseg je završen, i poziv se vraća" : `Završeni su opsezi na ${up} ${plural(up, "nivou", "nivoa", "nivoa")}, i vraća se isto toliko poziva`}. ${back ? "" : "Petlja iznad nastavlja gde je stala. "}` : "";
        if (up > 0) back = true;
        f.push({ count: i + 1, x, hl: ["order.push(x);"], say: `${why}Upisuje se ${x}.${has ? ` Ima nastavke, pa se pre broja ${x + 1} ide na ${x * 10}.` : ""}` });
        if (!has && !empty) {
          empty = true;
          f.push({ count: i + 1, x, none: true, hl: ["for x in first..=last {"], say: `I za ${x} se zove ista funkcija, ali je ${x * 10} veće od ${n}. Opseg je prazan, petlja se ne izvrši nijednom i poziv se vraća. Tako je i kod svih ostalih bez nastavaka, pa se to dalje ne prikazuje.` });
        }
      });
      f.push({ count: n, x: order.at(-1), done: true, answer: order, hl: ["let mut order = Vec::with_capacity(n as usize);"], say: `Svi pozivi su se vratili. Odgovor je <b>[${brief(order)}]</b>. Poziva je bilo ${n + 1}: jedan početni i po jedan za svaki broj.` });
      return f;
    },
    draw(f, { n }) {
      const order = sorted(n), got = new Set(order.slice(0, f.count)), p = path(f.x);
      const calls = p.map((v) => `visit(${Math.floor(v / 10) * 10 || 1})`);
      return [...tree(n, f.x, (v) => (f.done ? "found" : v === f.x && f.count ? "active" : p.includes(v) && got.has(v) ? "compare" : got.has(v) ? "seen" : "idle")),
        label("st", 20, 216, f.done ? "stack je prazan" : `na stack-u: ${[...calls, ...(f.none ? [`visit(${f.x * 10}), prazan`] : [])].join(" → ")}`), label("oc", 740, 216, `upisano: ${f.count} od ${n}`, { anchor: "end" }),
        ...grid(order.slice(0, f.count), 230, (v) => (f.done ? "found" : v === f.x ? "active" : "seen"), f.count - 1)];
    },
    article: [
      ["Ideja", `
        <p>Redosled iz rečnika je obilazak stabla u kome je čvor pre svoje dece, a deca idu sleva nadesno. ${concept("pretraga-u-dubinu", "Pretraga u dubinu")} to radi sama od sebe. Rekurzivni poziv stoji <b>između</b> upisa broja i prelaska na sledeći, i u tome je ceo postupak.</p>`],
      ["Zašto je tačno", `
        <p>Svaki broj ima tačno jednog roditelja, x / 10, i do njega vodi tačno jedan put. Zato se upiše jednom. Uzmi dva broja, a i b. Ako a počinje broja b, on je njegov predak i upisan je pre njega. Inače se na nekom mestu prvi put razlikuju. Do tog mesta im je put zajednički, a tu se bira brat sa manjom cifrom. On se obradi sa svim svojim nastavcima pre većeg.</p>`],
      ["Kako jedan opseg pokriva oba slučaja", `
        <p>Na prvom nivou nema nule, jer nijedan broj ne počinje nulom. Opseg zato ide od ${code("first")}, a ne od nule. Za ${code("first = 1")} kraj je 0 · 10 + 9 = 9, a za ${code("first = 10")} je 1 · 10 + 9 = 19. Isti izraz radi za sve nivoe, a ${code(".min(n)")} odseca brojeve kojih nema.</p>`],
      ["Prazan opseg umesto uslova", `
        <p>Kad je ${code("first")} veće od ${code("last")}, opseg ${code("first..=last")} ne daje ništa. Poseban uslov za kraj rekurzije zato ne postoji. Cena je poziv i za brojeve bez nastavaka, a njih je oko devet desetina.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n + 1 poziva, i svaki broj se upiše jednom.</p>
        <p><b>Memorija, O(log n)</b> pored odgovora: po jedan otvoren poziv za svaku cifru, i još onaj prazan. Za 50.000 je to najviše šest, pa stack nije u opasnosti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja ${code("fn visit")} ne vidi promenljive spoljne funkcije, pa ${code("n")} i ${code("order")} dobija kao argumente. Zatvorenje bi ih videlo, ali ono ne može da pozove samo sebe.</li>
        <li>${code("&mut Vec")} se kroz pozive samo pozajmljuje, i svi upisuju u isti niz.</li></ul>`],
    ],
  };

  // ---------- 3. sledeći iz prethodnog ----------
  const next = {
    id: "sledeci", tab: "3. Sledeći iz prethodnog", name: "Sledeći iz prethodnog", file: "next_number", best: true, technique: ["Tree traversal", "Lexicographic order"], title: "Naniže, u stranu ili naviše, sa jednim brojem", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Iz broja se vidi gde je u stablu: roditelj je x / 10, prvo dete 10x, a brat x + 1. Zato stack ne treba. Braća bez nastavaka stoje jedan za drugim, pa se upisuju odjednom.",
    pro: "Jedan broj dodatne memorije, i najbrže od tri; deset brojeva se upiše jednim potezom", con: "Povratak naviše ima dva razloga, devetku i samo n, i lako se jedan zaboravi",
    why: [["Zašto je izabrano", "Jedino ispunjava oba dodatna zahteva, a i u merenju je najbrže."], ["Ključ", "Povratak se ne pamti, nego računa: dovoljno je skinuti poslednju cifru."]],
    frames({ n }) {
      const f = [], lp = Math.floor(n / 10), order = sorted(n);
      let x = 1, count = 0, down = 0, up = 0, dived = false, ran = false, nine = false, end = false;
      const put = (o) => f.push({ x, count, down, up, ...o });
      put({ hl: ["let mut x = 1;"], start: true, say: `Kreće se od 1. Nastavke imaju samo brojevi do n / 10, dakle ${lp ? `do ${lp}` : "ovde nijedan, jer je n manje od 10"}.` });
      while (count < n) {
        if (x <= lp) {
          count++; down++;
          put({ hl: ["order.push(x);", "x *= 10;"], say: dived ? `Upisuje se ${x}, pa se ide na prvi nastavak, ${x * 10}.` : `Broj ${x} nije veći od ${lp}, pa ima nastavke. Upisuje se, i ide se <b>naniže</b>: dopiše mu se nula, i nastaje ${x * 10}.` });
          dived = true; x *= 10;
          continue;
        }
        const from = x, last = Math.min(Math.floor(x / 10) * 10 + 9, n), many = last - from + 1;
        count += many; x = last;
        put({ run: from, hl: ["let last = (x / 10 * 10 + 9).min(n);", "order.extend(x..=last);"], say: `${from} nema nastavke${ran ? "" : ", a pogotovo ih nemaju veća braća iza njega"}. ${many === 1 ? `Upisuje se samo on, jer je ${from === n ? "to poslednji broj" : "iza njega nova desetica"}.` : `Upisuju se svi od ${from} do ${last}, njih ${many}, <b>odjednom</b>.`}${last === n && last % 10 !== 9 && !end ? ` Staje se kod ${n}, jer većih nema.` : ""}` });
        ran = true;
        if (count === n) break;
        let reason = x === n && x % 10 !== 9 ? "n" : "9";
        while (x % 10 === 9 || x === n) {
          const old = x; x = Math.floor(x / 10); up++;
          const more = x % 10 === 9;
          put({ climb: old, hl: more ? ["while x % 10 == 9 || x == n {", "x /= 10;"] : ["x /= 10;", "x += 1;"], say: `${reason === "n" ? (end ? `${old} je samo n, i brata nema.` : `${old} se ne završava devetkom, ali je to samo n, pa ni ${old + 1} ne postoji.`) : nine ? `${old} se završava devetkom.` : `${old} se završava devetkom. ${old} + 1 bi bilo ${old + 1}, a to je već tuđi nastavak.`} Skida se poslednja cifra i ostaje ${x}. ${more ? "I ovo je devetka, pa se vraća još jednom." : `On je već upisan, pa se prelazi na brata, ${x + 1}.`}` });
          if (reason === "n") end = true; else nine = true;
          reason = "9";
        }
        x += 1;
      }
      f.push({ x, count, down, up, done: true, answer: order, hl: ["while order.len() < n as usize {"], say: `Upisano je svih ${n}, pa se staje. Odgovor je <b>[${brief(order)}]</b>. ${down ? `Naniže se išlo ${down} ${plural(down, "put", "puta", "puta")}, a naviše najviše jednom više, i to je sve pored samog upisivanja.` : "Naniže se nije išlo nijednom."}` });
      return f;
    },
    draw(f, { n }) {
      const order = sorted(n), got = new Set(order.slice(0, f.count)), p = path(f.x), fresh = (v) => (f.run ? v >= f.run && v <= f.x : v === f.x && !f.climb);
      return [...tree(n, f.x, (v) => (f.done ? "found" : fresh(v) ? "active" : v === f.x || (p.includes(v) && got.has(v)) ? "compare" : got.has(v) ? "seen" : "idle")),
        label("st", 20, 216, f.done ? `naniže: ${f.down}` : `x = ${f.x}     naniže: ${f.down}     skinutih cifara: ${f.up}`), label("oc", 740, 216, `upisano: ${f.count} od ${n}`, { anchor: "end" }),
        ...grid(order.slice(0, f.count), 230, (v) => (f.done ? "found" : fresh(v) ? "active" : "seen"), f.count - 1)];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija na stack-u čuva put do tekućeg broja, da bi umela da se vrati. Ali taj put je već zapisan u samom broju: iznad 199 su 19 i 1. Zato povratak ne traži stack, nego deljenje sa 10.</p>`],
      ["Koji je sledeći", `
        <ol><li><b>Naniže.</b> Ako 10x nije veće od n, sledeći je 10x: najmanji koji počinje sa x, a nije x.</li>
        <li><b>U stranu.</b> Inače je sledeći brat, x + 1, ako postoji. Ne postoji kad je poslednja cifra 9, jer x + 1 tada počinje drugačije, i kad je x = n.</li>
        <li><b>Naviše.</b> Bez brata se skida poslednja cifra, i isto pitanje se postavlja za roditelja. On je već upisan, kao i sve ispod njega, pa se traži samo njegov brat.</li></ol>
        <p>Skraćenje u kodu: kad x nema nastavke, nemaju ih ni veća braća, jer su im brojevi veći. Zato se do kraja desetice upisuju redom, bez ijedne provere između njih.</p>`],
      ["Zašto je tačno posle provere x == n", `
        <p>Ta provera važi samo jednom. Čim se od n skine cifra, dobije se manji broj, i njegov brat x / 10 + 1 nije veći od n. Zato na višim nivoima odlučuje samo devetka. Kad se završi i poslednja devetka, x postane 0, pa 1. Tada je upisano već svih n brojeva, i petlja se završava.</p>`],
      ["Zašto je linearno, iako se ponekad vraća više cifara", `
        <p>Jedan povratak može da skine onoliko cifara koliko broj ima. Iz toga <b>ne</b> sledi O(n log n), jer su takvi povraci retki. Dovoljno je prebrojati sve skinute cifre zajedno:</p>
        <ul><li>Cifra se skida samo sa broja koji se završava devetkom, ili sa n. Kad se to desi, taj broj je završen sa svim što je ispod njega, i nikad se više ne dostiže. Dakle sa svakog broja se skida <b>najviše jednom</b>.</li>
        <li>Brojeva do n koji se završavaju devetkom ima oko n / 10. Zajedno sa samim n, skidanja je tačno ⌊n / 10⌋ + 1.</li>
        <li>Spuštanja ima ⌊n / 10⌋, po jedno za svaki broj koji ima nastavke.</li></ul>
        <p>Isto se vidi i po dubini: počinje se na prvom nivou, svako množenje je jedan nivo niže, a svako deljenje jedan više. Na kraju se izlazi iznad prvog nivoa, pa je deljenja za jedno više nego množenja. Za ${code("n = 50.000")} to je 5.000 množenja i 5.001 deljenje. Test u projektu proverava oba broja za svako n do 3.000.</p>`],
      ["Zamka: zaboravljen kraj", `
        <p>Uslov samo sa devetkom radi za 19 ili 99, a greši čim se n ne završava devetkom. Za ${code("n = 20")} bi posle 20 došlo 21, koje ne postoji. Obrnuto, uslov samo sa n bi posle 19 dao 20 umesto 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n upisa i oko n / 5 koraka naniže i naviše. <b>Memorija, O(1)</b> pored odgovora: x, last i jedna granica.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("x <= n / 10")} je isto što i ${code("10 * x <= n")}, a ne može da se prelije. Za n do 50.000 bi prošlo i množenje, a za n blizu najvećeg ${code("i32")} ne bi.</li>
        <li>${concept("extend", "extend")} zna koliko brojeva opseg ima, pa mesto u nizu proverava jednom za sve. ${code("push")} proverava za svaki.</li>
        <li>${concept("with-capacity", "with_capacity")} uzima tačno n mesta, pa se niz nijednom ne seli.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 386, title: "Lexicographical Numbers", difficulty: "Srednje", url: "https://leetcode.com/problems/lexicographical-numbers/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: u programima se obično traži obrnuto, da slika2 bude ispred slika10; kad treba baš redosled teksta, daje ga obično uređivanje tekstova",
      summary: "Brojevi od 1 do n poređani kao reči u rečniku, u O(n) i bez dodatne memorije.",
      topics: ["Depth-first search", "Lexicographic order", "Trie"],
      techniques: ["Depth-first search", "Lexicographic order", "Recursion", "Sorting", "Tree traversal"],
      structures: ["String", "Vec"],
      rust: ["extend", "parse", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 8 }],
      presets: [
        { label: "Zamka: n se završava nulom", values: { n: "20" } },
        { label: "LeetCode 1", values: { n: "13" } },
        { label: "LeetCode 2", values: { n: "2" } },
        { label: "Bez ijednog nastavka", values: { n: "9" } },
        { label: "Jedan nastavak", values: { n: "10" } },
        { label: "Sve do 99", values: { n: "99" } },
        { label: "Povratak za dve cifre", values: { n: "200" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d+$/.test(t) || Number(t) < 1 || Number(t) > MAX_N) throw new Error(`n: za prikaz je ceo broj od 1 do ${MAX_N}.`);
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * (rnd() < 0.1 ? MAX_N : 30)) }),
      /** Nezavisno od scena: svaki broj jednom, a cifre dopunjene nulama ne opadaju. */
      valid({ n }, ans) {
        const key = (x) => x * 10 ** (4 - String(x).length) + String(x).length / 10;
        return ans.length === n && new Set(ans).size === n && ans.every((x, i) => x >= 1 && x <= n && (!i || key(ans[i - 1]) < key(x)));
      },
    },
    scenes: [task, texts, recursion, next],
    compare: {
      nLabel: "n",
      layouts: [["numbers", "od 90 % do 100 % navedenog n"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija slučajno n, najviše deset odsto manje od navedenog. U vreme ulazi i zauzimanje i oslobađanje niza koji se vraća.",
      verdictTitle: "Izabrano: sledeći iz prethodnog",
      verdict(bench, num) {
        const at = (n) => bench.numbers.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at(50000), ten = at(10), names = { sort_texts: "uređivanje tekstova", digit_tree: "stablo cifara" };
        const loses = bench.numbers.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.next_number * 0.97).map((k) => `${names[k]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.next_number)}`));
        return `<p>O(n) vremena i O(1) dodatne memorije. Za najveće dozvoljeno n, 50.000, treba mu ${t(top.next_number)}.</p>
        <ul><li><b>Zašto ne uređivanje tekstova:</b> za 50.000 traje ${t(top.sort_texts)}, ${x(top.sort_texts, top.next_number)} puta duže, a i za 10 brojeva ${t(ten.sort_texts)} prema ${t(ten.next_number)}. Nisu krivi samo tekstovi: uređivanje brojeva po ciframa dopunjenim nulama, bez ijednog teksta, traje ${t(top.number_key)}.</li>
        <li><b>Zašto ne stablo cifara:</b> ista složenost po vremenu, a ${x(top.digit_tree, top.next_number)} puta sporije, jer zove funkciju za svaki broj. Kad se i njemu dopusti da braću bez nastavaka upiše odjednom, traje ${t(top.tree_runs)}. Tada ih razlikuje samo memorija na stack-u.</li>
        <li><b>Koliko vredi upis cele desetice:</b> isti postupak koji računa broj po broj traje ${t(top.one_by_one)}, ${x(top.one_by_one, top.next_number)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Kako svako rešenje zna šta je sledeće", `
          <table><thead><tr><th>rešenje</th><th>odakle redosled</th><th>dodatna memorija za n = 50.000</th></tr></thead><tbody>
          <tr><td>uređivanje tekstova</td><td>iz poređenja</td><td>50.000 tekstova</td></tr>
          <tr><td>stablo cifara</td><td>iz mesta na stack-u</td><td>najviše šest otvorenih poziva</td></tr>
          <tr><td>sledeći iz prethodnog</td><td>iz cifara samog broja</td><td>nekoliko brojeva</td></tr></tbody></table>`],
        ["Kad je dovoljno običan sort", `
          <p>Ako zahtev za O(n) ne postoji, a brojeva je malo, prvo rešenje je najbolji izbor za čitanje. Dva druga rade samo zato što su dati <b>svi</b> brojevi od 1 do n. Za proizvoljan spisak, na primer 7, 1.024 i 88, stablo ima rupe i ostaje uređivanje. Srodan zadatak sa takvim spiskom je <a href="../leetcode_0179_largest_number/index.html">Largest Number</a>, gde ni običan redosled teksta nije dovoljan.</p>`],
        ["Stablo koje se ne pravi", `
          <p>Zadatak <a href="../leetcode_0208_implement_trie/index.html">Implement Trie</a> pravi prefiksno stablo, jer su reči proizvoljne. Ovde je oblik stabla poznat unapred, pa se do deteta, brata i roditelja stiže računom. Isti slučaj je ${concept("potpuno-binarno-stablo", "potpuno binarno stablo")} u nizu, gde su deca mesta i na 2i i 2i + 1.</p>`],
        ["Brojanje umesto nabrajanja", `
          <p>Teža varijanta pita samo koji je broj na k-tom mestu, za n do milijardu. Nabrajanje bi tada bilo predugo. Umesto toga se za broj x izbroji koliko brojeva počinje njime: na svakom nivou je to opseg od x · 10ʲ do (x + 1) · 10ʲ, odsečen kod n. Ako ih je premalo, cela grana se preskoči.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje po ključu od brojeva.</b> Cifre dopunjene nulama do iste dužine, pa dužina kao drugi kriterijum. Bez tekstova je, ali je i dalje uređivanje. Izmereno je kao merilo.</li>
          <li><b>Skidanje nula umesto provere devetke.</b> Prvo se uveća x, pa se dele nule sa kraja: 19 postaje 20, pa 2. To je isti postupak, samo sa zamenjenim redom koraka.</li>
          <li><b>Rekurzija zamenjena sopstvenim stekom.</b> Isti obilazak kao drugo rešenje, sa istom memorijom.</li>
          <li><b>Pravo prefiksno stablo.</b> Čvorovi u memoriji za ono što se dobija jednim množenjem.</li></ul>`],
      ],
    },
  });
})();
