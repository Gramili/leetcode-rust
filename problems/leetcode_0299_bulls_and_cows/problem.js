// Bulls and Cows: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const bullsText = (n) => `${n} ${plural(n, "bik", "bika", "bikova")}`, cowsText = (n) => `${n} ${plural(n, "krava", "krave", "krava")}`;
  const MAX_N = 7, DIGITS = range(0, 10);

  // ---------- račun ----------
  /** Bikovi, pa krave onim redom kojim ih nalazi precrtavanje: [mesto u secret, mesto u guess]. */
  const match = ({ secret, guess }) => {
    const bulls = range(0, secret.length).filter((i) => secret[i] === guess[i]), used = new Set(bulls), cows = [];
    for (const j of range(0, guess.length)) {
      if (secret[j] === guess[j]) continue;
      const i = secret.findIndex((c, k) => c === guess[j] && !used.has(k));
      if (i >= 0) { used.add(i); cows.push([i, j]); }
    }
    return { bulls, cows };
  };
  const hint = (b, c) => `${b}A${c}B`;

  // ---------- crtanje ----------
  const CW = 44, X = (i) => 110 + i * 52, mid = (i) => X(i) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("n" + key, 14, y, t, { cls: "label", size: 14 });
  const row = (key, name, y, cells, look, o = () => ({})) => [label(key, y + 25, name), ...cells.map((c, i) => mark.cell(key + i, X(i), y, CW, 38, c, { size: 19, state: look(i), ...o(i) }))];
  const score = (f, y = 70) => [mark.text("sb", 560, y, `bikovi: ${f.bulls}`, { cls: "strong", size: 16 }), mark.text("sc", 560, y + 48, `krave: ${f.cows}`, { cls: "strong", size: 16 })];
  /** Red tabele: deset polja, po jedno za cifru. */
  const table = (key, name, y, values, look) => [label(key, y + 23, name), ...DIGITS.map((d) => mark.cell(key + d, X(d), y, CW, 34, values[d] == null ? "" : String(values[d]).replace("-", "−"), { size: 16, state: look(d) }))];
  const heads = (y) => [label("h", y, "cifra"), ...DIGITS.map((d) => mark.text("h" + d, mid(d), y, d, { anchor: "middle", cls: "label", size: 14 }))];
  const place = (f, input) => (i) => (f.done ? "seen" : i === f.at ? (input.secret[i] === input.guess[i] ? "found" : "active") : f.at != null && i < f.at ? "dim" : "idle");
  const finish = (b, c, hl, extra = "") => ({ done: true, bulls: b, cows: c, answer: hint(b, c), t: `odgovor: ${hint(b, c)}`, ...(hl ? { hl } : {}), say: `${bullsText(b)} i ${cowsText(c)}, pa je odgovor ${code(hint(b, c))}.${extra}` });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaka cifra se troši samo jednom", height: 260,
    lead: `Za tajni broj i pokušaj treba reći koliko cifara je na pravom mestu (<b>bikovi</b>), a koliko ih postoji, ali na pogrešnom mestu (<b>krave</b>). Odgovor je oblika ${code("xAyB")}.`,
    frames(e) {
      const { bulls, cows } = match(e), f = [], n = e.secret.length;
      f.push({ t: `${n} ${plural(n, "cifra", "cifre", "cifara")}`, bulls: 0, cows: 0, links: 0, say: `Tajni broj je ${code(e.secret.join(""))}, a pokušaj ${code(e.guess.join(""))}. Svaka cifra pokušaja traži par u tajnom broju, a svaka cifra može da bude u najviše jednom paru.` });
      f.push({ t: "bikovi: isto mesto", bulls: bulls.length, cows: 0, links: 0, mark: true, say: bulls.length ? `Prvo bikovi: na ${bulls.length === 1 ? "mestu" : "mestima"} ${bulls.join(", ")} obe cifre su iste. ${bulls.length === 1 ? "Taj par je potrošen" : "Ti parovi su potrošeni"} i dalje se ne ${bulls.length === 1 ? "gleda" : "gledaju"}.` : "Prvo bikovi: ni na jednom mestu cifre nisu iste, pa bikova nema." });
      cows.forEach(([i, j], k) => f.push({ t: `krava broj ${k + 1}`, bulls: bulls.length, cows: k + 1, links: k + 1, mark: true, say: `${code(e.guess[j])} sa mesta ${j} u pokušaju se nalazi u tajnom broju, ali na mestu ${i}. To je krava${k ? "" : ", i ta cifra tajnog broja je sada zauzeta"}.` }));
      const alone = range(0, n).filter((j) => e.secret[j] !== e.guess[j] && !cows.some((c) => c[1] === j)), trap = alone.find((j) => e.secret.includes(e.guess[j]));
      if (alone.length) f.push({ t: "bez para", bulls: bulls.length, cows: cows.length, links: cows.length, mark: true, alone, say: trap != null ? `Zamka: ${code(e.guess[trap])} sa mesta ${trap} postoji u tajnom broju, ali su sva ta pojavljivanja već u nekom paru. Zato nije krava. Pitanje „da li ta cifra postoji“ nije dovoljno; mora da se broji.` : `${alone.length === 1 ? "Obeležena cifra" : "Obeležene cifre"} pokušaja u tajnom broju ne ${alone.length === 1 ? "postoji" : "postoje"}, pa ne ${alone.length === 1 ? "donosi" : "donose"} ništa.` });
      f.push({ ...finish(bulls.length, cows.length), links: cows.length, mark: true });
      return f;
    },
    draw(f, e) {
      const { bulls, cows } = match(e), shown = cows.slice(0, f.links), last = f.done || f.alone ? null : shown.at(-1);
      const look = (side) => (i) => (f.mark && bulls.includes(i) ? "found" : f.alone?.includes(i) && side ? "compare" : last?.[side] === i ? "active" : shown.some((c) => c[side] === i) ? "seen" : "idle");
      return [counter(f.t), ...range(0, e.secret.length).map((i) => mark.text("i" + i, mid(i), 50, i, { anchor: "middle", cls: "label", size: 13 })), ...row("s", "secret", 58, e.secret, look(0)), ...row("g", "guess", 196, e.guess, look(1)),
        ...(f.mark ? bulls.map((i) => mark.link("b" + i, mid(i), 98, mid(i), 194, { state: "found" })) : []), ...shown.map(([i, j]) => mark.link(`c${i}_${j}`, mid(i), 98, mid(j), 194, { state: "active" })), ...score(f, 128)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>secret = "1807", guess = "7810"  ->  "1A3B"
secret = "1123", guess = "0111"  ->  "1A1B"</pre>
        <p>U drugom primeru je jedinica na mestu 1 bik. Ostaju dve jedinice u pokušaju, a u tajnom broju samo jedna, pa je krava samo jedna.</p>`],
      ["Ključno zapažanje", `
        <p>Krave ne zavise od toga <b>gde</b> su cifre, nego samo <b>koliko</b> ih je. Kad se bikovi sklone, svaka preostala cifra pokušaja je sigurno na pogrešnom mestu. Ako je u ostatku tajnog broja a četvorki, a u ostatku pokušaja b, može da se napravi tačno manji od ta dva broja parova.</p>
        <p>Zato pretraga po mestima nije potrebna. Dovoljno je ${concept("prebrojavanje", "prebrojavanje")}.</p>`],
      ["Zašto bikovi idu prvo", `
        <p>Tajni ${code("10")}, pokušaj ${code("11")}. Jedinica na mestu 0 je bik. Kad bi se krave tražile pre bikova, jedinica sa mesta 1 bi mogla da zauzme jedinicu tajnog broja, i bik bi ostao bez svoje cifre. Po pravilima igre bik ima prednost, i odgovor je ${code("1A0B")}.</p>`],
      ["Zamke", `
        <ul><li><b>Ponovljene cifre.</b> „Postoji u tajnom broju“ nije isto što i „ima slobodan par“.</li>
        <li><b>Vodeće nule.</b> Broj sme da počne nulom i ima do 1000 cifara, pa se ne pretvara u ceo broj.</li>
        <li><b>Dvocifreni rezultat.</b> Bikova može da bude i 1000; odgovor je tekst, a ne dve cifre.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Oba teksta imaju istu dužinu, od 1 do 1000.</li><li>Sadrže samo cifre.</li></ul>`],
    ],
  };

  // ---------- 1. precrtavanje ----------
  const crossing = {
    id: "precrtavanje", tab: "1. Precrtavanje", name: "Precrtavanje", file: "crossing_out", technique: ["Brute force"], title: "Kao na papiru: nađi par i precrtaj ga", height: 190,
    time: "O(n²)", space: "O(1)",
    lead: "Prvo se precrtaju bikovi. Zatim svaka preostala cifra pokušaja traži istu cifru u tajnom broju, i kad je nađe, precrta je. n je broj cifara.",
    pro: "Tačno ono što igrač radi rukom; zna i koja cifra je čiji par", con: "Za svaku cifru se iznova pregleda tajni broj",
    why: [["Prednost", "Radi za bilo koje znakove, bez tabele, i u memoriji koja je već dobijena."], ["Mana", "Kad para nema, pregleda se ceo tajni broj, i to za svaku takvu cifru."]],
    frames(e) {
      const f = [], a = [...e.secret], b = [...e.guess], n = a.length; let bulls = 0, cows = 0, told = false;
      const snap = (o) => f.push({ a: [...a], b: [...b], bulls, cows, ...o });
      snap({ t: "oba broja", hl: ["let mut secret = secret.into_bytes();"], say: "Oba teksta postaju nizovi bajtova koji smeju da se menjaju. Precrtavanje se upisuje u njih, pa dodatna memorija nije potrebna." });
      for (const i of range(0, n)) {
        const same = a[i] === b[i], c = a[i];
        if (same) { bulls++; a[i] = "x"; b[i] = "y"; }
        snap({ i, j: i, hit: same, t: `mesto ${i}: ${same ? "bik" : "različito"}`, hl: [same ? "(*hidden, *tried) = (b'x', b'y');" : "if hidden == tried {"], say: same ? `Na mestu ${i} je sa obe strane ${code(c)}: bik.${bulls === 1 ? ` Obe cifre se precrtaju. Oznake su namerno različite, ${code("x")} i ${code("y")}, da se dve precrtane posle ne bi prepoznale kao par.` : " Precrtavaju se obe."}` : `Na mestu ${i} su ${code(a[i])} i ${code(b[i])}. Nije bik, pa obe ostaju za kasnije.` });
      }
      for (const j of range(0, n)) {
        if (b[j] === "y") continue;
        const i = a.indexOf(b[j]);
        if (i >= 0) { cows++; a[i] = "x"; }
        snap({ i: i < 0 ? null : i, j, hit: i >= 0, search: true, t: `traži se ${b[j]}`, hl: [i >= 0 ? "secret[at] = b'x';" : "secret.iter().position(|&hidden| hidden == tried)"], say: i >= 0 ? `${code(b[j])} sa mesta ${j} se traži od početka tajnog broja, i nalazi na mestu ${i}. To je krava${cows === 1 ? ", a nađena cifra se precrta da je ne bi uzeo niko drugi" : ""}.` : `${code(b[j])} sa mesta ${j}: pregledano je svih ${n} mesta, i ${e.secret.includes(b[j]) ? "svako takvo je već precrtano" : "nema je"}. Nije krava.${told ? "" : " Ovo je najskuplji slučaj, jer pretraga ide do kraja."}` });
        if (i < 0) told = true;
      }
      f.push({ a: [...a], b: [...b], ...finish(bulls, cows, ['format!("{bulls}A{cows}B")']) });
      return f;
    },
    draw(f) {
      const look = (cells, key) => (i) => (!f.done && i === f[key] ? (f.hit ? "found" : f.search ? "compare" : "active") : /[xy]/.test(cells[i]) ? "dim" : f.done ? "seen" : "idle");
      return [counter(f.t), ...row("s", "secret", 44, f.a, look(f.a, "i")), ...row("g", "guess", 104, f.b, look(f.b, "j")), ...score(f)];
    },
    article: [
      ["Ideja", `<p>Pravila igre se izvode doslovno. Precrtana cifra je potrošena, i to je sve što treba pamtiti. Pošto su tekstovi dobijeni u vlasništvo, precrtava se u njima samima, a to je ${concept("izmena-u-mestu", "izmena u mestu")}.</p>`],
      ["Zašto je tačno", `<p>Svaka cifra tajnog broja može da bude precrtana samo jednom, pa ulazi u najviše jedan par. Koje od više istih pojavljivanja se uzme nije važno: sva vrede isto, jer su bikovi već sklonjeni.</p>`],
      ["Zašto dve različite oznake", `<p>Kad bi obe strane dobile isti znak, na primer ${code("x")}, precrtana cifra pokušaja bi u drugom prolazu našla precrtanu cifru tajnog broja i prebrojala bi se kao krava. Sa ${code("x")} i ${code("y")} to ne može, a preskakanje precrtanih ne traži poseban uslov.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: za svaku cifru pokušaja do n mesta. Za dva broja od 1000 cifara bez ijedne zajedničke to je milion poređenja. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Kada je ipak dobro", `<p>U pravoj igri broj ima četiri cifre. Tada je pretraga do četiri mesta, i sva rešenja u merenju traju skoro isto; najveći deo vremena verovatno odlazi na sastavljanje odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("into_bytes")} uzima tekst i vraća njegov niz bajtova, bez kopiranja.</li>
        <li>${concept("zip", "<code>zip</code>")} nad dva ${code("iter_mut")} daje dve izmenljive pozajmice, na isto mesto u dva različita niza.</li>
        <li>${concept("position", "<code>position</code>")} staje na prvom pogotku i vraća ${code("Option")}.</li></ul>`],
    ],
  };

  // ---------- 2. dve tabele ----------
  const tables = {
    id: "dve_tabele", tab: "2. Dve tabele", name: "Dve tabele", file: "two_tables", best: true, technique: ["Counting"], title: "Prebroj promašene, pa uzmi manji broj", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "U jednom prolazu se broje bikovi, a promašene cifre se upisuju u dve tabele od po deset brojača. Krava je za svaku cifru onoliko koliko je ima na strani gde je ređa.",
    pro: "Jedan prolaz, bez pretrage; pravilo za krave stoji u jednom redu", con: "Dve tabele i još jedan kratak prolaz kroz deset cifara",
    why: [["Zašto je izabrano", "Linearno, u merenju najbrže na dugim brojevima sa mnogo promašaja, a najlakše se proverava."], ["Zamka", "U tabele idu samo promašene cifre. Kad uđu i bikovi, na kraju moraju da se oduzmu od zbira."]],
    frames(e) {
      const f = [], A = Array(10).fill(0), B = Array(10).fill(0), n = e.secret.length; let bulls = 0, cows = 0, told = false;
      const snap = (o) => f.push({ A: [...A], B: [...B], bulls, cows, ...o });
      snap({ t: "tabele su prazne", hl: ["let (mut hidden, mut tried) = ([0_u32; 10], [0_u32; 10]);"], say: `Dve tabele, po jedan brojač za svaku cifru: ${code("hidden")} za tajni broj, a ${code("tried")} za pokušaj. Cifra je sama mesto u tabeli, pa heš nije potreban.` });
      for (const i of range(0, n)) {
        const a = e.secret[i], b = e.guess[i];
        if (a === b) { bulls++; snap({ at: i, t: `mesto ${i}: bik`, hl: ["bulls += 1;"], say: `Obe cifre su ${code(a)}: bik.${bulls === 1 ? " U tabele se ne upisuje ništa, jer su obe potrošene." : ""}` }); continue; }
        A[a]++; B[b]++;
        snap({ at: i, da: a, db: b, t: `mesto ${i}: promašaj`, hl: ["hidden[usize::from(a - b'0')] += 1;", "tried[usize::from(b - b'0')] += 1;"], say: told ? `${code(a)} ide u ${code("hidden")}, a ${code(b)} u ${code("tried")}.` : `${code(a)} i ${code(b)} su različite. Obe se upisuju, svaka u svoju tabelu. Gde su stajale više nije važno, samo koliko ih ima.` });
        told = true;
      }
      const shown = Array(10).fill(null);
      for (const d of DIGITS) {
        const least = Math.min(A[d], B[d]);
        shown[d] = least; cows += least;
        if (A[d] || B[d]) snap({ M: [...shown], d, t: `cifra ${d}: manji od ${A[d]} i ${B[d]}`, hl: ["let pairs = hidden.iter().zip(&tried).map(|(a, b)| a.min(b));"], say: least ? `Cifre ${code(d)} ima ${A[d]} u ostatku tajnog broja i ${B[d]} u ostatku pokušaja. Parova može da bude ${least}${A[d] === B[d] ? "" : ", a višak ostaje bez para"}.` : `Cifra ${code(d)} je ostala samo ${A[d] ? "u tajnom broju" : "u pokušaju"}, pa nema sa kim da se upari.` });
      }
      f.push({ A, B, M: shown, ...finish(bulls, cows, ["let cows: u32 = pairs.sum();"]) });
      return f;
    },
    draw(f, e) {
      const look = place(f, e), hot = (key) => (d) => (f.d === d ? "compare" : f[key] === d ? "active" : "idle");
      return [counter(f.t), ...row("s", "secret", 40, e.secret, look), ...row("g", "guess", 86, e.guess, look), ...score(f, 64), ...heads(154), ...table("A", "hidden", 164, f.A, hot("da")), ...table("B", "tried", 206, f.B, hot("db")),
        ...table("M", "manji", 256, f.M ?? [], (d) => (f.M?.[d] == null ? "ghost" : f.M[d] ? "found" : f.d === d ? "active" : "idle"))];
    },
    article: [
      ["Ideja", `<p>Kad su bikovi izdvojeni, raspored cifara prestaje da bude važan. Od svake strane ostaje samo ${concept("histogram", "spisak koliko čega ima")}, a parovi se računaju za svaku cifru posebno.</p>`],
      ["Zašto manji broj", `<p>Neka je u ostatku tajnog broja a četvorki, a u ostatku pokušaja b. Svaki par troši po jednu sa obe strane, pa parova ne može biti više od manjeg broja. I može ih biti baš toliko, jer se bilo koje dve četvorke smeju upariti: nijedne dve nisu na istom mestu, inače bi bile bik.</p>
        <p>Različite cifre ne smetaju jedna drugoj, pa se rezultati samo saberu.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz kroz cifre i jedan kroz deset brojača. Za 1000 cifara je to 1000 koraka umesto do milion. <b>Memorija, O(1)</b>: 20 brojača po četiri bajta, dakle 80 bajtova na stack-u, bez obzira na dužinu.</p>`],
      ["Može i bez grananja", `<p>Umesto da se bikovi preskoče, mogu da se broje sve cifre, pa da se od zbira manjih brojeva oduzmu bikovi. Rezultat je isti, jer bik doda po jedan na obe strane iste cifre. Petlja tada nema ${code("if")}, i to može da pomogne kad procesor ne može da pogodi hoće li biti bika. Kad je većina cifara tačna, preskakanje štedi više. Obe varijante su merene, i brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("a - b'0'")} od bajta cifre pravi broj od 0 do 9, a ${code("usize::from")} ga širi u indeks.</li>
        <li>${concept("zip", "<code>zip</code>")} spaja dve tabele cifru po cifru, a ${concept("sum-i-product", "<code>sum</code>")} sabere manje brojeve. Tip zbira mora da se napiše, jer ga ${code("sum")} ne pogađa.</li>
        <li>${concept("format", "<code>format!</code>")} prima imena promenljivih u samom tekstu: ${code('"{bulls}A{cows}B"')}.</li></ul>`],
    ],
  };

  // ---------- 3. jedna tabela ----------
  const balance = {
    id: "saldo", tab: "3. Jedna tabela", name: "Jedna tabela sa znakom", file: "balance", technique: ["Counting"], title: "Ko koga čeka", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Jedan brojač po cifri. Tajni broj ga povećava, pokušaj ga smanjuje. Ko zatekne suprotan znak, našao je par koji ga je čekao: to je krava.",
    pro: "Jedan prolaz i jedna tabela; krave su tačne u svakom času, pa radi i nad tokom", con: "Dva uslova po cifri, i pravilo koje mora da se objasni",
    why: [["Prednost", "Odgovor postoji posle svake cifre, bez završnog prolaza."], ["Mana", "Redosled „proveri, pa izmeni“ je bitan, i lako se obrne."]],
    frames(e) {
      const f = [], S = Array(10).fill(0), n = e.secret.length; let bulls = 0, cows = 0, saidA = false, saidB = false;
      const snap = (o) => f.push({ S: [...S], bulls, cows, ...o });
      snap({ t: "niko ne čeka", hl: ["let mut waiting = [0_i32; 10];"], say: "Jedna tabela, i brojači smeju ispod nule. Iznad nule znači da cifre tajnog broja čekaju par, a ispod nule da čekaju cifre pokušaja. Oboje u isto vreme ne može: čim se sretnu, upare se." });
      for (const i of range(0, n)) {
        const a = e.secret[i], b = e.guess[i];
        if (a === b) { bulls++; snap({ at: i, t: `mesto ${i}: bik`, hl: ["bulls += 1;"], say: `Obe cifre su ${code(a)}: bik. Tabela se ne menja.` }); continue; }
        const before = S[a]; cows += before < 0 ? 1 : 0; S[a]++;
        snap({ at: i, d: a, pair: before < 0, t: `mesto ${i}: tajni broj donosi ${a}`, hl: [before < 0 ? "cows += u32::from(*hidden < 0);" : "*hidden += 1;"], say: before < 0 ? `Tajni broj donosi ${code(a)}, a brojač je bio ${String(before).replace("-", "−")}: pokušaj je tu cifru već imao i ona čeka. Par je nađen, to je krava.` : `Tajni broj donosi ${code(a)}. Niko iz pokušaja je ne čeka, pa ona čeka njih: brojač je sada ${S[a]}.${saidA ? "" : " Prvo se gleda staro stanje, pa se tek onda menja."}` });
        saidA = true;
        const old = S[b]; cows += old > 0 ? 1 : 0; S[b]--;
        snap({ at: i, d: b, pair: old > 0, t: `mesto ${i}: pokušaj donosi ${b}`, hl: [old > 0 ? "cows += u32::from(*tried > 0);" : "*tried -= 1;"], say: old > 0 ? `Pokušaj donosi ${code(b)}, a brojač je bio ${old}: tajni broj je tu cifru već imao. Krava.` : `Pokušaj donosi ${code(b)}. Niko je ne čeka, pa brojač ide na ${String(S[b]).replace("-", "−")}.${saidB ? "" : " Ako se ta cifra kasnije pojavi u tajnom broju, naći će je ovde."}` });
        saidB = true;
      }
      const left = S.some(Boolean);
      f.push({ S, ...finish(bulls, cows, ['format!("{bulls}A{cows}B")'], left ? " Brojači koji nisu nula su cifre koje nikad nisu dobile par." : " Svi brojači su nula: svaka cifra je našla par.") });
      return f;
    },
    draw(f, e) {
      const look = place(f, e);
      return [counter(f.t), ...row("s", "secret", 40, e.secret, look), ...row("g", "guess", 86, e.guess, look), ...score(f, 64), ...heads(158), ...table("S", "waiting", 168, f.S, (d) => (f.d === d ? (f.pair ? "found" : "active") : f.done && f.S[d] ? "compare" : "idle"))];
    },
    article: [
      ["Ideja", `<p>Dve tabele se na kraju samo porede, pa može da se čuva njihova <b>razlika</b>. Znak razlike kaže koja strana ima višak, a krava nastane baš u času kad cifra naiđe na višak suprotne strane.</p>`],
      ["Zašto je tačno", `<p>Posle svakog mesta važi: brojač cifre je broj neuparenih iz tajnog broja, minus broj neuparenih iz pokušaja, i bar jedan od ta dva je nula. Nova cifra ili zatekne višak suprotne strane, pa nastane par i višak se smanji, ili takvog viška nema, pa se njena strana poveća. Na kraju je broj parova isti manji broj kao u prethodnom rešenju.</p>`],
      ["Proveri, pa izmeni", `<p>Uslov mora da vidi <b>staro</b> stanje. Kad bi se brojač prvo povećao sa −1 na 0, uslov „manje od nule“ ne bi važio i krava bi se izgubila. Može i obrnuto, sa uslovom ${code("<= 0")} posle povećanja, ali onda oba uslova moraju da se promene zajedno.</p>`],
      ["Kada vredi više", `<p>Kad podaci stižu u parovima i pitanje može da stigne u svakom času. Dve tabele tada traže nov prolaz kroz deset brojača za svako pitanje, a ovde je odgovor već spreman. Za azbuku od nekoliko hiljada mogućih vrednosti ta razlika postaje bitna.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, <b>memorija, O(1)</b>: deset brojača. Po promašenom mestu ima dva čitanja, dva poređenja i dva upisa, a drugi upis često pogađa polje koje je upravo menjano. Verovatno zato manje prolaza ovde ne znači i manje vremena.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("let hidden = &mut waiting[…]")} je pozajmica na jedan brojač. Prva prestaje da važi pre nego što nastane druga, pa ih prevodilac dozvoljava i kad obe pokazuju na isto polje.</li>
        <li>${code("u32::from(uslov)")} pretvara da ili ne u 1 ili 0, bez grananja u kodu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 299, title: "Bulls and Cows", difficulty: "Srednje", url: "https://leetcode.com/problems/bulls-and-cows/",
    meta: {
      date: "2026-12-25",
      card: "grupisanje",
      summary: "Izbroj cifre pokušaja na pravom mestu, i one koje postoje, ali na pogrešnom.",
      topics: ["Hash table", "Strings"],
      techniques: ["Brute force", "Counting"],
      structures: ["Array", "String"],
      rust: ["format!", "position", "sum and product", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "secret", size: 10 }, { id: "g", label: "guess", size: 10 }],
      presets: [
        { label: "Jedinica viška", values: { s: "11233", g: "01113" } },
        { label: "LeetCode 1", values: { s: "1807", g: "7810" } },
        { label: "LeetCode 2", values: { s: "1123", g: "0111" } },
        { label: "Bik ima prednost", values: { s: "10", g: "11" } },
        { label: "Same krave", values: { s: "1122", g: "2211" } },
        { label: "Sve tačno", values: { s: "0042", g: "0042" } },
        { label: "Ništa zajedničko", values: { s: "12345", g: "67890" } },
      ],
      parse(q) {
        const s = q.s.trim(), g = q.g.trim();
        for (const [name, v] of [["secret", s], ["guess", g]]) {
          if (!/^\d+$/.test(v)) throw new Error(`${name}: bar jedna cifra, i samo cifre.`);
          if (v.length > MAX_N) throw new Error(`${name}: za prikaz najviše ${MAX_N} cifara.`);
        }
        if (s.length !== g.length) throw new Error("secret i guess moraju da imaju jednako cifara.");
        return { secret: [...s], guess: [...g] };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), k = 1 + Math.floor(rnd() * 10), shift = Math.floor(rnd() * 10), digit = () => String((Math.floor(rnd() * k) + shift) % 10);
        return { secret: range(0, n).map(digit), guess: range(0, n).map(digit) };
      },
      /** Zajedničke cifre se skidaju sa teksta jedna po jedna; krave su ono što ostane kad se oduzmu bikovi. */
      valid({ secret, guess }, ans) {
        let left = secret.join(""), common = 0;
        for (const c of guess) if (left.includes(c)) { left = left.replace(c, ""); common++; }
        const bulls = secret.filter((c, i) => c === guess[i]).length;
        return ans === `${bulls}A${common - bulls}B`;
      },
    },
    scenes: [task, crossing, tables, balance],
    compare: {
      nLabel: "broj cifara",
      layouts: [["random", "slučajne cifre"], ["close", "skoro tačno"], ["apart", "ništa zajedničko"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Skoro tačno“: pokušaj promaši otprilike svaku desetu cifru. „Ništa zajedničko“: tajni broj ima samo cifre od 0 do 4, a pokušaj od 5 do 9. U merenje ulaze i sastavljanje odgovora i oslobađanje dva teksta.",
      verdictTitle: "Izabrano: dve tabele",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => `${num(Math.round(v / 100) / 10)} µs`, ns = (v) => `${num(Math.round(v))} ns`;
        const r = at("random", 1000), c = at("close", 1000), a = at("apart", 1000), s = at("random", 4), kinds = { random: "slučajne cifre", close: "skoro tačno", apart: "ništa zajedničko" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].filter((q) => q.two_tables > Math.min(q.crossing_out, q.balance) * 1.03).map((q) => `${kinds[l]}, n = ${num(q.n)}: ${ns(q.two_tables)} prema ${ns(Math.min(q.crossing_out, q.balance))}`));
        return `<p>Linearno, sa dvadeset brojača na stack-u. Za 1000 slučajnih cifara traje ${us(r.two_tables)}.</p>
        <ul><li><b>Zašto ne precrtavanje:</b> isti ulaz ${us(r.crossing_out)}, a kad nema nijedne zajedničke cifre ${us(a.crossing_out)}, ${x(a.crossing_out, a.two_tables)} puta duže. To je razlika između O(n) i O(n²).</li>
        <li><b>Zašto ne jedna tabela:</b> ista složenost, a ${us(r.balance)} na slučajnim ciframa, ${x(r.balance, r.two_tables)} puta duže. Pored toga, pravilo „manji od dva broja“ se lakše proverava od praćenja znaka.</li>
        <li><b>Za četiri cifre,</b> kao u pravoj igri, svejedno je: ${ns(s.crossing_out)}, ${ns(s.two_tables)} i ${ns(s.balance)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde za više od 3 %."}</li>
        <li><b>Varijanta bez grananja</b> (broji sve, pa oduzmi bikove): ${us(r.count_all)} na slučajnim ciframa, ${us(c.count_all)} kad je skoro sve tačno, prema ${us(r.two_tables)} i ${us(c.two_tables)} za izabrano.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>kada zna broj krava</th></tr></thead><tbody>
          <tr><td>precrtavanje</td><td>koja je cifra potrošena</td><td>posle pretrage za svaku cifru</td></tr>
          <tr><td>dve tabele</td><td>koliko je čega ostalo, sa obe strane</td><td>na kraju, iz deset manjih brojeva</td></tr>
          <tr><td>jedna tabela</td><td>razliku te dve tabele</td><td>posle svakog mesta</td></tr></tbody></table>`],
        ["Od mesta do broja", `
          <p>Precrtavanje čuva više nego što zadatak traži: zna tačno koja cifra je sa kojom u paru. Odgovor to ne pominje. Čim se vidi da se traži samo broj parova, mesta mogu da se zaborave, a sa njima nestaje i pretraga. To je čest put od O(n²) do O(n): pitaj koji deo zapamćenog odgovor zaista koristi.</p>`],
        ["Ista računica u drugim programima", `
          <p>Zbir manjih brojeva je veličina preseka dva spiska <b>sa ponavljanjem</b>. Tako se računa koliko se poručena i isporučena roba poklapaju, ili koliko reči dele dva teksta. Obični skupovi tu greše na isti način kao pitanje „da li ta cifra postoji“: tri poručena komada i jedan isporučen bi izgledali kao potpuno poklapanje.</p>
          <p>Kad mogućih vrednosti nije deset nego neograničeno mnogo, umesto tabele ide ${concept("hashmap", "<code>HashMap</code>")}, a račun ostaje isti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uredi pa spoji.</b> Oba broja se urede, a zajedničke cifre se nađu dvama pokazivačima. O(n log n), i u merenju znatno sporije od brojanja; vredelo bi kad bi vrednosti mogle samo da se porede.</li>
          <li><b>Za svaku cifru po jedan prolaz.</b> Deset puta se prebroji ista cifra u oba teksta. I dalje linearno, ali sa dvadeset prolaza umesto jednog.</li>
          <li><b>Heš mapa brojača.</b> Isto što i dve tabele, sa hešom tamo gde je cifra već mesto u nizu.</li></ul>`],
      ],
    },
  });
})();
