// Palindrome Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => code(d.join(" → "));
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const down = (a, b) => range(a, b).reverse();
  /** Prvi par koji se razlikuje, brojano od kraja ka sredini; -1 ako ga nema. */
  const outerMiss = (v) => range(0, v.length >> 1).findIndex((i) => v[i] !== v[v.length - 1 - i]);
  const verdictSay = (ok, h) => (ok ? `${h ? "Svi parovi se slažu" : "Nema para koji bi se razlikovao"}: lista je palindrom, odgovor je ${code("true")}.` : `Jedan par se ne slaže, i to je dovoljno: odgovor je ${code("false")}.`);

  // ---------- crtanje ----------
  // Čvor ima vrednost i usko polje next. Promenljiva je takvo isto polje, samo bez vrednosti, i stoji levo.
  const VW = 42, PW = 14, H = 40, BOX = 50, LEFT = 14;
  const X = (c) => 90 + c * 82;
  const portX = (c) => (c < 0 ? LEFT + BOX / 2 : X(c) + VW + PW / 2), midX = (c) => X(c) + (VW + PW) / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, LEFT, y, t, { cls: "label", size: 14 });
  const node = (n, c, y, value, state = "idle") => [mark.cell("a" + n, X(c), y, VW, H, value, { size: 18, state }), mark.cell("ap" + n, X(c) + VW, y, PW, H, "", { state })];
  const none = (key, c, y) => mark.cell("none" + key, X(c), y + 6, 46, H - 12, "None", { size: 13, state: "ghost" });
  /** Promenljiva i lista koju drži. `ids` su redni brojevi čvorova, `cols` njihove kolone, `end` kolona kraja. */
  function list(name, y, v, ids, { cols = ids, end = v.length, look = () => "idle" } = {}) {
    if (!ids.length) return [label(name, y - 8, name), mark.cell("v" + name, LEFT, y, BOX, H, "None", { size: 13 })];
    const spots = [...cols, end].map(X), m = [label(name, y - 8, name), mark.cell("v" + name, LEFT, y, BOX, H, ""), mark.link("w" + name, portX(-1), y + H / 2, spots[0] - 4, y + H / 2, { arrow: true })];
    ids.forEach((n, j) => m.push(...node(n, cols[j], y, v[n], look(n)), mark.link("wa" + n, portX(cols[j]), y + H / 2, spots[j + 1] - 4, y + H / 2, { arrow: true })));
    return [...m, none(name, end, y)];
  }
  const TOP = 76, LOW = 196;
  /** Polovine jedna ispod druge: k-ti par je u k-toj koloni. `from` je prvi još neupoređen par, `signs` ishodi po kolonama. */
  function halves(v, left, right, { from = 0, signs = [], look = () => "idle" } = {}) {
    const part = (name, y, ids) => list(name, y, v, ids.slice(from), { cols: range(from, ids.length), end: ids.length, look });
    return [...part("left", TOP, left), ...part("right", LOW, right), ...signs.map((ok, k) => mark.cell("s" + k, X(k) + 8, 142, 28, 28, ok ? "=" : "≠", { size: 16, round: true, state: ok ? "found" : "active" }))];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Lista se čita samo unapred", height: 270, fromLeft: true,
    lead: "Data je povezana lista. Da li se isto čita od početka i od kraja?",
    frames({ v }) {
      const n = v.length, h = n >> 1, f = [], odd = n % 2 === 1, ok = outerMiss(v) < 0;
      f.push({ t: "ulaz", say: `Lista je ${arrows(v)}. Iz svakog čvora se može samo na sledeći.` });
      if (h) f.push({ t: `parova: ${h}`, pairs: true, say: `Palindrom znači: prvi je jednak poslednjem, drugi pretposlednjem, i tako ka sredini. Ovde ${plural(h, "je to", "su to", "je to")} ${h} ${plural(h, "par", "para", "parova")}.${odd ? ` Čvor u sredini, ${v[h]}, nema para i sme da bude bilo šta.` : ""}` });
      else f.push({ t: "parova: 0", pairs: true, say: "Čvor je samo jedan, dakle u sredini, i nema para. Nema šta da se razlikuje." });
      if (h) {
        f.push({ t: "prepreka", stuck: true, say: `Početak je lako čitati redom. Ali sa poslednjeg čvora, ${v[n - 1]}, nema strelice nazad${n > 2 ? `, pa se do njegovog prethodnika stiže samo novim hodom od početka. Takvih hodova bi bilo koliko i parova` : ""}. <b>Treba negde da se zapamti put unazad.</b>` });
        f.push({ t: "strelice prve polovine okrenute", turned: true, say: `Ključno zapažanje: ako se strelice <b>jedne polovine</b> okrenu, obe se čitaju od sredine ka krajevima, i obe samo unapred. Put unazad je upisan u samu listu, pa dodatne memorije nema.` });
        f.push({ t: "par je u istoj koloni", split: true, say: `Iste polovine, jedna ispod druge. Parovi su se poravnali: k-ti čvor gornje i k-ti čvor donje polovine su podjednako daleko od sredine.` });
        f.push(odd ? { t: "zamka: srednji čvor nije preskočen", trap: true, say: `Zamka kod neparnog broja čvorova: ako ${v[h]} iz sredine ostane na početku donje polovine, svi parovi se pomere za jedno mesto. Poredili bi se ${v[h - 1]} i ${v[h]}${v[h - 1] !== v[h] ? `, i odgovor bi odmah bio ${code("false")}, ma kakav bio ostatak liste` : ". Ovde su slučajno jednaki, pa se greška vidi tek kasnije ili nikako"}.` }
          : { t: "da je čvorova neparno", trap: true, say: `Ovde je čvorova ${n}, paran broj, pa su polovine jednake. Kod neparnog broja ostaje jedan čvor u sredini. Njega treba preskočiti, inače se svi parovi pomere za jedno mesto.` });
      }
      f.push({ t: ok ? "palindrom" : "nije palindrom", done: true, answer: ok, say: verdictSay(ok, v.length >> 1) });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, h = n >> 1, odd = n % 2, y = 130, all = range(0, n), m = [counter(f.t)];
      if (f.split) return [...m, ...halves(v, down(0, h), range(h + odd, n))];
      if (f.trap) return odd ? [...m, ...halves(v, down(0, h), range(h, n), { look: (i) => (i === h ? "active" : "idle") })] : [...m, ...halves(v, down(0, h), range(h, n), { look: () => "seen" })];
      const arcs = (look) => range(0, h).map((i) => mark.arc("p" + i, midX(i), midX(n - 1 - i), y - 4, { state: look(i) }));
      if (f.turned) {
        // Čvorovi su na svojim mestima, a strelice leve polovine idu nalevo.
        for (const i of all) {
          m.push(...node(i, i, y, v[i], odd && i === h ? "dim" : i < h ? "active" : "idle"));
          if (i < h) m.push(mark.link("wa" + i, X(i) - 2, y + H / 2, i ? X(i - 1) + VW + PW + 4 : LEFT + 50, y + H / 2, { arrow: true, state: "active" }));
          else if (!(odd && i === h)) m.push(mark.link("wa" + i, portX(i), y + H / 2, X(i + 1) - 4, y + H / 2, { arrow: true }));
        }
        return [...m, mark.cell("noneL", LEFT, y + 6, 46, H - 12, "None", { size: 13, state: "ghost" }), none("head", n, y),
          mark.pointer("pl", midX(h - 1), y - 8, "left", { down: true, state: "active" }), mark.pointer("pr", midX(h + odd), y - 8, "right", { down: true })];
      }
      const bad = (i) => v[i] !== v[n - 1 - i];
      const look = (i) => (f.done ? (bad(i) ? "active" : "found") : f.stuck && i === n - 1 ? "active" : f.pairs && odd && i === h ? "dim" : "idle");
      return [...m, ...list("head", y, v, all, { look }), ...(f.pairs ? arcs(() => "idle") : f.done ? arcs((i) => (bad(i) ? "active" : "found")) : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Lista je palindrom ako je jednaka sebi pročitanoj unazad. Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 2 → 1   ->  true
1 → 2           ->  false</pre>`],
      ["Zašto je lista teža od niza", `
        <p>Nad nizom je ovo jedan red: poredi ${code("i")}-ti sa ${code("i")}-tim od kraja. Vidi ${concept("palindrom", "Palindrom")}. ${concept("povezana-lista", "Povezana lista")} nema ni indeks ni vezu unazad. Kad bi se za svaki par od početka tražio njegov parnjak, za 100.000 čvorova to bi bilo oko 3,75 milijardi koraka.</p>
        <p>Zato svako rešenje negde pamti put unazad. Razlikuju se po mestu: poseban niz, pozivi koji čekaju, ili same strelice liste.</p>`],
      ["Zašto je pola dovoljno", `
        <p>Par čine mesta ${code("i")} i ${code("n - 1 - i")}. Kad ${code("i")} pređe sredinu, parovi se ponavljaju, samo obrnuto zapisani. Zato ima tačno n / 2 poređenja, zaokruženo naniže, i dovoljno je da se unazad pročita samo jedna polovina.</p>`],
      ["Zamke", `
        <ul><li><b>Neparan broj čvorova.</b> Srednji nema para. Kod niza ga formula sama zaobiđe, a kod podele liste mora da se preskoči.</li>
        <li><b>Jedan čvor.</b> Polovine su prazne i nema nijednog poređenja. Odgovor je ${code("true")}.</li>
        <li><b>Poređenje zbirova ili samo krajeva.</b> Lista 1 → 2 → 3 → 3 → 2 → 2 → 1 ima jednake krajeve, a nije palindrom.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 100.000.</li><li>Vrednosti su od 0 do 9.</li></ul>
        <p>Dodatno pitanje: može li u O(n) vremena i O(1) memorije? Može, i to je izabrano rešenje.</p>`],
    ],
  };

  // ---------- 1. niz ----------
  const array = {
    id: "niz", tab: "1. Preko niza", name: "Preko niza", file: "values_in_array", title: "Prepiši, pa poredi sa oba kraja", height: 270, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Niz može da se čita i od kraja, a lista ne. Zato se vrednosti prvo prepišu, a onda je posao isti kao za reč.",
    pro: "Najmanje prostora za grešku: neparan broj čvorova ne traži posebnu pažnju", con: "Čuva sve vrednosti još jednom, iako je potrebna samo polovina",
    why: [["Prednost", "Jedan prolaz kroz listu, pa čitanje niza, koje je vrlo brzo."], ["Mana", "Dodatna memorija raste sa listom."]],
    frames({ v }) {
      const n = v.length, f = [], miss = outerMiss(v), stop = miss < 0 ? n >> 1 : miss + 1;
      f.push({ read: 0, hl: ["let mut values = Vec::new();"], say: `Prvo prepisivanje: ${code("rest")} drži ono što još nije pročitano, a niz ${code("values")} je prazan.` });
      v.forEach((x, i) => f.push({ read: i + 1, hl: ["values.push(node.val);", "rest = node.next;"], say: i === 0 ? `${x} ide u niz. Ostatak liste prelazi u ${code("rest")}, a pročitani čvor se oslobađa: više nikome ne treba.` : i === n - 1 ? `I ${x} je prepisan. Lista je potrošena, ostao je samo niz.` : `Prepisuje se ${x}.` }));
      for (let k = 0; k < stop; k++) { const a = v[k], b = v[n - 1 - k]; f.push({ read: n, k, hl: ["(0..n / 2).all(|i| values[i] == values[n - 1 - i])"], say: `${k === 0 ? "Sada se poredi sa oba kraja. " : ""}Mesta ${k} i ${n - 1 - k}: ${a} i ${b}, ${a === b ? "jednako" : "različito. Ostali parovi se ne gledaju"}.` }); }
      f.push({ read: n, done: true, k: stop, answer: miss < 0, hl: ["let n = values.len();"], say: `${miss < 0 && n % 2 ? `Srednji element, ${v[n >> 1]}, nije ni došao na red, jer petlja staje pre njega. ` : ""}${verdictSay(miss < 0, v.length >> 1)}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, y = 188, bad = (i) => v[i] !== v[n - 1 - i], at = (i) => i === f.k || i === n - 1 - f.k, past = (i) => i < f.k || i > n - 1 - f.k;
      const look = (i) => (f.k == null ? (i === f.read - 1 ? "active" : "idle") : at(i) && !f.done ? (bad(i) ? "active" : "compare") : past(i) ? (bad(i) ? "active" : "found") : "idle");
      const m = [counter(f.done ? (f.answer ? "palindrom" : "nije palindrom") : f.k == null ? "1. prepiši listu u niz" : "2. poredi sa oba kraja"), ...list("rest", TOP - 10, v, range(f.read, n))];
      m.push(label("values", y + 25, "values"), ...range(0, f.read).map((i) => mark.cell("k" + i, X(i), y, VW + PW, H, v[i], { size: 18, state: look(i), sub: String(i) })));
      if (f.k != null && !f.done) m.push(mark.arc("pair", midX(f.k), midX(n - 1 - f.k), y - 4, { state: bad(f.k) ? "active" : "compare" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("pomocni-niz", "Pomoćni niz")} dobije vrednosti redom, i zadatak se svede na poznat: provera ${concept("palindrom", "palindroma")} sa ${concept("dva-pokazivaca", "dva pokazivača")}, jednim sa početka i jednim sa kraja.</p>`],
      ["Zašto je tačno", `
        <p>Niz sadrži iste vrednosti istim redom kao lista, pa je palindrom tačno onda kad je i lista. Par mesta ${code("i")} čini sa ${code("n - 1 - i")}. Za n = 5 porede se 0 sa 4 i 1 sa 3, a mesto 2 ostaje samo. Deljenje ${code("n / 2")} zaokruži naniže, i zato srednji element sam ispadne iz računa.</p>`],
      ["Lista se troši dok se čita", `
        <p>Funkcija je dobila listu u vlasništvo, pa na kraju mora i da je oslobodi. Ovde se to radi usput: ${code("rest = node.next")} iznese ostatak iz čvora, a prazan čvor nestane na kraju kruga. Kad bi se lista samo čitala kroz reference, oslobodila bi se odjednom, na kraju, i to rekurzivno, čvor u čvoru. Za listu od 100.000 čvorova i mali stek to nije svejedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n upisa u niz i najviše n / 2 poređenja.</p>
        <p><b>Memorija, O(n)</b>: 4 bajta po vrednosti, za 100.000 čvorova oko 400 KB, a zbog rasta niza zauzeto je i više. Pošto su vrednosti od 0 do 9, niz bajtova bi uzeo četvrtinu toga.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje do kraja niza.</b> Tačno je, ali svaki par gleda dvaput.</li>
        <li><b>${code("n - 1 - i")} za praznu listu.</b> Oduzimanje ispod nule bi prekinulo program, ali do njega ne dolazi: za n = 0 opseg ${code("0..0")} je prazan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "all")} staje na prvom paru koji se razlikuje, a za prazan opseg vraća ${code("true")}. Oba ponašanja su ovde baš ona koja trebaju.</li>
        <li>${code("rest = node.next")} iznosi jedno polje iz ${concept("option-box", "Box")}-a. To sme samo zato što je ${code("node")} vlasnik, a ne referenca.</li>
        <li>Kraći zapis je ${code("values.iter().eq(values.iter().rev())")}. Radi dvostruko više poređenja, ali se čita kao rečenica.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Pozivi se zatvaraju od kraja ka početku", height: 290, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svaki poziv prvo pusti da se obradi sve iza njega. Zato poslednji čvor prvi dođe na red za poređenje, a za to vreme jedna referenca ide od početka.",
    pro: "Lista se ne menja, i posebnog niza nema", con: "Po jedan otvoren poziv za svaki čvor: preduga lista prepuni stack",
    why: [["Prednost", "Pokazuje da stack poziva već jeste spisak unazad."], ["Mana", "Troši više memorije od niza, i to memorije koje ima malo."]],
    frames({ v }) {
      const n = v.length, f = [];
      f.push({ open: 0, front: 0, hl: ["let mut front = head.as_deref();"], say: `${code("front")} pokazuje na prvi čvor i čeka. Pomeraće se tek kad pozivi počnu da se zatvaraju.` });
      v.forEach((x, i) => f.push({ open: i + 1, front: 0, hl: ["if !matches(node.next.as_deref(), front) {"], say: i === 0 ? `Poziv za ${x} ne poredi ništa, nego odmah zove sledeći. Poređenje mu je tek <b>posle</b> tog poziva.` : i === n - 1 ? `I poziv za poslednji čvor, ${x}, zove sledeći.` : `Isto radi i poziv za ${x}.` }));
      f.push({ open: n, front: 0, base: true, hl: ["return true; // iza poslednjeg čvora nema šta da se poredi"], say: `Kraj liste. ${n === 1 ? "Otvoren je samo jedan poziv, i sada dolazi do svog poređenja." : `${plural(n, "Otvoren je", "Otvorena su", "Otvoreno je")} ${n} ${plural(n, "poziv", "poziva", "poziva")}, a zatvaraće se obrnutim redom. To je traženo čitanje unazad.`}` });
      let ok = true, k = 0;
      for (; k < n && ok; k++) {
        const i = n - 1 - k; ok = v[k] === v[i];
        f.push({ open: i + 1, front: k, at: i, ok, hl: ["*front = mirror.next.as_deref();", "mirror.val == node.val"], say: k === i ? `${v[i]} je u sredini: ${code("front")} i poziv su stigli do istog čvora, pa se poredi sam sa sobom.` : `Poziv za ${v[i]} (mesto ${i}) poredi se sa ${code("front")}, mesto ${k}: ${v[k]}, ${ok ? "jednako" : "različito"}.${k === 0 && ok ? ` ${code("front")} ide korak napred, a poziv se zatvara, dakle korak nazad.` : k === i + 1 ? " Odavde se ponavljaju isti parovi, samo sa druge strane." : ""}` });
      }
      f.push({ open: 0, front: ok ? null : k - 1, done: true, upto: k, answer: ok, hl: ["matches(head.as_deref(), &mut front)"], say: `${ok ? "Svi pozivi su zatvoreni. " : `${code("false")} se samo prosledi kroz sve ostale pozive, bez poređenja. `}${verdictSay(ok, v.length >> 1)}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, y = 104, look = (i) => (f.done ? (f.answer ? "found" : "idle") : f.at != null && (i === f.at || i === f.front) ? (f.ok ? "compare" : "active") : "idle");
      const m = [counter(f.done ? (f.answer ? "palindrom" : "nije palindrom") : `otvorenih poziva: ${f.open}`), ...list("head", y, v, range(0, n), { look }), label("calls", 215, "pozivi")];
      m.push(...range(0, f.open).map((i) => mark.cell("c" + i, X(i), 190, VW + PW, H, i === f.at ? "poredi" : "čeka", { size: 13, state: i === f.at ? (f.ok ? "compare" : "active") : "seen" })));
      if (f.base) m.push(mark.cell("c" + n, X(n), 190, VW + PW, H, "kraj", { size: 13, state: "active" }));
      if (f.front != null) m.push(mark.pointer("front", midX(f.front), y - 8, "front", { down: true, state: f.at != null ? "active" : undefined }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pozivi se otvaraju od prvog čvora ka poslednjem, a zatvaraju obrnuto. Ako se posao uradi <b>posle</b> unutrašnjeg poziva, radi se od kraja liste ka početku. Za drugu stranu poređenja je dovoljna jedna referenca koja ide napred, po korak na svaki zatvoren poziv.</p>`],
      ["Zašto je tačno", `
        <p>Kad poziv za čvor na mestu ${code("n - 1 - k")} dođe do poređenja, zatvoreno je tačno k poziva iza njega, i svaki je ${code("front")} pomerio za jedno mesto. ${code("front")} je zato na mestu k, a to je baš njegov par.</p>`],
      ["Svaki par se gleda dvaput", `
        <p>Posle sredine ${code("front")} i poziv zamene strane, pa se isti parovi porede ponovo. Moglo bi da se stane na sredini, ali bi onda morala da se zna dužina, ili da se prati kad su se sreli. Otvaranje svih n poziva je ionako neizbežno, jer kraj liste mora da se dosegne.</p>`],
      ["Složenost i prava granica", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru. <b>Memorija, O(n)</b>: svi su istovremeno otvoreni. Na ovom računaru, sa rustc 1.91.1, optimizovan program izdrži oko 65.000 čvorova na stack-u od 2 MB, koliko Rust daje novoj niti, a oko 262.000 na 8 MB. Bez optimizacije su granice oko 21.700 i 87.000, i tu prvo popusti oslobađanje liste na kraju funkcije, koje je i samo rekurzivno. Zadatak dozvoljava 100.000 čvorova, pa od mesta gde se program pokreće zavisi da li će rešenje proći.</p>`],
      ["Zamke", `
        <ul><li><b>${code("front")} po vrednosti.</b> Ako se prosledi kopija reference umesto ${code("&amp;mut")}, svaki poziv ima svoju i nijedna se ne pomera. Svi bi poredili sa prvim čvorom.</li>
        <li><b>Poređenje pre poziva.</b> Tada se čvorovi gledaju od početka, i svaki se poredi sam sa sobom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Spot")} je samo kraće ime za ${code("Option&lt;&amp;ListNode>")}. ${code("&amp;mut Spot")} je promenljiva referenca na nepromenljivu: sme da se promeni <i>na koji</i> čvor pokazuje, ali ne i sam čvor.</li>
        <li>Oznaka ${code("'a")} je potrebna jer se u ${code("front")} upisuje nešto izvađeno iz njega samog. Prevodilac mora da zna da svi čvorovi žive isto koliko i lista. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li>${concept("let-else", "let else")} na početku funkcije izdvaja kraj liste, pa ostatak nije uvučen.</li></ul>`],
    ],
  };

  // ---------- 3. okretanje polovine ----------
  const half = {
    id: "polovina", tab: "3. Okretanje polovine", name: "Okretanje polovine", file: "reverse_half", best: true, technique: ["Reversing a linked list", "In-place modification"], title: "Put unazad je upisan u samu listu", height: 270, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Prva polovina se okrene u mestu. Posle toga obe polovine kreću od sredine ka krajevima, pa se porede hodanjem unapred kroz obe.",
    pro: "Nikakve dodatne memorije, i nikakvog ograničenja dužine", con: "Lista se usput rastavi, pa mora da pripada funkciji",
    why: [["Zašto je izabrano", "Ispunjava i dodatno pitanje iz zadatka: O(n) vremena, O(1) memorije."], ["Zamka", "Kod neparnog broja čvorova srednji mora da se preskoči."]],
    frames({ v }) {
      const n = v.length, h = n >> 1, odd = n % 2, f = [], miss = down(0, h).findIndex((i) => v[i] !== v[n - 1 - i]), stop = miss < 0 ? h : miss + 1;
      v.forEach((x, i) => f.push({ count: i + 1, hl: ["length += 1;", "current = node.next.as_deref();"], say: i === 0 ? "Sredina se ne vidi dok se ne zna dužina, pa se čvorovi prvo prebroje. Lista se pri tom samo čita." : i === n - 1 ? `Ima ${nodes(n)}. Polovina je ${h}${odd ? ", a jedan ostaje u sredini" : ""}.` : `Do sada ${i + 1}.` }));
      const HL = ["right = std::mem::replace(&mut node.next, left);", "left = Some(node);"];
      f.push({ turned: 0, hl: ["let mut left = None;", "let mut right = head;"], say: h ? `Cela lista je u ${code("right")}, a ${code("left")} je prazna. ${h === 1 ? "Jedan čvor će preći" : `${h} ${plural(h, "čvor", "čvora", "čvorova")} će preći`} gore, uvek na početak.` : `Polovina je 0, pa se ništa ne okreće.` });
      for (let i = 0; i < h; i++) f.push({ turned: i + 1, hl: HL, say: i === 0 ? `${v[0]} prelazi u ${code("left")}. Iza njega nema ničega: on je bio prvi, pa je u okrenutoj polovini poslednji.` : `${v[i]} staje ispred čvora ${v[i - 1]}. Strelica između njih sada ide na drugu stranu.` });
      if (odd) f.push({ turned: h, ready: true, hl: ["right = right.and_then(|middle| middle.next);"], say: h ? `Dužina ${n} je neparna, pa ${v[h]} iz sredine nema para i preskače se. Tek sada je k-ti gore par k-tom dole.` : `Dužina 1 je neparna, pa se jedini čvor preskače. Obe polovine su prazne.` });
      for (let k = 0; k < stop; k++) { const a = v[h - 1 - k], b = v[h + odd + k]; f.push({ turned: h, ready: true, k, hl: ["while let (Some(a), Some(b)) = (left, right) {", "if a.val != b.val {"], say: `${k === 0 ? "Poredi se od sredine ka krajevima" : "Upoređeni par je oslobođen, a obe promenljive su na sledećem"}: ${a} i ${b}, ${a === b ? "jednako" : "različito. Ostatak se ne gleda"}.` }); }
      f.push({ turned: h, ready: true, k: stop, done: true, answer: miss < 0, hl: [miss < 0 ? "while let (Some(a), Some(b)) = (left, right) {" : "if a.val != b.val {"], say: `${miss < 0 && h ? "Obe polovine su prazne u istom trenutku. " : ""}${verdictSay(miss < 0, v.length >> 1)}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, h = n >> 1, odd = n % 2, title = (t) => counter(t);
      if (f.count) return [title(`1. prebroj: length = ${f.count}`), ...list("head", 110, v, range(0, n), { look: (i) => (i === f.count - 1 ? "active" : i < f.count ? "seen" : "idle") })];
      if (!f.ready) return [title(`2. okreni prvu polovinu: ${f.turned} od ${h}`), ...list("left", TOP, v, down(0, f.turned), { cols: range(0, f.turned), end: f.turned, look: (i) => (i === f.turned - 1 ? "active" : "seen") }), ...list("right", LOW, v, range(f.turned, n))];
      const L = down(0, h), R = range(h + odd, n), k = f.k ?? -1, same = (j) => v[L[j]] === v[R[j]], on = (i) => !f.done && k >= 0 && (i === L[k] || i === R[k]);
      const signs = range(0, Math.min(h, f.done ? k : k + 1)).map(same);
      return [title(f.done ? (f.answer ? "palindrom" : "nije palindrom") : k < 0 ? "srednji čvor je preskočen" : `3. poredi par ${k + 1} od ${h}`), ...halves(v, L, R, { from: Math.max(0, k), signs, look: (i) => (on(i) ? (same(k) ? "compare" : "active") : "idle") })];
    },
    article: [
      ["Ideja", `
        <p>Da bi se jedna polovina čitala unazad, dovoljno je da joj se strelice okrenu. To je ${concept("obrtanje-povezane-liste", "obrtanje povezane liste")} iz zadatka ${problem("0206", "reverse_linked_list", "petlja", "206")}, samo što staje na pola. Put unazad se time upisuje u polja ${code("next")}, koja ionako postoje.</p>`],
      ["Zašto je tačno", `
        <p>Posle okretanja je u ${code("left")} prvo čvor ${code("h - 1")}, pa ${code("h - 2")}, sve do 0. U ${code("right")} je, kad se srednji preskoči, prvo ${code("n - h")}, pa ${code("n - h + 1")}, sve do ${code("n - 1")}. Na k-tom mestu su zato ${code("h - 1 - k")} i ${code("n - h + k")}, a njihov zbir je uvek n − 1. To je uslov da čine par. Obe polovine imaju po h čvorova, pa se i završe zajedno.</p>`],
      ["Zašto prva polovina, a ne druga", `
        <p>Češće se sreće okretanje druge polovine. Sredina se tamo nađe ${concept("spori-i-brzi-pokazivac", "sporim i brzim pokazivačem")}, a ostatak se okrene i poredi sa početkom. Odgovor je isti, a razlika je u putu: kod druge polovine se od početka ide do sredine, pa se tek odatle okreće. Ovde se čvorovi okreću baš tokom tog puta do sredine, i jedan prolaz kroz polovinu je manje.</p>
        <p>Spori i brzi pokazivač u Rustu traže da se lista čita na dva mesta dok se na jednom menja, a to prevodilac ne dozvoljava. Zato se ovde prvo prebroji. Koraka nije više: brzi pokazivač i sam prođe celu listu.</p>`],
      ["Šta znači da funkcija menja ulaz", `
        <p>U jezicima gde je lista samo pokazivač, pozivalac posle ovoga ostane sa pokvarenom listom: od početka se stiže samo do ${code("None")}, odmah iza prvog čvora. Zato se tamo polovina pre izlaska okrene nazad, i to na svakom izlazu, i kad je odgovor ${code("false")}.</p>
        <p>U Rustu potpis ${code("head: Option&lt;Box&lt;ListNode>>")} kaže da pozivalac listu <b>predaje</b>. Posle poziva je više nema, i pokušaj da se koristi je greška pri prevođenju. Zato sme da se rastavi bez popravke. Kad listu treba zadržati, pravi potpis je ${code("&amp;mut")}, uz vraćanje strelica, ili ${code("&amp;")}, uz rešenje preko niza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n koraka brojanja, n / 2 okretanja i najviše n / 2 poređenja. <b>Memorija, O(1)</b>: nekoliko promenljivih, za listu bilo koje dužine.</p>
        <p>Kad se razlika nađe rano, preostali delovi obe polovine se oslobađaju na izlazu, rekurzivno. Za 100.000 čvorova je to po 50.000, što optimizovan program podnosi i na stack-u od 2 MB, a neoptimizovan ne. Vidi ${concept("drop", "Drop")}.</p>`],
      ["Zamke", `
        <ul><li><b>Srednji čvor.</b> Bez preskakanja svi parovi klize za jedno mesto, i skoro svaka neparna lista ispadne ${code("false")}.</li>
        <li><b>Petlja koja staje kad se potroši samo jedna strana.</b> To bi greška sa srednjim čvorom sakrila kod lista od istih vrednosti, pa takav primer nije dovoljan test.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-replace", "mem::replace")} odjednom upiše novu strelicu i vrati staru. Isto rade ${code("take")} pa dodela, ali u dva koraka.</li>
        <li>${code("while let (Some(a), Some(b)) = (left, right)")} odnese obe liste odjednom. Već u istom krugu dobiju nove vrednosti, pa sledeći krug sme da ih čita. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("and_then(|middle| middle.next)")} znači: ako čvor postoji, uzmi ono iza njega. Sam srednji čvor se pri tom oslobodi.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 234, title: "Palindrome Linked List", difficulty: "Lako", url: "https://leetcode.com/problems/palindrome-linked-list/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: povezane liste su retke, a za niz ili tekst je provera palindroma jedan red",
      summary: "Da li se povezana lista isto čita od početka i od kraja.",
      topics: ["Palindrome", "Linked list", "Recursion"],
      techniques: ["Two pointers", "In-place modification", "Reversing a linked list", "Auxiliary array", "Recursion"],
      structures: ["Linked list", "Vec"],
      rust: ["any and all", "let else", "mem::replace", "Option<Box<T>>", "while let", "Lifetimes"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 26 }],
      presets: [
        { label: "Palindrom, neparan broj", values: { v: "1, 7, 3, 7, 1" } },
        { label: "LeetCode 1", values: { v: "1, 2, 2, 1" } },
        { label: "LeetCode 2", values: { v: "1, 2" } },
        { label: "Jedan čvor", values: { v: "4" } },
        { label: "Razlika uz sredinu", values: { v: "5, 2, 8, 3, 2, 5" } },
        { label: "Razlika na krajevima", values: { v: "6, 4, 4, 4, 4, 4, 7" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^\d$/.test(t)) throw new Error(`lista: „${t}“ nije cifra. Po zadatku su vrednosti od 0 do 9.`); return +t; });
        if (!v.length || v.length > 7) throw new Error("lista: za prikaz treba od 1 do 7 čvorova.");
        return { v };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 7), range = rnd() < 0.5 ? 2 : 10, v = Array.from({ length: n }, () => Math.floor(rnd() * range));
        if (rnd() < 0.6) for (let i = 0; i < n >> 1; i++) v[n - 1 - i] = v[i];
        if (rnd() < 0.3) v[Math.floor(rnd() * n)] = Math.floor(rnd() * range);
        return { v };
      },
      /** Nezavisno od scena: lista i njena obrnuta kopija kao tekst. */
      valid: ({ v }, ans) => ans === (v.join() === [...v].reverse().join()),
    },
    scenes: [task, array, recursive, half],
    compare: {
      nLabel: "dužina liste", race: [10, 100, 1000, 10000, 100000],
      layouts: [["in_order", "palindrom, čvorovi redom"], ["scattered", "palindrom, čvorovi razbacani"], ["early", "razlika već na krajevima"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Palindrom je najgori slučaj, jer moraju da se uporede svi parovi. Funkcija dobija listu u vlasništvo, pa je oslobađanje svih čvorova deo svakog rešenja i meri se kod svih; pravljenje ulaza se ne meri.",
      verdictTitle: "Izabrano: okretanje polovine",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ms = (v) => num(Math.round(v / 1e4) / 100), time = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${ms(v)} ms`);
        const names = { in_order: "redom", scattered: "razbacano", early: "razlika na krajevima" }, others = { values_in_array: "niz", recursive: "rekurzija" };
        const a = at("in_order", 100000), b = at("scattered", 100000), e = at("early", 100000), t = at("in_order", 10);
        const loses = Object.keys(names).flatMap((l) => Object.keys(others).flatMap((s) => bench[l].filter((r) => r[s] < r.reverse_half * 0.97).map((r) => `${others[s]}, ${names[l]}, n = ${num(r.n)}: ${time(r[s])} prema ${time(r.reverse_half)} (${Math.round((1 - r[s] / r.reverse_half) * 100)} % manje)`)));
        return `<p>Sva tri su O(n), a jedino ovo ne troši dodatnu memoriju, što i pita dodatno pitanje. Za 100.000 čvorova, koliko zadatak najviše dozvoljava, traje ${ms(a.reverse_half)} ms kad su čvorovi redom u memoriji, i ${ms(b.reverse_half)} ms kad su razbacani.</p>
        <ul><li><b>Zašto ne preko niza:</b> za 100.000 čvorova traje ${x(a.values_in_array, a.reverse_half)} puta duže kad su redom, a ${x(b.values_in_array, b.reverse_half)} puta kad su razbacani. Za 10 čvorova, gde preteže zauzimanje niza, ${x(t.values_in_array, t.reverse_half)} puta.</li>
        <li><b>Zašto ne rekurzija:</b> za 100.000 čvorova traje ${x(a.recursive, a.reverse_half)} i ${x(b.recursive, b.reverse_half)} puta duže, a dužina liste joj je ograničena veličinom steka.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."}</li>
        <li><b>Rana razlika ne štedi mnogo:</b> kad se već prvi i poslednji čvor razlikuju, izabrano za 100.000 čvorova traje ${ms(e.reverse_half)} ms. Lista mora da se prebroji, okrene do pola i oslobodi, a krajevi se ionako porede poslednji.</li></ul>`;
      },
      article: [
        ["Gde se pamti put unazad", `
          <table><thead><tr><th>rešenje</th><th>put unazad</th><th>dodatna memorija</th><th>poređenja</th><th>lista posle</th></tr></thead><tbody>
          <tr><td>preko niza</td><td>niz vrednosti</td><td>O(n)</td><td>n / 2</td><td>može da ostane ista</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>O(n), na steku</td><td>n</td><td>ista</td></tr>
          <tr><td>okretanje polovine</td><td>same strelice</td><td>O(1)</td><td>n / 2</td><td>rastavljena</td></tr></tbody></table>
          <p>Ista tri mesta se javljaju i kod ${problem("0206", "reverse_linked_list", "petlja", "obrtanja cele liste")}.</p>`],
        ["Šta se zapravo meri", `
          <p>Najveći deo vremena nije poređenje, nego oslobađanje čvorova, jedan po jedan. U posebnoj probi, gde se lista samo pročita u niz i ne oslobodi, isti posao je bio od dva do sedam puta kraći. Funkcija ovde dobija listu u vlasništvo, pa je oslobađanje deo njenog posla, i plaćaju ga sva tri rešenja.</p>
          <p>Zato odnosi iz tabele važe za ovaj potpis. Da je lista samo pozajmljena za čitanje, okretanje polovine ne bi ni bilo dozvoljeno, a preko niza bi bio najjednostavniji način koji ostaje.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista je tvoja i sme da se potroši:</b> okretanje polovine.</li>
          <li><b>Lista mora da ostane ista:</b> vrednosti u niz. Za nekoliko hiljada čvorova dodatna memorija je zanemarljiva, a kod je najkraći.</li>
          <li><b>Listu istovremeno čita još neko:</b> opet niz. Okretanje sa kasnijim vraćanjem tada nije bezbedno, jer drugi čitalac može da naiđe baš na okrenutu polovinu.</li>
          <li><b>Podaci su u nizu ili tekstu:</b> nijedno od ova tri, nego poređenje sa oba kraja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Okretanje druge polovine.</b> Ista ideja. Probano je pri izboru: na palindromima su dva oblika bila blizu, uglavnom do desetak procenata razlike, a kad se lista razlikuje već na krajevima, druga polovina je bila i do oko 1,7 puta sporija.</li>
          <li><b>Niz samo za jednu polovinu.</b> Prva polovina ide na stek, a druga se sa njim poredi. Duplo manje memorije, ali i dalje O(n).</li>
          <li><b>Dva ${concept("kotrljajuci-hes", "kotrljajuća heša")}.</b> U jednom prolazu se računa otisak spiska čitanog unapred i unazad, pa se na kraju uporede. Ne pamti ništa i ne menja listu, pa radi i nad tokom podataka. Ali jednaki otisci nisu dokaz: retko, odgovor ${code("true")} može da bude pogrešan. Za zadatak to nije prihvatljivo.</li>
          <li><b>Traženje parnjaka hodanjem od početka.</b> O(1) memorije, ali kvadratno.</li></ul>`],
      ],
    },
  });
})();
