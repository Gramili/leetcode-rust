// Excel Sheet Column Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const digit = (c) => ABC.indexOf(c) + 1;
  const value = (t) => [...t].reduce((n, c) => n * 26 + digit(c), 0);
  /** Naziv kolone za broj, nezavisno od scena: služi za proveru odgovora. */
  const titleOf = (n) => { let s = ""; while (n > 0) { n--; s = ABC[n % 26] + s; n = Math.floor(n / 26); } return s; };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  // Mesta zapisa: p = 0 je krajnje desno. Svako mesto ima svoju kolonu, pa slovo koje promeni mesto klizi ulevo.
  const STEP = 104, CW = 92;
  const placeX = (p, total) => W / 2 + (total * STEP) / 2 - (p + 1) * STEP + (STEP - CW) / 2;
  const weights = (total, y, hot = -1) => Array.from({ length: total }, (_, p) => mark.text("w" + p, placeX(p, total) + CW / 2, y, fmt(26 ** p), { anchor: "middle", size: p === hot ? 14 : 12, cls: p === hot ? "strong" : "label" }));
  const letterAt = (i, p, total, y, c, o = {}) => mark.cell("l" + i, placeX(p, total), y, CW, 44, c, { size: 22, ...o });
  const worth = (i, p, total, y, t) => mark.text("v" + i, placeX(p, total) + CW / 2, y, t, { anchor: "middle", size: 12 });

  // ---------- 0. zadatak ----------
  const BLOCKS = [["A … Z", "1–26"], ["AA … AZ", "27–52"], ["BA … BZ", "53–78"], ["…", ""], ["ZA … ZZ", "677–702"], ["AAA …", "703–"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koja je po redu kolona sa ovim nazivom", height: 330,
    lead: "Kolone u tabeli se zovu A, B, ..., Z, pa AA, AB, ..., AZ, pa BA... Za dati naziv treba vratiti redni broj kolone, brojano od 1.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je naziv kolone velikim slovima engleske abecede. Treba vratiti koja je to kolona po redu: A je 1, Z je 26, AA je 27, ZY je 701. Obrnut smer, iz broja u naziv, je <a href="../leetcode_0168_excel_column_title/index.html">zadatak 168</a>.</p>
        <p>Naziv je broj zapisan u ${concept("bijektivni-brojni-sistem", "bijektivnom brojnom sistemu")}: osnova je 26, ali cifre idu od 1 do 26. Nule nema.</p>`],
      ["Odakle slovu ispred vrednost", `
        <p>Kolone se prirodno dele u blokove od po 26, po poslednjem slovu. Prvi blok je A…Z, drugi AA…AZ, treći BA…BZ. Ono što stoji <b>ispred</b> poslednjeg slova je ime bloka, a vredi tačno onoliko koliko je celih blokova preskočeno.</p>
        <p>Pre bloka AA…AZ stoji jedan blok, onaj sa jednim slovom. Zato A ispred vredi 1, a ne 0. Pre bloka BA…BZ stoje dva, pa B vredi 2. Da nije bilo jednoslovnih naziva, A bi mogla da bude nula.</p>`],
      ["Zašto nema nule", `
        <p>Kad bi A vredela 0, nazivi A, AA i AAA bi svi vredeli 0, kao što su 7, 07 i 007 isti broj. U tabeli su to tri različite kolone: 1, 27 i 703. Zapis sa ciframa od 1 do 26 nema taj problem, jer dodato slovo ispred uvek poveća broj.</p>
        <p>Posledica je da Z ume da vredi koliko i A na mestu levo od njega: 26 · 26 = 1 · 676. Zato posle AZZ (1.378) ide BAA (1.379), a ne nešto sa nulom.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od jednog do sedam slova</b>, samo A–Z, pa nema provere neispravnih znakova.</li>
        <li><b>Najveći naziv je <code>FXSHRXW</code></b>, i to je kolona 2.147.483.647, tačno <code>i32::MAX</code>. Odgovor uvek staje u <code>i32</code>, ali za jedan veći više ne bi. Zato je važno kako se do njega dolazi.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>A kao 0.</b> Redni broj slova <code>letter - b'A'</code> ide od nule, pa mu treba dodati jedan. Bez toga je AA isto što i A.</li>
        <li><b>Težina jednog mesta previše.</b> Ko računa zdesna i posle svakog slova množi težinu sa 26, na kraju izračuna i 26<sup>7</sup>, oko 8 milijardi. To ne staje u <code>i32</code>, iako odgovor staje.</li></ul>`],
    ],
    frames({ t }) {
      const n = value(t), f = [], front = t.slice(0, -1), last = t.at(-1), blocks = value(front);
      f.push({ hot: [0], upto: 0, say: `Prvih 26 kolona ima naziv od jednog slova. Tu je sve jasno: A je 1, B je 2, ..., Z je 26.` });
      f.push({ hot: [1], upto: 1, say: `Slova je ponestalo, pa sledeći blok dobija slovo ispred: AA, AB, ..., AZ. To je opet 26 kolona, od 27 do 52.` });
      f.push({ trap: [0, 1, 5], upto: 5, note: "da je A nula: A = 0, AA = 0, AAA = 0", say: `Zamka: čovek pomisli da je A nula, kao prva cifra u drugim sistemima. Tada bi A, AA i AAA vredeli isto, a to su kolone 1, 27 i 703. Zato cifre idu <b>od 1 do 26</b>.` });
      f.push({ before: [0, 1], hot: [2], upto: 5, note: "ispred BA … BZ su 2 cela bloka: 2 · 26 = 52", say: `Koliko vredi slovo ispred? Broji cele blokove koji su već prošli. Pre bloka BA…BZ prošla su dva, A…Z i AA…AZ, pa B ispred vredi 2 bloka, dakle 52 kolone.` });
      if (front) f.push({ split: true, note: `${fmt(blocks)} · 26 + ${digit(last)} = ${fmt(n)}`, say: `Isto važi za svaki naziv. U ${code(t)} je ispred poslednjeg slova ${code(front)}, kolona broj ${fmt(blocks)}, i toliko je celih blokova od po 26 prošlo pre ovog. Slovo ${last} je na mestu ${digit(last)} u svom bloku.` });
      const z = front.indexOf("Z");
      f.push({ places: true, answer: n, say: front
        ? `I ${code(front)} se razlaže na isti način, pa na kraju svako slovo vredi svoju cifru puta stepen broja 26. Zbir je ${fmt(n)}.${z >= 0 ? ` Ovo Z vredi ${fmt(26 ** (t.length - z))}, koliko bi vredelo A na mestu levo od njega: Z nije nula, nego pun blok.` : ""}`
        : `Naziv ${code(t)} ima samo jedno slovo, pa je u prvom bloku i ispred njega nema celih blokova. Odgovor je ${n}.` });
      return f;
    },
    draw(f, { t }) {
      const m = [];
      if (f.places) {
        const L = t.length;
        m.push(label("a", 24, 34, "cifra puta težina mesta"), ...weights(L, 78));
        [...t].forEach((c, i) => { const p = L - 1 - i; m.push(letterAt(i, p, L, 92, c, { state: "found" }), mark.text("d" + i, placeX(p, L) + CW / 2, 158, `${digit(c)} ·`, { anchor: "middle", size: 14, cls: "label" }), worth(i, p, L, 182, `= ${fmt(digit(c) * 26 ** p)}`)); });
        m.push(center("n", 244, `kolona ${fmt(value(t))}`, 22));
        return m;
      }
      if (f.split) {
        const front = t.slice(0, -1), fw = Math.max(150, front.length * 20 + 40);
        m.push(label("a", 24, 34, "naziv = ime bloka + mesto u bloku"),
          mark.cell("front", W / 2 - fw - 30, 92, fw, 52, front, { size: 24, sub: `blokova ispred: ${fmt(value(front))}`, state: "seen" }),
          mark.cell("last", W / 2 + 60, 92, 120, 52, t.at(-1), { size: 24, sub: `mesto u bloku: ${digit(t.at(-1))}`, state: "active" }),
          center("note", 244, f.note));
        return m;
      }
      m.push(label("a", 24, 34, "blokovi od po 26 kolona"));
      BLOCKS.forEach(([name, range], i) => {
        const state = f.trap?.includes(i) ? "compare" : f.hot?.includes(i) ? "active" : f.before?.includes(i) ? "seen" : i > f.upto ? "ghost" : "idle";
        m.push(mark.cell("b" + i, 24 + i * 120, 92, 112, 52, i > f.upto ? "" : name, { size: 15, sub: i > f.upto ? "" : range, state }));
      });
      if (f.note) m.push(center("note", 244, f.note));
      return m;
    },
  };

  // ---------- 1. Horner ----------
  const horner = {
    id: "horner", tab: "1. Sleva nadesno", name: "Sleva, puta 26", file: "horner", best: true, technique: ["Digit by digit"], title: "Dosadašnji broj puta 26, pa plus novo slovo", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Naziv se čita sleva. Posle svakog slova je <code>n</code> tačan redni broj onoga što je dotle pročitano. Novo slovo sve ranije pomera za jedno mesto ulevo, a to je množenje sa 26.",
    pro: "Jedna promenljiva, bez težina; međurezultat nikad nije veći od odgovora, pa je dovoljan i32", con: "Doprinos pojedinačnog slova se nigde ne vidi, samo zbir",
    why: [["Zašto je izabrano", "Ista složenost kao sabiranje po težinama, za duže nazive nešto brže, i bez brige o prelivanju."], ["Zamka", "Cifra je redni broj slova <b>plus jedan</b>."]],
    article: [
      ["Ideja", `
        <p>Kad pored naziva <code>AZ</code> stane još jedno slovo, dobija se <code>AZB</code>. Pre bloka AZA…AZZ prošlo je onoliko celih blokova koliki je redni broj kolone AZ, dakle 52. Zato je AZB = 52 · 26 + 2. Da bi se dodalo slovo, ne treba znati od čega je sastavljeno ono ispred, nego samo koliko vredi.</p>
        <p>Tako se i obično čita broj cifru po cifru: 9, pa 94, pa 942. Svaki korak je „puta osnova, plus cifra“. Postupak je poznat i kao Hornerova šema.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: <b><code>n</code> je redni broj kolone čiji je naziv dosad pročitani deo.</b> Pre prvog slova nije pročitano ništa, i <code>n</code> je 0. Ako važi za deo p, onda je broj za p sa dodatim slovom c jednak 26 · p + c, po istom računu sa blokovima kao u prvom tabu. Posle poslednjeg slova je pročitan ceo naziv, pa je <code>n</code> odgovor.</p>
        <p>Kad se zagrade otvore, dobija se isti zbir kao kod težina: ((A) · 26 + Z) · 26 + B = A · 676 + Z · 26 + B.</p>`],
      ["Zašto ne može da se prelije", `
        <p>Odgovor je najviše <code>i32::MAX</code>, ali to samo za sebe ne znači da su i međurezultati mali. Ovde jesu: svaki međurezultat je redni broj kraćeg naziva, a kraći početak nikad nije veći od celog naziva. I proizvod <code>n * 26</code> je manji od zbira kome se tek dodaje cifra.</p>
        <p>Za <code>FXSHRXW</code> je pretposlednji međurezultat 82.595.524. Puta 26 je 2.147.483.624, i još 23 za slovo W daje tačno 2.147.483.647.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n broj slova: po jedno množenje i dva sabiranja za svako, a slova je najviše sedam. <b>Memorija, O(1):</b> jedan broj.</p>
        <p>U odnosu na sam broj kolone to je logaritamski: dve milijarde kolona stanu u sedam slova.</p>`],
      ["Zamke", `
        <ul><li><b>Plus jedan.</b> <code>letter - b'A'</code> je od 0 do 25, a cifra je od 1 do 26. Bez <code>+ 1</code> bi ZY dalo 674 umesto 701.</li>
        <li><b>Redosled.</b> Prvo množenje, pa sabiranje. <code>(n + digit) * 26</code> bi i poslednje slovo pomerilo za mesto ulevo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>bytes()</code> daje bajtove teksta. Slova A–Z su po jedan bajt, pa je to isto što i slovo, a bez prevođenja iz UTF-8 koje radi <code>chars()</code>.</li>
        <li><code>b'A'</code> je bajt 65, tipa <code>u8</code>. Razlika je takođe <code>u8</code>, a <code>i32::from</code> je proširuje bez gubitka, za razliku od <code>as</code>, koje bi ćutke prihvatilo i suprotan smer.</li>
        <li>Isto u jednom redu: <code>column_title.bytes().${concept("fold", "fold")}(0, |n, b| n * 26 + i32::from(b - b'A') + 1)</code>.</li></ul>`],
    ],
    frames({ t }) {
      const L = t.length, f = [];
      let n = 0;
      f.push({ read: 0, n, hl: ["let mut n = 0;"], say: `Još ništa nije pročitano, pa je n nula. Donji red pokazuje mesta zapisa i njihove težine; slova će ulaziti zdesna.` });
      [...t].forEach((c, i) => {
        const d = digit(c), was = n;
        if (i) f.push({ read: i, n: was * 26, shift: true, eq: `${fmt(was)} · 26 = ${fmt(was * 26)}`, hl: ["n = n * 26 + digit;"], say: i === 1
          ? `Pre nego što ${c} uđe, dosadašnje se pomera za jedno mesto ulevo. Mesto levo je 26 puta teže, pa je to množenje sa 26: ${fmt(was)} postaje ${fmt(was * 26)}. Toliko kolona ima pre bloka ${t.slice(0, i)}A…${t.slice(0, i)}Z.`
          : `Opet pomeranje ulevo: sva dosadašnja slova zajedno, odjednom, vrede 26 puta više. ${fmt(was)} · 26 = ${fmt(was * 26)}.` });
        n = was * 26 + d;
        f.push({ read: i + 1, n, fresh: i, eq: i ? `${fmt(was * 26)} + ${d} = ${fmt(n)}` : `0 · 26 + ${d} = ${d}`, hl: ["let digit = i32::from(letter - b'A') + 1;", "n = n * 26 + digit;"], say: i === 0
          ? `Prvo slovo je ${c}. ${d > 1 ? `Od A je udaljeno ${d - 1}, a cifra je za jedan veća, ${d}, jer nule nema.` : "Razlika od A je 0, a cifra je za jedan veća, 1, jer nule nema."} Množenje nule sa 26 ništa ne menja.`
          : `Na prazno mesto ulazi ${c}, cifra ${d}. Sada je n = ${fmt(n)}, i to je baš redni broj kolone ${code(t.slice(0, i + 1))}.${c === "Z" && i < L - 1 ? " Z je puna cifra 26, bez ikakvog prenosa ulevo." : ""}` });
      });
      f.push({ read: L, n, done: true, answer: n, eq: `${t} = ${fmt(n)}`, hl: ["pub fn title_to_number"], say: `Nema više slova. Odgovor je ${fmt(n)}${L > 1 ? `, posle ${L} množenja i bez ijedne težine u promenljivoj. Svaki međurezultat je bio manji od odgovora, pa je <code>i32</code> dovoljan.` : "."}` });
      return f;
    },
    draw(f, { t }) {
      const L = t.length, m = [label("a", 24, 34, "naziv"), label("n", W - 24, 34, `n = ${fmt(f.n)}`, { anchor: "end", size: 16 })];
      [...t].forEach((c, i) => m.push(mark.cell("s" + i, W / 2 - (L * 46) / 2 + i * 46, 14, 40, 36, c, { size: 18, state: i === f.fresh ? "active" : i < f.read ? "dim" : "idle" })));
      m.push(label("b", 24, 92, "težina mesta"), ...weights(L, 112, f.shift || f.fresh != null ? 0 : -1));
      const off = f.shift ? 1 : 0;
      for (let p = 0; p < L; p++) if (p < off || p >= f.read + off) m.push(mark.cell("slot" + p, placeX(p, L), 126, CW, 44, "", { state: "ghost" }));
      for (let i = 0; i < f.read; i++) {
        const p = f.read - 1 - i + off;
        m.push(letterAt(i, p, L, 126, t[i], { state: f.done ? "found" : f.shift ? "compare" : i === f.fresh ? "active" : "seen" }), worth(i, p, L, 190, fmt(digit(t[i]) * 26 ** p)));
      }
      if (f.eq) m.push(center("eq", 250, f.eq, 20));
      if (f.shift) m.push(label("sh", W / 2, 286, "sve ide jedno mesto ulevo, desno ostaje prazno", { anchor: "middle" }));
      return m;
    },
  };

  // ---------- 2. težine ----------
  const places = {
    id: "tezine", tab: "2. Težine mesta", name: "Zbir po težinama", file: "place_weights", title: "Svako slovo puta težina svog mesta, zdesna", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Poslednje slovo je na mestu težine 1, pretposlednje na mestu 26, pa 676... Doprinosi se sabiraju zdesna, a težina se posle svakog slova množi sa 26.",
    pro: "Direktno prati definiciju; doprinos svakog slova se vidi", con: "Druga promenljiva, i težina koja na kraju prelazi i32 iako je niko ne koristi",
    why: [["Prednost", "Najlakše se proveri rukom: po jedan sabirak za svako slovo."], ["Mana", "Posle poslednjeg slova izračuna se još jedna težina. Za sedam slova je to 26<sup>7</sup>, pa težina mora da bude <code>i64</code>."]],
    article: [
      ["Ideja", `
        <p>Definicija pozicionog zapisa, prepisana u kod: vrednost je zbir proizvoda cifre i težine mesta. Težine su stepeni broja 26, i lako se dobijaju redom ako se krene sa kraja: 1, 26, 676, 17.576...</p>`],
      ["Zašto zdesna", `
        <p>Težina slova zavisi od toga koliko slova stoji <b>desno</b> od njega. Sa desne strane se to zna odmah: prvo slovo koje se uzme ima težinu 1. Sleva bi prvo trebalo izračunati 26 na (dužina − 1), pa deliti, što je više posla za isti rezultat.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga je <code>weight</code> težina mesta na kome je slovo koje sledi, a <code>sum</code> vrednost svih slova desno od njega. Krug doda doprinos tog slova i pomeri težinu za jedno mesto. Kad slova ponestane, u zbiru su sva.</p>`],
      ["Zamka sa poslednjim množenjem", `
        <p>Petlja posle svakog slova, pa i posle poslednjeg, pomnoži težinu sa 26. Za naziv od sedam slova to je 26<sup>7</sup> = 8.031.810.176, skoro četiri puta više od najvećeg <code>i32</code>. Tu vrednost niko ne koristi, ali računa se.</p>
        <p>Sa <code>i32</code> bi razvojna verzija programa stala sa porukom <i>attempt to multiply with overflow</i>, i to samo na nazivima od sedam slova. U <code>--release</code> bi prošlo ćutke, i odgovor bi slučajno bio tačan. Zato je težina ovde <code>i64</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> dva množenja i dva sabiranja po slovu, jedno množenje više nego kod prvog rešenja. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>bytes().${concept("rev", "rev()")}</code> ide od poslednjeg bajta. To je moguće jer iterator po bajtovima zna oba kraja; ništa se ne kopira.</li>
        <li><code>sum as i32</code> je bezbedno samo zato što zadatak to garantuje. Za nepoznat ulaz bi <code>i32::try_from(sum)</code> vratio grešku umesto pogrešnog broja.</li>
        <li>Može i bez promenljive za težinu, sa <code>enumerate()</code> i <code>26_i32.pow(i)</code>. Tada se prevelika težina uopšte ne računa, ali se stepen svaki put računa iz početka.</li></ul>`],
    ],
    frames({ t }) {
      const L = t.length, f = [];
      let sum = 0;
      f.push({ p: 0, left: L, sum, hl: ["let mut weight = 1_i64;"], say: `Kreće se od poslednjeg slova, jer je njegovo mesto težine 1 bez obzira na dužinu naziva.` });
      for (let p = 0; p < L; p++) {
        const c = t[L - 1 - p], d = digit(c), w = 26 ** p, was = sum;
        sum += d * w;
        f.push({ p, left: L - 1 - p, sum, on: p, eq: `${d} · ${fmt(w)} = ${fmt(d * w)}`, eq2: `sum = ${fmt(was)} + ${fmt(d * w)} = ${fmt(sum)}`, hl: ["sum += digit * weight;"], say: `Slovo ${c} je cifra ${d} na mestu težine ${fmt(w)}, pa doprinosi ${fmt(d * w)}.${c === "Z" && p < L - 1 ? ` Isto toliko bi doprinelo A na mestu levo: pun blok na ovom mestu je jednak jedinici na sledećem.` : p === 0 ? " Zbir je za sada samo to slovo." : ` Zbir je sada vrednost poslednjih ${p + 1} slova naziva.`}` });
        const next = w * 26, spare = p === L - 1;
        f.push({ p: p + 1, left: L - 1 - p, sum, grow: true, spare, big: next > 2147483647, eq: `weight = ${fmt(w)} · 26 = ${fmt(next)}`, hl: ["weight *= 26;"], say: spare
          ? `Težina se pomnoži i posle poslednjeg slova, iako slova za to mesto nema. ${next > 2147483647 ? `${fmt(next)} je više od 2.147.483.647: sa <code>i32</code> bi se program ovde prekinuo, a odgovor staje bez problema.` : `Za ovaj naziv to je bezazleno, ali za sedam slova bi bilo 8.031.810.176, što ne staje u <code>i32</code>. Probaj primer „Najveći ulaz“.`}`
          : `Sledeće slovo ulevo je na 26 puta težem mestu: ${fmt(next)}.` });
      }
      f.push({ p: -1, left: 0, sum, done: true, answer: sum, eq: `${[...t].map((c, i) => fmt(digit(c) * 26 ** (L - 1 - i))).join(" + ")}`, eq2: `${t} = ${fmt(sum)}`, hl: ["sum as i32"], say: `Zbir svih doprinosa je ${fmt(sum)}, isti broj kao kod prvog rešenja. Razlika je samo u tome gde stoje zagrade.` });
      return f;
    },
    draw(f, { t }) {
      const L = t.length, m = [label("a", 24, 34, `sum = ${fmt(f.sum)}`, { size: 16 }), label("b", 24, 72, "težina mesta"), ...weights(L, 96, f.p)];
      [...t].forEach((c, i) => {
        const p = L - 1 - i, used = i >= f.left;
        m.push(letterAt(i, p, L, 110, c, { state: f.done ? "found" : p === f.on ? "active" : used ? "seen" : p === f.p ? "compare" : "idle" }));
        if (used) m.push(worth(i, p, L, 174, fmt(digit(c) * 26 ** p)));
      });
      if (f.eq) m.push(center("eq", 232, f.eq, f.done && L > 4 ? 13 : 18));
      if (f.eq2) m.push(center("eq2", 268, f.eq2, 18));
      if (f.spare) m.push(label("sp", W / 2, 268, f.big ? "ne staje u i32" : "ova težina se ne koristi", { anchor: "middle", size: 15 }));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 171, title: "Excel Sheet Column Number", difficulty: "Lako", url: "https://leetcode.com/problems/excel-sheet-column-number/",
    meta: {
      date: "2026-12-19",
      card: "samo vežba: jedan red koda (puta 26, plus slovo), bez izbora metode; biblioteke za tabele to već imaju",
      summary: "Redni broj kolone u tabeli za dati naziv (A, Z, AA, ...).",
      topics: ["Bijective numeration", "Math", "Strings"],
      techniques: ["Digit by digit"],
      structures: ["String"],
      rust: ["i64::from", "rev"],
    },
    input: {
      fields: [{ id: "t", label: "columnTitle", size: 12 }],
      presets: [
        { label: "Z u sredini", values: { t: "AZB" } },
        { label: "LeetCode 1", values: { t: "A" } },
        { label: "LeetCode 2", values: { t: "AB" } },
        { label: "LeetCode 3", values: { t: "ZY" } },
        { label: "Odmah posle AZZ", values: { t: "BAA" } },
        { label: "Najveći ulaz", values: { t: "FXSHRXW" } },
      ],
      parse(v) {
        const t = v.t.trim().toUpperCase();
        if (!/^[A-Z]{1,7}$/.test(t)) throw new Error("columnTitle: od 1 do 7 slova A–Z.");
        if (value(t) > 2147483647) throw new Error("columnTitle: najveći dozvoljen naziv je FXSHRXW.");
        return { t };
      },
      random(rnd) {
        const r = rnd(), n = r < 0.2 ? 1 + Math.floor(rnd() * 26) : r < 0.6 ? 1 + Math.floor(rnd() * 20000) : 1 + Math.floor(rnd() * 2147483647);
        return { t: titleOf(n) };
      },
      valid: ({ t }, ans) => Number.isInteger(ans) && ans > 0 && titleOf(ans) === t,
    },
    scenes: [task, horner, places],
    compare: {
      nLabel: "broj slova u nazivu",
      race: [1, 4, 7],
      layouts: [["random", "slučajna slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi naziv. Oslobađanje ulaznog teksta se ne meri, jer je duže od samog računa.",
      verdictTitle: "Izabrano: sleva, puta 26",
      verdict(bench, num) {
        const rows = bench.random, ns = (v) => `${num(Math.round(v * 10) / 10)} ns`, big = rows.at(-1);
        const pct = (r) => Math.round((r.place_weights / r.horner - 1) * 100);
        const lost = rows.filter((r) => pct(r) < 0).map((r) => `za ${r.n} ${r.n === 1 ? "slovo" : "slova"} ${ns(r.horner)} prema ${ns(r.place_weights)}`);
        const most = rows.reduce((a, b) => (pct(a) >= pct(b) ? a : b));
        return `<p>Oba rešenja prolaze kroz naziv jednom i oba su O(n), pa odlučuju sitnice: jedna promenljiva umesto dve, i sigurnost da nijedan međurezultat ne prelazi odgovor. Za najduži naziv ${ns(big.horner)}, prema ${ns(big.place_weights)} kod zbira po težinama.</p>
        <ul><li><b>Zašto ne težine:</b> jedno množenje više po slovu, i težina koja za sedam slova ne staje u <code>i32</code>. Najveća izmerena razlika je ${pct(most)} %, za ${most.n} ${most.n === 1 ? "slovo" : most.n < 5 ? "slova" : "slova"}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. To su desetinke nanosekunde.` : "nigde u ovom merenju."}</li></ul>`;
      },
      article: [
        ["Ista suma, drugačije zagrade", `
          <p>Oba rešenja računaju isto: a · 26² + b · 26 + c. Kad se 26 izvuče ispred zagrade, dobije se (a · 26 + b) · 26 + c, a to je tačno redosled kojim radi prvo rešenje. Stepeni se tada ne računaju posebno, jer svako slovo svoja množenja dobije usput, dok nova slova dolaze iza njega.</p>
          <table><thead><tr><th>rešenje</th><th>smer</th><th>množenja za 7 slova</th><th>najveći međurezultat</th></tr></thead><tbody>
          <tr><td>sleva, puta 26</td><td>sleva</td><td>7</td><td>sam odgovor</td></tr>
          <tr><td>zbir po težinama</td><td>zdesna</td><td>14</td><td>26<sup>7</sup> = 8.031.810.176</td></tr></tbody></table>`],
        ["Kada su težine ipak bolje", `
          <p>Kad cifre ne stižu redom, ili kad se menja jedno slovo u već izračunatom nazivu. Tada je dovoljno dodati razliku cifara puta težina tog mesta, a ostatak broja se ne dira. Na tome počiva i ${concept("kotrljajuci-hes", "kotrljajući heš")}, koji jednim oduzimanjem izbaci najstarije slovo prozora.</p>`],
        ["Koliko je pouzdana izmerena razlika", `
          <p>Ceo poziv traje oko deset nanosekundi, a u to ulazi i čitanje teksta iz memorije. Razlike od nekoliko procenata zavise od prevodioca i procesora, i ne bi trebalo da odluče u stvarnom programu. Zaključak bi bio isti i da su brojke jednake, jer je kod sa jednom promenljivom lakši za proveru.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija.</b> <code>f(naziv) = f(naziv bez poslednjeg slova) · 26 + cifra</code>. To je doslovno prvo rešenje, sa pozivima umesto petlje, i sa dubinom steka jednakom dužini naziva.</li>
          <li><b>Prvo dužina, pa mesto u grupi.</b> Svih naziva kraćih od tri slova ima 26 + 676 = 702, a AZB je među troslovnima na mestu 651, ako je A nula. Zbir 702 + 651 + 1 je opet 1.354. Kod <a href="../leetcode_0168_excel_column_title/index.html#duzina">obrnutog zadatka</a> je to zasebno rešenje, jer tamo dužina nije poznata. Ovde je dužina naziva data, pa se svodi na izdvojeno sabiranje svih onih „plus jedan“.</li>
          <li><b>Nabrajanje kolona od A do traženog naziva.</b> Tačno je, ali za najveći ulaz traži dve milijarde koraka umesto sedam.</li></ul>`],
      ],
    },
  });
})();
