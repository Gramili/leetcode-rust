// LRU Cache: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je kapacitet i spisak naredbi, a svaka scena
// izvršava naredbe redom nad svojom strukturom.
(() => {
  const { mark, W } = LC;

  // ---------- zajedničko ----------
  const OW = 68, OG = 4, SY = 14, SH = 32;
  const opX = (i, n) => (W - (n * (OW + OG) - OG)) / 2 + i * (OW + OG);
  const opShort = (o) => (o.put ? `put ${o.key},${o.value}` : `get ${o.key}`);
  const opCode = (o) => (o.put ? `put(${o.key}, ${o.value})` : `get(${o.key})`);
  const show = (v) => (v < 0 ? `−${-v}` : String(v));

  /** Traka sa naredbama na vrhu: tekuća je aktivna, a ispod izvršenih get stoji rezultat. */
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, opX(i, ops.length), SY, OW, SH, opShort(o), {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? ops.length) ? "seen" : "idle",
    sub: f.out?.[i] != null ? `→ ${show(f.out[i])}` : "",
  }));

  /** Nezavisan uzor: svaki ključ pamti kada je poslednji put korišćen. Vraća LeetCode izlaz bez konstruktora. */
  function reference({ capacity, ops }) {
    const used = new Map(), value = new Map(), out = [];
    ops.forEach((o, t) => {
      if (!o.put) { if (value.has(o.key)) { used.set(o.key, t); out.push(value.get(o.key)); } else out.push(-1); return; }
      out.push(null);
      if (!value.has(o.key) && value.size === capacity) {
        let oldest = null;
        for (const [k, u] of used) if (oldest === null || u < used.get(oldest)) oldest = k;
        used.delete(oldest); value.delete(oldest);
      }
      used.set(o.key, t); value.set(o.key, o.value);
    });
    return out;
  }
  const answerText = (out) => `[null, ${out.map((v) => (v == null ? "null" : v)).join(", ")}]`;
  const done = (out) => out.map((v) => v ?? null);

  // Polja jednog reda (keš, Vec, stablo): širina i položaj.
  const row = (count, w, gap, at) => (W - (count * (w + gap) - gap)) / 2 + at * (w + gap);
  const ends = (y, a, b) => [Math.min(a, W / 2 - 120), Math.max(b, W / 2 + 120)].map((x, i) => i ? mark.text("mru", x, y, "najskorije →", { anchor: "end", cls: "label", size: 13 }) : mark.text("lru", x, y, "← najdavnije", { cls: "label", size: 13 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Napravi keš sa najviše <code>capacity</code> ključeva. <code>get(key)</code> vraća vrednost ili −1, a <code>put(key, value)</code> upisuje. Kad je keš pun, novi ključ istiskuje onaj koji <b>najduže nije korišćen</b>. Obe naredbe treba da budu O(1).",
    article: [
      ["Zadatak svojim rečima", `
        <p>Keš je mala, brza ostava za podatke čije je pravo pribavljanje skupo: odgovor sa servera, pročitan fajl, rezultat dugog računa. Ostava je ograničena, pa kad se napuni, nešto mora da izađe. <b>LRU</b> (<i>least recently used</i>) je pravilo izbacivanja: izlazi ono što je najduže stajalo neupotrebljeno. Ideja je da će ono što se skoro koristilo verovatno uskoro opet zatrebati.</p>
        <p>Zadatak traži strukturu <code>LRUCache</code> sa tri dela:</p>
        <ul><li><code>new(capacity)</code> pravi prazan keš za najviše <code>capacity</code> ključeva;</li>
        <li><code>get(key)</code> vraća vrednost ključa ili −1 ako ga nema. Pogodak se računa kao korišćenje;</li>
        <li><code>put(key, value)</code> upisuje ili menja vrednost, i to je takođe korišćenje. Ako je keš pun, a ključ nov, prvo izbacuje najdavnije korišćen ključ.</li></ul>`],
      ["Prvi zadatak sa klasom", `
        <p>Do sada je svako rešenje bilo jedna funkcija u <code>impl Solution</code>. Ovde LeetCode daje kostur strukture i sam poziva njene metode, redom kako stoje u ulazu:</p>
        <pre>["LRUCache", "put", "put", "get", ...]
[[2],        [1, 1], [2, 2], [1],  ...]</pre>
        <p>Izlaz je spisak povratnih vrednosti, sa <code>null</code> za konstruktor i za svaki <code>put</code>, jer on ništa ne vraća. Zato i ovde scene izvršavaju ceo spisak naredbi, a ispod svake izvršene <code>get</code> naredbe stoji šta je vratila.</p>
        <p>U Rust kosturu LeetCode piše <code>get(&amp;self, ...)</code>, uz napomenu da sme da se promeni u <code>&amp;mut self</code>. To se i radi: <code>get</code> menja redosled korišćenja, pa bez <code>&amp;mut</code> bi morao da ide <code>RefCell</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>1 ≤ capacity ≤ 3.000.</b> Keš nikad nije bez mesta.</li>
        <li><b>0 ≤ key ≤ 10<sup>4</sup>, 0 ≤ value ≤ 10<sup>5</sup>.</b> Vrednost −1 zato nikad nije prava vrednost, pa sme da znači „nema“.</li>
        <li><b>Najviše 2 · 10<sup>5</sup> poziva</b> za <code>get</code> i <code>put</code> zajedno. Uslov je da obe naredbe budu O(1) u proseku. Rešenje sa O(capacity) po naredbi u najgorem slučaju radi 6 · 10<sup>8</sup> koraka.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Pogodak u <code>get</code> je korišćenje.</b> Ko samo pročita vrednost, a ne osveži redosled, izbaciće pogrešan ključ. U početnom primeru <code>get 1</code> spasava ključ 1, pa izlazi ključ 2.</li>
        <li><b>Promašaj nije korišćenje.</b> <code>get</code> ključa koji ne postoji ne menja ništa.</li>
        <li><b><code>put</code> postojećeg ključa ne izbacuje nikoga.</b> Keš je pun, ali ključ je već unutra: menja mu se vrednost i on postaje najskoriji. Provera „pun keš“ mora da dođe tek posle provere „ključ je nov“.</li>
        <li><b>Kapacitet 1.</b> Svaki nov ključ izbacuje jedini postojeći; dobra provera za greške sa susedima u listi.</li></ul>`],
      ["Dve stvari odjednom", `
        <p>Keš mora da zna dve stvari: <b>gde je ključ</b> (za <code>get</code>) i <b>redosled korišćenja</b> (za izbacivanje). HashMap odlično odgovara na prvo, a nema nikakav redosled. Niz ima redosled, ali je pretraga i pomeranje iz sredine skupo.</p>
        <p>Četiri rešenja su četiri načina da se te dve stvari spoje:</p>
        <ol><li>Jedan <code>Vec</code> radi sve, pa je sve linearno.</li>
        <li>Mapa plus <code>BTreeMap</code> oznaka vremena: redosled je uređeno stablo, O(log n).</li>
        <li>Mapa plus red svih korišćenja, gde se zastareli zapisi preskaču kasnije: O(1) u proseku.</li>
        <li>Mapa plus dvostruko povezana lista: pravo O(1), klasično rešenje.</li></ol>`],
    ],
    frames(input) {
      const { capacity, ops } = input, out = [], f = [];
      let order = [];
      f.push({ order, out: [...out], say: `Keš kapaciteta ${capacity} je prazan. Na vrhu su naredbe koje LeetCode poziva redom. Ključevi u kešu stoje po redu korišćenja: levo je onaj koji najduže nije korišćen, desno najskoriji. Sa leve strane se izbacuje.` });
      ops.forEach((o, i) => {
        const has = order.find((e) => e.key === o.key);
        if (!o.put) {
          out[i] = has ? has.value : -1;
          if (has) order = [...order.filter((e) => e !== has), has];
          f.push({ at: i, order, out: [...out], hit: has ? o.key : null, say: has ? `<code>${opCode(o)}</code> nalazi vrednost ${has.value}. Pogodak je korišćenje, pa ključ ${o.key} prelazi na desni kraj i sada je najskoriji.` : `<code>${opCode(o)}</code>: ključa ${o.key} nema, vraća se −1. Promašaj ne menja redosled.` });
          return;
        }
        out[i] = null;
        if (has) {
          order = [...order.filter((e) => e !== has), { key: o.key, value: o.value }];
          f.push({ at: i, order, out: [...out], hit: o.key, say: `<code>${opCode(o)}</code>: ključ ${o.key} već postoji, pa mu se samo menja vrednost${order.length === capacity ? ". Keš je pun, ali niko ne izlazi, jer ključ nije nov" : ""}. I upis je korišćenje: ključ ide na desni kraj.` });
          return;
        }
        let gone = null;
        if (order.length === capacity) { gone = order[0]; order = order.slice(1); }
        order = [...order, { key: o.key, value: o.value }];
        f.push({ at: i, order, out: [...out], hit: o.key, gone, say: gone ? `<code>${opCode(o)}</code>: keš je pun, a ključ ${o.key} je nov. Izlazi ključ ${gone.key}, krajnji levo, jer najduže nije korišćen. Novi ključ ulazi na desni kraj.` : `<code>${opCode(o)}</code>: ima mesta, ključ ${o.key} ulazi na desni kraj.` });
      });
      f.push({ order, out: [...out], answer: done(out), say: `LeetCode izlaz je <code>${answerText(out)}</code>: <code>null</code> za konstruktor i za svaki <code>put</code>, a broj za svaki <code>get</code>. Teško je ne raditi ovo, nego raditi u O(1): i nalaženje ključa i premeštanje na kraj i izbacivanje sa početka.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 96, g = 16, y = 150, m = [...strip(f, ops)];
      for (let s = 0; s < capacity; s++) m.push(mark.cell("slot" + s, row(capacity, w, g, s), y, w, 52, "", { state: "ghost" }));
      f.order.forEach((e, s) => m.push(mark.cell("e" + e.key, row(capacity, w, g, s), y, w, 52, `${e.key}: ${e.value}`, { size: 17, state: e.key === f.hit ? (f.out[f.at] === -1 ? "compare" : "found") : "idle" })));
      if (f.gone) m.push(mark.cell("e" + f.gone.key, row(capacity, w, g, 0), 250, w, 44, `${f.gone.key}: ${f.gone.value}`, { size: 15, state: "dim", sub: "izbačen" }));
      m.push(mark.text("cap", 24, 116, `ključ: vrednost, kapacitet ${capacity}`, { cls: "label", size: 14 }), ...ends(y + 76, row(capacity, w, g, 0), row(capacity, w, g, capacity - 1) + w));
      return m;
    },
  };

  // ---------- 1. Vec ----------
  const linear = {
    id: "vec", tab: "1. Jedan Vec", name: "Jedan Vec", file: "linear_vec", title: "Sve u jednom nizu, po redu korišćenja", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Parovi (ključ, vrednost) stoje u <code>Vec</code> od najdavnije do najskorije korišćenog. Pretraga je prolaz kroz niz, a premeštanje na kraj pomera sve iza. Ovde je n kapacitet keša, a vreme je po jednoj naredbi.",
    pro: "Najkraći kod; za keš od desetak ključeva najbrže", con: "Svaka naredba prolazi i pomera ceo niz: za 3.000 ključeva oko 40 puta sporije od liste",
    why: [["Prednost", "Nema mape ni veza: redosled je sam položaj u nizu."], ["Mana", "Pretraga, vađenje iz sredine i izbacivanje sa početka su po O(n)."]],
    article: [
      ["Ideja", `
        <p>Najprostije što radi: jedan niz parova, poređan po vremenu korišćenja. Na početku je najdavnije korišćen par, na kraju najskoriji. Korišćenje znači: izvadi par sa njegovog mesta i stavi ga na kraj. Izbacivanje znači: ukloni prvi.</p>
        <p>Rešenje je ovde zbog dve stvari. Očigledno je tačno, pa je dobro merilo, i za mali keš je u merenju zaista najbrže.</p>`],
      ["Zašto je redosled tačan", `
        <p>Niz se menja samo na dva načina: par se stavlja na kraj kad se koristi, i skida se sa početka kad se izbacuje. Ako je niz pre naredbe bio poređan po poslednjem korišćenju, posle nje je opet, jer je upravo korišćen par sada najskoriji i stoji poslednji. Zato je prvi par uvek baš onaj koji LRU pravilo kaže da treba izbaciti.</p>`],
      ["Zamke", `
        <ul><li><b>Postojeći ključ u punom kešu.</b> <code>put</code> prvo traži ključ. Ako ga nađe, vadi stari par i ništa ne izbacuje; tek ako ga ne nađe, gleda da li je keš pun. Obrnut redosled provera izbacio bi nevinog.</li>
        <li><b>Traženje od kraja.</b> <code>rposition</code> kreće od najskorijih ključeva, a oni se najčešće i traže. Tačnost ne zavisi od toga, jer je svaki ključ u nizu najviše jednom.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n) po naredbi</b>, gde je n kapacitet. Pretraga pregleda do n parova, a <code>remove(at)</code> i <code>remove(0)</code> pomeraju sve parove iza izvađenog za jedno mesto. Za 3.000 ključeva i 2 · 10<sup>5</sup> naredbi to je do 6 · 10<sup>8</sup> čitanja i pomeranja, za LeetCode na samoj granici.</p>
        <p><b>Memorija, O(n)</b>: samo niz parova, 8 bajtova po ključu. Od četiri rešenja ovo troši najmanje.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Pomeranje susednih parova je za procesor najlakši posao koji postoji: niz je ceo u kešu procesora, a <code>memmove</code> premešta desetine bajtova odjednom. Zato je za keš od nekoliko desetina ključeva ovaj niz brži od mape, koja za svaki ključ računa heš. U merenju je do kapaciteta 30 najbrži; od 100 naviše gubi, i to sve više.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Some(at) = found else { return -1; };</code> je <code>let else</code>: ili izvuci indeks, ili odmah izađi.</li>
        <li><code>Vec::remove(at)</code> vraća izvađen par, pa se isti par odmah stavlja na kraj sa <code>push</code>. Par je <code>Copy</code>, pa <code>entry.1</code> posle toga i dalje važi.</li>
        <li>Struktura nije u <code>impl Solution</code>: LeetCode traži baš <code>struct LRUCache</code> i njen <code>impl</code>. Polja su privatna, a metode javne.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      let v = [];
      const out = [], f = [{ v, out: [], hl: ["entries: Vec::with_capacity"], say: "Prazan niz sa mestom za tačno <code>capacity</code> parova, pa se u radu nikad ne zauzima nova memorija. Levo je najdavnije, desno najskorije korišćen par." }];
      ops.forEach((o, i) => {
        const at = v.findLastIndex((e) => e.key === o.key), scanned = at >= 0 ? v.length - at : v.length;
        const base = { at: i, scan: at, scanned };
        if (!o.put) {
          f.push({ ...base, v, out: [...out], hl: ["let found"], say: at >= 0 ? `<code>${opCode(o)}</code>: traži se od kraja niza, gde su skoro korišćeni ključevi. Ključ ${o.key} je nađen posle ${scanned} ${scanned === 1 ? "poređenja" : "poređenja"}, na indeksu ${at}.` : `<code>${opCode(o)}</code>: pregledan je ceo niz, ${v.length} ${v.length === 1 ? "par" : "parova"}, i ključa ${o.key} nema. Promašaj uvek košta najviše, jer se ne zna da ključa nema dok se ne pogleda svaki.` });
          if (at < 0) { out[i] = -1; f.push({ at: i, v, out: [...out], hl: ["return -1;"], say: "Vraća se −1, a niz ostaje kakav je bio: promašaj nije korišćenje." }); return; }
          const e = v[at];
          v = [...v.slice(0, at), ...v.slice(at + 1), e]; out[i] = e.value;
          f.push({ at: i, v, out: [...out], hit: e.key, hl: ["let entry", "self.entries.push(entry)"], say: `Par ${e.key}: ${e.value} se vadi i stavlja na kraj. ${at < v.length - 1 ? `Svi parovi iza njega su se pomerili za jedno mesto ulevo, ${v.length - 1 - at} ${v.length - 1 - at === 1 ? "pomeranje" : "pomeranja"}. To je cena jednog pogotka.` : "Već je bio poslednji, pa se ništa ne pomera."} Vraća se ${e.value}.` });
          return;
        }
        out[i] = null;
        f.push({ ...base, v, out: [...out], hl: ["let old ="], say: at >= 0 ? `<code>${opCode(o)}</code>: prvo se proverava da li ključ ${o.key} već postoji. Postoji, na indeksu ${at}.` : `<code>${opCode(o)}</code>: prvo se proverava da li ključ ${o.key} već postoji. Ne postoji${v.length === capacity ? ", a keš je pun" : ""}.` });
        if (at >= 0) {
          v = [...v.slice(0, at), ...v.slice(at + 1), { key: o.key, value: o.value }];
          f.push({ at: i, v, out: [...out], hit: o.key, hl: ["if let Some(at) = old", "self.entries.push((key, value))"], say: `Stari par se vadi, a novi, ${o.key}: ${o.value}, ide na kraj. Niko ne izlazi${v.length === capacity ? ", iako je keš pun: provera postojanja ide pre provere punoće" : ""}.` });
          return;
        }
        if (v.length === capacity) {
          const gone = v[0];
          v = v.slice(1);
          f.push({ at: i, v, out: [...out], gone, hl: ["self.entries.remove(0)"], say: `Pun keš: izlazi prvi par, ${gone.key}: ${gone.value}, jer najduže nije korišćen. <code>remove(0)</code> pomera sve ostale za jedno mesto ulevo${v.length ? `, ${v.length} ${v.length === 1 ? "pomeranje" : "pomeranja"}` : ""}.` });
        }
        v = [...v, { key: o.key, value: o.value }];
        f.push({ at: i, v, out: [...out], hit: o.key, hl: ["self.entries.push((key, value))"], say: `Novi par ${o.key}: ${o.value} ide na kraj, kao najskoriji.` });
      });
      f.push({ v, out: [...out], answer: done(out), hl: ["entry.1"], say: `Gotovo: <code>${answerText(out)}</code>. Svaka naredba je prošla kroz niz bar jednom, pa kod 3.000 ključeva jedna naredba traje oko dve mikrosekunde.` });
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 96, g = 16, y = 150, x = (s) => row(capacity, w, g, s), m = [...strip(f, ops)];
      for (let s = 0; s < capacity; s++) m.push(mark.cell("slot" + s, x(s), y, w, 52, "", { state: "ghost", sub: `[${s}]` }));
      f.v.forEach((e, s) => {
        const scanning = f.scan != null && (f.scan >= 0 ? s >= f.scan : true);
        const st = e.key === f.hit ? "found" : s === f.scan ? "found" : scanning ? "compare" : "idle";
        m.push(mark.cell("e" + e.key, x(s), y, w, 52, `${e.key}: ${e.value}`, { size: 17, state: st, sub: `[${s}]` }));
      });
      if (f.gone) m.push(mark.cell("e" + f.gone.key, x(0), 258, w, 44, `${f.gone.key}: ${f.gone.value}`, { size: 15, state: "dim", sub: "izbačen" }));
      m.push(mark.text("name", 24, 116, "entries: Vec<(ključ, vrednost)>", { cls: "label", size: 14 }), ...ends(y + 92, x(0), x(capacity - 1) + w));
      if (f.scanned != null) m.push(mark.text("cnt", W - 24, 116, `poređenja: ${f.scanned}`, { anchor: "end", cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- 2. i 3. mapa sa oznakama vremena ----------
  /** Mapa ključ → (vrednost, oznaka), poređana po ključu radi čitljivosti. */
  const drawValues = (values, y, look) => {
    const list = [...values].sort((a, b) => a[0] - b[0]), w = 118, g = 10, m = [];
    list.forEach(([k, [v, t]], s) => m.push(mark.cell("v" + k, row(Math.max(list.length, 1), w, g, s), y, w, 40, `${k} → ${v}, t${t}`, { size: 14, ...look(k) })));
    if (!list.length) m.push(mark.cell("vnone", (W - 118) / 2, y, 118, 40, "prazno", { size: 13, state: "ghost" }));
    return m;
  };

  const btree = {
    id: "btreemap", tab: "2. Oznake u BTreeMap", name: "Oznake vremena u BTreeMap", file: "btree_stamps", title: "Oznaka vremena, a redosled u uređenom stablu", height: 340,
    time: "O(log n)", space: "O(n)",
    lead: "Svako korišćenje dobija sledeći broj sa sata. Mapa čuva vrednost i poslednju oznaku ključa, a <code>BTreeMap</code> oznaka → ključ je uvek uređen, pa je najmanja oznaka najdavnije korišćen ključ.",
    pro: "Redosled bez ručnih veza; lako se proširi (najstarijih k, istek po vremenu)", con: "Svako korišćenje briše i upisuje u stablo: oko 3,4 puta sporije od liste",
    why: [["Prednost", "Stablo održava redosled samo; nema veza koje se mogu pokvariti."], ["Mana", "Upis i brisanje u stablu su O(log n), a čvorovi stabla su razbacani po memoriji."]],
    article: [
      ["Ideja", `
        <p>Redosled korišćenja se može zapisati brojem: drži se brojač <code>clock</code>, i svako korišćenje ključa dobija sledeći broj. Što je oznaka manja, to je korišćenje davnije. Najdavnije korišćen ključ je onaj sa najmanjom <b>poslednjom</b> oznakom.</p>
        <p>Za brzo nalaženje najmanje oznake treba uređena struktura. <code>BTreeMap&lt;u64, i32&gt;</code> čuva parove oznaka → ključ po redu oznaka, pa <code>pop_first</code> vraća baš najmanju.</p>`],
      ["Zašto je tačno", `
        <p>Svaki ključ ima u stablu tačno jednu oznaku, onu poslednju: pri novom korišćenju stara se briše, a nova upisuje. Oznake rastu i nikad se ne ponavljaju, pa su sve različite i poredak je jednoznačan. Prvi par u stablu je zato ključ čije je poslednje korišćenje najstarije, a to je definicija LRU.</p>`],
      ["Zamke", `
        <ul><li><b>Stara oznaka mora iz stabla.</b> Bez <code>by_time.remove(&amp;stamp)</code> bi stablo raslo i <code>pop_first</code> bi vratio zastarelu oznaku ključa koji je u međuvremenu korišćen.</li>
        <li><b>Stara oznaka se uzima iz povratne vrednosti.</b> <code>HashMap::insert</code> vraća prethodnu vrednost, pa ne treba posebna pretraga pre upisa.</li>
        <li><b>Brojač ne sme da se prelije.</b> <code>u64</code> ima mesta za 1,8 · 10<sup>19</sup> korišćenja; <code>i32</code> bi bio dovoljan za ovaj zadatak, ali ne i za dugovečan program.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n) po naredbi.</b> Pretraga u mapi je O(1) u proseku, a upis, brisanje i <code>pop_first</code> u stablu su O(log n). B-stablo u Rustu ima do 11 ključeva po čvoru, pa je za 3.000 ključeva visoko samo četiri nivoa.</p>
        <p><b>Memorija, O(n)</b>: mapa sa n ključeva i stablo sa n oznaka.</p>`],
      ["Gde se gubi vreme", `
        <p>Svako korišćenje, i pogodak u <code>get</code>, menja stablo dvaput: briše staru oznaku i upisuje novu. Brisanje ume da spaja čvorove, a upis da ih deli, i oba skaču po memoriji. U merenju je ovo zato najsporije od tri brza rešenja, i usporava kako keš raste.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>BTreeMap::pop_first</code> vadi najmanji ključ sa vrednošću u jednom pozivu (od Rust 1.66).</li>
        <li><code>touch</code> je privatna metoda u istom <code>impl</code>. Kod klase to je u redu i na LeetCode-u; pravilo „pomoćne funkcije unutar glavne“ važi samo za <code>impl Solution</code>.</li>
        <li><code>let Some(&amp;(value, _)) = self.values.get(&amp;key) else</code> kopira vrednost iz mape, pa pozajmica mape završava pre nego što <code>touch</code> uzme <code>&amp;mut self</code>.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      let values = new Map(), tree = [], clock = 0;
      const out = [], snap = (o) => ({ values: new Map(values), tree: [...tree], clock, out: [...out], ...o });
      const touch = (k, v) => { clock++; const old = values.get(k); if (old) tree = tree.filter((e) => e.t !== old[1]); values.set(k, [v, clock]); tree = [...tree, { t: clock, k }]; return old; };
      const f = [snap({ hl: ["by_time: BTreeMap::new()"], say: "Dve strukture: <code>values</code> zna vrednost i poslednju oznaku svakog ključa, a <code>by_time</code> zna redosled. Sat <code>clock</code> kreće od nule i raste pri svakom korišćenju." })];
      ops.forEach((o, i) => {
        if (!o.put) {
          const e = values.get(o.key);
          if (!e) { out[i] = -1; f.push(snap({ at: i, miss: o.key, hl: ["self.values.get(&key) else", "return -1;"], say: `<code>${opCode(o)}</code>: ključa ${o.key} nema u mapi, vraća se −1. Stablo se ne dira.` })); return; }
          f.push(snap({ at: i, hit: o.key, hl: ["self.values.get(&key) else"], say: `<code>${opCode(o)}</code>: mapa za O(1) daje vrednost ${e[0]} i poslednju oznaku t${e[1]}.` }));
          touch(o.key, e[0]); out[i] = e[0];
          f.push(snap({ at: i, hit: o.key, fresh: clock, hl: ["let previous", "self.by_time.remove(&stamp)", "self.by_time.insert(self.clock, key)"], say: `Pogodak je korišćenje: sat ide na ${clock}, stara oznaka t${e[1]} se briše iz stabla, a t${clock} → ${o.key} se upisuje na kraj. Vraća se ${e[0]}.` }));
          return;
        }
        out[i] = null;
        const isNew = !values.has(o.key);
        if (isNew && values.size === capacity) {
          const first = tree[0];
          f.push(snap({ at: i, evict: first, hl: ["if is_new &&", "pop_first"], say: `<code>${opCode(o)}</code>: ključ je nov, a keš pun. Prvi u stablu je t${first.t} → ${first.k}: najmanja oznaka, dakle ključ ${first.k} najduže nije korišćen.` }));
          tree = tree.slice(1); values.delete(first.k);
          f.push(snap({ at: i, hl: ["self.values.remove(&oldest)"], say: `Ključ ${first.k} izlazi iz mape. Oznaka je već izvađena iz stabla sa <code>pop_first</code>.` }));
        }
        const old = touch(o.key, o.value);
        f.push(snap({ at: i, hit: o.key, fresh: clock, hl: old ? ["let previous", "self.by_time.remove(&stamp)", "self.by_time.insert(self.clock, key)"] : ["let previous", "self.by_time.insert(self.clock, key)"], say: old ? `<code>${opCode(o)}</code>: ključ postoji, pa nikoga ne izbacuje. <code>insert</code> vraća staru vrednost i oznaku t${old[1]}, koja se briše iz stabla; nova je t${clock}.` : `${isNew && i > 0 && f.at(-1).at === i ? "" : `<code>${opCode(o)}</code>: `}upis ${o.key} → ${o.value} sa oznakom t${clock}. Ključ je nov, pa nema stare oznake za brisanje.` }));
      });
      f.push(snap({ answer: done(out), hl: ["clock: 0"], say: `Gotovo: <code>${answerText(out)}</code>. Svako korišćenje je dvaput menjalo stablo, i to je cena ovog rešenja: O(log n) umesto O(1).` }));
      return f;
    },
    draw(f, { ops }) {
      const m = [...strip(f, ops), mark.text("vl", 24, 112, "values: ključ → vrednost, oznaka", { cls: "label", size: 14 }), mark.text("clk", W - 24, 112, `clock = ${f.clock}`, { anchor: "end", cls: "strong", size: 15 })];
      m.push(...drawValues(f.values, 122, (k) => ({ state: k === f.hit ? "found" : k === f.miss ? "compare" : f.evict?.k === k ? "dim" : "idle" })));
      const w = 84, g = 10, n = Math.max(f.tree.length, 1), y = 232;
      m.push(mark.text("tl", 24, y - 12, "by_time: oznaka → ključ, uređeno po oznaci", { cls: "label", size: 14 }));
      f.tree.forEach((e, s) => m.push(mark.cell("t" + e.t, row(n, w, g, s), y, w, 40, `t${e.t} → ${e.k}`, { size: 14, state: e.t === f.fresh ? "active" : f.evict?.t === e.t ? "compare" : "idle" })));
      if (f.tree.length) m.push(...ends(y + 66, row(n, w, g, 0), row(n, w, g, n - 1) + w));
      return m;
    },
  };

  const deque = {
    id: "vecdeque", tab: "3. Red sa lenjim brisanjem", name: "VecDeque, lenjo brisanje", file: "deque_lazy", title: "Red svih korišćenja; zastarelo se preskače kasnije", height: 340,
    time: "O(1)", space: "O(n)",
    lead: "Umesto da se stara oznaka briše odmah, svako korišćenje samo doda zapis (ključ, oznaka) na kraj reda. Zapis važi dok se slaže sa oznakom u mapi. Izbacivanje skida zapise sa početka i preskače zastarele. O(1) je ovde <b>u proseku po naredbi</b>.",
    pro: "Samo dodavanje na kraj i skidanje sa početka; skoro brzo kao lista", con: "Red raste do 2n zapisa i povremeno se čisti; jedna naredba ume da traje O(n)",
    why: [["Prednost", "Nema brisanja iz sredine ni veza: <code>VecDeque</code> je jedan niz u krug."], ["Mana", "Dvostruko više memorije za red, i povremeno čišćenje celog reda."]],
    article: [
      ["Ideja", `
        <p>Prethodno rešenje je skupo jer pri svakom korišćenju briše staru oznaku iz sredine stabla. A šta ako se ne briše? Red korišćenja se onda samo dopisuje: svako korišćenje stavi (ključ, oznaka) na kraj. Oznake rastu, pa je red sam po sebi uređen, bez ikakvog stabla.</p>
        <p>Cena je to što u redu ostaju zastareli zapisi: ključ 1 korišćen u trenutku t1 i ponovo u t4 ima dva zapisa, a važi samo t4. Kad zatreba najdavniji ključ, zapisi se skidaju sa početka, i svaki čija se oznaka ne slaže sa mapom se baca. Prvi koji se slaže je pravi. To se zove <b>lenjo brisanje</b>.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki ključ u kešu, njegov poslednji zapis u redu ima istu oznaku kao u mapi, a svi raniji imaju manje. Zapisi ključeva koji su izbačeni ne slažu se ni sa čim, jer ključa nema u mapi. Prvi važeći zapis sa početka reda zato ima najmanju poslednju oznaku među svim ključevima, pa je to najdavnije korišćen ključ.</p>`],
      ["Zašto je O(1) u proseku", `
        <p>Bez čišćenja bi red rastao sa svakim <code>get</code>, i memorija ne bi zavisila od kapaciteta nego od broja naredbi. Zato se red čisti kad naraste preko <code>2 · capacity</code>: <code>retain</code> zadrži samo važeće zapise, a njih je najviše <code>capacity</code>. Posle čišćenja red ima najviše n zapisa, pa do sledećeg mora da dođe bar n novih korišćenja. Čišćenje košta O(n), a deli se na tih n naredbi, pa je u proseku O(1) po naredbi.</p>
        <p>Isto važi za skidanje u <code>put</code>: svaki zapis se skida najviše jednom, a dodaje se po jedan pri svakom korišćenju.</p>`],
      ["Zamke", `
        <ul><li><b>Izbačen ključ ima zapise u redu.</b> Provera mora da bude <code>values.get(k)</code>, a ne <code>values[&amp;k]</code>, jer ključa možda više nema, a indeksiranje bi tada prekinulo program.</li>
        <li><b>Jedna naredba ume da bude spora.</b> Prosečno O(1) nije isto što i O(1) svaki put: naredba koja pokrene čišćenje pregleda ceo red. Za keš u igri ili zvuku, gde se meri najgori trenutak, to može da smeta.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(1) u proseku po naredbi</b>, kako je gore pokazano. <b>Memorija, O(n)</b>: mapa sa n ključeva i red sa najviše 2n + 1 zapisa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>VecDeque</code> je niz u krug: <code>push_back</code> i <code>pop_front</code> su O(1), bez pomeranja ostalih.</li>
        <li><code>retain</code> treba da čita <code>self.values</code> dok menja <code>self.uses</code>. Pozajmica <code>let values = &amp;self.values;</code> uzima samo jedno polje, pa je kompajler dozvoljava uz <code>&amp;mut self.uses</code>.</li>
        <li><code>is_some_and</code> spaja „postoji“ i „oznaka se slaže“ u jedan izraz.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      let values = new Map(), q = [], clock = 0;
      const out = [], snap = (o) => ({ values: new Map(values), q: [...q], clock, out: [...out], ...o });
      const f = [snap({ hl: ["uses: VecDeque::with_capacity"], say: `Mapa <code>values</code> pamti vrednost i poslednju oznaku ključa, a red <code>uses</code> svako korišćenje. Red sme da naraste do ${2 * capacity} zapisa, dva puta više od kapaciteta, pa se tada čisti.` })];
      const touch = (i, k, v, say) => {
        clock++; values.set(k, [v, clock]); q = [...q, { k, t: clock }];
        f.push(snap({ at: i, hit: k, fresh: clock, hl: ["self.values.insert(key, (value, self.clock))", "self.uses.push_back"], say }));
        if (q.length > 2 * capacity) {
          const before = q.length;
          q = q.filter((e) => values.get(e.k)?.[1] === e.t);
          f.push(snap({ at: i, hl: [".retain("], say: `Red ima ${before} zapisa, više od 2 · ${capacity}. Čišćenje zadržava samo važeće: ostaje ${q.length}, po jedan za svaki ključ u kešu. Ova naredba je zato skuplja od ostalih, ali je sledeće čišćenje tek posle bar ${capacity + 1} novih korišćenja.` }));
        }
      };
      ops.forEach((o, i) => {
        if (!o.put) {
          const e = values.get(o.key);
          if (!e) { out[i] = -1; f.push(snap({ at: i, miss: o.key, hl: ["self.values.get(&key) else", "return -1;"], say: `<code>${opCode(o)}</code>: ključa ${o.key} nema, vraća se −1. Red se ne menja.` })); return; }
          out[i] = e[0];
          touch(i, o.key, e[0], `<code>${opCode(o)}</code>: pogodak, vrednost ${e[0]}. Oznaka u mapi postaje t${clock + 1}, a na kraj reda ide nov zapis. Stari zapis t${e[1]} ostaje u redu, ali je od sada zastareo i bled.`);
          return;
        }
        out[i] = null;
        const isNew = !values.has(o.key);
        if (isNew && values.size === capacity) {
          const skipped = [];
          let found = null;
          while (q.length) { const e = q[0]; q = q.slice(1); if (values.get(e.k)?.[1] === e.t) { found = e; break; } skipped.push(e); }
          f.push(snap({ at: i, q: [found, ...q], evict: found, skipped, hl: ["self.uses.pop_front()", "is_some_and(|v| v.1 == t)"], say: `<code>${opCode(o)}</code>: ključ je nov, a keš pun. Sa početka reda se skidaju zapisi. ${skipped.length ? `${skipped.map((e) => `${e.k}@t${e.t}`).join(", ")} ${skipped.length === 1 ? "je zastareo i baca se" : "su zastareli i bacaju se"} bez ikakve provere osim jednog poređenja. ` : ""}Zapis ${found.k}@t${found.t} se slaže sa mapom: ključ ${found.k} je najdavnije korišćen.` }));
          values.delete(found.k);
          f.push(snap({ at: i, hl: ["self.values.remove(&k)"], say: `Ključ ${found.k} izlazi iz mape. Ako u redu ima još njegovih zapisa, svi su sada zastareli.` }));
        }
        const had = values.get(o.key);
        touch(i, o.key, o.value, had ? `<code>${opCode(o)}</code>: ključ postoji, pa nikoga ne izbacuje. Nova vrednost i oznaka t${clock + 1} idu u mapu, nov zapis na kraj reda, a stari t${had[1]} postaje zastareo.` : `${isNew && values.size === capacity - 1 && f.at(-1).at === i ? "" : `<code>${opCode(o)}</code>: `}upis ${o.key} → ${o.value} sa oznakom t${clock + 1}, i zapis na kraj reda.`);
      });
      f.push(snap({ answer: done(out), hl: ["clock: 0"], say: `Gotovo: <code>${answerText(out)}</code>. Nijedan zapis nije brisan iz sredine; red se samo dopisivao, skidao sa početka i povremeno čistio.` }));
      return f;
    },
    draw(f, { ops }) {
      const m = [...strip(f, ops), mark.text("vl", 24, 112, "values: ključ → vrednost, oznaka", { cls: "label", size: 14 }), mark.text("clk", W - 24, 112, `clock = ${f.clock}`, { anchor: "end", cls: "strong", size: 15 })];
      m.push(...drawValues(f.values, 122, (k) => ({ state: k === f.hit ? "found" : k === f.miss ? "compare" : f.evict?.k === k ? "dim" : "idle" })));
      const w = 50, g = 6, n = Math.max(f.q.length, 1), y = 232;
      m.push(mark.text("ql", 24, y - 12, "uses: ključ i oznaka; bledi zapisi su zastareli", { cls: "label", size: 14 }));
      f.q.forEach((e, s) => {
        const live = f.values.get(e.k)?.[1] === e.t;
        m.push(mark.cell("q" + e.t, row(n, w, g, s), y, w, 40, e.k, { size: 16, sub: `t${e.t}`, state: e === f.evict ? "compare" : e.t === f.fresh ? "active" : live ? "idle" : "dim" }));
      });
      (f.skipped || []).forEach((e, s) => m.push(mark.cell("q" + e.t, 24 + s * (w + g), 290, w, 34, e.k, { size: 14, state: "dim" })));
      if (f.q.length) m.push(...ends(y + 84, row(n, w, g, 0), row(n, w, g, n - 1) + w));
      return m;
    },
  };

  // ---------- 4. lista u nizu ----------
  const arena = {
    id: "lista", tab: "4. HashMap + lista", name: "HashMap + lista u nizu", file: "arena_list", title: "Dvostruko povezana lista, sa indeksima umesto pokazivača", height: 380, best: true, technique: ["Dummy head node"],
    time: "O(1)", space: "O(n)",
    lead: "Mapa kaže gde je čvor ključa, a dvostruko povezana lista čuva redosled. Čvor se iz sredine liste vadi u O(1), jer zna oba suseda. Čvorovi žive u jednom <code>Vec</code>, a veze su indeksi u njemu.",
    pro: "Pravo O(1) za svaku naredbu; u merenju najbrže od kapaciteta 100 naviše", con: "Najviše koda i veza koje se moraju održavati tačno; za keš od nekoliko ključeva sporije od jednog niza",
    why: [["Prednost", "Svaka naredba radi isti, mali, stalan posao: jedna pretraga mape i nekoliko promena indeksa."], ["Mana", "Četiri veze po premeštanju; jedna pogrešna i lista se raspadne."]],
    article: [
      ["Ideja", `
        <p>Jednom nizu je skupo vađenje iz sredine, jer se pomera sve iza. Povezanoj listi nije: čvor se izvadi tako što se njegovi susedi povežu jedan sa drugim. Ali za to čvor mora da zna i prethodnika, ne samo sledbenika, pa lista mora da bude <b>dvostruko</b> povezana.</p>
        <p>Lista ne ume da nađe ključ, za to je mapa: ključ → mesto čvora. Zajedno daju sve u O(1): mapa nađe čvor, čvor se izvadi i stavi na kraj, a najdavniji je uvek prvi posle početka.</p>`],
      ["Čuvar i krug", `
        <p><code>nodes[0]</code> nije pravi čvor nego <b>čuvar</b>. Lista je zatvorena u krug kroz njega: posle čuvara je najdavnije korišćen čvor, a pred njim najskoriji. Prazna lista je čuvar koji pokazuje sam na sebe.</p>
        <p>Zbog čuvara svaki čvor uvek ima oba suseda, pa <code>unlink</code> i <code>push_back</code> nemaju ni jedan <code>if</code>: nema posebnog slučaja za prvi, poslednji ili jedini čvor. Bez čuvara su upravo ti slučajevi najčešći izvor grešaka.</p>`],
      ["Zašto indeksi, a ne pokazivači", `
        <p>U Rustu dvostruko povezana lista sa pravim pokazivačima traži <code>Rc&lt;RefCell&lt;Node&gt;&gt;</code> i <code>Weak</code> za vezu unazad, jer svaki čvor ima dva vlasnika. To je sporo (brojanje referenci, provera pozajmica pri svakom pristupu) i opširno.</p>
        <p>Ovde svi čvorovi žive u jednom <code>Vec&lt;Node&gt;</code>, a <code>prev</code> i <code>next</code> su indeksi u njemu. Vlasnik je samo niz, pa nema ni <code>Rc</code> ni <code>unsafe</code>. Čvorovi su jedan do drugog u memoriji, što procesor voli. Niz nikad ne raste preko <code>capacity + 1</code>: kad je keš pun, novi ključ preuzima mesto izbačenog.</p>`],
      ["Zašto je tačno", `
        <p>Isto kao kod jednog niza: lista se menja samo tako što se korišćen čvor premesti na kraj, a izbačen skine sa početka. Redosled u listi je zato uvek redosled poslednjeg korišćenja. Mapa i lista se menjaju zajedno: ključ je u mapi tačno kad je njegov čvor u listi, i mapa uvek pokazuje na pravo mesto, jer se čvor nikad ne seli u nizu, menjaju mu se samo veze.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1) po naredbi</b>: jedna pretraga mape (u proseku O(1)), i stalan broj promena indeksa. Nema prosečnog računa kao kod reda: svaka naredba je brza, ne samo u proseku. Jedini izuzetak je sama mapa, koja ume da raste; ovde je unapred napravljena za <code>capacity</code> ključeva, pa ni to.</p>
        <p><b>Memorija, O(n)</b>: n + 1 čvorova po 24 bajta i mapa sa n ključeva.</p>`],
      ["Zamke", `
        <ul><li><b>Postojeći ključ.</b> Isto kao u svim rešenjima: menja se vrednost i čvor ide na kraj, bez izbacivanja.</li>
        <li><b>Pre preuzimanja mesta, stari ključ iz mape.</b> Kad se izbačeno mesto preuzme bez <code>map.remove</code> starog ključa, mapa i dalje kaže da je on u kešu, na mestu koje sada drži drugi ključ.</li>
        <li><b>Redosled veza u <code>push_back</code>.</b> Prvo se pročita ko je trenutno poslednji, pa se tek onda menja <code>nodes[0].prev</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>self.map.remove(&amp;self.nodes[oldest].key)</code> čita polje niza dok menja mapu. To su dva različita polja strukture, pa je pozajmica dozvoljena.</li>
        <li><code>let at = if ... { ... } else { ... };</code> je izraz: obe grane vraćaju mesto za nov ključ, pa se mapa i lista posle toga ažuriraju jednom, na jednom mestu.</li>
        <li><code>struct Node</code> stoji van <code>LRUCache</code>, i to radi i na LeetCode-u: dugme „Kopiraj za LeetCode“ ovde prenosi ceo fajl kako jeste, bez <code>impl Solution</code>.</li></ul>`],
    ],
    frames({ capacity, ops }) {
      // Čvor: { slot, key, value }; list je redosled od najdavnijeg ka najskorijem.
      let list = [], map = new Map(), used = 0;
      const out = [], snap = (o) => ({ list: list.map((n) => ({ ...n })), map: new Map(map), used, out: [...out], ...o });
      const f = [snap({ hl: ["nodes.push(guard)"], say: `Niz <code>nodes</code> ima samo čuvara na mestu 0, koji pokazuje sam na sebe. Niz ima mesta za ${capacity + 1} čvorova i nikad ne raste preko toga.` })];
      const toBack = (i, node, say) => {
        list = list.filter((n) => n.slot !== node.slot);
        f.push(snap({ at: i, lifted: node, hl: ["self.nodes[prev].next = next", "self.nodes[next].prev = prev"], say }));
        list = [...list, node];
        f.push(snap({ at: i, hit: node.slot, hl: ["self.nodes[newest].next = at", "self.nodes[0].prev = at"], say: `<code>push_back</code> stavlja čvor pred čuvara: bivši poslednji sada pokazuje na njega, a čuvar ga vidi kao najskorijeg. Četiri veze, bez obzira na dužinu liste.${out[i] != null ? ` Vraća se ${out[i]}.` : ""}` }));
      };
      ops.forEach((o, i) => {
        const slot = map.get(o.key);
        if (!o.put) {
          if (slot == null) { out[i] = -1; f.push(snap({ at: i, miss: o.key, hl: ["self.map.get(&key) else", "return -1;"], say: `<code>${opCode(o)}</code>: ključa ${o.key} nema u mapi, vraća se −1. Lista se ne dira.` })); return; }
          const node = list.find((n) => n.slot === slot);
          f.push(snap({ at: i, hit: slot, hitKey: o.key, hl: ["self.map.get(&key) else"], say: `<code>${opCode(o)}</code>: mapa kaže da je ključ ${o.key} u čvoru <code>nodes[${slot}]</code>, bez ikakvog prolaska kroz listu.` }));
          out[i] = node.value;
          toBack(i, node, `<code>unlink</code>: susedi čvora se povežu jedan sa drugim, i čvor je van liste. Zna oba suseda, pa ništa ne mora da se traži.`);
          return;
        }
        out[i] = null;
        if (slot != null) {
          const node = { ...list.find((n) => n.slot === slot), value: o.value };
          list = list.map((n) => (n.slot === slot ? node : n));
          f.push(snap({ at: i, hit: slot, hitKey: o.key, hl: ["self.nodes[at].value = value"], say: `<code>${opCode(o)}</code>: ključ je već u mapi, u čvoru <code>nodes[${slot}]</code>. Menja mu se vrednost, i niko ne izlazi.` }));
          toBack(i, node, "Upis je korišćenje, pa se čvor vadi iz liste...");
          return;
        }
        let node;
        if (used < capacity) {
          used++;
          node = { slot: used, key: o.key, value: o.value };
          f.push(snap({ at: i, lifted: node, hl: ["self.nodes.push(Node {"], say: `<code>${opCode(o)}</code>: nov ključ, a u nizu ima neiskorišćenih mesta. Nov čvor ide na kraj niza, na mesto ${used}.` }));
        } else {
          const oldest = list[0];
          list = list.slice(1);
          f.push(snap({ at: i, lifted: oldest, gone: oldest.key, hl: ["let oldest = self.nodes[0].next", "self.unlink(oldest)"], say: `<code>${opCode(o)}</code>: nov ključ, a keš je pun. Najdavnije korišćen je prvi posle čuvara: ključ ${oldest.key} u <code>nodes[${oldest.slot}]</code>. Vadi se iz liste.` }));
          map.delete(oldest.key);
          node = { slot: oldest.slot, key: o.key, value: o.value };
          f.push(snap({ at: i, lifted: node, hl: ["self.map.remove(&self.nodes[oldest].key)", "self.nodes[oldest].key = key"], say: `Ključ ${oldest.key} izlazi iz mape, a njegov čvor dobija nov ključ ${o.key} i vrednost ${o.value}. Mesto u nizu se ponovo koristi, pa se ništa ne zauzima ni oslobađa.` }));
        }
        map.set(o.key, node.slot);
        list = [...list, node];
        f.push(snap({ at: i, hit: node.slot, hitKey: o.key, hl: ["self.map.insert(key, at)", "self.nodes[0].prev = at"], say: `Mapa dobija ${o.key} → ${node.slot}, a čvor ide pred čuvara kao najskoriji.` }));
      });
      f.push(snap({ answer: done(out), hl: ["impl LRUCache"], say: `Gotovo: <code>${answerText(out)}</code>. Svaka naredba je bila jedna pretraga mape i nekoliko promena indeksa, koliko god da je keš velik.` }));
      return f;
    },
    draw(f, { capacity, ops }) {
      const w = 78, g = 34, y = 164, count = capacity + 1, x = (s) => row(count, w, g, s), mid = (s) => x(s) + w / 2, m = [...strip(f, ops)];
      m.push(mark.text("ll", 24, 118, "lista u nodes; ispod čvora je njegovo mesto u nizu", { cls: "label", size: 14 }));
      const chain = [{ slot: 0, key: null }, ...f.list];
      chain.forEach((n, s) => {
        if (n.slot === 0) m.push(mark.cell("g", x(0), y, w, 46, "čuvar", { size: 14, state: "seen", sub: "nodes[0]" }));
        else m.push(mark.cell("n" + n.slot, x(s), y, w, 46, `${n.key}: ${n.value}`, { size: 16, sub: `nodes[${n.slot}]`, state: n.slot === f.hit ? "found" : "idle" }));
        if (s + 1 < chain.length) {
          const a = x(s) + w + 3, b = x(s + 1) - 3, to = chain[s + 1].slot;
          m.push(mark.link("nx" + n.slot, a, y + 15, b, y + 15, { arrow: true }), mark.link("pv" + to, b, y + 32, a, y + 32, { arrow: true }));
        }
      });
      if (chain.length > 1) m.push(mark.arc("wrap", mid(0), mid(chain.length - 1), y - 4, { lift: 34 }));
      if (f.lifted) {
        const s = chain.length;
        m.push(mark.cell("n" + f.lifted.slot, x(Math.min(s, count - 1)), 250, w, 42, `${f.lifted.key}: ${f.lifted.value}`, { size: 15, sub: f.gone != null ? "izbacuje se" : "van liste", state: f.gone != null ? "dim" : "active" }));
      }
      const keys = [...f.map].sort((a, b) => a[0] - b[0]), mw = 74, mg = 8, my = 322, mn = Math.max(keys.length, 1);
      m.push(mark.text("ml", 24, my - 10, "map: ključ → mesto", { cls: "label", size: 14 }));
      keys.forEach(([k, s], j) => m.push(mark.cell("m" + k, row(mn, mw, mg, j) + 60, my, mw, 34, `${k} → ${s}`, { size: 14, state: k === f.hitKey ? "found" : k === f.miss ? "compare" : k === f.gone ? "dim" : "idle" })));
      return m;
    },
  };

  LC.start({
    number: 146, title: "LRU Cache", difficulty: "Srednje", url: "https://leetcode.com/problems/lru-cache/",
    meta: {
      date: "2026-12-17",
      card: "lru-kes",
      summary: "Keš ograničene veličine koji izbacuje najdavnije korišćen ključ, sa get i put u O(1).",
      topics: ["Hash table", "LRU cache"],
      techniques: ["Dummy head node", "Lazy deletion"],
      structures: ["HashMap", "LRU cache", "Linked list", "Doubly linked list", "Balanced tree", "VecDeque"],
      rust: ["impl and methods", "let else", "retain", "rposition", "Vec::remove"],
    },
    input: {
      fields: [{ id: "capacity", label: "capacity", size: 3 }, { id: "ops", label: "naredbe", size: 52 }],
      presets: [
        { label: "Osvežavanje i izmena", values: { capacity: "3", ops: "put(1,10) put(2,20) put(3,30) get(1) put(4,40) get(2) put(3,33) put(5,50) get(1) get(3)" } },
        { label: "LeetCode 1", values: { capacity: "2", ops: "put(1,1) put(2,2) get(1) put(3,3) get(2) put(4,4) get(1) get(3) get(4)" } },
        { label: "Kapacitet 1", values: { capacity: "1", ops: "put(2,1) get(2) put(3,2) get(2) get(3)" } },
        { label: "Isti ključ u krug", values: { capacity: "2", ops: "put(1,1) get(1) get(1) get(1) put(2,2) get(1) put(3,3) get(2) get(1)" } },
        { label: "Ključ više od keša", values: { capacity: "3", ops: "get(0) put(0,1) get(1) put(1,2) get(2) put(2,3) get(3) put(3,4) get(0) get(1)" } },
      ],
      parse({ capacity, ops }) {
        if (!/^\s*\d+\s*$/.test(capacity) || +capacity < 1 || +capacity > 5) throw new Error("capacity: za prikaz ceo broj od 1 do 5.");
        const list = [], re = /(get|put)\s*\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)/gi;
        const rest = ops.replace(re, (_, name, a, b) => {
          const put = name.toLowerCase() === "put";
          if (put !== (b != null)) throw new Error(`${name}: ${put ? "put traži ključ i vrednost" : "get traži samo ključ"}.`);
          if (+a > 99 || (b != null && +b > 99)) throw new Error("Za prikaz ključevi i vrednosti idu od 0 do 99.");
          list.push(put ? { put, key: +a, value: +b } : { put, key: +a });
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: oblik je get(k) ili put(k,v), odvojeni razmakom.");
        if (!list.length || list.length > 10) throw new Error("naredbe: za prikaz od 1 do 10 naredbi.");
        return { capacity: +capacity, ops: list };
      },
      random(rnd) {
        const capacity = 1 + Math.floor(rnd() * 4), n = 1 + Math.floor(rnd() * 10), keys = 1 + Math.floor(rnd() * 6);
        const ops = Array.from({ length: n }, () => (rnd() < 0.55 ? { put: true, key: Math.floor(rnd() * keys), value: Math.floor(rnd() * 100) } : { put: false, key: Math.floor(rnd() * keys) }));
        return { capacity, ops };
      },
      /** Nezavisno od scena: uzor sa vremenom poslednjeg korišćenja. */
      valid: (input, ans) => JSON.stringify(ans) === JSON.stringify(reference(input)),
    },
    scenes: [task, linear, btree, deque, arena],
    compare: {
      nLabel: "kapacitet keša", race: [10, 100, 1000, 3000],
      layouts: [["mixed", "pola get, pola put, nasumični ključevi"], ["scan", "ključevi u krug, svaki get promaši"]],
      benchNote: "Vreme po jednoj naredbi, uz pravljenje i brisanje keša; svaki krug je 20.000 naredbi. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Kod nasumičnih ključeva iz 0..2n otprilike pola <code>get</code> poziva pogodi. Kod ključeva u krugu (n + 1 ključeva redom) LRU uvek izbaci baš onaj koji sledi, pa svaki <code>get</code> promaši, a svaki <code>put</code> izbacuje.",
      verdictTitle: "Izabrano: HashMap + lista u nizu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v));
        const big = at("mixed", 3000), scan = at("scan", 3000), small = at("mixed", 10), mid = at("mixed", 30);
        const loses = ["mixed", "scan"].flatMap((l) => bench[l].flatMap((r) => { const other = Math.min(r.linear_vec, r.btree_stamps, r.deque_lazy); return other < r.arena_list * 0.97 ? [`${l === "mixed" ? "nasumično" : "u krugu"}, n = ${r.n} (${Math.round((1 - other / r.arena_list) * 100)} %)`] : []; }));
        return `<p>Jedino rešenje koje je O(1) za svaku naredbu, a ne samo u proseku, i u merenju najbrže za svaki keš od 100 ključeva naviše. Za 3.000 ključeva i nasumične naredbe ${ns(big.arena_list)} ns po naredbi.</p>
        <ul><li><b>Zašto ne jedan Vec:</b> za 3.000 ključeva ${x(big.linear_vec, big.arena_list)} puta sporije (${ns(big.linear_vec)} ns), a kad svaki get promaši čak ${x(scan.linear_vec, scan.arena_list)} puta. Ali za mali keš je najbrže: kod 10 ključeva ${ns(small.linear_vec)} prema ${ns(small.arena_list)} ns.</li>
        <li><b>Zašto ne BTreeMap:</b> svako korišćenje dvaput menja stablo, pa je za 3.000 ključeva ${x(big.btree_stamps, big.arena_list)} puta sporije.</li>
        <li><b>Zašto ne red sa lenjim brisanjem:</b> nasumično je ${x(big.deque_lazy, big.arena_list)} puta sporiji, jer mapa nosi i oznake, a red se povremeno čisti. Kad ključevi idu u krug, razlika skoro nestane. Uz to je O(1) samo u proseku.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na: ${loses.join("; ")}. Sve su to kapaciteti do 30, gde jedan niz bez mape pobeđuje (kod 30 nasumično: ${ns(mid.linear_vec)} prema ${ns(mid.arena_list)} ns); od 100 naviše izabrano je najbrže.` : "ni na jednom merenom kapacitetu nije sporije za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Dve stvari, četiri spoja", `
          <p>Sva rešenja moraju da znaju gde je ključ i kojim redom su ključevi korišćeni. Razlikuju se po tome gde drže redosled:</p>
          <table><thead><tr><th>rešenje</th><th>redosled je u</th><th>korišćenje košta</th><th>izbacivanje košta</th></tr></thead><tbody>
          <tr><td>jedan Vec</td><td>položaju u nizu</td><td>O(n): pretraga i pomeranje</td><td>O(n): <code>remove(0)</code></td></tr>
          <tr><td>BTreeMap</td><td>uređenim oznakama</td><td>O(log n): brisanje i upis</td><td>O(log n): <code>pop_first</code></td></tr>
          <tr><td>VecDeque</td><td>redu sa zastarelim zapisima</td><td>O(1): dopisivanje</td><td>O(1) u proseku</td></tr>
          <tr><td>lista u nizu</td><td>vezama među čvorovima</td><td>O(1): četiri veze</td><td>O(1)</td></tr></tbody></table>`],
        ["Zašto je lista klasičan odgovor", `
          <p>Lista je jedina od četiri koja vadi iz sredine bez ikakvog pomeranja ili pretraživanja, i to svaki put, a ne u proseku. Zato je ovo rešenje koje se očekuje na razgovoru za posao, i zato ga koriste i biblioteke. Indeksi u nizu umesto pokazivača su Rust način da se to uradi bez <code>Rc&lt;RefCell&gt;</code> i bez <code>unsafe</code>.</p>`],
        ["Kada je drugačije bolje", `
          <ul><li><b>Mali keš, desetak ključeva:</b> jedan <code>Vec</code>. Kratak kod, bez mape, i u merenju najbrži.</li>
          <li><b>Treba i istek po vremenu, ili „najstarijih k“:</b> oznake u <code>BTreeMap</code> daju uređen pregled svih ključeva, pa se lako proširi.</li>
          <li><b>Pravi program sa kešom:</b> gotov paket <code>lru</code> (nije meren ovde) radi baš ovo, sa listom i mapom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Lista sa <code>Rc&lt;RefCell&lt;Node&gt;&gt;</code> i <code>Weak</code>.</b> Ista ideja kao izabrano rešenje, samo sa pravim pokazivačima. Sporije zbog brojanja referenci i provera pozajmica, i duže; nije mereno ovde.</li>
          <li><b>Niz po ključu umesto mape.</b> Ključevi idu do 10<sup>4</sup>, pa bi <code>Vec&lt;u32&gt;</code> od 10.001 mesta mogao da zameni <code>HashMap</code> u izabranom rešenju. To je ista lista sa drugačijim imenikom, vezana za ovo ograničenje; nije mereno ovde.</li>
          <li><b>Mapa sa oznakama i traženje najmanje oznake pri izbacivanju.</b> Pogodak je O(1), ali izbacivanje prolazi kroz celu mapu, O(n); po složenosti isto kao jedan Vec, a duže.</li>
          <li><b>Približni LRU (CLOCK, nasumično izbacivanje).</b> Brži su i koriste se u operativnim sistemima i bazama, ali ne izbacuju uvek baš najdavniji ključ, pa ne prolaze ovaj zadatak.</li></ul>`],
      ],
    },
  });
})();
