// Collect changes, then apply: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 310;
  const report = (life, units, missed) => `${units.filter((u) => life[u.name] > 0).map((u) => `${u.name} ${life[u.name]}`).join(", ") || "niko"}; u prazno: ${missed}`;
  const fresh = (units) => Object.fromEntries(units.map((u) => [u.name, u.life]));

  /** Udarci redom. `alive` kaže da li udarač mora još da bude na tabli kad dođe na red (izmena usput). */
  const strikes = (units, alive) => {
    let life = fresh(units), missed = 0;
    const steps = [];
    units.forEach((u, i) => {
      const before = life, there = life[u.name] > 0;
      if (alive && !there) return steps.push({ u, i, kind: "out", before, after: life, missed });
      if (!u.hit) return steps.push({ u, i, kind: "rest", before, after: life, missed });
      const { target, power } = u.hit;
      if (!(life[target] > 0)) { missed++; return steps.push({ u, i, kind: "miss", before, after: life, missed }); }
      life = { ...life, [target]: Math.max(0, life[target] - power) };
      steps.push({ u, i, kind: life[target] ? "hit" : "fall", before, after: life, missed });
    });
    return { steps, life, missed };
  };
  const right = (units) => { const t = strikes(units, false); return report(t.life, units, t.missed); };

  // ---------- zajednički crtež ----------
  const X = (i) => 16 + i * 186, MID = (i) => X(i) + 85;
  /** Gore figure na tabli, ispod njih red radnog spiska (`low`), i strelica od reda `from` do mete. */
  const board = (f, input) => {
    const m = [label("bl", 16, 20, "tabla")];
    input.units.forEach((u, i) => {
      const life = f.hp[u.name], gone = life <= 0;
      m.push(...box(`u${i}`, { x: X(i), y: 30, w: 170, h: 74 }, gone ? `${u.name}: ispada` : `${u.name} ${life}`, { size: 16, lines: [u.hit ? `udara: ${u.hit.target} ${u.hit.power}` : "odmara se"], state: f.look?.[i] ?? (gone ? "ghost" : "idle") }));
    });
    (f.low ?? []).forEach((c, i) => { if (c) m.push(mark.cell(`w${i}`, X(i), 190, 170, 38, c.text, { size: 13, state: c.state })); });
    if (f.lowName) m.push(label("ll", 16, 250, f.lowName));
    if (f.from != null) {
      const to = input.units.findIndex((u) => u.name === f.to);
      if (to >= 0) m.push(mark.link("ar", MID(f.from), 187, MID(to), 108, { arrow: true, state: f.bad ? "compare" : "active" }));
    }
    if (f.out) m.push(mark.text("out", 16, 290, f.out, { size: 15, cls: "strong" }));
    if (f.missed != null) m.push(mark.text("miss", 744, 250, `u prazno: ${f.missed}`, { anchor: "end", size: 14, cls: "strong" }));
    return m;
  };
  const at = (input, name) => input.units.findIndex((u) => u.name === name);
  const mark1 = (input, name, state) => { const i = at(input, name); return i < 0 ? {} : { [i]: state }; };
  const what = (h) => `${h.target} ${h.power}`;
  const effect = (s) => {
    const { target, power } = s.u.hit, was = s.before[target];
    return s.kind === "miss" ? `${was === undefined ? `Figure ${code(target)} na tabli nema` : `${code(target)} je već ispala`}, pa udarac ide u prazno.`
      : s.kind === "fall" ? `${code(target)}: ${code(was)} života, a udarac skida ${code(power)}. Figura ispada.`
      : `${code(target)} pada sa ${code(was)} na ${code(s.after[target])}.`;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi udaraju u istom trenutku", height: H,
    lead: "Na tabli su figure, svaka sa svojim životom i metom. Runda je istovremena: ko padne, i dalje je stigao da udari.",
    article: [
      ["Šta se tačno traži", `
        <p><code>ana 6: boba 4</code> znači da Ana ima 6 života i udara Bobu snagom 4. Figura bez dela iza dve tačke se odmara. Kome život padne na nulu, ispada. Udarac na figuru koje više nema broji se kao udarac u prazno.</p>
        <p>Udarci stižu istovremeno. Za račun to znači da <b>ko koga udara</b> zavisi samo od table pre runde.</p>`],
      ["Zašto se ovo sreće i van igara", `
        <p>Isti oblik ima svaki posao u kome se kroz zbirku prolazi, a prolaz menja tu istu zbirku: isteklo članstvo koje gasi povezane naloge, zadatak koji otkazuje zavisne zadatke, račun koji pokriva dug sa drugog računa. Pitanje je uvek isto: vidi li obrada petog elementa ono što je uradila obrada prvog?</p>`],
      ["Šta kaže prevodilac", `
        <pre><code>for hit in board.values() {
    strike(board, hit);
}

error[E0502]: cannot borrow \`*board\` as mutable because it is
              also borrowed as immutable</code></pre>
        <p>Petlja drži mapu, a <code>strike</code> bi mogao da izbaci baš element na kome petlja stoji. Ali pored memorije tu je i pitanje značenja, i na njega prevodilac ne može da odgovori: da li se čita stara tabla ili nova.</p>`],
    ],
    frames(input) {
      const { units } = input, start = fresh(units), t = strikes(units, false), u = strikes(units, true), good = report(t.life, units, t.missed), other = report(u.life, units, u.missed);
      const f = [{ hp: start, say: `Figura na tabli: ${code(units.length)}. Uz ime je život, a ispod piše koga figura udara i koliko.` }];
      units.forEach((x, i) => { if (x.hit) f.push({ hp: start, look: { [i]: "active", ...mark1(input, x.hit.target, "compare") }, low: units.map((_, j) => (j === i ? { text: `na ${what(x.hit)}`, state: "active" } : null)), from: i, to: x.hit.target, say: `${code(x.name)} udara: ${code(what(x.hit))}. Život se još ne menja, jer se svi udarci zadaju istovremeno.` }); });
      f.push({ hp: t.life, look: Object.fromEntries(units.map((x, i) => [i, t.life[x.name] <= 0 ? "compare" : "found"])), missed: t.missed, say: `Kad stignu svi udarci, ostaje: ${code(good)}.` });
      f.push({ hp: t.life, missed: t.missed, out: good, answer: good, say: other === good ? "Na ovoj tabli bi isto izašlo i kad bi figure udarale jedna po jedna. To je slučajnost, a ne pravilo." : `Kad bi figure udarale jedna po jedna, i to po abecedi, izašlo bi ${code(other)}. Nije svejedno da li petlja čita staru ili već izmenjenu tablu.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. ključevi ----------
  const keys = {
    id: "kljucevi", tab: "1. Spisak ključeva", name: "Petlja po kopiranim ključevima", file: "by_keys", title: "Prevodi se, a čita izmenjenu tablu", height: H,
    lead: "Imena se prepišu u poseban spisak, pa mapa više nije zauzeta. U svakom krugu se figura nađe po imenu, i odmah udari.",
    pro: "Kratko, i tačno kad obrada jednog elementa ne utiče na druge", con: "Ishod zavisi od redosleda: ko ispadne ranije, ne stigne da udari",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prevodilac se žali da je mapa zauzeta. Najkraći lek je da petlja ne ide po mapi, nego po nečemu drugom. Ključevi su mali, kopiraju se jednim redom, i greška nestaje.</p>`],
      ["Šta je ostalo pogrešno", `
        <p>Uklonjena je pozajmica, a ne razlog zbog kog postoji. <code>board.get(name)</code> u trećem krugu čita ono što su prva dva ostavila. Figura koja je ispala ne nađe se, i <code>else { continue }</code> je preskoči. Taj red izgleda kao uredna odbrana, a u stvari briše jedan udarac.</p>`],
      ["Redosled postaje pravilo igre", `
        <p>Mapa je <code>BTreeMap</code>, pa ide po abecedi, i ishod je bar uvek isti. Sa <code>HashMap</code>-om redosled obilaska nije zadat, pa bi ista tabla mogla da da različite ishode od pokretanja do pokretanja.</p>`],
      ["Kada je ovo dobro", `
        <p>Kad se menja samo element koji je na redu: tada je dovoljan i <code>values_mut</code>. I kad redosled <b>jeste</b> pravilo, na primer u igri na poteze, gde onaj ko padne zaista ne stigne da odgovori.</p>`],
    ],
    frames(input) {
      const { units } = input, t = strikes(units, true), out = report(t.life, units, t.missed), good = right(units);
      const low = (cur) => units.map((u, i) => ({ text: u.name, state: i === cur ? "active" : i < cur ? "seen" : "idle" })), lowName = "names", f = [];
      f.push({ hp: fresh(units), low: low(-1), lowName, missed: 0, hl: ["board.keys().cloned().collect();"], say: "Prepisana su samo imena. Životi i mete ostaju na tabli, i čitaju se tek kad ime dođe na red." });
      for (const s of t.steps) {
        const base = { hp: s.after, low: low(s.i), lowName, missed: s.missed };
        if (s.kind === "out") f.push({ ...base, look: { [s.i]: "compare" }, hl: ["let Some(unit) = board.get(name) else {"], say: `${code(s.u.name)} je ispala pre nego što je stigla na red. ${s.u.hit ? `Njen udarac (${code(what(s.u.hit))}) se nikad ne desi, a po pravilu je trebalo da stigne zajedno sa ostalima.` : "Ionako se odmarala, pa se ništa ne gubi."}` });
        else if (s.kind === "rest") f.push({ ...base, look: { [s.i]: "seen" }, hl: ["let Some(hit) = unit.hit.clone() else {"], say: `${code(s.u.name)} se odmara, pa se ide dalje.` });
        else f.push({ ...base, look: { [s.i]: "active", ...mark1(input, s.u.hit.target, s.kind === "hit" ? "found" : "compare") }, from: s.i, to: s.u.hit.target, bad: s.kind === "miss", hl: ["if !strike(board, &hit) {"], say: `Na redu je ${code(s.u.name)}, i tabla se menja odmah. ${effect(s)}` });
      }
      f.push({ hp: t.life, low: low(units.length), lowName, missed: t.missed, out: out === good ? out : `${out}  (treba: ${good})`, answer: out, hl: ["pub fn round(board: &mut Board) -> u32 {"], say: out === good ? `Na kraju stoji ${code(out)}. Ovaj put je tačno, jer nijedna figura koja udara nije ispala pre svog reda.` : `Na kraju stoji ${code(out)}, a treba ${code(good)}. Prevodilac je zadovoljan: pozajmice su u redu, a značenje nije.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. kopija ----------
  const snapshot = {
    id: "kopija", tab: "2. Kopija table", name: "Kopija cele table", file: "snapshot", title: "Čita se stara, menja se prava", height: H,
    lead: "Pre runde se prepiše cela tabla. Petlja ide po kopiji, koja se ne menja, pa svako udara onako kako je stajalo na početku.",
    pro: "Tačno, i u petlji je dostupno celo staro stanje", con: "Prepisuje se i ono što nikome ne treba: životi, i figure koje se odmaraju",
    article: [
      ["Ideja", `
        <p>Dve table: jedna iz koje se čita i jedna u koju se piše. Ko je na redu više nije važno, jer čitanje uvek vidi isto.</p>`],
      ["Šta je suvišno", `
        <p>Kopira se svako ime i svaka meta, i život koji petlja ne pogleda. Za rundu je potrebno mnogo manje: samo ko je meta i koliko mu se skida. Kad u strukturi figure sutra bude i slika ili istorija poteza, kopiraće se i to, a da niko nije dirnuo ovu funkciju.</p>`],
      ["Kada je kopija prava", `
        <p>Kad nova vrednost svakog elementa zavisi od starih vrednosti suseda, a menja se skoro sve. Uzor je Game of Life: tada je prirodno držati dve table i na kraju ih zameniti sa <code>std::mem::swap</code>, bez nove kopije u svakom koraku.</p>`],
    ],
    frames(input) {
      const { units } = input, t = strikes(units, false), out = report(t.life, units, t.missed);
      const low = (cur) => units.map((u, i) => ({ text: `${u.name} ${u.life}${u.hit ? `: ${what(u.hit)}` : ""}`, state: i === cur ? "active" : i < cur ? "seen" : "idle" })), lowName = "before", f = [];
      f.push({ hp: fresh(units), missed: 0, hl: ["pub fn round(board: &mut Board) -> u32 {"], say: "Tabla pre runde. Treba je sačuvati ovakvu dok svi ne udare." });
      f.push({ hp: fresh(units), low: low(-1), lowName, missed: 0, hl: ["let before = board.clone();"], say: `Kopira se sve. Figura: ${code(units.length)}, a udaraca među njima: ${code(units.filter((u) => u.hit).length)}.` });
      for (const s of t.steps) {
        const base = { hp: s.after, low: low(s.i), lowName, missed: s.missed };
        if (s.kind === "rest") f.push({ ...base, hl: ["before.values().filter_map(|u| u.hit.as_ref())"], say: `${code(s.u.name)} se odmara. Njena kopija je napravljena uzalud.` });
        else f.push({ ...base, look: { ...mark1(input, s.u.hit.target, s.kind === "hit" ? "found" : "compare") }, from: s.i, to: s.u.hit.target, bad: s.kind === "miss", hl: ["if !strike(board, hit) {"], say: `Udarac se čita iz kopije${s.before[s.u.name] <= 0 ? `, pa ${code(s.u.name)} udara iako je na pravoj tabli već ispala` : ""}. ${effect(s)}` });
      }
      f.push({ hp: t.life, low: low(units.length), lowName, missed: t.missed, out, answer: out, hl: ["let mut missed = 0;"], say: `${code(out)}, tačno. Kopija se posle runde baca.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. spisak ----------
  const collected = {
    id: "spisak", tab: "3. Spisak izmena", name: "Spisak izmena, pa primena", file: "collected", title: "Prvo odluči, pa menjaj", height: H, best: true,
    lead: "Prvi prolaz samo čita i zapisuje šta treba uraditi. Drugi samo menja. Između njih je običan <code>Vec</code>.",
    pro: "Tačno, a kopira se samo ono što je potrebno za izmenu", con: "Dva prolaza, i pitanje šta sa izmenom čija je meta u međuvremenu nestala",
    article: [
      ["Ideja", `
        <p>Prolaz kroz zbirku i njena izmena su dva posla. Kad se razdvoje, prvi traži samo <code>&amp;board</code>, a drugi samo <code>&amp;mut board</code>, i nikad u isto vreme. Prevodilac je zadovoljan, a usput je odgovoreno i na pitanje značenja: sve odluke su donete nad istom, starom tablom.</p>`],
      ["Koliko je redosled još važan", `
        <p>Svaki udarac kaže „skini 4“, a ne „neka bude 2“. Oduzimanja mogu da stignu bilo kojim redom, a isti preživljavaju, sa istim životom. To važi samo dok izmena opisuje <b>razliku</b>. Šta se desi kad opisuje novu vrednost, pokazuje slika u tabu „Dublje“.</p>
        <p>Jedino broj udaraca u prazno i dalje zavisi od reda. Udarci 4, pa 3 na figuru sa 4 života daju jedan promašaj, a 3, pa 4 nijedan. Ko taj broj koristi za nešto važno, treba prvo sve udarce na istu metu da sabere. Obe tvrdnje proverava test <code>order_of_applying</code>.</p>`],
      ["Meta koje više nema", `
        <p>Spisak je napravljen nad starom tablom, a primenjuje se na tablu koja se usput menja. Dva udarca na istu figuru su sasvim obična, i prvi može da je izbaci. Zato primena mora ponovo da pita da li meta postoji, i da <b>odluči</b> šta ako ne postoji. Ovde se broji udarac u prazno. <code>board[&amp;hit.target]</code> ili <code>unwrap()</code> bi na istom mestu oborili program.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Spisak mora da bude vlasnik.</b> <code>Vec&lt;&amp;Hit&gt;</code> bi i dalje pokazivao u tablu, pa bi pozajmica trajala i tokom drugog prolaza. Greška je ista, <code>E0502</code>, samo u drugoj petlji. Otud <code>clone</code> na jednom udarcu.</li>
        <li><b><code>collect</code> je ovde neophodan.</b> Bez njega je <code>hits</code> lenj iterator koji i dalje drži tablu.</li>
        <li><b>Funkcija <code>strike</code> je ista u sva tri rešenja.</b> Razlikuje se samo kada se odlučuje.</li></ul>`],
      ["Složenost", `
        <p>Dva prolaza umesto jednog, uz spisak dug koliko ima izmena. Na početnom primeru su to tri udarca, a kopija table ima četiri figure. Kad od hiljadu elemenata treba promeniti tri, spisak ima tri člana.</p>`],
    ],
    frames(input) {
      const { units } = input, t = strikes(units, false), out = report(t.life, units, t.missed), start = fresh(units);
      const low = (n, cur = -1) => units.map((u, i) => (i < n && u.hit ? { text: `na ${what(u.hit)}`, state: i === cur ? "active" : i < cur ? "seen" : "idle" } : null)), lowName = "hits", f = [];
      f.push({ hp: start, lowName, missed: null, hl: ["let units = board.values();"], say: "Prvi prolaz. Tabla je pozajmljena samo za čitanje, pa se u njemu ništa ne može ni promeniti." });
      units.forEach((u, i) => f.push({ hp: start, look: { [i]: "active" }, low: low(i + 1, i), lowName, hl: ["units.filter_map(|u| u.hit.clone()).collect();"], say: u.hit ? `${code(u.name)}: u spisak ide ${code(what(u.hit))}, i ništa više. Život na tabli je i dalje onaj sa početka.` : `${code(u.name)} se odmara, pa u spisak ne ide ništa.` }));
      const hits = t.steps.filter((s) => s.kind !== "rest"), last = units.length;
      f.push({ hp: start, low: low(last), lowName, missed: 0, hl: ["for hit in &hits {"], say: `Udaraca u spisku: ${code(hits.length)}. Čitanje je gotovo i tabla više nije pozajmljena. Sada sme da se menja.` });
      for (const s of hits) f.push({ hp: s.after, low: low(last, s.i), lowName, missed: s.missed, look: mark1(input, s.u.hit.target, s.kind === "hit" ? "found" : "compare"), from: s.i, to: s.u.hit.target, bad: s.kind === "miss", hl: s.kind === "miss" ? ["let Some(unit) = board.get_mut(&hit.target) else {", "missed += 1;"] : s.kind === "fall" ? ["board.remove(&hit.target);"] : ["unit.life -= hit.power;"], say: `${s.before[s.u.name] <= 0 ? `${code(s.u.name)} je na tabli već ispala, ali njen udarac je zapisan na vreme. ` : ""}${effect(s)}${s.kind === "miss" && start[s.u.hit.target] ? " Kad je spisak pravljen, bila je tu." : ""}` });
      f.push({ hp: t.life, low: low(last, last), lowName, missed: t.missed, out, answer: out, hl: ["pub fn round(board: &mut Board) -> u32 {"], say: `${code(out)}, tačno. Prepisano je onoliko koliko ima udaraca (${code(hits.length)}), a ne koliko ima figura (${code(units.length)}).` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: spisak izmena, pa primena",
    verdict: () => `<p>Spisak ključeva se prevodi, ali daje drugi ishod: figura koja ispadne pre svog reda ne stigne da udari. Kopija i spisak izmena daju isto na svih 500 slučajnih tabli iz testa. Spisak je izabran jer prepisuje samo ono što se menja, i jer se iz njegovog tipa vidi šta runda uopšte ume da uradi.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se menja samo element na kome petlja stoji. Tada je <code>values_mut()</code> jedan prolaz, bez spiska. Za izbacivanje po uslovu postoji <code>retain</code>.</li>
      <li><b>I gde još:</b> kad novo stanje svakog elementa zavisi od starog stanja suseda, a menja se skoro sve. Tada uzmi dve table.</li>
      <li><b>Spisak ključeva je ispravan</b> kad redosled jeste deo pravila.</li>
      <li><b>Brzina nije merena.</b> Prebrojano je šta se kopira, a ne koliko traje.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>spisak ključeva</th><th>kopija table</th><th>spisak izmena</th></tr></thead><tbody>
        <tr><td>tabla postane <code>HashMap</code></td><td>ista tabla može da da različite preživele</td><td>preživeli ostaju isti</td><td>preživeli ostaju isti</td></tr>
        <tr><td>figura može i da leči</td><td>preživljavanje zavisi od abecede</td><td>dve petlje, prvo lečenje, pa udarci</td><td>nova varijanta, a spisak se uredi pre primene</td></tr>
        <tr><td>prikaz runde pre nego što se desi</td><td>ne može, menja se odmah</td><td>pravi se još jedna kopija</td><td>ispiše se spisak</td></tr>
        <tr><td>odustajanje ako bi ostalo premalo figura</td><td>prekasno</td><td>vrati se stara tabla</td><td>spisak se baci</td></tr>
        <tr><td>figura dobije sliku i istoriju poteza</td><td>ništa</td><td>kopira se i to</td><td>ništa</td></tr></tbody></table>`],
      ["Kad spisak dobije više vrsta izmena", `
        <p>Tada član spiska postaje <code>enum</code>: <code>Change::Hurt(name, 4)</code>, <code>Change::Join(name, unit)</code>, <code>Change::Leave(name)</code>. Drugi prolaz je jedan <code>match</code>. Od toga do dnevnika izmena koji može da se sačuva i ponovi nema mnogo; na tome počivaju stranice <a href="../../patterns/command/index.html">Command</a> i <a href="../../architecture/outbox/index.html">Outbox</a>.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>retain</code></b> i <b><code>retain_mut</code></b>: izbacivanje u jednom prolazu, kad odluka zavisi samo od elementa.</li>
        <li><b><code>extract_if</code></b> na <code>Vec</code>-u i <code>HashMap</code>-i: izbačene elemente usput i preda.</li>
        <li><b><code>Vec::extend</code></b>: završni korak kad su skupljeni novi elementi.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Petlja po indeksu nad <code>Vec</code>-om.</b> <code>for i in 0..v.len()</code> se prevodi, ali je isto što i spisak ključeva: čita izmenjeno stanje. A kad se usput briše, i preskače; to pokazuje <a href="../retain_drain/index.html">Retain and drain</a>.</li>
        <li><b><code>RefCell</code> u svakom elementu.</b> Pozajmica se seli u vreme rada, i značenje ostaje isto pogrešno.</li>
        <li><b><code>mem::take</code> cele table.</b> Tabla je onda privremeno prazna, pa udarac nema koga da nađe.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const phases = {
    label: "Dve pozajmice koje se ne sreću", height: 220,
    frames: () => [
      { k: 0, say: "Jedna petlja za oba posla: čitanje traje od prvog do poslednjeg kruga, a izmena hoće tablu usred toga. <code>E0502</code>." },
      { k: 1, say: "Prvi prolaz sam. Drži tablu za čitanje i puni spisak." },
      { k: 2, say: "Na kraju prvog prolaza pozajmica se završava, jer spisak više ne pokazuje u tablu. Od tog mesta je tabla slobodna." },
      { k: 3, say: "Drugi prolaz dobija tablu za izmenu. Spisak je samo ulaz, i ne smeta." },
    ],
    draw(f) {
      const bar = (key, x, y, w, t, state) => mark.cell(key, x, y, w, 34, t, { size: 13, state }), m = [label("l1", 16, 47, "čitanje"), label("l2", 16, 97, "spisak"), label("l3", 16, 147, "izmena")];
      if (!f.k) return [...m, bar("r", 130, 25, 600, "&board: cela petlja", "compare"), bar("w", 330, 125, 180, "strike(&mut board)", "compare"), mark.link("x", 420, 122, 420, 62, { arrow: true, state: "compare" })];
      m.push(bar("r", 130, 25, 260, "&board", f.k === 1 ? "active" : "seen"));
      m.push(bar("v", 170, 75, f.k === 3 ? 560 : 220, "hits: Vec<Hit>", f.k === 1 ? "active" : "found"));
      if (f.k >= 2) m.push(mark.link("cut", 400, 18, 400, 66, { state: "active" }), mark.text("cl", 414, 47, "ovde niko ne drži tablu", { size: 13 }));
      if (f.k === 3) m.push(bar("w", 410, 125, 320, "&mut board", "active"));
      return m;
    },
  };
  const delta = {
    label: "Razlika ili nova vrednost", height: 250,
    frames: () => [
      { k: 0, a: 4, b: 4, say: "Boba ima 4 života. Stižu dva udarca, 4 i 3. Levo spisak pamti <b>koliko se skida</b>, desno <b>koliko će ostati</b>, izračunato iz stare table." },
      { k: 1, a: 0, b: 0, say: "Prvi udarac. Oba spiska kažu isto: Boba je na nuli." },
      { k: 2, a: 0, b: 1, say: "Drugi udarac. Levo nema više šta da se skine. Desno piše „neka bude 1“, i prvi udarac je pregažen: Boba je živa." },
      { k: 3, a: 0, b: 1, say: "Izmene izražene kao razlika se sabiraju. Izmene izražene kao nova vrednost se gaze, i ostane poslednja. Ako mora nova vrednost, neka za svaki ključ bude najviše jedna." },
    ],
    draw(f) {
      const m = [];
      [["a", 30, "skini", ["-4", "-3"], f.a], ["b", 410, "postavi na", ["= 0", "= 1"], f.b]].forEach(([k, x, t, list, life], side) => {
        const wrong = side === 1 && f.k >= 2;
        m.push(label(`${k}t`, x, 24, t));
        list.forEach((v, i) => m.push(mark.cell(`${k}${i}`, x + i * 110, 36, 96, 40, v, { size: 16, state: f.k === i + 1 ? "active" : f.k > i + 1 ? "seen" : "idle" })));
        m.push(mark.cell(`${k}v`, x, 140, 206, 52, `boba ${life}`, { size: 18, state: wrong ? "compare" : f.k >= 2 ? "found" : "idle" }));
        if (f.k === 1 || f.k === 2) m.push(mark.link(`${k}w`, x + 48 + (f.k - 1) * 110, 79, x + 48 + (f.k - 1) * 110, 137, { arrow: true, state: "active" }));
        if (f.k === 3) m.push(mark.text(`${k}n`, x, 224, side ? "drugi je pregazio prvi" : "udarci se sabiraju", { size: 14, cls: "strong" }));
      });
      return m;
    },
  };
  const WAVE = [[[3], 0], [[3, 2], 1], [[3, 2, 1], 2]];
  const growing = {
    label: "Kad se dodaje, a ne briše", height: 220,
    frames: () => [
      { k: 0, say: "Svaki talas veći od 1 pravi nov, za jedan manji. Gore petlja po indeksu dodaje odmah, dole se novi skupljaju sa strane." },
      { k: 1, say: "Gore je na kraj stigao talas 2, i petlja će doći i do njega. Dole je on tek u spisku." },
      { k: 2, say: "Gore je i talas 2 napravio novog. Petlja obrađuje ono što je sama dodala, i ovde staje samo zato što se brojevi smanjuju." },
      { k: 3, say: "Dole se spisak doda tek posle prolaza: jedan krug, jedan nov talas. Bez smanjivanja bi se gornja petlja vrtela dok ima memorije." },
    ],
    draw(f) {
      const m = [label("a", 16, 28, "dodaje odmah"), label("b", 16, 128, "skupi, pa dodaj")], up = WAVE[Math.min(f.k, 2)][0];
      up.forEach((v, i) => m.push(mark.cell(`u${i}`, 180 + i * 80, 14, 66, 44, v, { size: 18, state: i === up.length - 1 && f.k ? "compare" : "seen" })));
      m.push(mark.cell("d0", 180, 114, 66, 44, 3, { size: 18, state: f.k === 1 ? "active" : "seen" }));
      if (f.k === 1 || f.k === 2) m.push(mark.cell("n", 480, 114, 66, 44, 2, { size: 18, state: "active" }), label("nl", 560, 141, "spisak novih"));
      if (f.k === 2) m.push(mark.link("back", 476, 136, 330, 136, { arrow: true, state: "ghost" }));
      if (f.k === 3) m.push(mark.cell("n", 260, 114, 66, 44, 2, { size: 18, state: "found" }), mark.text("s", 180, 196, "gore 3 talasa, dole 2", { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Collect changes, then apply", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Kad prolaz kroz zbirku treba da je menja: prvo se izmene skupe u spisak, pa se primene, i sve odluke vide isto stanje.",
    input: {
      fields: [{ id: "units", label: "figure", size: 58 }],
      presets: [
        { label: "Pala, a stigla da udari", values: { units: "ana 6: boba 4, boba 4: ana 5, ceca 5: boba 3, dule 7" } },
        { label: "Oboje padaju", values: { units: "ana 3: boba 9, boba 3: ana 9" } },
        { label: "Niko ne ispada", values: { units: "ana 9: boba 2, boba 8: ceca 3, ceca 7: ana 1" } },
        { label: "Meta ne postoji", values: { units: "ana 4: zoki 2, boba 5: ana 9, ceca 2: boba 1" } },
      ],
      parse({ units }) {
        const list = units.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,5}) +([1-9]\d?)(?: *: *([a-z]{1,5}) +([1-9]\d?))?$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši „ana 6: boba 4“ ili samo „ana 6“ (imena do 5 slova bez kvačica, brojevi od 1 do 99).`);
          if (hit[1] === hit[3]) throw new Error(`${hit[1]} udara sama sebe.`);
          return { name: hit[1], life: Number(hit[2]), hit: hit[3] ? { target: hit[3], power: Number(hit[4]) } : null };
        });
        if (list.length < 2 || list.length > 4) throw new Error("Za prikaz od dve do četiri figure.");
        if (new Set(list.map((u) => u.name)).size < list.length) throw new Error("Dve figure imaju isto ime.");
        // BTreeMap ide po abecedi, pa i slika.
        return { units: list.sort((a, b) => (a.name < b.name ? -1 : 1)) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["ana", "boba", "ceca", "dule"], n = 2 + int(3);
        return { units: names.slice(0, n).map((name) => { const target = names[int(4)]; return { name, life: 1 + int(9), hit: target === name || int(4) === 0 ? null : { target, power: 1 + int(9) } }; }) };
      },
      // Istovremena runda se računa zbirom svih udaraca na jednu metu; spisak ključeva zaista greši, pa se od njega traži ta greška.
      valid({ units }, answer, scene) {
        const left = new Map(units.map((u) => [u.name, u.life]));
        let missed = 0;
        const inTurn = scene.id === "kljucevi";
        for (const u of units) {
          if (!u.hit || (inTurn && !left.has(u.name))) continue;
          if (!left.has(u.hit.target)) { missed++; continue; }
          const now = left.get(u.hit.target) - u.hit.power;
          if (now > 0) left.set(u.hit.target, now); else left.delete(u.hit.target);
        }
        if (!inTurn) for (const u of units) {
          const sum = units.reduce((s, v) => s + (v.hit?.target === u.name ? v.hit.power : 0), 0);
          if (left.has(u.name) !== u.life > sum || (left.has(u.name) && left.get(u.name) !== u.life - sum)) return false;
        }
        return answer === `${[...left].map(([k, v]) => `${k} ${v}`).join(", ") || "niko"}; u prazno: ${missed}`;
      },
    },
    scenes: [task, keys, snapshot, collected],
    compare,
    deep: {
      title: "Collect changes, then apply, dublje",
      figures: { "Struktura": phases, "Rešenje": delta, "Kad se dodaje usput": growing },
      article: [
        ["Problem", `
          <p>Petlja drži zbirku, a telo petlje hoće da je promeni. U mnogim jezicima se to prevede, pa program padne dok radi ili tiho preskoči element. Rust ga odbije odmah, sa <code>E0502</code> kad petlja čita, a sa <code>E0499</code> kad i sama menja.</p>
          <p>Poruka govori o memoriji, pa se i lek traži tamo. Pravo pitanje je drugo: koje stanje petlja treba da vidi?</p>`],
        ["Rešenje", `
          <p>Napravi spisak onoga što treba uraditi, i uradi to kad prolaz završi. Izmena postaje podatak: može da se prebroji, ispiše, uredi ili baci pre nego što se išta desi.</p>
          <p>Šta tačno upisati u spisak nije svejedno. Slika pokazuje istu rundu sa dva načina zapisa.</p>`],
        ["Analogija", `
          <p>Na glasanju se prvo skupe svi listići, pa se broje. Kad bi se posle svakog listića objavio zbir, oni na kraju reda bi glasali znajući rezultat, i redosled bi počeo da odlučuje.</p>`],
        ["Struktura", `
          <ul><li><b>Prvi prolaz</b>: traži <code>&amp;</code>, ništa ne menja, i odluke donosi nad istim stanjem.</li>
          <li><b>Izmena</b>, <code>Hit</code>: vlasnik svega što joj treba, bez pogleda u zbirku.</li>
          <li><b>Drugi prolaz</b>: traži <code>&amp;mut</code>, i ne odlučuje ni o čemu, osim šta sa metom koje više nema.</li></ul>`],
        ["Kad se dodaje usput", `
          <p>Dodavanje ima svoju zamku. Petlja <code>while i &lt; v.len()</code> svaki put pita za novu dužinu, pa stigne i do onoga što je sama dodala. Ponekad se to i želi, na primer u obilasku grafa sa redom za čekanje. Kad se ne želi, novi elementi idu u poseban <code>Vec</code>, pa <code>v.extend(new)</code>. Oba oblika su u testu <code>index_loop_sees_new_items</code>.</p>`],
        ["Šta sa ključem kog više nema", `
          <p>Između dva prolaza zbirka je ista, ali tokom drugog više nije. Tri razumna odgovora, i treba izabrati jedan:</p>
          <ul><li><b>preskoči</b>, kad je izmena time izgubila smisao;</li>
          <li><b>prebroj ili zapiši</b>, kao ovde, kad neko treba da zna da se to desilo;</li>
          <li><b>prvo sve izmene, pa sva brisanja</b>: figure ostaju na tabli do kraja runde, i nijedan udarac nije u prazno. To je druga igra, sa drugačijim brojem promašaja.</li></ul>
          <p>Isto pitanje, samo sa više vremena između čitanja i upisa, obrađuje <a href="../../architecture/optimistic_concurrency/index.html">Optimistic concurrency</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Obrada jednog elementa menja, dodaje ili briše <b>druge</b> elemente iste zbirke.</li>
          <li>Sve odluke treba da vide isto stanje.</li>
          <li>Izmene treba proveriti ili prikazati pre nego što se dese.</li></ul>
          <p>Ne primenjuje se kad se menja samo element na redu, ni kad su zbirka i ono što se menja dva različita polja; tada je problem u potpisu, i rešava ga <a href="../split_borrows/index.html">Split borrows</a>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši rečenicu: „obrada elementa vidi zbirku kakva je bila ___“. Na početku prolaza ili u tom trenutku?</li>
          <li>Ako je na početku, smisli najmanji podatak koji opisuje jednu izmenu.</li>
          <li>Prvi prolaz završi sa <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>, bez ijednog pogleda u spisku.</li>
          <li>U drugom prolazu koristi <code>get_mut</code>, a ne indeks, i odluči šta sa <code>None</code>.</li>
          <li>Napiši test u kome dve izmene pogađaju isti ključ, a prva ga briše.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ko preživi rundu ne zavisi od toga kako se figure zovu.</li>
          <li><b>Za:</b> spisak se testira bez primene, a primena bez pravljenja spiska.</li>
          <li><b>Protiv:</b> svaka izmena nosi kopiju ključa. Kad su ključevi brojevi, to je zanemarljivo; ovde su <code>String</code>-ovi.</li>
          <li><b>Protiv:</b> između odluke i primene stanje može da se promeni, i to više ne kaže prevodilac.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../split_borrows/index.html"><b>Split borrows</b></a>: ista greška <code>E0502</code>, ali se podaci tamo zapravo ne sudaraju.</li>
          <li><a href="../retain_drain/index.html"><b>Retain and drain</b></a>: brisanje po uslovu, u jednom prolazu.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace</b></a>: kad treba izneti jedan podatak, a ne menjati celu zbirku.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a>: izmena kao vrednost, sa poništavanjem.</li>
          <li><a href="../../memory/reborrowing/index.html"><b>Reborrowing</b></a>: ko kada sme da piše, na crtežu memorije.</li></ul>`],
        ["Dokumentacija", `
          <p>Greške <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>, <a href="https://doc.rust-lang.org/std/collections/struct.BTreeMap.html#method.get_mut" target="_blank" rel="noopener">BTreeMap::get_mut</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.retain_mut" target="_blank" rel="noopener">Vec::retain_mut</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extract_if" target="_blank" rel="noopener">Vec::extract_if</a> i <a href="https://doc.rust-lang.org/std/mem/fn.swap.html" target="_blank" rel="noopener">mem::swap</a>.</p>`],
      ],
    },
  });
})();
