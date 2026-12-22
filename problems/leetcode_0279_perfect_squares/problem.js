// Perfect Squares: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const squares = (n) => `${n} ${plural(n, "kvadrat", "kvadrata", "kvadrata")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 31;

  // ---------- račun ----------
  const upTo = (n) => range(Math.floor(Math.sqrt(n))).map((r) => (r + 1) ** 2);
  /** fewest[i] za svako i do n. */
  function table(n) { const t = [0]; for (let i = 1; i <= n; i++) t.push(1 + Math.min(...upTo(i).map((s) => t[i - s]))); return t; }
  /** Jedan najkraći zbir, od većih kvadrata ka manjim. */
  function bestSum(n) { const t = table(n), out = []; for (let i = n; i > 0;) { const s = upTo(i).reverse().find((q) => t[i - q] === t[i] - 1); out.push(s); i -= s; } return out.sort((a, b) => b - a); }
  function greedySum(n) { const out = []; for (let i = n; i > 0;) { const s = upTo(i).at(-1); out.push(s); i -= s; } return out; }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Zbir kao traka: širina dela je baš njegova vrednost, pa su dva zbira istog broja jednako duga. */
  const UNIT = (n) => Math.min(44, 660 / n);
  const bar = (key, y, n, parts, state) => { let at = 0; const u = UNIT(n), x0 = (W - n * u) / 2; return parts.map((s, i) => { const x = x0 + at * u; at += s; return mark.cell(key + i, x, y, s * u - 2, 40, s, { size: s === 1 ? 13 : 18, state }); }); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći kvadrat prvo nije uvek najbolje", height: 290,
    lead: "Broj <b>n</b> treba zapisati kao zbir kvadrata: 1, 4, 9, 16… Isti kvadrat sme više puta. Koliko ih je <b>najmanje</b> potrebno?",
    frames({ n }) {
      const g = greedySum(n), b = bestSum(n), f = [], sq = upTo(n);
      f.push({ parts: [n], state: "idle", name: `n = ${n}`, note: `na raspolaganju: ${sq.join(", ")}`, say: `Broj ${n} treba sastaviti od kvadrata. ${sq.length === 1 ? "U njega staje samo kvadrat 1." : `U njega staju ${sq.slice(0, -1).join(", ")} i ${sq.at(-1)}.`} Na slici je dužina svakog dela njegova vrednost.` });
      f.push({ parts: Array(n).fill(1), state: "compare", name: "same jedinice", note: `sabiraka: ${n}`, say: `Rešenje uvek postoji, jer je i 1 kvadrat: ${n === 1 ? "ovde je dovoljna jedna jedinica." : `u najgorem slučaju se uzme ${n} ${plural(n, "jedinica", "jedinice", "jedinica")}.`} Pitanje je samo koliko može kraće.` });
      if (n > 3) f.push({ parts: g, state: g.length > b.length ? "compare" : "found", name: "uvek najveći koji staje", note: `sabiraka: ${g.length}`, say: `Prva pomisao: uzmi najveći kvadrat koji staje, pa isto sa ostatkom. To daje ${g.join(" + ")}, dakle ${squares(g.length)}.${g.length > b.length ? "" : " Ovde je to i najmanje moguće, ali nije pravilo: probaj 12 ili 18."}` });
      if (g.length > b.length) f.push({ parts: b, state: "found", name: "bolje", note: `sabiraka: ${b.length}`, say: `Može i kraće: ${b.join(" + ")}. ${g[0] > b[0] ? `Veliki kvadrat ${g[0]} ostavi ${n - g[0]}, a to se teško sastavlja. Kvadrat ${b[0]} ostavi ${n - b[0]}, što ide lakše.` : "Prvi kvadrat je isti, ali se ostatak drugačije deli."} Zato pohlepni izbor nije tačan.` });
      f.push({ parts: b, state: "seen", done: true, answer: b.length, name: b.length > 1 ? `${n} = ${b.join(" + ")}` : `${n} je i sam kvadrat`, note: `odgovor: ${b.length}`, say: `Odgovor je <b>${b.length}</b>. Zadatak traži samo broj sabiraka, a ne i koji su.` });
      return f;
    },
    draw: (f, { n }) => [center("t", 70, f.name, 18), ...bar("b", 110, n, f.parts, f.state), center("c", 214, f.note, f.done ? 22 : 17)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 12 je odgovor 3, jer je 12 = 4 + 4 + 4. Za 13 je 2, jer je 13 = 9 + 4. Brojevi idu od 1 do 10.000. Nula nije dozvoljena kao sabirak, i ne bi ni pomogla.</p>`],
      ["Zašto pohlepni izbor greši", `
        <p>Za 12 najveći kvadrat je 9. Ostaju 3, a ona traže tri jedinice, ukupno četiri sabirka umesto tri. To nije retkost: od svih brojeva do 10.000 uzimanje najvećeg greši kod 6.440. Najgore prođe, na primer, 7.223, gde daje sedam sabiraka.</p>
        <p>Isto se dešava kod vraćanja kusura kad novčanice nemaju pogodne vrednosti. Vidi ${concept("pohlepni-izbor", "Pohlepni izbor")}.</p>`],
      ["Ključno zapažanje", `
        <p>Neki sabirak mora da bude poslednji. Kad se on skine, ostaje manji broj sa istim pitanjem. Zato je odgovor za n za jedan veći od najboljeg odgovora među brojevima n − 1, n − 4, n − 9… Prva dva rešenja koriste samo to.</p>`],
      ["Drugo zapažanje: odgovor je uvek mali", `
        <p>Četiri kvadrata su dovoljna za svaki broj. To je dokazao Lagranž 1770. godine. Mogući odgovori su, dakle, samo 1, 2, 3 i 4. Do 10.000 jedan kvadrat ima 100 brojeva, dva 2.649, tri 5.586, a četiri 1.665. Treće rešenje zato ne traži zbir, nego samo proverava kojoj od te četiri grupe broj pripada.</p>`],
    ],
  };

  // ---------- 1. tabela ----------
  const PER = 16, PX = 45, spots = (n, look) => range(n + 1).flatMap((i) => {
    const x = (W - Math.min(n + 1, PER) * PX + 5) / 2 + (i % PER) * PX, y = 44 + Math.floor(i / PER) * 66, o = look(i);
    return [label("i" + i, x + 20, y - 6, i, { anchor: "middle", size: 12 }), mark.cell("f" + i, x, y, 40, 36, o.text ?? "", { size: 17, state: o.state })];
  });
  const inTable = {
    id: "tabela", tab: "1. Tabela", name: "Tabela", file: "table", technique: ["Knapsack"], title: "Odgovor za svaki broj, od jedinice naviše", height: 320,
    time: "O(n√n)", space: "O(n)",
    lead: "Za svaki broj i od 1 do n probaju se svi kvadrati koji u njega staju. Ostatak posle kvadrata je manji broj, a njegov odgovor već piše u tabeli.",
    pro: "Daje odgovor za sve brojeve do n odjednom; radi i kad umesto kvadrata stoje bilo koje vrednosti", con: "Računa i brojeve koji za n nisu potrebni; najsporije za veliko n",
    why: [["Prednost", "Isti kod rešava i vraćanje kusura sa bilo kojim novčanicama."], ["Mana", "Za jedan broj popuni celu tabelu, od početka."]],
    frames({ n }) {
      const t = table(n), f = [], SET = "fewest[i] = 1 + rests.min().unwrap_or(0);";
      f.push({ i: 0, hl: ["let mut fewest = vec![0; n + 1];"], say: `Polje i čuva najmanji broj kvadrata za broj i. Za nulu ne treba nijedan, pa je tu 0. Ostalih ${n} ${plural(n, "polje", "polja", "polja")} se popunjava redom.` });
      for (let i = 1; i <= n; i++) {
        const sq = upTo(i), min = t[i] - 1, from = sq.filter((s) => t[i - s] === min);
        const own = sq.at(-1) === i;
        f.push({ i, hl: i === 1 ? [".take_while(|&square| square <= i)", SET] : [SET], say: i === 1 ? "U 1 staje samo kvadrat 1, a ostatak je 0. Odgovor je 1 + 0 = 1."
          : own ? `${i} je i sam kvadrat: ostatak je 0, i dovoljan je jedan.`
          : sq.length === 1 ? `U ${i} staje samo jedinica. Ostaje ${i - 1}, a za njega piše ${t[i - 1]}, pa je odgovor ${t[i]}.`
          : `Za ${i} ${plural(sq.length, "postoji", "postoje", "postoji")} ${sq.length} ${plural(sq.length, "mogućnost", "mogućnosti", "mogućnosti")}. ${from.length > 1 ? `Najbolje i međusobno jednake su one sa kvadratima ${list(from)}` : `Najbolja je ona sa kvadratom ${from[0]}: ostaje ${i - from[0]}, za koji piše ${min}`}. Zato je odgovor 1 + ${min} = ${t[i]}.` });
      }
      f.push({ i: n, done: true, answer: t[n], hl: ["fewest[n]"], say: `U polju ${n} piše <b>${t[n]}</b>. Usput su rešeni i svi manji brojevi.` });
      return f;
    },
    draw(f, { n }) {
      const t = table(n), sq = f.done || !f.i ? [] : upTo(f.i), min = Math.min(...sq.map((s) => t[f.i - s]));
      const m = spots(n, (i) => {
        const read = sq.includes(f.i - i);
        return { text: i <= f.i ? t[i] : "", state: i > f.i ? "ghost" : f.done && i === n ? "found" : i === f.i && f.i ? "active" : read ? (t[i] === min ? "found" : "compare") : "seen" };
      });
      if (sq.length) {
        const w = 124, x0 = (W - sq.length * w + 8) / 2;
        sq.forEach((s, j) => m.push(label("cl" + j, x0 + j * w + 58, 196, `kvadrat ${s}`, { anchor: "middle", size: 13 }), mark.cell("c" + j, x0 + j * w, 206, 116, 38, `1 + ${t[f.i - s]} = ${1 + t[f.i - s]}`, { size: 15, state: t[f.i - s] === min ? "found" : "compare" }), label("cs" + j, x0 + j * w + 58, 264, `ostaje ${f.i - s}`, { anchor: "middle", size: 13 })));
      } else m.push(center("s", 226, f.done ? `najmanje za ${n}: ${t[n]}` : "zbir 0: nijedan kvadrat", 17));
      m.push(label("lg", W / 2, 302, "iznad polja je broj, a u polju najmanji broj kvadrata za njega", { anchor: "middle", size: 13 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je neograničeni ${concept("problem-ranca", "ranac")}: predmeti su kvadrati, svakog ima koliko god treba, a ranac od n mora da se popuni tačno, i to sa što manje predmeta. Pravilo je <code>fewest[i] = 1 + najmanje od fewest[i − kvadrat]</code>.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi najkraći zbir za i, i izdvoji mu bilo koji sabirak s. Ostali sabirci su zbir za i − s, i to najkraći, jer bi inače i ceo mogao kraće. Petlja proba svaki s, pa naiđe i na taj. Pošto se ide od manjih ka većim, svi ostaci su već rešeni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n√n):</b> u broj i staje √i kvadrata. Za n = 10.000 je to 661.750 čitanja tabele. <b>Memorija, O(n):</b> jedan broj po polju.</p>`],
      ["Kad je ovo pravi izbor", `
        <ul><li><b>Druge vrednosti umesto kvadrata.</b> Za kovanice od 1, 5, 7 i 12 nikakva teorema ne postoji, a tabela radi bez izmene. Samo tada zbir ne mora uvek da postoji, pa neka polja moraju da znače „ne može“.</li>
        <li><b>Mnogo pitanja.</b> Jednom popunjena tabela do 10.000 na svako sledeće pitanje odgovori jednim čitanjem.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(1..)</code> je opseg bez kraja, a ${concept("take-while", "take_while")} ga prekine kod prvog kvadrata koji ne staje. Nema računanja korena.</li>
        <li><code>rests</code> je iterator koji čita <code>fewest</code>. Pozajmica traje do poziva <code>min()</code>, pa je upis u isto polje niza posle toga dozvoljen, i to u istom redu.</li>
        <li><code>min()</code> vraća <code>Option</code>, jer iterator može da bude prazan. Ovde nikad nije: jedinica uvek staje.</li></ul>`],
    ],
  };

  // ---------- 2. slojevi ----------
  /** Tok pretrage: za svaki obrađen broj šta je novo, šta je već viđeno i da li je nađena nula. */
  function search(n) {
    const layers = [[n]], seen = new Set(), steps = [];
    for (let c = 1; ; c++) {
      const next = [];
      layers.push(next);
      for (const from of layers[c - 1]) {
        const fresh = [], old = [];
        for (const s of upTo(from)) {
          const rest = from - s;
          if (!rest) { steps.push({ c, from, fresh, old, zero: true, layers: layers.map((l) => [...l]) }); return steps; }
          if (seen.has(rest)) old.push(rest); else { seen.add(rest); next.push(rest); fresh.push(rest); }
        }
        steps.push({ c, from, fresh, old, layers: layers.map((l) => [...l]) });
      }
    }
  }
  const list = (a) => (a.length < 2 ? String(a[0]) : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const layers = {
    id: "slojevi", tab: "2. Slojevi", name: "Pretraga u širinu", file: "layers", technique: ["Breadth-first search"], title: "Od n ka nuli, po jedan kvadrat u koraku", height: 330,
    time: "O(n√n)", space: "O(n)",
    lead: "Iz svakog broja se jednim korakom stiže do brojeva manjih za neki kvadrat. Prvo se obiđe sve što je na jedan korak, pa sve na dva. Sloj u kom se pojavi nula je odgovor.",
    pro: "Staje čim nađe odgovor, i gleda samo brojeve do kojih se stvarno stiže", con: "Za brojeve kojima trebaju četiri kvadrata obiđe veliku većinu manjih brojeva",
    why: [["Prednost", "Za veliko n mnogo brže od tabele, a ne traži nikakvu teoremu."], ["Mana", "Pamti koje je brojeve videlo, pa memorija raste sa n."]],
    frames({ n }) {
      const steps = search(n), f = [];
      f.push({ layers: [[n]], hl: ["let mut layer = vec![n];"], say: `Polazi se od ${n}. Korak je oduzimanje jednog kvadrata, a cilj je nula. Najmanji broj koraka je i najmanji broj kvadrata.` });
      let c = 0;
      for (const s of steps) {
        const opens = s.c !== c ? (s.c === 1 ? "" : `Sloj ${s.c - 1} je gotov, a nule nema. Kreće se na sloj ${s.c}. `) : "";
        c = s.c;
        if (s.zero) f.push({ ...s, hl: ["return count;"], say: `${opens}${s.from} je kvadrat, pa se iz njega jednim oduzimanjem stiže do nule. Nije važno šta je još ostalo u redu: kraći put bi već bio nađen.` });
        else f.push({ ...s, hl: s.fresh.length ? ["seen[rest] = true;", "next.push(rest);"] : ["if !seen[rest] {"], say: `${opens}Iz ${s.from} se stiže do ${list([...s.fresh, ...s.old].sort((x, y) => y - x))}.${s.old.length ? ` ${s.old.length > 1 ? "Brojevi" : "Broj"} ${list(s.old)} ${s.old.length > 1 ? "su već viđeni" : "je već viđen"}, pa se ${s.old.length > 1 ? "ne dodaju" : "ne dodaje"}: ranije se do ${s.old.length > 1 ? "njih" : "njega"} stiglo za isto ili manje koraka.` : s.c === 1 ? " Svi su novi." : ""}` });
      }
      f.push({ ...steps.at(-1), done: true, answer: c, hl: ["pub fn num_squares"], say: `Nula je u sloju ${c}, pa je odgovor <b>${c}</b>. Obrađen${plural(steps.length, " je", "a su", "o je")} ${steps.length} ${plural(steps.length, "broj", "broja", "brojeva")}${n > 1 ? `, umesto svih ${n} kao kod tabele` : ""}.` });
      return f;
    },
    draw(f) {
      const m = [], CWD = 32, P = 35;
      f.layers.forEach((l, d) => {
        const y = 36 + d * 56;
        m.push(label("l" + d, 20, y + 21, d ? `${d} ${plural(d, "korak", "koraka", "koraka")}` : "početak"));
        const items = f.zero && d === f.c ? [...l, 0] : l;
        items.forEach((v, i) => m.push(mark.cell("v" + v, 98 + i * P, y, CWD, 32, v, { size: 16, state: v === 0 ? "found" : f.done ? "seen" : v === f.from ? "active" : f.fresh?.includes(v) ? "compare" : f.c != null && (d < f.c - 1 || (d === f.c - 1 && i < l.indexOf(f.from))) ? "dim" : "idle" })));
      });
      m.push(label("t", W / 2, 316, f.done ? `odgovor: ${f.answer}` : f.zero ? `${f.from} − ${f.from} = 0` : f.from == null ? "cilj: stići do nule" : `iz ${f.from}, novih brojeva: ${f.fresh.length}`, { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Brojevi od 0 do n su čvorovi, a veza postoji kad se razlikuju za kvadrat. Najmanje sabiraka je onda najkraći put od n do nule. Kad svi koraci vrede isto, najkraći put daje ${concept("pretraga-u-sirinu", "pretraga u širinu")}.</p>`],
      ["Zašto je tačno", `
        <p>Sloj c sadrži baš one brojeve do kojih se stiže sa c oduzimanja, a ne može sa manje. Zato prvi dolazak do nule ne može da se popravi. Već viđen broj se ne dodaje ponovo: sve što se iz njega može, može i iz ranijeg sloja, bar jednako brzo.</p>`],
      ["Zašto prestane rano", `
        <p>Slojeva je najviše četiri, a kad je odgovor 1 ili 2, prođe se samo mali deo brojeva. Tabela to ne može: do n stiže tek pošto reši sve ispred. Najgori ulazi su brojevi oblika 8b + 7. Za njih se prva tri sloja obiđu cela, a u njima je oko pet šestina svih manjih brojeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n√n)</b> u najgorem slučaju: svaki broj se obradi najviše jednom, a iz njega vodi najviše √n veza. <b>Memorija, O(n)</b> za spisak viđenih i dva sloja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Umesto jednog reda postoje dva niza, sadašnji i sledeći sloj. Broj koraka je tada prosto redni broj kruga i ne mora da se pamti uz svaki broj.</li>
        <li>Petlja <code>for count in 1..</code> nema kraj, pa prevodilac traži vrednost i posle nje. <code>unreachable!</code> kaže da se tu ne stiže, i objašnjava zašto.</li>
        <li><code>for &amp;from in &amp;layer</code> samo čita sloj, a <code>next</code> je poseban niz, pa se u njega sme dodavati.</li></ul>`],
    ],
  };

  // ---------- 3. četiri kvadrata ----------
  const four = {
    id: "cetiri_kvadrata", tab: "3. Četiri kvadrata", name: "Teorema o četiri kvadrata", file: "four_squares", best: true, technique: ["Lagrange's four-square theorem", "Two pointers"], title: "Odgovor je 1, 2, 3 ili 4, samo treba znati koji", height: 330,
    time: "O(√n)", space: "O(1)",
    lead: "Više od četiri kvadrata nikad ne treba, a po ostatku pri deljenju sa 8 se vidi kada su četiri zaista nužna. Za 1 i 2 je dovoljan jedan prolaz kroz korene. Sve ostalo je 3.",
    pro: "Najbolja složenost, i najbrže u svakom merenju; bez ijednog niza", con: "Oslanja se na teoremu koja se ne vidi iz koda, i važi samo za kvadrate",
    why: [["Zašto je izabrano", "Najbolja složenost po vremenu i memoriji, i ubedljivo najmanje vreme."], ["Kada ne", "Čim sabirci nisu baš svi kvadrati, teorema ne važi i ostaje tabela."]],
    frames({ n }) {
      const f = [], MATCH = "match (a * a + b * b).cmp(&core) {";
      let core = n;
      f.push({ core, chain: [n], hl: ["let mut core = n;"], say: `Lagranž je dokazao da su za svaki broj dovoljna četiri kvadrata. Zato se samo pita: da li je za ${n} dovoljan jedan, dva ili tri?` });
      const chain = [n];
      while (core % 4 === 0) {
        core /= 4; chain.push(core);
        f.push({ core, chain: [...chain], cut: true, hl: ["core /= 4;"], say: chain.length === 2 ? `${n} je deljivo sa 4. Brojevi ${core} i ${n} imaju isti odgovor: kad se svaki koren udvostruči, zbir se učetvorostruči, a sabiraka ostane isto. Zato je dovoljno rešiti ${core}.` : `I ${core * 4} je deljivo sa 4, pa ostaje ${core}.` });
      }
      const rem = core % 8;
      f.push({ core, chain, rem, hl: ["if core % 8 == 7 {"], say: `${core} pri deljenju sa 8 daje ostatak ${rem}. ${rem === 7 ? "Kvadrati daju samo ostatke 0, 1 i 4, a od tri takva se 7 ne može sabrati. Zato tri kvadrata nisu dovoljna." : "Četiri kvadrata trebaju samo kad je ostatak 7. Dakle, tri su sigurno dovoljna, i još treba videti može li sa jednim ili dva."}` });
      if (rem === 7) { f.push({ core, chain, rem, done: true, answer: 4, hl: ["return 4;"], say: `Odgovor je <b>4</b>, bez ijednog traženja: ${bestSum(n).join(" + ")} = ${n}. Same sabirke kod ne nalazi.` }); return f; }
      let a = 0, b = Math.floor(Math.sqrt(core));
      const top = b;
      f.push({ core, chain, a, b, top, start: true, hl: ["let (mut a, mut b) = (0, f64::from(core).sqrt() as i32);"], say: `Traže se dva korena čiji kvadrati zajedno daju ${core}. Levi kreće od nule, a desni od najvećeg čiji kvadrat staje, ${b}.` });
      while (a <= b) {
        const s = a * a + b * b, sum = `${a * a} + ${b * b} = ${s}`;
        if (s === core) { f.push({ core, chain, a, b, top, s, done: true, answer: a ? 2 : 1, hl: ["Ordering::Equal => return if a == 0 { 1 } else { 2 },"], say: a ? `${sum}, baš koliko treba. Dva kvadrata su dovoljna, pa je odgovor <b>2</b>.${core !== n ? ` Za ${n} su to ${a * a * (n / core)} i ${b * b * (n / core)}.` : ""} Jedan nije dovoljan: to bi se videlo odmah, dok je levi koren bio nula.` : `${sum}. Levi koren je nula, a nula nije sabirak. Broj ${core} je sam kvadrat${core !== n ? `, pa je i ${n} kvadrat` : ""}, i odgovor je <b>1</b>.` }); return f; }
        f.push({ core, chain, a, b, top, s, low: s < core, hl: [MATCH, s < core ? "Ordering::Less => a += 1," : "Ordering::Greater => b -= 1,"], say: s < core ? `${sum}, premalo. Veći desni koren ${b < top ? `je već otpao` : "ne staje"}, pa može da raste samo levi.` : `${sum}, previše. Manji levi koren je već otpao, pa desni mora da se smanji.` });
        if (s < core) a++; else b--;
      }
      f.push({ core, chain, a, b, top, done: true, answer: 3, hl: ["pub fn num_squares"], say: `Koreni su se mimoišli, pa ni jedan ni dva kvadrata nisu dovoljna. Četiri nisu potrebna, i zato je odgovor <b>3</b>: ${bestSum(n).join(" + ")} = ${n}. Same sabirke kod ne nalazi.` });
      return f;
    },
    draw(f) {
      const m = [], C = 72, cx = (W - f.chain.length * 110 + 38) / 2;
      m.push(label("cl", W / 2, 26, f.chain.length > 1 ? "skidanje četvorki: ovi brojevi imaju isti odgovor" : "broj", { anchor: "middle", size: 13 }));
      f.chain.forEach((v, i) => {
        const last = i === f.chain.length - 1;
        m.push(mark.cell("n" + i, cx + i * 110, 38, C, 42, v, { size: 20, state: last ? "active" : "dim" }));
        if (!last) m.push(mark.link("a" + i, cx + i * 110 + C + 4, 59, cx + (i + 1) * 110 - 4, 59, { arrow: true }));
      });
      if (f.rem != null) m.push(...range(8).flatMap((r) => [mark.cell("r" + r, W / 2 - 188 + r * 47, 144, 42, 40, r, { size: 18, state: r === f.rem ? (r === 7 ? "compare" : "found") : r === 7 ? "active" : "idle" })]), label("rl", W / 2, 132, "ostatak pri deljenju sa 8", { anchor: "middle" }), label("r7", W / 2, 208, "samo 7 traži četiri kvadrata", { anchor: "middle" }));
      if (f.a != null) {
        const P = 78, x0 = (W - (f.top + 1) * P + 8) / 2;
        m.push(label("kl", W / 2, 112, "mogući koreni, i ispod njih kvadrati", { anchor: "middle" }));
        range(f.top + 1).forEach((r) => {
          const both = r === f.a && r === f.b, here = r === f.a || r === f.b, x = x0 + r * P;
          m.push(mark.cell("k" + r, x, 150, 70, 40, r, { size: 19, sub: String(r * r), state: f.done && here && f.answer < 3 ? "found" : r === f.a && f.a <= f.b ? "active" : r === f.b && f.a <= f.b ? "compare" : r < f.a || r > f.b ? "dim" : "idle" }));
          if (here && f.a <= f.b) m.push(label("p" + r, x + 35, 140, both ? "a i b" : r === f.a ? "a" : "b", { anchor: "middle" }));
        });
      }
      const say = f.done ? `odgovor: ${f.answer}` : f.s != null ? `${f.a}² + ${f.b}² = ${f.s} ${f.low ? "<" : ">"} ${f.core}` : f.start ? `traži se a² + b² = ${f.core}` : f.rem != null ? `${f.core} = 8 · ${Math.floor(f.core / 8)} + ${f.rem}` : f.cut ? `ostaje da se reši ${f.core}` : "mogući odgovori: 1, 2, 3, 4";
      m.push(center("t", 268, say, f.done ? 22 : 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dve teoreme zajedno daju ceo odgovor. Lagranž: četiri kvadrata su uvek dovoljna. Ležandr: tri nisu dovoljna samo za brojeve oblika 4<sup>a</sup> · (8b + 7). Ostaje da se jedan i dva razlikuju od tri, a za to je dovoljno potražiti dva korena. Više o obe je na stranici ${concept("cetiri-kvadrata", "Lagranžova teorema")}.</p>`],
      ["Zašto ostatak 7 traži četiri", `
        <p>Kvadrat pri deljenju sa 8 daje samo 0, 1 ili 4. Probaj sve zbirove tri takva ostatka: 7 se ne dobija. Za brojeve oblika 8b + 7 su zato nužna četiri. Obrnuti smer, da su za sve ostale tri dovoljna, mnogo je teži, i ovde se uzima kao gotova činjenica. Testovi ga proveravaju za svaki broj do 300.000.</p>`],
      ["Zašto se četvorke skidaju", `
        <p>Ako je 4m zbir jednog, dva ili tri kvadrata, svi oni moraju da budu parni, jer neparan kvadrat pri deljenju sa 4 daje 1. Tada svaki koren može da se prepolovi, i dobije se isto toliko kvadrata za m. Obrnuto, udvostručavanjem korena se od m pravi 4m. Odgovor je dakle isti, i ne mora se pamtiti koliko je četvorki skinuto. Petlja posle toga traži po manjem broju.</p>`],
      ["Zašto dva korena ništa ne preskoče", `
        <p>To su ${concept("dva-pokazivaca", "dva pokazivača")} koji idu jedan ka drugom. Kad je zbir premali, levi koren ne može da uspe ni sa jednim preostalim desnim, jer su svi manji ili jednaki sadašnjem. Zato otpada. Kad je prevelik, isto važi za desni. Svaki korak odbaci jedan koren, a rešenje nikad.</p>
        <p>Pošto levi kreće od nule, prvi pokušaj je ujedno provera da li je broj sam kvadrat. Poseban slučaj za odgovor 1 zato ne treba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n):</b> korena je √n + 1, a svaki korak odbaci jedan. Za n = 10.000 je to najviše oko sto koraka, naspram 661.750 čitanja kod tabele. Skidanje četvorki ima najviše šest krugova. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>f64::from(core).sqrt() as i32</code> daje tačan ceo deo korena za svaki <code>i32</code>, jer ${concept("f64", "f64")} čuva 53 bita. Za <code>i64</code> to više ne bi važilo.</li>
        <li><code>match</code> nad ${concept("ordering", "Ordering")} natera da se napišu sva tri slučaja, pa nijedan ne može da se zaboravi.</li>
        <li><code>a * a + b * b</code> ni za najveći dozvoljen broj ne izlazi iz tipa: zbir nikad ne pređe 2n.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 279, title: "Perfect Squares", difficulty: "Srednje", url: "https://leetcode.com/problems/perfect-squares/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: zbir kvadrata se u programima ne traži; srodan stvaran problem je sastavljanje iznosa od što manje novčanica ili pakovanja, a za njega važi samo tabela, i pripada zadatku o kusuru",
      summary: "Najmanji broj kvadrata celih brojeva čiji je zbir n.",
      topics: ["Dynamic programming", "Math"],
      techniques: ["Breadth-first search", "Knapsack", "Lagrange's four-square theorem", "Two pointers"],
      structures: ["Vec"],
      rust: ["f64", "match", "Ordering", "take_while"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Zamka: najveći prvo", values: { n: "18" } },
        { label: "LeetCode 1", values: { n: "12" } },
        { label: "LeetCode 2", values: { n: "13" } },
        { label: "Trebaju četiri", values: { n: "23" } },
        { label: "Četiri, posle deljenja sa 4", values: { n: "28" } },
        { label: "Sam je kvadrat", values: { n: "16" } },
        { label: "Najmanje n", values: { n: "1" } },
      ],
      parse(q) {
        const s = q.n.trim();
        if (!/^\d+$/.test(s) || +s < 1 || +s > MAX_N) throw new Error(`n: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        return { n: Number(s) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: da li n može od tačno c kvadrata, isprobavanjem svih. */
      valid({ n }, ans) {
        const can = (left, c) => (c === 0 ? left === 0 : range(left + 1).some((r) => r > 0 && r * r <= left && can(left - r * r, c - 1)));
        return can(n, ans) && !range(ans).some((c) => can(n, c));
      },
    },
    scenes: [task, inTable, layers, four],
    compare: {
      nLabel: "n",
      layouts: [["any", "svi brojevi"], ["three", "odgovor je 3"], ["four", "odgovor je 4"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi slučajan broj, od 4n / 5 do n. U drugom rasporedu su samo brojevi kojima trebaju tri kvadrata, što je najgore za izabrano rešenje, a u trećem oni kojima trebaju četiri, što je najgore za pretragu.",
      verdictTitle: "Izabrano: teorema o četiri kvadrata",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 100 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, a = at("any", N), w = at("three", N), q = at("four", N), s = at("any", 30);
        const names = { table: "tabela", layers: "pretraga u širinu" }, kinds = { any: "svi brojevi", three: "odgovor 3", four: "odgovor 4" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.four_squares * 0.97).map((k) => `${names[k]}, ${kinds[l]}, ${num(r.n)}: ${t(r[k])} prema ${t(r.four_squares)}`)));
        return `<p>O(√n) vremena i nijedan niz. Za brojeve oko ${num(N)} mu treba ${t(a.four_squares)}, a u najgorem slučaju, kad su potrebna tri kvadrata, ${t(w.four_squares)}.</p>
        <ul><li><b>Zašto ne tabela:</b> za ${num(N)} traje ${t(a.table)}, ${x(a.table, a.four_squares)} puta duže, jer reši i sve manje brojeve.</li>
        <li><b>Zašto ne pretraga u širinu:</b> ${t(a.layers)}, ${x(a.layers, a.four_squares)} puta duže. Od tabele je za tako veliko n ${x(a.table, a.layers)} puta brža, ali kad trebaju četiri kvadrata, samo ${x(q.table, q.layers)} puta. Za brojeve oko 30 je i od tabele sporija: ${t(s.layers)} prema ${t(s.table)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Gubi od gotove tabele: kad se do ${num(N)} jednom popuni i sačuva, svako sledeće pitanje je jedno čitanje, ${t(a.ready)} prema ${t(a.four_squares)}. To vredi samo kad pitanja ima mnogo i kad je najveći broj unapred poznat.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zna o kvadratima", `
          <table><thead><tr><th>rešenje</th><th>šta koristi</th><th>radi i za druge sabirke</th></tr></thead><tbody>
          <tr><td>tabela</td><td>ništa posebno</td><td>da</td></tr>
          <tr><td>pretraga u širinu</td><td>ništa posebno, ali je brza zato što je odgovor mali</td><td>da</td></tr>
          <tr><td>četiri kvadrata</td><td>dve teoreme o zbirovima kvadrata</td><td>ne</td></tr></tbody></table>`],
        ["Dva korena ili koren ostatka", `
          <p>Provera „da li je zbir dva kvadrata“ može i drugačije: za svako a izračunaj koren od n − a² i vidi da li je ceo. Koraka je nešto manje, ali svaki traži računanje korena, a to je jedna od najsporijih osnovnih operacija procesora. Dva korena koja idu jedan ka drugom traže samo množenje i poređenje. U merenju su za velike brojeve bila oko dva puta brža.</p>`],
        ["Kako doći do ovoga bez teoreme", `
          <p>Malo ko se na razgovoru za posao seti Ležandrovog uslova. Dovoljno je i manje: ako se zna samo Lagranžova teorema, proveri se jedan kvadrat, pa dva, pa tri (za svako a proveri da li je n − a² zbir dva). Ako ništa ne uspe, odgovor je 4. To je O(n) vremena, bez memorije.</p>
          <p>A ko ne zna nijednu, ima tabelu. Kad se njome ispišu odgovori za prvih stotinak brojeva, odmah se vidi da veći od 4 ne postoji, i da su četvorke 7, 15, 23, 28, 31, 39…</p>`],
        ["Šta se dešava kad se kvadrati zamene", `
          <p>Ako umesto kvadrata stoje vrednosti novčanica, odgovor više nije ograničen sa četiri, a za neke iznose i ne postoji. Tada ostaju samo prva dva rešenja. Pretraga u širinu je bolja kad je komada malo, a tabela kad ih je mnogo ili kad treba odgovor za sve iznose.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija bez pamćenja.</b> Isto pravilo kao tabela, ali se isti ostatak rešava mnogo puta.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Isti brojevi kao u tabeli, uz pozive koji idu do n u dubinu, jer se jedinica oduzima prva.</li>
          <li><b>${concept("iterativno-produbljivanje", "Postepeno produbljivanje")}.</b> „Može li sa c kvadrata“ za c = 1, 2, 3… bez spiska viđenih. Radi baš zato što je odgovor najviše 4, i nalazi se između pretrage i teoreme.</li>
          <li><b>Rastavljanje na proste činioce.</b> Broj je zbir dva kvadrata kad se svaki prost činilac oblika 4b + 3 u njemu javlja paran broj puta. Takođe O(√n), ali sa deljenjem umesto sabiranja i dužim kodom.</li></ul>`],
      ],
    },
  });
})();
