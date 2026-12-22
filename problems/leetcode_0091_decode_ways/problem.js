// Decode Ways: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 12, P = 54, S = 46;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(t === "" ? "prazno" : esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const manners = (n) => `${n} ${plural(n, "način", "načina", "načina")}`;
  const digitsOf = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const letter = (t) => String.fromCharCode(64 + Number(t));
  const joins = (a, b) => a === "1" || (a === "2" && b <= "6");

  /** suffix[i]: broj načina za tekst od mesta i do kraja. */
  function suffixes(s) {
    const w = Array(s.length + 1).fill(0);
    w[s.length] = 1;
    for (let i = s.length - 1; i >= 0; i--) if (s[i] !== "0") w[i] = w[i + 1] + (i + 1 < s.length && joins(s[i], s[i + 1]) ? w[i + 2] : 0);
    return w;
  }
  /** Prvih nekoliko čitanja, kao spiskovi dužina 1 i 2. */
  function readings(s, most) {
    const out = [], w = suffixes(s);
    (function go(i, parts) {
      if (out.length >= most) return;
      if (i === s.length) return void out.push(parts);
      if (s[i] !== "0" && w[i + 1]) go(i + 1, [...parts, 1]);
      if (i + 1 < s.length && joins(s[i], s[i + 1]) && w[i + 2]) go(i + 2, [...parts, 2]);
    })(0, []);
    return out;
  }
  const spell = (s, parts) => { let i = 0; return parts.map((k) => letter(s.slice(i, (i += k)))).join(" "); };
  const cut = (s, parts) => { let i = 0; return parts.map((k) => s.slice(i, (i += k))).join(" "); };

  // ---------- zajedničko crtanje ----------
  /** Levi kraj polja i; `spots` je broj mesta u redu (cifre, ili cifre i kraj). */
  const left = (spots, i) => C - (spots * P - (P - S)) / 2 + i * P;
  const digits = (s, y, spots, state = () => "idle", index = true) => [...s].map((c, i) => mark.cell("d" + i, left(spots, i), y, S, 44, c, { state: state(i), sub: index ? i : "" }));
  /** Slova ispod cifara koje ih čine. */
  function letters(s, parts, y, spots, state = "seen") {
    let i = 0;
    return parts.map((k) => { const at = i; i += k; return mark.cell("l" + at + "_" + k, left(spots, at), y, (k - 1) * P + S, 34, letter(s.slice(at, at + k)), { state, size: 18 }); });
  }
  const mid = (key, y, t, o = {}) => mark.text(key, C, y, t, { anchor: "middle", ...o });
  const label = (key, y, t) => mid(key, y, t, { cls: "label", size: 13 });
  const counter = (t) => mark.text("count", 172, 24, t, { cls: "label", size: 13 });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko poruka krije isti niz cifara", height: 290,
    lead: "Slova A do Z su zapisana brojevima 1 do 26, a razmaci među brojevima su izgubljeni. Na koliko načina se niz cifara može podeliti na ispravne brojeve?",
    frames({ s }) {
      const all = suffixes(s)[0], shown = readings(s, 6), f = [];
      f.push({ parts: [], say: `Dato je ${q(s)}. Svaki deo mora da bude broj od 1 do 26, bez nule na početku. Deo zato ima jednu ili dve cifre.` });
      const z = s.indexOf("0");
      if (z >= 0) f.push({ parts: [], bad: z, say: `Nula na mestu ${z} je posebna. <b>Sama nije slovo</b>, a ni početak broja: ${code("0")} i ${code("06")} ne postoje u tabeli slova. Jedino može da bude druga cifra, u 10 ili 20.${z && joins(s[z - 1], "0") ? ` Ispred nje je ${s[z - 1]}, pa je ${code(s[z - 1] + "0")} ovde <b>obavezan</b> par.` : " Ispred nje nema cifre 1 ili 2, pa rešenja nema."}` });
      shown.forEach((parts, k) => f.push({ parts, n: k + 1, say: `${k + 1}. način: ${code(cut(s, parts))} se čita kao ${code(spell(s, parts))}.` }));
      f.push({ parts: shown.at(-1) ?? [], ok: true, total: all, answer: all, say: all ? `Ukupno ima <b>${manners(all)}</b>.${all > shown.length ? ` Prikazano je prvih ${shown.length}.` : ""} Traži se samo broj, a ne i same poruke.` : "Nijedna podela nije ispravna, pa je odgovor <b>0</b>." });
      return f;
    },
    draw: (f, { s }) => [...digits(s, 60, s.length, (i) => (i === f.bad ? "compare" : i === f.bad - 1 && joins(s[i], "0") ? "active" : f.ok && f.total ? "found" : "idle")), ...letters(s, f.parts, 146, s.length, f.ok ? "found" : "active"),
      mid("total", 232, f.ok ? `načina: ${f.total}` : f.n ? `${f.n}. način` : "", { size: 18 })],
    article: [
      ["Šta se traži", `
        <p>Poruka je šifrovana tako što je svako slovo zamenjeno brojem: A je 1, B je 2, i tako do Z, koje je 26. Brojevi su zatim slepljeni bez razmaka, pa se ista šifra može čitati na više načina.</p>
        <pre>"12"   -> 2    A B  ili  L
"226"  -> 3    B B F,  B Z  ili  V F
"06"   -> 0    06 nije isto što i 6</pre>
        <p>Vraća se broj ispravnih čitanja. Ako ih nema, odgovor je 0.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 100 znakova, i svi su cifre. Nule su dozvoljene, i na početku.</li>
        <li>Odgovor staje u ${code("i32")}. To važi za <b>odgovor</b>, a ne za svaki međuzbir. O tome više kod trećeg rešenja.</li></ul>`],
      ["Veza sa stepenicama", `
        <p>Bez nula i bez prevelikih parova ovo je tačno zadatak <a href="../leetcode_0070_climbing_stairs/index.html">Climbing Stairs</a>: kroz tekst se ide korakom od jedne ili dve cifre, i broje se različiti redosledi koraka. Za ${code("1111")} je odgovor 5, isto kao za četiri stepenika.</p>
        <p>Razlika je što ovde nisu svi koraci dozvoljeni. Nula zabranjuje korak od jedne cifre, a par veći od 26 korak od dve.</p>`],
      ["Gde se greši: nula", `
        <ul><li><b>Nula je mogla da se preskoči.</b> Ne može: svaka cifra mora da pripadne nekom slovu.</li>
        <li><b>${code("06")} se čita kao F.</b> Ne čita se, vodeća nula nije dozvoljena. Zamka je što ${code('"06".parse()')} uredno vrati 6.</li>
        <li><b>${code("30")} je slovo C i nešto.</b> Nije: 30 je veće od 26, a nula sama ne vredi. Cela poruka je neispravna, makar ostatak bio savršen.</li>
        <li><b>${code("10")} ima dva čitanja.</b> Ima jedno, J. Nula je progutala jedinicu ispred sebe.</li></ul>`],
      ["Prazan tekst", `
        <p>Na ulazu ga nema, ali se pojavi kao ostatak kad se sve pročita. Za njega se računa <b>jedan</b> način: ne ostaje ništa da se odluči. Ko tu stavi nulu, dobije nulu za svaki ulaz.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const LIMIT = 24;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Uzmi jednu cifru, pa uzmi dve", height: 350,
    time: "O(1,6ⁿ)", space: "O(n)",
    lead: "Na svakom mestu postoje najviše dva poteza. Rekurzija proba oba i sabere koliko puta je stigla do kraja.",
    pro: "Pravila zadatka, prepisana u kod red po red", con: "Isti ostatak teksta se čita iznova za svaki način na koji se do njega stiglo",
    why: [["Prednost", "Četiri grane u <code>match</code> su baš četiri moguća ostatka."], ["Mana", "Za 40 jedinica i dvojki to su stotine miliona poziva."]],
    frames({ s }) {
      const f = [], count = Array(s.length + 1).fill(0);
      let calls = 0, found = 0, drawn = 0, again = false, hidden = false, pairSaid = false;
      const snap = (parts, hl, say, o = {}) => { if (drawn++ < LIMIT) f.push({ parts: [...parts], count: [...count], calls, found, hl, say, ...o }); else hidden = true; };
      (function walk(i, parts) {
        calls++; count[i]++;
        const rep = count[i] > 1 && i < s.length && !again ? " <b>Ovaj ostatak je već jednom rešen</b>, ali rekurzija to ne pamti." : "";
        if (rep) again = true;
        if (i === s.length) { found++; return snap(parts, ["[] => 1,"], `Sve je pročitano: ${code(spell(s, parts))}. To je ${found}. ispravan način.`, { at: i, ok: true }); }
        if (s[i] === "0") return snap(parts, ["[b'0', ..] => 0,"], `Ostatak ${q(s.slice(i))} počinje nulom. Ćorsokak, vraća se 0.${rep}`, { at: i, bad: true });
        if (i === s.length - 1) { found++; return snap([...parts, 1], ["[_] => 1,"], `Ostala je samo cifra ${s[i]}, dakle slovo ${letter(s[i])}. Čitanje ${code(spell(s, [...parts, 1]))} je ${found}. ispravan način.${rep}`, { at: i, ok: true }); }
        const pair = s.slice(i, i + 2), can = joins(s[i], s[i + 1]);
        snap(parts, ["let single = ways(&rest[1..]);"], `${i ? "" : "Kreće se od početka. "}Na redu je ostatak ${q(s.slice(i))}. Prvo se uzima jedna cifra: ${s[i]} je ${letter(s[i])}.${rep}`, { at: i });
        walk(i + 1, [...parts, 1]);
        if (!can) return void (pairSaid || (pairSaid = true, snap(parts, ["if pair > 26 {"], `Drugi potez ne postoji: ${pair} je više od 26. Vraća se samo broj sa jednom cifrom.`, { at: i })));
        snap(parts, ["single.wrapping_add(ways(two))"], `Povratak na mesto ${i}. Sada se uzimaju dve cifre: ${pair} je ${letter(pair)}.`, { at: i, two: true });
        walk(i + 2, [...parts, 2]);
      })(0, []);
      f.push({ parts: [], count, calls, found, done: true, answer: found, hl: ["ways(s.as_bytes())"], say: `Ispravnih načina je <b>${found}</b>.${hidden ? ` Prikazan je samo prvi deo pretrage, a poziva je bilo ${calls}.` : ` Za to je trebalo ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.`} Ispod cifara piše koliko puta je pitano za ostatak od tog mesta. Narandžasti su računati više puta.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, used = f.parts.reduce((a, b) => a + b, 0);
      return [counter(`poziva: ${f.calls}, načina: ${f.found}`), ...digits(s, 60, n + 1, (i) => (f.done ? "idle" : i === f.at || (f.two && i === f.at + 1) ? (f.bad ? "compare" : f.ok ? "found" : "active") : i < used ? "seen" : "idle")),
        ...letters(s, f.parts, 138, n + 1, f.ok ? "found" : "seen"),
        label("cl", 226, "koliko puta je pitano za ostatak od tog mesta"), ...f.count.map((c, i) => mark.cell("c" + i, left(n + 1, i), 240, S, 36, c || "", { state: c > 1 ? "compare" : c ? "seen" : "ghost", sub: i === n ? "kraj" : "", size: 16 }))];
    },
    article: [
      ["Ideja", `
        <p>Stoji se na nekom mestu u tekstu i pita: <b>na koliko načina se čita ostatak?</b> Prvo slovo ostatka ima jednu ili dve cifre. Kad se ono odluči, ostaje isto pitanje za kraći tekst, i tu ${concept("rekurzija", "rekurzija")} nastavlja.</p>
        <pre>načina(226) = načina(26) + načina(6)
              B, pa dalje  V, pa dalje</pre>`],
      ["Zašto se sabira", `
        <p>Čitanja koja počinju jednom cifrom i čitanja koja počinju sa dve nemaju ništa zajedničko: razlikuju se već u prvom slovu. Zato se nijedno ne broji dvaput. A svako čitanje počinje na jedan od ta dva načina, pa nijedno ne nedostaje.</p>`],
      ["Četiri moguća ostatka", `
        <ul><li><b>Prazan:</b> poruka je pročitana, to je jedan način.</li>
        <li><b>Počinje nulom:</b> nema nijednog.</li>
        <li><b>Jedna cifra:</b> tačno jedan.</li>
        <li><b>Dve ili više:</b> jedna cifra uvek može, a dve samo do 26.</li></ul>
        <p>Nula kao <b>druga</b> cifra nema poseban slučaj. Ako se jedinica iz ${code("10")} uzme sama, sledeći poziv dobije ostatak sa nulom na početku i vrati 0. Loš izbor se tako sam poništi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,6ⁿ)</b> u najgorem slučaju. Za same jedinice i dvojke svaki poziv pravi dva nova, za jedan i za dva mesta kraća. To je rast ${concept("fibonacijevi-brojevi", "Fibonačijevih brojeva")}, oko 1,6 puta po cifri.</p>
        <p>Na nasumičnim ciframa je mnogo blaže, jer većina parova prelazi 26 i druga grana otpada.</p>
        <p><b>Memorija, O(n)</b> za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sabloni-isecaka", "Šabloni isečaka")} kažu šta ostatak mora da ima: ${code("[b'0', ..]")} je „počinje nulom“, a ${code("[a, b, two @ ..]")} „ima bar dve cifre, a ostalo zovi two“. Kompajler proverava da su svi slučajevi pokriveni.</li>
        <li>${code("b'0'")} je bajt cifre nula, dakle 48. Razlika ${code("a - b'0'")} je njena vrednost.</li>
        <li>${code("(a - b'0') * 10")} je najviše 90, pa račun staje u ${code("u8")}.</li>
        <li>Ostatak je ${concept("isecak", "isečak")} istog teksta, i ništa se ne kopira.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Zapiši odgovor za svaki ostatak", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Ostatak teksta je potpuno određen mestom na kom počinje, a takvih mesta je samo n. Svaki odgovor se zapiše prvi put, pa se posle samo čita.",
    pro: "Nekoliko redova više od grube sile, a eksponencijalno nestaje", con: "Poziv po cifri i niz odgovora sa strane",
    why: [["Prednost", "Pravilo ostaje napisano kao u gruboj sili."], ["Zamka", "Nula je ispravan odgovor, pa za „nije računato“ treba nešto drugo: <code>None</code>."]],
    frames({ s }) {
      const f = [], known = Array(s.length + 1).fill(null);
      let calls = 0, reads = 0, saidRead = false, saidWrite = false, saidDown = false;
      const snap = (at, hl, say, o = {}) => f.push({ at, known: [...known], calls, reads, hl, say, ...o });
      const walk = (i) => {
        calls++;
        if (i === s.length) { snap(i, ["return 1; // ništa više nije ostalo"], "Kraj teksta. Prazan ostatak ima jedan način."); return 1; }
        if (s[i] === "0") { snap(i, ["return 0; // slovo ne počinje nulom"], `Na mestu ${i} je nula, pa odavde nema nijednog načina.`, { bad: true }); return 0; }
        if (known[i] !== null) { reads++; snap(i, ["return count;"], `Ostatak od mesta ${i} je već rešen: ${known[i]}.${saidRead ? "" : " Gruba sila bi odavde ponovo prošla do kraja, a ovde se broj samo <b>pročita</b>."}`, { read: true }); saidRead = true; return known[i]; }
        if (!saidDown) snap(i, ["let mut count = ways(digits, at + 1, known);"], "Počinje kao gruba sila: jedna cifra, pa pitanje za ostatak. Ide se pravo do kraja teksta, jer se odgovori grade od kraja.");
        saidDown = true;
        const one = walk(i + 1);
        let two = 0, can = i + 1 < s.length && joins(s[i], s[i + 1]);
        if (can) two = walk(i + 2);
        known[i] = one + two;
        snap(i, ["known[at] = Some(count);"], `Mesto ${i}: ${s[i]} sama daje ${one}${can ? `, a ${s.slice(i, i + 2)} zajedno još ${two}` : i + 1 < s.length ? `, a ${s.slice(i, i + 2)} je preveliko` : ""}. Zapisuje se <b>${known[i]}</b>.${saidWrite ? "" : " Upis ide pre povratka, da ga sledeći ko pita zatekne."}`, { wrote: true });
        saidWrite = true;
        return known[i];
      };
      const ans = walk(0);
      snap(0, ["ways(s.as_bytes(), 0, &mut known)"], `Odgovor je broj za ceo tekst: <b>${ans}</b>. Poziva je bilo ${calls}, a odgovor je ${reads} ${plural(reads, "put", "puta", "puta")} samo pročitan.`, { done: true, answer: ans });
      return f;
    },
    draw: (f, { s }) => [counter(`poziva: ${f.calls}, pročitano: ${f.reads}`), ...digits(s, 70, s.length + 1, (i) => (i === f.at && !f.done ? (f.bad ? "compare" : "active") : i < f.at ? "seen" : "idle")),
      label("kl", 176, "known: broj načina od tog mesta do kraja"), ...f.known.slice(0, s.length).map((v, i) => mark.cell("k" + i, left(s.length + 1, i), 192, S, 44, v ?? (s[i] === "0" ? "0" : ""), { state: i === f.at ? (f.done ? "found" : f.read ? "found" : f.wrote ? "active" : "idle") : v === null ? "ghost" : "seen", size: 17 })),
      mark.cell("kend", left(s.length + 1, s.length), 192, S, 44, 1, { state: f.at === s.length ? "active" : "seen", sub: "kraj", size: 17 })],
    article: [
      ["Ideja", `
        <p>Gruba sila isti ostatak rešava za svaki način na koji je do njega stigla. Ali odgovor ne zavisi od toga kako je pročitan početak, nego samo od toga <b>gde ostatak počinje</b>. Dovoljno je n zapisanih brojeva. To je ${concept("memoizacija", "memoizacija")}.</p>`],
      ["Zašto Option, a ne nula", `
        <p>U zadatku Unique Paths je nula mogla da znači „nije računato“, jer pravi odgovor tamo nikad nije nula. Ovde jeste: ostatak ${code("301")} ima nula načina. Kad bi nula bila oznaka, takvi ostaci bi se rešavali iznova pri svakom pitanju. Rezultat bi bio tačan, ali bi ulaz sa dugim nizom jedinica i neispravnim krajem opet bio eksponencijalan.</p>
        <p>${code("None")} i ${code("Some(0)")} su različite vrednosti, pa te zabune nema. Ostatak koji počinje nulom se i ne zapisuje, jer se prepozna odmah.</p>`],
      ["Redosled", `
        <p>Prvi poziv ide korak po korak do kraja teksta. Tek u povratku se odgovori upisuju, od kraja ka početku. Drugo pitanje za isto mesto zato uvek zatekne gotov broj: kad se proba par na mestu i, ostatak od i + 2 je već rešen usput.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako mesto se računa jednom, i iz njega idu najviše dva poziva. Za 100 cifara je to najviše 200 poziva, umesto eksponencijalnog broja.</p>
        <p><b>Memorija, O(n)</b>: niz odgovora i isto toliko otvorenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("digits.get(at + 1)")} vraća ${code("None")} iza kraja, umesto da prekine program. Uz ${concept("if-let", "if let")} to je provera dužine i čitanje u jednom (${concept("get", "get")}).</li>
        <li>${code("&mut [Option<i32>]")} se prosleđuje svakom pozivu. Pozivi idu jedan po jedan, pa pozajmljivanje ne smeta.</li></ul>`],
      ["Od pamćenja do petlje", `
        <p>Odgovor za mesto i traži samo mesta i + 1 i i + 2. Od celog niza su u svakom trenutku potrebna dva broja, a redosled je unapred poznat. Sledeće rešenje zato izbacuje i rekurziju i niz.</p>`],
    ],
  };

  // ---------- 3. dve promenljive ----------
  const two = {
    id: "dve", tab: "3. Dve promenljive", name: "Dve promenljive", file: "two_variables", title: "Čitaj cifre redom i pamti poslednja dva broja", height: 360, best: true, technique: ["Dynamic programming"],
    time: "O(n)", space: "O(1)",
    lead: "Broj načina do neke cifre je zbir dva prethodna broja, ali svaki ulazi u zbir samo ako je njegov korak dozvoljen. Zato su dovoljne dve promenljive.",
    pro: "Jedan prolaz i tri sitne promenljive, najbrže u merenju", con: "Nula mora da se shvati pre pisanja: ona gasi jedan sabirak",
    why: [["Zašto je izabrano", "Najbolja složenost, bez dodatne memorije, i najbrže na svim izmerenim dužinama."], ["Zamka", "Međuzbir može da izađe iz <code>i32</code> i kad odgovor staje."]],
    frames({ s }) {
      const f = [], w = [1];
      let before = 0, here = 1, saidZero = false, saidPair = false, saidBig = false;
      f.push({ i: -1, w: [...w], before, here, hl: ["let mut here = 1_i32;", "let mut before = 0_i32;"], say: "Pre prve cifre: prazan tekst se čita na jedan način. <code>before</code> je nula, jer teksta kraćeg od praznog nema." });
      [...s].forEach((d, i) => {
        const single = d === "0" ? 0 : here, can = i > 0 && joins(s[i - 1], d), pair = can ? before : 0, pre = here, pb = before;
        const first = d === "0" ? `Nula ne može sama, pa je prvi sabirak 0.${saidZero ? "" : " Svi načini u kojima je prethodna cifra uzeta posebno time <b>nestaju</b>."}` : `${d} sama je ${letter(d)}: ${pre === 0 ? "ali dosad nema nijednog načina, pa je prvi sabirak 0" : pre === 1 ? "jedini dosadašnji način se produžava tim slovom" : `dosadašnjih ${manners(pre)} se produžava tim slovom`}.`;
        const second = i === 0 ? " Prethodne cifre nema." : can ? ` ${s[i - 1] + d} zajedno je ${letter(s[i - 1] + d)}: još ${pb}.${saidPair ? "" : " To su načini za tekst pre obe cifre."}` : ` ${s[i - 1] + d} nije broj od 10 do 26, pa je drugi sabirak 0.${saidBig ? "" : s[i - 1] === "0" ? " Par ne sme da počne nulom." : ""}`;
        if (d === "0") saidZero = true; if (can) saidPair = true; else if (i) saidBig = true;
        before = here; here = single + pair; w.push(here);
        f.push({ i, w: [...w], before, here, single, pair, can, zero: d === "0", hl: ["let single = if digit == b'0' { 0 } else { here };", "let pair = if joins { before } else { 0 };"], say: `${first}${second} Ukupno <b>${here}</b>.` });
      });
      f.push({ i: s.length, w: [...w], before, here, ok: true, answer: here, hl: ["(before, here) = (here, single.wrapping_add(pair));"], say: `Sve cifre su pročitane. U <code>here</code> je odgovor: <b>${here}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length + 1, box = (key, x, t, v, state) => [mark.text("t" + key, x + 50, 262, t, { anchor: "middle", cls: "label", size: 13 }), mark.cell(key, x, 272, 100, 42, v, { state, size: 18 })];
      return [...[...s].map((c, i) => mark.cell("d" + i, left(n, i + 1), 40, S, 44, c, { state: i === f.i ? "active" : i === f.i - 1 && f.can ? "compare" : i < f.i ? "seen" : "idle" })),
        label("wl", 126, "načina do te cifre, a pamte se samo poslednja dva"),
        ...Array.from({ length: n }, (_, k) => mark.cell("w" + k, left(n, k), 142, S, 44, f.w[k] ?? "", { state: f.w[k] === undefined ? "ghost" : k === f.w.length - 1 ? (f.ok ? "found" : "active") : !f.ok && f.i >= 0 && k === f.w.length - 2 && !f.zero ? "compare" : !f.ok && k === f.w.length - 3 && f.can ? "compare" : k < f.w.length - 2 ? "dim" : "seen", size: 17 })),
        mid("calc", 222, f.single === undefined ? "" : `${f.single} + ${f.pair} = ${f.here}`, { size: 18 }),
        ...box("before", C - 120, "before", f.before, "seen"), ...box("here", C + 20, "here", f.here, f.ok ? "found" : "active")];
    },
    article: [
      ["Ideja", `
        <p>Gleda se <b>početak</b> teksta umesto ostatka: na koliko načina se čita sve do ove cifre? Poslednje slovo ima jednu ili dve cifre, pa je broj zbir dva ranija:</p>
        <pre>do ove cifre = do prethodne        (ako ova cifra nije 0)
             + do pretprethodne   (ako je par od 10 do 26)</pre>
        <p>Kad bi oba uslova uvek važila, ovo bi bili ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}. Uslovi samo povremeno ugase jedan sabirak.</p>`],
      ["Šta radi nula", `
        <p>Nula gasi prvi sabirak. Ostaje samo drugi, dakle par sa cifrom ispred. Ako ni on ne može, kao u ${code("30")} ili ${code("00")}, zbir je 0. Sledeća cifra još može da pokupi nešto iz ${code("before")}, ali samo ako pravi par sa nulom, a par ne sme da počne nulom. Zato nula načina ostaje nula do kraja, bez ijedne posebne provere.</p>`],
      ["Zašto je tačno", `
        <p>Petlja u svakom trenutku čuva istu tvrdnju: ${code("here")} je broj načina za sve pročitane cifre, a ${code("before")} za sve osim poslednje. Na početku to važi za prazan tekst. Svako čitanje produženog teksta završava se jednocifrenim ili dvocifrenim slovom, nikad i jednim i drugim, pa zbir broji svako tačno jednom. Isti obrazac ${concept("dinamicko-programiranje", "dinamičkog programiranja")} je u zadatku <a href="../leetcode_0070_climbing_stairs/index.html#dve">Climbing Stairs</a>.</p>`],
      ["Zamka koju primeri ne pokazuju", `
        <p>Zadatak obećava da odgovor staje u 32 bita. Za 98 jedinica i dve nule odgovor je 0, pa je taj ulaz dozvoljen. Ali pre nula se broje načini za 98 jedinica, a to je broj od dvadesetak cifara. On ne staje ni u ${code("i32")} ni u ${code("i64")}.</p>
        <p>${concept("wrapping-add", "wrapping_add")} odbacuje višak bitova umesto da prekine program. Sabiranje i dalje daje tačan ostatak pri deljenju sa 2³², pa ako <b>konačan</b> odgovor staje, on je tačan ma šta da se usput dogodilo. U testovima je baš taj ulaz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po cifri nekoliko poređenja i jedno sabiranje.</p>
        <p><b>Memorija, O(1).</b> Dva broja i prethodna cifra, za bilo koju dužinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dodela para ${code("(before, here) = (here, …)")} prvo izračuna celu desnu stranu. Bez toga bi trebala pomoćna promenljiva.</li>
        <li>${code("let mut last = b'9'")} je izmišljena cifra pre prve. Sa 9 ne počinje nijedan par, pa prva cifra ne traži poseban slučaj.</li>
        <li>Uslov za par poredi bajtove cifara, bez pretvaranja u broj. Jedinica prima svaku drugu cifru, a dvojka samo do 6.</li>
        <li>${code("s.bytes()")} daje bajtove redom. Pošto su sve cifre, to je isto što i znakovi.</li></ul>`],
    ],
  };

  // ---------- 4. nezavisni komadi ----------
  const stairs = (n) => { let a = 0, b = 1; while (n-- > 0) [a, b] = [b, a + b]; return b; };
  const runs = {
    id: "komadi", tab: "4. Nezavisni komadi", name: "Nezavisni komadi", file: "independent_runs", title: "Iseci gde par ne može, pa pomnoži", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Između dve cifre koje ne mogu zajedno uvek stoji granica slova. Tekst se tu raspada na komade koji jedan drugom ne smetaju, a u svakom se broje koraci uz stepenice.",
    pro: "Pokazuje odakle broj dolazi: proizvod Fibonačijevih brojeva", con: "Za svaki komad nova petlja, pa je sporije od jednog prolaza",
    why: [["Prednost", "Iz rezultata se vidi zašto je toliki: svaki komad je jedan činilac."], ["Zamka", "Komad koji se završava nulom ima dve slobodne cifre manje."]],
    frames({ s }) {
      const f = [], cuts = [], pieces = [];
      const snap = (o) => f.push({ cuts: [...cuts], done: pieces.map((p) => ({ ...p })), ...o });
      snap({ hl: [".chunk_by(joins)"], say: "Gledaju se parovi suseda. Ako dve cifre mogu da budu jedno slovo, ostaju u istom komadu, a ako ne mogu, između njih ide rez." });
      for (let i = 1; i < s.length; i++) if (!joins(s[i - 1], s[i])) { cuts.push(i); snap({ look: i, hl: ["*a == b'1' || (*a == b'2' && *b <= b'6')"], say: `${s.slice(i - 1, i + 1)} ne može da bude jedno slovo. Rez je pre mesta ${i}, i nijedno slovo ga nikad ne prelazi.` }); }
      const edges = [0, ...cuts, s.length];
      let all = 1, saidZero = false, saidFree = false;
      for (let k = 0; k + 1 < edges.length; k++) {
        const from = edges[k], to = edges[k + 1], piece = s.slice(from, to), lone = piece === "0", zero = !lone && piece.at(-1) === "0", free = lone ? 0 : zero ? piece.length - 2 : piece.length, ways = lone ? 0 : stairs(free);
        all *= ways; pieces.push({ from, to, ways });
        snap({ now: k, zero, all, hl: lone ? ["[b'0'] => 0,"] : zero ? ["[free @ .., _, b'0'] => stairs(free.len()),"] : ["_ => stairs(piece.len()),"], say: lone ? "Komad je sama nula. Ne pripada nijednom slovu, pa je njen činilac 0 i ceo proizvod je 0."
          : zero ? `Komad ${q(piece)} se završava nulom. Ona mora u par sa ${piece.at(-2)}, pa ${free ? `je slobodno još ${digitsOf(free)}` : "ne ostaje nijedna slobodna cifra"}: ${manners(ways)}.${saidZero ? "" : " Iza nule je uvek rez, jer par ne počinje nulom."}`
          : `Komad ${q(piece)}: svi susedi mogu zajedno, pa je to ${digitsOf(free)} i isto toliko stepenika. ${free > 1 ? `Načina ima ${ways}.` : "Samo jedan način."}${saidFree || free < 2 ? "" : " Korak je jedna ili dve cifre."}` });
        if (zero) saidZero = true; else if (!lone && free > 1) saidFree = true;
      }
      snap({ ok: true, all, answer: all, hl: [".fold(1, i32::wrapping_mul)"], say: `Izbor u jednom komadu ne utiče na ostale, pa se brojevi množe: ${code(pieces.map((p) => p.ways).join(" · "))} = <b>${all}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, at = (i) => left(n, i), now = f.done.at(-1);
      return [...digits(s, 60, n, (i) => (f.ok ? "found" : f.look !== undefined ? (i === f.look || i === f.look - 1 ? "compare" : "idle") : now ? (i >= now.from && i < now.to ? (f.zero && i >= now.to - 2 ? "compare" : "active") : i < now.from ? "seen" : "idle") : "idle")),
        ...f.cuts.map((i) => mark.link("cut" + i, at(i) - 4, 46, at(i) - 4, 216, { state: "compare" })),
        ...(f.done.length ? [label("pl", 234, "načina u komadu")] : []),
        ...f.done.map((p, k) => mark.cell("p" + p.from, at(p.from) + 2, 166, (p.to - p.from - 1) * P + S - 4, 40, p.ways, { state: f.ok ? "found" : k === f.now ? "active" : "seen", size: 18 })),
        mid("calc", 276, f.done.length ? `${f.done.map((p) => p.ways).join(" · ")} = ${f.all}` : "", { size: 19 })];
    },
    article: [
      ["Ideja", `
        <p>U ${code("2101226")} cifre 0 i 1 ne mogu da budu jedno slovo. Koje god čitanje izabereš, između njih prolazi granica. Isto važi za svaki par susednih cifara koji nije broj od 10 do 26. Takva mesta seku tekst na komade:</p>
        <pre>2101226  ->  210 | 1226
                1  ·  5     = 5</pre>
        <p>Unutar komada su svi parovi dozvoljeni. To je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}, gde je uslov za isti komad „mogu zajedno“.</p>`],
      ["Broj načina u jednom komadu", `
        <p>Kad je svaki par dozvoljen, bitna je samo dužina. Komad od četiri cifre se čita kao četiri stepenika sa koracima od 1 i 2, dakle na 5 načina: ${concept("fibonacijevi-brojevi", "Fibonačijev broj")}.</p>
        <p>Nula kvari račun samo na jednom mestu, i to na kraju. Iza nule uvek ide rez, pa u sredini komada ne može da stoji. Ona uzima cifru ispred sebe, i od komada od k cifara ostane k − 2 slobodnih.</p>`],
      ["Zašto se množi", `
        <p>Čitanje celog teksta je po jedno čitanje za svaki komad, i svako ide uz svako. Ako prvi ima 3, a drugi 5 načina, zajedno ih je 15. Sabiranje bi značilo „ili prvi ili drugi“, a čitaju se oba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: ukupna dužina svih komada je n, a petlja u ${code("stairs")} prođe svaku cifru jednom.</p>
        <p><b>Memorija, O(1).</b> Komadi su isečci istog teksta, i obrađuju se jedan po jedan.</p>
        <p>Ipak je sporije od dve promenljive. Posao po cifri je sličan, ali se uz njega traže granice, i petlja se za svaki komad pokreće iznova. Na nasumičnim ciframa su komadi dugački jednu ili dve cifre.</p>`],
      ["Šta se iz njega vidi", `
        <p>Ovo rešenje odgovara na pitanje koje ostala ne dotiču: <b>kako izgleda odgovor</b>? Uvek je proizvod Fibonačijevih brojeva. Broj 7, na primer, nikad ne može da se dobije, jer je prost, a nije Fibonačijev. Za najviše načina treba što duži komad, dakle same jedinice i dvojke.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} pita za svaki par suseda i vraća isečke. Uslov prima reference, pa ${code("joins")} ima ${code("*a")} i ${code("*b")}.</li>
        <li>${code("[free @ .., _, b'0']")} je ${concept("sabloni-isecaka", "šablon")} koji gleda kraj isečka: poslednja je nula, pretposlednja bilo šta, a ostalo se zove ${code("free")}.</li>
        <li>${concept("fold", "fold")} umesto ${code("product")}: običan proizvod bi na velikim međurezultatima prekinuo program u probnom prevođenju.</li></ul>`],
    ],
  };

  LC.start({
    number: 91, title: "Decode Ways", difficulty: "Srednje", url: "https://leetcode.com/problems/decode-ways/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: brojanje tumačenja poruke nema primenu",
      summary: "Na koliko načina se niz cifara može pročitati kao slova od 1 do 26.",
      topics: ["Fibonacci numbers", "Recursion", "Strings"],
      techniques: ["Dynamic programming", "Brute force", "Grouping consecutive runs", "Memoization", "Recursion"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "chunk_by", "fold", "get", "if let", "match", "Slice patterns", "wrapping_add"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Nula u sredini", values: { s: "2101226" } },
        { label: "LeetCode 1: 12", values: { s: "12" } },
        { label: "LeetCode 2: 226", values: { s: "226" } },
        { label: "LeetCode 3: vodeća nula", values: { s: "06" } },
        { label: "Najviše načina", values: { s: "11111" } },
        { label: "Nula bez para", values: { s: "12301" } },
        { label: "Više komada", values: { s: "1238226" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"|"$/g, "");
        if (!/^\d+$/.test(s)) throw new Error("Upiši bar jednu cifru, bez razmaka i drugih znakova.");
        if (s.length > MAX) throw new Error(`Za prikaz treba najviše ${MAX} cifara.`);
        return { s };
      },
      random(rnd) { const top = 2 + Math.floor(rnd() * 9); return { s: Array.from({ length: 1 + Math.floor(rnd() * 9) }, () => Math.min(9, Math.floor(rnd() * top))).join("") }; },
      /** Svi načini da se postave rezovi među cifre. */
      valid({ s }, v) {
        let n = 0;
        for (let m = 0; m < 1 << (s.length - 1); m++) {
          let part = "", ok = true;
          [...s].forEach((c, i) => { part += c; if (i === s.length - 1 || (m >> i) & 1) { if (part[0] === "0" || part.length > 2 || +part > 26) ok = false; part = ""; } });
          n += ok;
        }
        return n === v;
      },
    },
    scenes: [task, brute, memo, two, runs],
    compare: {
      nLabel: "broj cifara",
      layouts: [["mixed", "nasumične cifre"], ["dense", "jedinice i dvojke"], ["zeros", "mnogo nula"]],
      race: [10, 20, 30],
      benchNote: "Svaki poziv dobija drugi tekst. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod jedinica i dvojki je takvih cifara najviše 40, a ostale su veće, da odgovor stane u 32 bita. Gruba sila je merena do 30 cifara. Zadatak dozvoljava do 100.",
      verdictTitle: "Izabrano: dve promenljive",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => `${num(Math.round(v))} ns`;
        const m = at("mixed", 100), d = at("dense", 100), g = at("dense", 30);
        const names = { brute_force: "gruba sila", memo: "pamćenje", independent_runs: "komadi" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.two_variables * 0.95).map((k) => `${names[k]} za n = ${r.n} (${ns(r[k])} prema ${ns(r.two_variables)})`)));
        return `<p>Najbolja složenost, bez ikakve dodatne memorije, i najkraće vreme. Za 100 nasumičnih cifara traje ${ns(m.two_variables)}.</p>
        <ul><li><b>Zašto ne komadi:</b> ista složenost, ali ${x(m.independent_runs / m.two_variables)} puta sporije na nasumičnim ciframa i ${x(d.independent_runs / d.two_variables)} puta kad su komadi dugački. Lepo objašnjavaju odgovor, a kod je duži.</li>
        <li><b>Zašto ne pamćenje:</b> ${x(m.memo / m.two_variables)} puta sporije za 100 cifara, uz niz odgovora i n otvorenih poziva.</li>
        <li><b>Zašto ne gruba sila:</b> za 30 jedinica i dvojki traje ${x(g.brute_force / 1e6)} ms, a izabrano ${ns(g.two_variables)}. Svakih pet cifara više znači oko jedanaest puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? lost.join("; ") + "." : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Od četiri grane do dva broja", `
          <ul><li><b>Gruba sila</b> zapisuje pravilo: jedna cifra, pa dve.</li>
          <li><b>Pamćenje</b> primeti da odgovor zavisi samo od mesta.</li>
          <li><b>Dve promenljive</b> primete da su od svih mesta potrebna poslednja dva.</li>
          <li><b>Komadi</b> idu drugim putem: umesto da broje korak po korak, prvo nađu mesta gde se uopšte nema šta birati.</li></ul>`],
        ["Zadatak 70 sa dva uslova", `
          <p>U <a href="../leetcode_0070_climbing_stairs/index.html">Climbing Stairs</a> je sledeći broj uvek zbir prethodna dva. Ovde ispred svakog sabirka stoji pitanje da li je korak dozvoljen. To je dobar primer kako se poznat zadatak prepozna u drugom: prvo nađi korake, pa tek onda izuzetke.</p>
          <p>Ti izuzeci su i razlog što ${concept("stepenovanje-matrice", "stepenovanje matrice")} ovde ne pomaže. Ono računa na to da je svaki korak isti, a ovde zavisi od cifara, koje se moraju pročitati sve.</p>`],
        ["Kako raspored cifara menja sliku", `
          <p>Na <b>nasumičnim ciframa</b> gruba sila raste polako, jer je većina parova veća od 26. Na <b>jedinicama i dvojkama</b> njena linija naglo skoči, a ostale tri se ne promene. Kad je <b>nula mnogo</b>, gruba sila je opet pitoma: nula ne umnožava načine, nego ih poništava.</p>
          <p>To je dobar podsetnik da se eksponencijalno rešenje ne otkriva nasumičnim testovima. Treba mu pripremiti ulaz koji mu najmanje odgovara.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>U praksi i na razgovoru:</b> dve promenljive. Vredi reći naglas zašto prazan tekst ima jedan način i šta radi nula.</li>
          <li><b>Dok pravilo nije jasno:</b> pamćenje. Svaki uslov stoji tamo gde se o njemu i razmišlja.</li>
          <li><b>Kad treba objasniti odgovor:</b> komadi.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela umesto dve promenljive.</b> Isti račun uz O(n) memorije. Treba samo ako se traže i sama čitanja.</li>
          <li><b>Prolaz od kraja ka početku.</b> Ista dva broja, samo za ostatke umesto početaka.</li>
          <li><b>Račun bez grananja.</b> Uslovi se mogu pretvoriti u množenje sa 0 ili 1. Prevodilac to i ovako uglavnom sam uradi.</li>
          <li><b>Ispisivanje svih čitanja.</b> To je ${concept("vracanje-unazad", "vraćanje unazad")}, i košta bar onoliko koliko čitanja ima. Za sam broj je to previše posla.</li></ul>`],
      ],
    },
  });
})();
