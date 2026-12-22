// Transpose File: kadrovi i crtanje. Motor je u shared/lc.js, skripte proverava scripts/dev/shell_check.mjs.
(() => {
  const { mark, esc } = LC;
  const FILE = "file.txt";
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const val = (v) => `<b>${esc(v)}</b>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsN = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const colsN = (n) => `${n} ${noun(n, "kolona", "kolone", "kolona")}`;
  const fieldsN = (n) => `${n} ${noun(n, "polje", "polja", "polja")}`;
  /** Prvi put duže objašnjenje, posle kraće. */
  const teller = () => { const told = {}; return (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; }; };

  // ---------- račun ----------
  const size = ({ rows }) => ({ m: rows.length, n: rows[0]?.length ?? 0 });
  const columnOf = ({ rows }, c) => rows.map((r) => r[c]);
  const turned = (input) => Array.from({ length: size(input).n }, (_, c) => columnOf(input, c));
  const outRows = (input) => turned(input).map((r) => r.join(" "));

  // ---------- raspored ----------
  const T = 34, CW = 50, RH = 24, rowY = (i) => T + 12 + i * RH;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  /** Tabela polja: look(r, c) daje stanje; undefined je još nepoznato polje. */
  const grid = (key, x, title, rows, look = () => "idle") => [label(`${key}t`, x, T, title),
    ...rows.flatMap((row, r) => row.map((v, c) => mark.cell(`${key}${r}_${c}`, x + c * CW, rowY(r), CW - 4, RH - 4, v ?? "", { size: 13, state: v === undefined ? "ghost" : look(r, c) })))];
  /** Niz polja u jednom redu, sa rednim brojem ispod svakog. */
  const strip = (key, y, title, items, look = () => "idle") => [label(`${key}t`, 10, y - 10, title),
    ...items.map((it, i) => mark.cell(`${key}${i}`, 10 + i * 46, y, 42, 22, it?.v ?? "", { size: 13, sub: it?.k == null ? "" : String(it.k), state: it ? look(i) : "ghost" }))];
  /** Redovi teksta, sleva poravnati kutijom širine w. */
  const column = (key, x, w, title, rows, look = () => "idle", step = RH) => [label(`${key}t`, x, T, title),
    ...rows.map((v, i) => mark.cell(`${key}${i}`, x, T + 12 + i * step, w, step - 4, v, { size: 13, state: look(i) }))];
  const EMPTY = [
    { blank: true, say: "Fajl je prazan: nema redova, pa ni kolona." },
    { blank: true, out: true, answer: [], say: "Izlaz je takođe prazan. Nijedna skripta ne sme ovde da ispiše ni prazan red." },
  ];
  const drawEmpty = (f) => [label("ft", 10, T, "file.txt: 0 redova"), ...(f.out ? [label("none", 300, T, "izlaz: 0 redova")] : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prvi red izlaza čeka poslednji red ulaza", height: 330,
    lead: "U fajlu je tabela: redovi teksta, a u svakom polja razdvojena razmakom. Treba je <b>okrenuti</b>, tako da prva kolona postane prvi red, druga kolona drugi red, i tako redom.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Fajl ${code(FILE)} ima m redova, i svaki ima isti broj polja, n. Između polja je tačno jedan razmak. Izlaz ima n redova po m polja: u redu c su, redom odozgo nadole, polja iz kolone c.</p>
        <p>To je ${concept("transponovanje", "transponovanje matrice")}, samo što tabela nije u memoriji nego u tekstu, a alat je shell.</p>`],
      ["Ključno zapažanje", `
        <p>Tekst se čita red po red, a izlaz ide kolonu po kolonu. Već prvi red izlaza sadrži polje iz <i>poslednjeg</i> reda ulaza. Zato nijedno rešenje ne može da čita red i odmah ispisuje gotov red. Ima samo tri izlaza iz toga:</p>
        <ul><li>zapamtiti celu tabelu, pa ispisivati;</li>
        <li>ne pamtiti ništa, nego fajl čitati iznova za svaku kolonu;</li>
        <li>svakom polju dopisati gde pripada, i uređivanje prepustiti komandi ${code("sort")}.</li></ul>`],
      ["Gde je kolona u nizu polja", `
        <p>Kad se sva polja napišu jedno za drugim, redom kojim se čitaju, kolona nije rasuta bilo kako. Njena polja stoje na jednakom razmaku, i taj razmak je dužina reda n. U početnom primeru je prva kolona na mestima 1, 4, 7 i 10. Odatle se ceo izlaz dobija računom, bez ikakvog traženja.</p>`],
      ["Oblik izlaza", `
        <p>Razmak treba da stoji <i>između</i> polja, ne ispred prvog i ne iza poslednjeg. Ta sitnica je najčešći razlog da inače tačna skripta ispiše red koji se od traženog razlikuje za jedan nevidljiv znak.</p>`],
      ["Kako se ovde proverava", `
        <p>Skripte se zaista pokreću (bash, GNU alati i mawk) nad primerima sa stranice i nad slučajnim tabelama, a izlaz se poredi sa animacijom, znak po znak. Isti ulazi su jednom pušteni i sa alatima iz BusyBox-a, i sa dash-om umesto bash-a. Sa gawk-om i na macOS-u nije provereno. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa.</p>`],
    ],
    frames(input) {
      const { m, n } = size(input), all = input.rows.flat();
      if (!m) return EMPTY;
      const places = Array.from({ length: m }, (_, r) => r * n + 1);
      return [
        { step: 0, say: `Ulaz ima ${rowsN(m)} i ${colsN(n)}. Izlaz treba da ima ${rowsN(n)} i ${colsN(m)}.` },
        { step: 1, say: `Prvi red izlaza je prva kolona: ${list(columnOf(input, 0).map(val))}. ${m > 1 ? `Poslednje od tih polja je u ${m}. redu fajla. Dok se on ne pročita, ni prvi red izlaza nije gotov.` : "Red je samo jedan, pa se ovde ne čeka ništa, ali skripta to ne zna unapred."}` },
        { step: 2, say: `Fajl se čita sleva nadesno, red po red. Tako sva polja čine jedan niz od ${all.length}, i svako ima svoj redni broj.` },
        { step: 3, say: m > 1 ? `U tom nizu je prva kolona na mestima ${list(places)}. Razmak je uvek ${n}, jer je toliko polja u redu. Druge kolone samo počinju jedno mesto kasnije.` : `Sa jednim redom svaka kolona ima samo jedno polje. Da ima još redova, sledeće polje iste kolone bilo bi ${n} ${noun(n, "mesto", "mesta", "mesta")} dalje.` },
        { step: 4, answer: outRows(input), say: `Okretanje je zato samo drugi redosled istih polja: ${n > 1 ? `prvo svako ${n}. počev od prvog, pa počev od drugog, i tako redom` : "kolona je jedna, pa redosled ostaje isti i sve staje u jedan red"}.` },
      ];
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const { m, n } = size(input), all = input.rows.flat().map((v, i) => ({ v, k: i + 1 }));
      const marks = grid("t", 10, FILE, input.rows, (_, c) => (f.step === 0 ? "idle" : c === 0 && f.step !== 4 ? "active" : f.step === 4 ? "seen" : "dim"));
      const res = turned(input);
      marks.push(...grid("o", 400, "izlaz", f.step === 0 ? res.map((r) => r.map(() => undefined)) : res.map((r, i) => r.map((v) => (f.step === 4 || i === 0 ? v : undefined))), (r, c) => (f.step < 4 && c === m - 1 ? "compare" : "found")));
      if (f.step >= 2) marks.push(...strip("s", 200, "polja redom čitanja", all, (i) => (f.step === 2 ? "idle" : f.step === 3 ? (i % n === 0 ? "active" : "dim") : "seen")));
      if (f.step === 4) marks.push(...strip("z", 278, "ista polja redom ispisivanja (ispod je mesto u čitanju)", Array.from({ length: n }, (_, c) => all.filter((_, i) => i % n === c)).flat(), (i) => (Math.floor(i / m) % 2 ? "active" : "found")));
      return marks;
    },
  };

  // ---------- 1. awk, jedan niz ----------
  const flat = {
    id: "niz", tab: "1. awk i jedan niz", name: "awk i jedan niz", file: "flat_table", best: true, technique: ["awk", "Matrix transpose"],
    title: "Zapamti sva polja, pa skači za dužinu reda", height: 330, time: "O(m · n)", space: "O(m · n)",
    lead: "awk u jednom čitanju prepiše sva polja u niz. Posle poslednjeg reda svaka kolona se iz njega čita korakom <code>NF</code>.",
    pro: "Jedno čitanje fajla, jedan proces, i svako polje se dotakne tačno dvaput", con: "Cela tabela mora da stane u memoriju",
    why: [["Prednost", "Vreme zavisi samo od broja polja, a ne od toga da li je tabela široka ili visoka."], ["Mana", "Milion polja od šest cifara zauzme oko 80 MB, iako je fajl velik samo 7 MB."]],
    article: [
      ["Ideja", `
        <p>${concept("awk", "awk")} program u prvim zagradama izvrši za svaki red. Tu se polja samo dopisuju na kraj niza: ${code("cell[++n] = $c")}. Deo ${code("END")} se izvrši jednom, kad redova više nema, i tek on ispisuje.</p>
        <p>Kolona ${code("c")} počinje na mestu ${code("c")}, a sledeće polje iste kolone je za jedan ceo red dalje, dakle za ${code("NF")} mesta.</p>`],
      ["Zašto je tačno", `
        <p>Polje iz reda r i kolone c pročita se posle r − 1 punih redova i još c − 1 polja, pa je na mestu (r − 1) · NF + c. Petlja za zadato c obilazi c, c + NF, c + 2 · NF..., a to su baš mesta za r = 1, 2, 3... Svako polje se tako ispiše jednom, i to pravim redom.</p>
        <p>Dokaz se oslanja na to da svi redovi imaju isti broj polja. Zadatak to obećava. Kad ne bi bilo tako, jedno polje manje bi pomerilo sva polja iza sebe.</p>`],
      ["Razmak ide između", `
        <p>${code('printf " %s"')} pred svako polje stavi razmak, pa i pred prvo: svaki red izlaza tada počinje razmakom. U terminalu se to jedva vidi, a poređenje sa traženim izlazom ne uspeva. Zato se razmak ispisuje <i>iza</i> polja, a iza poslednjeg se umesto njega ispiše novi red. Poslednje je ono posle koga bi skok izašao iz niza.</p>`],
      ["Zašto ne for (k in cell)", `
        <p>Ta petlja obiđe sve ključeve, ali ne rastućim redom, jer awk niz nije poređan nego je ${concept("hashmap", "mapa")}. Za 12 polja početnog primera mawk daje redosled 3, 10, 8, 6, 5, 2..., a BusyBox 10, 11, 12, 1, 2... Kad redosled nešto znači, petlja mora da ide po brojevima.</p>`],
      ["Složenost", `
        <p>Svako polje se jednom upiše i jednom ispiše: O(m · n) vremena. U memoriji su sva polja, O(m · n). Cena po polju je mnogo veća od samog teksta, jer svaki element niza nosi i ključ, i vrednost kao string i kao broj, i prostor u tabeli. U probi je milion polja od po šest cifara zauzeo 82 MB.</p>`],
      ["Zamke", `
        <ul><li><b>${code("NF")} u delu ${code("END")}</b> je vrednost iz poslednjeg pročitanog reda. POSIX to propisuje, i mawk i BusyBox se tako ponašaju. Ali ako je na kraju fajla prazan red, ${code("NF")} je 0 i ne ispiše se ništa.</li>
        <li><b>${code("cell[r, c]")}</b> liči na tabelu, ali awk od dva broja napravi jedan tekstualni ključ. Tačno je i čitljivije, a u mawk-u je u probi bilo oko dvaput sporije.</li></ul>`],
    ],
    frames(input) {
      const { m, n } = size(input), L = { put: "cell[++n] = $c", loop: "for (i = c; i <= n; i += NF)", out: "printf " }, tell = teller();
      if (!m) return EMPTY.map((f, i) => ({ ...f, hl: [i ? L.loop : L.put] }));
      const f = [{ read: 0, done: [], hl: ["awk '"], say: `Niz ${code("cell")} je prazan. awk će prvi deo programa izvršiti za svaki red, a ${code("END")} tek kad redova više nema.` }];
      input.rows.forEach((r, i) => f.push({ read: i + 1, fresh: i, done: [], hl: [L.put], say: tell("read", `Red 1 ima ${code("NF")} = ${n}. Njegova polja se redom dopisuju na kraj niza. Još ništa ne može da se ispiše.`, i === m - 1 ? `Red ${i + 1}, poslednji. Sada je cela tabela u memoriji: ${m} · ${n} = ${fieldsN(m * n)}.` : `Red ${i + 1}: još ${fieldsN(n)} na kraj.`) }));
      for (let c = 0; c < n; c++) {
        const at = Array.from({ length: m }, (_, r) => r * n + c), done = turned(input).slice(0, c);
        if (c === 0) at.forEach((i, r) => f.push({ read: m, c, i, part: columnOf(input, 0).slice(0, r + 1), done, hl: [L.loop, L.out], say: r === 0 ? `Fajl je pročitan, ispisivanje počinje. Kolona 1 kreće od mesta 1: ${val(input.rows[0][0])}. ${m > 1 ? "Iza nje ide razmak, jer kolona ima još polja." : "Iza nje odmah ide novi red, jer drugih polja u koloni nema."}` : r === m - 1 ? `Mesto ${i + 1}: ${val(input.rows[r][0])}. Sledeći skok bi bio na ${i + 1 + n}, a niz ima ${m * n}, pa umesto razmaka ide novi red.` : tell("jump", `Skok za ${code("NF")} = ${n}, na mesto ${i + 1}. Tu je ista kolona u sledećem redu: ${val(input.rows[r][0])}.`, `Opet skok za ${n}, na mesto ${i + 1}: ${val(input.rows[r][0])}.`) }));
        else f.push({ read: m, c, col: at, part: columnOf(input, c), done, hl: [L.loop, L.out], say: tell("col", `Kolona ${c + 1} ista je priča, samo od mesta ${c + 1}: ${at.length > 1 ? `mesta ${list(at.map((i) => i + 1))}` : "jedno jedino mesto"}.`, `Kolona ${c + 1}: ${at.length > 1 ? `mesta ${list(at.map((i) => i + 1))}` : `mesto ${at[0] + 1}`}.`) });
      }
      const whole = { read: m, done: turned(input) };
      if (m * n > 2) f.push({ ...whole, wrong: "order", hl: [L.loop], say: `Zašto ne ${code("for (k in cell)")}? Niz u awk-u je mapa i nema redosled. ${m * n === 12 ? `Ovih 12 mesta mawk stvarno obiđe redom ${list(SEEN12)}` : "Mesta bi se obišla, recimo, ovim redom"}, a drugi awk drugačije. Petlja po brojevima je jedina sigurna.` });
      f.push({ ...whole, wrong: "space", hl: [L.out], say: `A zašto ne prosto ${code('" %s"')} za svako polje? Svaki red bi tada počinjao razmakom (ovde tačka). Sve reči su tačne, a izlaz ipak nije jednak traženom.` });
      f.push({ ...whole, answer: outRows(input), hl: [L.out], say: `Izlaz ima ${rowsN(n)}, bez razmaka na krajevima. Fajl je pročitan jednom, a u memoriji je na kraju bilo svih ${fieldsN(m * n)}.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const { m, n } = size(input), all = input.rows.flat().map((v, i) => ({ v, k: i + 1 })), filled = f.read * n;
      const marks = grid("t", 10, FILE, input.rows, (r) => (r === f.fresh ? "active" : r < f.read ? "dim" : "idle"));
      const order = f.wrong === "order" ? anyOrder(m * n).map((k) => all[k - 1]) : all.map((x, i) => (i < filled ? x : undefined));
      marks.push(...strip("s", 220, f.wrong === "order" ? "for (k in cell): neki redosled" : "cell (ispod je mesto)", order, (i) => (f.wrong === "order" ? "compare" : f.fresh != null ? (i >= f.fresh * n ? "active" : "seen") : i === f.i || f.col?.includes(i) ? "found" : f.c === 0 && i % n === 0 && i < f.i ? "seen" : f.c != null ? "dim" : "seen")));
      const text = (cells) => cells.join("·"), rows = f.done.map((r) => (f.wrong === "space" ? "·" : "") + text(r));
      if (f.part) rows.push(text(f.part) + (f.part.length < m ? "·" : ""));
      if (rows.length) marks.push(...column("o", 400, 270, f.wrong === "space" ? 'izlaz sa " %s"' : f.answer ? "izlaz" : "izlaz (· je razmak)", f.answer ? f.answer : rows, (i) => (f.wrong === "space" ? "compare" : f.wrong ? "dim" : f.answer ? "found" : i === f.done.length ? "active" : "seen")));
      return marks;
    },
  };
  /** Redosled koji mawk 1.3.4 stvarno daje za ključeve 1..12 (provereno); za druge veličine samo primer. */
  const SEEN12 = [3, 10, 8, 6, 5, 2, 11, 1, 4, 12, 9, 7];
  const anyOrder = (n) => (n === 12 ? SEEN12 : Array.from({ length: n }, (_, i) => n - i));

  // ---------- 2. cut i paste ----------
  const cutter = {
    id: "cut_paste", tab: "2. cut i paste", name: "cut i paste", file: "cut_paste", technique: ["Pipeline"],
    title: "Jedna kolona po čitanju fajla", height: 236, time: "O(m · n²)", space: "O(n)",
    lead: "<code>cut</code> iz svakog reda izdvoji jednu kolonu, a <code>paste</code> od nje napravi jedan red. Za sledeću kolonu fajl se čita iz početka.",
    pro: "U memoriji je samo tekući red, pa je veličina fajla nevažna; sa malo kolona je i najbrže", con: "Fajl se čita po jednom za svaku kolonu, plus jednom za prvi red",
    why: [["Prednost", "Tabela od 100.000 redova i 10 kolona: 11 otvaranja fajla i skoro nimalo memorije."], ["Mana", "Tabela sa 1.000 kolona: 1.000 punih čitanja, a svako traži samo hiljaditi deo."]],
    article: [
      ["Ideja", `
        <p>${code("cut -d ' ' -f 2")} od svakog reda ostavi samo drugo polje. To su baš polja jednog reda izlaza, samo što stoje jedno ispod drugog. ${code("paste -s")} redove spoji u jedan, a ${code("-d ' '")} kaže da između ide razmak. ${concept("cevovod", "Cevovod")} od te dve komande pravi jedan red izlaza, a petlja ga ponovi za svaku kolonu.</p>`],
      ["Odakle broj kolona", `
        <p>Petlja mora unapred da zna dokle ide. Svi redovi imaju isti broj polja, pa je dovoljno prebrojati reči u prvom: ${code("head -n 1 file.txt | wc -w")}. ${code("head")} posle jednog reda prestaje da čita.</p>`],
      ["Zašto je tačno", `
        <p>${code("cut")} čuva redosled redova, pa r-to polje u spojenom redu dolazi iz r-tog reda fajla. ${code("paste -s")} stavlja razdvajač samo između redova, nikad na početak ili kraj, pa problem vodećeg razmaka ovde ne može ni da nastane.</p>`],
      ["Zašto cut ne prašta razmake", `
        <p>Za ${code("cut")} je razdvajač tačno jedan znak. Od reda „a&nbsp;&nbsp;b“ sa dva razmaka drugo polje je prazno, a b je treće. awk bi takav red pročitao kao dva polja. Zadatak garantuje jedan razmak; kad to nije sigurno, razmaci se pre toga sažmu sa ${code("tr -s ' '")}.</p>`],
      ["Složenost", `
        <p>Jedno čitanje obiđe svih m · n polja, a čitanja je n, pa je to O(m · n²). Koliko to znači, zavisi samo od broja kolona. U probi sa milion polja: 100.000 × 10 traje 0,24 s, a 1.000 × 1.000 oko 20 s. Memorija je jedan red, O(n).</p>`],
      ["Zašto paste ima crticu", `
        <p>${code("paste")} po POSIX-u traži ime fajla, a ${code("-")} je dogovoreno ime za standardni ulaz. GNU ${code("paste")} radi i bez nje. Sa crticom skripta ne zavisi od te dobre volje.</p>`],
    ],
    frames(input) {
      const { m, n } = size(input), L = { head: "cols=$(", cut: "cut -d ' '", loop: "for i in $(seq" }, tell = teller();
      if (!m) return EMPTY.map((f, i) => ({ ...f, hl: [i ? L.loop : L.head] }));
      const res = outRows(input), f = [
        { i: -1, head: true, done: 0, hl: [L.head], say: `${code("head -n 1")} uzme samo prvi red, a ${code("wc -w")} u njemu prebroji reči: ${n}. Toliko će biti i redova u izlazu, i prolaza kroz petlju.` },
      ];
      for (let i = 0; i < n; i++) {
        f.push({ i, done: i, hl: [L.cut], say: tell("cut", `${code("cut -f 1")} čita ceo fajl i iz svakog reda propusti samo prvo polje. Dobijena polja su jedno ispod drugog, a traže se jedno pored drugog.`, `${code(`cut -f ${i + 1}`)}: fajl se otvara ponovo i čita od prvog reda, iako je ${code("cut")} kroz ova polja već prošao.`) });
        f.push({ i, done: i + 1, glued: true, hl: ["paste -s"], say: tell("paste", `${code("paste -s")} te redove spoji u jedan, sa razmakom samo između njih. Prvi red izlaza je gotov, i ne mora nigde da se pamti.`, `${code("paste")} ispiše ${i + 1}. red izlaza.`) });
      }
      f.push({ i: n, done: n, answer: res, hl: ["done"], say: `${n === 1 ? "Kolona je jedna, pa je dovoljno jedno čitanje." : `Za ${colsN(n)} fajl je pročitan ${n} ${noun(n, "put", "puta", "puta")}: ${n} · ${m * n} = ${fieldsN(n * m * n)}, a u fajlu ih je ${m * n}.`} U memoriji nikad nije bilo više od jednog reda.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const { m, n } = size(input), cur = f.i >= 0 && f.i < n;
      const marks = grid("t", 10, FILE, input.rows, (r, c) => (f.head ? (r ? "dim" : "active") : !cur ? "dim" : c === f.i ? (f.glued ? "seen" : "active") : "dim"));
      marks.push(label("nc", 10, 200, "broj kolona"), mark.cell("cols", 110, 184, 40, 24, n, { size: 14, state: f.head ? "found" : "idle" }));
      const read = f.head ? 0 : Math.min(f.i + 1, n) * m * n;
      marks.push(label("rt", 170, 200, "cut pročitao polja"), mark.cell("read", 320, 184, 50, 24, read, { size: 14, state: read > m * n ? "compare" : "idle" }));
      if (cur) marks.push(...column("c", 320, 54, `cut -f ${f.i + 1}`, columnOf(input, f.i), () => (f.glued ? "dim" : "active")));
      if (f.done) marks.push(...column("o", 440, 270, "izlaz", outRows(input).slice(0, f.done), (i) => (f.answer || (f.glued && i === f.i) ? "found" : "seen")));
      return marks;
    },
  };

  // ---------- 3. trojke i sort ----------
  const triples = {
    id: "trojke", tab: "3. Trojke i sort", name: "Trojke i sort", file: "sort_triples", technique: ["awk", "Pipeline", "Sorting"],
    title: "Napiši polju adresu, a ređanje prepusti sort-u", height: 376, time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Svako polje postane samostalan red „kolona, red, vrednost“. Kad se ti redovi urede po koloni pa po redu, tabela je već okrenuta.",
    pro: "Uređivanje ume da radi preko diska, pa tabela ne mora da stane u memoriju, ma koliko kolona imala", con: "Svako polje se prepisuje sa dva broja ispred, pa kroz cev prolazi više teksta nego što ga ima u fajlu",
    why: [["Prednost", "Jedino radi i kad je tabela veća od memorije i kad ima mnogo kolona."], ["Mana", "Tri procesa i uređivanje, a za male tabele to ničemu ne služi."]],
    article: [
      ["Ideja", `
        <p>Položaj polja u fajlu se ne vidi iz samog polja, nego iz mesta na kome stoji. Čim se položaj <i>upiše</i> uz vrednost, mesto više nije važno, i redovi smeju da se mešaju. Tada je okretanje tabele samo uređivanje po prvom broju, a za to postoji ${code("sort")}.</p>`],
      ["Zašto je tačno", `
        <p>Par (kolona, red) ima svako polje, i nijedna dva nemaju isti. Uređivanje po koloni skupi sva polja jednog reda izlaza, a uređivanje po redu ih unutar toga poređa odozgo nadole. To je tačno redosled ispisivanja. Poslednji awk samo prati kada se kolona promeni, i tada prelazi u novi red.</p>`],
      ["Zašto oba ključa imaju n", `
        <p>Bez njega se brojevi porede kao tekst. Za tabelu sa 12 kolona ${code("sort -k1,1 -k2,2")} je ovde ispisao redosled 1, 10, 11, 12, 2, 3. Sa najviše 9 redova i 9 kolona greška se ne vidi, pa kratak primer prođe, a veći fajl ne.</p>
        <p>Ni ${code("-k1,1n")} bez drugog ključa nije dovoljno. Polja iste kolone bi tada bila izjednačena, pa bi ${code("sort")} odlučio poređenjem celih redova kao teksta, gde je opet 10 ispred 2.</p>`],
      ["Kad tabela ne staje u memoriju", `
        <p>GNU ${code("sort")} veliki ulaz uređuje u delovima, delove piše u privremene fajlove i na kraju ih spaja (${concept("sortiranje-spajanjem", "sortiranje spajanjem")}). Oba awk-a pamte samo tekući red. Zato je ovo rešenje za tabelu koju prvo rešenje ne može da drži, a sa previše kolona za ${code("cut")}. Cena je mesto na disku.</p>`],
      ["Složenost", `
        <p>Redova je N = m · n, pa je uređivanje O(N log N). Za milion polja to je oko 20 miliona poređenja. Prostor je O(N), ali na disku kad zatreba, a ne u memoriji. U probi sa milion polja trajalo je od 1,3 do 1,7 s, skoro kao prvo rešenje, a najveći proces je zauzeo manje od 15 MB umesto 82 MB.</p>`],
      ["Detalji u poslednjem awk-u", `
        <ul><li>${code("sep")} je na početku reda prazan, a posle prvog polja razmak. Tako razmak dođe samo između polja.</li>
        <li>${code('$1 != col')} važi i za prvu trojku, jer ${code("col")} još nema vrednost. Zato novi red ide samo ako je ${code("NR > 1")}.</li>
        <li>${code("END")} završava poslednji red. Uslov ${code("NR > 0")} čuva slučaj praznog fajla, gde ne sme da izađe ni prazan red.</li></ul>`.replaceAll("NR > ", "NR &gt; ")],
    ],
    frames(input) {
      const { m, n } = size(input), L = { make: "print c, NR, $c", sort: "sort -k1,1n -k2,2n", change: "$1 != col", print: 'printf "%s%s", sep, $3', end: "END { if (NR > 0)" }, tell = teller();
      if (!m) return EMPTY.map((f, i) => ({ ...f, hl: [i ? L.end : L.make] }));
      const f = [{ read: 0, hl: [L.make], say: `Red fajla ima ${fieldsN(n)}, a šta je čija kolona vidi se samo po mestu u redu. Zato će svako dobiti svoj red i uz sebe dva broja: kolonu i red.` }];
      input.rows.forEach((r, i) => f.push({ read: i + 1, fresh: i, hl: [L.make], say: tell("make", `Iz reda 1 ${noun(n, "izlazi", "izlaze", "izlazi")} ${n} ${noun(n, "trojka", "trojke", "trojki")}. ${code(`1 1 ${esc(r[0])}`)} znači: kolona 1, red 1. Red fajla awk zna kao ${code("NR")}, i odmah ga sme da zaboravi.`, `Red ${i + 1}: srednji broj je sada ${i + 1}, a kolone opet idu od 1.`) }));
      f.push({ read: m, sorted: true, at: -1, hl: [L.sort], say: `${code("sort")} uređuje po prvom broju, a kad je on isti, po drugom. ${m > 1 && n > 1 ? "Sve trojke iste kolone su sada zajedno, odozgo nadole. To je već okrenuta tabela, samo još nije u pravom obliku." : "Ovde su trojke već bile tim redom, jer tabela ima samo jedan red ili jednu kolonu."}` });
      for (let c = 0; c < n; c++) f.push({ read: m, sorted: true, at: c, hl: [L.change, L.print], say: tell("join", `Poslednji awk čita trojke redom. Dok je prvi broj 1, vrednosti dopisuje u isti red izlaza, sa razmakom između.`, `Prvi broj se promenio na ${c + 1}: prethodni red izlaza se završi i počinje novi.`) });
      f.push({ read: m, sorted: true, at: n, answer: outRows(input), hl: [L.end], say: `${code("END")} završava i poslednji red. Nijedan awk nije pamtio tabelu: svih ${m * n} trojki je bilo samo u ${code("sort")}-u, a on višak ume da odloži na disk.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f);
      const { n } = size(input), raw = input.rows.slice(0, f.read).flatMap((r, i) => r.map((v, c) => ({ c, i, t: `${c + 1} ${i + 1} ${v}` })));
      const marks = grid("t", 10, FILE, input.rows, (r) => (r === f.fresh ? "active" : r < f.read ? "dim" : "idle")), step = 20;
      if (raw.length) marks.push(...column("a", 280, 80, "kol. red vr.", raw.map((x) => x.t), (k) => (f.sorted ? "dim" : raw[k].i === f.fresh ? "active" : "seen"), step));
      if (f.sorted) {
        const S = [...raw].sort((a, b) => a.c - b.c || a.i - b.i);
        marks.push(...column("s", 378, 80, "sort", S.map((x) => x.t), (k) => (f.at < 0 ? (S[k].c % 2 ? "seen" : "active") : S[k].c === f.at ? "active" : S[k].c < f.at ? "dim" : "idle"), step));
        if (f.at >= 0) marks.push(...column("o", 478, 270, "izlaz", outRows(input).slice(0, Math.min(f.at + 1, n)), (i) => (f.answer || i === f.at ? "found" : "seen")));
      }
      return marks;
    },
  };

  const load = (rows) => ({ rows, file: rows.map((r) => r.join(" ") + "\n").join("") });
  LC.start({
    number: 194, title: "Transpose File", difficulty: "Srednje", url: "https://leetcode.com/problems/transpose-file/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: okretanje male tabele iz teksta je jedna awk komanda, a ne deo programa",
      summary: "Okreni tabelu iz tekstualnog fajla. Prvi red izlaza čeka poslednji red ulaza, pa se nešto mora pamtiti ili čitati ponovo.",
      topics: ["Shell scripting", "Strings"],
      techniques: ["awk", "Pipeline", "Sorting", "Matrix transpose"],
      structures: ["Matrix", "Array"],
      rust: [],
    },
    input: {
      fields: [{ id: "redovi", label: "file.txt (| je novi red)", size: 60 }],
      presets: [
        { label: "Četiri reda, tri kolone", values: { redovi: "ime grad god | ana nis 21 | eva bor 30 | iva pec 27" } },
        { label: "Primer iz zadatka", values: { redovi: "name age | alice 21 | ryan 30" } },
        { label: "Više kolona nego redova", values: { redovi: "a b c d e | 1 2 3 4 5" } },
        { label: "Jedna kolona", values: { redovi: "a | b | c" } },
        { label: "Jedan red", values: { redovi: "x y z" } },
        { label: "Jedno polje", values: { redovi: "x" } },
        { label: "Prazan fajl", values: { redovi: "" } },
      ],
      parse({ redovi }) {
        if (!redovi.trim()) return load([]);
        const rows = redovi.split("|").map((s) => s.trim().split(/\s+/).filter(Boolean));
        if (rows.some((r) => !r.length)) throw new Error("Red ne sme da bude prazan.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("Svi redovi moraju da imaju isti broj polja.");
        if (rows.length > 5 || rows[0].length > 5) throw new Error("Za prikaz najviše 5 redova i 5 kolona.");
        if (rows.length * rows[0].length > 16) throw new Error("Za prikaz najviše 16 polja ukupno.");
        if (!rows.flat().every((v) => /^[\w.-]{1,5}$/.test(v))) throw new Error("Polje ima od 1 do 5 znakova: slova engleske abecede, cifre, tačka, crtica ili donja crta.");
        return load(rows);
      },
      random(rnd) {
        const m = Math.floor(rnd() * 6), n = 1 + Math.floor(rnd() * Math.min(5, Math.floor(16 / Math.max(1, m)))), pool = ["a", "10", "-3", "007", "abcde", "x.y", "0", "b_1"];
        return load(Array.from({ length: m }, () => Array.from({ length: n }, () => pool[Math.floor(rnd() * pool.length)])));
      },
      // Nezavisno od scena: okrenuto dvaput mora da bude sam fajl.
      valid({ file }, answer) {
        if (!file) return answer.length === 0;
        const back = []; answer.forEach((line) => line.split(" ").forEach((v, r) => (back[r] ??= []).push(v)));
        return back.map((r) => r.join(" ") + "\n").join("") === file && answer.length === file.split("\n")[0].split(" ").length;
      },
    },
    sh: { file: FILE, ordered: true },
    scenes: [task, flat, cutter, triples],
    compare: {
      verdictTitle: "Izabrano: awk i jedan niz",
      verdict: () => `<p>Sve tri skripte daju isti izlaz. Izabrana je ona koja fajl pročita jednom i čije vreme zavisi samo od broja polja, a ne od oblika tabele.</p>
        <ul><li><b>Prema cut i paste:</b> za tabelu 1.000 × 1.000 proba je dala oko 1,4 s prema 20 s, jer ${code("cut")} čita fajl hiljadu puta.</li>
        <li><b>Prema trojkama:</b> nema uređivanja ni dodatnih brojeva uz svako polje. U probi je vreme ipak bilo slično, 1,2 do 1,7 s za oba.</li>
        <li><b>Gde izabrano gubi u brzini:</b> kad je kolona malo. Za 100.000 redova i 10 kolona ${code("cut")} i ${code("paste")} završe za 0,24 s, a awk za oko 1,4 s.</li>
        <li><b>Gde gubi u memoriji:</b> uvek. Milion polja zauzme 82 MB, a kod druga dva najveći proces nije prešao 15 MB.</li>
        <li><b>Brojke su jednokratna proba</b>, a ne merenje kao kod zadataka u Rustu: jedan računar, nekoliko pokretanja, dok je računar radio i drugo.</li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>awk i jedan niz</th><th>cut i paste</th><th>trojke i sort</th></tr></thead><tbody>
          <tr><td>kako čeka poslednji red</td><td>pamti sve</td><td>čita iznova</td><td>odlaže u ${code("sort")}</td></tr>
          <tr><td>čitanja fajla</td><td>1</td><td>n, i još prvi red</td><td>1</td></tr>
          <tr><td>procesa</td><td>1</td><td>dva po koloni, i nekoliko za petlju</td><td>3</td></tr>
          <tr><td>tabela veća od memorije</td><td>ne može</td><td>može</td><td>može</td></tr>
          <tr><td>više razmaka između polja</td><td>radi</td><td>pogrešno</td><td>radi</td></tr></tbody></table>`],
        ["Proba na milion polja", `
          <p>Polja od šest cifara, mawk 1.3.4 i GNU coreutils 9.1. Memorija je najveća u jednom procesu. Ovo je proba, ne merenje.</p>
          <table><thead><tr><th>redova × kolona</th><th>awk i jedan niz</th><th>cut i paste</th><th>trojke i sort</th></tr></thead><tbody>
          <tr><td>1.000 × 1.000</td><td>1,2–1,7 s, 82 MB</td><td>19–20 s, do 15 MB</td><td>1,3–1,5 s, do 15 MB</td></tr>
          <tr><td>100.000 × 10</td><td>1,3–1,5 s, 81 MB</td><td>0,24 s, do 15 MB</td><td>1,4–1,7 s, do 15 MB</td></tr></tbody></table>`],
        ["Iz stvarnog sveta", `
          <p>Okretanje tabele najčešće treba kad alat očekuje zapise po redovima, a izvoz ih ima po kolonama, ili kad se širok red želi pogledati na uskom ekranu. Za prave CSV fajlove nijedna od ovih skripti nije dovoljna: polje pod navodnicima sme da sadrži i razdvajač i novi red. Tada ide alat koji čita CSV.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dopisivanje na red izlaza:</b> ${code('col[c] = col[c] " " $c')}. Najčešće viđen kratak oblik, ista ideja sa manje memorije. Ali svako dopisivanje u mawk-u prepiše ceo dotadašnji red, pa je cena O(m² · n). U probi je 1.000 × 1.000 trajalo 0,8 s, brže od izabranog, a 100.000 × 10 oko 80 s. I mora da se pazi na prvo polje, inače svaki red počne razmakom.</li>
          <li><b>${code("cell[NR, c]")}:</b> isti postupak sa ključem od dva broja. Čitljivije, a u mawk-u oko dvaput sporije.</li>
          <li><b>Petlja u bash-u sa ${code("read -a")}.</b> Isto kao prvo rešenje, samo što bash tumači svaki korak.</li></ul>`],
      ],
    },
  });
})();
