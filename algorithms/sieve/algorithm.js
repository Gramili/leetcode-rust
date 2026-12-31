// Eratostenovo sito: probno deljenje, bajt po broju, neparni u bitovima, segmenti. Motor je u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEIGHT = 340, MAX = 50;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P204 = (scene, text) => `<a href="../../problems/leetcode_0204_count_primes/index.html#${scene}">${text}</a>`;

  const range = (from, to, step = 1) => { const out = []; for (let i = from; i <= to; i += step) out.push(i); return out; };
  const prime = (m) => m > 1 && range(2, m - 1).every((d) => m % d);
  const primesTo = (n) => range(2, n).filter(prime);
  const list = (a, most = 9) => (a.length > most ? `${a.slice(0, most - 2).join(", ")}, …, ${a.at(-1)}` : a.join(", "));

  // ---------- tabela: red je prost broj, kolona je broj koji se ispituje ----------
  const TX = 62, TW = (W - TX - 6) / (MAX - 1), HY = 46, RY = 58, RP = 34, RH = 28;
  const colX = (m) => TX + (m - 2) * TW;
  /** Zaglavlje sa brojevima; `look(m)` daje stanje. */
  const header = (n, look = () => undefined) => range(2, n).map((m) => mark.text("m" + m, colX(m) + (TW - 1) / 2, HY, String(m), { anchor: "middle", size: 12, cls: "label", state: look(m) }));
  /** Polja jednog reda; `look(m)` vraća stanje, a prazno znači da se polje ne crta. */
  const line = (key, r, n, name, look) => [label("n" + key, 8, RY + r * RP + 19, name), ...range(2, n).flatMap((m) => {
    const state = look(m);
    return state ? [mark.cell(`${key}_${m}`, colX(m), RY + r * RP, TW - 1.5, RH, "", { state })] : [];
  })];

  /** Za n ispod 2 nema šta da se crta osim samog odgovora; tri kadra, sa redovima svakog rešenja. */
  const tinyFrames = (n, says, hls = []) => ["idle", "compare", "found"].map((state, i) => ({ tiny: state, say: says[i], hl: hls[i], ...(i === 2 ? { answer: "0" } : {}) }));
  const drawTiny = (f, n) => [mark.cell("tiny", W / 2 - 60, 110, 120, 60, `n = ${n}`, { size: 20, state: f.tiny }), ...(f.answer ? [strong("ta", W / 2, 220, "prostih: 0", { anchor: "middle", size: 18 })] : [])];
  const TINY = "Najmanji prost broj je 2, a on je već iznad granice. Odgovor je 0.";

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isto pitanje, po kolonama ili po redovima", height: HEIGHT,
    lead: "Dat je broj <code>n</code>. Koliko ima prostih brojeva do <code>n</code>, <b>uključujući i njega</b>?",
    article: [
      ["Zadatak svojim rečima", `
        <p>Prost broj ima tačno dva delioca, 1 i sebe. Traže se svi do granice, a ne da li je jedan određen broj prost. To „svi“ menja sve: ono što se sazna o jednom broju važi i za mnoge druge.</p>
        <pre>count(50)  →  15     (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47)
count(49)  →  15     (49 = 7 · 7 nije prost)
count(1)   →  0</pre>`],
      ["Ključno zapažanje", `
        <p>Nacrtaj tabelu: redovi su prosti brojevi do korena iz <code>n</code>, kolone su brojevi koje ispitujemo. Pitanje u svakom polju je isto: deli li red kolonu? Odgovor cele tabele je takođe isti, kojim god redom da se čita.</p>
        <ul><li><b>Po kolonama</b> („ko deli 47?“) mora da se pročita svako polje, i na većini piše <b>ne</b>. Prost broj je najskuplji, jer se do kraja kolone ne nađe ništa.</li>
        <li><b>Po redovima</b> („koga deli 7?“) polja sa odgovorom „da“ su na <b>jednakom razmaku</b>. Do sledećeg se stiže sabiranjem, a polja između se ne gledaju.</li></ul>
        <p>Sito je dakle ista tabela pročitana drugim smerom. Za <code>n</code> od milion po kolonama treba 13.927.402 deljenja, a po redovima 2.122.048 upisa, i to bez ijednog deljenja. Obe brojke su prebrojane u testu.</p>`],
      ["Zašto samo redovi do korena", `
        <p>Ako je <code>m = a · b</code>, manji od dva činioca nije veći od korena iz <code>m</code>. Zato svaki složen broj ima „da“ već u nekom redu do √n. Za 50 su to 2, 3, 5 i 7, jer je 8 · 8 = 64 već preko. Zašto je tako, sa parovima delilaca, piše na stranici ${concept("probno-deljenje", "Probno deljenje")}.</p>`],
      ["Šta ova stranica dodaje", `
        <p>Osnovno sito, korak po korak nad mrežom brojeva, je u zadatku ${P204("sito", "Count Primes")}, a dokaz da ne propušta ništa na stranici ${concept("sito", "Sito")}. Ovde se granica pomera do <b>milijarde</b>. Tada broj upisa više ne odlučuje sam, nego i gde u memoriji oni padaju.</p>`],
    ],
    frames({ n }) {
      if (n < 2) return tinyFrames(n, [`Granica je ${n}. Kolone tabele bi krenule od broja 2.`, "Ni 0 ni 1 nisu prosti: prost broj mora da ima tačno dva različita delioca.", TINY]);
      const ps = primesTo(Math.floor(Math.sqrt(n))), found = primesTo(n), f = [];
      f.push({ say: ps.length ? `Kolone su brojevi od 2 do ${n}, a redovi prosti brojevi do korena, ${list(ps)}. U svakom polju je isto pitanje: <b>deli li red kolonu?</b>` : `Kolone su brojevi od 2 do ${n}. Koren iz ${n} je manji od 2, pa nema nijednog delioca koji bi vredelo probati.` });
      if (ps.length) {
        const reads = range(2, n).flatMap((m) => { const c = []; for (const p of ps) { if (p * p > m) break; c.push([p, m, m % p === 0]); if (m % p === 0) break; } return c; });
        const yes = reads.filter((r) => r[2]).length, last = found.filter((m) => m >= ps.at(-1) ** 2).at(-1) ?? found.at(-1), own = reads.filter((r) => r[1] === last).length;
        f.push({ reads, info: `polja: ${reads.length}`, say: `Prvi smer je <b>po kolonama</b>: za svaki broj redom probamo delioce dok se neki ne nađe. To je ${count(reads.length, "deljenje", "deljenja", "deljenja")}, a samo ${yes} ${plural(yes, "daje", "daju", "daje")} odgovor „da“.` });
        if (own) f.push({ reads, hot: last, say: `Najviše plaćaju baš prosti. Za ${last} se ${own === 1 ? "proba jedini delilac" : `probaju ${count(own, "delilac", "delioca", "delilaca")}`} i nijedan ne uspe: <b>sve uzalud</b>. A baš njih tražimo.` });
        f.push({ rows: true, say: `Drugi smer je <b>po redovima</b>: koga sve deli 2? Tu nema šta da se proba. Polja „da“ su na jednakom razmaku, i do sledećeg se stiže sabiranjem.` });
        const writes = ps.reduce((s, p) => s + range(p * p, n, p).length, 0);
        f.push({ rows: true, square: true, info: `polja: ${writes}`, say: `Red može da počne od <code>p · p</code>: manji umnošci već imaju „da“ u nekom višem redu. Ostaje ${count(writes, "polje", "polja", "polja")} umesto ${reads.length}, i <b>nijedno deljenje</b>.` });
      } else f.push({ free: true, say: `Zato su ${n === 2 ? "svi preostali brojevi prosti: samo 2" : "i 2 i 3 prosti"}, bez ikakve provere.` });
      f.push({ rows: !!ps.length, square: true, done: true, answer: String(found.length), say: `Kolone bez ijednog „da“ su prosti brojevi: ${found.join(", ")}. Ima ih <b>${found.length}</b>. Oba smera daju isto, ali drugi gleda samo polja koja nešto znače.` });
      return f;
    },
    draw(f, { n }) {
      if (f.tiny) return drawTiny(f, n);
      const ps = primesTo(Math.floor(Math.sqrt(n))), m = [strong("t", 8, 20, f.done ? `prostih: ${f.answer}` : f.reads ? "po kolonama: probaj svakog delioca" : f.rows ? "po redovima: skači od umnoška do umnoška" : "deli li red kolonu?")];
      if (f.info) m.push(label("i", W - 8, 20, f.info, { anchor: "end" }));
      m.push(...header(n, (c) => (f.done ? (prime(c) ? undefined : "dim") : f.hot ? (c === f.hot ? undefined : "dim") : undefined)));
      ps.forEach((p, r) => m.push(...line("r" + p, r, n, `deli ${p}`, (c) => {
        if (f.reads) { const x = f.reads.find((q) => q[0] === p && q[1] === c); return !x ? "ghost" : f.hot && c !== f.hot ? "dim" : x[2] ? "found" : "compare"; }
        if (f.rows) return c % p === 0 && c > p ? (f.square && c < p * p ? "ghost" : f.done ? "seen" : "found") : null;
        return "idle";
      })));
      if (f.done || f.free) m.push(...line("ok", ps.length + 0.4, n, "prost", (c) => (prime(c) ? (f.free ? "active" : "found") : null)));
      if (f.reads) m.push(label("lg", 8, 250, "zeleno: deli, narandžasto: probano uzalud, isprekidano: nije ni pogledano"));
      return m;
    },
  };

  // ---------- 1. probno deljenje ----------
  const trial = {
    id: "deljenje", tab: "1. Probno deljenje", name: "Probno deljenje", file: "trial_division", title: "Kolona po kolona: svaki broj ispočetka", height: HEIGHT,
    time: "O(n√n / log² n)", space: "O(√n / log n)",
    lead: "Svaki broj se deli prostim brojevima do svog korena. Prvi koji ga deli prekida pretragu, a ako takvog nema, broj je prost.",
    pro: "Ne treba niz dužine n, i radi za svaki broj posebno, pa može da počne bilo gde", con: "Svaki prost broj prođe kroz sve delioce uzalud, a deljenje je skupa instrukcija",
    article: [
      ["Ideja", `
        <p>Ovo nije najgora moguća verzija. Delioci su samo <b>prosti</b> brojevi, jer broj koji deli 6 deli i 2, i ide se samo do korena. Oba skraćenja su na slici: isprekidana polja nisu ni pogledana. Petlja sama sebi pravi spisak delilaca, pošto se do svakog broja stigne tek kad su svi manji već ispitani.</p>`],
      ["Kuda odlazi vreme", `
        <p>Polovina brojeva je parna i otpadne posle jednog deljenja. Skupi su oni drugi, a najskuplji prosti. Oko milion prost broj prođe kroz svih 168 prostih do 1.000, a tih brojeva je 78.498. Od 13,9 miliona deljenja do milion, samo jedno po složenom broju je uspešno, dakle 921.501.</p>`],
      ["Složenost", `
        <p>Prostih do n ima oko <code>n / ln n</code>, i svaki košta oko <code>√n / ln √n</code> deljenja. Otuda <b>O(n√n / log² n)</b>. Deset puta veća granica traži oko dvadeset puta više vremena, i to se u merenju vidi.</p>
        <p>Memorija su samo prosti do korena: za milijardu ih je 3.401. To je jedina prednost, i zadržaće je i poslednje rešenje.</p>`],
      ["Zamke", `
        <ul><li><b><code>p * p &gt; m</code>, a ne <code>&gt;=</code>.</b> Kod kvadrata prostog broja, 25 ili 49, jedini delilac je baš koren. Ko stane korak ranije, proglasi ih prostim.</li>
        <li><b>Kvadrat ume da izađe iz tipa.</b> Sa <code>u32</code> i brojevima blizu 4 milijarde, 65.537 · 65.537 više ne staje. Ovde je <code>usize</code>, sa 64 bita. Ko mora da ostane u užem tipu, piše <code>p &lt;= m / p</code>.</li></ul>`],
      ["Kada baš ovo", `
        <p>Za jedan broj ili nekoliko njih. Da li je 1.000.000.007 prost, kaže najviše 3.401 deljenje, a sito bi za to pregledalo milijardu brojeva.</p>`],
    ],
    frames({ n }) {
      if (n < 2) return tinyFrames(n, [`Granica je ${n}.`, "Petlja ide od 2 do n, a takvih brojeva nema.", TINY], [["let root = n.isqrt();"], ["for m in 2..=n {"], ["let mut count = 0;"]]);
      const root = Math.floor(Math.sqrt(n)), ps = primesTo(root), f = [], reads = [];
      let primes = 0;
      const snap = (o) => f.push({ reads: [...reads], primes, ...o });
      const run = (from, to) => { for (const m of range(from, to)) { for (const p of ps) { if (p * p > m) break; reads.push([p, m, m % p === 0]); if (m % p === 0) break; } if (prime(m)) primes++; } };
      snap({ upto: 1, hl: ["let root = n.isqrt();"], say: `Koren iz ${n} je ${root}${root ** 2 === n ? "" : " i nešto"}. ${ps.length ? `Kao delioci će trebati samo prosti brojevi do njega: ${ps.join(", ")}.` : "Nema nijednog prostog broja do njega, pa delilaca neće ni biti."}` });
      const first = Math.min(3, n);
      run(2, first);
      snap({ upto: first, hot: [2, first], hl: ["count += 1;"], say: `${first === 2 ? "Broj 2 nema" : "Brojevi 2 i 3 nemaju"} šta da ${first === 2 ? "proba" : "probaju"}: već je 2 · 2 = 4 veće. ${first === 2 ? "Prost je" : "Prosti su"} bez ijednog deljenja.` });
      ps.forEach((p, i) => {
        const end = Math.min(n, (ps[i + 1] ?? 99) ** 2 - 1);
        run(p * p, p * p);
        snap({ upto: p * p, hot: [p * p, p * p], hl: ["if m % p == 0 {", "prime = false;"], say: i === 0 ? `Broj 4 je prvi sa deliocem: 2 ga deli, i pretraga se prekida.` : `${p * p} = ${p} · ${p}. Delioci manji od ${p} ne pomažu, i tek <b>poslednji dozvoljen</b> ga otkriva. Zato poređenje sa korenom mora da ga uključi.` });
        if (end > p * p) {
          run(p * p + 1, end);
          const mine = range(p * p + 1, end), lost = mine.filter(prime);
          snap({ upto: end, hot: [p * p + 1, end], hl: ["if p * p > m {", "if m % p == 0 {"], say: end === p * p + 1 ? `Ostao je još ${end}. Paran je, pa otpada već na prvom deliocu.` : `Od ${p * p + 1} do ${end} ${i ? `delioci su ${ps.slice(0, i + 1).join(", ")}` : "jedini delilac je 2"}. ${lost.length ? `${lost.length === 1 ? `Prost je ${lost[0]}, i` : `Prosti su ${list(lost)}, i svaki`} je prošao ${i ? (i === 1 ? "oba deljenja" : `sva ${i + 1} deljenja`) : "to jedno deljenje"} uzalud.` : "Ovde nema nijednog prostog broja."}` });
        }
      });
      const bad = reads.filter((r) => !r[2]).length;
      snap({ upto: n, done: true, answer: String(primes), hl: ["for m in 2..=n {"], say: `Prostih je <b>${primes}</b>. ${reads.length ? `Od ${count(reads.length, "deljenja", "deljenja", "deljenja")} uzaludnih je ${bad}. Sledeće rešenje ne pravi nijedno.` : "Granica je tako mala da nije trebalo ni jedno deljenje."}` });
      return f;
    },
    draw(f, { n }) {
      if (f.tiny) return drawTiny(f, n);
      const ps = primesTo(Math.floor(Math.sqrt(n))), hot = (c) => f.hot && c >= f.hot[0] && c <= f.hot[1];
      const m = [strong("t", 8, 20, `deljenja: ${f.reads.length}, uzaludnih: ${f.reads.filter((r) => !r[2]).length}`), label("c", W - 8, 20, `prostih: ${f.primes}${f.done ? ", gotovo" : ""}`, { anchor: "end" }), ...header(n, (c) => (c > f.upto || (f.done && !prime(c)) ? "dim" : undefined))];
      ps.forEach((p, r) => m.push(...line("r" + p, r, n, `deli ${p}`, (c) => { const x = f.reads.find((q) => q[0] === p && q[1] === c); return x ? (f.done || !hot(c) ? (x[2] ? "seen" : "dim") : x[2] ? "found" : "compare") : "ghost"; })));
      m.push(...line("ok", ps.length + 0.4, n, "prost", (c) => (c <= f.upto && prime(c) ? (hot(c) || f.done ? "found" : "seen") : null)));
      return m;
    },
  };

  // ---------- 2. bajt po broju ----------
  const table = {
    id: "bajtovi", tab: "2. Bajt po broju", name: "Sito, bajt po broju", file: "full_table", title: "Red po red: svaki prost broj skače po nizu", height: HEIGHT,
    time: "O(n log log n)", space: "O(n)",
    lead: "Niz pamti da li je broj precrtan. Svaki neprecrtan broj je prost, i precrtava svoje umnoške počev od sopstvenog kvadrata.",
    pro: "Najkraći kod sita, mesto u nizu je sam broj; u istom prolazu mogu da se upisuju i drugi podaci", con: "Jedan bajt po broju: milijarda brojeva traži gigabajt, a skokovi po tolikom nizu stalno promašuju keš",
    article: [
      ["Ideja", `
        <p>Čita se ista tabela kao malopre, ali red po red. Rezultat svih redova stane u <b>jedan</b> niz, jer je važno samo da li je broj bar jednom precrtan, a ne i ko ga je precrtao. Taj niz je donji red na slici.</p>`],
      ["Odakle se zna da je p prost", `
        <p>Petlja ne proverava deljivost. Ako <code>p</code> do svog trenutka nije precrtan, nijedan manji prost ga ne deli, dakle prost je. Niz je u isto vreme i rezultat i spisak delilaca koji tek treba da se upotrebe.</p>`],
      ["Šta zaista štedi: koren ili kvadrat", `
        <p>Dve granice liče, a ne vrede isto:</p>
        <ul><li><b>Spoljna petlja staje na √n.</b> Bez toga bi se za svaki prost do n bar pogledalo ima li umnožaka. Za milion to je 78.498 prostih umesto 168.</li>
        <li><b>Unutrašnja kreće od p².</b> To štedi mnogo manje nego što se obično misli: do milion je 2.122.048 upisa umesto 2.197.839, dakle svega 3,5 %. Najviše upisa prave mali prosti brojevi, a baš njima je kvadrat blizu početka.</li></ul>
        <p>Kvadrat ipak vredi pisati, jer je besplatan. A bez njega bi sledeća dva rešenja za svaki segment morala posebno da traže prvi umnožak.</p>`],
      ["Složenost", `
        <p>Prost <code>p</code> pravi oko <code>n / p</code> upisa, a zbir <code>1/p</code> raste neverovatno sporo. Zato je vreme <b>O(n log log n)</b>, praktično linearno. Kako taj zbir raste, vidi se u tabu „Dublje“.</p>
        <p>Memorija je <b>O(n)</b>, i ona je ovde pravi problem. Za milijardu treba ceo gigabajt, a već na sto miliona vreme po broju naglo poraste: niz više ne staje ni u jedan nivo keša, pa se na mnoge upise čeka glavna memorija.</p>`],
      ["Zamke", `
        <ul><li><b>Dužina n + 1.</b> Granica je uključena, pa mora da postoji i mesto <code>n</code>. Sa dužinom <code>n</code> program stane na poslednjem broju, ili ga tiho preskoči.</li>
        <li><b><code>p * p &lt;= n</code>, sa jednakošću.</b> Za <code>n = 49</code> bi stroga nejednakost ostavila 49 neprecrtan. Isprobaj primer „Granica je kvadrat“.</li>
        <li><b>Mesta 0 i 1.</b> Niko ih ne precrta, a prosti nisu. Brojanje zato kreće od 2.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>vec![false; n + 1]</code> traži od sistema memoriju koja je već nula, pa za velike nizove početak ne košta skoro ništa; plaća se tek pri prvom upisu u svaku stranicu. Petlja je napisana sa <code>while</code>, da se vide granice. Isto se može i kroz ${concept("step-by", "step_by")}.</p>`],
    ],
    frames({ n }) {
      if (n < 2) return tinyFrames(n, [`Granica je ${n}.`, "Provera je na početku. Za granicu 0 niz bi imao samo jedno mesto, pa bi <code>crossed[2..]</code> prekinulo program.", TINY], [["if n < 2 {"], ["if n < 2 {"], ["return 0;"]]);
      const f = [], gone = new Set();
      let writes = 0, told = false;
      const snap = (o) => f.push({ gone: [...gone], writes, ...o });
      snap({ hl: ["let mut crossed = vec![false; n + 1];"], say: `Donji red je niz <code>crossed</code>: po jedan bajt za svaki broj, i još dva za 0 i 1, ukupno ${n + 1}. Na početku ništa nije precrtano.` });
      let p = 2;
      for (; p * p <= n; p++) {
        if (gone.has(p)) { snap({ p, skip: true, hl: ["if !crossed[p] {"], say: `${p} je već precrtan. Njegovi umnošci su i umnošci broja ${primesTo(p).find((q) => p % q === 0)}, pa su i oni precrtani. Ceo red se preskače.` }); continue; }
        const all = range(p * p, n, p), fresh = all.filter((m) => !gone.has(m)), below = range(2 * p, p * p - 1, p);
        snap({ p, start: p * p, hl: ["let mut multiple = p * p;"], say: p === 2 ? `2 nije precrtan, dakle prost je. Prvi umnožak je 2 · 2 = 4.` : `${p} je i dalje čist, pa je prost: nijedan manji ga ne deli. Kreće se od ${p} · ${p} = ${p * p}, jer ${below.length === 1 ? `je ${below[0]} već precrtan` : `su ${below.join(", ")} već precrtani`}.` });
        all.forEach((m) => gone.add(m)); writes += all.length;
        const twice = all.length - fresh.length;
        snap({ p, hits: all, fresh, hl: ["crossed[multiple] = true;", "multiple += p;"], say: `${all.length === 1 ? `Jedan upis, ${all[0]}` : `Skokovi za ${p}: ${count(all.length, "upis", "upisa", "upisa")}`}. ${twice ? `${twice === 1 ? "Jedan od njih je" : `Od toga ${twice} ${plural(twice, "pada", "padaju", "pada")} na`} već ${twice === 1 ? "bio precrtan" : "precrtane brojeve"}${told ? "." : ", i to se <b>ne proverava</b>: upisati isto je jeftinije nego pitati."}` : `Nijedan do sada nije bio precrtan.${p * p === n && p > 2 ? ` Granica ${n} je baš kvadrat, i samo ga ovaj red otkriva.` : ""}`}` });
        if (twice) told = true;
      }
      snap({ p, stop: true, hl: ["while p * p <= n {"], say: `${p} · ${p} = ${p * p} je preko ${n}. Složen broj koji bi preostao morao bi da ima <b>oba</b> činioca veća od ${p - 1}, a tako velik ne staje. Petlja je gotova.` });
      const found = primesTo(n);
      snap({ done: true, answer: String(found.length), hl: ["crossed[2..].iter().filter(|&&gone| !gone).count()"], say: `Neprecrtani su ${list(found, 16)}: <b>${found.length}</b>. Upisa je bilo ${writes}, a deljenja nijedno.` });
      return f;
    },
    draw(f, { n }) {
      if (f.tiny) return drawTiny(f, n);
      const ps = primesTo(Math.floor(Math.sqrt(n))), y = ps.length + 0.4, gone = new Set(f.gone);
      const m = [strong("t", 8, 20, `upisa: ${f.writes}`), label("c", W - 8, 20, f.stop ? `${f.p} · ${f.p} = ${f.p * f.p} > ${n}` : f.p ? `p = ${f.p}` : `n = ${n}`, { anchor: "end" }), ...header(n, (c) => (f.done && !prime(c) ? "dim" : undefined))];
      ps.forEach((p, r) => m.push(...line("r" + p, r, n, `p = ${p}`, (c) => {
        if (c % p || c <= p) return null;
        const past = f.done || f.stop || (f.p && p < f.p);
        if (c < p * p) return past || p === f.p ? "ghost" : null;
        if (p === f.p && f.hits) return f.fresh.includes(c) ? "active" : "compare";
        if (p === f.p && f.start) return c === f.start ? "active" : null;
        return past ? "seen" : null;
      })));
      m.push(...line("a", y, n, "crossed", (c) => (c === f.p && !f.stop ? (f.skip ? "compare" : "found") : f.done && !gone.has(c) ? "found" : gone.has(c) ? "seen" : "idle")));
      m.push(label("lg", 8, 300, f.done ? "obojeno: neprecrtano, dakle prosto" : "isprekidano: umnošci manji od p · p, koje su precrtali manji prosti"));
      return m;
    },
  };

  // ---------- 3. neparni, u bitovima ----------
  const BW = 76, BH = 40, BXX = 120, BY = 70, BRP = 52;
  const slotAt = (i) => ({ x: BXX + (i % 8) * BW, y: BY + Math.floor(i / 8) * BRP });
  const bits = {
    id: "bitovi", tab: "3. Neparni, bit po broju", name: "Neparni brojevi u bitovima", file: "odd_bits", title: "Osam brojeva u jednom bajtu, a parnih nigde", height: HEIGHT,
    time: "O(n log log n)", space: "O(n) bita",
    lead: "Parni brojevi se i ne upisuju, a svaki neparan dobija jedan bit. Bit <code>i</code> je broj <code>2i + 1</code>.",
    pro: "Šesnaest puta manje memorije i dvostruko manje upisa; sve dok niz staje u keš, najbrže rešenje", con: "Upis u bit prvo čita ceo bajt; kad niz preraste i keš, uspori kao i svaki veliki niz",
    article: [
      ["Dva nezavisna skraćenja", `
        <ul><li><b>Bez parnih.</b> Jedini paran prost je 2, i njega znamo. Niz je upola kraći, a otpada i ceo red <code>p = 2</code>, u kom je bilo najviše upisa.</li>
        <li><b>Bit umesto bajta.</b> Podatak je „da ili ne“, a <code>bool</code> za to troši osam bitova. Osam puta manje memorije. Vidi ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</li></ul>
        <p>Zajedno je to 16 puta: za milijardu brojeva 62,5 MB umesto jednog gigabajta.</p>`],
      ["Računanje mesta", `
        <p>Broj <code>m = 2i + 1</code> je na mestu <code>i = m / 2</code>, sa odbacivanjem ostatka. Dva neparna umnoška broja <code>p</code> razlikuju se za <code>2p</code>, pa je razmak među mestima tačno <b>p</b>. Petlja izgleda isto kao ranije, iako radi sa drugačijim brojevima.</p>
        <p>Mesto <code>slot</code> je zatim u bajtu <code>slot / 8</code>, na bitu <code>slot % 8</code>. Pošto je 8 stepen dvojke, prevodilac deljenje pretvara u pomeranje, a ostatak u masku.</p>`],
      ["Zašto je manje i brže", `
        <p>Upis u bit je skuplji: bajt se pročita, promeni i vrati, a ranije je samo upisan. Ali upisa je manje, i u jednu keš-liniju od 64 bajta sada staje 1.024 broja umesto 64. Koliko to vredi na kojoj granici, stoji u poređenju. Isti razlog stoji i iza strukture <a href="../../data_structures/bitset/index.html">Bitset</a>.</p>`],
      ["Zamke", `
        <ul><li><b>Broj 1 na mestu 0.</b> Nije prost, ali ga niko ne precrta. Ovde se namerno broji <b>umesto dvojke</b>, koja svoje mesto nema. Ko traži spisak, a ne broj, mora 2 da doda, a 1 da izbaci.</li>
        <li><b>Nepun poslednji bajt.</b> Za <code>n = 50</code> ima 25 mesta u 4 bajta, i 7 bitova je viška. Zato se broje precrtani, pa oduzimaju od 25. Brojanje nula u bajtovima bi ubrojalo i višak.</li>
        <li><b>Broj mesta je ⌈n / 2⌉.</b> Neparnih do 49 ima 25, a do 50 isto 25. <code>n / 2</code> bi za 49 dalo 24 i izgubilo poslednji broj. ${code("div_ceil")} zaokružuje naviše.</li></ul>`],
      ["Složenost", `
        <p>I dalje <b>O(n log log n)</b> vremena i O(n) memorije. Konstanta je manja, a rast isti: na milijardi ni 62,5 MB ne staje u keš od 12 MB, i ovo rešenje tada uspori.</p>`],
      ["Detalji u Rustu", `
        <p>${concept("trailing-zeros-i-count-ones", "count_ones")} prebroji jedinice u bajtu. Prevodilac petlju nad celim nizom može da radi po više bajtova odjednom, pa je završno brojanje mali deo posla.</p>`],
    ],
    frames({ n }) {
      if (n < 2) return tinyFrames(n, [`Granica je ${n}.`, "Mesto 0 pripada broju 1, i računa se umesto dvojke. Ispod 2 dvojke još nema, pa bi odgovor bio pogrešan. Zato provera.", TINY], [["if n < 2 {"], ["if n < 2 {"], ["return 0;"]]);
      const slots = Math.ceil(n / 2), f = [], gone = new Set();
      let writes = 0;
      const snap = (o) => f.push({ gone: [...gone], writes, ...o });
      snap({ hl: ["let slots = n.div_ceil(2);", "let mut crossed = vec![0u8; slots.div_ceil(8)];"], say: `Neparnih do ${n} ima ${slots}, i svaki dobija jedan bit. Osam ih staje u bajt: ukupno ${count(Math.ceil(slots / 8), "bajt", "bajta", "bajtova")}, a malopre ih je bilo ${n + 1}.` });
      let p = 3;
      for (; p * p <= n; p += 2) {
        const own = (p - 1) / 2;
        if (gone.has(p)) { snap({ p, skip: true, hl: ["if crossed[own / 8] & (1 << (own % 8)) == 0 {"], say: `Bit broja ${p} je već jedinica: precrtan je, i preskače se.` }); continue; }
        const from = (p * p - 1) / 2, all = range(p * p, n, 2 * p);
        snap({ p, one: p * p, op: `mesto ${from} → bajt ${Math.floor(from / 8)}, bit ${from % 8}`, hl: ["let mut slot = p * p / 2;"], say: `${p} je prost. Njegov kvadrat ${p * p} stoji na mestu <code>${p * p} / 2 = ${from}</code>, a to je bajt ${Math.floor(from / 8)}, bit ${from % 8}.` });
        all.forEach((m) => gone.add(m)); writes += all.length;
        snap({ p, hits: all, op: `skok: ${p} mesta, dakle ${2 * p} brojeva`, hl: ["crossed[slot / 8] |= 1 << (slot % 8);", "slot += p;"], say: all.length === 1 ? `Sledeći bi bio ${p * p + 2 * p}, a to je preko granice. Precrtan je samo ${p * p}.` : `Skok je ${p} mesta, a to je ${2 * p} brojeva: ${list(all)}. Parni umnošci, kao ${p * p + p}, nemaju ni mesto, pa se <b>sami preskaču</b>.` });
      }
      snap({ p, stop: true, op: `${p} · ${p} = ${p * p} > ${n}`, hl: ["while p * p <= n {"], say: `${p} · ${p} = ${p * p} je preko granice, pa je precrtavanje gotovo. Upisa je bilo ${writes}, a u prethodnom rešenju ${primesTo(Math.floor(Math.sqrt(n))).reduce((s, q) => s + range(q * q, n, q).length, 0)}.` });
      const ans = primesTo(n).length;
      snap({ done: true, answer: String(ans), op: `${slots} − ${gone.size} = ${ans}`, hl: ["slots - gone"], say: `Mesta je ${slots}, a precrtanih ${gone.size}: ostaje <b>${ans}</b>. Broj 1 je među njima, ali 2 nije, pa se <b>dve greške potiru</b>.` });
      return f;
    },
    draw(f, { n }) {
      if (f.tiny) return drawTiny(f, n);
      const slots = Math.ceil(n / 2), bytes = Math.ceil(slots / 8), gone = new Set(f.gone), m = [strong("t", 24, 24, `upisa: ${f.writes}`), label("mem", W - 24, 24, `memorija: ${bytes} B umesto ${n + 1} B`, { anchor: "end" })];
      for (let b = 0; b < 8; b++) m.push(label("b" + b, BXX + b * BW + (BW - 6) / 2, 58, `bit ${b}`, { anchor: "middle", size: 12 }));
      for (let r = 0; r < bytes; r++) m.push(label("r" + r, 24, BY + r * BRP + 25, `bajt ${r}`));
      for (let i = 0; i < bytes * 8; i++) {
        const { x, y } = slotAt(i), v = 2 * i + 1;
        const state = i >= slots ? "ghost" : f.hits?.includes(v) || v === f.one ? "active" : v === f.p && !f.stop ? (f.skip ? "compare" : "found") : gone.has(v) ? "seen" : f.done ? (v === 1 ? "compare" : "found") : "idle";
        m.push(mark.cell("s" + i, x, y, BW - 6, BH, i >= slots ? "" : v === 1 && f.done ? "1 → 2" : v, { size: 15, state }));
      }
      if (f.op) m.push(strong("op", 24, BY + 4 * BRP + 30, f.op));
      return m;
    },
  };

  // ---------- 4. segmenti ----------
  const GX = [150, 470], GY = 236, GC = 52, GR = 28;
  /** Koji segment svaki prost broj dira, redom kojim ide koji postupak. */
  function visits(n) {
    const slots = Math.ceil(n / 2), blocks = Math.ceil(slots / 8), ps = primesTo(Math.floor(Math.sqrt(n))).filter((p) => p > 2);
    const touch = ps.flatMap((p) => range(0, blocks - 1).filter((b) => range((p * p - 1) / 2, slots - 1, p).some((s) => Math.floor(s / 8) === b)).map((b) => ({ p, b })));
    const loads = (order) => order.reduce((s, v, i) => s + (i && order[i - 1].b === v.b ? 0 : 1), 0);
    const byBlock = [...touch].sort((x, y) => x.b - y.b || x.p - y.p);
    return { ps, blocks, slots, touch, byBlock, plain: loads(touch), cut: blocks };
  }
  const segmented = {
    id: "segmenti", tab: "4. Po segmentima", name: "Sito po segmentima", file: "segmented", title: "Isti upisi, drugim redosledom: segment po segment", height: 352, best: true,
    time: "O(n log log n)", space: "O(√n)",
    lead: "Niz se nikad ne napravi ceo. Jedan komad od 32 KB se preseje svim prostim brojevima do kraja, prebroji, obriše i upotrebi za sledeći deo.",
    pro: "Memorija ne raste sa n, radni komad je stalno u najbržem kešu; može da počne i daleko od nule", con: "Više koda, mora da se pamti dokle je stigao svaki prost broj, a na malim granicama priprema košta više nego što donosi",
    article: [
      ["Šta je zapravo problem", `
        <p>Prethodno rešenje pravi najmanje upisa, ali ih razbacuje. Svaki prost broj pređe ceo niz od početka do kraja. Kad je niz veći od keša, dok se stigne do kraja, početak je već izbačen, pa ga sledeći prost broj ponovo dovlači iz glavne memorije. Podatak se čeka mnogo duže nego što traje sam upis.</p>`],
      ["Ideja: zameniti petlje", `
        <p>Upisi za različite proste brojeve ne zavise jedan od drugog, pa smeju da se izvrše bilo kojim redom. Umesto „za svaki prost, ceo niz“ ide „za svaki deo niza, svi prosti“. Dve tabele na slici imaju ista polja, a brojevi u njima su redosled obilaska: levo ide red po red, desno kolona po kolona.</p>
        <p>Kad je deo gotov, treba samo njegov zbir. Memorija se obriše i koristi opet, pa ceo niz <b>nikad ne postoji</b>.</p>`],
      ["Šta mora da se pamti", `
        <p>Za svaki prost broj, dokle je stigao: <code>next</code>, prvi umnožak iza obrađenog dela. Bez toga bi se na početku svakog segmenta morao tražiti deljenjem. Primeti i da umnožak sme da <b>preskoči</b> ceo segment, kad je <code>p</code> duži od njega. Petlja se tada ne izvrši nijednom, a <code>next</code> ostaje gde je i bio.</p>
        <p>Prosti do √n se nađu običnim sitom. Za milijardu je koren 31.622, a prostih do njega 3.401, od toga 3.400 neparnih.</p>`],
      ["Koliko velik segment", `
        <p>Dva zahteva vuku na suprotne strane. Segment mora da stane u keš, a za svaki se prolazi kroz <b>sve</b> proste do korena, i kroz one koji u njemu nemaju ništa. Prekratak segment troši vreme na to obilaženje, a predugačak gubi keš.</p>
        <p>32 KB je dužina najbržeg keša na računaru na kom je mereno. Merenje raznih dužina je u poređenju. Ovde se segment na slici svodi na <b>1 bajt</b>, i to je isti kod: <code>count_in_blocks(n, 1)</code>.</p>`],
      ["Složenost", `
        <p>Upisa je tačno isto, <b>O(n log log n)</b>, uz obilazak spiska prostih po segmentu. Memorija je <b>O(√n)</b> i jedan segment: za milijardu oko 90 KB, a ne 62,5 MB. Sa toliko memorije može i do bilion, samo treba vremena.</p>`],
      ["Zamke", `
        <ul><li><b>Upis u <code>marks</code> u unutrašnjoj petlji.</b> Mesto se drži u lokalnoj promenljivoj <code>at</code>, a u spisak vraća jednom po segmentu.</li>
        <li><b>Zaboravljeno brisanje.</b> Bez <code>block.fill(0)</code> ostaju jedinice prethodnog segmenta, i prostih ispadne premalo.</li>
        <li><b>Poslednji segment je kraći.</b> Granica je <code>len</code>, a ne dužina segmenta. Upis preko nje ne bi izašao iz memorije, nego bi precrtao mesta kojih nema, i zbir bi bio pogrešan bez ikakve poruke.</li></ul>`],
      ["Isti trik na drugom mestu", `
        <p>Zamena redosleda petlji da bi se radilo na komadu koji staje u keš zove se obrada po blokovima. Verzija sa bajtovima i poređenje na granici od pet miliona su u zadatku ${P204("blokovi", "Count Primes")}.</p>`],
    ],
    frames({ n }) {
      if (n < 2) return tinyFrames(n, [`Granica je ${n}.`, "Kao i kod bitova, mesto broja 1 se računa umesto dvojke, pa granice ispod 2 moraju posebno.", TINY], [["if n < 2 {"], ["if n < 2 {"], ["return 0;"]]);
      const { ps, blocks, slots, byBlock, plain, cut } = visits(n), f = [];
      let next = ps.map((p) => p * p), left = slots, seen = 0;
      const snap = (o) => f.push({ next: [...next], left, seen, ...o });
      snap({ b: -1, gone: [], hl: ["let mut marks: Vec<(usize, usize)> = odd_primes(n.isqrt())"], say: ps.length
        ? `Neparni prosti do korena su ${ps.join(", ")}. Uz svaki se pamti sledeći umnožak, a prvi je njegov kvadrat. Na slici segment ima samo <b>1 bajt</b>, dakle 16 brojeva po segmentu.`
        : `Neparnih prostih do korena iz ${n} nema, pa neće biti ni precrtavanja.` });
      for (let b = 0; b < blocks; b++) {
        const lo = 16 * b + 1, hi = Math.min(16 * b + 15, 2 * slots - 1), gone = [];
        snap({ b, gone: [], hl: ["block.fill(0);"], say: b ? `Isti bajt se obriše i sada znači ${lo === hi ? `samo ${lo}` : `${lo}–${hi}`}. Za prethodni deo je ostao samo zbir.` : `Prvi segment pokriva neparne od ${lo} do ${hi}. Svi bitovi su nule.` });
        ps.forEach((p, i) => {
          const hits = range(next[i], hi, 2 * p);
          if (!hits.length) return;
          gone.push(...hits.filter((m) => !gone.includes(m)));
          next[i] = hits.at(-1) + 2 * p;
          seen++;
          snap({ b, gone: [...gone], hits, i, hl: ["block[at / 8] |= 1 << (at % 8);", "*next = start + at;"], say: `p = ${p} nastavlja gde je stao: ${hits.join(", ")}. Sledeći umnožak, ${next[i]}, ${next[i] > n ? "je preko granice" : "pripada nekom od narednih segmenata i <b>čeka</b>"}.` });
        });
        left -= gone.length;
        const idle = ps.filter((_, i) => next[i] > hi && !range(ps[i] ** 2, hi, 2 * ps[i]).some((m) => m >= lo));
        snap({ b, gone: [...gone], sum: true, hl: ["count -= gone as usize;"], say: `Segment je gotov. ${gone.length ? `Precrtano je ${gone.length}` : "Ništa nije precrtano"}, i od početnih ${slots} ostaje ${left}.${idle.length ? ` Za ${idle.map((p) => `p = ${p}`).join(" i ")} ovde nije bilo ničega: petlja se nije izvršila nijednom.` : ""}` });
      }
      snap({ b: blocks, gone: [], done: true, answer: String(left), hl: ["for start in (0..slots).step_by(bits) {"], say: `Prostih je <b>${left}</b>. ${plain > cut ? `Da u keš staje samo jedan segment, red po red bi dovlačio memoriju ${count(plain, "put", "puta", "puta")}, a ovako ${count(cut, "put", "puta", "puta")}. Na slici je razlika mala, ali levi broj raste sa brojem prostih, a desni ne.` : "Na ovako maloj granici redosled ništa ne menja."}` });
      return f;
    },
    draw(f, { n }) {
      if (f.tiny) return drawTiny(f, n);
      const { ps, blocks, slots, touch, byBlock, plain, cut } = visits(n), m = [strong("t", 24, 24, `ostalo: ${f.left}`), label("n", W - 24, 24, f.b < 0 ? "segment još nije napravljen" : f.done ? "svi segmenti su obrađeni" : `segment ${f.b + 1} od ${blocks}`, { anchor: "end" })];
      if (f.b >= 0 && !f.done) for (let i = 0; i < 8; i++) {
        const s = f.b * 8 + i, v = 2 * s + 1;
        m.push(mark.cell("k" + i, 120 + i * 76, 48, 70, 42, s < slots ? v : "", { size: 16, state: s >= slots ? "ghost" : f.hits?.includes(v) ? "active" : f.gone.includes(v) ? "seen" : f.sum ? "found" : "idle" }));
      }
      m.push(label("kl", 24, 74, "1 bajt"));
      m.push(label("ml", 24, 130, "sledeći umnožak"));
      ps.forEach((p, i) => m.push(mark.cell("p" + p, 170 + i * 150, 108, 136, 34, `p = ${p}: ${f.next[i]}`, { size: 13, state: i === f.i ? "active" : f.next[i] > n ? "dim" : "idle" })));
      if (!ps.length) m.push(strong("no", 170, 130, "nema nijednog"));
      if (ps.length) [["red po red", touch, "a"], ["po segmentima", byBlock, "z"]].forEach(([title, order, key], side) => {
        const x0 = GX[side], cur = side ? f.seen : 0;
        m.push(label(key + "t", x0, 182, side ? `${title}, dovlačenja: ${cut}` : `${title}, dovlačenja: ${plain}`));
        range(0, blocks - 1).forEach((b) => m.push(label(key + "h" + b, x0 + b * GC + GC / 2 - 2, 206, `s${b + 1}`, { anchor: "middle", size: 12 })));
        ps.forEach((p, r) => {
          m.push(label(key + "l" + p, x0 - 12, GY + r * GR - 4, `p = ${p}`, { anchor: "end", size: 12 }));
          range(0, blocks - 1).forEach((b) => {
            const at = order.findIndex((v) => v.p === p && v.b === b);
            m.push(mark.cell(`${key}${p}_${b}`, x0 + b * GC, GY + r * GR - 20, GC - 4, GR - 4, at < 0 ? "" : at + 1, { size: 13, state: at < 0 ? "ghost" : !side ? (f.done ? "compare" : "seen") : at === cur - 1 && f.hits ? "active" : at < cur ? (f.done ? "found" : "seen") : "idle" }));
          });
        });
      });
      m.push(label("lg", 24, 340, "broj u polju je redosled obilaska; prazno polje se ne dira"));
      return m;
    },
  };

  // ---------- dublje ----------
  const SUM = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
  const dec = (x, d = 2) => x.toFixed(d).replace(".", ",");
  const sumFigure = {
    label: "Zbir recipročnih vrednosti prostih brojeva", height: 300,
    frames: () => [1, 2, 3, 4, 6, 10].map((k, i) => {
      const s = SUM.slice(0, k).reduce((a, p) => a + 1 / p, 0);
      return { k, s, say: [
        `Prost broj 2 precrtava <b>svaki drugi</b> broj. Stubić je njegov udeo: 0,50 upisa po broju.`,
        `3 precrtava svaki treći, dakle još 0,33. Zbir je ${dec(s)}.`,
        `5 dodaje 0,20 i zbir prelazi 1: do sada je svaki broj u proseku precrtan otprilike jednom.`,
        `7 dodaje svega 0,14. Svaki sledeći prost je veći, pa mu je udeo sve manji.`,
        `11 i 13 zajedno ne donose ni koliko samo 5. Zbir je ${dec(s)}.`,
        `Deset prostih brojeva, a zbir je tek ${dec(s)}. Za sve proste do 100 je 1,80, a do 1.000 samo 2,20.`][i] };
    }),
    draw: (f) => [...SUM.slice(0, f.k).flatMap((p, i) => [mark.cell("s" + p, 40 + i * 68, 250 - 380 / p, 52, 380 / p, "", { state: i === f.k - 1 ? "active" : "seen" }), label("l" + p, 66 + i * 68, 270, `1/${p}`, { anchor: "middle" })]),
      strong("sum", W - 40, 40, `upisa po broju: ${dec(f.s)}`, { anchor: "end", size: 17 })],
  };
  const CHAIN = [[360, 2], [180, 2], [90, 2], [45, 3], [15, 3], [5, 5], [1, 0]];
  const chainFigure = {
    label: "Rastavljanje broja 360 preko tabele najmanjih činilaca", height: 210,
    frames: () => CHAIN.map(([m, p], i) => ({ i, say: i === 0
      ? `U tabeli za 360 piše 2, njegov najmanji činilac. Rastavljanje počinje jednim čitanjem.`
      : !p ? `Ostalo je 1, pa je kraj: <code>360 = 2 · 2 · 2 · 3 · 3 · 5</code>. Šest čitanja, i činioci su stigli već uređeni.`
      : `360 je do sada podeljen na ${CHAIN.slice(0, i).map((c) => c[1]).join(" · ")}, ostaje ${m}. Za ${m} u tabeli piše ${p}${m === p ? ", on sam: prost je" : ""}.` })),
    draw: (f) => [label("a", 24, 50, "broj"), label("b", 24, 130, "u tabeli"), ...CHAIN.slice(0, f.i + 1).flatMap(([m, p], i) => [
      mark.cell("m" + i, 110 + i * 90, 24, 70, 42, m, { size: 17, state: i === f.i ? "active" : "seen" }),
      ...(p ? [mark.cell("p" + i, 110 + i * 90, 104, 70, 42, p, { size: 17, state: "found" })] : [])])],
  };
  const deep = {
    title: "Zašto je skoro linearno, i šta još može da se upiše u sito",
    article: [
      ["Odakle log log n", `
        <p>Prost broj <code>p</code> pravi oko <code>n / p</code> upisa. Kad se saberu svi do korena, ispred zagrade ostane <code>n</code>, a u njoj <code>1/2 + 1/3 + 1/5 + 1/7 + …</code>.</p>
        <p>Da su u zbiru <b>svi</b> brojevi, a ne samo prosti, rastao bi kao log n. Prosti su sve ređi, pa se i taj rast još jednom uspori, na log log n. Za milijardu je koren 31.622, a zbir do njega 2,60, dakle ispod tri upisa po broju. Granica uvećana hiljadu puta doda manje od jednog upisa po broju.</p>
        <p>Zato „O(n) sito“, koje svaki broj precrtava tačno jednom, u praksi nema mnogo šta da uštedi.</p>`],
      ["Najmanji činilac umesto da ili ne", `
        <p>Ako se u niz upiše <b>ko</b> je broj precrtao prvi, dobija se njegov najmanji prost činilac. Posle toga se svaki broj do granice rastavlja bez ijednog probanja: pročitaj činilac, podeli, ponovi. Koraka ima najviše log₂ m.</p>
        <pre>let mut least = vec![0u32; n + 1];
let mut primes = Vec::new();
for m in 2..=n {
    if least[m] == 0 {
        least[m] = m as u32;       // niko ga nije precrtao
        primes.push(m);
    }
    for &p in &primes {
        // posle najmanjeg činioca broja m, p više nije najmanji za p * m
        if p &gt; least[m] as usize || p * m &gt; n {
            break;
        }
        least[p * m] = p as u32;   // tačno jednom za svaki složen broj
    }
}</pre>
        <p>Ovo je <b>linearno sito</b>. Kao način da se prebroje prosti gubi od običnog, jer troši četiri bajta po broju i skače na daleka mesta. Merenje i animacija su u zadatku ${P204("linearno", "Count Primes")}. Svoju cenu vredi tek kad treba <b>mnogo rastavljanja</b>: broj delilaca, skraćivanje velikih proizvoda, ${concept("legendrova-formula", "Ležandrova formula")} za mnogo brojeva.</p>`],
      ["Koliko prostih očekivati", `
        <p>Do <code>n</code> ih ima približno <code>n / ln n</code>. Procena je malo niska, i sa rastom <code>n</code> sve bliža:</p>
        <table><thead><tr><th>n</th><th>prostih</th><th>n / ln n</th></tr></thead><tbody>
        <tr><td>1.000</td><td>168</td><td>145</td></tr>
        <tr><td>1.000.000</td><td>78.498</td><td>72.382</td></tr>
        <tr><td>1.000.000.000</td><td>50.847.534</td><td>48.254.942</td></tr></tbody></table>
        <p>Praktična korist: kad se prosti skupljaju u <code>Vec</code>, unapred se zna koliko mesta da se ${concept("with-capacity", "rezerviše")}. I još jedna: među brojevima od devet cifara prost je otprilike svaki dvadeseti, pa se slučajnim pogađanjem brzo nađe.</p>`],
      ["Odsečak daleko od nule", `
        <p>Sito po segmentima ne mora da krene od početka. Za proste između 10¹² i 10¹² + 10⁶ dovoljni su prosti do milion i jedan segment od milion brojeva. Prvi umnožak broja <code>p</code> u segmentu je <code>low.div_ceil(p) * p</code>, ali ne manji od <code>p · p</code>. Gotova funkcija je na stranici ${concept("sito", "Sito")}.</p>`],
      ["Točak: preskočiti još više", `
        <p>Izbacivanje parnih je prvi korak iste ideje. Ako se izbace i umnošci brojeva 3 i 5, u svakih 30 uzastopnih brojeva ostaje samo 8 kandidata: 1, 7, 11, 13, 17, 19, 23 i 29. Osam kandidata je baš <b>jedan bajt na 30 brojeva</b>, prema 16 u ovom rešenju. Razmaci više nisu jednaki, pa je kod znatno duži. Nije mereno ovde.</p>`],
      ["Kada sito uopšte ne treba", `
        <p>Sito odgovara na pitanje o <b>svim</b> brojevima do granice. Za jedan broj je bolje probno deljenje do korena. Za jedan broj od nekoliko stotina cifara ni to ne dolazi u obzir: tada se koriste provere zasnovane na stepenovanju po modulu, a zašto je ono brzo, piše na stranici <a href="../fast_exponentiation/index.html">Fast exponentiation</a>.</p>`],
    ],
    figures: { "Odakle log log n": sumFigure, "Najmanji činilac umesto da ili ne": chainFigure },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "granica do koje se traže prosti", race: [100, 1000, 10000, 100000, 1000000, 10000000],
    layouts: [["redom", "svi brojevi do n"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od sekunde jednom. Procesor je Intel i7-3930K: 32 KB najbržeg keša i 256 KB sledećeg po jezgru, i 12 MB zajedničkog. Nanosekunde važe za ovaj računar; bitni su odnosi. U vreme ulazi i pravljenje niza. Probno deljenje nije mereno preko deset miliona, jer predugo traje, a bajt po broju preko sto miliona, jer bi tražio gigabajt.",
    verdictTitle: "Izabrano: sito po segmentima",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ms = (x) => (x == null ? "nije mereno" : x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const kb = (x) => (x >= 1e9 ? `${r(x / 1e9)} GB` : x >= 1e6 ? `${r(x / 1e6)} MB` : x >= 1e3 ? `${r(x / 1e3)} KB` : `${r(x)} B`);
      const T = (n) => at(bench.redom, n), big = T(1e9), hundred = T(1e8), million = T(1e6), small = T(1000), S = bench.segment, best = S.reduce((a, b) => (a.segmented <= b.segmented ? a : b));
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brže` : `${r(mine / other)} puta sporije`);
      const lost = bench.redom.filter((x) => x.segmented > 1.03 * x.odd_bits), rootKb = (n) => Math.min(n / 16, 32768) + 16 * 1.26 * (Math.sqrt(n) / Math.log(Math.sqrt(n)));
      return `<table><thead><tr><th>granica</th><th>probno deljenje</th><th>bajt po broju</th><th>bitovi</th><th>segmenti</th></tr></thead><tbody>
        ${[1e4, 1e6, 1e7, 1e8, 1e9].map((n) => { const x = T(n); return `<tr><td>${num(n)}</td><td>${ms(x.trial_division)}</td><td>${ms(x.full_table)}</td><td>${ms(x.odd_bits)}</td><td>${ms(x.segmented)}</td></tr>`; }).join("")}
        <tr><td>memorija za milijardu</td><td>${kb(27e3)}</td><td>${kb(1e9)}</td><td>${kb(62.5e6)}</td><td>${kb(rootKb(1e9))}</td></tr></tbody></table>
        <p>Tri sita prave skoro isti posao, a razlika je u tome <b>gde on pada</b>. Na milion je segmentirano ${versus(million.segmented, million.odd_bits)} od bitova u jednom nizu: ceo niz ima 62,5 KB i ionako staje u keš. Na milijardi, kad isti niz ima 62,5 MB, segmentirano je ${versus(big.segmented, big.odd_bits)}, sa ${kb(rootKb(1e9))} umesto ${kb(62.5e6)}. Izabrano je zato što ne uspori kad granica poraste.</p>
        <ul><li><b>Gde izabrano gubi:</b> ${lost.length ? `na malim granicama, od običnih bitova. Na 1.000 traje ${ms(small.segmented)} prema ${ms(small.odd_bits)}; zaostaje ${lost.length === 1 ? "samo tu" : `do granice ${num(Math.max(...lost.map((x) => x.n)))}`}. Priprema spiska prostih tu nema na čemu da se vrati. Do nekoliko miliona uzmi bitove u jednom nizu, kod je upola kraći` : "ni na jednoj merenoj granici ne zaostaje primetno"}.</li>
        <li><b>Bitovi prema bajtovima:</b> na milion ${r(million.full_table / million.odd_bits)} puta, na sto miliona ${r(hundred.full_table / hundred.odd_bits)} puta. Razlika raste baš kad veći niz ispadne iz keša, a manji još ne.</li>
        <li><b>Probno deljenje</b> je na milion ${r(million.trial_division / million.odd_bits)} puta sporije od bitova.</li></ul>
        <p>Dužina segmenta, za milijardu brojeva:</p>
        <table><thead><tr><th>segment</th>${S.map((x) => `<th>${x.n >= 1024 ? `${x.n / 1024} MB` : `${x.n} KB`}</th>`).join("")}</tr></thead><tbody><tr><td>vreme</td>${S.map((x) => `<td>${x === best ? `<b>${ms(x.segmented)}</b>` : ms(x.segmented)}</td>`).join("")}</tr></tbody></table>
        <p>Najbolja dužina ovde je ${best.n} KB. Prekratak segment troši vreme na obilazak spiska prostih, a predugačak se vraća na problem celog niza.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na grafiku su tri sita skoro uporedne prave, a probno deljenje je strmije: njegova složenost je stvarno drugačija. Zatim pogledaj linije bajtova i bitova pri vrhu. Obe se u jednom trenutku <b>saviju naviše</b>, prva ranije, druga kasnije. Algoritam se tu nije promenio, nego je niz prerastao keš. Linija segmenata ostaje prava.</p>
        <p>To je najvažnija pouka ove stranice: O(n log log n) broji upise, ali ne kaže koliko jedan upis košta.</p>`],
      ["Šta je koje rešenje popravilo", `
        <table><thead><tr><th>korak</th><th>šta se promenilo</th><th>šta je ostalo</th></tr></thead><tbody>
        <tr><td>deljenje → bajtovi</td><td>pitanje je obrnuto: umnošci umesto delilaca</td><td>niz dužine n</td></tr>
        <tr><td>bajtovi → bitovi</td><td>16 puta manje memorije, bez reda za 2</td><td>i dalje raste sa n</td></tr>
        <tr><td>bitovi → segmenti</td><td>redosled petlji; memorija više ne raste sa n</td><td>isti broj upisa</td></tr></tbody></table>`],
      ["U stvarnom programu", `
        <p>Standardna biblioteka nema sito. Za granice do nekoliko miliona dovoljan je oblik sa bajtovima: kratak je, i mesto u nizu je sam broj. Ako program stalno iznova pita za proste do iste granice, izračunaj ih jednom i čuvaj spisak. Segmenti se isplate kad granica ide u stotine miliona, ili kad se memorija mora čuvati.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Linearno sito.</b> Svaki složen broj precrta samo njegov najmanji činilac. Obrađeno je u tabu „Dublje“, jer mu je pravi cilj rastavljanje, a ne brojanje.</li>
        <li><b>Bajt po neparnom broju.</b> Korak između drugog i trećeg rešenja; meren je u zadatku ${P204("poredjenje", "Count Primes")}.</li>
        <li><b>Točak</b> i unapred pripremljeni obrasci za 3, 5, 7: ista ideja, dalje ubrzanje, mnogo više koda.</li>
        <li><b>Više niti.</b> Segmenti su nezavisni, pa mogu da se podele, ali tada svaka nit mora sama da izračuna svoja početna mesta.</li>
        <li><b>Atkinovo sito.</b> Drugačije pravilo, preko ostataka po modulu 60. Bolja složenost na papiru, a mnogo teže za tačnu izvedbu. Nije mereno ovde.</li>
        <li><b>Brojanje bez nabrajanja.</b> Postoje postupci koji <i>samo broj</i> prostih nađu bez sita, i znatno su brži za ogromne granice, ali ne kažu koji su to brojevi.</li></ul>`],
    ],
  };

  LC.start({
    title: "Sieve of Eratosthenes", group: "Numbers", strict: true,
    summary: "Svi prosti brojevi do granice: od probnog deljenja do sita po segmentima, gde isti broj upisa traje različito, zavisno od toga da li niz staje u keš.",
    input: {
      fields: [{ id: "n", label: "n, do 50", size: 6 }],
      presets: [
        { label: "Do 50", values: { n: "50" } },
        { label: "Granica je kvadrat (49)", values: { n: "49" } },
        { label: "Granica je prosta (31)", values: { n: "31" } },
        { label: "Jedan red (8)", values: { n: "8" } },
        { label: "Najmanji prost (2)", values: { n: "2" } },
        { label: "Nema nijednog (1)", values: { n: "1" } },
      ],
      parse({ n }) {
        const s = n.trim();
        if (!/^\d+$/.test(s) || Number(s) > MAX) throw new Error(`„${s}“: za prikaz treba ceo broj od 0 do ${MAX}.`);
        return { n: Number(s) };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * (MAX + 1)) }),
      valid: ({ n }, ans) => ans === String(primesTo(n).length),
    },
    scenes: [task, trial, table, bits, segmented],
    deep,
    compare,
  });
})();
