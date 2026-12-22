// Substring with Concatenation of All Words: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = 32, STEP = 36, TY = 56, RY = 118, GY = 158, BY = 214;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nWords = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const list = (a) => (a.length ? `[${a.join(", ")}]` : "[]");

  /** Različite reči redom kojim su date, i koliko se puta svaka traži. */
  const needOf = (words) => { const m = new Map(); for (const w of words) m.set(w, (m.get(w) ?? 0) + 1); return m; };
  /** Po definiciji: skini bilo koju reč sa početka, pa isto za ostatak. */
  const fits = (t, words) => !words.length || words.some((w, i) => t.startsWith(w) && words.indexOf(w) === i && fits(t.slice(w.length), words.filter((_, j) => j !== i)));
  const answerOf = ({ s, words }) => [...s].map((_, i) => i).filter((i) => fits(s.slice(i), words));
  const chunks = (t, k) => Array.from({ length: Math.floor(t.length / k) }, (_, i) => t.slice(i * k, i * k + k));

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const formula = (text) => (text ? [mark.text("formula", W / 2, 334, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const foundMark = (a) => mark.text("found", W / 2, 298, `nađeno: ${a.length ? a.join(", ") : "još ništa"}`, { anchor: "middle", cls: "label", size: 15 });
  const left = (s) => (W - s.length * STEP + STEP - C) / 2;
  /** Tekst, okvir prozora [l, r) i reči prozora ispod teksta. */
  function text(s, k, f, state) {
    const x0 = left(s), m = [];
    if (f.r > f.l) m.push(mark.cell("win", x0 + f.l * STEP - 4, TY - 4, (f.r - f.l) * STEP - STEP + C + 8, C + 8, "", { state: f.hit ? "found" : f.bad ? "compare" : "active" }));
    [...s].forEach((c, i) => m.push(mark.cell("c" + i, x0 + i * STEP, TY, C, C, c, { sub: i, size: 18, state: state?.(i) ?? (f.hit && i >= f.l && i < f.r ? "found" : f.r > f.l && i < f.l ? "dim" : "idle") })));
    for (const [at, st] of f.blocks ?? []) m.push(mark.cell("g" + at, x0 + at * STEP, GY, k * STEP - STEP + C, 32, s.slice(at, at + k), { size: 16, state: st }));
    return m;
  }
  /** Tabela reči: polje za svaku različitu reč, a ispod njega brojevi. */
  function table(label, words, sub, state) {
    const items = [...needOf(words).keys()], w = Math.max(84, items[0].length * 12 + 24), x0 = (W - items.length * (w + 8) + 8) / 2 + 36;
    return [mark.text("tl", x0 - 14, BY + 24, label, { anchor: "end", cls: "label", size: 15 }), ...items.map((c, i) => mark.cell("b" + i, x0 + i * (w + 8), BY, w, 36, c, { sub: sub(c, i), size: 17, state: state(c, i) }))];
  }
  const SHORT = ({ s, words }) => `Sve reči zajedno imaju ${letters(words.length * words[0].length)}, a tekst samo ${s.length}. Nijedan deo nije dovoljno dug.`;
  const DONE = (a) => (a.length ? `Rezultat je ${code(list(a))}.` : "Nijedan deo ne odgovara, pa je rezultat prazan niz.");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nađi mesta gde su sve reči spojene", height: 350,
    lead: "Dati su tekst <code>s</code> i spisak reči <code>words</code>, sve <b>iste dužine</b>. Vrati sva mesta na kojima počinje deo teksta nastao spajanjem svih tih reči, u bilo kom redosledu.",
    frames(input) {
      const { s, words } = input, k = words[0].length, total = k * words.length, ans = answerOf(input), need = needOf(words), f = [];
      const twice = [...need].find(([, n]) => n > 1);
      f.push({ l: 0, r: 0, found: [], say: `Traži se ${nWords(words.length)} od po ${letters(k)}: ${words.map(code).join(", ")}. Deo teksta mora da ima svaku od njih, jednu za drugom, bez ičega između. Dug je dakle tačno ${words.length} · ${k} = ${total}.${twice ? ` Reč ${code(twice[0])} je data ${twice[1]} puta, pa mora toliko puta i da se pojavi.` : ""}` });
      if (total <= s.length) {
        const known = (i) => chunks(s.slice(i, i + total), k).every((w) => need.has(w));
        const trap = [...s].findIndex((_, i) => i + total <= s.length && !ans.includes(i) && known(i));
        if (trap >= 0) f.push({ l: trap, r: trap + total, bad: true, found: [], blocks: chunks(s.slice(trap, trap + total), k).map((_, j) => [trap + j * k, "compare"]), say: `Zamka: od mesta ${trap} stoje samo tražene reči, ${chunks(s.slice(trap, trap + total), k).map(code).join(", ")}. Ipak nije pogodak, jer broj ponavljanja nije isti. Nije dovoljno proveriti da je svaka reč na spisku.` });
        ans.slice(0, 3).forEach((at, i) => f.push({ l: at, r: at + total, hit: true, found: ans.slice(0, i + 1), blocks: chunks(s.slice(at, at + total), k).map((_, j) => [at + j * k, "found"]), say: `Od mesta ${at}: ${chunks(s.slice(at, at + total), k).map(code).join(", ")}. Sve reči su tu, svaka tačno onoliko puta koliko treba.${i && at < ans[i - 1] + total ? " Pogoci smeju da se preklapaju." : ""}` }));
      }
      f.push({ l: 0, r: 0, found: ans, answer: ans, text: `odgovor: ${list(ans)}`, say: `${total > s.length ? SHORT(input) + " " : ""}${DONE(ans)} Redosled brojeva nije važan.` });
      return f;
    },
    draw(f, { s, words }) {
      const need = needOf(words);
      return [counter(`dužina teksta: ${s.length}`), ...text(s, words[0].length, f), ...table("traži se", words, (w) => `${need.get(w)}×`, () => "idle"), foundMark(f.found), ...formula(f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli kartice sa rečima. Poređaš ih u red kako god hoćeš, jednu do druge, i dobiješ jedan dugačak tekst. Gde se sve u <code>s</code> pojavljuje neki od tako dobijenih tekstova?</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>"barfoothefoobarman",       ["foo", "bar"]         ->  [0, 9]
"wordgoodgoodgoodbestword", ["word", "good", "best", "word"]  ->  []
"barfoofoobarthefoobarman", ["bar", "foo", "the"]  ->  [6, 9, 12]</pre>
        <p>U drugom primeru postoje sve reči, ali nigde zajedno u pravom broju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Sve reči su iste dužine.</b> Ovo je ključno. Zbog toga se zna gde koja reč počinje čim se zna početak celog dela.</li>
        <li><b>Tekst ima od 1 do 10.000 slova, reči ima od 1 do 5.000, a svaka je duga od 1 do 30.</b> Sve reči zajedno mogu da budu duže od teksta.</li>
        <li><b>Slova su mala engleska</b>, pa je svako jedan bajt.</li>
        <li><b>Redosled rezultata je slobodan.</b> Rešenja ovde vraćaju iste brojeve, ali ne uvek istim redom.</li></ul>`],
      ["Ne isprobavati redoslede", `
        <p>Za deset reči ima preko tri i po miliona redosleda. Srećom, redosled nije bitan. Dva dela teksta su jednako dobra ako imaju <b>iste reči isti broj puta</b>.</p>
        <p>Zato se pitanje „da li je ovo neki raspored kartica“ menja u pitanje „da li se brojevi slažu“. To je <a href="../../concepts/prebrojavanje.html">prebrojavanje</a>, i koriste ga skoro sva rešenja.</p>
        <p>Štaviše, dovoljno je proveriti da nijedna reč nije <b>suvišna</b>. Deo ima tačno onoliko reči koliko ih je traženo. Ako nijedne nema previše, nijedna ne može ni da nedostaje.</p>`],
      ["Četiri rešenja", `
        <ol><li>Gruba sila: za svaki početak prebroj reči od nule.</li>
        <li>Zbir otisaka: svaku reč zameni jednim brojem i poredi zbirove.</li>
        <li>Klizni prozor: pomeri se za celu reč, pa dodaj jednu i izbaci jednu.</li>
        <li>Reči kao brojevi: isti prozor, ali se svaka reč traži u mapi samo jednom.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Ponovljene reči.</b> Skup umesto mape gubi podatak koliko puta je reč data.</li>
        <li><b>Pomeranje samo za celu reč od početka.</b> Pogodak može da počne na bilo kom mestu. U tekstu <code>xfoobar</code> je na mestu 1, i prozor koji kreće od 0 i skače za tri ga nikad ne vidi.</li>
        <li><b>Preklapanje.</b> Posle pogotka se ne preskače ceo deo, jer sledeći može da počne već od njegove druge reči.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki početak prebroj reči od nule", height: 350,
    time: "O(m · n)", space: "O(m)",
    lead: "Svaki deo teksta prave dužine iseče se na reči. One se broje, i čim neke bude previše, prelazi se na sledeći početak.",
    pro: "Kratko, i sporo samo kad tekst liči na traženi", con: "Susedni počeci ponovo broje skoro iste reči",
    why: [["Prednost", "Na običnom tekstu se stane već na prvoj nepoznatoj reči."], ["Mana", "Za svaki početak se pravi nova mapa i sve se broji od nule."]],
    frames(input) {
      const { s, words } = input, k = words[0].length, total = k * words.length, need = needOf(words), f = [], found = [];
      let reads = 0, deep = false;
      f.push({ l: 0, r: 0, reads, found: [], seen: {}, hl: ["*need.entry(word.as_bytes())"], say: `Prvo se prebroji koliko se puta svaka reč traži. <code>entry</code> nađe mesto za reč, <code>or_insert(0)</code> ga napravi ako ga nema, i broj se poveća za jedan.` });
      if (total > s.length) return [...f, { l: 0, r: 0, reads, found: [], seen: {}, answer: [], text: "odgovor: []", hl: ["for (start, window) in"], say: `${SHORT(input)} <code>windows</code> ne daje ništa, pa je rezultat prazan niz.` }];
      for (let start = 0; start + total <= s.length; start++) {
        const seen = {}, blocks = [];
        let over = null;
        for (let at = start; at < start + total; at += k) {
          const w = s.slice(at, at + k); reads++;
          if (need.has(w)) seen[w] = (seen[w] ?? 0) + 1;
          if ((seen[w] ?? 1) > (need.get(w) ?? 0)) { over = w; blocks.push([at, "compare"]); break; }
          blocks.push([at, "seen"]);
        }
        if (!over) {
          found.push(start);
          f.push({ l: start, r: start + total, hit: true, reads, seen, blocks: blocks.map(([a]) => [a, "found"]), found: [...found], hl: ["if fits {", "found.push(start as i32);"], text: `pogodak na mestu ${start}`, say: `Početak ${start}: nijedna reč nije suvišna. Pošto ih ima tačno ${words.length}, nijedna ni ne nedostaje, pa je ovo pogodak.` });
        } else {
          const n = blocks.length;
          f.push({ l: start, r: start + total, bad: true, over, reads, seen, blocks, found: [...found], hl: ["*count <= need.get(word)"], text: need.has(over) ? `${over}: ${seen[over]} > ${need.get(over)}` : `${over} se ne traži`,
            say: `Početak ${start}: ${need.has(over) ? `reč ${code(over)} se pojavila ${seen[over]}. put, a traži se ${need.get(over)}×.` : `${n === 1 ? "već prva reč" : `${n}. reč`}, ${code(over)}, nije na spisku.`} <code>all</code> tu staje.${n > 1 && !deep ? ` Prethodne reči su prebrojane uzalud, i biće brojane ponovo od mesta ${start + k}.` : ""}` });
          if (n > 1) deep = true;
        }
      }
      f.push({ l: 0, r: 0, reads, seen: {}, found, answer: found, text: `odgovor: ${list(found)}`, hl: ["for (start, window) in"], say: `Pregledani su svi počeci, uz ${reads} ${plural(reads, "pročitanu reč", "pročitane reči", "pročitanih reči")}. ${DONE(found)}` });
      return f;
    },
    draw(f, { s, words }) {
      const need = needOf(words);
      return [counter(`pročitanih reči: ${f.reads}`), ...text(s, words[0].length, f), ...table("broj", words, (w) => `${f.seen[w] ?? 0} od ${need.get(w)}`, (w) => (f.hit ? "found" : w === f.over ? "compare" : f.seen[w] ? "seen" : "idle")), foundMark(f.found), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Deo teksta koji tražimo ima poznatu dužinu: broj reči puta dužina reči. Za svaki početak ga isečemo na reči i uporedimo brojeve sa traženim.</p>
        <p>Ne mora da se čeka kraj. Čim neke reči bude više nego što treba, taj početak otpada. Nepoznata reč se traži nula puta, pa je suvišna već prvi put, i ne mora da bude poseban slučaj.</p>`],
      ["Zašto je tačno", `
        <p>Ako je deo pogodak, svake reči ima tačno koliko treba, pa provera nigde ne stane. Obrnuto, ako provera prođe do kraja, svake reči ima <b>najviše</b> koliko treba, a ukupno ih je tačno koliko treba. Da ijedna nedostaje, neke druge bi moralo da bude previše.</p>`],
      ["Gde je rasipanje", `
        <p>Delovi koji počinju na mestima 0 i 3 za reči od tri slova imaju sve zajedničko osim prve i poslednje reči. Ovde se za svaki sve broji od nule. Treće i četvrto rešenje uklanjaju baš to.</p>`],
      ["Složenost", `
        <p>Neka je n dužina teksta, a m ukupna dužina svih reči. <b>Vreme, O(m · n)</b>: za svaki od najviše n početaka pročita se do m slova. Za tekst od 10.000 slova i reči koje zajedno imaju 5.000 to je oko 25 miliona pročitanih slova, uz računanje heša za svaku reč.</p>
        <p><b>Memorija, O(m)</b>, za mape.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/entry.html"><code>entry</code></a> jednom pretragom i nađe i po potrebi napravi mesto u mapi.</li>
        <li>Ključevi su <code>&amp;[u8]</code>, pogledi na tekst i na reči. Nijedno slovo se ne kopira.</li>
        <li><a href="../../concepts/chunks-exact.html"><code>chunks_exact</code></a> seče deo na susedne reči, a <a href="../../concepts/windows.html"><code>windows</code></a> daje sve početke, sa preklapanjem.</li>
        <li><code>all</code> prekida čim zatvorenje vrati <code>false</code>.</li></ul>`],
    ],
  };

  // ---------- 2. zbir otisaka ----------
  const MASK = (1n << 64n) - 1n;
  const printOf = (w) => [...w].reduce((h, c) => { const x = ((h ^ BigInt(c.charCodeAt(0))) * 0x9e3779b97f4a7c15n) & MASK; return x ^ (x >> 32n); }, 0n);
  const hex = (v) => (v & 0xfffn).toString(16).padStart(3, "0");
  const prints = {
    id: "otisci", tab: "2. Zbir otisaka", name: "Zbir otisaka", file: "fingerprint_sum", title: "Reči postanu brojevi, a redosled ne menja zbir", height: 350,
    time: "O(m · n)", space: "O(n)",
    lead: "Svaka reč se pretvori u veliki broj, otisak. Dva dela sa istim rečima imaju isti zbir otisaka, ma kako reči bile poređane.",
    pro: "Pomeranje prozora je jedno sabiranje i jedno oduzimanje", con: "Svaki pogodak mora da se potvrdi, a kad ih je mnogo, to pojede svu prednost",
    why: [["Prednost", "Nema nijedne mape, pa je na običnom tekstu ubedljivo najbrže."], ["Mana", "Na tekstu u kom je skoro svako mesto pogodak potvrde dominiraju."]],
    frames(input) {
      const { s, words } = input, k = words[0].length, total = k * words.length, f = [], found = [];
      const target = words.reduce((a, w) => (a + printOf(w)) & MASK, 0n), all = Array.from({ length: Math.max(0, s.length - k + 1) }, (_, i) => printOf(s.slice(i, i + k)));
      let slid = false, missed = false;
      f.push({ l: 0, r: 0, found: [], hl: ["target = target.wrapping_add"], target, say: `Otisci traženih reči se saberu. Pravi otisci imaju 64 bita, a ovde se vide samo poslednje tri heksadekadne cifre: ${[...needOf(words)].map(([w, n]) => `${code(w)} je ${hex(printOf(w))}${n > 1 ? ` (${n}×)` : ""}`).join(", ")}. Traženi zbir se završava na ${hex(target)}.` });
      f.push({ l: 0, r: 0, found: [], p: true, target, hl: ["let prints: Vec<u64>"], say: all.length ? `Isti račun za reč koja počinje na svakom mestu teksta. Broj ispod slova je otisak reči koja tu počinje. Posle ovoga slova trebaju samo za potvrdu.` : "Tekst je kraći od jedne reči, pa nema nijednog otiska." });
      for (let off = 0; off < k; off++) {
        let sum = 0n;
        for (let at = off; at < all.length; at += k) {
          sum = (sum + all[at]) & MASK;
          const start = at + k - total, base = { p: true, target, sum, at, off };
          if (start < 0) { f.push({ ...base, l: off, r: at + k, found: [...found], hl: ["sum = sum.wrapping_add(prints[at]);", "let Some(start) ="], text: "prozor još nije pun", say: `${at === off ? `Prolaz za ostatak ${off}: reči počinju na ${off}, ${off + k}, ${off + 2 * k}… ` : ""}Ulazi ${code(s.slice(at, at + k))}. ${at === off && !off ? `Prozor još nema ${nWords(words.length)}, pa nema šta da se poredi.` : "Još nije dovoljno reči."}` }); continue; }
          const ok = sum === target;
          if (ok) {
            found.push(start);
            f.push({ ...base, l: start, r: at + k, hit: true, blocks: chunks(s.slice(start, at + k), k).map((_, j) => [start + j * k, "found"]), found: [...found], hl: ["if sum == target {", "window.sort_unstable();", "if window == sorted {"], text: `zbirovi su isti: ${hex(sum)}`, say: `Ulazi ${code(s.slice(at, at + k))} i zbir je jednak traženom. ${found.length === 1 ? "Različite reči bi izuzetno retko mogle da daju isti zbir, pa se pogodak potvrđuje: reči prozora se sortiraju i uporede sa sortiranim traženim." : "Potvrda sortiranjem prolazi."} Mesto ${start} ulazi u rezultat.` });
          } else {
            f.push({ ...base, l: start, r: at + k, bad: true, found: [...found], hl: ["sum = sum.wrapping_add(prints[at]);", "if sum == target {"], text: `${hex(sum)} ≠ ${hex(target)}`, say: `${at === off ? `Prolaz za ostatak ${off}. ` : ""}Ulazi ${code(s.slice(at, at + k))}. Zbir nije jednak traženom, pa ovo sigurno nije pogodak.${missed ? "" : " Ni jedno slovo nije poređeno."}` });
            missed = true;
          }
          sum = (sum - all[start]) & MASK;
          if (!slid && at + k < all.length) { f.push({ ...base, sum, l: start + k, r: at + k, out: start, found: [...found], hl: ["sum = sum.wrapping_sub(prints[start]);"], text: `izlazi ${s.slice(start, start + k)}`, say: `Prva reč prozora, ${code(s.slice(start, start + k))}, izlazi: njen otisak se oduzme. Nema brojanja i nema mape. U narednim koracima se to podrazumeva.` }); slid = true; }
        }
      }
      f.push({ l: 0, r: 0, p: true, target, found, answer: found, text: `odgovor: ${list(found)}`, hl: ["for offset in 0..size {"], say: `${total > s.length ? SHORT(input) + " " : ""}${DONE(found)}${found.length > 1 && k > 1 ? " Pogoci su nađeni po ostacima, pa ne moraju da budu po veličini." : ""}` });
      return f;
    },
    draw(f, { s, words }) {
      const k = words[0].length, x0 = left(s), on = (i) => f.r > f.l && i >= f.l && i < f.r && (i - f.l) % k === 0, live = f.sum != null && f.answer == null;
      return [counter(f.off == null ? "" : `ostatak: ${f.off}`), ...text(s, k, f),
        ...(f.p ? [...s].slice(0, Math.max(0, s.length - k + 1)).map((_, i) => mark.cell("p" + i, x0 + i * STEP, RY, C, 26, hex(printOf(s.slice(i, i + k))), { size: 13, state: i === f.out ? "compare" : on(i) ? (f.hit ? "found" : "active") : f.sum != null ? "dim" : "idle" })) : []),
        ...(live ? [mark.cell("sum", W / 2 - 130, BY, 110, 38, "…" + hex(f.sum), { size: 18, sub: "zbir prozora", state: f.hit ? "found" : f.bad ? "compare" : "active" }), mark.text("rel", W / 2, BY + 27, f.sum === f.target ? "=" : "≠", { anchor: "middle", cls: "strong", size: 24 })] : []),
        mark.cell("goal", live ? W / 2 + 20 : W / 2 - 55, BY, 110, 38, "…" + hex(f.target), { size: 18, sub: "traženi zbir", state: f.hit ? "found" : "idle" }), foundMark(f.found), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Sabiranje ne mari za redosled. Ako svaka reč ima svoj broj, zbir je isti za <code>foo bar</code> i za <code>bar foo</code>. Dakle, umesto da se broje reči, porede se dva zbira.</p>
        <p>Prozor se pomera za celu reč: doda se otisak reči koja ulazi, oduzme otisak one koja izlazi. To je ista zamisao kao kod <a href="../../concepts/kotrljajuci-hes.html">kotrljajućeg heša</a>, samo što se kotrljaju reči, a ne slova.</p>`],
      ["Zašto otisak mora da se izmeša", `
        <p>Najprostiji heš je „reč kao broj u nekoj osnovi“. Ovde bi bio pogrešan izbor. U njemu svako slovo doprinosi zasebno, pa bi važilo:</p>
        <pre>ab + cd  =  ad + cb</pre>
        <p>Leve i desne reči su različite, a zbir bi uvek bio isti. Zato se posle svakog slova broj pomnoži velikim neparnim brojem i gornji bitovi se prenesu u donje. Posle toga otisak zavisi od reči kao celine.</p>`],
      ["Potvrda", `
        <p>Različiti zbirovi znače sigurno različite reči. Isti zbirovi znače skoro sigurno iste, a „skoro“ ovde nije dovoljno dobro. Zato se reči prozora sortiraju i uporede sa sortiranim traženim rečima. Dva spiska sa istim rečima posle sortiranja postaju jednaka.</p>`],
      ["Složenost", `
        <p>Neka je k dužina reči. Otisci svih mesta se računaju u O(k · n), a prozori u O(n). Na običnom tekstu je to sve.</p>
        <p><b>U najgorem slučaju O(m · n)</b>, uz još malo za sortiranje. Svaka potvrda čita ceo prozor, a pogodaka može da bude skoro koliko i mesta. Takav je tekst od istih slova. U poređenju je to raspored „sva slova ista“.</p>
        <p><b>Memorija, O(n)</b>, za otiske.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>wrapping_add</code>, <code>wrapping_sub</code> i <code>wrapping_mul</code> računaju po modulu 2⁶⁴. Običan <code>+</code> bi u razvojnom režimu prekinuo program kad broj ne stane.</li>
        <li><code>checked_sub</code> vraća <code>None</code> dok prozor nema dovoljno reči, a <code>let … else</code> tada prelazi na sledeći krug.</li>
        <li><code>let mut window: Vec&lt;_&gt;</code>: tip elemenata kompajler zaključuje sam.</li></ul>`],
      ["Može li bez potvrde", `
        <p>Mnogi bi je izostavili, jer je slučajan sudar 64-bitnih zbirova gotovo nemoguć. Vreme bi tada bilo O(k · n) uvek. Ali to bi bilo rešenje koje je <b>verovatno</b> tačno. Uz to je množilac u kodu poznat, pa bi neko mogao namerno da sastavi reči sa istim zbirom.</p>`],
    ],
  };

  // ---------- 3. klizni prozor ----------
  const sliding = {
    id: "prozor", tab: "3. Klizni prozor", name: "Klizni prozor", file: "sliding_window", title: "Pomeraj prozor za celu reč", height: 350,
    time: "O(k · n)", space: "O(m)",
    lead: "Počeci koji se razlikuju za celu reč dele iste reči. Zato se tekst prođe jednom za svaki ostatak, a prozor samo prima reči zdesna i otpušta ih sleva.",
    pro: "Svaka reč uđe najviše jednom i izađe najviše jednom, bez obzira na ulaz", con: "Za svaki korak traži istu reč u mapama više puta",
    why: [["Prednost", "Vreme zavisi samo od dužine teksta i dužine reči, a ne od broja reči."], ["Mana", "Heš iste reči se računa i pri ulasku i pri izlasku."]],
    frames(input) {
      const { s, words } = input, k = words[0].length, total = k * words.length, need = needOf(words), f = [], found = [];
      f.push({ l: 0, r: 0, found: [], seen: {}, hl: ["*need.entry(word.as_bytes())"], say: `Prebroji se koliko se puta svaka reč traži: ${[...need].map(([w, n]) => `${code(w)} ${n}×`).join(", ")}. Ova mapa se više ne menja.` });
      let shrunk = false, reset = false, hitSaid = false;
      for (let off = 0; off < k; off++) {
        const parts = []; for (let at = off; at + k <= s.length; at += k) parts.push(at);
        if (!parts.length) continue;
        const start = { off, seen: {}, l: off, r: off, hl: ["for offset in 0..size {"] };
        if (off && parts.every((at) => !need.has(s.slice(at, at + k)))) {
          f.push({ ...start, hl: ["let Some(&limit) = need.get(word) else {"], found: [...found], blocks: parts.map((at) => [at, "compare"]), text: "nijedna reč nije na spisku", say: `Ostatak ${off}: reči su sada ${parts.slice(0, 3).map((at) => code(s.slice(at, at + k))).join(", ")}${parts.length > 3 ? "…" : ""}. Nijedna se ne traži, pa prozor ostaje prazan do kraja.` });
          continue;
        }
        f.push({ ...start, found: [...found], blocks: parts.map((at) => [at, "idle"]), say: off ? `Ostatak ${off}: isti tekst, ali isečen od mesta ${off}. Prozor kreće prazan.` : `Ostatak 0: tekst se gleda kao niz reči od po ${letters(k)}. ${k > 1 ? `Posle ovoga slede ostaci do ${k - 1}. Zajedno pokrivaju sve početke.` : "Reči su od jednog slova, pa drugih ostataka nema."}` });
        let l = off, seen = {};
        const show = (r, last, st) => { const b = []; for (let at = l; at < r; at += k) b.push([at, at === last ? st : "seen"]); return b; };
        for (const at of parts) {
          const w = s.slice(at, at + k), r = at + k;
          if (!need.has(w)) {
            l = r; seen = {};
            f.push({ off, l, r, seen: {}, over: w, blocks: [[at, "compare"]], found: [...found], hl: ["let Some(&limit) = need.get(word) else {", "left = right;"], text: `${w} se ne traži`, say: `Reč ${code(w)} nije na spisku. ${reset ? "Prozor se prazni." : `Nijedan pogodak ne može da je sadrži, pa se prozor isprazni i nastavlja tek iza nje, od mesta ${r}. Time je odjednom odbačeno više početaka.`}` });
            reset = true; continue;
          }
          seen = { ...seen, [w]: (seen[w] ?? 0) + 1 };
          const over = seen[w] > need.get(w);
          if (over) {
            f.push({ off, l, r, seen, over: w, bad: true, blocks: show(r, at, "compare"), found: [...found], hl: ["*seen.entry(word).or_insert(0) += 1;", "while seen[word] > limit {"], text: `${w}: ${seen[w]} > ${need.get(w)}`, say: `Ulazi ${code(w)}, i sada je ima ${seen[w]}, a traži se ${need.get(w)}. ${shrunk ? "Jedan primerak mora da izađe." : "Suvišna može da bude samo reč koja je upravo ušla, jer je pre nje prozor bio ispravan."}` });
            const out = [];
            while (seen[w] > need.get(w)) { const a = s.slice(l, l + k); seen = { ...seen, [a]: seen[a] - 1 }; out.push(a); l += k; }
            const hit = r - l === total; if (hit) found.push(l);
            f.push({ off, l, r, seen, hit, blocks: show(r, at, "active").map(([a, b]) => [a, hit ? "found" : b]), found: [...found], hl: ["seen.entry(first)", ...(hit ? ["found.push(left as i32);"] : [])], text: hit ? `pogodak na mestu ${l}` : `izašlo: ${out.join(", ")}`, say: `${out.length === 1 ? `Sleva izlazi ${code(out[0])}` : `Sleva izlaze ${out.map(code).join(", ")}`}${out.length > 1 && !shrunk ? `. Nije dovoljno izbaciti samo ${code(w)} iz sredine, jer prozor mora da ostane neprekidan` : ""}. ${hit ? `Prozor opet ima ${nWords(words.length)}, pa je mesto ${l} pogodak.` : "Prozor je ponovo ispravan, ali nije pun."}` });
            shrunk = true;
          } else {
            const hit = r - l === total; if (hit) found.push(l);
            f.push({ off, l, r, seen, hit, blocks: show(r, at, "active").map(([a, b]) => [a, hit ? "found" : b]), found: [...found], hl: ["*seen.entry(word).or_insert(0) += 1;", ...(hit ? ["if right - left == total", "found.push(left as i32);"] : [])], text: hit ? `pogodak na mestu ${l}` : null, say: `Ulazi ${code(w)}, ${seen[w]}. od ${need.get(w)}. ${hit ? `Prozor je dug ${total}, a nijedna reč nije suvišna. ${hitSaid ? "" : "Zato su tu tačno sve. "}Mesto ${l} ulazi u rezultat.` : ""}` });
            if (hit) hitSaid = true;
          }
        }
      }
      f.push({ l: 0, r: 0, seen: {}, found, answer: found, text: `odgovor: ${list(found)}`, hl: ["for offset in 0..size {"], say: `${total > s.length ? SHORT(input) + " " : ""}Svi ostaci su obrađeni. ${DONE(found)}` });
      return f;
    },
    draw(f, { s, words }) {
      const need = needOf(words);
      return [counter(f.off == null ? "" : `ostatak: ${f.off}`), ...text(s, words[0].length, f), ...table("u prozoru", words, (w) => `${f.seen[w] ?? 0} od ${need.get(w)}`, (w) => (f.hit ? "found" : w === f.over ? "compare" : f.seen[w] ? "seen" : "idle")), foundMark(f.found), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Deo koji počinje na mestu 0 i onaj koji počinje na mestu 3 (za reči od tri slova) imaju iste granice između reči. Razlikuju se samo po prvoj i poslednjoj reči. Zato ima smisla jedan pretvoriti u drugi, umesto brojati od nule.</p>
        <p>Delovi sa početkom 0 i 1 nemaju ništa zajedničko, jer su isečeni na drugačije reči. Zbog toga se tekst prolazi k puta, po jednom za svaki ostatak pri deljenju sa dužinom reči. Svaki prolaz je običan <a href="../../concepts/klizni-prozor.html">klizni prozor</a>, samo što su elementi reči, a ne slova.</p>`],
      ["Tri slučaja za novu reč", `
        <ol><li><b>Ne traži se.</b> Nijedan pogodak ne sme da je sadrži, pa se prozor isprazni i nastavlja iza nje.</li>
        <li><b>Ima mesta.</b> Uđe, i ako je prozor dostigao punu dužinu, to je pogodak.</li>
        <li><b>Već ih je dovoljno.</b> Uđe, pa se sleva izbacuje dok jedan njen primerak ne izađe.</li></ol>
        <p>Posle svakog koraka važi isto pravilo: u prozoru nijedna reč nije suvišna. Zato prozor nikad nije duži od traženog, a kad ima punu dužinu, sve reči su tu.</p>`],
      ["Zašto ništa ne promaši", `
        <p>Levi kraj se pomera samo kad mora. Svi početci koje pri tom preskoči imali bi u sebi suvišnu ili nepoznatu reč, i to bi važilo ma koliko se prozor produžio udesno. Dakle nijedan od njih nije mogao da bude pogodak.</p>
        <p>Posle pogotka nema posebnog koraka. Prozor je pun, pa će sledeća reč sigurno biti suvišna ili nepoznata, i levi kraj će se pomeriti sam. Tako se nalaze i preklopljeni pogoci.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n).</b> Prolaza ima k, a u svakom n / k reči. To je ukupno n reči, i svaka uđe jednom i izađe najviše jednom. Za svaku se računa heš od k slova. Broj traženih reči ne učestvuje.</p>
        <p>Za tekst od 10.000 slova i reči od pet to je do 10.000 ulazaka, prema milionima kod grube sile.</p>
        <p><b>Memorija, O(m)</b>, za dve mape.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Some(&amp;limit) = … else { … continue; }</code> obradi nepoznatu reč na početku kruga, a ostatak petlje radi sa običnim brojem.</li>
        <li><code>seen.entry(first).and_modify(…)</code> menja broj samo ako reč postoji. Ovde uvek postoji, jer je ranije ušla.</li>
        <li><code>seen = HashMap::new()</code> umesto <code>seen.clear()</code>: <code>clear</code> čisti celu zauzetu tabelu, i kad je u njoj samo jedna reč. Nova mapa ne zauzima ništa dok se u nju nešto ne upiše.</li>
        <li><code>(offset + size..=text.len()).step_by(size)</code> daje desne krajeve reči. Ako tekst nema nijednu celu reč, opseg je prazan.</li></ul>`],
    ],
  };

  // ---------- 4. reči kao brojevi ----------
  const ids = {
    id: "brojevi", tab: "4. Reči kao brojevi", name: "Reči kao brojevi", file: "word_ids", best: true, technique: ["Sliding window", "Direct addressing", "Counting"], title: "Prevedi tekst jednom, pa broji u nizu", height: 350,
    time: "O(k · n)", space: "O(n)",
    lead: "Svaka tražena reč dobije redni broj. Tekst se jednom prevede u te brojeve, a prozor posle toga radi samo sa malim nizom, bez ijednog heša.",
    pro: "Heš se računa tačno jednom po mestu, a ostalo je pristup nizu", con: "Traži još jedan niz dužine teksta",
    why: [["Prednost", "Isti broj koraka kao klizni prozor, ali je svaki korak jeftiniji."], ["Mana", "Prevede se i deo teksta koji možda ne bi bio potreban."]],
    frames(input) {
      const { s, words } = input, k = words[0].length, total = k * words.length, need = needOf(words), names = [...need.keys()], f = [], found = [];
      if (total > s.length) return [{ l: 0, r: 0, spare: [...need.values()], found, hl: ["if total > text.len()"], say: `${SHORT(input)} Ta provera je ovde na samom početku.` }, { l: 0, r: 0, spare: [...need.values()], found, answer: found, text: "odgovor: []", hl: ["if total > text.len()"], say: DONE(found) }];
      const at = (i) => { const j = names.indexOf(s.slice(i, i + k)); return j < 0 ? null : j; }, count = s.length - k + 1;
      const spare = [...need.values()], many = [...need].find(([, n]) => n > 1);
      f.push({ l: 0, r: 0, spare: [...spare], found: [], hl: ["*ids.entry(word.as_bytes()).or_insert(spare.len())", "spare.push(0);"], say: `Različite reči dobijaju redne brojeve: ${names.map((w, i) => `${code(w)} je ${i}`).join(", ")}. U nizu <code>spare</code> piše koliko još takvih reči može da uđe u prozor.${many ? ` Reč ${code(many[0])} je data ${many[1]} puta, pa počinje od ${many[1]}.` : ""}` });
      f.push({ l: 0, r: 0, p: true, spare: [...spare], found: [], hl: [".map(|word| ids.get(word).copied())"], say: `Za svako mesto teksta se jednom pita koja reč tu počinje. Tačka znači da nije nijedna od traženih. Ovo je jedini deo koji čita slova i računa heš.` });
      let full = false, unk = false, vac = false;
      for (let off = 0; off < k; off++) {
        const parts = []; for (let i = off; i < count; i += k) parts.push(i);
        if (!parts.length) continue;
        if (off && parts.every((i) => at(i) == null)) { f.push({ p: true, off, l: off, r: off, spare: [...spare], look: parts, found: [...found], hl: ["None => left = at + size,"], text: "sve same tačke", say: `Ostatak ${off}: na mestima ${parts.slice(0, 3).join(", ")}${parts.length > 3 ? "…" : ""} nema nijedne tražene reči, pa prozor ostaje prazan.` }); continue; }
        f.push({ p: true, off, l: off, r: off, spare: [...spare], look: parts, found: [...found], hl: ["let mut left = offset;"], say: off ? `Ostatak ${off}: gledaju se mesta ${parts.slice(0, 3).join(", ")}${parts.length > 3 ? "…" : ""}.` : `Ostatak 0: prozor gleda svako ${k}. mesto u prevedenom nizu. Pravilo je isto kao kod kliznog prozora, samo su reči sada brojevi.` });
        let l = off;
        const blocks = (r, last, st) => { const b = []; for (let i = l; i < r; i += k) b.push([i, i === last ? st : "seen"]); return b; };
        for (const i of parts) {
          const id = at(i), r = i + k, out = [];
          if (l < i && (id == null || spare[id] === 0)) {
            const before = { p: true, off, l, r, spare: [...spare], over: id, bad: true, blocks: blocks(r, i, "compare"), found: [...found] };
            while (l < i && (id == null || spare[id] === 0)) { spare[at(l)]++; out.push(at(l)); l += k; }
            if (id != null && !full) { f.push({ ...before, hl: ["while left < at && id_at[at]"], text: `spare[${id}] = 0`, say: `Na redu je broj ${id}, ali za njega nema mesta: <code>spare[${id}]</code> je 0. Za razliku od prethodnog rešenja, prvo se oslobodi mesto, pa tek onda reč ulazi.` }); full = true; }
          }
          const gone = out.length ? `Sleva ${out.length === 1 ? "izlazi broj" : "izlaze brojevi"} ${out.join(", ")}. ` : "";
          if (id == null) {
            l = r;
            f.push({ p: true, off, l, r, spare: [...spare], here: i, hereBad: true, found: [...found], hl: [...(out.length ? ["spare[first] += 1;"] : []), "None => left = at + size,"], text: "nepoznata reč", say: `Na mestu ${i} je tačka. ${out.length && !unk ? "Za nepoznatu reč mesta nikad nema, pa iz prozora izlazi sve i brojevi u nizu se vraćaju na početne. " : gone}Nastavlja se od mesta ${r}.` });
            if (out.length) unk = true;
            continue;
          }
          spare[id]--;
          const hit = r - l === total; if (hit) found.push(l);
          f.push({ p: true, off, l, r, spare: [...spare], on: id, hit, here: i, blocks: blocks(r, i, "active").map(([a, b]) => [a, hit ? "found" : b]), found: [...found], hl: [...(out.length ? ["spare[first] += 1;"] : []), "Some(id) => spare[id] -= 1,", ...(hit ? ["found.push(left as i32);"] : [])], text: hit ? `pogodak na mestu ${l}` : `spare[${id}] = ${spare[id]}`,
            say: `${gone}Ulazi broj ${id}, pa <code>spare[${id}]</code> postaje ${spare[id]}. ${hit ? `Prozor ima punu dužinu${vac ? "" : ", što znači da su sva mesta u nizu potrošena"}: pogodak na mestu ${l}.` : ""}` });
          if (hit) vac = true;
        }
        const rest = []; for (let i = l; i < count; i += k) if (at(i) != null) { spare[at(i)]++; rest.push(at(i)); }
        if (off + 1 < k && rest.length) f.push({ p: true, off, l: off, r: off, spare: [...spare], found: [...found], hl: ["for &id in rest.iter()"], say: `Kraj prolaza. Reči koje su ostale u prozoru (${rest.join(", ")}) vraćaju se u <code>spare</code>, pa sledeći ostatak kreće od punih brojeva.` });
      }
      f.push({ p: true, l: 0, r: 0, spare: [...need.values()], found, answer: found, text: `odgovor: ${list(found)}`, hl: ["for offset in 0..size {"], say: `Svi ostaci su obrađeni. ${DONE(found)} Mapa je pitana samo ${count} ${plural(count, "put", "puta", "puta")}, po jednom za svako mesto.` });
      return f;
    },
    draw(f, { s, words }) {
      const k = words[0].length, x0 = left(s), names = [...needOf(words).keys()], inside = (i) => f.r > f.l && i >= f.l && i < f.r && (i - f.l) % k === 0;
      return [counter(f.off == null ? "" : `ostatak: ${f.off}`), ...text(s, k, f),
        ...(f.p ? [...s].slice(0, s.length - k + 1).map((_, i) => { const j = names.indexOf(s.slice(i, i + k)); return mark.cell("p" + i, x0 + i * STEP, RY, C, 26, j < 0 ? "·" : String(j), { size: 16, state: i === f.here && f.hereBad ? "compare" : inside(i) ? (f.hit ? "found" : "active") : f.look ? (f.look.includes(i) ? "seen" : "dim") : f.off != null ? "dim" : "idle" }); }) : []),
        ...table("spare", words, (w, i) => `${i}: još ${f.spare[i]}`, (w, i) => (f.hit ? "found" : i === f.over ? "compare" : i === f.on ? "active" : "idle")), foundMark(f.found), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Klizni prozor za svaku reč više puta pita mapu: da li se traži, koliko ih je u prozoru, i opet isto kad reč izlazi. Svako pitanje znači novo računanje heša. A reč koja počinje na nekom mestu uvek je ista.</p>
        <p>Zato se odgovor zapiše. Mapa dodeli svakoj traženoj reči mali redni broj, a niz <code>id_at</code> za svako mesto pamti koji broj tu počinje. Sve posle toga je rad sa malim brojevima koji služe kao indeksi.</p>`],
      ["Jedan brojač umesto dva", `
        <p>Umesto dve mape, koliko treba i koliko ima, dovoljan je jedan niz sa razlikom. <code>spare[id]</code> kaže koliko još takvih reči sme da uđe. Ulazak ga smanji, izlazak poveća, a nula znači da mesta nema.</p>
        <p>Kad prozor ima punu dužinu, svi brojevi u nizu su nula. To ne mora da se proverava, sledi iz dužine.</p>`],
      ["Zašto je tačno", `
        <p>Prevod ne gubi ništa bitno: dva mesta imaju isti broj tačno kad na njima počinje ista tražena reč. Pravilo za prozor je isto kao u <a href="#prozor">prethodnom rešenju</a>, pa važi i isti dokaz. Jedina razlika je što se mesto oslobodi pre ulaska, a ne posle.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: n pitanja mapi sa rečima od k slova, pa prozori u O(n). Prethodno rešenje ima istu granicu, ali sa više heširanja po reči.</p>
        <p><b>Memorija, O(n)</b>, za niz <code>id_at</code>. Zauzima 16 bajtova po mestu, dakle 160 KB za najduži dozvoljen tekst. Sa tipom <code>u16</code> bi moglo osam puta manje, uz manje jasan kod.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>*ids.entry(…).or_insert(spare.len())</code>: ako je reč nova, dobija sledeći slobodan broj. Ako nije, vraća se stari. Po tome se odmah zna da li treba dodati mesto u <code>spare</code>.</li>
        <li><code>Option&lt;usize&gt;</code> umesto posebnog broja za „nema“: ne može slučajno da se upotrebi kao indeks.</li>
        <li><code>is_none_or</code> spaja dva uslova: reč je nepoznata, ili za nju nema mesta. U oba slučaja se izbacuje sleva.</li>
        <li>Provera <code>total &gt; text.len()</code> na početku štedi posao i garantuje da <code>spare</code> nije veći od teksta.</li></ul>`],
      ["Opšta pouka", `
        <p>Kad se iste stvari stalno traže u mapi, vredi ih jednom prevesti u male redne brojeve. Posle toga heš tabelu zamenjuje običan niz. Isti postupak koriste programi za obradu teksta i baze podataka, gde se svaka reč ili naziv čuva jednom, a dalje se radi sa brojem.</p>`],
    ],
  };

  LC.start({
    number: 30, title: "Substring with Concatenation of All Words", difficulty: "Teško", url: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: redosled reči po spisku se u praksi ne traži ovako",
      summary: "Nađi delove teksta koji su nastali spajanjem svih datih reči.",
      topics: ["Hash table", "Strings"],
      techniques: ["Brute force", "Sliding window", "Rolling hash", "Counting", "Direct addressing"],
      structures: ["HashMap", "String", "Vec"],
      rust: ["any and all", "entry", "windows", "chunks_exact", "step_by", "let else", "as_bytes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 21 }, { id: "words", label: "words", size: 15 }],
      presets: [
        { label: "Ponovljena reč i preklapanje", values: { s: "barfoobarfoofoothe", words: "foo, bar, foo" } },
        { label: "LeetCode 1", values: { s: "barfoothefoobarman", words: "foo, bar" } },
        { label: "LeetCode 2, skraćen: ništa", values: { s: "goodwordgoodgoodbest", words: "word, good, best, word" } },
        { label: "Početak van reda", values: { s: "xfoobarfoox", words: "foo, bar" } },
        { label: "Dva ostatka", values: { s: "xabbaababba", words: "ab, ba" } },
        { label: "Zamenjena slova", values: { s: "adcbcdab", words: "ab, cd" } },
        { label: "Sve isto", values: { s: "aaaaaaaa", words: "aa, aa" } },
        { label: "Tekst je prekratak", values: { s: "foobar", words: "foo, bar, foo" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/"/g, ""), words = v.words.replace(/["[\]]/g, "").split(",").map((w) => w.trim());
        if (!/^[a-z]+$/.test(s) || s.length > 20) throw new Error("s: za prikaz je potrebno od 1 do 20 malih engleskih slova.");
        if (words.length > 6) throw new Error("words: za prikaz je dozvoljeno najviše 6 reči, odvojenih zarezom.");
        for (const w of words) {
          if (!/^[a-z]+$/.test(w)) throw new Error(`„${w}“: reč mora da ima samo mala engleska slova.`);
          if (w.length !== words[0].length) throw new Error("Sve reči moraju da budu iste dužine.");
          if (w.length > 5) throw new Error(`„${w}“: za prikaz reč sme da ima najviše 5 slova.`);
        }
        return { s, words };
      },
      random(rnd) {
        const a = 1 + Math.floor(rnd() * 3), word = (n) => Array.from({ length: n }, () => "abc"[Math.floor(rnd() * a)]).join(""), k = 1 + Math.floor(rnd() * 4);
        const words = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => word(k));
        let s = word(Math.floor(rnd() * 3));
        while (s.length < 16 && rnd() < 0.85) s += rnd() < 0.8 ? words[Math.floor(rnd() * words.length)] : word(1 + Math.floor(rnd() * 3));
        return { s: (s || "a").slice(0, 20), words };
      },
      /** Redosled je slobodan; poredi se sa proverom po definiciji. */
      valid: (input, ans) => JSON.stringify([...ans].sort((a, b) => a - b)) === JSON.stringify(answerOf(input)),
    },
    scenes: [task, brute, prints, sliding, ids],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["known", "sastavljen od traženih reči"], ["random", "nasumična slova"], ["same", "sva slova ista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaka reč ima pet slova, različitih reči je najviše deset, a sve zajedno zauzimaju desetinu dužine teksta. U trećem rasporedu su i reči sastavljene od istog slova. Zadatak dozvoljava tekst do 10.000 slova.",
      verdictTitle: "Izabrano: reči kao brojevi",
      verdict(bench, num) {
        const at = (layout, n = 10000) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ms = (v) => num(Math.round(v / 1e4) / 100);
        const a = at("known"), r = at("random"), b = at("same"), x = (row, f) => round(row[f] / row.word_ids);
        return `<p>Dva rešenja imaju najbolju složenost u najgorem slučaju, O(k · n): klizni prozor i ovo. Razlikuje ih cena koraka. Za tekst od 10.000 slova sastavljen od traženih reči ovo je ${x(a, "sliding_window")} puta brže, a kad su sva slova ista ${x(b, "sliding_window")} puta. Najsporiji raspored traje ${ms(Math.max(a.word_ids, r.word_ids, b.word_ids))} ms.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za svaki početak broji od nule. Za sva ista slova joj treba ${round(b.brute_force / 1e6)} ms, ${x(b, "brute_force")} puta više.</li>
        <li><b>Zašto ne klizni prozor:</b> isti postupak, ali istu reč više puta traži u mapama. ${r.sliding_window < r.word_ids * 1.15 ? "Na nasumičnim slovima je razlika zanemarljiva, jer tada skoro nijedna reč ne uđe u prozor. " : ""}Ako je memorija bitna, dobar je izbor.</li>
        <li><b>Gde izabrano gubi:</b> od zbira otisaka, i to ubedljivo, kad pogodaka ima malo. Na nasumičnim slovima je zbir otisaka ${round(r.word_ids / r.fingerprint_sum)} puta brži, a na tekstu od traženih reči ${round(a.word_ids / a.fingerprint_sum)} puta.</li>
        <li><b>Zašto onda ne zbir otisaka:</b> zbog najgoreg slučaja. Kad je skoro svako mesto pogodak, svaki mora da se potvrdi, i tada je ${x(b, "fingerprint_sum")} puta sporiji od izabranog.</li></ul>`;
      },
      article: [
        ["Tri mesta na kojima se štedi", `
          <p><b>Redosled.</b> Sva rešenja polaze od toga da redosled reči nije bitan. Bez toga bi se isprobavali rasporedi, a njih je previše već za petnaestak reči.</p>
          <p><b>Zajednički deo susednih prozora.</b> Gruba sila ga ne koristi, a ostala tri da. Zato njihovo vreme ne raste sa brojem traženih reči.</p>
          <p><b>Ponovljeno heširanje.</b> Poslednje rešenje svaku reč teksta traži u mapi jednom. Zbir otisaka mapu nema uopšte.</p>`],
        ["Zašto je mapa skupa", `
          <p>Podrazumevani heš u Rustu je napravljen da izdrži namerno loše podatke, pa je sporiji od najprostijih. Za reč od pet slova računanje heša košta više od svega ostalog u koraku. Zato se razlika među rešenjima skoro svodi na pitanje koliko puta se on računa.</p>
          <p>Otisak u drugom rešenju je nekoliko množenja. Brži je, ali ne štiti od namerno sastavljenih ulaza. Zato je potvrda obavezna.</p>`],
        ["Kako raspored menja redosled", `
          <p>Na <b>nasumičnim slovima</b> skoro nijedna reč nije na spisku. I gruba sila tada stane posle prve reči, pa raste istim nagibom kao ostala rešenja, samo sa skupljim korakom.</p>
          <p>Na <b>tekstu od traženih reči</b> gruba sila ide duboko u svaki prozor, a njena linija postaje strmija. Zbir otisaka je tu najbrži: pravih pogodaka je malo, pa potvrda skoro da nema.</p>
          <p>Kad su <b>sva slova ista</b>, skoro svako mesto je pogodak. Zbir otisaka tada svaki put sortira i poredi ceo prozor, i po nagibu se pridruži gruboj sili.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ulaz može da bude bilo kakav:</b> reči kao brojevi.</li>
          <li><b>Razgovor za posao:</b> klizni prozor sa dve mape. Najlakše se objasni, a prevod u brojeve se pomene kao poboljšanje.</li>
          <li><b>Ogroman tekst i očekuje se malo pogodaka:</b> zbir otisaka.</li>
          <li><b>Reči različitih dužina:</b> nijedno od ovih. Granice između reči više nisu poznate, pa je to mnogo teži zadatak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi redosledi reči, pa pretraga svakog.</b> Za deset reči preko tri i po miliona tekstova. Nije upotrebljivo.</li>
          <li><b>Sortiranje reči svakog prozora.</b> Umesto brojanja se porede sortirani spiskovi. Ista ideja kao gruba sila, uz skuplji korak. Ovde služi kao potvrda u drugom rešenju.</li>
          <li><b>Vraćanje unazad.</b> Na svakom mestu se proba svaka neiskorišćena reč. Pošto su reči iste dužine, odgovara najviše jedna, pa se sve svodi na grubu silu. Tako radi provera u testovima.</li>
          <li><b>Trie umesto mape.</b> Reč se prepoznaje hodom kroz stablo, bez heša. Složenost je ista, a menja se samo način traženja.</li></ul>`],
      ],
    },
  });
})();
