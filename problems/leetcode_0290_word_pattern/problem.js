// Word Pattern: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const iso = (scene, t) => `<a href="../leetcode_0205_isomorphic_strings/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const lettersText = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`, wordsText = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const MAX_N = 6;

  // ---------- račun ----------
  const unique = (a) => [...new Set(a)];
  /** Nezavisno od scena: na svaka dva mesta i slova i reči kažu isto, „isto“ ili „različito“. */
  const follows = ({ letters, words }) => letters.length === words.length && range(0, letters.length).every((j) => range(0, j).every((i) => (letters[i] === letters[j]) === (words[i] === words[j])));

  // ---------- crtanje ----------
  const CW = 96, H = 36, X = (i) => 100 + i * 108, mid = (i) => X(i) + CW / 2, L = 48;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const name = (key, y, t) => mark.text("n" + key, 14, y + H / 2 + 5, t, { cls: "label", size: 14 });
  const top = ({ letters, words }, look, y = 40) => [name("p", y, "pattern"), ...letters.map((c, i) => mark.cell("p" + i, mid(i) - L / 2, y, L, H, c, { size: 18, state: look(i) })),
    name("s", y + 46, "s"), ...words.map((w, i) => mark.cell("w" + i, X(i), y + 46, CW, H, w, { size: 16, state: look(i) }))];
  /** Tabela: ključ iznad, sadržaj u polju. */
  const table = (key, title, y, keys, get, look = () => "idle") => [name(key, y, title), ...keys.flatMap((k, j) => { const v = get(k), s = look(k); return [mark.text(key + "k" + j, mid(j), y - 8, k, { anchor: "middle", cls: s === "idle" ? "label" : "strong", size: 15 }), mark.cell(key + j, X(j), y, CW, H, v ?? "", { size: 16, state: v == null && s === "idle" ? "ghost" : s })]; })];
  const verdict = (ok) => `odgovor: ${ok}`;
  const lookTop = (f) => (i) => (f.done && f.answer ? "found" : i === f.at ? (f.bad ? "compare" : f.fresh ? "found" : "active") : f.at != null && i < f.at ? "dim" : "idle");
  /** Zajednički početak za dva rešenja koja prvo porede dužine. Vraća true kad je odgovor već poznat. */
  function lengths(f, { letters, words }, o) {
    const n = letters.length, m = words.length;
    f.push({ ...o, at: null, t: `${lettersText(n)}, ${wordsText(m)}`, hl: ["let words: Vec<&str> = s.split(' ').collect();"], say: `Tekst se iseče na razmacima, i dobije se ${wordsText(m)}. Reči se ne kopiraju: svaka je pogled na deo teksta.` });
    if (n === m) return false;
    f.push({ ...o, at: Math.min(n, m), bad: true, done: true, answer: false, t: verdict(false), hl: ["if words.len() != pattern.len() {"], say: `Obrazac ima ${lettersText(n)}, a tekst ${wordsText(m)}. ${n > m ? "Neko slovo ostaje bez reči" : "Neka reč ostaje bez slova"}, pa je odgovor <b>false</b>. Bez ove provere bi ${code("zip")} stao kod kraćeg i višak se ne bi ni video.` });
    return true;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan na jedan, u oba smera", height: 270, fromLeft: true,
    lead: `Dat je obrazac od slova i tekst od reči. Da li tekst <b>prati</b> obrazac: isto slovo uvek znači istu reč, a dva različita slova nikad istu?`,
    frames(e) {
      const { letters, words } = e, f = [], n = letters.length, m = words.length, ok = follows(e);
      f.push({ t: "slovo iznad, reč ispod", say: `Obrazac ${code(letters.join(""))} i tekst ${code(words.join(" "))}. Prvo slovo ide uz prvu reč, drugo uz drugu, i tako redom.` });
      if (n !== m) f.push({ t: `${lettersText(n)}, ${wordsText(m)}`, extra: Math.min(n, m), say: `Prvo se gledaju dužine. Slova ima ${n}, a reči ${m}, pa ${n > m ? "neko slovo nema svoju reč" : "neka reč nema svoje slovo"}. To se lako zaboravi, jer se ostatak uredno upari.` });
      else {
        const ul = unique(letters), uw = unique(words), to = (c) => unique(words.filter((_, i) => letters[i] === c)), from = (w) => unique(letters.filter((_, i) => words[i] === w)), out = ul.filter((c) => to(c).length > 1), into = uw.filter((w) => from(w).length > 1);
        f.push({ t: `${lettersText(n)}, ${wordsText(m)}: isto`, say: `Prvo dužine: slova i reči ima jednako, po ${n}. Kad ih ne bi bilo jednako, neko bi ostao bez para, i odgovor bi odmah bio ne.` });
        f.push({ t: "od slova ka rečima", map: true, out, say: out.length ? `Svako slovo je nacrtano jednom. Iz ${code(out[0])} kreću strelice ka ${to(out[0]).map(code).join(", ")}. Jedno slovo bi značilo više reči, i to je već dovoljno za ne.` : "Svako slovo je nacrtano jednom, a strelica kaže koju reč znači. Iz svakog kreće tačno jedna strelica. Mapa od slova ka reči vidi samo ovo, i rekla bi da je sve u redu." });
        f.push({ t: "od reči ka slovima", map: true, into, say: into.length ? `Zamka: u ${code(into[0])} stižu strelice iz ${from(into[0]).map(code).join(", ")}. Dva slova znače istu reč, a to nije dozvoljeno. Da bi se to videlo, mora da se pita i u drugom smeru.` : `I u svaku reč stiže tačno jedna strelica.${out.length ? " Greška je bila samo u prvom smeru." : " Veza je jedan na jedan."}` });
      }
      f.push({ t: verdict(ok), done: true, answer: ok, say: `Odgovor je <b>${ok}</b>.${ok ? "" : " Dovoljno je da jedno pravilo ne važi."}` });
      return f;
    },
    draw(f, e) {
      const { letters, words } = e;
      if (!f.map) return [counter(f.t), ...top(e, (i) => (f.extra != null ? (i >= f.extra ? "compare" : "seen") : f.done ? (f.answer ? "found" : "compare") : "idle"), 80)];
      const ul = unique(letters), uw = unique(words), pairs = range(0, letters.length).filter((i) => range(0, i).every((j) => letters[j] !== letters[i] || words[j] !== words[i]));
      const hot = (i) => (f.out?.includes(letters[i]) || f.into?.includes(words[i]) ? "compare" : "seen");
      return [counter(f.t), name("p", 60, "slova"), ...ul.map((c, j) => mark.cell("ul" + j, mid(j) - L / 2, 60, L, H, c, { size: 18, state: f.out ? (f.out.includes(c) ? "compare" : "active") : "idle" })),
        name("s", 200, "reči"), ...uw.map((w, j) => mark.cell("uw" + j, X(j), 200, CW, H, w, { size: 16, state: f.into ? (f.into.includes(w) ? "compare" : "active") : "idle" })),
        ...pairs.map((i) => mark.link("a" + i, mid(ul.indexOf(letters[i])), 98, mid(uw.indexOf(words[i])), 196, { arrow: true, state: hot(i) }))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>pattern = "abba", s = "dog cat cat dog"   ->  true
pattern = "abba", s = "dog cat cat fish"  ->  false
pattern = "aaaa", s = "dog cat cat dog"   ->  false</pre>`],
      ["Isti zadatak kao 205", `
        <p>${iso("", "Isomorphic Strings")} pita isto za dve reči: može li se jedna dobiti od druge zamenom slova. Ovde su sa jedne strane slova, a sa druge cele reči. Pravila su ista dva, i dokazi odande važe bez izmene. Ova stranica se zato bavi onim što je novo: kako se uparuju reči, i šta to menja u izboru.</p>`],
      ["Zašto jedna mapa nije dovoljna", `
        <p>Traži se ${concept("bijekcija", "bijekcija")}. Mapa od slova ka reči odgovara samo na pitanje „šta znači ovo slovo“. Za ${code("abba")} i ${code("dog dog dog dog")} svako slovo uvek znači isto, pa mapa ne vidi grešku. Pitanje „da li je ova reč već nečija“ ide u suprotnom smeru.</p>`],
      ["Šta je novo prema zadatku 205", `
        <ul><li><b>Dužine mogu da se razlikuju.</b> Tamo su reči uvek jednako duge, a ovde broj reči ne mora da bude jednak broju slova.</li>
        <li><b>Reč nije bajt.</b> Ne može da bude indeks u tabeli od 256 mesta, pa drugi smer traži ili heš, ili nešto treće.</li>
        <li><b>Poređenje košta.</b> Dve reči se porede slovo po slovo.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Obrazac ima od 1 do 300 malih slova, a tekst od 1 do 3000 znakova.</li>
        <li>U tekstu su mala slova i razmaci; između dve reči je tačno jedan razmak, a na početku i kraju ga nema.</li></ul>`],
    ],
  };

  // ---------- 1. dve mape ----------
  const maps = {
    id: "dve_mape", tab: "1. Dve mape", name: "Dve mape", file: "two_maps", technique: ["Hash table"], title: "Svaki smer ima svoju mapu", height: 320, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Jedna mapa pamti koju reč znači slovo, a druga čije je koja reč. Na svakom mestu se obe pitaju. n je dužina teksta.",
    pro: "Oba pravila su vidljiva u kodu; radi za bilo koje ključeve, ne samo za slova", con: "Na svakom mestu se računaju dva heša, i kad je par odavno poznat",
    why: [["Prednost", "Za prave podatke, gde ni leva strana nije mala, ovo je pravi oblik."], ["Mana", "Za 26 slova je to više posla nego što treba."]],
    frames(e) {
      const { letters, words } = e, f = [], A = new Map(), B = new Map(), one = "if *word_of.entry(letter).or_insert(word) != word {", two = "if *letter_of.entry(word).or_insert(letter) != letter {";
      const snap = (o) => f.push({ A: [...A], B: [...B], ...o });
      if (lengths(f, e, { A: [], B: [] })) return f;
      let told = false;
      for (const i of range(0, letters.length)) {
        const c = letters[i], w = words[i], known = A.get(c), owner = B.get(w);
        if (known == null) A.set(c, w);
        if (known != null && known !== w) { snap({ at: i, side: "A", bad: true, done: true, answer: false, t: verdict(false), hl: [one], say: `${code(c)} već znači ${code(known)}, a ovde stoji ${code(w)}. Jedno slovo ne sme da znači dve reči, pa je odgovor <b>false</b>.` }); return f; }
        snap({ at: i, side: "A", fresh: known == null, t: `mesto ${i}: slovo → reč`, hl: [one], say: known == null ? `${code(c)} je novo, pa se upisuje da znači ${code(w)}.${i ? "" : ` ${code("or_insert")} vrati ono što posle toga stoji u mapi, pa za nov ključ poređenje uvek prođe.`}` : `${code(c)} znači ${code(w)}, kao i ranije.` });
        if (owner == null) B.set(w, c);
        if (owner != null && owner !== c) { snap({ at: i, side: "B", bad: true, done: true, answer: false, t: verdict(false), hl: [two], say: `Prva mapa nema primedbu, ali druga ima: ${code(w)} već pripada slovu ${code(owner)}, a ne ${code(c)}. Odgovor je <b>false</b>, i bez druge mape bi bio pogrešan.` }); return f; }
        snap({ at: i, side: "B", fresh: owner == null, t: `mesto ${i}: reč → slovo`, hl: [two], say: owner == null ? `Isto u drugom smeru: ${code(w)} od sada pripada slovu ${code(c)}.` : `${code(w)} pripada slovu ${code(c)}. Slaže se.${told ? "" : " Par je bio poznat, a ipak su obe mape morale da ga potraže."}` });
        told ||= owner != null;
      }
      snap({ done: true, answer: true, t: verdict(true), hl: ["for (letter, word) in pattern.bytes().zip(words) {"], say: "Nijedno mesto nije pokvarilo nijednu mapu. Odgovor je <b>true</b>." });
      return f;
    },
    draw(f, e) {
      const A = new Map(f.A), B = new Map(f.B), hot = f.bad ? "compare" : f.fresh ? "found" : "active";
      return [counter(f.t), ...top(e, lookTop(f)), ...table("A", "word_of", 172, unique(e.letters), (c) => A.get(c), (c) => (f.side === "A" && c === e.letters[f.at] ? hot : "idle")),
        ...table("B", "letter_of", 262, unique(e.words), (w) => B.get(w), (w) => (f.side === "B" && w === e.words[f.at] ? hot : "idle"))];
    },
    article: [
      ["Ideja", `<p>Dva pravila, dve mape. Prva čuva prvo pravilo, druga drugo. Ko napiše samo prvu, ima program koji prolazi većinu primera i pogreši na ${code("abba")} i ${code("dog dog dog dog")}.</p>`],
      ["Zašto je tačno", `<p>Posle svakog mesta važi: zapisani parovi su jedan na jedan, i sva pregledana mesta ih poštuju. Novo mesto ili ponavlja poznat par, ili dodaje par čije su obe strane slobodne, ili pokaže sukob. U poslednjem slučaju isto slovo ili ista reč mora da bude u dva para, pa odgovor ne može da bude da.</p>`],
      ["Dužine", `<p>${concept("zip", "zip")} staje čim jedna strana ostane bez članova. Za ${code("aba")} i ${code("pas mis pas mis")} bi uporedio tri para i rekao da je sve u redu. Zato se broj reči proverava pre petlje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku, gde je n dužina teksta: svako slovo teksta se pročita nekoliko puta, pri sečenju, hešu i poređenju. <b>Memorija, O(n)</b>: spisak reči i dve mape. U prvoj je najviše 26 slova, a u drugoj isto toliko reči, jer se inače ranije stane.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "<code>entry</code>")} jednim traženjem i upiše par i vrati ono što stoji u mapi. Provera „postoji li ključ“ pa zatim ${code("insert")} bi ključ tražila dvaput.</li>
        <li>Ključ druge mape je ${code("&str")}, isečak teksta ${code("s")}. Mapa zato ne sme da nadživi tekst, a to ovde važi samo po sebi.</li></ul>`],
    ],
  };

  // ---------- 2. poslednje mesto ----------
  const last = {
    id: "poslednje", tab: "2. Poslednje mesto", name: "Poslednje mesto", file: "last_place", technique: ["Hash table"], title: "Jesu li slovo i reč poslednji put viđeni zajedno?", height: 320, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Umesto značenja, pamti se gde je šta poslednji put bilo. Slovo i reč na istom mestu moraju da imaju isti zapis: oba nova, ili oba poslednji put na istom mestu.",
    pro: "Jedno poređenje hvata oba smera, pa se drugi ne može zaboraviti", con: "I dalje dva heša po mestu, i još dva upisa",
    why: [["Prednost", "Najkraće rešenje sa mapama: cela provera je jedan uslov."], ["Mana", "Na pitanje „šta znači slovo a“ ne ume da odgovori."]],
    frames(e) {
      const { letters, words } = e, f = [], A = new Map(), B = new Map(), CMP = "if before != word_at.insert(word, i) {";
      const snap = (o) => f.push({ A: [...A], B: [...B], ...o });
      if (lengths(f, e, { A: [], B: [] })) return f;
      let told = false;
      for (const i of range(0, letters.length)) {
        const c = letters[i], w = words[i], x = A.get(c), y = B.get(w), was = (v) => (v == null ? "još nije viđeno" : `poslednji put na mestu ${v}`);
        if (x !== y) { snap({ at: i, bad: true, done: true, answer: false, t: verdict(false), hl: [CMP], say: `Slovo ${code(c)}: ${was(x)}. Reč ${code(w)}: ${was(y).replace("viđeno", "viđena")}. Nisu bili zajedno, pa je odgovor <b>false</b>.${x == null ? " Baš ovaj smer jedna mapa ne vidi." : ""}` }); return f; }
        snap({ at: i, t: `mesto ${i}: uporedi stare zapise`, hl: [CMP], say: x == null ? `Slovo ${code(c)} i reč ${code(w)} su oboje novi. Dva puta „nema“ je isto, pa nov par nije poseban slučaj.` : `I ${code(c)} i ${code(w)} su poslednji put bili na mestu ${x}, dakle zajedno.${told ? "" : " Tada su već bili par."}` });
        told ||= x != null;
        A.set(c, i); B.set(w, i);
        snap({ at: i, fresh: true, t: `mesto ${i}: upiši novo mesto`, hl: ["let before = letter_at.insert(letter, i);"], say: i === 0 ? `${code("insert")} je uz čitanje i upisao: oba sada pokazuju na mesto 0. U Rustu je to jedan poziv, a ovde su dva kadra da bi se staro i novo videlo.` : `Oba zapisa postaju ${i}.` });
      }
      snap({ done: true, answer: true, t: verdict(true), hl: ["for (i, (letter, word)) in pattern.bytes().zip(words).enumerate() {"], say: "Zapisi su se slagali na svakom mestu. Odgovor je <b>true</b>." });
      return f;
    },
    draw(f, e) {
      const A = new Map(f.A), B = new Map(f.B), hot = f.bad ? "compare" : f.fresh ? "found" : "active";
      return [counter(f.t), ...top(e, lookTop(f)), ...table("A", "letter_at", 172, unique(e.letters), (c) => A.get(c), (c) => (f.at != null && c === e.letters[f.at] ? hot : "idle")),
        ...table("B", "word_at", 262, unique(e.words), (w) => B.get(w), (w) => (f.at != null && w === e.words[f.at] ? hot : "idle"))];
    },
    article: [
      ["Ideja", `<p>Isto kao ${iso("poslednje", "treće rešenje zadatka 205")}: ko se ponavlja na isti način, na svakom mestu ima isto prethodno pojavljivanje. Razlika je samo u tome što reč ne može da bude indeks, pa umesto dve tabele idu dve ${concept("hashmap", "mape")}.</p>`],
      ["Zašto je tačno", `<p>Ako su oba zapisa jednaka broju p, slovo i reč su na mestu p stajali zajedno, pa je par poznat. Ako su oba prazna, par je potpuno nov. Ako se razlikuju, jedno od njih je na nekom mestu stajalo sa nečim drugim, i veza nije jedan na jedan.</p>`],
      ["Zašto nema posebne nule", `<p>U zadatku 205 su se mesta brojala od jedan, da bi nula značila „nije viđeno“. ${code("insert")} vraća ${code("Option")}, pa je prazno mesto posebna vrednost i brojanje može da krene od nule.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku, <b>memorija, O(n)</b>, kao kod dve mape. Merenje ta dva rešenja drži blizu jedno drugom, jer su im heševi i traženja isti.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("insert")} vraća staru vrednost. Kad se ona ne pogleda, prepisivanje prođe neprimećeno; ovde je baš ona odgovor.</li>
        <li>Prvi ${code("insert")} mora u posebnu promenljivu samo zbog čitljivosti. Oba bi smela da stoje u istom uslovu.</li>
        <li>Vrednosti su istog tipa, ${code("usize")}, pa mogu da se porede iako su ključevi jednom bajt, a drugi put tekst.</li></ul>`],
    ],
  };

  // ---------- 3. tabela slova ----------
  const letterTable = {
    id: "tabela", tab: "3. Tabela od 26 reči", name: "Tabela od 26 reči", file: "letter_table", best: true, technique: ["Direct addressing"], title: "Drugi smer se traži samo za novo slovo", height: 270, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Slovo je indeks u tabelu značenja. Poznato slovo traži samo jedno poređenje reči. Tek kad slovo prvi put dobija značenje, pregleda se tabela: da li tu reč već ima neko drugi.",
    pro: "Nijedan heš i nijedno zauzimanje memorije; reči se čitaju jedna po jedna", con: "Pregled tabele vredi samo zato što je azbuka mala",
    why: [["Zašto je izabrano", "Ista složenost kao kod mapa, a najbrže u svakom merenju."], ["Zamka", `Bez reda sa ${code("contains")} je ovo jedna mapa, i greši na ${code("abba")} i ${code("dog dog dog dog")}.`]],
    frames(e) {
      const { letters, words } = e, f = [], A = new Map(), n = letters.length, m = words.length, NEXT = "let Some(word) = words.next() else {", HAS = "if meaning.contains(&Some(word)) {";
      const snap = (o) => f.push({ A: [...A], ...o });
      snap({ t: "tabela je prazna", hl: ["let mut meaning: [Option<&str>; 26] = [None; 26];"], say: "Tabela ima mesto za svako od 26 slova, a nacrtana su samo ona iz obrasca. Tekst se ne seče unapred: reč se uzima tek kad zatreba." });
      let told = false, scanned = false;
      for (const i of range(0, n)) {
        const c = letters[i], w = words[i], known = A.get(c);
        if (w == null) { snap({ at: i, bad: true, done: true, answer: false, t: verdict(false), hl: [NEXT], say: `Za slovo ${code(c)} nema više nijedne reči. Slova ima ${n}, a reči ${m}, pa je odgovor <b>false</b>.` }); return f; }
        if (known === w) { snap({ at: i, t: `mesto ${i}: poznato slovo`, hl: ["Some(known) if known == word => {}"], say: `${code(c)} znači ${code(w)}, i to je ta reč.${told ? "" : " Jedno poređenje, i gotovo. Drugi smer se ne pita, jer je proveren kad je par nastao."}` }); told = true; continue; }
        if (known != null) { snap({ at: i, bad: true, done: true, answer: false, t: verdict(false), hl: ["Some(_) => return false,"], say: `${code(c)} već znači ${code(known)}, a ovde stoji ${code(w)}. Odgovor je <b>false</b>.` }); return f; }
        const owner = [...A].find(([, v]) => v === w)?.[0];
        if (owner) { snap({ at: i, bad: true, owner, done: true, answer: false, t: verdict(false), hl: [HAS], say: `${code(c)} je novo i nema značenje, ali ${code(w)} već stoji kod slova ${code(owner)}. Dva slova ne smeju da znače istu reč, pa je odgovor <b>false</b>.` }); return f; }
        if (A.size) { snap({ at: i, scan: true, t: `mesto ${i}: da li je reč zauzeta?`, hl: [HAS], say: scanned ? `${code(c)} je novo. ${code(w)} se poredi sa svim upisanim rečima, i nema je.` : `${code(c)} je novo slovo. Pre upisa se pregleda cela tabela: da li ${code(w)} već pripada nekom drugom. To se za jedno slovo desi samo jednom, dakle najviše 26 puta.` }); scanned = true; }
        A.set(c, w);
        snap({ at: i, fresh: true, t: `mesto ${i}: nov par`, hl: ["meaning[place] = Some(word);"], say: A.size === 1 ? `${code(c)} je prvo slovo, a tabela prazna, pa reč ne može da bude zauzeta. Upisuje se ${code(w)}.` : `Reč je slobodna, pa ${code(c)} od sada znači ${code(w)}.` });
      }
      const ok = n === m;
      snap({ at: ok ? null : n, bad: !ok, done: true, answer: ok, t: verdict(ok), hl: ["words.next().is_none()"], say: ok ? "Slova su potrošena, i reči su potrošene. Odgovor je <b>true</b>." : `Slova su potrošena, a ostala je reč ${code(words[n])}. Reč bez slova znači <b>false</b>.` });
      return f;
    },
    draw(f, e) {
      const A = new Map(f.A), c = e.letters[f.at];
      return [counter(f.t), ...top(e, lookTop(f)), ...table("A", "meaning", 186, unique(e.letters), (k) => A.get(k), (k) => (k === f.owner ? "compare" : f.scan && A.has(k) ? "compare" : k === c ? (f.bad && !f.owner ? "compare" : f.fresh ? "found" : "active") : "idle"))];
    },
    article: [
      ["Ideja", `<p>Dve strane nisu iste. Reči može da bude bilo kakvih, ali slova ima samo 26. Slovo je zato ${concept("direktno-adresiranje", "indeks u tabelu")}, bez heša.</p>
        <p>Ostaje drugi smer. Umesto druge mape, reč se potraži među najviše 25 upisanih. To bi bilo skupo na svakom mestu, ali je potrebno samo kad se pojavi <b>novo slovo</b>, a takvih mesta je najviše 26 u celom tekstu.</p>`],
      ["Zašto se poznat par ne proverava", `<p>Ako tabela kaže da slovo a znači reč w, taj par je upisan ranije, i tada je provereno da w nije ničija. Posle toga nijedno drugo slovo nije moglo da je dobije, jer bi ga zaustavio isti pregled. Isti razlog ima i ${iso("zamene", "izabrano rešenje zadatka 205")}, samo što tamo za zauzeta slova postoji mala tabela.</p>`],
      ["Dužine bez brojanja", `<p>Reči se uzimaju jedna po jedna. Ako ponestane reči, vraća se ne iz petlje. Ako ponestane slova, na kraju se pita da li postoji još neka reč. Oba uslova moraju da postoje: prvi hvata ${code("abab")} i tri reči, drugi ${code("aba")} i četiri.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, gde je n dužina teksta. Pregledi tabele zajedno porede najviše 1 + 2 + … + 25 = 325 parova reči, a to ne zavisi od dužine teksta. Poređenje dve reči staje na prvoj razlici, a reči različite dužine se i ne čitaju.</p>
        <p><b>Memorija, O(1)</b>: 26 mesta po 16 bajtova, 416 bajtova na stack-u, bez ijednog zauzimanja na heap-u.</p>`],
      ["Kada ovo ne važi", `<p>Kad ključeva nema 26, nego hiljade, pregled za svaki nov ključ postaje kvadratan. Hiljadu različitih ključeva znači oko pola miliona poređenja samo za preglede. Tada su dve mape pravi izbor. Gde je tačno granica, ovde nije mereno.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Option<&str>")} zauzima isto koliko i ${code("&str")}, 16 bajtova: pokazivač nikad nije nula, pa nula znači ${code("None")}.</li>
        <li>${concept("let-else", "<code>let … else</code>")} uzme sledeću reč ili izađe iz funkcije, bez dodatnog uvlačenja koda.</li>
        <li>${concept("match-sa-uslovom", "Uslov u grani")} ${code("Some(known) if known == word")} odvaja poznat par od sukoba.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 290, title: "Word Pattern", difficulty: "Lako", url: "https://leetcode.com/problems/word-pattern/",
    meta: {
      date: "2026-12-22",
      card: "uparivanje-po-kljucu",
      summary: "Proveri da li tekst prati obrazac: slova i reči su vezani jedan na jedan.",
      topics: ["Bijection", "Hash table", "Strings"],
      techniques: ["Direct addressing", "Hash table"],
      structures: ["Array", "HashMap", "String"],
      rust: ["entry", "let else", "match guards", "split", "zip"],
    },
    input: {
      fields: [{ id: "p", label: "pattern", size: 8 }, { id: "s", label: "s", size: 34 }],
      presets: [
        { label: "Greška samo u drugom smeru", values: { p: "abbac", s: "pas mis mis pas mis" } },
        { label: "LeetCode 1", values: { p: "abba", s: "dog cat cat dog" } },
        { label: "LeetCode 2", values: { p: "abba", s: "dog cat cat fish" } },
        { label: "LeetCode 3", values: { p: "aaaa", s: "dog cat cat dog" } },
        { label: "Četiri puta ista reč", values: { p: "abba", s: "dog dog dog dog" } },
        { label: "Reč viška", values: { p: "aba", s: "pas mis pas mis" } },
        { label: "Slovo viška", values: { p: "abab", s: "pas mis pas" } },
        { label: "Reč kao slovo", values: { p: "abc", s: "b c a" } },
      ],
      parse(q) {
        const p = q.p.trim(), s = q.s.trim().split(/\s+/).filter(Boolean);
        if (!/^[a-z]+$/.test(p)) throw new Error("pattern: bar jedno slovo, samo od a do z.");
        if (p.length > MAX_N) throw new Error(`pattern: za prikaz najviše ${MAX_N} slova.`);
        if (!s.length || s.some((w) => !/^[a-z]+$/.test(w))) throw new Error("s: reči od slova a do z, razdvojene razmakom.");
        if (s.length > MAX_N || s.some((w) => w.length > 8)) throw new Error(`s: za prikaz najviše ${MAX_N} reči, svaka do 8 slova.`);
        return { letters: [...p], words: s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), k = 1 + Math.floor(rnd() * 4), pool = ["pas", "mis", "luk", "a", "sir"], pick = () => Math.floor(rnd() * k), shift = Math.floor(rnd() * 5);
        const base = range(0, n).map(pick), other = [...base];
        if (rnd() < 0.5) other[Math.floor(rnd() * n)] = pick();
        if (rnd() < 0.15 && n < MAX_N) other.push(pick()); else if (rnd() < 0.15 && n > 1) other.pop();
        return { letters: base.map((x) => "abcd"[x]), words: other.map((x) => pool[(x + shift) % 5]) };
      },
      /** Parova ima tačno koliko i različitih slova, i koliko i različitih reči. */
      valid({ letters, words }, ans) {
        const pairs = new Set(letters.map((c, i) => `${c} ${words[i]}`)).size;
        return ans === (letters.length === words.length && pairs === new Set(letters).size && pairs === new Set(words).size);
      },
    },
    scenes: [task, maps, last, letterTable],
    compare: {
      nLabel: "broj slova u obrascu", race: [10, 30, 100, 300],
      layouts: [["letters", "slučajna slova"], ["few", "samo tri slova"], ["alike", "slične reči"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tekst uvek prati obrazac, pa nijedno rešenje ne staje ranije. „Slučajna slova“: reči od 1 do 9 slova. „Slične reči“: prvih 26 slova su sva različita, a sve reči imaju devet slova i razlikuju se samo u poslednjem; to je najgore za pregled tabele. Oslobađanje dva teksta ulazi u merenje.",
      verdictTitle: "Izabrano: tabela od 26 reči",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => `${num(Math.round(v / 100) / 10)} µs`;
        const a = at("letters", 300), w = at("alike", 26), kinds = { letters: "slučajna slova", few: "tri slova", alike: "slične reči" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.letter_table > Math.min(r.two_maps, r.last_place) * 1.03).map((r) => `${kinds[l]}, n = ${r.n}`));
        return `<p>Ista složenost kao kod mapa, bez heša i bez zauzimanja memorije. Za najduži obrazac, 300 slova, traje ${us(a.letter_table)}.</p>
        <ul><li><b>Zašto ne dve mape:</b> za isti ulaz ${us(a.two_maps)}, dakle ${x(a.two_maps, a.letter_table)} puta duže. Svako mesto računa dva heša, i za poznat par.</li>
        <li><b>Zašto ne poslednje mesto:</b> isti heševi, pa i slično vreme, ${us(a.last_place)}. Kod je kraći, ali ne i brži.</li>
        <li><b>Najteži ulaz za izabrano:</b> 26 različitih slova i reči koje se razlikuju samo na kraju. Tada je svako mesto novo slovo i traži pregled tabele: ${us(w.letter_table)}, prema ${us(Math.min(w.two_maps, w.last_place))} za bolje od dva rešenja sa mapama.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu. Gubilo bi kad bi ključeva bilo mnogo više od 26, a to zadatak ne dozvoljava."}</li></ul>`;
      },
      article: [
        ["Kako koje rešenje vidi drugi smer", `
          <table><thead><tr><th>rešenje</th><th>šta hvata dva slova sa istom rečju</th><th>koliko često</th></tr></thead><tbody>
          <tr><td>dve mape</td><td>mapa od reči ka slovu</td><td>na svakom mestu</td></tr>
          <tr><td>poslednje mesto</td><td>„novo slovo“ i „stara reč“ nisu isti zapis</td><td>na svakom mestu</td></tr>
          <tr><td>tabela od 26 reči</td><td>pregled upisanih reči</td><td>samo za novo slovo</td></tr></tbody></table>`],
        ["Kad reč zameni slovo", `
          <p>U zadatku 205 su obe strane bajtovi, i dve tabele rešavaju sve. Ovde je samo jedna strana mala. Najbrže rešenje koristi baš tu nejednakost: mala strana je indeks, a velika se samo poredi.</p>
          <p>Isto važi i u programima: pre dve heš mape vredi pogledati koliko jedna strana može da ima različitih vrednosti. Status, dan u nedelji ili valuta su indeks, a ne ključ.</p>`],
        ["Ista provera nad podacima", `
          <p>Kolone „šifra“ i „naziv“ u uvezenoj tabeli treba da budu vezane jedan na jedan. Ako jedna šifra ima dva naziva, to se odmah vidi. Ako dva naziva dele istu šifru, provera u jednom smeru ćuti, a dva proizvoda se posle spoje u jedan. Tada treba prijaviti sve sukobe, pa idu dve mape i spisak grešaka, a ne odgovor da ili ne. To je opisano na stranici ${concept("bijekcija", "Bijekcija")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svaki par mesta</b> i <b>kanonski oblik.</b> Rade isto kao u ${iso("svaki_par", "zadatku 205")}, i ovde ne pokazuju ništa novo. Prvi služi u testovima kao uzor.</li>
          <li><b>Jedna mapa i skup zauzetih reči.</b> Između dve mape i izabranog: heš za reč se računa samo za novo slovo. Dobar je kad ključeva ima mnogo.</li>
          <li><b>Traženje kroz vrednosti mape,</b> ${code("values().any(…)")}. Ista zamisao kao izabrano rešenje, sa hešom tamo gde je dovoljan indeks.</li></ul>`],
      ],
    },
  });
})();
