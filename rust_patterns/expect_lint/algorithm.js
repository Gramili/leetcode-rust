// #[expect] instead of #[allow]: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const FN = { kasni: "late_fee", popust: "discount" }, KEYS = ["kasni", "popust"];
  const ADDS = { kasni: 50, popust: -20 }, NET = 1000;
  const REASON = { kasni: "čeka obračun kašnjenja", popust: "čeka odluku o popustu" }, FILE_REASON = "obračun se tek povezuje";
  const UNFULFILLED = "warning: this lint expectation is unfulfilled";
  const never = (k) => `warning: function \`${FN[k]}\` is never used`;
  const money = (n) => n.toLocaleString("sr-Latn");
  const dinars = (calls) => calls.reduce((s, k) => s + ADDS[k], NET);
  const list = (keys) => keys.map((k) => code(FN[k])).join(" i ");

  /** Verzije redom. `mode` je način utišavanja: "allow", "file", "item" ili "none" (bez oznaka). */
  const trace = (versions, mode) => {
    const idle = KEYS.filter((k) => !versions[0].includes(k)), ever = new Set();
    let tags = mode === "allow" || mode === "item" ? idle : [], file = mode === "file" && idle.length > 0;
    return versions.map((calls, i) => {
      const before = i ? versions[i - 1] : [], dead = KEYS.filter((k) => !calls.includes(k));
      calls.forEach((k) => ever.add(k));
      const lost = before.filter((k) => !calls.includes(k)), fresh = i ? calls.filter((k) => !before.includes(k)) : [];
      const said = dead.filter((k) => !file && !tags.includes(k)).map((k) => ({ at: FN[k], text: never(k), k }));
      const stale = mode === "item" ? tags.filter((k) => calls.includes(k)) : [], fileStale = file && !dead.length;
      stale.forEach((k) => said.push({ at: FN[k], text: `${UNFULFILLED} = note: ${REASON[k]}`, stale: true }));
      if (fileStale) said.push({ at: "fees.rs", text: `${UNFULFILLED} = note: ${FILE_REASON}`, stale: true });
      const step = { calls, dead, lost, fresh, said, stale, fileStale, tags, file, sum: dinars(calls), want: dinars([...ever]), caught: lost.filter((k) => said.some((s) => s.k === k)) };
      tags = tags.filter((k) => !stale.includes(k)); file = file && !fileStale;
      return { ...step, tagsAfter: tags, fileAfter: file };
    });
  };
  const count = (t, what) => t.reduce((n, s) => n + s[what].length, 0);
  const verdictOf = (t) => `izgubljenih poziva: ${count(t, "lost")}, prijavljeno: ${count(t, "caught")}`;

  // ---------- zajednički crtež ----------
  // Fajl fees.rs: levo zbir, desno dve funkcije. Strelica postoji samo dok poziv postoji. Dole je ono što kaže rustc.
  const H = 344, T = { x: 32, y: 116, w: 214, h: 72 }, F = { kasni: { x: 316, y: 88, w: 246, h: 66 }, popust: { x: 316, y: 170, w: 246, h: 66 } }, M = { x: 592, y: 116, w: 152, h: 72 };
  const chipText = (calls, i) => `v${i + 1}: ${calls.join("+") || "ništa"}`;
  const TAG = { allow: "#[allow(dead_code)]", item: "#[expect(dead_code)]" };
  const draw = (mode) => (f, { versions }) => {
    const t = trace(versions, mode), s = t[f.at], m = [];
    versions.forEach((c, i) => m.push(mark.cell(`v${i}`, 16 + i * 184, 10, 176, 32, chipText(c, i), { size: 13, state: f.end ? (t[i].lost.length ? (t[i].lost.length > t[i].caught.length ? "compare" : "found") : "seen") : i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
    const tags = f.after ? s.tagsAfter : f.bare ? [] : s.tags, file = f.after ? s.fileAfter : f.bare ? false : s.file;
    m.push(mark.cell("file", 16, 52, 562, 196, "", { state: "idle" }), label("fl", 28, 72, "fees.rs"));
    if (mode === "file") m.push(mark.cell("ft", 316, 58, 246, 24, file ? "#![expect(dead_code)]" : "bez oznake", { size: 12, state: s.fileStale && f.rustc ? "compare" : f.tagged ? "active" : file ? "seen" : "ghost" }));
    m.push(...box("t", T, "total", { lines: [["net", ...s.calls.map((k) => (k === "kasni" ? "+ late_fee" : "- discount"))].join(" ")], state: f.phase === 1 ? "active" : "idle" }));
    KEYS.forEach((k) => {
      const on = s.calls.includes(k), gone = s.lost.includes(k), tagged = tags.includes(k);
      const state = gone ? "compare" : f.rustc && s.stale.includes(k) ? "compare" : f.phase === 1 && s.fresh.includes(k) ? "active" : f.tagged && tagged ? "active" : on ? "found" : "dim";
      m.push(...box(k, F[k], FN[k], { lines: TAG[mode] ? [tagged ? TAG[mode] : "bez oznake"] : [on ? "poziva se" : "niko je ne zove"], state }));
      if (on) m.push(...wire(`w${k}`, T, F[k], { state: s.fresh.includes(k) && f.phase === 1 ? "active" : "idle" }));
    });
    const bad = s.sum !== s.want;
    m.push(...box("m", M, `račun ${money(s.sum)}`, { lines: [`treba ${money(s.want)}`], state: bad ? "compare" : f.phase === 1 ? "active" : "idle" }));
    m.push(label("rl", 592, 72, mode === "none" ? "" : "rustc kaže dole"));
    const rows = f.end ? [] : f.said ?? [];
    if (f.end) m.push(mark.cell("r0", 16, 262, 728, 34, f.end, { size: 14, state: f.endState }));
    else if (rows.length) rows.forEach((r, i) => m.push(mark.cell(`a${i}`, 16, 260 + i * 38, 92, 32, r.at, { size: 13, state: "seen" }), mark.cell(`r${i}`, 116, 260 + i * 38, 628, 32, r.text, { size: 12, state: r.k && s.lost.includes(r.k) ? "found" : "compare" })));
    else m.push(mark.cell("r0", 16, 262, 728, 34, f.note ?? (f.rustc ? "rustc: nijedno upozorenje" : ""), { size: 14, state: f.note ? "active" : f.rustc ? (s.lost.length ? "compare" : "seen") : "ghost" }));
    return m;
  };

  const change = (s, i) => {
    const diff = s.want - s.sum, p = [];
    if (s.fresh.length) p.push(`U zbir od sada ulazi: ${list(s.fresh)}.`);
    if (s.lost.length) p.push(`Pri spajanju izmena ${s.lost.length > 1 ? "su nestali pozivi" : "je nestao poziv"} ${list(s.lost)}. Program je i dalje ispravan Rust, a račun je ${code(money(s.sum))} umesto ${code(money(s.want))}.`);
    else p.push(diff ? `Račun je i dalje pogrešan: ${code(money(s.sum))} umesto ${code(money(s.want))}.` : `Račun je ${code(money(s.sum))}, kako i treba.`);
    if (!s.fresh.length && !s.lost.length) p.unshift("Pozivi su isti kao u prethodnoj verziji.");
    return `Verzija ${i + 1}. ${p.join(" ")}`;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poziv nestane, a program se prevede", height: H,
    lead: "Dve funkcije za račun su napisane pre nego što su zatrebale. Verzija po verzija, <code>total</code> ih uključuje. Jednom, pri spajanju izmena, jedan poziv ispadne. Ko to može da primeti?",
    article: [
      ["Šta se tačno traži", `
        <p>Osnovica je 1.000 dinara, a kasni se deset dana. <code>late_fee</code> dodaje 5 dinara po danu, dakle 50. <code>discount</code> oduzima pedeseti deo, dakle 20. Kad je funkcija jednom povezana, svaki sledeći račun treba da je uračuna. Traži se da se <b>nestanak poziva</b> primeti u verziji u kojoj je nastao.</p>`],
      ["Zašto upozorenje postoji i kad greške nema", `
        <p>Privatna funkcija koju niko ne zove je za prevodioca sumnjiva: <code>function is never used</code>. U verziji 1 je sumnja neosnovana, jer funkcija čeka svoj red. Kasnije je ista rečenica jedini znak da je obračun pokvaren. Tekst je isti, a značenje obrnuto.</p>`],
      ["Zašto se upozorenje uopšte utišava", `
        <p>Upozorenje koje stoji nedeljama nauči ljude da ih ne čitaju. Mnogi projekti zato prevode sa <code>-D warnings</code>, pa verzija 1 bez neke oznake ne bi ni prošla proveru. Pitanje nije <b>da li</b> utišati, nego <b>do kada</b>.</p>`],
    ],
    frames({ versions }) {
      const t = trace(versions, "none"), f = [{ at: 0, phase: 1, say: `Verzija 1. Osnovica je ${code(money(NET))}. ${t[0].dead.length ? `Funkcije koje još niko ne zove: ${list(t[0].dead)}. To je napisano unapred, i u redu je.` : "Obe funkcije se zovu od prvog dana."} Račun je ${code(money(t[0].sum))}.` }];
      f.push({ at: 0, rustc: true, said: t[0].said, say: t[0].said.length ? `Prevodilac to ipak prijavi. Upozorenje je tačno, ali ovog puta ne znači grešku. Neko će ga utišati, da ne smeta.` : `Prevodilac nema šta da kaže: ništa ne stoji neupotrebljeno.` });
      t.slice(1).forEach((s, i) => f.push({ at: i + 1, phase: 1, note: s.lost.length ? "ispravan Rust, pogrešan račun" : "ispravan Rust", say: change(s, i + 1) }));
      const lost = count(t, "lost"), last = t.at(-1);
      f.push({ at: t.length - 1, answer: `izgubljenih poziva: ${lost}`, end: `izgubljenih poziva: ${lost}`, endState: lost ? "compare" : "found", say: lost ? `Izgubljenih poziva: ${code(lost)}. ${last.dead.length ? `Na kraju niko ne zove: ${list(last.dead)}, i prevodilac to zna.` : "Prevodilac je to znao u verziji kad se desilo."} ${t[0].dead.length ? "Da li će to reći, zavisi od toga kako je upozorenje utišano na početku." : "Ovde oznaka nije ni bilo, pa će to i reći."}` : `Ovog puta se ništa nije izgubilo.${t[0].dead.length ? " Šta će biti sa sledećom izmenom, zavisi od toga da li je oznaka sa početka još u fajlu." : ""}` });
      return f;
    },
    draw: draw("none"),
  };

  // ---------- tok zajednički za tri rešenja ----------
  const flow = ({ versions }, side) => {
    const t = trace(versions, side.mode), first = t[0], f = [];
    const bare = first.dead.map((k) => ({ at: FN[k], text: never(k), k }));
    if (first.dead.length) {
      f.push({ at: 0, bare: true, rustc: true, said: bare, hl: first.dead.map((k) => `fn ${FN[k]}(`), say: `Verzija 1. Niko ne zove: ${list(first.dead)}. Bez oznake prevodilac to prijavi.${first.calls.length ? ` Funkciju ${list(first.calls)} zove ${code("total")}, pa o njoj nema šta da kaže.` : ""}` });
      f.push({ at: 0, tagged: true, rustc: true, hl: side.tagLines(first), say: side.put(first) });
    } else {
      f.push({ at: 0, phase: 1, hl: ["pub fn total(invoice: &Invoice) -> u64 {"], say: `Verzija 1. Obe funkcije se zovu od početka, pa upozorenja nema, i oznaka nije ni napisana.` });
      f.push({ at: 0, rustc: true, hl: ["pub fn total(invoice: &Invoice) -> u64 {"], say: "Prevodilac ćuti s razlogom. Bez oznaka su sva tri rešenja isti fajl." });
    }
    t.slice(1).forEach((s, n) => {
      const at = n + 1, tagHl = (keys) => keys.map((k) => side.lines[k]).filter(Boolean);
      f.push({ at, phase: 1, hl: s.lost.length || s.fresh.length ? [...s.lost, ...s.fresh].map((k) => `fn ${FN[k]}(`) : ["pub fn total(invoice: &Invoice) -> u64 {"], say: change(s, at) });
      f.push({ at, rustc: true, said: s.said, hl: s.fileStale || (side.mode === "file" && s.file) ? [side.lines.file] : s.stale.length ? tagHl(s.stale) : s.lost.length ? s.lost.map((k) => (s.tags.includes(k) && side.lines[k]) || `fn ${FN[k]}(`) : ["pub fn total(invoice: &Invoice) -> u64 {"], say: side.hear(s) });
      if (s.stale.length || s.fileStale) f.push({ at, after: true, rustc: true, said: [], note: s.fileStale ? "oznaka na vrhu fajla je obrisana" : `obrisano oznaka: ${s.stale.length}`, hl: s.fileStale ? [side.lines.file] : tagHl(s.stale), say: side.drop(s) });
    });
    const lost = count(t, "lost"), caught = count(t, "caught"), answer = verdictOf(t);
    f.push({ at: t.length - 1, after: true, end: answer, endState: lost === caught ? "found" : "compare", answer, hl: side.endHl, say: side.finish(t, lost, caught) });
    return f;
  };
  const left = (s) => s.tags.filter((k) => s.calls.includes(k)).length;
  const reportedLoss = (s) => `Upozorenje za ${list(s.caught)} stiglo je <b>u istoj verziji</b> u kojoj je poziv nestao.`;

  // ---------- 1. allow ----------
  const ALLOW = {
    mode: "allow", lines: { kasni: "#[allow(dead_code)] // čeka obračun kašnjenja", popust: "#[allow(dead_code)] // čeka odluku o popustu" },
    tagLines: (s) => s.dead.map((k) => ALLOW.lines[k]), endHl: ["// Utišano „za sada“. Do kada, prevodilac ne zna i ne pita."],
    put: (s) => `Iznad ${list(s.dead)} dolazi ${code("#[allow(dead_code)]")}, sa komentarom zašto. Prevodilac ćuti. Komentar on ne čita.`,
    hear(s) {
      const hidden = s.lost.filter((k) => !s.caught.includes(k)), stale = s.tags.filter((k) => s.calls.includes(k));
      if (hidden.length) return `Nijedna reč o ${list(hidden)}. Oznaka iz verzije 1 i dalje stoji, i utišala je upozorenje koje je sada bilo tačno.${s.caught.length ? ` ${reportedLoss(s)}` : ""}`;
      if (s.caught.length) return `${reportedLoss(s)} Tu oznake nikad nije ni bilo, jer je poziv postojao od početka.`;
      if (s.said.length) return `Upozorenje za ${list(s.said.map((x) => x.k))} i dalje stoji, jer se poziv nije vratio.`;
      return stale.length ? `Poziv sada postoji, pa iznad ${list(stale)} više nema šta da se utiša. Prevodilac to ne pominje, i ${stale.length > 1 ? "oznake ostaju" : "oznaka ostaje"}.` : `Ništa se ne prijavljuje: neupotrebljeno je samo ono što je već utišano.`;
    },
    finish: (t, lost, caught) => (lost > caught ? `Izgubljenih poziva: ${code(lost)}, a prijavljenih: ${code(caught)}. Oznaka je u verziji 1 bila opravdana. Pogrešno je to što je nadživela svoj razlog.` : lost ? `Svaki izgubljen poziv je prijavljen, ali samo zato što izgubljene funkcije nisu imale oznaku.` : left(t.at(-1)) ? `Ništa nije izgubljeno. U fajlu je ipak ostalo suvišnih oznaka: ${code(left(t.at(-1)))}. Svaka će sakriti prvi sledeći gubitak.` : "Ništa nije izgubljeno, a nema ni suvišnih oznaka."),
  };
  const allow = {
    id: "allow", tab: "1. allow", name: "#[allow(dead_code)]", file: "allow", title: "Utišano jednom, utišano zauvek", height: H,
    lead: "Iznad svake funkcije koja čeka stoji <code>#[allow(dead_code)]</code>, a pored nje komentar šta se čeka. Kad se to dočeka, oznaku treba da obriše neko ko je se seti.",
    pro: "Ne traži ništa kasnije; radi i kad se upozorenje javlja samo na nekim mašinama", con: "Ostaje i kad razlog prođe, i tada sakrije pravi kvar",
    article: [
      ["Ideja", `<p><code>allow</code> kaže prevodiocu: „o ovome ne želim da slušam“. To važi za celu stavku ispod oznake, bez roka. Program se od toga ne menja, menja se samo spisak upozorenja.</p>`],
      ["Gde tačno pukne", `<p>Ne u verziji u kojoj je oznaka napisana, nego posle one u kojoj je postala suvišna. Kad <code>total</code> pozove <code>late_fee</code>, oznaka više ne utišava ništa, i tada bi je trebalo obrisati. Taj trenutak niko ne označi: nijedan test ne padne i nijedna poruka ne stigne.</p>`],
      ["Zašto komentar ne pomaže", `<p><code>// čeka obračun kašnjenja</code> je dobar komentar. Ali pročita ga samo onaj ko već gleda baš tu funkciju. Ko je menjao <code>total</code>, menjao je drugo mesto. Isto važi i za <code>reason</code>: sme da stoji i uz <code>allow</code>, ali se nikad ne ispiše, jer se ne ispisuje ni upozorenje.</p>`],
      ["Oznaka pokriva više nego što piše", `<p>Prevodilac označenu funkciju računa kao upotrebljenu, pa i sve što ona zove. Pomoćna funkcija koju zove samo <code>late_fee</code> takođe se ne prijavljuje. Jedna oznaka tako može da utiša ceo lanac.</p>`],
      ["Kada je allow ispravan", `<p>Kad se upozorenje <b>ne javlja uvek</b>. Referenca jezika ima takav primer: promenljiva je <code>mut</code> samo zbog reda koji postoji na Windows-u, pa se <code>unused_mut</code> javlja svuda drugde. <code>expect</code> bi se tada bunio na Windows-u. Isto je sa kodom koji pravi makro, i sa odlukom koja važi za ceo projekat.</p>`],
    ],
    frames: (input) => flow(input, ALLOW), draw: draw("allow"),
  };

  // ---------- 2. expect za ceo fajl ----------
  const FILE = {
    mode: "file", lines: { file: '#![expect(dead_code, reason = "obračun se tek povezuje")]' },
    tagLines: () => [FILE.lines.file], endHl: ["// Jedna oznaka za ceo fajl. Dovoljan joj je jedan razlog da ćuti."],
    put: (s) => `Jedan red na vrhu fajla: ${code("#![expect(dead_code)]")}. Tvrdi da u ovom fajlu ima nečega što niko ne koristi. Tačno je, zbog ${list(s.dead)}, pa prevodilac ćuti.`,
    hear(s) {
      const hidden = s.lost.filter((k) => !s.caught.includes(k)), other = s.dead.filter((k) => !s.lost.includes(k));
      if (s.fileStale) return `Sada se koristi sve, pa tvrdnja više nije tačna. Prevodilac pokaže na oznaku i ispiše njen ${code("reason")}.`;
      if (hidden.length) return `Nijedna reč. Oznaka očekuje <b>bar jedno</b> upozorenje u fajlu, a ${other.length ? `već ga ima zbog ${list(other)}. ${list(hidden)} samo prođe uz nju` : `nestanak poziva joj ga upravo daje`}.`;
      if (s.caught.length) return `${reportedLoss(s)} Oznake na vrhu više nema, pa nema šta da ga sakrije.`;
      if (s.said.length) return `Oznake nema, pa upozorenje za ${list(s.said.map((x) => x.k))} i dalje stoji.`;
      return s.file ? `Očekivanje je i dalje ispunjeno, zbog ${list(s.dead)}.${s.fresh.length ? ` Da se od sada zove i ${list(s.fresh)}, oznaka ne može da kaže.` : ""}` : `Oznake više nema, a nema ni upozorenja: sve se koristi.`;
    },
    drop: () => `Razlog je prošao, pa se red briše. Od sada je fajl pod običnim nadzorom.`,
    finish: (t, lost, caught) => (lost > caught ? `Izgubljenih poziva: ${code(lost)}, a prijavljenih: ${code(caught)}. Oznaka se gasi tek kad u fajlu nema <b>nijednog</b> razloga, a do tada pokriva i stare i nove.` : lost ? `Svaki izgubljen poziv je prijavljen, jer je pre toga postojala verzija u kojoj se koristilo sve, pa oznake više nije bilo.` : `Ništa nije izgubljeno. ${t.at(-1).fileAfter ? "Oznaka i dalje stoji, i sakrila bi prvi sledeći gubitak." : t[0].dead.length ? "Oznaka je obrisana čim je postala suvišna." : "Oznaka nije ni bila potrebna."}`),
  };
  const file = {
    id: "fajl", tab: "2. expect za fajl", name: "#![expect] na vrhu fajla", file: "expect_file", title: "Tačna tvrdnja, a preširoka", height: H,
    lead: "Jedan <code>expect</code> na vrhu umesto dve oznake. Prevodilac sada proverava da li razlog postoji, ali ne i koliko ih je.",
    pro: "Jedan red za mnogo nedovršenih funkcija; nestane kad se poveže poslednja", con: "Dok jedna funkcija čeka, gubitak svake druge prolazi ćutke",
    article: [
      ["Šta expect radi", `<p>Utiša upozorenje isto kao <code>allow</code>, a usput ga i <b>zabeleži</b>. Ako do kraja prevođenja nije bilo nijednog, javlja se provera <code>unfulfilled_lint_expectations</code>, na mestu oznake. Dakle, oznaka je tvrdnja: „ovde postoji razlog za to upozorenje“.</p>`],
      ["Zašto širina kvari stvar", `<p>Tvrdnja „u fajlu ima nečega neupotrebljenog“ tačna je i kad je neupotrebljena jedna funkcija i kad ih je deset. Prevodilac ne broji i ne pamti koja je bila razlog. Zato nova mrtva funkcija samo zameni staru.</p>`],
      ["Ista zamka na manjoj meri", `<p>Ne mora to da bude ceo fajl. <code>#[expect(unused_variables)]</code> iznad funkcije sa jednim neupotrebljenim argumentom pokriva i svaku promenljivu u njoj. Kad sutra neka ostane neupotrebljena greškom, oznaka je i dalje ispunjena. Test <code>small_print</code>.</p>`],
      ["Grupa je još šira", `<p><code>#[expect(unused)]</code> obuhvata celu grupu provera, i dovoljna mu je jedna iz nje. Nasuprot tome, <code>#[expect(unused_variables, unused_mut)]</code> su <b>dva</b> očekivanja, i svako mora da se ispuni.</p>`],
      ["Kada je ovo dovoljno", `<p>Kod novog fajla u kome još ništa nije povezano, a povezaće se odjednom. Tada nema funkcije čiji bi se poziv mogao izgubiti, a jedan red na vrhu se lako i nađe i obriše.</p>`],
    ],
    frames: (input) => flow(input, FILE), draw: draw("file"),
  };

  // ---------- 3. expect uz svaku funkciju ----------
  const ITEM = {
    mode: "item", lines: { kasni: '#[expect(dead_code, reason = "čeka obračun kašnjenja")]', popust: '#[expect(dead_code, reason = "čeka odluku o popustu")]' },
    tagLines: (s) => s.dead.map((k) => ITEM.lines[k]), endHl: ["// Tvrdnja: ovu funkciju još niko ne zove. Važi samo za nju."],
    put: (s) => `Iznad ${list(s.dead)} dolazi ${code("#[expect(dead_code)]")}, a u ${code("reason")} piše šta se čeka. Upozorenje je utišano, i svaka oznaka tvrdi nešto samo o svojoj funkciji.`,
    hear(s) {
      const p = [];
      if (s.caught.length) p.push(`${reportedLoss(s)} Oznake tu nema, pa ga ništa ne sakriva.`);
      if (s.stale.length) p.push(`${s.stale.length > 1 ? "Oznake" : "Oznaka"} iznad ${list(s.stale)} više ${s.stale.length > 1 ? "nisu tačne" : "nije tačna"}, jer poziv sada postoji. Prevodilac to javlja i ispisuje razlog koji je autor ostavio.`);
      if (!p.length && s.said.length) p.push(`Upozorenje za ${list(s.said.map((x) => x.k))} i dalje stoji, jer se poziv nije vratio.`);
      return p.join(" ") || (s.tags.length ? `Očekivanje iznad ${list(s.tags)} je i dalje ispunjeno, a ostalo se koristi. Tišina ovde nešto znači.` : "Oznaka više nema, a sve se koristi. Tišina ovde nešto znači.");
    },
    drop: (s) => `Suvišno se briše. Od sada će se svako upozorenje za ${list(s.stale)} videti, i baš to je cilj.`,
    finish: (t, lost, caught) => (lost ? `Izgubljenih poziva: ${code(lost)}, prijavljenih: ${code(caught)}. Ni iznad jedne funkcije koja se koristi nije ostala oznaka, pa je upozorenje moglo da se javi.` : t.at(-1).tagsAfter.length ? `Ništa nije izgubljeno. Oznaka u fajlu: ${code(t.at(-1).tagsAfter.length)}, i svaka je još opravdana.` : "Ništa nije izgubljeno, a u fajlu nema nijedne oznake. Sledeći gubitak bi se odmah video."),
  };
  const item = {
    id: "expect", tab: "3. expect uz funkciju", name: "#[expect] uz svaku funkciju", file: "expect_item", title: "Oznaka koja sama traži da bude obrisana", height: H, best: true,
    lead: "Svaka funkcija koja čeka ima svoj <code>#[expect(dead_code, reason = \"…\")]</code>. Čim je neko pozove, oznaka postane netačna, i prevodilac to kaže.",
    pro: "Nadživela oznaka se prijavi sama, zajedno sa razlogom; sledeći kvar se vidi", con: "Povezivanje funkcije traži i brisanje oznake; smeta kad se upozorenje ne javlja u svakom prevođenju",
    article: [
      ["Ideja", `<p>Privremeno utišavanje treba da ima kraj. Umesto datuma ili podsetnika, kraj je ovde <b>sam razlog</b>: dok niko ne zove <code>late_fee</code>, oznaka je tačna. Prvi poziv je čini netačnom, i to baš u izmeni koja je poziv dodala, pred onim ko zna šta se desilo.</p>`],
      ["Zašto to štiti i kasnije", `<p>Korist nije uredniji fajl. Kad se suvišna oznaka obriše, funkcija se vraća pod običan nadzor, pa će njen izgubljen poziv biti prijavljen. Test <code>every_history</code> prolazi kroz sve istorije od tri verzije, i pravi <code>rustc</code> prijavi svaki gubitak.</p>`],
      ["Šta piše u reason", `<p>Tekst se ispiše kao <code>= note:</code> ispod poruke. Neka zato kaže <b>šta se čeka</b>, a ne šta oznaka radi: „čeka obračun kašnjenja“, a ne „funkcija se ne koristi“. Onome ko povezuje funkciju to odmah kaže da li je čekanje završeno.</p>`],
      ["Upozorenje, a ne greška", `<p>Netačno očekivanje ne zaustavlja prevođenje. Sa <code>-D warnings</code> postaje greška, pa se ne može spojiti izmena koja ostavi suvišnu oznaku. Bez te provere, i uz naviku da se upozorenja ne čitaju, <code>expect</code> ne vredi više od <code>allow</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Testovi su drugo prevođenje.</b> Funkcija koju zove samo test u njemu je upotrebljena. Isti <code>expect</code> je tada u jednom prevođenju tačan, a u drugom nije; animacija je u tabu Dublje.</li>
        <li><b><code>pub</code> funkcija iz biblioteke</b> za <code>dead_code</code> nije mrtva, pa <code>expect</code> odmah javi da nije ispunjen.</li>
        <li><b>Provere iz clippy-ja</b>, na primer <code>#[expect(clippy::needless_return)]</code>, proverava samo clippy. Običan <code>rustc</code> o njima ćuti i kad su suvišne.</li>
        <li><b>Unutrašnji <code>allow</code></b> uzme upozorenje pre spoljašnjeg <code>expect</code>, pa ovaj ostane neispunjen.</li></ul>`],
      ["Od koje verzije", `<p><code>#[expect]</code> i <code>reason</code> postoje od Rusta 1.81. Biblioteka koja obećava stariji prevodilac još mora da koristi <code>allow</code>.</p>`],
    ],
    frames: (input) => flow(input, ITEM), draw: draw("item"),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: expect uz svaku funkciju",
    verdict: () => `<p>Sva tri rešenja u verziji 1 utišaju isto upozorenje. Razlikuju se tek kad razlog prođe. <code>allow</code> o tome ne kaže ništa. <code>expect</code> za ceo fajl kaže, ali tek kad prođu svi razlozi. <code>expect</code> uz funkciju kaže za svaku posebno, i zato jedini prijavi svaki izgubljen poziv.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se upozorenje javlja samo ponekad: na jednom operativnom sistemu, uz jedan feature, samo van testova, ili samo u nekim pozivima makroa. Tu je <code>expect</code> stalno negde netačan, a <code>allow</code> sa razlogom je mirno rešenje.</li>
      <li><b>Gde još:</b> kad se isti kod prevodi sa više verzija prevodioca uz <code>-D warnings</code>. Ako nova verzija provere više ne prijavi to mesto, prevođenje stane zbog oznake, a ne zbog koda.</li>
      <li><b>Kad ne treba nijedno:</b> ako se problem može otkloniti. Neupotrebljen argument dobije ime <code>_days</code>, a funkcija koju niko neće zvati se briše.</li>
      <li><b>Brzina nije merena.</b> Oznake deluju samo dok se program prevodi.</li></ul>`,
    article: [
      ["Pet istorija, tri oznake", `
        <p>Test <code>page_example</code> svaku verziju prevede pravim <code>rustc</code>-om, i oznaku obriše tek kad on kaže da je suvišna. U ćeliji je broj prijavljenih od broja izgubljenih poziva.</p>
        <table><thead><tr><th>šta <code>total</code> zove, po verzijama</th><th>allow</th><th>expect za fajl</th><th>expect uz funkciju</th></tr></thead><tbody>
        <tr><td>ništa, kasni, popust</td><td>0 od 1</td><td>0 od 1</td><td>1 od 1</td></tr>
        <tr><td>ništa, oba, popust</td><td>0 od 1</td><td>1 od 1</td><td>1 od 1</td></tr>
        <tr><td>kasni, ništa</td><td>1 od 1</td><td>0 od 1</td><td>1 od 1</td></tr>
        <tr><td>ništa, popust, kasni, ništa</td><td>0 od 2</td><td>0 od 2</td><td>2 od 2</td></tr>
        <tr><td>ništa, kasni, oba</td><td>nema gubitka</td><td>nema gubitka</td><td>nema gubitka</td></tr></tbody></table>
        <p>Treći red je važan: uzak <code>allow</code> tu je bolji od širokog <code>expect</code>-a. Koliko oznaka pokriva bitno je bar koliko i koja je.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>allow</th><th>expect za fajl</th><th>expect uz funkciju</th></tr></thead><tbody>
        <tr><td>poveži <code>late_fee</code></td><td>poziv; oznaka ostaje</td><td>poziv; oznaka ostaje zbog <code>discount</code></td><td>poziv, i brisanje oznake</td></tr>
        <tr><td>dodaj treću funkciju koja čeka</td><td>još jedna oznaka</td><td>ništa</td><td>još jedna oznaka</td></tr>
        <tr><td>nađi sve što još čeka</td><td>pretraga nađe i ono što više ne čeka</td><td>zna se samo da nešto čeka</td><td>pretraga za <code>expect(dead_code</code> nađe tačno to</td></tr>
        <tr><td>obriši funkciju od koje se odustalo</td><td>nestaje i oznaka</td><td>oznaka se javi ako je bila poslednja</td><td>nestaje i oznaka</td></tr>
        <tr><td>napiši test za funkciju koja čeka</td><td>ništa</td><td>ništa, dok u fajlu ima još nešto neupotrebljeno</td><td>oznaka mora na <code>cfg_attr(not(test), …)</code></td></tr></tbody></table>`],
      ["Kako da ceo projekat pređe na expect", `
        <p>Clippy ima dve provere za to, obe podrazumevano isključene. <code>clippy::allow_attributes</code> na svaki <code>#[allow]</code> kaže <code>help: replace it with: `+"`expect`"+`</code>. <code>clippy::allow_attributes_without_reason</code> traži <code>reason</code> i uz <code>allow</code> i uz <code>expect</code>. U <code>Cargo.toml</code>:</p>
        <pre><code>[lints.clippy]
allow_attributes = "warn"
allow_attributes_without_reason = "warn"</code></pre>
        <p>Prvo prevođenje posle zamene je ujedno i popis: svaki <code>expect</code> koji se odmah pobuni bio je <code>allow</code> bez razloga.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Ostaviti upozorenje.</b> Pošteno je, ali sa <code>-D warnings</code> ne prolazi, a bez toga se izgubi među ostalima.</li>
        <li><b><code>_late_fee</code>.</b> Donja crta ispred imena takođe utiša <code>dead_code</code>, i ima isti nedostatak kao <code>allow</code>: ostaje i kad se funkcija koristi.</li>
        <li><b><code>todo!()</code> ili grana u gitu.</b> Funkcija koja ne ulazi u glavni kod dok ne zatreba nema šta da utiša. Često najbolje, kad je čekanje kratko.</li>
        <li><b>Test za iznos.</b> Pronašao bi izgubljen poziv i bez ijedne oznake, i kaže više: koliki je račun. Upozorenje pomaže tamo gde se testa niko nije setio.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const DEAD = "function is never used";
  const LEVELS = [["allow", "ćuti", "ćuti", 0, 0], ["expect", "ćuti", "warning: … unfulfilled", 0, 1], ["warn", `warning: ${DEAD}`, "ćuti", 1, 0], ["deny", `error: ${DEAD}`, "ćuti", 1, 0], ["forbid", `error: ${DEAD}`, "ćuti", 1, 0]];
  const levels = {
    label: "Pet nivoa, i kada koji progovori", height: 300,
    frames: () => [
      { on: 0, say: "<code>allow</code> ćuti u oba slučaja. Iz tišine se ne može zaključiti da li problem postoji." },
      { on: 1, say: "<code>expect</code> ćuti dok problem postoji, a javi se kad ga više nema." },
      { on: 2, say: "<code>warn</code> je tačno obrnuto. <code>expect</code> je dakle isto pitanje, sa suprotnim očekivanim odgovorom." },
      { on: 3, say: "<code>deny</code> pita isto što i <code>warn</code>, ali zaustavi prevođenje. Bliža oznaka ga ipak može nadjačati, i <code>allow</code> i <code>expect</code>." },
      { on: 4, say: "<code>forbid</code> to ne dozvoljava: <code>expect</code> ispod njega je greška E0453, <code>expect(dead_code) incompatible with previous forbid</code>." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "nivo"), label("h1", 132, 26, "funkciju niko ne zove"), label("h2", 480, 26, "funkcija se zove")];
      LEVELS.forEach(([n, a, b, wa, wb], i) => {
        const y = 38 + i * 50, on = i === f.on, show = i <= f.on;
        m.push(mark.cell(`n${i}`, 12, y, 104, 38, n, { size: 14, state: on ? "active" : show ? "seen" : "idle" }));
        [[a, wa, 132, 332], [b, wb, 480, 264]].forEach(([t, w, x, width], k) => m.push(mark.cell(`c${i}_${k}`, x, y, width, 38, show ? t : "", { size: 13, state: !show ? "ghost" : w ? "compare" : "seen" })));
      });
      return m;
    },
  };
  const BUILDS = [["#[expect(dead_code)]", "ćuti", "… unfulfilled", 1], ["#[cfg_attr(not(test), expect(dead_code))]", "ćuti", "ćuti", 0], ["#[cfg(test)]", "funkcije nema", "ćuti", 0]];
  const builds = {
    label: "Isti fajl, dva prevođenja", height: 218,
    frames: () => [
      { on: -1, say: "<code>late_fee</code> još niko ne zove, ali je za nju već napisan test. <code>cargo build</code> test ne vidi. <code>cargo test</code> ga prevede, i u tom prevođenju se funkcija koristi." },
      { on: 0, say: "Običan <code>expect</code> je u prvom prevođenju tačan, a u drugom nije. Brisanjem oznake bi se samo zamenilo koje se buni." },
      { on: 1, say: "<code>cfg_attr</code> stavi oznaku samo kad se ne prevode testovi. Kad <code>total</code> pozove funkciju, <code>cargo build</code> će se i dalje javiti." },
      { on: 2, say: "Ako je funkcija napisana <b>samo</b> zbog testova, ne čeka ništa. Sa <code>#[cfg(test)]</code> je u programu nema, pa oznaka i ne treba." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "iznad funkcije piše"), label("h1", 404, 26, "cargo build"), label("h2", 580, 26, "cargo test")];
      BUILDS.forEach(([t, a, b, bad], i) => {
        const y = 40 + i * 56, on = i === f.on, show = i <= f.on;
        m.push(mark.cell(`t${i}`, 12, y, 376, 42, t, { size: 14, state: on ? "active" : show ? "seen" : "idle" }));
        m.push(mark.cell(`a${i}`, 404, y, 160, 42, show ? a : "", { size: 13, state: show ? "found" : "ghost" }), mark.cell(`b${i}`, 580, y, 160, 42, show ? b : "", { size: 13, state: !show ? "ghost" : bad ? "compare" : "found" }));
      });
      return m;
    },
  };

  LC.start({
    title: "#[expect] instead of #[allow]", group: "Modules and testing", home: "rust_patterns/index.html", strict: true,
    summary: "Upozorenje utišano sa expect javi se kad razlog prođe, pa stara oznaka ne sakrije nov kvar.",
    input: {
      fields: [{ id: "versions", label: "šta total zove, po verzijama", size: 46 }],
      presets: [
        { label: "Popust istisne kašnjenje", values: { versions: "ništa, kasni, popust" } },
        { label: "Povezane zajedno", values: { versions: "ništa, kasni+popust, popust" } },
        { label: "Kašnjenje od početka", values: { versions: "kasni, ništa" } },
        { label: "Dva gubitka", values: { versions: "ništa, popust, kasni, ništa" } },
        { label: "Ništa se ne izgubi", values: { versions: "ništa, kasni, kasni+popust" } },
      ],
      parse({ versions }) {
        const all = versions.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).map((t) => {
          if (t === "ništa" || t === "nista") return [];
          const parts = t.split("+").map((p) => p.trim());
          if (parts.some((p) => !KEYS.includes(p)) || new Set(parts).size !== parts.length) throw new Error(`„${t}“: verzija je ništa, kasni, popust ili kasni+popust.`);
          return KEYS.filter((k) => parts.includes(k));
        });
        if (all.length < 2 || all.length > 4) throw new Error("Za prikaz od dve do četiri verzije, odvojene zarezom.");
        return { versions: all };
      },
      random(rnd) {
        return { versions: Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => KEYS.filter(() => rnd() < 0.5)) };
      },
      // Pravila su ona iz testa every_history, koji ih poredi sa pravim rustc-om.
      valid({ versions: v }, answer, { id }) {
        let lost = 0, said = 0;
        for (let i = 1; i < v.length; i++) for (const k of v[i - 1]) if (!v[i].includes(k)) {
          lost++;
          if (id === "expect" || (id === "allow" && v[0].includes(k)) || (id === "fajl" && v.slice(0, i).some((c) => c.length === 2))) said++;
        }
        return answer === (id === "zadatak" ? `izgubljenih poziva: ${lost}` : `izgubljenih poziva: ${lost}, prijavljeno: ${said}`);
      },
    },
    scenes: [task, allow, file, item],
    compare,
    deep: {
      figures: { Struktura: levels, "Kako se implementira": builds },
      article: [
        ["Problem", `<p>Utišano upozorenje je odluka doneta jednog dana, na osnovu onoga što je tada važilo. Kod se menja, a odluka ostaje zapisana bez datuma. Posle nekog vremena niko ne zna koje oznake još nešto znače, pa ih niko ne sme ni da dira.</p>`],
        ["Rešenje", `<p>Oznaka se piše kao tvrdnja koja može da postane netačna. Prevodilac ionako računa da li se upozorenje javlja, pa mu je dovoljno reći da se očekuje. Kad ga ne bude, on pokaže na oznaku. Nadzor nad izuzecima tako radi isti alat koji ih je i izazvao.</p>`],
        ["Analogija", `<p>Papir „lift ne radi“ na vratima. Običan papir ostane i kad se lift popravi, pa ljudi mesecima idu stepenicama, a kad se lift sledeći put pokvari, papir više nikome ništa ne kaže. <code>expect</code> je papir koji zapišti čim lift krene.</p>`],
        ["Struktura", `
          <ul><li><b>Provera</b> (lint): ime onoga što se javlja, <code>dead_code</code>.</li>
          <li><b>Nivo</b>: <code>allow</code>, <code>expect</code>, <code>warn</code>, <code>deny</code> ili <code>forbid</code>. Šesti, <code>force-warn</code>, zadaje se samo iz komandne linije, i ispiše upozorenje uprkos oznaci.</li>
          <li><b>Mesto</b>: red, funkcija, modul ili ceo paket. Oznaka važi za sve ispod sebe.</li>
          <li><b>Razlog</b>: <code>reason = "…"</code>, ispiše se uz poruku.</li>
          <li><b>Čuvar</b>: provera <code>unfulfilled_lint_expectations</code>. Nju samu nije moguće očekivati.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Kod koji čeka da bude povezan, kao ovde.</li>
          <li>Prelazak na novu verziju biblioteke: <code>#[expect(deprecated)]</code> na mestima koja još nisu stigla na red. Ko zameni poziv, dobije podsetnik da obriše oznaku.</li>
          <li>Mesto na kome clippy predlaže nešto što ovde ne odgovara, a razlog može da prođe.</li>
          <li><b>Ne:</b> kad upozorenje zavisi od sistema, feature-a ili ulaza makroa, i ne umesto popravke koja traje minut.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Prvo probaj da otkloniš uzrok. Oznaka je za ono što se danas ne može.</li>
          <li>Napiši <code>#[expect(ime_provere, reason = "šta se čeka")]</code> na <b>najmanjem</b> mestu koje pomaže: na promenljivoj pre nego na funkciji, na funkciji pre nego na modulu.</li>
          <li>Navedi tačnu proveru, a ne grupu kao <code>unused</code>.</li>
          <li>Pusti i <code>cargo build</code> i <code>cargo test</code>. Ako se jedno buni, razlog ne važi u oba.</li>
          <li>U proveri pre spajanja koristi <code>-D warnings</code>, da suvišna oznaka ne može da ostane.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nema suvišnih oznaka, pa svaka koja postoji još nešto znači.</li>
          <li><b>Za:</b> podsetnik stiže onome ko je uklonio razlog, u istoj izmeni.</li>
          <li><b>Protiv:</b> izmena na jednom mestu traži brisanje reda na drugom, ponekad u tuđem fajlu.</li>
          <li><b>Protiv:</b> prati samo ono što prevodilac ume da primeti. Da je <code>late_fee</code> pozvana sa pogrešnim računom, ne bi rekao ništa.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../must_use/index.html"><b>#[must_use]</b></a>: suprotan smer, autor <b>uključi</b> upozorenje koje inače ne bi postojalo.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: grana <code>_</code> je kao širok <code>allow</code>, prihvati i slučaj koji tada nije postojao.</li>
          <li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: provere <code>unreachable_pub</code> i <code>unnameable_types</code>, i zašto <code>pub</code> funkcija za prevodioca nije neupotrebljena.</li>
          <li><a href="../additive_features/index.html"><b>Additive features</b></a>: kad se kod razlikuje po feature-u, razlikuju se i upozorenja.</li>
          <li><a href="../const_assert/index.html"><b>Compile-time assertions</b></a>: još jedna tvrdnja koju proverava prevodilac, ali o vrednosti, a ne o upozorenju.</li>
          <li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: test za iznos hvata i ono što nijedno upozorenje ne može.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/attributes/diagnostics.html#the-expect-attribute" target="_blank" rel="noopener">The expect attribute</a> i <a href="https://doc.rust-lang.org/reference/attributes/diagnostics.html#lint-reasons" target="_blank" rel="noopener">Lint reasons</a> u referenci jezika, <a href="https://doc.rust-lang.org/rustc/lints/levels.html" target="_blank" rel="noopener">Lint Levels</a> i <a href="https://doc.rust-lang.org/rustc/lints/listing/warn-by-default.html#unfulfilled-lint-expectations" target="_blank" rel="noopener">unfulfilled_lint_expectations</a> u knjizi o <code>rustc</code>-u.</p>`],
      ],
    },
  });
})();
