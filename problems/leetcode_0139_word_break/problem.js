// Word Break: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 14, MAX_WORDS = 8, MAX_LETTERS = 40, LIMIT = 30;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(t === "" ? "prazno" : esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const callsOf = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;
  const list = (ws) => ws.map(q).join(", ");

  /** ok[k]: prvih k slova se rastavlja na reči. */
  function prefixes(s, words) {
    const ok = Array(s.length + 1).fill(false);
    ok[0] = true;
    for (let end = 1; end <= s.length; end++) for (let from = 0; from < end; from++) if (ok[from] && words.includes(s.slice(from, end))) ok[end] = true;
    return ok;
  }

  // ---------- zajedničko crtanje ----------
  // Slovo i stoji u koloni i, a mesto k (rez pre slova k) u koloni k. Mesto n je kraj teksta.
  const geo = (n) => { const P = Math.min(54, Math.floor(720 / (n + 1))); return { P, S: P - 8 }; };
  const left = (n, i) => { const { P, S } = geo(n); return C - ((n + 1) * P - (P - S)) / 2 + i * P; };
  const letters = (s, y, state = () => "idle") => [...s].map((c, i) => mark.cell("c" + i, left(s.length, i), y, geo(s.length).S, 40, c, { state: state(i), sub: i }));
  /** Reči ispod slova koja ih čine; `parts` su [od, do]. */
  const pieces = (s, parts, y, state = () => "seen") => parts.map(([a, b], k) => mark.cell(`p${a}_${b}`, left(s.length, a), y, (b - a - 1) * geo(s.length).P + geo(s.length).S, 30, s.slice(a, b), { state: state(k), size: 15 }));
  /** Red mesta 0..n; `val(k)` je natpis, `state(k)` stanje. */
  const spots = (s, y, val, state, key = "k") => Array.from({ length: s.length + 1 }, (_, k) => mark.cell(key + k, left(s.length, k), y, geo(s.length).S, 34, val(k), { state: state(k), size: 15, sub: k === s.length ? "kraj" : "" }));
  /** Rečnik u jednom redu; `state(i)` za reč i. */
  function dict(words, y, state = () => "idle") {
    const w = words.map((x) => x.length * 10 + 20), gap = 8, total = w.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    let x = C - total / 2;
    return [mark.text("dl", C, y - 8, "rečnik", { anchor: "middle", cls: "label", size: 13 }), ...words.map((word, i) => { const m = mark.cell("w" + i, x, y, w[i], 30, word, { state: state(i), size: 15 }); x += w[i] + gap; return m; })];
  }
  const mid = (key, y, t, o = {}) => mark.text(key, C, y, t, { anchor: "middle", ...o });
  const label = (key, y, t) => mid(key, y, t, { cls: "label", size: 13 });
  const counter = (t) => mark.text("count", C, 18, t, { anchor: "middle", cls: "label", size: 13 });
  const yes = (v) => (v === null || v === undefined ? "" : v ? "da" : "ne");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li se tekst bez razmaka može pročitati kao niz reči", height: 300,
    lead: "Razmaci su izgubljeni. Treba reći da li se tekst može iseći na komade tako da je svaki komad reč iz rečnika. Ista reč sme da se javi više puta.",
    frames({ s, words }) {
      const f = [], ok = prefixes(s, words), shown = [];
      f.push({ parts: [], say: `Dato je ${q(s)} i rečnik ${list(words)}. Traži se samo odgovor <b>da</b> ili <b>ne</b>, a ne i sam raspored reči.` });
      // Pretraga u dubinu; beleže se putevi koji su stigli do kraja ili zapeli.
      (function go(at, parts) {
        if (shown.length >= 4 || shown.some((p) => p.done)) return;
        const next = words.filter((w) => s.startsWith(w, at));
        if (at === s.length || !next.length) return void shown.push({ parts, at, done: at === s.length });
        for (const w of next) go(at + w.length, [...parts, [at, at + w.length]]);
      })(0, []);
      for (const p of shown) {
        const said = p.parts.map(([a, b]) => s.slice(a, b)).join(" ");
        f.push({ parts: p.parts, at: p.at, done: p.done, say: p.done ? `${q(said)}: svi komadi su reči iz rečnika. Odgovor je <b>da</b>.` : `${p.parts.length ? `${q(said)}, pa` : "Na samom početku"} ostaje ${q(s.slice(p.at))}. Nijedna reč iz rečnika ne počinje tim slovima, pa ovaj put <b>zapinje</b>.` });
      }
      const a = ok[s.length];
      f.push({ parts: a ? shown.at(-1).parts : [], done: a, ok: true, answer: a, say: a ? "Tekst se može rastaviti, pa je odgovor <b>true</b>." : `Nijedan raspored ne stiže do kraja, pa je odgovor <b>false</b>.${shown.length > 1 ? " Primetiti da su dva puta zapela na istom mestu, iz različitih razloga." : ""}` });
      return f;
    },
    draw: (f, { s, words }) => [...letters(s, 50, (i) => (f.ok ? (f.answer ? "found" : "idle") : f.at !== undefined && i >= f.at ? (f.done ? "found" : "compare") : f.parts.length && i < f.parts.at(-1)[1] ? "seen" : "idle")),
      ...pieces(s, f.parts, 126, () => (f.done ? "found" : "active")),
      mid("ans", 196, f.ok ? `odgovor: ${f.answer}` : "", { size: 18 }),
      ...dict(words, 244, (i) => (f.parts.some(([a, b]) => s.slice(a, b) === words[i]) ? (f.done ? "found" : "active") : "idle"))],
    article: [
      ["Šta se traži", `
        <p>Dat je tekst ${code("s")} i spisak reči. Da li se između slova mogu ubaciti razmaci tako da svaki deo bude reč iz spiska?</p>
        <pre>"leetcode"       ["leet", "code"]               -> true
"applepenapple"  ["apple", "pen"]               -> true   (apple se ponavlja)
"catsandog"      ["cats", "dog", "sand", "and", "cat"] -> false</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 300 znakova, a rečnik od 1 do 1.000 reči.</li>
        <li>Reč ima od 1 do 20 slova. Sve je od malih slova engleske azbuke.</li>
        <li>Reči u rečniku su različite, a u rasporedu ista reč sme da se ponovi.</li></ul>`],
      ["Zašto ne pohlepno", `
        <p>Prvo što pada na pamet je da se uvek uzme najduža reč koja odgovara. Za ${code('"cars"')} i rečnik ${code("car, ca, rs")} to bira ${code("car")}, pa ostane ${code("s")}, kog nema. Ispravno je ${code("ca rs")}. Ni najkraća reč nije bolja: ${code('"aaaaaaa"')} sa ${code("aaa, aaaa")} se ne rastavlja ako se kreće sa tri slova, pa opet tri.</p>
        <p>Izbor jedne reči utiče na sve što sledi, pa se mora probati više izbora. Pitanje je samo kako da se to ne radi iznova.</p>`],
      ["Gde se greši", `
        <ul><li><b>Prazan ostatak.</b> Kad se stigne do kraja teksta, odgovor je ${code("true")}: ništa više ne treba rastaviti.</li>
        <li><b>„Nema“ se ne pamti.</b> U ${code("catsandog")} se do mesta 7 stiže na dva načina. Ko zapamti samo uspehe, drugi put ponovo proverava ceo ostatak.</li>
        <li><b>Reč se koristi jednom.</b> Ne: ${code("apple")} u drugom primeru se javlja dvaput.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Isti problem rešavaju programi koji razdvajaju heštegove (${code("#nowplaying")}), imena domena, spojene reči u pretrazi i nemačke složenice. Tamo se ne traži samo da li može, nego i najverovatniji raspored, ali osnova je ista: ${concept("dp-nad-prefiksima", "DP nad prefiksima")} teksta.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Probaj svaku reč na početku ostatka", height: 330,
    time: "O(m · 2ⁿ)", space: "O(n)",
    lead: "Ostatak teksta mora da počne nekom reči iz rečnika. Rekurzija proba svaku koja odgovara i nastavlja iza nje, sve dok ne stigne do kraja ili zapne.",
    pro: "Kratko i doslovno prati opis zadatka", con: "Isti ostatak proverava iznova za svaki put kojim se do njega stiglo",
    why: [["Prednost", "Staje čim nađe jedan raspored, pa je na tekstu koji se lako rastavlja brzo."], ["Mana", "Kad rasporeda nema, proba ih sve. Za tekst od 20 slova <code>a</code> sa <code>b</code> na kraju to su stotine hiljada poziva."]],
    frames({ s, words }) {
      const f = [], count = Array(s.length + 1).fill(0);
      let calls = 0, drawn = 0, hidden = false, again = false;
      const snap = (o) => { if (drawn++ < LIMIT) f.push({ count: [...count], calls, ...o }); else hidden = true; };
      const walk = (at, parts) => {
        calls++; count[at]++;
        const rep = count[at] > 1 && at < s.length && !again ? ` <b>Ostatak od mesta ${at} je već jednom proveren</b>, ali rekurzija to ne pamti.` : "";
        if (rep) again = true;
        if (at === s.length) { snap({ parts, at, done: true, hl: ["if rest.is_empty() {"], say: `Ostatak je prazan: ${q(parts.map(([a, b]) => s.slice(a, b)).join(" "))} pokriva ceo tekst. Vraća se <b>true</b>, i svi otvoreni pozivi se odmah završavaju.` }); return true; }
        let tried = false;
        for (const [i, w] of words.entries()) {
          if (!s.startsWith(w, at)) continue;
          snap({ parts, at, word: i, hl: ["let tail = rest.strip_prefix(word.as_str());"], say: `${at ? "" : "Kreće se od početka. "}Ostatak ${q(s.slice(at))} počinje rečju ${q(w)}. Nastavlja se od mesta ${at + w.length}.${tried ? "" : rep}` });
          tried = true;
          if (walk(at + w.length, [...parts, [at, at + w.length]])) return true;
        }
        snap({ parts, at, dead: true, hl: ["words.iter().any(|word| {"], say: `${tried ? `Nijedna od probanih reči nije dovela do kraja, pa ostatak ${q(s.slice(at))} vraća <b>false</b>.` : `Nijedna reč iz rečnika nije početak ostatka ${q(s.slice(at))}. Vraća se <b>false</b>.`}${tried ? "" : rep}` });
        return false;
      };
      const a = walk(0, []);
      f.push({ parts: [], count, calls, ok: true, answer: a, hl: ["fits(&s, &word_dict)"], say: `Odgovor je <b>${a}</b>.${hidden ? ` Prikazan je samo početak pretrage; poziva je ukupno bilo ${calls}.` : ` Za to je trebalo ${callsOf(calls)}.`} Ispod slova piše koliko puta je pitano za ostatak od tog mesta.` });
      return f;
    },
    draw(f, { s, words }) {
      const used = f.parts.length ? f.parts.at(-1)[1] : 0;
      return [counter(`poziva: ${f.calls}`), ...letters(s, 40, (i) => (f.ok ? "idle" : i >= f.at && f.word !== undefined && i < f.at + words[f.word].length ? "active" : f.dead && i >= f.at ? "compare" : f.done ? "found" : i < used ? "seen" : "idle")),
        ...pieces(s, f.parts, 104, () => (f.done ? "found" : "seen")),
        label("cl", 160, "koliko puta je pitano za ostatak od tog mesta"),
        ...spots(s, 172, (k) => f.count[k] || "", (k) => (f.count[k] > 1 ? "compare" : f.count[k] ? "seen" : "ghost")),
        ...dict(words, 270, (i) => (i === f.word ? "active" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Ako se tekst uopšte rastavlja, njegova prva reč je neka reč iz rečnika koja odgovara početku. Kad se ona odvoji, ostaje isto pitanje za kraći tekst. To je ${concept("rekurzija", "rekurzija")} sa jednom granom za svaku reč koja odgovara:</p>
        <pre>rastavlja("catsandog") = rastavlja("sandog")   (posle "cat")
                       ili rastavlja("andog")    (posle "cats")</pre>`],
      ["Zašto je tačno", `
        <p>Svaki raspored počinje nekom reči, pa se proba svaki mogući prvi korak. ${code("any")} vraća ${code("true")} čim jedna grana uspe, a ${code("false")} tek kad su sve probane. Prazan ostatak je uspeh, jer ništa ne ostaje nerastavljeno.</p>`],
      ["Zašto je sporo", `
        <p>Do istog ostatka vodi mnogo puteva. Za ${code('"aaaa…ab"')} i rečnik ${code("a, aa, aaa, …")} svaki raspored slova ${code("a")} je put, a svaki se na kraju sudari sa ${code("b")}. Broj takvih rasporeda je oko 2ⁿ, i rekurzija ih obilazi sve, iako postoji samo n različitih ostataka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · 2ⁿ)</b> u najgorem slučaju: do 2ⁿ⁻¹ puteva, a na svakom mestu se proba svih m reči iz rečnika. Svako ${code("strip_prefix")} poredi do L slova.</p>
        <p>Kad se tekst lako rastavlja, prva grana obično uspe, pa je pretraga skoro prava linija. Zato je u merenju sa rečenicama gruba sila među najbržima, a u zamci najsporija.</p>
        <p><b>Memorija, O(n)</b> za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("strip-prefix", "strip_prefix")} vraća ${code("Some(ostatak)")} ako tekst počinje rečju, a inače ${code("None")}. Provera i sečenje su jedan poziv.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} spaja „postoji“ i „ostatak se rastavlja“ bez ${code("match")}.</li>
        <li>${concept("any-i-all", "any")} staje na prvom ${code("true")}. Bez toga bi pretraga radila i posle pronađenog rešenja.</li>
        <li>Ostatak je ${concept("isecak", "isečak")} istog teksta, pa se ništa ne kopira.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Zapiši odgovor za svako mesto", height: 330,
    time: "O(n · m · L)", space: "O(n)",
    lead: "Ostatak je potpuno određen mestom na kom počinje, a mesta ima n. Kad se odgovor za mesto jednom nađe, i kad je „ne“, sledeće pitanje ga samo pročita.",
    pro: "Gruba sila plus tri reda, a eksponencijalno nestaje", con: "Za svako mesto prolazi kroz ceo rečnik",
    why: [["Prednost", "Na kratkom tekstu koji se lako rastavlja među najbržima u merenju, zajedno sa grubom silom."], ["Mana", "Posao raste sa veličinom rečnika: 1.000 reči znači 1.000 poređenja na svakom mestu."]],
    frames({ s, words }) {
      const f = [], known = Array(s.length).fill(null);
      let calls = 0, reads = 0, saidRead = false, saidNo = false;
      const snap = (o) => { if (f.length < LIMIT) f.push({ known: [...known], calls, reads, ...o }); };
      const walk = (at, parts) => {
        calls++;
        if (at === s.length) { snap({ at, parts, done: true, hl: ["if at == s.len() {"], say: "Stiglo se do kraja teksta. Prazan ostatak je uvek rastavljen." }); return true; }
        if (known[at] !== null) { reads++; snap({ at, parts, read: true, hl: ["if let Some(answer) = known[at] {"], say: `Za mesto ${at} je odgovor već zapisan: <b>${yes(known[at])}</b>.${saidRead ? "" : " Gruba sila bi odavde ponovo prošla ceo ostatak, a ovde je to jedno čitanje."}` }); saidRead = true; return known[at]; }
        let answer = false;
        for (const [i, w] of words.entries()) {
          if (!s.startsWith(w, at)) continue;
          snap({ at, parts, word: i, hl: ["rest.starts_with(word.as_str()) && fits(s, after, dict, known)"], say: `Ostatak od mesta ${at} počinje rečju ${q(w)}. Pita se za mesto ${at + w.length}.` });
          if (walk(at + w.length, [...parts, [at, at + w.length]])) { answer = true; break; }
        }
        known[at] = answer;
        snap({ at, parts, wrote: true, hl: ["known[at] = Some(answer);"], say: `Mesto ${at}: zapisuje se <b>${yes(answer)}</b>.${!answer && !saidNo ? " I „ne“ se zapisuje. Baš ono štedi posao, jer se do neuspešnog mesta često stiže na više načina." : ""}` });
        if (!answer) saidNo = true;
        return answer;
      };
      const a = walk(0, []);
      f.push({ at: 0, parts: [], known, calls, reads, ok: true, answer: a, hl: ["fits(&s, 0, &word_dict, &mut known)"], say: `Odgovor je <b>${a}</b>. Poziva je bilo ${calls}, a odgovor je ${reads} ${plural(reads, "put", "puta", "puta")} samo pročitan.` });
      return f;
    },
    draw: (f, { s, words }) => [counter(`poziva: ${f.calls}, pročitano: ${f.reads}`), ...letters(s, 40, (i) => (f.ok ? "idle" : f.word !== undefined && i >= f.at && i < f.at + words[f.word].length ? "active" : f.parts.length && i < f.parts.at(-1)[1] ? "seen" : "idle")),
      ...pieces(s, f.parts, 104, () => (f.done ? "found" : "seen")),
      label("kl", 160, "known: da li se ostatak od tog mesta rastavlja"),
      ...spots(s, 172, (k) => (k === s.length ? "da" : yes(f.known[k])), (k) => (k === f.at && !f.ok ? (f.read || f.done ? "found" : f.wrote ? "active" : "compare") : k === s.length || f.known[k] !== null ? "seen" : "ghost")),
      ...dict(words, 270, (i) => (i === f.word ? "active" : "idle"))],
    article: [
      ["Ideja", `
        <p>Gruba sila postavlja isto pitanje mnogo puta: „da li se ostatak od mesta 7 rastavlja?“. Odgovor ne zavisi od toga kojim rečima se stiglo do mesta 7, pa se može zapisati. To je ${concept("memoizacija", "memoizacija")}: n mesta, n odgovora.</p>`],
      ["Zašto i „ne“ mora da se zapiše", `
        <p>Kad se nađe raspored, pretraga ionako staje, pa zapisani „da“ skoro ništa ne štedi. Ušteda je u neuspesima: u ${code('"aaaa…ab"')} se do svakog mesta stiže na mnogo načina, i svaki put je odgovor „ne“. Zato tip mora da ima tri vrednosti, a ${code("Option<bool>")} ih ima: nije računato, da, ne.</p>`],
      ["Zašto je tačno", `
        <p>Zapisani odgovor je isti onaj koji bi rekurzija ponovo izračunala, jer ostatak od mesta k je uvek isti tekst, a rečnik se ne menja. Pamćenje zato ne menja odgovor, samo broj poziva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · m · L).</b> Svako mesto se računa jednom, i tada se proba svih m reči; poređenje početka košta do L slova. Za 300 slova i 1.000 reči od 20 slova to je do šest miliona poređenja slova, mada većina pada već na prvom slovu.</p>
        <p><b>Memorija, O(n)</b>: niz odgovora i najviše n otvorenih poziva.</p>
        <p>Na malom rečniku je ovo vrlo brzo: nema heširanja ni pravljenja ičega unapred. Na velikom rečniku sporost dolazi od toga što se na svakom mestu gleda svaka reč.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("type Memo = [Option<bool>];")} je samo kraće ime za tip, da potpis stane u jedan red.</li>
        <li>${concept("if-let", "if let Some(answer)")} istovremeno proverava da li je zapisano i vadi vrednost.</li>
        <li>${code("&mut Memo")} se prosleđuje svakom pozivu. Pozivi idu jedan za drugim, pa jedno pozajmljivanje za pisanje ne smeta.</li></ul>`],
      ["Od pamćenja do petlje", `
        <p>Odgovor za mesto k traži samo mesta iza njega. Isti posao može redom, bez rekurzije, od kraja ka početku. Ili, simetrično, od početka ka kraju, pitanjem „da li se <b>prvih</b> k slova rastavlja“. To je sledeće rešenje.</p>`],
    ],
  };

  // ---------- 3. DP nad prefiksima ----------
  const dp = {
    id: "prefiksi", tab: "3. DP nad prefiksima", name: "DP nad prefiksima", file: "prefix_dp", title: "Da li se prvih k slova rastavlja", height: 300,
    time: "O(D + n · L²)", space: "O(D + n)",
    lead: "ok[k] kaže da li se prvih k slova rastavlja. Prefiks se rastavlja ako mu je poslednja reč u rečniku, a ispred nje stoji prefiks koji se već rastavlja.",
    pro: "Petlja bez rekurzije i bez prolaska kroz ceo rečnik", con: "Svaki kandidat se hešira, pa je posao po mestu L²",
    why: [["Prednost", "Posao ne zavisi od broja reči, nego samo od dužine najduže."], ["Mana", "U zamci sa mnogo dostižnih mesta hešira po dvadeset dugačkih komada na svakom mestu."]],
    frames({ s, words }) {
      const f = [], n = s.length, ok = Array(n + 1).fill(null), longest = Math.max(...words.map((w) => w.length));
      ok[0] = true;
      f.push({ ok: [...ok], end: 0, arcs: [], hl: ["ok[0] = true;"], say: `ok[0] je <b>da</b>: prazan početak je rastavljen bez ijedne reči. Najduža reč ima ${longest} ${plural(longest, "slovo", "slova", "slova")}, pa se kod svakog mesta gleda najviše toliko unazad.` });
      let saidSkip = false;
      for (let end = 1; end <= n; end++) {
        const first = Math.max(0, end - longest), arcs = [];
        let found = null;
        for (let from = first; from < end && found === null; from++) {
          if (!ok[from]) continue;
          const hit = words.includes(s.slice(from, end));
          arcs.push({ from, hit });
          if (hit) found = from;
        }
        ok[end] = found !== null;
        const tried = arcs.map((a) => q(s.slice(a.from, end)));
        const skip = !saidSkip && first < end && arcs.length < end - first ? " Početci gde je ok <b>ne</b> se preskaču bez heširanja." : "";
        if (skip) saidSkip = true;
        f.push({ ok: [...ok], end, first, arcs, hl: [found !== null ? "let fits = |from: usize| ok[from] && words.contains(&s[from..end]);" : "ok[end] = (first..end).any(fits);"],
          say: found !== null ? `Prvih ${end}: ${arcs.length > 1 ? `probano je ${tried.slice(0, -1).join(", ")}, pa ` : ""}${q(s.slice(found, end))} je reč, a ispred nje je ok[${found}] = da. Zato je ok[${end}] <b>da</b>.${skip}`
            : arcs.length ? `Prvih ${end}: ${tried.join(", ")} ${arcs.length > 1 ? "nisu reči" : "nije reč"}. ok[${end}] je <b>ne</b>.${skip}` : `Prvih ${end}: nijedno mesto od ${first} do ${end - 1} nije dostižno, pa nema šta da se proveri. ok[${end}] je <b>ne</b>.` });
      }
      f.push({ ok: [...ok], end: n, arcs: [], done: true, answer: ok[n], hl: ["ok[s.len()]"], say: `Odgovor je ok[${n}]: <b>${ok[n]}</b>.${ok[n] ? "" : " Ceo tekst se ne rastavlja, iako se rastavljaju neki njegovi početci."}` });
      return f;
    },
    draw(f, { s, words }) {
      const n = s.length, { S } = geo(n), x = (k) => left(n, k) + S / 2;
      return [...letters(s, 44, (i) => (f.done ? "idle" : i < f.end && i >= (f.first ?? f.end) ? "active" : i < f.end ? "seen" : "idle")),
        ...f.arcs.map((a) => mark.arc(`a${a.from}_${f.end}`, x(a.from), x(f.end), 182, { state: a.hit ? "found" : "compare", lift: 40 })),
        label("ol", 136, "ok[k]: prvih k slova se rastavlja"),
        ...spots(s, 184, (k) => yes(f.ok[k]), (k) => (k === f.end && !f.done ? (f.ok[k] ? "found" : "compare") : f.done && k === n ? (f.ok[k] ? "found" : "compare") : f.ok[k] === null ? "ghost" : f.ok[k] ? "seen" : "dim")),
        ...dict(words, 256, (i) => (f.arcs.some((a) => a.hit && s.slice(a.from, f.end) === words[i]) ? "found" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Umesto „da li se rastavlja ostatak“ pita se „da li se rastavlja <b>početak</b>“. Prefiks dužine k se rastavlja ako postoji mesto j takvo da:</p>
        <pre>ok[k] = postoji j < k:  ok[j]  i  s[j..k] je reč</pre>
        <p>Poslednja reč prefiksa je ${code("s[j..k]")}, a sve pre nje je kraći prefiks, čiji je odgovor već poznat. To je ${concept("dp-nad-prefiksima", "DP nad prefiksima")}, oblik ${concept("dinamicko-programiranje", "dinamičkog programiranja")} gde je stanje dužina početka.</p>`],
      ["Zašto je tačno", `
        <p>Svaki raspored prvih k slova ima poslednju reč. Ako ona počinje na mestu j, onda se prvih j slova rastavlja, pa je ok[j] već <b>da</b>. Petlja proba svako j, pa takav raspored ne može da promakne. I obrnuto: ako su ok[j] i reč ${code("s[j..k]")} tačni, njihov spoj je raspored. Petlja ide redom po k, pa je ok[j] za j &lt; k uvek već izračunat.</p>`],
      ["Najduža reč", `
        <p>Reč duža od najduže u rečniku sigurno nije u njemu. Zato j ide samo od ${code("k − L")} do ${code("k − 1")}: najviše L kandidata, umesto k. Za 300 slova i reči do 20 slova to je 6.000 kandidata umesto 45.000.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(D + n · L²)</b>, gde je D zbir dužina svih reči. D je pravljenje skupa: svaka reč se hešira jednom. Zatim n mesta, na svakom do L kandidata, a heširanje kandidata košta do L slova.</p>
        <p>Ovde se vidi zašto je izbor stanja važan: posao ne zavisi od broja reči m. Kod pamćenja je zavisio.</p>
        <p><b>Memorija, O(D + n)</b>: skup reči i niz ok.</p>`],
      ["Gde zapinje", `
        <p>Kad je mnogo mesta dostižno, a kandidati dugi, svaki se hešira ceo. U zamci ${code('"aaaa…ab"')} su sva mesta dostižna, pa se na svakom mestu hešira deset komada dužine 11 do 20 pre nego što se nađe kraći koji je reč. Trie istu proveru radi slovo po slovo, bez ponavljanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Skup je ${code("HashSet<&[u8]>")}: drži samo pozajmljene isečke reči, bez kopiranja.</li>
        <li>${code("s[from..end]")} je ${concept("isecak", "isečak")} bajtova, pa se ${code("contains")} poziva bez pravljenja novog teksta.</li>
        <li>${concept("any-i-all", "any")} staje na prvom pogotku.</li>
        <li>${code("saturating_sub")} ne pada ispod nule kad je k manje od L.</li></ul>`],
    ],
  };

  // ---------- 4. trie ----------
  /** Stablo reči: deca po slovu, i da li je čvor kraj reči. */
  function trieOf(words) {
    const nodes = [{ kids: {}, end: false }];
    for (const w of words) { let v = 0; for (const c of w) { if (nodes[v].kids[c] === undefined) { nodes[v].kids[c] = nodes.length; nodes.push({ kids: {}, end: false }); } v = nodes[v].kids[c]; } nodes[v].end = true; }
    return nodes;
  }
  const trie = {
    id: "trie", tab: "4. Trie", name: "Trie i DP unapred", file: "trie", title: "Iz svakog dostižnog mesta jedan hod kroz stablo reči", height: 340, best: true, technique: ["DP over prefixes"],
    time: "O(D + n · L)", space: "O(D + n)",
    lead: "Reči se slože u stablo gde je svaki korak jedno slovo. Iz dostižnog mesta se ide niz tekst i niz stablo istovremeno, i svaki čvor koji je kraj reči označi novo dostižno mesto.",
    pro: "Najbolja složenost: svako slovo teksta se gleda najviše L puta", con: "Pravljenje stabla je skupo kad je rečnik velik, a tekst kratak",
    why: [["Zašto je izabrano", "Jedino rešenje u kom proveravanje kandidata ne košta L, nego jedan korak niz stablo. U zamci je najbrže, i do deset puta brže od DP nad prefiksima."], ["Gde gubi", "Na velikom rečniku. Stablo od 1.000 reči se pravi duže nego što ostala rešenja rade ceo posao."]],
    frames({ s, words }) {
      const f = [], n = s.length, nodes = trieOf(words), reach = Array(n + 1).fill(false);
      reach[0] = true;
      f.push({ reach: [...reach], hl: ["nodes[node].end = true;"], say: `Prvo se od rečnika ${list(words)} pravi stablo: ${nodes.length - 1} ${plural(nodes.length - 1, "čvor", "čvora", "čvorova")} ispod korena. Reči sa istim početkom dele put. Zatim je dostižno samo mesto 0.` });
      let saidBreak = false, saidSkip = false;
      for (let start = 0; start < n; start++) {
        if (!reach[start]) {
          if (!saidSkip && f.length < LIMIT) { f.push({ reach: [...reach], start, skip: true, hl: ["if !reach[start] {"], say: `Do mesta ${start} se ne stiže nijednom reči, pa se odatle ni ne kreće.` }); saidSkip = true; }
          continue;
        }
        let v = 0, end = start;
        const ends = [];
        for (; end < n; end++) {
          const next = nodes[v].kids[s[end]];
          if (next === undefined) break;
          v = next;
          if (nodes[v].end) { reach[end + 1] = true; ends.push(end + 1); f.push({ reach: [...reach], start, end: end + 1, ends: [...ends], hl: ["reach[end + 1] = true;"], say: `Od mesta ${start}: ${q(s.slice(start, end + 1))} je kraj reči u stablu, pa je mesto ${end + 1} dostižno.${ends.length === 1 && !saidBreak ? " Hod se nastavlja, jer duža reč može da počinje isto." : ""}` }); }
        }
        const prefix = s.slice(start, end);
        f.push({ reach: [...reach], start, end, stop: true, ends, hl: [end < n ? "None => break," : "for (end, &letter) in s.iter().enumerate().skip(start) {"], say: end < n ? `${prefix ? `Posle ${q(prefix)}` : "Odmah"} u stablu nema grane za ${q(s[end])}: nijedna reč ne počinje sa ${q(s.slice(start, end + 1))}. Hod iz mesta ${start} je gotov${saidBreak ? "" : ", i to bez ijednog heširanja ili poređenja celih reči"}.` : `Hod iz mesta ${start} je stigao do kraja teksta.` });
        saidBreak = true;
        if (reach[n]) break;
      }
      f.push({ reach: [...reach], done: true, answer: reach[n], hl: ["reach[s.len()]"], say: `Odgovor je reach[${n}]: <b>${reach[n]}</b>.` });
      return f.length > LIMIT ? [...f.slice(0, LIMIT - 1), f.at(-1)] : f;
    },
    draw(f, { s, words }) {
      const n = s.length, { S } = geo(n), x = (k) => left(n, k) + S / 2, on = f.start !== undefined && !f.skip && !f.done;
      const walked = on ? s.slice(f.start, f.end) : "";
      return [...letters(s, 44, (i) => (!on ? "idle" : i >= f.start && i < f.end ? (f.stop ? "seen" : "active") : f.stop && i === f.end ? "compare" : "idle")),
        ...(on ? (f.ends ?? []).map((e) => mark.arc(`a${f.start}_${e}`, x(f.start), x(e), 182, { state: "found", lift: 40 })) : []),
        label("rl", 136, "reach[k]: do mesta k se stiže rečima"),
        ...spots(s, 184, (k) => (f.reach[k] ? "da" : ""), (k) => (f.done && k === n ? (f.reach[k] ? "found" : "compare") : on && k === f.start ? "active" : f.reach[k] ? "seen" : "ghost")),
        mid("node", 250, on ? `čvor u stablu: ${walked || "koren"}` : "", { size: 15 }),
        ...dict(words, 296, (i) => (!on || !walked ? "idle" : words[i] === walked && !f.stop ? "found" : words[i].startsWith(walked) ? "active" : f.ends?.some((e) => s.slice(f.start, e) === words[i]) ? "found" : "dim"))];
    },
    article: [
      ["Ideja", `
        <p>DP nad prefiksima pita „da li je ${code("s[j..k]")} reč“ za svaki par i hešira ceo komad. Ali komadi iz istog početka j se razlikuju samo za po jedno slovo na kraju: ${code("c")}, ${code("ca")}, ${code("cat")}, ${code("cats")}. ${concept("trie", "Trie")} to koristi: iz čvora za ${code("cat")} se jednim korakom stiže do čvora za ${code("cats")}.</p>
        <p>Smer se zato okreće: iz svakog dostižnog mesta j se krene niz tekst, i svaki kraj reči usput označi novo dostižno mesto. Ovo je isti ${concept("dp-nad-prefiksima", "DP nad prefiksima")}, samo se vrednosti guraju unapred umesto da se skupljaju unazad.</p>`],
      ["Zašto je tačno", `
        <p>Mesta se obrađuju redom. Kad se dođe do mesta j, sve reči koje <b>završavaju</b> u j počinju ranije, pa su već upisane. Zato reach[j] ima konačnu vrednost pre nego što se iz njega krene. Hod kroz stablo nađe tačno one reči iz rečnika koje počinju na mestu j, ni jednu više, ni jednu manje.</p>`],
      ["Kada hod staje", `
        <p>Čim u stablu nema grane za sledeće slovo, nijedna reč ne počinje tim slovima, i hod se prekida. Ne čeka se L slova. U nasumičnom tekstu se to dešava posle jednog ili dva slova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(D + n · L).</b> Pravljenje stabla prolazi svako slovo svake reči jednom; to je D. Zatim iz svakog od n mesta najviše L koraka, a korak je traženje deteta među najviše 26 braće.</p>
        <p>Ovo je najbolja složenost od svih: DP nad prefiksima ima L² po mestu, jer svaki kandidat hešira iz početka.</p>
        <p><b>Memorija, O(D + n)</b>: najviše jedan čvor po slovu rečnika, svaki od 12 bajtova, plus niz reach.</p>`],
      ["Zašto ne niz od 26 dece", `
        <p>Uobičajeni trie čuva niz od 26 veza u svakom čvoru. Za 1.000 reči od 20 slova to je 20.000 čvorova po 104 bajta, dva megabajta koja treba zauzeti i obrisati u svakom pozivu. U probnom merenju je to bilo oko 2,7 puta sporije od spiska braće. Spisak braće troši 12 bajtova po čvoru, a traženje deteta prođe najviše 26 braće, obično jedno ili dvoje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi su u jednom ${code("Vec<Node>")}, a veze su indeksi ${code("u32")}, ne pokazivači. Nema ${code("Box")} ni pozajmljivanja.</li>
        <li>Indeks 0 je koren, i nikad nije nečije dete, pa 0 može da znači „nema“. Tako ${code("Node")} nema ${code("Option")}.</li>
        <li>${code("..empty")} popunjava ostala polja strukture iz uzorka.</li>
        <li>${code("Vec::with_capacity")} unapred zauzme mesta za najviše D + 1 čvor, pa niz ne raste usput.</li></ul>`],
    ],
  };

  LC.start({
    number: 139, title: "Word Break", difficulty: "Srednje", url: "https://leetcode.com/problems/word-break/",
    meta: {
      date: "2026-12-17",
      card: "rastavljanje-na-reci",
      summary: "Da li se tekst bez razmaka može iseći na reči iz rečnika.",
      topics: ["Recursion", "Strings"],
      techniques: ["DP over prefixes", "Dynamic programming", "Brute force", "Memoization", "Recursion"],
      structures: ["HashSet", "String", "Trie", "Vec"],
      rust: ["any and all", "if let", "is_some_and and is_none_or", "strip_prefix", "with_capacity", "Slice"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }, { id: "w", label: "rečnik", size: 36 }],
      presets: [
        { label: "LeetCode 3: catsandog", values: { s: "catsandog", w: "cats, dog, sand, and, cat" } },
        { label: "LeetCode 1: leetcode", values: { s: "leetcode", w: "leet, code" } },
        { label: "LeetCode 2: ponovljena reč", values: { s: "applepenapple", w: "apple, pen" } },
        { label: "Pohlepno greši", values: { s: "cars", w: "car, ca, rs" } },
        { label: "Zamka za grubu silu", values: { s: "aaaaaaab", w: "a, aa, aaa, aaaa" } },
        { label: "Duga i kratka reč", values: { s: "aaaaaaa", w: "aaaa, aaa" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"|"$/g, "");
        if (!/^[a-z]+$/.test(s)) throw new Error("s: bar jedno malo slovo a–z, bez razmaka.");
        if (s.length > MAX) throw new Error(`s: za prikaz najviše ${MAX} slova.`);
        const words = [...new Set(v.w.replace(/[[\]"']/g, " ").split(/[\s,]+/).filter(Boolean))];
        if (!words.length) throw new Error("rečnik: bar jedna reč.");
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("rečnik: samo mala slova a–z.");
        if (words.length > MAX_WORDS) throw new Error(`rečnik: za prikaz najviše ${MAX_WORDS} reči.`);
        if (words.join("").length > MAX_LETTERS) throw new Error(`rečnik: za prikaz najviše ${MAX_LETTERS} slova ukupno.`);
        return { s, words };
      },
      random(rnd) {
        const letters = "ab".slice(0, 1 + Math.floor(rnd() * 2)) + (rnd() < 0.3 ? "c" : "");
        const word = (most) => Array.from({ length: 1 + Math.floor(rnd() * most) }, () => letters[Math.floor(rnd() * letters.length)]).join("");
        const words = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => word(4)))];
        return { s: word(MAX), words };
      },
      /** Svi načini da se postave rezovi među slova. */
      valid({ s, words }, v) {
        for (let m = 0; m < 1 << (s.length - 1); m++) {
          let from = 0, good = true;
          for (let i = 1; i <= s.length && good; i++) if (i === s.length || (m >> (i - 1)) & 1) { good = words.includes(s.slice(from, i)); from = i; }
          if (good) return v === true;
        }
        return v === false;
      },
    },
    scenes: [task, brute, memo, dp, trie],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["sentence", "200 kratkih reči"], ["dict1000", "1.000 reči do 20 slova"], ["trap", "zamka aaa…ab"]],
      race: [20, 100, 300],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Za svaku dužinu se smenjuje 8 različitih ulaza. 200 kratkih reči: reči od 3 do 8 nasumičnih slova, a tekst je slepljen od njih i odsečen na tačnu dužinu. 1.000 reči: isto, sa rečima od 5 do 20 slova. Zamka: <code>aaa…ab</code> sa rečima <code>a</code> do deset slova <code>a</code> i jednom rečju od 20 slova <code>b</code>; rasporeda nema. Kopiranje ulaza i oslobađanje rečnika se ne mere. Gruba sila je u zamci merena do 20 slova. Zadatak dozvoljava do 300 slova i 1.000 reči.",
      verdictTitle: "Izabrano: trie i DP unapred",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const t = at("trap", 300), d = at("dict1000", 300), d10 = at("dict1000", 10), sn = at("sentence", 300), g = at("trap", 20);
        const names = { brute_force: "gruba sila", memo: "pamćenje", prefix_dp: "DP nad prefiksima" }, kinds = { sentence: "kratke reči", dict1000: "1.000 reči", trap: "zamka" };
        const loses = Object.keys(kinds).flatMap((l) => {
          const rows = bench[l].map((b) => { const k = Object.keys(names).filter((p) => b[p] != null).sort((p, q) => b[p] - b[q])[0]; return { b, k }; }).filter(({ b, k }) => b[k] < b.trie * 0.9);
          return rows.length ? [`${kinds[l]}, za n od ${num(rows[0].b.n)} do ${num(rows.at(-1).b.n)}`] : [];
        });
        return `<p>Najbolja složenost, O(D + n · L): proveravanje kandidata je jedan korak niz stablo, a ne heširanje celog komada. U zamci od 300 slova traje ${us(t.trie)}.</p>
        <ul><li><b>Zašto ne DP nad prefiksima:</b> L² po mestu. U zamci od 300 slova je ${x(t.prefix_dp, t.trie)} puta sporiji (${us(t.prefix_dp)}).</li>
        <li><b>Zašto ne pamćenje:</b> na svakom mestu prolazi ceo rečnik, pa je složenost O(n · m · L). U zamci je ${x(t.memo, t.trie)} puta sporije. Na rečniku od 1.000 nasumičnih reči je brže od trie-a (${us(d.memo)} za 300 slova), jer većina reči otpadne na prvom slovu, ali ta prednost zavisi od rečnika.</li>
        <li><b>Zašto ne gruba sila:</b> u zamci od samo 20 slova traje ${us(g.brute_force)}, a izabrano ${us(g.trie)}.</li>
        <li><b>Gde izabrano gubi:</b> kad je rečnik velik, a tekst kratak. Stablo od 1.000 reči se pravi duže nego što ostala rešenja završe ceo posao: za 1.000 reči i 300 slova DP nad prefiksima traje ${us(d.prefix_dp)}, a trie ${us(d.trie)}; za 10 slova gruba sila ${us(d10.brute_force)}, a trie ${us(d10.trie)}. Gde je neko drugo rešenje brže za više od 10 %: ${loses.length ? loses.join("; ") : "nigde"}. Na kratkim rečima i 300 slova trie je opet najbrži (${us(sn.trie)}).</li></ul>`;
      },
      article: [
        ["Isti DP, četiri načina da se nađe sledeća reč", `
          <table><thead><tr><th>rešenje</th><th>kako nađe reči na mestu j</th><th>cena po mestu</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>proba svaku reč, bez pamćenja</td><td>m · L, ali mesto se obilazi mnogo puta</td></tr>
          <tr><td>pamćenje</td><td>proba svaku reč, jednom po mestu</td><td>m · L</td></tr>
          <tr><td>DP nad prefiksima</td><td>hešira svaki komad do dužine L</td><td>L²</td></tr>
          <tr><td>trie</td><td>jedan hod niz stablo</td><td>L</td></tr></tbody></table>
          <p>Stanje je u sva četiri isto: mesto u tekstu. Razlika je samo u tome koliko košta pitanje „koje reči počinju ovde“.</p>`],
        ["Zašto je složenost presudila", `
          <p>Pravilo izbora prvo gleda najgori slučaj. U zamci, gde je svako mesto dostižno, trie je jedini koji ne radi više od jednog koraka po slovu kandidata, i tu je višestruko najbrži.</p>
          <p>Cena toga je pravljenje stabla. Na nasumičnom rečniku od 1.000 reči stablo ima oko 12.000 čvorova, a traženje deteta u gornjim nivoima prolazi dugačke spiskove braće. DP nad prefiksima tu plaća samo 1.000 heširanja. Ako se isti rečnik koristi za mnogo tekstova, stablo se pravi jednom i ta mana nestaje.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Jedan tekst, velik rečnik:</b> DP nad prefiksima. Skup reči se pravi brže od stabla.</li>
          <li><b>Mnogo tekstova, isti rečnik:</b> trie, napravljen jednom.</li>
          <li><b>Mali rečnik, kratak tekst:</b> pamćenje. Nema heširanja ni stabla, pa je u merenju uz grubu silu najbrže, a za razliku od nje ne zaluta u zamci.</li>
          <li><b>Na razgovoru:</b> DP nad prefiksima, uz rečenicu o najdužoj reči i o tome zašto trie skida jedan faktor L.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u širinu po mestima.</b> Mesta su čvorovi, reči su grane, i pita se da li je kraj dostižan iz 0. To je isti posao kao DP unapred, samo sa redom umesto petlje redom.</li>
          <li><b>DP od kraja ka početku.</b> Ista petlja, samo za ostatke umesto početaka.</li>
          <li><b>Skup dužina reči.</b> Umesto svih dužina do L probaju se samo one koje postoje u rečniku. Pomaže kad je rečnik od nekoliko dužina, a ne menja složenost.</li>
          <li><b>Kotrljajući heš.</b> Heš komada ${code("s[j..k+1]")} se dobija iz heša ${code("s[j..k]")} za jedan korak, pa i to daje L po mestu. Zbog sudara se pogodak mora proveriti, a to vraća L² u najgorem slučaju.</li>
          <li><b>Aho-Korasik.</b> Jedan prolaz kroz tekst nalazi sve pojave svih reči. Isplati se tek kad je tekst mnogo duži od 300 slova.</li></ul>`],
      ],
    },
  });
})();
