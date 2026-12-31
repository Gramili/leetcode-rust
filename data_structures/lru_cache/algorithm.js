// LRU cache: niz po upotrebi, redni broj upotrebe, i mapa sa povezanom listom. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const HASH = `<a href="../hash_map/index.html">Hash map</a>`, ARENA = `<a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>`;
  const P146 = `<a href="../../problems/leetcode_0146_lru_cache/index.html">zadatak 146</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const mid = (key, y, t, o = {}) => label(key, 380, y, t, { anchor: "middle", ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const list = (keys) => keys.join(", ");

  // ---------- zajedničko ----------
  const OPW = 56, opText = (o) => `${o.kind === "put" ? "+" : "?"}${o.key}`;
  /** Red naredbi na vrhu: gotove su prigušene, a trenutna istaknuta. */
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, 380 - (ops.length * OPW) / 2 + i * OPW, 8, OPW - 6, 28, opText(o), { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const answer = (out, order) => `${out.length ? out.join(", ") + " · " : ""}od najstarijeg: ${order.join(" ")}`;
  /** Izvršava naredbe nad običnim nizom ključeva. `refresh: false` je red dolaska (FIFO), gde čitanje ne menja ništa. */
  function simulate({ cap, ops }, refresh = true) {
    const order = [], out = [], steps = [];
    for (const { kind, key } of ops) {
      const before = [...order], at = order.indexOf(key);
      let gone = null;
      if (at >= 0) { if (refresh) order.push(order.splice(at, 1)[0]); } else if (kind === "put") { if (order.length === cap) gone = order.shift(); order.push(key); }
      if (kind === "get") out.push(`${key} ${at >= 0 ? "ima" : "nema"}`);
      steps.push({ kind, key, before, after: [...order], at, gone });
    }
    return { order, out, steps, answer: answer(out, order) };
  }

  // ---------- Zadatak ----------
  const taskX = (i) => 130 + i * 105;
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Keš sa ograničenim brojem mesta: ko ispada kad se napuni?", height: 316,
    lead: "Keš čuva rezultate skupih poziva, ali ima mesta samo za nekoliko. Kad zatreba mesto, ispada ključ koji najduže nije korišćen (least recently used).",
    article: [
      ["Šta treba da ume", `
        <p>Dve naredbe. ${code("put")} (znak <b>+</b>) upisuje ključ i vrednost, a ako je keš pun i ključ je nov, pre toga izbacuje jedan par. ${code("get")} (znak <b>?</b>) vraća vrednost ili kaže da je nema. Vrednosti se na crtežu ne vide: svaka stoji uz svoj ključ i svuda putuje sa njim.</p>
        <p>Pravilo izbacivanja polazi od iskustva da se ono što je skoro korišćeno verovatno koristi ponovo. Zato ispada onaj čija je <b>poslednja upotreba najdalje</b>, a upotreba je i čitanje i pisanje.</p>`],
      ["Ključno zapažanje", `
        <p>Vremena upotrebe ne moraju da se pamte, dovoljan je <b>redosled</b>. Kad se ključ upotrebi, on postaje najnoviji, a među ostalima se ne menja ništa: ko je bio stariji od koga, ostaje stariji. Na slici to kažu strelice. Strelice nepomerenih ključeva se nikad ne ukrštaju međusobno, a preko njih prelazi najviše jedna.</p>
        <p>Posao je zato uvek isti: izvadi jedan ključ, bilo odakle, i dodaj ga na kraj. A najstariji je uvek na početku. Ostaje da se nađe struktura u kojoj su i vađenje iz sredine i dodavanje na kraj jeftini. Niz prvo ne ume jeftino, a hash mapa uopšte ne zna za redosled.</p>`],
      ["Čitanje menja keš", `
        <p>Ovo je mesto gde se najčešće pogreši. ${code("get")} izgleda kao bezopasno pitanje, ali mora da osveži redosled. Ako to izostavi, dobije se red dolaska (FIFO): ispada onaj ko je prvi upisan, pa makar ga svi stalno čitali. Poslednji kadar pokazuje šta bi u tom slučaju ostalo u kešu za iste naredbe.</p>
        <p>Posledica u Rustu je da ${code("get")} traži ${code("&mut self")}. Dve niti ne mogu ni da čitaju isti keš u isto vreme bez brave.</p>`],
    ],
    frames(input) {
      const { steps, answer: a, order } = simulate(input), fifo = simulate(input, false).order, out = [];
      steps.forEach((s, i) => {
        const others = s.after.filter((k) => k !== s.key);
        let say;
        if (s.kind === "get" && s.at < 0) say = `Traži se ${s.key}, a njega u kešu nema. Promašaj ne menja redosled, pa su svi na svojim mestima. Program bi sada vrednost izračunao i upisao je naredbom put.`;
        else if (s.at >= 0) say = `${s.kind === "get" ? `Čitanje ključa ${s.key} je upotreba` : `Ključ ${s.key} već postoji, pa dobija novu vrednost i niko ne ispada`}. ${s.at === s.before.length - 1 ? "On je već bio najnoviji, pa redosled ostaje isti." : `On prelazi na kraj, a ${others.length === 1 ? `ključ ${others[0]} ostaje gde je bio u odnosu na njega` : `ključevi ${list(others)} među sobom zadržavaju redosled`}.`}`;
        else if (s.gone != null) say = `Ključ ${s.key} je nov, a svih ${input.cap} mesta je zauzeto. Ispada ${s.gone}, jer je prvi u redu: od njegove poslednje upotrebe je prošlo najviše naredbi.`;
        else say = `Ključ ${s.key} je nov i ima mesta, pa dolazi na kraj kao najnoviji.`;
        out.push({ op: i, s, say });
      });
      const same = String([...fifo].sort()) === String([...order].sort());
      out.push({ op: steps.length, s: steps.at(-1), done: true, fifo, answer: a, say: `U svakom koraku je najviše jedan ključ promenio mesto u odnosu na ostale. ${same ? "Kod ovih naredbi bi i red dolaska zadržao iste ključeve, pa se razlika ne vidi." : `Da čitanje i ponovni upis ne osvežavaju redosled, ostali bi ključevi ${list(fifo)}, a ne ${list(order)}.`} Tačan odgovor je: ${a}.` });
      return out;
    },
    draw(f, { ops, cap }) {
      const { s } = f, m = [...opsRow(ops, f.op), label("pre", 8, 110, "pre"), label("posle", 8, 230, "posle")];
      m.push(mid("cap", 66, f.done ? "kraj" : `naredba ${opText(ops[f.op])}: najstariji je levo, najnoviji desno`));
      for (let i = 0; i < cap; i++) for (const [r, y] of [["a", 86], ["b", 206]]) m.push(mark.cell(`s${r}${i}`, taskX(i), y, 80, 40, "", { state: "dim" }));
      s.before.forEach((k, i) => m.push(mark.cell(`a${k}`, taskX(i) + 5, 90, 70, 32, String(k), { size: 18, state: k === s.gone ? "compare" : k === s.key ? "active" : "idle", sub: k === s.gone ? "ispada" : undefined })));
      s.after.forEach((k, i) => {
        m.push(mark.cell(`b${k}`, taskX(i) + 5, 210, 70, 32, String(k), { size: 18, state: f.done ? "found" : k === s.key && (s.at >= 0 || s.kind === "put") ? "active" : "idle" }));
        const from = s.before.indexOf(k);
        if (from >= 0) m.push(mark.link(`l${k}`, taskX(from) + 40, 130, taskX(i) + 40, 203, { arrow: true, state: k === s.key ? "active" : "idle" }));
      });
      m.push(mid("sum", 290, f.done ? `red dolaska bi zadržao: ${f.fifo.join(" ")}` : `u kešu: ${s.after.length} od ${cap}`));
      return m;
    },
  };

  // ---------- 1. Niz uređen po upotrebi ----------
  const V = { find: ".rposition(|e| e.0 == key)", no: "return false;", turn: "self.entries[at..].rotate_left(1);", read: "self.entries.last().map(|e| e.1)", set: "self.entries.last_mut()?.1 = value;", out: "self.entries.remove(0)", push: "self.entries.push((key, value));" };
  const slotX = (i, cap) => 380 - cap * 50 + i * 100;
  const vec = {
    id: "niz", tab: "Niz po upotrebi", name: "Niz po upotrebi", file: "recency_vec", title: "Niz uređen po upotrebi: poslednji korišćen je na kraju", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Redosled upotrebe je redosled u nizu. Nema mape, nema veza, samo parovi jedan do drugog.",
    pro: "Najmanje memorije i najbrže dok je keš mali.", con: "I traženje i pomeranje idu kroz ceo niz, pa veliki keš postaje neupotrebljiv.",
    article: [
      ["Ideja", `<p>Zapažanje iz zadatka se prepiše doslovno. Niz drži parove od najstarijeg ka najnovijem. Upotreba nađe par, izvadi ga i stavi na kraj, a svi iza njega se pomere za jedno mesto ulevo. Za to postoji jedna naredba: ${code("rotate_left(1)")} nad delom niza od nađenog mesta do kraja.</p>`],
      ["Zašto je tačno", `<p>Pre svake naredbe je niz uređen po poslednjoj upotrebi. Rotacija menja samo mesto upotrebljenog para i ostale ostavlja u istom međusobnom redu, a baš to naredba i treba da uradi. Zato je niz uređen i posle nje, i na mestu 0 uvek stoji onaj koga treba izbaciti.</p>`],
      ["Zašto se traži od kraja", `<p>Skoro korišćeni ključevi su na kraju, a pretpostavka keša je da se baš oni traže opet. ${code("rposition")} zato u stvarnom toku upita gleda manje parova nego ${code("position")}. Promašaj ipak uvek pregleda sve.</p>`],
      ["Složenost sa brojevima", `<p>Keš od 10.000 mesta: promašaj je 10.000 poređenja, a izbacivanje pomeri 9.999 parova po 16 bajtova, oko 160 KB. To je O(n) za svaku naredbu. Keš od 8 mesta je druga priča: 8 parova je 128 bajtova, dva reda procesorskog keša, i sve stane u nekoliko naredbi procesora. Tu nema ni računanja heša. Koliko daleko ta prednost seže, vidi se u poređenju.</p>`],
      ["Detalji u Rustu", `<p>${code("remove(0)")} i ${code("rotate_left")} pomeraju bajtove odjednom, kroz kopiranje bloka memorije, pa je pomeranje mnogo brže od iste petlje napisane ručno. Vrednosti od nekoliko stotina bajtova bi tu prednost poništile; tada u niz ide ${code("Box")} ili broj mesta u drugom nizu. Srodna struktura za izbacivanje sa početka je ${concept("vecdeque", "VecDeque")}, ali ona ne pomaže kad se vadi iz sredine.</p>`],
    ],
    frames(input) {
      const { cap, ops } = input, { steps, answer: a } = simulate(input), out = [];
      let cmp = 0, moved = 0;
      const push = (op, row, say, hl, look = {}, o = {}) => out.push({ op, row: [...row], say, hl, look, cmp, moved, ...o });
      steps.forEach((s, i) => {
        const n = s.before.length, miss = s.at < 0, seen = miss ? n : n - s.at, name = opText(ops[i]);
        cmp += seen;
        const look = Object.fromEntries(s.before.slice(miss ? 0 : s.at).map((k) => [k, "compare"]));
        if (miss) push(i, s.before, n ? `${name}: od kraja ka početku ${seen === 1 ? "je pregledan jedini par" : `je pregledano svih ${seen} parova`}, i ključa ${s.key} nema.${s.kind === "get" ? " Promašaj je najskuplje čitanje: prolazi ceo niz i ne menja ništa." : ""}` : `${name}: keš je prazan, pa nema šta da se pregleda.`, [V.find, V.no], look, { note: `${name}: nema ga` });
        else {
          push(i, s.before, `${name}: ključ ${s.key} je nađen na mestu ${s.at}, posle ${seen} ${plural(seen, "poređenja", "poređenja", "poređenja")} od kraja.`, [V.find], { ...look, [s.key]: "active" }, { at: s.at, note: `${name}: nađen na mestu ${s.at}` });
          moved += seen - 1;
          push(i, s.after, `${seen === 1 ? `Ključ ${s.key} je već na kraju, pa rotacija ne pomera nikog.` : `Rotacija stavlja ${s.key} na kraj, a ${seen - 1 === 1 ? "par iza njega se pomera" : `${seen - 1} ${plural(seen - 1, "par", "para", "parova")} iza njega se ${plural(seen - 1, "pomera", "pomeraju", "pomera")}`} za mesto ulevo.`} ${s.kind === "get" ? "Vrednost se čita sa kraja." : "Vrednost na kraju se zamenjuje novom."}`, [V.turn, s.kind === "get" ? V.read : V.set], { [s.key]: "found" }, { at: n - 1, note: `${name}: prelazi na kraj` });
        }
        if (s.kind === "put" && miss) {
          if (s.gone != null) {
            moved += n - 1;
            push(i, s.before.slice(1), `Keš je pun. Ključ ${s.gone} na mestu 0 je najstariji i ispada${n > 1 ? `, a ${n - 1 === 1 ? "preostali par se pomera" : "svi ostali se pomeraju"} za jedno mesto` : ""}. Ko ispada se zna odmah, ali popunjavanje rupe košta O(n).`, [V.out], {}, { gone: s.gone, note: `ispada ${s.gone}` });
          }
          push(i, s.after, `Ključ ${s.key} se dopisuje na kraj, jer je sada najnoviji.`, [V.push], { [s.key]: "active" }, { at: s.after.length - 1, note: `${name}: upis na kraj` });
        }
      });
      push(steps.length, steps.at(-1).after, `Gotovo. Ukupno poređenja: ${cmp}, pomerenih parova: ${moved}. Na ovako malo mesta je to ništa, ali oba broja rastu srazmerno veličini keša.`, [], {}, { answer: a, note: "kraj" });
      return out;
    },
    draw(f, { ops, cap }) {
      const m = [...opsRow(ops, f.op), mid("note", 66, f.note)];
      for (let i = 0; i < cap; i++) m.push(mark.cell(`s${i}`, slotX(i, cap) + 2, 128, 96, 46, "", { state: "dim", sub: `[${i}]` }));
      f.row.forEach((k, i) => m.push(mark.cell(`k${k}`, slotX(i, cap) + 8, 132, 84, 38, String(k), { size: 18, state: f.look[k] ?? "idle" })));
      if (f.gone != null) m.push(mark.cell(`k${f.gone}`, 8, 132, 76, 38, String(f.gone), { size: 18, state: "ghost", sub: "ispada" }));
      if (f.at != null) m.push(mark.pointer("at", slotX(f.at, cap) + 50, 124, f.op < ops.length ? String(ops[f.op].key) : "", { down: true }));
      m.push(mid("sum", 228, `poređenja: ${f.cmp} · pomerenih parova: ${f.moved}`));
      return m;
    },
  };

  // ---------- 2. Redni broj upotrebe ----------
  const S = { look: "self.entries.get_mut(&key)?", stamp: "entry.used = self.clock;", over: "*entry = Entry { value, used };", min: ".min_by_key(|(_, e)| e.used)?", out: "self.entries.remove(&key)?", put: "self.entries.insert(key, Entry { value, used });" };
  const stamps = {
    id: "redni_broj", tab: "Redni broj upotrebe", name: "Redni broj upotrebe", file: "stamps", title: "Mapa sa rednim brojem upotrebe: izbacivanje pregleda sve", height: 240,
    time: "get O(1), izbacivanje O(n)", space: "O(n)",
    lead: "Hash mapa odmah nalazi ključ, a uz vrednost stoji broj naredbe u kojoj je poslednji put korišćen.",
    pro: "Pogodak je jedan upis u već nađeno mesto, i nema šta da se prevezuje.", con: "Najstariji se ne zna, nego se traži među svima, i to pri svakom novom ključu kad je keš pun.",
    article: [
      ["Ideja", `<p>Redosled se uopšte ne drži. Brojač ${code("clock")} raste sa svakom naredbom, a upotrebljen ključ dobija njegovu trenutnu vrednost. Manji broj znači stariju upotrebu, pa je redosled sakriven u brojevima i sređuje se tek kad zatreba.</p>`],
      ["Zašto je tačno", `<p>Brojač se nikad ne ponavlja, pa dva ključa ne mogu imati isti broj, i najmanji postoji samo jedan. On pripada ključu čija je poslednja upotreba najranija, a to je po definiciji onaj koji ispada. Brojač je ${code("u64")}: uz milijardu naredbi u sekundi bi se prelio posle više od 500 godina.</p>`],
      ["Gde se plaća", `<p>Pogodak je ${concept("hashmap", "HashMap")} potraga i jedan upis. Zato je ovo najjeftinije osvežavanje od tri izvedbe. Ali kad je keš pun, svaki nov ključ traži minimum preko cele mape: za 10.000 mesta je to 10.000 brojeva, i tako za svaki promašaj. Pun keš je uobičajeno stanje keša, a ne izuzetak.</p>
        <p>Uz to mapa prolazi i kroz svoja prazna mesta, pa pregled košta više nego pregled niza iste dužine.</p>`],
      ["Može i bolje, uz istu ideju", `<p>Brojevi mogu da se drže u uređenoj mapi ${code("broj → ključ")}, pa je najstariji prvi, a svaka naredba O(log n). To je rešenje sa ${code("BTreeMap")} u ${P146}. Drugi put bira Redis: ne traži najstarijeg od svih, nego nasumice uzme nekoliko ključeva i izbaci najstarijeg među njima. Rezultat je približan, ali cena više ne zavisi od veličine.</p>`],
      ["Zamka", `<p>Sistemski sat nije zamena za brojač. Dve naredbe mogu da dobiju isto vreme, sat može i da se vrati unazad, a samo čitanje sata ume da košta više od cele potrage u mapi.</p>`],
    ],
    frames(input) {
      const { cap, ops } = input, { steps, answer: a } = simulate(input), out = [], slots = [];
      let clock = 0, scans = 0, shown = false;
      const push = (op, say, hl, look = {}, o = {}) => out.push({ op, slots: slots.map((s) => (s ? { ...s } : null)), clock, scans, say, hl, look, ...o });
      steps.forEach((s, i) => {
        const name = opText(ops[i]), hit = slots.findIndex((x) => x?.key === s.key);
        clock++;
        if (hit < 0 && s.kind === "get") return push(i, `${name}: mapa kaže da ključa ${s.key} nema, posle jedne potrage. Brojač je ipak odbrojao naredbu, i to ništa ne kvari: važno je samo da raste.`, [S.look], {}, { note: `${name}: nema ga` });
        if (hit >= 0) {
          const was = slots[hit].used;
          slots[hit].used = clock;
          return push(i, `${name}: ključ ${s.key} je nađen odmah. Njegov broj se menja sa ${was} na ${clock}, i to je celo osvežavanje. Niko drugi nije ni pročitan.`, [s.kind === "get" ? S.stamp : S.over], { [s.key]: "found" }, { note: `${name}: ${was} → ${clock}` });
        }
        let at = slots.length;
        if (s.gone != null) {
          const all = slots.map((x) => x.key);
          if (!shown) {
            let best = 0;
            slots.forEach((x, k) => { scans++; if (x.used < slots[best].used) best = k; push(i, `${k === 0 ? `${name}: keš je pun, a najstariji nigde ne piše. Kreće pregled svih brojeva. ` : ""}Ključ ${x.key} ima broj ${x.used}. Najmanji do sada je ${slots[best].used}, kod ključa ${slots[best].key}.`, [S.min], { ...Object.fromEntries(all.slice(0, k).map((y) => [y, "seen"])), [x.key]: "compare", [slots[best].key]: "active" }, { note: `najmanji do sada: ${slots[best].used}` }); });
            shown = true;
          } else {
            scans += cap;
            push(i, `${name}: opet je pun, i opet se gleda svih ${cap} brojeva. Najmanji ima ${s.gone}. Iz prethodnog pregleda nije ostalo ništa upotrebljivo.`, [S.min], { ...Object.fromEntries(all.map((y) => [y, "compare"])), [s.gone]: "active" }, { note: `najmanji broj ima ${s.gone}` });
          }
          at = slots.findIndex((x) => x.key === s.gone);
        }
        slots[at] = { key: s.key, used: clock };
        push(i, `${s.gone != null ? `Ključ ${s.gone} ispada iz mape, a ` : `${name}: ima mesta, pa `}ključ ${s.key} ulazi sa brojem ${clock}. Na kom je mestu u mapi ne znači ništa; redosled je samo u brojevima.`, s.gone != null ? [S.out, S.put] : [S.put], { [s.key]: "active" }, { gone: s.gone, note: `${name}: upis sa brojem ${clock}` });
      });
      push(steps.length, `Gotovo. Pri izbacivanju je pregledano ukupno ${scans} ${plural(scans, "broj", "broja", "brojeva")}. Poređani po rednom broju, ključevi daju isti redosled kao niz iz prve scene.`, [], {}, { answer: a, note: "kraj" });
      return out;
    },
    draw(f, { ops, cap }) {
      const m = [...opsRow(ops, f.op), mid("note", 66, f.note), label("clock", 8, 104, `clock = ${f.clock}`)];
      for (let i = 0; i < cap; i++) {
        const s = f.slots[i];
        m.push(mark.cell(`s${i}`, slotX(i, cap) + 2, 122, 96, 46, "", { state: "dim", sub: s ? `broj ${s.used}` : "prazno" }));
        if (s) m.push(mark.cell(`k${s.key}`, slotX(i, cap) + 8, 126, 84, 38, String(s.key), { size: 18, state: f.look[s.key] ?? "idle" }));
      }
      if (f.gone != null) m.push(mark.cell(`k${f.gone}`, 8, 126, 76, 38, String(f.gone), { size: 18, state: "ghost", sub: "ispada" }));
      m.push(mid("sum", 228, `pregledano pri izbacivanju: ${f.scans}`));
      return m;
    },
  };

  // ---------- 3. Mapa i lista ----------
  const K = { look: "*self.map.get(&key)?", un1: "self.nodes[older as usize].newer = newer;", un2: "self.nodes[newer as usize].older = older;", ln1: "self.nodes[newest as usize].newer = at;", ln2: "self.nodes[0].older = at;", val: "self.nodes[at as usize].value = value;", have: "if let Some(&at) = self.map.get(&key)", first: "let at = self.nodes[0].newer;", take: "(node.key, node.value) = (key, value);", out: "self.map.remove(&oldest.0);", fresh: "(self.nodes.len() as u32 - 1, None)", map: "self.map.insert(key, at);", back: "Some(self.nodes[at as usize].value)" };
  const linked = {
    id: "mapa_i_lista", tab: "Mapa i lista", name: "Mapa i lista", file: "linked", title: "Mapa kaže gde je, a lista kojim redom", height: 420, best: true,
    time: "O(1) prosečno", space: "O(n)",
    lead: "Dvostruko povezana lista drži redosled, a hash mapa vodi pravo do čvora. Veze su brojevi mesta u nizu, a ne pokazivači.",
    pro: "Svaka naredba menja najviše šest veza, bez obzira na veličinu keša.", con: "Najviše memorije po ključu, i svaki pogodak dira do četiri čvora na raznim mestima u memoriji.",
    article: [
      ["Ideja", `<p>Iz ${concept("povezana-lista", "povezane liste")} se čvor vadi za O(1), ali samo kad se zna gde je. Hash mapa zna gde je šta, ali ne i redosled. Zajedno pokrivaju sve: mapa od ključa daje mesto čvora, čvor se odatle izvadi i prebaci na kraj.</p>`],
      ["Zašto je tačno", `<p>Lista je uvek uređena po poslednjoj upotrebi, iz istog razloga kao niz u prvoj sceni: menja se mesto samo jednog čvora. Mapa i lista drže iste ključeve, jer se svaki upis i svako izbacivanje radi u obema. U testovima se posle naredbi poredi ceo redosled sa prostim modelom, i za svaki čvor se proverava da veza nazad vodi tamo odakle se došlo.</p>`],
      ["Čuvar ukida posebne slučajeve", `<p>Na mestu 0 je čvor bez ključa, ${concept("cuvar-na-pocetku-liste", "čuvar")}. Lista je krug: posle najnovijeg opet dolazi on. Zato svaki pravi čvor uvek ima oba suseda, i ${code("unlink")} nema nijedno ${code("if")}, ni za prvi, ni za poslednji, ni za jedini čvor. Na crtežu je čuvar nacrtan na oba kraja, a to je isti čvor.</p>`],
      ["Mesta umesto pokazivača", `<p>Čvor u dvostruko povezanoj listi ima dva suseda koji na njega pokazuju, a Rust dozvoljava jednog vlasnika. Sa ${code("Rc<RefCell<…>>")} se to može zaobići, uz brojače, provere pri svakom pristupu i posebnu alokaciju na heap-u za svaki čvor. Ovde je vlasnik svih čvorova jedan ${code("Vec")}, a veza je običan broj ${code("u32")}. Ista ideja je na stranici ${ARENA}.</p>
        <p>Mesto čvora se ne menja dok je ključ u kešu. Zato broj u mapi ostaje tačan i kad se čvor u listi preseli sa početka na kraj.</p>`],
      ["Izbačeni ustupa mesto", `<p>Kad je keš pun, novi ključ se upisuje u čvor onog koji ispada. Niz se zato nikad ne širi preko ${code("capacity + 1")}, i posle punjenja nema nijedne nove alokacije za čvorove.</p>`],
      ["Zamke", `<ul><li><b>Izbačeni mora i iz mape.</b> Ako ostane, mapa raste bez kraja, a ključ pokazuje na čvor koji sada drži nečiju tuđu vrednost.</li>
        <li><b>Stari ključ se čita pre prepisivanja.</b> ${code("oldest")} se uzima iz čvora, pa tek onda u njega ide novi par. Obrnuto bi se iz mape obrisao pogrešan ključ.</li>
        <li><b>Ponovni upis ne izbacuje nikog</b>, ni kad je keš pun. Provera da li ključ postoji zato ide prva.</li></ul>`],
      ["Složenost", `<p>Pogodak je jedna potraga u mapi i šest upisanih veza, a izbacivanje još jedno brisanje i jedno dodavanje u mapu. Na sto mesta i na sto hiljada je to isti broj koraka. U najgorem slučaju i sama mapa može da traži O(n), ako svi ključevi dobiju isto mesto, ali podrazumevani heš u biblioteci to čini neverovatnim. Detalji su na stranici ${HASH}.</p>`],
    ],
    frames(input) {
      const { cap, ops } = input, { steps, answer: a } = simulate(input), out = [];
      const nodes = [{ key: null, older: 0, newer: 0 }], map = {};
      let last = null;
      const push = (op, say, hl, o = {}) => {
        const now = nodes.map((n) => ({ ...n })), changed = {};
        now.forEach((n, i) => { for (const p of ["key", "older", "newer"]) if (last && last[i]?.[p] !== n[p]) changed[`${i}_${p}`] = true; });
        last = now;
        out.push({ op, nodes: now, map: { ...map }, changed, say, hl, look: {}, ...o });
      };
      const unlink = (at) => { const { older, newer } = nodes[at]; nodes[older].newer = newer; nodes[newer].older = older; };
      const link = (at) => { const n = nodes[0].older; nodes[at].older = n; nodes[at].newer = 0; nodes[n].newer = at; nodes[0].older = at; };
      const who = (i) => (i ? `#${i}` : "čuvar");
      steps.forEach((s, i) => {
        const name = opText(ops[i]), at = map[s.key];
        if (at == null && s.kind === "get") return push(i, `${name}: mapa nema ključ ${s.key}. Lista se ne dira.`, [K.look], { note: `${name}: nema ga` });
        if (at != null) {
          push(i, `${name}: mapa kaže da je ključ ${s.key} na mestu ${at}. Do njega se stiže odmah, ma gde u listi bio.`, [s.kind === "get" ? K.look : K.have], { look: { [at]: "active" }, ask: s.key, note: `${name}: mapa vodi na #${at}` });
          const { older, newer } = nodes[at];
          unlink(at);
          push(i, `Čvor #${at} izlazi iz reda. ${older === newer ? "Sa obe strane mu je čuvar, pa čuvar ostaje sam sa sobom" : `Susedi ${who(older)} i ${who(newer)} se vezuju jedan za drugog`}. Ostali čvorovi ne znaju da se nešto desilo.`, [K.un1, K.un2], { look: { [at]: "active" }, loose: at, note: `#${at} je van liste` });
          link(at);
          return push(i, `Čvor #${at} se vraća između dosadašnjeg najnovijeg i čuvara. ${s.kind === "get" ? "Vrednost je u njemu, i ona je odgovor." : "Vrednost u njemu je nova, a niko nije izbačen."}`, s.kind === "get" ? [K.ln1, K.ln2, K.back] : [K.val, K.ln1, K.ln2], { look: { [at]: "found" }, note: `#${at} je sada najnoviji` });
        }
        let spot;
        if (s.gone != null) {
          spot = nodes[0].newer;
          push(i, `${name}: ključ je nov, a keš je pun. Najstariji je odmah iza čuvara: mesto ${spot}, ključ ${s.gone}. Ništa se ne pretražuje.`, [K.first], { look: { [spot]: "compare" }, note: `${name}: najstariji je #${spot}` });
          unlink(spot); delete map[s.gone]; nodes[spot].key = s.key;
          push(i, `Ključ ${s.gone} izlazi iz liste i iz mape, a njegov čvor odmah prima ključ ${s.key}. Niz ne raste.`, [K.take, K.out], { look: { [spot]: "active" }, loose: spot, note: `#${spot}: ${s.gone} → ${s.key}` });
        } else {
          spot = nodes.length; nodes.push({ key: s.key, older: 0, newer: 0 });
          push(i, `${name}: ima slobodnih mesta, pa nov čvor dobija mesto ${spot} na kraju niza. Još nije u listi.`, [K.fresh], { look: { [spot]: "active" }, loose: spot, note: `${name}: nov čvor #${spot}` });
        }
        map[s.key] = spot; link(spot);
        push(i, `Mapa pamti da je ključ ${s.key} na mestu ${spot}, a čvor se vezuje odmah ispred čuvara, kao najnoviji.`, [K.map, K.ln1, K.ln2], { look: { [spot]: "found" }, ask: s.key, note: `#${spot} je sada najnoviji` });
      });
      push(steps.length, "Gotovo. Nijedan korak nije zavisio od broja ključeva u kešu. Redosled u listi, od čuvara nadesno, isti je kao u prve dve izvedbe.", [], { answer: a, note: "kraj" });
      return out;
    },
    draw(f, { ops, cap }) {
      const BW = 70, STEP = 106, m = [...opsRow(ops, f.op), mid("note", 60, f.note)];
      const row = [0];
      for (let at = f.nodes[0].newer; at; at = f.nodes[at].newer) row.push(at);
      const x0 = 380 - ((row.length + 1) * STEP - 36) / 2, x = (i) => x0 + i * STEP;
      row.forEach((id, i) => m.push(mark.cell(`n${id}`, x(i), 78, BW, 40, id ? String(f.nodes[id].key) : "čuvar", { size: id ? 18 : 14, sub: `#${id}`, state: f.look[id] ?? "idle" })));
      m.push(mark.cell("end", x(row.length), 78, BW, 40, "čuvar", { size: 14, sub: "#0", state: "ghost" }));
      row.forEach((id, i) => {
        const next = row[i + 1] ?? 0;
        m.push(mark.link(`f${id}`, x(i) + BW + 2, 91, x(i + 1) - 3, 91, { arrow: true, state: f.changed[`${id}_newer`] ? "active" : "idle" }));
        m.push(mark.link(`r${next}`, x(i + 1) - 2, 107, x(i) + BW + 3, 107, { arrow: true, state: f.changed[`${next}_older`] ? "active" : "idle" }));
      });
      if (f.loose) m.push(mark.cell(`n${f.loose}`, 345, 152, BW, 40, String(f.nodes[f.loose].key), { size: 18, sub: `#${f.loose}`, state: "active" }));
      const cx = (i) => 92 + i * 108;
      m.push(label("tk", 8, 256, "key"), label("to", 8, 286, "older"), label("tn", 8, 316, "newer"), label("tm", 8, 366, "map"));
      for (let i = 0; i <= cap; i++) {
        const n = f.nodes[i];
        m.push(label(`h${i}`, cx(i) + 48, 230, `nodes[${i}]`, { anchor: "middle", size: 13 }));
        ["key", "older", "newer"].forEach((p, r) => m.push(mark.cell(`c${i}_${p}`, cx(i), 238 + r * 30, 96, 27, !n ? "" : n[p] == null ? "–" : String(n[p]), { size: 15, state: !n ? "dim" : f.changed[`${i}_${p}`] ? "active" : "idle" })));
      }
      Object.entries(f.map).forEach(([k, at], i) => m.push(mark.cell(`m${k}`, cx(i), 348, 96, 27, `${k} → ${at}`, { size: 14, state: String(f.ask) === k ? "found" : "idle" })));
      m.push(mid("legend", 406, "gornja strelica je newer, donja older · levo je najstariji, desno najnoviji"));
      return m;
    },
  };

  // ---------- poređenje ----------
  const LAYOUTS = [["tok", "čitanje, a posle promašaja upis"], ["pogodak", "čita se ključ koji je u kešu"], ["promasaj", "čita se ključ kog nema"], ["izbacivanje", "upis novog ključa u pun keš"]];
  const FILES = [["recency_vec", "niz po upotrebi"], ["stamps", "redni broj"], ["linked", "mapa i lista"]];
  const compare = {
    nLabel: "broj mesta u kešu", layouts: LAYOUTS,
    benchNote: `Svaki broj je vreme za <b>1.000 naredbi</b> nad punim kešom, medijana 15 krugova od po najmanje 8 ms, svaki u novom procesu, <code>cargo run --release</code>. Spori slučajevi sa preko 1.000 mesta mere se kraćim krugom, pa se preračunavaju na 1.000. Ključevi i vrednosti su <code>u64</code>, a obe mape su <code>HashMap</code> sa podrazumevanim hešom. Prva grupa liči na stvarnu upotrebu: mogućih ključeva je osam puta više nego mesta, a neki se traže mnogo češće. Nanosekunde važe za ovaj računar; bitni su odnosi.`,
    verdictTitle: "Izabrano: mapa i lista",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), us = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const at = (k, n) => bench[k].find((b) => b.n === n), sizes = bench.tok.map((b) => b.n), big = sizes.at(-1);
      const table = (n) => `<table><thead><tr><th>${num(n)} mesta</th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.map(([k, t]) => `<tr><td>${t}</td>${FILES.map(([f]) => `<td>${us(at(k, n)[f])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      const losses = (file) => { const rows = LAYOUTS.map(([k, t]) => [t, bench[k].filter((b) => b[file] < b.linked * 0.9)]).filter(([, bs]) => bs.length); return rows.length ? rows.map(([t, bs]) => `${t} (mesta: ${bs.map((b) => num(b.n)).join("; ")}; najviše ${r(Math.max(...bs.map((b) => b.linked / b[file])))} puta)`).join("; ") : "ni u jednom merenju za više od 10 %"; };
      const times = (k, f) => r(at(k, big)[f] / at(k, big).linked), mem = at("memorija", big);
      return `${table(sizes[0])}${table(1000)}${table(big)}
        <p>Samo mapa i lista imaju O(1) za svaku naredbu, i to odlučuje. Na ${num(big)} mesta upis novog ključa u pun keš traje ${times("izbacivanje", "recency_vec")} puta kraće nego kod niza i ${times("izbacivanje", "stamps")} puta kraće nego kod rednog broja.</p>
        <ul><li><b>Gde gubi od niza:</b> ${losses("recency_vec")}. Mali niz stane u nekoliko redova procesorskog keša, a računanje heša košta više od pregleda celog niza.</li>
        <li><b>Gde gubi od rednog broja:</b> ${losses("stamps")}. Pogodak tamo samo upiše broj, a ovde prevezuje čvorove.</li>
        <li><b>Memorija:</b> na ${num(big)} mesta po ključu ide ${r(mem.recency_vec)} bajtova u nizu, ${r(mem.stamps)} sa rednim brojem i ${r(mem.linked)} u mapi sa listom. Izabrano rešenje troši najviše.</li>
        <li><b>Praktično pravilo:</b> keš od desetak mesta neka bude običan niz. Keš kome se zna da nikad neće biti pun ne treba ni da izbacuje, pa je dovoljna sama mapa.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>niz po upotrebi</th><th>redni broj</th><th>mapa i lista</th></tr></thead><tbody>
        <tr><td>zapis važi samo neko vreme</td><td colspan="3">uz vrednost ide i vreme upisa, a ${code("get")} istekao zapis računa kao promašaj</td></tr>
        <tr><td>ograničenje je u bajtovima</td><td>izbacuje se sa početka dok zbir ne padne</td><td>pregled za svako izbacivanje</td><td>izbacuje se iza čuvara dok zbir ne padne</td></tr>
        <tr><td>velike vrednosti</td><td>pomeranje postaje skupo, pa idu iza ${code("Box")}-a</td><td colspan="2">čvor se ne pomera, pa ne smeta</td></tr>
        <tr><td>brisanje po ključu</td><td>jedan ${code("remove")}</td><td>jedan ${code("remove")}</td><td>${code("unlink")} i spisak slobodnih mesta</td></tr>
        <tr><td>više niti</td><td colspan="3">brava oko celog keša, jer i čitanje menja redosled</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Kod niza i kod izbacivanja sa rednim brojem vreme raste srazmerno broju mesta. Kod mape i liste linija je skoro ravna, ali ne potpuno: veliki keš ne staje u keš procesora, pa svaki skok na čvor čeka glavnu memoriju. Pogodak dira najviše četiri čvora osim čuvara i jedno mesto u mapi, i svako od toga može biti u drugom kraju memorije.</p>
        <p>Grupa sa čitanjem i upisom meša pogotke i promašaje. Redni broj je tu spor iako su mu pogoci jeftini: svaki promašaj u punom kešu povuče i pregled cele mape.</p>`],
      ["Veza sa zadatkom 146", `
        <p>Isti problem je ${P146} na LeetCode-u. Tamo su uz niz i ovu listu obrađena još dva rešenja: uređena mapa ${code("BTreeMap")} sa rednim brojevima, O(log n) po naredbi, i lenji ${code("VecDeque")}, u kome se zastareli parovi preskaču tek pri izbacivanju. Ovde je dodat redni broj sa pregledom svih, jer se on u programima najčešće napiše prvi.</p>`],
      ["U stvarnom programu", `
        <p>U standardnoj biblioteci LRU keša nema. Gotovi su paketi ${code("lru")} za jednu nit i ${code("moka")} za više niti i za istek po vremenu; nijedan ovde nije meren. Kad zavisnost nije dozvoljena, opšti oblik izabranog rešenja (${code("LruCache")}) i onaj za mali broj zapisa (${code("SmallLru")}) su u ${code("crates/methods")}, uz karticu ${code("lru-kes")}.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Lista sa ${code("Rc<RefCell<…>>")} ili sirovim pokazivačima.</b> Ista ideja kao izabrano, uz posebnu alokaciju za svaki čvor, i uz brojače ili ${code("unsafe")}.</li>
        <li><b>${code("BTreeMap")} po rednom broju i lenji red.</b> Poboljšanja druge scene; obrađena su u zadatku 146.</li>
        <li><b>LFU</b>, izbacivanje najređe korišćenog. To je drugo pravilo, a ne druga izvedba istog: čuva ono što je popularno, ali sporo zaboravlja ono što je nekad bilo.</li>
        <li><b>CLOCK</b> i uzorkovanje. Približan LRU, pa odgovori nisu isti kao ovde. CLOCK je opisan u tabu „Dublje“.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const single = (f, y, two) => {
    const X = (i) => 70 + i * 110, names = ["A", "B", "C", "D", "E", "F"], m = [];
    const gone = f.cut, p = two ? "d" : "s";
    names.forEach((t, i) => m.push(mark.cell(`${p}${t}`, X(i), y, 66, 36, t, { size: 17, state: i === 4 ? (gone ? "ghost" : "active") : f.seen.includes(i) ? (i === 3 ? "found" : "compare") : "idle" })));
    for (let i = 0; i < 5; i++) if (!(gone && (i === 3 || i === 4))) {
      m.push(mark.link(`${p}f${i}`, X(i) + 68, y + (two ? 11 : 18), X(i + 1) - 3, y + (two ? 11 : 18), { arrow: true }));
      if (two) m.push(mark.link(`${p}r${i}`, X(i + 1) - 2, y + 25, X(i) + 69, y + 25, { arrow: true }));
    }
    if (gone) m.push(mark.arc(`${p}arc`, X(3) + 33, X(5) + 33, y - 4, 30, { state: "found" }));
    return m;
  };
  function twoLinks() {
    const f = [{ a: { seen: [] }, b: { seen: [] }, n: 0, say: "Mapa je dala čvor E, i on treba da izađe iz liste. Posle toga veza iz D mora da vodi na F. Pitanje je samo kako se stiže do D." }];
    for (let i = 0; i < 4; i++) f.push({ a: { seen: Array.from({ length: i + 1 }, (_, k) => k) }, b: { seen: [] }, n: i + 1, say: i < 3 ? `Gornja lista zna samo napred. Da bi se našao čvor ispred E, kreće se od početka. ${"ABCD"[i]} vodi na ${"ABCDE"[i + 1]}, a to nije E.` : "D vodi na E, dakle D je prethodnik. Za listu od 100.000 čvorova je to u proseku 50.000 skokova, i mapa više ništa ne vredi." });
    f.push({ a: { seen: [3], cut: true }, b: { seen: [] }, n: 4, say: "Tek sada D može da se veže za F. Samo prevezivanje je jedan upis; skupo je bilo traženje." });
    f.push({ a: { seen: [3], cut: true }, b: { seen: [3] }, n: 4, say: "U donjoj listi E pamti i prethodnika. D se čita iz samog čvora, u jednom koraku." });
    f.push({ a: { seen: [3], cut: true }, b: { seen: [3], cut: true }, n: 4, say: "D i F se vezuju jedan za drugog. Druga veza po čvoru košta četiri bajta, a za nju se dobija O(1)." });
    return f;
  }
  function scan() {
    const asked = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4], f = [], lru = [], keep = [];
    let a = 0, b = 0;
    asked.forEach((k, i) => {
      const inA = lru.includes(k), inB = keep.includes(k);
      if (inA) { a++; lru.splice(lru.indexOf(k), 1); } else if (lru.length === 3) lru.shift();
      lru.push(k);
      if (inB) { b++; keep.splice(keep.indexOf(k), 1); } else if (keep.length === 3) keep.pop();
      keep.push(k);
      f.push({ i, asked, lru: [...lru], keep: [...keep], a, b, k, say: i < 3 ? `Zahtev ${k}. Dok ima mesta, oba pravila rade isto: prvi put je uvek promašaj.` : i === 3 ? "Zahtev 4, a mesta su samo tri. LRU izbacuje 1, jer je najstariji. A baš 1 je sledeći na redu." : i === 11 ? `Posle 12 zahteva LRU ima ${a} pogodaka, a pravilo „izbaci najnoviji“ ${b}. Krug je samo za jedan ključ veći od keša, i to je LRU-u dovoljno da promaši svaki put.` : `Zahtev ${k}: LRU ${inA ? "pogađa" : "promašuje"}, drugo pravilo ${inB ? "pogađa" : "promašuje"}.` });
    });
    return f;
  }
  function clock() {
    const keys = [11, 12, 13, 14, 15, 16], bits = [0, 0, 0, 0, 0, 0], f = [];
    let hand = 0;
    const push = (say, look = {}, note = "") => f.push({ keys: [...keys], bits: [...bits], hand, look, note, say });
    push("Šest mesta i kazaljka. Umesto tačnog redosleda, svaki ključ ima jedan bit: da li je korišćen otkad je kazaljka prošla.", {}, "početak");
    for (const k of [11, 12, 14]) { const i = keys.indexOf(k); bits[i] = 1; push(`Čitanje ključa ${k} samo postavlja njegov bit na 1. Nema prevezivanja, pa mnogo niti može da čita istovremeno.`, { [i]: "found" }, `čita se ${k}`); }
    for (const fresh of [17, 18]) {
      while (bits[hand]) { bits[hand] = 0; const i = hand; hand = (hand + 1) % 6; push(`Treba mesto za ${fresh}. Ključ ${keys[i]} je skoro korišćen, pa dobija drugu priliku: bit mu pada na 0, a kazaljka ide dalje.`, { [i]: "compare" }, `traži se mesto za ${fresh}`); }
      const i = hand, old = keys[i];
      keys[i] = fresh; hand = (hand + 1) % 6;
      push(`Ključ ${old} ima bit 0, dakle od poslednjeg prolaska kazaljke niko ga nije koristio. On ispada, a ${fresh} dolazi na njegovo mesto.${fresh === 18 ? " Preskočen je 14, koji je čitan, iako se među nekorišćenima ne zna tačno ko je najstariji." : ""}`, { [i]: "active" }, `${old} → ${fresh}`);
    }
    return f;
  }
  const deep = {
    title: "Iza LRU pravila",
    figures: {
      "Zašto lista mora da ima dve veze": {
        label: "vađenje čvora E iz sredine", height: 250, frames: twoLinks,
        draw: (f) => [label("a", 70, 26, `veza samo napred · skokova od početka: ${f.n}`), ...single(f.a, 66, false), label("b", 70, 146, "veze u oba smera · skokova od početka: 0"), ...single(f.b, 186, true)],
      },
      "Kad LRU ne pomaže": {
        label: "četiri ključa ukrug, a tri mesta", height: 226, frames: scan,
        draw(f) {
          const m = f.asked.map((k, i) => mark.cell(`q${i}`, 44 + i * 56, 10, 50, 30, String(k), { size: 15, state: i < f.i ? "seen" : i === f.i ? "active" : "idle" }));
          [["l", "LRU", f.lru, f.a, 66], ["n", "izbaci najnoviji", f.keep, f.b, 146]].forEach(([p, name, row, hits, y]) => {
            m.push(label(`${p}t`, 44, y + 28, name), label(`${p}h`, 560, y + 28, `pogodaka: ${hits}`));
            for (let i = 0; i < 3; i++) m.push(mark.cell(`${p}s${i}`, 230 + i * 96, y, 88, 46, "", { state: "dim" }));
            row.forEach((k, i) => m.push(mark.cell(`${p}${k}`, 236 + i * 96, y + 5, 76, 36, String(k), { size: 17, state: k === f.k ? "active" : "idle" })));
          });
          return m;
        },
      },
      "Približan LRU: CLOCK": {
        label: "jedan bit umesto liste", height: 200, frames: clock,
        draw(f) {
          const m = [mid("n", 26, f.note), label("k", 20, 78, "ključ"), label("b", 20, 120, "bit")];
          f.keys.forEach((k, i) => { m.push(mark.cell(`k${i}`, 90 + i * 104, 54, 92, 38, String(k), { size: 17, state: f.look[i] ?? "idle" })); m.push(mark.cell(`b${i}`, 90 + i * 104, 100, 92, 30, String(f.bits[i]), { size: 15, state: f.bits[i] ? "found" : "dim" })); });
          m.push(mark.pointer("hand", 136 + f.hand * 104, 136, "kazaljka"));
          return m;
        },
      },
      "Kako leži u memoriji": {
        label: "bajtovi jednog čvora", height: 250,
        frames: () => [
          { n: 1, say: "Ključ i vrednost su po osam bajtova. Nizu po upotrebi više od toga ne treba: redosled je samo mesto u nizu." },
          { n: 2, say: "Redni broj upotrebe dodaje još osam bajtova. Uz to ključ u mapi vuče i prazna mesta tabele." },
          { n: 3, say: "Čvor liste sa vezama od po četiri bajta ima 24 bajta. Uz njega ide i par ključ i mesto u mapi, pa je ovo rešenje najveće." },
          { n: 4, say: "Sa pravim pokazivačima bi svaka veza imala osam bajtova, pa čvor 32, i još zaglavlje alokatora za svaki čvor na heap-u." },
        ],
        draw(f) {
          const B = 14, rows = [["niz", [["key", 8], ["value", 8]]], ["redni broj", [["key", 8], ["value", 8], ["used", 8]]], ["lista, u32", [["key", 8], ["value", 8], ["older", 4], ["newer", 4]]], ["lista, pokazivači", [["key", 8], ["value", 8], ["older", 8], ["newer", 8]]]], m = [];
          rows.slice(0, f.n).forEach(([name, parts], r) => {
            let x = 170; const y = 18 + r * 56;
            m.push(label(`t${r}`, 14, y + 24, name));
            for (const [p, n] of parts) { m.push(mark.cell(`c${r}_${p}`, x, y, n * B - 2, 36, p, { size: 14, state: r === f.n - 1 ? "active" : p === "key" || p === "value" ? "idle" : "seen" })); x += n * B; }
            m.push(label(`s${r}`, x + 12, y + 24, `${parts.reduce((s, [, n]) => s + n, 0)} B`));
          });
          return m;
        },
      },
    },
    article: [
      ["Problem", `<p>Keš bez granice je curenje memorije sa lepšim imenom: svaki novi ključ ostaje zauvek. Čim granica postoji, mora da postoji i pravilo koga izbaciti. Najbolje bi bilo izbaciti onoga ko će biti potreban najkasnije, ali to traži poznavanje budućnosti. LRU gleda unazad i pretpostavlja da će budućnost ličiti na skoru prošlost.</p>`],
      ["Zašto lista mora da ima dve veze", `<p>Vađenje čvora znači da njegov prethodnik dobije novu vezu. U jednostruko povezanoj listi čvor ne zna ko mu je prethodnik, pa se on mora tražiti od početka. Mapa bi mogla da pamti prethodnika umesto samog čvora, i to radi, ali tada svako prevezivanje mora da popravi i mapu za suseda. Druga veza je prostija.</p>`],
      ["Kad LRU ne pomaže", `<p>Najgori slučaj je kružni prolaz kroz podatke koji su samo malo veći od keša: noćni izveštaj koji čita celu tabelu, ili petlja kroz listu fajlova. LRU tada uvek izbaci baš ono što je sledeće na redu i nema nijedan pogodak. Usput izbaci i sve što su drugi do tada koristili.</p>
        <p>Zato baze i operativni sistemi retko koriste čist LRU. Čest lek je da nov ključ prvo dođe u mali probni deo, a u glavni pređe tek kad se upotrebi drugi put. Na toj ideji su 2Q, segmentirani LRU i, sa merenjem učestalosti, TinyLFU, na kome se zasniva ${code("moka")}.</p>`],
      ["Približan LRU: CLOCK", `<p>Tačan LRU i pri čitanju menja zajedničku listu, pa niti čekaju jedna drugu. CLOCK pri čitanju postavlja jedan bit, a posao odlaže do izbacivanja. Kazaljka ide ukrug: ko ima 1, dobija 0 i ostaje, a ko ima 0, ispada.</p>
        <p>Za jedno izbacivanje kazaljka u najgorem slučaju obiđe ceo krug, ali svaki bit koji obori neko je pre toga postavio čitanjem ili upisom. Zato je posao u proseku O(1) po naredbi. Na istoj zamisli se zasnivaju mnogi sistemi za izbacivanje stranica iz memorije.</p>`],
      ["Kako leži u memoriji", `<p>Sam keš je na stack-u samo nekoliko polja: ${code("HashMap")} i ${code("Vec")} pokazuju na svoje blokove na heap-u. Svi čvorovi su u jednom bloku, jedan do drugog, pa je alokacija jedna, a ne po jedna za svaki ključ.</p>
        <p>Mapa uz svaki čvor drži još 16 bajtova za par ključ i mesto, jedan kontrolni bajt, i prazna mesta, jer tabela nije puna do kraja. Zato je izmerena memorija po ključu oko dva puta veća od samog čvora. Ključ je pritom zapisan dvaput: u mapi, da bi se našao, i u čvoru, da bi se pri izbacivanju znalo šta se briše iz mape.</p>`],
      ["Analogija", `<p>Gomila papira na stolu. Svaki papir koji se upotrebi vrati se na vrh, i posle nekog vremena je na dnu ono što nikome ne treba. Niko nije zapisivao datume. Granica poređenja: u gomili se papir traži prelistavanjem, a ovde mapa kaže tačno gde je.</p>`],
      ["Kad se primenjuje", `<ul><li><b>Skupi pozivi sa ponavljanjem:</b> odgovori servisa, otvoreni fajlovi, pripremljeni upiti, umanjene slike.</li>
        <li><b>Memorija je tvrda granica</b>, a promašaj je samo sporiji, ne i pogrešan.</li>
        <li><b>Ne</b> kad su ključevi ravnomerno nasumični: tada svako pravilo pogađa podjednako često, pa je bolje najprostije.</li>
        <li><b>Ne</b> kad podaci zastarevaju. LRU ne zna da li je vrednost i dalje tačna; za to treba rok ili poruka da se nešto promenilo.</li></ul>`],
      ["Veze sa drugim strukturama", `<ul><li><a href="../../architecture/cache_aside/index.html"><b>Cache-aside</b></a>: kako se keš drži uz bazu, i kad u njemu ostane stara vrednost.</li>
          <li>${HASH} je polovina izabranog rešenja: ona nalazi, a ništa ne zna o redosledu.</li>
        <li>${concept("povezana-lista", "Povezana lista")} je druga polovina, i jedan od retkih slučajeva gde je lista pravi izbor: vadi se iz sredine, a mesto je već poznato.</li>
        <li><a href="../ring_buffer/index.html">Ring buffer</a> daje red dolaska. Kad čitanje ne treba da osvežava, on je dovoljan i mnogo jeftiniji.</li>
        <li>${concept("lru-kes", "LRU keš")} je stranica pojma, sa spiskom zadataka.</li>
        <li><a href="../splay_tree/index.html"><b>Splay tree</b></a>: i tamo skoro tražen ključ dolazi na početak, samo što je početak koren stabla.</li></ul>`],
    ],
  };

  LC.start({
    title: "LRU cache", group: "Caches", home: "data_structures/index.html", strict: true,
    summary: "Keš sa ograničenim brojem mesta, iz koga ispada ključ koji najduže nije korišćen: hash mapa i dvostruko povezana lista, pa su i čitanje i upis O(1).",
    input: {
      fields: [{ id: "cap", label: "broj mesta", size: 3 }, { id: "ops", label: "naredbe: +k upis, ?k čitanje", size: 34 }],
      presets: [
        { label: "Čitanje spasava ključ 1", values: { cap: "3", ops: "+1 +2 +3 ?1 +4 ?2 +3 +5" } },
        { label: "Ponovni upis ne izbacuje", values: { cap: "2", ops: "+7 +8 +7 +9 ?8 ?7" } },
        { label: "Krug veći od keša: samo promašaji", values: { cap: "3", ops: "+1 +2 +3 +4 ?1 +1 ?2 +2 ?3" } },
        { label: "Jedno mesto", values: { cap: "1", ops: "+5 ?5 +6 ?5 ?6" } },
        { label: "Sve staje", values: { cap: "5", ops: "+10 +20 +30 ?10 ?20" } },
        { label: "Mnogo čitanja istog ključa", values: { cap: "4", ops: "+1 +2 +3 +4 ?1 ?1 ?1 +5 +6 ?2" } },
      ],
      parse(v) {
        const cap = Number(v.cap);
        if (!/^[1-5]$/.test(v.cap.trim())) throw new Error("Broj mesta je od 1 do 5.");
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          if (!/^[+?]\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije naredba. Piše se +7 za upis i ?7 za čitanje, sa brojem do 99.`);
          return { kind: s[0] === "+" ? "put" : "get", key: Number(s.slice(1)) };
        });
        if (ops.length < 3 || ops.length > 12) throw new Error("Za prikaz treba od 3 do 12 naredbi.");
        if (!ops.some((o) => o.kind === "put")) throw new Error("Treba bar jedan upis, inače je keš stalno prazan.");
        return { cap, ops };
      },
      random(rnd) {
        const cap = 1 + Math.floor(rnd() * 5), n = 3 + Math.floor(rnd() * 10);
        const ops = Array.from({ length: n }, () => ({ kind: rnd() < 0.55 ? "put" : "get", key: 1 + Math.floor(rnd() * (cap + 3)) }));
        ops[0].kind = "put";
        return { cap, ops };
      },
      /** Nezavisno od scena: odgovor se računa iz vremena poslednje upotrebe, bez ikakvog redosleda. */
      valid({ cap, ops }, ans) {
        const used = new Map(), out = [];
        ops.forEach(({ kind, key }, t) => {
          if (kind === "get") out.push(`${key} ${used.has(key) ? "ima" : "nema"}`);
          if (kind === "get" && !used.has(key)) return;
          if (!used.has(key) && used.size === cap) used.delete([...used].reduce((a, b) => (b[1] < a[1] ? b : a))[0]);
          used.set(key, t);
        });
        return ans === `${out.length ? out.join(", ") + " · " : ""}od najstarijeg: ${[...used].sort((a, b) => a[1] - b[1]).map(([k]) => k).join(" ")}`;
      },
    },
    scenes: [task, vec, stamps, linked],
    compare,
    deep,
  });
})();
