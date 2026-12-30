// Add Two Numbers II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digitsWord = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const arrows = (d) => code(d.join(" → "));
  /** Prvih `gap` cifara dužeg broja nema para u kraćem. */
  const alone = (gap) => (gap === 1 ? "Prva cifra dužeg broja nema para." : gap < 5 ? `Prve ${gap} cifre dužeg broja nemaju para.` : `Prvih ${gap} cifara dužeg broja nema para.`);
  const MAX = 5;

  // ---------- račun ----------
  const plus = (a, b) => String(BigInt(a.join("")) + BigInt(b.join(""))).split("").map(Number);
  /** Zbir po mestima, bez prenosa; brojevi poravnati zdesna. */
  const sums = (a, b) => { const n = Math.max(a.length, b.length); return Array.from({ length: n }, (_, i) => (a[i - n + a.length] ?? 0) + (b[i - n + b.length] ?? 0)); };

  // ---------- crtanje ----------
  // Kolona 0 je mesto za najviši prenos, a jedinice su uvek u koloni MAX. Desno je „None“.
  const VW = 42, PW = 14, NH = 40, X = (c) => 100 + c * 84, mid = (c) => X(c) + VW / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const name = (key, y, t) => mark.text("n" + key, 16, y + 25, t, { cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Lista čvorova { id, d, state } od kolone `from`, sa praznim krajem. */
  function list(key, items, y, from, title) {
    const m = [name(key, y, title)];
    items.forEach(({ id, d, state = "idle" }, j) => {
      const c = from + j;
      m.push(mark.cell("a" + id, X(c), y, VW, NH, d, { size: 18, state }), mark.cell("p" + id, X(c) + VW, y, PW, NH, "", { state }), mark.link("w" + id, X(c) + VW + PW / 2, y + NH / 2, X(c + 1) - 4, y + NH / 2, { arrow: true }));
    });
    m.push(mark.cell("none" + key, X(from + items.length), y + 6, 46, NH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const right = (items) => MAX + 1 - items.length;
  const nodes = (v, key) => v.map((d, i) => ({ id: key + i, d }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sabira se zdesna, a strelice vode nadesno", height: 280,
    lead: "Dva broja su zapisana kao povezane liste, od najviše cifre ka najnižoj. Vrati njihov zbir u istom obliku. Dodatno pitanje: može li <b>bez obrtanja</b> lista?",
    frames({ a, b }) {
      const s = sums(a, b), out = plus(a, b), f = [], n = Math.max(a.length, b.length), gap = Math.abs(a.length - b.length);
      f.push({ t: "dva broja, od najviše cifre", left: true, say: `Prva lista ${arrows(a)} je broj ${a.join("")}, a druga ${arrows(b)} je ${b.join("")}. Obe se čitaju od početka, jer samo tuda vode strelice.` });
      f.push({ t: "jedinice su na kraju", left: true, ends: true, say: `Sabira se od jedinica, a to su ${a.at(-1)} i ${b.at(-1)}, poslednji čvorovi obe liste. Do njih se stiže tek kad se sve prođe, a nazad strelica nema.` });
      f.push({ t: "potpisani zdesna", say: gap ? `Na papiru se potpisuju zdesna. ${a.length > b.length ? "Prvi" : "Drugi"} broj ima ${gap} ${plural(gap, "cifru", "cifre", "cifara")} više. Ko krene sa početka obe liste, sabrao bi cifre koje nisu jedna ispod druge.` : "Na papiru se potpisuju zdesna. Ovde su iste dužine, pa su prve cifre već jedna ispod druge. To inače ne mora da važi." });
      f.push({ t: "zbirovi po mestima, još bez prenosa", raw: true, say: `Zbir svake kolone za sebe: ${s.join(", ")}. ${s.some((v) => v > 9) ? "Gde je 10 ili više, jedinica mora <b>nalevo</b>, a tamo strelice ne vode." : "Nijedan nije 10 ili više, pa prenosa nema."}` });
      f.push({ t: "zbir", done: true, answer: out, say: `Zbir je ${arrows(out)}.${out.length > n ? " Prenos je izašao iz najviše cifre, pa rezultat ima čvor više." : ""}` });
      return f;
    },
    draw(f, { a, b }) {
      const s = sums(a, b), out = plus(a, b), last = (v) => (x, i) => ({ ...x, state: f.ends && i === v.length - 1 ? "active" : "idle" }), A = nodes(a, "a").map(last(a)), B = nodes(b, "b").map(last(b)), m = [counter(f.t), ...list("a", A, 50, f.left ? 1 : right(a), "l1"), ...list("b", B, 120, f.left ? 1 : right(b), "l2")];
      if (f.raw) m.push(name("s", 200, "zbir"), ...s.map((v, i) => mark.cell("s" + i, X(right(s) + i), 200, VW, NH, v, { size: 18, state: v > 9 ? "compare" : v === 9 ? "active" : "seen" })));
      if (f.done) m.push(...list("s", out.map((d, i) => ({ id: "s" + (i - out.length), d, state: "found" })), 200, right(out), "zbir"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Sabiranje kao na papiru, samo što su cifre u čvorovima liste.</p>
        <pre>7 → 2 → 4 → 3
    5 → 6 → 4      ->  7 → 8 → 0 → 7
0 i 0              ->  0
5 i 5              ->  1 → 0</pre>
        <p>U zadatku ${problem("0002", "add_two_numbers", "", "Add Two Numbers")} su cifre poređane od jedinica, i jedan prolaz je dovoljan. Ovde je redosled obrnut, i to pravi dve teškoće odjednom.</p>`],
      ["Prva teškoća: poravnanje", `
        <p>Prvi čvor kraće liste nije ispod prvog čvora duže. Koliko je pomeren, zna se tek kad se obe pročitaju do kraja. Rešenja ili krenu od kraja, pa poravnanje dobiju samo, ili unapred izbroje čvorove.</p>`],
      ["Druga teškoća: prenos ide nalevo", `
        <p>Da li je cifra konačna, zavisi od onoga iza nje. Zbir 4 može da postane najviše 5, i tu se prenos zaustavi. Zbir 9 može da postane 10, i tada jedinica ide još dalje. Isti problem, sa samo jednom jedinicom, ima ${problem("0369", "plus_one_linked_list", "", "Plus One Linked List")}.</p>`],
      ["Zamke", `
        <ul><li><b>Čvor više.</b> 5 + 5 = 10, pa početak rezultata nije početak nijedne ulazne liste.</li>
        <li><b>Nula.</b> 0 + 0 je jedan čvor sa nulom, a ne prazna lista.</li>
        <li><b>Pretvaranje u broj.</b> Cifara ima do 100, a u ${code("u128")} staje najviše 39.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaka lista ima od 1 do 100 čvorova, a cifre su od 0 do 9.</li>
        <li>Vodećih nula nema, osim kad je sam broj nula.</li></ul>`],
    ],
  };

  // ---------- 1. dva steka ----------
  const stacks = {
    id: "dva_steka", tab: "1. Dva steka", name: "Dva steka", file: "two_stacks", technique: ["Carry propagation", "Digit by digit"], title: "Poslednja ubačena cifra prva izlazi", height: 290,
    time: "O(m + n)", space: "O(m + n)",
    lead: "Cifre obe liste se redom stave na dva steka. Na vrhu su tada jedinice, pa se sabira kao na papiru, a svaki nov čvor dolazi ispred dosadašnjih.",
    pro: "Poravnanje se ne računa: stekovi se prazne od jedinica", con: "Sve cifre su još jednom u memoriji, i svaki čvor rezultata je nov",
    why: [["Prednost", "Najlakše se objasni, i ulazne liste bi mogle da ostanu netaknute."], ["Mana", "O(m + n) memorije, i najsporije od četiri na svim merenim ulazima."]],
    frames({ a, b }) {
      const f = [], A = [...a], B = [...b], sum = [];
      let carry = 0;
      const snap = (o) => f.push({ A: [...A], B: [...B], sum: sum.map((x) => ({ ...x })), carry, ...o });
      f.push({ A: [...a], B: [], sum: [], carry, t: "prva lista na steku", hl: ["stack.push(node.val);"], say: `Lista ${arrows(a)} se prođe redom, a cifre idu na stek. Poslednja, ${a.at(-1)}, ostaje na vrhu. Na crtežu je vrh desno.` });
      snap({ t: "obe liste na stekovima", hl: ["let (mut a, mut b) = (digits(l1), digits(l2));"], say: `Isto i za drugu. Pošto se skida sa vrha, jedinice obe liste su prve na redu, i dužine ne treba porediti.` });
      let k = 0;
      while (A.length || B.length || carry) {
        const x = A.pop(), y = B.pop(), was = carry, total = (x ?? 0) + (y ?? 0) + carry;
        carry = Math.floor(total / 10);
        const only = x == null && y == null;
        sum.unshift({ id: "s" + k, d: total % 10, state: "found" });
        sum.slice(1).forEach((q) => (q.state = "seen"));
        const parts = [x, y].filter((q) => q != null).map(String).concat(was ? ["1"] : []).join(" + ");
        snap({ t: `prenos: ${carry}`, text: only ? "ostao je samo prenos: 1" : `${parts}${parts.includes("+") ? ` = ${total}` : ""}`, hl: ["let total = a.pop().unwrap_or(0) + b.pop().unwrap_or(0) + carry;", "val: total % 10,"], say: only ? "Oba steka su prazna, ali je prenos ostao. On dobija svoj čvor, i petlja zato ima i treći uslov." : k === 0 ? `Sa vrha se skidaju ${x} i ${y}. Zbir je ${total}, pa se piše ${total % 10}${carry ? ", a jedan se prenosi" : ""}.` : `${x == null || y == null ? `${x == null ? "Prvi" : "Drugi"} stek je prazan i daje nulu. ` : ""}${parts.includes("+") ? `${parts} = ${total}` : `Prenosa nema, pa se ${parts} samo prepisuje`}. Nov čvor ${total % 10} dolazi <b>ispred</b> ostalih${carry ? ", i opet ima prenosa" : ""}.` });
        k++;
      }
      const out = sum.map((x) => x.d);
      sum.forEach((q) => (q.state = "found"));
      snap({ t: "gotovo", done: true, answer: out, hl: ["while !a.is_empty() || !b.is_empty() || carry > 0 {"], say: `Stekovi su prazni i prenosa nema. Zbir je ${arrows(out)}. Svaka njegova cifra je nov čvor, a svi stari su oslobođeni.` });
      return f;
    },
    draw(f) {
      const stack = (key, v, y, t) => [name(key, y, t), ...(v.length ? v.map((d, i) => mark.cell(key + i, X(1 + i), y, VW + PW, NH, d, { size: 18, state: i === v.length - 1 ? "active" : "idle" })) : [mark.cell(key + "e", X(1), y, 70, NH, "prazan", { size: 14, state: "ghost" })])];
      return [counter(f.t), ...stack("x", f.A, 50, "stek 1"), ...stack("y", f.B, 110, "stek 2"), ...list("s", f.sum, 175, right(f.sum), "zbir"), ...formula(260, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("stek", "Stek")} vraća ono što je poslednje stavljeno. Kad se lista prepiše na njega, redosled se obrne sam, a lista se ne menja. Dva steka daju cifre baš onim redom kojim se sabira na papiru.</p>`],
      ["Zašto je tačno", `
        <p>Posle k skidanja sa svakog steka, u rezultatu je poslednjih k cifara zbira, a ${code("carry")} je prenos iz njih. Sledeće skidanje daje cifre baš sa tog mesta u oba broja. Kraći broj ima prazan stek, a nula ne menja zbir.</p>`],
      ["Zašto se čvorovi dodaju napred", `
        <p>Cifre rezultata nastaju od najniže, a lista mora da počne najvišom. Dodavanje na početak liste je O(1): nov čvor pokaže na dosadašnji početak. Poslednja nastala cifra je najviša, i ostaje prva, pa rezultat ne treba obrtati.</p>`],
      ["Dugačke liste", `
        <p>Funkcija ${code("digits")} preuzima listu i oslobađa čvor po čvor. Da je lista ostavljena da nestane sama, ${code("Box")} bi oslobodio prvi čvor, on drugi, i tako u dubinu: za listu od milion čvorova milion ugnježdenih poziva, i pun stack. Za 100 čvorova to nije važno, ali u petlji ne košta ništa više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: svaka cifra se jednom stavi i jednom skine. <b>Memorija, O(m + n)</b>: dva niza, i još nova lista za rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec")} je stek: ${concept("push-i-pop", "push i pop")} rade na kraju. ${code("pop()")} na praznom vraća ${code("None")}, pa ${code("unwrap_or(0)")} daje nulu bez posebnog uslova.</li>
        <li>Zbir je najviše 9 + 9 + 1 = 19, pa je prenos uvek 0 ili 1.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", technique: ["Carry propagation", "In-place modification", "Length alignment", "Recursion"], title: "Poravnaj, pa neka se prenos vrati iz poziva", height: 290,
    time: "O(m + n)", space: "O(max(m, n))",
    lead: "Prvo se izbroje čvorovi, da se zna koliko cifara dužeg broja nema para. Zatim svaki poziv prvo sabere sve iza sebe, dobije prenos nazad, pa upiše svoju cifru.",
    pro: "Zbir se piše u dužu listu, pa novih čvorova nema, osim za najviši prenos", con: "Po jedan otvoren poziv za svaku cifru dužeg broja",
    why: [["Prednost", "Povratak iz poziva ide nalevo, baš kuda ide i prenos."], ["Mana", "Dubina raste sa dužinom, pa predugačka lista obori program."]],
    frames({ a, b }) {
      const f = [], swap = a.length < b.length, [L, S] = swap ? [b, a] : [a, b], m = L.length, gap = m - S.length, d = [...L], calls = [];
      const snap = (o) => f.push({ d: [...d], calls: [...calls], S, ...o });
      snap({ t: `dužine: ${a.length} i ${b.length}`, hl: ["let (mut m, mut n) = (length(&l1), length(&l2));"], say: `Prvi prolaz samo broji: ${digitsWord(a.length)} i ${digitsWord(b.length)}. ${swap ? "Druga lista je duža, pa liste menjaju mesta. " : ""}${gap ? alone(gap) : "Iste su dužine, pa svaka cifra ima para."}` });
      for (let i = 0; i < m; i++) { calls[i] = "čeka"; snap({ t: `otvorenih poziva: ${i + 1}`, at: i, hl: i < gap ? ["_ => node.val + add(&mut node.next, short, gap - 1),"] : ["node.val + other.val + add(&mut node.next, &other.next, 0)"], say: i < gap ? `Cifra ${L[i]} nema para. Poziv ne pomera kraću listu, nego samo smanji razmak, i čeka prenos iz ostatka.` : i === gap ? `Od ove cifre obe liste idu zajedno: ${L[i]} i ${S[i - gap]}. I ovaj poziv prvo pita šta stiže zdesna.` : `${L[i]} i ${S[i - gap]} takođe čekaju.` }); }
      calls[m] = "0";
      snap({ t: `otvorenih poziva: ${m + 1}`, hl: ["let Some(node) = long else { return 0 };"], say: "Iza poslednje cifre nema ničega, pa nema ni prenosa: vraća se 0. Odavde se pozivi zatvaraju nalevo." });
      let carry = 0;
      for (let i = m - 1; i >= 0; i--) {
        const other = i >= gap ? S[i - gap] : null, total = L[i] + (other ?? 0) + carry, parts = `${L[i]}${other == null ? "" : ` + ${other}`} + ${carry}`;
        carry = Math.floor(total / 10); d[i] = total % 10; calls[i] = String(carry);
        snap({ t: `otvorenih poziva: ${i}`, at: i, good: true, text: `${parts} = ${total}`, hl: ["node.val = total % 10;", "total / 10"], say: `${parts} = ${total}. U dužu listu se upisuje ${d[i]}, a poziv levo dobija prenos ${carry}.` });
      }
      const out = carry ? [1, ...d] : d;
      f.push({ t: "gotovo", d: [...d], calls: [], done: true, extra: carry, answer: [...out], hl: carry ? ["carry => Some(Box::new(ListNode {"] : ["0 => l1,"], say: `${carry ? "Prenos je izašao i iz najviše cifre, pa ispred dolazi jedan nov čvor." : "Prvi poziv je vratio 0, pa je duža lista već ceo rezultat."} Zbir je ${arrows(out)}.` });
      return f;
    },
    draw(f) {
      const from = right(f.d), items = f.d.map((d, i) => ({ id: "l" + i, d, state: f.done ? "found" : f.at === i ? (f.good ? "found" : "active") : f.calls[i] === "čeka" ? "compare" : f.calls[i] ? "seen" : "idle" }));
      const m = [counter(f.t), ...list("l", f.extra ? [{ id: "lx", d: 1, state: "found" }, ...items] : items, 50, f.extra ? from - 1 : from, f.done ? "zbir" : "duža")];
      if (f.done) return m;
      m.push(...list("s", f.S.map((d, i) => ({ id: "s" + i, d, state: f.at === i + f.d.length - f.S.length ? "active" : "idle" })), 115, right(f.S), "kraća"));
      if (f.calls.length) m.push(name("c", 180, "vraća"), ...f.calls.map((c, i) => mark.cell("c" + i, X(from + i), 185, 56, 30, c, { size: 14, state: c === "čeka" ? "ghost" : c === "1" ? "active" : "seen" })));
      return [...m, ...formula(262, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zbir dva broja je zbir njihovih ostataka, plus cifra ispred. Kad je ostatak sabran, zna se da li iz njega izlazi prenos, i tek tada cifra može da se upiše. ${concept("rekurzija", "Rekurzija")} daje taj redosled besplatno: poziv se završi tek kad su završeni svi iza njega.</p>`],
      ["Poravnanje", `
        <p>Bez brojanja bi prvi čvorovi obe liste bili upareni, a to je pogrešno čim su dužine različite. ${concept("izjednacavanje-duzina", "Poravnanje dužina")} ovde znači da se kraća lista ne pomera dok se razmak ne potroši. Umesto toga bi kraća mogla da se dopuni nulama, ali bi se za njih pravili čvorovi koji ničemu ne služe.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po dužini. Prazan ostatak ne daje prenos. Ako je ostatak ispravno upisan i vraćen je tačan prenos, onda je ${code("total")} tačan zbir ove kolone. Ostatak pri deljenju sa 10 je cifra, a količnik prenos za levu kolonu.</p>`],
      ["Kad stack postane problem", `
        <p>Za duži broj od m cifara je istovremeno otvoreno m + 1 poziva. Za 100 cifara je to malo. U probi na stack-u od 8 MB su dva broja od 200.000 cifara prošla, a od 300.000 su oborila program. Taj pad se u Rustu ne može uhvatiti kao obična greška.</p>
        <p>Isto važi i za tiho oslobađanje. Kraća lista ovde nestaje na kraju funkcije, odjednom, i njeni čvorovi se oslobađaju jedan iz drugog, takođe rekurzivno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: brojanje obe liste, pa po jedan poziv za svaku cifru dužeg. <b>Memorija, O(max(m, n))</b>: otvoreni pozivi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("long")} je ${concept("mut-option", "&mut Option")}, jer se u njega piše, a ${code("short")} obična veza za čitanje.</li>
        <li>Uslov ${code("if gap == 0")} je dodatak grani u ${code("match")}. Kad kraća lista postoji, a razmak nije potrošen, prelazi se na granu ispod.</li>
        <li>${code("(l1, l2) = (l2, l1)")} zameni liste bez kopiranja čvorova: menjaju se samo dve veze.</li></ul>`],
    ],
  };

  // ---------- 3. obrtanje ----------
  const reverse = {
    id: "obrtanje", tab: "3. Obrni obe", name: "Obrtanje obe liste", file: "reverse", technique: ["Carry propagation", "In-place modification", "Reversing a linked list"], title: "Obrni ulaze, a zbir izlazi pravim redom", height: 290,
    time: "O(m + n)", space: "O(1)",
    lead: "Kad se obe liste obrnu, počinju jedinicama i poravnate su same. Zbir se slaže čvor ispred čvora, pa njega više ne treba obrtati.",
    pro: "Bez brojanja i poravnanja, a stari čvorovi se koriste ponovo", con: "Ulazne liste se usput rasklope, što dodatno pitanje iz zadatka želi da izbegne",
    why: [["Prednost", "O(1) dodatne memorije i kratke, poznate petlje."], ["Mana", "Svaki čvor se menja dvaput: prvo pri obrtanju, pa pri slaganju zbira."]],
    frames({ a, b }) {
      const f = [], A = nodes(a, "a").reverse(), B = nodes(b, "b").reverse(), sum = [];
      let carry = 0, k = 0;
      const snap = (o) => f.push({ A: A.map((x) => ({ ...x })), B: B.map((x) => ({ ...x })), sum: sum.map((x) => ({ ...x })), ...o });
      f.push({ A: nodes(a, "a"), B: nodes(b, "b"), sum: [], t: "ulaz", hl: ["fn reverse(mut list: Option<Box<ListNode>>)"], say: `Liste su ${arrows(a)} i ${arrows(b)}. Obe počinju najvišom cifrom, a sabiranje mora od najniže.` });
      snap({ t: "obrnuto: jedinice su prve", hl: ["let (mut a, mut b) = (reverse(l1), reverse(l2));"], say: `Posle obrtanja su prve cifre ${A[0].d} i ${B[0].d}, dakle jedinice. ${a.length !== b.length ? "Iste su težine iako su liste različite dužine, pa poravnanje nije potrebno" : "Prenos sada ide u smeru strelica"}.` });
      while (A.length || B.length || carry) {
        const x = A.shift(), y = B.shift(), was = carry, total = (x?.d ?? 0) + (y?.d ?? 0) + carry, node = x ?? y;
        carry = Math.floor(total / 10);
        sum.forEach((q) => (q.state = "seen"));
        sum.unshift({ id: node?.id ?? "new", d: total % 10, state: "found" });
        const parts = [x?.d, y?.d].filter((q) => q != null).map(String).concat(was ? ["1"] : []).join(" + "), eq = parts.includes("+") ? `${parts} = ${total}` : parts;
        snap({ t: `prenos: ${carry}`, text: node ? eq : "ostao je samo prenos: 1", hl: node ? ["let (x, y) = (pop(&mut a), pop(&mut b));", "node.val = total % 10;"] : ["let mut node = spare.unwrap_or_else(|| Box::new(ListNode::new(0)));"], say: !node ? "Obe liste su prazne, a prenos je ostao. Jedino ovde nema starog čvora, pa se pravi nov." : k === 0 ? `Skidaju se prvi čvorovi: ${eq}. Piše se ${total % 10}${carry ? ", a jedan se prenosi" : ""}. Za rezultat se <b>ponovo koristi</b> čvor iz prve liste, a onaj iz druge se oslobađa.` : `${parts.includes("+") ? eq : `Prenosa nema, pa ${parts} ostaje`}. ${x && y ? "" : `${x ? "Druga" : "Prva"} lista je potrošena, pa se uzima čvor preostale. `}Cifra ${total % 10} dolazi ispred dosadašnjih${carry ? ", uz nov prenos" : ""}.` });
        k++;
      }
      const out = sum.map((x) => x.d);
      sum.forEach((q) => (q.state = "found"));
      snap({ t: "gotovo", done: true, answer: out, hl: ["while a.is_some() || b.is_some() || carry > 0 {"], say: `Zbir je ${arrows(out)}. Poslednja je dodata najviša cifra, i ona je na početku, pa treće obrtanje nije potrebno.` });
      return f;
    },
    draw: (f) => [counter(f.t), ...list("a", f.A, 50, 1, "l1"), ...list("b", f.B, 110, 1, "l2"), ...list("s", f.sum, 175, right(f.sum), "zbir"), ...formula(260, f.text)],
    article: [
      ["Ideja", `
        <p>${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")} pretvara ovaj zadatak u ${problem("0002", "add_two_numbers", "u_mestu", "Add Two Numbers")}, gde su cifre već od jedinica. Obe teškoće nestaju zajedno: i poravnanje i smer prenosa.</p>`],
      ["Zašto nema trećeg obrtanja", `
        <p>Kad bi se čvorovi dodavali na kraj, zbir bi izašao od jedinica i morao bi još jednom da se obrne. Ovde se svaki nov dodaje na početak. To je isti korak od kog se sastoji i obrtanje, samo spojen sa sabiranjem.</p>`],
      ["Zašto je tačno", `
        <p>Obrnute liste imaju istu težinu na istom mestu od početka. Posle k krugova zbir sadrži poslednjih k cifara, od najviše među njima, a ${code("carry")} je prenos. Petlja staje tek kad nema ni cifara ni prenosa.</p>`],
      ["Čvorovi se ne prave ponovo", `
        <p>${code("x.or(y)")} vraća čvor prve liste, a ako ga nema, čvor druge. Kad postoje oba, drugi se oslobodi. Zato se memorija zauzima najviše jednom, i to samo kad prenos izađe iz najviše cifre. Na kratkim listama je zauzimanje memorije glavni trošak, i to je razlika prema rešenju sa dva steka.</p>`],
      ["Kad obrtanje nije dozvoljeno", `
        <p>Dodatno pitanje iz zadatka ima smisla u jezicima gde istu listu može da čita još neko: dok je obrnuta, on vidi pogrešan broj. U Rustu funkcija dobija listu u vlasništvo, pa niko drugi ne može da je gleda. Ograničenje je ipak dobar razlog da se potraži rešenje koje ide samo unapred.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: svaki čvor se skine dvaput, jednom pri obrtanju i jednom pri sabiranju. <b>Memorija, O(1)</b>: nekoliko veza. Nema ni rekurzije, pa dužina liste nije ograničena veličinom stack-a.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("pop")} koristi ${concept("operator-upitnik", "?")} nad ${code("Option")}: na praznoj listi odmah vraća ${code("None")}.</li>
        <li>${code("node.next.take()")} odvoji ostatak pre nego što se čvor preda dalje, pa čvor ne vuče staru listu sa sobom.</li></ul>`],
    ],
  };

  // ---------- 4. pogled unapred ----------
  const lookAhead = {
    id: "pogled_unapred", tab: "4. Pogled unapred", name: "Pogled preko devetki", file: "look_ahead", best: true, technique: ["Carry propagation", "Dummy head node", "In-place modification", "Length alignment"], title: "Samo zbir 9 ne zna da li će preći", height: 300,
    time: "O(m + n)", space: "O(1)",
    lead: "Posle poravnanja se ide samo unapred. Cifra se upiše odmah, a poraste najviše jednom, kad se vidi prvi zbir iza nje koji nije 9.",
    pro: "Nijedna strelica se ne menja, nema steka ni rekurzije, a zbir ostaje u dužoj listi", con: "Dužine moraju da se izbroje unapred, a preko zbirova 9 se prelazi dvaput; kad je drugi broj mnogo kraći, obrtanje ume da bude brže",
    why: [["Zašto je izabrano", "O(1) memorije, ne obrće liste, i kad su brojevi iste dužine, u merenju je najčešće prvo."], ["Ključ", "Prenos nikad nije veći od 1, pa cifru manju od 9 pređe najviše jedna jedinica."]],
    frames({ a, b }) {
      const f = [], swap = a.length < b.length, [L, S] = swap ? [b, a] : [a, b], m = L.length, gap = m - S.length;
      const d = [0, ...L], sum = [0, ...sums(L, S)];
      let used = 0, keep = 0;
      const snap = (o) => f.push({ d: [...d], used, keep, S, ...o });
      snap({ start: true, t: `dužine: ${a.length} i ${b.length}`, hl: ["let mut gap = m - n;", "let mut front = ListNode { val: 0, next: l1 };"], say: `Prvi prolaz je izbrojao čvorove. ${swap ? "Druga lista je duža, pa se zbir upisuje u nju. " : ""}${gap ? `${alone(gap)} ` : ""}Ispred broja se stavi nula, da najviši prenos ima gde da stane. ${code("keep")} kreće od nje.` });
      let nineTold = false;
      while (keep < m) {
        let i = keep + 1, nines = 0;
        for (; i <= m; i++) {
          const pair = i > gap; if (pair) used = i - gap;
          const v = sum[i], how = pair ? `${L[i - 1]} + ${S[i - gap - 1]} = ${v}` : `${v}, bez para`;
          if (v === 9) {
            nines++;
            snap({ ahead: i, t: `devetki na čekanju: ${nines}`, text: how, hl: ["nines += 1;", "ahead = node.next.as_deref();"], say: nineTold ? `Zbir je opet 9, pa i on čeka.` : `Zbir je 9. Ako zdesna stigne prenos, postaće 0 i propustiti ga dalje, a inače ostaje 9. Zato ${code("keep")} čeka, a ${code("ahead")} gleda iza njega.` });
            nineTold = true;
          } else {
            snap({ ahead: i, t: v > 9 ? "ovde nastaje prenos" : "odavde prenos ne izlazi", text: how, hl: ["if sum != 9 {", "let carry = sum / 10;"], say: v > 9 ? `Zbir je ${v}. Prenos sigurno izlazi, šta god da je desno od njega${nines ? `, i prolazi kroz ${nines === 1 ? "devetku" : "sve devetke"} do cifre ${d[keep]}` : ""}.` : `Zbir je ${v}. I sa jedinicom zdesna bi bio najviše ${v + 1}, pa odavde prenos sigurno ne izlazi${nines ? `. ${nines === 1 ? "Devetka ostaje" : "Devetke ostaju"}` : ""}.` });
            break;
          }
        }
        const over = i > m, carry = over ? 0 : Math.floor(sum[i] / 10), was = d[keep], from = keep;
        if (over) snap({ ahead: null, t: "kraj liste", hl: ["while let Some(node) = ahead {"], say: `${code("ahead")} je stigao do kraja, a iza poslednje cifre prenos ne postoji. ${nines === 1 ? "Devetka ostaje devetka" : "Devetke ostaju devetke"}.` });
        d[keep] += carry;
        for (let j = 1; j <= nines; j++) d[keep + j] = carry ? 0 : 9;
        const next = over ? m : i;
        if (!over) d[next] = sum[next] - 10 * carry;
        const wrote = Array.from({ length: next - from + (carry ? 1 : 0) }, (_, j) => next - j);
        keep = next;
        snap({ wrote, t: over ? "sve je upisano" : "keep ide napred", hl: over ? ["keep.val = if carry == 1 { 0 } else { 9 };"] : [...(carry ? ["keep.val += carry;"] : []), ...(nines ? ["keep.val = if carry == 1 { 0 } else { 9 };"] : []), "keep.val = sum - 10 * carry;"], say: over ? `${nines === 1 ? "Upisuje se 9" : `Upisuje se ${nines} puta 9`}, i broj je gotov.` : `${carry ? `${was} raste na ${was + 1}. ` : ""}${nines ? `${nines === 1 ? "Devetka se upisuje" : "Devetke se upisuju"} kao ${carry ? "0" : "9"}. ` : ""}Na novo mesto ide ${d[next]}, i ${code("keep")} prelazi na njega. ${next === m ? "To je poslednja cifra, pa više ne može da poraste." : `${from === 0 ? `Upisana cifra nikad nije veća od 8, pa može da primi jedinicu i da je ne prosledi dalje.` : "Može da poraste još najviše jednom."}`}` });
      }
      const grown = d[0] === 1, out = grown ? d : d.slice(1);
      snap({ done: true, grown, t: "gotovo", answer: [...out], hl: grown ? ["return Some(Box::new(front));"] : ["if front.val == 1 {"], say: `${grown ? "Nula sa početka je porasla, pa ostaje kao najviša cifra." : "Nula sa početka nije porasla, pa se vraća ono iza nje."} Zbir je ${arrows(out)}, i nijedna strelica nije promenjena.` });
      return f;
    },
    draw(f) {
      const n = f.d.length, from = MAX + 1 - n, items = f.d.map((d, i) => ({ id: "l" + i, d, state: f.done || f.wrote?.includes(i) ? "found" : i === f.keep ? "compare" : i === f.ahead ? "active" : i < f.keep ? "seen" : f.ahead && i > f.keep && i < f.ahead ? "active" : "idle" }));
      const m = [counter(f.t), ...list("l", f.done && !f.grown ? items.slice(1) : items, 50, f.done && !f.grown ? from + 1 : from, f.done ? "zbir" : "duža")];
      if (f.done) return m;
      m.push(mark.pointer("keep", mid(from + f.keep), 96, "keep", { state: "compare" }));
      if (f.ahead) m.push(mark.pointer("ahead", mid(from + f.ahead), 96, "ahead", { state: "active" }));
      const c = right(f.S);
      m.push(...list("s", f.S.map((d, i) => ({ id: "s" + i, d, state: i < f.used - 1 || (i === f.used - 1 && !f.ahead) ? "ghost" : i === f.used - 1 ? "active" : "idle" })), 170, c, "kraća"));
      return [...m, ...formula(262, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prenos ide nalevo, ali ne stiže daleko. Zbir kolone je od 0 do 18, i postoje samo tri slučaja:</p>
        <table><thead><tr><th>zbir</th><th>izlazi li prenos</th><th>zavisi od desnih?</th></tr></thead><tbody>
        <tr><td>0 do 8</td><td>ne, ni kad jedinica stigne</td><td>ne</td></tr>
        <tr><td>9</td><td>samo ako jedinica stigne</td><td><b>da</b></td></tr>
        <tr><td>10 do 18</td><td>da, uvek</td><td>ne</td></tr></tbody></table>
        <p>Zato je dovoljno gledati unapred dok traju devetke. Prvi zbir koji nije 9 odlučuje za sve njih odjednom.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: sve levo od ${code("keep")} je konačno, a na ${code("keep")} je upisana cifra kojoj nedostaje jedino mogući prenos zdesna. Ona je najviše 8: ili je zbir bio do 8, ili je bio do 18, pa je umanjen za 10. Zato prenos upije i ne prosledi ga dalje.</p>
        <p>U krugu se nađe prvi zbir koji nije 9. Ako je 10 ili više, prenos prođe kroz sve devetke, one postanu nule, a ${code("keep")} poraste. Ako je manji, ništa od toga se ne desi. Sada isto važi za novo mesto.</p>`],
      ["Nula ispred broja", `
        <p>${code("front")} je ${concept("cuvar-na-pocetku-liste", "čuvar na početku liste")}. Prva cifra tako uvek ima levog suseda, pa najviši prenos nije poseban slučaj. Na kraju se samo pogleda da li je ta nula porasla. Isti potez ima i ${problem("0369", "plus_one_linked_list", "poslednja", "Plus One Linked List")}, gde je jedina dodata cifra jedinica.</p>`],
      ["Koliko puta se čvor poseti", `
        <p>Jednom pri brojanju i jednom pri sabiranju. Čvor sa zbirom 9 se pri sabiranju poseti dvaput: ${code("ahead")} ga pređe, pa se ${code("keep")} vrati da upiše 0 ili 9. Kod nasumičnih cifara je to otprilike svaka deseta kolona.</p>`],
      ["Kraća lista se troši usput", `
        <p>${code("l2.take()")} uzme čvor kraće liste, a na kraju bloka se on oslobodi. Tako nestaje čvor po čvor, i nikad se ne oslobađa rekurzivno, ma koliko lista bila dugačka. Test to proverava na 500.000 cifara, gde bi rešenje sa rekurzijom palo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: svaki čvor duže liste se poseti najviše tri puta, a kraće dvaput. <b>Memorija, O(1)</b>: nekoliko veza i brojača. Na heap-u se traži najviše jedan nov čvor, za najviši prenos.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("ahead")} čita listu kroz ${code("keep")}, a dok ta pozajmica traje, kroz ${code("keep")} ne sme da se piše. Zato se smenjuju: prvo pogled do kraja, pa upis. Iz petlje se iznose samo dva broja, ${code("nines")} i ${code("sum")}.</li>
        <li>${concept("as-deref-mut", "as_deref_mut")} daje vezu za izmenu pravo do čvora, preskačući ${code("Box")}.</li>
        <li>Početno ${code("sum = 9")} nije proizvoljno: kad iza ${code("keep")} nema ničega, petlja se ne izvrši, i ${code("sum / 10")} je 0, dakle bez prenosa.</li>
        <li>${code("unwrap()")} ne može da prekine program, jer je ${code("ahead")} upravo prošao istim putem.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 445, title: "Add Two Numbers II", difficulty: "Srednje", url: "https://leetcode.com/problems/add-two-numbers-ii/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: velike brojeve sabira gotova biblioteka, a cifre se u programu ne drže u povezanoj listi",
      summary: "Saberi dva broja zapisana kao povezane liste cifara, od najviše ka najnižoj.",
      topics: ["Linked list", "Math", "Recursion", "Stack"],
      techniques: ["Carry propagation", "Digit by digit", "Dummy head node", "In-place modification", "Length alignment", "Recursion", "Reversing a linked list"],
      structures: ["Linked list", "Stack", "Vec"],
      rust: ["&mut Option", "? operator", "as_deref_mut", "let else", "match guards", "Option<Box<T>>", "push and pop", "take", "while let"],
    },
    input: {
      fields: [{ id: "a", label: "prvi broj", size: 16 }, { id: "b", label: "drugi broj", size: 16 }],
      presets: [
        { label: "Jedna devetka ostaje, druga ne", values: { a: "2, 9, 3, 5, 8", b: "1, 4, 7" } },
        { label: "LeetCode 1", values: { a: "7, 2, 4, 3", b: "5, 6, 4" } },
        { label: "LeetCode 2: iste dužine", values: { a: "2, 4, 3", b: "5, 6, 4" } },
        { label: "LeetCode 3: nule", values: { a: "0", b: "0" } },
        { label: "Prenos kroz ceo broj", values: { a: "1", b: "9, 9, 9, 9" } },
        { label: "Svi zbirovi 9, bez prenosa", values: { a: "4, 5, 4", b: "5, 4, 5" } },
      ],
      parse(q) {
        const read = (t, who) => {
          const v = t.split(/[\s,;[\]>→-]+/).filter(Boolean).map((x) => { if (!/^\d$/.test(x)) throw new Error(`${who}: „${LC.esc(x)}“ nije cifra od 0 do 9.`); return +x; });
          if (!v.length || v.length > MAX) throw new Error(`${who}: za prikaz treba od 1 do ${MAX} cifara, razdvojenih zarezom.`);
          if (v.length > 1 && v[0] === 0) throw new Error(`${who}: broj ne počinje nulom, osim kad je sam nula.`);
          return v;
        };
        return { a: read(q.a, "prvi broj"), b: read(q.b, "drugi broj") };
      },
      random(rnd) {
        const one = () => { const n = 1 + Math.floor(rnd() * MAX), v = Array.from({ length: n }, () => Math.floor(rnd() * 10)); if (n > 1 && !v[0]) v[0] = 1; return v; };
        const a = one(), b = one();
        if (rnd() < 0.6) for (let k = 1; k <= Math.min(a.length, b.length); k++) if (rnd() < 0.7 && a.at(-k) < 9) b[b.length - k] = 9 - a.at(-k);
        return { a, b };
      },
      /** Nezavisno od scena: obični celi brojevi, i dužina koju broj zaista ima. */
      valid: ({ a, b }, answer) => Number(answer.join("")) === Number(a.join("")) + Number(b.join("")) && String(Number(answer.join(""))).length === answer.length,
    },
    scenes: [task, stacks, recursive, reverse, lookAhead],
    compare: {
      nLabel: "broj cifara", race: [10, 30, 100, 1000],
      layouts: [["random", "dva jednako dugačka"], ["scattered", "isto, čvorovi razbacani"], ["short", "drugi ima jednu cifru"], ["nines", "zbirovi 9, pa 10"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge brojeve. Pravljenje ulaza i oslobađanje rezultata se ne mere, a oslobađanje ulaza se meri, jer je deo rešenja. Zadatak dozvoljava do 100 cifara; 1.000 je tu da se vidi kuda raste. „Razbacani“ znači da su čvorovi u memoriji povezani nasumičnim redom.",
      verdictTitle: "Izabrano: pogled preko devetki",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => `${num(Math.round(v))} ns`;
        const other = { two_stacks: "dva steka", recursive: "rekurzija", reverse: "obrtanje" }, kinds = { random: "jednako dugački", scattered: "razbacano", short: "jedna cifra", nines: "zbirovi 9" };
        const rows = Object.keys(kinds).map((l) => at(l, 100));
        const list = (k) => Object.keys(kinds).map((l, i) => `${x(rows[i][k], rows[i].look_ahead)} (${kinds[l]})`).join(", ");
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(other).filter((q) => o[q] < o.look_ahead * 0.97).map((q) => `${other[q]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[q])} prema ${t(o.look_ahead)}`)));
        return `<p>Sva četiri rešenja su O(m + n). Izabrano ne troši dodatnu memoriju, ne menja nijednu strelicu i odgovara na dodatno pitanje iz zadatka. Dva broja od 100 cifara sabere za ${t(rows[0].look_ahead)}.</p>
        <p>Odnosi prema izabranom za 100 cifara:</p>
        <ul><li><b>Obrtanje:</b> ${list("reverse")}. I ono je O(1) memorije, pa je ovo pravi takmac.</li>
        <li><b>Rekurzija:</b> ${list("recursive")}. Uz to troši O(max(m, n)) memorije na stack-u.</li>
        <li><b>Dva steka:</b> ${list("two_stacks")}. Prave se dva niza i svi čvorovi rezultata.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Kako se dolazi do jedinica", `
          <table><thead><tr><th>rešenje</th><th>put nalevo je</th><th>poravnanje</th><th>nova memorija</th></tr></thead><tbody>
          <tr><td>dva steka</td><td>prepisane cifre</td><td>samo od sebe</td><td>dva niza i cela nova lista</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>brojanjem</td><td>stack, po poziv za cifru</td></tr>
          <tr><td>obrtanje</td><td>okrenute strelice</td><td>samo od sebe</td><td>najviše jedan čvor</td></tr>
          <tr><td>pogled unapred</td><td>nije potreban</td><td>brojanjem</td><td>najviše jedan čvor</td></tr></tbody></table>`],
        ["Šta zaista košta", `
          <p>Računa je malo: jedno sabiranje i jedno deljenje po cifri. Više košta doći do čvora, i zauzeti ili osloboditi memoriju. Zato dva steka zaostaju: ostala tri rešenja pišu preko starih čvorova, a ono sve pravi iznova.</p>`],
        ["Ako ulaz mora da ostane netaknut", `
          <p>Tada izabrano rešenje ne može da piše u dužu listu, i sve četiri ideje moraju da naprave novu. Dva steka su u tom slučaju prirodan izbor: liste se samo čitaju, a kod ostaje isti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbirovi, pa prenos.</b> Prvi prolaz upiše zbirove od 0 do 18 u dužu listu, a drugi raščisti prenose. Isto zapažanje o devetkama, samo u dva odvojena prolaza.</li>
          <li><b>Ponavljanje dok ima prenosa.</b> Prolazi se ponavljaju, a u svakom se prenos pomeri za jedno mesto. Za 9…9 + 1 to je po jedan prolaz za svaku cifru, dakle O(n²).</li>
          <li><b>Dopunjavanje nulama.</b> Kraća lista dobije vodeće nule, pa brojanje razmaka nestane iz sabiranja. Prave se čvorovi koji se odmah bacaju.</li></ul>`],
      ],
    },
  });
})();
