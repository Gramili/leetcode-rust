// Add Strings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 42, P = 48, C = W / 2 + 30, MAX = 12;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digits = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const low = (t) => [...t].reverse().map(Number); // od jedinica
  /** Zbir tekstova, od jedinica, sa prenosom iz svake kolone. */
  const add = (a, b) => (BigInt(a) + BigInt(b)).toString();
  const sumText = (x, y, was, sum) => `${x} + ${y}${was ? " + 1" : ""} = ${sum}`;

  // ---------- crtanje ----------
  /** p-to mesto sdesna, kad je ukupno `cols` kolona. */
  const colX = (p, cols) => C + (cols * P) / 2 - (p + 1) * P + (P - S) / 2;
  const label = (key, y, t) => mark.text("l" + key, 12, y + S / 2 + 5, t, { cls: "label", size: 14 });
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Red cifara; `d` ide od jedinica. */
  const row = (key, d, y, cols, state = () => "idle", size = 19) => d.map((x, p) => mark.cell(key + p, colX(p, cols), y, S, S, x, { state: state(p), size }));
  const rule = (y, cols) => mark.link("rule", colX(cols - 1, cols), y, colX(0, cols) + S, y);
  const width = ({ a, b }) => Math.max(a.length, b.length) + 1;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Brojevi koji ne staju ni u jedan tip", height: 290,
    lead: "Dva nenegativna broja su zadata kao tekst, do 10.000 cifara svaki. Treba vratiti njihov zbir, takođe kao tekst. Pretvaranje celog teksta u broj i gotova biblioteka za velike brojeve nisu dozvoljeni.",
    frames({ a, b }) {
      const r = add(a, b), A = low(a), B = low(b), n = Math.max(a.length, b.length), carries = [];
      let c = 0;
      for (let p = 0; p < n; p++) { c = (A[p] ?? 0) + (B[p] ?? 0) + c > 9 ? 1 : 0; carries.push(c); }
      const made = carries.filter(Boolean).length, short = Math.min(a.length, b.length);
      return [
        { say: `Prvi broj ima ${digits(a.length)}, a drugi ${digits(b.length)}. ${a.length === b.length ? "Iste su dužine, ali to ne mora da bude tako." : "Poravnavaju se po poslednjoj cifri, kao na papiru, a ne po prvoj."}` },
        { limit: true, say: `Ovi bi stali u ${code("u64")}. Ali u najširi ceo tip u Rustu, ${code("u128")}, staje najviše 39 cifara, a zadatak dozvoljava 10.000. Zato se ne računa sa celim brojevima, nego sa ciframa.` },
        { carries, say: made ? `Kolona čiji je zbir 10 ili više prenosi jedinicu u kolonu levo. Ovde se to dešava ${made} ${plural(made, "put", "puta", "puta")}.${carries.slice(short).some(Boolean) && a.length !== b.length ? " Obrati pažnju: prenos ide i kroz kolone u kojima kraćeg broja više nema." : ""}` : "Nijedna kolona ne prelazi 9, pa prenosa ovde nema." },
        { r, say: `Ispod crte je zbir. ${r.length > n ? "Prenos je izašao iz najviše kolone, pa zbir ima jednu cifru više od dužeg broja." : `Ima ${digits(r.length)}, koliko i duži broj. Najviše može da ima jednu više.`}` },
        { r, done: true, answer: r, say: `Odgovor je <b>${code(r)}</b>.` },
      ];
    },
    draw(f, inp) {
      const { a, b } = inp, n = width(inp), m = [label("a", 60, "num1"), label("b", 112, "num2"), ...row("a", low(a), 60, n), ...row("b", low(b), 112, n), rule(166, n)];
      if (f.carries) f.carries.forEach((c, p) => c && m.push(mark.text("c" + p, colX(p + 1, n) + S / 2, 50, "+1", { anchor: "middle", cls: "strong", size: 15 })));
      if (f.r) m.push(label("r", 178, "zbir"), ...row("r", low(f.r), 178, n, () => (f.done ? "found" : "active")));
      return [...m, ...formula(262, f.limit ? "u64: do 20 cifara,  u128: do 39,  zadatak: do 10.000" : f.done ? "gotovo" : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a: ${code('"11" + "123"')} je ${code('"134"')}, ${code('"456" + "77"')} je ${code('"533"')}, a ${code('"0" + "0"')} je ${code('"0"')}. Radi se ono što se uči u školi: sabiranje jedno ispod drugog, od poslednje cifre.</p>`],
      ["Zamke", `
        <ul><li><b>Različite dužine.</b> Kraći broj se ponaša kao da ispred ima nule.</li>
        <li><b>Prenos posle kraja kraćeg broja.</b> Nije dovoljno prepisati ostatak dužeg. U 9999 + 1 drugi broj nestane posle prve kolone, a prenos ide do kraja.</li>
        <li><b>Prenos na samom kraju.</b> Kad nema više nijedne cifre, prenos još može da postoji i postaje nova prva cifra.</li>
        <li><b>Znak nije cifra.</b> Znak „7“ je u memoriji broj 55. Tek razlika prema znaku „0“, koji je 48, daje 7.</li></ul>`],
      ["Zašto je pretvaranje zabranjeno, i zašto ni ne pomaže", `
        <p>${code("num1.parse::<u128>()")} radi do 38 cifara, a za neke brojeve od 39. Za duže vrati grešku. Zadatak to zabranjuje da bi se napravilo ono što biblioteke za velike brojeve rade iznutra.</p>
        <p>Dozvoljeno je pretvarati <b>delove</b> teksta, i na tome počiva poslednje rešenje.</p>`],
      ["Srodni zadaci", `
        <ul><li><a href="../leetcode_0002_add_two_numbers/index.html">Add Two Numbers</a>: isto, a cifre su u listi, već od jedinica.</li>
        <li><a href="../leetcode_0066_plus_one/index.html">Plus One</a>: dodaje se samo jedinica.</li>
        <li><a href="../leetcode_0067_add_binary/index.html">Add Binary</a>: isto, u osnovi 2.</li>
        <li><a href="../leetcode_0043_multiply_strings/index.html">Multiply Strings</a>: množenje, a sabiranje je njegov poslednji korak.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki tekst ima od 1 do 10.000 znakova, i to samo cifre.</li>
        <li>Vodećih nula nema, osim kad je broj baš nula. Zato ih ni zbir ne može imati.</li></ul>`],
    ],
  };

  // ---------- 1. cifra po cifra ----------
  const byDigit = {
    id: "cifra_po_cifra", tab: "1. Cifra po cifra", name: "Cifra po cifra", file: "digit_by_digit", technique: ["Digit by digit", "Carry propagation"], title: "Kao na papiru, sa prenosom", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Oba teksta se čitaju od kraja. U svakoj koloni se saberu dve cifre i prenos: poslednja cifra zbira se piše, a desetica prenosi. Sa <code>n</code> je označena dužina dužeg broja.",
    pro: "Najlakše se objašnjava, i jedna petlja pokriva sve slučajeve", con: "Pravi nov tekst, okreće ga i prolazi kroz sve cifre",
    why: [["Prednost", "Isti kod radi za svaku osnovu; menja se samo broj 10."], ["Mana", "Jedan krug po cifri i kad kraći broj odavno nema šta da doda."]],
    frames({ a, b }) {
      const A = low(a), B = low(b), n = Math.max(A.length, B.length), out = [], f = [];
      let carry = 0, wrote = false;
      f.push({ carry, out: [], hl: ["let mut carry = 0;"], say: "Jedinice su na kraju teksta, pa se oba čitaju unazad. Prenos je na početku nula." });
      for (let p = 0; p < n; p++) {
        const x = A[p] ?? 0, y = B[p] ?? 0, was = carry, sum = x + y + was, gone = A[p] == null ? "num1" : B[p] == null ? "num2" : null;
        out.push(sum % 10); carry = sum > 9 ? 1 : 0;
        const first = gone && p === Math.min(A.length, B.length), lesson = carry && !wrote;
        if (carry) wrote = true;
        f.push({ p, carry, out: [...out], text: sumText(x, y, was, sum), hl: ["let sum = digit(x) + digit(y) + carry;", "out.push(b'0' + sum % 10);", "carry = sum / 10;"],
          say: `${first ? `Broj ${code(gone)} je potrošen. Iterator od sada vraća ${code("None")}, a to se računa kao nula. ` : ""}${sumText(x, y, was, sum)}${lesson ? `. Piše se ostatak pri deljenju sa 10, dakle ${sum % 10}, a desetica se prenosi u levu kolonu.` : `: piše se ${sum % 10}${carry ? ", prenosi 1" : was ? ", i prenosa više nema" : ""}.`}` });
      }
      if (carry) { out.push(1); f.push({ carry: 0, extra: true, out: [...out], hl: ["if x.is_none() && y.is_none() && carry == 0 {"], say: "Cifara više nema, ali prenos je ostao. Uslov za kraj traži da nestane i on, pa petlja napravi još jedan krug: 0 + 0 + 1 = 1." }); }
      const r = [...out].reverse().join("");
      f.push({ carry: 0, out: [...out], done: true, answer: r, hl: ["out.reverse();", "String::from_utf8(out).unwrap()"], say: `U nizu su cifre od jedinica naviše, pa se okrenu i postanu tekst: <b>${code(r)}</b>. (Na slici su sve vreme u uobičajenom redosledu.)` });
      return f;
    },
    draw(f, inp) {
      const { a, b } = inp, n = width(inp), st = (p) => (p === f.p ? "active" : f.done || f.extra || p < (f.p ?? 0) ? "seen" : "idle");
      const m = [counter(f.done ? "gotovo" : `prenos: ${f.carry}`), label("a", 60, "num1"), label("b", 112, "num2"), label("r", 178, "out"), ...row("a", low(a), 60, n, st), ...row("b", low(b), 112, n, st), rule(166, n)];
      m.push(...row("r", f.out, 178, n, (p) => (f.done ? "found" : p === f.p || (f.extra && p === f.out.length - 1) ? "compare" : "idle")));
      if (f.carry && f.p != null) m.push(mark.text("c", colX(f.p + 1, n) + S / 2, 50, "+1", { anchor: "middle", cls: "strong", size: 15 }));
      return [...m, ...formula(276, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zbir jedne kolone je najviše 9 + 9 + 1 = 19. Zato je prenos uvek 0 ili 1, nikad veći. Vidi ${concept("prenos-cifre", "Carry propagation")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle p kolona upisane cifre i prenos zajedno vrede tačno koliko zbir poslednjih p cifara oba broja. Nova kolona doda svoje dve cifre, a zatim taj iznos samo razdeli: ono što staje u jednu cifru se upiše, a desetica pređe levo. Na kraju su uračunate sve cifre, i nije ostao nijedan prenos.</p>`],
      ["Jedna petlja umesto četiri", `
        <p>Uobičajeno je pisati: dok traju oba broja, pa dok traje prvi, pa dok traje drugi, pa ako je ostao prenos. Ovde su to iste tri vrednosti u jednoj petlji: potrošen iterator daje ${code("None")}, a on znači nulu. Petlja staje tek kad nema ni prve cifre, ni druge, ni prenosa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: krug za svaku cifru dužeg broja, i jedno okretanje. <b>Memorija, O(n)</b> za nov tekst.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("bytes().rev()")} čita bajtove od kraja. Cifre su u tekstu po jedan bajt, pa je bajt isto što i znak.</li>
        <li>Mesto za jednu cifru više se zauzme odmah. Bez njega bi se na poslednjem prenosu cela memorija možda selila.</li>
        <li>${concept("from-utf8", "String::from_utf8")} proveri da li su bajtovi ispravan tekst. Cifre to uvek jesu, pa ${code("unwrap")} ne može da prekine program.</li></ul>`],
    ],
  };

  // ---------- 2. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "2. Izmena u mestu", name: "Izmena u mestu", file: "in_place", technique: ["In-place modification", "Carry propagation"], title: "Piši preko dužeg broja i stani na vreme", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Zbir ima koliko i duži broj cifara, ili jednu više. Zato se upisuje preko njega. Kad kraći broj nestane i nema prenosa, ostatak je već tačan.",
    pro: "Bez novog teksta i bez okretanja; uz kratak drugi broj radi vrlo malo", con: "I dalje jedna cifra po krugu",
    why: [["Prednost", "Vreme zavisi uglavnom od kraćeg broja, a ne od dužeg."], ["Zamka", "Nije dovoljno da nestane kraći broj. Mora da nestane i prenos."]],
    frames({ a, b }) {
      const swap = a.length < b.length, B = low(swap ? a : b), d = low(swap ? b : a), n = d.length, f = [];
      let carry = 0, p = 0;
      f.push({ d: [...d], B, carry, hl: ["let mut digits = long.into_bytes();"], say: `${swap ? `Duži je ${code("num2")}, pa brojevi menjaju uloge. Zbir ne zavisi od redosleda.` : a.length === b.length ? "Brojevi su iste dužine, pa se piše preko prvog." : `Duži je ${code("num1")}, i piše se preko njega.`} ${code("into_bytes")} ne prepisuje cifre: isti komad memorije prestaje da bude tekst i postaje niz bajtova.` });
      for (; p < n; p++) {
        if (p >= B.length && !carry) break;
        const x = d[p], y = B[p] ?? 0, was = carry, sum = x + y + was;
        d[p] = sum % 10; carry = sum > 9 ? 1 : 0;
        f.push({ d: [...d], B, p, carry, text: sumText(x, y, was, sum), hl: [p < B.length ? "Some(c) => c - b'0'," : "None => 0,", "*digit = b'0' + sum % 10;", "carry = sum / 10;"],
          say: p === 0 ? `${sumText(x, y, was, sum)}. Cifra ${sum % 10} se upisuje preko stare ${x}, koja više nije potrebna. Prenos je ${carry}.` : p === B.length ? `Kraći broj je potrošen, ali prenos nije, pa se mora dalje: ${x} + 1 = ${sum}${carry ? ", i opet se prenosi" : ", i prenos nestaje"}.` : `${sumText(x, y, was, sum)}: ostaje ${sum % 10}, prenos ${carry}.` });
      }
      if (p < n) f.push({ d: [...d], B, stop: p, carry, hl: ["None if carry == 0 => break,"], say: `Nema više ni cifara kraćeg broja ni prenosa. ${n - p === 1 ? "Preostala cifra levo je već tačna i ne čita se" : `Preostalih ${n - p} cifara levo je već tačno i ne čitaju se`}. Kad je jedan broj od 10.000 cifara, a drugi od deset, ovako se preskoči skoro ceo posao.` });
      if (carry) { d.push(1); f.push({ d: [...d], B, grown: true, carry: 0, hl: ["digits.insert(0, b'1');"], say: "Prenos je izašao iz najviše cifre. Jedinica se umeće na početak, a sve ostale cifre se pomere za jedno mesto. To se dešava najviše jednom." }); }
      const r = [...d].reverse().join("");
      f.push({ d: [...d], B, done: true, stop: p, carry: 0, answer: r, hl: ["String::from_utf8(digits).unwrap()"], say: `Isti komad memorije opet postaje tekst: <b>${code(r)}</b>.` });
      return f;
    },
    draw(f, inp) {
      const n = width(inp), m = [counter(f.done ? "gotovo" : `prenos: ${f.carry}`), label("d", 60, "digits"), label("b", 140, "kraći")];
      m.push(...row("d", f.d, 60, n, (p) => (f.done ? "found" : p === f.p ? "active" : f.grown && p === f.d.length - 1 ? "found" : f.stop != null && p >= f.stop ? "dim" : f.stop != null || f.grown || p < (f.p ?? 0) ? "seen" : "idle")));
      m.push(...row("b", f.B, 140, n, (p) => (p === f.p ? "compare" : f.done || f.stop != null || f.grown || p < (f.p ?? 0) ? "dim" : "idle")));
      if (f.carry && f.p != null) m.push(mark.text("c", colX(f.p + 1, n) + S / 2, 50, "+1", { anchor: "middle", cls: "strong", size: 15 }));
      return [...m, ...formula(240, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Oba teksta su stigla u vlasništvo funkcije i posle zbira nikome ne trebaju. Duži zato može da posluži kao mesto za odgovor. Ista misao je u zadacima <a href="../leetcode_0002_add_two_numbers/index.html#u_mestu">2</a> i <a href="../leetcode_0067_add_binary/index.html#u_mestu">67</a>.</p>`],
      ["Kada sme da se stane", `
        <p>Cifra se menja samo ako joj se nešto dodaje: cifra kraćeg broja ili prenos. Kad nema nijednog, ne menja se ni ona ni ijedna levo od nje, jer nov prenos nema gde da nastane.</p>
        <p>Koliko daleko prenos obično ide? Posle kraja kraćeg broja putuje samo kroz devetke, a svaka cifra je devetka u jednom od deset slučajeva. Zato najčešće stane na prvoj cifri. Najgori ulaz su same devetke.</p>`],
      ["Zašto se bira duži", `
        <p>Preko kraćeg ne bi moglo da se piše bez proširivanja sa leve strane, a ono pomera sve cifre. Kad je izabran duži, umetanje je potrebno samo za poslednji prenos.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, a uobičajeno srazmerno <b>kraćem</b> broju, uz proveru gotovog teksta na kraju, koja je vrlo brza. <b>Memorija, O(1)</b>, osim kad zbir dobije cifru više, pa niz mora da poraste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Grana ${code("None if carry == 0 => break")} mora da stoji ispred opšte ${code("None => 0")}, jer se obrasci probaju odozgo. Vidi ${concept("match-sa-uslovom", "match guards")}.</li>
        <li>${code("break")} u grani nema vrednost, a ipak se slaže sa ostalima koje daju broj: posle njega se ionako ne nastavlja.</li>
        <li>${concept("vec-insert", "insert(0, …)")} pomera ceo niz. To je u redu jednom na kraju, a bilo bi O(n²) kad bi se tako dodavala svaka cifra.</li></ul>`],
    ],
  };

  // ---------- 3. blokovi ----------
  const blocks = {
    id: "blokovi", tab: "3. Osam cifara odjednom", name: "Osam cifara odjednom", file: "blocks", best: true, technique: ["Block-wise addition", "Carry propagation", "In-place modification"], title: "Neka prenos obavi procesor", height: 410,
    time: "O(n)", space: "O(1)",
    lead: "Osam znakova je osam bajtova, dakle jedan <code>u64</code>. Kad se svakom bajtu doda još 246, zbir cifara 10 postaje 256, a to je tačno prenos u susedni bajt. Jedno sabiranje tako reši osam kolona.",
    pro: "Osam puta manje krugova, bez grananja zbog prenosa i bez prevođenja teksta u broj", con: "Broj 246 traži objašnjenje, a ostatak do osam cifara se radi posebno",
    why: [["Zašto je izabrano", "Ista složenost kao kod ostalih, a na dugačkim brojevima je višestruko najbrže."], ["Mana", "Ispod osam cifara blokova nema, i radi isto što i prethodno rešenje."]],
    frames({ a, b }) {
      const swap = a.length < b.length, d = low(swap ? b : a), B = low(swap ? a : b), n = d.length, f = [];
      let carry = 0, start = 0;
      f.push({ d: [...d], B, hl: ["let mut blocks = digits.rchunks_exact_mut(8);"], say: `Piše se preko dužeg broja, kao malopre. Od kraja se odvajaju <b>blokovi od po osam cifara</b>. ${n < 8 ? `Broj ih ima samo ${n}, pa celog bloka nema i sve ide cifru po cifru.` : n === 8 ? "Ceo broj je tačno jedan blok." : `Ovde je to jedan blok, a levo od njega ${n - 8 === 1 ? "ostaje još jedna cifra" : `${plural(n - 8, "ostaje", "ostaju", "ostaje")} još ${n - 8}`}.`}` });
      if (n >= 8) {
        const x = d.slice(0, 8), y = range8.map((p) => B[p] ?? 0), total = [], got = [], big = { x, y };
        let c = 0;
        for (const p of range8) { const t = x[p] + y[p] + 246 + c; total.push(t % 256); c = t > 255 ? 1 : 0; got.push(c); }
        f.push({ d: [...d], B, big, step: 1, hl: [B.length >= 8 ? "load(*last)" : "load(padded)", "let left = load(block.try_into().unwrap()) + carry;"], say: `Osam znakova se pročita kao jedan broj od 64 bita, i od svih osam se jednim oduzimanjem skine kôd znaka „0“. U svakom bajtu ostaje cifra od 0 do 9.${B.length < 8 ? " Kraći broj ima manje od osam cifara, pa se dopuni nulama." : ""}` });
        const made = got.filter(Boolean).length;
        f.push({ d: [...d], B, big, step: 2, total, got, hl: ["left.overflowing_add(other + FILL)"], say: `Svakom bajtu se doda i 246, pa se sve sabere <b>jednim</b> sabiranjem. U bajt staje najviše 255, a 10 + 246 je 256: ostaje 0, i jedinica prelazi u bajt levo. ${made ? `Takvih prenosa je ovde ${made}, i svi su se desili unutar tog jednog sabiranja.` : "Ovde nijedan bajt nije prešao 255."}` });
        carry = c;
        f.push({ d: [...d], B, big, step: 3, total, got, carry, hl: ["carry = u64::from(overflow);"], say: carry ? `I najviši bajt je preneo, a levo od njega nema mesta. ${code("overflowing_add")} to javlja posebno, i to je prenos za sledeći blok.` : `Najviši bajt nije preneo, pa je prenos za sledeći blok nula.` });
        for (const p of range8) d[p] = got[p] ? total[p] : total[p] - 246;
        const kept = 8 - made;
        f.push({ d: [...d], B, big, step: 4, total, got, carry, out: 8, hl: ["let kept = (sum >> 7) & ONES;", "let sum = sum - kept * 246;"], say: `${made === 8 ? "Svaki bajt je preneo, pa u svima već stoji gotova cifra." : `${made ? "U bajtu koji je preneo već stoji gotova cifra." : ""} ${kept === 1 ? "Jedan bajt nije preneo i još nosi" : `Bajtova koji nisu preneli ima ${kept}, i svaki još nosi`} svojih 246, pa se ${kept === 1 ? "od njega" : "od njih"} toliko oduzme.`} Razlikuju se po najvišem bitu: do 9 je nula, a od 246 naviše jedinica.` });
        start = 8;
      }
      for (let p = start; p < n; p++) {
        const x = d[p], y = B[p] ?? 0, was = carry, sum = x + y + was;
        d[p] = sum % 10; carry = sum > 9 ? 1 : 0;
        f.push({ d: [...d], B, p, carry, out: p, text: sumText(x, y, was, sum), hl: ["let sum = *digit - b'0' + other + carry;", "*digit = b'0' + sum % 10;"], say: `${p === start ? (start ? `Cifre ispred blokova, najviše sedam, idu jedna po jedna${was ? ", i prva dobija prenos iz bloka" : ""}. ` : "Cifre idu jedna po jedna. ") : ""}${sumText(x, y, was, sum)}: ostaje ${sum % 10}, prenos ${carry}.` });
      }
      if (carry) { d.push(1); f.push({ d: [...d], B, out: n, grown: true, hl: ["digits.insert(0, b'1');"], say: "Prenos je izašao iz najviše cifre, pa se na početak umeće jedinica." }); }
      const r = [...d].reverse().join("");
      f.push({ d: [...d], B, done: true, answer: r, hl: ["String::from_utf8(digits).unwrap()"], say: `Rezultat je <b>${code(r)}</b>. ${n >= 8 ? "Osam kolona je rešilo jedno sabiranje. Za broj od 10.000 cifara takvih sabiranja je 1.250." : "Na ovako kratkom broju blokovi nisu upotrebljeni; probaj broj od bar osam cifara."}` });
      return f;
    },
    draw(f, inp) {
      const n = width(inp), m = [counter(f.done ? "gotovo" : f.step ? "blok od osam cifara" : f.p != null ? `cifra po cifra, prenos: ${f.carry}` : "zbir se upisuje preko dužeg broja"), label("d", 46, "digits"), label("b", 98, "kraći")];
      const inBlock = (p) => f.step && p < 8;
      m.push(...row("d", f.d, 46, n, (p) => (f.done ? "found" : f.step === 4 && p < 8 ? "found" : inBlock(p) || p === f.p ? "active" : f.grown && p === f.d.length - 1 ? "found" : p < (f.out ?? 0) ? "seen" : "idle")));
      m.push(...row("b", f.B, 98, n, (p) => (f.done ? "dim" : inBlock(p) || p === f.p ? "compare" : p < (f.out ?? 0) ? "dim" : "idle")));
      if (f.step) {
        m.push(rule(156, n));
        if (f.step === 1) m.push(label("x", 172, "left"), label("y", 224, "other"), ...row("x", f.big.x, 172, n, () => "active"), ...row("y", f.big.y, 224, n, (p) => (p < f.B.length ? "compare" : "ghost")));
        else {
          m.push(label("x", 176, "cifre + 246"), label("z", 252, "bajt posle"));
          m.push(...row("x", f.big.x.map((x, p) => x + f.big.y[p] + 246), 176, n, (p) => (f.got[p] ? "compare" : "seen"), 14), ...row("z", f.total, 252, n, (p) => (f.got[p] ? "active" : "idle"), 14));
          f.got.forEach((g, p) => g && m.push(mark.text("g" + p, colX(p, n) - (P - S) / 2, 240, "+1", { anchor: "middle", cls: "strong", size: 14 })));
          if (f.step === 4) m.push(label("w", 328, "cifra"), ...row("w", f.d.slice(0, 8), 328, n, () => "found"));
          if (f.step === 3) m.push(...formula(350, `prenos iz bloka: ${f.carry}`));
        }
      }
      return [...m, ...formula(220, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Sabirač u procesoru sabira 64 bita odjednom, i prenos kroz sva mesta obavi sam. Kad cifre idu jedna po jedna, od toga se koristi jedan bajt, a prenos se prati ručno.</p>
        <p>Smeta to što bajt „prelazi“ na 256, a cifra na 10. Razlika je 246. Ako se ona unapred doda svakom bajtu, obe granice se poklope. U binarnom sabiranju je isti trik imao broj 254; vidi <a href="../leetcode_0067_add_binary/index.html#blokovi">Add Binary</a>.</p>`],
      ["Šta ostane u bajtu", `
        <table><thead><tr><th>cifre i prenos</th><th>+ 246</th><th>ostaje u bajtu</th><th>prenos</th><th>cifra zbira</th></tr></thead><tbody>
        <tr><td>0</td><td>246</td><td>246</td><td>0</td><td>246 − 246 = 0</td></tr>
        <tr><td>9</td><td>255</td><td>255</td><td>0</td><td>255 − 246 = 9</td></tr>
        <tr><td>10</td><td>256</td><td>0</td><td>1</td><td>0</td></tr>
        <tr><td>19</td><td>265</td><td>9</td><td>1</td><td>9</td></tr></tbody></table>
        <p>Bajt koji je preneo već sadrži cifru. Od onog koji nije treba oduzeti 246.</p>`],
      ["Kako se oduzima samo gde treba", `
        <p>Bajtovi bez prenosa su od 246 do 255, i najviši bit im je 1. Sa prenosom su od 0 do 9, i najviši bit im je 0. ${code("(sum >> 7) & ONES")} spusti taj bit na dno svakog bajta, pa je u bajtu 1 ili 0. Množenjem sa 246 nastaje 246 ili 0, i to se oduzme. Svih osam odluka je doneto bez ijednog ${code("if")}.</p>
        <p>Oduzimanje ne pozajmljuje od suseda: gde se oduzima 246, u bajtu je bar 246.</p>`],
      ["Zašto se bajtovi ne mešaju", `
        <p>U bajt stiže najviše 9 + 9 + 246 + 1 = 265, manje od 512, pa iz njega izlazi najviše jedna jedinica. Susedni bajt je dobija kao što je i cifra levo dobija na papiru.</p>
        <p>Poslednja cifra mora da bude u najnižem bajtu, jer prenos ide od nižih ka višim. Zato se čita sa ${concept("from-be-bytes-i-to-be-bytes", "from_be_bytes")}: prvi znak je najviši bajt.</p>`],
      ["Prenos između blokova", `
        <p>Prenos iz najvišeg bajta izlazi iz celog broja. ${concept("overflowing-add", "overflowing_add")} ga vraća kao podatak uz zbir. Ostala dva sabiranja ne mogu da se preliju: u ${code("left")} je u svakom bajtu najviše 10, a u ${code("other + FILL")} najviše 255.</p>`],
      ["Kraj kraćeg broja", `
        <p>Četiri slučaja, redom: ima još osam cifara; nema više ničega ni prenosa, pa se staje; nema ničega, a prenos još putuje; ima manje od osam, pa se dopuni nulama. Cifre ispred poslednjeg punog bloka, najviše sedam, sabere obična petlja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, sa osam puta manje krugova: 1.250 za 10.000 cifara. <b>Memorija, O(1)</b>: menja se duži broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_last_chunk::<8>()")} vraća sve ispred i poslednjih osam bajtova, kao niz stalne dužine, ili ${code("None")} ako ih nema toliko.</li>
        <li>${code("rchunks_exact_mut(8)")} seče od kraja, a nepotpun ostatak sa početka vraća ${code("into_remainder")}.</li>
        <li>${code("246 * ONES")} se izračuna pri prevođenju, i daje 246 u svakom bajtu. Vidi ${concept("const", "const")}.</li></ul>`],
    ],
  };
  const range8 = [0, 1, 2, 3, 4, 5, 6, 7];

  LC.start({
    strict: true,
    number: 415, title: "Add Strings", difficulty: "Lako", url: "https://leetcode.com/problems/add-strings/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: velike brojeve sabira gotova biblioteka",
      summary: "Saberi dva velika cela broja zadata kao tekst, bez pretvaranja celog teksta u broj.",
      topics: ["Math", "Strings"],
      techniques: ["Digit by digit", "In-place modification", "Carry propagation", "Block-wise addition"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "chunks", "const", "from_be_bytes and to_be_bytes", "match guards", "overflowing_add", "Bit shifts", "rev", "String::from_utf8", "swap and reverse", "Vec::insert", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "num1", size: 14 }, { id: "b", label: "num2", size: 14 }],
      presets: [
        { label: "Prenos ide dalje od kraćeg", values: { a: "1099995804", b: "4738" } },
        { label: "LeetCode 1", values: { a: "11", b: "123" } },
        { label: "LeetCode 2", values: { a: "456", b: "77" } },
        { label: "LeetCode 3: nule", values: { a: "0", b: "0" } },
        { label: "Same devetke plus 1", values: { a: "1", b: "9999999999" } },
        { label: "Bez ijednog prenosa", values: { a: "123412341234", b: "4321432" } },
      ],
      parse(q) {
        const one = (id, name) => {
          const t = q[id].replace(/\s/g, "");
          if (!/^\d+$/.test(t)) throw new Error(`${name}: dozvoljene su samo cifre.`);
          if (t.length > MAX) throw new Error(`${name}: za prikaz treba najviše ${MAX} cifara.`);
          if (t.length > 1 && t[0] === "0") throw new Error(`${name}: broj ne sme da počne nulom.`);
          return t;
        };
        return { a: one("a", "num1"), b: one("b", "num2") };
      },
      random: (rnd) => {
        const one = () => { const n = 1 + Math.floor(rnd() * MAX), nines = [0, 0.5, 1][Math.floor(rnd() * 3)]; return n === 1 && rnd() < 0.3 ? "0" : Array.from({ length: n }, (_, i) => (rnd() < nines ? 9 : i ? Math.floor(rnd() * 10) : 1 + Math.floor(rnd() * 9))).join(""); };
        return { a: one(), b: one() };
      },
      /** Nezavisno od scena: do 13 cifara je tačno i u običnim brojevima. */
      valid: ({ a, b }, ans) => /^(0|[1-9]\d*)$/.test(ans) && Number(ans) === Number(a) + Number(b),
    },
    scenes: [task, byDigit, inPlace, blocks],
    compare: {
      nLabel: "broj cifara dužeg broja",
      race: [10, 100, 1000, 10000],
      layouts: [["equal", "oba po n cifara"], ["short", "drugi deset puta kraći"], ["carry", "same devetke plus jedna cifra"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge slučajne cifre; kod devetki je slučajna cifra koja se dodaje. Sat se čita oko celog kruga poziva. U vreme ulazi i oslobađanje ulaza koji rešenje ne vrati, a oslobađanje rezultata ne.",
      verdictTitle: "Izabrano: osam cifara odjednom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 10000, e = at("equal", N), s = at("short", N), c = at("carry", N), small = at("equal", 5);
        const names = { digit_by_digit: "cifra po cifra", in_place: "izmena u mestu" }, kinds = { equal: "iste dužine", short: "drugi kraći", carry: "devetke" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.blocks * 0.97).map((k) => `${names[k]}, ${kinds[l]}, ${digits(q.n)}: ${t(q[k])} prema ${t(q.blocks)}`)));
        return `<p>Ista složenost kao kod sabiranja cifru po cifru, uz osam puta manje krugova. Za dva broja od po ${num(N)} cifara, najviše što zadatak dozvoljava, traje ${t(e.blocks)}.</p>
        <ul><li><b>Zašto ne cifra po cifra:</b> za isti ulaz traje ${t(e.digit_by_digit)}, ${x(e.digit_by_digit, e.blocks)} puta duže. Kad je drugi broj deset puta kraći, razlika raste na ${x(s.digit_by_digit, s.blocks)} puta, jer ono ipak prođe kroz sve cifre dužeg.</li>
        <li><b>Zašto ne izmena u mestu cifru po cifru:</b> štedi nov tekst i staje na vreme, ali za dva broja od ${num(N)} cifara traje ${t(e.in_place)}, ${x(e.in_place, e.blocks)} puta duže${e.in_place > e.digit_by_digit * 1.03 ? ", dakle sporije i od rešenja koje pravi nov tekst" : ""}. Uz kraći drugi broj je to ${x(s.in_place, s.blocks)} puta.</li>
        <li><b>Najduži mogući prenos</b>, ${num(N)} devetki plus jedna cifra: ${t(c.blocks)} prema ${t(c.digit_by_digit)} i ${t(c.in_place)}.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj dužini."}</li>
        <li><b>Kratki brojevi:</b> za dva broja od pet cifara blokova i nema. Tada su izmena u mestu i blokovi ${t(small.in_place)} i ${t(small.blocks)}, a cifra po cifra ${t(small.digit_by_digit)}, jer pravi nov tekst.</li></ul>`;
      },
      article: [
        ["Ko obavlja prenos", `
          <table><thead><tr><th>rešenje</th><th>prenos</th><th>krugova za 10.000 cifara</th><th>nov tekst</th></tr></thead><tbody>
          <tr><td>cifra po cifra</td><td>promenljiva, posle svake cifre</td><td>10.000</td><td>da</td></tr>
          <tr><td>izmena u mestu</td><td>promenljiva, dok ima potrebe</td><td>koliko kraći broj ima cifara, i još malo</td><td>ne</td></tr>
          <tr><td>osam odjednom</td><td>sabirač u procesoru</td><td>najviše 1.250</td><td>ne</td></tr></tbody></table>`],
        ["Zašto ne veći blokovi, pročitani kao brojevi", `
          <p>Osamnaest cifara staje u jedan ${code("u64")}, i dva takva broja se saberu jednim sabiranjem. To je oblik bloka iz zadatka <a href="../leetcode_0043_multiply_strings/index.html#blokovi">Multiply Strings</a>, i ovde je izmeren kao ${code("wide_blocks")} u <code>bench.json</code>.</p>
          <p>Ne isplati se: pretvaranje teksta u broj i nazad ide opet cifru po cifru, i skuplje je od samog sabiranja. Kod množenja je račun kvadratan, pa se pretvaranje vrati mnogo puta. Kod sabiranja je račun samo jedan prolaz, pa nema od čega. Izabrano rešenje pobeđuje baš zato što cifre ostaju u tekstu.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Razgovor za posao:</b> cifra po cifra. Kratko je, i lako se objasni zašto je tačno.</li>
          <li><b>Mnogo dugačkih decimalnih brojeva kao tekst:</b> osam cifara odjednom.</li>
          <li><b>Račun sa velikim brojevima:</b> gotova biblioteka, na primer ${code("num-bigint")} (nije merena ovde). Broj se jednom prevede u osnovu 2<sup>64</sup>, sav račun ide tamo, a tekst nastaje tek za ispis.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dopunjavanje kraćeg broja nulama</b>, pa obična petlja. Isti račun, uz još jedan nov tekst.</li>
          <li><b>Dodavanje svake cifre na početak rezultata.</b> Okretanje na kraju nije potrebno, ali svako umetanje pomera sve cifre, pa je ukupno O(n²).</li>
          <li><b>Rekurzija</b> po poslednjoj cifri. Isti koraci, a za 10.000 cifara i 10.000 poziva u dubinu.</li>
          <li><b>Šesnaest cifara u ${code("u128")}.</b> Isti trik sa dvostruko širim blokom. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
