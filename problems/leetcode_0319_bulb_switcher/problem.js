// Bulb Switcher: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const presses = (n) => `${n} ${plural(n, "pritisak", "pritiska", "pritisaka")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 16;

  // ---------- račun ----------
  const divisors = (b) => range(b).map((i) => i + 1).filter((d) => b % d === 0);
  /** Parovi d · e = b, sa d najviše e. */
  const pairs = (b) => divisors(b).filter((d) => d * d <= b).map((d) => [d, b / d]);
  /** Stanje posle krugova 1..upto: niz od n logičkih vrednosti. */
  const after = (n, upto) => range(n).map((i) => divisors(i + 1).filter((d) => d <= upto).length % 2 === 1);
  const and = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  const lit = (a) => a.filter(Boolean).length;

  // ---------- crtanje ----------
  const D = 38, STEP = 45, X = (i, n) => (W - n * STEP) / 2 + i * STEP + (STEP - D) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Red sijalica sa rednim brojevima u njima; bez sijalica stoji natpis. */
  const bulbs = (n, y, look) => (n ? range(n).map((i) => mark.cell("b" + (i + 1), X(i, n), y, D, D, i + 1, { round: true, size: 15, state: look(i + 1) })) : [center("none", y + 24, "nema nijedne sijalice", 16)]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko puta je pritisnuta svaka sijalica", height: 270,
    lead: "Ima n ugašenih sijalica. U krugu 1 se pritisne svaka, u krugu 2 svaka druga, u krugu 3 svaka treća, i tako do kruga n. Pritisak menja stanje. Koliko ih na kraju svetli?",
    frames({ n }) {
      const f = [], end = after(n, n), on = range(n).map((i) => i + 1).filter((b) => end[b - 1]);
      f.push({ state: after(n, 0), title: "na početku su sve ugašene", say: n ? `Sijalica je ${n}, i sve su ugašene. Krugova će biti isto toliko.` : "Nema nijedne sijalice, pa nema ni krugova." });
      if (n) f.push({ state: after(n, 1), title: "krug 1: pritisnuta je svaka", say: "Krug 1 pritisne svaku sijalicu, pa sve svetle." });
      if (n > 1) f.push({ state: after(n, 2), hit: 2, title: "krug 2: pritisnuta je svaka druga", say: `Krug 2 pritisne ${and(range(n).map((i) => i + 1).filter((b) => b % 2 === 0))}. One su svetlele, pa se gase.` });
      if (n > 2) f.push({ state: after(n, 3), hit: 3, title: "krug 3: pritisnuta je svaka treća", say: `Krug 3 pritisne svaku treću. Sijalica 3 se gasi.${n > 5 ? " Sijalica 6 se ponovo <b>pali</b>, jer je bila ugašena u krugu 2. Pritisak ne znači „ugasi“, nego „promeni“." : ""}` });
      if (n) f.push({ state: end, one: n, title: `sijalicu ${n} diraju krugovi ${divisors(n).join(", ")}`, say: `Ključno zapažanje: sijalicu ${n} pritisne krug k samo ako k deli ${n}. ${n === 1 ? "To je samo krug 1" : `To su krugovi ${and(divisors(n))}`}, dakle ${presses(divisors(n).length)}. ${divisors(n).length % 2 ? "Neparno, pa na kraju svetli." : "Paran broj, pa na kraju ne svetli."}` });
      f.push({ state: end, done: true, answer: on.length, title: `svetli: ${on.length}`, say: on.length ? `Na kraju ${plural(on.length, "svetli", "svetle", "svetli")} ${and(on)}. Odgovor je <b>${on.length}</b>.` : "Odgovor je <b>0</b>." });
      return f;
    },
    draw: (f, { n }) => [label("l", 24, 40, "sijalice (zelene svetle)"), ...bulbs(n, 60, (b) => (f.one === b ? "active" : f.state[b - 1] ? "found" : f.hit && b % f.hit === 0 ? "compare" : "idle")), center("t", 160, f.title), label("k", W / 2, 210, `svetli ih: ${lit(f.state)}`, { anchor: "middle" })],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("n = 3")}: posle prvog kruga svetle sve tri, drugi ugasi sijalicu 2, a treći ugasi sijalicu 3. Ostaje jedna, pa je odgovor 1. Za ${code("n = 0")} je 0, a za ${code("n = 1")} je 1.</p>`],
      ["Od krugova ka sijalicama", `
        <p>Tekst zadatka ide krug po krug. Lakše je gledati <b>jednu sijalicu</b> kroz sve krugove. Krug k dira sijalicu b tačno kada je b deljivo sa k. Zato je broj pritisaka broj delilaca broja b, a sijalica svetli ako je taj broj neparan.</p>`],
      ["Kada je broj delilaca neparan", `
        <p>Delioci idu u parovima. Ako d deli b, deli ga i b / d. Za 12 su to 1 i 12, 2 i 6, 3 i 4. Svaki par su dva pritiska, i oni se poništavaju. Par se svodi na jedan broj samo kada je d = b / d, dakle kad je b = d · d. Zato svetle <b>samo kvadrati</b>: 1, 4, 9, 16 i tako dalje.</p>`],
      ["Granice iz zadatka", `
        <p>n je od 0 do milijardu. Simulacija bi za toliko tražila niz od gigabajta i preko dvadeset milijardi pritisaka. Kad se zna da svetle kvadrati, ostaje samo da se prebroje.</p>`],
      ["Zamke", `
        <ul><li><b>n = 0.</b> Nema sijalica i odgovor je 0.</li>
        <li><b>Pritisak nije gašenje.</b> Krug 3 sijalicu 6 pali, jer ju je krug 2 ugasio.</li>
        <li><b>Prosti brojevi ne svetle.</b> Imaju tačno dva delioca, 1 i sebe.</li></ul>`],
    ],
  };

  // ---------- 1. simulacija ----------
  const simulation = {
    id: "simulacija", tab: "1. Simulacija", name: "Simulacija", file: "simulation", technique: ["Simulation"], title: "Krug po krug, tačno kako piše", height: 270,
    time: "O(n log n)", space: "O(n)",
    lead: "Niz logičkih vrednosti čuva stanje svake sijalice. Krug k ide od sijalice k, u koracima od po k, i svaku na koju naiđe prebaci.",
    pro: "Ne traži nikakvo zapažanje; radi i kad se pravila malo promene", con: "Niz od n polja, i sve više pritisaka: za milion sijalica skoro 14 miliona",
    why: [["Prednost", "Prepisan tekst zadatka, pa služi kao provera za ostala rešenja."], ["Mana", "Za milijardu sijalica traži gigabajt memorije."]],
    frames({ n }) {
      const f = [];
      let count = 0;
      f.push({ round: 0, count, hl: ["let mut on = vec![false; n + 1];"], say: n ? `Niz ima ${n + 1} ${plural(n + 1, "polje", "polja", "polja")}, jer se polje 0 ne koristi. Tako je mesto u nizu isto što i broj sijalice.` : "Niz ima jedno polje, koje se ne koristi. Sijalica nema." });
      for (let k = 1; k <= n; k++) {
        const hit = range(n).map((i) => i + 1).filter((b) => b % k === 0), before = after(n, k - 1);
        count += hit.length;
        const on = hit.filter((b) => !before[b - 1]), off = hit.filter((b) => before[b - 1]);
        const what = k === 1 ? "sve se pale." : [on.length ? `${plural(on.length, "pali se", "pale se", "pali se")} ${and(on)}` : "", off.length ? `${on.length ? "a " : ""}${plural(off.length, "gasi se", "gase se", "gasi se")} ${and(off)}` : ""].filter(Boolean).join(", ") + ".";
        f.push({ round: k, count, hl: ["for bulb in (round..=n).step_by(round) {", "on[bulb] = !on[bulb];"], say: `Krug ${k}: ${what}${k === Math.floor(n / 2) + 1 && k < n && n > 3 ? ` Od ovog kruga nadalje se dira samo po jedna sijalica, jer je ${k} + ${k} već više od ${n}.` : ""}` });
      }
      const ans = lit(after(n, n));
      f.push({ round: n, count, done: true, answer: ans, hl: ["on.into_iter().filter(|&lit| lit).count() as i32"], say: `Ostaje da se prebroje one koje svetle. Odgovor je <b>${ans}</b>, posle ${presses(count)}.` });
      return f;
    },
    draw(f, { n }) {
      const now = after(n, f.round);
      return [label("l", 24, 40, "on: zelene svetle, strelica pokazuje ko je pritisnut"), ...bulbs(n, 60, (b) => (now[b - 1] ? "found" : "idle")),
        ...(f.round && !f.done ? range(n).filter((i) => (i + 1) % f.round === 0).map((i) => mark.pointer("p" + (i + 1), X(i, n) + D / 2, 104, "")) : []),
        center("t", 170, f.done ? `svetli: ${lit(now)}` : f.round ? `krug ${f.round}` : "pre prvog kruga"), label("c", W / 2, 214, `pritisaka do sada: ${f.count}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Dve petlje: spoljna broji krugove, a unutrašnja ide kroz sijalice koje taj krug dira. To je čista ${concept("simulacija", "simulacija")}.</p>`],
      ["Zašto je tačno", `
        <p>Opseg ${code("(round..=n).step_by(round)")} daje round, 2 · round, 3 · round i tako do n. To su tačno umnošci broja kruga, dakle „svaka k-ta sijalica“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, iako su petlje dve. Krug k pritisne n / k sijalica, a n + n/2 + n/3 + … + 1 je oko n · ln n. Za milion sijalica je to skoro 14 miliona pritisaka, a ne milion puta milion. Isti zbir se javlja i kod ${concept("sito", "sita")}.</p>
        <p><b>Memorija, O(n)</b>: jedan bajt po sijalici.</p>`],
      ["Koliko pritisaka zaista ima", `
        <table><thead><tr><th>n</th><th>pritisaka</th><th>po sijalici</th></tr></thead><tbody>
        <tr><td>12</td><td>35</td><td>2,9</td></tr>
        <tr><td>1.000</td><td>7.069</td><td>7,1</td></tr>
        <tr><td>1.000.000</td><td>13.970.034</td><td>14,0</td></tr></tbody></table>
        <p>Hiljadu puta više sijalica traži samo dvostruko više pritisaka po sijalici. Toliko raste logaritam.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("step-by", "step_by")} prekida program ako je korak 0. Zato krugovi kreću od 1.</li>
        <li>${code("vec![false; n + 1]")}: jedno polje viška je jeftinije od oduzimanja jedinice na svakom mestu.</li></ul>`],
    ],
  };

  // ---------- 2. parnost delilaca ----------
  const parity = {
    id: "delioci", tab: "2. Parnost delilaca", name: "Parnost delilaca", file: "divisor_parity", technique: ["Parity", "Trial division"], title: "Svaka sijalica za sebe: da li je pritisaka neparno", height: 300,
    time: "O(n√n)", space: "O(1)",
    lead: "Sijalica b je pritisnuta onoliko puta koliko b ima delilaca. Bitno je samo da li ih je neparno, pa se delioci traže u parovima i pamti se jedna logička vrednost.",
    pro: "Bez niza; za jednu zadatu sijalicu odgovara odmah", con: "Kad se traže sve, od stotinak sijalica naviše je sporije i od simulacije",
    why: [["Prednost", "Prvi korak ka formuli: umesto krugova se gledaju delioci."], ["Mana", "Za svaku sijalicu iznova deli svim brojevima do korena."]],
    frames({ n }) {
      const f = [];
      f.push({ b: 0, count: 0, hl: ["(1..=n).filter(lit).count() as i32"], say: n ? "Niza nema. Za svaku sijalicu se posebno odlučuje da li na kraju svetli, i broje se one koje svetle." : "Opseg od 1 do 0 je prazan, pa nema šta da se broji." });
      let count = 0;
      for (let b = 1; b <= n; b++) {
        const P = pairs(b), sq = P.at(-1)[0] === P.at(-1)[1];
        if (sq) count++;
        const text = P.map(([d, e]) => `${d} · ${e}`).join(", ");
        f.push({ b, count, hl: sq ? ["odd ^= d == bulb / d;"] : ["while d * d <= *bulb {"], say: b === 1 ? "Sijalica 1: jedini delilac je 1, i par mu je on sam. To je jedan pritisak, pa <b>svetli</b>."
          : sq ? `Sijalica ${b}: ${text}. U paru ${P.at(-1)[0]} · ${P.at(-1)[0]} je isti broj dvaput, a krug ${P.at(-1)[0]} postoji samo jednom. Zato je pritisaka ${divisors(b).length}, neparno, i sijalica <b>svetli</b>.`
            : b === 2 ? "Sijalica 2: par 1 · 2, dakle dva pritiska. Drugi poništi prvi, i sijalica ne svetli." : P.length === 1 ? `Sijalica ${b}: samo par ${text}. Prost broj ima dva delioca i nikad ne svetli.` : `Sijalica ${b}: ${text}. Svaki par su dva pritiska koja se poništavaju. Ne svetli.` });
      }
      f.push({ b: n + 1, count, done: true, answer: count, hl: ["pub fn bulb_switch"], say: `Odgovor je <b>${count}</b>.${n ? " Svetle samo one kod kojih se jedan par sastoji od istog broja." : ""}` });
      return f;
    },
    draw(f, { n }) {
      const sq = (b) => Number.isInteger(Math.sqrt(b)), m = [label("l", 24, 40, "sijalice"), ...bulbs(n, 60, (b) => (b === f.b ? "active" : b > f.b ? "idle" : sq(b) ? "found" : "seen"))];
      if (f.b >= 1 && f.b <= n) {
        const P = pairs(f.b);
        m.push(label("pl", 24, 136, `delioci broja ${f.b}, u parovima`));
        P.forEach(([d, e], i) => m.push(mark.cell("d" + i, W / 2 - (P.length * 150) / 2 + i * 150 + 10, 150, 130, 42, `${d} · ${e}`, { size: 18, state: d === e ? "found" : "compare" })));
        m.push(center("t", 232, sq(f.b) ? `pritisaka: ${divisors(f.b).length}, neparno` : `pritisaka: ${divisors(f.b).length}, parno`));
      } else m.push(center("t", 180, f.done ? "gotovo" : "nijedna još nije proverena"));
      m.push(label("c", W / 2, 270, `svetli do sada: ${f.count}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Red u kom stižu pritisci nije važan, važan je samo njihov broj, i to samo da li je paran. To je ${concept("parnost", "parnost")}. A broj pritisaka je broj delilaca.</p>`],
      ["Zašto se ide samo do korena", `
        <p>Od dva broja čiji je proizvod b, manji nije veći od korena iz b. Zato je dovoljno probati d dok je d · d ≤ b, i svakom naći par. To je isto ${concept("probno-deljenje", "probno deljenje")} kao kod provere da li je broj prost.</p>`],
      ["Šta radi odd ^= …", `
        <p>${code("odd ^= uslov")} promeni vrednost samo kad je uslov ispunjen. Pun par bi je promenio dvaput, dakle nikako, pa se preskače. Ostaje samo par od dva ista broja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n√n)</b>. Za milion sijalica je to više od 600 miliona deljenja. <b>Memorija, O(1)</b>.</p>
        <p>Simulacija isti posao radi obrnuto, od delioca ka umnošcima. Zato nikad ne proba broj koji nije delilac, i na velikom n je mnogo brža.</p>`],
      ["Šta se iz ovoga vidi", `
        <p>Rezultat unutrašnje petlje je tačan samo za brojeve oblika d · d. Čim se to primeti, deljenja više ne trebaju, i nastaju sledeća dva rešenja.</p>`],
    ],
  };

  // ---------- 3. brojanje kvadrata ----------
  const squares = {
    id: "kvadrati", tab: "3. Brojanje kvadrata", name: "Brojanje kvadrata", file: "count_squares", technique: ["Parity"], title: "Svetle samo 1, 4, 9, 16", height: 290,
    time: "O(√n)", space: "O(1)",
    lead: "Svetle tačno oni čiji je broj kvadrat. Zato se ide od kvadrata do kvadrata, dok ne pređe n.",
    pro: "Samo celi brojevi; za n do stotinak najbrže", con: "Za milijardu je 31.623 koraka, a dovoljan je jedan",
    why: [["Prednost", "Nema decimalnog računa, pa nema ni pitanja o zaokruživanju."], ["Mana", "Trajanje raste sa korenom, a kod formule je uvek isto."]],
    frames({ n }) {
      const f = [], ans = Math.floor(Math.sqrt(n));
      f.push({ k: 0, hl: ["let mut lit = 0;"], say: "Nijedan kvadrat još nije nađen. Prvi kandidat je 1 · 1." });
      for (let k = 1; k <= ans; k++) f.push({ k, hl: ["lit += 1;"], say: k === 1 ? `1 · 1 = 1 nije veće od ${n}, pa sijalica 1 svetli.` : `${k} · ${k} = ${k * k} nije veće od ${n}, pa svetli i sijalica ${k * k}. ${plural(2 * k - 2, "Preskočena je", "Preskočene su", "Preskočeno je")} ${2 * k - 2} ${plural(2 * k - 2, "sijalica", "sijalice", "sijalica")} između, i nijedna ne svetli.` });
      f.push({ k: ans, fail: true, hl: ["while (lit + 1) * (lit + 1) <= n {"], say: `${ans + 1} · ${ans + 1} = ${(ans + 1) ** 2} je veće od ${n}. Ta sijalica ne postoji, a ni nijedan veći kvadrat, pa se staje.` });
      f.push({ k: ans, done: true, answer: ans, hl: ["pub fn bulb_switch"], say: `Kvadrata ima <b>${ans}</b>, i to je odgovor.${ans > 1 ? " Razmaci između njih su 3, 5, 7 i tako dalje, pa koraka treba sve manje u odnosu na n." : ""}` });
      return f;
    },
    draw(f, { n }) {
      const isLit = (b) => Number.isInteger(Math.sqrt(b)) && b <= f.k * f.k, m = [label("l", 24, 40, "sijalice"), ...bulbs(n, 110, (b) => (isLit(b) ? "found" : b < f.k * f.k || f.fail || f.done ? "seen" : "idle"))];
      const at = (b) => X(b - 1, n) + D / 2;
      for (let k = 2; k <= f.k; k++) m.push(mark.arc("a" + k, at((k - 1) ** 2), at(k * k), 106, { state: "found" }));
      m.push(center("t", 206, f.done ? `kvadrata do ${n}: ${f.k}` : f.fail ? `${f.k + 1} · ${f.k + 1} = ${(f.k + 1) ** 2}, više od ${n}` : f.k ? `${f.k} · ${f.k} = ${f.k * f.k}` : "sledeći: 1 · 1"), label("c", W / 2, 250, `lit = ${f.k}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Broj delilaca je neparan samo kod kvadrata, a dokaz je na kartici „Zadatak“. Pitanje „koliko sijalica svetli“ zato postaje „koliko ima k za koje je k · k najviše n“.</p>`],
      ["Zašto je tačno", `
        <p>Brojač ${code("lit")} je uvek broj kvadrata koji su već nađeni, a poslednji je ${code("lit * lit")}. Sledeći kandidat je ${code("(lit + 1) * (lit + 1)")}. Kad on pređe n, prelaze ga i svi veći.</p>`],
      ["Prelivanje", `
        <p>Za n do milijardu je najveći izračunat kvadrat 31.623², oko milijardu i 14 hiljada, i staje u ${code("i32")}. Za n blizu ${code("i32::MAX")} ne bi stao: 46.341² je veće od najvećeg ${code("i32")}. Tada bi trebalo množiti u ${code("i64")}. Vidi ${concept("min-max", "i32::MIN i i32::MAX")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n)</b>: za milijardu 31.623 množenja. <b>Memorija, O(1)</b>.</p>`],
      ["Bez množenja", `
        <p>Razlika susednih kvadrata je uvek sledeći neparan broj: 1, 3, 5, 7. Umesto množenja može da se oduzima od n redom 1, 3, 5, 7, dok ne ponestane. Broj oduzimanja je isti odgovor.</p>`],
    ],
  };

  // ---------- 4. formula ----------
  const root = {
    id: "koren", tab: "4. Koren", name: "Koren", file: "square_root", best: true, technique: ["Parity"], title: "Kvadrata do n ima koliko i ceo deo korena", height: 300,
    time: "O(1)", space: "O(1)",
    lead: "Kvadrati 1², 2², …, k² staju u n tačno dok je k najviše √n. Zato je odgovor ceo deo korena, i nijedan krug ne mora da se izvede.",
    pro: "Jedan račun, isto trajanje za deset i za milijardu sijalica", con: "Tačno je zato što se zna da f64 ovde ne greši; za 64-bitni n to više ne važi samo od sebe",
    why: [["Zašto je izabrano", "Jedino ne zavisi od n. Za milijardu sijalica traje koliko i za deset."], ["Ključ", "Neparan broj delilaca imaju samo kvadrati."]],
    frames({ n }) {
      const r = Math.sqrt(n), k = Math.floor(r), exact = k * k === n, shown = exact ? String(k) : r.toFixed(4).replace(".", ",");
      return [
        { step: 0, hl: ["pub fn bulb_switch(n: i32) -> i32 {"], say: `Traži se najveće k za koje je k² ≤ ${n}. Kvadrati do njega su 1², 2², …, k², dakle ima ih baš k.` },
        { step: 1, shown, hl: ["f64::from(n)"], say: `${n} se pretvori u decimalan broj. Svaki ${code("i32")} staje u ${code("f64")} bez zaokruživanja, jer ${code("f64")} pamti 53 bita.` },
        { step: 2, shown, hl: [".sqrt()"], say: `Koren iz ${n} je ${exact ? `tačno ${k}, jer je ${n} kvadrat` : `oko ${shown}`}.` },
        { step: 3, shown, k, hl: [".sqrt() as i32"], say: exact ? `${code("as i32")} odseca decimale, a ovde ih nema. Ostaje ${k}.` : `${code("as i32")} odseca decimale, <b>ne zaokružuje</b>. Od ${shown} ostaje ${k}. ${r - k >= 0.5 ? `Zaokruživanje bi dalo ${k + 1}, a ${k + 1}² = ${(k + 1) ** 2} je više od ${n}.` : ""}` },
        { step: 4, shown, k, done: true, answer: k, hl: ["f64::from(n).sqrt() as i32"], say: `Provera: ${k}² = ${k * k} nije veće od ${n}, a ${k + 1}² = ${(k + 1) ** 2} jeste. Odgovor je <b>${k}</b>.` },
      ];
    },
    draw(f, { n }) {
      const m = [label("l", 24, 34, "sijalice, za poređenje"), ...bulbs(n, 48, (b) => (f.done && Number.isInteger(Math.sqrt(b)) ? "found" : f.done ? "seen" : "idle"))];
      const names = ["n kao f64", "koren", "ceo deo"], values = [n, f.shown, f.k];
      for (const i of [0, 1, 2]) {
        const x = 90 + i * 210, on = f.step > i;
        m.push(label("n" + i, x + 80, 140, names[i], { anchor: "middle" }), mark.cell("c" + i, x, 152, 160, 50, on ? values[i] : "", { size: 20, state: !on ? "ghost" : f.step === i + 1 ? "active" : f.done && i === 2 ? "found" : "seen" }));
        if (i) m.push(mark.link("a" + i, x - 46, 177, x - 6, 177, { arrow: true, state: f.step > i ? "active" : "dim" }));
      }
      m.push(center("t", 256, f.done ? `${f.k}² ≤ ${n} < ${f.k + 1}²` : `najveće k sa k² ≤ ${n}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje broji k redom dok je k² ≤ n. Poslednje takvo k je ceo deo korena iz n, a pošto su nađeni svi od 1 do njega, ono je i njihov broj.</p>`],
      ["Zašto je tačno, u celini", `
        <ol><li>Sijalicu b pritisnu krugovi koji dele b.</li>
        <li>Delioci idu u parovima d i b / d, pa ih je paran broj, osim ako je neki d sam sebi par.</li>
        <li>To se dešava samo kada je b = d². Dakle svetle tačno kvadrati.</li>
        <li>Kvadrata od 1 do n ima onoliko koliko ima celih k od 1 do √n.</li></ol>`],
      ["Sme li se verovati decimalnom korenu", `
        <p>Sme za ${code("i32")}. Sam n staje u ${concept("f64", "f64")} tačno, a ${code("sqrt")} vraća najbliži mogući decimalan broj. Kad je n kvadrat, koren je ceo broj i dobija se bez greške. Opasan je slučaj n = k² − 1, gde je pravi koren malo ispod k: tu bi zaokruživanje naviše dalo pogrešno k. Rastojanje od k je oko 1 / (2k), za najveće k više od stohiljaditog dela, a ${code("f64")} na toj veličini razlikuje brojeve bliže od stomilijarditog dela. Test proverava svaki kvadrat koji staje u ${code("i32")}, i broj pre i posle njega.</p>
        <p>Za ${code("u64")} ovo ne važi: brojevi iznad 2<sup>53</sup> se zaokruže već pri pretvaranju. Tada treba celobrojni koren, ${code("n.isqrt()")}. Kako se računa bez decimalnih brojeva, pokazuje zadatak <a href="../leetcode_0069_sqrt/index.html">Sqrt(x)</a>.</p>`],
      ["Zamka: zaokruživanje", `
        <p>${code("as i32")} odseca, a ${code("round()")} bi zaokružio. Za n = 8 je koren oko 2,83; odsecanje daje 2, a zaokruživanje 3, iako je 3² = 9 više od 8.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(1)</b>. Koren iz ${code("f64")} je jedna naredba procesora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("f64::from(n)")} postoji samo za tipove koji staju bez gubitka. Za ${code("i64")} se ne prevodi, pa sam prevodilac upozori na granicu o kojoj je bilo reči. Oblik ${code("n as f64")} bi prošao ćutke.</li>
        <li>Celobrojni ${code("isqrt")} je u biblioteci od verzije 1.84.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 319, title: "Bulb Switcher", difficulty: "Srednje", url: "https://leetcode.com/problems/bulb-switcher/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: zagonetka koja se svodi na ceo deo korena, a za njega postoji gotova funkcija",
      summary: "Od n ugašenih sijalica se u krugu k prebaci svaka k-ta. Koliko ih na kraju svetli?",
      topics: ["Math"],
      techniques: ["Parity", "Simulation", "Trial division"],
      structures: ["Vec"],
      rust: ["f64", "step_by"],
    },
    input: {
      fields: [{ id: "n", label: "broj sijalica", size: 8 }],
      presets: [
        { label: "Dvanaest", values: { n: "12" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2: nijedna", values: { n: "0" } },
        { label: "LeetCode 3: jedna", values: { n: "1" } },
        { label: "Tačno kvadrat", values: { n: "16" } },
        { label: "Zamka: jedan manje od kvadrata", values: { n: "15" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d+$/.test(t) || Number(t) > MAX_N) throw new Error(`broj sijalica: za prikaz je ceo broj od 0 do ${MAX_N}.`);
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * (MAX_N + 1)) }),
      /** Nezavisno od scena: simulacija nad skupom upaljenih. */
      valid({ n }, ans) {
        const on = new Set();
        for (let k = 1; k <= n; k++) for (let b = k; b <= n; b += k) if (!on.delete(b)) on.add(b);
        return ans === on.size;
      },
    },
    scenes: [task, simulation, parity, squares, root],
    compare: {
      nLabel: "broj sijalica",
      layouts: [["bulbs", "od 90 % do 100 % navedenog n"]],
      race: [100, 10000, 1000000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija slučajno n, najviše deset odsto manje od navedenog. Prva dva rešenja nisu merena za milijardu. Kod korena je veliki deo izmerenog vremena sam poziv i petlja merenja.",
      verdictTitle: "Izabrano: koren",
      verdict(bench, num) {
        const at = (n) => bench.bulbs.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 10 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const top = at(1e9), mil = at(1e6), ten = at(10);
        const loses = bench.bulbs.filter((r) => r.count_squares < r.square_root * 0.95);
        return `<p>O(1) vremena i memorije: ${t(ten.square_root)} za 10 sijalica i ${t(top.square_root)} za milijardu.</p>
        <ul><li><b>Zašto ne simulacija:</b> za milion sijalica traje ${t(mil.simulation)}, a za milijardu bi tražila gigabajt.</li>
        <li><b>Zašto ne parnost delilaca:</b> za milion ${t(mil.divisor_parity)}, ${x(mil.divisor_parity, mil.simulation)} puta duže i od simulacije. Najveći deo deljenja se radi sa brojevima koji nisu delioci.</li>
        <li><b>Zašto ne brojanje kvadrata:</b> za milijardu ${t(top.count_squares)}, ${x(top.count_squares, top.square_root)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od brojanja kvadrata za ${loses.map((r) => `n = ${num(r.n)} (${t(r.count_squares)} prema ${t(r.square_root)})`).join(" i ")}. Nekoliko množenja je brže od jednog korena.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Celobrojni koren iz biblioteke</b>, ${code("n.isqrt()")}: ${t(ten.isqrt)} za 10 i ${t(top.isqrt)} za milijardu. Nema pitanja o decimalama, pa je jednako dobar izbor.</li></ul>`;
      },
      article: [
        ["Svako rešenje zna nešto više od prethodnog", `
          <table><thead><tr><th>rešenje</th><th>šta zna</th><th>posao za milijardu sijalica</th></tr></thead><tbody>
          <tr><td>simulacija</td><td>samo pravila</td><td>oko 21 milijarda pritisaka i 1 GB</td></tr>
          <tr><td>parnost delilaca</td><td>broj pritisaka je broj delilaca</td><td>oko 20 hiljada milijardi deljenja</td></tr>
          <tr><td>brojanje kvadrata</td><td>neparno delilaca imaju samo kvadrati</td><td>31.623 množenja</td></tr>
          <tr><td>koren</td><td>kvadrata do n ima ⌊√n⌋</td><td>jedan koren</td></tr></tbody></table>`],
        ["Kako se do ovoga dolazi", `
          <p>Najlakše je napisati simulaciju, pustiti je za n od 0 do 20 i ispisati odgovore: 0, 1, 1, 1, 2, 2, 2, 2, 2, 3. Odgovor poraste baš na 1, 4, 9 i 16. Iz obrasca se dobije pretpostavka, a parovi delilaca je dokazuju. Isti put, od sporog rešenja do formule, ima i zadatak <a href="../leetcode_0292_nim_game/index.html">Nim Game</a>.</p>`],
        ["Kad se pravila promene", `
          <p>Ako se izvede samo prvih m krugova, a ne svih n, neki parovi ostaju prepolovljeni i koren više ne važi. Simulacija tada radi uz jednu izmenu, granicu spoljne petlje. Zato je dobro znati i sporije rešenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga po k.</b> Najveće k sa k² ≤ n može da se nađe i polovljenjem, u petnaestak koraka. To je drugi način da se izračuna isti koren, i pokazan je kod zadatka <a href="../leetcode_0069_sqrt/index.html">Sqrt(x)</a>.</li>
          <li><b>Njutnova metoda.</b> Isto, na drugi način; vidi ${concept("njutnova-metoda", "Newton's method")}.</li>
          <li><b>Simulacija sa bitovima.</b> Osam puta manje memorije, a isti broj pritisaka.</li>
          <li><b>Rastavljanje na proste činioce.</b> Broj delilaca je proizvod izložilaca uvećanih za jedan, i neparan je samo ako su svi izložioci parni. To je drugi dokaz za kvadrate, a kao račun je sporiji.</li></ul>`],
      ],
    },
  });
})();
