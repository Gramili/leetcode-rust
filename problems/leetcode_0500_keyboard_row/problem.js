// Keyboard Row: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const MAX_WORDS = 5, MAX_LEN = 8;
  const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"], NAMES = ["gornji", "srednji", "donji"], IN = ["gornjem", "srednjem", "donjem"], CONST = ["TOP", "HOME", "BOTTOM"];
  const ABC = [..."abcdefghijklmnopqrstuvwxyz"];

  // ---------- račun ----------
  const rowOf = (c) => ROWS.findIndex((r) => r.includes(c.toLowerCase()));
  /** Mesto prvog slova koje nije u redu prvog, ili -1. */
  const strayAt = (w) => [...w].findIndex((c) => rowOf(c) !== rowOf(w[0]));
  const good = (words) => words.filter((w) => strayAt(w) < 0);
  const quoted = (list) => list.map((w) => code(w)).join(", ");

  // ---------- crtanje ----------
  const X0 = 24;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Sve reči; `done[i]` je true ili false kad se o reči zna, `now` je trenutna. */
  const wordRow = (words, done, now) => words.map((w, i) => mark.cell("w" + i, X0 + i * 144, 12, 136, 34, w, { size: 17, state: done[i] === true ? "found" : done[i] === false ? "dim" : i === now ? "active" : "idle" }));
  const board = (y, look) => ROWS.flatMap((r, k) => [...r].map((c, i) => mark.cell("k" + c, 150 + k * 22 + i * 46, y + k * 44, 42, 38, c, { size: 18, state: look(c, k) })));
  const letters = (w, y, look, sub = () => undefined) => [...w].map((c, i) => mark.cell("c" + i, X0 + 176 + i * 50, y, 44, 40, c, { size: 20, state: look(i, c), sub: sub(i, c) }));
  /** Kad je sve gotovo: reči koje su prošle. */
  const finish = (answer) => (answer.length ? `odgovor: ${answer.join(", ")}` : "odgovor: nijedna");
  const summary = (ans) => (ans.length ? `Ostaju ${quoted(ans)}, istim redom kao u ulazu i sa istim velikim slovima.` : "Nijedna reč nije prošla, pa je odgovor prazan spisak.");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Može li reč da se otkuca iz jednog reda", height: 330,
    lead: "Date su reči. Zadrži one čija su <b>sva</b> slova u istom redu američke tastature. Veliko i malo slovo su isti taster.",
    frames({ words }) {
      const f = [{ done: [], now: -1, say: `Tastatura ima tri reda slova, od 10, 9 i 7 tastera. Reči ima ${words.length}, i svaka se gleda za sebe.` }], done = [], first = tick();
      words.forEach((w, i) => {
        const bad = strayAt(w), r = rowOf(w[0]);
        done.push(bad < 0);
        const cap = w !== w.toLowerCase() && first("cap") ? " Veliko slovo ne menja taster." : "";
        f.push({ done: [...done], now: i, word: w, say: bad < 0 ? `${code(w)}: sva slova su u ${IN[r]} redu, pa reč ostaje.${cap}` : `${code(w)}: ${code(w[0])} je u ${IN[r]} redu, a ${code(w[bad])} u ${IN[rowOf(w[bad])]}. Jedno strano slovo je dovoljno da reč ispadne.${cap}` });
      });
      const ans = good(words);
      f.push({ done: [...done], now: -1, end: true, answer: ans, say: summary(ans) });
      return f;
    },
    draw(f, { words }) {
      const used = new Set([...(f.word ?? "").toLowerCase()]), home = f.word ? rowOf(f.word[0]) : -1;
      return [...wordRow(words, f.done, f.now), ...ROWS.map((_, k) => label("r" + k, X0, 96 + k * 44, `${NAMES[k]} red`)), ...board(72, (c, k) => (used.has(c) ? (k === home ? "found" : "compare") : f.word ? "dim" : "idle")),
        ...(f.word ? letters(f.word, 226, (_, c) => (rowOf(c) === home ? "found" : "compare")) : []), center("d", 306, f.end ? finish(f.answer) : f.word ? (strayAt(f.word) < 0 ? "jedan red" : "više redova") : "tri reda tastature", 17)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Prsti stoje na jednom redu tastature i ne smeju da ga napuste. Koje od zadatih reči mogu tako da se otkucaju?</p>
        <pre>["Hello", "Alaska", "Dad", "Peace"]  ->  ["Alaska", "Dad"]
["omk"]                               ->  []
["adsdf", "sfd"]                      ->  ["adsdf", "sfd"]</pre>`],
      ["Šta tačno treba proveriti", `
        <p>Dve formulacije daju isti odgovor. Prva: <b>postoji red</b> koji sadrži sva slova reči. Druga: sva slova su u <b>istom redu kao prvo</b>. Jednake su zato što je svako slovo u tačno jednom redu, pa prvo slovo već određuje koji red dolazi u obzir. Skupovi i maske koriste prvu, a tabela drugu.</p>`],
      ["Velika i mala slova", `
        <p>Provera mora da ih izjednači, a rezultat mora da ih sačuva: vraća se ${code("Alaska")}, a ne ${code("alaska")}. Zato se ne menja sama reč, nego njena kopija ili samo slovo koje se upravo gleda.</p>`],
      ["Ograničenja", `
        <p>Reči ima od 1 do 20, svaka ima od 1 do 100 slova engleske abecede. Prazne reči nema, pa prvo slovo uvek postoji. Uz tako mali ulaz je svako rešenje dovoljno brzo; zanimljivo je kako se zapisuje pripadnost redu.</p>`],
    ],
  };

  // ---------- 1. skupovi ----------
  const sets = {
    id: "skupovi", tab: "1. Skupovi", name: "Skup slova za svaki red", file: "row_sets", technique: ["Hash table"], title: "Probaj redom svaki od tri skupa", height: 330,
    time: "O(L)", space: "O(m)",
    lead: "Svaki red tastature je skup slova. Reč prolazi ako postoji red u kome se nalaze <b>sva</b> njena slova.",
    pro: "Kod je doslovan prevod zadatka: neki red, sva slova", con: "Heširanje za svako slovo, i do tri pokušaja po reči",
    why: [["Prednost", "Redovi su upisani kao tekst, pa se greška u njima vidi golim okom."], ["Mana", "Skup je opšta struktura, a ovde ima samo 26 mogućih ključeva."]],
    frames({ words }) {
      const f = [{ done: [], now: -1, hl: ["let rows = [\"qwertyuiop\", \"asdfghjkl\", \"zxcvbnm\"];"], say: "Od svakog reda se napravi skup slova. To se radi jednom, pre prve reči." }], done = [], first = tick();
      words.forEach((w, i) => {
        const low = w.toLowerCase();
        for (let k = 0; k < 3; k++) {
          const miss = [...low].findIndex((c) => !ROWS[k].includes(c)), ok = miss < 0;
          if (ok) done[i] = true; else if (k === 2) done[i] = false;
          const intro = k === 0 ? `${code(w)}${low !== w ? ` se za proveru piše malim slovima, ${code(low)}` : ""}. ` : "";
          f.push({ done: [...done], now: i, word: w, k, miss, hl: ok ? ["rows.iter().any(fits)"] : ["low.chars().all(|c| row.contains(&c));"],
            say: `${intro}${NAMES[k][0].toUpperCase()}${NAMES[k].slice(1)} red: ${ok ? `sva slova su u skupu, pa reč ostaje.${k < 2 && first("any") ? " Sledeći red se ne proverava." : ""}` : `slova ${code(low[miss])} nema${miss < low.length - 1 && first("all") ? ", pa se ostala slova za ovaj red ne gledaju" : ""}.${k === 2 ? " Nijedan red nije prošao, i reč ispada." : ""}`}` });
          if (ok) break;
        }
      });
      const ans = good(words);
      f.push({ done: [...done], now: -1, end: true, answer: ans, hl: ["words.into_iter().filter(one_row).collect()"], say: summary(ans) });
      return f;
    },
    draw(f, { words }) {
      const seen = new Set(f.word ? [...f.word.toLowerCase()].slice(0, f.miss < 0 ? undefined : f.miss) : []);
      return [...wordRow(words, f.done, f.now), ...ROWS.map((_, k) => label("r" + k, X0, 96 + k * 44, `skup ${k + 1}`)), ...board(72, (c, k) => (f.word == null ? "idle" : k !== f.k ? "dim" : seen.has(c) ? "found" : "active")),
        ...(f.word ? letters(f.word, 226, (i) => (f.miss < 0 || i < f.miss ? "found" : i === f.miss ? "compare" : "idle")) : []), center("d", 306, f.end ? finish(f.answer) : f.word ? (f.miss < 0 ? "ceo u skupu" : `${f.word[f.miss].toLowerCase()} nije u skupu`) : "tri skupa", 17)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je slovo u redu“ je pitanje pripadnosti, a za to služi ${concept("hashset", "skup")}. Ostaje da se pitanje postavi za svako slovo, i to redom za tri skupa.</p>`],
      ["Zašto je tačno", `
        <p>${concept("any-i-all", "any i all")} znače tačno ono što zadatak traži: postoji red takav da su sva slova u njemu. Redosled te dve reči je bitan. Obrnuto, „za svako slovo postoji red“, važi za svaku reč, jer je svako slovo u nekom redu.</p>`],
      ["Koliko se puta čita reč", `
        <p>Najviše tri puta, i to samo delimično: čim jedno slovo nije u skupu, prelazi se na sledeći red. Pošto prvo slovo pripada samo jednom redu, druga dva pokušaja padnu odmah na njemu. Zato je pravih prolaza najviše jedan.</p>`],
      ["Zašto je ipak sporo", `
        <p>Za svako slovo se računa heš, i to funkcijom koja je napravljena da bude otporna na zlonamerne ključeve. Za ključ od jednog slova je to mnogo više posla od samog poređenja. Uz to se tri skupa prave iznova pri svakom pozivu funkcije.</p>`],
      ["Složenost", `
        <p>Neka je L ukupan broj slova u svim rečima, a m dužina najduže reči. <b>Vreme, O(L)</b>. <b>Memorija, O(m)</b> za kopiju reči malim slovima; skupovi imaju uvek 26 slova zajedno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("map")} nad nizom od tri člana vraća niz od tri člana, bez ${code("Vec")}-a.</li>
        <li>${code("to_ascii_lowercase")} pravi nov tekst i ne dira original, pa se vraća reč kakva je bila. Vidi ${concept("to-ascii-lowercase-i-eq-ignore-ascii-case", "to_ascii_lowercase")}.</li>
        <li>${code("filter")} dobija funkciju sačuvanu u promenljivoj ${code("one_row")}; ime kaže šta proverava.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const TX = (i) => X0 + i * 27.4;
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela slovo → red", file: "row_table", technique: ["Direct addressing"], title: "Slovo je indeks, a u polju piše red", height: 300,
    time: "O(L)", space: "O(1)",
    lead: "Za svako slovo abecede je unapred upisano u kom je redu: 0, 1 ili 2. Prvo slovo reči odredi red, a svako sledeće mora da ima <b>isti broj</b>.",
    pro: "Jedno čitanje po slovu, i stane se čim naiđe strano", con: "Tabela od 26 brojeva je prepisana rukom, i greška u njoj se ne vidi",
    why: [["Prednost", "Reč koja odmah skrene u drugi red ne čita se do kraja."], ["Mana", "Dugačka ispravna reč ide slovo po slovo, sa grananjem posle svakog."]],
    frames({ words }) {
      const f = [{ done: [], now: -1, hl: ["const ROW: [u8; 26] = ["], say: "Polje 0 pripada slovu a, a polje 25 slovu z. Broj u polju je red tastature: 0 je gornji, 1 srednji, 2 donji." }], done = [], first = tick();
      words.forEach((w, i) => {
        const home = rowOf(w[0]);
        for (let j = 0; j < w.length; j++) {
          const r = rowOf(w[j]), ok = r === home, last = j === w.length - 1, c = w[j].toLowerCase();
          if (!ok) done[i] = false; else if (last) done[i] = true;
          f.push({ done: [...done], now: i, word: w, at: j, ok, hl: j ? ["word.bytes().all(|b| row(b) == first)"] : ["let first = row(word.as_bytes()[0]);"],
            say: j === 0 ? `Prvo slovo reči ${code(w)} je ${code(w[0])}${w[0] !== c && first("cap") ? `. Najpre se pretvori u malo, pa je indeks ${c.charCodeAt(0) - 97}, i u polju` : ", a u polju"} piše ${r}. Traži se da sva ostala imaju ${r}.${last ? " Drugih slova nema, pa reč ostaje." : ""}`
              : ok ? `${code(w[j])} ima ${r}, isto kao prvo.${last ? " To je bilo poslednje slovo, i reč ostaje." : ""}` : `${code(w[j])} ima ${r}, a traži se ${home}. Reč ispada${last ? "." : `, a ${w.length - j - 1 === 1 ? "poslednje slovo se" : `preostalih ${w.length - j - 1} slova se`} ne čita.`}` });
          if (!ok) break;
        }
      });
      const ans = good(words);
      f.push({ done: [...done], now: -1, end: true, answer: ans, hl: ["words.retain(|word| {"], say: summary(ans) });
      return f;
    },
    draw(f, { words }) {
      const c = f.word?.[f.at].toLowerCase();
      return [...wordRow(words, f.done, f.now), label("t", X0, 80, "ROW"), ...ABC.flatMap((a, i) => [label("a" + a, TX(i) + 12, 102, a, { anchor: "middle" }), mark.cell("t" + a, TX(i), 110, 24.4, 32, rowOf(a), { size: 15, state: a === c ? (f.ok ? "found" : "compare") : "idle" })]),
        ...(f.word ? letters(f.word, 178, (i) => (i < f.at ? "seen" : i === f.at ? (f.ok ? "found" : "compare") : "idle"), (i, x) => (i <= f.at ? rowOf(x) : undefined)) : []), center("d", 278, f.end ? finish(f.answer) : f.word ? `traži se red ${rowOf(f.word[0])}` : "0 gornji, 1 srednji, 2 donji", 17)];
    },
    article: [
      ["Ideja", `
        <p>Mogućih slova ima samo 26, i zna se kom redu pripadaju. Umesto da se tri puta pita „da li si u ovom redu“, jednom se pita „u kom si redu“. Slovo je indeks, pa nema ni heša ni traženja. To je ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto je dovoljno porediti sa prvim", `
        <p>Ako su sva slova u istom redu, to je i red prvog. Ako neko nije u redu prvog, ne postoji red koji sadrži oba, jer je svako slovo samo u jednom. Zato nije potrebno unapred znati koji se red traži.</p>`],
      ["Velika slova", `
        <p>${code("to_ascii_lowercase")} nad jednim bajtom ne pravi nov tekst, nego vrati drugi broj. Oduzimanje ${code("b'a'")} zatim daje indeks od 0 do 25. Bez pretvaranja bi ${code("b'A' - b'a'")} bilo ispod nule, i program bi u razvojnom izdanju stao.</p>`],
      ["Rano stajanje", `
        <p>Slučajna reč naiđe na strano slovo već posle dva ili tri. Ostatak se tada ne čita, i to je glavna prednost ovog rešenja nad maskama. Cena je grananje posle svakog slova: kad je strano slovo na nepredvidivom mestu, procesor ga ne pogodi.</p>`],
      ["Složenost", `
        <p>Neka je L ukupan broj slova. <b>Vreme, O(L)</b>, a u dobrom slučaju nekoliko slova po reči. <b>Memorija, O(1)</b>: tabela od 26 bajtova je deo programa, a reči ostaju u istom nizu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("const", "const")} tabela se ne pravi pri pozivu; ugrađena je u program.</li>
        <li>${concept("retain", "retain")} izbaci reči u istom nizu, bez prepisivanja onih koje ostaju. Redosled se ne menja.</li>
        <li>${code("word.as_bytes()[0]")} je bezbedno, jer zadatak kaže da prazne reči nema.</li></ul>`],
    ],
  };

  // ---------- 3. maske ----------
  const maskOf = (t) => new Set([...t.toLowerCase()]);
  const masks = {
    id: "maske", tab: "3. Maske", name: "Bitmaske redova", file: "row_masks", best: true, technique: ["Bitmask"], title: "Skup slova je jedan broj, a provera jedno „i ne“", height: 370,
    time: "O(L)", space: "O(1)",
    lead: "Svako slovo ima svoj bit, pa je skup slova jedan broj. Reč staje u red ako posle brisanja svih bitova tog reda <b>ne ostane ništa</b>.",
    pro: "Maske se računaju iz istog teksta kao i reči, bez prepisane tabele; petlja po slovima nema grananja", con: "Reč se uvek pročita do kraja, i kad drugo slovo već ne valja",
    why: [["Zašto je izabrano", "Na većini merenih ulaza je najbrže, a redovi su u kodu zapisani kao na tastaturi."], ["Ključ", "Broj ponavljanja i redosled slova nisu važni, i nestanu čim reč postane skup."]],
    frames({ words }) {
      const f = [], done = [], first = tick();
      f.push({ done: [], now: -1, shown: 0, hl: ["set |= 1 << (bytes[i] & 31);"], say: `Kod slova a je 97, a kod A je 65. U binarnom zapisu su to 011<b>00001</b> i 010<b>00001</b>: poslednjih pet bitova je isto, i jednako je mestu u abecedi. Zato ${code("& 31")} daje 1 i za a i za A, a 26 i za z i za Z.` });
      f.push({ done: [], now: -1, shown: 3, hl: ["const TOP: u32 = letters(\"qwertyuiop\");", "const HOME: u32 = letters(\"asdfghjkl\");", "const BOTTOM: u32 = letters(\"zxcvbnm\");"], say: "Maska reda nastaje istom funkcijom: za svako slovo reda se upali njegov bit. Računa je prevodilac, pa u programu stoje tri gotova broja. Svako slovo je upaljeno u tačno jednoj maski." });
      words.forEach((w, i) => {
        const set = maskOf(w), n = set.size;
        f.push({ done: [...done], now: i, word: w, shown: 3, set, hl: ["let set = letters(word);"], say: `${code(w)} ima ${w.length} ${plural(w.length, "slovo", "slova", "slova")}, a ${plural(n, "upaljen je", "upaljena su", "upaljeno je")} ${n} ${plural(n, "bit", "bita", "bitova")}.${n < w.length && first("rep") ? " Slovo koje se ponovi pali već upaljen bit, i ništa se ne menja." : ""}` });
        const left = ROWS.map((r) => [...set].filter((c) => !r.includes(c)).sort()), ok = left.findIndex((l) => !l.length);
        done[i] = ok >= 0;
        f.push({ done: [...done], now: i, word: w, shown: 3, set, left, ok, hl: ["[TOP, HOME, BOTTOM].iter().any(|row| set & !row == 0)"], say: ok >= 0 ? `Kad se obrišu bitovi maske ${CONST[ok]}, ne ostane <b>ništa</b>: sva slova su u ${IN[ok]} redu, i reč ostaje.` : `Posle svake maske nešto preostane: ${left.map((l, k) => `van ${CONST[k]} ${l.length > 1 ? "su" : "je"} ${l.join(", ")}`).join("; ")}. Reč ispada.` });
      });
      const ans = good(words);
      f.push({ done: [...done], now: -1, shown: 3, end: true, answer: ans, hl: ["words.retain(|word| {"], say: summary(ans) });
      return f;
    },
    draw(f, { words }) {
      const line = (key, y, has, look) => ABC.map((a, i) => mark.cell(key + a, TX(i), y, 24.4, 26, has(a) ? "1" : "", { size: 14, state: look(a) }));
      const m = [...wordRow(words, f.done, f.now), ...ABC.map((a, i) => label("a" + a, TX(i) + 12, 72, a, { anchor: "middle" }))];
      if (f.shown) ROWS.forEach((r, k) => m.push(...line("m" + k, 80 + k * 52, (a) => r.includes(a), (a) => (r.includes(a) ? (f.ok === k ? "found" : "seen") : f.left?.[k].includes(a) ? "compare" : "ghost")), label("n" + k, X0, 121 + k * 52, `${CONST[k]}${f.left ? (f.left[k].length ? `: van reda ostaje ${f.left[k].join(", ")}` : ": ne ostaje ništa") : ""}`)));
      else m.push(label("x1", X0, 130, "a = 97 = 011 00001", { size: 18 }), label("x2", X0, 160, "A = 65 = 010 00001", { size: 18 }), label("x3", 330, 145, "& 31 u oba slučaja ostavi 00001, dakle bit 1", { size: 16 }));
      if (f.set) m.push(...line("s", 250, (a) => f.set.has(a), (a) => (f.set.has(a) ? "active" : "ghost")), label("sn", X0, 292, `set: slova reči ${f.word}`));
      m.push(center("d", 344, f.end ? finish(f.answer) : f.left ? (f.ok >= 0 ? `sve je u ${CONST[f.ok]}` : "nijedan red ne pokriva reč") : f.set ? `različitih slova: ${f.set.size}` : f.shown ? "tri maske redova" : "slovo daje broj bita", 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Skup od najviše 26 slova staje u jedan broj od 32 bita: bit je upaljen ako je slovo u skupu. To je ${concept("bitmaska", "bitmaska")}. Provera „da li je jedan skup sadržan u drugom“ je tada jedan izraz, ma koliko slova bilo.</p>`],
      ["Kako se čita set & !row", `
        <p>${code("!row")} ima upaljene bitove za sva slova koja <b>nisu</b> u redu. Presek sa slovima reči su zato slova reči van tog reda. Ako je presek nula, takvih nema, i cela reč je u redu.</p>
        <p>Zamka je provera ${code("set & row != 0")}. Ona znači samo da reč ima <b>bar jedno</b> slovo iz tog reda, a to važi za svaku reč i neki red.</p>`],
      ["Kako se dobijaju maske", `
        <p>Maska se može i prepisati kao gotov broj, ali se iz ${code("0x2b78220")} ne vidi ništa. Ovde je red napisan kao tekst, a ista funkcija koja računa masku reči računa i masku reda. Nema dva mesta koja bi mogla da se raziđu.</p>
        <p>Funkcija je označena sa ${code("const fn")}, pa može da se izvrši pri prevođenju. Vidi ${concept("const", "const")}.</p>`],
      ["Velika i mala slova bez pretvaranja", `
        <p>Raspored u tabeli ASCII je namerno takav da se veliko i malo slovo razlikuju samo u bitu vrednosti 32. ${code("& 31")} briše taj bit i sve iznad njega, pa ostaje redni broj slova od 1 do 26. Radi samo za slova: i ${code("!")} bi dalo 1, kao a. Zadatak garantuje da drugih znakova nema.</p>`],
      ["Složenost", `
        <p>Neka je L ukupan broj slova. <b>Vreme, O(L)</b>: po jedno pomeranje i jedno „ili“ za svako slovo, i najviše tri provere po reči. <b>Memorija, O(1)</b>: jedan broj, a reči ostaju u istom nizu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("const fn")} još ne sme da sadrži petlju ${code("for")}, jer ona ide preko iteratora. Zato je tu ${code("while")} sa brojačem.</li>
        <li>${concept("pomeranje-bitova", "Pomeranje")} za najviše 26 mesta uvek staje u ${code("u32")}.</li>
        <li>U Rustu ${code("&")} ima prednost nad ${code("==")}, pa ${code("set & !row == 0")} znači ono što treba. U jeziku C bi se prvo izračunalo poređenje.</li>
        <li>${concept("retain", "retain")} zadržava reči u istom nizu, a izbačene odmah oslobađa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 500, title: "Keyboard Row", difficulty: "Lako", url: "https://leetcode.com/problems/keyboard-row/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: red tastature se u programima ne proverava; opšti deo, da li je jedan mali skup sadržan u drugom, već pokriva kartica skup-osobina",
      summary: "Izdvoj reči čija su sva slova u istom redu američke tastature.",
      topics: ["Array", "Hash table", "Strings"],
      techniques: ["Bitmask", "Direct addressing", "Hash table"],
      structures: ["Array", "Bitmask", "HashSet", "String"],
      rust: ["Bit shifts", "any and all", "as_bytes", "const", "retain", "to_ascii_lowercase and eq_ignore_ascii_case"],
    },
    input: {
      fields: [{ id: "words", label: "words", size: 34 }],
      presets: [
        { label: "Po jedna iz svakog reda", values: { words: "Alaska, Tower, Hello, mnb" } },
        { label: "LeetCode 1", values: { words: "Hello, Alaska, Dad, Peace" } },
        { label: "LeetCode 2: nijedna", values: { words: "omk" } },
        { label: "LeetCode 3: sve", values: { words: "adsdf, sfd" } },
        { label: "Strano tek na kraju", values: { words: "Propery, flasks, QWERTYa" } },
        { label: "Jedno slovo i ponavljanje", values: { words: "Z, zzzz, zZa" } },
      ],
      parse(v) {
        const words = v.words.replace(/["'[\]]/g, "").split(/[\s,;]+/).filter(Boolean);
        if (!words.length || words.length > MAX_WORDS) throw new Error(`words: za prikaz treba od 1 do ${MAX_WORDS} reči (zadatak dozvoljava do 20).`);
        if (words.some((w) => !/^[A-Za-z]+$/.test(w))) throw new Error("words: dozvoljena su samo slova engleske abecede.");
        if (words.some((w) => w.length > MAX_LEN)) throw new Error(`words: za prikaz reč ima najviše ${MAX_LEN} slova (zadatak dozvoljava do 100).`);
        return { words };
      },
      random(rnd) {
        const pick = (t) => t[Math.floor(rnd() * t.length)];
        return { words: range(1 + Math.floor(rnd() * MAX_WORDS)).map(() => {
          const home = pick(ROWS), stray = rnd() < 0.5;
          return range(1 + Math.floor(rnd() * MAX_LEN)).map(() => { const c = pick(stray && rnd() < 0.3 ? pick(ROWS) : home); return rnd() < 0.3 ? c.toUpperCase() : c; }).join("");
        }) };
      },
      /** Nezavisno od scena: redove opisuju regularni izrazi. */
      valid: ({ words }, got) => String(got) === String(words.filter((w) => /^([qwertyuiop]+|[asdfghjkl]+|[zxcvbnm]+)$/i.test(w))),
    },
    scenes: [task, sets, table, masks],
    compare: {
      nLabel: "slova u reči",
      layouts: [["any", "slučajna slova"], ["good", "sve reči su dobre"], ["last", "strano tek na kraju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vreme je za poziv sa 20 reči, najviše koliko zadatak dozvoljava, i svaki poziv dobija druge reči. Oslobađanje reči koje ispadnu ulazi u vreme, a oslobađanje rezultata ne. Kad je strano slovo na kraju, sva pre njega su iz istog reda.",
      verdictTitle: "Izabrano: bitmaske redova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { row_sets: "skupovi", row_table: "tabela" }, where = { any: "slučajna slova", good: "dobre reči", last: "strano na kraju" }, N = 100;
        const g = at("good", N), a = at("any", N), l = at("last", N), ten = at("good", 10);
        const loses = Object.keys(where).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.row_masks * 0.9).map((q) => `${names[q]}, ${where[k]}, ${r.n} slova: ${t(r[q])} prema ${t(r.row_masks)}`)));
        return `<p>Sva tri rešenja su O(L). Za 20 dobrih reči od po ${N} slova maske trebaju ${t(g.row_masks)}, a za reči od po 10 slova ${t(ten.row_masks)}.</p>
        <ul><li><b>Zašto ne skupovi:</b> za ${N} slova traju ${t(g.row_sets)} kad su reči dobre, ${x(g.row_sets, g.row_masks)} puta duže. Za 10 slova je odnos ${x(ten.row_sets, ten.row_masks)}.</li>
        <li><b>Zašto ne tabela:</b> kad se reč mora pročitati cela, za ${N} slova traje ${t(g.row_table)} za dobre reči i ${t(l.row_table)} kad je strano slovo na kraju, dakle ${x(g.row_table, g.row_masks)} i ${x(l.row_table, l.row_masks)} puta duže.</li>
        <li><b>Koliko vredi rano stajanje:</b> kod slučajnih reči od ${N} slova tabela traje ${t(a.row_table)}, a maske ${t(a.row_masks)}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "od rešenja sa stranice ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Tri zapisa iste činjenice", `
          <table><thead><tr><th>rešenje</th><th>kako je zapisan red</th><th>pitanje za reč</th><th>kad staje</th></tr></thead><tbody>
          <tr><td>skupovi</td><td>tri skupa slova</td><td>postoji li skup koji ima sva slova</td><td>na prvom slovu van skupa</td></tr>
          <tr><td>tabela</td><td>broj reda uz svako slovo</td><td>imaju li sva isti broj kao prvo</td><td>na prvom stranom slovu</td></tr>
          <tr><td>maske</td><td>tri broja po 26 bitova</td><td>ostaje li nešto van reda</td><td>tek na kraju reči</td></tr></tbody></table>`],
        ["Kada je tabela bolja", `
          <p>Kad su reči dugačke, a većina ne valja već na početku. Tada je bolje stati odmah nego čitati do kraja. Uz to, tabela radi i kad grupa ima mnogo, jer broj grupe zameni tri posebne provere jednom.</p>`],
        ["Isto pitanje na drugim mestima", `
          <p>Da li je jedan mali skup sadržan u drugom pita se često: ima li korisnik sva prava koja stranica traži, sadrži li tekst samo dozvoljene znakove. U zadatku ${problem("0318", "maximum_product_of_word_lengths", "svi_parovi", "Maximum Product of Word Lengths")} se iste maske slova koriste za drugo pitanje, da li dve reči <b>nemaju</b> zajedničko slovo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Regularni izraz</b>, ${code("^([qwertyuiop]+|[asdfghjkl]+|[zxcvbnm]+)$")} bez razlike velikih i malih slova. Najkraći zapis, i njime stranica proverava animaciju. Rust ga nema u standardnoj biblioteci, a LeetCode zadatak je mali.</li>
          <li><b>Maska uz rano stajanje.</b> Prvo slovo izabere masku, pa se proverava slovo po slovo. To je tabela zapisana u tri broja; izmerena je kao dodatni oblik.</li>
          <li><b>Tabela bez ranog stajanja.</b> Svako slovo da bit svog reda, bitovi se skupe, i na kraju sme da bude upaljen samo jedan. Tri provere na kraju postanu jedna, a po slovu ide jedno čitanje iz tabele. I ona je izmerena kao dodatni oblik: za dobre reči do 10 slova je bila brža od maski, a za 100 slova sporija.</li></ul>`],
      ],
    },
  });
})();
