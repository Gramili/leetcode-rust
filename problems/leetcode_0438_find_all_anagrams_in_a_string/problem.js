// Find All Anagrams in a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const MAX_S = 18, MAX_P = 8, MAX_KINDS = 10;

  // ---------- račun ----------
  const count = (t) => [...t].reduce((m, c) => ({ ...m, [c]: (m[c] ?? 0) + 1 }), {});
  const kinds = (s, p) => [...new Set(p + s)].sort();
  const same = (a, b) => a.length === b.length && [...a].sort().join("") === [...b].sort().join("");
  const starts = (s, p) => range(Math.max(0, s.length - p.length + 1)).filter((i) => same(s.slice(i, i + p.length), p));
  const list = (a) => `[${a.join(", ")}]`;
  const final = (a) => (a.length ? `Odgovor je <b>${list(a)}</b>.` : "Odgovor je <b>prazan spisak</b>.");
  const many = (m) => Object.entries(m).filter(([, v]) => v).map(([c, v]) => `${v} × ${code(c)}`).join(", ");
  const TOO_LONG = "Obrazac je duži od teksta, pa nijedan deo teksta ne može da ima toliko slova.";

  // ---------- crtanje ----------
  const CW = 38, label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SX = (s) => (W - s.length * CW) / 2;
  /** Tekst sa mestima ispod; `win` je [od, do) i dobija stanje `state`, a `look` ima prednost. */
  const text = (s, { win, state = "active", look = {} } = {}) => s.split("").flatMap((c, i) => [
    mark.cell("s" + i, SX(s) + i * CW, 40, CW - 4, 36, c, { size: 19, state: look[i] ?? (win && i >= win[0] && i < win[1] ? state : "idle") }),
    label("si" + i, SX(s) + i * CW + (CW - 4) / 2, 92, i, { anchor: "middle", size: 11 })]);
  const pattern = (p, y, state = "seen") => [label("pl", 24, y + 22, "p"), ...[...p].map((c, i) => mark.cell("p" + i, 180 + i * CW, y, CW - 4, 32, c, { size: 17, state }))];
  const TX = 180, TW = 50;
  /** Tabela po slovima: zaglavlje i redovi { name, of: slovo -> broj, look: slovo -> stanje }. */
  const table = (cols, y, rows) => [label("th", 24, y + 18, "slovo"), ...cols.map((c, i) => mark.text("th" + i, TX + i * TW + 23, y + 18, c, { anchor: "middle", cls: "strong", size: 16 })),
    ...rows.flatMap((r, k) => [label("tr" + k, 24, y + 50 + k * 38, r.name), ...cols.map((c, i) => mark.cell(`t${k}_${c}`, TX + i * TW, y + 28 + k * 38, 46, 32, show(r.of[c] ?? 0), { size: 16, state: r.look?.(c) ?? (r.of[c] ? "seen" : "dim") }))])];
  const foundLine = (y, found, done) => mark.text("found", W / 2, y, `found = ${list(found)}`, { anchor: "middle", cls: done ? "strong" : "label", size: 16 });
  const head = (t) => mark.text("head", W / 2, 22, t, { anchor: "middle", cls: "label", size: 14 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti broj svakog slova, bilo kojim redom", height: 330,
    lead: "Dati su tekst <code>s</code> i obrazac <code>p</code>. Traže se sva mesta na kojima počinje deo teksta sastavljen od tačno istih slova kao obrazac, u bilo kom redosledu.",
    frames({ s, p }) {
      const f = [], m = p.length, hits = starts(s, p), all = Math.max(0, s.length - m + 1);
      f.push({ head: "tekst i obrazac", say: `Tekst ima ${letters(s.length)}, a obrazac ${letters(m)}. Redosled slova u obrascu nije važan, pa je od njega potrebno samo ovo: ${many(count(p))}.` });
      if (!all) f.push({ head: `obrazac je duži: ${m} prema ${s.length}`, dimP: true, say: `${TOO_LONG} Nema šta da se poredi.` });
      else {
        f.push({ win: [0, m], head: `delova dužine ${m} ima ${all}`, part: s.slice(0, m), say: `Deo mora da ima isto toliko slova, dakle ${m}. Takvih delova je ${all}: od mesta 0 do mesta ${all - 1}. Prvi je ${code(s.slice(0, m))}.` });
        const first = hits[0], next = hits.find((h, i) => i && h - hits[i - 1] < m), before = next == null ? null : hits[hits.indexOf(next) - 1];
        if (first != null) f.push({ win: [first, first + m], state: "found", part: s.slice(first, first + m), head: "brojevi su isti: anagram", say: `Deo ${code(s.slice(first, first + m))} od mesta ${first} ima baš ta slova. To je anagram obrasca, pa ${first} ide u odgovor.` });
        if (next != null) f.push({ win: [next, next + m], state: "found", part: s.slice(next, next + m), head: `mesta ${before} i ${next} dele slova`, say: `Anagram je i deo od mesta ${next}, iako deli slova sa prethodnim pogotkom. <b>Pojavljivanja smeju da se preklapaju</b>, pa se posle pogotka ne preskače ništa.` });
        const set = (t) => [...new Set(t)].sort().join(""), near = range(all).find((i) => !hits.includes(i) && set(s.slice(i, i + m)) === set(p));
        if (near != null) f.push({ win: [near, near + m], state: "compare", part: s.slice(near, near + m), head: "ista slova, ali ne isti brojevi", say: `<b>Zamka:</b> ${code(s.slice(near, near + m))} od mesta ${near} ima ista slova kao obrazac, ali ne isto puta. Nije dovoljno da se slova poklapaju, moraju i brojevi.` });
        const alien = [...s].findIndex((c) => !p.includes(c));
        if (alien >= 0) f.push({ look: { [alien]: "compare" }, head: `slovo ${s[alien]} ne postoji u obrascu`, say: `Slova ${code(s[alien])} u obrascu nema. Nijedan deo koji ga sadrži ne može da bude anagram${m > 1 ? ", ma gde ono u njemu stajalo" : ""}.` });
      }
      f.push({ hits, done: true, head: "početni položaji svih anagrama", answer: hits, say: `${final(hits)}${hits.length ? " To su mesta na kojima delovi <b>počinju</b>." : ""}` });
      return f;
    },
    draw(f, { s, p }) {
      const look = f.done ? Object.fromEntries(f.hits.map((h) => [h, "found"])) : f.look ?? {}, cols = kinds(s, p), need = count(p), have = f.part && count(f.part);
      return [head(f.head), ...text(s, { win: f.win, state: f.state, look }), ...pattern(p, 116, f.dimP ? "compare" : "seen"),
        ...(f.done ? [foundLine(200, f.hits, true)] : table(cols, 172, [{ name: "u obrascu", of: need }, ...(have ? [{ name: "u delu", of: have, look: (c) => ((have[c] ?? 0) !== (need[c] ?? 0) ? "compare" : have[c] ? "found" : "dim") }] : [])]))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Anagram je reč dobijena premeštanjem slova: od ${code("abc")} nastaju ${code("cba")}, ${code("bac")} i tako dalje. U dužem tekstu treba naći svako mesto od kog počinje neki anagram obrasca.</p>
        <pre>s = "cbaebabacd", p = "abc"   ->  [0, 6]     cba i bac
s = "abab",       p = "ab"    ->  [0, 1, 2]  ab, ba i ab</pre>`],
      ["Ključno zapažanje", `
        <p>Dve reči su anagrami tačno kad imaju isti broj svakog slova. To pokazuje zadatak ${problem("0242", "valid_anagram", "Valid Anagram")}. Zato se od obrasca pamti 26 brojeva, a pitanje postaje: koji delovi dužine m imaju tih istih 26 brojeva?</p>
        <p>Susedni delovi se razlikuju u samo dva slova: jedno izađe levo, jedno uđe desno. Njihovi brojevi su skoro isti, pa se ne moraju računati iznova.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst i obrazac imaju od 1 do 30.000 slova, samo malih engleskih.</li>
        <li>Redosled mesta u odgovoru nije propisan. Sva rešenja ovde ih daju rastuće, jer idu sleva nadesno.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Obrazac duži od teksta.</b> To je dozvoljen ulaz, a odgovor je prazan spisak. Izraz ${code("s.len() - p.len()")} tada oduzima veći broj od manjeg. Nad tipom ${code("usize")} to je greška.</li>
        <li><b>Preklapanje.</b> Posle pogotka na mestu 0 sledeći može da bude već na mestu 1.</li>
        <li><b>Skup slova umesto brojeva.</b> ${code("aab")} i ${code("abb")} imaju ista slova, a nisu anagrami.</li></ul>`],
      ["Srodni zadaci", `
        <ul><li>${problem("0049", "group_anagrams", "Group Anagrams")} grupiše cele reči po istim brojevima slova.</li>
        <li>${problem("0076", "minimum_window", "Minimum Window Substring")} traži najkraći deo koji sadrži <b>bar</b> sva slova. Višak je tamo dozvoljen, pa se dužina prozora menja.</li>
        <li>${problem("0030", "concatenation_substring", "Substring with Concatenation")} je isti zadatak u kom su slova zamenjena rečima.</li></ul>`],
    ],
  };

  // ---------- 1. svaki deo iznova ----------
  const each = {
    id: "iznova", tab: "1. Svaki deo iznova", name: "Svaki deo iznova", file: "count_each", technique: ["Brute force", "Counting", "Direct addressing"], title: "Prebroj slova u svakom delu, od nule", height: 330,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki početak se uzme deo dug kao obrazac, prebroje se slova u njemu i uporede sa brojevima obrasca. Zatim se sve baci, i sledeći deo broji ispočetka.",
    pro: "Kratko i očigledno tačno; za obrazac od nekoliko slova sasvim dovoljno", con: "Slovo iz sredine teksta se pročita onoliko puta koliko je obrazac dugačak",
    why: [["Prednost", "Kod ponavlja definiciju, pa nema stanja koje može da se pokvari."], ["Mana", "Kad je obrazac dug kao pola teksta, posao raste sa kvadratom dužine."]],
    frames({ s, p }) {
      const f = [], m = p.length, found = [], all = Math.max(0, s.length - m + 1);
      let read = 0;
      f.push({ found: [], read, hl: ["let need = counts(p.as_bytes());"], say: `Slova obrasca se prebroje jednom: ${many(count(p))}. S tim se poredi svaki deo.` });
      range(all).forEach((i) => {
        const part = s.slice(i, i + m), ok = same(part, p), have = count(part), need = count(p);
        read += m;
        if (ok) found.push(i);
        const bad = Object.keys({ ...need, ...have }).sort().find((c) => (have[c] ?? 0) !== (need[c] ?? 0));
        f.push({ win: [i, i + m], ok, have, found: [...found], read, hl: ok ? ["found.push(start as i32);"] : ["if counts(part) == need {"],
          say: `${i === 0 ? `Prvi deo je ${code(part)}. Pročitano slova: ${m}.` : i === 1 ? `Deo od mesta 1 je ${code(part)}. ${m > 1 ? `Zajedničko sa prethodnim delom je sve osim po jednog slova, a broji se ponovo svih ${m}.` : "Ovde deo ima samo jedno slovo, pa se ništa ne ponavlja."}` : `Mesto ${i}: ${code(part)}.`} ${ok ? `Svi brojevi se slažu, pa se mesto ${i} upisuje.` : `Slova ${code(bad)} ima ${have[bad] ?? 0}, a treba ${need[bad] ?? 0}.`}` });
      });
      f.push({ found, read, done: true, answer: found, hl: all ? ["pub fn find_anagrams"] : ["for (start, part) in s.as_bytes().windows(p.len()).enumerate() {"], say: `${all ? `Delova je bilo ${all}, i pročitano je ${letters(read)} teksta, iako ih on ima samo ${s.length}.` : `${TOO_LONG} ${code("windows")} zato ne daje nijedan deo, i petlja se ne izvrši nijednom.`} ${final(found)}` });
      return f;
    },
    draw(f, { s, p }) {
      const need = count(p);
      return [head(`pročitano slova iz teksta: ${f.read}`), ...text(s, { win: f.win, state: f.ok ? "found" : "active", look: f.done ? Object.fromEntries(f.found.map((h) => [h, "found"])) : {} }), ...pattern(p, 112),
        ...table(kinds(s, p), 160, [{ name: "need, u obrascu", of: need }, ...(f.have ? [{ name: "u ovom delu", of: f.have, look: (c) => ((f.have[c] ?? 0) !== (need[c] ?? 0) ? "compare" : f.have[c] ? "found" : "dim") }] : [])]), foundLine(300, f.found, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Definicija se samo prepiše u kod. Brojevi slova su ${concept("kanonski-oblik", "kanonski oblik")} reči: isti su kod svih anagrama, a različiti kod svih ostalih. Umesto brojanja se slova mogu i urediti, pa uporediti tekstovi. Ideja je ista, a posla po delu malo više.</p>`],
      ["Zašto je tačno", `
        <p>${concept("windows", "windows")} redom daje svaki deo dužine m, i nijedan drugi. Za svaki se proverava baš ono što definicija traži, pa ništa ne može da se preskoči.</p>`],
      ["Složenost", `
        <p>Neka je n dužina teksta, a m dužina obrasca. <b>Vreme, O(m · n)</b>: delova ima n − m + 1, a svaki ima m slova. Najviše posla je kad je m oko n / 2: za 30.000 slova je to 225 miliona čitanja. Na svaki deo dolazi i popunjavanje i poređenje 26 brojeva.</p>
        <p><b>Memorija, O(1)</b> pored odgovora: dva puta po 26 brojeva, ma koliki bio ulaz.</p>`],
      ["Šta se radi uzalud", `
        <p>Deo od mesta 5 i deo od mesta 6 imaju zajedničko sve osim po jednog slova. Ovo rešenje taj zajednički komad broji ponovo za svaki početak koji ga pokriva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("windows(k)")} za isečak kraći od k ne daje ništa. Zato obrazac duži od teksta ne traži poseban uslov. Za k = 0 bi prekinuo program, ali je obrazac uvek dugačak bar jedno slovo.</li>
        <li>Nizovi stalne dužine se porede sa ${code("==")}, polje po polje.</li>
        <li>${code("byte - b'a'")} je redni broj slova. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: slovo je samo svoje mesto u tabeli.</li></ul>`],
    ],
  };

  // ---------- 2. prozor stalne širine ----------
  const fixed = {
    id: "stalna_sirina", tab: "2. Stalna širina", name: "Prozor stalne širine", file: "fixed_window", best: true, technique: ["Sliding window", "Counting", "Direct addressing"], title: "Jedno slovo izađe, jedno uđe", height: 330,
    time: "O(m + n)", space: "O(1)",
    lead: "Za svako slovo se pamti koliko ga prozoru fali. Uz to se pamti još samo jedan broj: koliko slova <b>nije</b> na nuli. Kad je on nula, prozor je anagram.",
    pro: "Isti, mali posao za svako mesto, bez unutrašnje petlje; na slučajnim slovima najbrže od tri", con: "Broj neusaglašenih slova mora da se popravi tačno, i pre i posle promene",
    why: [["Zašto je izabrano", "Linearno je, a na slučajnim slovima u merenju brže od prozora bez viška, jer nema petlju nepoznate dužine."], ["Ključ", "Pitanje „da li je svih 26 na nuli“ zamenjuje jedan brojač."]],
    frames({ s, p }) {
      const f = [], m = p.length, found = [];
      if (m > s.length) {
        f.push({ found, lack: count(p), wrong: Object.keys(count(p)).length, hl: ["if width > text.len() {"], say: `${TOO_LONG} To se proverava pre svega.` });
        f.push({ found, done: true, answer: [], hl: ["return Vec::new();"], say: `Prvi prozor ne može ni da se iseče, pa se odmah vraća rezultat. ${final([])}` });
        return f;
      }
      const lack = count(p), bad = () => Object.values(lack).filter((v) => v !== 0).length, bump = (c, d) => { lack[c] = (lack[c] ?? 0) + d; };
      const snap = (o) => f.push({ lack: { ...lack }, wrong: bad(), found: [...found], ...o });
      snap({ hl: ["let mut lack = [0_i32; 26];"], say: `Prozor je prazan, pa mu fali sve iz obrasca: ${many(lack)}.` });
      for (const c of s.slice(0, m)) bump(c, -1);
      if (!bad()) found.push(0);
      const minus = Object.keys(lack).find((c) => lack[c] < 0);
      snap({ win: [0, m], hl: ["let mut wrong = lack.iter().filter(|&&count| count != 0).count();", ...(bad() ? [] : ["found.push(0);"])], say: `Prvih ${letters(m)} uđe odjednom, i svako smanji svoj broj za jedan.${minus ? ` Kod ${code(minus)} je ispod nule: to je <b>višak</b>.` : ""} ${bad() ? `Slova koja nisu na nuli: ${bad()}.` : "Sva slova su na nuli, dakle ništa ne fali i ničega nema previše. Mesto 0 je pogodak."}` });
      let toldOut = false, toldSame = false;
      for (let i = 1; i + m <= s.length; i++) {
        const out = s[i - 1], into = s[i + m - 1];
        const was = bad();
        bump(out, 1);
        snap({ win: [i, i + m - 1], out: i - 1, touched: out, hl: ["let slot = &mut lack[usize::from(left - b'a')];", "*slot += 1;"], say: `Izlazi ${code(out)} sa mesta ${i - 1}, pa ga prozoru fali jedno više: ${show(lack[out])}. ${lack[out] === 0 ? "Bio je to višak, i sada je tačno." : lack[out] === 1 ? `Bilo je na nuli, pa se broj neusaglašenih penje sa ${was} na ${bad()}.` : "I pre toga nije bilo na nuli, pa se broj neusaglašenih ne menja."}${toldOut ? "" : " Gleda se samo ovo jedno slovo, ostalih 25 se nije pomerilo."}` });
        toldOut = true;
        const mid = bad();
        bump(into, -1);
        if (!bad()) found.push(i);
        const cycle = out === into && !toldSame; if (cycle) toldSame = true;
        snap({ win: [i, i + m], into: i + m - 1, touched: into, hit: !bad(), hl: ["let slot = &mut lack[usize::from(right - b'a')];", "*slot -= 1;", ...(bad() ? [] : ["found.push(start);"])], say: `Ulazi ${code(into)} sa mesta ${i + m - 1}: ${show(lack[into])}. ${cycle ? "Isto slovo je izašlo i ušlo, pa je stanje kao pre pomeranja. " : ""}${bad() ? `${mid === bad() ? "Neusaglašenih je i dalje" : "Neusaglašenih je sada"} ${bad()}, pa mesto ${i} nije pogodak.` : `Neusaglašenih nema, i mesto ${i} je pogodak.`}` });
      }
      snap({ done: true, answer: [...found], hl: ["pub fn find_anagrams"], say: `Prozor je stigao do kraja. ${final(found)} Svako slovo je ušlo najviše jednom i izašlo najviše jednom, a nijednom se nije gledalo svih 26 brojeva posle prvog prozora.` });
      return f;
    },
    draw(f, { s, p }) {
      const look = f.done ? Object.fromEntries(f.found.map((h) => [h, "found"])) : { ...(f.out == null ? {} : { [f.out]: "ghost" }), ...(f.into == null || f.hit ? {} : { [f.into]: "compare" }) };
      return [head(f.done ? "gotovo" : `prozor širok ${p.length}`), ...text(s, { win: f.done ? undefined : f.win, state: f.wrong ? "active" : "found", look }), ...pattern(p, 112),
        ...(f.lack ? [...table(kinds(s, p), 160, [{ name: "lack: koliko fali", of: f.lack, look: (c) => (c === f.touched ? "active" : f.lack[c] ? "compare" : "seen") }]), label("wr", W / 2, 260, `wrong = ${f.wrong}: toliko slova nije na nuli`, { anchor: "middle", size: 15 })] : []), foundLine(300, f.found, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Deo dužine m je ${concept("klizni-prozor", "prozor")} koji se pomera za po jedno mesto. Brojevi slova se ne računaju, nego popravljaju: jedno slovo manje levo, jedno više desno. Umesto dve tabele se čuva samo njihova razlika, ${code("lack")}: traženo minus prisutno.</p>
        <p>Ostaje poređenje. Svih 26 brojeva bi moralo da se pogleda posle svakog koraka. Ali korak menja najviše dva od njih, pa je dovoljno znati <b>koliko</b> ih nije nula.</p>`],
      ["Kako se brojač neusaglašenih popravlja", `
        <p>Promena jednog broja ima četiri moguća ishoda:</p>
        <table><thead><tr><th>pre</th><th>posle</th><th>wrong</th></tr></thead><tbody>
        <tr><td>nula</td><td>nije nula</td><td>+1</td></tr>
        <tr><td>nije nula</td><td>nula</td><td>−1</td></tr>
        <tr><td>nije nula</td><td>nije nula</td><td>isto</td></tr>
        <tr><td>nula</td><td>nula</td><td>nemoguće, jer se broj promenio</td></tr></tbody></table>
        <p>Kod to radi bez ijednog ${code("if")}: pre promene doda 1 ako je nula, a posle promene oduzme 1 ako je nula.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog upisa ${code("lack[c]")} je tačno broj slova c u obrascu minus broj u prozoru, jer se svaki ulazak i izlazak zabeleži. ${code("wrong")} je broj slova kod kojih ta razlika nije nula. Kad je ${code("wrong")} nula, svi brojevi se slažu, a to je definicija anagrama. Važi i obrnuto, pa se nijedan pogodak ne propušta.</p>`],
      ["Kad isto slovo izađe i uđe", `
        <p>Ako je levo slovo jednako novom, prvi deo koraka pokvari broj, a drugi ga odmah popravi. Zato se ${code("wrong")} proverava tek kad se završe <b>obe</b> promene. Provera između njih bi gledala prozor sa jednim slovom manje. On nikad nije anagram, jer mu slovo fali.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: m koraka za prvi prozor i n − m pomeranja, svako sa dve promene. <b>Memorija, O(1)</b> pored odgovora: 26 brojeva i jedan brojač.</p>`],
      ["Zamka: obrazac duži od teksta", `
        <p>Isečak ${code("&text[width..]")} bi tada počinjao iza kraja teksta i prekinuo program. Zato provera stoji na prvom mestu. Kad su dužine jednake, isečak je prazan, petlja se preskoči, i ostaje samo provera prvog prozora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("text.iter().zip(&text[width..])")} daje parove slova udaljenih tačno za širinu prozora: ono koje izlazi i ono koje ulazi. ${concept("zip", "zip")} staje kad se kraći završi, pa indeks nije potreban.</li>
        <li>${code("usize::from(*slot == 0)")} od istine pravi 1, a od neistine 0.</li>
        <li>Brojevi su ${code("i32")}, jer višak ide ispod nule. ${code("start")} dobija isti tip zato što se upisuje u ${code("Vec<i32>")}, pa pretvaranje nije potrebno.</li></ul>`],
    ],
  };

  // ---------- 3. prozor bez viška ----------
  const flexible = {
    id: "bez_viska", tab: "3. Bez viška", name: "Prozor bez viška", file: "no_surplus", technique: ["Sliding window", "Counting", "Direct addressing"], title: "Nijedno slovo suvišno, a dug kao obrazac", height: 330,
    time: "O(m + n)", space: "O(1)",
    lead: "Prozor sme da ima manje slova od obrasca, ali nikad više nego što obrazac ima tog slova. Kad novo slovo napravi višak, levi kraj izbacuje dok višak ne nestane. Prozor dug kao obrazac je tada anagram.",
    pro: "Jedna tabela i jedan uslov; obrazac duži od teksta ne traži posebnu proveru", con: "Koliko će slova izaći u jednom koraku ne zna se unapred, a to usporava procesor",
    why: [["Prednost", "Najkraći kod od linearnih, i isti kostur kao kod drugih zadataka sa prozorom."], ["Mana", "Na slučajnim slovima sporije od prozora stalne širine, iako je broj koraka sličan."]],
    frames({ s, p }) {
      const f = [], m = p.length, room = count(p), found = [];
      let start = 0, toldMax = false, toldHit = false, toldAlien = false;
      const snap = (o) => f.push({ room: { ...room }, found: [...found], ...o });
      snap({ win: [0, 0], hl: ["let mut room = [0_i32; 26];"], say: `${code("room")} kaže koliko primeraka svakog slova prozor još sme da primi. Na početku je to ceo obrazac: ${many(room)}. Sva ostala slova imaju nulu.` });
      for (let i = 0; i < s.length; i++) {
        const c = s[i], alien = !p.includes(c);
        room[c] = (room[c] ?? 0) - 1;
        const over = room[c] < 0;
        if (over) {
          snap({ win: [start, i + 1], at: i, touched: c, hl: ["room[letter] -= 1;"], say: `Ulazi ${code(c)} sa mesta ${i}, a mesta za njega nema: ${show(room[c])}. ${alien && !toldAlien ? "Tog slova u obrascu uopšte nema, pa će levi kraj morati da pređe i preko njega." : toldMax ? "Ono je višak." : "Višak je baš ovo slovo, jer su pre njega sva bila u redu."}` });
          toldMax = true; if (alien) toldAlien = true;
          const from = start;
          while (room[c] < 0) { room[s[start]]++; start++; }
          const gone = s.slice(from, start), hit = i + 1 - start === m;
          if (hit) found.push(start);
          snap({ win: [start, i + 1], gone: [from, start], touched: c, hit, hl: ["while room[letter] < 0 {", ...(hit ? ["found.push(start as i32);"] : [])], say: `Levi kraj izbacuje ${code(gone)}${gone.length > 1 ? `, ${letters(gone.length)}, dok ne izađe jedno ${code(c)}` : ""}. ${start === i + 1 ? "Prozor je ostao prazan, i kreće se iza ovog slova." : `Ostaje ${code(s.slice(start, i + 1))}.`}${hit ? ` Dugačak je ${m}, pa je mesto ${start} pogodak.` : ""}` });
        } else {
          const hit = i + 1 - start === m;
          if (hit) found.push(start);
          snap({ win: [start, i + 1], at: i, touched: c, hit, hl: hit ? ["if end - start == p.len() {", "found.push(start as i32);"] : ["room[letter] -= 1;"], say: `Ulazi ${code(c)} sa mesta ${i}, i za njega ima mesta. ${hit ? `Prozor ima ${letters(m)}. ${toldHit ? "" : "Viška nema, a ukupno ih je koliko u obrascu, pa ne može ni da fali nijedno. "}Mesto ${start} je pogodak.` : `Prozor ima ${i + 1 - start} od ${m}.`}` });
          if (hit) toldHit = true;
        }
      }
      snap({ done: true, answer: [...found], hl: ["pub fn find_anagrams"], say: `Tekst je pročitan. ${final(found)} Desni kraj je napravio ${s.length} ${plural(s.length, "korak", "koraka", "koraka")}, a levi ukupno ${start}.${m > s.length ? ` Prozor nikad nije stigao do ${letters(m)}, pa pogotka nije ni moglo da bude.` : ""}` });
      return f;
    },
    draw(f, { s, p }) {
      const [a, b] = f.win ?? [0, 0], look = f.done ? Object.fromEntries(f.found.map((h) => [h, "found"])) : { ...Object.fromEntries(range(f.gone ? f.gone[1] - f.gone[0] : 0).map((i) => [f.gone[0] + i, "ghost"])), ...(f.room[f.touched] < 0 ? { [f.at]: "compare" } : {}) };
      return [head(f.done ? "gotovo" : `dužina prozora: ${b - a}, a traži se ${p.length}`), ...text(s, { win: f.done ? undefined : f.win, state: f.hit ? "found" : "active", look }), ...pattern(p, 112),
        ...table(kinds(s, p), 160, [{ name: "room: još staje", of: f.room, look: (c) => (f.room[c] < 0 ? "compare" : c === f.touched ? "active" : f.room[c] ? "seen" : "dim") }]), foundLine(300, f.found, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da prozor uvek ima m slova, pa da se pita da li su prava, ovde su slova uvek prava, pa se pita da li ih ima m. Pravilo koje prozor nikad ne krši: od svakog slova ima najviše onoliko koliko i obrazac.</p>`],
      ["Zašto je dovoljno pogledati dužinu", `
        <p>Neka prozor nema višak. Saberi po svim slovima: broj u prozoru je za svako slovo manji ili jednak broju u obrascu. Ako su i ukupne dužine jednake, nijedna razlika ne može da bude stvarna, jer bi zbir tada bio manji. Dakle brojevi su isti, i prozor je anagram.</p>`],
      ["Zašto se nijedan pogodak ne propušta", `
        <p>Posle svakog koraka prozor je <b>najduži</b> deo bez viška koji se završava na tom mestu: levi kraj staje čim višak nestane, a početak koji je jednom odbačen ima višak i sa svakim sledećim slovom. Anagram koji se tu završava i sam nema višak, pa prozor nije kraći od njega. Duži od m ne može da bude, opet zbog viška. Zato je to baš on.</p>`],
      ["Slovo kog u obrascu nema", `
        <p>Za njega u ${code("room")} stoji nula, pa svaki ulazak napravi višak. Levi kraj izbacuje sve redom, na kraju i samo to slovo, i prozor ostane prazan. Poseban uslov ne treba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>. Petlja je u petlji, ali levi kraj ide samo napred i ne prelazi desni. Svako slovo jednom uđe i najviše jednom izađe. <b>Memorija, O(1)</b> pored odgovora: jedna tabela od 26 brojeva.</p>`],
      ["Zašto je sporije od prozora stalne širine", `
        <p>Broj izbačenih slova je u svakom koraku drugačiji: nijedno, jedno ili nekoliko. Procesor unapred pogađa hoće li se petlja ponoviti, i na slučajnim slovima često promaši. Na to ukazuje i merenje: kad je ceo tekst jedno isto slovo, posle prvih m koraka uvek izlazi tačno jedno, i razlika se skoro izgubi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(1..).zip(text)")} broji od jedan, pa je ${code("end")} mesto iza poslednjeg slova, a dužina prosto ${code("end - start")}.</li>
        <li>Unutrašnja petlja ne proverava da li je ${code("start")} prešao ${code("end")}. Ne može: najkasnije kad izađe samo novo slovo, višak je nestao.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 438, title: "Find All Anagrams in a String", difficulty: "Srednje", url: "https://leetcode.com/problems/find-all-anagrams-in-a-string/",
    meta: {
      date: "2026-12-30",
      card: "tekst-u-tekstu",
      summary: "Sva mesta u tekstu na kojima počinje neki anagram obrasca; delovi smeju da se preklapaju.",
      topics: ["Hash table", "Sliding window", "Strings"],
      techniques: ["Brute force", "Counting", "Direct addressing", "Sliding window"],
      structures: ["Array", "String", "Vec"],
      rust: ["as_bytes", "enumerate", "windows", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 22 }, { id: "p", label: "p", size: 10 }],
      presets: [
        { label: "Preklapanje i zamka sa brojevima", values: { s: "abbabxbaba", p: "abb" } },
        { label: "LeetCode 1", values: { s: "cbaebabacd", p: "abc" } },
        { label: "LeetCode 2: preklopljeni", values: { s: "abab", p: "ab" } },
        { label: "Obrazac duži od teksta", values: { s: "ab", p: "aba" } },
        { label: "Jedno slovo, svuda pogodak", values: { s: "aaaaaa", p: "aaa" } },
        { label: "Bez pogotka", values: { s: "aabaacaa", p: "abc" } },
      ],
      parse(q) {
        const s = q.s.trim(), p = q.p.trim();
        for (const [name, t, top] of [["s", s, MAX_S], ["p", p, MAX_P]]) if (!new RegExp(`^[a-z]{1,${top}}$`).test(t)) throw new Error(`${name}: za prikaz treba od 1 do ${top} malih engleskih slova.`);
        if (kinds(s, p).length > MAX_KINDS) throw new Error(`Za prikaz sme da bude najviše ${MAX_KINDS} različitih slova.`);
        return { s, p };
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * 5), make = (n) => Array.from({ length: n }, () => "abcde"[Math.floor(rnd() * k)]).join("");
        return { s: make(1 + Math.floor(rnd() * MAX_S)), p: make(1 + Math.floor(rnd() * 5)) };
      },
      /** Nezavisno od scena: iz dela se precrtava slovo po slovo obrasca, i ništa ne sme da ostane. */
      valid({ s, p }, ans) {
        const good = (i) => i + p.length <= s.length && [...p].reduce((rest, c) => (rest.includes(c) ? rest.replace(c, "") : rest + "?"), s.slice(i, i + p.length)) === "";
        return String(ans) === String(range(s.length).filter(good));
      },
    },
    scenes: [task, each, fixed, flexible],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["letters", "26 slova, obrazac od 10"], ["few", "3 slova, obrazac od 10"], ["half", "26 slova, obrazac pola teksta"], ["same", "jedno slovo, obrazac pola teksta"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst i obrazac, isečen iz tog teksta i ispremeštan. Brojanje iznova za dugačak obrazac i bar 10.000 slova ima samo tri merenja. U vreme ulazi i oslobađanje oba teksta, jednako za sva rešenja.",
      verdictTitle: "Izabrano: prozor stalne širine",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 30000, a = at("letters", N), w = at("few", N), h = at("half", N), o = at("same", N), names = { count_each: "svaki deo iznova", no_surplus: "prozor bez viška" };
        const kindsOf = { letters: "26 slova", few: "tri slova", half: "obrazac pola teksta", same: "jedno slovo" };
        const loses = Object.keys(kindsOf).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.fixed_window * 0.97).map((k) => `${names[k]}, ${kindsOf[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.fixed_window)}`)));
        return `<p>O(m + n) vremena i 26 brojeva memorije. Za najduži dozvoljen tekst, 30.000 slova, i obrazac od 10 treba mu ${t(a.fixed_window)}.</p>
        <ul><li><b>Zašto ne svaki deo iznova:</b> sa obrascem od 10 slova je ${x(a.count_each, a.fixed_window)} puta sporije. Kad je obrazac dug kao pola teksta, traje ${t(h.count_each)} prema ${t(h.fixed_window)}.</li>
        <li><b>Zašto ne prozor bez viška:</b> ista složenost, a za 30.000 slova ${x(a.no_surplus, a.fixed_window)} puta sporije sa 26 različitih slova i ${x(w.no_surplus, w.fixed_window)} puta sa tri. Na tekstu od jednog slova, gde je svaki korak isti, odnos je ${x(o.no_surplus, o.fixed_window)}.</li>
        <li><b>Koliko vredi brojač neusaglašenih:</b> isti prozor koji u svakom koraku poredi svih 26 brojeva traje ${t(a.compare_tables)} umesto ${t(a.fixed_window)}.</li>
        <li><b>Šta je brže, a nije izabrano:</b> zbir slučajnih brojeva po slovima, ${t(a.letter_sum)}. Bez potvrde može da prijavi pogodak kog nema, a sa potvrdom svakog pogotka je u najgorem slučaju opet O(m · n). Vidi odeljak ispod.</li>
        <li><b>Gde izabrano gubi</b> od rešenja sa stranice, za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom obliku i veličini."}</li></ul>`;
      },
      article: [
        ["Dva načina da se čuva prozor", `
          <table><thead><tr><th>rešenje</th><th>šta uvek važi</th><th>šta se proverava</th><th>slova koja izađu po koraku</th></tr></thead><tbody>
          <tr><td>svaki deo iznova</td><td>ništa se ne čuva</td><td>svih 26 brojeva</td><td>nema prozora</td></tr>
          <tr><td>stalna širina</td><td>dužina je m</td><td>da li su slova prava</td><td>tačno jedno</td></tr>
          <tr><td>bez viška</td><td>slova su prava</td><td>da li je dužina m</td><td>od nule do m</td></tr></tbody></table>
          <p>Kad je dužina onoga što se traži poznata unapred, prirodan je prvi oblik. Drugi postaje neophodan kad nije, kao u zadatku ${problem("0076", "minimum_window", "Minimum Window Substring")}.</p>`],
        ["Ceo prozor kao jedan broj, i sudari", `
          <p>Svakom slovu se dodeli broj, a prozor je zbir brojeva svojih slova. Premeštanje ne menja zbir, a pomeranje prozora je jedno oduzimanje i jedno sabiranje. Pitanje je kada dva <b>različita</b> prozora imaju isti zbir.</p>
          <ul><li><b>Redni brojevi slova ne valjaju.</b> ${code("ad")} i ${code("bc")} imaju isti zbir, 1 + 4 = 2 + 3.</li>
          <li><b>Slučajni brojevi od 64 bita</b> čine sudar vrlo malo verovatnim, ali ne i nemogućim. Kad su upisani u program, neko ko ih zna može i namerno da ga napravi.</li>
          <li><b>Proizvod prostih brojeva</b> je tačan dok staje u tip. Za obrazac od 30.000 slova ne staje ni približno, a ostatak opet može da se poklopi.</li>
          <li><b>Potvrda</b> brojanjem kod svakog istog zbira vraća tačnost. Ali kad je pogodak na svakom mestu, kao u tekstu od samih ${code("a")}, potvrđuje se svaki, i to je prvo rešenje.</li></ul>
          <p>Isti postupak, sa rečima umesto slova i sa potvrdom, stoji u zadatku ${problem("0030", "concatenation_substring", "Substring with Concatenation")}.</p>`],
        ["Kad slova nisu samo mala engleska", `
          <p>Za bilo koje bajtove je dovoljna tabela od 256 brojeva. Za srpska slova bajt nije slovo, jer č ili ž zauzimaju po dva. Tada se tekst prvo pretvori u ${code("Vec<char>")}, a brojači stoje u ${concept("hashmap", "HashMap")}. Brojač neusaglašenih tada vredi još više, jer bi poređenje dve mape bilo mnogo skuplje od poređenja 26 brojeva.</p>
          <p>Element ne mora da bude slovo ni inače. Isti kod nalazi mesta u dnevniku na kojima su se u nizu dogodili isti događaji, svaki isti broj puta, a bilo kojim redom.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje svakog dela.</b> Uređena slova umesto brojeva. Isto računanje iznova kao prvo rešenje, uz još i cenu uređivanja.</li>
          <li><b>Poređenje svih 26 brojeva u svakom koraku.</b> To je izabrano rešenje bez brojača neusaglašenih. Izmereno je kao merilo.</li>
          <li><b>Brojač slova koja još fale</b> umesto brojača neusaglašenih, kao u zadatku 76. Radi i ovde: prozor širine m kome ništa ne fali ne može da ima ni višak.</li>
          <li><b>Preskakanje preko stranih slova.</b> Tekst se podeli na mestima slova kojih u obrascu nema, pa se svaki komad obradi zasebno. Pomaže samo kad je takvih slova mnogo.</li></ul>`],
      ],
    },
  });
})();
