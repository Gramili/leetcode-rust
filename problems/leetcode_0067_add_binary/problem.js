// Add Binary: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 42, P = 48, C = W / 2 + 30, MAX = 12;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digits = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const add = (a, b) => (BigInt("0b" + a) + BigInt("0b" + b)).toString(2);
  const dec = (t) => BigInt("0b" + t).toString();
  const low = (t) => [...t].reverse().map(Number); // od jedinica

  // ---------- zajedničko crtanje ----------
  /** p-to mesto sdesna, kad je ukupno `cols` kolona. */
  const colX = (p, cols) => C + (cols * P) / 2 - (p + 1) * P + (P - S) / 2;
  const label = (key, y, t) => mark.text("l" + key, 12, y + S / 2 + 5, t, { cls: "label", size: 14 });
  const counter = (t) => mark.text("count", W / 2, 26, t, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Red cifara; `d` ide od jedinica, a null preskače mesto. */
  const row = (key, d, y, cols, state = () => "idle", o = {}) => d.flatMap((x, p) => (x == null ? [] : [mark.cell(key + p, colX(p, cols), y, S, S, x, { state: state(p), size: o.size ?? 19, sub: o.sub?.(p) })]));
  const rule = (y, cols) => mark.link("rule", colX(cols - 1, cols), y, colX(0, cols) + S, y);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 270,
    lead: "Dva binarna broja su zadata kao tekst od nula i jedinica, do 10.000 cifara svaki. Vrati njihov zbir, takođe kao binarni tekst.",
    frames({ a, b }) {
      const r = add(a, b);
      return [
        { say: `Brojevi su ${code(a)} i ${code(b)}. U binarnom zapisu svako mesto vredi dvaput više od mesta desno od njega, pa su to ${dec(a)} i ${dec(b)}.` },
        { say: `Sabira se kao u školi, od kraja, samo što prenos nastaje već kod dvojke: 1 + 1 = ${code("10")}, piše se 0 i prenosi 1. Ako stigne i prenos, 1 + 1 + 1 = ${code("11")}.`, text: "0 + 1 = 1,  1 + 1 = 10,  1 + 1 + 1 = 11" },
        { r, answer: r, say: `Zbir je <b>${code(r)}</b>, to jest ${dec(a)} + ${dec(b)} = ${dec(r)}.${r.length > Math.max(a.length, b.length) ? " Ima jednu cifru više od dužeg sabirka, jer je prenos izašao iz najviše kolone." : ""}` },
      ];
    },
    draw(f, { a, b }) {
      const n = Math.max(a.length, b.length) + 1;
      return [label("a", 46, "a"), label("b", 98, "b"), ...row("a", low(a), 46, n), ...row("b", low(b), 98, n), rule(152, n), ...(f.r ? [label("r", 164, "zbir"), ...row("r", low(f.r), 164, n, () => "found")] : []), ...formula(246, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto kao sabiranje na papiru, samo sa dve cifre umesto deset. Ako binarni brojevi nisu poznati, prvo pogledaj stranicu ${concept("binarni-zapis", "Binarni zapis")}.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>  11 +    1  =    100      (3 + 1 = 4)
1010 + 1011  =  10101      (10 + 11 = 21)</pre>`],
      ["Zašto ne pretvoriti u broj", `
        <p>Rust ima gotovo čitanje binarnog teksta, ${code("u128::from_str_radix(&a, 2)")}, i gotov ispis, ${code('format!("{sum:b}")')}. Za kratke brojeve su to dva reda koda. Ali u ${code("u128")} staje 128 binarnih cifara, a zadatak dozvoljava 10.000.</p>`],
      ["Zamke", `
        <ul><li><b>Različite dužine.</b> Kraći broj se u mislima dopuni nulama sleva.</li>
        <li><b>Poslednji prenos.</b> 11 + 1 = 100: kad cifara više nema, prenos još uvek može da postoji.</li>
        <li><b>Prenos posle kraja kraćeg broja.</b> Nije dovoljno prepisati ostatak dužeg broja. Prenos može da prođe kroz sve njegove jedinice.</li>
        <li><b>Nula.</b> „0“ + „0“ je „0“. Ko briše vodeće nule, mora da ostavi bar jednu cifru.</li></ul>`],
      ["Veza sa drugim zadacima", `
        <p>Ovo je treći put isti postupak. U zadatku <a href="../leetcode_0002_add_two_numbers/index.html">Add Two Numbers</a> su cifre bile u listi, već od jedinica, a u zadatku <a href="../leetcode_0066_plus_one/index.html">Plus One</a> se dodaje samo jedinica. Šta se dobija kad se cifre obrađuju u grupama, pokazao je <a href="../leetcode_0043_multiply_strings/index.html#blokovi">Multiply Strings</a>. Ovde se ta ideja vraća, i to u obliku koji koristi sam binarni zapis.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki tekst ima od 1 do 10.000 znakova, i to samo „0“ i „1“.</li>
        <li>Nema vodećih nula, osim kad je broj baš nula.</li></ul>`],
    ],
  };

  // ---------- 1. cifra po cifra ----------
  const byDigit = {
    id: "cifra_po_cifra", tab: "1. Cifra po cifra", name: "Cifra po cifra", file: "digit_by_digit", title: "Kao na papiru, sa prenosom", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Oba teksta se čitaju od kraja. U svakoj koloni se saberu dve cifre i prenos, a cifra zbira ide u nov tekst. Sa <code>n</code> je označena dužina dužeg broja.",
    pro: "Najkraće objašnjenje, i radi za svaku osnovu", con: "Pravi nov tekst, slaže ga naopako i prolazi kroz sve cifre",
    why: [["Prednost", "Prepoznaje se iz škole, pa se lako proveri."], ["Mana", "Po jedan krug petlje za svaku cifru, i kad kraći broj odavno nema šta da doda."]],
    frames({ a, b }) {
      const A = low(a), B = low(b), n = Math.max(A.length, B.length), res = [], f = [];
      let carry = 0;
      f.push({ carry, res: [], hl: ["let mut carry = 0;"], say: "Jedinice su na kraju teksta, pa se oba čitaju unazad. Prenos je na početku nula." });
      for (let p = 0; p < n; p++) {
        const x = A[p], y = B[p], was = carry, sum = (x ?? 0) + (y ?? 0) + was;
        res.push(sum % 2); carry = sum >> 1;
        const gone = x == null ? "a" : y == null ? "b" : null, first = gone && p === Math.min(A.length, B.length);
        f.push({ p, carry, res: [...res], text: `${x ?? 0} + ${y ?? 0}${was ? " + 1" : ""} = ${sum}${sum > 1 ? `, piše se ${sum % 2}, prenosi 1` : ""}`, hl: ["let sum = digit(x) + digit(y) + carry;", "result.push(b'0' + sum % 2);", "carry = sum / 2;"],
          say: `${first ? `Broj ${code(gone)} je potrošen. Iterator od sada vraća ${code("None")}, a to znači nulu. ` : ""}${p === 0 ? `Prva kolona: ${x} + ${y} = ${sum}. Piše se ostatak pri deljenju sa 2, dakle ${sum % 2}, a prenosi se polovina, ${carry}.` : `${x ?? 0} + ${y ?? 0}${was ? ` i prenos 1` : ""} je ${sum}: piše se ${sum % 2}, prenos je ${carry}.`}` });
      }
      if (carry) { res.push(1); f.push({ carry: 0, res: [...res], hl: ["result.push(b'1');"], say: "Cifara više nema, a prenos je ostao. On postaje nova najviša cifra." }); }
      const r = [...res].reverse().join("");
      f.push({ carry: 0, res: [...res], done: true, answer: r, hl: ["result.reverse();", "String::from_utf8(result).unwrap()"], say: `U nizu su cifre od jedinica naviše, pa se okrenu i niz postane tekst: <b>${code(r)}</b>. (Na slici su sve vreme u uobičajenom redosledu.)` });
      return f;
    },
    draw(f, { a, b }) {
      const n = Math.max(a.length, b.length) + 1, st = (p) => (p === f.p ? "active" : f.done || p < (f.p ?? (f.res.length ? n : 0)) ? "seen" : "idle");
      const m = [counter(`prenos: ${f.carry}`), label("a", 46, "a"), label("b", 98, "b"), label("r", 170, "result"), ...row("a", low(a), 46, n, st), ...row("b", low(b), 98, n, st), rule(154, n)];
      m.push(...row("r", f.res, 170, n, (p) => (f.done ? "found" : p === f.p ? "compare" : "idle")));
      if (f.carry && f.p != null) m.push(mark.text("c", colX(f.p + 1, n) + S / 2, 240, "+1", { anchor: "middle", cls: "strong", size: 16 }));
      return [...m, ...formula(296, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Vrednost jedne kolone je najviše 1 + 1 + 1 = 3. Broj do 3 staje u dve binarne cifre: niža se piše, viša se prenosi. Ostatak i količnik pri deljenju sa 2 su baš te dve cifre.</p>
        <table><thead><tr><th>zbir</th><th>piše se</th><th>prenosi se</th></tr></thead><tbody>
        <tr><td>0</td><td>0</td><td>0</td></tr><tr><td>1</td><td>1</td><td>0</td></tr><tr><td>2</td><td>0</td><td>1</td></tr><tr><td>3</td><td>1</td><td>1</td></tr></tbody></table>`],
      ["Zašto je tačno", `
        <p>Posle p kolona, upisane cifre i prenos zajedno vrede tačno koliko zbir poslednjih p cifara oba broja. Nova kolona doda svoje dve cifre i taj iznos samo podeli na dva dela. Na kraju su sve cifre oba broja uračunate, a ostatak iznosa je u prenosu, koji se upiše ispred.</p>`],
      ["Kraći broj", `
        <p>Petlja ide dok bar jedan iterator daje cifre. Potrošen iterator vraća ${code("None")}, a ${code("map_or(0, …)")} ga pretvara u nulu. Zato nema tri posebne petlje: dok traju oba, dok traje prvi, dok traje drugi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan krug za svaku cifru dužeg broja, i još okretanje. Za 10.000 cifara je to 10.000 sabiranja i isto toliko grananja oko iteratora.</p>
        <p><b>Memorija, O(n)</b> za nov tekst.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("a.bytes().rev()")} daje bajtove od kraja. Pošto su u tekstu samo „0“ i „1“, jedan bajt je jedan znak.</li>
        <li>${code("c - b'0'")} pretvara znak u cifru, a ${code("b'0' + sum % 2")} cifru u znak. Vidi ${concept("char-from", "char::from")}.</li>
        <li>${code("String::from_utf8")} proverava da li su bajtovi ispravan tekst, pa vraća ${code("Result")}. Ovde su to sigurno nule i jedinice, i ${code("unwrap")} ne može da prekine program. Niz se pri tom ne kopira. Vidi ${concept("from-utf8", "String::from_utf8")}.</li></ul>`],
    ],
  };

  // ---------- 2. XOR i AND ----------
  const xorAnd = {
    id: "xor_and", tab: "2. Bez plusa", name: "XOR i AND", file: "xor_and", title: "Zbir bez prenosa, pa prenosi posebno", height: 350,
    time: "O(n²)", space: "O(n)",
    lead: "XOR daje zbir u kome su prenosi zaboravljeni. AND kaže gde su nastali. Prenosi se pomere za jedno mesto i dodaju na isti način, dok ih ne nestane.",
    pro: "Pokazuje od čega je sabiranje napravljeno; unutar kruga nema grananja", con: "Prenos putuje samo jedno mesto po krugu, pa 1111 + 1 traje najduže",
    why: [["Prednost", "Sve kolone se obrađuju nezavisno, bez čekanja na prenos iz susedne."], ["Mana", "Krugova može da bude koliko i cifara."]],
    frames({ a, b }) {
      const n = Math.max(a.length, b.length) + 1, pad = (t) => Array.from({ length: n }, (_, p) => low(t)[p] ?? 0), f = [];
      let s = pad(a), c = pad(b), round = 0;
      const LOOP = ["while carry.contains(&1) {"], STEP = ["sum[i + 1] & carry[i + 1]", "sum[i] ^= carry[i];", "carry[i] = from_right;"];
      f.push({ s, c, hl: ["let (mut sum, mut carry) = (bits(&a), bits(&b));"], say: `Oba broja se dopune nulama na ${digits(n)}: jednu više od dužeg, da ima mesta i za poslednji prenos. Prvi se zove ${code("sum")}, a drugi ${code("carry")}, iako na početku još nisu ni zbir ni prenos.` });
      while (c.includes(1)) {
        const ns = s.map((x, p) => x ^ c[p]), nc = s.map((x, p) => (p ? s[p - 1] & c[p - 1] : 0)), made = nc.filter(Boolean).length;
        round++;
        f.push({ s, c, ns, nc, round, hl: round === 1 ? STEP : [...LOOP, ...STEP], say: round === 1 ? `XOR: jedinica tamo gde su cifre različite. To je zbir bez prenosa. AND: jedinica tamo gde su obe jedinice, i ona pripada koloni <b>levo</b>. ${made ? `Prenosa ima ${made}.` : "Prenosa nema."}` : `${round}. krug: isto, sa novim vrednostima. ${made ? `Ostaje ${made} ${plural(made, "prenos", "prenosa", "prenosa")}, ${made === 1 ? "za jedno mesto" : "svaki jedno mesto"} dalje ulevo.` : "Prenosa više nema."}` });
        s = ns; c = nc;
      }
      const r = add(a, b), zero = n - r.length;
      f.push({ s, c, round, done: r.length, answer: r, hl: [LOOP[0], "let start = sum.iter().position(|&bit| bit == 1);"], say: `${round ? `U ${code("carry")} nema nijedne jedinice, pa je ${code("sum")} konačan zbir, posle ${round} ${plural(round, "kruga", "kruga", "krugova")}.` : "Drugi broj je nula, pa nije bilo nijednog kruga."} ${zero ? `${zero === 1 ? "Vodeća nula se preskače" : `Vodeće nule, njih ${zero}, se preskaču`}. ` : ""}Rezultat je <b>${code(r)}</b>.` });
      return f;
    },
    draw(f) {
      const n = f.s.length, m = [counter(f.done ? `gotovo, krugova: ${f.round}` : f.round ? `${f.round}. krug` : "početak"), label("s", 46, "sum"), label("c", 98, "carry")];
      const both = (p) => f.s[p] && f.c[p];
      m.push(...row("s", f.s, 46, n, (p) => (f.done ? (p < f.done ? "found" : "dim") : f.ns && both(p) ? "compare" : "idle")), ...row("c", f.c, 98, n, (p) => (f.done ? "dim" : f.ns && both(p) ? "compare" : f.c[p] ? "active" : "idle")));
      if (f.ns) m.push(rule(156, n), label("ns", 172, "XOR"), label("nc", 224, "AND ulevo"), ...row("x", f.ns, 172, n, (p) => (f.ns[p] ? "seen" : "idle")), ...row("y", f.nc, 224, n, (p) => (f.nc[p] ? "active" : "idle")));
      if (f.ns) m.push(mark.text("formula", W / 2, 310, "sum + carry se ne menja, samo se drugačije raspodeli", { anchor: "middle", cls: "label", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zbir dve cifre ima dva dela: ono što ostaje i ono što se prenosi. Za binarne cifre se oba dobijaju jednom logičkom operacijom:</p>
        <table><thead><tr><th>x</th><th>y</th><th>ostaje, x XOR y</th><th>prenosi se, x AND y</th></tr></thead><tbody>
        <tr><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td><td>0</td></tr><tr><td>1</td><td>0</td><td>1</td><td>0</td></tr><tr><td>1</td><td>1</td><td>0</td><td>1</td></tr></tbody></table>
        <p>Ovako rade i kola u procesoru. Razlika je što ona prenos prosleđuju odmah, a ovde se sve kolone izračunaju odjednom, pa se prenosi dodaju naknadno.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu je ${code("sum + carry")} isti broj. Kolona sa dve jedinice vredi 2, i to postaje nula u njoj i jedan prenos u koloni levo, koja vredi dvostruko. Kolona sa jednom jedinicom ostaje kakva je. Kad je ${code("carry")} nula, u ${code("sum")} je ceo zbir.</p>`],
      ["Zašto petlja staje", `
        <p>Prenosi se posle svakog kruga pomere bar za jedno mesto ulevo, pa posle k krugova poslednjih k mesta u ${code("carry")} mora da bude nula. Pošto mesta ima n + 1, krugova je najviše toliko. Zbir oba broja staje u n + 1 cifru, pa se nijedan prenos ne izgubi preko leve ivice.</p>`],
      ["Najgori i prosečan slučaj", `
        <p>Za 1111 + 1 prenos se pomera po jedno mesto, pa krugova ima koliko i cifara. Otud O(n²).</p>
        <p>Nasumični brojevi su mnogo blaži. Da bi prenos putovao k mesta, mora da naiđe na k uzastopnih kolona sa tačno jednom jedinicom, a svaka takva ima verovatnoću 1/2. Dugi nizovi su zato retki, i krugova je u proseku oko log₂ n. Za 10.000 cifara je to petnaestak, a ne 10.000.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju: za 10.000 jedinica plus 1 oko 100 miliona koraka.</p>
        <p><b>Memorija, O(n)</b> za dva niza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U jednom prolazu se menjaju oba niza, pa je bitan smer. Ide se sleva, jer koloni ${code("i")} treba stara vrednost iz kolone ${code("i + 1")}, a ona tada još nije promenjena. Obrnut smer bi dao pogrešan zbir.</li>
        <li>${code("^=")} i ${code("&")} nad ${code("u8")} rade kao i nad bitovima, jer su u bajtovima samo 0 i 1. Vidi ${concept("operacije-nad-bitovima", "Operacije nad bitovima")}.</li>
        <li>${code("start.unwrap_or(length - 1)")} pokriva zbir nula: jedinice nema, pa se uzme poslednja cifra.</li></ul>`],
      ["Gde se ovo stvarno koristi", `
        <p>Zadatak 371 traži zbir dva cela broja bez znaka plus, i rešava se baš ovom petljom, samo nad bitovima jednog ${code("i32")}. Tada krugova ima najviše 32, pa kvadratni rast nije važan.</p>`],
    ],
  };

  // ---------- 3. izmena u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "3. Izmena u mestu", name: "Izmena u mestu", file: "in_place", title: "Piši preko dužeg broja i stani na vreme", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Zbir je skoro iste dužine kao duži broj, pa se upisuje preko njega. Kad kraći broj nestane i nema prenosa, ostatak je već tačan.",
    pro: "Bez novog teksta i bez okretanja, a posla ima samo dok traje kraći broj", con: "I dalje jedna cifra po krugu",
    why: [["Prednost", "Za dugačak i kratak broj vreme zavisi uglavnom od kratkog."], ["Zamka", "Nije dovoljno da kraći broj nestane. Mora da nestane i prenos."]],
    frames({ a, b }) {
      const swap = a.length < b.length, L = swap ? b : a, B = low(swap ? a : b), d = low(L), n = d.length, f = [];
      let carry = 0;
      f.push({ d: [...d], B, carry, hl: ["let (long, short) = if a.len() >= b.len() { (a, b) } else { (b, a) };", "let mut digits = long.into_bytes();"], say: `${swap ? `Duži je ${code("b")}, pa brojevi menjaju uloge. Sabiranje ne zavisi od redosleda.` : a.length === b.length ? `Brojevi su iste dužine, pa se piše preko prvog.` : `Duži je ${code("a")}, pa se piše preko njega.`} ${code("into_bytes")} ne kopira cifre, nego isti komad memorije preuzme kao niz bajtova.` });
      let p = 0;
      for (; p < n; p++) {
        if (p >= B.length && !carry) break;
        const x = d[p], y = B[p] ?? 0, was = carry, sum = x + y + was;
        d[p] = sum & 1; carry = sum >> 1;
        f.push({ d: [...d], B, p, carry, text: `${x} + ${y}${was ? " + 1" : ""} = ${sum}`, hl: p < B.length ? ["Some(c) => c - b'0',", "*digit = b'0' + (sum & 1);", "carry = sum >> 1;"] : ["None => 0,", "*digit = b'0' + (sum & 1);", "carry = sum >> 1;"],
          say: p === 0 ? `${x} + ${y} = ${sum}. Poslednji bit zbira, ${sum & 1}, upisuje se preko stare cifre, a ostatak, ${carry}, je prenos.` : p === B.length ? `Kraći broj je potrošen, ali prenos nije. Zato se mora dalje: ${x} + 1 = ${sum}${carry ? ", i opet se prenosi" : ", i prenos nestaje"}.` : `${x} + ${y}${was ? " + 1" : ""} = ${sum}: ostaje ${sum & 1}, prenos ${carry}.` });
      }
      if (p < n) f.push({ d: [...d], B, stop: p, carry, hl: ["None if carry == 0 => break,"], say: `Nema više ni cifara kraćeg broja ni prenosa. ${n - p === 1 ? "Preostala cifra levo je već tačna, pa se ne čita" : `Preostalih ${n - p} cifara levo je već tačno, pa se ne čitaju`}. Za brojeve od 10.000 i od 10 cifara ovo preskoči skoro ceo posao.` });
      if (carry) { d.push(1); f.push({ d: [...d], B, grown: true, carry: 0, hl: ["digits.insert(0, b'1');"], say: "Prenos je izašao iz najviše cifre. Nova jedinica se umeće na početak, i sve cifre se pomere za jedno mesto. To se dešava najviše jednom." }); }
      const r = [...d].reverse().join("");
      f.push({ d: [...d], B, done: true, stop: p, carry: 0, answer: r, hl: ["String::from_utf8(digits).unwrap()"], say: `Isti komad memorije opet postaje tekst: <b>${code(r)}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const n = Math.max(a.length, b.length) + 1;
      const m = [counter(f.done ? "gotovo" : `prenos: ${f.carry}`), label("d", 60, "digits"), label("b", 140, "kraći")];
      m.push(...row("d", f.d, 60, n, (p) => (f.done ? "found" : p === f.p ? "active" : f.grown && p === f.d.length - 1 ? "found" : f.stop != null && p >= f.stop ? "dim" : f.p != null && p < f.p ? "seen" : "idle")));
      m.push(...row("b", f.B, 140, n, (p) => (p === f.p ? "compare" : f.done || f.stop != null || p < (f.p ?? 0) ? "dim" : "idle")));
      if (f.carry && f.p != null) m.push(mark.text("c", colX(f.p + 1, n) + S / 2, 50, "+1", { anchor: "middle", cls: "strong", size: 15 }));
      return [...m, ...formula(250, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Rezultat ima onoliko cifara koliko duži broj, ili jednu više. Duži broj smo dobili u vlasništvo i posle zbira nikome ne treba, pa se njegov prostor iskoristi za rezultat. To je ista misao kao izabrano rešenje za <a href="../leetcode_0002_add_two_numbers/index.html#u_mestu">Add Two Numbers</a>.</p>`],
      ["Kada sme da se stane", `
        <p>Cifra levo od trenutnog mesta se menja samo ako joj nešto dodajemo: cifru kraćeg broja ili prenos. Ako nema ni jednog ni drugog, ne menja se ni ona ni ijedna levo od nje, jer ni nov prenos ne može da nastane.</p>
        <p>Oba uslova su potrebna. Za 1111 + 1 kraći broj nestane posle prve cifre, a prenos ide do kraja.</p>`],
      ["Koliko se preskoči", `
        <p>Ako je kraći broj dugačak m cifara, obradi se m kolona i još onoliko koliko prenos ide dalje. Kod nasumičnih cifara prenos stane posle prve nule, dakle u proseku posle dve cifre. Vreme je tada približno srazmerno m, a ne n. U najgorem slučaju je i dalje O(n).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše jedan krug po cifri dužeg broja, i bez okretanja na kraju.</p>
        <p><b>Memorija, O(1).</b> Samo ako zbir ima cifru više, niz mora da poraste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Grana ${code("None if carry == 0 => break")} je grana sa uslovom. Redosled je bitan: opšta grana ${code("None => 0")} mora da bude posle nje. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li>
        <li>${code("sum & 1")} i ${code("sum >> 1")} su isto što i ostatak i količnik pri deljenju sa 2. Kompajler bi i od deljenja napravio isto; ovako se vidi da se radi sa bitovima.</li>
        <li>${code("String")} ne dozvoljava promenu pojedinačnih bajtova, jer bi tekst mogao da postane neispravan. Zato put ide preko ${code("into_bytes")} i nazad preko ${code("from_utf8")}.</li></ul>`],
    ],
  };

  // ---------- 4. blokovi ----------
  const blocks = {
    id: "blokovi", tab: "4. Osam cifara odjednom", name: "Osam cifara odjednom", file: "blocks", best: true, technique: ["Block-wise addition", "Carry propagation"], title: "Neka prenos obavi procesor", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Osam znakova je osam bajtova, dakle jedan <code>u64</code>. Ako se na svaki bajt doda 254, dve jedinice daju 256, a to je baš prenos u susedni bajt. Jedno sabiranje tako obradi osam kolona.",
    pro: "Osam puta manje krugova, a tekst ne mora da se prevodi u drugi zapis", con: "Broj 254 traži objašnjenje, a ostatak do osam cifara se radi posebno",
    why: [["Prednost", "Grananja oko prenosa nema, jer ga pravi samo sabiranje."], ["Mana", "Za brojeve od nekoliko cifara je priprema skuplja od posla."]],
    frames({ a, b }) {
      const swap = a.length < b.length, d = low(swap ? b : a), B = low(swap ? a : b), n = d.length, f = [];
      let carry = 0, start = 0;
      f.push({ d: [...d], B, hl: ["let mut blocks = digits.rchunks_exact_mut(8);"], say: `Piše se preko dužeg broja, kao i u prethodnom rešenju. Ovaj put se od kraja odvajaju <b>blokovi od po osam cifara</b>. ${n < 8 ? `Broj ih ima samo ${n}, pa celog bloka nema i sve će ići cifra po cifra.` : n === 8 ? "Ceo broj je tačno jedan blok." : `Ovde je to jedan blok, a ${n - 8 === 1 ? "ostaje jedna cifra" : `ostaju još ${n - 8}`} levo od njega.`}` });
      if (n >= 8) {
        const x = d.slice(0, 8), y = Array.from({ length: 8 }, (_, p) => B[p] ?? 0), big = { x, y };
        f.push({ d: [...d], B, big, step: 1, hl: B.length >= 8 ? ["load(*last)", "let left = load(block.try_into().unwrap()) + carry;"] : ["load(padded)", "let left = load(block.try_into().unwrap()) + carry;"], say: `Osam znakova se pročita kao jedan broj, u kome svaki bajt čuva jednu cifru. Oduzimanje osam kodova znaka „0“ odjednom ostavlja u bajtovima samo 0 i 1. ${B.length < 8 ? "Kraći broj ima manje od osam cifara, pa se dopuni nulama." : ""}` });
        const total = [], got = [];
        let c = 0;
        for (let p = 0; p < 8; p++) { const t = x[p] + y[p] + 254 + c; total.push(t % 256); got.push(t > 255 ? 1 : 0); c = t > 255 ? 1 : 0; }
        f.push({ d: [...d], B, big, step: 2, total, got, hl: ["left.overflowing_add(other + FILL)"], say: `Na svaki bajt se dodaje još 254, pa se oba broja saberu <b>jednim</b> sabiranjem. Bajt sa dve nule je 254, sa jednom jedinicom 255, a sa dve tačno 256. Pošto u bajt staje najviše 255, 256 postaje 0 i prenosi 1 u bajt levo. ${got.some(Boolean) ? `Takvih prenosa je ovde ${got.filter(Boolean).length}, i svi su obavljeni u toku tog jednog sabiranja.` : "Ovde nijedan bajt nije prešao 255."}` });
        carry = c;
        f.push({ d: [...d], B, big, step: 3, total, got, carry, hl: ["carry = u64::from(overflow);"], say: carry ? `I najviši bajt je prešao 255, a levo od njega nema više mesta. ${code("overflowing_add")} to javlja kao prelivanje, i to je prenos u sledeći blok.` : `Najviši bajt nije prešao 255, pa ${code("overflowing_add")} javlja da prelivanja nema. Prenos u sledeći blok je nula.` });
        for (let p = 0; p < 8; p++) d[p] = total[p] & 1;
        f.push({ d: [...d], B, big, step: 4, total, got, carry, out: 8, hl: ["block.copy_from_slice(&(sum & ONES | ZEROS).to_be_bytes());"], say: `Cifra je poslednji bit bajta: 254 i 0 su parni, pa daju 0, a 255 i 1 daju 1. Svih osam se izdvoji jednom operacijom AND, vrati u znakove i upiše preko starih.` });
        start = 8;
      }
      for (let p = start; p < n; p++) {
        const x = d[p], y = B[p] ?? 0, was = carry, sum = x + y + was;
        d[p] = sum & 1; carry = sum >> 1;
        f.push({ d: [...d], B, p, carry, out: p, text: `${x} + ${y}${was ? " + 1" : ""} = ${sum}`, hl: ["let sum = *digit - b'0' + other + carry;", "*digit = b'0' + (sum & 1);"], say: p === start ? `${start ? "Cifre ispred blokova, najviše sedam, idu" : "Cifre idu"} jedna po jedna. ${x} + ${y}${was ? " i prenos 1" : ""} je ${sum}: ostaje ${sum & 1}, prenos ${carry}.` : `${x} + ${y}${was ? " + 1" : ""} = ${sum}: ostaje ${sum & 1}, prenos ${carry}.` });
      }
      if (carry) { d.push(1); f.push({ d: [...d], B, out: n, grown: true, hl: ["digits.insert(0, b'1');"], say: "Prenos je izašao iz najviše cifre, pa se na početak umeće jedinica." }); }
      const r = [...d].reverse().join("");
      f.push({ d: [...d], B, done: true, answer: r, hl: ["String::from_utf8(digits).unwrap()"], say: `Rezultat je <b>${code(r)}</b>. ${n >= 8 ? "Osam kolona je rešeno jednim sabiranjem. Za broj od 10.000 cifara takvih sabiranja je 1.250." : "Na ovako kratkom broju blokovi nisu ni upotrebljeni; probaj broj od bar osam cifara."}` });
      return f;
    },
    draw(f, { a, b }) {
      const n = Math.max(a.length, b.length) + 1, m = [counter(f.done ? "gotovo" : f.step ? "blok od osam cifara" : f.p != null ? `cifra po cifra, prenos: ${f.carry}` : "zbir se upisuje preko dužeg broja"), label("d", 46, "digits"), label("b", 98, "kraći")];
      const inBlock = (p) => f.step && p < 8;
      m.push(...row("d", f.d, 46, n, (p) => (f.done ? "found" : f.step === 4 && p < 8 ? "found" : inBlock(p) || p === f.p ? "active" : f.grown && p === f.d.length - 1 ? "found" : p < (f.out ?? 0) ? "seen" : "idle")));
      m.push(...row("b", f.B, 98, n, (p) => (f.done ? "dim" : inBlock(p) || p === f.p ? "compare" : p < (f.out ?? 0) ? "dim" : "idle")));
      if (f.step) {
        m.push(rule(156, n));
        if (f.step === 1) m.push(label("x", 172, "left"), label("y", 224, "other"), ...row("x", f.big.x, 172, n, () => "active"), ...row("y", f.big.y, 224, n, (p) => (p < f.B.length ? "compare" : "ghost")));
        else {
          m.push(label("x", 176, "cifre + 254"), label("z", 252, "bajt posle"));
          f.big.x.forEach((x, p) => m.push(mark.cell("x" + p, colX(p, n), 176, S, S, x + f.big.y[p] + 254, { size: 14, state: x + f.big.y[p] === 2 ? "compare" : "seen" })));
          m.push(...row("z", f.total, 252, n, (p) => (f.step === 4 ? (f.total[p] & 1 ? "found" : "idle") : f.got[p] ? "active" : "idle"), { size: 14 }));
          f.got.forEach((g, p) => g && m.push(mark.text("g" + p, colX(p, n) - (P - S) / 2, 240, "+1", { anchor: "middle", cls: "strong", size: 14 })));
          if (f.step === 4) m.push(label("w", 322, "poslednji bit"), ...row("w", f.total.map((t) => t & 1), 322, n, () => "found"));
          if (f.step === 3) m.push(...formula(350, f.carry ? "prenos iz bloka: 1" : "prenos iz bloka: 0"));
        }
      }
      return [...m, ...formula(220, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Procesor jednim sabiranjem sabere dva broja od 64 bita, i prenos kroz svih 64 mesta obavi sam. Prethodna rešenja to ne koriste: ona jednu po jednu cifru stavljaju u ceo registar.</p>
        <p>Smeta to što cifre ne stoje jedna do druge. U tekstu svaka zauzima ceo bajt, pa se 1 + 1 zaustavi na 2, usred bajta, i ne stigne do susedne cifre. Treba ga pogurati.</p>`],
      ["Zašto baš 254", `
        <p>Bajt može da čuva od 0 do 255, a prenosi kad zbir dostigne 256. Cifre treba da prenesu kad im je zbir 2. Dodavanjem 254 se granica 2 pomeri na 256:</p>
        <table><thead><tr><th>zbir cifara i prenosa</th><th>+ 254</th><th>ostaje u bajtu</th><th>poslednji bit</th><th>prenos</th></tr></thead><tbody>
        <tr><td>0</td><td>254</td><td>254</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>255</td><td>255</td><td>1</td><td>0</td></tr>
        <tr><td>2</td><td>256</td><td>0</td><td>0</td><td>1</td></tr>
        <tr><td>3</td><td>257</td><td>1</td><td>1</td><td>1</td></tr></tbody></table>
        <p>Poslednje dve kolone su tačno tabela binarnog sabiranja. Pošto prenos iz bajta ulazi u susedni kao običan prenos pri sabiranju, red „3“ radi i kad jedinica stigne zdesna.</p>`],
      ["Zašto se bajtovi ne mešaju", `
        <p>U bajt stiže najviše 1 + 1 + 254 + 1 = 257, pa iz njega izlazi najviše jedna jedinica. Susedni bajt je dobija baš onako kako bi je dobila susedna cifra. Nikakvog drugog uticaja među bajtovima nema.</p>
        <p>Redosled bajtova mora da bude takav da je poslednja cifra u najnižem bajtu, jer prenos ide od nižih ka višim. Zato se čita sa ${code("from_be_bytes")}, gde je prvi znak najviši. Vidi ${concept("from-be-bytes-i-to-be-bytes", "from_be_bytes i to_be_bytes")}.</p>`],
      ["Prenos između blokova", `
        <p>Iz najvišeg bajta nema kud, pa se tu zbir preliva preko 64 bita. ${code("overflowing_add")} vraća i zbir i podatak da li se to desilo, a to je prenos u sledeći blok. Drugo dva sabiranja u istom redu ne mogu da se prelije: ${code("left")} je u svakom bajtu najviše 2, a ${code("other + FILL")} najviše 255. Vidi ${concept("overflowing-add", "overflowing_add")}.</p>`],
      ["Ostatak i rano zaustavljanje", `
        <p>${code("rchunks_exact_mut(8)")} seče od kraja i daje samo pune blokove, a najviše sedam cifara na početku ostavi u ${code("into_remainder")}. Za njih se koristi obična petlja.</p>
        <p>Kad kraći broj nestane i prenosa nema, petlja po blokovima staje. Preostale cifre ispred blokova se tada saberu sa nulom, pa se ne menjaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Krugova je osam puta manje: 1.250 za 10.000 cifara. Klasa složenosti je ista, jer je osam stalan broj.</p>
        <p><b>Memorija, O(1).</b> Menja se duži broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_last_chunk::&lt;8&gt;()")} vraća par: sve ispred i poslednjih osam bajtova kao niz stalne dužine, tipa ${code("&amp;[u8; 8]")}. Ako ih nema osam, vraća ${code("None")}.</li>
        <li>${code("block.try_into().unwrap()")} pretvara isečak u niz od osam bajtova. Dužinu garantuje ${code("rchunks_exact_mut")}, pa ${code("unwrap")} ne može da prekine program.</li>
        <li>${code("sum &amp; ONES | ZEROS")}: prvo se zadrži poslednji bit svakog bajta, pa se upiše kod znaka „0“. ${code("&amp;")} ima prednost nad ${code("|")}, pa zagrade nisu potrebne.</li>
        <li>Sve tri konstante se računaju pri prevođenju. Vidi ${concept("const", "const")}.</li></ul>`],
      ["Šta poneti odavde", `
        <p>Više malih vrednosti u jednom registru, i jedna operacija za sve. To se na engleskom zove SWAR, a isto rade i naredbe SIMD, samo sa 16 ili 32 bajta. Više o tome: ${concept("sabiranje-po-blokovima", "Sabiranje po blokovima")}.</p>`],
    ],
  };

  LC.start({
    number: 67, title: "Add Binary", difficulty: "Lako", url: "https://leetcode.com/problems/add-binary/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: velike brojeve sabira gotova biblioteka",
      summary: "Saberi dva binarna broja zadata kao tekst.",
      topics: ["Binary representation", "Math", "Bit manipulation", "Strings"],
      techniques: ["Digit by digit", "In-place modification", "Carry propagation", "Block-wise addition"],
      structures: ["Array", "String", "Vec"],
      rust: ["as_bytes", "chunks", "const", "fill", "from_be_bytes and to_be_bytes", "match guards", "overflowing_add", "Bit shifts", "rev", "String::from_utf8", "swap and reverse", "Vec::insert", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "a", size: 14 }, { id: "b", label: "b", size: 14 }],
      presets: [
        { label: "Prenos ide dalje od kraćeg", values: { a: "1011010111", b: "1001101" } },
        { label: "LeetCode 1", values: { a: "11", b: "1" } },
        { label: "LeetCode 2", values: { a: "1010", b: "1011" } },
        { label: "Same jedinice plus 1", values: { a: "1", b: "1111111111" } },
        { label: "Bez ijednog prenosa", values: { a: "101010101010", b: "10101" } },
        { label: "Nule", values: { a: "0", b: "0" } },
      ],
      parse(q) {
        const one = (id) => {
          const t = q[id].replace(/\s/g, "");
          if (!/^[01]+$/.test(t)) throw new Error(`${id}: dozvoljene su samo cifre 0 i 1.`);
          if (t.length > MAX) throw new Error(`${id}: za prikaz treba najviše ${MAX} cifara.`);
          if (t.length > 1 && t[0] === "0") throw new Error(`${id}: broj ne sme da počne nulom.`);
          return t;
        };
        return { a: one("a"), b: one("b") };
      },
      random: (rnd) => {
        const one = () => { const n = 1 + Math.floor(rnd() * MAX), p = [0.5, 0.9, 1][Math.floor(rnd() * 3)]; return n === 1 && rnd() < 0.3 ? "0" : "1" + Array.from({ length: n - 1 }, () => (rnd() < p ? 1 : 0)).join(""); };
        return { a: one(), b: one() };
      },
      /** Nezavisno od scena: preko decimalnih brojeva. */
      valid: ({ a, b }, ans) => /^(0|1[01]*)$/.test(ans) && parseInt(ans, 2) === parseInt(a, 2) + parseInt(b, 2),
    },
    scenes: [task, byDigit, xorAnd, inPlace, blocks],
    compare: {
      nLabel: "broj cifara dužeg broja",
      layouts: [["equal", "oba po n cifara"], ["short", "drugi deset puta kraći"], ["carry", "same jedinice plus 1"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge nasumične cifre, osim u rasporedu „same jedinice plus 1“. Svako rešenje se meri u posebnom procesu, a pravljenje ulaza i oslobađanje rezultata se ne mere. XOR i AND nije meren za 10.000 jedinica, jer bi svaki poziv imao sto miliona koraka.",
      verdictTitle: "Izabrano: osam cifara odjednom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b), us = (v) => num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1000));
        const e = at("equal", 10000), s = at("short", 10000), c = at("carry", 10000), k = at("carry", 1000), t = at("equal", 1), names = { equal: "oba iste dužine", short: "drugi kraći", carry: "jedinice plus 1" };
        const loses = Object.keys(names).flatMap((l) => bench[l].filter((r) => Math.min(r.digit_by_digit, r.in_place) < r.blocks * 0.95).map((r) => `${r.n === 1 ? "jedna cifra" : `${num(r.n)} cifara`} (${names[l]}), ${r1(Math.min(r.digit_by_digit, r.in_place))} prema ${r1(r.blocks)} ns`));
        return `<p>Složenost je ista kao kod sabiranja cifru po cifru, a krugova je osam puta manje i nema grananja zbog prenosa. Za dva broja od po 10.000 cifara, najviše što zadatak dozvoljava, traje ${us(e.blocks)} µs. Cifra po cifra traje ${us(e.digit_by_digit)} µs, dakle ${x(e.digit_by_digit, e.blocks)} puta duže.</p>
        <ul><li><b>Zašto ne izmena u mestu cifru po cifru:</b> štedi nov tekst i staje na vreme, ali svaka kolona je i dalje poseban krug. Za isti ulaz je ${x(e.in_place, e.blocks)} puta sporija, a kad je drugi broj deset puta kraći ${x(s.in_place, s.blocks)} puta.</li>
        <li><b>Zašto ne XOR i AND:</b> na nasumičnim ciframa je ${x(e.xor_and, e.blocks)} puta sporije. Na hiljadu jedinica plus 1 traje ${us(k.xor_and)} µs prema ${us(k.blocks)} µs, jer prenos putuje jedno mesto po krugu.</li>
        <li><b>Najgori slučaj za prenos:</b> 10.000 jedinica plus 1 traje ${us(c.blocks)} µs, prema ${us(c.digit_by_digit)} µs cifru po cifru. Tu se troši i na umetanje cifre na početak.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `kod najkraćih brojeva, gde blokova i nema, a priprema se plati: ${loses.join("; ")}. Razlika je ${r1(Math.max(...Object.keys(names).flatMap((l) => bench[l].map((r) => r.blocks - Math.min(r.digit_by_digit, r.in_place)))))} ns ili manje.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>
        <p>Ako se kod piše napamet, na razgovoru za posao, sabiranje cifru po cifru je sasvim dobar odgovor. Za brojeve od jedne cifre ${t.digit_by_digit < t.blocks ? "je čak i brže" : "razlika nije bitna"}: ${r1(t.digit_by_digit)} prema ${r1(t.blocks)} ns.</p>`;
      },
      article: [
        ["Isti račun, četiri načina da se obavi prenos", `
          <table><thead><tr><th>rešenje</th><th>ko prenosi</th><th>krugova za 10.000 cifara</th></tr></thead><tbody>
          <tr><td>cifra po cifra</td><td>promenljiva ${code("carry")}, posle svake cifre</td><td>10.000</td></tr>
          <tr><td>XOR i AND</td><td>poseban broj, jedno mesto po krugu</td><td>petnaestak u proseku, najviše 10.000, a u svakom se prođe 10.000 mesta</td></tr>
          <tr><td>izmena u mestu</td><td>promenljiva ${code("carry")}, dok ima potrebe</td><td>koliko kraći broj ima cifara, i još malo</td></tr>
          <tr><td>osam odjednom</td><td>sabirač u procesoru</td><td>1.250</td></tr></tbody></table>`],
        ["Zašto osam cifara odjednom nije osam puta brže", `
          <p>Sam račun jeste osam puta kraći. Ostatak vremena ide na ono što svako rešenje mora: učitavanje oba teksta iz memorije, proveru ispravnosti u ${code("from_utf8")} i oslobađanje drugog teksta. Uz to, svaki blok čeka prenos iz prethodnog, pa se blokovi ne mogu obraditi istovremeno.</p>`],
        ["Zašto je XOR i AND sporo i na nasumičnim ciframa", `
          <p>Petlja unutar kruga nema grananja i liči na nešto što procesor voli. Ali za svaki krug se prođu <b>sve</b> kolone, i one u kojima se odavno ništa ne dešava. Sa petnaestak krugova to je petnaestak prolaza kroz ceo broj, a ostala rešenja imaju jedan.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dugački binarni brojevi kao tekst:</b> osam cifara odjednom.</li>
          <li><b>Druga osnova ili razgovor za posao:</b> cifra po cifra.</li>
          <li><b>Veliki brojevi u pravom programu:</b> ne čuvaj ih kao tekst. Svaki ${code("u64")} tada nosi 64 binarne cifre umesto osam, a tekst se pravi tek za ispis. Tako rade biblioteke, na primer ${code("num-bigint")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretvaranje u ${code("u128")}.</b> Dva reda koda, ali staje samo 128 cifara.</li>
          <li><b>Blokovi od 64 bita.</b> Po 64 znaka se prevedu u ${code("u64")}, saberu sa prenosom i ispišu nazad. Sabiranja je osam puta manje nego ovde, ali prevođenje teksta u bitove i nazad opet ide znak po znak, pa najskuplji deo posla ostaje. Ova varijanta nije merena.</li>
          <li><b>Šesnaest cifara u ${code("u128")}.</b> Isti kod sa dvostruko širim blokom. Procesor takav broj sabira u dva koraka, pa dobitak nije siguran. Ni ona nije merena.</li>
          <li><b>Rekurzija.</b> Saberi sve osim poslednjih cifara, pa dodaj poslednju. Isti koraci kao cifra po cifra, samo što bi za 10.000 cifara i stek bio dubok 10.000 poziva.</li></ul>`],
      ],
    },
  });
})();
