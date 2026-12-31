// Entry API instead of double lookup: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SLOTS = 8, EX = (i) => 24 + i * 102, SX = (i) => 24 + i * 90;
  /** Izmišljeno mesto u mapi: zbir znakova, pa prvo slobodno. Svaka tablica ga zadrži do kraja. */
  const places = (events) => {
    const taken = new Map();
    for (const { plate } of events) {
      if (taken.has(plate)) continue;
      let at = [...plate].reduce((s, c) => s + c.charCodeAt(0), 0) % SLOTS;
      while ([...taken.values()].includes(at)) at = (at + 1) % SLOTS;
      taken.set(plate, at);
    }
    return taken;
  };
  /** Šta se desi pri svakom prolasku: ulaz, ili izlaz sa brojem sati. */
  const day = (events) => {
    const inside = new Map();
    return events.map(({ plate, hour }) => {
      if (!inside.has(plate)) { inside.set(plate, hour); return { plate, hour, enter: true }; }
      const since = inside.get(plate);
      inside.delete(plate);
      return { plate, hour, since, paid: hour - since };
    });
  };
  const receipt = (paid, inside) => `naplaćeno: ${paid.length ? paid.join(", ") : "ništa"}; unutra: ${inside.length ? [...inside].sort().join(", ") : "niko"}`;
  const result = (events) => {
    const steps = day(events), inside = new Set();
    for (const s of steps) if (s.enter) inside.add(s.plate); else inside.delete(s.plate);
    return receipt(steps.filter((s) => !s.enter).map((s) => `${s.plate} ${s.paid}`), [...inside]);
  };
  const gate = (events, at) => [label("le", 24, 24, "prolasci kroz rampu: tablica i sat"), ...events.map((e, i) => mark.cell(`e${i}`, EX(i), 34, 96, 34, `${e.plate} ${e.hour}h`, { size: 13, state: i === at ? "active" : i < at ? "seen" : "idle" }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna rampa, a dva različita posla", height: 330,
    lead: "Kamera na rampi garaže javlja tablicu i sat. Ne javlja da li vozilo ulazi ili izlazi. To zna samo spisak vozila koja su već unutra.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svaki prolazak redom: ako vozilo nije unutra, upiši ga sa satom ulaska. Ako jeste, izbriši ga i naplati razliku u satima. Spisak je mapa od tablice do sata ulaska.</p>`],
      ["Zašto odluka zavisi od mape", `
        <p>Red <code>BG12</code> izgleda isto oba puta. Zato svaki prolazak počinje pitanjem mapi: „imaš li ovaj ključ?“. A odmah posle odgovora sledi posao nad <b>istim</b> ključem: upis, ili čitanje i brisanje.</p>`],
      ["Šta se ovde broji", `
        <p>Traženje ključa nije besplatno: izračuna se heš cele tablice, ode se na to mesto u memoriji, i ključ se uporedi. Zato slika broji traženja. Jedno po prolasku je neizbežno. Sve preko toga je ponovljen posao.</p>
        <p>Drugi trošak se ne vidi u brojaču: svako ponovno traženje je i mesto gde ključ mora ponovo tačno da se napiše.</p>`],
    ],
    frames({ events }) {
      const f = [], inside = [], paid = [];
      f.push({ at: -1, inside: [], paid: [], say: `Garaža je prazna. Prolazaka će biti ${code(events.length)}, a rampa ne kaže u kom smeru.` });
      day(events).forEach((s, i) => {
        if (s.enter) inside.push(`${s.plate} od ${s.hour}h`); else { inside.splice(inside.findIndex((t) => t.startsWith(`${s.plate} `)), 1); paid.push(`${s.plate} ${s.paid}`); }
        f.push({ at: i, inside: [...inside], paid: [...paid], fresh: s.enter ? inside.length - 1 : -1, say: s.enter ? `${code(s.plate)} nije na spisku, dakle ovo je <b>ulazak</b>. Pamti se ${code(`${s.hour}h`)}.` : `${code(s.plate)} jeste na spisku od ${code(`${s.since}h`)}, dakle isti događaj je sada <b>izlazak</b>. Naplaćuje se: ${code(s.paid)}.` });
      });
      const last = f.at(-1);
      f.push({ ...last, at: events.length, fresh: -1, ask: "pitanje", say: `Svaki prolazak je pitao mapu za ključ, i odmah zatim nešto uradio na <b>istom mestu</b>.` });
      f.push({ ...last, at: events.length, fresh: -1, ask: "mera", answer: result(events), say: `Zato je dovoljno ${code(events.length)} traženja, po jedno za svaki prolazak. Pogledaj koliko ih stvarno bude.` });
      return f;
    },
    draw(f, { events }) {
      const m = [...gate(events, f.at), label("li", 24, 112, "u garaži")];
      if (!f.inside.length) m.push(mark.text("none", 24, 146, "niko", { size: 14 }));
      f.inside.forEach((t, i) => m.push(mark.cell(`i${t}`, 24 + (i % 5) * 144, 124 + Math.floor(i / 5) * 42, 136, 36, t, { size: 13, state: i === f.fresh ? "found" : "seen" })));
      m.push(label("lp", 24, 232, "naplaćeno (sati)"), mark.text("paid", 24, 256, f.paid.join(", ") || "ništa", { size: 15 }));
      if (f.ask) m.push(...box("q", { x: 330, y: 226, w: 400, h: 60 }, f.ask === "mera" ? `dovoljno traženja: ${events.length}` : "ključ → mesto → posao na tom mestu", { lines: [f.ask === "mera" ? "jedno po prolasku" : "pitanje i posao se tiču istog mesta"], size: 15, state: f.ask === "mera" ? "found" : "active" }));
      return m;
    },
  };

  // ---------- zajedničko za tri rešenja ----------
  /** Crta mapu, ključ, strelicu tekućeg traženja i brojače. */
  const board = (f, { events }) => {
    const m = gate(events, f.at), where = places(events);
    for (let i = 0; i < SLOTS; i++) {
      const plate = [...where].find(([, at]) => at === i)?.[0], hour = f.map[plate];
      m.push(mark.cell(`s${i}`, SX(i), 188, 84, 44, hour == null ? "" : `${plate} ${hour}`, { size: 13, sub: String(i), state: i === f.slot ? f.look ?? "active" : hour == null ? "ghost" : "seen" }));
    }
    m.push(label("lm", 24, 276, "mapa: tablica i sat ulaska (mesta su izmišljena)"));
    if (f.key) m.push(mark.cell("key", 320, 100, 120, 34, f.key, { size: 15, state: "active" }));
    if (f.call) m.push(mark.text("call", 456, 122, f.call, { size: 13, cls: "strong" }));
    if (f.seek) m.push(mark.link("go", 380, 137, SX(f.slot) + 42, 185, { arrow: true, state: f.look === "compare" ? "compare" : "active" }));
    if (f.know) m.push(mark.text("know", 300, 122, f.know, { size: 13, anchor: "end" }));
    m.push(mark.text("n", 24, 312, `traženja ključa: ${f.n}`, { size: 15, cls: "strong" }), mark.text("p", 260, 312, `naplaćeno: ${f.paid.join(", ") || "ništa"}`, { size: 14 }));
    return m;
  };
  /** Zajednički tok: `pass(s, put)` dodaje kadrove jednog prolaska. */
  const play = (events, first, hl, pass, end) => {
    const where = places(events), f = [], st = { map: {}, paid: [], n: 0 };
    const put = (o) => f.push({ map: { ...st.map }, paid: [...st.paid], n: st.n, ...o });
    put({ at: -1, hl, say: first });
    day(events).forEach((s, i) => pass(s, (o) => put({ at: i, key: s.plate, slot: where.get(s.plate), ...o }), st, day(events).slice(0, i).some((p) => p.enter === s.enter)));
    put({ at: events.length, hl, answer: result(events), say: end(st.n) });
    return f;
  };

  // ---------- 1. contains_key ----------
  const contains = {
    id: "contains", tab: "1. Prvo provera", name: "contains_key, pa posao", file: "with_contains", title: "Isto mesto se traži dva ili tri puta", height: 330,
    time: "O(1) po pozivu", space: "O(n)",
    lead: "Prvo se pita da li ključ postoji, pa se onda radi. Odgovor je samo „da“ ili „ne“, a mesto na kome je ključ nađen se zaboravi.",
    pro: "Čita se kao rečenica i radi tačno; ključ ne menja vlasnika", con: "Dva traženja pri ulasku i tri pri izlasku, i ključ se piše četiri puta umesto jednom",
    article: [
      ["Gde se posao ponavlja", `
        <p><code>contains_key</code> izračuna heš, nađe mesto i vrati <code>bool</code>. Mesto se pri tome izgubi, pa <code>insert</code>, <code>inside[plate]</code> i <code>remove</code> kreću iz početka. Test <code>lookups_per_pass</code> koristi heš koji broji pozive: 2 za ulazak i 3 za izlazak.</p>`],
      ["Gde se krije greška", `
        <p>Provera i posao su odvojeni redovi, a veza između njih postoji samo u glavi autora. <code>inside[plate]</code> ne pada samo zato što je gore proveren isti ključ. Ako neko u jednom redu počne da piše <code>plate.trim()</code>, a u drugom zaboravi, provera važi za jedan ključ, a čitanje za drugi, i program padne ili naplati pogrešno. Prevodilac to ne može da vidi.</p>`],
      ["Kada je contains_key prava metoda", `
        <p>Kad je odgovor „da“ ili „ne“ sve što treba: <code>if blocked.contains_key(user) { return; }</code>. Tek kad se posle njega isti ključ ponovo koristi, vredi se zaustaviti. Clippy ima pravilo <code>map_entry</code> za proveru iza koje sledi <code>insert</code>, ali se na njega ne treba osloniti: sa brojem kao ključem se javi, a za ovu funkciju, gde je ključ <code>&amp;str</code>, ćuti (probano sa verzijom 1.91).</p>`],
      ["Složenost", `
        <p>Sve tri mape rade u proseku O(1) po prolasku. Razlika je u stalnom broju ispred, a on se vidi u merenju na tabu Poređenje.</p>`],
    ],
    frames: ({ events }) => play(events, `Četiri poziva mape, raspoređena u dve grane. Brojač dole pokazuje svako traženje ključa.`, ["pub fn pass<"], (s, put, st, again) => {
      st.n++;
      put({ seek: true, call: "contains_key", look: s.enter ? "compare" : "active", hl: ["if !inside.contains_key(plate) {"], say: s.enter ? `${code("contains_key")} traži ${code(s.plate)} i dolazi do praznog mesta. Vraća ${code("false")}${again ? "." : ", i to je sve što ostaje od traženja."}` : `${code("contains_key")} nađe ${code(s.plate)}, ali vraća samo ${code("true")}. Sat koji stoji baš tu ne donosi.` });
      if (s.enter) {
        st.n++; st.map[s.plate] = s.hour;
        put({ seek: true, call: "insert", look: "found", know: "bilo: false", hl: ["inside.insert(plate, hour);"], say: `${code("insert")} računa isti heš i traži isto mesto, pa upiše ${code(s.hour)}.` });
        return;
      }
      st.n++;
      put({ seek: true, call: "inside[plate]", look: "found", know: "bilo: true", hl: ["let since = inside[plate];"], say: `Drugo traženje, sada zbog vrednosti: ušlo je u ${code(`${s.since}h`)}.` });
      st.n++; delete st.map[s.plate]; st.paid.push(`${s.plate} ${s.paid}`);
      put({ seek: true, call: "remove", know: `od: ${s.since}h`, hl: ["inside.remove(plate);"], say: `Treće, zbog brisanja. Naplaćuje se ${code(`${s.hour} - ${s.since} = ${s.paid}`)}.` });
    }, (n) => `Rezultat je tačan. Traženja je bilo ${code(n)}, a prolazaka ${code(events.length)}.`),
    draw: board,
  };

  // ---------- 2. remove ----------
  const remove = {
    id: "remove", tab: "2. Posao kao pitanje", name: "remove, pa insert", file: "with_remove", title: "Pokušaj odmah, a odgovor pročitaj iz rezultata", height: 330,
    time: "O(1) po pozivu", space: "O(n)",
    lead: "<code>remove</code> vraća <code>Option</code>: ako je ključ postojao, vrednost je već izvađena. Pitanje i posao su jedan poziv, bar u jednoj grani.",
    pro: "Izlazak je jedno traženje; ključ se samo pozajmljuje, pa nema kopije kad mapa čuva String", con: "Ulazak i dalje traži dvaput: jednom uzalud, jednom za upis",
    article: [
      ["Ideja", `
        <p>Skoro svaka metoda mape već kaže da li je ključ postojao. <code>remove</code>, <code>get</code> i <code>get_mut</code> vraćaju <code>Option</code>, a <code>insert</code> staru vrednost. Posebna provera pre njih je zato suvišna. Nestaje i indeks koji može da padne: <code>since</code> postoji samo ako je nešto nađeno.</p>`],
      ["Šta ostaje dvostruko", `
        <p>Kad ključa nema, <code>remove</code> je prošao isti put do praznog mesta, ali vraća samo <code>None</code>. <code>insert</code> taj put ponavlja. Za ulazak su to 2 traženja, za izlazak 1.</p>`],
      ["Kada je ovo bolje od entry", `
        <p>Kad mapa čuva <code>String</code>, a ključ stiže kao <code>&amp;str</code>, i kad je ključ skoro uvek već u mapi. Tada je <code>get_mut</code> jedno traženje bez ijedne kopije, a <code>entry</code> kopira ključ svaki put. Slika je u tabu Dublje, a brojke u Poređenju.</p>`],
      ["Zamka sa get_mut", `
        <p>Isti oblik sa <code>if let Some(x) = map.get_mut(key) { return x; }</code>, pa <code>map.insert(…)</code> ispod, prevodilac ne prima kad funkcija vraća pozajmicu iz mape: smatra je živom i u drugoj grani (E0499). Kod vrednosti koja se samo izmeni na licu mesta, ili izvadi kao ovde, tog problema nema. <code>entry</code> ga nema ni u jednom slučaju.</p>`],
    ],
    frames: ({ events }) => play(events, `Nema posebne provere. Prvi poziv odmah pokušava da izbriše, a iz njegovog odgovora se vidi šta je bilo.`, ["pub fn pass<"], (s, put, st, again) => {
      st.n++;
      if (!s.enter) {
        delete st.map[s.plate]; st.paid.push(`${s.plate} ${s.paid}`);
        put({ seek: true, call: `remove → Some(${s.since})`, hl: ["return Some(hour - since);", "if let Some(since) = inside.remove(plate) {"], say: `${code("remove")} nađe ${code(s.plate)}, izbriše ga i preda ${code(s.since)}. Jedno traženje za ceo izlazak, naplaćeno ${code(s.paid)}.` });
        return;
      }
      put({ seek: true, call: "remove → None", look: "compare", hl: ["if let Some(since) = inside.remove(plate) {"], say: again ? `${code(s.plate)} nije unutra: ${code("None")}.` : `${code("remove")} dolazi do praznog mesta i vraća ${code("None")}. Dakle, ovo je ulazak.` });
      st.n++; st.map[s.plate] = s.hour;
      put({ seek: true, call: "insert", look: "found", know: "bilo: None", hl: ["inside.insert(plate, hour);"], say: again ? `Drugo traženje, za upis: ${code(s.hour)}.` : `${code("insert")} ponovo traži to isto prazno mesto, pa upiše ${code(s.hour)}.` });
    }, (n) => `Isti rezultat uz ${code(n)} traženja. Višak je nastao samo pri ulascima.`),
    draw: board,
  };

  // ---------- 3. entry ----------
  const entry = {
    id: "entry", tab: "3. Entry", name: "match nad Entry", file: "with_entry", title: "Traženje vraća mesto, a ne odgovor", height: 330, best: true,
    time: "O(1) po pozivu", space: "O(n)",
    lead: "<code>entry</code> nađe mesto za ključ i preda ga: <code>Occupied</code> ako je puno, <code>Vacant</code> ako je prazno. Sve posle toga radi se na tom mestu, bez novog traženja.",
    pro: "Jedno traženje po prolasku; ključ se piše jednom, pa provera i posao ne mogu da se raziđu", con: "Traži ključ u vlasništvu, pa kod String ključa pravi kopiju i kad je ključ već u mapi",
    article: [
      ["Šta je Entry", `
        <p>Običan <code>enum</code> sa dve varijante. Obe drže mapu pozajmljenu za izmenu i znaju mesto. Razlikuju se po tome šta nude: <code>VacantEntry</code> ima <code>insert</code>, a nema <code>get</code> ni <code>remove</code>, jer nema šta da se pročita. <code>OccupiedEntry</code> ima <code>get</code>, <code>get_mut</code>, <code>insert</code> i <code>remove</code>. Pogrešan posao na pogrešnom mestu se ne prevodi.</p>`],
      ["Zašto baš match", `
        <p>Ovde dve grane rade različit posao, i jedna od njih <b>briše</b>. Za to kraće metode nisu dovoljne: <code>or_insert</code> i <code>and_modify</code> uvek na kraju ostave vrednost u mapi. Kad treba samo upisati ili izmeniti, one su kraće i bolje:</p>
        <pre><code>// koliko puta je vozilo došlo, i u koliko sati prvi put
visits
    .entry(plate)
    .and_modify(|(count, _)| *count += 1)
    .or_insert_with(|| (1, hour));</code></pre>
        <p>I to je jedno traženje po prolasku; proverava ga test <code>chain_modifies_or_inserts</code>.</p>`],
      ["Zašto ne može da se pogreši ključ", `
        <p>Ključ se u celoj funkciji pojavljuje jednom. Posle toga se radi sa promenljivom <code>place</code>, koja može da pokazuje samo na mesto koje je <code>entry</code> našao. Nema ni indeksa koji bi izazvao paniku.</p>`],
      ["Zamke", `
        <ul><li><b><code>or_insert(skupo())</code> računa uvek,</b> i kad je mesto puno, jer se argument računa pre poziva. <code>or_insert_with(|| skupo())</code> računa samo za prazno.</li>
        <li><b>Početna vrednost koja nije neutralna.</b> Za najraniji dolazak <code>or_insert(0)</code> pa <code>min</code> uvek daje 0. Tu treba <code>and_modify(…).or_insert(hour)</code>. Oba oblika su u testu <code>zero_is_wrong_start_for_min</code>.</li>
        <li><b>Čitanje koje upisuje.</b> <code>*map.entry(k).or_insert(0)</code> za nepoznat ključ ostavi nulu u mapi. Za samo čitanje je <code>get</code>.</li>
        <li><b>Mapa je zauzeta</b> dok mesto postoji. <code>inside.entry(k).or_insert(inside.len())</code> je greška E0502; dužinu izračunaj red ranije.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Occupied(place) =&gt; Some(hour - place.remove())</code>: <code>remove</code> uzima <code>place</code> u vlasništvo, isprazni ga i vrati vrednost. Posle toga mesta više nema, pa se ne može obrisati dvaput. Isto tako <code>place.insert(hour)</code> troši prazno mesto i vraća <code>&amp;mut</code> na upisanu vrednost.</p>
        <p>Tip se uvozi iz modula mape: <code>std::collections::hash_map::Entry</code>. <code>BTreeMap</code> ima svoj, <code>btree_map::Entry</code>, sa istim metodama.</p>`],
    ],
    frames: ({ events }) => play(events, `Jedan poziv ${code("entry")} i jedan ${code("match")}. Ključ se u funkciji koristi samo jednom.`, ["pub fn pass<"], (s, put, st, again) => {
      st.n++;
      const kind = s.enter ? "Vacant" : "Occupied";
      put({ seek: true, call: `entry → ${kind}`, hl: ["match inside.entry(plate) {"], say: s.enter ? `${code("entry")} traži ${code(s.plate)} i vraća <b>samo mesto</b>: ${code("Vacant")}, prazno.${again ? "" : " Strelica ostaje, jer se mesto ne zaboravlja."}` : `${code("entry")} nađe ${code(s.plate)} i vraća puno mesto, ${code("Occupied")}. Kroz njega se vidi i ${code(`${s.since}h`)}.` });
      if (s.enter) { st.map[s.plate] = s.hour; put({ seek: true, call: "place.insert", look: "found", hl: ["place.insert(hour);"], say: `${code("place.insert")} popuni to mesto sa ${code(s.hour)}. Brojač stoji: ništa se ne traži ponovo.` }); return; }
      delete st.map[s.plate]; st.paid.push(`${s.plate} ${s.paid}`);
      put({ seek: true, call: "place.remove", look: "found", hl: ["Entry::Occupied(place) => Some(hour - place.remove()),"], say: `${code("place.remove")} isprazni to mesto i vrati ${code(s.since)}. Naplaćeno je ${code(s.paid)}, opet bez novog traženja.` });
    }, (n) => `Traženja: ${code(n)}, tačno koliko i prolazaka. Manje ne može, jer svaki prolazak mora bar jednom da pita mapu.`),
    draw: board,
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj tablica", layouts: [["pogled", "ključ je &str"], ["vlasnistvo", "ključ je String, a stiže &str"]],
    benchNote: "Jedno merenje je 2n prolazaka, sa n različitih tablica slučajnim redom. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, običan heš iz biblioteke. U drugom rasporedu su iste tri ideje nad <code>HashMap&lt;String, u32&gt;</code>, iz modula <code>owned</code> u <code>lib.rs</code>. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: match nad Entry",
    verdict(bench, num) {
      const a = at(bench.pogled, 1000), b = at(bench.vlasnistvo, 1000), r = (x) => num(Math.round(x * 100) / 100), us = (x) => num(Math.round(x / 100) / 10);
      return `<p>Jedno traženje po prolasku, i ključ napisan jednom. Za hiljadu tablica to je ${us(a.with_entry)} µs, prema ${us(a.with_remove)} za <code>remove</code> pa <code>insert</code> i ${us(a.with_contains)} za <code>contains_key</code>. Provera unapred dakle traje <b>${r(a.with_contains / a.with_entry)} puta</b> duže.</p>
        <ul><li><b>Gde izabrano gubi:</b> kad mapa čuva <code>String</code>, a ključ je skoro uvek već unutra. Brojač dolazaka nad hiljadu poznatih tablica sa <code>entry(plate.to_string())</code> traje ${us(b.hits_entry)} µs, a sa <code>get_mut(plate)</code> ${us(b.hits_get_mut)}. Kopija ključa se tu pravi svaki put, i svaki put baca.</li>
        <li><b>Kad ima i ulazaka i izlazaka:</b> sa <code>String</code> ključem je odnos <code>remove</code> prema <code>entry</code> samo ${r(b.with_remove / b.with_entry)}, umesto ${r(a.with_remove / a.with_entry)} sa pogledom. Ušteđeno traženje se većim delom potroši na kopiju.</li>
        <li><b>Memorija</b> je ista: mapa u sva tri slučaja čuva isto.</li></ul>`;
    },
    article: [
      ["Koliko traženja", `
        <table><thead><tr><th></th><th>contains_key</th><th>remove, insert</th><th>entry</th></tr></thead><tbody>
        <tr><td>ulazak</td><td>2</td><td>2</td><td>1</td></tr>
        <tr><td>izlazak</td><td>3</td><td>1</td><td>1</td></tr>
        <tr><td>početni primer, 5 prolazaka</td><td>12</td><td>8</td><td>5</td></tr>
        <tr><td>kopija <code>String</code> ključa: ulazak, izlazak</td><td>1, 0</td><td>1, 0</td><td>1, 1</td></tr></tbody></table>
        <p>Prva tri reda proverava heš koji broji pozive, a poslednji brojač zauzimanja memorije. Oba su u testovima.</p>
        <p>Jedan izuzetak: na potpuno praznoj mapi <code>contains_key</code> odgovori i ne računajući heš (test <code>empty_map_answers_without_hash</code>). To nije obećano u dokumentaciji, pa slika broji pozive.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>contains_key</th><th>remove, insert</th><th>entry</th></tr></thead><tbody>
        <tr><td>tablica se prvo očisti od razmaka</td><td>na četiri mesta, ili nova promenljiva</td><td>na dva</td><td>na jednom</td></tr>
        <tr><td>drugi prolazak u istom satu se zanemaruje</td><td>još jedan uslov pre <code>remove</code></td><td>već je izbrisano, mora nazad</td><td><code>place.get()</code> pre <code>place.remove()</code></td></tr>
        <tr><td>mapa čuva <code>String</code></td><td><code>to_string()</code> samo pri upisu</td><td><code>to_string()</code> samo pri upisu</td><td><code>to_string()</code> uvek</td></tr>
        <tr><td>spisak uređen po tablici</td><td>isto nad <code>BTreeMap</code></td><td>isto</td><td>isto, <code>btree_map::Entry</code></td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Odnosi prate broj traženja, ali ne potpuno: ulazaka i izlazaka ima približno jednako, pa bi samo po traženjima bilo 2,5 prema 1,5 prema 1. Ostatak posla, upis, brisanje i grananje, isti je svima, pa razliku malo smanji.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>or_insert</code>, <code>or_default</code> i <code>and_modify</code> kao posebno rešenje.</b> Ista ideja kraćeg zapisa, ali ne ume da briše. Pregled je u tabu Dublje, a još primera na stranici pojma <a href="../../concepts/entry.html">entry</a>.</li>
        <li><b><code>insert</code> kao pitanje.</b> Vraća staru vrednost, pa bi ulazak bio jedno traženje. Ali pri izlasku pregazi sat, pa mora i <code>remove</code>.</li>
        <li><b>Mape iz paketa <code>hashbrown</code>.</b> Imaju <code>entry_ref</code>, koji prima pogled i pravi vlasnika tek ako je mesto prazno. Time nestaje mana izabranog, uz dodatni paket. Nije meren ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Dve vrste mesta, i šta svaka ume", height: 270,
    frames: () => [
      { on: "e", say: "<code>map.entry(key)</code> uzima ključ i pozajmljuje mapu za izmenu. Vraća <code>Entry</code>, <code>enum</code> sa dve varijante." },
      { on: "v", say: "<code>Vacant</code>: mesto je prazno, a ključ čeka u njemu. Jedino što ima smisla je <code>insert</code>." },
      { on: "o", say: "<code>Occupied</code>: vrednost je tu. Može da se pročita, izmeni, zameni ili izvadi." },
      { on: "x", say: "<code>place.remove()</code> nad praznim mestom se ne prevodi, jer <code>VacantEntry</code> tu metodu nema. Provera je postala deo tipa." },
    ],
    draw(f) {
      const E = { x: 24, y: 100, w: 190, h: 60 }, V = { x: 330, y: 24, w: 390, h: 76 }, O = { x: 330, y: 166, w: 390, h: 76 };
      return [
        ...box("e", E, "map.entry(key)", { lines: ["jedno traženje"], size: 15, state: f.on === "e" ? "active" : "seen" }),
        ...box("v", V, "Vacant(place)", { lines: ["insert(vrednost)", f.on === "x" ? "remove() ne postoji" : "key(), into_key()"], size: 15, small: 13, state: f.on === "v" ? "active" : f.on === "x" ? "compare" : "idle" }),
        ...box("o", O, "Occupied(place)", { lines: ["get(), get_mut(), into_mut()", "insert(vrednost), remove()"], size: 15, small: 13, state: f.on === "o" ? "active" : "idle" }),
        ...wire("wv", E, V, { state: f.on === "v" || f.on === "x" ? "active" : "idle" }), ...wire("wo", E, O, { state: f.on === "o" ? "active" : "idle" }),
      ];
    },
  };
  const COPY = [["BG12", true], ["BG12", false], ["BG12", false], ["BG12", false]];
  const copies = {
    label: "Ključ u vlasništvu: brojač dolazaka nad HashMap<String, u32>", height: 270,
    frames: () => [
      ...COPY.map(([k, fresh], i) => ({ i, k, fresh, say: fresh ? "Prvi dolazak. Oba načina prave <code>String</code>, jer ključ mora da ostane u mapi." : i === 1 ? "Drugi dolazak. <code>entry</code> traži <code>String</code> pre nego što zna da li treba, pa pravi kopiju. Ključ je već unutra i kopija se odmah baca." : `${i + 1}. dolazak: još jedna kopija za bacanje. <code>get_mut</code> traži pogledom i ne pravi ništa.` })),
      { i: 3, k: "BG12", end: true, say: "Četiri dolaska: četiri kopije prema jednoj. Kad su ključevi uglavnom već u mapi, <code>get_mut</code> pa <code>insert</code> je bolji izbor. Kad je ključ <code>&str</code> ili broj, razlike u kopijama nema." },
    ],
    draw(f) {
      const m = [label("l", 24, 26, "stiže &str"), mark.cell("k", 24, 36, 110, 36, f.k, { size: 15, state: f.end ? "seen" : "active" }), label("a", 200, 26, "entry(plate.to_string())"), label("b", 200, 152, "get_mut(plate), pa insert(plate.to_string(), 1)")];
      for (let i = 0; i <= f.i; i++) {
        m.push(mark.cell(`a${i}`, 200 + i * 130, 36, 120, 40, i ? "bačena" : "u mapi", { size: 13, state: i ? "compare" : "found", sub: "kopija" }));
        m.push(mark.cell(`b${i}`, 200 + i * 130, 162, 120, 40, i ? "bez kopije" : "u mapi", { size: 13, state: i ? "ghost" : "found", sub: i ? "" : "kopija" }));
      }
      m.push(mark.text("na", 24, 118, `kopija: ${f.i + 1}`, { size: 15, cls: "strong" }), mark.text("nb", 24, 188, "kopija: 1", { size: 15, cls: "strong" }));
      if (f.end) m.push(mark.text("end", 200, 254, "test copies_when_key_is_known: 100 prema 0", { size: 13 }));
      return m;
    },
  };
  const FORMS = [["or_insert(v)", "upiše v", "ništa, ali v je izračunat"], ["or_insert_with(f)", "pozove f, upiše", "ništa, f se ne zove"], ["and_modify(g)", "ništa", "pozove g nad vrednošću"], ["match", "bilo šta", "bilo šta, i remove"]];
  const forms = {
    label: "Koji oblik za koji posao", height: 260,
    frames: () => [
      { i: 0, say: "<code>or_insert(v)</code> je najkraći: brojač, <code>*map.entry(k).or_insert(0) += 1</code>. Vrednost <code>v</code> se izračuna i kad ne zatreba." },
      { i: 1, say: "<code>or_insert_with(f)</code> odlaže taj račun. Uzmi ga kad je početna vrednost skupa: spisak sa rezervacijom, čitanje fajla." },
      { i: 2, say: "<code>and_modify(g)</code> menja samo postojeće. Sa <code>or_insert</code> iza sebe razdvaja prvi put od svakog sledećeg." },
      { i: 3, say: "<code>match</code> je najduži, a jedini može da izbriše, da vrati različit rezultat ili da iz jedne grane izađe iz funkcije." },
    ],
    draw(f) {
      const m = [label("h0", 24, 26, "oblik"), label("h1", 250, 26, "prazno mesto"), label("h2", 470, 26, "puno mesto")];
      FORMS.slice(0, f.i + 1).forEach((row, i) => row.forEach((t, c) => m.push(mark.cell(`f${i}${c}`, [24, 250, 470][c], 40 + i * 52, [210, 205, 266][c], 42, t, { size: 14, state: i === f.i ? (c ? "found" : "active") : "seen" }))));
      return m;
    },
  };

  LC.start({
    title: "Entry API instead of double lookup", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Jedno traženje vrati mesto u mapi, pa se na njemu upiše, izmeni ili izbriše, umesto da se isti ključ traži dva ili tri puta.",
    input: {
      fields: [{ id: "events", label: "prolasci", size: 44 }],
      presets: [
        { label: "Dva izlaska", values: { events: "BG12 8, NS7 9, BG12 11, KG3 12, NS7 14" } },
        { label: "Isto vozilo triput", values: { events: "BG12 8, BG12 10, BG12 15" } },
        { label: "Samo ulasci", values: { events: "BG12 7, NS7 8, KG3 8, NI5 9" } },
        { label: "Svi izašli", values: { events: "NS7 6, KG3 7, KG3 9, NS7 16" } },
      ],
      parse({ events }) {
        const list = events.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([A-Z0-9]{1,5}) (\d{1,2})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši tablicu (do 5 velikih slova i cifara), razmak, pa sat.`);
          return { plate: hit[1], hour: Number(hit[2]) };
        });
        if (!list.length || list.length > 7) throw new Error("Za prikaz treba od 1 do 7 prolazaka.");
        if (list.some((e) => e.hour > 23)) throw new Error("Sat je od 0 do 23.");
        if (list.some((e, i) => i && e.hour < list[i - 1].hour)) throw new Error("Sati ne smeju da idu unazad.");
        return { events: list };
      },
      random(rnd) {
        let hour = Math.floor(rnd() * 6);
        return { events: Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => ({ plate: ["BG12", "NS7", "KG3", "NI555", "A"][Math.floor(rnd() * 5)], hour: (hour += Math.floor(rnd() * 3)) })) };
      },
      // Nezavisno od scena: neparan prolazak tablice je ulazak, paran izlazak.
      valid({ events }, answer) {
        const paid = events.flatMap((e, i) => { const before = events.slice(0, i).filter((x) => x.plate === e.plate); return before.length % 2 ? [`${e.plate} ${e.hour - before.at(-1).hour}`] : []; });
        const inside = [...new Set(events.map((e) => e.plate))].filter((p) => events.filter((e) => e.plate === p).length % 2).sort();
        return answer === `naplaćeno: ${paid.join(", ") || "ništa"}; unutra: ${inside.join(", ") || "niko"}`;
      },
    },
    scenes: [task, contains, remove, entry],
    compare,
    deep: {
      title: "Entry API instead of double lookup, dublje",
      figures: { "Struktura": roles, "Rešenje": copies, "Kako se primenjuje": forms },
      article: [
        ["Problem", `
          <p>„Ako ga ima, uradi jedno, a ako ga nema, drugo“ je najčešći posao sa mapom. Zapisan kao provera pa posao, isti ključ traži ispočetka u svakom redu. Uz to veza između provere i posla nije zapisana nigde, pa je izmena jednog od tih redova dovoljna da posao radi nad ključem koji niko nije proverio.</p>`],
        ["Rešenje", `
          <p>Neka traženje vrati ono što je našlo: samo mesto, zajedno sa podatkom da li je puno. Provera tada nije pitanje koje se postavlja pre posla, nego oblik vrednosti sa kojom se radi.</p>
          <p>Cena je u potpisu: <code>entry(self, key: K)</code> uzima <code>K</code>, a ne <code>&amp;K</code>, jer će ga možda upisati. Slika pokazuje šta to znači kad je <code>K</code> tip <code>String</code>.</p>`],
        ["Analogija", `
          <p>Garderoba u pozorištu. Možeš da pitaš „imate li moj kaput?“, dobiješ „da“, pa se čuvar vrati za pult, a ti zamoliš da ode ponovo i donese ga. Ili čuvar ode jednom, stane kod vešalice i odatle pita: „tu je, šta da radim?“.</p>`],
        ["Struktura", `
          <ul><li><b><code>entry(key)</code></b>: jedino traženje; pozajmljuje mapu za izmenu dok god mesto postoji.</li>
          <li><b><code>Vacant</code></b>: prazno mesto sa ključem spremnim za upis.</li>
          <li><b><code>Occupied</code></b>: puno mesto; <code>into_mut</code> daje pozajmicu koja živi koliko i pozajmica mape.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Posle provere ključa sledi upis, izmena ili brisanje istog ključa.</li>
          <li>Ključ je broj, <code>&amp;str</code> ili nešto drugo što je jeftino predati.</li>
          <li>Ključ je već u vlasništvu i svakako bi bio predat mapi.</li></ul>
          <p>Ne primenjuje se za samo čitanje (<code>get</code>), za brisanje bez uslova (<code>remove</code> već vraća <code>Option</code>), ni za upis koji uvek pregazi staro (<code>insert</code>).</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>contains_key</code>. Ako se isti ključ koristi i u redovima ispod, to je kandidat.</li>
          <li>Ako obe grane završavaju sa vrednošću u mapi, uzmi <code>or_insert</code>, <code>or_insert_with</code> ili <code>and_modify</code>.</li>
          <li>Ako jedna grana briše, vraća nešto drugo ili izlazi iz funkcije, uzmi <code>match</code>.</li>
          <li>Pogledaj tip ključa. Ako si zbog <code>entry</code> dopisao <code>to_string()</code> ili <code>clone()</code>, razmisli koliko često je ključ već unutra.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> po jedno traženje, umesto dva ili tri.</li>
          <li><b>Za:</b> u grani za prazno mesto ne postoji način da se pročita vrednost koje nema.</li>
          <li><b>Protiv:</b> ključ mora da se preda, pa <code>String</code> ključ znači kopiju i kad je suvišna.</li>
          <li><b>Protiv:</b> mapa je pozajmljena za izmenu dok mesto postoji, pa se u grani ne može pogledati drugi ključ.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../take_replace/index.html"><b>Take and replace instead of clone</b></a>: isto pitanje kod <code>Option</code>, kako izvaditi vrednost i ostaviti nešto na mestu.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: zašto kopija <code>String</code> ključa košta.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: ista misao na drugom mestu; provera treba da vrati nešto što je dokazuje.</li>
          <li><a href="../../data_structures/hash_map/index.html"><b>Hash map</b></a>: šta je jedno traženje iznutra.</li><li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: šta mapa očekuje od ključa.</li><li><a href="../borrowed_lookup/index.html"><b>Look up by &amp;str</b></a>: kad se mapa samo pita: <code>get(&amp;str)</code> bez novog ključa.</li><li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: isti oblik poziva, ali zbog drugih niti a ne zbog broja traženja.</li><li><a href="../local_then_merge/index.html"><b>Local results, then merge</b></a>: isti red kojim se broji služi i da se dve mape spoje.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.entry" target="_blank" rel="noopener">HashMap::entry</a>, <a href="https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html" target="_blank" rel="noopener">Entry</a> i <a href="https://doc.rust-lang.org/std/collections/hash_map/struct.OccupiedEntry.html" target="_blank" rel="noopener">OccupiedEntry</a>.</p>`],
      ],
    },
  });
})();
