// Word Pattern II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const first = (t) => `<a href="../leetcode_0290_word_pattern/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const leftText = (n) => `${plural(n, "Ostao je", "Ostala su", "Ostalo je")} ${signs(n)}`;
  const MAX_M = 5, MAX_N = 9;

  // ---------- račun ----------
  const unique = (a) => [...new Set(a)];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** Prvo mesto gde podela ne prati obrazac, ili null. */
  const conflict = (letters, words) => {
    const known = new Map();
    for (const i of range(0, letters.length)) {
      const c = letters[i], w = words[i], owner = [...known].find(([k, v]) => v === w && k !== c)?.[0];
      if (known.has(c) && known.get(c) !== w) return { i, c, w, known: known.get(c) };
      if (!known.has(c) && owner) return { i, c, w, owner };
      known.set(c, w);
    }
    return null;
  };
  const why = (x) => (x.owner ? `${code(x.w)} već pripada slovu ${code(x.owner)}, a sada bi je dobilo i ${code(x.c)}` : `${code(x.c)} već znači ${code(x.known)}, a ovde bi značilo ${code(x.w)}`);
  const splits = (n, m) => (m === 0 ? (n === 0 ? [[]] : []) : range(1, n - m + 2).flatMap((k) => splits(n - k, m - 1).map((r) => [k, ...r])));
  const cutBy = (s, lengths) => { let at = 0; return lengths.map((k) => s.slice(at, (at += k))); };
  /** Sve dužine po slovu čiji zbir pogađa dužinu teksta; `order` je redosled slova. */
  const choices = (letters, order, n) => {
    const copies = order.map((c) => letters.filter((x) => x === c).length), out = [];
    const go = (k, left, got) => { if (k === order.length) { if (left === 0) out.push(got); return; } for (let v = 1; v * copies[k] <= left; v++) go(k + 1, left - v * copies[k], [...got, v]); };
    go(0, n, []);
    return out;
  };
  const equation = (letters, order, n) => `${order.map((c) => { const k = letters.filter((x) => x === c).length; return `${k > 1 ? `${k} · ` : ""}|${c}|`; }).join(" + ")} = ${n}`;

  // ---------- crtanje ----------
  const PX = (i) => 110 + i * 52, SX = (i) => 110 + i * 62, TX = (j) => 110 + j * 126;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("n" + key, 14, y, t, { cls: "label", size: 14 });
  /** Kadar: { t, at (slovo obrasca), bad, words: [{ w, state }], table: [[slovo, sadržaj, stanje]], tail }. */
  const draw = (f, { letters, s }) => {
    let from = 0;
    const m = [counter(f.t), label("p", 65, "pattern"), label("s", 125, "s"), label("t", 251, f.caption ?? "znači")], state = new Map();
    (f.words ?? []).forEach(({ w, state: look = "seen" }, i) => {
      m.push(mark.cell("w" + i, SX(from), 152, w.length * 62 - 6, 32, letters[i], { size: 17, state: look }));
      for (const k of range(from, from + w.length)) state.set(k, look);
      from += w.length;
    });
    letters.forEach((c, i) => m.push(mark.cell("p" + i, PX(i), 40, 44, 38, c, { size: 19, state: f.done ? (f.answer ? "found" : "seen") : i === f.at ? (f.bad ? "compare" : "active") : i < (f.words?.length ?? 0) ? "seen" : "idle" })));
    [...s].forEach((c, i) => m.push(mark.cell("s" + i, SX(i), 100, 56, 38, c, { size: 19, state: state.get(i) ?? (f.tail != null && i >= f.tail ? "compare" : "idle") })));
    unique(letters).forEach((c, j) => {
      const [, v, look] = f.table?.find(([k]) => k === c) ?? [];
      m.push(mark.text("k" + j, TX(j) + 58, 222, c, { anchor: "middle", cls: "strong", size: 16 }), mark.cell("v" + j, TX(j), 230, 116, 34, v ?? "", { size: 15, state: v == null ? "ghost" : look ?? "idle" }));
    });
    return m;
  };
  const HEIGHT = 280;
  const verdict = (ok) => `odgovor: ${ok}`;
  const table = (letters, words) => { const out = new Map(); words.forEach((w, i) => { if (!out.has(letters[i])) out.set(letters[i], w); }); return [...out]; };
  /** Ceo rez odjednom: delovi, tabela i mesto sukoba. */
  const whole = (letters, words) => {
    const x = conflict(letters, words), upto = x ? words.slice(0, x.i) : words;
    return { x, words: words.map((w, i) => ({ w, state: !x ? "found" : i === x.i ? "compare" : "seen" })), table: table(letters, upto).map(([c, w]) => [c, w, x && (c === x.owner || (x.known && c === x.c)) ? "compare" : "idle"]), at: x?.i, bad: !!x };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dužine reči određuju ceo rez", height: HEIGHT, fromLeft: true,
    lead: `Dati su obrazac od slova i tekst <b>bez razmaka</b>. Može li tekst da se iseče na neprazne reči tako da isto slovo uvek znači istu reč, a dva različita slova nikad istu?`,
    frames(e) {
      const { letters, s } = e, n = s.length, m = letters.length, order = unique(letters), f = [], all = choices(letters, order, n), cuts = splits(n, m).length;
      f.push({ t: `${m} ${plural(m, "slovo", "slova", "slova")}, ${signs(n)}`, say: `Obrazac je ${code(letters.join(""))}, a tekst ${code(s)}. Za razliku od zadatka 290, granice reči nisu date. Treba ih naći.` });
      if (n < m) {
        f.push({ t: verdict(false), done: true, answer: false, tail: 0, say: `Svako slovo mora da dobije bar jedan znak, a znakova ima manje nego slova. Odgovor je <b>false</b>.` });
        return f;
      }
      f.push({ t: equation(letters, order, n), at: 0, say: `Ključno zapažanje: ne bira se mesto svakog reza, nego samo <b>dužina</b> reči za svako različito slovo. Kad je ${code(letters[0])} dugačko dva znaka, dugačko je dva znaka na svakom mestu. Dužine moraju da daju ceo tekst: ${code(equation(letters, order, n))}. Podela na ${m} ${plural(m, "deo", "dela", "delova")} ima ${cuts}, a rešenja ove jednačine ${all.length}.` });
      let good = null, shown = 0, told = false;
      for (const lengths of all) {
        const words = cutBy(s, letters.map((c) => lengths[order.indexOf(c)])), w = whole(letters, words);
        if (shown >= 7 && w.x) continue;
        shown++;
        f.push({ ...w, t: order.map((c, j) => `|${c}| = ${lengths[j]}`).join(", "), say: w.x ? `${code(words.join(" "))}: ne može, jer ${why(w.x)}.${w.x.owner && !told ? " Zamka: isto slovo svuda znači isto, pa bi provera samo u jednom smeru ovo propustila." : ""}` : `${code(words.join(" "))}: svako slovo svuda znači isto, i nijedna reč nema dva slova.` });
        if (w.x?.owner) told = true;
        if (!w.x) { good = w; break; }
      }
      f.push(good ? { ...good, t: verdict(true), done: true, answer: true, words: good.words.map((q) => ({ ...q, state: "seen" })), say: "Jedna dobra podela je dovoljna. Odgovor je <b>true</b>." } : { t: verdict(false), done: true, answer: false, tail: 0, say: `${all.length ? `Nijedan od ${all.length} ${plural(all.length, "izbora", "izbora", "izbora")} dužina ne prati obrazac.` : "Jednačina nema rešenja u celim brojevima većim od nule."} Odgovor je <b>false</b>.` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>pattern = "abab", s = "redblueredblue"  ->  true   (a = red, b = blue)
pattern = "aaaa", s = "asdasdasdasd"    ->  true   (a = asd)
pattern = "aabb", s = "xyzabcxzyabc"    ->  false</pre>`],
      ["Šta je teže nego u zadatku 290", `
        <p>${first("Word Pattern")} daje reči odvojene razmacima, pa ostaje samo provera. Ovde se iste dve strane pravila proveravaju, ali za podelu koju prvo treba naći. Provera jedne podele je laka; pitanje je koliko podela mora da se pogleda.</p>`],
      ["Ključno zapažanje", `
        <p>Obrazac ${code("abb")} nad tekstom od 7 znakova traži |a| + 2 · |b| = 7. Rešenja su samo tri: 5 i 1, 3 i 2, 1 i 3. Podela sedam znakova na tri dela ima petnaest. Što se slova više ponavljaju, to je razlika veća.</p>
        <p>Dužine zatim određuju svaki rez, pa se za jedan izbor dužina tekst proverava samo jednom.</p>`],
      ["Oba smera", `
        <p>Traži se ${concept("bijekcija", "bijekcija")}. Za ${code("ab")} i ${code("xx")} jedina podela daje istu reč za oba slova, pa je odgovor ne. Provera „slovo uvek znači isto“ tu ne vidi ništa loše.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Obrazac i tekst imaju od 1 do 20 malih slova.</li>
        <li>Reč ne sme da bude prazna.</li>
        <li>Traži se samo da ili ne, a ne sama podela.</li></ul>
        <p>Granica od 20 govori da se očekuje pretraga. Ovakvo uklapanje je u opštem slučaju NP-kompletno, pa se ne zna postupak koji bi uvek izbegao isprobavanje.</p>`],
    ],
  };

  // ---------- 1. sve podele ----------
  const allSplits = {
    id: "sve_podele", tab: "1. Sve podele", name: "Sve podele", file: "all_splits", technique: ["Brute force"], title: "Prvo iseci do kraja, pa tek onda pitaj", height: HEIGHT, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(m)",
    lead: "Tekst se iseče na onoliko delova koliko obrazac ima slova, na sve moguće načine. Svaka gotova podela se proveri kao u zadatku 290. n je dužina teksta, a m dužina obrasca.",
    pro: "Dva nezavisna, laka dela: sečenje i provera", con: "Podela pogrešna već kod druge reči se ipak seče do kraja, i to mnogo puta",
    why: [["Prednost", "Nema stanja koje se vraća, pa je teško pogrešiti. Dobar uzor za testove."], ["Mana", "Obrazac se ne koristi dok podela nije gotova."]],
    frames(e) {
      const { letters, s } = e, n = s.length, m = letters.length, f = [], list = splits(n, m), CHECK = "return s.is_empty() && follows(pattern, cuts);";
      f.push({ t: "još nema delova", hl: ["cut(pattern.as_bytes(), &s, &mut Vec::new())"], say: `Treba ${m} ${plural(m, "deo", "dela", "delova")}. Prvi deo dobija jedan, pa dva, pa tri znaka, a za svaki izbor se isto radi sa ostatkom.` });
      let told = false;
      for (const [k, lengths] of list.entries()) {
        const words = cutBy(s, lengths), w = whole(letters, words);
        f.push({ ...w, t: `podela ${k + 1} od ${list.length}`, hl: [CHECK], say: w.x ? `${code(words.join(" "))}: ${why(w.x)}.${k ? "" : " Podele kod kojih deo teksta ostane neiskorišćen se odbacuju i bez provere, pa ovde nisu nacrtane."}${w.x.owner && !told ? " Dužine se slažu i svako slovo svuda znači isto, a ipak je pogrešno: reč ima dva vlasnika." : ""}` : `${code(words.join(" "))} prati obrazac.` });
        if (w.x?.owner) told = true;
        if (!w.x) { f.push({ ...w, words: w.words.map((q) => ({ ...q, state: "seen" })), t: verdict(true), done: true, answer: true, hl: ["if cut(pattern, &s[end..], cuts) {"], say: `Odgovor je <b>true</b>, posle ${k + 1} ${plural(k + 1, "podele", "podele", "podela")}. Ostale se ne gledaju.` }); return f; }
      }
      f.push({ t: verdict(false), done: true, answer: false, tail: 0, hl: ["for end in 1..=s.len() {"], say: list.length ? `Pregledano je svih ${list.length} ${plural(list.length, "podela", "podele", "podela")}. Odgovor je <b>false</b>.` : `Tekst ima ${signs(n)}, a obrazac traži ${m} ${plural(m, "deo", "dela", "delova")}. Nijedna podela ne postoji, pa je odgovor <b>false</b>.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Zadatak se rastavi na poznat i nov deo. Nov je sečenje, a poznat je provera iz ${first("zadatka 290")}. Sečenje je rekurzija: izaberi prvi deo, pa iseci ostatak na jedan deo manje.</p>`],
      ["Zašto je tačno", `<p>Svaka podela teksta na m nepraznih delova ima tačno jednu dužinu prvog dela, pa jednu dužinu drugog, i tako dalje. Petlje prolaze kroz sve te izbore, pa se nijedna podela ne preskoči i nijedna ne ponovi.</p>`],
      ["Koliko podela ima", `<p>Između n znakova ima n − 1 mesto za rez, a bira se m − 1: to je ${concept("binomni-koeficijenti", "binomni koeficijent")}. Za 20 znakova i 10 slova je to 92 378 podela. Najgore je kad je m oko polovine n; za kratak ili skoro pun obrazac podela je malo.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 2ⁿ)</b>: svih načina da se stave rezovi, za sve m zajedno, ima 2 na n − 1, a provera jedne podele pročita tekst nekoliko puta. <b>Memorija, O(m)</b>: spisak delova i dubina rekurzije.</p>`],
      ["Šta se ovde gubi", `<p>Ako prva dva dela već krše obrazac, krši ga i svaki nastavak. Ovo rešenje to ne zna, pa iste dve pogrešne reči proverava za svaki način da se iseče ostatak. Sledeće rešenje pita odmah.</p>`],
      ["Detalji u Rustu", `<ul><li>Delovi su ${code("&str")}, pogledi na ${code("s")}. ${concept("zivotni-vek", "Životni vek")} ${code("'a")} kaže da spisak ne sme da nadživi tekst.</li>
        <li>${code("push")} i ${code("pop")} oko rekurzivnog poziva: isti spisak služi svim granama, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const maps = {
    id: "mape", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "maps", technique: ["Backtracking", "Hash table"], title: "Proveri čim možeš", height: HEIGHT, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(m)",
    lead: "Ide se slovo po slovo. Novo slovo isprobava sve početke ostatka, od najkraćeg. Poznato slovo samo proverava da li ostatak počinje njegovom rečju. Čim ne počinje, grana se napušta.",
    pro: "Pogrešna podela se prekida kod prve greške; radi za bilo kakve ključeve", con: "Isprobava i reči posle kojih ostatak ne može da stane",
    why: [["Prednost", "Uobičajen oblik pretrage: jasna odluka i jasno vraćanje."], ["Mana", "Heš po svakom pokušaju, a dužina teksta se ne koristi."]],
    frames(e) {
      const { letters, s } = e, f = [], known = new Map(), parts = [], told = {};
      const once = (k, t) => (told[k] ? "" : ((told[k] = true), t));
      const snap = (o, extra) => f.push({ words: [...parts.map((w) => ({ w })), ...(extra ? [extra] : [])], table: [...known].map(([c, w]) => [c, w, c === o.hot ? (o.bad ? "compare" : "active") : c === o.owner ? "compare" : "idle"]), ...o });
      snap({ t: "nijedno slovo nema reč", hl: ["let Some((&letter, rest)) = pattern.split_first() else {"], say: `Obrazac ${code(letters.join(""))} se čita sleva. Tabela kaže šta koje slovo znači, a uz nju ide i skup zauzetih reči, koji nije nacrtan.` });
      const fits = (i, from) => {
        const tail = s.slice(from), c = letters[i];
        if (i === letters.length) {
          if (tail) snap({ t: "ostao je tekst", tail: from, bad: true, hl: ["return s.is_empty();"], say: `Slova su potrošena, a ostalo je ${code(tail)}. Ova grana ne valja.${once("tail", " To je moglo da se zna i ranije, iz same dužine.")}` });
          return !tail;
        }
        if (known.has(c)) {
          const w = known.get(c), ok = tail.startsWith(w);
          if (!ok) { snap({ at: i, bad: true, hot: c, tail: from, t: `${c} se ne slaže`, hl: ["None => false,"], say: `${code(c)} već znači ${code(w)}, a ${tail ? `ostatak je ${code(tail)}` : "ostatka nema"}. Ne slaže se, pa se grana napušta.${once("no", " Nijedna podela sa ovim početkom se više ne gleda.")}` }); return false; }
          parts.push(w); snap({ at: i, hot: c, t: `${c} se slaže`, hl: ["Some(tail) => fits(rest, tail, word_of, taken),"], say: `${code(c)} već znači ${code(w)}, i ostatak počinje baš tako. Izbora nema, ide se dalje.` });
          if (fits(i + 1, from + w.length)) return true;
          parts.pop(); return false;
        }
        for (let end = 1; end <= tail.length; end++) {
          const w = tail.slice(0, end), owner = [...known].find(([, v]) => v === w)?.[0];
          if (owner) { snap({ at: i, bad: true, owner, t: `${w} je zauzeto`, hl: ["if !taken.insert(word) {"], say: `Za ${code(c)} se pokušava ${code(w)}, ali ta reč već pripada slovu ${code(owner)}. Preskače se.${once("own", " Bez skupa zauzetih reči bi ova podela pogrešno prošla.")}` }, { w, state: "compare" }); continue; }
          known.set(c, w); parts.push(w);
          snap({ at: i, hot: c, t: `${c} = ${w}`, hl: ["word_of.insert(letter, word);"], say: end === 1 ? `${code(c)} je novo slovo. Prvo se pokušava najkraća reč, ${code(w)}.` : `Prethodni pokušaj nije uspeo i obrisan je. Sada ${code(c)} dobija ${code(w)}.` });
          if (fits(i + 1, from + end)) return true;
          known.delete(c); parts.pop();
        }
        snap({ at: i, bad: true, tail: from, t: `nema reči za ${c}`, hl: ["word_of.remove(&letter);"], say: tail ? `Svi počeci ostatka su isprobani, i nijedan ne vodi do kraja. ${code(c)} ostaje bez reči${i ? ", pa ranije slovo mora da se promeni" : ""}.` : `Teksta više nema, a ${code(c)} još nije dobilo reč${i ? ". Ranije slovo mora da se promeni" : ""}.` });
        return false;
      };
      const ok = fits(0, 0);
      snap({ t: verdict(ok), done: true, answer: ok, hl: ["pattern.as_bytes(),"], ...(ok ? {} : { tail: 0 }), say: ok ? "Slova i tekst su potrošeni u isto vreme. Odgovor je <b>true</b>." : "I prvo slovo je isprobalo sve. Odgovor je <b>false</b>." });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>${concept("vracanje-unazad", "Vraćanje unazad")}: donesi jednu odluku, nastavi kao da je tačna, a kad se pokaže da nije, poništi je i probaj sledeću. Odluka je ovde reč za novo slovo. Poznato slovo nije odluka, nego provera, i baš ona seče pretragu.</p>`],
      ["Zašto je tačno", `<p>U svakom času važi: tabela je jedan na jedan, i pročitani deo teksta je tačno ono što kažu pročitana slova. Kad se slova potroše, a teksta nema više, ta tabela je rešenje. Obrnuto, ako rešenje postoji, na svakom novom slovu se među počecima ostatka nalazi i njegova reč, pa pretraga mora da stigne do njega.</p>`],
      ["Dva zapisa, jedno vraćanje", `<p>Mapa kaže šta slovo znači, a skup koje su reči zauzete. Moraju da se menjaju zajedno: ko zaboravi da izbriše reč iz skupa, kasnije će je odbiti iako je slobodna, i odgovor ume da bude ne umesto da.</p>
        <p>Skup nije neophodan, jer i sama mapa zna sve vrednosti, ali bi onda svaka provera prolazila kroz nju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 2ⁿ)</b> u najgorem slučaju. Svaki poziv odgovara jednoj podeli nekog početka teksta, a njih ukupno ima najviše 2ⁿ. Kad su sva slova različita, poznatih slova nema, pa ništa ne seče pretragu osim zauzetih reči. <b>Memorija, O(m)</b>: mapa, skup i dubina rekurzije.</p>`],
      ["Šta se i dalje gubi", `<p>Prvo slovo na kraju isproba i ceo tekst, iako ostala slova tada ne mogu da dobiju nijedan znak. To se vidi iz dužina, bez ijednog čitanja teksta.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("strip-prefix", "<code>strip_prefix</code>")} spaja proveru i skraćivanje: vraća ostatak samo ako tekst tako počinje.</li>
        <li>${concept("split-first", "<code>split_first</code>")} odvaja prvo slovo od ostalih, a za prazan obrazac daje ${code("None")}, što je kraj rekurzije.</li>
        <li>${code("HashSet::insert")} vraća ${code("false")} kad vrednost već postoji, pa su provera i upis jedan poziv.</li></ul>`],
    ],
  };

  // ---------- 3. prvo dužine ----------
  const lengthsFirst = {
    id: "duzine", tab: "3. Prvo dužine", name: "Prvo dužine", file: "lengths", technique: ["Backtracking"], title: "Reši jednačinu, pa pročitaj tekst", height: HEIGHT, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(m)",
    lead: "Tekst se u početku i ne gleda. Biraju se dužine reči za svako različito slovo, tako da zbir da dužinu teksta. Za svaki takav izbor rez je samo jedan, pa sledi jedna provera.",
    pro: "Slova koja se ponavljaju čine pretragu manjom, a ne većom", con: "Sadržaj teksta ne prekida izbor dužina, pa se očigledna greška otkrije tek na kraju",
    why: [["Prednost", "Kad je obrazac kratak ili pun ponavljanja, izbora ima svega nekoliko."], ["Mana", "Kad su sva slova različita, to su opet sve podele."]],
    frames(e) {
      const { letters, s } = e, n = s.length, m = letters.length, order = unique(letters).sort(), f = [], spare = n - m;
      if (spare < 0) {
        f.push({ t: `${signs(n)}, a ${m} slova`, caption: "dužina", at: n, bad: true, hl: ["let Some(spare) = s.len().checked_sub(letters.len()) else {"], say: `Svakom slovu treba bar jedan znak. Znakova ima ${n}, a slova ${m}.` });
        f.push({ t: verdict(false), caption: "dužina", done: true, answer: false, tail: 0, hl: ["return false;"], say: "Nema čime da se plati ni najkraća podela. Odgovor je <b>false</b>." });
        return f;
      }
      const all = choices(letters, order, n), copies = order.map((c) => letters.filter((x) => x === c).length);
      f.push({ t: `višak: ${n} − ${m} = ${spare}`, caption: "dužina", table: order.map((c) => [c, "1"]), hl: ["let Some(spare) = s.len().checked_sub(letters.len()) else {"], say: `Svako slovo prvo dobije dužinu jedan. To troši ${signs(m)}, i ostaje višak od ${spare}.` });
      f.push({ t: order.map((c, j) => `${c}: ${copies[j]} puta`).join(", "), caption: "dužina", at: 0, table: order.map((c) => [c, "1", "active"]), hl: ["(0..=spare / copies).any(|extra| {"], say: `Višak se deli slovima. Produžiti reč za jedan znak košta onoliko koliko se puta slovo javlja, jer reč raste na svakom mestu: ${order.map((c, j) => `${code(c)} po ${copies[j]}`).join(", ")}. ${all.length ? `Izbora koji troše tačno sav višak ima ${all.length}.` : "Nijedan izbor ne troši tačno sav višak."}` });
      for (const [k, lengths] of all.entries()) {
        const words = cutBy(s, letters.map((c) => lengths[order.indexOf(c)])), w = whole(letters, words);
        f.push({ ...w, caption: "dužina", table: order.map((c, j) => [c, String(lengths[j]), w.x && (c === w.x.c || c === w.x.owner) ? "compare" : w.x ? "idle" : "found"]), t: `izbor ${k + 1} od ${all.length}`, hl: ["return spare == 0 && check(length);"], say: `${order.map((c, j) => `|${c}| = ${lengths[j]}`).join(", ")} daje ${code(words.join(" "))}. ${w.x ? `Ne može: ${why(w.x)}.` : "Prati obrazac."}` });
        if (!w.x) { f.push({ ...w, caption: "dužina", table: order.map((c, j) => [c, String(lengths[j])]), words: w.words.map((q) => ({ ...q, state: "seen" })), t: verdict(true), done: true, answer: true, hl: ["follows(letters, &s, length)"], say: `Odgovor je <b>true</b>, posle ${k + 1} ${plural(k + 1, "provere", "provere", "provera")} teksta.` }); return f; }
      }
      f.push({ t: verdict(false), caption: "dužina", done: true, answer: false, tail: 0, hl: ["choose(rest, spare - extra * copies, length, check)"], say: all.length ? `Svih ${all.length} ${plural(all.length, "izbor je proveren", "izbora je provereno", "izbora je provereno")}, i nijedan ne prati obrazac. Odgovor je <b>false</b>.` : "Pošto se višak ne može potrošiti tačno, tekst se nijednom i ne pročita. Odgovor je <b>false</b>." });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Scena „Zadatak“ je pokazala da dužine određuju sve. Ovo rešenje to radi doslovno: prvo se nađu svi izbori dužina čiji je zbir tačan, pa se za svaki tekst iseče i proveri.</p>
        <p>Dodeljivanje viška je isto što i vraćanje kusura: slovo koje se javlja tri puta je kovanica od tri, i višak mora da se isplati tačno.</p>`],
      ["Zašto je tačno", `<p>Svaka ispravna podela ima za svako slovo jednu dužinu, a njihov zbir, sa ponavljanjima, je dužina teksta. Zato je među izborima koje petlja nabraja. Obrnuto, za date dužine je početak svake reči poznat, pa nema druge podele koju bi trebalo pogledati.</p>`],
      ["Koliko izbora ima", `<p>Za obrazac ${code("abab")} i 20 znakova: 2 · |a| + 2 · |b| = 20 ima 9 rešenja, a podela na četiri dela ima 969. Kad se slova ne ponavljaju, broj izbora je isti kao broj podela, i prednost nestaje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 2ⁿ)</b>: u najgorem slučaju, kad su sva slova različita, izbora je koliko i podela. <b>Memorija, O(m)</b>: spisak slova i dubina rekurzije, uz tabele od po 26 mesta.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("split-at", "<code>split_at</code>")} odvoji reč i ostatak u jednom pozivu.</li>
        <li>${code("&impl Fn(…) -> bool")} prima proveru kao parametar, pa funkcija koja bira dužine ne zna ništa o tekstu.</li>
        <li>${concept("any-i-all", "<code>any</code>")} staje na prvom izboru koji uspe.</li></ul>`],
    ],
  };

  // ---------- 4. račun dužina ----------
  const budget = {
    id: "racun", tab: "4. Sa računom dužina", name: "Sa računom dužina", file: "budget", best: true, technique: ["Backtracking", "Pruning"], title: "Koliko najviše sme da potroši ovo slovo?", height: HEIGHT, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(m)",
    lead: "Vraćanje unazad, ali pre izbora reči se izračuna koliko znakova ostatak obrasca mora da dobije. Iz toga sledi najveća dužina, a za poslednje nepoznato slovo i jedina moguća.",
    pro: "I sadržaj teksta i dužine seku pretragu; bez heša i bez zauzimanja memorije", con: "Račun se ponavlja kod svakog novog slova",
    why: [["Zašto je izabrano", "Ista složenost u najgorem slučaju, ali najmanje pokušaja, i najbrže u svakom merenju."], ["Zamka", "Produžena reč se plaća na svakom mestu gde se slovo javlja, pa se višak deli brojem pojavljivanja."]],
    frames(e) {
      const { letters, s } = e, f = [], known = new Map(), parts = [], told = {};
      const once = (k, t) => (told[k] ? "" : ((told[k] = true), t));
      const snap = (o, extra) => f.push({ words: [...parts.map((w) => ({ w })), ...(extra ? [extra] : [])], table: [...known].map(([c, w]) => [c, w, c === o.hot ? (o.bad ? "compare" : "active") : c === o.owner ? "compare" : "idle"]), ...o });
      snap({ t: "nijedno slovo nema reč", hl: ["fits(pattern.as_bytes(), &s, &mut [None; 26])"], say: `Tabela ima mesto za svako od 26 slova, a nacrtana su ona iz obrasca ${code(letters.join(""))}. Posebnog skupa zauzetih reči nema: pregleda se tabela.` });
      const fits = (i, from) => {
        const tail = s.slice(from), c = letters[i], rest = letters.slice(i);
        if (i === letters.length) return !tail;
        if (known.has(c)) {
          const w = known.get(c), ok = tail.startsWith(w);
          if (!ok) { snap({ at: i, bad: true, hot: c, tail: from, t: `${c} se ne slaže`, hl: [".strip_prefix(word)"], say: `${code(c)} već znači ${code(w)}, a ostatak je ${code(tail)}. Ne slaže se, pa se grana napušta.` }); return false; }
          parts.push(w); snap({ at: i, hot: c, t: `${c} se slaže`, hl: [".is_some_and(|tail| fits(rest, tail, meaning));"], say: `Ostatak počinje rečju ${code(w)}, kako ${code(c)} i traži.` });
          if (fits(i + 1, from + w.length)) return true;
          parts.pop(); return false;
        }
        const fixed = sum(rest.map((x) => known.get(x)?.length ?? 0)), copies = rest.filter((x) => x === c).length, others = rest.filter((x) => x !== c && !known.has(x)).length, spare = tail.length - fixed - copies - others;
        const need = [fixed ? `poznate reči ${fixed}` : "", `${code(c)} bar ${copies}`, others ? `ostala nepoznata bar ${others}` : ""].filter(Boolean).join(", ");
        if (spare < 0) { snap({ at: i, bad: true, tail: from, t: "nema dovoljno znakova", hl: ["let Some(spare) = s.len().checked_sub(least + copies + others) else {"], say: `${leftText(tail.length)}, a treba više: ${need}. Grana se napušta bez ijednog pokušaja.` }); return false; }
        const longest = 1 + Math.floor(spare / copies);
        let shortest = 1;
        if (!others) {
          if (spare % copies) { snap({ at: i, bad: true, tail: from, t: `višak ${spare} nije deljiv sa ${copies}`, hl: ["if spare % copies != 0 {"], say: `${code(c)} je jedino nepoznato slovo, i mora da potroši tačno sav višak. Višak je ${spare}, a slovo se javlja ${copies} puta, pa to ne ide.${once("div", " Nijedna reč nije ni isprobana.")}` }); return false; }
          shortest = longest;
          snap({ at: i, tail: from, t: `dužina ${c}: tačno ${longest}`, hl: ["shortest = longest;"], say: `${leftText(tail.length)}: ${need}, i višak ${spare}. ${code(c)} je jedino nepoznato slovo, pa mora da potroši sav višak. Dužina je zato tačno ${longest}, i postoji samo jedan pokušaj.` });
        } else snap({ at: i, tail: from, t: `dužina ${c}: od 1 do ${longest}`, hl: ["let longest = 1 + spare / copies;"], say: `${leftText(tail.length)}: ${need}. Višak je ${spare}, a svaki dodatni znak se plaća ${copies === 1 ? "jednom" : `${copies} puta`}. Duže od ${longest} zato ne može.` });
        for (let end = shortest; end <= longest; end++) {
          const w = tail.slice(0, end), owner = [...known].find(([, v]) => v === w)?.[0];
          if (owner) { snap({ at: i, bad: true, owner, t: `${w} je zauzeto`, hl: ["if !meaning.contains(&Some(word)) {"], say: `${code(w)} već pripada slovu ${code(owner)}, pa ${code(c)} ne može da je dobije.` }, { w, state: "compare" }); continue; }
          known.set(c, w); parts.push(w);
          snap({ at: i, hot: c, t: `${c} = ${w}`, hl: ["meaning[place] = Some(word);"], say: `${code(c)} dobija ${code(w)}.${end > shortest ? " Kraća reč nije uspela." : ""}` });
          if (fits(i + 1, from + end)) return true;
          known.delete(c); parts.pop();
        }
        return false;
      };
      const ok = fits(0, 0);
      snap({ t: verdict(ok), done: true, answer: ok, hl: [ok ? "return s.is_empty();" : "meaning[place] = None;"], ...(ok ? {} : { tail: 0 }), say: ok ? "Slova su potrošena, a sa njima i tekst. Odgovor je <b>true</b>." : "Nijedna dozvoljena dužina prvog slova ne vodi do kraja. Odgovor je <b>false</b>." });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Drugo rešenje gleda sadržaj, a ne dužine. Treće gleda dužine, a ne sadržaj. Ovo spaja oba: pretraga ide kroz tekst, a dužina ostatka joj kaže dokle sme. To je ${concept("odsecanje", "odsecanje")}: grana se napušta pre nego što se u nju uđe.</p>`],
      ["Račun", `<p>Ostatak obrasca mora da dobije bar: cele reči za poznata slova, i po jedan znak za svako pojavljivanje nepoznatih. Sve preko toga je <b>višak</b>. Ako se slovo u ostatku javlja k puta, produženje njegove reči za jedan znak troši k znakova viška, pa je najveća dužina 1 + višak / k.</p>`],
      ["Poslednje nepoznato slovo nema izbora", `<p>Kad su sva ostala slova poznata, niko drugi ne može da potroši višak. Zato mora biti deljiv sa k, i dužina je tačno jedna. Petlja od n pokušaja postaje jedan, a neretko i nijedan. Ovo odsecanje nosi najviše, jer je baš na najdubljem nivou, gde je grana najviše.</p>`],
      ["Zašto je tačno", `<p>Odbacuju se samo dužine za koje dokazano nema rešenja: predugačka reč ostavlja nekom slovu manje od najmanjeg, a pogrešna dužina poslednjeg slova ostavlja višak ili manjak. Sve ostalo se isprobava kao i pre, pa se nijedno rešenje ne gubi.</p>
        <p>Iz istog razloga na kraju obrasca tekst uvek bude potrošen, čim obrazac ima bar jedno slovo. Provera ${code("is_empty")} ipak ostaje: ne košta ništa, a tačnost ne zavisi od računa.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 2ⁿ)</b> u najgorem slučaju, kao i kod ostalih: kad su sva slova različita i tekst je jedan ponovljeni znak, dužine se slažu na mnogo načina, a sadržaj ne pomaže. Razlika je u broju pokušaja, a ne u klasi. <b>Memorija, O(m)</b>: dubina rekurzije, i jedna tabela od 26 mesta za sve pozive.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("is-some-and-i-is-none-or", "<code>is_some_and</code>")} nastavlja pretragu samo ako ${code("strip_prefix")} uspe.</li>
        <li>${code("checked_sub")} daje ${code("None")} kad znakova nema dovoljno. Obično oduzimanje bi za ${code("usize")} stalo sa greškom.</li>
        <li>Sledeći pokušaj prepiše prethodni u istom polju tabele, pa se briše samo jednom, posle petlje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 291, title: "Word Pattern II", difficulty: "Srednje", url: "https://leetcode.com/problems/word-pattern-ii/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: rastavljanje teksta na nepoznate reči po obrascu od slova je zagonetka; kad su reči poznate, to je rastavljanje po rečniku",
      summary: "Može li se tekst bez razmaka iseći na reči tako da prati obrazac, jedan na jedan.",
      topics: ["Bijection", "Hash table", "Strings"],
      techniques: ["Backtracking", "Brute force", "Hash table", "Pruning"],
      structures: ["Array", "HashMap", "HashSet", "String"],
      rust: ["Lifetimes", "any and all", "is_some_and and is_none_or", "let else", "split_at", "split_first and split_last", "strip_prefix"],
    },
    input: {
      fields: [{ id: "p", label: "pattern", size: 8 }, { id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Zauzeta reč na putu", values: { p: "abb", s: "tatamm" } },
        { label: "Dva slova, ista reč", values: { p: "ab", s: "xx" } },
        { label: "LeetCode 1, skraćen", values: { p: "abab", s: "redbredb" } },
        { label: "LeetCode 2, skraćen", values: { p: "aaaa", s: "asasasas" } },
        { label: "LeetCode 3, skraćen", values: { p: "aabb", s: "xyabyxab" } },
        { label: "Premalo znakova", values: { p: "abc", s: "xy" } },
        { label: "Tri različite dužine", values: { p: "abc", s: "xxxxxx" } },
        { label: "Sve različito, odgovor ne", values: { p: "abcd", s: "xxxxxxxx" } },
      ],
      parse(q) {
        const p = q.p.trim(), s = q.s.trim();
        for (const [name, v, max] of [["pattern", p, MAX_M], ["s", s, MAX_N]]) {
          if (!/^[a-z]+$/.test(v)) throw new Error(`${name}: bar jedno slovo, samo od a do z.`);
          if (v.length > max) throw new Error(`${name}: za prikaz najviše ${max} slova.`);
        }
        return { letters: [...p], s };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), letters = range(0, 1 + pick(MAX_M)).map(() => "abcd"[pick(1 + pick(4))]), text = (n) => range(0, n).map(() => "xy"[pick(2)]).join("");
        if (rnd() < 0.5) return { letters, s: text(1 + pick(MAX_N)) };
        const words = Object.fromEntries([..."abcd"].map((c) => [c, text(1 + pick(3))]));
        return { letters, s: letters.map((c) => words[c]).join("").slice(0, MAX_N) };
      },
      /** Regularni izraz sa povratnim vezama: prvo pojavljivanje slova je grupa koja ne sme da bude jednaka ranijima, a svako sledeće mora da je ponovi. */
      valid({ letters, s }, ans) {
        const order = unique(letters), at = (c) => order.indexOf(c) + 1;
        const all = letters.map((c, i) => (letters.indexOf(c) < i ? `\\${at(c)}` : "(.+)")).join("");
        const fits = (lengths) => { const got = new RegExp(`^${letters.map((c, i) => (letters.indexOf(c) < i ? `\\${at(c)}` : `(.{${lengths[at(c) - 1]}})`)).join("")}$`).exec(s); return got && new Set(got.slice(1)).size === order.length; };
        const some = new RegExp(`^${all}$`).test(s) && choices(letters, order, s.length).some(fits);
        return ans === some;
      },
    },
    scenes: [task, allSplits, maps, lengthsFirst, budget],
    compare: {
      nLabel: "dužina teksta", race: [8, 12, 16, 20],
      layouts: [["built", "po obrascu"], ["noise", "slučajan tekst"], ["same", "jedan znak"], ["easy", "prvi pokušaj uspe"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Po obrascu“ i „slučajan tekst“: n / 4 slova, najviše tri različita, a tekst je od dva znaka. „Jedan znak“: n / 2 različitih slova i tekst od jednog ponovljenog znaka; odgovor je uvek ne, pa mora da se pregleda sve. „Prvi pokušaj uspe“: n / 2 različitih slova i tekst od 26 slova. Oslobađanje dva teksta ulazi u merenje.",
      verdictTitle: "Izabrano: vraćanje unazad sa računom dužina",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), time = (v) => (v >= 1e6 ? `${num(Math.round(v / 1e5) / 10)} ms` : v >= 1e3 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v))} ns`), x = (a, b) => { const q = a / b; return num(q >= 20 ? Math.round(q) : Math.round(q * 10) / 10); };
        const w = at("same", 20), b = at("built", 20), g = at("easy", 20), t = at("noise", 20), kinds = { built: "po obrascu", noise: "slučajan tekst", same: "jedan znak", easy: "prvi pokušaj uspe" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.budget > Math.min(r.all_splits, r.maps, r.lengths) * 1.03).map((r) => `${kinds[l]}, n = ${r.n}`));
        return `<p>Sva četiri rešenja imaju istu složenost u najgorem slučaju, pa odlučuje merenje. Na najtežem ulazu, sa 20 istih znakova i 10 različitih slova, izabrano traje ${time(w.budget)}.</p>
        <ul><li><b>Zašto ne sve podele:</b> isti ulaz ${time(w.all_splits)}, ${x(w.all_splits, w.budget)} puta duže. Svaka od 92 378 podela se iseče do kraja.</li>
        <li><b>Zašto ne vraćanje unazad sa mapama:</b> ${time(w.maps)} na istom ulazu, a ${time(b.maps)} prema ${time(b.budget)} kad tekst prati obrazac. Deo razlike je heš, a deo su reči posle kojih ostatak ne može da stane.</li>
        <li><b>Zašto ne prvo dužine:</b> kad se slova ponavljaju, razlika je najmanja: ${time(t.lengths)} prema ${time(t.budget)} na slučajnom tekstu. Kad su sva različita, to su opet sve podele, ${time(w.lengths)}. I kad prvi pokušaj uspe, traje ${time(g.lengths)} prema ${time(g.budget)}, jer većina izbora ne pogodi zbir.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu, ni za najkraći tekst."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje koristi", `
          <table><thead><tr><th>rešenje</th><th>sadržaj teksta</th><th>dužina teksta</th></tr></thead><tbody>
          <tr><td>sve podele</td><td>tek na kraju podele</td><td>tek na kraju podele</td></tr>
          <tr><td>vraćanje unazad</td><td>kod svakog slova</td><td>tek na kraju</td></tr>
          <tr><td>prvo dužine</td><td>tek na kraju izbora</td><td>unapred</td></tr>
          <tr><td>sa računom dužina</td><td>kod svakog slova</td><td>kod svakog novog slova</td></tr></tbody></table>
          <p>Svako pravilo koje zadatak daje je prilika da se stane ranije. Najbrže je ono koje koristi oba, čim može.</p>`],
        ["Zašto ista složenost, a tolika razlika", `
          <p>O-zapis ovde govori samo o najgorem ulazu, i to kao gornja granica. Odsecanje ne menja klasu, jer se za sva različita slova uvek može naći tekst koji ga zavara. Menja broj grana koje se zaista obiđu, a to je u pretragama jedino što se oseti. Zato se takva rešenja porede merenjem, i to na ulazu koji im najmanje odgovara.</p>`],
        ["Kako se smišlja ovakav račun", `
          <p>Pitanje je uvek isto: šta <b>ostatak</b> mora da dobije, bez obzira na to kako ga budem rešavao? Ovde je to broj znakova. U ${concept("problem-ranca", "problemu ranca")} je to najveća vrednost koja još može da stane, a kod dama broj slobodnih kolona. Donja granica ne mora da bude tačna, samo ne sme da odbaci ispravno rešenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Regularni izraz sa povratnim vezama.</b> ${code("^(.+)(.+)\\1\\2$")} opisuje obrazac ${code("abab")}, ali ne kaže da dva slova ne smeju da znače isto; za to treba dodatan uslov. Paket ${code("regex")} u Rustu povratne veze i ne podržava, jer bi izgubio linearno vreme.</li>
          <li><b>Pamćenje rezultata po mestu.</b> Isti ostatak teksta i obrasca može da ima različit odgovor, zavisno od toga šta slova već znače. Ključ bi morao da sadrži celu tabelu, pa se skoro nikad ne bi ponovio.</li>
          <li><b>Dužine od poslednjeg slova ka prvom</b>, ili prvo slovo koje se najviše ponavlja. Isti postupak drugim redom; može da pomogne, ali nije mereno.</li></ul>`],
      ],
    },
  });
})();
