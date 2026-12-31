// HashMap in memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const START = "pub fn run(words: &[&str]) -> ", NEW = "HashMap::new();", FILL = "map.insert(w.to_string(), w.len());", EXTRA = "nov";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say, heap = []) => ({ stack: [run()], heap, count: [0, 0], hl: [START], say });

  // ---------- tabela ----------
  // Prava biblioteka heš meša sa slučajnim semenom, pa mesta nisu ista ni u dva pokretanja. Ovde je heš izmišljen i stalan,
  // a pravila su prava: donji bitovi biraju mesto, sedam gornjih ide u kontrolni bajt, prazno je FF.
  const hash = (t) => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  /** Raspored ključeva u tabeli sa `n` mesta; `from` su mesta manje tabele, čijim redom se ključevi sele. */
  const place = (keys, n) => {
    const slots = Array(n).fill(null);
    for (const k of keys) { let i = hash(k) & (n - 1); while (slots[i]) i = (i + 1) % n; slots[i] = k; }
    return slots;
  };
  const small = (keys) => place(keys, 4), big = (keys, more = []) => place([...small(keys).filter(Boolean), ...more], 8);
  const bytesOf = (n) => n * 32 + n + 16;
  /** Blok tabele. `text` je red ispod mesta: kontrolni bajtovi ili parovi. `lit` su ključevi koji se ističu. */
  const table = (slots, ids, { lit = [], text, ...o } = {}) => ({
    id: `t${slots.length}`, title: `tabela: mesta ${slots.length}, bajtova ${bytesOf(slots.length)}`, cells: slots.map((k) => k ?? "·"), cap: slots.length,
    on: Object.fromEntries(slots.map((k, i) => [i, !k ? "ghost" : lit.includes(k) ? "active" : "seen"])), to: slots.filter(Boolean).map((k) => ids[k]), text, ...o,
  });
  const control = (slots) => `kontrolni: ${slots.map((k) => (k ? hex(hash(k) >>> 25) : "FF")).join(" ")}`;
  const pairs = (slots, val) => slots.filter(Boolean).map((k) => `${k}: ${val[k] ?? k.length}`).join(", ");
  const idsOf = (a) => Object.fromEntries([...a.map((k, i) => [k, `s${i}`]), [EXTRA, "sn"]]);
  const letters = (id, t, o = {}) => ({ id, title: "slova ključa", text: `„${t}“`, ...o });
  const all = (a, o) => a.map((k, i) => letters(`s${i}`, k, o));
  const oldTable = (o) => ({ id: "t4", title: "tabela: mesta 4", freed: true, ...o });
  const map = (len, cap, o = {}) => v("map", `ptr, len ${len}, cap ${cap}`, { to: `t${cap === 3 ? 4 : 8}`, size: 48, ...o });

  // ---------- 1 ----------
  const building = {
    id: "delovi", tab: "1. Delovi mape", name: "Mapa od prvog ključa", file: "building", number: true, title: "48 bajtova na stack-u, jedna tabela, i slova posebno", ...pic(400),
    lead: "Mapa ima tri sprata. Na stack-u je zapis stalne veličine, na heap-u jedna tabela sa svim parovima, a kad je ključ <code>String</code>, njegova slova su još jedan skok dalje.",
    pro: "Svi parovi su u jednom bloku, bez posebnog traženja memorije za svaki par", con: "Ključ tipa <code>String</code> ipak traži mesto za svoja slova",
    article: [
      ["Šta je u tih 48 bajtova", `<p>Šest puta po 8 bajtova:</p><ul>
        <li><code>ctrl</code>: adresa tabele, i to mesta u njoj na kome počinju kontrolni bajtovi.</li>
        <li><code>bucket_mask</code>: broj mesta umanjen za jedan. Broj mesta je stepen dvojke, pa se mesto dobija kao <code>heš &amp; bucket_mask</code>.</li>
        <li><code>growth_left</code>: koliko još ključeva staje pre rasta.</li>
        <li><code>items</code>: koliko ih ima. To vraća <code>len()</code>, a <code>capacity()</code> je zbir poslednja dva.</li>
        <li><code>hash_builder</code>: dva broja od kojih heš polazi, takozvano seme. Svaka mapa napravljena sa <code>new</code> ima svoje, pa se redosled obilaska ne ponavlja od pokretanja do pokretanja.</li></ul>
        <p>Ni tip ključa ni tip vrednosti ne menjaju ovu veličinu; test <code>the_map_itself_is_48_bytes</code> proverava i mapu sa vrednostima od 800 bajtova.</p>`],
      ["Šta je u tabeli", `<p>Jedan blok, a u njemu dve vrste podataka: parovi i <b>kontrolni bajtovi</b>, po jedan za svako mesto. <code>FF</code> znači prazno. Kod zauzetog mesta u bajtu je sedam bitova heša, pa se većina pogrešnih mesta odbaci a da se par i ne pročita. Kako teče samo traženje, nacrtano je na stranici <a href="../../data_structures/hash_map/index.html">Hash map</a>.</p>
        <p>Par <code>(String, usize)</code> ima 32 bajta: 24 za <code>String</code> i 8 za broj. Za četiri mesta to je 4 × 32 = 128, pa 4 kontrolna bajta i još 16 iza njih, da bi biblioteka smela uvek da pročita 16 bajtova odjednom. Ukupno 148, koliko u testu <code>sizes_of_the_table</code> tabela zaista i zatraži.</p>`],
      ["Prazna mapa", `<p>Dokumentacija obećava da <code>HashMap::new()</code> ne traži memoriju dok se nešto ne upiše. Pokazivač ipak ne može da bude prazan, pa vodi do 16 bajtova <code>FF</code> koji su deo samog programa. Traženje u praznoj mapi zato ne mora da bude poseban slučaj: pročita ih i vidi da nema ničega. Test: <code>an_empty_map_points_to_static_bytes</code>.</p>`],
      ["Odakle ovo znamo, i dokle važi", `<p>Raspored je <b>unutrašnja stvar biblioteke</b>. Standardna mapa je omotač oko paketa <code>hashbrown</code>, ovde verzije 0.15.5 uz Rust 1.91.1. Nazivi polja su iz njegovog izvora (<code>RawTableInner</code>), a veličine i sadržaj proveravaju testovi. Sledeća verzija sme sve da promeni, pa program ne sme na to da se oslanja. Oslanjaj se samo na ono što piše u dokumentaciji.</p>`],
      ["Šta slika pojednostavljuje", `<ul><li>Polja mape su nacrtana kao posebne promenljive (<code>map.ctrl</code>, <code>map.items</code>...). To je jedna vrednost od 48 bajtova, a redosled polja u njoj, pa ni adrese u izgledu „Adrese“, nisu stvarni.</li>
          <li>Mesta su poređana po broju, a kontrolni bajtovi ispod njih. U memoriji su parovi <i>ispred</i> kontrolnih bajtova, i to unazad: par sa mesta 0 je poslednji, odmah uz njih.</li>
        <li>Koje mesto dobije koji ključ, i koji mu je bajt, ovde računa jednostavna stalna funkcija. U stvarnoj mapi se to menja pri svakom pokretanju, zbog semena.</li>
        <li>U prikazu „Adrese“ pokazivač vodi na početak bloka.</li></ul>`],
      ["Kad su ključevi pogledi", `<p><code>HashMap&lt;&amp;str, usize&gt;</code> u tabeli drži samo adresu i dužinu, pa par ima 24 bajta, a slova se ne prepisuju. Za tri ključa je traženje jedno, umesto četiri (test <code>borrowed_keys_need_only_the_table</code>). Cena je što takva mapa ne sme da nadživi tekst na koji gleda.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, ids = idsOf(a), none = { id: "e", static: true, title: "prazna tabela, deo programa", text: "16 × FF" };
      // Polja mape kao posebne promenljive, kao kod delimičnog premeštanja.
      const head = (len, to, on = [], extra = []) => run(...[["ctrl", "adresa", { to }], ["bucket_mask", to === "e" ? 0 : 3], ["growth_left", to === "e" ? 0 : 3 - len], ["items", len], ["hash_builder", "k0, k1"]].map(([k, x, o]) => v(`map.${k}`, x, { ...o, ...(on.includes(k) ? ON : {}) })), ...extra);
      const tab = (k, o) => { const s = small(a.slice(0, k)); return table(s, ids, { text: control(s), ...o }); };
      const f = [begin("Prazan okvir. Reči su stigle spolja, kao pogledi. Mape još nema, ali u samom programu već postoji 16 bajtova koji će joj odmah zatrebati.", [none]),
        { stack: [head(0, "e", ["ctrl", "bucket_mask", "growth_left", "items", "hash_builder"])], heap: [none], count: [0, 0], hl: [NEW], say: `Mapa je na stack-u cela: šest puta po 8 bajtova, ukupno 48. Na heap-u nije traženo ništa. Pokazivač ${code("ctrl")} zasad vodi do bajtova iz programa, koji kažu „ovde je prazno“.` }];
      a.forEach((w, i) => {
        const made = all(a.slice(0, i + 1)), s = small(a.slice(0, i + 1)), at = s.indexOf(w);
        f.push({ stack: [head(i, i ? "t4" : "e", [], [v("key", `ptr, len ${w.length}, cap ${w.length}`, { to: `s${i}`, ...ON })])], heap: [none, ...(i ? [tab(i)] : []), ...made.map((b, k) => (k === i ? { ...b, ...ON } : b))], count: [i ? i + 2 : 1, 0], hl: ["let key = w.to_string();"], say: i ? `I ključ ${code(w)} prvo dobija mesto za svoja slova, van tabele.` : `Slova ključa ${code(w)} dobijaju mesto na heap-u. Tabela još ne postoji: njoj ključ tek treba da se preda.` });
        f.push({ stack: [head(i + 1, "t4", i ? ["growth_left", "items"] : ["ctrl", "bucket_mask", "growth_left", "items"], [v("key", "", GONE)])], heap: [none, tab(i + 1, { lit: [w] }), ...made], count: [i + 2, 0], hl: ["map.insert(key, w.len());"], say: i === 0
          ? `Tek sada se traži tabela, jedan blok za četiri mesta. U nju ulazi par: ${code("ptr, len, cap")} ključa i broj ${code(w.length)}. Slova se ne pomeraju, pa strelica ide <b>iz tabele</b> na drugo mesto na heap-u. Dovoljno je mesta za još dva ključa, jer jedno uvek ostaje prazno.`
          : `Par staje u postojeću tabelu, na mesto ${code(at)}. Njegov kontrolni bajt više nije ${code("FF")}, nego sedam bitova heša. ${i === 2 ? `${code("growth_left")} je sada 0: tabela je puna, iako je jedno mesto slobodno.` : "Memorija za sam par nije tražena."}` });
      });
      f.push({ stack: [head(n, "t4", ["items"])], heap: [none, tab(n), ...all(a)], count: [n + 1, 0], hl: ["map.len()"], say: `Broj ključeva piše na stack-u, u polju ${code("items")}. Tabela se zbog njega ne otvara.` });
      f.push({ stack: [], heap: [none, { id: "t4", title: "tabela: mesta 4", freed: true }, ...all(a, FREED)], count: [n + 1, n + 1], answer: String(n), hl: ["map.len()"], say: `Mapa nestaje: prvo svaki par, a sa njim i slova ključa, pa na kraju tabela. Oslobođeno je ${code(n + 1)}, koliko je i traženo. Bajtovi iz programa ostaju, jer nisu ni bili na heap-u.` });
      return f;
    },
  };

  // ---------- 2 ----------
  const growing = {
    id: "rast", tab: "2. Šta se seli", name: "Rast tabele", file: "growing", title: "Parovi odlaze u novu tabelu, slova ostaju", ...pic(420),
    lead: "Kad ključ ne staje, traži se veća tabela i svi parovi se prepišu u nju. Sa parom ode i zapis o ključu, ali ne i njegova slova.",
    pro: "Dugački ključevi se pri rastu ne prepisuju: seli se 24 bajta, ma koliko slova bilo", con: "Adresa svake vrednosti se menja",
    article: [
      ["Dve adrese, dva ishoda", `<p>Program pamti gde su slova prvog ključa i gde je njegova vrednost, pa posle rasta uporedi. Slova su na istom mestu, a vrednost nije, jer stoji u samoj tabeli. Da je vrednost bila <code>Box&lt;T&gt;</code> ili <code>Vec&lt;T&gt;</code>, preselio bi se samo njen zapis, a ono na šta pokazuje bi ostalo, kao slova ključa.</p>`],
      ["Zašto novo mesto nije isti broj", `<p>Mesto se dobija iz donjih bitova heša. U tabeli sa 4 mesta to su dva bita, a sa 8 tri. Zato parovi ne mogu samo da se prepišu istim redom kao kod <code>Vec</code>-a: za svaki se heš računa ponovo, iz slova ključa. Poređenje sa rastom niza: <a href="../vec_growth/index.html">Vec growth and reallocation</a>.</p>`],
      ["Koliko staje", `<p>Izmereno ovde: 3, pa 7, pa 14 ključeva, u tabelama sa 4, 8 i 16 mesta. Male tabele drže jedno mesto prazno, a od 16 mesta naviše prazna je osmina. Traženje staje tek na praznom mestu, pa bar jedno mora da postoji. Dokumentacija ove brojeve ne obećava; za <code>capacity()</code> kaže samo da je to donja granica.</p>`],
      ["Najviše memorije usred rasta", `<p>Stara tabela se pušta tek kad je nova popunjena, pa kratko postoje obe: ovde 148 + 280 bajtova. Ko zna broj ključeva unapred, piše <code>HashMap::with_capacity(n)</code>. Tada se tabela traži jednom; test: <code>room_in_advance_keeps_the_table</code>.</p>`],
      ["Mapa se sama ne smanjuje", `<p><code>remove</code> i <code>clear</code> puštaju ključeve i vrednosti, a tabela ostaje iste veličine. Višak vraća <code>shrink_to_fit</code>. Test: <code>removing_does_not_shrink</code>.</p>`],
      ["Zašto gola adresa sme ovde", `<p><code>*const usize</code> nije pozajmica, pa <code>insert</code> prolazi i dok <code>place</code> postoji. Ali takva adresa se bez <code>unsafe</code> ne može ni pročitati. Ovde se samo poredi. Sa pravim pogledom isti redosled ne prolazi, i to je četvrti program.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, grows = n === 3, ids = idsOf(a), first = a[0], s = small(a), later = grows ? big(a, [EXTRA]) : small([...a, EXTRA]), cap = grows ? 7 : 3;
      const room = v("room", 3), L = (o) => v("letters", "Some(adresa)", { to: "s0", borrow: true, ...o }), P = (o) => v("place", "Some(adresa)", { to: "t4", borrow: true, ...o });
      const stale = grows ? { borrow: false, bad: true } : {}, N = letters("sn", EXTRA), before = (o) => [table(s, ids, { text: pairs(s, {}), ...o }), ...all(a)];
      const after = (o) => [...(grows ? [oldTable()] : []), table(later, ids, { text: pairs(later, {}), ...o }), ...all(a), N], cnt = [n + (grows ? 3 : 2), grows ? 1 : 0];
      const f = [begin("Isti ulaz. Pitanje je šta ostaje na svojoj adresi kad stigne još jedan ključ."),
        { stack: [run(map(n, 3, ON))], heap: before(), count: [n + 1, 0], hl: [FILL], say: `Mapa je popunjena kao u prvom programu. Zapis od 48 bajtova je ovde skraćen na ono što se vidi spolja: ${code("len")} i ${code("cap")}. Ispod mesta sada piše koja vrednost ide uz koji ključ.` },
        { stack: [run(map(n, 3), v("room", 3, ON), L(ON))], heap: before(), count: [n + 1, 0], hl: ["let letters ="], say: `Pamti se kapacitet, i adresa slova ključa ${code(first)}. To je adresa van tabele.` },
        { stack: [run(map(n, 3), room, L(), P(ON))], heap: before({ lit: [first] }), count: [n + 1, 0], hl: ["let place ="], say: `Pamti se i adresa vrednosti uz isti ključ. Ona je <b>u tabeli</b>, u istom paru sa zapisom o ključu.` }];
      if (grows) f.push({ stack: [run(map(3, 3, BAD), room, L(), P())], heap: [...before(), N], count: [n + 2, 0], hl: ['map.insert(String::from("nov"), 3);'], say: `Slova ključa ${code(EXTRA)} su spremna, ali ${code("len")} je jednako ${code("cap")}. Jedno mesto je slobodno, i mora takvo da ostane, pa tabela mora da raste.` });
      f.push({ stack: [run(map(n + 1, cap, ON), room, L(), P(grows ? { ...stale, ...BAD } : {}))], heap: after({ lit: grows ? later.filter(Boolean) : [EXTRA] }), count: cnt, hl: ['map.insert(String::from("nov"), 3);'], say: grows
        ? `Nova tabela ima 8 mesta. Svi parovi su prepisani, svaki na mesto koje mu heš daje za novu veličinu, a stara tabela je puštena. Slova se nisu ni pomerila: strelice sada polaze iz nove tabele, a vode na ista mesta. ${code("place")} je ostao da pokazuje na mesto kog više nema.`
        : `Ima mesta, pa par samo ulazi u istu tabelu. Ništa se ne seli, i obe zapamćene adrese i dalje važe. Sa tri ključa u unosu bi bilo drugačije.` });
      f.push({ stack: [run(map(n + 1, cap), room, L(ON), P(stale), v("same_letters", true, ON))], heap: after(), count: cnt, hl: ["let same_letters = now == letters;"], say: `Adresa slova je ista kao pre. ${grows ? "Prepisana su samo tri broja koja na njih upućuju." : ""}` });
      f.push({ stack: [run(map(n + 1, cap), room, L(), P({ ...stale, ...ON }), v("same_letters", true), v("same_place", !grows, ON))], heap: after({ lit: [first] }), count: cnt, hl: ["let same_place ="], say: grows ? `Vrednost je na drugoj adresi. Zapamćena se samo poredi, a ne čita: mesto na koje vodi je već vraćeno.` : `I vrednost je na istom mestu, jer tabela nije rasla.` });
      f.push({ stack: [], heap: [...(grows ? [oldTable()] : []), { id: grows ? "t8" : "t4", title: `tabela: mesta ${grows ? 8 : 4}`, freed: true }, ...all(a, FREED), { ...N, ...FREED }], count: [cnt[0], cnt[0]], answer: `3 ${cap} true ${!grows}`, hl: ["format!("], say: `Kapacitet pre i posle, pa dva odgovora: slova su ostala, a vrednost ${grows ? "nije" : "je takođe"}. Zatim nestaje mapa sa svim ključevima.` });
      return f;
    },
  };

  // ---------- 3 ----------
  const same = {
    id: "isti_kljuc", tab: "3. Isti ključ", name: "Ključ koji već postoji", file: "same_key", title: "Nov String se baci, a puna tabela ipak poraste", ...pic(420),
    lead: "<code>insert</code> sa ključem koji već postoji menja samo vrednost. Ali za to je napravljen ceo nov <code>String</code>, i proverava se ima li mesta kao da je ključ nov.",
    pro: "Stara vrednost se vraća, pa ne može da nestane neprimećeno", con: "Slova su tražena uzalud, a puna tabela se udvostruči bez ijednog novog ključa",
    article: [
      ["Koji ključ ostaje", `<p>Stari. U dokumentaciji za <code>insert</code> piše da se ključ ne menja, nego samo vrednost. Predati <code>String</code> posle poređenja više nikome ne treba, pa se pušta. Test <code>insert_keeps_the_old_key</code> proverava adresu slova i broj oslobađanja.</p>`],
      ["Zašto tabela raste", `<p><code>insert</code> u ovoj verziji prvo obezbedi mesto za jedan ključ, pa tek onda traži da li on već postoji. Tako jednim prolaskom nađe ili ključ ili slobodno mesto. Kad je <code>growth_left</code> tačno 0, tabela poraste i ako na kraju nije trebalo. To je osobina ove verzije, a ne obećanje; čuva je test <code>only_insert_grows_for_an_old_key</code>.</p>`],
      ["Kako bez uzaludnih slova", `<p>Kad ključ najčešće već postoji, na primer pri brojanju reči, prvo pitaj pogledom:</p>
        <ul><li><code>if let Some(n) = map.get_mut(w) { *n += 1 } else { map.insert(w.to_string(), 1); }</code> pravi <code>String</code> samo za nov ključ.</li>
        <li><code>*map.entry(w.to_string()).or_insert(0) += 1</code> je kraće, i ne povećava tabelu za stari ključ, ali <code>String</code> pravi svaki put.</li></ul>
        <p>Prvi oblik za nov ključ traži mesto u tabeli dvaput. Koji je brži zavisi od toga koliko se ključevi ponavljaju, i ovde nije mereno. Više o drugom: <a href="../../concepts/entry.html">entry</a>.</p>`],
      ["Kad ovo nije važno", `<p>Za ključeve kao što su brojevi nema slova, pa nema ni uzaludnog traženja. A jedan rast viška kod mape koja ionako raste ne primećuje niko. Pazi samo na mapu koja je popunjena do kraja i posle se samo menja: tu je <code>get_mut</code> i jasniji.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, grows = n === 3, ids = idsOf(a), first = a[0], s = small(a), t = grows ? big(a) : s, cap = grows ? 7 : 3, room = v("room", 3), gone = v("again", "", GONE);
      const A = (o) => letters("sa", first, { title: "slova od again", ...o }), old = (o) => v("old", `Some(${first.length})`, o), cnt = [n + (grows ? 3 : 2), grows ? 1 : 0];
      const end = [...(grows ? [oldTable()] : [])], done = [...end, table(t, ids, { text: pairs(t, { [first]: 9 }), lit: [first] }), ...all(a), A(FREED)];
      const f = [begin("Mapa sa istim rečima, a onda se prva reč upisuje još jednom."),
        { stack: [run(map(n, 3, ON))], heap: [table(s, ids, { text: pairs(s, {}) }), ...all(a)], count: [n + 1, 0], hl: [FILL], say: `Ključeva ima ${code(n)}, a staje ih ${code(3)}. ${grows ? "Tabela je puna." : "Ima mesta za još jedan."}` },
        { stack: [run(map(n, 3), v("room", 3, ON), v("again", `ptr, len ${first.length}, cap ${first.length}`, { to: "sa", ...ON }))], heap: [table(s, ids, { text: pairs(s, {}) }), ...all(a), A(ON)], count: [n + 2, 0], hl: ["let again = words[0].to_string();"], say: `Isti tekst, a drugi ${code("String")}: ${code(first)} sada na heap-u postoji dvaput.` }];
      if (grows) f.push({ stack: [run(map(3, 7, ON), room, v("again", "", GONE))], heap: [oldTable(), table(t, ids, { text: pairs(t, {}) }), ...all(a), A()], count: cnt, hl: ["let old = map.insert(again, 9);"], say: `${code("insert")} prvo obezbedi mesto, pa tek onda traži ključ. Tabela je bila puna, i zato je porasla na 8 mesta, <b>pre</b> nego što se saznalo da ključ već postoji.` });
      f.push({ stack: [run(map(n, cap), room, gone, old(ON))], heap: done, count: [cnt[0], cnt[1] + 1], hl: ["let old = map.insert(again, 9);"], say: `Ključ je nađen, pa je uz njega upisano ${code(9)}, a stara vrednost ${code(first.length)} je vraćena u ${code("old")}. U tabeli je ostao <b>stari</b> ${code("String")}. Novi je pušten, zajedno sa svojim slovima.` });
      f.push({ stack: [run(map(n, cap, ON), room, gone, old())], heap: done.map((b) => (b.on ? { ...b, on: Object.fromEntries(t.map((k, i) => [i, k ? "seen" : "ghost"])) } : b)), count: [cnt[0], cnt[1] + 1], hl: ["format!("], say: grows ? `Ključeva je i dalje ${code(n)}, a tabela je dvostruko veća nego na početku.` : `Kapacitet je isti, jer je mesta bilo. Da su u mapi već bila tri ključa, porasla bi i ova tabela, a ključ ne bi bio nov.` });
      f.push({ stack: [], heap: [...end, { id: `t${t.length}`, title: `tabela: mesta ${t.length}`, freed: true }, ...all(a, FREED), A(FREED)], count: [cnt[0], cnt[0]], answer: `3 ${cap} Some(${first.length})`, hl: ["format!("], say: `Mapa nestaje. Slova od ${code("again")} su puštena već ranije, pa se sada ne diraju.` });
      return f;
    },
  };

  // ---------- 4 ----------
  const ERR = "E0502: map se ne može menjati dok first gleda u tabelu";
  const wrong = {
    id: "greska", tab: "4. E0502", name: "insert uz živ pogled", file: "insert_while_borrowed", fails: "E0502", title: "Pogled u tabelu koja se seli", ...pic(450),
    lead: "<code>get</code> vraća adresu vrednosti u samoj tabeli. Upis drugog ključa tu vrednost ne dira, ali može da odnese celu tabelu.",
    pro: "Greška se vidi uvek, a ne tek kad se tabela napuni", con: "Zabranjen je i upis koji ne bi ništa preselio",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`map\` as mutable because it is also borrowed as immutable</code>. Pokazuje tri mesta: gde je pogled uzet, gde je izmena, i gde se pogled čita posle nje. Bez tog trećeg reda programa ne bi bilo ni greške.</p>`],
      ["Zašto ne gleda kapacitet", `<p>Sa dva ključa bi program radio, sa tri ne bi. Koliko ih ima zna se tek dok program radi. Zato prevodilac čita samo potpise: <code>get(&amp;self)</code> vraća pogled vezan za mapu, a <code>insert(&amp;mut self)</code> traži mapu za sebe.</p>`],
      ["Kako se popravlja", `<ul><li>Prepiši vrednost: <code>let first = map.get(words[0]).copied();</code>. Za brojeve je to najjednostavnije. Primer koji radi je u opisu fajla <code>lib.rs</code>.</li>
        <li>Prvo upiši, pa onda uzmi pogled.</li>
        <li>Ako vrednost nije <code>Copy</code>, a mora da se čita i posle izmena, drži je kao <code>Rc&lt;T&gt;</code> i kloniraj <code>Rc</code>. Tabela se tada seli, a vrednost ostaje na svom mestu.</li></ul>`],
      ["Isto to u petlji", `<p><code>for key in map.keys() { map.insert(...); }</code> daje istu grešku: obilazak drži pogled na tabelu dok traje. Skupi izmene u <code>Vec</code>, pa ih upiši posle petlje. Kad se menja samo vrednost, dovoljan je <code>values_mut()</code> ili <code>iter_mut()</code>.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, grows = n === 3, ids = idsOf(a), key = a[0], s = small(a), later = grows ? big(a, [EXTRA]) : small([...a, EXTRA]), N = letters("sn", EXTRA);
      const F = (o) => v("first", "Some(adresa)", { to: "t4", borrow: true, ...o }), before = (o) => [table(s, ids, { text: pairs(s, {}), ...o }), ...all(a)], cnt = [n + (grows ? 3 : 2), grows ? 1 : 0];
      return [
        begin("Ulaz je isti, a vrednost prvog ključa se uzima pre upisa novog."),
        { stack: [run(map(n, 3, ON))], heap: before(), count: [n + 1, 0], hl: [FILL], say: `Mapa sa ključevima iz unosa.` },
        { stack: [run(map(n, 3), F(ON))], heap: before({ lit: [key] }), count: [n + 1, 0], hl: ["let first = map.get(words[0]);"], say: `${code("first")} je ${code("Option<&usize>")}: adresa broja ${code(key.length)} u tabeli. Ništa nije prepisano.` },
        { stack: [run(map(n, 3, BAD), F())], heap: before({ lit: [key] }), count: [n + 1, 0], error: ERR, hl: ['map.insert(String::from("nov"), 3);'], say: `${code("insert")} traži ${code("&mut map")}, a ${code("first")} se čita i posle ovog reda. Prevodilac staje ovde, ne pitajući koliko je mesta ostalo.` },
        { stack: [run(map(n + 1, grows ? 7 : 3, ON), F(grows ? { borrow: false, bad: true, ...BAD } : {}))], heap: [...(grows ? [oldTable(BAD)] : []), table(later, ids, { text: pairs(later, {}), lit: [EXTRA] }), ...all(a), N], count: cnt, error: ERR, answer: "ne prevodi se: E0502", hl: ["first.copied().unwrap_or(0)"], say: grows
          ? `Da se prevede: parovi bi bili u novoj tabeli, a ${code("first")} bi čitao staru, već puštenu. Tu može da stoji bilo šta.`
          : `Sa ovim unosom bi čak i radilo, jer je bilo mesta. Sa jednim ključem više bi ${code("first")} čitao puštenu memoriju. Zato se pravilo ne oslanja na broj ključeva.` },
      ];
    },
  };

  LC.start({
    title: "HashMap in memory", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Gde stoje delovi mape: zapis na stack-u, jedna tabela na heap-u i slova ključeva van nje, i šta se od toga seli kad tabela poraste.",
    main: { param: "words", arg: ({ words }) => ({ name: "words", kind: "slice", length: words.length, lit: `["${words.join('", "')}"]`, shown: `["${words.join('", "')}"]`, value: words.join(", ") }) },
    input: {
      fields: [{ id: "words", label: "ključevi", size: 16 }],
      presets: [{ label: "Tri ključa: sledeći seli tabelu", values: { words: "ana, ivo, eva" } }, { label: "Dva ključa: ima mesta", values: { words: "ana, ivo" } }, { label: "Kratki ključevi", values: { words: "x, y, xy" } }],
      parse({ words }) {
        const a = words.split(",").map((t) => t.trim()).filter(Boolean);
        if (a.length < 2 || a.length > 3 || !a.every((t) => /^[a-zA-Z]{1,3}$/.test(t))) throw new Error("Dva ili tri ključa, svaki do 3 slova bez kvačica, odvojeni zarezom.");
        if (new Set(a).size < a.length || a.includes(EXTRA)) throw new Error("Ključevi moraju da budu različiti, a „nov“ upisuje sam program.");
        return { words: a };
      },
      random: (rnd) => {
        const a = new Set(), n = 2 + Math.floor(rnd() * 2);
        while (a.size < n) a.add(Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join(""));
        return { words: [...a] };
      },
      valid: ({ words: a }, answer, { id }) => answer === { delovi: String(a.length), rast: a.length === 3 ? "3 7 true false" : "3 3 true true", isti_kljuc: `3 ${a.length === 3 ? 7 : 3} Some(${a[0].length})`, greska: "ne prevodi se: E0502" }[id],
    },
    scenes: [building, growing, same, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Vrednost je u tabeli, a tabela se seli",
      verdict: () => `<table><thead><tr><th>deo</th><th>gde je</th><th>koliko, za <code>HashMap&lt;String, usize&gt;</code></th><th>kad tabela poraste</th></tr></thead><tbody>
        <tr><td>zapis o mapi</td><td>stack</td><td>48 bajtova, uvek</td><td>menjaju se adresa i brojevi</td></tr>
        <tr><td>kontrolni bajtovi</td><td>heap, u tabeli</td><td>1 po mestu, i još 16</td><td>pišu se iznova</td></tr>
        <tr><td>zapis ključa i vrednost</td><td>heap, u tabeli</td><td>32 po mestu, i kad je prazno</td><td><b>sele se</b></td></tr>
        <tr><td>slova ključa</td><td>heap, svaki ključ posebno</td><td>koliko i tekst</td><td>ostaju</td></tr></tbody></table>
        <ul><li><b>Pogled iz <code>get</code></b> drži celu mapu. Prepiši vrednost ili ga uzmi posle izmene.</li>
        <li><b>Broj ključeva poznat?</b> <code>with_capacity(n)</code>, pa se tabela traži jednom.</li>
        <li><b>Ključ već postoji?</b> <code>get_mut</code> menja vrednost bez novog <code>String</code>-a.</li>
        <li><b>Raspored u tabeli</b> je stvar biblioteke. Ne oslanjaj se ni na redosled ni na veličine.</li></ul>`,
      article: [
        ["Gde mapa gubi", `<p>Prazno mesto košta koliko i puno. U tabeli odmah posle rasta sa 7 na 8 ključeva ima 16 mesta, dakle 8 praznih parova po 32 bajta. Kad je vrednost velika, i prazna mesta su velika; tada se u mapi drži <code>Box&lt;T&gt;</code>, uz još jedno traženje memorije po ključu. Za nekoliko ključeva dovoljan je i <code>Vec&lt;(K, V)&gt;</code>, bez kontrolnih bajtova i praznih mesta, ali se tada traži redom. Brzina ovde nije merena.</p>`],
        ["Šta je sigurno, a šta samo izmereno", `<p>Dokumentacija kaže: prazna mapa ne traži memoriju, <code>capacity()</code> je donja granica, a <code>insert</code> ne menja postojeći ključ. Sve ostalo na ovoj stranici, dakle 48 bajtova, nazivi polja, 3, 7 i 14 ključeva i rast pri zameni vrednosti, važi za Rust 1.91.1 na x86-64 i čuvaju ga testovi.</p>`],
        ["HashSet je isto to", `<p><code>HashSet&lt;T&gt;</code> je iznutra mapa bez vrednosti, <code>HashMap&lt;T, ()&gt;</code>. <code>()</code> nema nijedan bajt, pa je u tabeli samo ključ.</p>`],
        ["Povezane stranice", `<ul><li><a href="../zero_sized/index.html"><b>Zero-sized types</b></a>: zašto <code>HashSet</code> može da bude mapa čija vrednost ne zauzima ništa.</li><li><a href="../../data_structures/hash_map/index.html"><b>Hash map</b></a>: kako tabela radi, napravljena od nule, sa sudarima i brisanjem.</li><li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: ista dva sprata na heap-u, bez heša.</li><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: isti razlog za E0502 kod niza.</li><li><a href="../static_memory/index.html"><b>Static memory</b></a>: bajtovi koji su deo programa.</li><li><a href="../../concepts/hashmap.html"><b>HashMap</b></a>: kao pojam.</li><li><a href="../btree_map_layout/index.html"><b>BTreeMap in memory</b></a>: uređena mapa: mnogo malih blokova umesto jednog velikog.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html" target="_blank" rel="noopener">HashMap</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.insert" target="_blank" rel="noopener">insert</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.capacity" target="_blank" rel="noopener">capacity</a>, <a href="https://docs.rs/hashbrown/0.15.5/hashbrown/" target="_blank" rel="noopener">hashbrown</a>, <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
