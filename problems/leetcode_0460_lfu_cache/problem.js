// LFU Cache: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je kapacitet i spisak poziva, a svaka scena ih izvršava redom nad svojom strukturom.
(() => {
  const { mark, W } = LC;
  const MAX_OPS = 12, MAX_CAP = 4;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const puta = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "put" : "puta"}`;
  const uses = (n) => `${n} ${plural(n, "korišćenje", "korišćenja", "korišćenja")}`;
  const concept = (file, text) => `<a href="../../concepts/${file}.html">${text}</a>`;
  const problem = (number, name, scene, text) => `<a href="../leetcode_${number}_${name}/index.html#${scene}">${text}</a>`;

  // ---------- zajedničko ----------
  const OW = 58, OG = 3, SY = 14, SH = 30;
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const opShort = (o) => (o.put ? `put ${o.key},${o.value}` : `get ${o.key}`);
  const opCode = (o) => code(o.put ? `put(${o.key}, ${o.value})` : `get(${o.key})`);
  /** Položaj polja u redu koji stoji na sredini scene. */
  const spot = (count, w, gap, at) => (W - (count * (w + gap) - gap)) / 2 + at * (w + gap);
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 14 });
  /** Traka sa pozivima: tekući je aktivan, a ispod izvršenih get stoji rezultat. */
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, spot(ops.length, OW, OG, i), SY, OW, SH, opShort(o), {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? ops.length) ? "seen" : "idle", sub: f.out[i] == null ? "" : `→ ${show(f.out[i])}`,
  }));
  const answerText = (out) => code(`[null, ${out.map((v) => (v == null ? "null" : v)).join(", ")}]`);
  /** Duže objašnjenje samo prvi put, posle kraće. */
  const teller = () => { const told = new Set(); return (id, long, short = "") => { if (told.has(id)) return short; told.add(id); return long; }; };

  /** Nezavisan uzor: uz svaki ključ stoje svi trenuci korišćenja, a izlazi onaj sa najkraćim spiskom. */
  function reference({ capacity, ops }) {
    const all = [];
    return ops.map((o, t) => {
      const e = all.find((x) => x.key === o.key);
      if (e) e.when.push(t);
      if (!o.put) return e ? e.value : -1;
      if (e) { e.value = o.value; return null; }
      if (!capacity) return null;
      if (all.length === capacity) {
        const worst = all.reduce((a, b) => (b.when.length < a.when.length || (b.when.length === a.when.length && b.when.at(-1) < a.when.at(-1)) ? b : a));
        all.splice(all.indexOf(worst), 1);
      }
      all.push({ key: o.key, value: o.value, when: [t] });
      return null;
    });
  }

  /** Prazna mesta u kešu, u jednom redu. */
  const slots = (capacity, w, g, y, h) => (capacity ? Array.from({ length: capacity }, (_, s) => mark.cell("slot" + s, spot(capacity, w, g, s), y, w, h, "", { state: "ghost" })) : [mark.text("nocap", W / 2, y + h / 2, "kapacitet je 0", { anchor: "middle", cls: "strong", size: 16 })]);

  /** Ko od dva zapisa pre izlazi: manji broj, pa davnije vreme. */
  const sooner = (a, b) => a.n - b.n || a.t - b.t;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izlazi najređe korišćen, a među jednakima najdavnije", height: 330,
    lead: "Keš sa najviše <code>capacity</code> ključeva. <code>get(key)</code> vraća vrednost ili −1, a <code>put(key, value)</code> upisuje. Kad je keš pun, nov ključ istiskuje onaj koji je <b>najmanje puta korišćen</b>. Ako ih je više, izlazi onaj koji najduže nije korišćen. Oba poziva treba da budu <b>O(1) u proseku</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>LRU keš iz zadatka ${problem("0146", "lru_cache", "zadatak", "146")} pita „kad si poslednji put bio potreban“. LFU (<i>least frequently used</i>) pita „koliko puta si bio potreban“. Uz svaki ključ stoji brojač:</p>
        <ul><li>nov ključ ulazi sa brojem 1, jer je i sam upis korišćenje;</li>
        <li><code>get</code> koji pogodi i <code>put</code> postojećeg ključa povećavaju broj za 1;</li>
        <li>kad mesta nema, a ključ je nov, izlazi onaj sa najmanjim brojem. Ako taj broj ima više njih, izlazi najdavnije korišćen među njima.</li></ul>
        <p>Izbačen ključ gubi i svoj broj. Ako se kasnije vrati, kreće ponovo od 1.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>1 ≤ capacity ≤ 10<sup>4</sup>.</b> Ranija verzija zadatka je dozvoljavala i 0. Takav keš ništa ne pamti, i rešenja ovde rade i tada.</li>
        <li><b>0 ≤ key ≤ 10<sup>5</sup>, 0 ≤ value ≤ 10<sup>9</sup>.</b> Vrednost −1 zato nikad nije prava, pa sme da znači „nema“.</li>
        <li><b>Najviše 2 · 10<sup>5</sup> poziva.</b> Broj korišćenja jednog ključa zato ne prelazi 200.000.</li></ul>`],
      ["Ključno zapažanje: ključ se u redosledu pomera samo do sledeće grupe", `
        <p>Na slici ključevi stoje redom kojim bi izlazili: prvo po broju, a kod istog broja po vremenu. Kad se ključ sa brojem c iskoristi, njegov broj je c + 1, a on je <b>najskorije</b> korišćen od svih. Zato mu je mesto tačno na kraju grupe c + 1. Ne mora da se poredi ni sa kim iz nje.</p>
        <p>Pošto svaka grupa sama od sebe ostaje uređena po vremenu, nije potrebno ni da se vreme pamti.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b><code>put</code> postojećeg ključa se računa kao korišćenje.</b> Menja vrednost, povećava broj, i nikog ne izbacuje, ni kad je keš pun.</li>
        <li><b>Nerešeno po broju.</b> Tada odlučuje poslednje korišćenje, a ne vreme upisa.</li>
        <li><b>Nov ključ se izbaci odmah.</b> Izbacuje se <b>pre</b> upisa. Obrnuto bi novi, sa brojem 1, često bio baš onaj najređi.</li>
        <li><b>Najmanji broj ostane star.</b> Posle upisa novog ključa najmanji je uvek 1, ma koliki bio pre toga.</li></ul>`],
      ["Nov ključ je u najvećoj opasnosti", `
        <p>U početnom primeru ključ 4 uđe, a već sledeći nov ključ ga izbaci, jer drugi u kešu imaju bar dva korišćenja. LRU bi ga sačuvao, jer je najskoriji. To nije greška, nego osobina ovog pravila: u LFU kešu mesto se zaslužuje ponavljanjem.</p>`],
    ],
    frames({ capacity, ops }) {
      let all = [];
      const out = ops.map(() => null), f = [], tell = teller();
      const snap = (o) => f.push({ all: [...all].sort(sooner).map((e) => ({ ...e })), out: [...out], ...o });
      snap({ at: -1, say: capacity ? `Prazan keš za ${capacity} ${plural(capacity, "ključ", "ključa", "ključeva")}. Na vrhu su pozivi. Ključevi će stajati <b>redom kojim bi izlazili</b>: krajnji levo je onaj koji sledeći izlazi. Ispod svakog piše koliko puta je korišćen.` : "Kapacitet je 0, pa keš ne sme da zapamti ništa." });
      ops.forEach((o, i) => {
        const e = all.find((x) => x.key === o.key);
        if (e) {
          const jump = all.filter((x) => x !== e && x.n === e.n + 1).length;
          e.n++; e.t = i; if (o.put) e.value = o.value; else out[i] = e.value;
          snap({ at: i, now: o.key, say: `${opCode(o)}: ${o.put ? `ključ ${o.key} već postoji, pa mu se menja vrednost. ${tell("put", "I to je korišćenje, a niko ne izlazi, jer nov ključ nije ni stigao. ")}` : `vraća ${e.value}. `}Broj raste na ${e.n}. ${tell("move", `Upravo je korišćen, pa ide na kraj grupe sa brojem ${e.n}: ${jump ? "iza svih koji ga već imaju" : "ovde je u njoj prvi"}.`, jump ? "Staje iza onih koji taj broj već imaju." : "")}` });
          return;
        }
        if (!o.put) { out[i] = -1; snap({ at: i, say: `${opCode(o)}: ključa ${o.key} nema, vraća se −1. ${tell("miss", "Promašaj nije korišćenje, pa se redosled ne menja.")}` }); return; }
        if (!capacity) { snap({ at: i, say: `${opCode(o)}: nema gde da se upiše, poziv ne radi ništa.` }); return; }
        let gone = null, note = "";
        if (all.length === capacity) {
          all.sort(sooner); gone = all.shift();
          const rivals = all.filter((x) => x.n === gone.n), oldest = all.find((x) => x.t < gone.t);
          note = `keš je pun, a ključ ${o.key} je nov. Izlazi krajnji levi, ${gone.key}, sa ${gone.n === 1 ? "samo jednim korišćenjem" : `brojem ${gone.n}`}. ${rivals.length ? `Isti broj ${rivals.length === 1 ? "ima" : "imaju"} i ${rivals.map((x) => x.key).join(", ")}, ali ${gone.key} najduže nije korišćen. ` : ""}${oldest ? `LRU bi izbacio ključ ${all.reduce((a, b) => (b.t < a.t ? b : a)).key}, koji najduže nije korišćen, iako ukupno ima više korišćenja. ` : ""}`;
        }
        all.push({ key: o.key, value: o.value, n: 1, t: i });
        snap({ at: i, now: o.key, gone, say: `${opCode(o)}: ${gone ? note : "ima mesta. "}Ključ ${o.key} ulazi sa brojem 1${all.filter((x) => x.n === 1).length > 1 ? ", iza ostalih koji imaju 1" : ""}.` });
      });
      snap({ answer: out, say: `Izlaz je ${answerText(out)}: <code>null</code> za konstruktor i za svaki <code>put</code>. Teško je da se ovaj redosled održava, a da se ključevi ne pregledaju i ne porede.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 108, g = 22, y = 136, m = [...strip(f, ops), label("cap", 108, "ključ: vrednost, redom kojim bi izlazili"), ...slots(capacity, w, g, y, 48)];
      f.all.forEach((e, s) => m.push(mark.cell("e" + e.key, spot(capacity, w, g, s), y, w, 48, `${e.key}: ${e.value}`, { size: 18, state: e.key === f.now ? "active" : "idle", sub: puta(e.n) })));
      if (capacity) m.push(mark.text("next", spot(capacity, w, g, 0), y + 88, "↑ sledeći izlazi", { cls: "label", size: 13 }));
      if (f.gone) m.push(mark.cell("e" + f.gone.key, spot(capacity, w, g, 0), 250, w, 40, `${f.gone.key}: ${f.gone.value}`, { size: 16, state: "dim", sub: "izbačen" }));
      return m;
    },
  };

  /** Zajednički tok za prva dva rešenja: broj i vreme uz svaki ključ. */
  const record = (e) => code(`(${e.n}, ${e.t}, ${e.key})`);

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz pri izbacivanju", name: "Mapa i prolaz pri izbacivanju", file: "scan_all", technique: ["Counting"], title: "Broj i vreme uz ključ, a najgori se traži kad zatreba", height: 270,
    time: "O(n)", space: "O(n)",
    lead: "Mapa ključ → vrednost, broj korišćenja i vreme poslednjeg. Pogodak menja samo svoj red. Tek kad neko mora da izađe, pregledaju se svi. Ovde je n kapacitet, a složenost je za najskuplji poziv.",
    pro: "Najkraći kod; pogodak je jedna pretraga mape i ništa više", con: "Svako izbacivanje prolazi kroz ceo keš",
    why: [["Prednost", "Kad se skoro nikad ne izbacuje, nema nikakvog dodatnog posla oko redosleda."], ["Mana", "Sa 10.000 ključeva jedan nov ključ pregleda svih 10.000."]],
    article: [
      ["Ideja", `<p>Pravilo izbacivanja poredi dva podatka: koliko puta i kada poslednji put. Oba stoje uz vrednost, u istoj mapi. Ko je najgori ne piše nigde, nego se izračuna kad zatreba.</p>`],
      ["Zašto je tačno", `
        <p><code>clock</code> raste pri svakom korišćenju, pa dva ključa nikad nemaju isto vreme. Zato par (broj, vreme) ima tačno jedan najmanji član, i to je baš onaj koga pravilo bira. Redosled kojim mapa vraća ključeve ne utiče na odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> <code>get</code> je O(1) u proseku, a <code>put</code> novog ključa u pun keš O(n). Ako svih 2 · 10<sup>5</sup> poziva naizmenično traži i upisuje ključ koga nema, to je oko 10<sup>5</sup> izbacivanja po 10<sup>4</sup> ključeva, dakle milijarda pregledanih redova.</p>
        <p><b>Memorija, O(n)</b>: jedna mapa.</p>`],
      ["Kad je ovo dobar izbor", `<p>Kad je keš mali, ili kad je dovoljno velik da se retko puni. Isto pravilo koriste i pravi sistemi, samo bez celog prolaza: pogledaju nekoliko nasumičnih ključeva i izbace najgoreg od njih. Dobije se približan LFU, bez ijedne dodatne veze.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>min_by_key</code> dobija torku <code>(e.count, e.time)</code>. Torke se porede član po član, pa vreme odlučuje samo kad su brojevi jednaki. Srodno sa ${concept("max-by-key", "max_by_key")}.</li>
        <li>Prolaz pozajmljuje mapu, a brisanje traži <code>&amp;mut</code>. Zato se ključ iz <code>Some((&amp;worst, _))</code> prekopira, pa pozajmica prestane pre brisanja.</li>
        <li>Vreme je redni broj poziva, a ne sat. Sat ume da vrati istu vrednost dvaput, i sporiji je.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      const all = [], out = ops.map(() => null), f = [], tell = teller();
      let clock = 0;
      const snap = (o) => f.push({ all: all.map((e) => ({ ...e })), clock, out: [...out], ...o });
      snap({ at: -1, hl: ["entries: HashMap::with_capacity(capacity)"], say: `Prazna mapa i sat na nuli. Uz svaku vrednost će stajati <b>koliko puta</b> je korišćena i <b>kada</b> poslednji put (t).` });
      ops.forEach((o, i) => {
        const e = all.find((x) => x.key === o.key);
        if (!o.put && !e) { out[i] = -1; snap({ at: i, hl: ["return -1;"], say: `${opCode(o)}: ključa nema u mapi, vraća se −1. ${tell("miss", "Sat se ne pomera, jer ništa nije korišćeno.")}` }); return; }
        if (!capacity) { snap({ at: i, hl: ["if self.capacity == 0 {"], say: `${opCode(o)}: kapacitet je 0, pa se odmah izlazi.` }); return; }
        if (e) {
          e.n++; e.t = ++clock; if (o.put) e.value = o.value; else out[i] = e.value;
          snap({ at: i, now: o.key, hl: o.put ? ["if let Some(entry) = self.entries.get_mut(&key) {", "entry.value = value;"] : ["let Some(entry) = self.entries.get_mut(&key) else {"], say: `${opCode(o)}: ${o.put ? `ključ postoji, nova vrednost je ${o.value}` : `vraća ${e.value}`}. Broj je sada ${e.n}, a vreme ${e.t}. ${tell("hit", "Menja se samo ovaj red, a drugi se ne gledaju.")}` });
          return;
        }
        clock++;
        if (all.length === capacity) {
          const worst = [...all].sort(sooner)[0], same = all.filter((x) => x.n === worst.n).length;
          snap({ at: i, scan: true, hl: ["if self.entries.len() == self.capacity {", "let all = self.entries.iter();"], say: `${opCode(o)}: ključ je nov, a mesta nema. ${tell("scan", "Mapa ne zna ko je najređi, pa mora da se pogleda svaki red.", "Opet se gleda svaki red.")}` });
          snap({ at: i, bad: worst.key, hl: ["all.min_by_key(|(_, e)| (e.count, e.time))", "self.entries.remove(&worst);"], say: `Najmanji broj je ${worst.n}. ${same > 1 ? `Ima ih ${same}, pa odlučuje vreme: najstarije je ${worst.t}, i izlazi ključ ${worst.key}.` : `Ima ga samo ključ ${worst.key}, pa vreme nije ni važno. On izlazi.`}` });
          all.splice(all.indexOf(worst), 1);
        }
        all.push({ key: o.key, value: o.value, n: 1, t: clock });
        snap({ at: i, now: o.key, hl: ["self.entries.insert(key, entry);"], say: `${opCode(o)}: ulazi sa brojem 1 i vremenom ${clock}.` });
      });
      snap({ answer: out, hl: ["pub struct LFUCache {"], say: `Izlaz: ${answerText(out)}. Pogoci su bili jeftini, a svako izbacivanje je pregledalo ceo keš.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 136, g = 16, y = 140, x = (s) => spot(Math.max(capacity, 1), w, g, s), m = [...strip(f, ops), label("name", 112, `entries, a clock = ${f.clock}`), ...slots(capacity, w, g, y, 50)];
      f.all.forEach((e, s) => m.push(mark.cell("e" + e.key, x(s), y, w, 50, `${e.key}: ${e.value}`, { size: 18, sub: `${puta(e.n)}, t = ${e.t}`, state: e.key === f.now ? "active" : e.key === f.bad ? "found" : f.scan || f.bad != null ? "compare" : "idle" })));
      return m;
    },
  };

  // ---------- 2. uređen skup ----------
  const ordered = {
    id: "skup", tab: "2. Mapa i uređen skup", name: "Mapa i uređen skup", file: "ordered_set", technique: ["Counting"], title: "Trojke (broj, vreme, ključ) stalno poređane", height: 330,
    time: "O(log n)", space: "O(n)",
    lead: "Uz mapu stoji <code>BTreeSet</code> trojki (broj, vreme, ključ). On je uvek uređen baš po pravilu izbacivanja, pa je prva trojka ona koja sledeća izlazi. Svako korišćenje briše staru trojku i upisuje novu.",
    pro: "Redosled održava gotova struktura; lako se menja pravilo, na primer da ključ vredi više", con: "Svako korišćenje, i običan get, dvaput silazi kroz stablo",
    why: [["Prednost", "Ko izlazi vidi se po početku skupa, bez prolaza."], ["Mana", "Plaća se pri pogotku, a pogodaka u dobrom kešu ima najviše."]],
    article: [
      ["Ideja", `<p>Umesto da se najgori traži pri izbacivanju, neka redosled stalno postoji. ${concept("btreeset", "BTreeSet")} poredi trojke član po član: prvo broj, pa vreme. To je tačno pravilo iz zadatka.</p><p>Mapa ostaje potrebna. Da bi se stara trojka obrisala, mora da se zna koji su broj i vreme u njoj.</p>`],
      ["Zašto trojka ima i ključ", `<p>Vremena se ne ponavljaju, pa ključ nikad ne odlučuje o redosledu. Tu je zato što prva trojka mora da kaže <b>koga</b> treba obrisati iz mape.</p>`],
      ["Zašto se trojka ne menja na mestu", `<p>Mesto u stablu zavisi od broja i vremena. Kad bi se oni promenili dok je trojka unutra, stablo bi bilo pogrešno uređeno. Zato stara izađe, a nova uđe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b> za svaki pogodak i svaki upis: po jedno brisanje i dodavanje u stablo. Za 10.000 ključeva to je nekoliko nivoa, ali sa više poređenja na svakom. <b>Memorija, O(n)</b>: mapa i stablo.</p>`],
      ["Kad je ovo bolje od lista", `
        <p>Čim pravilo prestane da bude „plus jedan“. Ako korišćenje vredi onoliko koliko je zapis skupo ponovo dobiti, ili ako stari brojevi s vremenom slabe, broj skače, i cilj više nije sledeća grupa. Stablo to podnosi bez izmene. Isti razlog je i u zadatku ${problem("0432", "all_oone_data_structure", "skup", "432")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>touch</code> radi za oba poziva: <code>None</code> znači samo čitanje, a <code>Some(value)</code> i novu vrednost. Vraća <code>Option</code>, pa <code>put</code> po njemu vidi da li je ključ postojao.</li>
        <li><code>entry</code> je pozajmica iz polja <code>entries</code>, a u istom trenutku se menja polje <code>order</code>. Dva različita polja smeju, jer se pristupa direktno, a ne kroz metodu sa <code>&amp;mut self</code>.</li>
        <li><code>pop_first</code> skida najmanju trojku i odmah je vraća.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      const all = [], out = ops.map(() => null), f = [], tell = teller();
      let clock = 0;
      const snap = (o) => f.push({ all: all.map((e) => ({ ...e })), set: [...all].sort(sooner).map((e) => ({ ...e })), clock, out: [...out], ...o });
      snap({ at: -1, hl: ["order: BTreeSet::new()"], say: "Dve prazne strukture. Mapa zna vrednost, broj i vreme svakog ključa, a skup drži trojke (broj, vreme, ključ), od one koja prva izlazi." });
      ops.forEach((o, i) => {
        const e = all.find((x) => x.key === o.key);
        if (!o.put && !e) { out[i] = -1; snap({ at: i, hl: ["self.touch(key, None).unwrap_or(-1)"], say: `${opCode(o)}: ključa nema, <code>touch</code> vraća <code>None</code>, a poziv −1.` }); return; }
        if (!capacity) { snap({ at: i, hl: ["self.capacity == 0 ||"], say: `${opCode(o)}: kapacitet je 0, pa se odmah izlazi.` }); return; }
        if (e) {
          snap({ at: i, old: o.key, hl: ["let entry = self.entries.get_mut(&key)?;", "self.order.remove(&(entry.count, entry.time, key));"], say: `${opCode(o)}: mapa kaže broj ${e.n} i vreme ${e.t}, pa se zna koja trojka izlazi iz skupa: ${record(e)}. ${tell("why", "Bez mape bi morala da se traži kroz ceo skup.")}` });
          e.n++; e.t = ++clock; if (o.put) e.value = o.value; else out[i] = e.value;
          snap({ at: i, now: o.key, hl: ["self.order.insert((entry.count, entry.time, key));", ...(o.put ? ["entry.value = value;"] : [])], say: `Ulazi ${record(e)}. ${tell("log", "Stablo joj nađe mesto u O(log n) poređenja. ")}${o.put ? `Vrednost je sada ${o.value}.` : `Vraća se ${e.value}.`}` });
          return;
        }
        if (all.length === capacity) {
          const worst = [...all].sort(sooner)[0];
          snap({ at: i, bad: worst.key, hl: ["self.order.pop_first()", "self.entries.remove(&worst);"], say: `${opCode(o)}: mesta nema. Prva trojka je ${record(worst)}, pa ključ ${worst.key} izlazi i iz skupa i iz mape. ${tell("first", "Ostale se ne gledaju.")}` });
          all.splice(all.indexOf(worst), 1);
        }
        all.push({ key: o.key, value: o.value, n: 1, t: ++clock });
        snap({ at: i, now: o.key, hl: ["self.entries.insert(key, Entry { value, count, time });", "self.order.insert((count, time, key));"], say: `${opCode(o)}: upisuje se u mapu, a u skup ulazi ${record(all.at(-1))}.` });
      });
      snap({ answer: out, hl: ["pub struct LFUCache {"], say: `Izlaz: ${answerText(out)}. Izbacivanje čita samo početak skupa, ali je zato svaki pogodak platio dve izmene stabla.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 126, g = 16, x = (s) => spot(Math.max(capacity, 1), w, g, s), m = [...strip(f, ops), label("a", 100, `entries: ključ, vrednost, broj i vreme (clock = ${f.clock})`), label("b", 226, "order: (broj, vreme, ključ), od prvog za izbacivanje"), ...slots(capacity, w, g, 116, 42)];
      const look = (e) => (e.key === f.now ? "active" : e.key === f.old ? "compare" : e.key === f.bad ? "found" : "idle");
      f.all.forEach((e, s) => m.push(mark.cell("e" + e.key, x(s), 116, w, 42, `${e.key}: ${e.value}`, { size: 17, sub: `${puta(e.n)}, t = ${e.t}`, state: look(e) })));
      f.set.forEach((e, s) => m.push(mark.cell("s" + e.key, x(s), 242, w, 42, `(${e.n}, ${e.t}, ${e.key})`, { size: 16, state: look(e) })));
      return m;
    },
  };

  // ---------- 3. liste po broju ----------
  const lists = {
    id: "liste", tab: "3. Liste po broju", name: "Liste po broju korišćenja", file: "count_lists", best: true, technique: ["Counting", "Direct addressing", "Dummy head node"], title: "Za svaki broj po lista, i zapamćen najmanji", height: 420,
    time: "O(1)", space: "O(n + q)",
    lead: "Ključevi sa istim brojem korišćenja su jedna dvostruko povezana lista, od najdavnijeg ka najskorijem. Korišćenje premešta ključ na kraj sledeće liste. Izbacuje se prvi iz liste sa najmanjim brojem, a taj broj se pamti. Ovde je q broj poziva.",
    pro: "Oba poziva O(1) u proseku, bez ijednog poređenja među ključevima", con: "Najviše koda; čuvara ima koliko i najveći broj korišćenja, i ne nestaju",
    why: [["Zašto je izabrano", "Jedino je O(1) i pri pogotku i pri izbacivanju, i sa 100 i više mesta je u merenju najbrže kad god se izbacuje."], ["Zamka", "Najmanji broj raste samo kad njegova lista ostane prazna."]],
    article: [
      ["Ideja", `
        <p>Redosled izbacivanja se sastoji od grupa: prvo svi sa brojem 1, pa svi sa 2, i tako dalje. Unutar grupe je redosled po vremenu, dakle običan LRU. Zato je LFU keš <b>niz LRU lista</b>, po jedna za svaki broj.</p>
        <p>Ključ koji se iskoristi izađe iz liste c i stane na <b>kraj</b> liste c + 1. Upravo je korišćen, pa je u njoj najskoriji, i lista ostaje uređena po vremenu. Vreme se zato nigde ne piše: njega čuva položaj.</p>`],
      ["Dokaz: posle upisa novog ključa najmanji broj je 1", `
        <p>Nov ključ ulazi sa brojem 1, jer je to njegovo prvo korišćenje. Manji broj nema niko: svaki ključ u kešu je bar jednom upisan. Zato je najmanji broj tačno 1, bez obzira na to koliki je bio i koga je izbacivanje odnelo.</p>
        <p>Odatle sledi i nešto korisno: posle izbacivanja lista sa najmanjim brojem sme da ostane prazna, i niko ne mora da traži sledeću. Ključ se izbacuje samo da bi drugi ušao, pa <code>min</code> odmah zatim postaje 1.</p>`],
      ["Dokaz: pri korišćenju najmanji broj raste najviše za jedan", `
        <p>Neka je najmanji broj m, a ključ sa brojem c se iskoristi i dobije c + 1.</p>
        <ul><li><b>c &gt; m:</b> neko sa brojem m je i dalje tu, a c + 1 je veće. Najmanji ostaje m.</li>
        <li><b>c = m, a u listi m ima još nekog:</b> najmanji ostaje m.</li>
        <li><b>c = m, i ključ je bio jedini:</b> svi ostali imaju bar m + 1, a on sam sada ima tačno m + 1. Najmanji je zato baš m + 1.</li></ul>
        <p>Sledeća neprazna lista se nikad ne traži. Da korišćenje može da doda dva, treći slučaj ne bi važio, i morala bi da se traži. Zajedno sa prethodnim dokazom: <b>lista na koju <code>min</code> pokazuje nije prazna kad god u kešu ima ključeva</b>.</p>`],
      ["Kako liste staju u jedan niz", `
        <p>Veze su u nizu <code>links</code>, kao indeksi. Prvih <code>capacity</code> mesta pripada ključevima. Iza njih stoje ${concept("cuvar-na-pocetku-liste", "čuvari")}: čuvar liste za broj c je na mestu <code>capacity + c</code>. Lista je krug kroz njega, pa je prvi ključ <code>next</code> čuvara, a poslednji njegov <code>prev</code>.</p>
        <p>Lista se zato nalazi računom, a ne pretragom. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. Vađenje iz liste ne mora ni da zna o kojoj je listi reč: samo poveže dva suseda, a jedan od njih sme da bude čuvar.</p>
        <p>Čuvar nedostaje najviše jedan. Da bi ključ stigao do broja c + 1, neko je pre toga bio na c, pa čuvar za c već postoji.</p>`],
      ["Zašto ne niz sa blokovima iz zadatka 432", `
        <p>I tamo se broj menja za jedan, a ključ se ${concept("zamena-sa-ivicom-bloka", "zameni sa onim na ivici bloka")} i pređe u susedni blok, bez ijedne veze. Taj zadatak dozvoljava <b>bilo koji</b> ključ među jednakima. Ovde redosled među jednakima odlučuje ko izlazi, a zamena ga kvari.</p>
        <p>Neka u bloku sa brojem 1, od najdavnijeg ka najskorijem, stoje a, b, c, d, a ivica ka broju 2 je desno. Kad se iskoristi a, ono se zameni sa d, i ostane d, b, c. Najskorije korišćen d je sada na mestu najdavnijeg, i izašao bi prvi, umesto b. Da bi redosled ostao, svi iza a bi morali da se pomere, a to više nije O(1). Lista vadi iz sredine bez pomeranja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1) u proseku po pozivu:</b> nekoliko pretraga mape i stalan broj promenjenih veza. „U proseku“ je zbog mape i zbog povremenog rasta niza <code>links</code>.</p>
        <p><b>Memorija, O(n + q):</b> n je kapacitet, a q broj poziva. Čuvara ima koliko i najveći broj korišćenja, a on je najviše q. Za 2 · 10<sup>5</sup> poziva to je u najgorem slučaju oko 3 MB, po 16 bajtova za čuvara. U programu koji radi mesecima brojevi rastu bez granice; o tome je odeljak „Kad brojevi rastu bez kraja“ u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Link { prev, next } = self.links[at];</code> kopira oba indeksa, jer je <code>Link</code> označen sa <code>Copy</code>. Posle toga <code>self.links</code> sme da se menja.</li>
        <li>Lista sa pokazivačima u oba smera bi u Rustu tražila ${concept("rc-i-refcell", "Rc i RefCell")} ili <code>unsafe</code>. Indeksi nemaju vlasnika, pa ne treba ništa od toga.</li>
        <li>Izbačen ključ ostavlja svoje mesto novom, pa <code>entries</code> nikad ne raste preko kapaciteta.</li>
        <li>LeetCode u kosturu piše <code>&amp;self</code>. Sme da se promeni u <code>&amp;mut self</code>, i ovde mora, jer i <code>get</code> menja redosled.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      const entries = [], groups = new Map(), out = ops.map(() => null), f = [], tell = teller();
      let min = 1;
      const list = (c) => { if (!groups.has(c)) groups.set(c, []); return groups.get(c); };
      const snap = (o) => f.push({ min, rows: [...new Set([min, ...[...groups].filter(([, g]) => g.length).map(([c]) => c)])].sort((a, b) => a - b).map((c) => ({ c, keys: list(c).map((at) => ({ place: at, ...entries[at] })) })), out: [...out], ...o });
      let guards = 1;
      snap({ at: -1, hl: ["links: (0..capacity + 2).map(alone).collect()", "min: 1,"], say: capacity ? `Čuvar za broj 1 je na mestu ${code(`links[${capacity + 1}]`)} i pokazuje sam na sebe, dakle lista je prazna. Crtaju se samo liste u kojima ima nekog, i ona na koju pokazuje <code>min</code>.` : "Kapacitet je 0. Čuvar za broj 1 postoji, ali u njegovu listu niko nikad neće ući." });
      ops.forEach((o, i) => {
        const at = entries.findIndex((e) => e.key === o.key);
        if (at < 0 && !o.put) { out[i] = -1; snap({ at: i, hl: ["return -1;"], say: `${opCode(o)}: ključa nema u mapi, vraća se −1. ${tell("miss", "Nijedna lista se ne menja.")}` }); return; }
        if (!capacity) { snap({ at: i, hl: ["if self.capacity == 0 {"], say: `${opCode(o)}: kapacitet je 0, pa se odmah izlazi. Bez te provere bi se izbacivalo iz prazne liste.` }); return; }
        if (at >= 0) {
          const e = entries[at], c = e.n, from = list(c), alone = from.length === 1;
          if (o.put) e.value = o.value;
          snap({ at: i, now: at, hl: o.put ? ["if let Some(&at) = self.map.get(&key) {", "self.entries[at].value = value;"] : ["let Some(&at) = self.map.get(&key) else {", "let count = self.entries[at].count;"], say: `${opCode(o)}: ${tell("map", `mapa vodi pravo do mesta ${at}, bez prolaska kroz listu. Ključ`, "ključ")} ${o.key} ima broj ${c}. ${o.put ? `Vrednost postaje ${o.value}, a i upis je korišćenje. ` : ""}Treba da pređe na kraj liste za ${c + 1}.` });
          from.splice(from.indexOf(at), 1);
          const up = c === min && alone, fresh = c + 1 > guards, target = list(c + 1).length;
          if (up) min++;
          if (fresh) guards = c + 1;
          e.n++; list(c + 1).push(at); if (!o.put) out[i] = e.value;
          snap({ at: i, now: at, hl: ["self.push_back(at, count + 1);", ...(up ? ["self.min += 1;"] : []), ...(fresh ? ["self.links.push(Link { prev, next });"] : [])], say: `Ključ ${o.key} je sada u listi za ${c + 1}, ${target ? "na kraju, jer je najskorije korišćen" : "i u njoj je jedini"}. ${fresh ? tell("guard", `Čuvar za broj ${c + 1} nije postojao, pa se dodaje na kraj niza. `) : ""}${up ? tell("up", `Lista za ${c} je ostala prazna, a u njoj je bio najmanji broj. Ključ je otišao baš u sledeću, pa je najmanji sada ${min}. Ništa se ne traži.`, `Lista za ${c} je ostala prazna, pa je najmanji sada ${min}.`) : c === min ? tell("stay", `U listi za ${c} ima još nekog, pa najmanji ostaje ${min}.`) : ""}${o.put ? "" : ` Vraća se ${e.value}.`}` });
          return;
        }
        let place = entries.length, gone = null;
        if (entries.length === capacity) {
          place = list(min)[0]; gone = { ...entries[place] };
          snap({ at: i, bad: place, hl: ["let worst = self.links[self.capacity + self.min].next;"], say: `${opCode(o)}: ključ je nov, a keš pun. Najmanji broj je ${min}, i izlazi <b>prvi</b> iz te liste, ključ ${gone.key}. ${list(min).length > 1 ? "Ostali u njoj imaju isti broj, ali su korišćeni skorije." : tell("only", "Tu je jedini, pa vreme ne odlučuje.")}` });
          list(min).shift();
        }
        const old = min;
        min = 1;
        entries[place] = { key: o.key, value: o.value, n: 1 };
        list(1).push(place);
        snap({ at: i, now: place, gone, hl: [gone ? "self.entries[worst] = entry;" : "self.entries.push(entry);", ...(gone ? ["self.map.remove(&self.entries[worst].key);"] : []), "self.map.insert(key, at);", "self.min = 1;"], say: `${gone ? `Ključ ${o.key} preuzima mesto ${place} i ulazi` : `${opCode(o)}: ima mesta. Ključ ${o.key} dobija mesto ${place} i ulazi`} na kraj liste za 1. ${old > 1 ? `Najmanji broj se sa ${old} vraća na <b>1</b>: nov ključ ima 1, a manje od toga ne postoji.` : tell("one", "Najmanji broj je 1, jer nov ključ ima baš toliko, a manje ne postoji.")}` });
      });
      snap({ answer: out, hl: ["pub struct LFUCache {"], say: `Izlaz: ${answerText(out)}. Nijedan poziv nije poredio ključeve: gledani su samo jedan ključ, njegovi susedi i dva čuvara.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 84, g = 26, x0 = 96, x = (j) => x0 + j * (w + g), Y = (r) => 104 + r * 70, m = strip(f, ops);
      f.rows.forEach(({ c, keys }, r) => {
        const y = Y(r), isMin = c === f.min;
        m.push(mark.cell("g" + c, x0, y, w, 38, `broj ${c}`, { size: 15, sub: `links[${capacity + c}]`, state: isMin ? "compare" : "seen" }));
        keys.forEach((e, j) => {
          m.push(mark.cell("e" + e.key, x(j + 1), y, w, 38, `${e.key}: ${e.value}`, { size: 16, sub: `mesto ${e.place}`, state: e.place === f.bad ? "found" : e.place === f.now ? "active" : "idle" }));
          m.push(mark.link("n" + e.key, x(j) + w + 2, y + 11, x(j + 1) - 2, y + 11, { arrow: true }), mark.link("p" + e.key, x(j + 1) - 2, y + 27, x(j) + w + 2, y + 27, { arrow: true }));
        });
        if (isMin) m.push(mark.text("min", 24, y + 24, "min →", { cls: "strong", size: 15 }));
      });
      if (f.gone) m.push(mark.cell("e" + f.gone.key, 652, 104, 84, 38, `${f.gone.key}: ${f.gone.value}`, { size: 16, state: "dim", sub: "izbačen" }));
      return m;
    },
  };

  LC.start({
    number: 460, title: "LFU Cache", difficulty: "Teško", url: "https://leetcode.com/problems/lfu-cache/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "lru-kes",
      summary: "Keš ograničene veličine koji izbacuje najređe korišćen ključ, a među jednakima najdavnije korišćen, u O(1).",
      topics: ["Hash table", "LFU cache", "Linked list"],
      techniques: ["Counting", "Direct addressing", "Dummy head node"],
      structures: ["BTreeSet", "Doubly linked list", "HashMap", "LFU cache", "Vec"],
      rust: ["impl and methods", "let else", "max_by_key", "with_capacity"],
    },
    input: {
      fields: [{ id: "capacity", label: "capacity", size: 3 }, { id: "ops", label: "pozivi", size: 64 }],
      presets: [
        { label: "Najmanji raste, pa se vraća na 1", values: { capacity: "3", ops: "put(1,1) put(2,2) put(3,3) get(1) get(2) put(4,4) get(3) put(5,5) put(1,9) get(5) put(6,6) get(2)" } },
        { label: "LeetCode 1", values: { capacity: "2", ops: "put(1,1) put(2,2) get(1) put(3,3) get(2) get(3) put(4,4) get(1) get(3) get(4)" } },
        { label: "Nerešeno po broju", values: { capacity: "2", ops: "put(1,1) put(2,2) get(2) get(1) put(3,3) get(2) get(1)" } },
        { label: "Upis kao korišćenje", values: { capacity: "2", ops: "put(1,1) put(1,7) put(2,2) put(3,3) get(1) get(2)" } },
        { label: "Kapacitet 1", values: { capacity: "1", ops: "put(1,1) get(1) get(1) put(2,2) get(1) get(2)" } },
        { label: "Kapacitet 0", values: { capacity: "0", ops: "put(1,1) get(1)" } },
      ],
      parse(q) {
        const capacity = +q.capacity;
        if (!/^\d$/.test(q.capacity.trim()) || capacity > MAX_CAP) throw new Error(`capacity: za prikaz ceo broj od 0 do ${MAX_CAP}.`);
        const ops = [];
        const rest = q.ops.replace(/put\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)|get\s*\(\s*(\d+)\s*\)/g, (_, key, value, asked) => {
          if ((key ?? asked).length > 1 || (value ?? "").length > 2) throw new Error("Za prikaz je ključ od 0 do 9, a vrednost od 0 do 99.");
          ops.push(asked == null ? { put: true, key: +key, value: +value } : { put: false, key: +asked });
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("pozivi: put(ključ, vrednost) i get(ključ), odvojeni razmakom.");
        if (!ops.length || ops.length > MAX_OPS) throw new Error(`pozivi: za prikaz od 1 do ${MAX_OPS}.`);
        return { capacity, ops };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), keys = 1 + r(6), puts = 3 + r(5);
        return { capacity: r(12) ? 1 + r(MAX_CAP) : 0, ops: Array.from({ length: 1 + r(MAX_OPS) }, () => (r(10) < puts ? { put: true, key: r(keys), value: r(100) } : { put: false, key: r(keys) })) };
      },
      valid(input, ans) {
        const good = reference(input);
        return ans.length === good.length && good.every((v, i) => v === ans[i]);
      },
    },
    scenes: [task, scan, ordered, lists],
    compare: {
      nLabel: "kapacitet", race: [10, 100, 1000, 10000],
      layouts: [["mixed", "ključeva duplo više od mesta"], ["skewed", "neki ključevi mnogo češći"], ["scan", "svaki get promaši"], ["hits", "svi ključevi staju"]],
      benchNote: "Vreme je <b>po pozivu</b>, uz pravljenje i brisanje celog keša. Svaki krug je 200.000 poziva, najviše što zadatak dozvoljava, sa drugačijim redosledom. Medijana 5 do 15 krugova, a manje samo kad krugovi traju sekundama. <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: liste po broju korišćenja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { mixed: "ključeva duplo više od mesta", skewed: "neki ključevi češći", scan: "svaki get promaši", hits: "svi ključevi staju" };
        const against = (file) => Object.keys(kinds).flatMap((k) => { const rows = bench[k].filter((r) => r[file] < r.count_lists * 0.95); return rows.length ? [`${kinds[k]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[file])} prema ${t(r.count_lists)})`).join(", ")}`] : []; });
        const ratios = Object.values(bench).flat().map((r) => r.ordered_set / r.count_lists).sort((a, b) => a - b), hash = Object.values(bench).flat().map((r) => r.hash_lists / r.count_lists).sort((a, b) => a - b);
        const big = at("mixed", 10000), miss = at("scan", 10000), fit = at("hits", 10000), lost = against("scan_all"), set = against("ordered_set");
        return `<p>Jedino su ovde i pogodak i izbacivanje O(1) u proseku. Sa 10.000 mesta i duplo više ključeva jedan poziv traje ${t(big.count_lists)}.</p>
        <ul><li><b>Zašto ne prolaz pri izbacivanju:</b> na istom ulazu je ${t(big.scan_all)} po pozivu, a kad svaki <code>get</code> promaši ${t(miss.scan_all)} prema ${t(miss.count_lists)}, ${x(miss.scan_all, miss.count_lists)} puta duže.</li>
        <li><b>Zašto ne uređen skup:</b> po merenim ulazima traje od ${x(ratios[0], 1)} do ${x(ratios.at(-1), 1)} puta duže, jer svako korišćenje dvaput menja stablo. ${set.length ? `Brži je za više od 5 % ovde: ${set.join("; ")}.` : "Ni na jednom merenom ulazu nije brži."}</li>
        <li><b>Gde izabrano gubi za više od 5 %, od prolaza:</b> ${lost.length ? `${lost.join("; ")}. Kad svi ključevi staju, niko ne izlazi, pa prolaza nema, a liste se ipak održavaju. Sa 10.000 ključeva je to ${t(fit.scan_all)} prema ${t(fit.count_lists)}.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Liste u mapi umesto u nizu čuvara:</b> isto rešenje, ali sa mapom broj → lista, pa ne pamti prazne liste. Traje od ${x(hash[0], 1)} do ${x(hash.at(-1), 1)} puta koliko izabrano, jer svako korišćenje hešira i brojeve.</li></ul>`;
      },
      article: [
        ["Ko kada plaća", `
          <table><thead><tr><th>rešenje</th><th>pogodak</th><th>izbacivanje</th><th>redosled čuva</th></tr></thead><tbody>
          <tr><td>prolaz pri izbacivanju</td><td>O(1)</td><td>O(n)</td><td>niko</td></tr>
          <tr><td>mapa i uređen skup</td><td>O(log n)</td><td>O(log n)</td><td>stablo</td></tr>
          <tr><td>liste po broju</td><td>O(1)</td><td>O(1)</td><td>položaj u listi i <code>min</code></td></tr></tbody></table>`],
        ["LFU ili LRU", `
          <p>Pravilo izbacivanja je važnije od brzine samog keša, jer promašaj košta više od svega ovde izmerenog. Dva primera, izračunata u testovima, za keš od 10 mesta:</p>
          <ul><li><b>Pregled kroz mnogo novih podataka.</b> Pet stalnih ključeva se čita po dvaput, pa se jednom pročita deset novih, i tako dvadeset krugova, ukupno 400 čitanja. LFU pogodi 195, a LRU 100: svaki pregled iz LRU keša istisne stalne ključeve.</li>
          <li><b>Navike se promene.</b> Deset ključeva se čita po deset puta, a zatim deset drugih po deset puta, ukupno 200 čitanja. LFU pogodi 90, a LRU 180. Stari ključevi imaju broj 10 i ne izlaze, a novi se međusobno izbacuju čim uđu.</li></ul>
          <p>LFU dakle pamti i ono što više nikome ne treba. Zato pravi keševi retko koriste čist LFU: brojevi se povremeno prepolove, ili se broji samo skorašnji period.</p>`],
        ["Kad brojevi rastu bez kraja", `
          <p>Niz čuvara je dugačak koliko i najveći broj korišćenja. Za 200.000 poziva to je sitnica. U servisu koji radi mesecima ključ može da stigne do milijarde, i tada niz ne dolazi u obzir. Dva izlaza:</p>
          <ul><li><b>Mapa broj → lista.</b> Prazne liste se brišu, pa je memorija O(n). Vreme ostaje O(1), ali se svaki broj hešira. Izmerena je u poređenju iznad.</li>
          <li><b>Povezana lista grupa</b>, kao treće rešenje zadatka ${problem("0432", "all_oone_data_structure", "grupe", "432")}, samo što je i svaka grupa lista po vremenu. Do sledeće grupe vodi veza, pa nema ni heša ni praznih čuvara, a prva grupa je uvek najmanja, pa ne treba ni <code>min</code>. Memorija je O(n). Nije mereno.</li></ul>
          <p>Treći izlaz je da broj ima gornju granicu, na primer 255. Preko nje ključ ostaje u poslednjoj listi, a unutar nje važi LRU. To više nije tačno pravilo iz zadatka, ali za keš je najčešće dovoljno dobro.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Posebna <code>VecDeque</code> za svaki broj, sa ${concept("lenjo-brisanje", "lenjim brisanjem")}.</b> Svako korišćenje dopiše ključ u red za c + 1, a stari zapis ostane u redu za c i preskoči se kad dođe na početak. O(1) u proseku, ali se zastareli zapisi gomilaju dok niko ne izlazi.</li>
          <li><b>Hip parova (broj, vreme).</b> Isto što i uređen skup, samo što hip ne ume da obriše iz sredine, pa opet traži lenjo brisanje.</li>
          <li><b>Lista sa <code>Rc&lt;RefCell&gt;</code>.</b> Isti postupak kao izabrani, sa brojanjem vlasnika i proverom pozajmica pri svakoj promeni veze.</li></ul>`],
        ["Srodno", `<p>LRU keš, od kog je svaka lista ovde jedan primerak: zadatak ${problem("0146", "lru_cache", "lista", "146")}, i <a href="../../data_structures/lru_cache/index.html">LRU cache napravljen od nule</a>. O samom pravilu: ${concept("lfu-kes", "LFU cache")}.</p>`],
      ],
    },
  });
})();
