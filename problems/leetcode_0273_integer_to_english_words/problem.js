// Integer to English Words: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const wordCount = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  /** Broj sa tačkama na svake tri cifre. */
  const show = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX = 2147483647;

  // ---------- račun ----------
  const SMALL = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const UNITS = [[1e9, "Billion"], [1e6, "Million"], [1e3, "Thousand"], [1, ""]];
  const div = (a, b) => Math.floor(a / b);
  const groupsOf = (num) => UNITS.map(([unit]) => div(num, unit) % 1000);
  const lowWords = (low) => (low === 0 ? [] : low < 20 ? [SMALL[low]] : [TENS[div(low, 10)], ...(low % 10 ? [SMALL[low % 10]] : [])]);
  const groupWords = (g) => [...(g >= 100 ? [SMALL[div(g, 100)], "Hundred"] : []), ...lowWords(g % 100)];
  const allWords = (num) => (num === 0 ? ["Zero"] : groupsOf(num).flatMap((g, i) => (g ? [...groupWords(g), ...(UNITS[i][1] ? [UNITS[i][1]] : [])] : [])));
  /** Šta je u grupi posebno, za objašnjenje dve poslednje cifre. */
  const lowWhy = (low) => (low === 0 ? "Poslednje dve cifre su nule i ne izgovaraju se." : low < 10 ? `Od poslednje dve cifre je prva nula, pa ostaje samo ${code(SMALL[low])}.` : low < 20 ? `${low} je između 10 i 19, pa je to <b>jedna</b> reč, ${code(SMALL[low])}, a ne desetica i jedinica.` : low % 10 ? `${low} se čita kao dve reči: ${code(TENS[div(low, 10)])} i ${code(SMALL[low % 10])}.` : `${low} je okrugla desetica, dakle samo ${code(TENS[div(low, 10)])}, bez nule iza.`);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => (t ? [mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size })] : []);
  /** Četiri grupe po tri cifre, uvek sve. */
  const groupBoxes = (num, look) => groupsOf(num).flatMap((g, i) => {
    const x = W / 2 + (i - 2) * 160 + 10;
    return [label("n" + i, x + 70, 30, UNITS[i][1] || "bez imena", { anchor: "middle" }), mark.cell("g" + i, x, 40, 140, 42, String(g).padStart(3, "0"), { size: 22, state: look(i, g) })];
  });
  /** Reči redom, prelomljene u redove. */
  function flow(y, words, look) {
    let x = 24, row = 0;
    return words.map((w, i) => {
      const width = Math.max(34, (w || '""').length * 9.2 + 14);
      if (x + width > W - 24) { x = 24; row++; }
      const cell = mark.cell("w" + i, x, y + row * 42, width, 34, w || '""', { size: 15, state: look(i, w) });
      x += width + 6;
      return cell;
    });
  }
  /** Slika za oba rešenja sa grupama. f.g: grupa koja se čita; f.fresh: koliko je reči upravo dodato; f.words: spisak. */
  function board(f, num, name, backward) {
    const past = (i) => (f.g == null ? false : backward ? i > f.g : i < f.g);
    return [...groupBoxes(num, (i, g) => (f.done ? "seen" : i === f.g ? (g ? "active" : "compare") : past(i) ? "dim" : f.skipped?.includes(i) ? "dim" : "idle")),
      ...center("c", 124, f.note),
      label("wl", 24, 164, name), ...(f.words.length ? flow(174, f.words, (i, w) => (f.done ? "found" : i >= f.words.length - (f.fresh ?? 0) ? "active" : w ? "seen" : "ghost")) : [label("we", 24, 196, "još ništa")])];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj se čita po tri cifre", height: 320,
    lead: "Dat je ceo broj od 0 do 2<sup>31</sup> − 1. Napiši ga engleskim rečima, onako kako se izgovara, sa tačno jednim razmakom između reči.",
    frames({ num }) {
      const f = [], g = groupsOf(num), words = allWords(num), at = g.findIndex((x) => x > 0), empty = g.findIndex((x, i) => x === 0 && at >= 0 && i > at), teen = g.findIndex((x) => x % 100 > 9 && x % 100 < 20);
      f.push({ mode: "number", say: `Broj ${show(num)} ima ${String(num).length} ${plural(String(num).length, "cifru", "cifre", "cifara")}. Pisati pravilo za svako od deset mesta bilo bi zamorno, a i ne treba: engleski izgovor se ponavlja na svake tri cifre.` });
      f.push({ mode: "groups", say: `Broj se podeli na grupe od po tri cifre, zdesna. Svaka grupa ima ime: ${code("Billion")}, ${code("Million")}, ${code("Thousand")}, a poslednja ga nema. Broj od 32 bita ima najviše četiri grupe, i u prvoj je najviše 2.` });
      f.push({ mode: "read", say: num === 0 ? "Sve grupe su prazne. To je jedini broj za koji ovo pravilo ne kaže ništa, pa se nula rešava posebno." : `Svaka grupa se čita <b>istim pravilom</b> za brojeve od 1 do 999, pa se doda njeno ime. ${g.filter(Boolean).length > 1 ? "Zato je dovoljno umeti jednu grupu." : "Ovde samo jedna grupa nije prazna."}` });
      f.push({ mode: "trap", empty, teen, say: empty >= 0 ? `Zamka: grupa ${code(UNITS[empty][1] || "bez imena")} je 000. Ona se preskače <b>zajedno sa svojim imenom</b>. Ko ime dopisuje uvek, dobije ${code(empty === 3 ? "… Thousand Zero" : `… ${UNITS[empty - 1][1]} ${UNITS[empty][1]} …`)}.` : `Zamka: kad je neka grupa 000, preskače se <b>zajedno sa svojim imenom</b>. Milion je ${code("One Million")}, a ne ${code("One Million Thousand")}.` });
      f.push({ mode: "done", words, answer: words.join(" "), say: `${teen >= 0 ? `U grupi ${String(g[teen]).padStart(3, "0")} je i drugi izuzetak: ${g[teen] % 100} je jedna reč, ${code(SMALL[g[teen] % 100])}. ` : ""}${words.length > 1 ? `Odgovor ima ${wordCount(words.length)}, a između njih je po jedan razmak.` : "Odgovor je jedna reč."} Nema ${code("and")}, nema crtice, i na kraju nema razmaka.` });
      return f;
    },
    draw(f, { num }) {
      if (f.mode === "number") return [...center("big", 130, show(num), 40), ...center("q", 200, "kako se ovo izgovara?")];
      const g = groupsOf(num), boxes = groupBoxes(num, (i, v) => (f.mode === "trap" && f.empty === i ? "compare" : f.mode === "groups" ? "active" : v ? "idle" : "dim"));
      if (f.mode === "groups") return [...boxes, ...center("c", 150, "tri cifre, pa ime grupe")];
      if (f.mode === "done") return [...boxes, label("wl", 24, 164, "odgovor"), ...flow(174, f.words, () => "found")];
      return [...boxes, ...(f.mode === "trap" ? center("ex", 304, "1.000.000  →  One Million, a ne One Million Thousand", 15) : []), ...g.flatMap((v, i) => [mark.text("l" + i, 90, 140 + i * 40, String(v).padStart(3, "0"), { size: 17, cls: "strong" }), mark.text("r" + i, 160, 140 + i * 40, v ? `${groupWords(v).join(" ")}${UNITS[i][1] ? ` + ${UNITS[i][1]}` : ""}` : f.mode === "trap" ? "preskoči, i ime" : "ništa", { size: 16, state: f.mode === "trap" && !v ? "compare" : "idle" })])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Broj 123 je ${code("One Hundred Twenty Three")}, 12.345 je ${code("Twelve Thousand Three Hundred Forty Five")}, a 1.234.567 je ${code("One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven")}. Svaka reč počinje velikim slovom. Britansko ${code("and")} i crtica u ${code("Twenty-Three")} se ne pišu.</p>`],
      ["Ključno zapažanje", `
        <p>Engleski ima posebne reči za 1 do 19, za desetice, za sto, i zatim tek za hiljadu, milion i milijardu. Između toga nema novih reči, nego se broji: koliko hiljada, koliko miliona. A „koliko“ je uvek broj od 1 do 999. Ceo posao se svodi na čitanje tri cifre.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Broj je od 0 do 2.147.483.647, dakle staje u ${code("i32")} i nije negativan.</li>
        <li>Najduži odgovor ima 112 znakova, na primer za 1.373.373.373. Ne postoji ulaz za koji bi se čekalo; cela težina zadatka je u tačnosti.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Nula.</b> ${code("Zero")} se piše samo kad je ceo broj nula. Unutar većeg broja se nule ne izgovaraju.</li>
        <li><b>Prazna grupa.</b> 1.000.000 je ${code("One Million")}, bez ${code("Thousand")}.</li>
        <li><b>Od 10 do 19.</b> ${code("Thirteen")} je jedna reč. Uslov je na poslednje dve cifre, a ne na celoj grupi: 913 je ${code("Nine Hundred Thirteen")}.</li>
        <li><b>Razmaci.</b> Ko iza svake reči doda razmak, na kraju ima jedan viška. Ko ga doda ispred prazne reči, ima dva zaredom.</li>
        <li><b>Pravopis.</b> ${code("Forty")} se piše bez u, iako je četiri ${code("Four")}. Pogrešno su česti i ${code("Fifteen")}, ${code("Eighteen")} i ${code("Ninety")}.</li></ul>`],
      ["Srodan zadatak", `
        <p>U zadatku ${problem("0012", "integer_to_roman", "Integer to Roman")} se broj isto prevodi u znakove po mestima. Tamo svako mesto ima svoje znakove, a ovde se jedno pravilo za tri cifre koristi do četiri puta.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const RUNITS = [[1e9, "Billion"], [1e6, "Million"], [1e3, "Thousand"], [100, "Hundred"]];
  /** Svi pozivi redom kojim počinju: { n, depth, text, kind, unit, name, end }. */
  function trace(num) {
    const calls = [], steps = [];
    const visit = (n, depth) => {
      const call = { n, depth }, id = calls.push(call) - 1;
      if (n < 20) { call.text = SMALL[n]; steps.push({ id, what: "leaf" }); return call.text; }
      if (n < 100) {
        steps.push({ id, what: "tens" });
        call.text = TENS[div(n, 10)] + (n % 10 ? ` ${visit(n % 10, depth + 1)}` : "");
      } else {
        const [unit, name] = RUNITS.find((u) => n >= u[0]);
        Object.assign(call, { unit, name });
        steps.push({ id, what: "unit" });
        const head = `${visit(div(n, unit), depth + 1)} ${name}`;
        call.text = head + (n % unit ? ` ${visit(n % unit, depth + 1)}` : "");
      }
      steps.push({ id, what: "back" });
      return call.text;
    };
    visit(num, 0);
    return { calls, steps };
  }
  const brief = (t) => { const w = t.split(" "); return t.length <= 40 ? t : `${w.slice(0, 2).join(" ")} … ${w.slice(-2).join(" ")}`; };
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive_units", technique: ["Recursion"], title: "Koliko puta staje, pa šta ostaje", height: 480,
    time: "O(log n)", space: "O(log n)",
    lead: "Nađi najveću jedinicu koja staje u broj. Koliko puta staje je opet broj, a i ostatak je broj, pa se oba pišu istom funkcijom.",
    pro: "Pravilo za sto, hiljadu, milion i milijardu je jedno; nula nema poseban slučaj", con: "Svaki poziv pravi nov tekst, pa se iste reči kopiraju više puta",
    why: [["Prednost", "Najmanje pravila, i zato najmanje mesta za grešku."], ["Mana", "Od tri cifre naviše je najsporije, jer za svaki međurezultat traži memoriju."]],
    frames({ num }) {
      const { calls, steps } = trace(num), f = [], open = [], told = {};
      const once = (k, t) => (told[k] ? "" : ((told[k] = true), ` ${t}`));
      f.push({ shown: 0, open: [], closed: [], say: `Prvi poziv dobija ceo broj, ${show(num)}. Funkcija ${code("words")} ume samo da skine jednu jedinicu i da ostalo prepusti sebi.`, hl: ["words(num)"] });
      const closed = [];
      for (const { id, what } of steps) {
        const c = calls[id];
        if (what === "leaf") { closed.push(id); f.push({ shown: id + 1, now: id, open: [...open], closed: [...closed], hl: ["return SMALL[n as usize].to_string();"], say: `${c.n} je manje od 20, pa postoji gotova reč: ${code(c.text)}.${once("leaf", "Ovde rekurzija staje.")}` }); }
        else if (what === "tens") { open.push(id); const rest = c.n % 10; f.push({ shown: id + 1, now: id, open: [...open], closed: [...closed], hl: ["(TENS[n as usize / 10].to_string(), n % 10)"], say: `${c.n} je ispod 100: desetica je ${code(TENS[div(c.n, 10)])}, a ostaje ${rest}.${rest ? "" : " Nula se ne izgovara."}` }); }
        else if (what === "unit") { open.push(id); const k = div(c.n, c.unit), rest = c.n % c.unit; f.push({ shown: id + 1, now: id, open: [...open], closed: [...closed], hl: ["UNITS.into_iter().find(|u| n >= u.0)", "(format!(\"{} {name}\", words(n / unit)), n % unit)"], say: `Najveća jedinica koja staje u ${show(c.n)} je ${code(c.name)}. Staje ${show(k)} ${k % 10 === 1 && k % 100 !== 11 ? "put" : "puta"}, a ostaje ${show(rest)}.${once("unit", "Prvo se rečima piše koliko puta, pa ime jedinice, pa ostatak.")}${c.unit > 1000 && rest && rest < c.unit / 1000 ? once("skip", `Jedinica između njih se nigde ne pojavljuje, jer u ${show(rest)} ne staje.`) : ""}` }); }
        else { open.pop(); closed.push(id); const rest = c.unit ? c.n % c.unit : c.n % 10; f.push({ shown: Math.max(f.at(-1).shown, id + 1), now: id, back: true, open: [...open], closed: [...closed], hl: [rest ? "format!(\"{head} {}\", words(rest))" : "if rest == 0 {"], say: `${show(c.n)} je gotov: ${code(c.text)}.${rest ? once("join", "Prvi deo i ostatak se spajaju u nov tekst, pa se reči iz oba kopiraju.") : once("zero", "Ostatka nema, pa se vraća samo prvi deo. Bez te provere bi na kraju pisalo Zero.")}` }); }
      }
      f.push({ shown: calls.length, open: [], closed, done: true, answer: calls[0].text, hl: ["pub fn number_to_words"], say: `Odgovor je <b>${calls[0].text}</b>. Za njega ${plural(calls.length, "je bio potreban", "su bila potrebna", "je bilo potrebno")} ${calls.length} ${plural(calls.length, "poziv", "poziva", "poziva")}${calls.length > 1 ? ", i svaki je napravio bar jedan nov tekst" : ""}.` });
      return f;
    },
    draw(f, { num }) {
      const { calls } = trace(num), out = [label("t", 24, 24, f.done ? `poziva: ${calls.length}; svaki je vratio svoj tekst` : "pozivi words(n), redom kojim počinju; uvučen je onaj koji je pozvan iznutra")];
      if (!f.shown) return [...out, mark.cell("n0", 24, 38, 130, 24, show(num), { size: 15, state: "idle" })];
      calls.slice(0, f.shown).forEach((c, i) => {
        const x = 24 + c.depth * 30, y = 38 + i * 27, done = f.closed.includes(i);
        out.push(mark.cell("n" + i, x, y, 130, 24, show(c.n), { size: 15, state: f.done ? (i ? "seen" : "found") : i === f.now ? (done ? "found" : "active") : done ? "seen" : "compare" }));
        out.push(mark.text("r" + i, x + 144, y + 17, done ? `→ ${brief(c.text)}` : "čeka", { size: 14 }));
      });
      return out;
    },
    article: [
      ["Ideja", `
        <p>„912 hiljada i 45“ sadrži dva manja broja, 912 i 45. Oba se izgovaraju po istim pravilima kao i ceo. Funkcija zato sebe pozove dvaput: za ono ispred imena jedinice i za ono iza njega. To je ${concept("rekurzija", "rekurzija")} koja prati samu rečenicu.</p>`],
      ["Zašto je tačno", `
        <p>Oba manja broja su zaista manja od početnog, pa se pozivi završavaju. Broj ispred jedinice je od 1 do 999, jer bi inače stala veća jedinica. Kod stotine je od 1 do 9. Ostatak je manji od jedinice, pa u njemu ime te jedinice više ne može da se pojavi. Zato imena idu od većeg ka manjem, svako najviše jednom.</p>`],
      ["Kako nestaju posebni slučajevi", `
        <ul><li><b>Prazna grupa</b> se i ne vidi: traži se jedinica koja staje u ostatak, a one između se preskoče.</li>
        <li><b>Nula</b> je u tabeli na mestu 0. Ispisuje se samo ako je ceo broj nula, jer se za ostatak nula funkcija i ne zove.</li>
        <li><b>Razmak</b> stoji samo u dva obrasca ${code("format!")}, uvek između dva neprazna teksta.</li></ul>`],
      ["Složenost", `
        <p>Broj reči raste sa brojem cifara, a njih je O(log n). <b>Vreme, O(log n)</b>: dubina poziva je ograničena brojem jedinica, pa se svaka reč prekopira najviše nekoliko puta. <b>Memorija, O(log n)</b> za međurezultate i pozive. Pošto je broj ograničen na 32 bita, oboje je u praksi stalno, a o brzini odlučuje koliko puta se traži memorija.</p>`],
      ["Gde se gubi vreme", `
        <p>Svaki poziv vraća nov ${code("String")}. Reč ${code("Nine")} iz 912.045 se prvo prepiše u svoj tekst, pa u ${code("Nine Hundred")}, pa u ${code("Nine Hundred Twelve")}, i tako do kraja. Lek je da se jedan ${code("String")} prosledi kao ${code("&amp;mut")} i da svi pozivi pišu na njegov kraj. Tada sva ta prepisivanja otpadaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("format", "format!")} prima i izraz i ime promenljive: ${code('"{} {name}"')}.</li>
        <li>${code("find(…).unwrap()")} ne može da padne: do te grane se stiže samo sa brojem od 100 naviše, pa bar stotina staje.</li>
        <li>${code("#[rustfmt::skip]")} samo čuva raspored tabele. Bez njega bi ${code("cargo fmt")} svaku reč stavio u svoj red.</li></ul>`],
    ],
  };

  // ---------- 2. grupe zdesna ----------
  const fromRight = {
    id: "zdesna", tab: "2. Grupe zdesna", name: "Grupe zdesna", file: "groups_from_right", technique: ["Digit by digit"], title: "Skidaj po tri cifre, pa okreni spisak", height: 330,
    time: "O(log n)", space: "O(log n)",
    lead: "Poslednje tri cifre se dobiju sa <code>% 1000</code>, a skinu sa <code>/ 1000</code>. Tako grupe stižu od poslednje, pa se i reči skupljaju unazad.",
    pro: "Radi i kad se ne zna koliko cifara broj ima", con: "Cela rečenica nastaje naopako, pa mora da se okrene i spoji",
    why: [["Prednost", "Uobičajen način rastavljanja broja na cifre, bez poznavanja najveće jedinice."], ["Mana", "Spisak reči, okretanje i spajanje su posao koji ne postoji kad se ide sleva."]],
    frames({ num }) {
      const f = [], groups = groupsOf(num), words = [];
      if (num === 0) {
        f.push({ words: [], hl: ["if num == 0 {"], say: "Broj je nula. U petlji bi sve grupe bile prazne i odgovor bi ostao prazan, pa se ovo proverava pre nje." });
        f.push({ words: ["Zero"], done: true, answer: "Zero", hl: ["return \"Zero\".to_string();"], say: `Odgovor je ${code("Zero")}.` });
        return f;
      }
      let first = true, rest = num;
      f.push({ words: [], note: `rest = ${show(num)}`, hl: ["let mut rest = num as usize;"], say: "Spisak reči je prazan. Broj će se trošiti sa desnog kraja, po tri cifre." });
      for (let i = 3; i >= 0; i--) {
        const g = groups[i], name = UNITS[i][1], low = g % 100;
        rest = div(rest, 1000);
        if (!g) {
          const over = groups.slice(0, i + 1).every((x) => !x);
          f.push({ g: i, words: [...words], note: over ? "ostalo je samo nula" : `group = 0,  rest = ${show(rest)}`, hl: ["if group == 0 {"], say: over ? "Levo više nema ničega, pa preostali krugovi samo preskaču prazne grupe." : `Grupa ${code(name || "bez imena")} je 000. Preskače se cela${name ? `, pa ni ime ${code(name)} ne ulazi u spisak` : ""}.` });
          if (over) break;
          continue;
        }
        words.push(name);
        f.push({ g: i, words: [...words], fresh: 1, note: `group = ${g},  rest = ${show(rest)}`, hl: ["let group = rest % 1000;", "rest /= 1000;", "words.push(name);"], say: first ? `Poslednje tri cifre su ${g}. Ime grupe se izgovara posle nje, a pošto se piše <b>unazad</b>, ide prvo.${name ? "" : " Ova grupa ime nema, pa u spisak ide prazan tekst."}` : `Sledeća grupa je ${g}. Prvo ide ${code(name)}.` });
        const lows = low < 20 ? [low ? SMALL[low] : ""] : [low % 10 ? SMALL[low % 10] : "", TENS[div(low, 10)]];
        words.push(...lows);
        f.push({ g: i, words: [...words], fresh: lows.length, note: `low = ${low}`, hl: low < 20 ? ["words.push(SMALL[low]);"] : ["words.push(SMALL[low % 10]);", "words.push(TENS[low / 10]);"], say: `${lowWhy(low)}${low >= 20 && low % 10 ? " U spisak idu obrnuto: jedinica, pa desetica." : low === 0 || (low >= 20 && low % 10 === 0) ? " U spisku na tom mestu ostaje prazan tekst." : ""}` });
        if (g >= 100) { words.push("Hundred", SMALL[div(g, 100)]); f.push({ g: i, words: [...words], fresh: 2, note: `stotina: ${div(g, 100)}`, hl: ["words.push(\"Hundred\");", "words.push(SMALL[group / 100]);"], say: `Cifra stotina je ${div(g, 100)}. I ovo ide unazad: prvo ${code("Hundred")}, pa ${code(SMALL[div(g, 100)])}.` }); }
        first = false;
      }
      const kept = words.filter(Boolean), empties = words.length - kept.length;
      f.push({ words: kept, note: `${wordCount(kept.length)}, naopako`, hl: ["words.retain(|word| !word.is_empty());"], say: `${empties ? `${plural(empties, "Izbacuje se", "Izbacuju se", "Izbacuje se")} ${empties} ${plural(empties, "prazan tekst", "prazna teksta", "praznih tekstova")}. Da ${plural(empties, "je ostao", "su ostali", "ih je ostalo")}, ${code("join")} bi i uz prazan tekst stavio razmak, pa bi negde bio višak.` : "Izbacuju se prazni tekstovi. Ovde ih nema, pa se ništa ne menja."}` });
      f.push({ words: [...kept].reverse(), done: true, answer: [...kept].reverse().join(" "), hl: ["words.reverse();", "words.join(\" \")"], say: `Spisak se okrene i spoji, i odgovor je <b>${[...kept].reverse().join(" ")}</b>. ${code("join")} stavlja razmak samo <b>između</b> reči, pa na krajevima nema viška.` });
      return f;
    },
    draw: (f, { num }) => board(f, num, f.done ? "odgovor" : "words: spisak reči, naopako", true),
    article: [
      ["Ideja", `
        <p>Ostatak pri deljenju sa 1000 daje poslednje tri cifre, a količnik sve ostalo. To je ${concept("cifra-po-cifra", "skidanje cifara")} poznato iz zadataka sa brojevima, samo po tri odjednom. Jedina nevolja je smer: broj se troši zdesna, a rečenica se čita sleva.</p>`],
      ["Zašto unazad, a ne umetanje na početak", `
        <p>Svaka grupa bi mogla da se dopiše ispred do tada složenog teksta. Tada se pri svakom dodavanju sve prethodno pomera ili kopira. Dopisivanje na kraj i jedno okretanje na kraju košta svaku reč samo dva koraka.</p>`],
      ["Zašto je tačno", `
        <p>Za svaku grupu se u spisak upisuje tačno obrnuto od izgovora: ime, jedinica, desetica, ${code("Hundred")}, cifra stotina. I grupe dolaze obrnutim redom. Okretanje celog spiska zato ispravi oba redosleda odjednom. Same reči ostaju čitave, jer se okreće spisak, a ne slova.</p>`],
      ["Prazni tekstovi kao zamena za uslove", `
        <p>Tabela na mestu 0 ima prazan tekst, pa se cifra nula upiše isto kao svaka druga. Umesto tri provere usput stoji jedno ${concept("retain", "retain")} na kraju. Ko ga zaboravi, dobije dva razmaka zaredom, a to se u ispisu lako previdi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: jedan krug na tri cifre, i nekoliko prolaza kroz spisak od najviše dvadeset reči. <b>Memorija, O(log n)</b> za spisak, pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Spisak je ${code("Vec<&'static str>")}. U njemu su samo pogledi na reči iz programa, po 16 bajtova, a slova se kopiraju tek u ${concept("join-i-concat", "join")}.</li>
        <li>Petlja ide kroz imena, a ne dok broj ne postane nula. Tako ime i grupa uvek idu zajedno, bez zasebnog brojača.</li></ul>`],
    ],
  };

  // ---------- 3. grupe sleva ----------
  const fromLeft = {
    id: "sleva", tab: "3. Grupe sleva", name: "Grupe sleva", file: "groups_from_left", best: true, technique: ["Digit by digit"], title: "Piši onim redom kojim se izgovara", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Najveća moguća jedinica je poznata: milijarda. Zato grupe mogu da se uzimaju sleva, a svaka reč da se odmah dopiše na kraj odgovora.",
    pro: "Jedan tekst, jedno traženje memorije, i nijedna reč se ne kopira dvaput", con: "Mora unapred da se zna najveća jedinica",
    why: [["Zašto je izabrano", "Ista složenost po vremenu kao ostala dva, a nema ni spiska ni međurezultata. Na nasumičnim brojevima je najbrže u merenju za svaki broj cifara."], ["Ključ", "Kad se piše pravim redom, nema šta da se okreće."]],
    frames({ num }) {
      const f = [], groups = groupsOf(num), words = [];
      if (num < 20) {
        f.push({ words: [], hl: ["let num = num as usize;"], say: `Broj je ${num}. Pre rada sa grupama se proverava da li za njega već postoji gotova reč.` });
        f.push({ words: [SMALL[num]], done: true, answer: SMALL[num], hl: ["return SMALL[num].to_string();"], say: `Postoji: ${code(SMALL[num])}. ${num ? "Brojevi do 19 su u engleskom po jedna reč." : "Ovo je i jedino mesto na kom sme da se pojavi nula."}` });
        return f;
      }
      f.push({ words: [], hl: ["String::with_capacity(112)"], say: "Odgovor je prazan tekst, ali mesta ima i za najduži mogući. Dok se piše, memorija se više neće tražiti." });
      let told = false, skippedOnce = false;
      const lead = groups.findIndex((g) => g > 0);
      if (lead > 0) f.push({ g: 0, words: [], skipped: [...Array(lead).keys()], note: "prazne grupe na početku", hl: ["if group == 0 {"], say: `${lead === 1 ? `Milijardi nema, pa se ta grupa preskače` : `Prve ${lead} grupe su prazne i preskaču se`}. Prva koja nešto sadrži je ${groups[lead]}.` });
      for (let i = lead; i < 4; i++) {
        const g = groups[i], [unit, name] = UNITS[i], low = g % 100;
        if (!g) { f.push({ g: i, words: [...words], note: "group = 0", hl: ["if group == 0 {"], say: `Grupa ${code(name || "bez imena")} je 000. ${skippedOnce ? "I ona se preskače." : `Petlja ide dalje pre nego što išta upiše${name ? `, pa ni reč ${code(name)} ne dospe u odgovor` : ". Nula iza većeg broja se ne izgovara"}.`}` }); skippedOnce = true; continue; }
        const how = `group = ${show(num)}${unit > 1 ? ` / ${show(unit)}` : ""} % 1000 = ${g}`;
        if (g >= 100) { words.push(SMALL[div(g, 100)], "Hundred"); f.push({ g: i, words: [...words], fresh: 2, note: how, hl: ["let group = num / unit % 1000;", "push(&mut out, SMALL[group / 100]);", "push(&mut out, \"Hundred\");"], say: `Grupa je ${g}. Cifra stotina je ${div(g, 100)}, pa idu ${code(SMALL[div(g, 100)])} i ${code("Hundred")}, pravo na kraj odgovora.` }); }
        if (low || g < 100) { const add = lowWords(low); words.push(...add); f.push({ g: i, words: [...words], fresh: add.length, note: g >= 100 ? `low = ${low}` : how, hl: [...(low >= 20 ? ["push(&mut out, TENS[low / 10]);"] : []), ...(low < 20 || low % 10 ? ["push(&mut out, SMALL[low]);"] : [])], say: `${g < 100 ? `Grupa je ${g}, bez stotina. ` : ""}${lowWhy(low)}` }); }
        if (name) { words.push(name); f.push({ g: i, words: [...words], fresh: 1, note: `ime grupe: ${name}`, hl: ["push(&mut out, name);"], say: `Na kraj grupe ide njeno ime, ${code(name)}.${told ? "" : " Grupa nije prazna, pa sme."}` }); told = true; }
      }
      f.push({ words: [...words], done: true, answer: words.join(" "), hl: ["pub fn number_to_words"], say: `Odgovor je <b>${words.join(" ")}</b>. U odgovoru ${plural(words.length, "je", "su", "je")} ${wordCount(words.length)}, a svaka je upisana jednom, odmah na svoje konačno mesto.` });
      return f;
    },
    draw: (f, { num }) => board(f, num, f.done ? "odgovor" : "out: jedan String, reč po reč", false),
    article: [
      ["Ideja", `
        <p>Grupa se ne mora dobiti skidanjem sa kraja. ${code("num / unit % 1000")} je vadi sa bilo kog mesta: deljenje odbaci sve desno od nje, a ostatak sve levo. Za 1.000.912.045 i hiljade: količnik je 1.000.912, a njegov ostatak 912. Onda ništa ne sprečava da se krene od milijarde, istim redom kojim se govori.</p>`],
      ["Zašto je tačno", `
        <p>Četiri grupe pokrivaju svih deset cifara, svaku tačno jednom. Unutar grupe se piše cifra stotina, pa ostatak od najviše dve reči, pa ime. To je redosled izgovora, i prazna grupa u njemu ne ostavlja ništa.</p>`],
      ["Razmak: ispred, a ne iza", `
        <p>Funkcija ${code("push")} stavlja razmak pre reči, osim kad je odgovor još prazan. Zato razmaka na kraju nikad nema, i ne treba ga brisati. Uslov se proverava na jednom mestu, a ne kod svake od pet vrsta reči.</p>`],
      ["Zašto se memorija traži za najduži odgovor", `
        <p>Prazan ${code("String")} koji raste mora nekoliko puta da se preseli: prvo na 8 bajtova, pa 16, 32, i tako dalje. Pošto je najduži mogući odgovor poznat, mesto se uzme odjednom. Cena je do stotinak neiskorišćenih bajtova za kratak odgovor. Ko čuva mnogo takvih tekstova, neka na kraju pozove ${code("shrink_to_fit")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: četiri kruga za svaki broj, i po jedan upis za svaku reč. <b>Memorija, O(1)</b> pored odgovora. Za brojeve od 64 bita bi u tabelu trebalo dodati još tri imena, i drugačiju najveću dužinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Broj se odmah pretvara u ${code("usize")}, jer je to tip kojim se čita mesto u tabeli. To je bezbedno zato što zadatak ne daje negativne.</li>
        <li>${code("push")} je unutar glavne funkcije, i prima ${code("&mut String")}, pa ne zauzima novu memoriju.</li>
        <li>${concept("const", "const")} tabele nisu u kodu petlje, nego u samom programu; u njima su samo pogledi na reči.</li></ul>`],
    ],
  };

  /** Nezavisno od scena: čita zapis broja kao tekst, cifru po cifru sa mesta. */
  function reference(num) {
    if (num === 0) return "Zero";
    const s = String(num).padStart(12, "0"), names = ["Billion ", "Million ", "Thousand ", ""];
    return names.map((name, i) => {
      const [a, b, c] = s.slice(i * 3, i * 3 + 3).split("").map(Number);
      const text = (a ? `${SMALL[a]} Hundred ` : "") + (b === 1 ? `${SMALL[10 + c]} ` : (b ? `${TENS[b]} ` : "") + (c ? `${SMALL[c]} ` : ""));
      return text && text + name;
    }).join("").trimEnd();
  }

  LC.start({
    strict: true,
    number: 273, title: "Integer to English Words", difficulty: "Teško", url: "https://leetcode.com/problems/integer-to-english-words/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: ispis broja rečima je uzak posao sa pravilima jednog jezika; za iznos na računu treba biblioteka za taj jezik (srpski traži rod i množinu), a podela na grupe od tri cifre je već ovde",
      summary: "Napiši ceo broj engleskim rečima, onako kako se izgovara.",
      topics: ["Math", "Recursion", "Strings"],
      techniques: ["Digit by digit", "Recursion"],
      structures: ["Array", "String", "Vec"],
      rust: ["const", "format!", "join and concat", "push and pop", "retain", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "num", label: "num", size: 14 }],
      presets: [
        { label: "Prazna grupa i 12", values: { num: "1000912045" } },
        { label: "LeetCode 1", values: { num: "123" } },
        { label: "LeetCode 2", values: { num: "12345" } },
        { label: "LeetCode 3", values: { num: "1234567" } },
        { label: "Nula", values: { num: "0" } },
        { label: "Milion", values: { num: "1000000" } },
        { label: "Najveći broj", values: { num: "2147483647" } },
      ],
      parse(v) {
        const s = v.num.replace(/[.\s]/g, "");
        if (!/^\d{1,10}$/.test(s) || Number(s) > MAX) throw new Error(`num: ceo broj od 0 do ${show(MAX)}.`);
        return { num: Number(s) };
      },
      random(rnd) {
        const digits = 1 + Math.floor(rnd() * 10), zeros = rnd() < 0.4;
        let s = "";
        for (let i = 0; i < digits; i++) s += zeros && rnd() < 0.6 ? 0 : Math.floor(rnd() * 10);
        return { num: Math.min(Number(s), MAX) };
      },
      valid: ({ num }, ans) => ans === reference(num),
    },
    scenes: [task, recursive, fromRight, fromLeft],
    compare: {
      nLabel: "broj cifara",
      race: [1, 4, 7, 10],
      layouts: [["random", "nasumične cifre"], ["round", "jedna cifra, pa nule"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj. Oslobađanje odgovora se ne meri.",
      verdictTitle: "Izabrano: grupe sleva",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { recursive_units: "rekurzija", groups_from_right: "grupe zdesna" }, kinds = { random: "nasumične cifre", round: "cifra pa nule" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.groups_from_left * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.groups_from_left)}`)));
        const T = at("random", 10), M = at("random", 5), O = at("round", 10);
        return `<p>Piše pravo u odgovor, bez spiska i bez međurezultata. Za broj od deset cifara mu treba ${t(T.groups_from_left)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> svaki poziv pravi nov tekst. Za deset cifara traje ${t(T.recursive_units)}, ${x(T.recursive_units, T.groups_from_left)} puta duže, a za pet ${x(M.recursive_units, M.groups_from_left)} puta. Kad su skoro sve cifre nule, poziva je malo, pa je ${t(O.recursive_units)} prema ${t(O.groups_from_left)}.</li>
        <li><b>Zašto ne grupe zdesna:</b> ista podela, ali uz spisak reči koji se čisti, okreće i spaja. Za deset cifara traje ${t(T.groups_from_right)}, ${x(T.groups_from_right, T.groups_from_left)} puta duže.</li>
        <li><b>Koliko vredi memorija uzeta odjednom:</b> isti kod sa praznim ${code("String")}-om koji raste za deset cifara traje ${t(T.from_left_grow)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Okrugla desetica je kod rekurzije samo jedno čitanje tabele, a izabrano i za nju uzme mesto za najduži odgovor i prođe sve četiri grupe.` : "ni u jednom merenju za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta je isto, a šta različito", `
          <table><thead><tr><th>rešenje</th><th>smer</th><th>gde čekaju reči</th><th>prazna grupa</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>od najveće jedinice</td><td>u tekstovima koje vraćaju pozivi</td><td>ne staje, pa se i ne traži</td></tr>
          <tr><td>grupe zdesna</td><td>od poslednje tri cifre</td><td>u spisku, naopako</td><td>uslov u petlji</td></tr>
          <tr><td>grupe sleva</td><td>od milijarde</td><td>nigde, odmah su u odgovoru</td><td>uslov u petlji</td></tr></tbody></table>
          <p>Broj deljenja je sličan. Razlika u merenju dolazi najviše od traženja memorije i kopiranja: isti kod bez unapred uzetog mesta je oko dva puta sporiji na dugim brojevima.</p>`],
        ["Kako se ovo proverava", `
          <p>Lako je napisati test koji ima istu grešku kao i rešenje. Zato test ide u suprotnom smeru: strog čitač od reči ponovo pravi broj, i odbija dva razmaka, ${code("Million Thousand")} i ${code("Twenty Zero")}. Za svaku grupu su isprobane sve vrednosti od 1 do 999.</p>`],
        ["U drugim jezicima", `
          <p>Podela na hiljade, milione i milijarde ostaje, a pravilo unutar grupe se menja. Srpski razlikuje „dve hiljade“ i „dva miliona“, i „hiljadu“, „hiljade“ i „hiljada“. Nemački jedinicu izgovara pre desetice. U Indiji se posle hiljade grupiše po dve cifre. Zato u pravom programu za iznose na računu treba uzeti biblioteku za dati jezik, a ne prevesti ovu tabelu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotova tabela za svih 1000 grupa.</b> Brže čitanje, ali tabelu treba napraviti ili upisati, a dobitak je nekoliko upisa po broju.</li>
          <li><b>Rekurzija koja piše u jedan tekst.</b> Uklanja glavnu manu prvog rešenja. Ostaje isti redosled upisa kao kod grupa sleva, pa nije posebna ideja.</li>
          <li><b>Rad nad ciframa kao tekstom.</b> Broj se pretvori u ${code("String")} i dopuni nulama do 12 mesta. Isto pravilo, uz jedan tekst više.</li></ul>`],
      ],
    },
  });
})();
