// Construct the Rectangle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const divisions = (n) => `${n} ${plural(n, "deljenje", "deljenja", "deljenja")}`;
  const MAX = 200, ROW = 268, S = 40, PITCH = 48, H = 350;

  // ---------- račun ----------
  const rootOf = (a) => { let r = 1; while ((r + 1) * (r + 1) <= a) r++; return r; };
  const widthsOf = (a) => Array.from({ length: rootOf(a) }, (_, i) => i + 1).filter((w) => a % w === 0);
  const bestOf = (a) => widthsOf(a).at(-1);

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 28, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 28, b, { cls: "strong", size: 16 })];
  const note = (t, y = 246) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Pravougaonik w puta ceo deo a / w; ono što preostane stoji sa strane kao nepotpuna kolona. */
  function plot(a, w, state) {
    const l = Math.floor(a / w), rest = a % w, u = Math.min(640 / (l + 1), 150 / Math.max(w, l), 26), x = (W - (l + (rest ? 1 : 0)) * u) / 2, y = 56;
    const out = [mark.cell("rect", x, y, l * u, Math.max(3, w * u), "", { state })];
    if (rest) out.push(mark.cell("rest", x + l * u, y, u, Math.max(3, rest * u), "", { state: "compare" }));
    return out;
  }
  /** Širine od 1 do korena u jednom redu. */
  const widths = (a, look) => {
    const r = rootOf(a), x = (W - (r * PITCH - 8)) / 2;
    return [label("wl", W / 2, 336, r > 1 ? `širine od 1 do ${r}, dokle ide koren` : "koren je 1, pa je to jedina širina", { anchor: "middle", size: 14 }), ...Array.from({ length: r }, (_, i) => mark.cell("w" + (i + 1), x + i * PITCH, ROW, S, S, i + 1, { size: 18, state: look(i + 1) }))];
  };
  const sides = (a, w) => `${a / w} × ${w}, razlika ${a / w - w}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najmanje izdužen pravougaonik", height: H,
    lead: "Zadata je površina. Nađi cele strane <code>L</code> i <code>W</code> čiji je proizvod baš ta površina, uz <code>L ≥ W</code>, tako da razlika između njih bude što manja.",
    frames({ a }) {
      const good = widthsOf(a), w = bestOf(a), r = rootOf(a), f = [];
      f.push({ seen: [], title: "strane nisu poznate", note: `koren iz ${a} je ${r * r === a ? r : `između ${r} i ${r + 1}`}`, say: `Površina je ${a}. Kvadrat bi imao stranu ${r * r === a ? `tačno ${r}` : `između ${r} i ${r + 1}, što nije ceo broj`}. Širina ne sme da bude veća od korena: tada bi i dužina bila veća od njega, a proizvod veći od ${a}.` });
      good.forEach((x, i) => f.push({ w: x, seen: good.slice(0, i), title: `širina ${x}`, note: sides(a, x), say: i ? `Širina ${x}: dužina padne na ${a / x}, a razlika na ${a / x - x}.${i === 1 ? " Kad širina raste, dužina opada, pa se strane približavaju." : ""}` : `Širina 1 uvek može. To je najizduženiji oblik, sa razlikom ${a - 1}.` }));
      f.push({ w, seen: good, answer: [a / w, w], title: "odgovor", note: `[${a / w}, ${w}]`, say: `Najveća širina koja deli površinu daje najmanju razliku: <b>[${a / w}, ${w}]</b>.${w === 1 && a > 3 ? " Broj je prost, pa drugog oblika i nema." : ""}${a / w === w ? " Strane su jednake, i bolje od toga ne postoji." : ""} Zadatak se tako svodi na pitanje koji je najveći delilac do korena.` });
      return f;
    },
    draw: (f, { a }) => [...head(`površina: ${a}`, f.title), ...(f.w ? plot(a, f.w, f.answer ? "found" : "active") : []), note(f.note), ...widths(a, (x) => (f.answer && x === f.w ? "found" : x === f.w ? "active" : f.seen.includes(x) ? "seen" : f.w && x < f.w ? "ghost" : "idle"))],
    article: [
      ["Zadatak svojim rečima", `
        <pre>4       ->  [2, 2]
37      ->  [37, 1]
122122  ->  [427, 286]</pre>
        <p>Imaš tačno toliko kvadratnih pločica i slažeš ih u pun pravougaonik, bez ostatka i bez rupa. Od svih oblika se traži onaj najbliži kvadratu. Prva se vraća duža strana.</p>`],
      ["Zašto je najveća širina najbolja", `
        <p>Dužina je površina podeljena širinom. Kad se širina poveća, dužina se smanji, pa razlika L − W pada iz oba razloga odjednom. Zato ne treba porediti razlike: dovoljno je naći <b>najveću širinu koja nije veća od dužine</b>.</p>
        <p>Uslov W ≤ L je isto što i W · W ≤ površina, dakle W je najviše ceo deo korena.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Površina je ceo broj od 1 do 10.000.000.</li><li>Obe strane moraju da budu celi brojevi.</li></ul>
        <p>Koren iz deset miliona je 3.162 i nešto, pa širina nikad nije veća od 3.162. Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Prost broj.</b> Jedini oblik je površina × 1. Do njega vodi najduži put.</li>
        <li><b>Potpun kvadrat.</b> Strane smeju da budu jednake, pa koren mora da se proba.</li>
        <li><b>Redosled.</b> Prvo ide dužina, pa širina.</li>
        <li><b>Koren zaokružen naviše</b> bi počeo od širine koja je veća od dužine, a <b>zaokružen previše nadole</b> bi preskočio kvadrat.</li></ul>`],
      ["Srodni zadaci", `
        <p>Ceo deo korena se bez decimalnog računa traži u ${problem("0069", "sqrt", "zadatku 69")}, a pitanje da li je broj potpun kvadrat je ${problem("0367", "valid_perfect_square", "zadatak 367")}. Kako se iz jednog para prave sva rastavljanja na činioce, pokazuje ${problem("0254", "factor_combinations", "zadatak 254")}.</p>`],
    ],
  };

  // ---------- 1. sve širine ----------
  const every = {
    id: "sve_sirine", tab: "1. Sve širine", name: "Sve širine", file: "every_width", technique: ["Brute force"], title: "Probaj svaki broj do površine", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Svaki broj od 1 do površine se proba kao širina. Mora da deli površinu bez ostatka i da ne bude veći od dužine. Poslednji takav je odgovor.",
    pro: "Prepisan uslov zadatka, bez ijednog zaključka koji treba dokazati", con: "Skoro sav posao je iza korena, gde rešenja ne može da bude",
    why: [["Prednost", "Dobar uzor za proveru ostalih."], ["Mana", "Za deset miliona pločica deset miliona deljenja."]],
    frames({ a }) {
      const f = [], good = widthsOf(a), r = rootOf(a); let seen = [], last = 0;
      f.push({ seen, best: 1, count: 0, title: "početak", note: "best = 1", hl: ["let mut best = 1;"], say: `Širina 1 uvek deli površinu, pa je ona početni odgovor. Zatim se redom proba sve do ${a}.` });
      for (const w of good) {
        const skipped = w - last - 1;
        f.push({ w, seen: [...seen], best: w, count: w, title: `širina ${w}`, note: sides(a, w), hl: ["best = width;"], say: `${skipped ? `${skipped === 1 ? `Širina ${last + 1} ostavlja` : `Širine od ${last + 1} do ${w - 1} ostavljaju`} ostatak. ` : ""}${a} : ${w} = ${a / w} bez ostatka, i ${w} nije veće od ${a / w}. ${w === 1 ? "To je prvi upis." : w === good[1] ? "Nova širina je veća od prethodne, pa se upisuje bez poređenja razlika." : "Upisuje se preko prethodne."}` });
        seen.push(w); last = w;
      }
      if (a > r) {
        const over = Array.from({ length: a - r }, (_, i) => r + 1 + i).find((x) => a % x === 0);
        f.push({ w: over, over: true, seen: [...seen], best: last, count: over, title: `širina ${over}`, note: `dužina bi bila ${a / over}`, hl: ["if area % width == 0 && width <= area / width"], say: `Prvi sledeći delilac je ${over}. Deli bez ostatka, ali bi dužina bila ${a / over}, manja od širine. Isti pravougaonik je već viđen, samo okrenut.` });
      }
      f.push({ w: last, seen, best: last, count: a, answer: [a / last, last], title: "gotovo", note: `[${a / last}, ${last}]`, hl: ["vec![area / best, best]"], say: `Probano je svih ${a}, a poslednji upis je bio kod širine ${last}. ${a > r ? `Iza korena je ${a - r} ${plural(a - r, "proba", "probe", "proba")}, i nijedna nije mogla da promeni odgovor. ` : ""}Odgovor je <b>[${a / last}, ${last}]</b>.` });
      return f;
    },
    draw: (f, { a }) => [...head(`deljenja: ${f.count}`, f.title), ...(f.w ? plot(a, f.w, f.answer ? "found" : f.over ? "compare" : "active") : []), note(f.note), ...widths(a, (x) => (f.answer && x === f.w ? "found" : !f.over && x === f.w ? "active" : f.seen.includes(x) ? "seen" : f.answer || f.over || (f.w && x < f.w) ? "ghost" : "idle"))],
    article: [
      ["Ideja", `<p>Kandidata ima konačno mnogo, a uslov se proverava jednim deljenjem. Probaju se svi, i ne može se propustiti nijedan. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto se razlika ne pamti", `<p>Širine se probaju rastućim redom. Svaka sledeća koja prođe oba uslova je veća, dakle bliža kvadratu. Zato je dovoljno upisati je preko stare.</p>`],
      ["Gde se posao baca", `<p>Delioci idu u parovima čiji je proizvod površina. Od svakog para je jedan do korena, a drugi iza njega. Sve iza korena je zato isti spisak, pročitan unazad. Za 10.000.000 je do korena 3.162 broja, a iza njega ostalih 9.996.838.</p>`],
      ["Prva popravka", `<p>Petlja može da stane čim širina pređe koren. Tada su i ovde najviše 3.162 deljenja, ali uvek svih 3.162, i kad je površina potpun kvadrat. Ako se krene od korena naniže, staje se već na prvom pogotku. To je sledeće rešenje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, gde je n površina: po jedno deljenje za svaki broj. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>Ostatak i količnik procesor računa istom naredbom, pa ${code("area / width")} iza ${code("area % width")} ne košta još jedno deljenje.</li><li>Uslov ${code("width * width <= area")} znači isto, ali se za širine preko 46.340 preliva u ${code("i32")}. Deljenje taj problem nema.</li></ul>`],
    ],
  };

  // ---------- 2. od korena naniže ----------
  const down = {
    id: "od_korena", tab: "2. Od korena naniže", name: "Od korena naniže", file: "down_from_root", technique: ["Trial division"], title: "Prvi pogodak je najbolji", height: H,
    time: "O(√n)", space: "O(1)",
    lead: "Kreće se od najveće moguće širine, a to je ceo deo korena, i spušta za po jedan. Prva koja deli površinu je najveća takva, pa se tu staje.",
    pro: "Tri reda koda; za potpun kvadrat jedno jedino deljenje", con: "Kad je broj prost, prođe svih √n širina",
    why: [["Prednost", "Najkraće i najlakše za proveru. Kad se traži samo jednom, ovo je sasvim dovoljno."], ["Mana", "Od neuspele širine ne nauči ništa o broju."]],
    frames({ a }) {
      const f = [], r = rootOf(a), seen = []; let w = r;
      f.push({ seen: [], count: 0, title: "koren", note: `ceo deo korena je ${r}`, hl: ["let mut width = f64::from(area).sqrt() as i32;"], say: `Koren iz ${a} je ${r * r === a ? `tačno ${r}` : `${String(Math.round(Math.sqrt(a) * 100) / 100).replace(".", ",")}, a uzima se ceo deo, ${r}`}. Veća širina bi prešla dužinu, pa se od nje kreće.` });
      while (a % w) {
        const l = Math.floor(a / w), rest = a % w;
        f.push({ w, seen: [...seen], count: r - w + 1, title: `širina ${w}`, note: `${l} · ${w} = ${l * w}, ostaje ${rest}`, hl: ["width -= 1;"], say: `${w} ne deli ${a}: u ${l} ${plural(l, "punu kolonu", "pune kolone", "punih kolona")} stane ${l * w}, a ${rest} ${plural(rest, "pločica ostane", "pločice ostanu", "pločica ostane")}. Širina se smanji za jedan.` });
        seen.push(w); w--;
      }
      const count = r - w + 1;
      f.push({ w, hit: true, seen: [...seen], count, title: `širina ${w}`, note: `${a / w} · ${w} = ${a}`, hl: ["while area % width != 0"], say: `${w} deli ${a} bez ostatka. ${seen.length ? "Sve veće širine su već odbijene, pa bolja ne postoji." : "To je najveća širina koja uopšte dolazi u obzir."}${w === 1 && a > 3 ? " Jedinica deli sve, pa se ovde uvek stane." : ""}` });
      f.push({ w, seen, count, answer: [a / w, w], title: "gotovo", note: `[${a / w}, ${w}]`, hl: ["vec![area / width, width]"], say: `Odgovor je <b>[${a / w}, ${w}]</b>, posle ${count} ${plural(count, "deljenja", "deljenja", "deljenja")}. Sve širine ih troše ${a}.` });
      return f;
    },
    draw: (f, { a }) => [...head(`deljenja: ${f.count}`, f.title), ...(f.w ? plot(a, f.w, f.answer ? "found" : f.hit ? "active" : "idle") : []), note(f.note), ...widths(a, (x) => (f.answer && x === f.w ? "found" : x === f.w ? (f.hit ? "active" : "compare") : f.seen.includes(x) ? "ghost" : f.answer ? "dim" : "idle"))],
    article: [
      ["Ideja", `<p>Isti kandidati, obrnut red. Kad se zna da pobeđuje najveća širina, nema razloga da se počne od najmanje. Prvi pogodak je i poslednji.</p>`],
      ["Zašto uvek stane", `<p>Jedinica deli svaki broj, pa se najkasnije kod nje petlja prekida. Zbog toga nema uslova ${code("width > 0")}. Za površinu 0 bi koren bio 0 i deljenje bi zaustavilo program, ali zadatak takvu površinu ne daje.</p>`],
      ["Da li je koren tačan", `
        <p>${code("sqrt")} radi sa decimalnim brojevima, i tu je sumnja opravdana. Dve stvari je ovde otklanjaju:</p>
        <ul><li>${code("f64")} ima 53 bita za cifre, pa svaki ${code("i32")} u njega staje tačno. Vidi ${concept("f64", "f64")}.</li>
        <li>${code("sqrt")} vraća najbliži broj koji ${code("f64")} ume da zapiše. Za k² je to tačno k. Za k² − 1 koren je manji od k za oko 1 / (2k), a to je za k do 46.340 daleko više od greške zaokruživanja.</li></ul>
        <p>U testovima su provereni svi kvadrati do granice za ${code("i32")}, i brojevi neposredno ispod njih. Za ${code("u64")} ovo više <b>ne važi</b>: brojevi preko 2⁵³ se zaokruže već pri pretvaranju. Tamo se posle korena proveri i popravi za jedan, ili se koren računa celobrojno, kao u ${problem("0069", "sqrt", "zadatku 69")}.</p>`],
      ["Najbolji i najgori slučaj", `
        <p>Za 9.998.244 = 3.162 · 3.162 je dovoljno jedno deljenje. Za prost broj 9.999.991 ih je 3.162. Za 9.999.998, dvaput prost, 3.161. Između toga je sve moguće: 10.000.000 traži 38, jer mu je odgovor 3.200 × 3.125.</p>`],
      ["Može li upola manje", `<p>Neparan broj nema parnih delilaca, pa za neparnu površinu može da se ide po dva. Prostim brojevima to prepolovi posao, a parnim površinama ne pomaže. Izmereno je kao „samo neparne“ i navedeno u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(√n)</b>: najviše 3.162 deljenja. <b>Memorija, O(1)</b>.</p>`],
    ],
  };

  // ---------- 3. prosti činioci ----------
  const factors = {
    id: "prosti_cinioci", tab: "3. Prosti činioci", name: "Širina od prostih činilaca", file: "prime_factors", best: true, technique: ["Trial division", "Pruning"], title: "Rastavi broj, pa sastavi širinu", height: 400,
    time: "O(√n)", space: "O(d)",
    lead: "Površina se rastavi na proste činioce. Od njih se množenjem prave delioci, a pamte se samo oni do korena. Najveći među njima je širina.",
    pro: "Svaki nađeni činilac smanji broj, a sa njim i granicu do koje se traži", con: "Duži kod i spisak delilaca; za potpun kvadrat nepotreban posao",
    why: [["Zašto je izabrano", "Na površinama do deset miliona je za slučajne, proste i dvostruko proste brojeve najbrže rešenje sa stranice."], ["Gde nije najbolje", "Kad je površina mala ili potpun kvadrat, brže je spuštanje od korena."]],
    frames({ a }) {
      const root = rootOf(a), f = [], out = []; let divs = [1], rest = a, p = 2, count = 0;
      const snap = (o) => f.push({ rest, p, divs: [...divs], out: [...out], count, fresh: [], ...o });
      snap({ note: "delioci: 1", hl: ["divisors.push(1);"], say: `Kreće se od jedinice, koja deli sve. Zanimaju nas samo delioci do ${root}, jer širina ne prelazi koren.` });
      while (rest > 1) {
        let prime = false;
        if (p * p > rest) { p = rest; prime = true; }
        const known = divs.length, r0 = rest; let power = 1, fresh = [], times = 0;
        count++;
        while (rest % p === 0) {
          count++; times++; rest /= p; power *= p; out.push(p);
          if (power <= root) for (let i = 0; i < known; i++) { const v = divs[i] * power; if (v <= root) { divs.push(v); fresh.push(v); } }
        }
        const powers = Array.from({ length: times }, (_, i) => p ** (i + 1));
        if (times) snap({ fresh, note: fresh.length ? `novi delioci: ${fresh.join(", ")}` : `ništa sa ${p} ne staje do ${root}`, hl: [prime ? "prime = rest;" : "rest /= prime;", ...(fresh.length ? ["divisors.push(next);"] : ["if power <= root {"])],
          say: `${prime ? `Od ostatka ${r0} se više ne traži manji činilac: sledeći na redu na kvadrat prelazi ${r0}, pa je ${r0} i sam prost.` : `${p} deli ${r0}${times > 1 ? `, i to ${times} puta` : ""}. Ostaje ${rest}.`} ${fresh.length ? `Svaki stari delilac se množi sa ${powers.join(", pa sa ")}, a zadržava se ono što ne prelazi ${root}: ${fresh.join(", ")}.` : `Svaki proizvod sa ${p} prelazi ${root}, pa novih delilaca nema.`}` });
        else snap({ miss: true, note: `${p} ne deli ${rest}`, hl: ["prime += if prime == 2 { 1 } else { 2 };"], say: `${p} ne deli ${rest}, pa se ide na ${p === 2 ? 3 : p + 2}. ${p === 2 ? "Posle dvojke su na redu samo neparni." : p === 9 ? "Devetka nije prosta, ali proba ne smeta: trojke su već izvađene, pa ne može da prođe." : `Dok je ${p} na kvadrat najviše ${rest}, manji činilac je još moguć.`}` });
        p += p === 2 ? 1 : 2;
      }
      const w = Math.max(...divs);
      snap({ done: true, w, answer: [a / w, w], note: `[${a / w}, ${w}]`, hl: ["let width = divisors.into_iter().fold(1, i32::max);"], say: `Ostatak je 1, pa su svi činioci izvađeni. Najveći delilac do ${root} je ${w}, i odgovor je <b>[${a / w}, ${w}]</b>. Bilo je ${divisions(count)}, a spuštanje od korena ih troši ${root - w + 1}. ${count > root - w + 1 ? "Za ovako mali broj rastavljanje nije isplativo; dobija tek na velikim." : ""}` });
      return f;
    },
    draw(f, { a }) {
      const text = f.out.length ? `${a} = ${[...f.out, ...(f.rest > 1 ? [f.rest] : [])].join(" · ")}` : `${a}`;
      return [...head(`deljenja: ${f.count}`, f.done ? "gotovo" : "rastavljanje"),
        mark.text("product", W / 2, 84, text, { anchor: "middle", cls: "strong", size: 22 }),
        label("rl", 270, 126, "rest", { anchor: "middle" }), mark.cell("restBox", 215, 138, 110, 46, f.rest, { size: 20, state: f.done ? "dim" : f.miss ? "idle" : "active" }),
        label("pl", 490, 126, "prime", { anchor: "middle" }), mark.cell("primeBox", 435, 138, 110, 46, f.done ? "" : f.p, { size: 20, state: f.done ? "ghost" : f.miss ? "compare" : "active" }),
        note(f.note, 232), ...widths(a, (x) => (f.done && x === f.w ? "found" : f.fresh.includes(x) ? "active" : f.divs.includes(x) ? "seen" : "ghost"))];
    },
    article: [
      ["Ideja", `<p>Spuštanje od korena proba širine jednu po jednu, a ne koristi to što se o broju usput sazna. Rastavljanje koristi. Čim se nađe činilac, broj se njime podeli, i dalje se radi sa manjim brojem. Kad su svi činioci poznati, delioci se sastave množenjem, bez ijednog novog probanja. Ovo je ${concept("probno-deljenje", "probno deljenje")} sa granicom koja se pomera.</p>`],
      ["Zašto se dobiju svi delioci do korena", `
        <p>Svaki delilac je proizvod stepena prostih činilaca. Kad se obradi nov prost činilac p, od svakog starog delioca nastaju novi sa p, p², i tako dalje, koliko puta p deli broj. To su svi delioci sastavljeni od dosad izvađenih činilaca, svaki tačno jednom.</p>
        <p>Preveliki se smeju odmah odbaciti: množenjem se samo raste, pa od broja preko korena nikad ne nastane jedan ispod njega. To je ${concept("odsecanje", "odsecanje")}. Zahvaljujući njemu spisak ostaje kratak: za površine do deset miliona ima najviše 224 broja.</p>`],
      ["Zašto se ne može samo podeliti na dve gomile", `
        <p>Primamljivo je sledeće: uzmi činioce od najvećeg i svaki dodaj manjoj strani. Za 180 = 2 · 2 · 3 · 3 · 5 to daje 18 × 10, a najbolje je 15 × 12. Najmanji broj na kom greši je 72: dobije se 12 × 6 umesto 9 × 8.</p>
        <p>Koji činilac kojoj strani pripada ne može da se odluči jedan po jedan. Zato se prave svi proizvodi, pa se bira.</p>`],
      ["Koliko se uštedi", `
        <p>Na uzorku od 49.505 površina između pet i deset miliona, rastavljanje u proseku troši 308 deljenja, a spuštanje 1.862. Primeri:</p>
        <table><thead><tr><th>površina</th><th>činioci</th><th>rastavljanje</th><th>spuštanje</th></tr></thead><tbody>
        <tr><td>9.999.991</td><td>prost</td><td>1.583</td><td>3.162</td></tr>
        <tr><td>9.999.998</td><td>2 · 4.999.999</td><td>1.121</td><td>3.161</td></tr>
        <tr><td>9.999.999</td><td>3 · 3 · 239 · 4.649</td><td>125</td><td>1.012</td></tr>
        <tr><td>9.998.244</td><td>2 · 2 · 3 · 3 · 17 · 17 · 31 · 31</td><td>24</td><td>1</td></tr></tbody></table>
        <p>Kod prostog broja se ništa ne izvadi, i jedina ušteda je što se posle dvojke probaju samo neparni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n)</b> u najgorem slučaju, kod prostog broja. Čim broj ima više činilaca, granica se spusti na koren onoga što ostane, i posla je mnogo manje. Pravljenje delilaca je najviše nekoliko stotina množenja.</p>
        <p><b>Memorija, O(d)</b>, gde je d broj delilaca do korena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("known")} se zapamti pre petlje, jer spisak u njoj raste. Bez toga bi se novi delioci množili ponovo.</li>
        <li>Petlja ide po mestima, a ne kroz ${code("for d in &divisors")}: dok traje pogled na spisak, u njega ne može da se dodaje.</li>
        <li>Provera ${code("power <= root")} nije samo ušteda. Bez nje bi proizvod delioca i stepena mogao da pređe granicu za ${code("i32")}.</li>
        <li>${code("with_capacity(64)")} odmah zauzme mesta koliko većini brojeva treba, pa spisak ne mora da se seli dok raste: ${concept("with-capacity", "with_capacity")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 492, title: "Construct the Rectangle", difficulty: "Lako", url: "https://leetcode.com/problems/construct-the-rectangle/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: raspored u redove i kolone skoro uvek sme da ima prazna mesta, pa je dovoljno zaokružiti koren naviše; tačno popunjen pravougaonik se retko traži, a tada je dovoljna jedna petlja od korena naniže",
      summary: "Cele strane pravougaonika zadate površine, sa najmanjom razlikom.",
      topics: ["Math"],
      techniques: ["Brute force", "Pruning", "Trial division"],
      structures: ["Vec"],
      rust: ["f64", "fold", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "area", size: 6 }],
      presets: [
        { label: "Četiri probe od korena", values: { a: "198" } },
        { label: "LeetCode 1: kvadrat", values: { a: "4" } },
        { label: "LeetCode 2: prost broj", values: { a: "37" } },
        { label: "Zamka: podela na dve gomile", values: { a: "180" } },
        { label: "Dvaput prost", values: { a: "194" } },
        { label: "Potpun kvadrat", values: { a: "144" } },
        { label: "Jedna pločica", values: { a: "1" } },
      ],
      parse(v) {
        const t = v.a.trim();
        if (!/^\d+$/.test(t) || +t < 1 || +t > MAX) throw new Error(`area: za prikaz treba ceo broj od 1 do ${MAX}.`);
        return { a: +t };
      },
      random: (rnd) => ({ a: 1 + Math.floor(rnd() * MAX) }),
      /** Nezavisno od scena: nijedan drugi par nema manju razliku. */
      valid({ a }, [l, w]) {
        if (l * w !== a || l < w) return false;
        for (let x = 1; x <= a; x++) if (a % x === 0 && Math.abs(a / x - x) < l - w) return false;
        return true;
      },
    },
    scenes: [task, every, down, factors],
    compare: {
      nLabel: "granica površine",
      layouts: [["random", "bilo koji broj"], ["prime", "prost"], ["twice", "dvaput prost"], ["square", "potpun kvadrat"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoju površinu, iz gornje polovine: za granicu 1.000 je između 500 i 1.000. U vreme ulazi i pravljenje spiska koji se vraća, jednako za sva rešenja.",
      verdictTitle: "Izabrano: širina od prostih činilaca",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1e7, R = at("random", N), P = at("prime", N), T = at("twice", N), Q = at("square", N), mine = "prime_factors";
        const kinds = { random: "bilo koji broj", prime: "prost", twice: "dvaput prost", square: "potpun kvadrat" }, names = { every_width: "sve širine", down_from_root: "od korena naniže" };
        const loses = Object.keys(names).flatMap((k) => Object.keys(kinds).flatMap((l) => { const w = bench[l].filter((r) => r[k] < r[mine] * 0.97); return w.length ? [`${names[k]}, ${kinds[l]}, za granicu ${w.map((r) => num(r.n)).join(", ")} (najviše ${num(Math.round(Math.max(...w.map((r) => r[mine] / r[k])) * 10) / 10)} puta brže)`] : []; }));
        return `<p>O(√n) deljenja u najgorem slučaju, a obično mnogo manje. Za površine do deset miliona mu treba ${t(R[mine])} na slučajnim brojevima i ${t(P[mine])} na prostim, koji su mu najteži.</p>
        <ul><li><b>Zašto ne sve širine:</b> O(n). Za površine do deset miliona traje ${t(R.every_width)}.</li>
        <li><b>Zašto ne od korena naniže:</b> ista složenost u najgorem slučaju, ali je za površine do deset miliona ${x(R.down_from_root, R[mine])} puta sporije na slučajnim brojevima, ${x(P.down_from_root, P[mine])} puta na prostim i ${x(T.down_from_root, T[mine])} puta na dvaput prostim.</li>
        <li><b>Koliko donose samo neparne širine:</b> spuštanje koje za neparnu površinu preskače parne širine za proste brojeve do deset miliona traje ${t(P.odd_down)}, prema ${t(P[mine])}. Na slučajnim je ${x(R.odd_down, R[mine])} puta sporije od izabranog, a na dvaput prostim ${x(T.odd_down, T[mine])} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Za kvadrate do deset miliona to je ${t(Q.down_from_root)} prema ${t(Q[mine])}.</li></ul>
        <p>Razlika između poslednja dva rešenja je i u najgorem slučaju nekoliko mikrosekundi. Kad se pita jednom, spuštanje od korena je kraće i sasvim dovoljno.</p>`;
      },
      article: [
        ["Šta se o broju sazna", `
          <table><thead><tr><th>rešenje</th><th>šta kaže neuspela proba</th><th>najteži ulaz</th><th>najlakši</th></tr></thead><tbody>
          <tr><td>sve širine</td><td>samo da ta širina ne može</td><td>svaki, uvek n deljenja</td><td>svaki</td></tr>
          <tr><td>od korena naniže</td><td>samo da ta širina ne može</td><td>prost broj</td><td>potpun kvadrat</td></tr>
          <tr><td>prosti činioci</td><td>da nijedan umnožak te širine ne može</td><td>prost broj</td><td>proizvod malih činilaca</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Pojedinačno pitanje:</b> petlja od korena naniže. Tri reda, i teško se pogreši.</li>
          <li><b>Mnogo pitanja o velikim brojevima:</b> prosti činioci.</li>
          <li><b>Sve površine do neke granice:</b> ni jedno ni drugo. ${concept("sito", "Sito")} obiđe umnoške svake širine redom, pa svaka površina na kraju pamti poslednju širinu koja ju je pogodila.</li>
          <li><b>Raspored sličica ili dugmadi u mrežu:</b> tu obično smeju da ostanu prazna mesta, pa je dovoljno uzeti koren zaokružen naviše kao broj kolona.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rastuća petlja do korena.</b> Isto kao spuštanje, ali uvek prođe svih √n širina.</li>
          <li><b>Dva pokazivača:</b> levi od 1, desni od površine, i pomera se onaj koji popravlja proizvod. Tačno, ali pravi O(n) koraka.</li>
          <li><b>Fermaov postupak.</b> Traži se zbir strana s, takav da je s · s − 4 · površina potpun kvadrat. Kad su strane skoro jednake, stigne brzo, a kod prostog broja broj pokušaja raste sa n, a ne sa korenom. Nije mereno.</li>
          <li><b>Unapred pripremljeni prosti brojevi.</b> Do 3.162 ih ima 446, pa bi i prost broj tražio samo toliko deljenja. Isplati se tek kad je pitanja mnogo. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
