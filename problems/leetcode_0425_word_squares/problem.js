// Word Squares: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const q = (t) => `„${LC.esc(t)}“`;
  const list = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const at = (r, c) => `(${r}, ${c})`;
  const show = (sq) => sq.join(" / ");
  const MAX = { words: 6, size: 4 }, HEIGHT = 372;

  // ---------- račun ----------
  /** Početak reda koji sledi: kolona sa njegovim brojem, u već popunjenim redovima. */
  const startOf = (rows, r) => rows.map((w) => w[r]).join("");
  /** Svaki izbor reči redom, pa provera gotovog kvadrata. Nezavisno od scena. */
  function everyChoice(words) {
    const size = words[0].length;
    let picks = [[]];
    for (let r = 0; r < size; r++) picks = picks.flatMap((p) => words.map((w) => [...p, w]));
    return picks.filter((s) => s.every((w, r) => [...w].every((x, c) => s[c][r] === x)));
  }
  /** Duga pretraga se skrati u sredini; svaki kadar je potpun, pa to sme. */
  const squeeze = (f, most) => {
    if (f.length <= most) return f;
    const n = f.length - most + 1, head = f.slice(0, most - 12);
    return [...head, { ...head.at(-1), skip: `preskočeno koraka: ${n}`, say: `Ovde je preskočeno ${n} ${plural(n, "korak", "koraka", "koraka")} iste vrste. Nastavlja se od kraja pretrage.` }, ...f.slice(-11)];
  };
  const empties = (words) => ({ rows: [], found: [], count: 0, next: null, start: "", match: [] });

  // ---------- crtanje ----------
  const S = 42, P = 48, X0 = 44, Y0 = 46, RX = 300;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const axes = (size) => range(size).flatMap((i) => [label("ac" + i, X0 + i * P + S / 2, Y0 - 10, i, { anchor: "middle", size: 13 }), label("ar" + i, X0 - 16, Y0 + i * P + S / 2 + 5, i, { anchor: "middle", size: 13 })]);
  /** Kvadrat od celih redova. Isprekidana slova niko nije birao: prepisana su iz redova iznad. */
  function square(size, f) {
    const out = axes(size);
    for (const r of range(size)) for (const c of range(size)) {
      const own = f.rows[r]?.[c], forced = f.rows[c]?.[r], near = r === f.next && c < f.rows.length;
      const state = own ? (f.win ? "found" : f.from && c === f.next ? "compare" : r === f.rows.length - 1 ? "active" : "seen") : near ? "compare" : "ghost";
      out.push(mark.cell(`s${r}_${c}`, X0 + c * P, Y0 + r * P, S, S, own ?? forced ?? "", { size: 20, state }));
    }
    return out;
  }
  /** Nađeni kvadrati: broj, i poslednja tri. */
  function strip(f) {
    const from = Math.max(0, f.found.length - 3);
    return [label("fl", 24, 326, `nađeno: ${f.found.length}`), ...f.found.slice(from).map((s, i) => mark.cell("f" + (from + i), 24 + i * 238, 336, 226, 28, show(s), { size: 14, state: "found" })), ...(f.skip ? [label("skip", 24, 304, f.skip, { size: 13 })] : [])];
  }
  const counter = (f, t) => label("cnt", 740, 326, `${t}: ${f.count}`, { anchor: "end" });
  const question = (f) => label("ask", RX, 24, f.next == null ? (f.win ? "svi redovi su popunjeni" : "") : f.start ? `red ${f.next} mora da počne sa „${f.start}“` : "red 0 sme da bude bilo koja reč");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kvadrat koji se isto čita vodoravno i uspravno", height: HEIGHT,
    lead: "Od datih reči iste dužine sastavi <b>sve</b> kvadrate u kojima je red k isti kao kolona k, za svako k. Ista reč sme da se upotrebi više puta.",
    frames({ words }) {
      const f = [], size = words[0].length, all = everyChoice(words), pick = all.find((s) => new Set(s).size === size) ?? all[0];
      const twice = all.find((s) => new Set(s).size < size && s !== pick), base = { found: [], count: 0, next: null };
      f.push({ ...base, rows: [], say: `Reči ima ${words.length}, i svaka ima ${size} ${plural(size, "slovo", "slova", "slova")}. Kvadrat zato ima ${size} ${plural(size, "red", "reda", "redova")}, i u svaki ide jedna od ovih reči.` });
      if (pick) range(size).forEach((r) => {
        const rows = pick.slice(0, r + 1), next = r + 1 < size ? r + 1 : null;
        f.push({ ...base, rows, next, use: pick[r], win: next == null, say: `${r === 0 ? `Neka je red 0 ${q(pick[0])}.` : `U red ${r} ide ${q(pick[r])}.`} ${next == null ? (size === 1 ? "Sa jednim slovom je svaka reč za sebe kvadrat." : "Svi redovi su popunjeni, a svaka kolona se čita isto kao red sa istim brojem.") : r === 0 ? `Kolona 0 mora da bude ista reč, pa su time određena i prva slova svih ostalih redova. Na slici su isprekidana, jer ih niko ne bira. Red 1 počinje sa ${q(rows[0][1])}.` : `Kolona ${r} je takođe popunjena. Početak reda ${next} je sada ${q(startOf(rows, next))}.`}` });
      });
      if (pick && size > 1) f.push({ ...base, rows: pick.slice(0, size - 1), next: size - 1, from: true, say: `Ključno zapažanje: pre nego što se izabere red ${size - 1}, njegov početak je <b>potpuno određen</b>. Slovo na mestu ${at(size - 1, 0)} je isto kao na ${at(0, size - 1)}${size > 2 ? ", i tako za svaki red iznad" : ""}. Zato pitanje nije „koja reč odgovara ovde“, nego „koje reči počinju sa ${code(startOf(pick.slice(0, size - 1), size - 1))}“.` });
      if (twice) f.push({ ...base, rows: twice, win: true, use: twice.find((w, i) => twice.indexOf(w) !== i), say: `Prva zamka: u kvadratu ${show(twice)} je ista reč upotrebljena više puta. To je dozvoljeno, pa se izabrana reč ne sklanja iz spiska.` });
      const stuck = words.find((w) => size > 1 && !words.some((v) => v[0] === w[1]));
      if (stuck) f.push({ ...base, rows: [stuck], next: 1, use: stuck, stuck: true, say: `Druga zamka: ako je red 0 ${q(stuck)}, red 1 mora da počne sa ${q(stuck[1])}, a takve reči nema. Taj početak ne vodi nigde, i treba ga napustiti što pre.` });
      else if (!pick) f.push({ ...base, rows: [words[0]], next: 1, use: words[0], say: `Ako je red 0 ${q(words[0])}, red 1 može da se popuni, ali će pretraga zapeti u nekom od sledećih redova.` });
      f.push({ ...base, rows: [], found: all, answer: all, end: true, say: all.length ? `Broj svih kvadrata: ${all.length}${all.length > 3 ? ", a na dnu su poslednja tri" : ""}. Redosled u odgovoru nije važan.` : "Od ovih reči ne može da se sastavi nijedan kvadrat, pa je odgovor <b>prazan spisak</b>." });
      return f;
    },
    draw(f, { words }) {
      return [...square(words[0].length, f), label("wl", RX, 24, f.stuck ? `nijedna reč ne počinje sa „${f.rows[0][1]}“` : "date reči"), ...words.map((w, i) => mark.cell("w" + i, RX + (i % 3) * 130, 40 + Math.floor(i / 3) * 52, 116, 38, w, { size: 18, state: f.win && f.rows.includes(w) ? "found" : w === f.use ? "active" : f.stuck ? "dim" : "idle" })), ...strip(f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za reči ${q("oko")}, ${q("kos")}, ${q("osa")}, ${q("kuk")}, ${q("sok")} jedan od kvadrata je oko / kos / osa: čitan sleva nadesno i odozgo nadole daje iste tri reči, istim redom. LeetCode primer ${q("area")}, ${q("lead")}, ${q("wall")}, ${q("lady")}, ${q("ball")} ima dva: ball / area / lead / lady i wall / area / lead / lady.</p>`],
      ["Zašto je početak reda određen", `
        <p>Neka su redovi od 0 do i − 1 popunjeni. Slovo na mestu (i, j), za j manje od i, mora da bude isto kao slovo na mestu (j, i), a ono je u redu j, koji je već izabran. To važi za svako j od 0 do i − 1. Zato je prvih i slova reda i poznato pre nego što se on izabere.</p>
        <p>Važi i obrnuto. Ako svaki red počinje onako kako kažu redovi iznad njega, za svaki par mesta je jednom provereno da su ista: kod donjeg od dva reda. Zato gotov kvadrat <b>ne mora ponovo da se proverava</b>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči ima od 1 do 1.000, i sve su različite.</li>
        <li>Sve su iste dužine, od 1 do 4 mala engleska slova. Zato praznih mesta nema, za razliku od ${problem("0422", "valid_word_square", "zadatka 422")}.</li></ul>`],
      ["Koliko kvadrata može da bude", `
        <p>Slobodna su samo slova na dijagonali i desno od nje. Za reči od četiri slova je to 4 + 3 + 2 + 1 = 10 mesta. Ako su date sve reči nad azbukom od k slova, svaki izbor tih deset daje kvadrat, dakle k<sup>10</sup>. Za k = 3 je dovoljna 81 reč, a kvadrata ima 59.049. Kad je odgovor toliki, ni najbolja pretraga ne može da bude brza: samo ispisivanje je veliki posao.</p>`],
      ["Zamke", `
        <ul><li><b>Ista reč više puta.</b> Navika iz zadataka sa permutacijama je da se iskorišćena reč preskoči. Ovde to izgubi ${q("oko")} / ${q("kuk")} / ${q("oko")}.</li>
        <li><b>Dužina 1.</b> Svaka reč je kvadrat 1 × 1.</li>
        <li><b>Nema kvadrata.</b> Vraća se prazan spisak, a ne spisak sa praznim kvadratom.</li></ul>`],
    ],
  };

  // ---------- zajednička pretraga red po red ----------
  /** Jedan kadar za svaku postavljenu reč; u njemu je i šta se zna o sledećem redu. */
  function byRows(words, cost, hl, talk) {
    const f = [], size = words[0].length, rows = [], found = [];
    let count = cost, told = {};
    const fill = () => {
      for (const w of words.filter((x) => x.startsWith(startOf(rows, rows.length)))) {
        rows.push(w);
        const r = rows.length - 1, next = r + 1 < size ? r + 1 : null, start = next == null ? "" : startOf(rows, next), match = next == null ? [] : words.filter((x) => x.startsWith(start));
        if (next == null) found.push([...rows]); else count += cost;
        f.push({ rows: [...rows], next, start, match, found: [...found], count, win: next == null, use: w, hl: next == null ? ["all.push("] : match.length ? hl.go : hl.stop,
          say: `Red ${r}: ${q(w)}. ${next == null ? `Kvadrat je gotov: <b>${show(rows)}</b>.${new Set(rows).size < size && !told.twice ? ((told.twice = true), " Ista reč je upotrebljena više puta, i to je u redu.") : ""}${size > 1 && !told.done ? ((told.done = true), " Ne proverava se ponovo, jer je svaki red već počinjao kako treba.") : ""}` : talk(next, start, match, told)}` });
        if (next != null) fill();
        rows.pop();
      }
    };
    fill();
    return { frames: squeeze(f, 36), found, count };
  }
  const total = (n) => (n ? `Broj nađenih kvadrata: ${n}.` : "Nije nađen nijedan kvadrat, pa je odgovor prazan spisak.");

  // ---------- 1. sve reči ----------
  const TRY = "if above.all(|(&r, letter)| words[r].as_bytes()[row] == letter) {";
  const scan = {
    id: "sve_reci", tab: "1. Proveri sve reči", name: "Proveri sve reči", file: "scan_all", technique: ["Backtracking"], title: "Za svaki red ceo spisak ispočetka", height: HEIGHT,
    time: "O(P · n · L)", space: "O(L)",
    lead: "Kvadrat se gradi red po red. Za sledeći red se prolazi kroz ceo spisak i uzima svaka reč koja počinje kako treba.",
    pro: "Bez pripreme i bez dodatne strukture; za desetak reči ume da bude najbrži", con: "Isti spisak se čita ispočetka za svaki započet kvadrat",
    why: [["Prednost", "Samo vraćanje unazad, i jedan uslov."], ["Mana", "Od hiljadu proverenih reči obično odgovara tek nekoliko."]],
    frames({ words }) {
      const n = words.length;
      const r = byRows(words, n, { go: [TRY], stop: [TRY, "rows.pop();"] }, (next, start, match, told) => (match.length ? `Kolona ${next} do sada daje ${q(start)}. ${told.go ? "" : `Prolazi se kroz ${n === 1 ? "spisak" : `svih ${n} reči`}, i svaka se poredi sa tim početkom. `}${(told.go = true) && ""}Odgovara${match.length === 1 ? "" : match.length < 5 ? "ju" : ""} ${list(match.map(q))}.` : `Red ${next} bi morao da počne sa ${q(start)}. ${told.stop ? "Takve reči nema." : `Provereno je ${n === 1 ? "sve" : `svih ${n} reči`}, i nijedna tako ne počinje. Reč se skida i proba se sledeća.`}${(told.stop = true) && ""}`));
      return [{ ...empties(words), next: 0, count: n, match: words, found: [], hl: ["for (i, word) in words.iter().enumerate() {"], say: `Prvi red nema uslov, pa svaka reč dolazi u obzir. ${n === 1 ? "Ovde je samo jedna." : "Probaju se redom."}` }, ...r.frames,
        { ...empties(words), found: r.found, count: r.count, end: true, answer: r.found, hl: ["pub fn word_squares"], say: `${total(r.found.length)} Poređenja reči sa početkom je bilo ${r.count}: svaki započet kvadrat, i onaj prazan, košta jedan prolaz kroz svih ${n}.` }];
    },
    draw(f, { words }) {
      return [...square(words[0].length, f), question(f), ...words.map((w, i) => mark.cell("w" + i, RX, 38 + i * 42, 104, 34, w, { size: 17, state: f.end || f.win ? "idle" : f.match.includes(w) ? "active" : "dim" })), ...(f.next == null ? [] : words.map((w, i) => label("m" + i, RX + 122, 60 + i * 42, f.next === 0 ? "sme" : f.match.includes(w) ? `počinje sa „${f.start}“` : `počinje sa „${w.slice(0, f.next)}“, ne odgovara`))), ...strip(f), counter(f, "provereno reči")];
    },
    article: [
      ["Ideja", `<p>Popuni se red, pa se pređe na sledeći. Kad za neki red nema više reči, vraća se na prethodni i tamo se uzima sledeća. To je ${concept("vracanje-unazad", "vraćanje unazad")}. Reč koja ne počinje kako treba se ni ne postavlja, pa pretraga nikad ne gradi kvadrat za koji se već zna da ne valja.</p>`],
      ["Zašto je tačno", `<p>Svaki ispravan kvadrat ima neki red 0, neki red 1, i tako dalje, a svaki od njih počinje slovima kolone iznad. Pretraga na svakom redu proba sve takve reči, pa naiđe i na njega, i to tačno jednom. Obrnuto, sve što stigne do kraja je ispravno, jer je uslov proveren za svaki red.</p>`],
      ["Šta se ponavlja", `<p>Pitanje „koje reči počinju sa ${code("ko")}“ se postavi svaki put kad neki kvadrat stigne do takvog početka, a odgovor je svaki put isti. Različitih početaka ima najviše nekoliko hiljada, dok započetih kvadrata mogu da budu milioni. Sledeća tri rešenja odgovor pripreme unapred.</p>`],
      ["Složenost", `<p>Neka je n broj reči, L njihova dužina, a P broj svih kvadrata koje pretraga postavi, započetih i gotovih. <b>Vreme, O(P · n · L)</b>: za svaki započet se n reči poredi sa početkom do L slova. <b>Memorija, O(L)</b> pored odgovora, za redne brojeve reči u kvadratu.</p>
        <p>P zavisi od toga koliko se reči slažu. Isti je za prva tri rešenja, pa se razlikuju samo po ceni jednog koraka.</p>`],
      ["Detalji u Rustu", `<ul><li>U kvadratu se čuvaju <b>redni brojevi</b> reči, a ne tekst. Tekst se kopira tek kad je kvadrat gotov.</li>
        <li>${concept("zip", "zip")} spoji izabrane redove sa slovima nove reči i stane kad redova ponestane. Zato se poredi baš onoliko slova koliko je redova iznad.</li>
        <li>${code("fill")} je obična funkcija unutar glavne, jer zatvorenje ne može da pozove samo sebe.</li></ul>`],
    ],
  };

  // ---------- 2. tabela početaka ----------
  const GET = "let Some(matching) = starts.get(start.as_slice()) else {", KEY = "let start: Vec<u8> = column.collect();";
  const map = {
    id: "tabela_pocetaka", tab: "2. Tabela početaka", name: "Tabela početaka", file: "prefix_map", technique: ["Backtracking", "Hash table"], title: "Za svaki početak spisak čeka unapred", height: HEIGHT,
    time: "O(n · L² + P · L)", space: "O(n · L²)",
    lead: "Pre pretrage se za svaki početak svake reči zapiše koje sve reči tako počinju. Sledeći red je tada jedno čitanje iz tabele.",
    pro: "Broj reči više ne množi broj kvadrata, a kod je kratak", con: "Priprema je skupa za mali spisak, a svaki korak pravi i hešira nov tekst",
    why: [["Prednost", "Prolazi se samo kroz reči koje odgovaraju."], ["Mana", "Ne vidi unapred da kasniji red neće imati nijednu reč."]],
    frames({ words }) {
      const size = words[0].length, keys = new Set(words.flatMap((w) => range(size).map((e) => w.slice(0, e)))).size;
      const r = byRows(words, 1, { go: [KEY, GET], stop: [GET] }, (next, start, match, told) => (match.length ? `Početak reda ${next} je ${q(start)}. ${told.go ? `U tabeli uz njega stoj${match.length === 1 ? "i" : "e"}` : `Tabela odmah daje spisak, bez gledanja ostalih reči:`} ${list(match.map(q))}.${(told.go = true) && ""}` : `Početka ${q(start)} <b>nema među ključevima</b>. ${told.stop ? "Nazad." : `Ne postoji ni prazan spisak, nego ${code("get")} vrati ${code("None")}, i pretraga se vraća.`}${(told.stop = true) && ""}`));
      return [{ ...empties(words), found: [], hl: ["starts.entry(&word.as_bytes()[..end]).or_default().push(i);"], say: `Svaka reč se upiše pod svim svojim počecima, od praznog do onog bez poslednjeg slova. Ključeva je ${keys}. Broj pored ključa kaže koliko reči stoji uz njega.` },
        { ...empties(words), next: 0, count: 1, match: words, found: [], hl: [KEY, GET], say: "Prvi red: iznad nema ničega, pa je početak prazan. I on je ključ u tabeli, a uz njega su sve reči. Zato prvi red ne traži poseban slučaj." }, ...r.frames,
        { ...empties(words), found: r.found, count: r.count, end: true, answer: r.found, hl: ["pub fn word_squares"], say: `${total(r.found.length)} Tabela je pitana ${r.count} ${plural(r.count, "put", "puta", "puta")}. Provera svih reči bi za isto uradila ${r.count * words.length} poređenja.` }];
    },
    draw(f, { words }) {
      const size = words[0].length, out = [];
      for (const d of range(size)) {
        const keys = [...new Set(words.map((w) => w.slice(0, d)))].sort();
        keys.forEach((k, i) => {
          const on = f.next === d && f.start === k, x = RX + d * 116, y = 44 + i * 32;
          out.push(mark.cell(`k${d}_${k}`, x, y, 66, 26, k || "prazan", { size: 14, state: on ? "active" : "idle" }), label(`kc${d}_${k}`, x + 74, y + 18, `${words.filter((w) => w.startsWith(k)).length}`, { size: 13 }));
        });
      }
      const ask = f.next != null;
      out.push(label("ml", RX, 262, !ask ? "" : f.match.length ? "reči uz taj ključ" : `ključa „${f.start}“ nema`), ...(ask ? f.match : []).map((w, i) => mark.cell("m" + w, RX + i * 74, 272, 66, 28, w, { size: 15, state: "found" })));
      return [...square(size, f), question(f), ...out, ...strip(f), counter(f, "čitanja tabele")];
    },
    article: [
      ["Ideja", `<p>Pitanje je uvek isto: koje reči počinju ovako? Zato se odgovor pripremi za svaki početak koji uopšte postoji. Reč ${q("kos")} se upiše pod prazan početak, pod ${q("k")} i pod ${q("ko")}. Pod celu reč ne mora, jer poslednji red uvek ima bar jedno slobodno slovo.</p>`],
      ["Zašto je tačno", `<p>Spisak uz ključ sadrži tačno one reči koje bi provera svih reči propustila. Pretraga je zato ista, kvadrat po kvadrat, samo bez promašaja usput. Kad ključa nema, nijedna reč tako ne počinje, pa grana sme da se napusti.</p>`],
      ["Prazan početak", `<p>Red 0 nema uslov. Može da se obradi posebno, petljom oko pretrage. Ovde je umesto toga i prazan tekst ključ, pa isti kod radi za svaki red. To je i razlog što petlja za ${code("end")} kreće od nule.</p>`],
      ["Složenost", `<p>P je broj započetih i gotovih kvadrata. <b>Vreme, O(n · L² + P · L)</b>: priprema hešira po L početaka od najviše L slova za svaku reč, a svaki korak pretrage napravi i hešira jedan početak. <b>Memorija, O(n · L²)</b> kao gornja granica. Ključevi ovde ne kopiraju tekst, nego pokazuju u reči.</p>`],
      ["Detalji u Rustu", `<ul><li>Ključ je ${code("&[u8]")}, isečak same reči, pa se za tabelu ne pravi nijedan nov tekst. Zato ${code("words")} mora da živi duže od nje. Vidi ${concept("zivotni-vek", "životni vek")}.</li>
        <li>${concept("or-default", "or_default")} napravi prazan spisak kad se početak pojavi prvi put.</li>
        <li>${concept("let-else", "let else")} kaže šta kad ključa nema, i dalje kod nije uvučen.</li></ul>`],
    ],
  };

  // ---------- 3. uređen spisak ----------
  const FROM = "let from = words.partition_point(|word| start_of(word).is_lt());", TO = "let to = words.partition_point(|word| start_of(word).is_le());";
  const sorted = {
    id: "uredjen_spisak", tab: "3. Uređen spisak", name: "Uređen spisak", file: "sorted_range", technique: ["Backtracking", "Binary search", "Sorting"], title: "Reči sa istim početkom stoje zajedno", height: HEIGHT,
    time: "O((n + P) · L log n)", space: "O(L)",
    lead: "Kad se reči urede po abecedi, sve koje počinju isto čine jedan neprekinut deo. Njegov početak i kraj nalaze dve binarne pretrage.",
    pro: "Nema nikakve dodatne strukture, samo uređen ulaz", con: "Svaki korak pretrage plaća dve binarne pretrage kroz razbacane tekstove",
    why: [["Prednost", "Najmanje memorije od tri načina koji pripremaju odgovor."], ["Mana", "Na hiljadu reči je sporiji od tabele."]],
    frames({ words }) {
      const s = [...words].sort(), order = String(s) !== String(words);
      const r = byRows(s, 1, { go: [FROM, TO], stop: ["for i in from..to {"] }, (next, start, match, told) => { const i = s.filter((w) => w.slice(0, next) < start).length; return match.length ? `Početak reda ${next} je ${q(start)}. ${told.go ? "Opseg je" : "Prva binarna pretraga nađe prvu reč koja nije ispred njega, a druga prvu koja je iza. Između su sve koje tako počinju:"} od ${i} do ${i + match.length}, dakle ${list(match.map(q))}.${(told.go = true) && ""}` : `Za ${q(start)} su obe granice ${i}, pa je opseg prazan. ${told.stop ? "Nazad." : "Nije potreban poseban uslov: petlja se ne izvrši nijednom."}${(told.stop = true) && ""}`; });
      return [{ ...empties(words), found: [], hl: ["words.sort_unstable();"], say: `Reči se urede po abecedi${order ? "" : "; ovde su već bile uređene"}. Zato što se porede slovo po slovo od početka, reči sa istim početkom dođu jedna do druge.` },
        { ...empties(words), next: 0, count: 1, match: s, found: [], hl: [FROM, TO], say: `Prvi red: početak je prazan, a prazan tekst je jednak praznom, pa opseg obuhvata ${s.length === 1 ? "jedinu reč" : `svih ${s.length} reči`}.` }, ...r.frames,
        { ...empties(words), found: r.found, count: r.count, end: true, answer: r.found, hl: ["pub fn word_squares"], say: `${total(r.found.length)} Opseg je tražen ${r.count} ${plural(r.count, "put", "puta", "puta")}, svaki put sa dve binarne pretrage.` }];
    },
    draw(f, { words }) {
      const s = [...words].sort(), n = s.length, on = f.next != null, from = on ? s.filter((w) => w.slice(0, f.next) < f.start).length : 0, to = from + f.match.length;
      const edge = (key, i, t) => label(key, RX + 150, 44 + i * 42, t, { size: 13 });
      return [...square(words[0].length, f), question(f), ...s.map((w, i) => mark.cell("w" + w, RX + 24, 42 + i * 42, 104, 34, w, { size: 17, state: on && f.match.includes(w) ? "active" : on ? "dim" : "idle" })), ...range(n).map((i) => label("i" + i, RX + 4, 64 + i * 42, i, { size: 13 })),
        ...(on ? (from === to ? [edge("from", from, `from = to = ${from}, prazno`)] : [edge("from", from, `from = ${from}`), edge("to", to, `to = ${to}`)]) : []), ...strip(f), counter(f, "traženih opsega")];
    },
    article: [
      ["Ideja", `<p>Abecedni red već sadrži odgovor na pitanje o početku: sve reči na ${q("ko")} su jedna do druge. Nije potrebno zapisati spisak za svaki početak, dovoljno je naći gde taj deo počinje i gde se završava. Isto radi ${problem("0208", "implement_trie", "uređen skup u zadatku 208", "uredjen_skup")}.</p>`],
      ["Zašto je deo neprekinut", `<p>Neka dve reči počinju sa ${q("ko")}, a treća je po abecedi između njih. Prvo slovo joj ne može da bude ni manje ni veće od k, jer tada ne bi bila između. Isto važi i za drugo. Dakle i ona počinje sa ${q("ko")}, pa u opsegu nema tuđih reči.</p>`],
      ["Dve granice", `<p>${concept("partition-point", "partition_point")} nalazi prvo mesto na kom uslov prestane da važi. Prvi uslov je „početak je manji od traženog“, a drugi „nije veći“. Porede se samo prvih ${code("row")} slova svake reči, a ne cela reč. Kad bi se poredila cela, ${q("kos")} bi bilo veće od ${q("ko")}, i druga granica bi bila pogrešna.</p>`],
      ["Složenost", `<p>P je broj započetih i gotovih kvadrata. <b>Vreme, O((n + P) · L log n)</b>: uređivanje i po dve binarne pretrage za svaki započet kvadrat, a svako poređenje čita do L slova. <b>Memorija, O(L)</b> pored odgovora: uređuje se sam ulaz, koji je ionako dat na korišćenje.</p>`],
      ["Kad ga vredi uzeti", `<p>Kad je spisak već uređen, ili kad se iz njega pita ređe. Za hiljadu reči jedna granica traži oko deset poređenja, a svako od njih ode u drugi tekst u memoriji. Tabela isto pitanje reši jednim heširanjem, i to se u merenju vidi. Pravila za izbor su na stranici ${concept("binarna-pretraga", "Binary search")}.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("mut words")} u potpisu: funkcija je dobila spisak u vlasništvo, pa sme da ga uredi bez kopije.</li>
        <li>${code("cmp")} nad isečcima bajtova poredi abecedno, a ${code("is_lt")} i ${code("is_le")} od rezultata naprave uslov. Vidi ${concept("ordering", "Ordering")}.</li></ul>`],
    ],
  };

  // ---------- 4. stablo, polje po polje ----------
  function grow(words) {
    const all = [{ id: "", letter: "", parent: null }];
    for (const w of words) range(w.length).forEach((i) => { const id = w.slice(0, i + 1); if (!all.some((n) => n.id === id)) all.push({ id, letter: w[i], parent: w.slice(0, i) }); });
    return all;
  }
  const kids = (all, id) => all.filter((n) => n.parent === id).map((n) => n.letter).sort();
  function trie(words, own, other, win) {
    const all = grow(words), leaves = words.length, step = Math.min(72, 430 / leaves), spots = new Map(), out = [];
    let col = 0;
    const walk = (n) => { const ks = all.filter((m) => m.parent === n.id).sort((a, b) => (a.letter < b.letter ? -1 : 1)); ks.forEach(walk); spots.set(n.id, { x: ks.length ? (spots.get(ks[0].id).x + spots.get(ks.at(-1).id).x) / 2 : 520 + (col++ - (leaves - 1) / 2) * step, y: 26 + n.id.length * 48 + (n.id ? 10 : 0) }); };
    walk(all[0]);
    for (const n of all) {
      const { x, y } = spots.get(n.id), state = n.id === own ? (win ? "found" : "active") : n.id === other ? "compare" : "idle";
      if (n.parent != null) {
        const p = spots.get(n.parent), sy = n.parent === "" ? p.y + 14 : p.y, a = Math.atan2(y - sy, x - p.x), k = n.parent === "" ? 0 : 17;
        out.push(mark.link("e" + n.id, p.x + k * Math.cos(a), sy + k * Math.sin(a), x - 17 * Math.cos(a), y - 17 * Math.sin(a), { state: own?.startsWith(n.id) ? "active" : other?.startsWith(n.id) ? "compare" : "idle" }));
      }
      out.push(n.id ? mark.cell("n" + n.id, x - 14, y - 14, 28, 28, n.letter, { round: true, size: 15, state }) : mark.cell("nkoren", x - 27, y - 13, 54, 26, "koren", { round: true, size: 12, state }));
    }
    return out;
  }
  const BOTH = "let mut both = s.nodes[own].letters & s.nodes[other].letters;", SET = "s.at[row] = s.nodes[own].next[letter] as usize;", CROSS = "s.at[col] = s.nodes[other].next[letter] as usize;";
  const cells = {
    id: "polje_po_polje", tab: "4. Polje po polje", name: "Polje po polje", file: "trie_cells", best: true, technique: ["Backtracking", "Trie", "Bitmask", "Set intersection", "Constraint propagation"], title: "Slovo mora da odgovara i redu i koloni", height: HEIGHT,
    time: "O(n · L + P · L)", space: "O(n · L)",
    lead: "Umesto cele reči bira se jedno slovo. Svaki red pamti dokle je stigao u stablu slova, a novo slovo mora da postoji i kod svog reda i kod reda koji time dobija početak.",
    pro: "Red za koji kasnije neće biti reči vidi se odmah, a ne tek kad dođe na red", con: "Najduži kod od četiri, a za desetak reči pravljenje stabla ume da košta više od cele pretrage",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže od četiri kad je reči sto ili hiljadu."], ["Ključ", "Slovo na (i, j) je ujedno i slovo na (j, i), pa dva čvora moraju da ga imaju."]],
    frames({ words }) {
      const f = [], size = words[0].length, all = grow(words), rows = range(size).map(() => ""), found = [], filled = {};
      let count = 0;
      const told = {};
      const after = (r, c) => (c + 1 < size ? [r, c + 1] : [r + 1, r + 1]);
      const choices = (r, c) => { const a = kids(all, rows[r]), b = kids(all, rows[c]); return { a, b, both: a.filter((x) => b.includes(x)) }; };
      const some = (xs) => list(xs.map(q));
      const snap = (o) => f.push({ filled: { ...filled }, found: [...found], count, ...o });
      const fill = (r, c) => {
        for (const letter of choices(r, c).both) {
          const [own, other] = [rows[r], rows[c]];
          rows[r] = own + letter; rows[c] = other + letter; filled[at(r, c)] = letter; count++;
          const [r2, c2] = after(r, c), win = r2 === size;
          if (win) found.push([...rows]);
          const n = win ? null : choices(r2, c2), first = r === c ? `Na dijagonali ${at(r, c)} je ${q(letter)}: red ${r} je sada ${q(rows[r])}.` : `${at(r, c)} dobija ${q(letter)}. Isto slovo ide i na ${at(c, r)}, pa red ${r} silazi u ${q(rows[r])}, a red ${c} u ${q(rows[c])}.`;
          let tail;
          if (win) tail = `Kvadrat je gotov: <b>${show(rows)}</b>.${told.win ? "" : " Svaki red je stigao do poslednjeg slova, a tu u stablu stoji redni broj reči."}`;
          else if (!n.both.length) tail = `Sledeće je ${at(r2, c2)}. Red ${r2} tu sme samo ${some(n.a)}, a red ${c2} samo ${some(n.b)}. <b>Zajedničkog slova nema</b>, pa se vraća${told.dead ? "." : `. Rešenja koja biraju celu reč bi ovde postavila red ${r2}, i tek kasnije videla da red ${c2} nema reč.`}`;
          else if (r2 === c2) tail = `Sledeće je na dijagonali, i tu odlučuje samo red ${r2}: ${some(n.a)}.`;
          else tail = `Za ${at(r2, c2)} red ${r2} sme ${some(n.a)}, a red ${c2} ${some(n.b)}. ${n.a.length === 1 && n.b.length === 1 ? "To je isto slovo." : `Zajedničko je ${some(n.both)}.${n.a.length > n.both.length && !told.cut ? ((told.cut = true), ` Time otpada ${some(n.a.filter((x) => !n.both.includes(x)))}: red ${c2} tako ne bi imao nijednu reč.`) : ""}`}`;
          if (win) told.win = true; else if (!n.both.length) told.dead = true;
          snap({ now: [r, c], own: rows[r], other: r === c ? null : rows[c], win, ask: win ? null : { r: r2, c: c2, ...n }, hl: win ? ["s.squares.push(square.collect());"] : r === c ? [SET] : n.both.length ? [SET, CROSS] : [BOTH, "both &= both - 1;"], say: `${first} ${tail}` });
          if (!win) fill(r2, c2);
          rows[r] = own; rows[c] = other; delete filled[at(r, c)];
        }
      };
      snap({ own: null, hl: ["nodes[at].letters |= 1 << slot;"], say: `Od reči se napravi ${concept("trie", "stablo slova")}. Svaki čvor pamti kojim slovima se odatle nastavlja, po jedan bit za slovo. Samo poslednje slovo reči nema svoj čvor: na njegovom mestu stoji redni broj reči. Svaki red kvadrata pamti u kom je čvoru, a na početku su svi u korenu.` });
      const n0 = choices(0, 0);
      snap({ own: "", ask: { r: 0, c: 0, ...n0 }, hl: [BOTH], say: `Popunjavaju se samo dijagonala i mesta desno od nje. Prvo je ${at(0, 0)}, i tu odlučuje samo red 0. Iz korena se može na ${some(n0.a)}.` });
      const g = f.splice(2);
      fill(0, 0);
      g.push(...f.splice(2));
      f.push(...squeeze(g, 38));
      snap({ own: null, end: true, answer: found, hl: ["pub fn word_squares"], say: `${total(found.length)} Upisano je ${count} ${plural(count, "slovo", "slova", "slova")}. Ćorsokak se svaki put vidi po praznom preseku, bez traženja po spisku.` });
      return f;
    },
    draw(f, { words }) {
      const size = words[0].length, out = axes(size);
      for (const r of range(size)) for (const c of range(size)) {
        const up = c >= r, v = f.filled[up ? at(r, c) : at(c, r)], on = f.now && ((r === f.now[0] && c === f.now[1]) || (c === f.now[0] && r === f.now[1]));
        out.push(mark.cell(`s${r}_${c}`, X0 + c * P, Y0 + r * P, S, S, v ?? "", { size: 20, state: !v ? "ghost" : f.win ? "found" : on ? (up ? "active" : "compare") : up ? "seen" : "ghost" }));
      }
      out.push(...trie(words, f.own, f.other, f.win));
      if (f.ask) {
        const { r, c, a, b, both } = f.ask, set = (xs) => (xs.length ? xs.join(" ") : "ništa");
        out.push(label("a1", RX, 264, r === c ? `sledeće ${at(r, c)}: red ${r} sme ${set(a)}` : `sledeće ${at(r, c)}: red ${r} sme ${set(a)}, red ${c} sme ${set(b)}`), label("a2", RX, 288, `zajedno: ${set(both)}`));
      }
      return [...out, ...strip(f), counter(f, "upisanih slova")];
    },
    article: [
      ["Ideja", `
        <p>Tabela početaka zna koje reči odgovaraju <b>sledećem</b> redu. O onima posle njega ne razmišlja. A svaka izabrana reč svakom od njih doda po jedno slovo na početak, i tako može da ga učini nemogućim.</p>
        <p>Zato se ovde ne bira cela reč, nego jedno slovo. Mesto (i, j) desno od dijagonale pripada redu i, a preko dijagonale i redu j. Oba reda imaju svoj čvor u ${concept("trie", "stablu slova")}, i sme se uzeti samo slovo kojim se nastavlja iz <b>oba</b>.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku čvor reda i odgovara slovima koja taj red već ima, bilo da su upisana u njemu, bilo da su stigla preko dijagonale. Slovo koje jedan od dva čvora nema vodilo bi do reda kojim ne počinje nijedna reč, pa se odbacivanjem ne gubi nijedan kvadrat.</p>
        <p>Kad se popuni i poslednje mesto, svaki red je stigao do kraja neke reči. Mesta ispod dijagonale su ista kao ona iznad, pa je kvadrat ispravan. Dva različita izbora slova daju dva različita kvadrata, pa ponavljanja nema.</p>`],
      ["Zašto rano otkrivanje toliko znači", `
        <p>Neka se sve reči završavaju na ${q("z")}, a nijedna njime ne počinje. Tada kvadrata nema: poslednja kolona bi bila ${q("zzzz")}. Kad se bira cela reč, to se vidi tek u poslednjem redu, posle svih mogućih izbora prethodnih. Ovde se vidi na kraju reda 0, jer red 3 tada treba da počne sa ${q("z")}, a koren to slovo nema.</p>
        <p>To je ${concept("sirenje-ogranicenja", "širenje ograničenja")}: posledica izbora se proveri na svim mestima na koja utiče, a ne samo na sledećem.</p>`],
      ["Presek bez petlje", `<p>Slova kojima se nastavlja su jedan broj, po jedan bit za svako od 26. Presek dva takva skupa je jedna operacija ${code("&")}, a nula znači da se dalje ne može. Slova iz preseka se zatim uzimaju redom, od najnižeg bita. Vidi ${concept("bitmaska", "Bitmask")} i ${concept("presek-skupova", "Set intersection")}.</p>`],
      ["Složenost", `
        <p>P je broj započetih i gotovih kvadrata koje bi postavila pretraga reč po reč. <b>Vreme, O(n · L + P · L)</b>. Svaki započet red ovde je početak neke reči koju bi i ona postavila na isto mesto, pa upisanih slova ne može da bude više od L puta P. Najčešće ih je mnogo manje, jer grane otpadaju ranije.</p>
        <p><b>Memorija, O(n · L)</b>: za hiljadu reči od četiri slova najviše 3.001 čvor po 108 bajtova, oko 320 KB. Poslednje slovo nema svoj čvor.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("next")} ima dva značenja: dok reč traje, to je redni broj čvora, a kod poslednjeg slova redni broj reči. Tako se na kraju u ${code("at")} nalaze baš reči kvadrata, i ništa ne mora da se traži.</li>
        <li>Na dijagonali su ${code("row")} i ${code("col")} isti, pa su isti i ${code("own")} i ${code("other")}. Presek skupa sa samim sobom je on sam, i poseban slučaj nije potreban.</li>
        <li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} daje redni broj slova, a ${code("both &= both - 1")} ga skida iz skupa. Vidi ${concept("brisanje-najnizeg-bita", "Clearing the lowest set bit")}.</li>
        <li>Stanje pretrage je u strukturi ${code("Search")}, pa rekurzija nosi samo nju i dva broja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 425, title: "Word Squares", difficulty: "Teško", url: "https://leetcode.com/problems/word-squares/",
    meta: {
      date: "2026-12-30",
      card: "sve-kombinacije",
      summary: "Svi kvadrati od datih reči u kojima je svaki red isti kao kolona sa istim brojem.",
      topics: ["Array", "Recursion", "Strings", "Trie"],
      techniques: ["Backtracking", "Binary search", "Bitmask", "Constraint propagation", "Hash table", "Set intersection", "Sorting", "Symmetry", "Trie"],
      structures: ["HashMap", "String", "Trie", "Vec"],
      rust: ["any and all", "as_bytes", "Bit shifts", "Default", "entry", "let else", "Lifetimes", "or_default", "Ordering", "partition_point", "push and pop", "trailing_zeros and count_ones", "zip"],
    },
    input: {
      fields: [{ id: "words", label: "words", size: 40 }],
      presets: [
        { label: "Četiri kvadrata i tri ćorsokaka", values: { words: "oko, kos, osa, kuk, sok" } },
        { label: "LeetCode 1", values: { words: "area, lead, wall, lady, ball" } },
        { label: "LeetCode 2", values: { words: "abat, baba, atan, atal" } },
        { label: "Ista reč u svakom redu", values: { words: "aaaa" } },
        { label: "Ćorsokak tek u poslednjem redu", values: { words: "abz, baz, aaz, bbz" } },
        { label: "Dužina 1", values: { words: "a, i, o" } },
        { label: "Nema kvadrata", values: { words: "dan, sat" } },
      ],
      parse(v) {
        const words = v.words.replace(/["'[\]]/g, "").split(/[,;\s]+/).filter(Boolean);
        if (!words.length || words.length > MAX.words) throw new Error(`words: za prikaz od 1 do ${MAX.words} reči, odvojenih zarezom.`);
        if (words[0].length > MAX.size) throw new Error(`words: reči imaju najviše ${MAX.size} slova, kao u zadatku.`);
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("words: dozvoljena su samo mala slova a–z, kao u zadatku.");
        if (words.some((w) => w.length !== words[0].length)) throw new Error("words: sve reči moraju da budu iste dužine.");
        if (new Set(words).size < words.length) throw new Error("words: sve reči moraju da budu različite, kao u zadatku.");
        return { words };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), size = 1 + pick(MAX.size), abc = "abcde".slice(0, 2 + pick(3));
        return { words: [...new Set(range(1 + pick(MAX.words)).map(() => range(size).map(() => abc[pick(abc.length)]).join("")))] };
      },
      valid: ({ words }, ans) => { const text = (xs) => JSON.stringify(xs.map(show).sort()); return text(ans) === text(everyChoice(words)); },
    },
    scenes: [task, scan, map, sorted, cells],
    compare: {
      nLabel: "broj reči",
      layouts: [["plain", "nasumična slova"], ["dense", "mnogo kvadrata"], ["dead", "ćorsokak na kraju"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K; za proveru svih reči sa n = 1.000 medijana 3 merenja. Sve reči imaju četiri slova, i svaki poziv dobija druge. Oslobađanje odgovora se ne meri. <b>Nasumična slova:</b> svih 26. <b>Mnogo kvadrata:</b> samo 2, 6 i 14 različitih slova za 10, 100 i 1.000 reči. <b>Ćorsokak na kraju:</b> 3, 6 i 12 različitih slova, a svaka reč se završava na „z“, kojim nijedna ne počinje, pa kvadrata nema.",
      verdictTitle: "Izabrano: polje po polje",
      verdict(bench, num) {
        const row = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : v < 1000 ? Math.round(v) : Math.round(v / 100) * 100); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1e3))} µs` : v < 1e9 ? `${num(v < 1e8 ? Math.round(v / 1e5) / 10 : Math.round(v / 1e6))} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const p = row("plain", 1000), d = row("dense", 1000), z = row("dead", 1000);
        const names = { scan_all: "provera svih reči", prefix_map: "tabela početaka", sorted_range: "uređen spisak", trie_lists: "stablo sa spiskom reči u čvoru" }, kinds = { plain: "nasumična slova", dense: "mnogo kvadrata", dead: "ćorsokak na kraju" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.trie_cells * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.trie_cells)}`)));
        return `<p>Najbolja složenost od četiri. Za 1.000 reči od nasumičnih slova mu treba ${t(p.trie_cells)}, a kvadrata je u proseku oko ${num(Math.round(p.squares / 100) * 100)}.</p>
        <ul><li><b>Zašto ne provera svih reči:</b> na istim ulazima traje ${t(p.scan_all)}, dakle ${x(p.scan_all, p.trie_cells)} puta duže. Za svaki započet kvadrat pročita ceo spisak.</li>
        <li><b>Zašto ne tabela početaka:</b> dobar i kratak način, a ovde ${x(p.prefix_map, p.trie_cells)} puta sporiji. Kad svaka reč vodi u ćorsokak koji se vidi tek na kraju, razlika je ${t(z.prefix_map)} prema ${t(z.trie_cells)}: tabela postavi sve prethodne redove, a presek slova stane već u redu 0.</li>
        <li><b>Zašto ne uređen spisak:</b> bez dodatne strukture je, ali binarne pretrage koštaju: ${t(p.sorted_range)} na nasumičnim slovima.</li>
        <li><b>Kad je odgovor ogroman</b>, oko ${num(Math.round(d.squares / 1000) * 1000)} kvadrata, razlike su manje: ${t(d.trie_cells)} prema ${t(d.prefix_map)} za tabelu. Veliki deo vremena tada ode na kopiranje reči u odgovor, a to rade svi.</li>
        <li><b>Gde izabrano gubi</b>, za više od 3 %: ${loses.length ? `${loses.join("; ")}` : "ni na jednoj merenoj veličini"}. Za desetak reči pravljenje stabla ume da košta više od cele pretrage.</li></ul>`;
      },
      article: [
        ["Dva nezavisna poboljšanja", `
          <table><thead><tr><th>rešenje</th><th>kako nalazi reči za red</th><th>kad vidi ćorsokak</th></tr></thead><tbody>
          <tr><td>proveri sve reči</td><td>prolaz kroz ceo spisak</td><td>kad taj red dođe na red</td></tr>
          <tr><td>tabela početaka</td><td>jedno heširanje</td><td>kad taj red dođe na red</td></tr>
          <tr><td>uređen spisak</td><td>dve binarne pretrage</td><td>kad taj red dođe na red</td></tr>
          <tr><td>polje po polje</td><td>silazak kroz stablo</td><td>čim mu početak postane nemoguć</td></tr></tbody></table>
          <p>Prva tri obilaze iste započete kvadrate i razlikuju se samo po ceni koraka. Četvrto menja i koliko ih ima. Zato se njegova prednost najviše vidi kad je mnogo početaka, a malo kvadrata.</p>`],
        ["Stablo samo za sebe nije dovoljno", `
          <p>Poznatije rešenje sa stablom u svaki čvor upiše spisak reči koje kroz njega prolaze, a bira cele reči, kao tabela početaka. Izmereno je uz ostala, pod imenom „stablo sa spiskom reči u čvoru“. Brže je od tabele, jer ne pravi i ne hešira tekst. Ali i ono za ćorsokak na kraju mora da postavi sve redove pre njega. Presek slova je ono što donosi najveću razliku, a ne samo stablo.</p>`],
        ["Kako da izabereš", `
          <ul><li><b>Na razgovoru za posao:</b> tabela početaka. Kratka je, a ideja da je početak reda određen se u njoj najlakše vidi. Zatim dodaj proveru kasnijih redova.</li>
          <li><b>Desetak reči:</b> dovoljna je provera svih reči, bez ikakve pripreme.</li>
          <li><b>Mnogo reči:</b> polje po polje.</li></ul>`],
        ["Ista ideja van ovog zadatka", `
          <p>Svaki izbor ovde sužava kasnije izbore. Tako je i kod sastavljanja računara iz delova, gde procesor određuje ploču, a ploča memoriju. Dva pravila važe i tamo: delove unapred podeli po onome što mora da se poklopi, i posle svakog izbora proveri da li je za <b>svako</b> preostalo mesto ostala bar jedna mogućnost.</p>`],
        ["Srodni zadaci", `
          <ul><li><b>${problem("0422", "valid_word_square", "Valid Word Square (422)")}</b> proverava jedan gotov kvadrat, i to sa rečima različite dužine.</li>
          <li><b>${problem("0208", "implement_trie", "Implement Trie (208)", "niz_cvorova")}</b>: isto stablo u jednom nizu, objašnjeno od početka.</li>
          <li><b>${problem("0211", "design_add_and_search_words", "Add and Search Words (211)", "skupovi")}</b>: skupovi kao bitovi, i presek umesto grananja.</li>
          <li><b>${problem("0212", "word_search_2", "Word Search II (212)", "stablo")}</b>: stablo vodi pretragu po tabli, slovo po slovo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi izbori, pa provera.</b> Za hiljadu reči od četiri slova to je bilion kvadrata. Koristi se samo u testovima, za male spiskove.</li>
          <li><b>Stablo sa spiskom reči.</b> Ista pretraga kao tabela početaka, samo se početak traži silaskom umesto heširanjem. Izmereno je, a nema svoju scenu.</li>
          <li><b>Tabela početaka sa proverom svih kasnijih redova.</b> Posle svake reči se proveri da li i ostali počeci postoje u tabeli. Otkriva ćorsokak na kraju reda, ali bi za svaku reč heširala još nekoliko početaka. Nije mereno.</li>
          <li><b>Pamćenje rezultata po početku.</b> Šta sme u redove od i nadalje zavisi od početaka <b>svih</b> preostalih redova, pa se isto stanje ponavlja retko.</li></ul>`],
      ],
    },
  });
})();
