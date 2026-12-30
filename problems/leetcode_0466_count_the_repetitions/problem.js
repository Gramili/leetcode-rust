// Count The Repetitions: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const q = (w) => `„${LC.esc(w)}“`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const copies = (n) => `${n} ${plural(n, "kopija", "kopije", "kopija")}`;
  const wordsText = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const MAX_WORD = 6, MAX_LONG = 36, MAX_N1 = 12, MAX_N2 = 4;

  // ---------- račun ----------
  /** Hod slovo po slovo: šta je uzeto, i dokle se u s2 stiglo posle svakog slova. */
  function walk({ s1, n1, s2 }) {
    const long = s1.repeat(n1), taken = [], total = [0];
    let sum = 0;
    [...long].forEach((c, i) => {
      const hit = c === s2[sum % s2.length];
      taken.push(hit ? { place: sum % s2.length, word: Math.floor(sum / s2.length) } : null);
      if (hit) sum++;
      if ((i + 1) % s1.length === 0) total.push(sum);
    });
    return { long, taken, total, sum, words: Math.floor(sum / s2.length) };
  }
  const result = (input) => Math.floor(walk(input).words / input.n2);
  const missing = ({ s1, s2 }) => [...s2].find((c) => !s1.includes(c));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const CW = 20, LX = (n) => (W - n * CW) / 2;
  /** Ceo dugačak tekst; iznad prvog slova svake kopije je njen redni broj. */
  function longText(input, look, y = 42) {
    const long = input.s1.repeat(input.n1), x0 = LX(long.length), a = input.s1.length;
    return [...long].flatMap((c, i) => [
      ...(i % a ? [] : [label("cn" + i / a, x0 + i * CW + 9, y - 7, i / a + 1, { anchor: "middle", size: 11 })]),
      mark.cell("L" + i, x0 + i * CW, y, CW - 2, 28, c, { size: 14, state: look(i) }),
    ]);
  }
  /** Reč s2, sa rednim brojevima mesta ispod. */
  const wanted = (s2, look, x, y, w = 38) => [...s2].map((c, i) => mark.cell("s" + i, x + i * w, y, w - 4, 32, c, { size: 17, state: look(i), sub: String(i) }));
  const shade = (t) => (t ? (t.word % 2 ? "active" : "found") : "dim");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko puta jedan ponovljen tekst staje u drugi", height: 330,
    lead: "Reč <b>s1</b> napisana <b>n1</b> puta zaredom je dugačak tekst. Iz njega sme da se briše. Koliko puta zaredom može da ostane reč <b>s2</b> napisana <b>n2</b> puta?",
    frames(input) {
      const { s1, n1, s2, n2 } = input, r = walk(input), ans = result(input), f = [], none = missing(input);
      f.push({ say: `Dugačak tekst je ${q(s1)} napisano ${n1} ${plural(n1, "put", "puta", "puta")}, ukupno ${letters(s1.length * n1)}. Traženi tekst je ${q(s2)} napisano ${n2} ${plural(n2, "put", "puta", "puta")}.` });
      if (none) {
        f.push({ miss: none, say: `Slova ${code(none)} nema u ${q(s1)}, pa ga nema ni u dugačkom tekstu, ma koliko kopija bilo.` });
        f.push({ miss: none, done: true, answer: 0, say: "Reč se ne može dobiti nijednom. Odgovor je <b>0</b>." });
        return f;
      }
      f.push({ upto: 1, say: r.words ? `Slova se uzimaju redom, svako <b>čim naiđe</b>. Tako se prva reč ${q(s2)} završi što ranije, i za ostale ostaje najviše teksta. Slova između se brišu.` : `Slova se uzimaju redom, čim naiđu. Nijedna cela reč ${q(s2)} se ne završi. Uzeto: ${letters(r.sum)}, a treba ih ${s2.length}.` });
      if (r.words > 1) f.push({ upto: r.words, say: `Posle prve reči odmah počinje druga, i to usred kopije ako treba. Ukupno je završeno <b>${wordsText(r.words)}</b>. Dve boje se smenjuju da se vidi gde koja počinje.` });
      const place = range(n1 + 1).map((c) => r.total[c] % s2.length), again = place.findIndex((p, i) => i < n1 && place.indexOf(p) < i);
      f.push({ upto: r.words + 1, places: true, say: `Ispod svake kopije je mesto u ${q(s2)} koje se na njenom početku čeka. ${again > 0 ? `Pred kopijom ${again + 1} je isti broj kao pred kopijom ${place.indexOf(place[again]) + 1}. Odatle sve mora da ide isto, jer je i reč pred nama ista.` : "Ovde se nijedan broj ne ponavlja, jer je kopija malo. Mesta ima samo " + s2.length + ", pa bi se ponovio čim bi kopija bilo više."}`, again: again > 0 ? place[again] : null });
      f.push({ upto: r.words, done: true, answer: ans, say: `Jedan traženi tekst troši ${n2} ${plural(n2, "reč", "reči", "reči")}. Od ${r.words} ih se napravi ${r.words} / ${n2} = <b>${ans}</b>${r.words % n2 ? `, a ${plural(r.words % n2, "ostaje", "ostaju", "ostaje")} ${wordsText(r.words % n2)} viška` : ""}.` });
      return f;
    },
    draw(f, input) {
      const { s1, n1, s2, n2 } = input, r = walk(input), a = s1.length, x0 = LX(a * n1);
      const m = [label("h0", 20, 18, `s1 = ${s1}, n1 = ${n1}`)];
      m.push(...longText(input, (i) => (f.miss ? "dim" : f.upto == null ? "idle" : r.taken[i] && r.taken[i].word < f.upto ? shade(r.taken[i]) : "dim"), 52));
      if (f.places) range(n1).forEach((c) => m.push(mark.cell("p" + c, x0 + c * a * CW, 96, a * CW - 2, 26, r.total[c] % s2.length, { size: 14, state: r.total[c] % s2.length === f.again ? "compare" : "seen" })));
      m.push(label("h1", W / 2, 164, `traženi tekst: s2 = ${s2}, n2 = ${n2}`, { anchor: "middle" }));
      const all = s2.repeat(n2), w = 26, sx = (W - all.length * w) / 2;
      [...all].forEach((c, i) => m.push(mark.cell("t" + i, sx + i * w, 178, w - 2, 30, c, { size: 15, state: f.miss ? (c === f.miss ? "compare" : "dim") : f.done && f.answer ? "found" : "idle" })));
      if (f.upto != null || f.miss) m.push(center("w", 256, `celih reči s2: ${f.miss ? 0 : Math.min(f.upto, r.words)}`));
      if (f.done) m.push(center("d", 300, `odgovor: ${f.answer}`, { size: 22 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dugačak tekst se dobije kad se s1 napiše n1 puta bez razmaka. Neka je T reč s2 napisana n2 puta. Traži se najveći broj m takav da T napisano m puta zaredom može da ostane kad se iz dugačkog teksta obrišu neka slova. Redosled preostalih slova se ne menja, pa je to pitanje o ${concept("podniz", "podnizu")} koji sme da preskače.</p>
        <pre>s1 = acb, n1 = 4    acb acb acb acb
s2 = ab,  n2 = 2    a b a b a b a b   ->  4 reči ab, dakle 2 puta abab</pre>
        <p>Reči imaju od 1 do 100 malih engleskih slova, a n1 i n2 su do 1.000.000. Dugačak tekst zato ume da ima 100 miliona slova.</p>`],
      ["Prvo pojednostavljenje: n2 se rešava na kraju", `
        <p>T napisano m puta je isto što i s2 napisano m · n2 puta. Dovoljno je zato izbrojati koliko reči s2 staje, pa podeliti sa n2. Ostatak se odbacuje: započet traženi tekst se ne računa.</p>`],
      ["Zašto se slovo uzima čim naiđe", `
        <p>Uzmimo bilo koji ispravan izbor mesta. Prvo slovo u njemu može da se zameni prvim takvim slovom u tekstu: ono je na istom mestu ili ranije, pa ostali izbori i dalje stoje iza njega. Isto važi za drugo slovo, i tako redom. ${concept("pohlepni-izbor", "Pohlepni izbor")} zato nikad ne prođe gore od najboljeg. Isti dokaz, sa slikom, stoji kod zadatka <a href="../leetcode_0392_is_subsequence/index.html#zadatak">Is Subsequence</a>.</p>`],
      ["Ključno zapažanje", `
        <p>Šta će se desiti od početka neke kopije zavisi samo od toga <b>koje se slovo reči s2 čeka</b>. Nije važno koja je to kopija po redu, ni koliko je reči dosad gotovo. Takvih mesta ima najviše 100, a kopija do milion. Neko mesto zato mora da se ponovi, i to najkasnije posle 100 kopija: to je ${concept("golubiji-princip", "golubiji princip")}.</p>
        <p>Isto važi i kad se strane zamene. Šta će se desiti od početka neke reči s2 zavisi samo od mesta u s1 na kom je ona počela, a i takvih ima najviše 100.</p>`],
      ["Zamke", `
        <ul><li><b>Slovo kog nema u s1.</b> Odgovor je 0. Rešenje koje skače na sledeće takvo slovo mora to da proveri, inače nema gde da skoči.</li>
        <li><b>n1 manje od n2.</b> Odgovor ne mora da bude 0: iz ${q("abab")} napisanog 2 puta izlazi ${q("ab")} čak 4 puta.</li>
        <li><b>s2 duže od s1.</b> Jedna reč se tada skuplja kroz više kopija.</li>
        <li><b>Krug koji ne počinje od prve kopije.</b> U početnom primeru se mesta 0, 2 i 4 jave samo jednom, a tek onda se smenjuju 1 i 3. Ko krug računa od prve kopije, dobije pogrešan broj.</li>
        <li><b>Deljenje po kopijama.</b> Ne sme se izračunati koliko reči staje u jednu kopiju pa pomnožiti sa n1: reč često počinje u jednoj, a završi se u drugoj kopiji.</li></ul>`],
      ["Srodni zadaci", `<p>Ista ideja, sa redovima ekrana umesto kopija, je u zadatku <a href="../leetcode_0418_sentence_screen_fitting/index.html">Sentence Screen Fitting</a>. Ponavljanje stanja se koristi i kod decimala razlomka, <a href="../leetcode_0166_fraction_to_decimal/index.html">Fraction to Recurring Decimal</a>, i kod zbira kvadrata cifara, <a href="../leetcode_0202_happy_number/index.html">Happy Number</a>.</p>`],
    ],
  };

  // ---------- 1. slovo po slovo ----------
  const plain = {
    id: "slovo_po_slovo", tab: "1. Slovo po slovo", name: "Slovo po slovo", file: "letter_by_letter", technique: ["Simulation", "Greedy"], title: "Ceo dugačak tekst, i dva brojača", height: 290,
    time: "O(n · K)", space: "O(1)",
    lead: "Kroz dugačak tekst se prolazi slovo po slovo, a da se on nigde ne napiše. Pamti se samo koje se slovo reči s2 čeka i koliko je celih reči gotovo.",
    pro: "Nema pripreme ni pomoćne memorije; za jednu kopiju je najbrže, a često i za deset", con: "Prolazi svih n1 kopija, a to može biti 100 miliona slova",
    why: [["Prednost", "Direktno prati pohlepni izbor, pa je dobar uzor za proveru ostalih."], ["Mana", "Istu kopiju, sa istim mestom na početku, obrađuje iznova hiljadama puta."]],
    frames(input) {
      const { s1, n1, s2, n2 } = input, r = walk(input), a = s1.length, f = [], told = {}, slow = Math.min(n1, Math.max(2, Math.ceil(5 / a)));
      let sum = 0;
      f.push({ pos: -1, sum, hl: ["let (mut place, mut words) = (0, 0);"], say: `Čeka se prvo slovo reči ${q(s2)}, a to je ${code(s2[0])}. Gotovih reči još nema.` });
      for (let i = 0; i < a * slow; i++) {
        const hit = r.taken[i], c = r.long[i], wait = s2[sum % s2.length];
        if (hit) sum++;
        const end = hit && sum % s2.length === 0;
        f.push({ pos: i, sum, hl: end ? ["words += 1;", "place = 0;"] : hit ? ["place += 1;"] : ["if letter == s2[place] {"], say: `${i % a === 0 && i ? `Počinje ${i / a + 1}. kopija, a brojači ostaju kakvi jesu. ` : ""}${hit ? `Slovo ${code(c)} je baš ono koje se čeka, pa se uzima.${end ? ` Reč ${q(s2)} je gotova, ukupno ${sum / s2.length}, i ponovo se čeka njeno prvo slovo.` : ` Sada se čeka ${code(s2[sum % s2.length])}.`}` : `Slovo ${code(c)} nije ono koje se čeka (${code(wait)}), pa se preskače.${never(told, "skip", " U zadatku to znači da se briše.")}`}` });
      }
      for (let c = slow; c < n1; c++) {
        const before = sum; sum = r.total[c + 1];
        f.push({ pos: (c + 1) * a - 1, from: c * a, sum, hl: ["for &letter in s1 {"], say: `${c + 1}. kopija: čekalo se slovo ${code(s2[before % s2.length])}, a kopija je donela ${letters(sum - before)}. Gotovih reči ima ${Math.floor(sum / s2.length)}.${never(told, "fast", " Program i dalje ide slovo po slovo; na slici je od sada cela kopija odjednom.")}` });
      }
      f.push({ pos: a * n1, sum, done: true, answer: Math.floor(r.words / n2), hl: ["words / n2"], say: `Pređen je ceo dugačak tekst, ${letters(a * n1)}. Gotovih reči je ${r.words}, a jedan traženi tekst ih troši ${n2}: ${r.words} / ${n2} = <b>${Math.floor(r.words / n2)}</b>.` });
      return f;
    },
    draw(f, input) {
      const { s2, n2 } = input, r = walk(input), from = f.from ?? f.pos;
      const m = [label("h0", 20, 18, "dugačak tekst; uzeta slova su obojena po rečima")];
      m.push(...longText(input, (i) => (i > f.pos ? "idle" : !f.done && i >= from ? (r.taken[i] ? "compare" : "ghost") : shade(r.taken[i])), 52));
      m.push(label("h1", 60, 128, f.done ? "s2" : "s2; istaknuto je slovo koje se čeka"), ...wanted(s2, (i) => (!f.done && i === f.sum % s2.length ? "active" : i < f.sum % s2.length ? "found" : "idle"), 60, 140));
      m.push(label("h2", 480, 128, "celih reči"), mark.cell("w", 480, 140, 80, 40, Math.floor(f.sum / s2.length), { size: 20, state: f.done ? "found" : "seen" }));
      m.push(center("d", 258, f.done ? `odgovor: ${r.words} / ${n2} = ${f.answer}` : f.pos < 0 ? "pre prvog slova" : `pređeno slova: ${f.pos + 1}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("simulacija", "simulacija")} pohlepnog izbora. Dugačak tekst nije potrebno napisati: dve petlje, po kopijama i po slovima reči s1, daju ista slova istim redom.</p>`],
      ["Zašto je tačno", `<p>Svako slovo se uzima čim naiđe, pa se svaka reč s2 završi najranije što može. Kad se cela reč završi, ${code("place")} se vrati na 0, i sledeća počinje od sledećeg slova. Tako reč sme da počne u jednoj kopiji i da se završi u drugoj.</p>`],
      ["Zašto se tekst ne pravi", `<p>${code("s1.repeat(n1)")} bi za najveći ulaz zauzeo 100 MB, a odgovor bi bio isti.</p>`],
      ["Složenost", `<p>Neka je n dužina reči s1, a K broj kopija, dakle n1. <b>Vreme, O(n · K)</b>: najviše 100 · 1.000.000 slova. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("as-bytes", "as_bytes")} daje pristup slovu po rednom broju. Sva slova su od a do z, pa je jedan bajt jedno slovo.</li><li>${code("words")} je najviše 100 miliona, i staje u ${code("i32")}. Tip se određuje sam, iz povratne vrednosti funkcije.</li><li>Deljenje celih pozitivnih brojeva odbacuje ostatak, a baš to i treba.</li></ul>`],
    ],
  };

  // ---------- 2. kopija po kopija ----------
  /** Prva kopija pred kojom se mesto ponovi; null kad ih je premalo. */
  function copyLoop(input) {
    const { total } = walk(input), b = input.s2.length, seen = {};
    for (let c = 0; c < input.n1; c++) { const p = total[c] % b; if (p in seen) return { first: seen[p], copy: c }; seen[p] = c; }
    return null;
  }
  const byCopies = {
    id: "kopije", tab: "2. Kopija po kopija", name: "Ponavljanje po kopijama s1", file: "copy_cycle", technique: ["Cycle and stride", "Pigeonhole principle", "Simulation"], title: "Kad se pred kopijom čeka isto mesto, ostatak se izračuna", height: 330,
    time: "O(m · n)", space: "O(m)",
    lead: "Kopije se prolaze slovo po slovo, ali se pred svakom zapiše koje se mesto u s2 čeka. Čim se neko mesto pojavi drugi put, zna se koliko kopija traje krug i koliko slova donosi, pa se sve ostalo izračuna.",
    pro: "Broj kopija više ne utiče na vreme: prođe se najviše 100 kopija", con: "I u tih nekoliko kopija prolazi kroz slova koja ne trebaju",
    why: [["Prednost", "Najviše |s2| kopija, a u kodu je samo jedna provera više nego u prolazu slovo po slovo."], ["Mana", "Kad se u kopiji uzme samo pokoje slovo, ostalo je prazan hod."]],
    frames(input) {
      const { s1, n1, s2, n2 } = input, b = s2.length, { total } = walk(input), loop = copyLoop(input), f = [], told = {}, stop = loop ? loop.copy : n1;
      f.push({ known: 0, hl: ["taken.push(0);", "let mut seen = vec![None; s2.len()];"], say: `Pre prve kopije je uzeto 0 slova, i čeka se mesto 0. Za svako od ${b} mesta u ${q(s2)} se pamti pred kojom kopijom se prvi put čekalo.` });
      for (let c = 0; c < stop; c++) {
        const got = total[c + 1] - total[c];
        f.push({ known: c + 1, hl: ["seen[place] = Some(copy);", "taken.push(total);"], say: `${c + 1}. kopija: čeka se mesto ${total[c] % b}, a to još nije viđeno. Prolazak kroz ${q(s1)} donese ${letters(got)}, ukupno ${total[c + 1]}. ${never(told, "mod", `Sledeće mesto je ostatak pri deljenju sa ${b}: `)}${total[c + 1]} mod ${b} = ${total[c + 1] % b}.` });
      }
      if (!loop) {
        const t = total[n1];
        f.push({ known: n1, note: `${t} / ${b} / ${n2}`, done: true, answer: Math.floor(Math.floor(t / b) / n2), hl: ["(taken[n1] / s2.len() / n2) as i32"], say: `Kopija više nema, a nijedno mesto se nije ponovilo. Uzeto: ${letters(t)}. To je ${wordsText(Math.floor(t / b))} ${q(s2)}, a kad se podeli sa ${n2}, <b>${Math.floor(Math.floor(t / b) / n2)}</b>.` });
        return f;
      }
      const { first, copy } = loop, period = copy - first, left = n1 - copy, gain = total[copy] - total[first], turns = Math.floor(left / period), rest = left % period, whole = turns * gain, part = total[first + rest] - total[first], sum = total[copy] + whole + part, words = Math.floor(sum / b), base = { known: copy, first, copy };
      f.push({ ...base, note: `krug: ${copies(period)}, ${letters(gain)}`, hl: ["if let Some(first) = seen[place] {"], say: `Pred ${copy + 1}. kopijom se čeka mesto ${total[copy] % b}, a isto se čekalo i pred ${first + 1}. kopijom. Od istog mesta ista reč uzima ista slova, pa se dalje sve <b>ponavlja</b>: na ${period === 1 ? "svaku kopiju" : `${period} ${plural(period, "kopiju", "kopije", "kopija")}`} po ${letters(gain)}.${first ? ` Kopije pre ${first + 1}. nisu u krugu.` : ""}` });
      f.push({ ...base, note: `celi krugovi: ${turns} · ${gain} = ${whole}`, hl: ["let whole = left / period * (total - taken[first]);"], say: turns ? `Ostalo je još ${copies(left)}. U njih ${plural(turns, "staje", "staju", "staje")} ${turns} ${plural(turns, "ceo krug", "cela kruga", "celih krugova")}, i to je ${turns} · ${gain} = ${letters(whole)}. Isto toliko posla bi bilo i za milion kopija.` : `Ostalo je još ${copies(left)}, manje od jednog kruga. Celih krugova nema, pa se ovde dodaje 0.` });
      f.push({ ...base, rest, note: `ostatak: ${part}`, hl: ["let part = taken[first + left % period] - taken[first];"], say: rest ? `${plural(rest, "Preostaje", "Preostaju", "Preostaje")} ${copies(rest)}. Koliko se u ${rest === 1 ? "njoj" : "njima"} uzme, već piše na početku kruga: ${total[first + rest]} − ${total[first]} = ${part}.` : "Posle celih krugova ne preostaje nijedna kopija, pa je i ostatak 0." });
      f.push({ ...base, note: `${sum} / ${b} / ${n2}`, done: true, answer: Math.floor(words / n2), hl: ["return ((total + whole + part) / s2.len() / n2) as i32;"], say: `Ukupno ${total[copy]} + ${whole} + ${part} = ${letters(sum)}. To je ${wordsText(words)} ${q(s2)}, a sa n2 = ${n2} odgovor je <b>${Math.floor(words / n2)}</b>. Pređeno je ${copies(copy)} od ${n1}.` });
      return f;
    },
    draw(f, input) {
      const { s1, n1, s2 } = input, { total } = walk(input), b = s2.length, cw = 54, x0 = (W - (n1 + 1) * cw) / 2, a = s1.length, r = walk(input);
      const m = [label("h0", 20, 18, "dugačak tekst; svetlo je ono što nije pregledano")];
      m.push(...longText(input, (i) => (i < f.known * a ? shade(r.taken[i]) : "ghost"), 52));
      m.push(label("h1", 20, 106, "uzeto slova pre kopije, a ispod mesto koje se čeka"));
      range(n1 + 1).forEach((c) => {
        const on = c <= f.known, mark2 = f.copy != null && (c === f.first || c === f.copy), inside = f.copy != null && c > f.first && c < f.copy, x = x0 + c * cw, ghost = !on;
        const state = ghost ? "ghost" : mark2 ? "compare" : inside ? "active" : c === f.known && !f.done ? "active" : "seen";
        m.push(label("c" + c, x + 25, 176, c < n1 ? `${c + 1}.` : "kraj", { anchor: "middle", size: 12 }));
        m.push(mark.cell("t" + c, x, 184, cw - 4, 30, on ? total[c] : "", { size: 16, state }), mark.cell("p" + c, x, 218, cw - 4, 30, on ? total[c] % b : "", { size: 16, state: f.rest && c === f.first + f.rest ? "found" : state }));
      });
      if (f.copy != null) m.push(mark.arc("back", x0 + f.first * cw + 25, x0 + f.copy * cw + 25, 160, { state: "compare", lift: 24 }));
      if (f.note) m.push(center("n", 280, f.note));
      if (f.done) m.push(center("d", 314, `odgovor: ${f.answer}`, { size: 22 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Prolaz slovo po slovo radi isti posao iznova. Pred svakom kopijom je važan samo jedan mali broj, mesto u s2 koje se čeka. Kad se on ponovi, ponavlja se i sve posle njega. To je ${concept("ciklus-i-korak", "krug")}: nađe se njegova dužina i dobit, pa se celi krugovi preskoče jednim množenjem.</p>`],
      ["Zašto se mora ponoviti", `<p>Mesta ima onoliko koliko i slova u s2, najviše 100. Pred prvih 101 kopija zato dvaput stoji isto mesto. To je ${concept("golubiji-princip", "golubiji princip")}. Granica se i dostiže: kad je s1 slovo a napisano 99 puta, a s2 isto slovo 100 puta, svaka kopija pomera mesto za jedan unazad i obiđe svih 100.</p>`],
      ["Kopije pre kruga", `<p>Prvo mesto ne mora da bude u krugu. Za s1 = ${q("aba")} i s2 od 99 slova a i jednog b, mesta su prvo 0, 2, 4, … 98, a tek onda počinje krug od neparnih. Pre kruga prođe 50 kopija, i krug ima još 50. Zato se uz svako mesto pamti <b>pred kojom kopijom</b> je viđeno, a ne samo da je viđeno.</p>`],
      ["Račun posle ponavljanja", `<p>Preostale kopije se podele na cele krugove i ostatak. Celi krugovi donose ${code("taken[copy] − taken[first]")} svaki. Ostatak je kraći od kruga, pa je njegova dobit razlika dva već zapisana broja.</p>`],
      ["Slovo kog nema", `<p>Ne treba posebna provera. Mesto na kom je takvo slovo se nikad ne napusti, pa se ponovi odmah, sa dobiti 0. Zbir slova ne stigne do cele reči i odgovor je 0.</p>`],
      ["Složenost", `<p>Neka je n dužina reči s1, a m dužina reči s2. <b>Vreme, O(m · n)</b>: najviše m kopija po n slova, dakle 10.000. <b>Memorija, O(m)</b>: dva niza od najviše m + 1 polja.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("if-let", "if let")} u istom redu proverava da li je mesto viđeno i vadi redni broj kopije.</li><li>${code("left / period * (…)")} se računa sleva: prvo broj celih krugova, pa množenje. Obrnut redosled bi dao drugačiji broj.</li><li>${concept("with-capacity", "Vec::with_capacity")} odmah zauzme mesto za najviše |s2| + 1 brojeva, pa se niz ne seli dok raste.</li></ul>`],
    ],
  };

  // ---------- 3. skokovi po stepenima dvojke ----------
  function levels({ s1, n1, s2 }) {
    const b = s2.length;
    let jump = range(b).map((p) => { let c = 0; for (const x of s1) if (x === s2[(p + c) % b]) c++; return c; });
    const out = [jump];
    for (let k = n1; (k = Math.floor(k / 2)) > 0; ) { const old = jump; jump = range(b).map((p) => old[p] + old[(p + old[p]) % b]); out.push(jump); }
    return out;
  }
  const lifting = {
    id: "udvostrucavanje", tab: "3. Skokovi 1, 2, 4, 8", name: "Skokovi po stepenima dvojke", file: "doubling", technique: ["Binary lifting", "Doubling"], title: "Skok za jednu kopiju, pa za dve, pa za četiri", height: 390,
    time: "O(m · n + m log K)", space: "O(m)",
    lead: "Za <b>svako</b> mesto u s2 se izračuna koliko slova donese jedna kopija. Dva takva skoka zaredom su skok za dve kopije, dva ta su skok za četiri. Broj n1 se onda sastavi od stepena dvojke.",
    pro: "Ne traži se krug; ista tabela odgovara i na mnogo pitanja sa različitim n1", con: "Računa i za mesta na koja se nikad ne stigne, pa je priprema uvek puna",
    why: [["Prednost", "Broj koraka je unapred poznat i ne zavisi od toga gde krug počinje."], ["Mana", "Za reči od po 100 slova priprema ima 10.000 poređenja i kad bi krug bio nađen odmah."]],
    frames(input) {
      const { s1, n1, s2, n2 } = input, b = s2.length, L = levels(input), f = [], told = {};
      f.push({ level: 0, cols: 0, total: 0, left: n1, hl: ["let mut jump: Vec<usize> = (0..len)"], say: `Tabela ima po jednu kolonu za svako mesto u ${q(s2)}. U prvi red ide koliko slova uzme <b>jedna</b> kopija ${q(s1)} kad se na njenom početku čeka to mesto.` });
      range(b).forEach((p) => f.push({ level: 0, cols: p + 1, now: p, total: 0, left: n1, hl: ["if letter == s2[place] {", "count += 1;"], say: `Kad se čeka mesto ${p}, slovo ${code(s2[p])}, jedna kopija uzme ${letters(L[0][p])}. Posle nje se čeka mesto ${(p + L[0][p]) % b}.${p === 0 ? " Kopija se prolazi slovo po slovo, kao i dosad." : ""}` }));
      let total = 0, left = n1;
      for (let k = 0; ; k++) {
        const size = 2 ** k;
        if (left % 2) {
          const p = total % b, got = L[k][p];
          total += got;
          f.push({ level: k, cols: b, use: p, total, left, hl: ["if left % 2 == 1 {", "total += jump[total % len];"], say: `Ostatak ${left} je neparan, pa se skok od ${size} ${plural(size, "kopije", "kopije", "kopija")} koristi. Čeka se mesto ${p}, a tu u tabeli piše ${got}. Ukupno je uzeto ${total}.` });
        } else f.push({ level: k, cols: b, skip: true, total, left, hl: ["if left % 2 == 1 {"], say: `Ostatak ${left} je paran, pa se skok od ${size} ${plural(size, "kopije", "kopije", "kopija")} preskače.${never(told, "skip", " Te kopije će pokriti neki duži skok.")}` });
        left = Math.floor(left / 2);
        if (!left) break;
        const p = 0, mid = (p + L[k][p]) % b;
        f.push({ level: k + 1, cols: b, made: true, from: p, mid, total, left, hl: ["let twice = |p: usize| jump[p] + jump[(p + jump[p]) % len];", "left /= 2;"], say: `Red za ${2 * size} ${plural(2 * size, "kopiju", "kopije", "kopija")} nastaje iz reda za ${size}. Za mesto 0: prvi skok donese ${L[k][p]} i stane na mesto ${mid}, a drugi odande donese ${L[k][mid]}. Zajedno ${L[k][p]} + ${L[k][mid]} = ${L[k + 1][p]}.${never(told, "all", " Isto tako za ostala mesta.")} Ostatak se prepolovi na ${left}.` });
      }
      const words = Math.floor(total / b);
      f.push({ level: L.length - 1, cols: b, total, left: 0, done: true, answer: Math.floor(words / n2), hl: ["return (total / len) as i32 / n2;"], say: `Svi delovi broja ${n1} su iskorišćeni. Uzeto: ${letters(total)}. To je ${wordsText(words)} ${q(s2)}, a podeljeno sa ${n2} daje <b>${Math.floor(words / n2)}</b>.` });
      return f;
    },
    draw(f, input) {
      const { s2, n1 } = input, b = s2.length, L = levels(input), cw = 62, x0 = 170, m = [label("h0", x0, 18, "slovo reči s2 koje se čeka, i njegovo mesto")];
      [...s2].forEach((c, p) => m.push(mark.cell("s" + p, x0 + p * cw, 28, cw - 6, 30, c, { size: 17, state: p === f.now || p === f.use ? "active" : "idle", sub: String(p) })));
      L.forEach((row, k) => {
        const y = 96 + k * 46, size = 2 ** k;
        m.push(label("l" + k, x0 - 14, y + 21, `${size} ${plural(size, "kopija", "kopije", "kopija")}`, { anchor: "end", size: 13 }));
        row.forEach((v, p) => {
          const on = k < f.level || (k === f.level && p < f.cols), source = f.made && k === f.level - 1 && (p === f.from || p === f.mid);
          const state = !on ? "ghost" : source ? "compare" : k === f.level && (p === f.use || p === f.now) ? "active" : f.made && k === f.level ? (p === f.from ? "found" : "active") : k === f.level && !f.skip && !f.done ? "idle" : "seen";
          m.push(mark.cell(`j${k}.${p}`, x0 + p * cw, y, cw - 6, 32, on ? v : "", { size: 16, state }));
        });
      });
      m.push(label("h1", 570, 18, "n1 u stepenima dvojke"));
      L.forEach((_, k) => { const bit = Math.floor(n1 / 2 ** k) % 2, past = f.done || k < f.level || (k === f.level && (f.use != null || f.skip)); m.push(mark.cell("b" + k, 590, 96 + k * 46, 90, 32, bit ? `+ ${2 ** k}` : "ne treba", { size: bit ? 16 : 13, state: past ? (bit ? "found" : "dim") : "idle" })); });
      m.push(center("n", 328, `uzeto slova: ${f.total}`));
      m.push(center("d", 370, f.done ? `odgovor: ${f.answer}` : `ostatak broja kopija: ${f.left}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Jedna kopija je korak koji zavisi samo od mesta u s2. Kad su poznati koraci iz svih mesta, dva koraka zaredom su opet takav korak, samo dvostruko duži. To je ${concept("binarno-podizanje", "Binary lifting")}, poseban oblik ${concept("udvostrucavanje", "udvostručavanja")}. Za milion kopija je dovoljno 20 redova tabele.</p>`],
      ["Zašto je tačno", `<p>Broj n1 je zbir različitih stepena dvojke. Skokovi te dužine zajedno pokriju tačno n1 kopija. Redosled nije važan, jer su sve kopije iste: skok od jedne pa od osam kopija daje isto što i obrnuto.</p>`],
      ["Mesto se ne pamti posebno", `<p>Tabela sadrži samo broj uzetih slova. Mesto posle skoka je staro mesto plus taj broj, u krug kroz s2: ${code("(p + jump[p]) % len")}. Isti broj zato služi i kao zbir i kao pomeraj.</p>`],
      ["Kada je ovo bolje od kruga", `<p>Za jedno pitanje ume da bude uporedivo tek kad krug obiđe skoro sva mesta. Prava prednost je kad se za iste dve reči pita mnogo različitih n1. Tada se redovi sačuvaju, i svako pitanje traži najviše 20 čitanja.</p>`],
      ["Složenost", `<p>Neka je n dužina s1, m dužina s2, a K = n1. <b>Vreme, O(m · n + m log K)</b>: prvi red prođe celu reč s1 iz svakog od m mesta, a svaki sledeći ima m sabiranja. <b>Memorija, O(m)</b>, jer se čuva samo poslednji red.</p>`],
      ["Detalji u Rustu", `<ul><li>Novi red mora da nastane iz celog starog, pa se skuplja u nov ${code("Vec")}. Upis u isti niz bi kasnijim mestima podmetnuo već udvostručene brojeve.</li><li>Zatvaranje ${code("twice")} čita ${code("jump")}, a u istom redu se u njega upisuje novi niz. To je dozvoljeno jer ${code("collect")} završi sve čitanje pre dodele, i posudba je tada gotova.</li><li>Poslednji red ima najviše 2¹⁹ · 100 slova, oko 52 miliona, pa zbir staje u svaki uobičajen tip.</li></ul>`],
    ],
  };

  // ---------- 4. sledeće slovo ----------
  function nextTable(s1) {
    const a = s1.length;
    return range(a).map((p) => Object.fromEntries([...new Set(s1)].map((x) => { let q2 = p; while (s1[q2 % a] !== x) q2++; return [x, (q2 + 1) % a]; })));
  }
  /** Reči s2 redom: gde koja počinje, koliko je dotad potrošeno, i koja slova je uzela. */
  function wordRun(input) {
    const { s1, n1, s2 } = input, a = s1.length, after = nextTable(s1), budget = a * n1, spent = [0], paths = [], seen = {};
    let place = 0, copy = 0;
    for (;;) {
      const w = spent.length - 1;
      if (spent[w] > budget) return { spent, paths, budget, over: true, words: w - 1 };
      if (place in seen) {
        const first = seen[place], cost = spent[w] - spent[first], left = budget - spent[w], turns = Math.floor(left / cost), rest = left % cost;
        const more = spent.slice(first).filter((s) => s - spent[first] <= rest).length - 1;
        return { spent, paths, budget, first, word: w, cost, left, turns, rest, more, words: w + turns * (w - first) + more };
      }
      seen[place] = w;
      const path = [];
      for (const x of s2) { const next = after[place][x], wrap = next <= place; if (wrap) copy++; path.push({ x, from: place, to: next, wrap, end: copy * a + next }); place = next; }
      paths.push(path); spent.push(copy * a + place);
    }
  }
  const jumping = {
    id: "sledece_slovo", tab: "4. Skok na slovo", name: "Skok na sledeće slovo, reč po reč s2", file: "next_letter", best: true, technique: ["Cycle and stride", "Backward DP", "Pigeonhole principle", "Greedy"], title: "Umesto kopija broje se reči, a troši se budžet slova", height: 470,
    time: "O(m · n)", space: "O(n)",
    lead: "Unapred se izračuna gde je od svakog mesta u s1 sledeće a, sledeće b… Zato se slova koja ne trebaju ni ne gledaju. Krug se traži sa druge strane: po mestu u <b>s1</b> na kom počinje nova reč <b>s2</b>.",
    pro: "Za svako uzeto slovo jedan skok, ma koliko nepotrebnih bilo između", con: "Tabela se plati i kad je kopija samo nekoliko",
    why: [["Zašto je izabrano", "Ista najbolja složenost kao krug po kopijama. U najgorem slučaju je blizu njega, a kad je kopija mnogo i dosta slova ne treba, višestruko brže."], ["Kada gubi", "Za malo kopija, i kad se svako slovo uzima: tada nema šta da se preskoči."]],
    frames(input) {
      const { s1, n1, s2, n2 } = input, a = s1.length, r = wordRun0(input), f = [], told = {};
      const none = missing(input);
      if (none) {
        f.push({ rows: a, hl: ["let mut row = [NONE; 32];"], say: `Prvi prolaz kroz ${q(s1)} unazad beleži gde je prvo pojavljivanje svakog slova.` });
        f.push({ rows: a, none, done: true, answer: 0, hl: ["return 0;"], say: `Slova ${code(none)} nema: u redu je ostala oznaka ${code("NONE")}. Skok na njega ne postoji, pa je odgovor odmah <b>0</b>.` });
        return f;
      }
      f.push({ rows: a, hl: ["let mut row = [NONE; 32];"], say: `Prvi prolaz ide kroz ${q(s1)} <b>unazad</b> i za svako slovo zabeleži mesto odmah iza njegovog prvog pojavljivanja. Posle kraja reči dolazi nova kopija, pa se kraj piše kao 0. Sva slova reči ${q(s2)} postoje.` });
      for (let p = a - 1; p >= 0; p--) f.push({ rows: p, fill: p, hl: ["after[p] = row;"], say: `Red za mesto ${p}: isti je kao red za ${p === a - 1 ? "početak sledeće kopije" : `mesto ${p + 1}`}, osim za slovo ${code(s1[p])} koje stoji baš tu. Iza njega je mesto ${(p + 1) % a}${p === a - 1 ? ", dakle početak nove kopije" : ""}.${never(told, "t", " Tako svaki red košta jedno kopiranje, bez ikakvog traženja.")}` });
      r.paths.forEach((path, w) => {
        if (w === 0) path.forEach((s, k) => f.push({ rows: 0, w, k: k + 1, jump: s, hl: s.wrap ? ["copies += usize::from(next <= place);"] : ["let next = usize::from(after[place][usize::from(x - b'a')]);"], say: `Od mesta ${s.from} sledeće ${code(s.x)} vodi na mesto ${s.to}.${s.wrap ? ` To nije dalje od ${s.from}, pa je počela nova kopija.${never(told, "wrap", " Tako se prelazak vidi iz samog skoka.")}` : ""} Dosad potrošeno: ${letters(s.end)} dugačkog teksta.` }));
        const start = path[0].from, end = r.spent[w + 1];
        f.push({ rows: 0, w, k: path.length, closed: true, hl: ["seen[place] = Some(word);", "spent.push(copies * len + place);"], say: w === 0 ? `Prva reč ${q(s2)} je gotova. Počela je na mestu 0, a dosad je potrošeno ${end} od ${r.budget} slova.${end > r.budget ? " To je više nego što ih ima." : ""}` : `${w + 1}. reč počinje na mestu ${start} u ${q(s1)}. Tu dosad nijedna nije počela. Posle ${letters(s2.length)}, dakle isto toliko skokova, potrošeno je ukupno ${end} od ${r.budget}.` });
      });
      if (r.over) {
        f.push({ rows: 0, w: r.paths.length - 1, k: s2.length, closed: true, over: true, done: true, answer: Math.floor(r.words / n2), hl: ["break word - 1;"], say: `Slova ima samo ${r.budget}, a za ${wordsText(r.words + 1)} treba ${r.spent.at(-1)}. Poslednja reč ne staje, pa ih je ${r.words}. Sa n2 = ${n2} odgovor je <b>${Math.floor(r.words / n2)}</b>.` });
        return f;
      }
      const base = { rows: 0, w: r.paths.length - 1, k: s2.length, closed: true, first: r.first, word: r.word }, per = r.word - r.first, at = r.spent[r.first] % a;
      f.push({ ...base, note: `krug: ${wordsText(per)}, košta ${letters(r.cost)}`, hl: ["if let Some(first) = seen[place] {", "let cost = spent[word] - spent[first];"], say: `Sledeća reč bi počela na mestu ${at}, a tu je već počela ${r.first + 1}. reč. Odatle se sve ponavlja: na svakih ${letters(r.cost)} dugačkog teksta ${plural(per, "dolazi", "dolaze", "dolazi")} ${wordsText(per)}.` });
      f.push({ ...base, note: `ostalo ${r.left}: ${r.turns} · ${per} = ${r.turns * per}`, hl: ["let whole = left / cost * (word - first);"], say: `Broj reči koje treba proći nije poznat, ali jeste <b>budžet</b>: ${r.budget} − ${r.spent[r.word]} = ${letters(r.left)}. Celih krugova u to ${plural(r.turns, "staje", "staju", "staje")} ${r.turns}, i to je još ${wordsText(r.turns * per)}.` });
      f.push({ ...base, rest: r.more, note: `u ostatak od ${r.rest} staje još ${r.more}`, hl: ["let more = spent[first..].partition_point(fits) - 1;"], say: `Ostatak budžeta je sada ${r.rest}, manje od cene kruga. Na početku kruga već piše koliko košta prvih nekoliko reči, pa se binarnom pretragom nađe koliko ih staje: ${r.more}.` });
      f.push({ ...base, note: `${r.word} + ${r.turns * per} + ${r.more} = ${r.words}`, done: true, answer: Math.floor(r.words / n2), hl: ["(words / n2 as usize) as i32"], say: `Ukupno ${wordsText(r.words)} ${q(s2)}, a jedan traženi tekst ih troši ${n2}: odgovor je <b>${Math.floor(r.words / n2)}</b>. Napravljeno je samo ${r.word * s2.length} ${plural(r.word * s2.length, "skok", "skoka", "skokova")}.` });
      return f;
    },
    draw(f, input) {
      const { s1, n1, s2 } = input, a = s1.length, r = wordRun0(input), total = a * n1, m = [label("h0", 20, 18, "dugačak tekst; uzeta slova su obojena po rečima")];
      const hit = {};
      r.paths.forEach((path, w) => path.forEach((s, k) => { if (f.w != null && (w < f.w || (w === f.w && k < f.k)) && s.end <= total) hit[s.end - 1] = { word: w, now: f.jump && w === f.w && k === f.k - 1 }; }));
      const reached = f.w == null ? 0 : r.paths[f.w][f.k - 1].end;
      m.push(...longText(input, (i) => (hit[i]?.now ? "compare" : hit[i] ? shade(hit[i]) : i < reached ? "dim" : "ghost"), 52));
      // tabela: kolone su mesta u s1, redovi slova reči s2
      const xs = [...new Set(s2)], cw = 50, x0 = 100, y0 = 142, table = nextTable(s1);
      m.push(label("h1", 20, 112, "s1 i mesto; ispod: gde se stigne posle slova"));
      [...s1].forEach((c, p) => m.push(mark.cell("a" + p, x0 + p * cw, y0 - 18, cw - 6, 26, `${p} ${c}`, { size: 14, state: p === f.fill || f.jump?.from === p ? "active" : "idle" })));
      xs.forEach((x, i) => {
        const y = y0 + 16 + i * 30;
        m.push(mark.cell("x" + x, 44, y, 38, 26, x, { size: 15, state: f.jump?.x === x ? "active" : f.none === x ? "compare" : "idle" }));
        range(a).forEach((p) => { const on = p >= f.rows, v = table[p][x]; m.push(mark.cell(`n${x}.${p}`, x0 + p * cw, y, cw - 6, 26, on ? v ?? "nema" : "", { size: 14, state: !on ? "ghost" : f.jump?.x === x && f.jump.from === p ? "compare" : f.fill === p ? (s1[p] === x ? "found" : "active") : "seen" })); });
      });
      // reči: početak i potrošeno
      m.push(label("h2", 440, 112, "reč"), label("h3", 500, 112, "počinje na"), label("h4", 610, 112, "potrošeno pre nje"));
      const shown = f.w == null ? 1 : f.w + (f.closed ? 2 : 1), last = r.first != null ? r.word : r.paths.length;
      r.spent.slice(0, shown).forEach((v, w) => {
        const y = 124 + w * 32, state = f.first != null && (w === f.first || w === f.word) ? "compare" : f.first != null && w > f.first ? "active" : w === shown - 1 && !f.done ? "active" : "seen";
        m.push(label("w" + w, 466, y + 19, w < last || r.first != null ? `${w + 1}.` : "kraj", { anchor: "end", size: 13 }), mark.cell("b" + w, 500, y, 80, 28, v % a, { size: 15, state }), mark.cell("e" + w, 610, y, 80, 28, v, { size: 15, state: f.over && w === last ? "compare" : f.rest && w === f.first + f.rest ? "found" : state }));
      });
      m.push(center("n", 408, f.none ? `slova ${f.none} nema u s1` : f.over ? `${r.spent.at(-1)} > ${r.budget}` : f.jump ? `potrošeno ${f.jump.end} od ${total}` : f.note ?? `budžet: ${n1} · ${a} = ${total} slova`));
      if (f.done) m.push(center("d", 450, `odgovor: ${f.answer}`, { size: 22 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Dva poboljšanja u odnosu na krug po kopijama:</p><ol><li><b>Skok umesto hoda.</b> Tabela kaže gde je od svakog mesta u s1 prvo sledeće traženo slovo. Sve između se preskoči.</li><li><b>Reči umesto kopija.</b> Pošto se sada korača po slovima reči s2, prirodno je pratiti gde u s1 počinje svaka nova reč. Kad dve počnu na istom mestu, sve posle njih je isto.</li></ol>`],
      ["Kako nastaje tabela", `<p>Ide se unazad. Od mesta p se do sledećeg slova x stiže isto kao od mesta p + 1, osim ako je x baš na mestu p. Zato je red kopija reda iza sebe, sa jednim promenjenim poljem. To je ${concept("dp-unazad", "dinamičko programiranje unazad")}, kao i u zadatku <a href="../leetcode_0392_is_subsequence/index.html#tabela">Is Subsequence</a>. Ovde se posle kraja nastavlja od početka, pa poslednji red mora da zna prva pojavljivanja u celoj reči. Njih skupi prvi prolaz.</p>`],
      ["Kako se broje kopije", `<p>Tabela vraća mesto <b>iza</b> uzetog slova. Ako je ono manje ili jednako prethodnom, prešlo se preko kraja reči. Jednakost je važna: od mesta 1 do sledećeg slova na mestu 0 se obiđe cela reč i opet stigne na 1. Isto je i kad s1 ima samo jedno slovo, pa je svako mesto 0.</p>
        <p>Kad je uzeto poslednje slovo reči s1, mesto je 0, a brojač kopija je već porastao. Potrošeno je tada tačno ceo broj kopija, kako i treba.</p>`],
      ["Budžet umesto broja koraka", `<p>Kod kruga po kopijama se zna koliko ih je: n1. Ovde se ne zna koliko će reči biti, jer se baš to i traži. Zna se samo da sme da se potroši n1 · |s1| slova. Zato se deli <b>ostatak budžeta cenom kruga</b>. Ono što preostane je manje od cele cene, a koliko još reči tu staje piše u nizu ${code("spent")}: cene rastu, pa ih ${concept("partition-point", "partition_point")} nađe polovljenjem.</p>`],
      ["Zašto se mora ponoviti", `<p>Mesta u s1 ima najviše 100, pa se od prvih 101 reči bar dve počinju na istom. Kad je s1 slovo a napisano 100 puta, a s2 isto slovo 99 puta, počeci su 0, 99, 98, … i obiđu se sva mesta. To je najgori slučaj, sa 9.900 skokova.</p>`],
      ["Složenost", `<p>Neka je n dužina s1, a m dužina s2. <b>Vreme, O(m · n)</b>: tabela ima n redova stalne širine, a zatim najviše n reči po m skokova. <b>Memorija, O(n)</b>: tabela je 32 bajta po slovu reči s1, najviše 3.200 bajtova.</p>`],
      ["Detalji u Rustu", `<ul><li>Red ima 32 polja, a slova je 26. Tako se mesto u tabeli računa pomeranjem umesto množenjem, a red se kopira u jednom ili dva poteza.</li><li>Mesta su manja od 100, pa staju u ${code("u8")}. Vrednost ${code("NONE")} = 255 zato nikad nije pravo mesto.</li><li>${code("usize::from(next <= place)")} pretvara tačno i netačno u 1 i 0. Tako brojanje kopija ne traži grananje.</li><li>${code("break")} iz ${code("loop")} nosi vrednost, pa ceo ${code("loop")} daje broj reči.</li><li>${concept("any-i-all", "any")} proverava slova pre pravljenja cele tabele.</li></ul>`],
    ],
  };
  /** Kad nekog slova nema, reči se ne prave. */
  function wordRun0(input) { return missing(input) ? { spent: [0], paths: [], budget: input.s1.length * input.n1 } : wordRun(input); }

  LC.start({
    strict: true,
    number: 466, title: "Count The Repetitions", difficulty: "Teško", url: "https://leetcode.com/problems/count-the-repetitions/",
    meta: {
      date: "2026-12-30",
      card: "krug-u-lancu",
      summary: "Koliko puta zaredom ponovljena reč s2 može da se dobije brisanjem slova iz ponovljene reči s1.",
      topics: ["Strings", "Subsequence and subarray"],
      techniques: ["Backward DP", "Binary lifting", "Cycle and stride", "Doubling", "Greedy", "Pigeonhole principle", "Simulation"],
      structures: ["Array", "String", "Vec"],
      rust: ["any and all", "as_bytes", "const", "if let", "partition_point", "rev", "with_capacity"],
    },
    input: {
      fields: [{ id: "s1", label: "s1", size: 8 }, { id: "n1", label: "n1", size: 4 }, { id: "s2", label: "s2", size: 8 }, { id: "n2", label: "n2", size: 4 }],
      presets: [
        { label: "Krug tek posle tri kopije", values: { s1: "aba", n1: "12", s2: "aaaab", n2: "2" } },
        { label: "LeetCode 1", values: { s1: "acb", n1: "4", s2: "ab", n2: "2" } },
        { label: "LeetCode 2", values: { s1: "acb", n1: "1", s2: "acb", n2: "1" } },
        { label: "Obiđu se sva mesta", values: { s1: "aaa", n1: "11", s2: "aaaa", n2: "3" } },
        { label: "Mnogo slova koja ne trebaju", values: { s1: "xaxxxb", n1: "6", s2: "ba", n2: "1" } },
        { label: "Slovo kog nema", values: { s1: "ab", n1: "9", s2: "abc", n2: "1" } },
        { label: "n1 manje od n2", values: { s1: "abab", n1: "2", s2: "ab", n2: "3" } },
        { label: "Premalo kopija za krug", values: { s1: "a", n1: "4", s2: "aaaaaa", n2: "1" } },
      ],
      parse(v) {
        const s1 = v.s1.trim(), s2 = v.s2.trim(), n1 = v.n1.trim(), n2 = v.n2.trim();
        for (const [k, s] of [["s1", s1], ["s2", s2]]) if (!new RegExp(`^[a-z]{1,${MAX_WORD}}$`).test(s)) throw new Error(`${k}: za prikaz treba od 1 do ${MAX_WORD} malih slova a–z.`);
        if (!/^\d+$/.test(n1) || +n1 < 1 || +n1 > MAX_N1 || +n1 * s1.length > MAX_LONG) throw new Error(`n1: za prikaz treba od 1 do ${Math.min(MAX_N1, Math.floor(MAX_LONG / s1.length))} kopija reči od ${letters(s1.length)}.`);
        if (!/^\d+$/.test(n2) || +n2 < 1 || +n2 > MAX_N2) throw new Error(`n2: za prikaz treba ceo broj od 1 do ${MAX_N2}.`);
        return { s1, n1: Number(n1), s2, n2: Number(n2) };
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * 4), word = () => range(1 + Math.floor(rnd() * MAX_WORD)).map(() => "abcd"[Math.floor(rnd() * k)]).join("");
        const s1 = word();
        return { s1, n1: 1 + Math.floor(rnd() * Math.min(MAX_N1, Math.floor(MAX_LONG / s1.length))), s2: word(), n2: 1 + Math.floor(rnd() * MAX_N2) };
      },
      /** Nezavisno od scena: oba teksta se napišu, i proveri se da m staje, a m + 1 ne. */
      valid({ s1, n1, s2, n2 }, got) {
        const long = s1.repeat(n1), fits = (m) => { let at = 0; for (const c of s2.repeat(n2 * m)) { at = long.indexOf(c, at) + 1; if (!at) return false; } return true; };
        return Number.isInteger(got) && got >= 0 && fits(got) && !fits(got + 1);
      },
    },
    scenes: [task, plain, byCopies, lifting, jumping],
    compare: {
      nLabel: "n1",
      race: [1, 10, 100, 1000],
      layouts: [["cycle", "isto slovo, najduži krug"], ["tail", "najduži put do kruga"], ["few", "slučajna slova a–d"], ["many", "slučajna slova a–z"], ["short", "reči do 6 slova"]],
      benchNote: "Medijana 11 merenja, a za prolaz slovo po slovo od n1 = 100.000 naviše tri, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge reči, a sat se čita oko cele serije. Prvi raspored: s1 je isto slovo 90 do 99 puta, a s2 jednom više. Drugi: s2 je isto slovo 90 do 99 puta i još jedno drugo, a s1 ima 100 slova od kojih samo prva tri trebaju. Treći i četvrti: reči od po 100 slova. U vreme ulazi i oslobađanje obe reči.",
      verdictTitle: "Izabrano: skok na sledeće slovo, reč po reč s2",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1e6, kinds = { cycle: "isto slovo", tail: "dug put do kruga", few: "slova a–d", many: "slova a–z", short: "kratke reči" };
        const names = { letter_by_letter: "slovo po slovo", copy_cycle: "krug po kopijama", doubling: "skokovi po stepenima dvojke" };
        const row = (l) => { const r = at(l, N); return `<tr><td>${kinds[l]}</td><td>${t(r.letter_by_letter)}</td><td>${t(r.copy_cycle)}</td><td>${t(r.doubling)}</td><td>${t(r.next_letter)}</td></tr>`; };
        const loses = Object.keys(kinds).map((l) => { const items = bench[l].flatMap((r) => { const best = Object.keys(names).filter((k) => r[k] < r.next_letter * 0.9).sort((a, b) => r[a] - r[b])[0]; return best ? [`n1 = ${num(r.n)}: ${names[best]} ${t(r[best])} prema ${t(r.next_letter)}`] : []; }); return items.length ? `<li>${kinds[l]}: ${items.join("; ")}</li>` : ""; }).join("");
        const c = at("cycle", N), d = at("tail", N), e = at("many", N);
        return `<p>Najbolja složenost, O(m · n), i broj kopija ne utiče na nju. Za ${num(N)} kopija:</p>
        <table><thead><tr><th>raspored</th><th>slovo po slovo</th><th>krug po kopijama</th><th>stepeni dvojke</th><th>izabrano</th></tr></thead><tbody>${Object.keys(kinds).map(row).join("")}</tbody></table>
        <ul><li><b>Zašto ne krug po kopijama:</b> ista složenost. Kad se svako slovo uzima, odnos vremena izabranog prema njemu je ${x(c.next_letter, c.copy_cycle)}. Kad mnogo slova ne treba, krug po kopijama traje ${x(d.copy_cycle, d.next_letter)} puta duže (dug put do kruga), odnosno ${x(e.copy_cycle, e.next_letter)} puta duže (slova a–z).</li>
        <li><b>Zašto ne stepeni dvojke:</b> priprema prolazi celu reč s1 iz svakog mesta u s2, i kad se krug zatvori posle nekoliko kopija.</li>
        <li><b>Zašto ne slovo po slovo:</b> raste sa brojem kopija, do ${t(Math.max(...Object.keys(kinds).map((l) => at(l, N).letter_by_letter)))} za ${num(N)}.</li></ul>
        <p><b>Gde izabrano gubi za više od 10 %</b>, uz najbrže od ostalih rešenja:</p><ul>${loses || "<li>ni na jednoj merenoj veličini</li>"}</ul>`;
      },
      article: [
        ["Šta svako rešenje prolazi", `
          <table><thead><tr><th>rešenje</th><th>korak</th><th>najviše koraka</th></tr></thead><tbody>
          <tr><td>slovo po slovo</td><td>jedno slovo dugačkog teksta</td><td>100.000.000</td></tr>
          <tr><td>krug po kopijama</td><td>isto, ali najviše |s2| kopija</td><td>10.000</td></tr>
          <tr><td>stepeni dvojke</td><td>jedna kopija iz svakog mesta, pa 19 udvostručavanja</td><td>10.000 + 1.900</td></tr>
          <tr><td>skok na slovo</td><td>jedno <b>uzeto</b> slovo, najviše |s1| reči</td><td>10.000, uz tabelu od 100 redova</td></tr></tbody></table>`],
        ["Dve strane istog kruga", `<p>Dugačak tekst i niz reči s2 se kreću zajedno, pa se krug može tražiti na oba mesta. Po kopijama je stanje mesto u s2, i ima ih |s2|. Po rečima je stanje mesto u s1, i ima ih |s1|. Koji će se krug zatvoriti ranije zavisi od reči. Na rasporedu sa dugim putem do kruga se vidi krajnost: po kopijama se obiđe svih 100 mesta, a sve reči s2 posle prve počinju iza istog slova, pa se po rečima krug zatvori odmah.</p>`],
        ["Kad je kopija malo", `<p>Za jednu ili deset kopija se tabela i nizovi ne stignu isplatiti, i prolaz slovo po slovo je najčešće brži. Razlika je do nekoliko mikrosekundi. Kad se uz to uzima svako slovo (prvi raspored), ispred je i kod 100 kopija. Ako je i to bitno, može da se odluči unapred, po veličini n1 · |s1|. Ovde to nije urađeno, jer bi u kodu stajala dva rešenja.</p>`],
        ["Gde se isto sreće", `<p>Svaka simulacija sa malo stanja i velikim brojem koraka: raspored smena koji se ponavlja, trošenje zaliha po stalnom planu, simulacija mašine. Kad je zadat broj koraka, deli se on. Kad je zadat budžet, deli se budžet cenom kruga, kao ovde.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela po mestu, bez kruga.</b> Za svako mesto u s2 se zapamti šta uradi jedna kopija, pa se tabela čita n1 puta. Izmereno je kao ${code("copy_table")}. Za milion kopija to je milion čitanja, oko dve milisekunde, dok krug traje nekoliko desetina mikrosekundi ili manje.</li>
          <li><b>Skok na slovo uz krug po kopijama.</b> Isti skokovi, ali stanje na granici kopije. Traži pažnju kad skok pređe preko granice, a ne donosi ništa.</li>
          <li><b>Spori i brzi pokazivač.</b> ${concept("spori-i-brzi-pokazivac", "Nalazi krug")} bez pamćenja, ali kopije prolazi više puta. Za najviše 100 mesta memorija nije problem.</li></ul>`],
      ],
    },
  });
})();
