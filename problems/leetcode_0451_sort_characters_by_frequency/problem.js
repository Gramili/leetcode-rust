// Sort Characters By Frequency: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const puta = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "put" : "puta"}`;
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;

  // ---------- račun ----------
  const MAX_N = 12;
  /** Različiti znakovi po redu prvog pojavljivanja, svaki sa brojem pojavljivanja: { c, n }. */
  const counted = (s) => { const m = new Map(); for (const c of s) m.set(c, (m.get(c) ?? 0) + 1); return [...m].map(([c, n]) => ({ c, n })); };
  const byCode = (p) => [...p].sort((x, y) => (x.c < y.c ? -1 : 1));
  /** Od najčešćeg; jednaki stoje po kodu znaka. */
  const byCount = (p) => byCode(p).sort((x, y) => y.n - x.n);
  const written = (p) => p.map((x) => x.c.repeat(x.n)).join("");

  // ---------- crtanje ----------
  const CW = 52, LX = 130, X = (i) => LX + i * CW;
  const label = (key, y, t) => mark.text(key, 16, y, t, { cls: "label", size: 14 });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, a, look) => [label(key + "_", y + 24, name), ...a.map((x, i) => mark.cell(key + (x.id ?? i), X(i), y, CW - 6, 36, x.c ?? x, { size: 18, state: look(i, x.c ?? x) }))];
  /** Znak, a ispod njega koliko ga ima. Isti znak je isti predmet, pa se vidi kad se premesti. */
  const pairs = (y, name, p, look) => [label("p_", y + 24, name), label("pn", y + 57, "koliko puta"), ...p.flatMap(({ c, n }, i) => [mark.cell("pv" + c, X(i), y, CW - 6, 36, c, { size: 18, state: look(c, i) }), mark.cell("pc" + c, X(i) + 6, y + 40, CW - 18, 24, n, { size: 13, round: true, state: look(c, i) })])];
  const result = (y, text) => row("r", y, "odgovor", [...text], () => "found");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Češći znakovi napred, a isti zajedno", height: 320,
    lead: "Dat je tekst od slova i cifara. Preuredi ga tako da znak koji se javlja više puta dođe pre onog koji se javlja manje, a da svi primerci istog znaka stoje jedan do drugog.",
    frames({ s }) {
      const p = counted(s), o = byCount(p), text = written(o), n = s.length, d = p.length, f = [];
      const upper = p.find((x) => /[A-Z]/.test(x.c) && p.some((y) => y.c === x.c.toLowerCase())), tie = o.find((x, i) => o[i + 1]?.n === x.n), other = o.find((x) => tie && x !== tie && x.n === tie.n);
      f.push({ note: `dužina: ${n}`, say: `Tekst ima ${signs(n)}. Gde koji stoji nije važno, važno je samo <b>koliko puta</b> se javlja.` });
      f.push({ on: s[0], note: `${s[0]}: ${puta(p[0].n)}`, say: `Na primer, ${code(s[0])} se javlja ${puta(p[0].n)}.${p[0].n > 1 ? " Svi ti primerci u odgovoru moraju da stoje zajedno." : ""}${upper ? ` Veliko i malo slovo su različiti znakovi, pa se ${code(upper.c)} i ${code(upper.c.toLowerCase())} broje odvojeno.` : ""}` });
      f.push({ p, note: `različitih: ${d}`, say: `Kad se svi prebroje, od teksta ${plural(d, "ostaje", "ostaju", "ostaje")} ${d} ${plural(d, "par", "para", "parova")}. Iz njih se ceo odgovor može napisati, jer su primerci istog znaka međusobno jednaki. <b>Različitih ne može da bude više od 62</b>, ma koliko tekst bio dug: 26 velikih slova, 26 malih i 10 cifara.` });
      f.push({ p: o, note: "od najčešćeg", say: d === 1 ? "Znak je samo jedan, pa nema šta da se ređa. Odgovor je isti kao ulaz." : `Poređani su od najčešćeg.${tie ? ` ${code(tie.c)} i ${code(other.c)} se javljaju jednako često, pa je svejedno koji je od njih prvi.` : " Nijedna dva nemaju isti broj, pa je odgovor samo jedan."}` });
      f.push({ p: o, text, note: "gotovo", answer: text, say: `Svaki znak se napiše onoliko puta koliko ga ima: <b>${code(text)}</b>.${tie ? ` Tačan je i odgovor u kom ${code(tie.c)} i ${code(other.c)} zamene mesta, ali <b>cele grupe</b>, a ne pojedini primerci.` : ""}` });
      return f;
    },
    draw: (f, { s }) => [...row("a", 30, "tekst", [...s], (_, c) => (c === f.on ? "active" : f.p ? "seen" : "idle")), ...(f.p ? pairs(110, "različiti", f.p, () => (f.text ? "found" : "idle")) : []), ...(f.text ? result(212, f.text) : []), strong(300, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Slova sa table treba spakovati u kutiju: prvo sva ona kojih ima najviše, pa ona kojih ima manje. Dve vrste se ne mešaju. Primeri:</p>
        <pre>"tree"    ->  "eert"     (može i "eetr")
"cccaaa"  ->  "aaaccc"   (može i "cccaaa")
"Aabb"    ->  "bbAa"     (može i "bbaA")</pre>
        <p>U drugom primeru su oba znaka jednako česta. ${code("cacaca")} ipak nije dozvoljeno, jer isti znakovi ne stoje zajedno.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 5 · 10<sup>5</sup> znakova.</li>
        <li>Znakovi su samo velika i mala engleska slova i cifre. Zato je svaki jedan bajt, a različitih ima najviše 26 + 26 + 10 = 62.</li>
        <li>Kad više znakova ima isti broj, prihvata se svaki njihov redosled.</li></ul>`],
      ["Ključno zapažanje: 62 je stalan broj", `
        <p>Tekst može da poraste sa sto na petsto hiljada znakova, a spisak različitih ne može da poraste preko 62. Sve što se radi <b>samo nad različitim</b> znakovima zato ima gornju granicu koja ne zavisi od dužine teksta. Njihovo uređivanje traži najviše nekoliko stotina poređenja, i za milion znakova isto toliko.</p>
        <p>U složenosti to znači: O(n + σ log σ), gde je σ broj mogućih znakova, ovde postaje O(n), jer je σ log σ stalan broj. Kad bi ulaz bio proizvoljan Unicode tekst, σ bi moglo da raste zajedno sa n, i taj deo ne bi smeo da se zanemari.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Jednaki se izmešaju.</b> Ako se tekst uređuje samo po broju pojavljivanja, dva različita znaka sa istim brojem su za uređivanje jednaka, i njihovi primerci smeju da ostanu isprepletani.</li>
        <li><b>Velika i mala slova se spoje.</b> ${code("A")} i ${code("a")} su različiti znakovi.</li>
        <li><b>Test poredi ceo tekst.</b> Tačnih odgovora ima više, pa se proverava osobina: isti znakovi, svaki u jednoj grupi, dužine grupa ne rastu.</li></ul>`],
    ],
  };

  // ---------- 1. uređivanje teksta ----------
  const sortText = {
    id: "ceo_tekst", tab: "1. Uređivanje teksta", name: "Uređivanje celog teksta", file: "sort_text", technique: ["Sorting", "Counting"], title: "Svaki znak nosi svoj broj kao ključ", height: 330,
    time: "O(n log n)", space: "O(1)",
    lead: "Prvo se prebroji koliko kog znaka ima. Zatim se uređuju sami znakovi teksta, a ključ svakog je njegov broj pojavljivanja, pa sam znak.",
    pro: "Najkraći kod: prebroj, pa jedan poziv biblioteke; na sasvim kratkom tekstu i najbrže", con: "Premešta svaki primerak posebno, iako su primerci istog znaka jednaki",
    why: [["Prednost", "Ne pravi nikakav pomoćni spisak: uređuje se memorija samog teksta."], ["Mana", "Uređuje do pola miliona znakova, a različitih je najviše 62."]],
    frames({ s }) {
      const p = counted(s), n = (c) => p.find((x) => x.c === c).n, a = [...s].map((c, id) => ({ c, id })), f = [];
      const loose = [...a].sort((x, y) => n(y.c) - n(x.c) || x.id - y.id), tight = [...a].sort((x, y) => n(y.c) - n(x.c) || (x.c < y.c ? -1 : x.c > y.c ? 1 : x.id - y.id));
      const groups = loose.filter((x, i) => !i || loose[i - 1].c !== x.c).length, mixed = groups > p.length, KEY = "text.sort_unstable_by_key(|&c| (Reverse(count[c as usize]), c));";
      const text = tight.map((x) => x.c).join("");
      f.push({ a, note: "ulaz", hl: ["let mut text = s.into_bytes();"], say: "Tekst se otvori kao niz bajtova. Svi znakovi su slova i cifre, pa je svaki tačno jedan bajt i sme da se premešta sam." });
      f.push({ a, p, note: `različitih: ${p.length}`, hl: ["count[c as usize] += 1;"], say: `Jedan prolaz prebroji sve znakove. Brojanje korak po korak je prikazano u trećem rešenju. Ovi brojevi se ne ređaju: služe samo kao <b>ključ</b> za poređenje.` });
      f.push({ a: loose, p, bad: mixed, note: mixed ? "samo po broju: grupe su pocepane" : "samo po broju", hl: [KEY], say: mixed ? `Zamka: kad bi ključ bio <b>samo broj</b>, različiti znakovi sa istim brojem bi bili jednaki, i moglo bi da se dobije ${code(loose.map((x) => x.c).join(""))}. Brojevi ne rastu, a odgovor je ipak pogrešan, jer isti znakovi ne stoje zajedno.` : "Kad bi ključ bio <b>samo broj</b>, na ovom ulazu bi slučajno ispalo dobro. Čim dva različita znaka imaju isti broj, a primerci su im isprepletani, tako mogu i da ostanu." });
      f.push({ a: tight, p, note: "po broju, pa po znaku", hl: [KEY], say: "Zato ključ ima dva dela: prvo broj, od većeg ka manjem, a kad je on isti, sam znak. Drugi deo ne traži neki poseban redosled, nego samo <b>razdvaja</b> različite znakove." });
      f.push({ a: tight, p, text, note: "gotovo", answer: text, hl: ["String::from_utf8(text).unwrap()"], say: `Odgovor je <b>${code(text)}</b>. ${s.length === p.length ? "Nijedan znak se ne ponavlja, pa je ovde uređivano tačno onoliko koliko se mora." : `Uređeno je ${signs(s.length)}, a različitih je samo ${p.length}.`}` });
      return f;
    },
    draw: (f) => [...row("a", 30, "text", f.a, (_, c) => (f.text ? "found" : f.bad ? (f.p.filter((x) => x.n === f.p.find((y) => y.c === c).n).length > 1 ? "compare" : "idle") : f.note.startsWith("po ") ? "active" : "idle")), ...(f.p ? pairs(110, "count", f.p, () => "seen") : []), ...(f.text ? result(212, f.text) : []), strong(306, f.note)],
    article: [
      ["Ideja", `<p>Zadatak doslovno kaže „poređaj znakove po učestalosti“, i to se može i doslovno uraditi. Učestalost se izračuna unapred, pa se ${concept("sortiranje", "uređivanje")} pusti nad tekstom sa ključem koji se čita iz tabele.</p>`],
      ["Zašto je tačno", `
        <p>Ključ ${code("(broj, znak)")} je isti za sve primerke jednog znaka, a različit za različite znakove. Posle uređivanja zato svaki znak čini jednu neprekidnu grupu. Grupe idu od većeg broja ka manjem, jer se broj poredi prvi.</p>`],
      ["Zamka: ključ bez znaka", `
        <p>Sa ključem ${code("Reverse(count[c])")} uređivanje sme da ostavi ${code("abab")} kako jeste: sva četiri znaka imaju broj 2, pa su za njega jednaka. Ni stabilno uređivanje ne pomaže, jer ono upravo čuva zatečeni, isprepletani redosled.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> u najgorem slučaju. Dokumentacija biblioteke za ulaz sa k različitih vrednosti obećava očekivano O(n log k), a ovde je k najviše 62. Zato vreme po znaku na dugom tekstu skoro ne raste. Ipak je veliko, jer se svaki znak poredi i premešta više puta.</p>
        <p><b>Dodatna memorija, O(1)</b>: tabela od 128 brojača. Sam tekst se uređuje na mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("s.into_bytes()")} preuzima memoriju teksta, bez kopiranja. Vidi ${concept("from-utf8", "String::from_utf8")}, gde je opisan ceo put u oba smera.</li>
        <li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} računa ključ pri svakom poređenju. Ovde je to samo čitanje iz tabele.</li>
        <li>${concept("reverse", "Reverse")} okreće samo prvi deo ključa, pa broj opada, a znak raste.</li>
        <li>${concept("from-utf8", "String::from_utf8")} proveri da je niz ispravan tekst. Pošto su svi bajtovi ispod 128, provera uvek prolazi.</li></ul>`],
    ],
  };

  // ---------- 2. kante ----------
  const buckets = {
    id: "kante", tab: "2. Kante", name: "Kante po broju pojavljivanja", file: "buckets", technique: ["Value buckets", "Counting"], title: "Broj pojavljivanja je i broj kante", height: 540,
    time: "O(n)", space: "O(n)",
    lead: "Znak koji se javlja c puta ide u kantu broj c. Kante se čitaju od poslednje ka prvoj, i svaki znak iz njih se ispiše c puta.",
    pro: "Linearno bez ijednog poređenja, i kad bi različitih znakova bilo mnogo", con: "Kanti ima koliko i najčešći znak pojavljivanja, a najviše 62 su pune",
    why: [["Prednost", "Složenost ne zavisi od toga što je azbuka mala."], ["Mana", "Kad je ceo tekst jedan isti znak, pravi i pregleda onoliko praznih kanti kolika je dužina teksta."]],
    frames({ s }) {
      const p = byCode(counted(s)), most = Math.max(...p.map((x) => x.n)), b = Array.from({ length: most + 1 }, () => []), f = [];
      let text = "";
      const snap = (o) => f.push({ b: b.map((x) => [...x]), text, ...o });
      snap({ note: "ulaz", hl: ["let mut text = s.into_bytes();"], say: "Počinje isto, brojanjem. Ovde je ono prikazano u jednom koraku." });
      snap({ p, note: `najviše pojavljivanja: ${most}`, hl: ["let most = count.iter().copied().max().unwrap_or(0);", "let mut buckets = vec![Vec::new(); most as usize + 1];"], say: `Najčešći znak se javlja ${puta(most)}, pa treba ${most + 1} ${plural(most + 1, "kanta", "kante", "kanti")}, od 0 do ${most}. Kanta 0 ostaje prazna: znak koga nema se ne upisuje.` });
      p.forEach((x, at) => { b[x.n].push(x.c); snap({ p, at, on: x.n, note: `${x.c} → kanta ${x.n}`, hl: ["buckets[times].push(c);"], say: at === 0 ? `${code(x.c)} se javlja ${puta(x.n)}, pa ide u kantu ${x.n}. Ne poredi se ni sa kim: broj pojavljivanja <b>jeste</b> adresa.` : `${code(x.c)} ide u kantu ${x.n}.${b[x.n].length > 1 ? " Tu već ima neko sa istim brojem, i njihov međusobni redosled nije važan." : ""}` }); });
      let first = true, empty = false;
      for (let c = most; c > 0; c--) {
        text += b[c].map((x) => x.repeat(c)).join("");
        snap({ p, on: c, read: c, note: `ispisano: ${text.length} od ${s.length}`, hl: b[c].length ? ["text.resize(text.len() + times, c);"] : ["for (times, letters) in buckets.iter().enumerate().rev() {"], say: b[c].length ? `Kanta ${c}: ${b[c].map(code).join(", ")}, ${b[c].length > 1 ? "svaki po " : ""}${puta(c)}. ${first ? "Čita se od poslednje, jer su u njoj najčešći." : ""}` : `Kanta ${c} je prazna.${empty ? "" : " I nju treba pogledati, jer se ne zna unapred gde su pune."}` });
        first = false; if (!b[c].length) empty = true;
      }
      snap({ p, done: true, note: "gotovo", answer: text, hl: ["String::from_utf8(text).unwrap()"], say: `Odgovor je <b>${code(text)}</b>. ${plural(most + 1, "Napravljena je", "Napravljene su", "Napravljeno je")} ${most + 1} ${plural(most + 1, "kanta", "kante", "kanti")}, a punih je bilo ${b.filter((x) => x.length).length}.` });
      return f;
    },
    draw(f, { s }) {
      const BX = (c) => LX + c * 48, out = new Set(f.text);
      return [...row("a", 24, "text", [...s], () => (f.p ? "seen" : "idle")), ...(f.p ? pairs(80, "count", f.p, (c, i) => (i === f.at ? "active" : out.has(c) ? "found" : "idle")) : []),
        ...(f.p ? [label("b_", 183, "kanta"), ...f.b.flatMap((x, c) => [mark.cell("b" + c, BX(c), 166, 42, 24, c, { size: 13, round: true, state: c === f.on ? "active" : x.length ? "idle" : "ghost" }), ...x.map((v, i) => mark.cell("i" + v, BX(c), 196 + i * 20, 42, 18, v, { size: 13, state: out.has(v) ? "found" : c === f.on && i === x.length - 1 ? "active" : "compare" }))])] : []),
        ...(f.text ? result(452, f.text) : []), strong(524, f.note)];
    },
    article: [
      ["Ideja", `<p>Broj pojavljivanja je ceo broj od 1 do n, pa može da posluži kao indeks. To su ${concept("kante-po-vrednosti", "kante po vrednosti")}, isti zahvat kao u zadatku ${problem("0347", "top_k_frequent_elements", "kante", "Top K Frequent Elements")}. Tamo se čitanje prekida posle k, a ovde se čitaju sve.</p>`],
      ["Zašto je tačno", `<p>U kanti c su tačno znakovi sa c pojavljivanja, i svaki je upisan jednom. Čitanje od poslednje kante daje brojeve koji ne rastu. Svaki znak se ispisuje ceo odjednom, pa su primerci sigurno zajedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: brojanje, najviše n + 1 kanti, i n ispisanih znakova. <b>Memorija, O(n)</b>, i to baš zbog kanti: prazan ${code("Vec")} zauzima 24 bajta. Tekst od 500.000 istih slova traži 500.001 kantu, dakle oko 12 MB, da bi se zapamtio <b>jedan</b> znak.</p>`],
      ["Kad je ovo pravi izbor", `
        <p>Kante zamenjuju uređivanje različitih vrednosti, i vrede kad ih je <b>mnogo</b>. Ovde ih je najviše 62, pa zamenjuju posao koji skoro ništa ne košta, a uvode posao koji zavisi od najčešćeg znaka. Isti račun za proizvoljne ključeve, na primer reči iz velikog dnevnika, može da ispadne drugačije.</p>`],
      ["Kanti ne mora da bude n + 1", `<p>Često se odmah pravi n + 1 kanta. Ovde se prvo nađe najveći broj pojavljivanja. Za tekst od 500.000 znakova sa sva 62 znaka ravnomerno, to je oko 8.000 kanti umesto pola miliona. U najgorem slučaju, kad je ceo tekst jedan znak, razlike nema.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![Vec::new(); most as usize + 1]")}: prazan ${code("Vec")} ne zauzima ništa na heap-u dok nešto ne uđe, ali samo njegovo zaglavlje postoji.</li>
        <li>${code("iter().enumerate().rev()")}: ${concept("enumerate", "enumerate")} stoji pre ${concept("rev", "rev")}, pa uz svaku kantu ide njen pravi broj, a čita se otpozadi.</li>
        <li>${concept("resize", "resize")} produži niz za ${code("times")} primeraka istog bajta.</li></ul>`],
    ],
  };

  // ---------- 3. uređivanje različitih ----------
  const sortLetters = {
    id: "razliciti", tab: "3. Uređivanje različitih", name: "Uređivanje različitih znakova", file: "sort_letters", best: true, technique: ["Counting", "Direct addressing", "Sorting"], title: "Uredi najviše 62 znaka, pa ispiši tekst iznova", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Primerci istog znaka su jednaki, pa nema razloga da se premeštaju. Prebroje se, uredi se samo spisak različitih, a tekst se ispiše iznova.",
    pro: "Dva prosta prolaza kroz tekst i jedno sitno uređivanje čija veličina ne zavisi od n", con: "Oslanja se na to da je mogućih znakova malo",
    why: [["Zašto je izabrano", "Linearno, bez dodatne memorije koja raste, i najbrže na dugom tekstu svake merene vrste."], ["Uslov", "Različitih je najviše 62. Kad ih je mnogo, uređivanje ponovo počinje da košta."]],
    frames({ s }) {
      const seen = [], f = [], n = s.length;
      let text = "";
      const snap = (o) => f.push({ p: seen.map((x) => ({ ...x })), text, ...o });
      snap({ i: -1, note: "svi brojači su nula", hl: ["let mut count = [0_u32; 128];"], say: "Tabela ima 128 brojača, po jedan za svaki mogući kod znaka. Crtaju se samo oni koji više nisu nula." });
      [...s].forEach((c, i) => {
        const e = seen.find((x) => x.c === c), twin = !e && seen.find((x) => x.c.toLowerCase() === c.toLowerCase());
        if (e) e.n++; else seen.push({ c, n: 1 });
        snap({ i, on: c, note: `${c}: ${puta(e?.n ?? 1)}`, hl: ["count[c as usize] += 1;"], say: e ? `${code(c)} opet, brojač je ${e.n}.` : `${code(c)} se vidi prvi put, brojač je 1.${i === 0 ? ` Kod znaka, ${c.charCodeAt(0)}, odmah je i mesto u tabeli, pa ništa ne mora da se traži.` : twin ? ` ${code(twin.c)} ima drugi kod, pa i svoj brojač.` : ""}` });
      });
      seen.sort((x, y) => (x.c < y.c ? -1 : 1));
      const d = seen.length;
      snap({ i: n, list: true, note: `različitih: ${d}`, hl: ["let mut letters: Vec<u8> = Vec::with_capacity(62);", "letters.extend((b'0'..=b'z').filter(|&c| count[c as usize] > 0));"], say: `Iz tabele se izdvoje znakovi čiji brojač nije nula, po redu koda: cifre, velika, pa mala slova. Od teksta dužine ${n} ostao je spisak dužine ${d}. Taj spisak <b>nikad nije duži od 62</b>.` });
      const o = byCount(seen);
      seen.splice(0, d, ...o);
      snap({ i: n, list: true, sorted: true, note: "od najčešćeg", hl: ["letters.sort_unstable_by_key(|&c| Reverse(count[c as usize]));"], say: d === 1 ? "Jedan znak je već uređen." : `Uređuje se samo spisak. Ovde ključ sme da bude <b>samo broj</b>: svaki znak je u spisku jednom, pa ni jednaki nemaju šta da pomešaju.` });
      o.forEach((x, at) => {
        text += x.c.repeat(x.n);
        snap({ i: n, list: true, sorted: true, at, note: `ispisano: ${text.length} od ${n}`, hl: at ? ["text.resize(text.len() + count[c as usize] as usize, c);"] : ["text.clear();", "text.resize(text.len() + count[c as usize] as usize, c);"], say: at ? `${code(x.c)} se ispisuje ${puta(x.n)}.` : `Stari sadržaj više nije potreban, pa se tekst isprazni, a memorija mu ostaje. ${code(x.c)} se ispisuje ${puta(x.n)}, sve odjednom.` });
      });
      snap({ i: n, list: true, sorted: true, done: true, answer: text, note: "gotovo", hl: ["String::from_utf8(text).unwrap()"], say: `Odgovor je <b>${code(text)}</b>. Dužina teksta je uticala samo na brojanje i na ispis, a ne i na uređivanje.` });
      return f;
    },
    draw: (f, { s }) => [...row("a", 24, "ulaz", [...s], (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")), ...(f.p.length ? pairs(96, f.list ? "letters" : "count", f.p, (c, i) => (f.done ? "found" : f.at != null ? (i === f.at ? "active" : i < f.at ? "found" : "idle") : f.sorted ? "compare" : c === f.on ? "active" : "idle")) : []), ...(f.text ? result(206, f.text) : []), strong(300, f.note)],
    article: [
      ["Ideja", `
        <p>Uređivanje celog teksta premešta pet stotina primeraka slova ${code("e")} jedan po jedan, a oni su svi isti. Dovoljno je znati <b>koliko</b> ih je. Posle ${concept("prebrojavanje", "prebrojavanja")} zato tekst može da se zaboravi: ređaju se samo različiti znakovi, i svaki se ispiše onoliko puta koliko ga je bilo.</p>`],
      ["Zašto je tačno", `
        <p>Svaki različit znak je u spisku ${code("letters")} tačno jednom, i ispisuje se u jednom potezu, onoliko puta koliko kaže brojač. Zato su primerci zajedno, a ukupan broj svakog znaka je isti kao u ulazu. Spisak je uređen od najvećeg brojača, pa dužine grupa ne rastu.</p>
        <p>Jednaki brojači ne smetaju: šta god uređivanje uradi sa njima, premešta <b>cele</b> znakove, a ne njihove primerke. Zato ovde ne treba drugi deo ključa, koji je kod uređivanja celog teksta bio obavezan.</p>`],
      ["Šta stalna azbuka čini složenosti", `
        <p>Tačan račun je O(n + σ log σ), gde je σ broj mogućih znakova. Prvi deo su brojanje i ispis, a drugi uređivanje spiska. Kad je σ = 62, drugi deo je najviše nekoliko stotina poređenja, za svaki tekst. Stalan broj se u O zapisu izostavlja, i ostaje <b>O(n)</b>.</p>
        <p>To nije izgovor na papiru. Uređivanje spiska od 62 znaka košta isto za tekst od hiljadu i za tekst od pola miliona znakova, pa se na dugom gubi pored brojanja. Isto važi za memoriju: tabela od 128 brojača i spisak od 62 znaka su <b>O(1)</b>, jer ne rastu sa tekstom. Odgovor se upisuje u memoriju samog ulaza.</p>`],
      ["Kada uslov prestaje da važi", `
        <p>Za proizvoljan Unicode tekst različitih znakova može da bude preko milion, a bajt više nije isto što i znak. Tada se broji u ${concept("hashmap", "mapi")} po ${code("char")}, i složenost je O(n + d log d), gde je d broj stvarno viđenih znakova. Sam postupak ostaje isti, i d je najčešće mnogo manje od n.</p>`],
      ["Zamke", `
        <ul><li><b>Pražnjenje pre vremena.</b> ${code("text.clear()")} briše ulaz, pa sve što se iz njega čita mora da bude gotovo pre toga.</li>
        <li><b>Tabela od 26 mesta.</b> Navika iz zadataka sa malim slovima. Ovde su tu i velika slova i cifre, pa je najprostije mesto za svaki kod do 127.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(b'0'..=b'z')")} je opseg bajtova. Između cifara i slova stoji nekoliko drugih znakova, kao ${code(":")} i ${code("[")}, ali su njihovi brojači nula, pa ih ${code("filter")} preskoči.</li>
        <li>${concept("with-capacity", "with_capacity")}(62) odmah zauzme dovoljno, pa spisak nikad ne raste i ne seli se.</li>
        <li>${concept("resize", "resize")} produži niz istim bajtom. To je jedno popunjavanje memorije, a ne n odvojenih dodavanja.</li>
        <li>${code("clear")} postavi dužinu na nulu, a zauzeta memorija ostaje. Odgovor je iste dužine kao ulaz, pa sigurno staje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 451, title: "Sort Characters By Frequency", difficulty: "Srednje", url: "https://leetcode.com/problems/sort-characters-by-frequency/",
    meta: {
      date: "2026-12-30",
      card: "grupisanje",
      summary: "Preuređivanje teksta tako da češći znakovi idu pre ređih, a isti stoje zajedno.",
      topics: ["Hash table", "Sorting", "Strings"],
      techniques: ["Counting", "Direct addressing", "Sorting", "Value buckets"],
      structures: ["Array", "String"],
      rust: ["enumerate", "resize", "rev", "Reverse", "sort_unstable_by_key", "String::from_utf8", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "tekst", size: 18 }],
      presets: [
        { label: "Isti broj, veliko i malo slovo", values: { s: "teleLotLte" } },
        { label: "LeetCode 1", values: { s: "tree" } },
        { label: "LeetCode 2", values: { s: "cccaaa" } },
        { label: "LeetCode 3", values: { s: "Aabb" } },
        { label: "Isprepleteni jednaki", values: { s: "abababcc" } },
        { label: "Samo jedan znak", values: { s: "7777777" } },
        { label: "Svi različiti", values: { s: "Rust459" } },
      ],
      parse(q) {
        const s = q.s.trim().replace(/^"(.*)"$/, "$1");
        if (!/^[A-Za-z0-9]+$/.test(s)) throw new Error("tekst: samo engleska slova i cifre, bez razmaka.");
        if (s.length > MAX_N) throw new Error(`tekst: za prikaz najviše ${MAX_N} znakova.`);
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), all = "aAbBeEtT0179zZ", kinds = 1 + r(all.length), first = r(all.length);
        return { s: Array.from({ length: 1 + r(MAX_N) }, () => all[(first + r(kinds)) % all.length]).join("") };
      },
      /** Nezavisno od scena: isti znakovi, svaki u jednoj grupi, a dužine grupa ne rastu. */
      valid({ s }, ans) {
        const groups = ans.match(/(.)\1*/g) ?? [];
        return [...ans].sort().join("") === [...s].sort().join("") && new Set(groups.map((g) => g[0])).size === groups.length && groups.every((g, i) => !i || groups[i - 1].length >= g.length);
      },
    },
    scenes: [task, sortText, buckets, sortLetters],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["mixed", "sva 62 znaka, neki češći"], ["few", "četiri različita znaka"], ["one", "samo jedan znak"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. U vreme ulazi i oslobađanje memorije odgovora.",
      verdictTitle: "Izabrano: uređivanje različitih znakova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : r < 1e6 ? `${num(Math.round(r / 100) / 10)} µs` : `${num(Math.round(r / 1e5) / 10)} ms`);
        const N = 500000, m = at("mixed", N), one = at("one", N), per = (n) => `${num(Math.round(at("mixed", n).sort_text / n))} ns`;
        const names = { sort_text: "uređivanje celog teksta", buckets: "kante" }, kinds = { mixed: "sva 62 znaka", few: "četiri znaka", one: "jedan znak" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.sort_letters * 0.97).map((k) => `${kinds[l]}, n = ${num(r.n)}: ${names[k]} ${t(r[k])} prema ${t(r.sort_letters)}`)));
        return `<p>Linearno, uz stalnu dodatnu memoriju. Najduži dozvoljen tekst, ${num(N)} znakova, rešava za ${t(m.sort_letters)}.</p>
        <ul><li><b>Zašto ne uređivanje celog teksta:</b> ${t(m.sort_text)} za isti ulaz, ${x(m.sort_text, m.sort_letters)} puta duže. Po jednom znaku je to ${per(10000)} kad je tekst dug 10.000 i ${per(N)} kad je dug ${num(N)}. Pošto je različitih malo, cena po znaku se sa dužinom malo menja, ali je visoka, jer se premešta svaki primerak.</li>
        <li><b>Zašto ne kante:</b> kad su svi znakovi prisutni razlika je umerena, ${t(m.buckets)} prema ${t(m.sort_letters)}. Kad je ceo tekst jedan znak, kanti ima koliko i znakova: ${t(one.buckets)} prema ${t(one.sort_letters)}, ${x(one.buckets, one.sort_letters)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Na tako kratkom tekstu nema šta da se uštedi, a tabela brojača se ipak cela pregleda.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta se uređuje, i koliko toga ima", `
          <table><thead><tr><th>rešenje</th><th>uređuje se</th><th>najviše članova</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>ceo tekst</td><td>svaki primerak</td><td>n = 500.000</td><td>tabela brojača</td></tr>
          <tr><td>kante</td><td>ništa, broj je adresa</td><td>do n + 1 kanti</td><td>do oko 12 MB</td></tr>
          <tr><td>različiti znakovi</td><td>svaki znak jednom</td><td>62</td><td>tabela i 62 bajta</td></tr></tbody></table>
          <p>Sva tri broje isto i na istom mestu. Razlikuje se samo šta rade posle toga.</p>`],
        ["Bolja složenost nije uvek ona na papiru", `
          <p>Kante su „pravo“ O(n), i kad se σ ne smatra stalnim. Uređivanje različitih je O(n + σ log σ). Kad se zna da je σ najviše 62, oba su O(n), i odlučuje ono što O zapis ne pokazuje: kante rade posao srazmeran <b>najčešćem</b> znaku, a uređivanje spiska posao srazmeran broju <b>različitih</b>.</p>`],
        ["Isto to u stvarnom programu", `
          <p>Pravilo „uredi grupe, a ne zapise“ važi šire. Kad iz dnevnika treba napisati poruke od najčešće ka najređoj, prebroj ih u mapi i uredi parove (poruka, broj). Uređivanje svih redova dnevnika po učestalosti njihove poruke radi isti posao mnogo skuplje, i lako izmeša poruke sa istim brojem.</p>
          <p>Kad treba samo prvih nekoliko, ne uređuju se ni svi parovi: vidi ${problem("0347", "top_k_frequent_elements", "", "Top K Frequent Elements")}. A isto brojanje, kad je važan i redosled iz ulaza, je u zadatku ${problem("0387", "first_unique_character", "", "First Unique Character")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Hip parova (broj, znak).</b> Često rešenje: svi parovi u ${concept("binaryheap", "BinaryHeap")}, pa se skidaju jedan po jedan. Pošto se skidaju svi, to je samo drugi način da se uredi isti spisak od najviše 62 člana. Hip bi imao smisla kad bi trebalo samo prvih k.</li>
          <li><b>Mapa umesto tabele.</b> Isti postupak, uz računanje heša za svaki znak. Potrebna je tek kad mogućih znakova nije malo.</li>
          <li><b>62 puta nađi najveći brojač.</b> Bez uređivanja i bez spiska, najviše 62 · 128 čitanja. I to je stalan broj, ali veći od uređivanja.</li></ul>`],
      ],
    },
  });
})();
