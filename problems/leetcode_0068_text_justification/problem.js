// Text Justification: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const TOP = 48, PITCH = 38, H = 28, QY = 312, PY = 380;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const blanks = (n) => `${n} ${plural(n, "razmak", "razmaka", "razmaka")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const wordsN = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const gapsN = (n) => `${n} ${plural(n, "praznina", "praznine", "praznina")}`;
  const MAX_WIDTH = 28, MAX_WORDS = 16, MAX_LINES = 6;

  // ---------- zajedničko ----------
  /** Raspored reči po redovima: od koje do koje reči, i koliko razmaka iza svake osim poslednje. */
  function layout({ words, width }) {
    const out = [];
    for (let from = 0; from < words.length;) {
      let to = from + 1, length = words[from].length;
      while (to < words.length && length + 1 + words[to].length <= width) length += 1 + words[to++].length;
      const gaps = to - from - 1, sum = length - gaps, last = to === words.length, loose = last || !gaps, spaces = width - sum;
      const space = loose ? 1 : Math.floor(spaces / gaps), wider = loose ? 0 : spaces % gaps;
      const sizes = Array.from({ length: gaps }, (_, k) => space + (k < wider ? 1 : 0));
      out.push({ from, to, gaps, sum, last, loose, spaces, space, wider, sizes, pad: width - sum - sizes.reduce((a, b) => a + b, 0) });
      from = to;
    }
    return out;
  }
  const text = (words, l) => words.slice(l.from, l.to).map((w, k) => w + " ".repeat(k < l.gaps ? l.sizes[k] : l.pad)).join("");
  const result = (input) => layout(input).map((l) => text(input.words, l));
  const ones = (n) => Array(n).fill(1);
  const stepOf = (width) => Math.min(26, Math.floor(700 / width));

  /**
   * Kadar: full je broj gotovih redova, line je red koji se upravo slaže { from, to, sizes, pad },
   * queue je prva reč koja još čeka, a info kratak račun desno gore.
   */
  function board(f, input) {
    const { words, width } = input, L = layout(input), step = stepOf(width), x0 = (W - width * step) / 2 + 1, m = [];
    const line = (r, l, done) => {
      const y = TOP + r * PITCH;
      m.push(mark.cell("L" + r, x0 - 4, y - 4, width * step + 5, H + 8, "", { state: done ? "found" : "ghost" }));
      let col = 0;
      const blank = (key, state) => m.push(mark.cell(key, x0 + col++ * step, y, step - 3, H, "·", { size: 16, state }));
      for (let i = l.from; i < l.to; i++) {
        const w = words[i].length;
        m.push(mark.cell("w" + i, x0 + col * step, y, w * step - 3, H, words[i], { size: 15, state: i === f.word ? "active" : done ? "idle" : "seen" }));
        col += w;
        const k = i - l.from, smallest = Math.min(...l.sizes);
        if (k < l.sizes.length) for (let j = 0; j < l.sizes[k]; j++) blank(`s${i}_${j}`, l.hot === k && j === l.sizes[k] - 1 ? "active" : !l.round && j >= smallest ? "compare" : "ghost");
      }
      for (let j = 0; j < (l.pad ?? 0); j++) blank(`p${r}_${j}`, "dim");
    };
    for (let r = 0; r < f.full; r++) line(r, L[r], true);
    if (f.line) line(f.full, f.line, false);
    m.push(mark.text("count", 24, 28, f.done ? `redova: ${L.length}` : `širina ${width}, red ${Math.min(f.full + 1, L.length)}`, { cls: "label", size: 15 }));
    if (f.info) m.push(mark.text("info", W - 24, 28, f.info, { anchor: "end", cls: "strong", size: 15 }));
    if (f.queue < words.length) {
      m.push(mark.text("wait", W / 2, QY - 10, "reči koje čekaju", { anchor: "middle", cls: "label", size: 14 }));
      // Koliko reči staje u red, pa da taj red bude na sredini.
      const sizes = words.slice(f.queue).map((w) => w.length * 9.4 + 16);
      let shown = 0, total = 0;
      while (shown < sizes.length && total + sizes[shown] <= 660) total += sizes[shown++] + 7;
      let x = (W - total - (shown < sizes.length ? 34 : 0)) / 2, i = f.queue;
      for (; i < f.queue + shown; i++) {
        const w = sizes[i - f.queue];
        m.push(mark.cell("w" + i, x, QY, w, H, words[i], { size: 15, state: i === f.reject ? "compare" : "idle" })); x += w + 7;
      }
      if (i < words.length) m.push(mark.text("more", x + 4, QY + 19, `+ ${words.length - i}`, { cls: "label", size: 15 }));
    }
    return m;
  }
  const why = (l, width) => (l.last ? "poslednji red" : !l.gaps ? "jedna reč" : `${width} − ${l.sum} = ${l.spaces}`);
  const closing = (input) => `Nema više reči. Redova je ${layout(input).length}, i svaki ima tačno ${input.width} ${plural(input.width, "znak", "znaka", "znakova")}, računajući i razmake na kraju.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 356,
    lead: "Dat je spisak reči i širina reda. Složi reči u redove tačno te širine, tako da i leva i desna ivica budu ravne, kao u novinama.",
    frames(input) {
      const { words, width } = input, f = [], told = {};
      const once = (k, a, b) => (told[k] ? b : ((told[k] = 1), a));
      f.push({ full: 0, queue: 0, say: `Ima ${wordsN(words.length)}, a svaki red mora da ima tačno ${width} ${plural(width, "znak", "znaka", "znakova")}. Redosled reči se ne menja, a reč se ne deli. Razmak je na slici prikazan tačkom.` });
      layout(input).forEach((l, r) => {
        const next = words[l.to];
        f.push({ full: r, line: { ...l, sizes: ones(l.gaps), pad: 0 }, queue: l.to, reject: l.to, say: `${once("pack", "U red ide onoliko reči koliko staje, sa po jednim razmakom između njih. ", "")}${r + 1}. red: ${wordsN(l.to - l.from)}.${next ? ` Reč ${code(next)} više ne staje.` : " Reči više nema."}` });
        f.push({ full: r + 1, queue: l.to, info: why(l, width), say: l.last ? `Poslednji red se <b>ne širi</b>. Reči ostaju uz levu ivicu, sa po jednim razmakom, a ostatak do širine su razmaci na kraju.${l.gaps ? "" : " Ovde je u njemu samo jedna reč."}`
          : !l.gaps ? `U redu je samo jedna reč, pa nema praznine koja bi se proširila. I on ide uz levu ivicu${l.pad ? `, sa ${blanks(l.pad)} na kraju` : ""}.`
          : `Slova je ${l.sum}, pa treba ${blanks(l.spaces)} u ${gapsN(l.gaps)}. ${l.wider ? `Ne deli se jednako: prvih ${l.wider} ${plural(l.wider, "dobija", "dobijaju", "dobijaju")} po ${l.space + 1}, a ostale po ${l.space}. ${once("left", "Višak uvek ide <b>levim</b> prazninama.", "")}` : `Svaka dobija po ${l.space}.`}` });
      });
      f.push({ full: layout(input).length, queue: words.length, done: true, answer: result(input), say: closing(input) });
      return f;
    },
    draw: board,
    article: [
      ["Zadatak svojim rečima", `
        <p>Pravi se poravnat tekst, kao u knjizi ili novinama. Posao ima dva dela. Prvo se odluči <b>koje reči idu u koji red</b>, a zatim <b>koliko je široka svaka praznina</b> između njih.</p>
        <p>Prvi deo je propisan: u svaki red ide najviše reči koliko staje. Ne traži se najlepši raspored, nego baš taj.</p>`],
      ["Pravila za razmake", `
        <ul><li><b>Običan red:</b> razmaci se dele što ravnomernije. Ako ne mogu jednako, leve praznine dobijaju po jedan više od desnih.</li>
        <li><b>Red sa jednom reči:</b> reč je levo, a razmaci iza nje.</li>
        <li><b>Poslednji red:</b> po jedan razmak između reči, a ostatak na kraju.</li>
        <li><b>Svaki red ima tačno zadatu širinu.</b> Razmaci na kraju su deo odgovora.</li></ul>`],
      ["Ograničenja", `
        <ul><li>Od 1 do 300 reči, a svaka ima od 1 do 20 znakova, bez razmaka.</li>
        <li>Širina je od 1 do 100, i <b>nijedna reč nije duža od širine</b>. Zato u svaki red staje bar jedna, i postupak sigurno napreduje.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Deljenje nulom.</b> U redu sa jednom reči ima nula praznina.</li>
        <li><b>Razmaci pri odlučivanju.</b> Reč ne staje samo zato što ima dovoljno slobodnih mesta za njena slova: treba i jedan razmak ispred nje.</li>
        <li><b>Višak na pogrešnoj strani.</b> Za 5 razmaka i 2 praznine tačno je 3 pa 2.</li>
        <li><b>Poslednji red sa više reči</b> izgleda kao svaki drugi, i lako se greškom raširi.</li></ul>`],
      ["Zašto je označen kao težak", `
        <p>Nema nikakvog trika, ni složene strukture. Težina je u tome da se tri vrste redova obrade bez greške za jedan. Zato se rešenja ovde razlikuju po načinu na koji računaju praznine, i po tome koliko posebnih slučajeva im je potrebno.</p>`],
    ],
  };

  /** Prvi red se puni reč po reč, a ostali odjednom. */
  function packing(f, input, l, r, hlTry, hlAdd, say) {
    const { words } = input;
    if (r) { f.push({ full: r, line: { ...l, ...say.start(l) }, queue: l.to, reject: l.to, hl: [hlTry], say: `${r + 1}. red: staje ${wordsN(l.to - l.from)}.${l.last ? " Time su reči potrošene." : ` Za ${code(words[l.to])} nema mesta.`}` }); return; }
    for (let i = l.from; i < l.to; i++) f.push({ full: r, line: { from: l.from, to: i + 1, ...say.start({ from: l.from, to: i + 1, gaps: i - l.from }) }, word: i, queue: i + 1, hl: [hlAdd(i)], say: say.add(i, words.slice(l.from, i + 1).join("").length + i - l.from) });
    f.push({ full: r, line: { ...l, ...say.start(l) }, queue: l.to, reject: l.to, hl: [hlTry], say: l.last ? "Reči više nema, pa je ovo ujedno i poslednji red." : say.stop(l) });
  }

  // ---------- 1. razmak po razmak ----------
  const circle = {
    id: "u_krug", tab: "1. Razmak po razmak", name: "Razmak po razmak", file: "space_by_space", title: "Deli razmake u krug, kao karte", height: 356,
    time: "O(k · n)", space: "O(k)",
    lead: "Kad se zna koje su reči u redu, razmaci se dele jedan po jedan: prvoj praznini, drugoj, trećoj, pa opet prvoj, dok red ne dostigne širinu.",
    pro: "Nema deljenja ni posebnog računa za višak, pravilo „levi dobijaju više“ ispadne samo", con: "Svaka reč se kopira, a razmaci se dodaju jedan po jedan",
    why: [["Prednost", "Najlakše se poveruje da je tačno, jer radi isto što i čovek rukom."], ["Mana", "Reč kojoj se dopisuju razmaci mora da dobije novu, veću memoriju."]],
    frames(input) {
      const { words, width } = input, f = [], L = layout(input);
      f.push({ full: 0, queue: 0, hl: ["while start < words.len() {"], say: `Jedan krug petlje napravi jedan red. ${code("start")} je prva reč koja još nije raspoređena.` });
      L.forEach((l, r) => {
        packing(f, input, l, r, "while end < words.len() && length + 1 +", (i) => (i ? "end += 1;" : "let mut length = words[start].len();"), {
          start: (x) => ({ sizes: ones(x.gaps), pad: 0 }),
          add: (i, used) => (i ? `${code(words[i])} staje: sa razmakom ispred nje zauzeto je ${used} od ${width}.` : `Prva reč uvek staje, jer nijedna nije duža od širine. Zauzeto je ${used} od ${width}.`),
          stop: (x) => `${code(words[x.to])} ne staje: ${x.sum + x.gaps} + 1 + ${words[x.to].length} = ${x.sum + x.gaps + 1 + words[x.to].length}, a širina je ${width}. Red ide od reči ${x.from} do reči ${x.to - 1}.`,
        });
        if (l.loose) f.push({ full: r, line: l, queue: l.to, info: why(l, width), hl: ["let mut text = line.join(\" \");", "text.push_str(&\" \".repeat(width - text.len()));"], say: `${l.last ? "Poslednji red" : "Samo jedna reč"}: ${code("join")} spaja reči sa po jednim razmakom, a na kraj se dopiše još ${blanks(l.pad)}.` });
        else {
          f.push({ full: r, line: { ...l, sizes: Array(l.gaps).fill(0), pad: 0 }, queue: l.to, info: why(l, width), hl: ["let letters = length - gaps;"], say: r ? `Treba podeliti ${blanks(l.spaces)} na ${gapsN(l.gaps)}.` : `Reči se kopiraju i razmaci kreću od nule. Slova je ${l.sum}, pa treba podeliti ${blanks(l.spaces)} na ${gapsN(l.gaps)}.` });
          const sizes = Array(l.gaps).fill(0);
          for (let k = 0; k < l.spaces; k++) {
            sizes[k % l.gaps]++;
            const round = Math.floor(k / l.gaps);
            // Prvi red prikazuje svaki razmak, ostali po ceo krug.
            if (!r && k < 8) f.push({ full: r, line: { ...l, sizes: [...sizes], hot: k % l.gaps, round: true, pad: 0 }, queue: l.to, info: `${k + 1} od ${l.spaces}`, hl: ["line[k % gaps].push(' ');"], say: `${k + 1}. razmak ide u prazninu ${k % l.gaps}, jer je ${k} % ${l.gaps} = ${k % l.gaps}.${k && k % l.gaps === 0 ? " Krug je završen, i kreće se opet sleva." : ""}${k === l.spaces - 1 && l.wider ? " Razmaka više nema, pa desne praznine ostaju za jedan uže." : ""}` });
            else if (k === l.spaces - 1) f.push({ full: r, line: { ...l, sizes: [...sizes], pad: 0 }, queue: l.to, info: `${l.spaces} od ${l.spaces}`, hl: ["line[k % gaps].push(' ');"], say: `Posle ${round + (l.wider ? 0 : 1)} ${plural(round + (l.wider ? 0 : 1), "punog kruga", "puna kruga", "punih krugova")}${l.wider ? ` i još ${blanks(l.wider)}` : ""} sve je podeljeno. ${l.wider ? "Višak je pripao levim prazninama." : "Sve praznine su iste."}` });
          }
        }
        f.push({ full: r + 1, queue: l.to, hl: [l.loose ? "lines.push(text);" : "lines.push(line.concat());"], say: l.loose ? `Red je gotov, i ima tačno ${width} ${plural(width, "znak", "znaka", "znakova")}.` : `${code("concat")} slepi komade u jedan tekst od ${width} ${plural(width, "znaka", "znaka", "znakova")}.` });
      });
      f.push({ full: L.length, queue: words.length, done: true, answer: result(input), hl: ["while start < words.len() {"], say: closing(input) });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Kad se dele karte, niko ne računa koliko će ko dobiti. Daje se po jedna u krug, pa razlika nikad nije veća od jedne, a onaj ko je prvi dobije i višak. Pravilo iz zadatka je baš to: što ravnomernije, a višak levima.</p>
        <p>Ostatak pri deljenju, <code>k % gaps</code>, ide 0, 1, 2, … pa opet 0. On zamenjuje brojač koji bi se ručno vraćao na početak.</p>`],
      ["Kako se pune redovi", `
        <p>Reči se dodaju dok staju: ${concept("pohlepni-izbor", "pohlepni izbor")}, i to onaj koji zadatak izričito traži. Promenljiva <code>length</code> je dužina reda sa po jednim razmakom, dakle najmanja moguća. Nova reč staje ako važi <code>length + 1 + nova &lt;= širina</code>.</p>
        <p>Više o samom lomljenju teksta na redove piše na stranici ${concept("prelamanje-teksta", "Prelamanje teksta")}.</p>`],
      ["Tri vrste redova", `
        <p>Poslednji red i red sa jednom reči imaju istu granu: spoji sa po jednim razmakom i dopuni do kraja. Za jednu reč ${concept("join-i-concat", "<code>join</code>")} nema šta da umetne, pa vrati samu reč. Bez te grane bi <code>k % gaps</code> za nula praznina prekinuo program, jer je ostatak pri deljenju nulom greška.</p>`],
      ["Složenost", `
        <p>Neka je k širina reda, a n broj reči. Redova nema više od n, i svaki ima k znakova.</p>
        <p><b>Vreme, O(k · n).</b> Toliko znakova najviše ima i sam rezultat, pa se ispod toga ne može. Ali ovde se za svaku reč posebno zauzima memorija, i svaki razmak je poseban poziv.</p>
        <p><b>Memorija, O(k)</b> pored rezultata: kopija reči jednog reda.</p>`],
      ["Gde se gubi vreme", `
        <p><code>to_vec()</code> kopira svaku reč, sa novom memorijom tačno njene dužine. Prvi dodat razmak u nju ne staje, pa se mora zauzeti veći blok i reč prepisati. Na kraju <code>concat</code> sve prepiše još jednom. Za red od deset reči to je dvadesetak zauzimanja umesto jednog.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>line</code> je <code>Vec&lt;String></code>, pa <code>line[k % gaps].push(' ')</code> menja jednu reč na njenom mestu.</li>
        <li><code>concat()</code> je isto što i <code>join("")</code>: spaja bez ičega između.</li>
        <li>${concept("repeat", "<code>repeat</code>")} sa nulom daje prazan tekst, pa red koji je već pun ne traži poseban slučaj.</li></ul>`],
    ],
  };

  // ---------- 2. mesta reči ----------
  const places = {
    id: "mesta", tab: "2. Mesta reči", name: "Mesta reči", file: "word_positions", title: "Izračunaj gde svaka reč počinje", height: 440,
    time: "O(k · n)", space: "O(n)",
    lead: "Zamisli da su sve reči u jednom beskrajnom redu. Mesto svake se izračuna jednom, unapred. Iz tih mesta se kraj reda nađe binarnom pretragom, a položaj reči u redu formulom.",
    pro: "Nijedna reč se ne dodaje da bi se videlo staje li, a razmaci se uopšte ne upisuju", con: "Traži dodatan niz i dve formule u kojima se lako pogreši za jedan",
    why: [["Prednost", "Ista mesta bi poslužila i za više različitih širina."], ["Mana", "U redu je malo reči, pa binarna pretraga nema šta da uštedi."]],
    frames(input) {
      const { words, width } = input, f = [], L = layout(input), place = [0];
      words.forEach((w) => place.push(place.at(-1) + w.length + 1));
      f.push({ full: 0, queue: 0, place, shown: 1, hl: ["place.push(0);"], say: `Prva reč počinje na mestu 0. Svaka sledeća je dalje za dužinu prethodne i jedan razmak.` });
      f.push({ full: 0, queue: 0, place, shown: place.length, hl: ["place.push(place["], say: `Mesta svih reči: ${code(words[0])} ima ${letters(words[0].length)}${words.length > 1 ? `, pa je ${code(words[1])} na mestu ${place[1]}` : ""}. Poslednji broj, ${place.at(-1)}, je mesto iza svih reči. Niz samo raste, i to je potrebno za binarnu pretragu.` });
      L.forEach((l, r) => {
        const limit = place[l.from] + width + 1, base = { full: r, place, shown: place.length };
        f.push({ ...base, queue: l.from, limit, start: l.from, info: `limit = ${limit}`, hl: ["let limit = place[start] + width + 1;"], say: r ? `${r + 1}. red počinje rečju ${code(words[l.from])}, sa mesta ${place[l.from]}. Granica je ${place[l.from]} + ${width} + 1 = ${limit}.` : `Red počinje na mestu ${place[l.from]} i širok je ${width}. Granica je ${limit}, za jedan više od širine, jer razmak iza poslednje reči ne mora da stane.` });
        f.push({ ...base, queue: l.from, limit, start: l.from, end: l.to, info: `end = ${l.to}`, hl: ["partition_point(|&at| at <= limit)"], say: l.last ? `Sva preostala mesta su do ${limit}, pa u red staju sve reči do kraja, i ovo je poslednji red.` : `${r ? "" : `${code("partition_point")} traži prvo mesto preko granice. `}Reč ${l.to} bi smela da počne na ${place[l.to]}, što je u granici, a mesto iza nje, ${place[l.to + 1]}, nije. Red zato sadrži reči ${l.from === l.to - 1 ? l.from : `${l.from} do ${l.to - 1}`}.` });
        f.push({ ...base, queue: l.from, start: l.from, end: l.to, line: { from: l.from, to: l.from, sizes: [], pad: width }, info: why(l, width), hl: [l.loose ? "if end == n || gaps == 0 {" : "((width - letters) / gaps, (width - letters) % gaps)", "let mut line = vec![b' '; width];"], say: l.loose ? `${l.last ? "Poslednji red" : "Jedna reč"}: ${l.gaps ? "praznine su po jedan razmak" : "praznina nema"}. Pravi se red od ${blanks(width)}.` : `Slova je ${l.sum}, pa razmaka ima ${l.spaces}: praznina je široka ${l.space}, a prvih ${l.wider} ${plural(l.wider, "je šira", "su šire", "su šire")} za jedan. Pravi se red od ${blanks(width)}.` });
        for (let i = l.from; i < l.to; i++) {
          const k = i - l.from, before = place[i] - place[l.from] - k, pos = before + k * l.space + Math.min(k, l.wider);
          const size = (j) => (j < k ? l.sizes[j] : 0);
          const used = pos + words[i].length;
          if (r && i < l.to - 1) continue;
          f.push({ ...base, queue: i + 1, start: l.from, end: l.to, word: i, line: { from: l.from, to: i + 1, sizes: Array.from({ length: k }, (_, j) => size(j)), pad: width - used }, info: k ? `${before} + ${k} · ${l.space} + ${Math.min(k, l.wider)} = ${pos}` : "mesto 0", hl: ["let at = letters + k * space + k.min(wider);"], say: r && k ? `Reči se upisuju na izračunata mesta. Poslednja, ${code(words[i])}, počinje na ${pos}.` : k ? `${code(words[i])}: levo od nje je ${letters(before)} i ${gapsN(k)}, od kojih ${Math.min(k, l.wider)} ${plural(Math.min(k, l.wider), "šira", "šire", "širih")}. Počinje na mestu ${pos}. Razmaci su već tu.` : `${code(words[i])} je prva u redu, i počinje na mestu 0.` });
        }
        f.push({ ...base, full: r + 1, queue: l.to, start: l.to, hl: ["lines.push(String::from_utf8(line)"], say: `Red je gotov. Bajtovi postaju tekst bez kopiranja.${l.last ? "" : ` Sledeći kreće od reči ${l.to}.`}` });
      });
      f.push({ full: L.length, queue: words.length, place, shown: place.length, done: true, answer: result(input), hl: ["while start < n {"], say: closing(input) });
      return f;
    },
    draw(f, input) {
      const m = board(f, input), n = f.place.length, w = Math.min(44, Math.floor(712 / n)), x = (W - n * w) / 2;
      m.push(mark.text("pl", W / 2, PY - 12, "place: mesto svake reči u beskrajnom redu", { anchor: "middle", cls: "label", size: 14 }));
      f.place.slice(0, f.shown).forEach((v, i) => m.push(mark.cell("pl" + i, x + i * w, PY, w - 4, 30, v, { size: 14, sub: i, state: f.start == null ? (f.done ? "dim" : "idle") : i < f.start ? "dim" : i === f.start ? "active" : f.end != null ? (i <= f.end ? "found" : f.limit != null && i === f.end + 1 ? "compare" : "idle") : "idle" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svaki red ponovo sabira dužine reči. Zbirovi mogu da se naprave jednom, unapred: ${concept("prefiksni-zbirovi", "prefiksni zbirovi")}. Uz svaku dužinu se doda i jedan razmak, pa je <code>place[i]</code> mesto i-te reči u jednom beskrajnom redu.</p>
        <p>Koliko je dugačak deo od jedne do druge reči? To je razlika dva broja, bez ikakvog prolaza kroz reči između.</p>`],
      ["Kraj reda", `
        <p>Reči od <code>start</code> do <code>end − 1</code>, sa po jednim razmakom iza <b>svake</b>, zauzimaju <code>place[end] − place[start]</code> mesta. Razmak iza poslednje ne mora da stane, pa je uslov da to bude najviše <code>width + 1</code>. Prebacivanjem na drugu stranu dobija se <code>place[end] &lt;= limit</code>.</p>
        <p>Pošto niz raste, uslov važi do nekog mesta, a posle njega nikad više. Takvu granicu nalazi ${concept("partition-point", "<code>partition_point</code>")}, ${concept("binarna-pretraga", "binarnom pretragom")}.</p>`],
      ["Mesto reči u poravnatom redu", `
        <p>Levo od k-te reči u redu stoje slova k prethodnih reči i k praznina. Svaka praznina ima <code>space</code> razmaka, a prvih <code>wider</code> po jedan više. Među k praznina širih ima <code>min(k, wider)</code>, pa je mesto:</p>
        <pre>slova pre nje + k · space + min(k, wider)</pre>
        <p>Formula važi i za poslednji red i za red sa jednom reči: tamo je <code>space = 1</code>, a <code>wider = 0</code>.</p>`],
      ["Zašto se razmaci ne upisuju", `
        <p>Red se napravi odmah pun razmaka, a zatim se preko njega upišu samo slova. Praznine između reči i dopuna na kraju nastaju same, od onoga što nije pregaženo. Zato nema posebnog koraka za dopunu do širine, ni opasnosti da se ona zaboravi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n).</b> Mesta se izračunaju u O(n), a kraj svakog reda u O(log n). Ostatak je upis rezultata, i on preovlađuje.</p>
        <p><b>Memorija, O(n)</b> pored rezultata, za niz mesta.</p>
        <p>Binarna pretraga ovde gleda sve preostale reči, a u red ih stane malo. Za kratke redove je zato običan prolaz od nekoliko koraka jeftiniji od desetak skokova kroz niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("copy-from-slice", "<code>copy_from_slice</code>")} upisuje celu reč odjednom. Dužine levo i desno moraju da budu iste, inače se program prekida. To je dobra zaštita od greške u formuli.</li>
        <li><code>place[start + 1..]</code> je isečak, pa je rezultat pretrage udaljen od njegovog početka. Kad je od <code>start + 1</code> našao p mesta u granici, poslednje od njih je <code>start + p</code>.</li>
        <li><code>String::from_utf8</code> proverava da li su bajtovi ispravan tekst, i preuzima istu memoriju.</li></ul>`],
    ],
  };

  // ---------- 3. deljenje ----------
  const divide = {
    id: "deljenje", tab: "3. Deljenje", name: "Deljenje", file: "divide_spaces", best: true, technique: ["Greedy", "Simulation"], title: "Količnik je širina praznine, ostatak je višak", height: 356,
    time: "O(k · n)", space: "O(k)",
    lead: "Razmaci se ne dele u krug, nego se izračunaju: količnik kaže koliko dobija svaka praznina, a ostatak koliko levih dobija još po jedan. Red se zatim ispiše jednom, sleva nadesno.",
    pro: "Svaki red je jedno zauzimanje memorije i jedan prolaz kroz njegove reči", con: "Na tekstu koji ceo staje u red ili dva malo je sporije od računanja mesta",
    why: [["Zašto je izabrano", "Najbrže za najveće dozvoljene ulaze, a od pomoćnih podataka ima samo jedan red razmaka."], ["Zamka", "Broj praznina može da bude nula, pa taj slučaj mora pre deljenja."]],
    frames(input) {
      const { words, width } = input, f = [], L = layout(input);
      f.push({ full: 0, queue: 0, hl: ["let blank = \" \".repeat(width);"], say: `Pravi se jedan tekst od ${blanks(width)}. Svaka praznina će biti isečak iz njega, pa se razmaci ne dodaju jedan po jedan.` });
      L.forEach((l, r) => {
        packing(f, input, l, r, "while count < rest.len() && letters", () => "letters += rest[count].len();", {
          start: (x) => ({ sizes: ones(x.gaps), pad: 0 }),
          add: (i, used) => i ? `${code(words[i])} staje: ${letters(used - i)} i najmanje ${blanks(i)} je ${used}, a širina je ${width}.` : `${code(words[i])} staje: ima ${letters(used)}, a širina je ${width}. Ispred prve reči razmaka nema, i zato se uz slova dodaje broj reči koje su već u redu.`,
          stop: (x) => `${code(words[x.to])} ne staje: ${x.sum + words[x.to].length} slova i ${blanks(x.to - x.from)} je ${x.sum + words[x.to].length + x.to - x.from}, više od ${width}.`,
        });
        f.push({ full: r, line: { ...l, sizes: ones(l.gaps), pad: 0 }, queue: l.to, info: l.loose ? why(l, width) : `${l.spaces} = ${l.gaps} · ${l.space} + ${l.wider}`, hl: [l.loose ? "let (space, wider) = if rest.is_empty() || gaps == 0 {" : "(spaces / gaps, spaces % gaps)"], say: l.loose ? `${l.last ? `Reči više nema, pa je ovo poslednji red i on se ne širi` : `U redu je jedna reč, pa praznina nema i ne sme da se deli sa nulom`}. Uzima se ${code("space = 1")} i ${code("wider = 0")}.` : `Razmaka ima ${width} − ${l.sum} = ${l.spaces}, a praznina ${l.gaps}. Količnik je ${l.space}, a ostatak ${l.wider}. ${l.wider ? `Prvih ${l.wider} ${plural(l.wider, "praznina dobija", "praznine dobijaju", "praznina dobija")} po ${l.space + 1}, a ostale po ${l.space}.` : `Ostatka nema, pa su sve praznine po ${l.space}.`}` });
        if (!l.loose) f.push({ full: r, line: { ...l, pad: 0 }, queue: l.to, info: l.sizes.length > 6 ? "" : l.sizes.join(" + ") + (l.gaps > 1 ? ` = ${l.spaces}` : ""), hl: ["text.push_str(&blank[..size]);", "text.push_str(word);"], say: r ? `Red se ispisuje sleva nadesno, i desna ivica se sama poravna.` : `Red se ispisuje sleva nadesno: reč, praznina, reč. Uslov ${code("i <= wider")} proširuje praznine pre reči od 1 do ${l.wider}${l.wider ? "" : ", a takvih ovde nema"}. Poslednja reč se završava tačno na ivici.` });
        f.push({ full: r + 1, queue: l.to, hl: ["text.push_str(&blank[text.len()..]);", "lines.push(text);"], say: l.pad ? `Do širine nedostaje još ${blanks(l.pad)}. Dopisuje se ostatak od ${code("blank")}, od mesta do kog je red stigao.` : `Red je već pun, pa je isečak za dopunu prazan.${r ? "" : " Zato ova naredba ne mora da stoji pod uslovom."}` });
      });
      f.push({ full: L.length, queue: words.length, done: true, answer: result(input), hl: ["while !rest.is_empty() {"], say: closing(input) });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Deljenje u krug uvek da isti ishod, a on se zna i unapred. Ako se 14 razmaka deli na 4 praznine, posle tri puna kruga svaka ima 3, i ostanu 2 razmaka. Dobiju ih prve dve:</p>
        <pre>14 / 4 = 3     svaka praznina
14 % 4 = 2     toliko levih dobija još po jedan
4 + 4 + 3 + 3 = 14</pre>`],
      ["Kako se odlučuje da li reč staje", `
        <p><code>letters</code> broji samo slova. Kad je u redu već <code>count</code> reči, nova traži još <code>count</code> razmaka ukupno: po jedan ispred svake osim prve. Uslov je zato <code>letters + nova + count &lt;= width</code>, i važi i za prvu reč, kad je <code>count</code> nula. Posebnog slučaja nema.</p>
        <p>Broj slova je posle toga odmah spreman i za računanje razmaka.</p>`],
      ["Jedan kod za tri vrste redova", `
        <p>Poslednji red i red sa jednom reči razlikuju se samo po brojevima: praznina je 1, a proširenih nema. Ispis je isti za sve. Na kraju se uvek dopuni do širine, a kod poravnatog reda je ta dopuna prazna.</p>
        <p>Redosled uslova je bitan. Deljenje je u grani do koje se stiže samo kad praznina ima, pa deljenja nulom ne može da bude.</p>`],
      ["Zašto je višak levo", `
        <p>Praznina pre i-te reči je i-ta po redu, brojano od jedan. Uslov <code>i &lt;= wider</code> je tačan za prvih <code>wider</code> praznina, i za njih <code>usize::from(true)</code> daje 1. Sa <code>i &lt; wider</code> bi jedan razmak nedostajao, a dopuna bi ga neprimetno stavila na kraj reda: dužina bi bila tačna, a ivica ne bi bila ravna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n).</b> Redova ima najviše n, a svaki ima k znakova. Ceo rezultat mora da se upiše, pa bolje ne može.</p>
        <p><b>Memorija, O(k)</b> pored rezultata: jedan red razmaka iz kog se seku praznine. Za svaki red rezultata memorija se zauzme jednom, jer je dužina poznata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rest.split_at(count)</code> deli ${concept("isecak", "isečak")} na red i ostatak. Reči se nigde ne kopiraju niti se pomeraju indeksi.</li>
        <li><code>&amp;blank[..size]</code> je pogled, a <code>push_str</code> ga prepiše u jednom potezu. Dodavanje znak po znak bi svaki put proveravalo ima li mesta.</li>
        <li>${concept("with-capacity", "<code>String::with_capacity(width)</code>")} odmah uzima konačnu veličinu.</li></ul>`],
    ],
  };

  LC.start({
    number: 68, title: "Text Justification", difficulty: "Teško", url: "https://leetcode.com/problems/text-justification/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Prelom teksta u redove",
      summary: "Složi reči u redove iste širine, sa poravnatom i levom i desnom ivicom.",
      topics: ["Text wrapping", "Strings"],
      techniques: ["Binary search", "Greedy", "Prefix sums", "Simulation"],
      structures: ["String", "Vec"],
      rust: ["copy_from_slice", "enumerate", "Slice", "join and concat", "partition_point", "push and pop", "repeat", "with_capacity"],
    },
    input: {
      fields: [{ id: "words", label: "words", size: 44 }, { id: "width", label: "maxWidth", size: 4 }],
      presets: [
        { label: "Višak levo, i jedna reč u sredini", values: { words: "Ovo je tekst koji treba poravnati obostrano i levo i desno", width: "15" } },
        { label: "LeetCode 1", values: { words: "This is an example of text justification.", width: "16" } },
        { label: "LeetCode 2", values: { words: "What must be acknowledgment shall be", width: "16" } },
        { label: "LeetCode 3, kraći početak", values: { words: "Science is what we understand well enough to explain to", width: "20" } },
        { label: "Reči koje tačno staju", values: { words: "ab cd ef gh ij", width: "5" } },
        { label: "Mnogo kratkih reči", values: { words: "a b c d e f g h ijklmnopqrst", width: "18" } },
        { label: "Samo jedna reč", values: { words: "knjiga", width: "10" } },
      ],
      parse(v) {
        const words = v.words.replace(/[",[\]]+/g, " ").trim().split(/\s+/).filter(Boolean), width = Number(v.width);
        if (!words.length) throw new Error("words: treba bar jedna reč. Razdvoji ih razmakom.");
        if (words.some((w) => !/^[!-~]+$/.test(w))) throw new Error("words: dozvoljena su engleska slova, cifre i znaci.");
        if (words.length > MAX_WORDS) throw new Error(`words: za prikaz sme najviše ${MAX_WORDS} reči.`);
        if (!Number.isInteger(width) || width < 3 || width > MAX_WIDTH) throw new Error(`maxWidth: za prikaz treba od 3 do ${MAX_WIDTH}.`);
        const long = words.find((w) => w.length > Math.min(width, 20));
        if (long) throw new Error(`words: „${long}“ je duže od ${width > 20 ? "20 znakova" : "širine reda"}.`);
        if (layout({ words, width }).length > MAX_LINES) throw new Error(`Za prikaz sme najviše ${MAX_LINES} redova. Povećaj širinu ili skrati tekst.`);
        return { words, width };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), width = 3 + r(MAX_WIDTH - 2), longest = 1 + r(Math.min(width, 20));
        const words = Array.from({ length: 1 + r(MAX_WORDS) }, () => "abcdefghijklmnopqrst".slice(0, 1 + r(longest)));
        while (layout({ words, width }).length > MAX_LINES) words.pop();
        return { words, width };
      },
      // Proverava pravila na samom rezultatu, bez ponavljanja računa.
      valid({ words, width }, lines) {
        let used = 0;
        return lines.every((line, r) => {
          const inside = line.trim().split(/ +/), gaps = (line.trim().match(/ +/g) ?? []).map((g) => g.length), last = r === lines.length - 1;
          const right = line.length === width && line[0] !== " " && inside.every((w, k) => w === words[used + k]);
          used += inside.length;
          if (last || inside.length === 1) return right && gaps.every((g) => g === 1) && (last ? used === words.length : inside[0].length + 1 + words[used].length > width);
          return right && !line.endsWith(" ") && inside.join(" ").length + 1 + words[used].length > width && gaps[0] - gaps.at(-1) <= 1 && gaps.every((g, k) => !k || g <= gaps[k - 1]);
        });
      },
    },
    scenes: [task, circle, places, divide],
    compare: {
      nLabel: "broj reči",
      layouts: [["text", "obične reči, širina 60"], ["letters", "reči od jednog slova, širina 100"], ["narrow", "duge reči, širina 20"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje teče u zasebnom procesu, a svaki poziv dobija drugačije reči. Oslobađanje ulaza se meri, jer je deo rešenja, a oslobađanje rezultata ne. Zadatak dozvoljava do 300 reči; 1.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: deljenje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const a = at("text", 300), b = at("narrow", 300), c = at("letters", 300), names = { space_by_space: "razmak po razmak", word_positions: "mesta reči" }, layouts = { text: "običnim rečima", letters: "rečima od jednog slova", narrow: "uskim redovima" };
        const lost = Object.keys(layouts).flatMap((l) => Object.keys(names).map((k) => { const top = bench[l].filter((r) => r[k] < r.divide_spaces * 0.97).sort((x, y) => x[k] / x.divide_spaces - y[k] / y.divide_spaces)[0]; return top && `na ${layouts[l]} najviše za n = ${top.n}, gde su brža ${names[k]} (${t(top[k])} prema ${t(top.divide_spaces)})`; })).filter(Boolean);
        return `<p>Sva tri rešenja su O(k · n), jer toliko znakova ima i rezultat. Odlučuje koliko se uz to radi. Za 300 običnih reči deljenje traje ${t(a.divide_spaces)}.</p>
        <ul><li><b>Zašto ne razmak po razmak:</b> kopira svaku reč i dodaje razmake jedan po jedan. Za istih 300 reči traje ${t(a.space_by_space)}, ${v(a.space_by_space / a.divide_spaces)} puta duže.</li>
        <li><b>Zašto ne mesta reči:</b> na običnom tekstu od 300 reči je ${Math.abs(a.word_positions / a.divide_spaces - 1) < 0.1 ? "praktično isto" : a.word_positions > a.divide_spaces ? "sporije" : "brže"}, ${t(a.word_positions)}. Kod uskih redova su sporija ${v(b.word_positions / b.divide_spaces)} puta, a kod reči od jednog slova ${v(c.word_positions / c.divide_spaces)} puta. Uz to traže dodatan niz i dve formule.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Reč je o kratkim spiskovima, a razlika je na njima najviše nekoliko stotina nanosekundi.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Šta je zajedničko", `
          <p>Sva tri rešenja biraju iste reči za svaki red, jer zadatak to propisuje. Razlika je u dva pitanja:</p>
          <table><thead><tr><th></th><th>Gde se red završava</th><th>Kolika je praznina</th></tr></thead><tbody>
          <tr><td>razmak po razmak</td><td>dodaj dok staje</td><td>deli u krug</td></tr>
          <tr><td>mesta reči</td><td>binarna pretraga po zbirovima</td><td>formula za mesto reči</td></tr>
          <tr><td>deljenje</td><td>dodaj dok staje</td><td>količnik i ostatak</td></tr></tbody></table>`],
        ["Zašto binarna pretraga ne donosi ništa", `
          <p>Ona je isplativa kad je alternativa dugačak prolaz. U red od sto znakova staje najviše pedeset reči, a obično desetak, i njihove dužine se ionako moraju pročitati pri ispisu. Nema dakle posla koji bi se preskočio. Zbirovi bi vredeli kad bi se isti tekst prelamao mnogo puta, za različite širine, kao pri promeni veličine prozora.</p>`],
        ["Gde zaista odlazi vreme", `
          <p>Svaki red rezultata je nov <code>String</code>, dakle jedno zauzimanje memorije. I ulazne reči se na kraju oslobađaju, svaka posebno. Na uskim redovima je zato i najbrže rešenje sporije nego na širokim, iako je znakova u redu manje: redova ima više.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Pišeš napamet:</b> deljenje. Zapamti količnik, ostatak i tri vrste redova.</li>
          <li><b>Treba da bude očigledno tačno:</b> razmak po razmak. Dobar je i kao provera u testovima.</li>
          <li><b>Slova nisu iste širine,</b> kao u pravoj štampi: formula se menja, jer se razmak tada deli u delovima tačke, i ostatka nema.</li>
          <li><b>Tekst sa našim slovima:</b> <code>len()</code> vraća bajtove, a ž ima dva. Dužine tada broj sa <code>chars().count()</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najlepši raspored umesto propisanog.</b> Ako bi se reči birale tako da praznine u celom pasusu budu što ravnomernije, trebalo bi ${concept("dinamicko-programiranje", "dinamičko programiranje")}. To je drugi zadatak, i dao bi drugačije redove. Opisan je na stranici ${concept("prelamanje-teksta", "Prelamanje teksta")}.</li>
          <li><b>Dva spajanja umesto petlje.</b> Reči levo od granice se spoje širim razmakom, a desno užim. Ista je formula kao kod deljenja, uz nekoliko dodatnih tekstova po redu.</li>
          <li><b>Ceo rezultat u jednom bloku bajtova.</b> Izbeglo bi se zauzimanje za svaki red, ali potpis traži <code>Vec&lt;String></code>, pa bi se na kraju ipak morao iseći na delove.</li></ul>`],
      ],
    },
  });
})();
