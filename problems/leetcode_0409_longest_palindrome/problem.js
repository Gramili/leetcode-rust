// Longest Palindrome: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 11, UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", LOWER = UPPER.toLowerCase();

  // ---------- račun ----------
  const times = (s, c) => [...s].filter((x) => x === c).length;
  /** Različita slova po kodu: prvo velika, pa mala. */
  const alphabet = (s) => [...new Set(s)].sort();
  const oddOf = (s) => alphabet(s).filter((c) => times(s, c) % 2);
  const longest = (s) => s.length - Math.max(0, oddOf(s).length - 1);
  const list = (cs) => cs.map(code).join(", ").replace(/, ([^,]*)$/, " i $1");
  const bitOf = (c) => c.charCodeAt(0) - 65;

  // ---------- crtanje ----------
  const CW = 54, STEP = 62, H = 44;
  const X = (i, n) => (W - n * STEP) / 2 + i * STEP + 4;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  const row = (s, y, look) => [...s].map((c, i) => mark.cell("s" + i, X(i, s.length), y, CW, H, c, { state: look(i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što više parova, i jedno slovo u sredini", height: 300,
    lead: "Dat je tekst od malih i velikih slova. Koliko je dugačak <b>najduži palindrom</b> koji može da se složi od njegovih slova? Ne moraju sva da se upotrebe, a ${A} i ${a} su dva različita slova.".replace("${A}", code("A")).replace("${a}", code("a")),
    frames({ s }) {
      const n = s.length, m = longest(s), at = {}, f = [], odd = oddOf(s);
      f.push({ at: {}, say: `Ima ${letters(n)}, i smeju da se premeštaju i izostavljaju. U palindromu svako mesto ima ogledalo sa istim slovom. Zato se slova troše po dva.` });
      let from = 0;
      for (const c of alphabet(s)) {
        const own = range(n).filter((i) => s[i] === c);
        for (let k = 0; k + 1 < own.length; k += 2) {
          at[own[k]] = from; at[own[k + 1]] = m - 1 - from;
          f.push({ at: { ...at }, now: [own[k], own[k + 1]], say: from === 0 ? `Dva slova ${code(c)} čine par, i idu na dva suprotna kraja.` : k ? `Od slova ${code(c)} ima još jedan par.` : `Par slova ${code(c)} ide na sledeća dva suprotna mesta.` });
          from++;
        }
      }
      const rest = range(n).filter((i) => at[i] == null);
      const cased = odd.find((c) => c !== c.toLowerCase() && s.includes(c.toLowerCase()));
      if (rest.length) {
        f.push({ at: { ...at }, lost: rest, say: `Bez para ${rest.length === 1 ? "je ostalo" : "su ostala"} ${list(rest.map((i) => s[i]))}.${cased ? ` Veliko ${code(cased)} i malo ${code(cased.toLowerCase())} nisu par, jer su to različita slova.` : ""}${odd.some((c) => times(s, c) > 1) ? ` Slovo ${code(odd.find((c) => times(s, c) > 1))} je ipak dalo par: od neparnog broja ne propada sve, nego samo jedno.` : ""}` });
        at[rest[0]] = from;
      }
      f.push({ at: { ...at }, lost: rest.slice(1), answer: m, say: !rest.length ? `Sva slova su u parovima, pa palindrom koristi ceo tekst. Odgovor je <b>${m}</b>.` : `Srednje mesto je samo sebi ogledalo, pa prima <b>jedno</b> slovo bez para, svejedno koje. ${rest.length === 1 ? "Time su iskorišćena sva slova." : `Ostalih ${rest.length - 1} ne može nigde.`} Odgovor je <b>${m}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = longest(s);
      return [label("a", 24, 24, "slova koja čekaju"), label("b", 24, 134, "mesta u palindromu"),
        ...range(m).map((i) => mark.cell("m" + i, X(i, m), 150, CW, H, "", { state: "ghost" })),
        ...[...s].map((c, i) => mark.cell("s" + i, f.at[i] == null ? X(i, n) : X(f.at[i], m), f.at[i] == null ? 40 : 150, CW, H, c, { state: f.lost?.includes(i) ? "compare" : f.answer ? "found" : f.now?.includes(i) ? "active" : f.at[i] != null ? "seen" : "idle" })),
        strong("v", 250, f.answer ? `najduži palindrom: ${f.answer}` : `smešteno: ${Object.keys(f.at).length}`)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Od ${code("abccccdd")} može da se složi ${code("dccaccd")}, dužine 7. Slovo b ostaje neiskorišćeno. Moglo je i ono u sredinu, umesto a, ali ne oba. Traži se samo dužina, a ne sam ${concept("palindrom", "palindrom")}.</p>`],
      ["Ključno zapažanje", `
        <p>Slovo koje se javlja k puta daje onoliko parova koliko puta dva staje u k. Ako je k neparno, ostane jedno. Od svih takvih ostataka samo jedan može da se iskoristi, jer je mesto bez ogledala samo jedno.</p>
        <p>To se može reći na dva načina, i oba se vide u rešenjima:</p>
        <ul><li><b>sabiranjem</b>: svi parovi puta dva, plus jedan ako je išta ostalo;</li>
        <li><b>oduzimanjem</b>: sva slova, minus broj neparnih, plus jedan ako neparnih ima.</li></ul>`],
      ["Zašto duže ne može", `
        <p>U svakom palindromu se svako slovo, osim možda onog u sredini, javlja paran broj puta. Od slova koje ima k primeraka paran broj ne može da bude veći od k bez ostatka. Zato zbir parova, uvećan najviše za jedan, nijedan palindrom ne može da pređe. A animacija pokazuje da se taj broj i dostiže.</p>`],
      ["Razlika prema zadatku 266", `
        <p>U zadatku ${problem("0266_palindrome_permutation", "Palindrome Permutation")} se pita da li <b>sva</b> slova mogu da stanu u palindrom. To je ovde slučaj kad je odgovor jednak dužini teksta. Kad treba nabrojati same palindrome, to je ${problem("0267_palindrome_permutation_2", "zadatak 267")}.</p>`],
      ["Zamke", `
        <ul><li><b>Velika i mala slova.</b> ${code("Aa")} nije par, i odgovor je 1.</li>
        <li><b>Neparan broj nije izgubljen.</b> Od tri ista slova dva idu u par. Ko sabira samo slova sa parnim brojem, dobija premalo.</li>
        <li><b>Sredina je jedna.</b> Ko za svako neparno slovo doda po jedan, dobija previše.</li>
        <li><b>Sredina ne mora da postoji.</b> Za ${code("aabb")} je odgovor 4, a ne 5.</li></ul>
        <p>Tekst ima od 1 do 2000 slova, pa je odgovor uvek bar 1.</p>`],
    ],
  };

  // ---------- 1. skup ----------
  const set = {
    id: "skup", tab: "1. Skup bez para", name: "Skup bez para", file: "waiting_set", technique: ["Hash table", "Parity"], title: "Drugo pojavljivanje sastavi par", height: 310,
    time: "O(n)", space: "O(σ)",
    lead: "U skupu su slova koja čekaju svog para. Kad naiđe slovo koje već čeka, par je gotov: ono izlazi iz skupa, a dužina raste za dva.",
    pro: "Radi za bilo koje znakove, i dužina je tačna u svakom trenutku čitanja", con: "Za svako slovo računa heš, pa je u merenju najsporije od tri",
    why: [["Prednost", "Prati ručni postupak: uzmi slovo, nađi mu par, precrtaj oba."], ["Mana", "Za 52 poznata slova skup je mnogo skuplji od jednog broja."]],
    frames({ s }) {
      const f = [], set = [], back = new Set();
      let length = 0, told = false;
      f.push({ at: -1, set: [], length, hl: ["let mut waiting = HashSet::new();"], say: `Skup ${code("waiting")} je prazan, i dužina je 0.` });
      [...s].forEach((c, i) => {
        const k = set.indexOf(c), other = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
        if (k < 0) {
          const cased = set.includes(other);
          set.push(c);
          f.push({ at: i, set: [...set], length, now: c, hl: ["waiting.insert(letter);"], say: i === 0 ? `Slovo ${code(c)} niko ne čeka: ${code("remove")} vraća ${code("false")}. Zato ono ulazi u skup i čeka.` : cased ? `U skupu je ${code(other)}, ali ${code(c)} je drugo slovo. Ulazi i ono, i čeka svog para.` : back.has(c) ? `Slovo ${code(c)} je već jednom našlo par i izašlo. Ovo, ${times(s.slice(0, i + 1), c)}. po redu, opet čeka.` : `Slovo ${code(c)} ulazi i čeka.` });
        } else {
          set.splice(k, 1); back.add(c); length += 2;
          f.push({ at: i, set: [...set], length, hl: ["if waiting.remove(&letter) {", "length += 2;"], say: told ? `Slovo ${code(c)} je čekalo. Par, i dužina je ${length}.` : `Jedno ${code(c)} već čeka. ${code("remove")} ga izbaci i vrati ${code("true")}: par je sastavljen, i dužina raste za dva, na ${length}.` });
          told = true;
        }
      });
      const total = length + (set.length ? 1 : 0);
      f.push({ at: s.length, set: [...set], length: total, answer: total, hl: ["length + i32::from(!waiting.is_empty())"], say: set.length ? `Na kraju ${plural(set.length, "čeka", "čekaju", "čeka")} ${list([...set].sort())}. ${set.length === 1 ? "Ono ide" : "Samo jedno od njih ide"} u sredinu: ${length} + 1 = <b>${total}</b>.` : `Niko ne čeka, pa u sredini nema nikoga. Odgovor je <b>${total}</b>.` });
      return f;
    },
    draw(f, { s }) {
      return [label("a", 24, 30, "s"), ...row(s, 40, (i) => (i === f.at ? "active" : i < f.at ? "seen" : "idle")), label("b", 24, 124, f.set.length ? "waiting" : "waiting: prazan"),
        ...f.set.map((c, i) => mark.cell("u" + c, X(i, Math.max(f.set.length, 1)), 140, CW, H, c, { state: f.answer ? (i ? "compare" : "found") : c === f.now ? "active" : "idle" })),
        strong("v", 240, `length = ${f.length}`), label("r", W / 2, 276, f.answer ? "gotovo" : `pročitano: ${Math.max(0, f.at + 1)} od ${s.length}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Na papiru bi se radilo ovako: uzmi slovo, potraži isto takvo dalje u tekstu, precrtaj oba i zapiši 2. Skup to traženje okrene: umesto da slovo traži par unapred, čeka da par sam naiđe. Tako je dovoljan jedan prolaz.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog slova važi: u skupu su tačno ona slova koja su se do tada javila neparan broj puta, a ${code("length")} je broj svih ostalih pročitanih primeraka. Svaki ulazak menja prvo, a svaki izlazak oba. Na kraju su zato u ${code("length")} svi parovi, a u skupu po jedan primerak bez para.</p>`],
      ["Zašto samo jedan na kraju", `
        <p>Veličina skupa nije bitna, nego samo da li je prazan. Bilo da čeka jedno slovo ili pedeset dva, u sredinu staje jedno. ${code("i32::from(bool)")} daje 0 ili 1, pa grananje nije potrebno.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad slova nisu samo a–z i A–Z. Petlja ide kroz ${code("chars()")}, pa je ${code("č")} jedno slovo. Druga dva rešenja broje bajtove i prave tabelu za poznat, uzak opseg. Tekst sa slovom ${code("č")} bi ih odveo van njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku: najviše dve operacije sa skupom po slovu. <b>Memorija, O(σ)</b>, gde je σ broj različitih slova, ovde najviše 52.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("remove")} u istom potezu proveri i izbaci, a rezultat kaže da li je nečega bilo. Zato ne treba prethodno ${code("contains")}. Vidi ${concept("hashset", "HashSet")}.</li>
        <li>U zadatku 266 je isti posao napisan obrnuto, od ${code("insert")}. Ovde je zgodnije krenuti od ${code("remove")}, jer baš tada raste dužina.</li></ul>`],
    ],
  };

  // ---------- 2. brojači ----------
  const counts = {
    id: "brojaci", tab: "2. Brojači slova", name: "Brojači slova", file: "letter_counts", technique: ["Counting", "Direct addressing"], title: "Od svakog broja najveći paran deo", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Prvo se prebroji koliko kog slova ima. Od svakog broja se uzme najveći paran deo, a ako je bilo šta ostalo, u sredinu ide još jedno slovo.",
    pro: "Zna i tačne brojeve, pa se od njih može i složiti sam palindrom", con: "Pamti više nego što se pita, i na kraju prolazi kroz celu tabelu",
    why: [["Prednost", "Pravilo iz zadatka se čita direktno iz koda: parovi, pa sredina."], ["Mana", "Kad se isto slovo ponavlja zaredom, svako povećanje čeka prethodno."]],
    frames({ s }) {
      const f = [], abc = alphabet(s), seen = new Set(), paired = abc.reduce((t, c) => t + times(s, c) - (times(s, c) % 2), 0), odd = oddOf(s), total = longest(s);
      f.push({ n: 0, hl: ["let mut count = [0_i32; 58];"], say: `Tabela sa 58 nula, po jedna za svaki kod od ${code("A")} do ${code("z")}. Crtaju se samo slova koja postoje u tekstu.` });
      [...s].forEach((c, i) => {
        const k = times(s.slice(0, i + 1), c);
        f.push({ n: i + 1, at: i, hl: ["count[usize::from(letter - b'A')] += 1;"], say: i === 0 ? `Slovo ${code(c)} minus ${code("A")} je ${bitOf(c)}, i to je mesto u tabeli. Brojač postaje 1.` : seen.has(c) ? `${code(c)}: ${k}.` : `Prvo ${code(c)}, na mestu ${bitOf(c)}.` });
        seen.add(c);
      });
      f.push({ n: s.length, pairs: true, sum: paired, hl: ["let paired: i32 = count.iter().map(|times| times / 2 * 2).sum();"], say: `Celobrojno deljenje sa 2, pa množenje sa 2, zaokruži broj <b>naniže</b> na paran. ${odd.length ? `Neparni su ${odd.map((c) => `${code(c)} (${times(s, c)} daje ${times(s, c) - 1})`).join(", ")}.` : "Ovde su svi već parni."} Zbir je ${paired}.` });
      f.push({ n: s.length, pairs: true, sum: total, answer: total, hl: ["let has_middle = paired < s.len() as i32;", "paired + i32::from(has_middle)"], say: total > paired ? `Zbir je manji od dužine teksta, ${paired} &lt; ${s.length}, dakle nešto je ostalo bez para. Jedno takvo ide u sredinu: <b>${total}</b>.` : `Zbir je jednak dužini teksta, pa ništa nije ostalo za sredinu. Odgovor je <b>${total}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const abc = alphabet(s), k = abc.length;
      return [label("a", 24, 30, "s"), ...row(s, 40, (i) => (i === f.at ? "active" : i < f.n ? "seen" : "idle")), label("b", 24, 118, f.pairs ? "count, i ispod paran deo" : "count"),
        ...abc.flatMap((c, i) => { const v = times(s.slice(0, f.n), c); return [label("h" + c, X(i, k) + CW / 2, 138, c, { anchor: "middle" }), mark.cell("c" + c, X(i, k), 146, CW, 38, v, { state: f.pairs ? (v % 2 ? "compare" : "seen") : f.at != null && s[f.at] === c ? "active" : "idle" }), mark.cell("p" + c, X(i, k), 190, CW, 38, f.pairs ? v - (v % 2) : "", { state: f.pairs ? "found" : "ghost" })]; }),
        strong("v", 276, f.answer ? `odgovor: ${f.answer}` : f.pairs ? `paired = ${f.sum}` : `pročitano: ${f.n} od ${s.length}`)];
    },
    article: [
      ["Ideja", `
        <p>${concept("prebrojavanje", "Prebrojavanje")} sa ${concept("direktno-adresiranje", "direktnim adresiranjem")}: kod slova, umanjen za kod slova ${code("A")}, odmah je mesto u tabeli. Pravilo o parovima se primeni tek kad se zna koliko čega ima.</p>`],
      ["Zašto 58 mesta, a ne 52", `
        <p>U ASCII tabeli velika slova imaju kodove od 65 do 90, a mala od 97 do 122. Između njih je šest znakova koji nisu slova, kao ${code("[")} i ${code("_")}. Tabela od 58 mesta ih pokriva, i oni ostaju nula. Bez te rupe bi pre svakog upisa trebalo pitati da li je slovo malo ili veliko. Šest praznih brojeva je jeftinije.</p>`],
      ["Kako se vidi da ima sredine", `
        <p>Neparne brojače ne treba posebno brojati. Ako je zbir parnih delova manji od dužine teksta, bar jedno slovo je ostalo bez para. Ako je jednak, nije nijedno.</p>`],
      ["Zamka: prioritet operacija", `
        <p>${code("times / 2 * 2")} se računa sleva: prvo deljenje, koje odbaci ostatak, pa množenje. Izraz ${code("times * 2 / 2")} bi vratio isti broj, i neparni bi prošli kao parni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz kroz tekst i 58 koraka kroz tabelu. <b>Memorija, O(1)</b>: 58 brojeva po 4 bajta, dakle 232 bajta.</p>`],
      ["Kad uređen tekst smeta", `
        <p>U merenju je za 1000 i 2000 slova uređen tekst sporiji od slučajnog, a tekst od jednog slova još sporiji. Verovatno objašnjenje: jednaka slova zaredom povećavaju isti brojač, pa svako povećanje čeka da prethodno bude upisano.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let paired: i32")}: tip mora da se napiše, jer ${code("sum")} ume da vrati više tipova. Vidi ${concept("sum-i-product", "sum i product")}.</li>
        <li>${code("usize::from(letter - b'A')")} pretvara bajt u mesto bez mogućnosti gubitka.</li></ul>`],
    ],
  };

  // ---------- 3. maska ----------
  const BW = 27, BX = (W - 26 * BW) / 2, bitX = (k) => BX + k * BW;
  const mask = {
    id: "maska", tab: "3. Maska parnosti", name: "Maska parnosti", file: "parity_mask", best: true, technique: ["Bitmask", "Parity", "XOR"], title: "Prebroj samo ono što otpada", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Svako slovo ima svoj bit u jednom broju, i svako pojavljivanje ga obrne. Na kraju je jedinica onoliko koliko ima slova bez para. Sve ostalo ulazi u palindrom.",
    pro: "Najbrže od tri na svakoj merenoj dužini, a stanje je jedan broj od 8 bajtova", con: "Radi samo za azbuku koja staje u broj, i ne zna koliko kog slova ima",
    why: [["Zašto je izabrano", "Ista složenost kao brojači, a bez tabele u memoriji i bez prolaza kroz nju."], ["Ključ", "Dužina teksta je poznata, pa je dovoljno znati koliko slova otpada."]],
    frames({ s }) {
      const f = [], on = new Set(), total = longest(s);
      let up = false, down = false, low = false;
      f.push({ at: -1, on: [], hl: ["let mut odd = 0_u64;"], say: `Broj ${code("odd")} je nula. Bit 0 pripada slovu ${code("A")}, a bit 57 slovu ${code("z")}. Na slici je najniži bit levo, i dva reda su delovi istog broja.` });
      [...s].forEach((c, i) => {
        const k = bitOf(c), was = on.has(c), other = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
        if (was) on.delete(c); else on.add(c);
        const cased = !low && on.has(other);
        if (cased) low = true;
        f.push({ at: i, on: [...on], bit: k, hl: ["odd ^= 1 << (letter - b'A');"], say: (was ? (down ? `Bit ${k}, slovo ${code(c)}: nazad na 0.` : `Bit ${k} je već 1, pa ga XOR vrati na 0. Slovo ${code(c)} je dobilo par.`) : up ? `Slovo ${code(c)}, bit ${k}: 0 postaje 1.` : `Slovo ${code(c)} je bit ${k}. Izraz ${code("1 << " + k)} ima jedinicu samo tu, pa XOR obrne taj bit, a ostale ne dira. Sada je 1: neparno.`) + (cased ? ` Bit slova ${code(other)} je drugi bit, i on ostaje kakav je bio.` : "") });
        if (was) down = true; else up = true;
      });
      const left = [...on].sort(), out = Math.max(0, on.size - 1);
      f.push({ at: s.length, on: [...on], count: on.size, out, hl: ["let left_out = odd.count_ones().saturating_sub(1);"], say: on.size ? `Jedinica je ${on.size}: ${list(left)}. Toliko slova ima jedan primerak bez para. Jedan od njih ide u sredinu, pa otpada ${on.size} − 1 = ${out}.` : `Jedinica nema, pa sva slova imaju para. ${code("saturating_sub")} od nule ne ide ispod nule: otpada 0.` });
      f.push({ at: s.length, on: [...on], count: on.size, out, answer: total, hl: ["s.len() as i32 - left_out as i32"], say: `Tekst ima ${letters(s.length)}, a otpada ${out}. Odgovor je ${s.length} − ${out} = <b>${total}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const bits = (abc, y, name) => [label("n" + name, BX, y - 28, name), ...[...abc].flatMap((c, k) => { const one = f.on.includes(c), b = bitOf(c); return [label("h" + b, bitX(k) + BW / 2 - 1, y - 6, c, { anchor: "middle" }), mark.cell("b" + b, bitX(k), y, BW - 2, 32, one ? 1 : 0, { size: 16, state: f.count != null && one ? (f.answer ? (c === [...f.on].sort()[0] ? "found" : "compare") : "compare") : b === f.bit ? "active" : one ? "seen" : "dim" })]; })];
      return [label("a", 24, 26, "s"), ...row(s, 34, (i) => (i === f.at ? "active" : i < f.at ? "seen" : "idle")), ...bits(UPPER, 136, "odd, bitovi 0–25"), ...bits(LOWER, 220, "odd, bitovi 32–57"),
        label("k", W / 2, 284, f.count == null ? `jedinica: ${f.on.length}` : `jedinica: ${f.count}, otpada: ${f.out}`, { anchor: "middle" }), strong("v", 320, f.answer ? `odgovor: ${f.answer}` : "")];
    },
    article: [
      ["Ideja", `
        <p>Za dužinu nije potrebno znati koliko ima parova. Dužina teksta je već poznata, pa je dovoljno prebrojati ono što u palindrom <b>ne</b> staje. A to zavisi samo od ${concept("parnost", "parnosti")} svakog slova, dakle od jednog bita. Svi zajedno staju u jedan ${code("u64")}, a to je ${concept("bitmaska", "bitmaska")}.</p>`],
      ["Zašto je formula tačna", `
        <p>Slovo sa parnim brojem primeraka ulazi celo. Slovo sa neparnim ulazi celo osim jednog primerka. Ako je neparnih slova d, bez sredine otpada d primeraka, a sredina vrati jedan, ako ga ima:</p>
        <pre>d = 0   ->  otpada 0
d > 0   ->  otpada d − 1</pre>
        <p>Oba reda zajedno su ${code("d.saturating_sub(1)")}: oduzmi jedan, ali ne ispod nule.</p>`],
      ["Zamka: običan minus", `
        <p>${code("odd.count_ones() - 1")} za tekst ${code("aabb")} oduzima od nule. Tip je ${code("u32")}, bez znaka, pa bi razvojna verzija prekinula program, a optimizovana vratila ogroman broj. Greška se ne vidi na primerima sa LeetCode-a, jer u oba neko slovo ostane bez para.</p>`],
      ["Zašto XOR", `
        <p>Povećanje broja za jedan uvek obrne njegov poslednji bit. ${concept("xor", "XOR")} sa jedinicom na mestu slova radi isto to, a ostale bitove ne dira. Isti postupak je korak po korak objašnjen uz zadatak ${problem("0266_palindrome_permutation", "Palindrome Permutation")}.</p>`],
      ["Zašto 64 bita", `
        <p>U zadatku 266 su bila samo mala slova, i 32 bita su bila dovoljna. Ovde je najveći pomeraj 57. Sa ${code("u32")} bi pomeranje za više od 31 u razvojnoj verziji prekinulo program. Optimizovana bi uzela pomeraj po modulu 32, i tada bi ${code("a")} (pomeraj 32) i ${code("A")} (pomeraj 0) delili isti bit. Program bi ih tiho smatrao istim slovom, a baš to zadatak zabranjuje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: oduzimanje, pomeranje i XOR po slovu. <b>Memorija, O(1)</b>: jedan broj, koji sve vreme može da stoji u registru.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("odd ^= 1 << (letter - b'A')")}: jedinica dobija tip ${code("u64")} od promenljive levo, a pomeraj sme da bude ${code("u8")}. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li>${concept("trailing-zeros-i-count-ones", "count_ones")} vraća ${code("u32")} za svaki celi broj.</li>
        <li>${code("s.bytes()")} samo čita tekst, pa ${code("s.len()")} posle petlje i dalje radi. ${code("s.into_bytes()")} bi ga preuzeo.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 409, title: "Longest Palindrome", difficulty: "Lako", url: "https://leetcode.com/problems/longest-palindrome/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: slaganje palindroma je zagonetka, a brojanje po ključu je već na kartici grupisanje",
      summary: "Dužina najdužeg palindroma koji može da se složi od slova teksta, uz razliku malih i velikih.",
      topics: ["Bit manipulation", "Greedy", "Palindrome", "Strings"],
      techniques: ["Bitmask", "Counting", "Direct addressing", "Hash table", "Parity", "XOR"],
      structures: ["Array", "HashSet", "String"],
      rust: ["Bit shifts", "sum and product", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }],
      presets: [
        { label: "Malo i veliko slovo, i tri ista", values: { s: "kAkaoKako" } },
        { label: "LeetCode 1", values: { s: "abccccdd" } },
        { label: "LeetCode 2", values: { s: "a" } },
        { label: "Zamka: Aa nije par", values: { s: "Aa" } },
        { label: "Sve u parovima, bez sredine", values: { s: "abba" } },
        { label: "Tri neparna slova", values: { s: "aaabbbccc" } },
        { label: "Nijedan par", values: { s: "palindrom" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^[a-zA-Z]+$/.test(s)) throw new Error("s: potrebno je bar jedno slovo, i samo engleska slova, mala ili velika.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz staje najviše ${MAX_N} slova. Zadatak dozvoljava do 2000.`);
        return { s };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), abc = pick(3) ? "aAbBz".slice(0, 1 + pick(5)) : UPPER + LOWER;
        return { s: range(n).map(() => abc[pick(abc.length)]).join("") };
      },
      /** Nezavisno od scena: iz uređenog teksta se izbrišu svi parovi, i ostanu slova bez para. */
      valid({ s }, ans) {
        const alone = [...s].sort().join("").replace(/(.)\1/g, "").length;
        return ans === s.length - alone + Math.min(1, alone);
      },
    },
    scenes: [task, set, counts, mask],
    compare: {
      nLabel: "dužina teksta", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "slučajna slova"], ["sorted", "uređena slova"], ["same", "jedno slovo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst, od malih i velikih slova. „Jedno slovo“ je isto slovo ponovljeno n puta. U vreme ulazi i oslobađanje teksta.",
      verdictTitle: "Izabrano: maska parnosti",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 2000, r = at("random", N), o = at("sorted", N), m = at("same", N), b = at("random", 3);
        const names = { waiting_set: "skup", letter_counts: "brojači" }, kinds = { random: "slučajna slova", sorted: "uređena slova", same: "jedno slovo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.parity_mask * 0.97).map((k) => `<li>${kinds[l]}, n = ${num(q.n)}: ${names[k]}, ${t(q[k])} prema ${t(q.parity_mask)}</li>`)));
        return `<p>O(n) vremena, a celo stanje je jedan broj od 8 bajtova. Za ${num(N)} slučajnih slova treba mu ${t(r.parity_mask)}.</p>
        <ul><li><b>Zašto ne brojači:</b> ${t(r.letter_counts)}, odnos ${x(r.letter_counts, r.parity_mask)}. Na uređenim slovima je odnos ${x(o.letter_counts, o.parity_mask)}, a kad je ceo tekst jedno slovo ${x(m.letter_counts, m.parity_mask)}.</li>
        <li><b>Zašto ne skup:</b> ${t(r.waiting_set)}, odnos ${x(r.waiting_set, r.parity_mask)}. On je pravi izbor kad slova nisu samo engleska.</li>
        <li><b>Kratak tekst:</b> za tri slova ${t(b.parity_mask)}, prema ${t(b.letter_counts)} kod brojača i ${t(b.waiting_set)} kod skupa.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>
        <p>Još dva oblika su izmerena bez posebne scene, za isti slučajan tekst od ${num(N)} slova. Uređivanje slova pa čitanje po grupama traje ${t(r.sorting)}, a običan niz slova koja čekaju, umesto skupa, ${t(r.waiting_list)}.</p>`;
      },
      article: [
        ["Sabiranje ili oduzimanje", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>kako dođe do dužine</th></tr></thead><tbody>
          <tr><td>skup</td><td>slova bez para, i dužinu do sada</td><td>+2 za svaki par, +1 na kraju</td></tr>
          <tr><td>brojači</td><td>koliko kog slova ima</td><td>zbir parnih delova, +1 na kraju</td></tr>
          <tr><td>maska</td><td>slova bez para</td><td>cela dužina, minus ono što otpada</td></tr></tbody></table>
          <p>Skup i maska pamte istu stvar. Maska je brža iz dva razloga: ne računa heš, i ne vodi dužinu usput, jer se ona na kraju dobije jednim oduzimanjem.</p>`],
        ["Zašto se ovde ne greši pohlepno", `
          <p>Svaki par se uzima čim se sastavi, i nijedan se posle ne vraća. To je ${concept("pohlepni-izbor", "pohlepan izbor")}, i ovde je bezbedan: par jednog slova ne oduzima ništa drugom slovu, a u palindrom staje parova koliko god ih ima. Jedino mesto za koje se slova takmiče je sredina, a za nju je svejedno koje pobedi.</p>`],
        ["Kad su brojači ipak bolji", `
          <p>Čim treba složiti i sam palindrom, parnost nije dovoljna. Mora da se zna koliko parova ima svako slovo. Iz brojača se on čita redom: po pola od svakog parnog dela na levu stranu, jedno neparno u sredinu, pa ista leva strana unazad.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Precrtavanje parova po tekstu.</b> Za svako slovo potraži isto takvo desno od njega, i precrtaj oba. Ista ideja kao skup, ali O(n²), jer se za svako slovo tekst čita iznova.</li>
          <li><b>Niz slova koja čekaju, umesto skupa.</b> Pretražuje se redom, i nikad nema više od 52 člana. Bez heširanja je u merenju bio brži od skupa na svakoj merenoj dužini, ali i dalje daleko iza maske.</li>
          <li><b>Uređivanje slova.</b> Jednaka stanu zajedno, pa se broje grupe. Scena za to postoji u ${problem("0266_palindrome_permutation", "zadatku 266")}.</li>
          <li><b>Isprobavanje svih izbora i redosleda.</b> Služi kao uzor u testovima, za tekst do sedam slova.</li></ul>`],
      ],
    },
  });
})();
