// Linked List Random Node: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const reservoir = (scene, t) => `<a href="../../algorithms/reservoir_sampling/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 8, MAX_DRAWS = 3;
  const show = (v) => String(v).replace("-", "−");
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));

  // ---------- generator: isti postupak kao `below` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return (n) => {
      const big = BigInt(n);
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * big, low = wide & MASK;
        if (low >= big || low >= (1n << 64n) % big) return Number(wide >> 64n);
      }
    };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const NW = 52, STEP = 86, X = (i, n) => (W - ((n - 1) * STEP + NW)) / 2 + i * STEP, mid = (i, n) => X(i, n) + NW / 2;
  /** Lista: čvorovi i strelice; look(i) daje stanje, a `gone` prvih nekoliko čvorova crta kao oslobođene. */
  const chain = (values, y, look, gone = 0) => {
    const n = values.length;
    return [...range(n - 1).map((i) => mark.link("e" + i, X(i, n) + NW + 3, y + 20, X(i + 1, n) - 3, y + 20, { arrow: true, state: i < gone ? "ghost" : "idle" })),
      ...values.map((v, i) => mark.cell("n" + i, X(i, n), y, NW, 40, show(v), { size: 16, state: i < gone ? "ghost" : look(i) ?? "idle" }))];
  };
  /** Već izvučene vrednosti, dole levo. */
  const drawn = (f, y, total) => [label("ol", 40, y + 22, "izvučeno"), ...range(total).map((i) => mark.cell("o" + i, 120 + i * 62, y, 54, 32, i < f.out.length ? show(f.out[i]) : "", { size: 15, state: i < f.out.length ? "found" : "ghost" }))];

  // ---------- 0. zadatak ----------
  const BASE = 250, TALL = 90;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Slučajan čvor iz liste koja nema redne brojeve", height: 330,
    lead: "Data je povezana lista. Svaki poziv vraća vrednost <b>slučajnog čvora</b>, a svi čvorovi imaju istu šansu. Do čvora se stiže samo od početka, jedan po jedan.",
    frames({ values, seed, draws }) {
      const n = values.length, below = generator(seed), out = [], f = [{ out: [], say: `Lista ima ${nodes(n)}, pa svaki treba da ima šansu ${code(`1/${n}`)}. Lista ne zna svoju dužinu i ne ume da skoči na treći čvor.` }];
      const twice = values.find((v, i) => values.indexOf(v) !== i);
      for (let d = 0; d < draws; d++) {
        const k = below(n); out.push(values[k]);
        f.push({ out: [...out], hit: k, say: `${d + 1}. poziv: izabran je čvor ${k}, brojeći od nule, i vraća se njegova vrednost, ${show(values[k])}.${d === 0 ? " Lista se ne menja, pa isti čvor sme da ispadne i sledeći put." : ""}` });
      }
      const answer = [...out], hits = Array(n).fill(0); let total = 0;
      for (const goal of [60, 600]) {
        for (; total < goal; total++) hits[below(n)]++;
        f.push({ out: answer, hits: [...hits], total, say: goal === 60 ? `Šansa se ne vidi iz nekoliko poziva. Ovde su prebrojani ishodi sledećih ${goal}: ${n === 1 ? "kod jednog čvora nema šta da odstupi." : "stupci su nejednaki, i to je normalno."}` : n === 1 ? `Ni posle ${goal} poziva nema razlike: bira se iz jednog.` : `Posle ${goal} poziva stupci su blizu crte, a ona je ${code(`${goal}/${n}`)}. Pristrasno pravilo bi od nje odstupalo i posle milion poziva.` });
      }
      f.push({ out: answer, answer, hits: [...hits], total, done: true, say: twice === undefined ? `Traži se: svaki čvor sa istom šansom, u svakom pozivu, bez obzira na prethodne.` : `Vrednost ${show(twice)} je u ${values.filter((v) => v === twice).length} čvora, pa izlazi toliko puta češće. To nije greška: jednaku šansu imaju <b>čvorovi</b>, a ne vrednosti.` });
      return f;
    },
    draw(f, { values, draws }) {
      const n = values.length, m = [center("t", 28, f.done ? "jednaka šansa za svaki čvor" : f.hits ? `prebrojano poziva: ${f.total}` : f.out.length ? `poziv ${f.out.length}` : `čvorova: ${n}`), ...chain(values, 50, (i) => (i === f.hit ? "found" : "idle"))];
      if (f.hits) {
        const scale = TALL / Math.max(...f.hits);
        f.hits.forEach((h, i) => m.push(mark.cell("b" + i, X(i, n), BASE - Math.max(2, h * scale), NW, Math.max(2, h * scale), "", { state: "seen", over: true }), mark.text("bt" + i, mid(i, n), BASE + 17, String(h), { anchor: "middle", size: 13 })));
        const y = BASE - (f.total / n) * scale;
        m.push(mark.link("avg", X(0, n) - 14, y, X(n - 1, n) + NW + 14, y, { state: "compare" }));
      }
      return [...m, ...drawn(f, 286, draws)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("Solution")} pri pravljenju dobije početak povezane liste. Posle toga se više puta zove ${code("get_random()")}, i svaki put vraća vrednost jednog čvora. Svi čvorovi moraju da imaju istu šansu:</p>
        <pre>lista 1 → 2 → 3
get_random()  -> 1, 2 ili 3, svako u trećini slučajeva</pre>
        <p>Čvorova je od 1 do 10.000, vrednosti od −10.000 do 10.000, a poziva najviše 10.000.</p>`],
      ["U čemu je teškoća", `<p>Kod niza je ovo jedan red: slučajno mesto, pa čitanje. ${concept("povezana-lista", "Povezana lista")} nema mesta, nego samo „sledeći“. Pre izbora se ne zna ni dužina, a bez nje se ne zna ni šansa ${code("1/n")}.</p>`],
      ["Dodatno pitanje iz zadatka", `<p>Zadatak na kraju pita šta ako je lista ogromna, dužina nepoznata, a dodatna memorija nije dozvoljena. To menja izbor. Zato su ovde uporedo rešenje koje je najbolje za zadata ograničenja i ono koje je odgovor na to pitanje, ${concept("rezervoarsko-uzorkovanje", "reservoir sampling")}.</p>`],
      ["Kako se proverava šansa", `<p>Iz nekoliko poziva se ne vidi ništa. U testu se svako rešenje pozove 80.000 puta nad listom od osam čvorova, a odstupanje se sabere hi-kvadratom. Seme je stalno, pa test uvek daje isti rezultat. Za treće rešenje postoji i pravi dokaz, u kartici ${code("Ista šansa")}.</p>`],
    ],
  };

  // ---------- 1. prepis u niz ----------
  const copy = {
    id: "niz", tab: "1. Prepis u niz", name: "Prepis u niz", file: "copy_to_vec", best: true, technique: ["Auxiliary array"], title: "Jednom prepiši vrednosti, pa čitaj sa bilo kog mesta", height: 260,
    time: "O(1)", space: "O(n)",
    lead: "Lista se pročita jednom, pri pravljenju, a vrednosti se prepišu u niz. Od tada je svako izvlačenje <b>jedan slučajan broj i jedno čitanje</b>.",
    pro: "Izvlačenje ne zavisi od dužine liste", con: "Pravljenje čita celu listu i kad se posle izvuče samo jednom",
    why: [["Zašto ovo", "Poziva može da bude 10.000, a prepisivanje se plati samo jednom."], ["Memorija", "Klasa dobija listu u vlasništvo, pa čvorove usput oslobađa. Niz je manji od liste koju zamenjuje."]],
    frames({ values, seed, draws }) {
      const n = values.length, below = generator(seed), out = [], told = {}, f = [{ out: [], copied: 0, hl: ["let mut values = Vec::new();"], line: "prepisivanje", say: `Pre prvog izvlačenja lista se prepiše u niz. To je jedini prolaz kroz nju.` }];
      values.forEach((v, i) => f.push({ out: [], copied: i + 1, hl: ["values.push(node.val);", "rest = node.next;"], line: `prepisano: ${i + 1}`, say: i === 0 ? `Vrednost ${show(v)} ide u niz, na mesto 0. Čvor više nikome ne treba, pa se <b>odmah oslobađa</b>: niz ne stoji pored liste, nego umesto nje.` : `${show(v)} ide na mesto ${i}.${i === n - 1 ? ` Lista je prazna, a dužina je sada poznata: ${n}.` : ""}` }));
      for (let d = 0; d < draws; d++) {
        const k = below(n); out.push(values[k]);
        f.push({ out: [...out], copied: n, hit: k, hl: ["let k = self.below(self.values.len());", "self.values[k]"], line: `k = ${k}, šansa 1/${n}`, say: `Slučajno mesto od 0 do ${n - 1} je ${k}, a tu je ${show(values[k])}.${never(told, "one", " Bez hodanja: do svakog mesta u nizu se stiže jednako brzo.")}` });
      }
      f.push({ out: [...out], copied: n, answer: [...out], done: true, hl: ["values: Vec<i32>,"], line: "kraj", say: `Prolaz kroz listu: jedan. Broj izvlačenja: ${draws}, i svako je po jedno čitanje. Za deset hiljada poziva račun bi bio isti: jedan prolaz i deset hiljada čitanja.` });
      return f;
    },
    draw(f, { values, draws }) {
      const n = values.length;
      return [center("t", 28, f.line), ...chain(values, 46, (i) => (i === f.copied ? "active" : "idle"), f.copied), label("vl", 40, 118, "values: ispod je mesto"),
        ...range(n).map((i) => mark.cell("v" + i, X(i, n), 130, NW, 40, i < f.copied ? show(values[i]) : "", { size: 16, sub: String(i), state: i === f.hit ? "found" : i >= f.copied ? "ghost" : i === f.copied - 1 && !f.out.length && !f.done ? "active" : "idle" })), ...drawn(f, 212, draws)];
    },
    article: [
      ["Ideja", `<p>Jedino što listi nedostaje je pristup po rednom broju, a ${concept("vec", "Vec")} ga ima. Jedan prolaz pretvori težak problem u lak, i to samo jednom. To je običan ${concept("pomocni-niz", "pomoćni niz")}.</p>`],
      ["Zašto je pošteno", `<p>Mesta 0 do n − 1 i čvorovi su u vezi jedan na jedan, jer je svaki prepisan tačno jednom. Mesto se bira ravnomerno, pa je i čvor izabran ravnomerno. Dve jednake vrednosti zauzimaju dva mesta i zajedno imaju dvostruku šansu, kako i treba.</p>`],
      ["Memorija: manje, a ne više", `<p>Obično se kaže da ovo rešenje troši dodatnih O(n). U Rustu ${code("new")} dobija listu u vlasništvo, pa dok je prepisuje, čvorove može da oslobađa. Čvor zauzima 16 bajtova (vrednost, pokazivač i poravnanje), a vrednost u nizu četiri. Za 10.000 čvorova ostaje 66 KB niza, zajedno sa rezervom, umesto 160 KB liste. U jeziku gde lista i dalje pripada nekom drugom ovo ne važi, i tada je niz zaista dodatak.</p>`],
      ["Kad nije dobar izbor", `
        <ul><li>Izvlači se samo jednom ili dvaput: ceo prepis se ne isplati. U merenju „pravljenje i jedno izvlačenje“ ovo rešenje je najsporije.</li>
        <li>Lista se menja između poziva: niz bi ostao star.</li>
        <li>Elementi stižu iz toka koji ne staje u memoriju: tada je rešenje rezervoar.</li></ul>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n), izvlačenje O(1). Za 10.000 čvorova i 10.000 poziva to je oko dvadeset hiljada koraka, a hodanje kroz listu bi tražilo oko pedeset miliona. <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${code("while let Some(node) = rest")} uzima čvor iz liste, a ${code("rest = node.next")} iz njega vadi ostatak. Kad se telo petlje završi, čvor je bez sledećeg i oslobađa se sam. Dugačka lista se tako ne briše rekurzivno.</li><li>${code("get_random")} dobija ${code("&self")}, a generator mora da promeni stanje. Zato je stanje u ${code("Cell")}, koji dozvoljava izmenu kroz običnu pozajmicu; više o tome je na stranici <a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>.</li></ul>`],
    ],
  };

  // ---------- 2. brojanje, pa hod ----------
  const walk = {
    id: "hod", tab: "2. Brojanje, pa hod", name: "Prebroj, pa hodaj do izabranog", file: "count_then_walk", technique: ["Counting"], title: "Dužina se sazna jednom, a do čvora se svaki put hoda", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Lista ostaje kakva jeste. Pri pravljenju se samo <b>prebroji</b>. Za izvlačenje se izabere redni broj, pa se ide od početka toliko koraka.",
    pro: "Bez dodatne memorije, i samo jedan slučajan broj po pozivu", con: "Svaki poziv u proseku prođe pola liste, skačući po memoriji",
    why: [["Prednost", "Kad se izvlači jednom ili dvaput, nema šta da se prepisuje."], ["Mana", "Dužina mora da se zna unapred i da se ne menja."]],
    frames({ values, seed, draws }) {
      const n = values.length, below = generator(seed), out = [], told = {}; let sum = 0;
      const f = [{ out: [], counted: 0, hl: ["let mut len = 0;"], line: "brojanje", say: `Da bi izbor bio pošten, mora se znati iz koliko se bira. Lista to ne pamti, pa se jednom prođe do kraja.` }];
      values.forEach((_, i) => f.push({ out: [], at: i, counted: i + 1, hl: ["len += 1;", "rest = &node.next;"], line: `len = ${i + 1}`, say: i === n - 1 ? `Poslednji čvor. Dužina je ${n}, i čuva se za sve kasnije pozive.` : `${i + 1}. čvor.${i === 0 ? " Vrednost nije važna, broji se samo koliko ih ima." : ""}` }));
      for (let d = 0; d < draws; d++) {
        const k = below(n);
        f.push({ out: [...out], goal: k, at: 0, counted: n, hl: ["let k = self.below(self.len);"], line: `poziv ${d + 1}: k = ${k}`, say: `Izabran je redni broj ${k} od mogućih ${n}. ${k ? `Kreće se od početka i ide ${steps(k)}.` : "To je baš prvi čvor, pa hodanja nema."}` });
        for (let i = 1; i <= k; i++) f.push({ out: [...out], goal: k, at: i, counted: n, hl: ["for _ in 0..k {", "node = node.next.as_ref().expect("], line: `poziv ${d + 1}: korak ${i} od ${k}`, say: i === k ? `Posle ${k}. koraka hod staje.` : `Korak ${i}.${never(told, "walk", " Preko međučvorova mora da se pređe, jer samo prethodni zna gde je sledeći.")}` });
        sum += k; out.push(values[k]);
        f.push({ out: [...out], goal: k, at: k, hit: true, counted: n, hl: ["node.val"], line: `poziv ${d + 1}: ${show(values[k])}`, say: `Vraća se vrednost ovog čvora, ${show(values[k])}.` });
      }
      f.push({ out: [...out], answer: [...out], counted: n, done: true, hl: ["len: usize,"], line: `koraka u hodu: ${sum}`, say: `Koraka kroz listu posle brojanja: ${sum}. U proseku je to ${code("(n − 1)/2")} po pozivu, a sledeći poziv kreće opet od početka.` });
      return f;
    },
    draw(f, { values, draws }) {
      const n = values.length, m = [center("t", 28, f.line), ...chain(values, 90, (i) => (i === f.at ? (f.hit ? "found" : "active") : f.goal == null ? (i < f.counted && !f.done ? "seen" : "idle") : i < f.at ? "compare" : "idle"))];
      if (f.goal != null) m.push(mark.text("g", mid(f.goal, n), 76, `k = ${f.goal}`, { anchor: "middle", size: 14, cls: "strong" }));
      return [...m, ...drawn(f, 172, draws)];
    },
    article: [
      ["Ideja", `<p>Ravnomeran izbor traži samo dužinu i jedan slučajan broj. Dužina se ne menja između poziva, pa se broji jednom. Ostaje hod do izabranog čvora.</p>`],
      ["Zašto je pošteno", `<p>Redni broj k je ravnomeran između 0 i n − 1, a do svakog čvora vodi tačno jedan broj koraka. Od istog semena ovo rešenje bira iste čvorove kao prepis u niz, i test to proverava za sve dužine do 200.</p>`],
      ["Zašto je hod skuplji nego što izgleda", `<p>Kod niza procesor unapred učita susedne brojeve. Kod liste adresu sledećeg čvora sazna tek kad pročita prethodni. Dok su čvorovi u memoriji jedan iza drugog, razlika je mala. Kad su razbacani, a u programu koji dugo radi često jesu, svaki korak može da čeka na memoriju. U poređenju su oba rasporeda.</p>`],
      ["Kad je ovo najbolje", `<p>Kad lista mora da ostane, kad joj je dužina poznata i kad se izvlači retko. U merenju „pravljenje i jedno izvlačenje“ je brže od rezervoara na kratkim listama, a na dugim su blizu: ovde se prolazi u proseku jednom i po, ali bez bacanja za svaki čvor.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n), izvlačenje O(n), u proseku pola liste. Za najveći ulaz, 10.000 poziva nad 10.000 čvorova, to je oko pedeset miliona koraka. <b>Memorija, O(1)</b> preko same liste.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("let mut rest = &head")} je pozajmica koja se pomera duž liste. Vlasnik ostaje ${code("head")}, pa se posle brojanja može smestiti u strukturu.</li><li>${concept("as-mut-i-as-ref", "as_ref")} od ${code("&Option<Box<ListNode>>")} pravi ${code("Option<&Box<ListNode>>")}, pa ${code("expect")} ne iznosi čvor iz liste.</li></ul>`],
    ],
  };

  // ---------- 3. rezervoar ----------
  const pool = {
    id: "rezervoar", tab: "3. Reservoir sampling", name: "Reservoir sampling", file: "reservoir", technique: ["Reservoir sampling"], title: "Čuva se jedan čvor, a i-ti ga zameni sa šansom 1/i", height: 280,
    time: "O(n)", space: "O(1)",
    lead: "Dužina nije potrebna. Ide se redom i u svakom trenutku se čuva <b>jedan</b> čvor. Kad stigne i-ti, on zameni sačuvanog sa šansom <b>1/i</b>. Ma gde da se lista završi, izbor je pošten.",
    pro: "Radi i kad se dužina ne zna, i kad elementi samo prolaze", con: "Svaki poziv čita celu listu i baca po jedan slučajan broj za svaki čvor posle prvog",
    why: [["Prednost", "Jedino od rešenja koje ne mora ni da prebroji ni da sačuva listu."], ["Mana", "Slučajan broj po čvoru je skuplji od samog koraka kroz listu."]],
    frames({ values, seed, draws }) {
      const n = values.length, below = generator(seed), out = [], told = {}, f = [{ out: [], kept: null, hl: ["    head: Option<Box<ListNode>>,"], line: "…", say: `Pri pravljenju se ne radi ništa: ni brojanje ni prepisivanje. Čuva se samo početak liste.` }];
      for (let d = 0; d < draws; d++) {
        let kept = 0;
        f.push({ out: [...out], at: 0, kept, fresh: true, hl: ["let mut kept = first.val;"], line: `poziv ${d + 1}: viđen je 1 čvor`, say: `${d + 1}. poziv kreće od početka. Prvi čvor se čuva bez bacanja: dok je jedini, šansa mu je 1.` });
        for (let i = 1; i < n; i++) {
          const hit = below(i + 1), took = hit === 0;
          if (took) kept = i;
          f.push({ out: [...out], at: i, kept, fresh: took, dice: hit, seen: i + 1, hl: took ? ["if self.below(seen) == 0 {", "kept = node.val;"] : ["if self.below(seen) == 0 {"], line: `poziv ${d + 1}: viđeno čvorova ${i + 1}, šansa novog 1/${i + 1}`,
            say: `Bačen je broj od 0 do ${i}, i pao je ${hit}. ${took ? `Nula znači da novi ulazi: čuva se <b>${show(values[i])}</b>.${never(told, "in", " Prethodni je zaboravljen, i ne može da se vrati.")}` : `Nije nula, pa ostaje ${show(values[kept])}.${never(told, "stay", ` Nula je jedna od ${i + 1} mogućnosti, dakle šansa novog je ${code(`1/${i + 1}`)}.`)}`}${i === n - 1 ? " Lista je pri kraju, i to se tek sada saznaje." : ""}` });
        }
        out.push(values[kept]);
        f.push({ out: [...out], kept, end: true, hl: ["while let Some(node) = rest {"], line: `poziv ${d + 1}: ${show(values[kept])}`, say: `Nema više čvorova. Vraća se sačuvani, ${show(values[kept])}. ${n === 1 ? "Bio je jedini, pa nijedno bacanje nije bilo potrebno." : `Svaki od ${n} je imao šansu ${code(`1/${n}`)}, iako dužina nigde nije bila poznata unapred.`}` });
      }
      f.push({ out: [...out], answer: [...out], done: true, kept: null, hl: ["let mut seen = 1;"], line: `bačeno slučajnih brojeva: ${draws * (n - 1)}`, say: `Po pozivu je ${n - 1} ${plural(n - 1, "bacanje", "bacanja", "bacanja")}, prema jednom u prethodna dva rešenja. To je cena toga što se dužina ne zna. Zašto su šanse tačno jednake, pokazuje sledeća kartica.` });
      return f;
    },
    draw(f, { values, draws }) {
      const n = values.length, m = [center("t", 28, f.line), ...chain(values, 50, (i) => (i === f.at ? (f.fresh ? "found" : "active") : i === f.kept ? "seen" : "idle"))];
      m.push(label("kl", 40, 144, "sačuvano"), mark.cell("kept", 120, 122, 54, 34, f.kept == null ? "" : show(values[f.kept]), { size: 16, state: f.kept == null ? "ghost" : f.fresh || f.end ? "found" : "seen" }));
      if (f.dice != null) {
        m.push(label("dl", 230, 144, "bačeno"), ...range(f.seen).map((i) => mark.cell("d" + i, 296 + i * 44, 122, 38, 34, String(i), { size: 14, state: i === f.dice ? (i === 0 ? "found" : "active") : i === 0 ? "seen" : "ghost" })), label("dn", 296, 180, "samo 0 znači zamenu", { size: 13 }));
      }
      return [...m, ...drawn(f, 222, draws)];
    },
    article: [
      ["Ideja", `<p>Umesto da se prvo sazna n, pa izabere čvor, izbor se <b>popravlja</b> dok lista teče. Posle svakog čvora ono što je sačuvano je pošten izbor od svega što je do tada viđeno. Kad se lista završi, izbor je već gotov. Postupak se zove ${concept("rezervoarsko-uzorkovanje", "reservoir sampling")}, a ovo je njegov najmanji slučaj, sa jednim mestom.</p>`],
      ["Zašto baš 1/i", `<p>Posle i čvorova svaki treba da ima šansu 1/i, dakle i onaj koji je upravo stigao. Zato on mora da uđe baš sa šansom 1/i. Pokazuje se da je tada i svim ranijim šansa spala tačno na 1/i. Račun i slika su u kartici ${code("Ista šansa")}.</p>`],
      ["Zamka: stalna šansa", `<p>Novčić za svaki čvor (šansa uvek 1/2) izgleda jednako dobro, a poslednjem čvoru daje polovinu svih izvlačenja. Druga česta greška je bacanje iz i − 1 mogućnosti umesto iz i. Tada drugi čvor uvek zameni prvog, i prvi nikad ne može da bude izvučen.</p>`],
      ["Kad je ovo pravi izbor", `<p>Kad se podaci čitaju redom i ne čuvaju: redovi dnevnika, poruke iz reda, odgovor baze koji stiže deo po deo. Tada prva dva rešenja nisu moguća, jer nema čemu da se vrati. Kod liste koja je već u memoriji to preimućstvo ne vredi ništa, a cena ostaje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po pozivu, sa n − 1 slučajnih brojeva. Za najveći ulaz to je sto miliona bacanja. <b>Memorija, O(1).</b> Uzastopni pozivi ne pomažu jedan drugom: svaki kreće iznova.</p>`],
      ["Manje bacanja", `<p>Umesto da se baca za svaki čvor, može jednim bacanjem da se izračuna koliko čvorova redom neće ući. Očekivani broj zamena je samo oko ln n, pa za 10.000 čvorova bude desetak umesto hiljada bacanja. Hod kroz listu ipak ostaje. Postupak je na stranici ${reservoir("l", "Reservoir sampling")}, kao Algoritam L.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("while let Some(node) = rest")} nad pozajmicom ${code("&Option<Box<ListNode>>")} daje ${code("node")} kao pozajmicu, pa lista ostaje cela za sledeći poziv.</li><li>Čuva se vrednost, a ne pokazivač na čvor, jer je ${code("i32")} manji i nema šta da se pozajmljuje.</li></ul>`],
    ],
  };

  // ---------- 4. ista šansa ----------
  const PBASE = 268, PTALL = 160;
  const answers = (input) => copy.frames(input).at(-1).answer;
  const proof = {
    id: "ista_sansa", tab: "Ista šansa", title: "Zašto 1/i svima ostavi jednako, a novčić ne", height: 330,
    lead: "Stupac je šansa da je baš taj čvor sačuvan, računata preko <b>svih</b> mogućih bacanja. Novi uzme 1/i, a svaki stari izgubi tačno toliko da se svi izjednače.",
    frames(input) {
      const n = input.values.length, f = [{ i: 1, p: [1], say: `Viđen je samo prvi čvor. On je sačuvan sigurno, pa mu je šansa 1.` }];
      for (let i = 2; i <= n; i++) f.push({ i, p: Array(i).fill(1 / i), was: 1 / (i - 1), say: i === 2 ? `Drugi čvor ulazi sa šansom ${code("1/2")}. Prvi ostaje samo ako drugi ne uđe, dakle ${code("1 · 1/2 = 1/2")}. Isprekidana crta je visina pre ovog čvora.` : i === 3 ? `Treći ulazi sa ${code("1/3")}. Raniji su bili na ${code("1/2")} i prežive sa ${code("2/3")}: ${code("1/2 · 2/3 = 1/3")}. <b>Dvojka se skratila</b>, i opet su svi jednaki.` : `${i}. ulazi sa ${code(`1/${i}`)}, a raniji: ${code(`1/${i - 1} · ${i - 1}/${i} = 1/${i}`)}.${i === 4 ? " Isto skraćivanje radi u svakom koraku, pa pravilo važi za listu bilo koje dužine." : ""}${i === n ? " Lista se ovde završila, i svi su jednaki." : ""}` });
      const coin = range(n).map((i) => (i === 0 ? 0.5 ** (n - 1) : 0.5 ** (n - i)));
      f.push({ i: n, coin: true, p: coin, was: 1 / n, say: n === 1 ? `Sa jednim čvorom ni pogrešno pravilo ne može da pogreši.` : n === 2 ? `Novčić za svaki čvor ovde daje isto, jer je i ${code("1/i")} baš polovina. Test sa dva čvora zato ne bi otkrio grešku.` : `<b>Pogrešno pravilo:</b> novčić, uvek 1/2. Poslednji čvor dobija polovinu, pretposlednji četvrtinu, a prvi ${code(`1/${2 ** (n - 1)}`)}. Crta je ${code(`1/${n}`)}, gde bi trebalo da budu svi.` });
      f.push({ i: n, p: Array(n).fill(1 / n), done: true, answer: answers(input), say: `Sa šansom ${code("1/i")} svi čvorovi završe na ${code(`1/${n}`)}. Kasniji ulaze teže, ali raniji moraju da prežive više zamena, i to dvoje se tačno poništi.` });
      return f;
    },
    draw(f, { values }) {
      const n = values.length, m = [center("t", 28, f.coin ? "novčić: šansa novog je uvek 1/2" : f.done ? `na kraju: svako 1/${n}` : `viđeno čvorova: ${f.i}, šansa novog 1/${f.i}`)];
      values.forEach((v, i) => m.push(mark.cell("n" + i, X(i, n), 286, NW, 34, show(v), { size: 15, state: i >= f.i ? "ghost" : i === f.i - 1 && !f.done && !f.coin ? "active" : "idle" })));
      f.p.forEach((p, i) => {
        const h = Math.max(2, p * PTALL), d = f.coin ? (i === 0 ? 2 ** (n - 1) : 2 ** (n - i)) : f.i;
        m.push(mark.cell("b" + i, X(i, n), PBASE - h, NW, h, "", { over: true, state: f.coin ? (p > 1 / n + 1e-9 ? "compare" : p < 1 / n - 1e-9 ? "active" : "found") : "found" }), mark.text("bt" + i, mid(i, n), PBASE + 14, d === 1 ? "1" : `1/${d}`, { anchor: "middle", size: 13 }));
      });
      if (f.was && f.was !== 1) m.push(mark.link("was", X(0, n) - 16, PBASE - f.was * PTALL, X(n - 1, n) + NW + 16, PBASE - f.was * PTALL, { state: "ghost" }));
      return m;
    },
    article: [
      ["Dokaz", `
        <p>Tvrdnja: posle i čvorova svaki od njih je sačuvan sa šansom 1/i. Za i = 1 je očigledno. Neka važi za i − 1. Kad stigne i-ti:</p>
        <pre>novi        ulazi sa šansom              1/i
stari       bio je sačuvan               1/(i − 1)
            novi nije ušao               (i − 1)/i
            zajedno                      1/(i − 1) · (i − 1)/i = 1/i</pre>
        <p>Pošto tvrdnja važi posle svakog čvora, važi i posle poslednjeg, ma koliko ih bilo. Zato dužina ne mora da se zna.</p>`],
      ["Isto to, ceo put odjednom", `<p>Čvor j na kraju ostaje ako je ušao i ako posle njega niko nije ušao: ${code("1/j · j/(j+1) · (j+1)/(j+2) · … · (n−1)/n")}. Svaki brojilac skrati imenilac ispred sebe, i ostane ${code("1/n")}, bez obzira na j.</p>`],
      ["Provera nabrajanjem", `<p>Bacanja za listu od n čvorova ima ukupno ${code("2 · 3 · … · n = n!")}, i sva su jednako verovatna. Test prolazi sva za n do 8 i broji koji čvor ostane. Svaki izađe tačno ${code("(n − 1)!")} puta. Za razliku od merenja na slučajnim izvlačenjima, ovde nema odstupanja: jednakost je tačna.</p>`],
      ["Zašto novčić vara", `<p>Sa šansom 1/2 kasni čvorovi ne plaćaju ništa za to što su stigli kasno: ulaze jednako lako, a mora da ih preživi manje njih. Pravilo ${code("1/i")} je tačno ona šansa koja to nadoknađuje. Slična greška, sa istim uzrokom, postoji i kod mešanja niza; vidi zadatak ${problem("0384", "shuffle_an_array", "zamka", "Shuffle an Array")}.</p>`],
      ["Više od jednog mesta", `<p>Ako treba izabrati k čvorova, i-ti ulazi sa šansom k/i i zameni slučajnog od sačuvanih. Dokaz je isti. Opšti oblik, sa slikom i dve pogrešne varijante, je na stranici ${reservoir("zadatak", "Reservoir sampling")}.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 382, title: "Linked List Random Node", difficulty: "Srednje", url: "https://leetcode.com/problems/linked-list-random-node/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Vrednost slučajnog čvora povezane liste, svaki sa istom šansom, i kad se dužina ne zna.",
      topics: ["Linked list", "Math", "Random numbers"],
      techniques: ["Auxiliary array", "Counting", "Reservoir sampling"],
      structures: ["Linked list", "Vec"],
      rust: ["Option<Box<T>>", "as_mut and as_ref", "impl and methods", "while let", "wrapping_add", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "list", label: "lista", size: 30 }, { id: "draws", label: "izvlačenja", size: 4 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "Ista vrednost u dva čvora", values: { list: "12, 7, 7, 30, 5, 18", draws: "2", seed: "5" } },
        { label: "LeetCode primer", values: { list: "1, 2, 3", draws: "3", seed: "2" } },
        { label: "Jedan čvor", values: { list: "42", draws: "2", seed: "1" } },
        { label: "Dva čvora: ni novčić ne greši", values: { list: "3, 9", draws: "3", seed: "6" } },
        { label: "Osam čvorova", values: { list: "-5, 0, 11, 24, 8, -30, 16, 2", draws: "1", seed: "9" } },
      ],
      parse(q) {
        const parts = q.list.replace(/[[\]]/g, "").split(/[,\s]+/).filter(Boolean);
        if (!parts.length || parts.length > MAX) throw new Error(`lista: od 1 do ${MAX} brojeva, razdvojenih zarezom.`);
        const values = parts.map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`lista: „${LC.esc(t)}“ nije ceo broj.`);
          const v = Number(t) || 0;
          if (Math.abs(v) > 999) throw new Error("lista: za prikaz su brojevi od −999 do 999.");
          return v;
        });
        const draws = Number(q.draws), seed = Number(q.seed);
        if (!Number.isInteger(draws) || draws < 1 || draws > MAX_DRAWS) throw new Error(`izvlačenja: od 1 do ${MAX_DRAWS}.`);
        if (!Number.isInteger(seed) || seed < 0 || seed > 999999) throw new Error("seme: ceo broj od 0 do 999999.");
        return { values, draws, seed };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), span = [3, 40, 999][r(3)];
        return { values: range(1 + r(MAX)).map(() => r(2 * span + 1) - span), draws: 1 + r(MAX_DRAWS), seed: r(1000) };
      },
      /** Nezavisno od scena: traženi broj izvlačenja, i svaka vrednost je iz liste. */
      valid: ({ values, draws }, got) => got.length === draws && got.every((v) => values.includes(v)),
    },
    scenes: [task, copy, walk, pool, proof],
    compare: {
      nLabel: "čvorova",
      layouts: [["draw", "jedno izvlačenje"], ["scattered", "razbacani čvorovi"], ["once", "pravljenje i jedno izvlačenje"]],
      benchNote: "U prva dva rasporeda se meri samo <code>get_random</code>, a lista je već data. Razlika je u tome da li su čvorovi u memoriji jedan iza drugog. U trećem se meri <code>new</code> zajedno sa jednim izvlačenjem; kod prepisa u niz je tu i oslobađanje svih čvorova, a druga dva ih oslobađaju kasnije, van merenja. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: prepis u niz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const d = at("draw", 10000), s = at("scattered", 10000), o = at("once", 10000), o1 = at("once", 10);
        const names = { count_then_walk: "brojanje pa hod", reservoir: "rezervoar" }, kinds = { draw: "jedno izvlačenje", scattered: "razbacani čvorovi", once: "pravljenje i jedno izvlačenje" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((r) => r[v] < r.copy_to_vec * 0.95); return rows.length ? [`${names[v]}, ${kinds[k]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[v])} prema ${t(r.copy_to_vec)})`).join(", ")}`] : []; }));
        const pay = Math.max(2, Math.ceil((o.copy_to_vec - (o.count_then_walk - d.count_then_walk)) / d.count_then_walk));
        return `<p>Zadatak dozvoljava 10.000 poziva nad istom listom, pa odlučuje cena jednog izvlačenja. Prepis u niz je jedini sa O(1): za 10.000 čvorova ${t(d.copy_to_vec)}, prema ${t(d.count_then_walk)} za hod i ${t(d.reservoir)} za rezervoar.</p>
        <ul><li><b>Zašto ne brojanje pa hod:</b> svaki poziv u proseku prođe pola liste. Kad su čvorovi razbacani po memoriji, jedno izvlačenje iz 10.000 traje ${t(s.count_then_walk)}, a iz niza i dalje ${t(s.copy_to_vec)}.</li>
        <li><b>Zašto ne rezervoar:</b> prolazi celu listu i baca slučajan broj za svaki čvor, pa je ${x(d.reservoir, d.count_then_walk)} puta sporiji i od hoda. Njegova prednost, da ne mora da zna dužinu, ovde ne treba.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li>
        <li><b>Kad se prepis isplati:</b> za 10.000 čvorova pravljenje i jedno izvlačenje traju ${t(o.copy_to_vec)}, prema ${t(o.count_then_walk)} za brojanje i hod, a za deset čvorova ${t(o1.copy_to_vec)} prema ${t(o1.count_then_walk)}. Razlika se za dugu listu, po ovom merenju, vrati posle otprilike ${num(pay)} izvlačenja.</li></ul>
        <p>Odgovor na dodatno pitanje iz zadatka, ogromna lista nepoznate dužine bez dodatne memorije, jeste rezervoar. Tamo nije najbrži, nego jedini moguć.</p>`;
      },
      article: [
        ["Tri rešenja, tri pretpostavke", `
          <table><thead><tr><th>rešenje</th><th>pravljenje</th><th>izvlačenje</th><th>bacanja</th><th>šta mora da važi</th></tr></thead><tbody>
          <tr><td>prepis u niz</td><td>O(n)</td><td>O(1)</td><td>1</td><td>vrednosti staju u memoriju</td></tr>
          <tr><td>brojanje pa hod</td><td>O(n)</td><td>O(n)</td><td>1</td><td>lista može da se pročita ponovo</td></tr>
          <tr><td>rezervoar</td><td>O(1)</td><td>O(n)</td><td>n − 1</td><td>ništa; dovoljan je jedan prolaz</td></tr></tbody></table>
          <p>Odozgo nadole se traži sve manje, a plaća sve više.</p>`],
        ["Kad lista raste između poziva", `<p>Ako se na listu stalno dodaje, a izvlači retko, rezervoar je jedini koji ne čuva ništa što može da zastari. Kad se i dodaje i izbacuje i izvlači često, prava struktura nije lista, nego niz sa mapom mesta iz zadatka ${problem("0380", "insert_delete_getrandom_o1", "niz_i_mapa", "Insert Delete GetRandom O(1)")}.</p>`],
        ["Jedan prolaz može da posluži više poziva", `<p>Ako se unapred zna da treba m nezavisnih izvlačenja, rezervoar može da čuva m vrednosti i da za svaku baca posebno, sve u istom prolazu. Lista se tada čita jednom umesto m puta. Zadatak traži odgovor odmah posle svakog poziva, pa to ovde ne pomaže.</p>`],
        ["Gde je ovo u stvarnim programima", `<p>Slučajan red iz velikog fajla, bez učitavanja celog. Slučajna poruka za proveru iz toka koji ne prestaje. Uzorak zahteva koji se šalje na analizu. U svim tim slučajevima podaci prolaze jednom, i ne zna se kad će stati.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rezervoar sa preskakanjem</b> (Algoritam L) je ista zamisao sa manje bacanja, i dalje O(n) zbog hoda. Obrađen je na stranici ${reservoir("l", "Reservoir sampling")}.</li>
          <li><b>Niz pokazivača na čvorove</b> umesto vrednosti je varijanta prvog rešenja. Ima smisla kad su podaci u čvoru veliki ili se menjaju. Ovde je vrednost manja od pokazivača.</li>
          <li><b>Preskoci po listi</b>, na primer pokazivač na svaki stoti čvor, spuštaju hod na najviše sto koraka uz malo memorije. To je između prva dva rešenja, a nijedno ograničenje ga ne traži.</li></ul>`],
      ],
    },
  });
})();
