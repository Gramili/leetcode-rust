// All O`one Data Structure: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je spisak poziva, a svaka scena ih izvršava redom nad svojom strukturom.
(() => {
  const { mark, W } = LC;
  const MAX_OPS = 14, MAX_KEYS = 5;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const concept = (file, text) => `<a href="../../concepts/${file}.html">${text}</a>`;
  const problem = (number, name, scene, text) => `<a href="../leetcode_${number}_${name}/index.html#${scene}">${text}</a>`;

  // ---------- zajedničko ----------
  const OW = 50, OG = 3, SY = 14, SH = 30;
  const asks = (o) => o.op === "max" || o.op === "min";
  const opShort = (o) => (asks(o) ? o.op : `${o.op === "inc" ? "+" : "−"}${o.key}`);
  const opCode = (o) => code(o.op === "max" ? "get_max_key()" : o.op === "min" ? "get_min_key()" : `${o.op}("${o.key}")`);
  const quoted = (key) => code(`"${key}"`);
  /** Položaj polja u redu koji stoji na sredini scene. */
  const spot = (count, w, gap, at) => (W - (count * (w + gap) - gap)) / 2 + at * (w + gap);
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 14 });

  /** Traka sa pozivima: tekući je aktivan, a ispod pitanja stoji odgovor. */
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, spot(ops.length, OW, OG, i), SY, OW, SH, opShort(o), {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? ops.length) ? "seen" : "idle", sub: f.out[i] == null ? "" : f.out[i] || '""',
  }));
  const answerText = (out) => code(`[null, ${out.map((v) => (v == null ? "null" : `"${v}"`)).join(", ")}]`);
  const done = (out) => [...out];

  /** Nezavisan uzor: za svako pitanje svi ključevi sa najvećim, odnosno najmanjim brojem. */
  function accepted(ops) {
    const counts = new Map();
    return ops.map((o) => {
      if (o.op === "inc") { counts.set(o.key, (counts.get(o.key) ?? 0) + 1); return null; }
      if (o.op === "dec") { const c = counts.get(o.key) - 1; if (c) counts.set(o.key, c); else counts.delete(o.key); return null; }
      if (!counts.size) return [""];
      const wanted = Math[o.op](...counts.values());
      return [...counts].filter(([, c]) => c === wanted).map(([k]) => k);
    });
  }
  /** Duže objašnjenje samo prvi put, posle kraće. */
  const teller = () => { const told = new Set(); return (id, long, short = "") => { if (told.has(id)) return short; told.add(id); return long; }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži, i zašto je cilj uvek susedni broj", height: 310,
    lead: "Brojač tekstova. <code>inc(key)</code> povećava broj ključa za jedan, <code>dec(key)</code> ga smanjuje, a na nuli ključ nestaje. <code>get_max_key()</code> i <code>get_min_key()</code> vraćaju neki ključ sa najvećim, odnosno najmanjim brojem. Sva četiri poziva treba da budu <b>O(1) u proseku</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Vodi se evidencija koliko puta se šta pojavilo: koja je stranica koliko puta otvorena, koliko ko ima otvorenih zahteva. Brojevi se stalno menjaju, naviše i naniže, a u svakom trenutku neko može da pita ko je trenutno na vrhu, a ko na dnu.</p>
        <ul><li><code>inc(key)</code>: nov ključ ulazi sa brojem 1, a postojećem broj poraste za 1.</li>
        <li><code>dec(key)</code>: broj padne za 1. Ključ čiji broj padne na nulu više ne postoji.</li>
        <li><code>get_max_key()</code> i <code>get_min_key()</code>: ključ sa najvećim i sa najmanjim brojem. Kad ključeva nema, prazan tekst.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Ključ ima od 1 do 10 malih engleskih slova.</b> Heširanje ključa je zato posao stalne veličine.</li>
        <li><b><code>dec</code> se zove samo za ključ koji postoji.</b> Rešenja ovde nepoznat ključ ipak samo preskoče.</li>
        <li><b>Najviše 5 · 10<sup>4</sup> poziva ukupno.</b> Zato ni broj, ni količina ključeva ne prelazi 50.000.</li></ul>`],
      ["Ključno zapažanje: broj se menja samo za jedan", `
        <p>Poređaj ključeve po broju, kao na slici: svaki broj ima svoj stubac. <code>inc</code> premešta ključ iz stupca c u stubac c + 1, a <code>dec</code> u c − 1. Između c i c + 1 nema nijednog celog broja, pa ni stupca. Zato važi:</p>
        <ul><li>ako stubac c + 1 već ima ključeva, on je <b>prvi sledeći neprazan</b> iza stupca c;</li>
        <li>ako ga nema, novi stubac ide <b>tačno između</b> c i prvog sledećeg nepraznog, i redosled ostaje ispravan.</li></ul>
        <p>Cilj se zato nikad ne traži: dovoljno je pogledati jednog suseda. Kad bi postojao poziv <code>add(key, 100)</code>, ovo ne bi važilo. Tada bi mesto moralo da se traži preko više stubaca.</p>
        <p>Nov ključ se ponaša isto, kao da je pre toga bio u stupcu 0. A ključ koji <code>dec</code> vrati u stubac 0 nestaje.</p>`],
      ["Više tačnih odgovora", `
        <p>Kad dva ključa imaju isti najveći broj, zadatak prihvata bilo koji. Zato scene na istom ulazu ponekad vrate različite ključeve, i sve su u pravu. Testovi zbog toga ne porede ključ, nego njegov broj.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Ključ sa nulom ostane u strukturi.</b> Tada ga <code>get_min_key</code> vraća kao najmanji, iako ne postoji.</li>
        <li><b>Prazna struktura.</b> Odgovor je prazan tekst, i na početku i kad svi ključevi nestanu.</li>
        <li><b>Prazna grupa ostane u redosledu.</b> Ako je stubac sa najvećim brojem ostao bez ključeva, a nije uklonjen, <code>get_max_key</code> gleda u prazno.</li>
        <li><b>Pamti se samo trenutni najveći.</b> Dok brojevi rastu to radi. Ali kad najvećem broj padne, ne zna se ko je sledeći.</li></ul>`],
    ],
    frames({ ops }) {
      const counts = new Map(), out = ops.map(() => null), good = accepted(ops), tell = teller();
      const snap = (o) => ({ counts: new Map(counts), out: [...out], ...o });
      const f = [snap({ at: -1, say: "Na vrhu su pozivi: +a je <code>inc</code>, −a je <code>dec</code>, a max i min su pitanja. Ispod je svaki broj jedan stubac. Stubac 0 je mesto za ključeve kojih nema." })];
      ops.forEach((o, i) => {
        if (asks(o)) {
          const keys = good[i], word = o.op === "max" ? "najvećim" : "najmanjim";
          out[i] = keys[0];
          f.push(snap({ at: i, hit: keys, say: keys[0] === "" ? `${opCode(o)}: nema nijednog ključa, pa je odgovor prazan tekst.` : `${opCode(o)}: ${o.op === "max" ? "krajnji desni" : "prvi levi"} neprazan stubac je ${counts.get(keys[0])}. ${keys.length > 1 ? `U njemu su ${keys.map(quoted).join(", ")}, i svaki od njih je tačan odgovor.` : `Jedini ključ sa ${word} brojem je ${quoted(keys[0])}.`}` }));
          return;
        }
        const from = counts.get(o.key) ?? 0, to = from + (o.op === "inc" ? 1 : -1);
        const others = [...counts].filter(([k, c]) => k !== o.key && c === to).length;
        if (to) counts.set(o.key, to); else counts.delete(o.key);
        f.push(snap({ at: i, from, to, gone: to ? null : o.key, moved: o.key, say: `${opCode(o)}: ${from ? `${quoted(o.key)} ide iz stupca ${from} u stubac ${to}` : `ključ je nov, pa ulazi u stubac 1`}. ${to ? tell("step", "Broj se menja tačno za jedan, a između dva uzastopna cela broja nema trećeg. Zato je cilj uvek prvi susedni stubac. ") : "Broj nula znači da ključa više nema. "}${!to ? "" : others ? "U njemu već ima ključeva." : from ? tell("new", "Taj stubac je dotle bio prazan. Kao da se nova grupa umeće odmah pored stare, i redosled ostaje ispravan.", "Taj stubac je dotle bio prazan.") : ""}` }));
      });
      f.push(snap({ answer: done(out), say: `Odgovori redom: ${answerText(out)}. Prvi <code>null</code> je za konstruktor. Teško je da i pomeranje i pitanje budu O(1), a da se pritom ne pregledaju svi ključevi.` }));
      return f;
    },
    draw(f, { ops }) {
      const all = new Map();
      let top = 1;
      for (const o of ops) if (!asks(o)) { const c = (all.get(o.key) ?? 0) + (o.op === "inc" ? 1 : -1); all.set(o.key, c); top = Math.max(top, c); }
      const w = Math.min(64, 720 / (top + 1)), x = (c) => (W - (top + 1) * w) / 2 + c * w, base = 252;
      const m = [...strip(f, ops), label("name", 88, "ključevi po broju")];
      for (let c = 0; c <= top; c++) m.push(mark.cell("c" + c, x(c) + 4, base + 6, w - 8, 26, c, { size: 14, state: c === f.to ? "active" : c === f.from ? "compare" : c ? "seen" : "ghost" }));
      const height = new Map();
      const put = (k, c, state) => { const h = height.get(c) ?? 0; height.set(c, h + 1); m.push(mark.cell("k" + k, x(c) + 4, base - 28 - h * 29, w - 8, 26, k, { size: 12, state })); };
      for (const [k, c] of f.counts) put(k, c, f.hit?.includes(k) ? "found" : k === f.moved ? "active" : "idle");
      if (f.gone) put(f.gone, 0, "dim");
      return m;
    },
  };

  // ---------- 1. samo mapa ----------
  const scan = {
    id: "mapa", tab: "1. Samo mapa", name: "Samo mapa brojača", file: "scan_counts", title: "Broj uz ključ, a najveći se traži kad zatreba", height: 230,
    time: "O(n)", space: "O(n)",
    lead: "Mapa ključ → broj. Promena je jedan upis, O(1), ali svako pitanje pregleda sve ključeve. Ovde je n broj ključeva koji trenutno postoje, a složenost je za najskuplji poziv.",
    pro: "Najkraći kod i najbrža promena; najbolje kad se retko pita", con: "Svako pitanje prolazi kroz sve ključeve",
    why: [["Prednost", "Nema druge strukture koja mora da se slaže sa mapom."], ["Mana", "Odgovor se ne pamti, pa i dva ista pitanja zaredom rade ceo posao dvaput."]],
    article: [
      ["Ideja", `<p>Samo ono što se mora: koliko koji ključ ima. Ko je najveći ne piše nigde, nego se traži tek kad neko pita. To je ${concept("prebrojavanje", "prebrojavanje")} bez ikakvog dodatka.</p>`],
      ["Zašto je tačno", `<p>U mapi su tačno ključevi sa brojem bar 1, jer <code>dec</code> odmah briše onog koji padne na nulu. Prolaz pregleda sve, pa ne može da preskoči najveći.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> <code>inc</code> i <code>dec</code> su O(1) u proseku, a pitanja O(n). Ako je pola od 50.000 poziva pitanje, a ključeva 10.000, to je do 250 miliona pregledanih parova.</p>
        <p><b>Memorija, O(n).</b> Svaki tekst postoji tačno jednom, kao ključ mape.</p>
        <p>Prolaz kroz <code>HashMap</code> ide kroz celu tabelu, a ne samo kroz popunjena mesta. Ako je ključeva nekad bilo mnogo, pa su skoro svi obrisani, pitanje je i dalje skupo, jer se tabela sama ne smanjuje.</p>`],
      ["Zašto ne pomaže da se zapamti najveći", `<p>Zapamćen najveći se lako održava dok brojevi rastu. Kad baš njemu broj padne, sledeći najveći može da bude bilo ko, pa opet treba prolaz. Ulaz koji naizmenično smanjuje najveći i pita vraća rešenje na O(n).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>entry(key).or_insert(0)</code> traži ključ jednom, i za postojeći i za nov. Vraća <code>&amp;mut i32</code>, pa zvezdica menja broj na mestu. Vidi ${concept("entry", "entry")}.</li>
        <li><code>max_by_key</code> i <code>min_by_key</code> vraćaju <code>Option</code>, a <code>None</code> znači praznu mapu. Tada <code>map_or</code> daje prazan tekst.</li>
        <li>Kod jednakih brojeva pobednik zavisi od redosleda u mapi, a on je u svakom pokretanju drugačiji. Ovde to sme.</li>
        <li>LeetCode u Rust kosturu piše <code>&amp;self</code> i za <code>inc</code> i <code>dec</code>. Sme da se promeni u <code>&amp;mut self</code>, i tada ne treba <code>RefCell</code>.</li></ul>`],
    ],
    frames({ ops }) {
      const counts = new Map(), out = ops.map(() => null), tell = teller();
      const snap = (o) => ({ counts: [...counts], out: [...out], ...o });
      const f = [snap({ at: -1, hl: ["counts: HashMap::new()"], say: "Prazna mapa. U nju ide samo broj uz svaki ključ, i ništa drugo." })];
      ops.forEach((o, i) => {
        if (asks(o)) {
          const hl = [o.op === "max" ? "max_by_key" : "min_by_key"], word = o.op === "max" ? "najveći" : "najmanji";
          if (!counts.size) { out[i] = ""; f.push(snap({ at: i, hl, say: `${opCode(o)}: mapa je prazna, nema šta da se poredi, i odgovor je prazan tekst.` })); return; }
          f.push(snap({ at: i, scan: true, hl, say: `${opCode(o)}: ${counts.size === 1 ? "gleda se jedini par" : counts.size === 2 ? "pregledaju se oba para" : counts.size < 5 ? `pregledaju se sva ${counts.size} para` : `pregleda se svih ${counts.size} parova`}. ${tell("scan", "Mapa nema redosled po broju, pa se ni jedan par ne sme preskočiti.")}` }));
          let best = null;
          for (const [k, c] of counts) if (best === null || (o.op === "max" ? c >= counts.get(best) : c < counts.get(best))) best = k;
          out[i] = best;
          f.push(snap({ at: i, hit: best, hl: [o.op === "max" ? "pub fn get_max_key" : "pub fn get_min_key"], say: `${word[0].toUpperCase()}${word.slice(1)} broj je ${counts.get(best)}, i vraća se ${quoted(best)}.` }));
          return;
        }
        if (o.op === "inc") {
          const old = counts.get(o.key) ?? 0;
          counts.set(o.key, old + 1);
          f.push(snap({ at: i, now: o.key, hl: ["or_insert(0) += 1"], say: `${opCode(o)}: ${old ? `broj raste sa ${old} na ${old + 1}` : "ključ je nov, kreće od 0 i odmah postaje 1"}. ${tell("inc", "Jedna pretraga mape i ništa više.")}` }));
          return;
        }
        const left = counts.get(o.key) - 1;
        counts.set(o.key, left);
        f.push(snap({ at: i, now: o.key, hl: ["*count -= 1"], say: `${opCode(o)}: broj pada na ${left}.${left ? "" : " Ključ sa nulom ne sme da ostane, jer bi bio najmanji."}` }));
        if (!left) { counts.delete(o.key); f.push(snap({ at: i, hl: ["self.counts.remove(&key)"], say: `Ključ ${quoted(o.key)} se briše iz mape.` })); }
      });
      f.push(snap({ answer: done(out), hl: ["pub struct AllOne"], say: `Odgovori: ${answerText(out)}. Promene su bile jeftine, a svako pitanje je prošlo kroz sve ključeve.` }));
      return f;
    },
    draw(f, { ops }) {
      const m = [...strip(f, ops), label("name", 112, "counts: ključ → broj")], w = 104, n = Math.max(f.counts.length, 1);
      f.counts.forEach(([k, c], s) => m.push(mark.cell("k" + k, spot(n, w, 10, s), 134, w, 46, `${k}: ${c}`, { size: 16, state: k === f.hit ? "found" : f.scan ? "compare" : k === f.now ? (c ? "active" : "compare") : "idle" })));
      if (!f.counts.length) m.push(mark.cell("none", spot(1, w, 0, 0), 134, w, 46, "prazna", { size: 14, state: "ghost" }));
      return m;
    },
  };

  // ---------- 2. uređen skup ----------
  const ordered = {
    id: "skup", tab: "2. Mapa i uređen skup", name: "Mapa i uređen skup", file: "ordered_set", title: "Parovi (broj, ključ) stalno poređani", height: 290,
    time: "O(log n)", space: "O(n)",
    lead: "Uz mapu stoji i <code>BTreeSet</code> parova (broj, ključ). On je uvek uređen po broju, pa su najmanji i najveći na krajevima. Svaka promena briše stari par i upisuje novi.",
    pro: "Redosled održava gotova struktura; radi i kad se broj menja za bilo koliko", con: "Svaka promena dvaput prolazi kroz stablo i poredi tekstove",
    why: [["Prednost", "Ne smeta mu ni skok broja za 100, a poslednja dva rešenja to ne podnose."], ["Mana", "Plaća uređenje svih ključeva, a pita se samo za krajeve."]],
    article: [
      ["Ideja", `<p>Pitanja traže krajeve redosleda, pa neka redosled stalno postoji. ${concept("btreeset", "BTreeSet")} čuva parove (broj, ključ), poređane prvo po broju, a kod istog broja po ključu. Prvi par je najmanji, a poslednji najveći.</p><p>Mapa je i dalje potrebna: da bi se stari par obrisao, mora da se zna koji je broj u njemu.</p>`],
      ["Zašto je par, a ne samo broj", `<p>Više ključeva ima isti broj, a skup ne prima duplikate. Kad je i ključ u paru, svi parovi su različiti. Druga mogućnost je <code>BTreeMap</code> broj → skup ključeva. Ona ima manje stablo, jer broji samo <b>različite</b> brojeve, ali uz svaki stoji još jedna heš tabela.</p>`],
      ["Zašto se par ne menja na mestu", `<p>Mesto u stablu zavisi od broja. Kad bi se broj promenio dok je par unutra, stablo bi bilo pogrešno uređeno i pretraga ga više ne bi nalazila. Zato Rust i ne daje <code>&amp;mut</code> na element skupa: stari par izađe, promeni se, i uđe ponovo.</p>`],
      ["Jedna kopija teksta", `
        <p>Tekst ključa treba i mapi i skupu. Dva <code>String</code>-a bi bila dve kopije, i novo zauzimanje memorije pri svakom upisu. Ovde je tekst u <code>Rc&lt;str&gt;</code>: postoji jednom, a obe strukture su njegovi vlasnici. <code>Rc::clone</code> samo poveća brojač. Vidi ${concept("rc-i-refcell", "Rc and RefCell")}.</p>
        <p><code>get_key_value</code> uz broj vraća i ključ koji već stoji u mapi, pa se od njega pravi novi vlasnik, a pristigli <code>String</code> se odbaci.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> promena je O(log n), po jedno brisanje i upis u stablo. Pitanje je takođe O(log n), jer se do kraja silazi od korena; za 10.000 ključeva to je nekoliko nivoa.</p>
        <p><b>Memorija, O(n)</b>: mapa, stablo, i jedan tekst po ključu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>HashMap&lt;Rc&lt;str&gt;, i32&gt;</code> se pretražuje običnim <code>&amp;str</code>, jer <code>Rc&lt;str&gt;</code> ume da se pozajmi kao <code>str</code>. Zato pretraga ne pravi novi <code>Rc</code>.</li>
        <li><code>BTreeSet::remove(&amp;entry)</code> traži ceo par, pa se on pravi jednom, a posle mu se samo promeni broj.</li>
        <li><code>first</code> i <code>last</code> čitaju krajeve bez vađenja.</li></ul>`],
    ],
    frames({ ops }) {
      const counts = new Map(), out = ops.map(() => null), tell = teller();
      const sorted = () => [...counts].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
      const snap = (o) => ({ counts: [...counts], set: sorted(), out: [...out], ...o });
      const f = [snap({ at: -1, hl: ["by_count: BTreeSet::new()"], say: "Dve prazne strukture. Mapa zna broj svakog ključa, a skup drži parove (broj, ključ) poređane po broju." })];
      ops.forEach((o, i) => {
        if (asks(o)) {
          const hl = [o.op === "max" ? "self.by_count.last()" : "self.by_count.first()"], pair = o.op === "max" ? sorted().at(-1) : sorted()[0];
          out[i] = pair?.[0] ?? "";
          f.push(snap({ at: i, hit: pair?.[0], hl, say: pair ? `${opCode(o)}: ${o.op === "max" ? "poslednji" : "prvi"} par je ${code(`(${pair[1]}, ${pair[0]})`)}, pa je odgovor ${quoted(pair[0])}. ${tell("end", "Ostali parovi se ne gledaju.")}` : `${opCode(o)}: skup je prazan, odgovor je prazan tekst.` }));
          return;
        }
        const old = counts.get(o.key) ?? 0, now = old + (o.op === "inc" ? 1 : -1);
        if (old) f.push(snap({ at: i, old: o.key, hl: [o.op === "inc" ? "self.change(key, old, old + 1)" : "self.change(Rc::clone(key), old, old - 1)", "self.by_count.remove(&entry)"], say: `${opCode(o)}: mapa kaže da je broj ${old}, pa se zna koji par izlazi iz skupa: ${code(`(${old}, ${o.key})`)}. ${tell("why", "Bez mape bi taj par morao da se traži kroz ceo skup.")}` }));
        if (now) counts.set(o.key, now); else counts.delete(o.key);
        f.push(snap({ at: i, now: o.key, hl: now ? ["self.by_count.insert(entry)", "self.counts.insert(Rc::clone(&entry.1), new)", ...(old ? [] : ["None => (Rc::from(key), 0)"])] : ["self.counts.remove(&entry.1)"], say: now ? `${old ? "" : `${opCode(o)}: ključ je nov. `}Par ${code(`(${now}, ${o.key})`)} ulazi na svoje mesto po redu. ${tell("log", "Stablo ga nalazi u O(log n) poređenja, a menja se i broj u mapi.")}` : `Broj je pao na nulu, pa se ključ briše i iz mape, a nov par se ne upisuje.` }));
      });
      f.push(snap({ answer: done(out), hl: ["pub struct AllOne"], say: `Odgovori: ${answerText(out)}. Pitanja čitaju samo kraj, a promene plaćaju uređenje.` }));
      return f;
    },
    draw(f, { ops }) {
      const w = 116, g = 10, n = Math.max(f.counts.length, 1), m = [...strip(f, ops), label("a", 100, "counts: ključ → broj"), label("b", 192, "by_count: (broj, ključ), od najmanjeg ka najvećem")];
      const look = (k) => ({ size: 14, state: k === f.hit ? "found" : k === f.old ? "compare" : k === f.now ? "active" : "idle" });
      f.counts.forEach(([k, c], s) => m.push(mark.cell("k" + k, spot(n, w, g, s), 114, w, 38, `${k}: ${c}`, { ...look(k), ...(k === f.hit ? { state: "idle" } : {}) })));
      f.set.forEach(([k, c], s) => m.push(mark.cell("s" + k, spot(n, w, g, s), 208, w, 42, `(${c}, ${k})`, look(k))));
      if (!f.counts.length) m.push(mark.cell("n1", spot(1, w, 0, 0), 114, w, 38, "prazna", { size: 14, state: "ghost" }), mark.cell("n2", spot(1, w, 0, 0), 208, w, 42, "prazan", { size: 14, state: "ghost" }));
      return m;
    },
  };

  /** Red sa podacima o ključevima, zajednički za poslednja dva rešenja. */
  const itemRow = (f, y, title, text) => {
    const w = 116, g = 8, n = Math.max(f.items.length, 1);
    return [label("il", y - 12, title), ...f.items.map((it, s) => mark.cell("i" + it.key, spot(n, w, g, s), y, w, 30, text(it), { size: 13, state: it.key === f.now ? "active" : it.key === f.other ? "compare" : "idle" })),
      ...(f.items.length ? [] : [mark.cell("inone", spot(1, w, 0, 0), y, w, 30, "prazno", { size: 13, state: "ghost" })])];
  };
  /** Isto kao `free.pop()` ili mesto na kraju. */
  const slot = (list, free) => (free.length ? free.pop() : list.length);

  // ---------- 3. lista grupa ----------
  const groupList = {
    id: "grupe", tab: "3. Lista grupa", name: "Dvostruko povezana lista grupa", file: "group_list", title: "Grupa za svaki broj, a susedne su povezane", height: 420,
    time: "O(1)", space: "O(n)",
    lead: "Ključevi sa istim brojem su jedna grupa. Grupe su u dvostruko povezanoj listi, po broju, i zatvorene u krug kroz čuvara sa brojem 0. Promena za jedan premešta ključ u susednu grupu, ili pravi novu tačno između.",
    pro: "Sva četiri poziva O(1); klasično rešenje ovog zadatka", con: "Najviše koda, a svaka grupa ima svoj niz u memoriji",
    why: [["Prednost", "Ništa se ne traži: susedna grupa je na jednoj vezi."], ["Mana", "Veze u oba smera, mesta u grupi i brisanje praznih grupa moraju stalno da se slažu."]],
    article: [
      ["Ideja", `
        <p>Uređen skup iz prethodnog rešenja radi više nego što treba. Brojevi ne skaču, nego idu korak po korak, pa ključ može samo u <b>susednu</b> grupu. Za to nije potrebna pretraga, nego veza ka susedu.</p>
        <p>Zato: grupa za svaki broj koji postoji, a grupe u ${concept("dvostruko-povezana-lista", "dvostruko povezanoj listi")}, poređane po broju. Mapa kaže gde je ključ, a ključ zna svoju grupu.</p>`],
      ["Zašto je nova grupa uvek sused", `
        <p>Tvrdnja koja stalno važi: brojevi grupa strogo rastu duž liste, i nijedna grupa nije prazna. Neka ključ iz grupe sa brojem c dobije <code>inc</code>, a sledeća grupa ima broj d. Pošto brojevi strogo rastu, d ≥ c + 1.</p>
        <ul><li>Ako je d = c + 1, to je tražena grupa.</li>
        <li>Ako je d &gt; c + 1, grupa c + 1 ne postoji nigde u listi, jer bi morala da stoji između c i d. Nova se umeće baš tu, i brojevi opet strogo rastu.</li></ul>
        <p>Za <code>dec</code> važi isto u suprotnom smeru. Najmanji broj je zato uvek posle čuvara, a najveći pred njim.</p>`],
      ["Čuvar ima broj 0, i to nije slučajno", `
        <p><code>groups[0]</code> je ${concept("cuvar-na-pocetku-liste", "čuvar")}: lista je krug kroz njega, pa svaka grupa ima oba suseda. Broj 0 mu daje i pravo značenje: tu su „ključevi kojih nema“.</p>
        <ul><li>Nov ključ polazi od čuvara, i traži se grupa 1 odmah iza njega. To je isti kod kao za postojeći.</li>
        <li>Najvećoj grupi je sledeći čuvar. Njegov broj 0 nikad nije c + 1, pa se uvek pravi nova grupa.</li>
        <li>Prazna struktura je sam čuvar, a on nema članova, pa je odgovor prazan tekst.</li></ul>`],
      ["Vađenje iz grupe u O(1)", `
        <p>Članovi grupe su u običnom nizu. Da se ključ ne bi tražio, on pamti svoje mesto <code>at</code>. ${concept("swap-remove", "swap_remove")} na upražnjeno mesto dovede poslednjeg člana, pa se samo njemu promeni <code>at</code>. Redosled u grupi nije važan, jer su svi članovi jednako dobar odgovor. Isti postupak je u zadatku ${problem("0380", "insert_delete_getrandom_o1", "zadatak", "380")}.</p>
        <p>Grupa bi mogla da bude i <code>HashSet</code> ključeva, kako se obično piše. Tada svaka promena hešira tekst još dvaput, za izlazak i za ulazak.</p>`],
      ["Grupa koja ostane prazna", `
        <p>Čim iz grupe ode poslednji ključ, ona izlazi iz liste: susedi se povežu jedan sa drugim. Njeno mesto u nizu <code>groups</code> ide na spisak slobodnih, i uzima ga sledeća nova grupa. Bez toga bi niz rastao sa svakim pozivom.</p>
        <p>Nova grupa se pravi <b>pre</b> nego što ključ ode iz stare. Obrnuto bi stara mogla da nestane, pa se ne bi znalo iza koje se nova umeće.</p>`],
      ["Ko je vlasnik teksta", `
        <p>Tekst treba na dva mesta: mapi za pretragu, a grupi da bi mogla da odgovori. <code>Rc&lt;str&gt;</code> ga čuva jednom, sa dva vlasnika. Kad ključ nestane, mapa odbaci svog, a drugi ostaje u <code>items</code> dok to mesto ne uzme nov ključ. Oslobođenih mesta nema više nego što je najviše bilo ključeva odjednom.</p>
        <p>Grupe i ključevi nisu u <code>Rc</code>: vlasnik svih je po jedan <code>Vec</code>, a veze su indeksi. Zato nema ni <code>RefCell</code> ni <code>unsafe</code>, kao u zadatku ${problem("0146", "lru_cache", "lista", "LRU Cache")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1) u proseku po pozivu:</b> jedna pretraga mape i stalan broj izmena. „U proseku“ je zbog mape, zbog povremenog rasta nizova i zbog njihovog smanjivanja.</p>
        <p><b>Memorija, O(n).</b> Nepraznih grupa ima najviše koliko i ključeva. Ali niz u grupi se posle vađenja ne smanjuje sam. Kad bi po jedan ključ ostao u mnogo nekad velikih grupa, zauzeto bi bilo mnogo više od n mesta. Zato <code>leave</code> vrati višak čim je niz više od četiri puta prevelik.</p>`],
    ],
    frames({ ops }) {
      const map = new Map(), items = [], groups = [{ count: 0, members: [], prev: 0, next: 0 }], freeItems = [], freeGroups = [], out = ops.map(() => null), tell = teller();
      const chain = () => { const list = [0]; for (let g = groups[0].next; g; g = groups[g].next) list.push(g); return list.map((id) => ({ id, count: groups[id].count, members: groups[id].members.map((i) => items[i].key) })); };
      const snap = (o) => ({ chain: chain(), items: [...map.values()].map((i) => ({ ...items[i] })), out: [...out], ...o });
      const addAfter = (prev, count) => { const next = groups[prev].next, g = slot(groups, freeGroups); groups[g] = { count, members: [], prev, next }; groups[prev].next = g; groups[next].prev = g; return g; };
      const join = (i, g) => { items[i].group = g; items[i].at = groups[g].members.length; groups[g].members.push(i); };
      /** Vraća da li je grupa nestala i koji je ključ premešten na upražnjeno mesto. */
      const leave = (i) => {
        const { group: g, at } = items[i], list = groups[g].members, last = list.pop();
        let moved = null;
        if (last !== i) { list[at] = last; items[last].at = at; moved = items[last].key; }
        if (!list.length) { groups[groups[g].prev].next = groups[g].next; groups[groups[g].next].prev = groups[g].prev; freeGroups.push(g); }
        return { empty: !list.length, moved };
      };
      const left = (r, g, count) => `${r.moved ? ` Na njegovo mesto u staroj grupi dolazi poslednji član, ${quoted(r.moved)}, i pamti novo mesto.` : ""}${r.empty ? ` Grupa sa brojem ${count} je ostala prazna, pa izlazi iz liste${tell("empty", `: njeni susedi se povežu, a mesto ${code(`groups[${g}]`)} čeka novu grupu`)}.` : ""}`;
      const f = [snap({ at: -1, hl: ["groups: vec![guard]"], say: "U listi je samo čuvar, grupa sa brojem 0, koji pokazuje sam na sebe. Posle njega će stajati grupa sa najmanjim brojem, a pred njim, preko luka, ona sa najvećim." })];
      ops.forEach((o, i) => {
        if (asks(o)) {
          const g = o.op === "max" ? groups[0].prev : groups[0].next, hl = [o.op === "max" ? "self.any_key(self.groups[0].prev)" : "self.any_key(self.groups[0].next)"];
          out[i] = g ? items[groups[g].members[0]].key : "";
          f.push(snap({ at: i, hit: out[i], seenGroup: g, hl, say: g ? `${opCode(o)}: grupa ${o.op === "max" ? "pred čuvarom" : "posle čuvara"} ima broj ${groups[g].count}. Vraća se njen prvi član, ${quoted(out[i])}.${groups[g].members.length > 1 ? " Svaki drugi član bi bio jednako tačan." : ""}` : `${opCode(o)}: ${o.op === "max" ? "pred čuvarom" : "posle čuvara"} je opet čuvar, dakle grupa nema. On nema članova, pa je odgovor prazan tekst.` }));
          return;
        }
        const up = o.op === "inc", known = map.get(o.key), from = known == null ? 0 : items[known].group, { count } = groups[from];
        const near = up ? groups[from].next : groups[from].prev, want = count + (up ? 1 : -1);
        if (!want) {
          f.push(snap({ at: i, now: o.key, target: near, hl: ["if count == 1 {"], say: `${opCode(o)}: ${quoted(o.key)} ima broj 1, a prethodnik njegove grupe je čuvar. Sledeći broj bi bio 0, pa ključ nestaje.` }));
          const r = leave(known);
          map.delete(o.key); freeItems.push(known);
          f.push(snap({ at: i, hl: ["self.map.remove(key.as_str())", ...(r.empty ? ["self.free_groups.push(group)"] : [])], say: `Ključ ${quoted(o.key)} izlazi iz grupe i iz mape.${left(r, from, count)}` }));
          return;
        }
        const exists = groups[near].count === want;
        f.push(snap({ at: i, now: known == null ? null : o.key, target: near, hl: up ? ["let from = known.map_or", "if self.groups[next].count == count + 1"] : ["if self.groups[prev].count == count - 1"], say: `${opCode(o)}: ${known == null ? "ključ je nov, pa polazi od čuvara, od broja 0" : `mapa vodi pravo do ključa, u grupi sa brojem ${count}`}. Treba grupa sa brojem ${want}, a ${near ? `${up ? "sledeća" : "prethodna"} ima ${groups[near].count}` : `${up ? "sledeći" : "prethodni"} u krugu je čuvar, sa brojem 0`}. ${exists ? "To je tražena grupa." : tell("near", `Brojevi u listi strogo rastu, pa grupe ${want} nema nigde.`, `Grupe ${want} nema.`)}` }));
        let to = near;
        if (!exists) {
          to = addAfter(up ? from : near, want);
          f.push(snap({ at: i, now: known == null ? null : o.key, target: to, hl: [up ? "self.add_group_after(from, count + 1)" : "self.add_group_after(prev, count - 1)", "self.groups[prev].next = group", "self.groups[next].prev = group"], say: `Nova grupa sa brojem ${want} se umeće odmah ${up ? "iza" : "ispred"} ${from ? `grupe ${count}` : "čuvara"}. ${tell("links", "Menjaju se samo veze dva suseda, ma koliko grupa bilo u listi.")}` }));
        }
        let r = null, item = known;
        if (known != null) r = leave(known);
        else { item = slot(items, freeItems); items[item] = { key: o.key, group: 0, at: 0 }; map.set(o.key, item); }
        join(item, to);
        f.push(snap({ at: i, now: o.key, target: to, hl: ["members.push(item)", ...(r ? ["members.swap_remove(at)"] : ["self.map.insert(shared, item)"]), ...(r?.empty ? ["self.free_groups.push(group)"] : [])], say: `${quoted(o.key)} ulazi u grupu sa brojem ${want}, na kraj njenog niza.${r ? left(r, from, count) : tell("rc", " Tekst je zauzet jednom, a dele ga mapa i niz <code>items</code>.")}` }));
      });
      f.push(snap({ answer: done(out), hl: ["pub struct AllOne"], say: `Odgovori: ${answerText(out)}. Nijedan poziv nije prolazio kroz listu: gledao je samo jednog suseda ili jedan kraj.` }));
      return f;
    },
    draw(f, { ops }) {
      const GW = 60, BW = 88, G = 22, y = 146, total = GW + (f.chain.length - 1) * (BW + G), x0 = (W - total) / 2;
      const x = (s) => (s ? x0 + GW + G + (s - 1) * (BW + G) : x0), width = (s) => (s ? BW : GW), m = [...strip(f, ops), label("gl", 92, "groups: lista po broju, zatvorena u krug kroz čuvara")];
      f.chain.forEach((g, s) => {
        const h = 32 + Math.max(g.members.length, s ? 1 : 0) * 27, state = g.id === f.target ? "compare" : g.id === f.seenGroup ? "active" : s ? "idle" : "seen";
        m.push(mark.cell("g" + g.id, x(s), y, width(s), h, "", { state, sub: s ? `groups[${g.id}]` : "" }), mark.text("gt" + g.id, x(s) + width(s) / 2, y + 20, s ? `broj ${g.count}` : "čuvar 0", { anchor: "middle", size: 12, cls: "strong" }));
        g.members.forEach((k, j) => m.push(mark.cell("k" + k, x(s) + 7, y + 30 + j * 27, BW - 14, 24, k, { size: 14, state: k === f.hit ? "found" : k === f.now ? "active" : "seen" })));
        if (s + 1 < f.chain.length) {
          const a = x(s) + width(s) + 2, b = x(s + 1) - 2, to = f.chain[s + 1].id;
          m.push(mark.link("nx" + g.id, a, y + 10, b, y + 10, { arrow: true }), mark.link("pv" + to, b, y + 23, a, y + 23, { arrow: true }));
        }
      });
      const last = f.chain.length - 1;
      if (last) m.push(mark.arc("wrap", x(0) + GW / 2, x(last) + BW / 2, y - 3, { lift: 30 }));
      return [...m, ...itemRow(f, 378, "items: ključ, grupa i mesto u njoj", (it) => `${it.key}: g${it.group}, ${it.at}`)];
    },
  };

  // ---------- 4. blokovi u nizu ----------
  const blocksScene = {
    id: "blokovi", tab: "4. Niz sa blokovima", name: "Uređen niz sa blokovima", file: "sorted_blocks", best: true, technique: ["Swapping to the block edge"], title: "Zameni se sa ivicom bloka, pa pomeri ivicu", height: 320,
    time: "O(1)", space: "O(n)",
    lead: "Svi ključevi su u jednom nizu, od najvećeg broja ka najmanjem. Jednaki brojevi zauzimaju uzastopna mesta, jedan blok. <code>inc</code> zameni ključ sa prvim u bloku i pomeri granicu za jedno mesto, pa ključ pređe u susedni blok, a niz ostane uređen.",
    pro: "Sva četiri poziva O(1), bez liste i bez posebnog niza za svaku grupu", con: "Radi samo dok se broj menja za jedan; za nekoliko ključeva je obična mapa brža",
    why: [["Zašto je izabrano", "Ista složenost kao lista grupa, a kraće: niz je već uređen, pa susedi ne moraju da se povezuju."], ["Zamka", "Posle zamene se mesto menja i onom drugom ključu."]],
    article: [
      ["Ideja", `
        <p>Lista grupa čuva redosled vezama. Isto može i samim položajem: ključevi stoje u nizu <code>order</code>, od najvećeg broja ka najmanjem. Najveći je tada prvi, a najmanji poslednji.</p>
        <p>Obično je uređen niz skup za izmene, jer umetanje pomera sve iza. Ovde nije. Broj se menja za jedan, a među jednakima redosled nije važan. Zato je dovoljna <b>jedna zamena</b>, i jedna pomerena granica:</p>
        <pre>broj    3 | 2  2  2  2 | 1
ključ   a | b  c  d  e | f       inc(d)
        a | d  c  b  e | f       d se menja sa prvim u bloku
        a  d | c  b  e | f       granica ide za jedno mesto udesno</pre>
        <p>Ključ d sada pripada bloku sa brojem 3, iako se posle zamene nije pomerio.</p>`],
      ["Zašto niz ostaje uređen", `
        <p>Zamena je između dva ključa sa istim brojem, pa niz brojeva posle nje izgleda isto. Zatim prvom u bloku broj c poraste na c + 1. Levo od njega su brojevi veći od c, dakle bar c + 1, a desno najviše c. Zato je i dalje na pravom mestu.</p>
        <p>Iz istog razloga je cilj uvek sused. Ako levi blok ima broj c + 1, samo mu se desna granica pomeri za jedan. Ako ima veći, bloka c + 1 nema nigde, pa nov nastaje baš na tom mestu. Za <code>dec</code> je sve isto, sa desnom ivicom.</p>`],
      ["Gde su susedni blokovi", `
        <p>Blokovi nisu povezani. Levi sused bloka je blok ključa koji stoji na mestu <code>start − 1</code>, a desni na mestu <code>end</code>. Niz već zna redosled, pa nema ni veza koje mogu da se pokvare, ni čuvara. Krajevi se sami rešavaju: <code>checked_sub</code> za mesto pre nule daje <code>None</code>, a isto daje i <code>get</code> iza kraja niza.</p>`],
      ["Nov ključ i brisanje", `
        <ul><li><b>Nov ključ</b> ima broj 1, najmanji mogući, pa ide na kraj niza. Ako poslednji blok ima broj 1, proširi se; inače nastaje nov.</li>
        <li><b>Brisanje</b> važi samo za broj 1. Taj blok je poslednji u nizu, pa je ključ posle zamene sa desnom ivicom na samom kraju, i dovoljan je <code>pop</code>.</li>
        <li><b>Prazan blok</b> ima <code>start == end</code>. Njegovo mesto u nizu <code>blocks</code> ide na spisak slobodnih, i često ga odmah uzme blok koji u istom pozivu nastaje.</li>
        <li><b>Prazna struktura</b> je prazan <code>order</code>, pa <code>first</code> i <code>last</code> vraćaju <code>None</code>, a odgovor je prazan tekst.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Zamena menja mesto dvojici.</b> Ko upiše <code>place</code> samo ključu iz poziva, drugom ostavi staro mesto, i greška se vidi tek mnogo kasnije.</li>
        <li><b>Redosled upisa u <code>swap_to</code>.</b> Kad je ključ već na ivici, <code>other</code> i <code>item</code> su isti ključ. Mesto ključa iz poziva se zato upisuje poslednje.</li>
        <li><b>Mapa ne pokazuje na mesto u nizu, nego na red u <code>items</code>.</b> Da pokazuje pravo na mesto, svaka zamena bi tražila još dva heširanja teksta.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(1) u proseku po pozivu:</b> jedna pretraga mape, jedna zamena i nekoliko izmena brojeva. „U proseku“ je zbog mape i zbog povremenog rasta nizova.</p>
        <p><b>Memorija, O(n):</b> na 64-bitnom računaru po ključu 32 bajta u <code>items</code> i 8 u <code>order</code>, uz mapu i jedan tekst. Blok ima 24 bajta, a grupa iz liste 48 i još svoj niz članova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Block { count, start, .. } = self.blocks[block];</code> kopira samo ta dva broja, pa posle toga <code>self</code> sme da se menja.</li>
        <li>Tekst je u <code>Rc&lt;str&gt;</code>, sa dva vlasnika: ključ mape i polje u <code>items</code>. Pretraga ide sa <code>key.as_str()</code>, bez novog zauzimanja. Ako struktura treba da ide u drugu nit, umesto <code>Rc</code> stoji <code>Arc</code>.</li>
        <li><code>store</code> je obična funkcija, a ne metoda, jer dobija dva različita polja kao <code>&amp;mut</code>. Metoda sa <code>&amp;mut self</code> bi pozajmila celu strukturu.</li></ul>`],
    ],
    frames({ ops }) {
      const map = new Map(), items = [], order = [], blocks = [], freeItems = [], freeBlocks = [], out = ops.map(() => null), tell = teller();
      const live = () => [...new Set(order.map((i) => items[i].block))].filter((b) => b != null && blocks[b].end > blocks[b].start).map((id) => ({ id, ...blocks[id] }));
      const snap = (o) => ({ order: order.map((i) => items[i].key), blocks: live(), items: [...map.values()].map((i) => ({ ...items[i] })), out: [...out], ...o });
      /** Vraća da li je blok nov. */
      const settle = (i, beside, count) => {
        const { place } = items[i], other = order[beside], b = other == null || other === i ? null : items[other].block;
        if (b != null && blocks[b].count === count) { blocks[b].start = Math.min(blocks[b].start, place); blocks[b].end = Math.max(blocks[b].end, place + 1); items[i].block = b; return false; }
        const id = slot(blocks, freeBlocks);
        blocks[id] = { count, start: place, end: place + 1 }; items[i].block = id;
        return true;
      };
      const f = [snap({ at: -1, hl: ["order: Vec::new()", " blocks: Vec::new()"], say: "Prazan niz. U njemu će ključevi stajati od najvećeg broja ka najmanjem, a blok pamti koja mesta zauzimaju ključevi sa istim brojem." })];
      ops.forEach((o, i) => {
        if (asks(o)) {
          const at = o.op === "max" ? order[0] : order.at(-1);
          out[i] = at == null ? "" : items[at].key;
          f.push(snap({ at: i, hit: out[i], hl: [o.op === "max" ? "self.order.first()" : "self.order.last()"], say: at == null ? `${opCode(o)}: niz je prazan, odgovor je prazan tekst.` : `${opCode(o)}: ${o.op === "max" ? "prvi" : "poslednji"} u nizu je ${quoted(out[i])}, sa brojem ${blocks[items[at].block].count}. ${tell("end", "Niz je uređen, pa se drugi ne gledaju.")}` }));
          return;
        }
        const up = o.op === "inc", known = map.get(o.key);
        if (known == null) {
          const item = slot(items, freeItems), place = order.length;
          items[item] = { key: o.key, place, block: null }; map.set(o.key, item); order.push(item);
          f.push(snap({ at: i, now: o.key, hl: ["let item = self.add_item(key, place)", "self.order.push(item)"], say: `${opCode(o)}: ključ je nov. Broj 1 je najmanji mogući, pa je njegovo mesto kraj niza. ${tell("rc", "Tekst se zauzima jednom, a dele ga mapa i <code>items</code>.")}` }));
          const fresh = settle(item, place - 1, 1);
          f.push(snap({ at: i, now: o.key, target: items[item].block, hl: ["self.settle(item, place.checked_sub(1), 1)", fresh ? "let block = store" : "near.end = near.end.max(place + 1)"], say: fresh ? `${place ? "Levi sused ima veći broj" : "Levog suseda nema"}, pa nastaje nov blok sa brojem 1, od samo jednog mesta.` : "Levi sused već ima broj 1, pa se njegov blok samo produži za jedno mesto." }));
          return;
        }
        const b = items[known].block, { count, start, end } = blocks[b], edge = up ? start : end - 1, { place } = items[known], other = order[edge], single = end - start === 1;
        f.push(snap({ at: i, now: o.key, other: other === known ? null : items[other].key, target: b, hl: [up ? "let Block { count, start, .. }" : "let Block { count, end, .. }"], say: `${opCode(o)}: ${quoted(o.key)} je na mestu ${place}, u bloku sa brojem ${count}. ${single ? "U bloku je jedini, pa je već na ivici." : other === known ? `Već je ${up ? "prvi" : "poslednji"} u bloku, pa zamena ne treba.` : `Broj ide ${up ? "naviše, pa mora na levu ivicu" : "naniže, pa mora na desnu ivicu"} bloka, gde je ${quoted(items[other].key)}.`}` }));
        if (other !== known) {
          [order[place], order[edge]] = [other, known]; items[other].place = place; items[known].place = edge;
          f.push(snap({ at: i, now: o.key, other: items[other].key, target: b, hl: ["self.order.swap(place, target)", "self.items[other].place = place", "self.items[item].place = target"], say: `Zamene mesta. ${tell("swap", "Oba imaju isti broj, pa je niz i dalje uređen. Novo mesto se upisuje i jednom i drugom.")}` }));
        }
        if (up) blocks[b].start++; else blocks[b].end--;
        if (blocks[b].start === blocks[b].end) freeBlocks.push(b);
        const edgeLine = up ? "self.blocks[block].start += 1" : "self.blocks[block].end -= 1";
        if (!up && count === 1) {
          order.pop(); map.delete(o.key); freeItems.push(known);
          f.push(snap({ at: i, hl: [edgeLine, "self.order.pop()", "self.map.remove(key.as_str())"], say: `Broj bi pao na nulu, pa ključ nestaje. ${tell("pop", "Blok sa brojem 1 je uvek poslednji, pa je ključ na samom kraju niza i dovoljan je <code>pop</code>.", "Skida se sa kraja niza.")}${single ? " Blok je ostao prazan i njegovo mesto je slobodno." : ""}` }));
          return;
        }
        const want = count + (up ? 1 : -1), fresh = settle(known, up ? start - 1 : end, want), now = items[known].block;
        f.push(snap({ at: i, now: o.key, target: now, hl: [edgeLine, ...(fresh ? ["let block = store"] : [up ? "near.end = near.end.max(place + 1)" : "near.start = near.start.min(place)"])], say: `${single ? `Blok sa brojem ${count} je ostao prazan. ` : `Granica se pomera za jedno mesto, i ${quoted(o.key)} više nije u bloku ${count}. `}${fresh ? `${tell("fresh", `Pored nema bloka sa brojem ${want}, a niz je uređen, pa ga nema nigde. Nastaje nov, baš na ovom mestu`, `Nastaje nov blok sa brojem ${want}`)}${now === b ? `, i uzima upravo oslobođen red ${code(`blocks[${b}]`)}` : ""}.` : `Susedni blok već ima broj ${want} i produži se preko tog mesta.`} ${tell("still", "Ključ se pritom ne pomera.")}` }));
      });
      f.push(snap({ answer: done(out), hl: ["pub struct AllOne"], say: `Odgovori: ${answerText(out)}. Svaka promena je bila najviše jedna zamena i jedna pomerena granica, bez obzira na broj ključeva.` }));
      return f;
    },
    draw(f, { ops }) {
      const w = 96, g = 12, y = 126, n = Math.max(f.order.length, 1), x = (s) => spot(n, w, g, s), m = [...strip(f, ops), label("ol", 92, "order: od najvećeg broja ka najmanjem")];
      f.order.forEach((k, s) => m.push(mark.text("p" + s, x(s) + w / 2, 119, s, { anchor: "middle", cls: "label", size: 13 }), mark.cell("k" + k, x(s), y, w, 40, k, { size: 17, state: k === f.hit ? "found" : k === f.now ? "active" : k === f.other ? "compare" : "idle" })));
      f.blocks.forEach((b) => m.push(mark.cell("b" + b.id, x(b.start), y + 46, (b.end - b.start) * (w + g) - g, 28, `broj ${b.count}`, { size: 14, sub: `blocks[${b.id}]`, state: b.id === f.target ? "active" : "seen" })));
      if (!f.order.length) m.push(mark.cell("none", x(0), y, w, 40, "prazan", { size: 14, state: "ghost" }));
      return [...m, ...itemRow(f, 268, "items: ključ, mesto u order i blok", (it) => `${it.key}: ${it.place}, ${it.block == null ? "–" : "b" + it.block}`)];
    },
  };

  LC.start({
    number: 432, title: "All O`one Data Structure", difficulty: "Teško", url: "https://leetcode.com/problems/all-oone-data-structure/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "najcesci-uz-promene",
      summary: "Brojač tekstova koji u svakom trenutku zna ključ sa najvećim i sa najmanjim brojem, sa svim pozivima u O(1).",
      topics: ["Hash table", "Linked list"],
      techniques: ["Swapping to the block edge", "Counting", "Dummy head node"],
      structures: ["HashMap", "BTreeSet", "Balanced tree", "Doubly linked list", "Vec"],
      rust: ["Rc and RefCell", "entry", "impl and methods", "let else", "max_by_key", "swap_remove"],
    },
    input: {
      fields: [{ id: "ops", label: "pozivi", size: 64 }],
      presets: [
        { label: "Nova grupa u sredini, brisanje", values: { ops: "max inc(a) inc(b) inc(a) inc(a) max min dec(a) inc(c) dec(b) dec(c) min" } },
        { label: "LeetCode 1", values: { ops: "inc(hello) inc(hello) max min inc(leet) max min" } },
        { label: "Isti brojevi", values: { ops: "inc(a) inc(b) inc(c) max min inc(b) max min dec(b) max min" } },
        { label: "Prazna, puna, pa prazna", values: { ops: "max min inc(a) dec(a) max inc(a) min" } },
        { label: "Stepenice", values: { ops: "inc(a) inc(b) inc(b) inc(c) inc(c) inc(c) dec(c) inc(a) max min" } },
      ],
      parse({ ops }) {
        const list = [], counts = new Map();
        const rest = ops.replace(/(inc|dec)\s*\(\s*"?([a-z]+)"?\s*\)|(max|min)(\s*\(\s*\))?/g, (_, op, key, ask) => {
          if (ask) { list.push({ op: ask }); return " "; }
          if (key.length > 5) throw new Error("Za prikaz ključ ima najviše 5 slova.");
          const now = (counts.get(key) ?? 0) + (op === "inc" ? 1 : -1);
          if (now < 0) throw new Error(`dec(${key}): ključ tada ne postoji, a zadatak to ne dozvoljava.`);
          if (now) counts.set(key, now); else counts.delete(key);
          if (counts.size > MAX_KEYS) throw new Error(`Za prikaz odjednom najviše ${MAX_KEYS} ključeva.`);
          list.push({ op, key });
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("pozivi: inc(k), dec(k), max i min, odvojeni razmakom; ključ je od malih slova.");
        if (!list.length || list.length > MAX_OPS) throw new Error(`pozivi: za prikaz od 1 do ${MAX_OPS}.`);
        return { ops: list };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), names = ["a", "b", "c", "kod", "e", "rust", "hello"].slice(0, 1 + r(7)), up = 3 + r(4), counts = new Map(), ops = [], n = 1 + r(MAX_OPS);
        while (ops.length < n) {
          const roll = r(10);
          if (roll < 2) { ops.push({ op: roll ? "max" : "min" }); continue; }
          if (roll < 2 + up || !counts.size) {
            const key = names[r(names.length)];
            if (!counts.has(key) && counts.size === MAX_KEYS) continue;
            counts.set(key, (counts.get(key) ?? 0) + 1); ops.push({ op: "inc", key });
            continue;
          }
          const key = [...counts.keys()][r(counts.size)], c = counts.get(key) - 1;
          if (c) counts.set(key, c); else counts.delete(key);
          ops.push({ op: "dec", key });
        }
        return { ops };
      },
      /** Nezavisno od scena: odgovor je tačan ako ključ ima najveći, odnosno najmanji broj. */
      valid: ({ ops }, ans) => ans.length === ops.length && accepted(ops).every((good, i) => (good ? good.includes(ans[i]) : ans[i] === null)),
    },
    scenes: [task, scan, ordered, groupList, blocksScene],
    compare: {
      nLabel: "različitih ključeva", race: [10, 100, 1000, 10000],
      layouts: [["mixed", "pola promena, pola pitanja"], ["updates", "jedno pitanje na hiljadu poziva"], ["skewed", "neki ključevi mnogo češći"]],
      benchNote: "Vreme je <b>po pozivu</b>, uz pravljenje i brisanje cele strukture. Svaki krug je 50.000 poziva, najviše što zadatak dozvoljava, sa drugačijim redosledom; ključevi imaju deset slova. Medijana 5 do 25 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: uređen niz sa blokovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const two = (v) => num(Math.round(v * 100) / 100);
        const kinds = { mixed: "pola pitanja", updates: "retka pitanja", skewed: "neki ključevi češći" };
        const against = (file) => Object.keys(kinds).flatMap((k) => { const rows = bench[k].filter((r) => r[file] < r.sorted_blocks * 0.95); return rows.length ? [`${kinds[k]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[file])} prema ${t(r.sorted_blocks)})`).join(", ")}`] : []; });
        const all = Object.values(bench).flat(), ratios = all.map((r) => r.group_list / r.sorted_blocks).sort((a, b) => a - b), big = at("mixed", 10000), rare = at("updates", 10000), list = against("group_list"), map = against("scan_counts");
        return `<p>Sva četiri poziva su O(1) u proseku, kao i kod liste grupa, ali bez veza i bez posebnog niza za svaku grupu. Sa 10.000 ključeva, kad je pola poziva pitanje, jedan poziv traje ${t(big.sorted_blocks)}.</p>
        <ul><li><b>Zašto ne samo mapa:</b> svako pitanje prolazi kroz sve ključeve. Za 10.000 ključeva i pola pitanja je ${t(big.scan_counts)} po pozivu, ${x(big.scan_counts, big.sorted_blocks)} puta duže.</li>
        <li><b>Zašto ne uređen skup:</b> na istom ulazu je ${x(big.ordered_set, big.sorted_blocks)} puta sporiji, a kad su skoro svi pozivi promene ${x(rare.ordered_set, rare.sorted_blocks)} puta, jer svaka promena dvaput menja stablo.</li>
        <li><b>Zašto ne lista grupa:</b> po brzini su blizu. Vreme liste je, po merenim ulazima, od ${two(ratios[0])} do ${two(ratios.at(-1))} vremena niza, a medijana je ${two(ratios[ratios.length >> 1])}. Kad je razlika tako mala, odlučuju i jednostavniji kod i manje memorije, a tu niz vodi. ${list.length ? `Lista je brža za više od 5 % ovde: ${list.join("; ")}.` : "Ni na jednom merenom ulazu lista nije brža za više od 5 %."}</li>
        <li><b>Gde izabrano gubi od obične mape za više od 5 %:</b> ${map.length ? map.join("; ") : "ni na jednom merenom ulazu"}. Mapa radi manje pri svakoj promeni, pa je bolja kad je ključeva svega nekoliko, ili kad se retko pita, a ključeva nije mnogo.</li></ul>`;
      },
      article: [
        ["Ko šta radi brzo", `
          <table><thead><tr><th>rešenje</th><th>promena</th><th>pitanje</th><th>redosled čuva</th></tr></thead><tbody>
          <tr><td>samo mapa</td><td>O(1)</td><td>O(n)</td><td>niko</td></tr>
          <tr><td>mapa i uređen skup</td><td>O(log n)</td><td>O(log n)</td><td>stablo</td></tr>
          <tr><td>lista grupa</td><td>O(1)</td><td>O(1)</td><td>veze među grupama</td></tr>
          <tr><td>niz sa blokovima</td><td>O(1)</td><td>O(1)</td><td>položaj u nizu</td></tr></tbody></table>
          <p>Poslednja dva koriste isto zapažanje: broj se menja za jedan, pa je cilj uvek sused. Razlikuju se po tome kako do suseda dolaze.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Pita se retko</b>, na primer jednom u minutu za prikaz: samo mapa. Najkraća je, i najjeftinija pri promeni.</li>
          <li><b>Broj skače za više od jedan</b>, na primer bajtovi po korisniku: mapa i uređen skup. Poslednja dva rešenja tada nisu O(1).</li>
          <li><b>Broj ide samo za jedan, a pita se stalno:</b> niz sa blokovima.</li>
          <li><b>Uz istu učestalost je važno i ko je skorije korišćen:</b> lista grupa, u kojoj je i svaka grupa lista po redu korišćenja. Zamena u nizu kvari redosled među jednakima.</li></ul>`],
        ["Prvih nekoliko, a ne samo prvi", `<p>Niz sa blokovima usput daje i više od traženog: prvih k mesta u <code>order</code> su k najčešćih ključeva, u svakom trenutku, bez ikakvog dodatnog posla. Mesto ključa u nizu je i njegov položaj na rang listi, s tim da jednaki dele mesto <code>start</code> svog bloka.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>BTreeMap</code> broj → skup ključeva.</b> Ista ideja kao uređen skup parova, sa manjim stablom i još jednom heš tabelom za svaki broj. Nije mereno.</li>
          <li><b>Lista grupa sa <code>Rc&lt;RefCell&gt;</code> i <code>Weak</code>.</b> Isto kao treće rešenje, samo sa pravim pokazivačima, brojanjem vlasnika i proverom pozajmica pri svakom pristupu.</li>
          <li><b>Dva hipa sa lenjim brisanjem.</b> Svaka promena ubacuje nov par, a zastareli se izbacuju tek na vrhu. O(log n) u proseku, a zastareli parovi se gomilaju ako se niko ne pita za taj kraj.</li>
          <li><b>Ključ u jednom broju.</b> Deset slova po 5 bita staje u <code>u64</code>, pa tekst ne bi morao ni da se zauzima. Važi samo za ovo ograničenje ključa, a ne menja ništa u redosledu.</li></ul>`],
      ],
    },
  });
})();
