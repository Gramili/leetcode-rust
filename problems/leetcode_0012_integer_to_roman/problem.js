// Integer to Roman: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (v) => `<code>${v}</code>`;
  const SYMBOLS = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  const PLACES = [[1000, "M", "?", "?", "hiljade"], [100, "C", "D", "M", "stotine"], [10, "X", "L", "C", "desetice"], [1, "I", "V", "X", "jedinice"]];
  const digitAt = (n, place) => Math.floor(n / place) % 10;
  /** Zapis jedne cifre na datom mestu. */
  const digitRoman = (d, [, one, five, ten]) => (d === 9 ? one + ten : d >= 5 ? five + one.repeat(d - 5) : d === 4 ? one + five : one.repeat(d));
  const parts = (n) => PLACES.map((p) => digitRoman(digitAt(n, p[0]), p));
  const roman = (n) => parts(n).join("");
  const VALUE = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const note = (key, x, y, text, anchor = "middle") => mark.text(key, x, y, text, { anchor, cls: "label", size: 14 });
  /** Dosadašnji rezultat, slovo po slovo. Poslednjih `fresh` slova je tek dodato. */
  function output(text, y, fresh = 0, done = false) {
    const m = [note("lout", 24, y + 27, "roman", "start")];
    if (!text) m.push(note("none", 96, y + 27, "prazno", "start"));
    [...text].forEach((c, i) => m.push(mark.cell("o" + i, 92 + i * 43, y, 38, 42, c, { size: 20, state: done || i >= text.length - fresh ? "found" : "seen" })));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 360,
    lead: "Dat je ceo broj od 1 do 3999. Napiši ga rimskim brojevima.",
    frames({ num }) {
      const p = parts(num), d = PLACES.map((q) => digitAt(num, q[0])), f = [];
      const sub = PLACES.findIndex((_, i) => d[i] === 4 || d[i] === 9), shown = PLACES.map((_, i) => i).filter((i) => d[i]);
      f.push({ say: "Rimski brojevi imaju sedam slova, i svako ima stalnu vrednost. Za razliku od naših cifara, vrednost slova ne zavisi od mesta na kom stoji. Slova se uglavnom samo sabiraju, od većih ka manjim." });
      f.push({ digits: true, say: `Broj ${code(num)} se zapisuje mesto po mesto: hiljade, stotine, desetice, jedinice. Svako mesto dobija svoj komad, nezavisno od ostalih.${d.some((x, i) => !x && PLACES[i][0] < num) ? " Nula se ne piše: rimski zapis za nju nema znak." : ""}` });
      if (sub >= 0) f.push({ digits: true, at: sub, show: [sub], say: `Za cifru ${d[sub]} (${PLACES[sub][4]}) važi izuzetak. Ne piše se četiri puta isto slovo, nego manje slovo ispred većeg: ${code(p[sub])}. Kad manje stoji ispred većeg, oduzima se: ${VALUE[p[sub][1]]} − ${VALUE[p[sub][0]]} = ${d[sub] * PLACES[sub][0]}. Tako se pišu samo četvorke i devetke.` });
      else f.push({ digits: true, show: shown.slice(0, 1), at: shown[0], say: `Cifra ${d[shown[0]]} (${PLACES[shown[0]][4]}) se piše kao ${code(p[shown[0]])}. U ovom broju nema nijedne četvorke ni devetke, pa se sva slova samo sabiraju. Kod njih bi manje slovo stajalo ispred većeg, na primer ${code("IV")} za 4.` });
      f.push({ digits: true, show: shown, out: roman(num), answer: roman(num), say: `Komadi se samo nadovežu: ${shown.map((i) => code(p[i])).join(" + ")}. Odgovor je ${code(roman(num))}.${num >= 1000 || num < 49 ? "" : " Oduzimanje nikad ne prelazi sa jednog mesta na drugo: 49 je XLIX, a ne IL."}` });
      return f;
    },
    draw(f, { num }) {
      const m = [], p = parts(num);
      Object.entries(VALUE).forEach(([c, v], i) => m.push(mark.cell("s" + c, 150 + i * 68, 44, 54, 46, c, { size: 22, sub: v, state: f.digits ? (f.show?.some((k) => p[k].includes(c)) ? "active" : "dim") : "idle" })));
      m.push(note("ls", 24, 73, "slova", "start"));
      if (f.digits) PLACES.forEach((q, i) => {
        const d = digitAt(num, q[0]), x = 130 + i * 150, zero = !d, on = f.show?.includes(i);
        m.push(note("pn" + i, x + 55, 148, q[4]), mark.cell("d" + i, x + 30, 158, 50, 46, d, { size: 22, state: zero ? "ghost" : f.at === i ? "active" : on ? "seen" : "idle" }));
        m.push(mark.cell("p" + i, x, 226, 110, 42, on ? p[i] : "", { size: 19, state: on ? "found" : "ghost" }));
        if (on) m.push(mark.link("l" + i, x + 55, 207, x + 55, 222, { arrow: true, state: "idle" }));
      });
      return [...m, ...formula(324, f.out && `${num} = ${f.out}`)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Rimski zapis koristi sedam slova:</p>
        <table><thead><tr><th>Slovo</th><td>I</td><td>V</td><td>X</td><td>L</td><td>C</td><td>D</td><td>M</td></tr></thead>
        <tbody><tr><th>Vrednost</th><td>1</td><td>5</td><td>10</td><td>50</td><td>100</td><td>500</td><td>1000</td></tr></tbody></table>
        <p>Slova se pišu od najveće vrednosti ka najmanjoj i sabiraju: <code>LVIII</code> je 50 + 5 + 1 + 1 + 1 = 58. Pravila i istorija su opširnije na stranici <a href="../../concepts/rimski-brojevi.html">Rimski brojevi</a>.</p>`],
      ["Izuzetak: četiri i devet", `
        <p>Isto slovo se ponavlja najviše tri puta. Četiri i devet se zato pišu oduzimanjem, sa manjim slovom ispred većeg. Takvih parova ima tačno šest:</p>
        <pre>IV = 4     XL = 40    CD = 400
IX = 9     XC = 90    CM = 900</pre>
        <p>Nijedan drugi par nije dozvoljen. Broj 99 se ne piše <code>IC</code>, nego <code>XCIX</code>, dakle 90 pa 9. Broj 49 je <code>XLIX</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Broj je između 1 i 3999.</b> Nula nema rimski zapis. Za 4000 bi trebalo slovo koje vredi 5000, a njega u ovom skupu nema.</li>
        <li><b>Najduži zapis ima 15 slova</b>, i to za 3888: <code>MMMDCCCLXXXVIII</code>.</li></ul>
        <p>Pošto je broj ograničen, ograničen je i broj koraka u svakom rešenju. Zato u opisu složenosti svuda stoji O(1).</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Zaboravljeno oduzimanje.</b> Sa samo sedam slova pohlepni postupak za 4 napiše <code>IIII</code>.</li>
        <li><b>Nula usred broja.</b> Za 1001 je odgovor <code>MI</code>. Za stotine i desetice se ne piše ništa.</li>
        <li><b>Oduzimanje preko mesta.</b> Skraćenice kao <code>IM</code> za 999 nisu ispravne.</li></ul>`],
    ],
  };

  // ---------- 1. pohlepno ----------
  const greedy = {
    id: "pohlepno", tab: "1. Pohlepno", name: "Pohlepno", file: "greedy", title: "Uzimaj najveću vrednost koja još staje", height: 360,
    time: "O(1)", space: "O(1)",
    lead: "Napravi se spisak svih vrednosti koje imaju zapis, zajedno sa parovima za oduzimanje. Zatim se od broja oduzima najveća koja staje, sve dok ne ostane nula.",
    pro: "Jedna tabela i dve petlje, bez posebnih slučajeva", con: "Slovo po slovo, pa najduži brojevi traže najviše koraka",
    why: [["Prednost", "Izuzeci su postali obični redovi tabele, pa u kodu ne postoje."], ["Mana", "Prolazi i kroz vrednosti koje u broju ne učestvuju."]],
    frames({ num }) {
      const f = [];
      let rest = num, out = "", first = true, twice = false, skipped = false;
      f.push({ rest, out, k: -1, hl: ["let mut rest = num"], say: `Tabela ima 13 vrednosti, poređanih od najveće. Pored sedam slova tu je i šest parova za oduzimanje, na primer ${code("CM")} za 900. Kopija broja, <code>rest</code>, govori koliko je još ostalo da se zapiše.` });
      SYMBOLS.forEach(([v, s], k) => {
        if (rest < v) {
          const next = SYMBOLS.findIndex(([q]) => rest >= q);
          if (rest && (k === 0 || rest >= 0) && (k === 0 || f.at(-1).took) && next > k) {
            f.push({ rest, out, k, skip: next, text: `${rest} < ${v}`, hl: ["while rest >= value"], say: `${next - k > 1 ? `Vrednosti od ${v} do ${SYMBOLS[next - 1][0]} su veće` : `Vrednost ${v} je veća`} od ostatka ${rest}, pa se preskače${next - k > 1 ? "u" : ""}.${skipped ? "" : " Ni kasnije neće zatrebati, jer se ostatak samo smanjuje."}` });
            skipped = true;
          }
          return;
        }
        let times = 0;
        while (rest >= v) {
          rest -= v; out += s; times++;
          const pair = s.length === 2;
          f.push({ rest, out, k, took: true, fresh: s.length, text: `${rest + v} − ${v} = ${rest}`, hl: ["roman.push_str(symbol)", "rest -= value"],
            say: first ? `Najveća vrednost koja staje u ${rest + v} je ${v}. Na rezultat se dodaje ${code(s)}, a od ostatka oduzima ${v}. Ostaje ${rest}.`
              : times > 1 ? `${v} staje još jednom: ${code(s)}. Ostaje ${rest}.${twice ? "" : ` Zato je unutra petlja <code>while</code>, a ne <code>if</code>.`}`
              : `Staje ${v}, pa se dodaje ${code(s)}. Ostaje ${rest}.${pair ? ` Par je jedan red tabele, kao i svako slovo, pa se oduzimanje nigde posebno ne pominje.` : ""}` });
          if (times > 1) twice = true;
          first = false;
        }
      });
      f.push({ rest, out, k: 13, done: true, answer: out, text: `${num} = ${out}`, hl: ["let mut roman = String::new()"], say: `Ostatak je nula, pa je zapis gotov: ${code(out)}. Dodavanja je bilo ${f.filter((q) => q.took).length}.` });
      return f;
    },
    draw(f) {
      const m = [counter(f.done ? "gotovo" : "najveća vrednost koja staje"), mark.text("rest", W - 24, 30, `rest = ${f.rest}`, { anchor: "end", cls: "strong", size: 17 })];
      SYMBOLS.forEach(([v, s], k) => m.push(mark.cell("s" + k, 22 + k * 56, 66, 50, 46, s, { size: 18, sub: v, state: f.done ? "dim" : f.skip != null && k >= f.k && k < f.skip ? "compare" : k === f.k && f.took ? "active" : k < f.k ? "dim" : "idle" })));
      return [...m, ...output(f.out, 190, f.fresh, f.done), ...formula(316, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Tako bi radio i čovek. Koji je najveći komad koji staje u broj? Zapiši ga, oduzmi, i ponovi sa ostatkom. Za 58 to je 50, pa 5, pa tri puta 1: <code>L V I I I</code>.</p>
        <p>Ako tabela ima samo sedam slova, za 4 se dobije <code>IIII</code>. Popravka nije novi uslov u kodu, nego šest novih redova u tabeli: 900, 400, 90, 40, 9 i 4. Posle toga je postupak za sve brojeve isti.</p>`],
      ["Zašto je pohlepan izbor ovde tačan", `
        <p>Uzimanje najvećeg komada koji staje nije uvek ispravno. Sa kovanicama od 1, 3 i 4 iznos 6 bi pohlepno bio 4 + 1 + 1, a kraće je 3 + 3. Zato treba proveriti, a o tome opširnije piše na stranici <a href="../../concepts/pohlepni-izbor.html">Pohlepni izbor</a>.</p>
        <p>Ovde vrednosti prate decimalna mesta. Dok se ne potroše stotine, u ostatak uvek staje neki komad od bar 100. Kad ih više nema, ostatak je manji od 100, i svi sledeći komadi su desetice. Mesta se dakle ne mešaju.</p>
        <p>Unutar jednog mesta je dovoljno proveriti deset cifara. Za 8, na primer, ide 5, 1, 1, 1, a za 9 odmah postoji gotov par. Svih deset daje baš propisan zapis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Broj je najviše 3999, pa dodavanja ne može biti više od 15, a toliko ih traži 3888. Uz to se svaki od 13 redova tabele pogleda bar jednom.</p>
        <p><b>Memorija, O(1)</b>, osim rezultata. Tabela je stalna i nalazi se u samom programu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/const.html"><code>const</code></a> unutar funkcije je vidljiv samo u njoj. Tabela se ne pravi pri svakom pozivu.</li>
        <li><code>for (value, symbol) in SYMBOLS</code> odmah rastavlja svaki par na dva imena.</li>
        <li><code>push_str</code> dodaje ceo tekst, a <code>push</code> jedan znak. Ovde su potrebna dva slova odjednom, pa ide prvi.</li>
        <li><code>String</code> raste po potrebi. Za kratke rezultate je dovoljno jedno ili dva zauzimanja memorije, ali ni ona nisu besplatna.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad se skup vrednosti menja. Dodavanje slova za 5000 bi tražilo samo nove redove tabele, dok petlje ostaju iste. Zato je ovo rešenje najlakše i za pamćenje.</p>`],
    ],
  };

  // ---------- 2. pravilo po cifri ----------
  const rule = {
    id: "pravilo", tab: "2. Pravilo po cifri", name: "Pravilo po cifri", file: "digit_rule", title: "Isti oblik za svako decimalno mesto", height: 420,
    time: "O(1)", space: "O(1)",
    lead: "Jedinice, desetice i stotine se pišu na potpuno isti način, samo drugim slovima. Za svako mesto su dovoljna tri: za jedan, pet i deset.",
    pro: "Pravilo je napisano jednom, a važi za sva mesta", con: "Tri slučaja po cifri i dalje prave tekst slovo po slovo",
    why: [["Prednost", "Vidi se zašto rimski zapis izgleda baš tako."], ["Mana", "Za hiljade dva slova ne postoje, pa u tabeli stoji znak koji se nikad ne koristi."]],
    frames({ num }) {
      const f = [], seen = new Set();
      let out = "";
      f.push({ out, at: -1, hl: ["for (place, one, five, ten) in"], say: "Svako mesto ima svoju trojku slova. Jedinice imaju I, V i X, desetice X, L i C, a stotine C, D i M. Slovo za deset jednog mesta je slovo za jedan sledećeg. Kod hiljada piše <code>?</code>, jer slova za 5000 i 10.000 ne postoje, a nisu ni potrebna." });
      PLACES.forEach((p, i) => {
        const d = digitAt(num, p[0]), [, one, five, ten, name] = p, add = digitRoman(d, p);
        const kind = d === 4 ? "four" : d === 9 ? "nine" : d === 0 ? "zero" : d >= 5 ? "high" : "low", fresh = !seen.has(kind);
        seen.add(kind);
        out += add;
        const base = `${name[0].toUpperCase() + name.slice(1)}: ${code(`${num} / ${p[0]} % 10 = ${d}`)}. `;
        const say = d === 4 ? `Četiri je „pet manje jedan“, pa manje slovo ide ispred većeg: ${code(add)}.`
          : d === 9 ? `Devet je „deset manje jedan“. Slovo za deset je pozajmljeno od sledećeg mesta: ${code(add)}.`
          : d === 0 ? (p[0] > num ? "Broj nema toliko cifara, pa se ne piše ništa. Poseban uslov za to nije potreban." : "Nula se ne piše. Petlja se tada ne izvrši nijednom.")
          : d >= 5 ? `Cifra je bar pet, pa se piše ${code(five)}${d > 5 ? `, i još ${d - 5} puta ${code(one)}, jer je ${d} % 5 = ${d - 5}` : ", a ostatak je nula"}.`
          : `Cifra je manja od pet, pa se samo ponavlja ${code(one)}, ${d} ${d === 1 ? "put" : "puta"}.`;
        f.push({ out, at: i, add, fresh: add.length, text: add ? `${d} → ${add}` : `${d} → ništa`, hl: d === 4 ? ["4 => roman.extend([one, five])"] : d === 9 ? ["9 => roman.extend([one, ten])"] : [...(d >= 5 ? ["roman.push(five)"] : []), "for _ in 0..digit % 5", "roman.push(one)"], say: base + say + (fresh && (d === 4 || d === 9) ? " Za sve ostale cifre slova se samo ređaju." : "") });
      });
      f.push({ out, at: 4, done: true, answer: out, text: `${num} = ${out}`, hl: ["let mut roman = String::new()"], say: `Obrađena su sva četiri mesta. Zapis je ${code(out)}. Koraka je uvek četiri, a ono što se menja je samo broj dodatih slova.` });
      return f;
    },
    draw(f, { num }) {
      const m = [counter(f.done ? "gotovo" : f.at < 0 ? "mesta i njihova slova" : `mesto: ${PLACES[f.at][4]}`)];
      ["jedan", "pet", "deset"].forEach((t, k) => m.push(note("h" + k, 24, 152 + k * 44, t, "start")));
      m.push(note("hd", 24, 87, "cifra", "start"));
      PLACES.forEach((p, i) => {
        const d = digitAt(num, p[0]), x = 130 + i * 150, on = i === f.at, add = on ? f.add : "";
        m.push(mark.cell("d" + i, x + 20, 58, 50, 46, d, { size: 22, state: on ? "active" : i < f.at ? "dim" : p[0] > num ? "ghost" : "idle", }));
        m.push(note("pn" + i, x + 78, 87, p[4], "start"));
        for (let k = 0; k < 3; k++) m.push(mark.cell(`t${i}_${k}`, x + 20, 128 + k * 44, 50, 36, p[k + 1], { size: 18, state: on ? (add.includes(p[k + 1]) ? "found" : "idle") : i < f.at ? "dim" : p[k + 1] === "?" ? "ghost" : "idle" }));
      });
      return [...m, ...output(f.out, 290, f.fresh, f.done), ...formula(388, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Uporedi zapise za 7, 70 i 700: <code>VII</code>, <code>LXX</code>, <code>DCC</code>. Oblik je svuda isti, „pet, jedan, jedan“. Menjaju se samo slova koja na tom mestu znače jedan i pet.</p>
        <p>Dovoljno je zato napisati pravilo za jednu cifru, pa ga primeniti na četiri mesta, svaki put sa drugom trojkom slova.</p>`],
      ["Pravilo za jednu cifru", `
        <table><thead><tr><th>Cifra</th><th>Zapis</th><th>Jedinice</th><th>Stotine</th></tr></thead><tbody>
        <tr><td>0</td><td>ništa</td><td></td><td></td></tr>
        <tr><td>1 do 3</td><td>jedan, ponovljeno</td><td>III</td><td>CCC</td></tr>
        <tr><td>4</td><td>jedan, pet</td><td>IV</td><td>CD</td></tr>
        <tr><td>5 do 8</td><td>pet, pa jedan ponovljeno</td><td>VII</td><td>DCC</td></tr>
        <tr><td>9</td><td>jedan, deset</td><td>IX</td><td>CM</td></tr></tbody></table>
        <p>Redovi za 0, za 1 do 3 i za 5 do 8 su u kodu spojeni. <code>digit % 5</code> kaže koliko puta se ponavlja slovo za jedan, i za 0 i 5 daje nulu.</p>`],
      ["Šta je sa hiljadama", `
        <p>Slova za 5000 i 10.000 ne postoje. Zadatak garantuje da je broj najviše 3999, pa je cifra hiljada najviše 3 i ta slova se nikad ne upišu. Znak <code>?</code> je stavljen namerno: kad bi se uslov zadatka prekršio, greška bi u rezultatu odmah bila vidljiva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Uvek četiri mesta, a na svakom najviše četiri slova.</p>
        <p><b>Memorija, O(1)</b>, osim rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/match.html"><code>match</code></a> proverava grane redom. Grana <code>digit => { ... }</code> hvata sve što nije 4 ili 9 i odmah daje ime toj vrednosti.</li>
        <li><code>num / place % 10</code> se računa sleva nadesno, pa prvo deljenje odbaci niža mesta, a ostatak zadrži jednu cifru. Više o tome je na stranici <a href="../../concepts/cifra-po-cifra.html">Cifra po cifra</a>.</li>
        <li><code>roman.extend([one, five])</code> dodaje dva znaka odjednom. <code>String</code> ume da se proširi bilo čime što daje znakove.</li></ul>`],
    ],
  };

  // ---------- 3. gotova tabela ----------
  const ROWS = PLACES.map((p) => Array.from({ length: p[0] === 1000 ? 4 : 10 }, (_, d) => digitRoman(d, p)));
  const NAMES = ["THOUSANDS", "HUNDREDS", "TENS", "ONES"];
  const table = {
    id: "tabela", tab: "3. Gotova tabela", name: "Gotova tabela", file: "place_table", best: true, technique: ["Direct addressing", "Digit by digit"], title: "Svaki mogući komad je već napisan", height: 420,
    time: "O(1)", space: "O(1)",
    lead: "Na svakom mestu može da bude samo deset cifara, a hiljade su najviše tri. To su svega 34 komada. Upišu se u program, pa se zapis dobija sa četiri čitanja i jednim spajanjem.",
    pro: "Bez petlji i bez grananja; memorija se zauzme samo jednom", con: "Komadi su napisani ručno, pa treba paziti na greške u kucanju",
    why: [["Prednost", "Posao je isti za svaki broj, pa procesor nema šta da pogađa."], ["Cena", "Za veći opseg bi tabelu trebalo dopisivati."]],
    frames({ num }) {
      const f = [], got = [];
      f.push({ at: -1, got: [], hl: ["const THOUSANDS", "const HUNDREDS"], say: "Svaki red je jedno mesto, a kolona cifra na tom mestu. Za nulu je tekst prazan. Komada je ukupno 34, i svi su izračunati pre nego što je program i pokrenut." });
      PLACES.forEach((p, i) => {
        const d = digitAt(num, p[0]), s = ROWS[i][d];
        got.push(s);
        f.push({ at: i, d, got: [...got], text: `${NAMES[i]}[${d}] = ${s ? `"${s}"` : '""'}`, hl: [["THOUSANDS[n / 1000]", "HUNDREDS[n / 100 % 10]", "TENS[n / 10 % 10]", "ONES[n % 10]"][i]],
          say: `${p[4][0].toUpperCase() + p[4].slice(1)}: cifra je ${d}, i ona je odmah indeks u redu. ${s ? `Tamo piše ${code(s)}.` : "Tamo je prazan tekst, pa nula ne ostavlja nikakav trag."}${i === 0 ? " Ništa se ne poredi i ništa se ne ponavlja, samo se pročita jedno polje." : ""}` });
      });
      const out = got.join("");
      f.push({ at: 4, done: true, got: [...got], answer: out, text: `${num} = ${out}`, hl: [".concat()"], say: `<code>concat</code> spaja četiri komada: ${code(out)}. Pre toga sabere njihove dužine, pa zauzme tačno ${out.length} ${out.length === 1 ? "bajt" : out.length < 5 ? "bajta" : "bajtova"}, jednom.` });
      return f;
    },
    draw(f, { num }) {
      const m = [counter(f.done ? "gotovo" : f.at < 0 ? "34 gotova komada" : `čitanje ${f.at + 1} od 4`)], x = (d) => 88 + d * 66;
      for (let d = 0; d < 10; d++) m.push(note("c" + d, x(d) + 30, 62, d));
      ROWS.forEach((row, i) => {
        m.push(note("r" + i, 20, 92 + i * 44, PLACES[i][4], "start"));
        row.forEach((s, d) => { const hit = i <= f.at && digitAt(num, PLACES[i][0]) === d; m.push(mark.cell(`t${i}_${d}`, x(d), 72 + i * 44, 60, 34, s, { size: 14, state: hit ? (i === f.at ? "active" : "found") : f.at >= 0 ? "dim" : s ? "idle" : "ghost" })); });
      });
      let k = 0;
      m.push(note("lout", 20, 303, "spojeno", "start"));
      f.got.forEach((s, i) => [...s].forEach((c) => m.push(mark.cell("o" + k, 92 + k++ * 43, 276, 38, 42, c, { size: 20, state: f.done || i === f.at ? "found" : "seen" }))));
      if (!k) m.push(note("none", 92, 303, "još ništa", "start"));
      return [...m, ...formula(382, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svaku cifru iznova izvodi isti komad teksta. A komada ima malo: po deset za jedinice, desetice i stotine, i četiri za hiljade. Pošto su svi poznati unapred, mogu da se zapišu u program. Umesto računanja ostaje samo čitanje.</p>
        <p>Cifra je pri tome odmah indeks. To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>, isto kao tabela poslednjih položaja u zadatku 3.</p>`],
      ["Zašto tabela po mestu, a ne za svaki broj", `
        <p>Moglo bi da se zapiše i svih 3999 gotovih odgovora. Tada bi bilo dovoljno jedno čitanje, ali bi tabela bila sto puta veća, a podatke iz nje bi procesor češće morao da dovlači iz sporije memorije. Mesta su nezavisna, pa 34 komada daju svih 3999 brojeva. Mala tabela cela staje u najbrži deo memorije.</p>`],
      ["Zašto je brže", `
        <ul><li><b>Nema grananja.</b> Prethodna dva rešenja za svaku cifru odlučuju šta dalje. Kad su brojevi nasumični, procesor te odluke ne može da pogodi, a svaki promašaj košta petnaestak taktova.</li>
        <li><b>Jedno zauzimanje memorije.</b> Dužina je poznata pre upisa. Kod dodavanja slovo po slovo tekst može da preraste svoje mesto, pa mora da se premesti.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Četiri čitanja i jedno spajanje, za svaki broj isto.</p>
        <p><b>Memorija, O(1).</b> Tabela je stalna. Na hipu se zauzima samo rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[&str; 10]</code> je niz od tačno deset tekstova. Kad bi neki nedostajao, program se ne bi ni preveo.</li>
        <li><code>num as usize</code> pretvara broj u tip za indeks. Za negativan broj bi to dalo ogromnu vrednost i prekid programa, ali zadatak garantuje da ga nema.</li>
        <li><code>[a, b, c, d].concat()</code> radi nad nizom tekstova i vraća nov <code>String</code>. Alternativa <code>format!("{a}{b}{c}{d}")</code> je čitljiva, ali prolazi kroz opštu mašinu za ispis.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad funkcija ima malo mogućih ulaza, ili se raspada na nezavisne delove sa malo mogućnosti, odgovori mogu da se pripreme unapred. Pitanje „koliko različitih slučajeva uopšte postoji?“ vredi postaviti pre pisanja petlje.</p>`],
    ],
  };

  LC.start({
    number: 12, title: "Integer to Roman", difficulty: "Srednje", url: "https://leetcode.com/problems/integer-to-roman/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: rimski brojevi su uzak slučaj, rešava ga mala tabela",
      summary: "Napiši ceo broj od 1 do 3999 rimskim brojevima.",
      topics: ["Roman numerals", "Math", "Strings"],
      techniques: ["Greedy", "Digit by digit", "Direct addressing"],
      structures: ["Array", "String"],
      rust: ["const", "match"],
    },
    input: {
      fields: [{ id: "num", label: "num", size: 8 }],
      presets: [
        { label: "LeetCode 1", values: { num: "3749" } },
        { label: "LeetCode 2: samo sabiranje", values: { num: "58" } },
        { label: "LeetCode 3: tri oduzimanja", values: { num: "1994" } },
        { label: "Nule usred broja", values: { num: "2005" } },
        { label: "Nije IL", values: { num: "49" } },
        { label: "Najduži zapis", values: { num: "3888" } },
        { label: "Najveći broj", values: { num: "3999" } },
      ],
      parse(v) {
        const t = v.num.trim();
        if (!/^\d+$/.test(t) || +t < 1 || +t > 3999) throw new Error("num: treba ceo broj od 1 do 3999.");
        return { num: +t };
      },
      random: (rnd) => ({ num: 1 + Math.floor(rnd() * (rnd() < 0.3 ? 99 : 3999)) }),
      /** Nezavisno od scena: počni od niza slova I, pa skraćuj po pravilima. */
      valid({ num }, ans) {
        let t = "I".repeat(num);
        for (const [a, b] of [["IIIII", "V"], ["VV", "X"], ["XXXXX", "L"], ["LL", "C"], ["CCCCC", "D"], ["DD", "M"], ["DCCCC", "CM"], ["CCCC", "CD"], ["LXXXX", "XC"], ["XXXX", "XL"], ["VIIII", "IX"], ["IIII", "IV"]]) t = t.replaceAll(a, b);
        return t === ans;
      },
    },
    scenes: [task, greedy, rule, table],
    compare: {
      nLabel: "najmanji broj u grupi",
      layouts: [["random", "nasumični brojevi"], ["longest", "samo cifre 3 i 8"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n označava grupu: 1 su brojevi 1–9, 10 su 10–99, 100 su 100–999, a 1.000 su 1000–3999. Jedan poziv traje kratko, pa se meri prolaz kroz 4096 brojeva i deli sa njihovim brojem.",
      verdictTitle: "Izabrano: gotova tabela",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("random", 1000), b = at("random", 1);
        return `<p>Sva tri rešenja imaju istu složenost, pa odlučuje merenje. Za nasumične brojeve od 1000 do 3999 tabeli treba ${round(a.place_table)} ns po broju. To je ${round(a.greedy / a.place_table)} puta brže od pohlepnog i ${round(a.digit_rule / a.place_table)} puta brže od pravila po cifri. Uz to je kod najkraći, ako se tabela ne računa.</p>
        <ul><li><b>Zašto ne pohlepno:</b> radi slovo po slovo i poredi ostatak sa svakom od 13 vrednosti. Za zadatak je sasvim dobro, i najlakše se pamti.</li>
        <li><b>Zašto ne pravilo po cifri:</b> objašnjava zapis bolje od ostalih, ali za svaku cifru grana i dodaje slova jedno po jedno.</li>
        <li><b>Gde razlika nije bitna:</b> kad se pretvara nekoliko brojeva. Za jednocifrene je tabela ${round(b.greedy / b.place_table)} puta brža od pohlepnog, a to je razlika od ${round(b.greedy - b.place_table)} ns.</li></ul>`;
      },
      article: [
        ["Ista tabela, zapisana na tri načina", `
          <p>Sva tri rešenja znaju iste činjenice o rimskim brojevima, samo ih čuvaju na različitom mestu. Pohlepno ih drži kao spisak vrednosti. Pravilo po cifri ih drži u granama <code>match</code>. Gotova tabela drži same rezultate.</p>
          <p>Što je više pripremljeno unapred, manje ostaje da se radi u pozivu. Cena je dužina onoga što mora ručno da se napiše.</p>`],
        ["Zašto linije skoro ne rastu", `
          <p>Na grafikonu se n povećava hiljadu puta, a vreme najviše oko dva puta. Posao zavisi od broja cifara i slova, a ne od veličine broja, a cifara ima najviše četiri. Veliki deo vremena je uvek isti: zauzimanje memorije za rezultat.</p>`],
        ["Da li dužina zapisa utiče", `
          <p>U rasporedu „samo cifre 3 i 8“ svaka cifra daje najviše slova. Rešenja koja dodaju slovo po slovo tu imaju najviše posla. Tabela i dalje čita četiri komada, samo su nešto duži.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Pišeš napamet, na tabli ili na razgovoru:</b> pohlepno. Trinaest redova i dve petlje.</li>
          <li><b>Pretvara se mnogo brojeva:</b> gotova tabela.</li>
          <li><b>Treba dodati nova slova ili drugi sistem istog oblika:</b> pravilo po cifri, jer se menja samo trojka slova.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz slova I koji se skraćuje zamenama.</b> Napiše se onoliko slova I koliki je broj, pa se pet I menja jednim V i tako redom. Lepo pokazuje odakle pravila, ali za 3999 pravi tekst od 3999 slova. U testovima služi kao nezavisna provera.</li>
          <li><b>Tabela sa svih 3999 odgovora.</b> Ista ideja kao izabrano rešenje, uz stostruko veću tabelu.</li>
          <li><b>Rekurzija: najveći komad, pa isto za ostatak.</b> To je pohlepno rešenje zapisano bez petlje.</li></ul>`],
      ],
    },
  });
})();
