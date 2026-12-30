// Remove K Digits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digitsText = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const removals = (n) => `${n} ${plural(n, "brisanje", "brisanja", "brisanja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 10;

  // ---------- račun ----------
  const strip = (t) => t.replace(/^0+/, "") || "0";
  /** Mesta cifara koje ostaju, uključujući i vodeće nule: najmanja cifra u dozvoljenom delu. */
  const keptOf = (s, k) => {
    const out = [];
    for (let place = 0, start = 0; place < s.length - k; place++) {
      let at = start;
      for (let i = start + 1; i <= place + k; i++) if (s[i] < s[at]) at = i;
      out.push(at); start = at + 1;
    }
    return out;
  };
  const pick = (s, places) => places.map((i) => s[i]).join("");

  // ---------- crtanje ----------
  const CW = 56, CH = 44, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));
  const source = (s, y, look) => [...[...s].map((c, i) => mark.cell("s" + i, X(i, s.length), y, CW - 4, CH, c, { size: 21, state: look(i) })), ...index(s.length, y + CH + 15)];
  const LEFT = 236;
  const row = (key, y, name, text, look) => [label(key + "_n", LEFT - 16, y + 28, name, { anchor: "end" }), ...[...text].map((c, i) => mark.cell(key + i, LEFT + i * 48, y, 44, CH, c, { size: 20, state: look(i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Obriši k cifara, a neka ostane što manji broj", height: 300,
    lead: "Iz broja se briše tačno <b>k</b> cifara. Preostale ne menjaju redosled. Traži se najmanji broj koji tako može da nastane, bez nula na početku.",
    frames({ s, k }) {
      const n = s.length, keep = n - k, kept = keptOf(s, k), raw = pick(s, kept), ans = strip(raw), f = [];
      f.push({ say: `Broj ima ${digitsText(n)}, a briše se ${k}. ${plural(keep, "Ostaje", "Ostaju", "Ostaje")} ${digitsText(keep)}, ma koje se izabrale. ${keep ? "Svi kandidati su zato iste dužine, i manji je onaj koji na prvom različitom mestu ima manju cifru." : "Kad se obriše sve, odgovor je po dogovoru nula."}` });
      if (keep) {
        const big = range(n).sort((x, y) => s[y] - s[x] || x - y).slice(0, k), rest = range(n).filter((i) => !big.includes(i)), t = strip(pick(s, rest));
        f.push({ kept: rest, text: pick(s, rest), name: "bez najvećih", say: `Prva pomisao je da se obrišu najveće cifre: ${big.map((i) => s[i]).join(", ")}. Ostaje ${b(t)}. ${t === ans ? "Ovde je to slučajno i najmanji broj, ali kao pravilo ne važi." : `Može i manje: velika cifra na kraju skoro da ne smeta, a na početku odlučuje o svemu.`}` });
        const tail = range(keep), t2 = strip(pick(s, tail));
        f.push({ kept: tail, text: pick(s, tail), name: "bez kraja", say: `Druga pomisao je da se odseče kraj. Ostaje ${b(t2)}. ${t2 === ans ? "Ovde je to najbolje: nijedno drugo brisanje ne bi dovelo manju cifru bliže početku." : "Ni to nije najmanje: mesta na početku i dalje drže cifre koje su mogle da budu manje."}` });
        f.push({ kept: [kept[0]], text: s[kept[0]], name: "prvo mesto", say: `Zato se kreće od prvog mesta, jer je najvažnije. Sa ${k} ${plural(k, "brisanjem", "brisanja", "brisanja")} na njega može da dođe bilo koja od prvih ${k + 1} cifara. Najmanja među njima je ${b(s[kept[0]])}. Isto pitanje se zatim postavi za sledeće mesto, sa brisanjima koja su ostala.` });
      }
      f.push({ kept, text: raw, name: "ostaje", done: true, lead0: raw.length - ans.length, answer: ans, say: `Najmanji broj je ${b(ans)}. ${!keep ? "" : raw !== ans && raw !== "0" ? `Ostale su cifre ${raw}, a nule na početku se ne pišu. One su korisne: broj sa nulom napred je manji od svakog bez nje.` : "Svaka cifra koja ostaje je najmanja moguća na svom mestu, kad se gleda sleva nadesno."}` });
      return f;
    },
    draw(f, { s, k }) {
      const m = source(s, 50, (i) => (!f.kept ? "idle" : f.kept.includes(i) ? (f.done ? "found" : "active") : "ghost"));
      if (f.text) m.push(...row("r", 160, f.name, f.text, (i) => (f.done ? (i < f.lead0 ? "ghost" : "found") : "active")));
      m.push(center("c", 262, f.done ? `odgovor: ${f.answer}` : `ostaje ${s.length} − ${k} = ${s.length - k}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("1432219")} i k = 3 odgovor je ${code("1219")}. Za ${code("10200")} i k = 1 je ${code("200")}: kad ode jedinica, ostane 0200, a nula spreda se ne piše. Za ${code("10")} i k = 2 ne ostaje ništa, i odgovor je ${code("0")}.</p>`],
      ["Ključno zapažanje", `
        <p>Koliko cifara ostaje zna se unapred: n − k. Brojevi sa istim brojem cifara se porede kao reči u rečniku: odlučuje prvo mesto na kom se razlikuju (${concept("leksikografski-poredak", "Lexicographic order")}). Zato prva cifra vredi više od svih ostalih zajedno, pa druga od svih iza nje. To i omogućava ${concept("pohlepni-izbor", "pohlepni izbor")}.</p>`],
      ["Šta sa vodećim nulama", `
        <p>Dok se bira, nule na početku se računaju kao i svaka druga cifra. Samo tako svi kandidati imaju istu dužinu. Tek na kraju se izostave, jer ne menjaju vrednost: 0247 i 247 su isti broj. Ako su sve preostale cifre nule, mora da ostane jedna.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Broj ima do 100.000 cifara, pa ne staje ni u jedan ugrađeni tip. Radi se nad tekstom.</li>
        <li>k je od 1 do broja cifara.</li>
        <li>Ulaz nema vodećih nula, osim kad je baš ${code("0")}.</li></ul>`],
      ["Srodni zadaci", `
        <p>U zadatku <a href="../leetcode_0316_remove_duplicate_letters/index.html">316</a> se takođe briše da bi reč bila najmanja, ali slovo sme da ode samo ako ga ima i kasnije. U zadatku <a href="../leetcode_0321_create_maximum_number/index.html">321</a> se traži najveći broj, i to iz dva niza. Stek je u sva tri isti, a menja se samo uslov kad sme da se skine.</p>`],
    ],
  };

  // ---------- 1. cifra po cifra ----------
  const single = {
    id: "cifra_po_cifra", tab: "1. Cifra po cifra", name: "Cifra po cifra", file: "one_by_one", technique: ["Greedy", "Repeated passes"], title: "k puta: nađi prvi pad i obriši veću cifru", height: 270,
    time: "O(k · n)", space: "O(1)",
    lead: "Kad bi se brisala samo jedna cifra, to bi bila prva koja je veća od one iza sebe. Taj postupak se ponovi k puta, svaki put od početka.",
    pro: "Jedan korak je lako razumeti i dokazati, i najbrže je kad se briše samo jedna cifra iz kratkog broja", con: "Svaki krug ponovo čita deo za koji se već zna da raste",
    why: [["Prednost", "Pohlepno pravilo se vidi neposredno, bez ijedne pomoćne strukture."], ["Mana", "Za 10.000 cifara koje rastu i k = n / 2 to su desetine miliona koraka."]],
    frames({ s, k }) {
      const f = [];
      let list = range(s.length), read = 0, zeroTold = false;
      f.push({ list, read, hl: ["let mut digits = num.into_bytes();"], say: `${plural(k, "Biće", "Biće", "Biće")} ${k} ${plural(k, "krug", "kruga", "krugova")}, a u svakom se briše jedna cifra. Pitanje je samo koja.` });
      for (let round = 1; round <= k; round++) {
        let at = list.findIndex((p, i) => i + 1 < list.length && s[p] > s[list[i + 1]]);
        const drop = at >= 0, tests = drop ? at + 1 : Math.max(0, list.length - 1);
        if (!drop) at = list.length - 1;
        read += tests;
        const d = s[list[at]], nx = drop ? s[list[at + 1]] : null;
        let say;
        if (drop) say = round === 1 ? `Sleva se traži prvi pad, mesto gde je cifra veća od sledeće. To je ${b(d)} ispred ${b(nx)}. Kad ${d} ode, na njeno mesto dolazi ${nx}, i broj je odmah manji. ${at ? "Brisanje neke ranije cifre bi na njeno mesto dovelo jednaku ili veću." : "Nijedno drugo brisanje ne menja prvu cifru."}` : `Krug ${round}, opet od početka. Prvi pad je ${b(d)} ispred ${b(nx)}.${tests > 1 ? ` Pre njega ${plural(tests - 1, "je proveren", "su proverena", "je provereno")} ${tests - 1} ${plural(tests - 1, "par koji ne pada", "para koji ne padaju", "parova koji ne padaju")}.` : ""}`;
        else say = list.length === 1 ? `Ostala je samo jedna cifra, ${b(d)}, i ona odlazi.` : `Krug ${round}: nigde nema pada, cifre ne opadaju. Tada se briše poslednja, ${b(d)}, jer nijedna nije veća od nje.`;
        f.push({ list, at, pair: drop, upto: tests, read, hl: [drop ? ".position(|pair| pair[0] > pair[1])" : ".unwrap_or(digits.len() - 1);"], say });
        list = list.filter((_, i) => i !== at);
        const lead = list.length && s[list[0]] === "0" && !zeroTold;
        if (lead) zeroTold = true;
        f.push({ list, read, gone: k - round, hl: ["digits.remove(at);"], say: `Cifra ${b(d)} je obrisana, a sve iza nje se pomera ulevo. ${k - round ? `${plural(k - round, "Ostalo je", "Ostala su", "Ostalo je")} još ${removals(k - round)}.` : "To je bilo poslednje brisanje."}${lead ? " Na početku je sada nula. Zasad ostaje, jer i ona zauzima mesto." : ""}` });
      }
      const raw = pick(s, list), ans = strip(raw);
      f.push({ list: raw === "" ? [] : list.slice(raw.length - (raw.replace(/^0+/, "").length)), read, done: true, answer: ans, hl: [ans === "0" ? "return \"0\".to_string();" : "digits.drain(..zeros);"], say: `${raw === "" ? "Nije ostala nijedna cifra." : /^0+$/.test(raw) ? "Ostale su samo nule, a od njih se piše jedna." : raw !== ans ? `Od ${raw} se odseku nule sa početka.` : "Na početku nema nula."} Odgovor je ${b(ans)}, posle ${read} ${plural(read, "poređenja", "poređenja", "poređenja")} susednih cifara.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length;
      const m = [...f.list.map((p, i) => mark.cell("d" + p, X(i, n), 50, CW - 4, CH, s[p], { size: 21, state: f.done ? "found" : f.at == null ? "idle" : i === f.at ? "compare" : f.pair && i === f.at + 1 ? "active" : i < f.at ? "seen" : "idle" })), ...index(n, 109)];
      if (f.at != null) m.push(mark.pointer("at", mid(f.at, n), 128, "briše se", { state: "compare" }));
      m.push(center("c", 200, f.done ? `odgovor: ${f.answer}` : f.at != null ? (f.pair ? `${s[f.list[f.at]]} > ${s[f.list[f.at + 1]]}: prvi pad` : "pada nema, odlazi poslednja") : f.gone != null ? `ostalo brisanja: ${f.gone}` : "cifre pre početka"), label("p", W / 2, 236, `poređenja: ${f.read}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Problem se svede na k = 1. Koju jednu cifru obrisati? Onu na prvom padu, gde je cifra veća od sledeće. Zatim je preostali broj nov ulaz, sa k − 1 brisanja.</p>`],
      ["Dokaz pohlepnog izbora", `
        <p>Neka je prvi pad na mestu i: cifre od početka do i ne opadaju, a cifra i je veća od sledeće. Tvrdnja: neki najbolji izbor briše baš cifru i. Uzmi bilo koji izbor koji je zadržava.</p>
        <ul><li><b>Ne briše ništa pre i.</b> Umesto njegove prve obrisane cifre obriši cifru i. Sve do i ostaje isto, a na mesto i dolazi sledeća, manja cifra. Broj je strogo manji.</li>
        <li><b>Briše nešto pre i.</b> Zameni ta dva: vrati ranije obrisanu, a obriši cifru i. Na svakom od mesta do i sada stoji cifra sa istog ili ranijeg mesta. Pošto tu cifre ne opadaju, nijedna nije veća nego pre. Ostatak je isti, pa broj nije veći.</li></ul>
        <p>U oba slučaja izbor koji briše cifru i nije lošiji. Posle toga isto važi za preostalih k − 1 brisanja.</p>`],
      ["Kad pada nema", `
        <p>Kod ${code("12345")} nijedna cifra nije veća od sledeće. Isti argument kaže da treba zadržati prvih n − k: svaki drugi izbor na svakom mestu ima cifru sa istog ili kasnijeg mesta, dakle jednaku ili veću. Zato se briše sa kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: krugova je k, a u svakom se traži pad i pomera ostatak. Najgore je kad cifre rastu, jer se tada svaki krug pročita do kraja. <b>Memorija, O(1)</b>: menja se sam ulaz.</p>`],
      ["Šta se radi uzalud", `
        <p>Posle brisanja cifre i sve ispred nje i dalje ne opada. Nov pad može da nastane tek na spoju, između cifre i − 1 i nove na mestu i. Ipak se kreće od početka. Stek iz trećeg rešenja je tačno ovo, samo bez vraćanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje susedne parove, a ${concept("position", "position")} mesto prvog koji ispunjava uslov.</li>
        <li>${concept("vec-remove", "Vec::remove")} briše jedan element i pomera ostale. Pomeranje bloka je brzo, pa je pri malom k ovo rešenje sasvim dobro.</li>
        <li><code>digits.len() - 1</code> ne može da padne ispod nule: k nije veće od broja cifara, pa pre svakog brisanja postoji bar jedna.</li></ul>`],
    ],
  };

  // ---------- 2. najmanja u dozvoljenom delu ----------
  const windowed = {
    id: "dozvoljeni_deo", tab: "2. Najmanja u dozvoljenom delu", name: "Najmanja u dozvoljenom delu", file: "smallest_in_window", technique: ["Greedy"], title: "Za svako mesto najmanja cifra do koje sme da se stigne", height: 330,
    time: "O(k · n)", space: "O(n)",
    lead: "Odgovor se gradi sleva. Za svako mesto se uzima najmanja cifra, ali samo među onima posle kojih ih ostaje dovoljno za preostala mesta.",
    pro: "Direktno sledi iz poređenja sleva nadesno; odmah se vidi zašto je svaka cifra izabrana", con: "Susedni delovi se skoro poklapaju, a svaki se čita iznova",
    why: [["Prednost", "Bira se ono što ostaje, pa nema posebnog slučaja kad brisanja preostane."], ["Mana", "Za 1.000 i 10.000 slučajnih cifara je u merenju najsporije od tri."]],
    frames({ s, k }) {
      const n = s.length, keep = n - k, kept = keptOf(s, k), f = [];
      let read = 0, out = "";
      f.push({ picks: [], out, read, hl: ["let keep = digits.len() - k as usize;"], say: `Od ${digitsText(n).replace("1 cifra", "1 cifre")} ${plural(keep, "ostaje", "ostaju", "ostaje")} ${keep}. ${keep ? "Mesta u odgovoru se popunjavaju redom, jer je levo uvek važnije." : "Nema nijednog mesta koje treba popuniti."}` });
      kept.forEach((at, place) => {
        const start = place ? kept[place - 1] + 1 : 0, limit = place + k, more = keep - place - 1, cells = limit - start + 1;
        const same = range(limit + 1).filter((i) => i >= start && s[i] === s[at]).length;
        f.push({ picks: kept.slice(0, place), out, start, limit, read, hl: ["for i in start + 1..=place + k as usize {"], say: place === 0 ? `Za prvo mesto sme da se bira do mesta ${limit}. ${more ? `Iza njega ${plural(more, "ostaje", "ostaju", "ostaje")} još ${digitsText(more)}, tačno koliko treba za ostatak.` : "Druga cifra ne treba, pa sme do samog kraja."}` : `Sledeće mesto: kreće se iza prethodno izabrane, od ${start}, a granica se pomera za jedan, na ${limit}.${cells === 1 ? " Izbora nema." : ""}` });
        read += cells;
        const skip = s[at] === "0" && !out;
        if (!skip) out += s[at];
        f.push({ picks: kept.slice(0, place + 1), out, start, limit, at, read, hl: [skip ? "if digits[at] != b'0' || !answer.is_empty() {" : "answer.push(char::from(digits[at]));"], say: `${cells === 1 ? `Uzima se ${b(s[at])}.` : `Najmanja je ${b(s[at])}, na mestu ${at}.`}${same > 1 ? " Od jednakih se uzima prva, da iza nje ostane više izbora." : ""}${skip ? ` Nula na početku se ne upisuje, ali je mesto potrošeno.` : ""}` });
      });
      const ans = out || "0";
      f.push({ picks: kept, out: ans, read, done: true, answer: ans, hl: [out ? "answer.push(char::from(digits[at]));" : "answer.push('0');"], say: `Odgovor je ${b(ans)}. ${out ? "" : "Ništa nije upisano, pa se dodaje jedna nula. "}Pročitano je ukupno ${read} ${plural(read, "mesto", "mesta", "mesta")}, a broj ima ${digitsText(n)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = source(s, 56, (i) => (f.done ? (f.picks.includes(i) ? "found" : "ghost") : i === f.at ? "found" : f.picks.includes(i) ? "seen" : f.start == null ? "idle" : i < f.start ? "ghost" : i <= f.limit ? "active" : "idle"));
      if (f.start != null) m.push(mark.pointer("start", mid(f.start, n), 50, "start", { down: true, state: "active" }), mark.pointer("limit", mid(f.limit, n), 134, "place + k", { state: "compare" }));
      return [...m, ...row("r", 200, "answer", f.out, () => (f.done ? "found" : "seen")), center("c", 296, `pročitano mesta: ${f.read}`)];
    },
    article: [
      ["Ideja", `
        <p>Umesto „koju obrisati“ pita se „koja ostaje na ovom mestu“. Prvo mesto je najvažnije, pa tu treba najmanja cifra. Ali ne bilo koja: iza nje mora da ostane još bar n − k − 1 cifara. To dozvoljava mesta od 0 do k.</p>`],
      ["Zašto granica raste za jedan", `
        <p>Za mesto <code>place</code> u odgovoru, iza izabrane cifre treba da ostane još <code>keep - place - 1</code>. Poslednje takvo mesto u ulazu je <code>place + k</code>. Početak je iza prethodno izabrane. Oba kraja idu samo udesno.</p>`],
      ["Zašto je tačno", `
        <p>Od dva broja iste dužine koji se slažu do nekog mesta manji je onaj sa manjom cifrom na njemu, ma šta bilo dalje. Granica obezbeđuje da nastavak postoji. Od jednakih cifara se uzima prva: sve što može da nastane iza kasnije može i iza ranije.</p>`],
      ["Koliko je brisanja potrošeno", `
        <p>Preskočene cifre su obrisane. Pošto granica dozvoljava najviše k preskakanja ukupno, a ostaje ih tačno n − k, na kraju je obrisano baš k. Zato ovde nema posebnog slučaja za cifre koje rastu: uvek se izabere prva u delu, i kraj ostane neiskorišćen.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: za svako od n − k mesta se pročita do k + 1 cifara. Najgore je kad cifre rastu, jer se tada početak pomera samo za po jedno mesto. <b>Memorija, O(n)</b>: odgovor je nov tekst, a ulaz čeka do kraja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>start + 1..=place + k</code> je prazan opseg kad je granica baš na početku, pa se petlja ne izvrši nijednom.</li>
        <li><code>char::from</code> pravi znak od bajta. Vidi ${concept("char-from", "char::from")}.</li>
        <li><code>num.as_bytes()</code> samo gleda ulaz, bez kopije. Vidi ${concept("as-bytes", "as_bytes")}.</li></ul>`],
    ],
  };

  // ---------- 3. monotoni stek ----------
  const stack = {
    id: "stek", tab: "3. Monotoni stek", name: "Monotoni stek", file: "stack", best: true, technique: ["Monotonic stack", "Greedy", "Read and write pointers"], title: "Veća cifra odlazi čim iza nje stigne manja", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Cifre se redom stavljaju na stek. Pre toga se sa vrha skida svaka veća, dok ima brisanja. Stek je početak samog ulaznog niza, pa drugi niz nije potreban.",
    pro: "Svaka cifra se stavi jednom i skine najviše jednom; ništa se ne čita iznova", con: "Tri završna koraka se lako zaborave: ostatak, višak i vodeće nule",
    why: [["Zašto je izabrano", "Jedino je linearno, a radi u memoriji ulaza."], ["Ključ", "Posle brisanja nov pad može da nastane samo na vrhu steka."]],
    frames({ s, k }) {
      const n = s.length, keep = n - k, d = [...s], f = [], told = {};
      let left = k, top = 0, read = 0;
      const POP = "top -= 1;", PUSH = "digits[top] = d;", snap = (o) => f.push({ d: [...d], top, read, left, ...o });
      snap({ hl: ["let (mut top, mut read) = (0, 0);"], say: `Stek je prazan, a brisanja ima ${k}. Pokazivač ${code("read")} čita sledeću cifru, a ${code("top")} je mesto na koje se stavlja.` });
      while (read < n && left > 0) {
        const c = s[read];
        while (left > 0 && top > 0 && d[top - 1] > c) {
          const o = d[top - 1];
          top--; left--;
          snap({ cur: c, out: top, hl: [POP], say: `${told.pop ? `${b(o)} je veće od ${b(c)}, pa odlazi.` : `Stigla je cifra ${b(c)}, a na vrhu je veća, ${b(o)}. To je prvi pad, pa ${o} odlazi.`} ${left ? `${plural(left, "Ostaje", "Ostaju", "Ostaje")} još ${removals(left)}.` : "To je bilo poslednje brisanje."}${left === 0 && top > 0 && d[top - 1] > c && !told.out ? ` I ${d[top - 1]} je veće, ali brisanja više nema.` : ""}` });
          told.pop = true;
        }
        const under = top ? d[top - 1] : null;
        d[top] = c; top++; read++;
        snap({ pushed: top - 1, hl: [PUSH], say: under == null ? (c === "0" ? `Stek je prazan, pa ${b(0)} ide na dno. To je vodeća nula. Zasad se računa kao i svaka druga cifra.` : `Stek je prazan, pa ${b(c)} ide na dno.`) : under <= c ? `Ispod je ${under}, ${under === c ? "jednako" : "manje"}. ${told.keep ? "" : `Skidanje bi na njegovo mesto dovelo ${under === c ? "istu" : "veću"} cifru, pa nema razloga. `}${b(c)} ide iznad.` : `${b(c)} ide iznad, iako je manje: brisanja su potrošena.` });
        if (under != null && under <= c) told.keep = true;
      }
      if (read < n) {
        const rest = d.slice(read), from = read;
        if (from !== top) { d.splice(top, rest.length, ...rest); top += rest.length; read = n; snap({ all: true, hl: ["digits.copy_within(read.., top);"], say: `Brisanja je nestalo, pa se ostatak, ${b(rest.join(""))}, samo prebaci iza steka. Više se ništa ne poredi.` }); }
      }
      if (left > 0) { const cut = d.slice(keep, top).join(""); top = keep; snap({ cutAt: keep, hl: ["digits.truncate(keep);"], say: `Pročitano je sve, a ${plural(left, "ostalo je", "ostala su", "ostalo je")} još ${removals(left)}. Cifre na steku ne opadaju, pa se višak seče sa kraja: ${b(cut)}.` }); }
      const raw = d.slice(0, keep).join(""), ans = strip(raw), zeros = raw.length - raw.replace(/^0+/, "").length;
      f.push({ d: [...ans], top: ans.length, read: null, left: 0, done: true, answer: ans, hl: [ans === "0" ? "digits.push(b'0');" : "digits.drain(..zeros);"], say: `${raw === "" ? "Nije ostala nijedna cifra, pa se upisuje jedna nula." : zeros === raw.length ? "Ostale su samo nule. Sve se odseku, pa se upiše jedna." : zeros ? `Na kraju se odseku vodeće nule: od ${raw} ostaje ${ans}.` : "Vodećih nula nema."} Odgovor je ${b(ans)}. Svaka cifra je pročitana jednom.` });
      return f;
    },
    draw(f, { s, k }) {
      const n = s.length, look = (i) => (f.done || f.all ? "found" : i === f.out ? "compare" : i === f.pushed ? "active" : i < f.top ? "seen" : f.read != null && i >= f.read && f.cutAt == null ? "idle" : "ghost");
      const m = [...f.d.map((c, i) => mark.cell("d" + i, X(i, n), 62, CW - 4, CH, c, { size: 21, state: f.done ? "found" : f.all && i >= f.top ? "ghost" : look(i) })), ...index(n, 121)];
      if (!f.done) {
        m.push(mark.pointer("top", mid(f.top, n), 56, "top", { down: true, state: "active" }));
        if (f.read < n) m.push(mark.pointer("read", mid(f.read, n), 140, "read", { state: "compare" }));
      }
      m.push(center("c", 216, f.done ? `odgovor: ${f.answer}` : `left = ${f.left}`), label("k", W / 2, 250, `ostaje ${n} − ${k} = ${n - k}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prvo rešenje posle svakog brisanja kreće od početka, a ne mora. Sve ispred obrisane cifre i dalje ne opada, pa nov pad može da nastane samo između poslednje zadržane i sledeće nepročitane. Zadržane cifre su zato ${concept("stek", "stek")}: gleda se i menja samo vrh. Pošto na njemu cifre ne opadaju, ovo je ${concept("monotoni-stek", "Monotonic stack")}.</p>`],
      ["Zašto je tačno", `
        <p>Stek skida tačno one cifre koje bi izabralo i prvo rešenje, i to istim redom. Kad stigne manja cifra, vrh i ona su prvi pad, jer ispod vrha pada nema. Dokaz da se cifra na prvom padu sme obrisati je u prvom rešenju. Brisanja su samo obavljena bez ponovnog čitanja.</p>`],
      ["Zamka: brisanja preostane", `
        <p>Kod ${code("12345")} nijedna cifra ne skine drugu, i posle čitanja su ostala sva brisanja. Cifre na steku tada ne opadaju, pa višak odlazi sa kraja. Bez reda sa <code>truncate</code> bi se vratio ceo broj. Greška se ne vidi na primerima u kojima se brisanja potroše usput.</p>`],
      ["Zamka: jednake cifre", `
        <p>Skida se samo <b>strogo</b> veća. Kod ${code("112")} i k = 1 tačan odgovor je 11. Kad bi se skidale i jednake, druga jedinica bi potrošila jedino brisanje na prvu, i ostalo bi 12.</p>`],
      ["Zašto stek sme da bude u ulazu", `
        <p>Na steku nikad nema više cifara nego što je pročitano, pa <code>top</code> nije iza <code>read</code>. Upis zato pada na mesto koje je već pročitano. To su ${concept("citanje-i-pisanje", "Read and write pointers")}. Uz to, odgovor preuzima memoriju ulaza, pa se nova memorija ne zauzima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka cifra se stavi jednom, a skine najviše jednom. Petlja u petlji ovde ne znači kvadrat. <b>Memorija, O(1)</b>: nekoliko brojača.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>into_bytes</code> preuzima bajtove teksta bez kopije, a <code>String::from_utf8</code> ih na kraju vraća. Vidi ${concept("from-utf8", "String::from_utf8")}.</li>
        <li>${concept("copy-within", "copy_within")} prebacuje deo niza unutar njega samog, i kad se stari i novi položaj preklapaju.</li>
        <li><code>drain(..zeros)</code> odseče početak. Vidi ${concept("drain", "Vec::drain")}. Dovoljno je jednom, na kraju; brisanje nule po nule bi svaki put pomeralo ceo ostatak.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 402, title: "Remove K Digits", difficulty: "Srednje", url: "https://leetcode.com/problems/remove-k-digits/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: brisanje cifara da broj bude najmanji je zagonetka i ne sreće se u programima; stek sa ograničenim brojem skidanja je opisan na stranici pojma Monotonic stack",
      summary: "Iz broja zapisanog kao tekst obriši k cifara tako da ostane najmanji mogući broj.",
      topics: ["Strings", "Lexicographic order", "Stack", "Subsequence and subarray"],
      techniques: ["Greedy", "In-place modification", "Monotonic stack", "Read and write pointers", "Repeated passes"],
      structures: ["Stack", "String", "Vec"],
      rust: ["as_bytes", "char::from", "copy_within", "position", "String::from_utf8", "take_while", "truncate", "Vec::drain", "Vec::remove", "windows", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "num", size: 14 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Nula dospe na početak", values: { s: "3105247", k: "3" } },
        { label: "LeetCode 1", values: { s: "1432219", k: "3" } },
        { label: "LeetCode 2: vodeća nula", values: { s: "10200", k: "1" } },
        { label: "LeetCode 3: briše se sve", values: { s: "10", k: "2" } },
        { label: "Cifre rastu: briše se sa kraja", values: { s: "1223459", k: "3" } },
        { label: "Cifre opadaju: jedna skida više njih", values: { s: "9876123", k: "4" } },
        { label: "Zamka: jednake cifre", values: { s: "112", k: "1" } },
      ],
      parse(q) {
        const s = q.s.trim().replace(/^"|"$/g, ""), k = q.k.trim();
        if (!/^\d+$/.test(s) || s.length > MAX_N) throw new Error(`num: za prikaz treba od 1 do ${MAX_N} cifara.`);
        if (s.length > 1 && s[0] === "0") throw new Error("num: broj ne sme da počinje nulom, osim kad je baš 0.");
        if (!/^\d+$/.test(k) || +k < 1 || +k > s.length) throw new Error(`k: treba ceo broj od 1 do ${s.length}.`);
        return { s, k: +k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * 9);
        const s = Array.from({ length: n }, (_, i) => (i ? Math.floor(rnd() * (top + 1)) : 1 + Math.floor(rnd() * top))).join("");
        return { s, k: 1 + Math.floor(rnd() * n) };
      },
      /** Nezavisno od scena: svaki izbor cifara koje ostaju, poređen kao broj. */
      valid({ s, k }, ans) {
        let best = Infinity;
        for (let m = 0; m < 1 << s.length; m++) {
          const t = [...s].filter((_, i) => (m >> i) & 1);
          if (t.length === s.length - k) best = Math.min(best, Number(t.join("") || "0"));
        }
        return ans === String(best);
      },
    },
    scenes: [task, single, windowed, stack],
    compare: {
      nLabel: "broj cifara",
      layouts: [["random", "slučajne cifre, k = n / 2"], ["rising", "cifre rastu, k = n / 2"], ["falling", "cifre opadaju, k = n / 2"], ["single", "slučajne cifre, k = 1"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj, od cifara 1 do 9. „Rastu“ i „opadaju“ znači da su slučajne cifre uređene, pa ima i jednakih. U vreme ulazi i oslobađanje teksta. Prva dva rešenja za 100.000 cifara i k = n / 2 nisu merena.",
      verdictTitle: "Izabrano: monotoni stek",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, r = at("random", 10000), u = at("rising", 10000), full = at("random", N), one = at("single", N);
        const names = { one_by_one: "cifra po cifra", smallest_in_window: "najmanja u dozvoljenom delu" }, kinds = { random: "slučajne cifre", rising: "cifre rastu", falling: "cifre opadaju", single: "k = 1" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((c) => q[c] != null && q[c] < q.stack * 0.97).map((c) => `${names[c]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[c])} prema ${t(q.stack)}`)));
        return `<p>Jedino je linearno. Za ${num(N)} slučajnih cifara i k = n / 2 traje ${t(full.stack)}.</p>
        <ul><li><b>Zašto ne cifra po cifra:</b> za 10.000 cifara i k = n / 2 traje ${t(r.one_by_one)} prema ${t(r.stack)}, a kad cifre rastu ${t(u.one_by_one)} prema ${t(u.stack)}. Tada svaki krug pročita ceo broj da bi obrisao poslednju cifru.</li>
        <li><b>Zašto ne najmanja u dozvoljenom delu:</b> ista mana, drugi oblik. Za iste ulaze ${t(r.smallest_in_window)} i ${t(u.smallest_in_window)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 3 %."} Za k = 1 prvo rešenje i jeste jedan prolaz, pa stek tu nema šta da uštedi.</li>
        <li><b>Šta donosi stek u samom ulazu:</b> isti stek u posebnom nizu za ${num(N)} cifara i k = 1 traje ${t(one.separate)} prema ${t(one.stack)}, ${x(one.separate, one.stack)} puta duže. Za slučajne cifre i k = n / 2 razlika je manja: ${t(full.separate)} prema ${t(full.stack)}.</li></ul>`;
      },
      article: [
        ["Isti izbor, tri načina", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>šta čita ponovo</th></tr></thead><tbody>
          <tr><td>cifra po cifra</td><td>koju cifru sada obrisati</td><td>ceo deo pre prvog pada, u svakom krugu</td></tr>
          <tr><td>najmanja u dozvoljenom delu</td><td>koja cifra ostaje na ovom mestu</td><td>preklop susednih delova</td></tr>
          <tr><td>monotoni stek</td><td>da li nova cifra tera prethodnu</td><td>ništa</td></tr></tbody></table>`],
        ["Od prvog do trećeg rešenja", `
          <p>Stek nije nova ideja, nego prvo rešenje kome je oduzeto vraćanje na početak. Ako se u njemu traženje pada nastavi od mesta ispred obrisane cifre, čitaju se tačno one cifre koje čita i stek. Ostaje još pomeranje celog ostatka pri svakom brisanju. Njega uklanja to što se zadržane cifre pišu na početak niza, a ne pomera sve ostalo.</p>`],
        ["Iste cifre, drugi cilj", `
          <p>Za <b>najveći</b> broj je dovoljno okrenuti poređenje: odlazi manja cifra pred većom. Tada nule same odu, a višak se opet seče sa kraja. Baš to je pomoćni korak u zadatku <a href="../leetcode_0321_create_maximum_number/index.html">321</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi izbori.</b> Koje od n cifara ostaju, na sve načine. Služi kao provera u testovima, do 11 cifara.</li>
          <li><b>Spisak mesta za svaku cifru.</b> Najmanja u dozvoljenom delu se tada nađe bez čitanja: proba se nula, pa jedan, i tako do devet. To je oko 10 · n koraka i O(n) memorije. Linearno je, ali traži više koda i pomoćne spiskove. Nije mereno.</li>
          <li><b>Segmentno stablo ili ${concept("monotoni-red", "monotoni red")}</b> za najmanju vrednost u opsegu. Red uz ovakve granice daje O(n), i radi sličan posao kao stek. Nije mereno.</li>
          <li><b>Preskakanje nula već pri stavljanju.</b> Nula se na prazan stek ne upiše. Radi, ali tada višak na kraju mora da se računa drugačije, jer preskočena nula zauzima mesto u odgovoru.</li></ul>`],
      ],
    },
  });
})();
