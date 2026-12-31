// Slab with generations: mesta se koriste ponovo, a ključ uz mesto pamti i koji je po redu stanar. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC, { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;

  // ---------- operacije ----------
  const opText = (o) => `${{ put: "+", del: "-", get: "?" }[o.kind]}${o.name}`;
  const reply = (o, value) => `${opText(o)}: ${value ?? "nema"}`;
  const answer = (out) => out.join(", ");
  /** Tačni odgovori: svaki ključ vredi od upisa do prvog brisanja. */
  const expected = (ops) => {
    const live = new Set(), out = [];
    for (const o of ops) {
      if (o.kind === "put") { live.add(o.name); continue; }
      out.push(reply(o, live.has(o.name) ? o.name : null));
      if (o.kind === "del") live.delete(o.name);
    }
    return out;
  };
  /** Šta odgovara goli broj mesta, kad se poslednje ispražnjeno mesto prvo popunjava. */
  const byPlace = (ops) => {
    const at = {}, now = [], empty = [], out = [];
    for (const o of ops) {
      if (o.kind === "put") { at[o.name] = empty.length ? empty.pop() : now.length; now[at[o.name]] = o.name; continue; }
      const p = at[o.name], who = now[p];
      out.push(reply(o, who));
      if (o.kind === "del" && who != null) { now[p] = null; empty.push(p); }
    }
    return out;
  };

  // ---------- zajednički crtež: gore ključevi u programu, dole skladište ----------
  const H = 322, CW = 104, X0 = 16, KY = 74, SY = 176;
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, 380 - (ops.length * 56) / 2 + i * 56, 8, 50, 28, opText(o), { size: 13, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const drawStore = (f, { ops }) => {
    const m = [...opsRow(ops, f.op), label("kl", X0, KY - 10, "ključevi koje program pamti")], kb = (i) => ({ x: X0 + i * CW, y: KY, w: CW - 8, h: 50 }), sb = (i) => ({ x: X0 + i * CW, y: SY, w: CW - 8, h: 56 });
    f.keys.forEach((k, i) => m.push(...box(`k${k.name}`, kb(i), k.name, { lines: [k.text], small: 12, state: f.key === i ? "active" : k.dead ? "dim" : "idle" })));
    f.slots.forEach((s, i) => m.push(...box(`s${i}`, sb(i), s.title, { lines: [s.line], small: 12, state: f.at === i ? f.look : s.full ? "idle" : "ghost" })));
    if (!f.slots.length) m.push(label("none", X0, SY + 30, "skladište je prazno"));
    if (f.key != null && f.at != null) m.push(mark.link("w", kb(f.key).x + 48, KY + 52, sb(f.at).x + 48, SY - 3, { arrow: true, state: f.look === "compare" ? "compare" : "active" }));
    m.push(strong("info", X0, 262, f.info));
    m.push(label("out", X0, 304, f.out.length ? `odgovori: ${answer(f.out)}` : "odgovora još nema", { size: 12 }));
    return m;
  };

  // ---------- Zadatak ----------
  const GX = 104, GW = 52, rowY = (r) => 58 + r * 32;
  /** Ko je na kom mestu i od kada do kada, sa ponovnim korišćenjem mesta ili bez njega. */
  const stays = (ops, reuse) => {
    const list = [], live = {}, empty = []; let rows = 0;
    ops.forEach((o, i) => {
      if (o.kind === "put") { const row = reuse && empty.length ? empty.pop() : rows++; list.push((live[o.name] = { name: o.name, row, from: i, to: ops.length, open: true })); }
      else if (o.kind === "del" && live[o.name]?.open) { Object.assign(live[o.name], { to: i, open: false }); empty.push(live[o.name].row); }
    });
    return { list, rows };
  };
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Ključ koji nadživi svoj zapis", height: 334,
    lead: "Skladište pri upisu izda ključ, a program ga zapamti na više mesta. Zapis se posle obriše, ali zapamćeni ključevi ostaju. Šta oni tada znače?",
    article: [
      ["Šta se traži", `
        <p>Tri operacije: ${code("insert")} (znak <b>+</b>) primi zapis i vrati ključ, ${code("get")} (<b>?</b>) po ključu da zapis, a ${code("remove")} (<b>−</b>) ga po ključu izbaci. Ključ bira skladište, a ne program. To je razlika prema mapi, u koju se dolazi sa svojim ključem.</p>
        <p>Primer je server. Svaka veza je zapis, a njen ključ pamte tajmer, red poslova i spisak pretplata. Kad se veza zatvori, zapis nestaje odmah. Tajmer će se svojim ključem javiti tek za pola minuta.</p>
        <p>U polju za unos ${code("+boj")} upisuje zapis, a ${code("?boj")} i ${code("-boj")} koriste ključ koji je pri tom upisu dobijen, i kad zapisa više nema.</p>`],
      ["Dva zahteva koja se sudaraju", `
        <ul><li><b>Obrisan zapis ne sme da ima odgovor.</b> Ni pogrešan, ni tuđ. Tačno je samo „nema“.</li>
        <li><b>Mesta mora da ima koliko i zapisa odjednom</b>, a ne koliko ih je ikada bilo. Server koji mesecima radi primi milione veza, a u svakom trenutku ih ima stotinak.</li></ul>
        <p>Prvi zahtev se lako ispuni ako se mesto nikad ne koristi ponovo, a drugi ako se koristi. Zajedno traže nešto treće.</p>`],
      ["Ključno zapažanje", `
        <p>Na slici je svaki zapis traka: red je mesto, a dužina je vreme od upisa do brisanja. Kad se mesta koriste ponovo, u istom redu stoji više traka, jedna iza druge. Broj mesta pokazuje na <b>red</b>, a program je hteo određenu <b>traku</b>. Ključ zato mora da kaže i koja je to traka u redu.</p>`],
      ["Gde je ova priča počela", `
        <p>Stranica ${page("rust_patterns/arena_indices", "Arena indices")} čvorove grafa drži u jednom nizu, a veze su brojevi mesta. Tamo se čvorovi samo dodaju, pa broj ne može da zastari. Ovde se zapisi stalno brišu, i pitanje je kako se takvo skladište pravi iznutra, i šta košta.</p>`],
    ],
    frames({ ops }) {
      const f = [], one = stays(ops, false), two = stays(ops, true), puts = one.list.length, live = one.list.filter((s) => s.open).length;
      const asked = ops.findIndex((o, i) => o.kind !== "put" && one.list.find((s) => s.name === o.name).to < i), key = asked < 0 ? null : ops[asked].name;
      const mine = two.list.find((s) => s.name === key), other = key && two.list.find((s) => s !== mine && s.row === mine.row && s.from < asked && s.to >= asked);
      f.push({ kind: "bars", ...one, count: 0, note: "prvi pokušaj: svaki zapis dobija novo mesto", say: "Vreme teče sleva nadesno, po jedna kolona za svaku operaciju. Red je mesto u skladištu. Dok nema upisa, nema ni mesta." });
      f.push({ kind: "bars", ...one, count: puts, note: `mesta: ${one.rows}, a na kraju živih zapisa: ${live}`, say: `Svaki upis dobija novo mesto. Traka traje od upisa do brisanja, i u svakom redu je samo jedna. Broj mesta zato zauvek znači baš taj zapis. Mesta je ${one.rows}, a živih zapisa na kraju: ${live}.` });
      f.push({ kind: "cost", n: 1, say: "Na serveru sa 100 veza, posle milion zatvorenih i ponovo otvorenih, takvo skladište ima 1.000.100 mesta. Skoro sva su prazna, i ostaju prazna." });
      f.push({ kind: "cost", n: 2, say: "Ako se prazna mesta popunjavaju, dovoljno ih je 100, koliko god dugo server radio. Mesta dakle moraju da se koriste ponovo." });
      f.push({ kind: "bars", ...two, count: puts, note: `drugi pokušaj: prazna mesta se popunjavaju, mesta: ${two.rows}`, say: two.rows < one.rows ? `Isti zapisi, spakovani u ${places(two.rows)}. U nekom redu sada stoje dve trake, jedna iza druge: isto mesto, u različito vreme, imalo je dva stanara.` : "Isti zapisi, uz popunjavanje praznih mesta. Ovde nijedan upis nije došao posle brisanja, pa se slika nije promenila, ali bi već sledeći upis ušao u oslobođen red." });
      f.push({ kind: "bars", ...two, count: puts, at: asked < 0 ? null : asked, row: mine?.row, hit: other?.name, own: key, note: key ? `${opText(ops[asked])}: ključ za ${key}, a zapisa ${key} više nema` : "kad bi se neko sada javio starim ključem", say: key ? `Operacija ${opText(ops[asked])} dolazi sa ključem obrisanog zapisa. Ako je ključ samo broj mesta, on vodi u red ${mine.row}, a tamo je sada ${other ? `<b>${other.name}</b>. Red je dobar, a traka je pogrešna.` : "prazno. Ovog puta je sreća: sledeći upis bi ušao baš tu."}` : "U ovom unosu niko ne koristi ključ posle brisanja. U stvarnom programu to ne može da se obeća: ključ je broj, i prepisuje se slobodno." });
      f.push({ kind: "bars", ...two, count: puts, done: true, note: "ključ mora da izabere traku, a ne samo red", answer: answer(expected(ops)), say: `Tačni odgovori su: ${answer(expected(ops)) || "nijedno pitanje nije postavljeno"}. Traži se skladište koje popunjava prazna mesta, a ipak razlikuje trake u istom redu.` });
      return f;
    },
    draw(f, { ops }) {
      if (f.kind === "cost") return [strong("t", 24, 40, "100 živih zapisa, posle milion smena"), ...[["uvek novo mesto", 560, "1.000.100", "compare"], ["prazna mesta se popunjavaju", 6, "100", "found"]].slice(0, f.n).flatMap(([name, w, text, state], i) => [label(`n${i}`, 24, 92 + i * 96, name), mark.cell(`b${i}`, 24, 104 + i * 96, w, 36, "", { state }), strong(`v${i}`, 34 + w, 128 + i * 96, `${text} mesta`)])];
      const m = ops.map((o, i) => mark.cell(`op${i}`, GX + i * GW, 10, GW - 6, 28, opText(o), { size: 13, state: f.at === i ? "active" : "idle" }));
      for (let r = 0; r < f.rows; r++) m.push(label(`r${r}`, 24, rowY(r) + 18, `mesto ${r}`, { size: 13 }));
      f.list.slice(0, f.count).forEach((s) => m.push(mark.cell(`b${s.name}`, GX + s.from * GW, rowY(s.row), (s.to - s.from) * GW - 6, 26, s.name, { size: 14, state: f.done ? "found" : s.name === f.hit ? "compare" : s.name === f.own ? "active" : s.open ? "seen" : "idle" })));
      m.push(strong("note", 24, 318, f.note));
      return m;
    },
  };

  const base = (ops) => ({ keys: [], slots: [], out: [], f: [], ops });

  // ---------- 1. samo raste ----------
  const append = {
    id: "raste", tab: "1. Samo raste", name: "Vec, samo raste", file: "append", title: "Vec<Option<T>> u kome se mesto nikad ne koristi ponovo", height: H,
    time: "O(1)", space: "O(broj svih upisa)",
    lead: "Najprostije što je tačno: svaki zapis ide na kraj niza, a brisanje ostavi <code>None</code>. Broj mesta je ključ i nikad ne promeni značenje.",
    pro: "Ključ je običan broj, a svi odgovori su tačni bez ijedne dodatne provere", con: "Niz raste sa svakim upisom i nikad se ne smanjuje",
    article: [
      ["Ideja", `<p>${code("Vec<Option<T>>")}: mesto ili drži zapis ili je prazno. Pošto se novi zapis uvek dodaje na kraj, dva zapisa nikad nemaju isti broj, pa stari ključ nalazi samo ${code("None")}.</p>`],
      ["Zašto ne Vec::remove", `<p>${code("Vec::remove")} bi pomerio sve iza obrisanog mesta, i time promenio značenje svih većih ključeva. ${concept("take", "<code>Option::take</code>")} vrednost iznese, a na njenom mestu ostavi ${code("None")}, pa se niko ne pomera.</p>`],
      ["Kad je dovoljno", `<ul><li>Zapisi se brišu retko, ili ih ukupno nema mnogo: prevodilac, obrada jednog dokumenta, jedan zahtev.</li><li>Celo skladište nestaje na kraju posla. Tada prazna mesta i ne stignu da smetaju.</li></ul>`],
      ["Zamka", `<p>Memorija raste sporo i bez greške. U testovima, sa stotinak upisa, ne vidi se ništa; na serveru se vidi posle nekoliko nedelja. Koliko to brzo ide pokazuje tabela sa memorijom u <a href="#poredjenje">poređenju</a>.</p>`],
    ],
    frames({ ops }) {
      const b = base(ops), { keys, slots, out, f } = b;
      const snap = (o) => f.push({ keys: keys.map((k) => ({ ...k })), slots: slots.map((s) => ({ ...s })), out: [...out], info: `mesta: ${slots.length}, od toga praznih: ${slots.filter((s) => !s.full).length}`, ...o });
      snap({ op: -1, say: "Skladište je prazan niz. Ključ koji program dobije biće broj mesta u njemu.", hl: ["slots: Vec<Option<T>>,"] });
      ops.forEach((o, op) => {
        if (o.kind === "put") { keys.push({ name: o.name, text: `mesto ${slots.length}`, at: slots.length }); slots.push({ title: o.name, line: `mesto ${slots.length}`, full: true }); return snap({ op, key: keys.length - 1, at: slots.length - 1, look: "active", hl: ["self.slots.push(Some(value));", "self.slots.len() - 1"], say: `${o.name} ide na kraj niza, na mesto ${slots.length - 1}.${slots.some((s) => !s.full) ? " Prazno mesto ispred ostaje neiskorišćeno: da ga je dobio, stari ključ bi vodio do njega." : " Program pamti taj broj."}` }); }
        const key = keys.findIndex((k) => k.name === o.name), at = keys[key].at, s = slots[at];
        out.push(reply(o, s.full ? o.name : null));
        if (o.kind === "get") return snap({ op, key, at, look: s.full ? "found" : "active", hl: ["self.slots.get(key)?.as_ref()"], say: s.full ? `Mesto ${at} drži ${o.name}. Jedno čitanje iz niza, bez pretrage.` : `Mesto ${at} je prazno, i ostaće prazno. Odgovor „nema“ je tačan.` });
        if (!s.full) return snap({ op, key, at, look: "active", hl: ["self.slots.get_mut(key)?.take()"], say: `Mesto ${at} je već prazno. Drugo brisanje istim ključem ne menja ništa.` });
        slots[at] = { title: "prazno", line: `mesto ${at}`, full: false }; keys[key].dead = true;
        snap({ op, key, at, look: "active", hl: ["self.slots.get_mut(key)?.take()"], say: `Zapis ${o.name} je iznet, a mesto ${at} ostaje kao <code>None</code>. Ključ kod programa se nije promenio; niko mu nije javio da je zapis obrisan.` });
      });
      const empty = slots.filter((s) => !s.full).length;
      snap({ op: ops.length, answer: answer(out), hl: ["pub fn insert(&mut self, value: T) -> Key {"], say: `Svi odgovori su tačni. Cena su prazna mesta, ovde ${empty}: nijedno se više neće popuniti, a skladište posle svakog brisanja ima jedno više.` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 2. ponovo, goli broj ----------
  const reused = {
    id: "goli-broj", tab: "2. Goli broj", name: "Ponovo, goli broj", file: "reused", title: "Prazna mesta se popunjavaju, a ključ je i dalje samo broj", height: H,
    time: "O(1)", space: "O(n)",
    lead: "Uz niz stoji spisak praznih mesta. Memorija je rešena, ali isti broj sada u različito vreme znači različite zapise, i skladište to ne ume da primeti.",
    pro: "Mesta ima koliko i najviše zapisa odjednom; nijedna provera pri čitanju", con: "Stari ključ čita i briše tuđ zapis, bez greške i bez traga",
    article: [
      ["Ideja", `<p>Broj obrisanog mesta ode u ${code("free")}. Sledeći upis ga skine odatle, umesto da produži niz. Uzima se poslednje ispražnjeno, jer je za to dovoljan ${code("pop")}, a i memorija tog mesta je verovatno još u kešu.</p>`],
      ["Šta tačno pukne", `<p>${code("get")} odgovara na pitanje „ko je sada na ovom mestu“. Program je pitao „gde je moj zapis“. Dok se mesta ne koriste ponovo, to su ista pitanja. Posle prvog ponovnog upisa nisu, a potpis funkcije je ostao isti.</p>
        <p>Najgore je drugo brisanje istim ključem. Ono ne samo da ne javi grešku, nego ukloni <b>tuđ</b> zapis, pa njegov vlasnik, koji ništa nije pogrešio, odjednom dobija „nema“. Test ${code("page_example")} potvrđuje obe pojave.</p>`],
      ["Zašto kompajler ćuti", `<p>Ovo je u suštini čitanje posle oslobađanja, samo unutar jednog niza. Memorija je sve vreme ispravna, ključ je broj u granicama, a tip je pravi. Kompajler čuva memoriju, a ne značenje broja.</p>`],
      ["Kad je ipak u redu", `<p>Kad u programu postoji tačno jedno mesto koje pamti ključ, i ono ga pri brisanju i zaboravi. Paket <code>slab</code> radi ovako, i u dokumentaciji upozorava da se ključevi ponavljaju (nije meren ovde).</p>`],
      ["Zamka: greška se ne ponavlja", `<p>Da bi se videla, između brisanja i starog ključa mora da stigne nov upis. U testu sa jednim korisnikom to se ne desi. Pod opterećenjem se dešava, i to svaki put na drugom zapisu.</p>`],
    ],
    frames({ ops }) {
      const b = base(ops), { keys, slots, out, f } = b, free = [], truth = expected(ops);
      const snap = (o) => f.push({ keys: keys.map((k) => ({ ...k })), slots: slots.map((s) => ({ ...s })), out: [...out], info: `mesta: ${slots.length}, spisak praznih: ${free.join(", ") || "nema ih"}`, ...o });
      snap({ op: -1, say: "Uz niz mesta stoji i spisak praznih. Dok je on prazan, sve je isto kao u prethodnom rešenju.", hl: ["free: Vec<usize>,"] });
      ops.forEach((o, op) => {
        if (o.kind === "put") {
          const again = free.length > 0, at = again ? free.pop() : slots.length;
          slots[at] = { title: o.name, line: `mesto ${at}`, full: true }; keys.push({ name: o.name, text: `mesto ${at}`, at });
          const twin = keys.find((k) => k.at === at && k.name !== o.name);
          return snap({ op, key: keys.length - 1, at, look: "active", hl: again ? ["if let Some(at) = self.free.pop() {", "self.slots[at] = Some(value);"] : ["self.slots.push(Some(value));"], say: again ? `Mesto ${at} je na spisku praznih, pa ga dobija ${o.name}. Niz nije porastao. Ali gore sada i ${twin.name} i ${o.name} imaju isti ključ: <b>mesto ${at}</b>.` : `Praznih mesta nema, pa ${o.name} ide na kraj, na mesto ${at}.` });
        }
        const key = keys.findIndex((k) => k.name === o.name), at = keys[key].at, s = slots[at], who = s.full ? s.title : null;
        out.push(reply(o, who));
        const wrong = out.at(-1) !== truth[out.length - 1], look = wrong ? "compare" : who ? "found" : "active";
        if (o.kind === "get") return snap({ op, key, at, look, hl: ["self.slots.get(key)?.as_ref()"], say: wrong ? (who ? `Ključ za ${o.name} kaže mesto ${at}, a tamo je <b>${who}</b>. Broj je ispravan i mesto je zauzeto, pa skladište nema na šta da se požali. Program dobija tuđ zapis.` : `Zapis ${o.name} niko nije tražio da se obriše, a mesto ${at} je prazno: uklonilo ga je brisanje tuđim ključem.`) : who ? `Mesto ${at} drži ${who}, i odgovor je tačan. Za sada.` : `Mesto ${at} je prazno, pa je odgovor „nema“. Tačan je samo zato što ga još niko nije popunio.` });
        if (!who) return snap({ op, key, at, look, hl: ["let value = self.slots.get_mut(key)?.take()?;"], say: `Mesto ${at} je prazno, pa se ništa ne briše${wrong ? `, iako ${o.name} po redu operacija treba da postoji. Taj zapis je uklonjen ranije, tuđim ključem.` : ". Bez ove provere bi isto mesto dvaput otišlo na spisak praznih."}` });
        free.push(at); slots[at] = { title: "prazno", line: `mesto ${at}`, full: false }; keys[key].dead = true;
        snap({ op, key, at, look, hl: ["let value = self.slots.get_mut(key)?.take()?;", "self.free.push(key);"], say: wrong ? `Ključ za ${o.name} briše ono što je na mestu ${at}, a to je <b>${who}</b>. Program misli da je zatvorio svoj zapis, a uklonio je tuđ. Njegov vlasnik to još ne zna.` : `Zapis ${o.name} je iznet, a broj ${at} ide na spisak praznih. Ključ ${o.name} i dalje kaže „mesto ${at}“.` });
      });
      const bad = out.filter((t, i) => t !== truth[i]);
      snap({ op: ops.length, answer: answer(out), hl: ["pub fn get(&self, key: Key) -> Option<&T> {"], say: bad.length ? `Pogrešni odgovori: <b>${bad.join(", ")}</b>. Nijedna operacija nije javila grešku. Memorije je potrošeno koliko treba, ali se odgovorima ne može verovati.` : "Ovde su svi odgovori tačni, jer nijedan stari ključ nije upotrebljen posle novog upisa na isto mesto. To je osobina unosa, a ne skladišta." });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 3. HashMap ----------
  const map = {
    id: "mapa", tab: "3. HashMap", name: "HashMap i brojač", file: "map", title: "Ključ je redni broj upisa, a mapa zna gde je zapis", height: H,
    time: "O(1) prosečno", space: "O(n)",
    lead: "Svaki upis dobija sledeći broj, koji se nikad ne ponavlja. Broj više nije mesto, pa memorija i značenje ključa više ne zavise jedno od drugog.",
    pro: "Tačno i kratko, sve iz standardne biblioteke; obilazak posle velikog brisanja je brži nego u nizu sa rupama", con: "Svaka operacija računa heš i traži po tabeli; više memorije po zapisu",
    article: [
      ["Ideja", `<p>Ključ i mesto se razdvoje. Ključ je redni broj upisa, a ${concept("hashmap", "<code>HashMap</code>")} pamti gde je zapis. Kad se zapis obriše, njegov broj nestaje iz mape, i nijedan drugi upis ga neće dobiti.</p>`],
      ["Koliko brojeva ima", `<p>${code("u64")} ima oko 1,8 · 10<sup>19</sup> vrednosti. Sa milijardu upisa u sekundi trajao bi preko 500 godina, pa se ponavljanje ovde s pravom ne proverava.</p>`],
      ["Šta se plaća", `<p>Mesto se više ne čita iz ključa, nego se računa: heš, oznaka u tabeli, pa poređenje ključa. Kako tabela to radi, pokazuje ${page("data_structures/hash_map", "Hash map")}. Podrazumevani heš je uz to spor jer se brani od nameštenih ključeva, a ovde ključeve pravi sam program. Zato je u poređenju izmerena i mapa sa heš funkcijom od jednog množenja.</p>`],
      ["Kad je bolje baš ovo", `<ul><li>Ključ izlazi iz programa: u bazu, u adresu stranice, drugom računaru. Redni broj vredi i posle ponovnog pokretanja, ako se sačuva i brojač.</li><li>Broj zapisa jednom jako poraste, pa padne, a posle se često obilaze svi.</li><li>Brzina jedne operacije nije važna. Kod je kraći, a grešku nema gde da napraviš.</li></ul>`],
      ["Zamka", `<p>Redosled obilaska nije redosled upisa, i menja se od pokretanja do pokretanja. Ako treba po redu upisa, ${code("BTreeMap")} sa istim brojačem ga daje sam, jer ključevi rastu.</p>`],
    ],
    frames({ ops }) {
      const b = base(ops), { keys, out, f } = b, items = []; let next = 0;
      const snap = (o) => f.push({ keys: keys.map((k) => ({ ...k })), slots: items.map((s) => ({ title: s.name, line: `ključ ${s.key}`, full: true })), out: [...out], info: `zapisa u mapi: ${items.length}, sledeći broj: ${next}`, ...o });
      snap({ op: -1, say: "Mapa je prazna, a brojač je na nuli. On samo raste.", hl: ["next: Key,"] });
      ops.forEach((o, op) => {
        if (o.kind === "put") { const k = next++; keys.push({ name: o.name, text: `broj ${k}`, k }); items.push({ name: o.name, key: k }); return snap({ op, key: keys.length - 1, at: items.length - 1, look: "active", hl: ["self.next += 1;", "self.items.insert(key, value);"], say: `${o.name} dobija broj ${k}. ${k > items.length - 1 ? "Brojevi obrisanih zapisa se preskaču: broj je veći od broja zapisa u mapi." : "To je redni broj upisa, a ne mesto u memoriji."}` }); }
        const key = keys.findIndex((k) => k.name === o.name), k = keys[key].k, at = items.findIndex((s) => s.key === k), ok = at >= 0;
        out.push(reply(o, ok ? o.name : null));
        if (o.kind === "get") return snap({ op, key, at: ok ? at : undefined, look: "found", hl: ["self.items.get(&key)"], say: ok ? `Od broja ${k} se izračuna heš, pa se u tabeli nađe zapis čiji je ključ baš ${k}: ${o.name}.` : `Broja ${k} više nema u mapi, i nijedan kasniji upis ga nije dobio. Odgovor „nema“ je siguran.` });
        if (!ok) return snap({ op, key, hl: ["self.items.remove(&key)"], say: `Broja ${k} nema, pa drugo brisanje ne dira nikoga.` });
        items.splice(at, 1); keys[key].dead = true;
        snap({ op, key, hl: ["self.items.remove(&key)"], say: `Par sa brojem ${k} izlazi iz mape. Mesto u njoj će se iskoristiti ponovo, ali broj neće.` });
      });
      snap({ op: ops.length, answer: answer(out), hl: ["pub fn insert(&mut self, value: T) -> Key {"], say: `Svi odgovori su tačni, a mapa drži samo žive zapise: ${items.length}. Cena je što se za svaki ključ računa heš, iako je skladište samo izdalo taj ključ i moglo je u njega da upiše mesto.` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 4. slab ----------
  const SL = { reuse: "self.slots.get_mut(index as usize)", next: "self.head = next;", push: "self.slots.push(Slot {", check: "if slot.generation == key.generation => Some(v)", guard: "self.get(key)?;", empty: "let empty = State::Free(self.head);", gen: "slot.generation = next;", head: "self.head = key.index;" };
  const slab = {
    id: "slab", tab: "4. Slab", name: "Slab sa generacijama", file: "slab", title: "Mesto broji svoje stanare, a ključ pamti koji je njegov", height: H, best: true,
    time: "O(1)", space: "O(n)",
    lead: "Uz svako mesto stoji <b>generacija</b>, broj koliko je puta ispražnjeno. Ključ nosi i mesto i generaciju, pa se star ključ otkrije jednim poređenjem.",
    pro: "Tačno kao mapa, a skoro isti posao kao goli broj: jedno čitanje i jedno poređenje", con: "Prazna mesta se nikad ne vraćaju, pa je obilazak posle velikog brisanja spor; ključ vredi samo u svom skladištu",
    article: [
      ["Ideja", `<p>Vratimo se na sliku iz zadatka: red je mesto, a traka je jedan boravak na njemu. Generacija je redni broj trake u redu. Ključ ${code("(index, generation)")} zato imenuje tačno jednu traku, iako mesta ima malo.</p>`],
      ["Zašto je tačno", `<p>Važi jedno pravilo: <b>generacija mesta se poveća pri svakom brisanju i nikad se ne smanji</b>. Ključ izdat pre brisanja nosi manji broj, pa se posle njega više ne slaže ni sa čim. Dva boravka na istom mestu imaju različite generacije, a dva različita mesta različit ${code("index")}. Nijedan ključ se zato ne izda dvaput.</p>
        <p>Test ${code("only_the_plain_index_lies")} čuva sve ikad izdate ključeve, i kroz 20 puta po 4.000 operacija poredi svaki odgovor sa spiskom. Slab, mapa i niz koji samo raste nemaju nijednu grešku, a goli broj ih ima svaki put.</p>`],
      ["Lanac praznih mesta", `<p>Prazna mesta ne traže poseban spisak. Mesto koje nema zapis ima višak prostora, i u njega se upiše broj sledećeg praznog: ${code("State::Free(next)")}. Skladište pamti samo početak, ${code("head")}. To je ${concept("povezana-lista", "povezana lista")} čiji su čvorovi sama prazna mesta. I dodavanje i skidanje su na početku, pa su O(1).</p>`],
      ["Brisanje ne može dvaput", `<p>${code("remove")} prvo pozove ${code("get")}. Drugo brisanje istim ključem tu stane, jer je generacija već porasla. Bez provere bi se isto mesto dvaput našlo u lancu, i dva upisa bi ga dobila odjednom.</p>`],
      ["Kad se generacije potroše", `<p>${code("u32")} ima preko četiri milijarde vrednosti, a uzima se uvek poslednje ispražnjeno mesto. Ako se stalno briše i upisuje samo jedan zapis, sve smene idu na <b>isto</b> mesto. Test ${code("worn_out_place_is_retired")} ih potroši sve, i na ovom računaru je za to dovoljno oko dvadesetak sekundi. Zato ${code("checked_add")}: kad broj više ne može da raste, mesto se ne vraća u lanac. Slika je u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Key")} ima 8 bajtova, ${code("Copy")} je, i polja su mu privatna, pa ga izvan modula niko ne može izmisliti. ${code("Option<Key>")} ima 12, jer nijedna vrednost nije slobodna da znači „nema“; sa ${code("NonZeroU32")} za generaciju bi bilo 8.</li>
        <li>${code("enum State")} ne dozvoljava da se prazno mesto pročita kao zapis: do ${code("next")} i do ${code("value")} se dolazi samo kroz ${code("match")}.</li>
        <li>${concept("mem-replace", "<code>std::mem::replace</code>")} iznese zapis i odmah upiše vezu u lancu. Iz ${code("&mut")} se vrednost ne može samo odneti.</li></ul>`],
    ],
    frames({ ops }) {
      const b = base(ops), { keys, out, f } = b, S = []; let head = null, reusedOnce = false, stale = false;
      const chain = () => { const c = []; for (let i = head; i != null; i = S[i].next) c.push(i); return c; };
      const view = () => S.map((s, i) => (s.name ? { title: s.name, line: `${i}, gen ${s.gen}`, full: true } : { title: s.next == null ? "→ kraj" : `→ ${s.next}`, line: `${i}, gen ${s.gen}`, full: false }));
      const snap = (o) => f.push({ keys: keys.map((k) => ({ ...k })), slots: view(), out: [...out], info: `mesta: ${S.length}, lanac praznih: ${chain().join(" → ") || "prazan"}`, ...o });
      snap({ op: -1, say: "Skladište pamti niz mesta i početak lanca praznih, za sada praznog. U kutijama će pisati prvo broj mesta, pa njegova generacija.", hl: ["head: u32,"] });
      ops.forEach((o, op) => {
        if (o.kind === "put") {
          const again = head != null, at = again ? head : S.length;
          if (again) { head = S[at].next; S[at] = { name: o.name, gen: S[at].gen }; } else S.push({ name: o.name, gen: 0 });
          keys.push({ name: o.name, text: `${at}, gen ${S[at].gen}`, at, gen: S[at].gen });
          const twin = keys.findLast((k) => k.at === at && k.name !== o.name);
          snap({ op, key: keys.length - 1, at, look: "active", hl: again ? [SL.reuse, SL.next] : [SL.push], say: again ? (reusedOnce ? `${o.name} dobija mesto ${at}, sa generacijom ${S[at].gen}.` : `${o.name} dobija mesto ${at}, prvo u lancu, a lanac sada počinje od sledećeg. Isto mesto je imao zapis ${twin.name}, ali je generacija ${S[at].gen}, a ne ${twin.gen}. Ključevi se <b>razlikuju</b>.`) : `Praznih mesta nema, pa se dodaje novo. Ključ su dva broja: mesto ${at} i generacija 0${op ? "" : ", jer ga još niko nije napustio"}.` });
          reusedOnce ||= again; return;
        }
        const key = keys.findIndex((k) => k.name === o.name), { at, gen } = keys[key], s = S[at], ok = !!s.name && s.gen === gen;
        out.push(reply(o, ok ? o.name : null));
        if (o.kind === "get") {
          snap({ op, key, at, look: ok ? "found" : "compare", hl: [SL.check], say: ok ? `Generacija u ključu je ${gen}, i na mestu ${at} je ${gen}. To je isti boravak, pa se zapis daje.` : `Ključ kaže generacija ${gen}, a mesto ${at} je već na ${s.gen}. ${s.name ? `Tamo je sada zapis ${s.name}, i on se <b>ne daje</b>.` : "Zapis je otišao, a mesto čeka sledećeg."} Odgovor je „nema“.` });
          stale ||= !ok; return;
        }
        if (!ok) return snap({ op, key, at, look: "compare", hl: [SL.guard], say: `Ista provera i pri brisanju: ${gen} nije ${s.gen}, pa se staje pre ikakve izmene. ${s.name ? `Zapis ${s.name} ostaje netaknut.` : "Mesto se ne vraća u lanac po drugi put."}` });
        S[at] = { name: null, gen: gen + 1, next: head }; head = at; keys[key].dead = true;
        snap({ op, key, at, look: "active", hl: [SL.empty, SL.gen, SL.head], say: `Zapis ${o.name} je iznet. Mesto ${at} se nadovezuje na početak lanca, a generacija mu raste na ${gen + 1}. Tim jednim upisom su poništeni <b>svi</b> ključevi za ${o.name}, ma gde bili zapamćeni.` });
      });
      snap({ op: ops.length, answer: answer(out), hl: ["pub fn get(&self, key: Key) -> Option<&T> {"], say: `Svi odgovori su tačni, a mesta je ${S.length}, koliko i najviše zapisa odjednom.${stale ? " Star ključ je otkriven poređenjem dva broja, bez ikakvog spiska izdatih ključeva." : ""}` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "zapisa u skladištu odjednom",
    layouts: [["citanje", "čitanje važećim ključem"], ["smena", "obriši jedan, upiši jedan"], ["obilazak", "obilazak posle velikog brisanja"]],
    benchNote: "Vreme za <b>1.000 operacija</b>, a kod obilaska za 1.000 živih zapisa, kad ih je pre toga bilo osam puta više. Zapis ima 32 bajta, a ključevi se biraju nasumično. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: slab sa generacijama",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ns = (x) => `${r(x / 1000)} ns`;
      const K = 10000, M = 1000000, rd = at(bench.citanje, K), sw = at(bench.smena, K), mem = at(bench.memorija, M), walk = at(bench.obilazak, K);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const NAMES = [["append", "samo raste"], ["reused", "goli broj"], ["map", "HashMap"], ["quick", "HashMap, prost heš"], ["slab", "slab"]];
      const line = (name, row, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(row[k])}</td>`).join("")}</tr>`;
      const lost = bench.obilazak.filter((x) => x.map < x.slab * 0.9).map((x) => x.n);
      return `<p>Goli broj otpada, jer daje tuđe zapise. Niz koji samo raste je tačan, ali mu memorija raste sa svakim upisom. Ostaju mapa i slab: oba uvek odgovaraju tačno, a slab mesto zna iz samog ključa.</p>
        <table><thead><tr><th>po operaciji</th>${NAMES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${line(`čitanje, n = ${num(K)}`, rd, ns)}${line(`čitanje, n = ${num(M)}`, at(bench.citanje, M), ns)}${line(`smena, n = ${num(K)}`, sw, ns)}${line(`smena, n = ${num(M)}`, at(bench.smena, M), ns)}${line("bajtova po živom zapisu", mem, r)}</tbody></table>
        <p>Memorija je merena na ${num(M)} zapisa od po 32 bajta, posle deset puta toliko smena. Na ${num(K)} zapisa je slab pri čitanju ${versus(rd.slab, rd.map)} od mape sa podrazumevanim hešom, a pri smeni ${versus(sw.slab, sw.map)}. Sa prostim hešom razlika je manja: pri čitanju je ${versus(rd.slab, rd.quick)}.</p>
        <ul><li><b>Cena generacije:</b> prema golom broju je slab pri smeni ${versus(sw.slab, sw.reused)}, i troši ${r(mem.slab)} umesto ${r(mem.reused)} bajtova po zapisu.</li>
        <li><b>Gde izabrano gubi, obilazak posle velikog brisanja:</b> ${lost.length ? `mapa je brža za n = ${lost.map(num).join("; ")}` : "ovde ni na jednoj veličini nije sporiji od mape za više od 10 %"}. Na ${num(K)} živih zapisa slab troši ${ns(walk.slab)} po zapisu, a mapa ${ns(walk.map)}. Slab proverava svako mesto, a od osam je sedam praznih.</li>
        <li><b>Gde je prostije bolje:</b> ako se zapisi nikad ne brišu, dovoljni su običan ${code("Vec")} i broj. Ako operacija ima malo, uzmi mapu: kraća je i cela je iz standardne biblioteke.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Pri čitanju goli broj i slab rade skoro isto: iz ključa pročitaju mesto i odu pravo na njega. Slab uz to poredi generaciju, koja stoji uz sam zapis, pa za nju ne treba još jedno čitanje memorije. Mapa prvo računa heš, pa čita oznake, pa zapis.</p>
        <p>Kod smene je neobičan niz koji samo raste: radi najmanje, a ipak je skuplji od golog broja. Svaki upis ide na mesto koje još nije korišćeno, pa se stalno traži nova memorija i povremeno prepisuje ceo niz.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>podaci</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>zapisi se samo dodaju</td><td>${code("Vec")} i broj mesta, kao u ${page("rust_patterns/arena_indices", "Arena indices")}</td></tr>
        <tr><td>dodaju se i brišu, a ključeve pamti više delova programa</td><td>slab sa generacijama</td></tr>
        <tr><td>ključ dolazi spolja ili mora da preživi ponovno pokretanje</td><td>${code("HashMap")} ili baza</td></tr>
        <tr><td>ključ pamti samo jedno mesto, i zaboravi ga pri brisanju</td><td>goli broj je dovoljan</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo raste</th><th>goli broj</th><th>HashMap</th><th>slab</th></tr></thead><tbody>
        <tr><td>radi mesecima bez prekida</td><td>ne može, memorija raste</td><td>radi, uz tuđe zapise</td><td>radi</td><td>radi</td></tr>
        <tr><td>dva skladišta u istom programu</td><td colspan="2">brojevi se mešaju</td><td>brojevi se mešaju, osim uz zajednički brojač</td><td>ključevi se mešaju; daj svakom svoj tip ključa</td></tr>
        <tr><td>obiđi sve, često</td><td>i kroz sve obrisane</td><td>i kroz prazna mesta</td><td>kroz tabelu</td><td>kroz prazna mesta; vidi zbijen oblik u tabu „Dublje“</td></tr>
        <tr><td>dodatni podatak uz neke zapise</td><td colspan="2">drugi niz sa istim brojevima</td><td>druga mapa</td><td>drugi niz, koji uz podatak pamti i generaciju</td></tr>
        <tr><td>pošalji ključ kao jedan broj</td><td colspan="2">već jeste</td><td>već jeste</td><td>${code("(generation as u64) << 32 | index as u64")}</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka ovo nema. Paket <code>slotmap</code> je baš ova struktura. Prema njegovoj dokumentaciji, mesto zauzima 4 bajta više od zapisa (uz poravnanje), jer broj sledećeg praznog i zapis dele isti prostor, a parna i neparna verzija kažu da li je mesto prazno. Posle 2<sup>31</sup> smena na istom mestu verzija kreće iz početka. Paket <code>slab</code> je oblik sa golim brojem. Nijedan nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zbijen slab.</b> Zapisi stoje jedan do drugog, a mesta samo pokazuju na njih. Obilazak nema rupa, a čitanje ima korak više. Varijanta iste ideje; slika je u tabu „Dublje“.</li>
        <li><b>${code("Rc")} i ${code("Weak")}.</b> Slaba veza takođe otkriva da zapisa više nema, ali je svaki zapis posebno zauzet. Poređeno je u ${page("rust_patterns/arena_indices", "Arena indices")}.</li>
        <li><b>${code("BTreeMap")} sa brojačem.</b> Isto što i mapa, uz obilazak po redu upisa i O(log n) po operaciji. Nije mereno ovde.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const wear = {
    label: "generacija od samo dva bita: vrednosti 0, 1, 2 i 3", height: 270,
    frames: () => [
      { gen: 0, who: "ana", say: "Zamišljeno mesto čija generacija ima samo dva bita. Prvi stanar je ana, a neko je zapamtio njen ključ: mesto 0, generacija 0." },
      { gen: 3, who: "dara", say: "Posle tri brisanja mesto je na generaciji 3, najvećoj. Anin ključ se i dalje prepoznaje kao star, i u oba reda je sve u redu." },
      { gen: 0, who: "ema", wrap: true, say: "Dara odlazi. Gore se broj samo okrene na nulu, i mesto dobija ema. Dole se mesto <b>povlači</b>: ne vraća se u lanac, a ema dobija drugo mesto." },
      { gen: 0, who: "ema", wrap: true, ask: true, say: "Neko se javlja aninim ključem. Gore se 0 slaže sa 0, i odgovor je emin zapis: ista greška kao sa golim brojem, samo mnogo ređa. Dole mesto 0 više nikome ne odgovara." },
    ],
    draw(f) {
      const m = [];
      [["a", 46, "broj se okrene na nulu"], ["b", 168, "mesto se povlači"]].forEach(([k, y, title], row) => {
        const out = row === 1 && f.wrap;
        m.push(label(`${k}t`, 20, y - 14, title), ...box(`${k}k`, { x: 20, y, w: 150, h: 58 }, "ključ za anu", { lines: ["mesto 0, gen 0"], state: f.ask ? "active" : "idle" }));
        m.push(...box(`${k}s`, { x: 280, y, w: 160, h: 58 }, out ? "povučeno" : f.who, { lines: [`mesto 0, gen ${out ? 3 : f.gen}`], state: out ? "ghost" : f.ask ? "compare" : "idle" }));
        if (out) m.push(...box(`${k}n`, { x: 460, y, w: 130, h: 58 }, "ema", { lines: ["mesto 1, gen 0"], state: "idle" }));
        if (f.ask) m.push(...wire(`${k}w`, { x: 20, y, w: 150, h: 58 }, { x: 280, y, w: 160, h: 58 }, { state: "active" }), strong(`${k}r`, 612, y + 34, row ? "odgovor: nema" : "odgovor: ema"));
      });
      return m;
    },
  };
  const dense = {
    label: "obilazak: mesta sa rupama i zbijeni zapisi", height: 296,
    frames: () => [
      { s: 0, say: "Slab posle mnogo brisanja: osam mesta, a tri zapisa. Pošto obrisana mesta čekaju svoje sledeće stanare, niz se ne skraćuje." },
      { s: 1, say: "Obilazak mora da pogleda svih osam mesta da bi našao tri zapisa. Baš tu izabrano rešenje gubi u merenju." },
      { s: 2, say: "Zbijen oblik: u mestima su samo brojevi, a zapisi stoje u drugom nizu, jedan do drugog. Ključ i dalje kaže mesto i generaciju, pa se spolja ništa ne vidi." },
      { s: 3, say: "Obilazak sada čita samo tri zapisa. Zauzvrat svako čitanje po ključu ide kroz dva niza umesto kroz jedan." },
      { s: 4, say: "Kad se obriše b, na njegovo mesto dolazi poslednji zapis, c, kao kod <code>swap_remove</code>. Zato uz zapis mora da stoji i broj njegovog mesta: da bi se tamo ispravila veza." },
    ],
    draw(f) {
      const full = { 1: "a", 4: "b", 6: "c" }, m = [label("t1", 20, 26, "mesta"), label("t2", 20, 196, f.s >= 2 ? "zapisi, zbijeno" : "zapisi su u samim mestima")];
      const list = f.s === 4 ? ["a", "c"] : ["a", "b", "c"], X = (i) => 20 + i * 90;
      for (let i = 0; i < 8; i++) { const v = f.s === 4 && i === 4 ? null : full[i]; m.push(mark.cell(`s${i}`, X(i), 38, 82, 44, v ? (f.s < 2 ? v : `→ ${list.indexOf(v)}`) : "", { size: 16, sub: String(i), state: f.s === 1 ? (v ? "found" : "compare") : f.s === 4 && (i === 4 || i === 6) ? "active" : v ? "idle" : "ghost" })); }
      if (f.s >= 2) list.forEach((v, k) => { const i = Number(Object.keys(full).find((q) => full[q] === v)); m.push(mark.cell(`d${v}`, X(k), 210, 82, 44, v, { size: 16, sub: `mesto ${i}`, state: f.s === 3 ? "found" : f.s === 4 && v === "c" ? "active" : "idle" })); });
      if (f.s === 1 || f.s === 3) m.push(strong("n", 480, 236, f.s === 1 ? "pogledano: 8, zapisa: 3" : "pogledano: 3, zapisa: 3"));
      return m;
    },
  };
  const deep = {
    title: "Slab iznutra: šta sve mora da važi za jedan ključ",
    figures: { "Kad se generacije potroše": wear, "Obilazak bez rupa": dense },
    article: [
      ["Čemu služi", `<p>Svuda gde zapis živi kraće od onih koji ga pominju. Veze i tajmeri na serveru, predmeti u igri, prozori i njihovi rukovaoci, poslovi u redu. Zajedničko im je da se brisanje ne može javiti svima koji pamte ključ, pa se umesto toga ključ proverava pri svakoj upotrebi.</p>`],
      ["Analogija", `<p>Hotelska kartica. Na njoj ne piše samo soba 214, nego i za koji je boravak napravljena. Kad gost ode, brava dobija novu oznaku, i stara kartica više ne otvara vrata. Niko ne juri gosta da vrati karticu. Hotel ima onoliko soba koliko i gostiju odjednom, a ne koliko ih je ikad bilo.</p>`],
      ["Kad se generacije potroše", `<p>Generacija je broj konačne veličine, pa obećanje „nijedan ključ se ne izda dvaput“ traži odluku šta biva na kraju. Dve su mogućnosti: broj se okrene na nulu, i greška postane veoma retka, ili se mesto povuče i greške nema. Povlačenje košta jedno mesto na svake četiri milijarde smena, a u kodu samo ${code("checked_add")} umesto ${code("+= 1")}.</p>
        <p>Običan ${code("+= 1")} je treća, najgora mogućnost: u razvojnoj verziji program bi pao, a u konačnoj bi se broj tiho okrenuo.</p>`],
      ["Obilazak bez rupa", `<p>Slab se nikad ne smanjuje. Prazno mesto na kraju niza ne sme samo da se odseče: sa njim bi nestala i njegova generacija, pa bi mesto, kad se ponovo doda, krenulo od nule i stari ključevi bi opet važili. Ko često obilazi sve, uzima zbijen oblik sa slike. U paketu <code>slotmap</code> to je ${code("DenseSlotMap")}.</p>`],
      ["Šta generacija ne čuva", `<p>Ključ ne pamti iz kog je skladišta. Test ${code("foreign_key_is_accepted")} uzme ključ iz jednog slaba, i u drugom uredno dobije tuđ zapis, jer se i mesto i generacija slučajno slažu. To se rešava tipom, a ne brojem: skladište veza izdaje ${code("ConnKey")}, a skladište tajmera ${code("TimerKey")}, kao u ${page("rust_patterns/newtype", "Newtype instead of primitive")}. Kompajler tada ne da da se zamene.</p>`],
      ["Kako se implementira", `<ol><li>Napravi ${code("Key")} sa privatnim poljima, ${code("Copy")}, sa ${code("Eq")} i ${code("Hash")}, da može i sam da bude ključ u mapi.</li><li>Svako mesto drži generaciju i ${code("enum")}: zapis ili broj sledećeg praznog.</li><li>Neka i ${code("get")} i ${code("remove")} prolaze kroz istu proveru. Provera koja postoji samo u jednoj je ona koja nedostaje.</li><li>Generaciju povećaj pri <b>brisanju</b>. Da raste pri upisu, stari ključ bi se na praznom mestu još slagao, pa bi zavisio samo od provere da li je mesto prazno.</li><li>Odluči šta biva kad se generacija potroši, i napiši test za to.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> brisanje jednim upisom poništi sve zapamćene ključeve, bez obaveštavanja.</li><li><b>Za:</b> drugo brisanje istim ključem je bezopasno.</li><li><b>Za:</b> zapisi se ne pomeraju po mestima, pa ključ važi dokle i zapis.</li><li><b>Protiv:</b> memorija ostaje na najvećem broju zapisa koji je ikad bio.</li><li><b>Protiv:</b> „nema“ ne kaže zašto: obrisan zapis i tuđ ključ daju isti odgovor.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("rust_patterns/arena_indices", "Arena indices instead of Rc&lt;RefCell&gt;")}</b>: zašto uopšte brojevi umesto referenci. Ova stranica je njen nastavak, za podatke koji se brišu.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: šta mapa radi ispod istog posla, i zašto i ona ima muke sa obrisanim mestima.</li><li><b>${page("data_structures/lru_cache", "LRU cache")}</b>: i tamo su zapisi u nizu, a veze među njima brojevi mesta.</li><li>Pojmovi: ${concept("vec", "Vec")}, ${concept("weak", "Weak")}, ${concept("mem-replace", "mem::replace")}.</li><li><a href="../../memory/allocator/index.html"><b>What the allocator does</b></a>: ista zamka, sa bajtovima različite dužine.</li><li><a href="../../memory/use_after_free/index.html"><b>Use after free</b></a>: ista zabuna oko vlasnika, sa adresama umesto ključeva.</li><li><a href="../../memory/compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: isti broj izmene, ali uz vrh spiska slobodnih mesta, za više niti.</li></ul>`],
    ],
  };

  const NAMES = ["ana", "boj", "ceca", "dara", "ema", "fil", "goga"];
  LC.start({
    title: "Slab with generations", group: "Arenas", home: "data_structures/index.html", strict: true,
    summary: "Skladište koje samo izdaje ključeve: mesta se koriste ponovo, a stari ključ se prepozna po rednom broju korišćenja.",
    input: {
      fields: [{ id: "ops", label: "redom: +upiši, ?čitaj, -obriši", size: 62 }],
      presets: [
        { label: "Stari ključ čita, pa briše tuđe", values: { ops: "+ana +boj +ceca ?boj -boj +dara ?boj -boj ?dara" } },
        { label: "Dva prazna mesta u lancu", values: { ops: "+ana +boj +ceca -ana -ceca +dara +ema ?ana ?ceca ?ema" } },
        { label: "Samo jedno mesto, tri stanara", values: { ops: "+ana -ana +boj -boj +ceca ?ana ?boj ?ceca" } },
        { label: "Drugo brisanje pre novog upisa", values: { ops: "+ana +boj -boj -boj +ceca +dara ?ceca ?dara" } },
        { label: "Bez brisanja: broj je dovoljan", values: { ops: "+ana +boj +ceca ?ana ?ceca ?boj" } },
      ],
      parse(v) {
        const kinds = { "+": "put", "?": "get", "-": "del", "−": "del" }, seen = new Set();
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((t) => {
          const kind = kinds[t[0]], name = t.slice(1);
          if (!kind || !/^[a-zčćžšđ]{1,4}$/.test(name)) throw new Error(`„${t}“: treba +, ? ili - i ime od 1 do 4 mala slova.`);
          if (kind === "put" && seen.has(name)) throw new Error(`„${name}“ je već upisan; svaki upis neka ima svoje ime, da bi se znalo čiji je ključ.`);
          if (kind !== "put" && !seen.has(name)) throw new Error(`„${t}“: ključ za „${name}“ još nije izdat.`);
          if (kind === "put") seen.add(name);
          return { kind, name };
        });
        if (ops.length < 2 || ops.length > 12) throw new Error("Za prikaz treba od 2 do 12 operacija.");
        if (seen.size > 7) throw new Error("Za prikaz najviše 7 upisa.");
        if (ops.length - seen.size > 8) throw new Error("Za prikaz najviše 8 čitanja i brisanja.");
        return { ops };
      },
      random(rnd) {
        const ops = [], known = [], below = (n) => Math.floor(rnd() * n);
        for (let k = 2 + below(11); k > 0; k--) {
          const rest = ops.length - known.length;
          if (!known.length || rest >= 8 || (known.length < 7 && rnd() < 0.45)) { if (known.length === 7) break; known.push(NAMES[known.length]); ops.push({ kind: "put", name: known.at(-1) }); }
          else ops.push({ kind: rnd() < 0.5 ? "get" : "del", name: known[below(known.length)] });
        }
        return { ops };
      },
      /** Goli broj sme da pogreši, ali tačno onako kako sledi iz mesta; ostali moraju da budu tačni. */
      valid({ ops }, ans, scene) { return ans === answer((scene.id === "goli-broj" ? byPlace : expected)(ops)); },
    },
    scenes: [task, append, reused, map, slab], compare, deep,
  });
})();
