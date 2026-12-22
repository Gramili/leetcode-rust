// Isomorphic Strings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Slovo iz ulaza u rečenici. */
  const L = (c) => code(esc(c));

  // ---------- račun ----------
  const unique = (w) => [...new Set(w)];
  /** Nezavisno od scena: parova ima tačno koliko i različitih slova, u obe reči. */
  const same = (s, t) => { const pairs = new Set([...s].map((c, i) => c + t[i])).size; return pairs === new Set(s).size && pairs === new Set(t).size; };
  const before = (w, i) => w.lastIndexOf(w[i], i - 1) >= 0 && i > 0 ? w.lastIndexOf(w[i], i - 1) : -1;
  /** Prvo mesto na kom se vidi da reči ne odgovaraju, ili -1. */
  const clash = (s, t) => range(0, s.length).find((i) => before(s, i) !== before(t, i)) ?? -1;

  // ---------- zajedničko crtanje ----------
  const CW = 44, H = 40, X = (i) => 92 + i * 62, mid = (i) => X(i) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const name = (key, y, t) => mark.text("n" + key, 14, y + H / 2 + 5, t, { cls: "label", size: 14 });
  const word = (key, w, y, look = () => "idle") => [name(key, y, key), ...[...w].map((c, i) => mark.cell(key + i, X(i), y, CW, H, c, { state: look(i) }))];
  const index = (w, y) => range(0, w.length).map((i) => mark.text("i" + i, mid(i), y, i, { anchor: "middle", cls: "label", size: 12 }));
  /** Tabela sa mestom za svako slovo: slovo iznad, sadržaj u polju. */
  const table = (key, title, y, letters, value, look = () => "idle") => [name(key, y, title), ...letters.flatMap((c, j) => [mark.text(key + "t" + j, mid(j), y - 7, c, { anchor: "middle", cls: look(c) === "idle" ? "label" : "strong", size: 15 }), mark.cell(key + j, X(j), y, CW, H, value(c), { size: 17, state: look(c) })])];
  const verdict = (ok) => (ok ? "odgovor: true" : "odgovor: false");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300, fromLeft: true,
    lead: `Date su dve reči iste dužine. Može li se od ${code("s")} dobiti ${code("t")} zamenom slova, tako da isto slovo uvek dobije istu zamenu, a dva različita slova nikad istu?`,
    frames({ s, t }) {
      const f = [], us = unique(s), ut = unique(t), bad = clash(s, t), ok = same(s, t);
      const to = (c) => unique([...t].filter((_, i) => s[i] === c).join("")), from = (c) => unique([...s].filter((_, i) => t[i] === c).join(""));
      const out = us.filter((c) => to(c).length > 1), into = ut.filter((c) => from(c).length > 1);
      const list = (cs) => cs.map(L).join(cs.length === 2 ? " i " : ", ");
      f.push({ t: "ulaz", say: `Reči ${L(s)} i ${L(t)}. Slova se menjaju na svom mestu, a redosled ostaje. Svako slovo zato mora da pređe u ono ispod sebe.` });
      f.push({ t: "gledano iz s: svako slovo sme da ima jednu strelicu", map: true, out, say: `Svako slovo nacrtano je samo jednom, a strelica kaže u šta prelazi. ${out.length ? `Iz ${L(out[0])} kreću ${to(out[0]).length} strelice, ka ${list(to(out[0]))}. Isto slovo bi moralo da dobije dve zamene, pa već ovo znači ne.` : "Iz svakog slova kreće tačno jedna strelica. U ovom smeru je sve u redu, i na tome mnogi stanu."}` });
      f.push({ t: "gledano iz t: u svako slovo sme da stigne jedna strelica", map: true, into, say: into.length ? `Zamka: treba pogledati i drugi smer. U ${L(into[0])} stižu ${from(into[0]).length} strelice, iz ${list(from(into[0]))}. Dva različita slova bi dobila istu zamenu, a to zadatak zabranjuje.` : `I drugi smer mora da se proveri: u svako slovo stiže tačno jedna strelica.${out.length ? " Ovde je on ispravan, a greška je samo u prvom." : " Parovi su dakle jedan na jedan."}` });
      f.push({ t: "isto, bez imena slova: gde se slova ponavljaju", arcs: true, say: `Ključno zapažanje: imena slova nisu važna, nego samo to <b>gde se ista ponavljaju</b>. Luk spaja slovo sa njegovim prethodnim pojavljivanjem. ${ok ? (us.length === s.length ? "Nijedna reč nema ponavljanja, pa nema ni lukova." : "Gornji i donji lukovi su isti.") : `Lukovi se prvi put razlikuju na mestu ${bad}.`}` });
      f.push({ t: verdict(ok), arcs: true, done: true, answer: ok, say: ok ? `Obrazac ponavljanja je isti, pa je odgovor <b>true</b>.` : `Obrasci nisu isti, pa je odgovor <b>false</b>. Jedna razlika je dovoljna.` });
      return f;
    },
    draw(f, { s, t }) {
      const m = [counter(f.t)], us = unique(s), ut = unique(t), bad = clash(s, t);
      if (f.map) {
        const pairs = unique([...s].map((_, i) => i)).filter((i) => range(0, i).every((j) => s[j] !== s[i] || t[j] !== t[i]));
        const hot = (i) => (f.out?.includes(s[i]) || f.into?.includes(t[i]) ? "compare" : "seen");
        m.push(name("s", 70, "s"), ...us.map((c, j) => mark.cell("us" + j, X(j), 70, CW, H, c, { state: f.out ? (f.out.includes(c) ? "compare" : "active") : "idle" })));
        m.push(name("t", 210, "t"), ...ut.map((c, j) => mark.cell("ut" + j, X(j), 210, CW, H, c, { state: f.into ? (f.into.includes(c) ? "compare" : "active") : "idle" })));
        m.push(...pairs.map((i) => mark.link("p" + i, mid(us.indexOf(s[i])), 112, mid(ut.indexOf(t[i])), 206, { arrow: true, state: hot(i) })));
        return m;
      }
      const look = (i) => (!f.done ? "idle" : bad < 0 ? "found" : i === bad ? "compare" : "dim");
      m.push(...word("s", s, 110, look), ...word("t", t, 170, look));
      if (f.arcs) for (const i of range(0, s.length)) {
        const a = before(s, i), b = before(t, i), state = a === b ? "found" : "compare";
        if (a >= 0) m.push(mark.arc("as" + i, mid(a), mid(i), 106, { state }));
        if (b >= 0) m.push(mark.arc("at" + i, mid(b), mid(i), 214, { state, lift: -Math.min(64, 22 + (i - b) * 7.4) }));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli tajno pismo u kom je svako slovo zamenjeno nekim drugim, uvek istim. Da li je ${code("t")} mogla da nastane od ${code("s")} na taj način? Slovo sme da ostane i isto. Primeri sa LeetCode-a:</p>
        <pre>egg,   add    ->  true   (e→a, g→d)
foo,   bar    ->  false  (o bi moralo da bude i a i r)
paper, title  ->  true   (p→t, a→i, e→l, r→e)</pre>`],
      ["Dva uslova, a ne jedan", `
        <p>Rečenica zadatka sadrži dva pravila:</p>
        <ul><li><b>isto u isto</b>: jedno slovo iz ${code("s")} ne sme da ima dve zamene;</li>
        <li><b>različito u različito</b>: dva slova iz ${code("s")} ne smeju da imaju istu zamenu.</li></ul>
        <p>Jedna mapa od slova ka zameni proverava samo prvo. Za ${code("badc")} i ${code("baba")} ona ne vidi nikakav problem: b→b, a→a, d→b, c→a. Tek kad se pogleda iz druge reči, vidi se da su u b prešli i b i d.</p>`],
      ["Obrazac ponavljanja", `
        <p>Oba pravila zajedno kažu: na svaka dva mesta su slova u ${code("s")} ista <b>tačno onda</b> kad su ista u ${code("t")}. Ime slova se nigde ne pominje. Zato je dovoljno uporediti gde se šta ponavlja, i na tome počivaju prva tri rešenja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 50.000, i ista je za obe reči. Da nije, odgovor bi odmah bio ne.</li>
        <li>Znakovi su bilo koji iz ASCII skupa, dakle ne samo mala slova. Tabela od 26 mesta nije dovoljna.</li></ul>`],
      ["Odnos je uzajaman", `
        <p>Ako se od ${code("s")} može dobiti ${code("t")}, može i obrnuto, jer su parovi jedan na jedan. Zato svako ispravno rešenje mora da da isti odgovor i kad se reči zamene. To je dobar test: rešenje sa jednom mapom na njemu padne.</p>`],
    ],
  };

  // ---------- 1. svaki par ----------
  const pairs = {
    id: "svaki_par", tab: "1. Svaki par mesta", name: "Svaki par mesta", file: "all_pairs", technique: ["Brute force"], title: "Na svaka dva mesta: isto ili različito?", height: 270, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Uzmi bilo koja dva mesta. Ako su slova u prvoj reči ista, moraju da budu ista i u drugoj. Ako su različita, moraju da budu različita. Proveri to za svaka dva mesta.",
    pro: "Sama definicija zadatka, zapisana kao uslov; nijedna pomoćna struktura", con: "Za najduže dozvoljene reči preko milijardu parova",
    why: [["Prednost", "Oba smera hvata jedno poređenje, pa se drugi ne može zaboraviti."], ["Mana", "Iste stvari proverava iznova: ako su 1 i 2 isti, i 2 i 3 isti, jasno je i za 1 i 3."]],
    frames({ s, t }) {
      const f = [], n = s.length, hl = ["if (s[i] == s[j]) != (t[i] == t[j]) {"];
      f.push({ checked: 0, hl: ["for j in 0..s.len() {"], say: `Reči imaju ${n} ${plural(n, "slovo", "slova", "slova")}, pa parova mesta ima ${(n * (n - 1)) / 2}. Svaki treba da kaže isto u obe reči.` });
      let checked = 0, told = false;
      for (let j = 0; j < n; j++) for (let i = 0; i < j; i++) {
        const a = s[i] === s[j], b = t[i] === t[j];
        checked++;
        if (a !== b) {
          f.push({ i, j, checked, hl: [...hl, "return false;"], bad: true, say: `Mesta ${i} i ${j}: gore su ${L(s[i])} i ${L(s[j])}, ${a ? "ista" : "različita"}, a dole ${L(t[i])} i ${L(t[j])}, ${b ? "ista" : "različita"}. To se ne slaže.` });
          f.push({ i, j, checked, done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>, posle ${checked} ${plural(checked, "para", "para", "parova")}. Ostali ne moraju da se gledaju.` });
          return f;
        }
        f.push({ i, j, checked, hl, say: a ? `Mesta ${i} i ${j}: ${L(s[i])} se ponavlja gore, a na istim mestima se ${L(t[i])} ponavlja dole.${told ? "" : " To je dobro."}` : checked === 1 ? `Mesta ${i} i ${j}: gore različita, dole različita. Slaže se. Koja su to slova, nije važno.` : `Mesta ${i} i ${j}: različita i gore i dole.` });
        told ||= a;
      }
      f.push({ checked, done: true, answer: true, hl: ["true"], say: `${checked ? `Svih ${checked} ${plural(checked, "par se slaže", "para se slažu", "parova se slaže")}` : "Sa jednim slovom nema nijednog para, pa nema ni neslaganja"}. Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { s, t }) {
      const m = [counter(f.done ? verdict(f.answer) : `proverenih parova: ${f.checked}`)];
      const look = (i) => (f.done && f.answer ? "found" : i === f.i || i === f.j ? (f.bad || f.done ? "compare" : "active") : "idle");
      m.push(...word("s", s, 100, look), ...word("t", t, 160, look));
      if (f.i != null) {
        const state = f.bad || f.done ? "compare" : "found";
        if (s[f.i] === s[f.j]) m.push(mark.arc("as", mid(f.i), mid(f.j), 96, { state }));
        if (t[f.i] === t[f.j]) m.push(mark.arc("at", mid(f.i), mid(f.j), 204, { state, lift: -Math.min(60, 22 + (f.j - f.i) * 7.4) }));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se zamene prave, proverava se posledica: na svaka dva mesta obe reči moraju da kažu isto, „ista slova“ ili „različita slova“. Uslov ${code("(s[i] == s[j]) != (t[i] == t[j])")} poredi dva odgovora da ili ne, i hvata tačno neslaganje.</p>`],
      ["Zašto je tačno", `
        <p>Ako zamena postoji, jasno je da ista slova daju ista, a različita različita, pa se nijedan par ne buni. Obrnuto, ako se nijedan par ne buni, zamena se može pročitati: slovo sa mesta i prelazi u slovo ispod njega. Dva mesta sa istim slovom daju istu zamenu, a dva sa različitim različitu, pa su oba pravila ispunjena.</p>`],
      ["Zašto je ovde nezgodno promašiti", `
        <p>Ko uslov napiše u jednom smeru, ${code("if s[i] == s[j] && t[i] != t[j]")}, proverio je samo prvo pravilo. Poređenje dva poređenja je kraće, a i potpuno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>. Za 50.000 slova je to 1.249.975.000 parova. Po merenju za 10.000 slova, jedan takav poziv bi na ovom računaru trajao oko sekunde i po. <b>Memorija, O(1).</b></p>`],
      ["Kada je dobro", `
        <p>Za vrlo kratke reči. Za desetak slova ima 45 parova, i nema nijedne tabele koju treba prvo popuniti nulama. Merenje pokazuje da je tu među bržima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("as-bytes", "as_bytes")} daje isečak bajtova, pa je pristup mestu trenutan. Kod ${code("String")} indeks ${code("s[i]")} ne postoji, jer znak ne mora da bude jedan bajt.</li>
        <li>Zagrade u uslovu su obavezne: operatori ${code("==")} i ${code("!=")} u Rustu ne smeju da se nižu bez njih.</li></ul>`],
    ],
  };

  // ---------- 2. kanonski oblik ----------
  const canonical = {
    id: "kanonski", tab: "2. Kanonski oblik", name: "Kanonski oblik", file: "canonical", technique: ["Canonical form", "Direct addressing"], title: "Umesto slova, gde je prvi put viđeno", height: 310, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svako slovo se zameni mestom na kom se ono prvi put pojavilo. Ime slova tako nestane, a ostane samo obrazac. Dve reči odgovaraju jedna drugoj kad su im obrasci jednaki.",
    pro: "Svaka reč se obradi sama; obrazac može da bude i ključ za grupisanje mnogo reči", con: "Zauzima dva niza i obradi obe reči do kraja, i kad se razlikuju već na početku",
    why: [["Prednost", "Jedino koje pomaže kad reči ima hiljadu, a ne dve."], ["Mana", "Za samo dve reči je to posao viška."]],
    frames({ s, t }) {
      const f = [], n = s.length, hl = [".map(|(i, byte)| *first[usize::from(byte)].get_or_insert(i))"], bad = clash(s, t), ok = bad < 0;
      f.push({ a: 0, b: 0, hl: ["let mut first = [None; 256];"], say: `Za svaku reč se pravi njen obrazac. Tabela ${code("first")} pamti gde je koje slovo prvi put viđeno, i na početku je prazna.` });
      let told = false;
      [...s].forEach((c, i) => { const p = s.indexOf(c); f.push({ a: i + 1, b: 0, now: ["s", i, p], hl, say: p === i ? (i === 0 ? `${L(c)} je prvi put ovde, na mestu 0. Upisuje se u tabelu, i ide u obrazac.` : `${L(c)} je novo, pa dobija svoje mesto, ${i}.`) : `${L(c)} je već viđeno, prvi put na mestu ${p}. U obrazac ide ${p}${told ? "" : `, a ne ${i}. Tako isti broj znači isto slovo`}.` }); told ||= p !== i; });
      [...t].forEach((c, i) => { const p = t.indexOf(c); f.push({ a: n, b: i + 1, now: ["t", i, p], hl, say: i === 0 ? `Isto za drugu reč, sa novom, praznom tabelom. ${L(c)} je na mestu 0.` : p === i ? `${L(c)} je novo, i dobija ${i}.` : `${L(c)} je prvi put bilo na mestu ${p}.` }); });
      f.push({ a: n, b: n, done: true, answer: ok, hl: ["shape(&s) == shape(&t)"], say: ok ? "Obrasci su jednaki na svakom mestu. Odgovor je <b>true</b>." : `Obrasci se razlikuju na mestu ${bad}: gore je ${s.indexOf(s[bad])}, dole ${t.indexOf(t[bad])}. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { s, t }) {
      const bad = clash(s, t), m = [counter(f.done ? verdict(f.answer) : f.b ? "2. obrazac druge reči" : "1. obrazac prve reči")];
      const row = (key, w, y, upto) => {
        const on = f.now?.[0] === key ? f.now : null;
        return [...word(key, w, y, (i) => (on && i === on[1] ? "active" : on && i === on[2] ? "compare" : "idle")), name("p" + key, y + 48, "obrazac"),
          ...range(0, upto).map((i) => mark.cell("p" + key + i, X(i), y + 48, CW, H, w.indexOf(w[i]), { size: 17, state: f.done ? (bad < 0 ? "found" : i === bad ? "compare" : "dim") : on && i === on[1] ? "found" : "seen" }))];
      };
      return [...m, ...index(s, 46), ...row("s", s, 54, f.a), ...row("t", t, 190, f.b)];
    },
    article: [
      ["Ideja", `
        <p>${L("lopov")} postaje 0 1 2 1 4, a ${L("papir")} postaje 0 1 0 3 4. Brojevi ne zavise od toga koja su slova, nego samo od toga gde se ponavljaju. To je ${concept("kanonski-oblik", "kanonski oblik")}: sve reči koje se mogu dobiti jedna od druge zamenom slova imaju isti, jedan dogovoren zapis.</p>`],
      ["Zašto je tačno", `
        <p>Broj na mestu i je mesto prvog pojavljivanja istog slova. Zato su brojevi na dva mesta jednaki tačno kad su tu ista slova.</p>
        <p>Ako su obrasci jednaki, obe reči na svaka dva mesta kažu isto, a to je uslov iz prvog rešenja. Ako reči odgovaraju jedna drugoj, i prva pojavljivanja su im na istim mestima, pa su obrasci jednaki.</p>`],
      ["Može i redni broj slova", `
        <p>Umesto mesta se može upisivati redni broj novog slova: ${L("lopov")} je tada 0 1 2 1 3. I to je dobar kanonski oblik. Traži još jedan brojač, a dobitak je što su brojevi manji.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad treba od mnogo reči naći sve koje odgovaraju zadatoj, ili ih podeliti u grupe. Svaka reč se obradi jednom, a obrazac je ključ u mapi. Poređenje svake sa svakom bi bilo kvadratno. Isti potez je u zadatku <a href="../leetcode_0049_group_anagrams/index.html">Group Anagrams</a>, samo sa drugim oblikom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: po jedno čitanje tabele za svako slovo, pa poređenje dva niza. <b>Memorija, O(n)</b>: dva niza od po 8 bajtova za slovo. Za 50.000 slova to je ukupno 800 KB, a same reči zauzimaju 100 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("get_or_insert(i)")} radi dve stvari odjednom: ako je mesto prazno, upiše ${code("i")}, a zatim u svakom slučaju vrati ono što tu stoji. Srodna metoda je opisana na stranici ${concept("get-or-insert-with", "get_or_insert_with")}.</li>
        <li>${code("Option")} ovde ima svrhu: mesto 0 je ispravna vrednost, pa nula ne može da znači „prazno“.</li>
        <li>Dva ${code("Vec")} se porede operatorom ${code("==")}: prvo dužina, pa redom elementi.</li></ul>`],
    ],
  };

  // ---------- 3. poslednje mesto ----------
  const last = {
    id: "poslednje", tab: "3. Poslednje mesto", name: "Poslednje mesto", file: "last_seen", technique: ["Direct addressing"], title: "Oba slova poslednji put viđena zajedno?", height: 320, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Za svako slovo se pamti gde je poslednji put bilo, posebno za svaku reč. Na svakom mestu oba slova moraju da imaju isti zapis: oba nova, ili oba poslednji put na istom mestu.",
    pro: "Jedno poređenje hvata oba smera, i nema posebnog slučaja za novo slovo", con: "Upisuje u obe tabele na svakom mestu, i kad je par već poznat",
    why: [["Prednost", "Najkraće rešenje, i najmirnije: vreme mu ne zavisi od toga koliko ima različitih slova."], ["Mana", "Za duge reči je sporije od izabranog, jer svaki krug ima i dva upisivanja."]],
    frames({ s, t }) {
      const f = [], n = s.length, A = {}, B = {}, get = (T, c) => T[c] ?? 0;
      const snap = (o) => f.push({ A: { ...A }, B: { ...B }, ...o });
      snap({ hl: ["let mut last_s = [0; 256];", "let mut last_t = [0; 256];"], say: "Tabele imaju mesto za svih 256 bajtova, a nacrtana su samo slova iz ovog primera. Mesta se broje od jedan, pa nula znači da slovo još nije viđeno." });
      let told = false;
      for (let i = 0; i < n; i++) {
        const [a, b] = [s[i], t[i]], x = get(A, a), y = get(B, b);
        if (x !== y) {
          snap({ at: i, bad: true, hl: ["if seen_a != seen_b {"], say: `${L(a)} ${x ? `je poslednji put bilo na mestu ${x}` : "je novo"}, a ${L(b)} ${y ? `na mestu ${y}${x ? "" : " već ima par"}` : "je novo"}. Zapisi su ${x} i ${y}, dakle nisu viđeni zajedno.` });
          snap({ at: i, bad: true, done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>. ${x && y ? "Oba slova su već viđena, ali sa drugim parom." : x ? "Staro slovo odozgo bi moralo da dobije još jednu zamenu." : "Novo slovo odozgo bi moralo da dobije zamenu koja je već data drugom. To je smer koji jedna mapa ne vidi."}` });
          return f;
        }
        snap({ at: i, hl: ["if seen_a != seen_b {"], say: x === 0 ? `Mesto ${i + 1}: i ${L(a)} i ${L(b)} su novi, oba zapisa su nula.${i === 0 ? " Isto je isto, pa poseban slučaj za novo slovo nije potreban." : ""}` : `Mesto ${i + 1}: i ${L(a)} i ${L(b)} su poslednji put bili na mestu ${x}.${told ? "" : " Dakle zajedno, i tada su već bili par."}` });
        told ||= x > 0;
        A[a] = B[b] = i + 1;
        snap({ at: i, wrote: true, hl: ["*seen_a = place;", "*seen_b = place;"], say: i === 0 ? "Oba dobijaju isti zapis: mesto 1. Od sada su vezani, jer će im se zapisi uvek menjati zajedno." : `Oba zapisa postaju ${i + 1}.` });
      }
      snap({ done: true, answer: true, hl: ["for (place, (a, b)) in (1..).zip(s.bytes().zip(t.bytes())) {"], say: "Reči su pregledane do kraja, i zapisi su se svuda slagali. Odgovor je <b>true</b>." });
      return f;
    },
    draw(f, { s, t }) {
      const i = f.at, now = f.bad ? "compare" : f.wrote ? "found" : "active", m = [counter(f.done ? verdict(f.answer) : i == null ? "tabele su prazne" : f.wrote ? `mesto ${i + 1}: upiši` : `mesto ${i + 1}: uporedi`)];
      const look = (j) => (f.done && f.answer ? "found" : j === i ? now : j < i ? "dim" : "idle");
      m.push(...word("s", s, 44, look), ...word("t", t, 90, look));
      m.push(...table("ls", "last_s", 172, unique(s), (c) => f.A[c] ?? 0, (c) => (i != null && c === s[i] ? now : "idle")));
      m.push(...table("lt", "last_t", 254, unique(t), (c) => f.B[c] ?? 0, (c) => (i != null && c === t[i] ? now : "idle")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obrazac iz prethodnog rešenja ne mora da se zapiše. Dovoljno je da se na svakom mestu uporedi gde je koje slovo bilo prethodni put. Ako su ta dva mesta ista, reči se ponavljaju na isti način.</p>
        <p>Pamti se po jedan broj za svaki mogući bajt: ${concept("direktno-adresiranje", "direktno adresiranje")}. Heš mapa bi radila isto, ali bi za svako slovo računala heš.</p>`],
      ["Zašto je tačno", `
        <p>Pretpostavimo da se do mesta i sve slaže. Ako je zapis za oba slova isti broj p veći od nule, ona su na mestu p stajala zajedno, pa je to poznat par. Ako su oba nula, par je potpuno nov. U oba slučaja pravila važe i dalje.</p>
        <p>Ako su zapisi različiti, veći od njih, p, kaže da je jedno slovo bilo na mestu p, a drugo tada nije. Na mestima p i i jedna reč ima ista slova, a druga različita, pa odgovor mora da bude ne.</p>`],
      ["Zašto prvo mesto nije nula", `
        <p>Nula znači „nije viđeno“. Kad bi se mesta brojala od nule, slovo sa početka bi izgledalo kao da ga nema. Za ${code("ab")} i ${code("aa")} bi drugo mesto tada poredilo „nije viđeno“ sa „viđeno na mestu 0“, kao dve nule, i odgovor bi bio pogrešan.</p>`],
      ["Prvo ili poslednje pojavljivanje", `
        <p>Moglo bi da se upisuje samo prvo pojavljivanje. Tada se u većini krugova ne piše ništa, ali je potrebno još jedno pitanje: da li je slovo novo. Probano je: za reči od hiljadu slova i duže taj oblik je bio brži od ovog, a za srednje duge sporiji. U oba slučaja je za duge reči izabrano rešenje brže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva čitanja i dva upisivanja po mestu, za 50.000 slova ukupno 200.000. <b>Memorija, O(1)</b>: dve tabele od po 256 brojeva, zajedno 2 KB, bez obzira na dužinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(1..).zip(…)")} je brojač koji kreće od jedan. ${concept("enumerate", "enumerate")} uvek kreće od nule. Vidi i ${concept("zip", "zip")}.</li>
        <li>${code("seen_a != seen_b")} poredi dve reference ${code("&amp;mut i32")}, i Rust pri tom poredi brojeve na koje pokazuju, a ne adrese.</li>
        <li>Tabela ima 256 mesta, a ne 128, zato što je indeks bajt. Kompajler tada zna da je uvek u granicama i izostavi proveru.</li></ul>`],
    ],
  };

  // ---------- 4. zamene ----------
  const mapping = {
    id: "zamene", tab: "4. Zamene i zauzeta slova", name: "Zamene i zauzeta slova", file: "mapping", best: true, technique: ["Direct addressing"], title: "Drugi smer se pita samo za novo slovo", height: 320, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Tabela pamti zamenu svakog slova. Kad je par već poznat, posla više nema. Samo kad slovo prvi put dobija zamenu, pita se i da li je ta zamena slobodna.",
    pro: "Za poznat par jedno čitanje i jedno poređenje, bez upisivanja", con: "Svako novo slovo je iznenađenje za procesor, pa na reči od stotinak raznih znakova gubi",
    why: [["Zašto je izabrano", "Ista složenost kao kod poslednjeg mesta, a na najdužim rečima oko dvaput brže."], ["Zamka", `Bez tabele ${code("taken")} bi ${code("badc")} i ${code("baba")} prošle kao ispravne.`]],
    frames({ s, t }) {
      const f = [], n = s.length, to = {}, taken = {};
      const snap = (o) => f.push({ to: { ...to }, taken: { ...taken }, ...o });
      snap({ hl: ["let mut swap = [FREE; 256];", "let mut taken = [false; 256];"], say: `${code("swap")} će za svako slovo iz ${code("s")} čuvati njegovu zamenu, a ${code("taken")} za svako slovo iz ${code("t")} samo da ili ne: da li je već nečija zamena.` });
      let told = false;
      for (let i = 0; i < n; i++) {
        const [a, b] = [s[i], t[i]];
        if (to[a] === b) {
          snap({ at: i, kind: "known", hl: ["if *to == b {"], say: told ? `${L(a)} opet prelazi u ${L(b)}. Poznat par.` : `${L(a)} prelazi u ${L(b)}, i to već piše u tabeli. Krug je gotov posle jednog čitanja. Tabela ${code("taken")} se i ne gleda, jer je drugi smer proveren kad je par nastao.` });
          told = true;
          continue;
        }
        if (to[a] || taken[b]) {
          snap({ at: i, bad: to[a] ? "swap" : "taken", hl: ["if *to != FREE || taken[usize::from(b)] {"], say: to[a] ? `${L(a)} već ima zamenu ${L(to[a])}, a ovde bi morala da bude ${L(b)}. Isto slovo ne sme da ima dve.` : `${L(a)} je novo i nema zamenu, pa prva tabela ne vidi problem. Ali ${L(b)} je zauzeto: dato je slovu ${L(Object.keys(to).find((c) => to[c] === b))}.` });
          snap({ at: i, bad: to[a] ? "swap" : "taken", done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>${i < n - 1 ? `, i ostatak reči se ne gleda` : to[a] ? "" : ". Da je postojala samo jedna tabela, odgovor bi bio true, i to pogrešno"}.` });
          return f;
        }
        to[a] = b; taken[b] = true;
        const count = Object.keys(to).length;
        snap({ at: i, kind: "new", hl: ["*to = b;", "taken[usize::from(b)] = true;"], say: count === 1 ? `${L(a)} je novo, a ${L(b)} slobodno. Zapisuje se par, i ${L(b)} postaje zauzeto.` : `Nov par: ${L(a)} prelazi u ${L(b)}. Oba su bila slobodna.` });
      }
      snap({ done: true, answer: true, hl: ["for (a, b) in s.bytes().zip(t.bytes()) {"], say: `Sva slova su prošla. Odgovor je <b>true</b>, a u tabeli ${code("swap")} je i sama zamena.` });
      return f;
    },
    draw(f, { s, t }) {
      const i = f.at, now = f.bad ? "compare" : f.kind === "new" ? "found" : "active", m = [counter(f.done ? verdict(f.answer) : i == null ? "tabele su prazne" : `mesto ${i}: ${f.bad ? "ne može" : f.kind === "new" ? "nov par" : "poznat par"}`)];
      const look = (j) => (f.done && f.answer ? "found" : j === i ? now : j < i ? "dim" : "idle");
      m.push(...word("s", s, 44, look), ...word("t", t, 90, look));
      m.push(...table("sw", "swap", 172, unique(s), (c) => f.to[c] ?? "", (c) => (i != null && c === s[i] ? (f.bad === "taken" ? "active" : now) : "idle")));
      m.push(...table("tk", "taken", 254, unique(t), (c) => (f.taken[c] ? "da" : ""), (c) => (i != null && c === t[i] && f.kind !== "known" ? (f.bad === "swap" ? "idle" : now) : "idle")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najprirodnije rešenje ima dve tabele: zamenu za svako slovo iz ${code("s")}, i za svako slovo iz ${code("t")} čija je zamena. Na svakom mestu se proveri da li se obe slažu.</p>
        <p>Druga tabela međutim skoro nikad nije potrebna. Ako ${code("swap")} za slovo a već kaže b, taj par je negde ranije zapisan, i tada je b proglašeno zauzetim. Drugi smer se zato pita <b>samo kad par nastaje</b>. A tada je dovoljno znati da li je b zauzeto, bez toga čije je.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: zapisani parovi su jedan na jedan, i sva pregledana slova poštuju te parove. Poznat par ništa ne menja. Nov par se upisuje samo ako a nema zamenu i b nije zauzeto, pa ostaje jedan na jedan. U svim ostalim slučajevima bi jedno slovo moralo da bude u dva para, i tada zamena ne postoji.</p>`],
      ["Gde bi jedna tabela pogrešila", `
        <p>Za ${L("lopov")} i ${L("kajak")} su parovi l→k, o→a, p→j, o→a i na kraju v→k. Slovo v je novo, pa u tabeli zamena nema nikakvog sukoba. Sukob je u tome što je k već dato slovu l, a to vidi samo ${code("taken")}.</p>`],
      ["Zašto je brzo, i kada nije", `
        <p>Za poznat par krug je jedno čitanje tabele i jedno poređenje. Procesor unapred pretpostavi da će tako biti, i obrađuje više slova istovremeno. Kod poslednjeg mesta svaki krug mora i dva puta da upiše.</p>
        <p>Novo slovo ide drugom granom, i procesor tu pogreši u pretpostavci. Svako novo slovo tako košta koliko i desetak običnih krugova. Novih slova je najviše 128, pa se u dugoj reči to ne oseti. U reči od sto nasumičnih znakova novo je više od polovine, i tu ovo rešenje gubi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: za 50.000 slova 50.000 krugova, od kojih najviše 128 zapisuje nov par. <b>Memorija, O(1)</b>: dve tabele od po 256 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Oznaka ${code("FREE")} je bajt 255. On se ne pojavljuje ni u jednom ispravnom UTF-8 tekstu, a ${code("String")} je uvek ispravan, pa se ne može pomešati sa slovom. Nula bi bila loša oznaka, jer je to ispravan ASCII znak.</li>
        <li>Sa ${code("Option&lt;u8&gt;")} bi bilo čitljivije, i tabela bi bila dvaput veća. Probano je: za duge reči je bilo oko jedan i po put sporije.</li>
        <li>${code("to")} je promenljiva referenca na mesto u tabeli, pa se isti indeks ne računa ponovo pri upisu.</li>
        <li>${concept("const", "const")} unutar funkcije važi samo u njoj, pa ide uz rešenje i kad se kopira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 205, title: "Isomorphic Strings", difficulty: "Lako", url: "https://leetcode.com/problems/isomorphic-strings/",
    meta: {
      date: "2026-12-20",
      card: "uparivanje-po-kljucu",
      summary: "Proveri da li se jedna reč može dobiti od druge zamenom slova jedan na jedan.",
      topics: ["Bijection", "Strings"],
      techniques: ["Direct addressing", "Brute force", "Canonical form"],
      structures: ["Array", "String", "Vec"],
      rust: ["as_bytes", "const", "enumerate", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }, { id: "t", label: "t", size: 12 }],
      presets: [
        { label: "Greška samo u drugom smeru", values: { s: "lopov", t: "kajak" } },
        { label: "LeetCode 1", values: { s: "egg", t: "add" } },
        { label: "LeetCode 2", values: { s: "foo", t: "bar" } },
        { label: "LeetCode 3", values: { s: "paper", t: "title" } },
        { label: "Zamka: badc i baba", values: { s: "badc", t: "baba" } },
        { label: "Odgovaraju: papir i tetak", values: { s: "papir", t: "tetak" } },
        { label: "Samo zamenjena mesta", values: { s: "ab", t: "ba" } },
      ],
      parse(q) {
        const s = q.s.trim(), t = q.t.trim();
        for (const [k, w] of [["s", s], ["t", t]]) {
          if (!/^[\x21-\x7e]+$/.test(w)) throw new Error(`${k}: bar jedan znak, bez razmaka i bez slova van ASCII skupa.`);
          if (w.length > 10) throw new Error(`${k}: za prikaz treba najviše 10 znakova.`);
        }
        if (s.length !== t.length) throw new Error("Reči moraju da budu iste dužine.");
        return { s, t };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), k = 1 + Math.floor(rnd() * 5), letter = () => Math.floor(rnd() * k), shift = 1 + Math.floor(rnd() * 20);
        const codes = Array.from({ length: n }, letter), word = (cs, by) => cs.map((c) => String.fromCharCode(97 + ((c + by) % 26))).join("");
        const other = [...codes];
        if (rnd() < 0.5) other[Math.floor(rnd() * n)] = letter();
        return { s: word(codes, 0), t: word(other, shift) };
      },
      valid: ({ s, t }, ans) => ans === same(s, t),
    },
    scenes: [task, pairs, canonical, last, mapping],
    compare: {
      nLabel: "dužina reči", race: [10, 100, 1000, 10000],
      layouts: [["letters", "26 slova"], ["printable", "95 raznih znakova"], ["same", "jedno isto slovo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Reči uvek odgovaraju jedna drugoj, pa nijedno rešenje ne može da stane ranije. Pravljenje ulaza se ne meri, a oslobađanje dve reči se meri, jer ih funkcija dobija u vlasništvo. Svaki par mesta za 50.000 znakova nije meren, jer bi trajao predugo.",
      verdictTitle: "Izabrano: zamene i zauzeta slova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 100) / 10);
        const a = at("letters", 50000), q = at("letters", 10000), names = { letters: "26 slova", printable: "95 znakova", same: "isto slovo" }, others = { all_pairs: "svaki par", canonical: "kanonski oblik", last_seen: "poslednje mesto" };
        const loses = Object.keys(names).flatMap((l) => bench[l].flatMap((r) => {
          const [who, best] = Object.keys(others).filter((k) => r[k] != null).map((k) => [k, r[k]]).sort((p, q) => p[1] - q[1])[0];
          return best < r.mapping * 0.97 ? [`${names[l]}, n = ${num(r.n)}: ${others[who]} ${Math.round(best)} ns, izabrano ${Math.round(r.mapping)} ns`] : [];
        }));
        return `<p>Najbolja složenost, i najmanje posla za poznat par. Za 50.000 slova, koliko zadatak najviše dozvoljava, traje ${us(a.mapping)} µs.</p>
        <ul><li><b>Zašto ne poslednje mesto:</b> ista složenost, ali na svakom mestu upisuje u obe tabele. Za 50.000 slova traje ${x(a.last_seen, a.mapping)} puta duže.</li>
        <li><b>Zašto ne kanonski oblik:</b> za dve reči pravi dva niza brojeva. Za 50.000 slova traje ${x(a.canonical, a.mapping)} puta duže.</li>
        <li><b>Zašto ne svaki par:</b> kvadratno. Već za 10.000 slova traje ${num(Math.round(q.all_pairs / 1e5) / 10)} ms, a izabrano ${us(q.mapping)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `kad su nova slova česta u odnosu na dužinu, pa procesor često pogreši granu. Merenja na kojima je drugo rešenje brže za više od 3 %: ${loses.join("; ")}. Razlika je ispod mikrosekunde, dok je na najdužim rečima dobitak ${us(a.last_seen - a.mapping)} µs.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Kako koje rešenje vidi drugi smer", `
          <table><thead><tr><th>rešenje</th><th>šta hvata dva slova sa istom zamenom</th></tr></thead><tbody>
          <tr><td>svaki par mesta</td><td>poređenje „isto“ gore i „isto“ dole, u oba pravca odjednom</td></tr>
          <tr><td>kanonski oblik</td><td>novo slovo gore i staro dole daju različite brojeve</td></tr>
          <tr><td>poslednje mesto</td><td>nula gore i broj dole nisu isto</td></tr>
          <tr><td>zamene i zauzeta slova</td><td>posebna tabela zauzetih</td></tr></tbody></table>
          <p>Prva tri taj smer ne mogu da zaborave, jer je u samom poređenju. Kod četvrtog je on poseban red koda, i baš taj red najčešće nedostaje.</p>`],
        ["Isto pitanje van zagonetki", `
          <p>Dva sistema vode iste kupce pod različitim šiframa, i postoji spisak parova stara šifra, nova šifra. Pre spajanja podataka mora da se zna da li je veza jedan na jedan. Ako stara šifra ima dve nove, podaci jednog kupca će se razdvojiti. Ako dve stare imaju istu novu, dva kupca će se nečujno spojiti u jednog. Druga greška je gora, a provera u samo jednom smeru je ne vidi.</p>
          <p>Tada su ključevi tekst ili veliki brojevi, pa umesto tabele od 256 mesta idu dve heš mape, a korisno je vratiti i koji su zapisi u sukobu, a ne samo ne.</p>`],
        ["Dve reči ili mnogo reči", `
          <p>Za jedan par reči je kanonski oblik posao viška. Čim ih ima mnogo, odnos se okreće: za hiljadu reči je to hiljadu obrazaca, a poređenja svake sa svakom bi bilo skoro pola miliona.</p>`],
        ["Tabela ili heš mapa", `
          <p>Svi znakovi su bajtovi, pa je tabela od 256 mesta dovoljna i kad tekst nije engleski. Tada se, doduše, porede bajtovi, a ne slova: č u UTF-8 zauzima dva bajta. Za prava slova bi trebalo ${code("chars()")} i ${concept("hashmap", "HashMap")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dve pune tabele zamena.</b> Ista zamisao kao izabrano rešenje, ali se oba smera proveravaju na svakom mestu. Probano je u dva oblika. Oba su na dugim rečima sporija od izabranog.</li>
          <li><b>Jedna mapa, pa poziv sa zamenjenim rečima.</b> Tačno je, ali kroz reči prolazi dvaput.</li>
          <li><b>Brojanje različitih parova.</b> Reči odgovaraju ako različitih parova ima tačno koliko i različitih slova u svakoj od njih. Lepo za proveru, i tako rade testovi, ali traži tri skupa i prolaz do kraja.</li>
          <li><b>Samo broj pojavljivanja slova.</b> Pogrešno: ${code("aab")} i ${code("aba")} imaju iste brojeve, a obrazac im je različit.</li></ul>`],
      ],
    },
  });
})();
