// Valid Parentheses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const PAIR = { "(": ")", "[": "]", "{": "}" };
  const S = 50, STEP = 60;
  const isOpen = (c) => c in PAIR;
  const code = (t) => `<code>${t}</code>`;
  const x = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + i * STEP;
  const mid = (i, n) => x(i, n) + S / 2;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (s, y, state) => [...s].map((c, i) => mark.cell("s" + i, x(i, s.length), y, S, S, c, { size: 24, sub: i, state: state(i) }));
  const count = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many}`;

  /** Nezavisno od scena: kom mestu pripada koja zagrada i gde, ako igde, pukne. */
  function analyse(s) {
    const pairs = [];
    const go = (i) => {
      // Vraća mesto iza celih grupa, ili { bad, why }.
      while (i < s.length && isOpen(s[i])) {
        const end = go(i + 1);
        if (typeof end !== "number") return end;
        if (end === s.length) return { open: i, bad: end, why: "missing" };
        if (s[end] !== PAIR[s[i]]) return { open: i, bad: end, why: "kind" };
        pairs.push([i, end]);
        i = end + 1;
      }
      return i;
    };
    const end = go(0);
    if (typeof end !== "number") return { ok: false, pairs, ...end };
    return end === s.length ? { ok: true, pairs } : { ok: false, pairs, bad: end, why: "extra" };
  }

  /** Stek kao red polja; vrh je desno. items: [ključ, znak]. */
  function stackRow(items, y, top, name = "stek", empty = "prazan") {
    const m = [label("stackl", y + 30, name)];
    items.forEach(([key, c], k) => m.push(mark.cell("k" + key, 120 + k * 56, y, 48, 46, c, { size: 22, state: k === items.length - 1 ? top : "seen" })));
    if (items.length) m.push(mark.pointer("top", 144 + (items.length - 1) * 56, y + 56, "vrh", { state: "active" }));
    else m.push(mark.text("stacke", 120, y + 30, empty, { cls: "label", size: 15 }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Dat je tekst sastavljen samo od zagrada. Da li se svaka otvorena zatvara istom vrstom, i to ispravnim redom?",
    frames({ s }) {
      const a = analyse(s), f = [], opens = [...s].filter(isOpen).length;
      f.push({ say: `Ulaz je tekst od ${count(s.length, "znaka", "znaka", "znakova")}. Svaki je otvorena ili zatvorena zagrada, jedne od tri vrste. Svaka otvorena mora da dobije svoj par, i nijedna zatvorena ne sme da ostane bez njega.` });
      f.push({ colors: true, text: `otvorenih ${opens}, zatvorenih ${s.length - opens}`, say: `Plavo su otvorene, a narandžasto zatvorene. ${opens * 2 === s.length ? "Ima ih podjednako, ali to nije dovoljno: važan je i redosled." : "Nema ih podjednako, pa neka sigurno ostaje bez para."}` });
      a.pairs.forEach(([i, j], k) => {
        if (k < 3) f.push({ pairs: a.pairs.slice(0, k + 1), say: k === 0 ? `Prvi par koji se zatvara su mesta ${i} i ${j}, ${code(s[i] + " " + s[j])}. Zatvorena zagrada uvek pripada <b>poslednjoj</b> otvorenoj koja još čeka.` : `Zatim ${code(s[i] + " " + s[j])} na mestima ${i} i ${j}. ${j - i > 1 ? "Sve što je između njih već je upareno." : ""}` });
      });
      if (a.ok) f.push({ pairs: a.pairs, all: true, answer: "true", text: "true", say: "Svaka zagrada ima par, a lukovi se nigde ne ukrštaju. Jedan par je uvek ili ceo unutar drugog ili ceo pored njega. Odgovor je <code>true</code>." });
      else f.push({ pairs: a.pairs, bad: a.open != null ? [a.open, a.bad] : [a.bad], answer: "false", text: "false",
        say: `${a.why === "kind" ? `Na mestu ${a.bad} stoji ${code(s[a.bad])}, a poslednja otvorena je ${code(s[a.open])} na mestu ${a.open}. Vrste se ne slažu.` : a.why === "missing" ? `Tekst je gotov, a ${code(s[a.open])} na mestu ${a.open} nema svoj par.` : `Na mestu ${a.bad} se zatvara ${code(s[a.bad])}, a nijedna otvorena ne čeka.`} Odgovor je <code>false</code>, bez obzira na ostatak teksta.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, paired = new Set((f.pairs ?? []).flat());
      const m = [counter(`dužina teksta: ${n}`)];
      (f.pairs ?? []).forEach(([i, j]) => m.push(mark.arc("p" + i, mid(i, n), mid(j, n), 138, { state: "found" })));
      return [...m, ...row(s, 146, (i) => (f.bad?.includes(i) ? "compare" : paired.has(i) ? "found" : f.colors ? (isOpen(s[i]) ? "active" : "compare") : "idle")), ...formula(265, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zagrade su kao kutije. Kutija otvorena unutar druge mora da se zatvori pre nje, i to svojim poklopcem. Treba proveriti da li su na kraju sve zatvorene, i da li je usput red bio ispravan.</p>
        <p>Primeri sa LeetCode-a:</p>
        <table><thead><tr><th>Tekst</th><th>Odgovor</th><th>Zašto</th></tr></thead><tbody>
        <tr><td><code>()[]{}</code></td><td>true</td><td>tri para, jedan pored drugog</td></tr>
        <tr><td><code>([])</code></td><td>true</td><td>jedan par unutar drugog</td></tr>
        <tr><td><code>(]</code></td><td>false</td><td>vrste se ne slažu</td></tr>
        <tr><td><code>([)]</code></td><td>false</td><td>parovi se ukrštaju</td></tr></tbody></table>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 10.000 znakova.</b></li>
        <li><b>U njemu su samo znakovi <code>()[]{}</code>.</b> Čim znak nije otvorena zagrada, sigurno je zatvorena. Svaki je jedan bajt.</li></ul>`],
      ["Zašto brojanje nije dovoljno", `
        <p>Prva pomisao je da se izbroje otvorene i zatvorene. To propada već na <code>)(</code>. Ako se uz to pazi da zatvorenih nikad ne bude više, rešenje radi, ali samo za <b>jednu</b> vrstu zagrada.</p>
        <p>Sa tri vrste ne pomažu ni tri odvojena brojača. U tekstu <code>([)]</code> je svaka vrsta za sebe ispravna, a celina nije. Mora se znati i <b>kojim redom</b> su zagrade otvorene.</p>`],
      ["Poslednja otvorena, prva zatvorena", `
        <p>Sve što je otvoreno kasnije mora da se zatvori ranije. Podaci koji se vade obrnutim redom od onog kojim su stigli čuvaju se na <a href="../../concepts/stek.html">steku</a>. Zato je ovo školski primer za tu strukturu. Rešenja se razlikuju po tome gde se stek nalazi: u posebnom nizu, u pozivima funkcije ili u samom ulazu.</p>`],
      ["Tri načina da tekst bude neispravan", `
        <ul><li><b>Pogrešna vrsta:</b> <code>(]</code>.</li>
        <li><b>Zatvorena bez otvorene:</b> <code>())</code>. Ko tada čita vrh praznog steka, dobija prekid programa.</li>
        <li><b>Otvorena bez zatvorene:</b> <code>(()</code>. Greška se vidi tek posle poslednjeg znaka, pa se završna provera lako zaboravi.</li></ul>`],
    ],
  };

  // ---------- 1. brisanje parova ----------
  const removePairs = {
    id: "brisanje", tab: "1. Brisanje parova", name: "Brisanje parova", file: "remove_pairs", title: "Briši susedne parove dok ih ima", height: 300,
    time: "O(n²)", space: "O(n)",
    lead: "U ispravnom tekstu uvek postoji otvorena zagrada koja stoji odmah uz svoj par. Kad se takvi parovi obrišu, ostane kraći ispravan tekst, pa se postupak ponavlja.",
    pro: "Bez ikakvog steka; kod je skoro rečenica", con: "Za duboko ugnežđene zagrade svaki krug skine samo jedan sloj",
    why: [["Prednost", "Potrebna je samo zamena dela teksta, koju ima svaki jezik."], ["Mana", "U svakom krugu se ceo tekst čita i prepisuje po tri puta."]],
    frames({ s }) {
      const f = [];
      let left = [...s].map((_, i) => i), round = 0;
      const text = () => left.map((i) => s[i]).join("");
      f.push({ left, round, hl: ["let mut text = s"], say: "Tekst je u vlasništvu funkcije. U svakom krugu se iz njega brišu parovi koji stoje jedan uz drugi: prvo obli, pa uglasti, pa vitičasti." });
      for (;;) {
        round++;
        const before = left.length;
        for (const open of ["(", "[", "{"]) {
          const hit = [];
          for (let k = 0; k + 1 < left.length; k++) if (s[left[k]] === open && s[left[k + 1]] === PAIR[open]) { hit.push(left[k], left[k + 1]); k++; }
          if (!hit.length) continue;
          const hl = [open === "{" ? 'let shorter = shorter.replace("{}", "")' : 'let shorter = text.replace("()", "")'];
          f.push({ left, round, hit, hl, say: `Krug ${round}: par ${code(open + PAIR[open])} stoji jedan uz drugi${hit.length > 2 ? `, i to na ${count(hit.length / 2, "mestu", "mesta", "mesta")}` : ""}. Takav par je sigurno ispravan, jer između nema ničega.` });
          left = left.filter((i) => !hit.includes(i));
          f.push({ left, round, hl, say: `Obrisano. ${left.length ? `Ostalo je ${code(text())}. Zagrade koje su bile razdvojene sada mogu da budu susedne.` : "Nije ostalo ništa."}` });
        }
        if (left.length === before) break;
        f.push({ left, round, hl: ["text = shorter;"], say: `Krug ${round} je skratio tekst sa ${before} na ${left.length}, pa treba pokušati ponovo. ${left.length ? "" : "Sledeći krug će samo utvrditi da više nema šta da se obriše."}` });
      }
      const ok = !left.length;
      f.push({ left, round, done: true, ok, answer: String(ok), text: String(ok), hl: ["return text.is_empty();"], say: ok ? `Krug ${round} nije ništa obrisao, a tekst je prazan. Svaka zagrada je nestala zajedno sa svojim parom, pa je odgovor <code>true</code>.` : `Krug ${round} nije ništa obrisao, a ostalo je ${code(text())}. U ispravnom tekstu bi neki susedni par morao da postoji, pa je odgovor <code>false</code>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`krug ${f.round} · znakova: ${f.left.length}`)];
      // Preostali znakovi se skupljaju ka sredini, kao i u pravom tekstu.
      f.left.forEach((i, k) => m.push(mark.cell("s" + i, x(k, f.left.length), 120, S, S, s[i], { size: 24, state: f.done ? "compare" : f.hit?.includes(i) ? "found" : "idle" })));
      if (!f.left.length) m.push(mark.text("empty", W / 2, 152, "prazan tekst", { anchor: "middle", cls: "label", size: 18 }));
      m.push(mark.text("orig", W / 2, 215, `početni tekst: ${s}`, { anchor: "middle", cls: "label", size: 15 }));
      return [...m, ...formula(270, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Posmatraj najdublju zagradu u ispravnom tekstu. Unutar nje nema ničega, pa njen par stoji odmah pored. Kad se taj par izbriše, ostatak je i dalje ispravan, i u njemu opet postoji najdublja zagrada. Tako se tekst ljušti sloj po sloj, dok ne nestane.</p>`],
      ["Zašto je tačno", `
        <p>Brisanje susednog para ne može da pokvari ispravan tekst, ali ne može ni da popravi neispravan. Zato odgovor posle svakog brisanja ostaje isti. Na kraju postoje samo dve mogućnosti:</p>
        <ul><li>tekst je prazan, a prazan tekst je ispravan;</li>
        <li>tekst nije prazan, a susednih parova nema. Ispravan neprazan tekst uvek ima bar jedan, pa ovaj nije ispravan.</li></ul>`],
      ["Gde se gubi vreme", `
        <p>Za <code>((((…))))</code> je na početku samo jedan par susedan, onaj u sredini. Krug ga obriše, i tek tada sledeći postaje susedan. Za n znakova treba n / 2 krugova, a svaki iznova pročita ceo preostali tekst.</p>
        <p>Za <code>()()()</code> je dovoljan jedan krug, i još jedan da se utvrdi kraj. Brzina dakle zavisi od <b>dubine</b>, a ne samo od dužine.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju: do n / 2 krugova po najviše n znakova. Za 10.000 ugnežđenih zagrada to je oko 25 miliona pročitanih znakova po jednoj vrsti, a vrste su tri.</p>
        <p><b>Memorija, O(n)</b>, jer svaka zamena pravi nov tekst.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>replace</code> ne menja tekst, nego vraća nov <code>String</code>. Zamene koje slede jedna za drugom zato prave nekoliko privremenih tekstova.</li>
        <li><code>let shorter = shorter.replace(...)</code> uvodi novu promenljivu istog imena. Stara više nije dostupna, pa ne može da se upotrebi greškom.</li>
        <li><code>loop</code> sa <code>return</code> je prirodniji od <code>while</code>, jer se uslov za kraj zna tek usred kruga.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Grupa je zagrada, sadržaj i njen par", height: 375,
    time: "O(n)", space: "O(n)",
    lead: "Pravilo za ispravan tekst se poziva na samo sebe: unutar zagrada opet stoji ispravan tekst. Funkcija zato može da ga prati bukvalno, a pozivi koji čekaju pamte šta je otvoreno.",
    pro: "Kod je prepisano pravilo; tako se čitaju i pravi programski jezici", con: "Duboko ugnežđen tekst troši stack programa, koji je ograničen",
    why: [["Prednost", "Svaka otvorena zagrada i njen par stoje u istom krugu petlje, pa se ne mogu pomešati."], ["Opasnost", "Za stotine hiljada ugnežđenih zagrada program bi se prekinuo zbog prepunjenog stack-a."]],
    frames({ s }) {
      const n = s.length, f = [], done = new Set();
      let waiting = [], first = true, firstBack = true;
      const snap = (o) => f.push({ waiting: [...waiting], done: [...done], ...o });
      snap({ at: 0, hl: ["skip_groups(s.as_bytes())"], say: "Funkcija <code>skip_groups</code> preskače sve cele grupe sa početka teksta i vraća ono što ostane. Tekst je ispravan ako ne ostane ništa." });
      const go = (i) => {
        while (i < n && isOpen(s[i])) {
          const open = i;
          waiting.push(open);
          snap({ at: i, st: "active", hl: ["let after = skip_groups(inside)?"], say: `${code(s[i])} otvara grupu, pa mora da se zatvori sa ${code(PAIR[s[i]])}. ${first ? "Ali prvo treba preskočiti sadržaj, a on je opet niz grupa. Zato funkcija poziva samu sebe, a ovaj poziv čeka." : "Sadržaj čita nov poziv."}` });
          first = false;
          const end = go(i + 1);
          if (end == null) return null;
          const ok = s[end] === PAIR[s[open]];
          if (!ok) {
            snap({ at: end, open, st: "compare", text: end < n ? `${s[open]} … ${s[end]}` : `${s[open]} … kraj`, hl: ["rest = after.strip_prefix(&[close])?"], say: `Poziv koji je otvorio ${code(s[open])} očekuje ${code(PAIR[s[open]])}, ali ${end < n ? `tu stoji ${code(s[end])}` : "teksta više nema"}. <code>strip_prefix</code> vraća <code>None</code>, a znak <code>?</code> odmah prekida funkciju. Isto se ponavlja u svim pozivima koji čekaju.` });
            return null;
          }
          waiting = waiting.slice(0, -1); done.add(open); done.add(end);
          snap({ at: end, open, st: "found", text: `${s[open]} … ${s[end]}`, hl: ["rest = after.strip_prefix(&[close])?"], say: `${firstBack ? `${code(s[end])} nije otvorena zagrada, pa unutrašnji poziv staje i vraća ostatak. ` : ""}Poziv koji je otvorio ${code(s[open])} očekuje ${code(PAIR[s[open]])}, i baš ona je sledeća. Grupa je cela, i nastavlja se iza nje.` });
          firstBack = false;
          i = end + 1;
        }
        return i;
      };
      const end = go(0), ok = end === n;
      snap({ at: end ?? f.at(-1).at, finished: true, ok, answer: String(ok), text: String(ok), hl: ["is_some_and(|rest| rest.is_empty())"],
        say: ok ? "Prvi poziv je vratio prazan ostatak. Ceo tekst se sastoji od celih grupa, pa je odgovor <code>true</code>." : end == null ? "Rezultat je <code>None</code>, pa je odgovor <code>false</code>." : `Prvi poziv je stao na ${code(s[end])}: to nije otvorena zagrada, a nijedna ne čeka da se zatvori. Ostatak nije prazan, pa je odgovor <code>false</code>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, done = new Set(f.done);
      const m = [counter(`poziva koji čekaju: ${f.waiting.length}`)];
      m.push(...row(s, 112, (i) => (f.finished ? (f.ok ? "found" : i === f.at ? "compare" : done.has(i) ? "seen" : "idle") : i === f.at && f.st ? f.st : i === f.open ? f.st : f.waiting.includes(i) ? "active" : done.has(i) ? "dim" : "idle")));
      if (f.open != null && f.at < n) m.push(mark.arc("pair", mid(f.open, n), mid(f.at, n), 106, { state: f.st }));
      m.push(...stackRow(f.waiting.map((i) => [i, PAIR[s[i]]]), 216, f.st === "compare" ? "compare" : "active", "čekaju na", "nijedan poziv ne čeka"));
      return [...m, ...formula(345, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ispravan tekst može da se opiše jednim pravilom:</p>
        <pre>tekst  =  ništa,  ili  grupa tekst
grupa  =  ( tekst )   ili   [ tekst ]   ili   { tekst }</pre>
        <p>Pravilo za tekst se poziva na grupu, a pravilo za grupu na tekst. Kad se to prepiše u kod, dobija se <a href="../../concepts/rekurzija.html">rekurzija</a>. Petlja čita grupe koje stoje jedna pored druge, a poziv ono što je unutar njih.</p>`],
      ["Kako čitati drugi red slike", `
        <p>Prikazane su zagrade na koje pozivi čekaju. To nije niz iz programa: svaka je lokalna promenljiva <code>close</code> u svom pozivu. Pozivi se vraćaju obrnutim redom od onog kojim su nastali, pa stek dobijamo besplatno, od samog jezika.</p>`],
      ["Kako poziv zna da treba da stane", `
        <p>Naiđe na znak koji nije otvorena zagrada, ili na kraj teksta. Ne proverava da li je to ispravan par, jer i ne zna ko ga je pozvao. Samo vrati ostatak. Onaj ko je grupu otvorio zna šta očekuje, i on proverava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se skine sa početka jednom. Isečci se pritom ne kopiraju, nego se samo pomera njihov početak.</p>
        <p><b>Memorija, O(n)</b> za pozive koji čekaju. Za najdublji dozvoljen tekst je to 5.000 poziva, što staje bez problema. U programu koji čita tuđe podatke dubinu ipak treba ograničiti, jer prepunjen stack prekida ceo program, a ne vraća grešku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>split_first</code> vraća prvi element i ostatak, ili <code>None</code> ako je isečak prazan. Zato je u <code>while let</code> i uslov za kraj.</li>
        <li><code>strip_prefix(&[close])</code> vraća isečak bez tog početka, ili <code>None</code> ako tako ne počinje. Provera i pomeranje su jedan korak.</li>
        <li><a href="../../concepts/operator-upitnik.html">Znak <code>?</code></a> iza <code>Option</code> izvadi vrednost, a za <code>None</code> odmah vrati <code>None</code> iz cele funkcije. Greška se tako sama prenese kroz sve pozive.</li></ul>`],
    ],
  };

  /** Zajednički kadrovi za oba rešenja sa stekom; tekst daje `t`. */
  function stackFrames(s, t) {
    const f = [], stack = [], seen = {};
    const once = (key, long, short = "") => (seen[key] ? short : ((seen[key] = true), long));
    const snap = (o) => f.push({ stack: stack.map((e) => [...e]), ...o });
    snap({ read: -1, hl: t.startHl, say: t.start });
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (isOpen(c)) {
        stack.push([i, PAIR[c]]);
        snap({ read: i, st: "active", pushed: true, hl: t.pushHl(c), say: t.push(i, c, once) });
        continue;
      }
      const top = stack.at(-1);
      if (!top || top[1] !== c) {
        snap({ read: i, st: "compare", bad: true, hl: t.badHl, answer: "false", text: top ? `${top[1]} ≠ ${c}` : `prazno, a stiže ${c}`,
          say: `${top ? `Stiže ${code(c)}, a na vrhu je ${code(top[1])}. Poslednja otvorena zagrada je druge vrste, ${code(s[top[0]])} na mestu ${top[0]}.` : `Stiže ${code(c)}, a stek je prazan: nijedna zagrada ne čeka da se zatvori.`} Nastavak teksta to ne može da popravi, pa se odmah vraća <code>false</code>.${i + 1 < s.length ? " Ostali znakovi se i ne čitaju." : ""}` });
        return f;
      }
      stack.pop();
      snap({ read: i, st: "found", from: top[0], hl: t.popHl, text: `${top[1]} = ${c}`, say: t.pop(i, c, top, once) });
    }
    const ok = !stack.length;
    snap({ read: s.length, end: true, ok, answer: String(ok), text: String(ok), hl: t.endHl,
      say: ok ? "Tekst je pročitan, a stek je prazan. Svaka otvorena zagrada je zatvorena, pa je odgovor <code>true</code>." : `Tekst je pročitan, ali na steku ${stack.length === 1 ? "je ostala jedna zagrada" : `nisu zatvorene sve zagrade: ostalo ih je ${stack.length}`}. Nijedno poređenje nije propalo, i grešku otkriva tek ova provera. Odgovor je <code>false</code>.` });
    return f;
  }

  // ---------- 3. stek ----------
  const stack = {
    id: "stek", tab: "3. Stek", name: "Stek", file: "stack", title: "Na vrhu je zagrada koja sledeća sme da se zatvori", height: 375,
    time: "O(n)", space: "O(n)",
    lead: "Za svaku otvorenu zagradu se zapamti čime mora da se zatvori. Pošto se poslednja otvorena zatvara prva, dovoljno je gledati samo vrh.",
    pro: "Jedan prolaz, bez rekurzije; radi za bilo koju dubinu", con: "Poseban niz na heap-u, koji usput može i da raste",
    why: [["Prednost", "Staje na prvoj grešci, a o ostalim otvorenim zagradama ne mora da brine."], ["Mana", "Do pola teksta se prepisuje u drugi niz, iako je već pročitan i više ne treba."]],
    frames({ s }) {
      return stackFrames(s, {
        startHl: ["let mut expected = Vec::new()"], start: "Stek je na početku prazan: ništa nije otvoreno, pa ništa ne sme ni da se zatvori. U njega neće ići same otvorene zagrade, nego njihovi parovi, dakle ono što se <b>očekuje</b>.",
        pushHl: (c) => [`expected.push('${PAIR[c]}')`], popHl: ["if expected.pop() != Some(c)"], badHl: ["return false;"], endHl: ["expected.is_empty()"],
        push: (i, c, once) => `${code(c)} se otvara, pa na vrh ide ${code(PAIR[c])}. ${once("push", "Dok se ona ne pojavi, nijedna ranije otvorena zagrada ne sme da se zatvori.")}`,
        pop: (i, c, top, once) => `Stiže ${code(c)}, a baš ona je na vrhu. ${once("pop", `<code>pop</code> je skida sa steka, pa je par sa mesta ${top[0]} i ${i} završen. Na vrhu je sada zagrada koja je otvorena pre njega.`, `Par je sa mesta ${top[0]} i ${i}.`)}`,
      });
    },
    draw(f, { s }) {
      const n = s.length, inStack = new Set(f.stack.map(([i]) => i));
      const m = [counter(f.end ? "gotovo" : f.read < 0 ? "početak" : `znak ${f.read + 1} od ${n}`)];
      m.push(...row(s, 112, (i) => (f.end ? (f.ok ? "found" : inStack.has(i) ? "compare" : "dim") : i === f.read ? f.st : i === f.from ? "found" : inStack.has(i) ? "seen" : i < f.read ? "dim" : "idle")));
      if (f.from != null) m.push(mark.arc("pair", mid(f.from, n), mid(f.read, n), 106, { state: "found" }));
      m.push(...stackRow(f.stack, 216, f.bad || (f.end && !f.ok) ? "compare" : f.pushed ? "active" : "seen", "expected"));
      return [...m, ...formula(345, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Dok se tekst čita sleva nadesno, u svakom trenutku postoji spisak zagrada koje su otvorene a nisu zatvorene. Sledeća zatvorena sme da odgovara samo <b>poslednjoj</b> od njih. Dodaje se na kraj i skida sa kraja, a to je tačno ono što radi <a href="../../concepts/stek.html">stek</a>.</p>`],
      ["Zašto se pamti par, a ne otvorena zagrada", `
        <p>Može i jedno i drugo. Ako se čuva otvorena, pri zatvaranju treba proveriti da li se dve različite zagrade slažu, pa se tri para navode još jednom. Ako se odmah čuva očekivana, provera je obična jednakost, i vrste su nabrojane samo na jednom mestu.</p>`],
      ["Jedan uslov, dve greške", `
        <pre>if expected.pop() != Some(c) { return false; }</pre>
        <p>Kad je na vrhu druga vrsta, poredi se <code>Some(']')</code> sa <code>Some(')')</code>, i nisu jednaki. Kad je stek prazan, <code>pop</code> vraća <code>None</code>, a ni on nije jednak nijednom <code>Some</code>. Višak zatvorenih zato ne traži posebnu proveru.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog znaka važi isto: na steku su parovi svih otvorenih a nezatvorenih zagrada, od najranije do najkasnije. Otvorena ga produži, a ispravno zatvorena skine baš poslednju. Ako se zatvorena ne slaže sa vrhom, tu se dva para ukrštaju ili par ne postoji, pa tekst nije ispravan. Ako na kraju ništa nije ostalo, sve su uparene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se najviše jednom stavi na stek i jednom skine.</p>
        <p><b>Memorija, O(n).</b> Najgori slučaj su same otvorene zagrade: 10.000 znakova na steku, po četiri bajta, jer je to veličina tipa <code>char</code>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Vec</code> je ujedno i stek: <code>push</code> dodaje na kraj, a <code>pop</code> skida sa kraja. Posebna struktura ne postoji i nije potrebna.</li>
        <li>Grana <code>_</code> hvata zatvorene zagrade. To sme samo zato što zadatak garantuje da drugih znakova nema.</li>
        <li>Lak dodatak je provera <code>s.len() % 2 == 1</code> na početku: tekst neparne dužine nikad nije ispravan. Ne menja složenost, pa je u kodu nema.</li></ul>`],
    ],
  };

  // ---------- 4. stek u ulazu ----------
  const inPlace = {
    id: "u_mestu", tab: "4. Stek u ulazu", name: "Stek u samom ulazu", file: "in_place", best: true, technique: ["In-place modification"], title: "Upiši stek preko već pročitanih znakova", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Pročitan znak više nikome ne treba, a na steku nikad nema više elemenata nego što je znakova pročitano. Zato početak teksta može da posluži kao stek.",
    pro: "Isti postupak bez ijednog novog zauzimanja memorije", con: "Uništava ulaz i traži obrazloženje zašto se ne prepisuje nepročitano",
    why: [["Prednost", "Cela dodatna memorija su dva broja: gde se čita i dokle je stek."], ["Uslov", "Funkcija mora da bude vlasnik teksta. Ovde jeste, jer prima String."]],
    frames({ s }) {
      const bytes = [...s], f = stackFrames(s, {
        startHl: ["let mut top = 0"], start: "<code>into_bytes</code> pretvara tekst u niz bajtova, u istoj memoriji. Niz ima dve uloge: početak, do granice <code>top</code>, je stek, a ostatak je tekst koji tek treba pročitati. Na početku je <code>top = 0</code>, pa je stek prazan.",
        pushHl: () => ["bytes[top] = close;", "top += 1;"], popHl: ["top -= 1;"], badHl: ["return false;"], endHl: ["    top == 0"],
        push: (i, c, once) => `Pročitano je ${code(c)} sa mesta ${i}. Par, ${code(PAIR[c])}, ide na vrh steka. ${once("push", "Sme da prepiše šta god je tamo bilo: stek je uvek kraći od pročitanog dela, pa se nepročitan znak ne može izgubiti.")}`,
        pop: (i, c, top, once) => `Pročitano je ${code(c)}, i isto to je na vrhu steka. ${once("pop", "Skidanje je samo pomeranje granice <code>top</code> za jedno mesto ulevo. Znak ostaje zapisan, ali se više ne računa, i sledeći upis ide preko njega.", "Granica se pomera ulevo.")}`,
      });
      for (const k of f) {
        if (k.pushed) bytes[k.stack.length - 1] = k.stack.at(-1)[1];
        k.bytes = [...bytes]; k.top = k.stack.length;
      }
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.end ? "gotovo" : f.read < 0 ? "top = 0" : `i = ${f.read}, top = ${f.top}`)];
      m.push(label("lo", 84, "ulaz"));
      [...s].forEach((c, i) => m.push(mark.cell("o" + i, x(i, n), 58, S, 38, c, { size: 18, state: i === f.read ? f.st : i < f.read ? "dim" : "idle" })));
      m.push(label("lb", 196, "bytes"));
      f.bytes.forEach((c, i) => {
        const inside = i < f.top;
        m.push(mark.cell("b" + i, x(i, n), 164, S, S, c, { size: 24, sub: i, state: inside ? (i === f.top - 1 ? (f.bad || (f.end && !f.ok) ? "compare" : "active") : "seen") : i === f.read ? f.st : i <= f.read ? "ghost" : "idle" }));
      });
      // Granica steka: levo od nje je stek, desno su potrošeni i nepročitani znakovi.
      const tx = f.top < n ? x(f.top, n) - 5 : x(n - 1, n) + S + 5;
      m.push(mark.link("top", tx, 150, tx, 250, { state: "active" }), mark.text("topl", tx, 270, "top", { anchor: "middle", cls: "strong", size: 15 }));
      if (f.read >= 0 && f.read < n) m.push(mark.pointer("i", mid(f.read, n), 284, "i", { state: f.bad ? "compare" : "active" }));
      return [...m, ...formula(358, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje pravi poseban niz za stek. Ali pogledaj koliko on može da bude dugačak: posle i pročitanih znakova na njemu ih je najviše i. Toliko je mesta na početku teksta već potrošeno. Stek zato može da stane tamo, i nov niz nije potreban.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p>Pre čitanja znaka na mestu <code>i</code> važi <code>top ≤ i</code>. Znak se prvo pročita, a tek onda se upiše na mesto <code>top</code>. To mesto je dakle ili već pročitano ranije, ili je baš ono koje je upravo pročitano. Svaki krug poveća <code>top</code> najviše za jedan, a <code>i</code> tačno za jedan, pa odnos ostaje.</p>
        <p>Isto obrazloženje važi za svaku <a href="../../concepts/izmena-u-mestu.html">izmenu u mestu</a> gde pisanje prati čitanje.</p>`],
      ["Kako čitati sliku", `
        <p>Gornji red je početni tekst, i služi samo za poređenje: u memoriji više ne postoji. Donji red je ono što je zaista u nizu. Levo od plave linije je stek. Isprekidana polja su potrošena: u njima nešto piše, ali to više niko neće čitati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, isto kao sa posebnim stekom. Razlika je u ceni koraka: nema zauzimanja memorije ni provere da li niz treba da poraste.</p>
        <p><b>Memorija, O(1).</b> Dva broja, bez obzira na dužinu i dubinu teksta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>into_bytes()</code> preuzima memoriju teksta bez kopiranja. <code>as_bytes()</code> bi dao samo pogled, kroz koji ne može da se piše.</li>
        <li>U niz bajtova sme da se upiše bilo šta. U sam <code>String</code> ne sme, jer on mora stalno da bude ispravan UTF-8, pa Rust ne nudi običan upis po indeksu.</li>
        <li><code>match</code> ovde daje vrednost: za otvorenu zagradu njen par. Grana za zatvorenu se završava sa <code>continue</code> ili <code>return</code>, pa vrednost ne mora da da.</li>
        <li><code>top == 0 || bytes[top - 1] != c</code>: prvi uslov štiti drugi, jer bi <code>0 - 1</code> prekinulo program.</li></ul>`],
      ["Kada ovo ne treba raditi", `
        <p>Ako pozivalac tekst i dalje koristi, funkcija bi trebalo da primi <code>&str</code>. Tada nema šta da se prepiše, pa je poseban stek pravi izbor. Potpis iz zadatka predaje tekst u vlasništvo, i zato je ovde izmena bezbedna.</p>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad god se nešto otvara i zatvara, ili se vraća na poslednje započeto, u pitanju je stek. Isti obrazac je u zadacima 150 (računanje izraza), 155 (stek sa minimumom), 71 (putanja) i 739 (topliji dani).</p>
        <p>Druga pouka je opštija: pre nego što zauzmeš memoriju, proveri da li ti je neka već na raspolaganju i potrošena.</p>`],
    ],
  };

  LC.start({
    number: 20, title: "Valid Parentheses", difficulty: "Lako", url: "https://leetcode.com/problems/valid-parentheses/",
    meta: {
      date: "2026-12-13",
      card: "ugnjezdjenost",
      summary: "Proveri da li se sve zagrade zatvaraju ispravnim redom.",
      topics: ["Strings", "Recursion"],
      techniques: ["Recursion", "In-place modification", "Simulation"],
      structures: ["Stack", "String", "Vec"],
      rust: ["? operator", "as_bytes", "Slice", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Dubina i greška na kraju", values: { s: "{[()][]}(]" } },
        { label: "LeetCode 1", values: { s: "()" } },
        { label: "LeetCode 2: jedan pored drugog", values: { s: "()[]{}" } },
        { label: "LeetCode 3: druga vrsta", values: { s: "(]" } },
        { label: "LeetCode 4: jedan u drugom", values: { s: "([])" } },
        { label: "LeetCode 5: ukršteni parovi", values: { s: "([)]" } },
        { label: "Nezatvorena zagrada", values: { s: "{[](" } },
        { label: "Višak zatvorenih", values: { s: "()]()" } },
        { label: "Najveća dubina", values: { s: "([{()}])" } },
      ],
      parse(v) {
        const s = v.s.replace(/\s/g, "");
        if (!/^[()[\]{}]+$/.test(s)) throw new Error("s: dozvoljene su samo zagrade ()[]{}, bar jedna.");
        if (s.length > 10) throw new Error("s: za prikaz treba najviše 10 znakova.");
        return { s };
      },
      random(rnd) {
        // Pola ulaza je ispravno, a pola od njih ima jedan izmenjen znak.
        const n = 1 + Math.floor(rnd() * 10), any = () => "()[]{}"[Math.floor(rnd() * 6)];
        if (rnd() < 0.25) return { s: Array.from({ length: n }, any).join("") };
        const out = [], open = [], len = 2 * Math.ceil(n / 2);
        for (let left = len; left > 0; left--) {
          if (open.length === left || (open.length && rnd() < 0.5)) out.push(open.pop());
          else { const c = "([{"[Math.floor(rnd() * 3)]; out.push(c); open.push(PAIR[c]); }
        }
        if (rnd() < 0.4) out[Math.floor(rnd() * len)] = any();
        return { s: out.join("") };
      },
      /** Nezavisno od scena: regularni izraz briše susedne parove dok može. */
      valid({ s }, ans) { let t = s, u; do { u = t; t = t.replace(/\(\)|\[\]|\{\}/g, ""); } while (t !== u); return ans === String(t === ""); },
    },
    scenes: [task, removePairs, recursive, stack, inPlace],
    compare: {
      nLabel: "broj znakova",
      layouts: [["nested", "sve jedno u drugom"], ["flat", "jedno pored drugog"], ["mixed", "nasumično, ispravno"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svi ulazi su ispravni, pa se čitaju do kraja. Meri se i oslobađanje ulaznog teksta, isto kod svih. Zadatak dozvoljava najviše 10.000 znakova.",
      verdictTitle: "Izabrano: stek u samom ulazu",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => { const r = at(layout, n); return round(r[f] / r.in_place); }, m = at("mixed", 10000), us = (v) => round(v / 1000);
        return `<p>Ima istu složenost kao običan stek, a ne zauzima nikakvu dodatnu memoriju. Za 100 ugnežđenih zagrada izmereno je ${x("nested", 100, "stack")} puta brže od običnog steka i ${x("nested", 100, "recursive")} puta od rekurzije. Od brisanja parova je za 10.000 ugnežđenih zagrada brže ${x("nested", 10000, "remove_pairs")} puta.</p>
        <ul><li><b>Zašto ne brisanje parova:</b> svaki krug skida samo jedan sloj, pa vreme raste sa kvadratom dubine.</li>
        <li><b>Zašto ne rekurzija:</b> po brzini je vrlo blizu, ali dubinu ograničava stack programa, a kad se on prepuni, greška ne može da se uhvati.</li>
        <li><b>Zašto ne poseban stek:</b> isti koraci uz dodatni niz. Ako funkcija dobija <code>&str</code>, to je pravo rešenje, i najčešće se očekuje na razgovoru za posao.</li>
        <li><b>Gde izbor nije očigledan:</b> na dugom nasumičnom tekstu razlike skoro nestaju, i izabrano tada više nije najbrže. Za 10.000 znakova rekurzija traži ${us(m.recursive)}, stek ${us(m.stack)}, a izabrano rešenje ${us(m.in_place)} µs.</li></ul>`;
      },
      article: [
        ["Četiri rešenja, jedan stek", `
          <p>Tri od četiri rešenja rade isto: pamte otvorene zagrade i gledaju samo poslednju. Razlikuju se po mestu. Rekurzija ih drži u pozivima funkcije, običan stek u novom nizu, a izabrano rešenje u već pročitanom delu teksta.</p>
          <p>Brisanje parova ne pamti ništa, pa isti tekst čita iznova. To je uobičajena razmena: memorija za vreme.</p>`],
        ["Dubina je ovde drugi parametar", `
          <p>Promeni raspored na grafikonu i prati liniju brisanja parova. Kad su parovi jedan pored drugog, i ona je linearna, jer se sve obriše u prvom krugu. Kad su jedan u drugom, broj krugova je n / 2 i linija postaje dvostruko strmija.</p>
          <p>Kod ostalih broj koraka zavisi samo od dužine. Dubinu primećuje jedino običan stek: što je tekst dublji, to njegov niz više puta mora da poraste. Na kraćim tekstovima se to jasno vidi, a na dugim se raspodeli na mnogo znakova i izgubi.</p>`],
        ["Zašto je nasumičan tekst sporiji po znaku", `
          <p>Procesor unapred pogađa kojom će granom program nastaviti. Kod pravilnog teksta pogađa skoro uvek. Kod nasumičnog ne može da zna da li sledi otvorena ili zatvorena zagrada, i koje vrste, pa svako pogrešno predviđanje plaća petnaestak taktova. To je skuplje od samog rada sa stekom, i zato razlike među rešenjima tu skoro nestaju.</p>
          <p>Na kratkim tekstovima se to ne vidi, jer se isti tekst u merenju ponavlja, pa ga procesor zapamti.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Tekst je u tvom vlasništvu i više ne treba:</b> stek u samom ulazu.</li>
          <li><b>Tekst je pozajmljen (<code>&str</code>):</b> poseban stek.</li>
          <li><b>Osim provere treba i napraviti nešto od sadržaja</b>, na primer stablo izraza: rekurzija. Tako rade mnogi čitači programskih jezika.</li>
          <li><b>Samo jedna vrsta zagrada:</b> dovoljan je brojač otvorenih, bez ikakvog steka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek otvorenih zagrada.</b> Umesto očekivanog para se pamti sama otvorena, pa se pri zatvaranju proverava da li se slažu. To je treće rešenje sa drugačijom proverom, bez nove ideje.</li>
          <li><b>Brojači po vrstama.</b> Netačno: <code>([)]</code> bi prošlo kao ispravno.</li>
          <li><b>Regularni izraz.</b> Običan regularni izraz ne ume da prati neograničenu dubinu, pa bi opet morao da se primenjuje u krug, kao kod brisanja parova.</li></ul>`],
      ],
    },
  });
})();
