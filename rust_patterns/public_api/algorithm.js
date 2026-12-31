// Re-export the public API: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const HOME = { Invoice: "invoice", Vat: "tax", round: "tax" };
  const last = (p) => p.split("::").at(-1);
  const deep = (p) => `${HOME[last(p)]}::${last(p)}`;
  const isDeep = (p) => p.includes("::");
  /** Putanja koje u verziji 1.1 više nema: `Vat` je u drugom modulu, a `round` ima novo ime. */
  const moved = (p) => p === "tax::Vat" || p === "tax::round";
  const total = (early, late) => `odbijeno pri pisanju: ${early}, puklo posle izmene: ${late}`;
  const H = 316;

  // ---------- zajednički crtež ----------
  // Levo je paket: gore ono što je izneto u koren, ispod moduli sa stavkama. Desno su programi i putanja koju su napisali.
  const MX = { invoice: 28, tax: 153, rates: 278 }, MW = 113;
  const paket = (f, { pub = "pub mod", root = false } = {}) => {
    const m = [label("lv", 16, 22, `paket billing, verzija ${f.v}`), mark.cell("crate", 16, 30, 388, 218, "", { state: "idle" })];
    const mods = f.v === "1.1" ? ["invoice", "tax", "rates"] : ["invoice", "tax"], vat = f.v === "1.1" ? "rates" : "tax", hot = f.hot ?? {};
    if (root) {
      [["Invoice", "invoice", "invoice"], ["Vat", "tax", vat]].forEach(([t, at, to]) => {
        m.push(mark.cell(`k${t}`, MX[at], 44, MW, 30, t, { size: 13, state: hot[`k${t}`] ?? "found" }), mark.link(`u${t}`, MX[at] + MW / 2, 76, MX[to] + MW / 2, 117, { arrow: true, state: hot[`k${t}`] ? "active" : "ghost" }));
      });
      m.push(label("lk", 278, 64, "pub use"));
    }
    mods.forEach((n) => m.push(mark.cell(`m${n}`, MX[n], 120, MW, 114, "", { state: hot[`m${n}`] ?? (pub === "mod" ? "dim" : "seen") }), mark.text(`t${n}`, MX[n] + MW / 2, 138, `${pub} ${n}`, { anchor: "middle", size: 12 })));
    const item = (key, mod, row, t) => m.push(mark.cell(`i${key}`, MX[mod] + 8, 148 + row * 40, MW - 16, 30, t, { size: 13, state: hot[key] ?? "idle" }));
    item("Invoice", "invoice", 0, "Invoice");
    item("Vat", vat, 0, "Vat");
    item("round", "tax", 1, f.v === "1.1" ? "to_dinars" : "round");
    return m;
  };
  const users = (f, programs) => [label("lp", 424, 22, "programi i njihov use"), ...programs.flatMap((p, i) => {
    const r = f.res[i] ?? ["", "ghost"], y = 30 + i * 56, st = f.i === i ? "active" : "idle";
    return [mark.cell(`n${i}`, 424, y, 78, 48, p.name, { size: 13, state: st }), mark.cell(`p${i}`, 508, y, 236, 24, f.path?.[i] ?? "", { size: 13, state: st }), mark.cell(`r${i}`, 508, y + 24, 236, 24, r[0], { size: 12, state: r[1] })];
  })];
  const board = (o) => (f, { programs }) => [...paket(f, o), ...users(f, programs), mark.cell("note", 16, 266, 728, 32, f.note[0], { size: 14, state: f.note[1] })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Fajl se preseli, a tuđi program pukne", height: H,
    lead: "Biblioteka <code>billing</code> računa iznose sa porezom. Autor želi da podeli jedan fajl na dva. Nijedan tip i nijedan račun se ne menja. Ko to sme da primeti?",
    article: [
      ["Šta se tačno traži", `
        <p>U verziji 1.0 su <code>Vat</code> i pomoćna funkcija <code>round</code> u modulu <code>tax</code>. U verziji 1.1 <code>Vat</code> prelazi u nov modul <code>rates</code>, a <code>round</code> dobija jasnije ime <code>to_dinars</code>. Broji se koliko programa koji koriste biblioteku posle toga ne može da se prevede.</p>`],
      ["Šta je program zaista napisao", `
        <p>Red <code>use billing::tax::Vat;</code> ima tri dela: paket, modul i ime. Paket i ime su ono što program želi. Modul je mesto gde je autor taj tip <b>slučajno držao</b> onog dana kad je program pisan. Ako je i on deo adrese, onda i raspored fajlova postaje obećanje.</p>`],
      ["Šta znači modul u ovim primerima", `
        <p>Da bi stalo na jednu stranu, moduli su napisani u istom fajlu, <code>mod tax { … }</code>. Sa posebnim fajlom <code>tax.rs</code> i redom <code>mod tax;</code> pravila o vidljivosti su ista.</p>`],
    ],
    frames({ programs }) {
      const res = [], want = [...new Set(programs.map((p) => last(p.path)))], hotOf = (n, s) => ({ [n]: s });
      const f = [{ v: "1.0", res, note: ["dva fajla: invoice.rs i tax.rs", "idle"], say: `Biblioteka ima dva fajla, dakle dva modula. ${code("Invoice")} koristi i ${code("Vat")} i ${code("round")} iz drugog fajla.` }];
      programs.forEach((p, i) => {
        const n = last(p.path), inner = n === "round";
        res[i] = inner ? ["unutrašnja stvar", "compare"] : ["namenjeno korisniku", "found"];
        f.push({ v: "1.0", i, path: programs.map((q, k) => (k <= i ? last(q.path) : "")), res: [...res], hot: hotOf(n, inner ? "compare" : "found"), note: [`${p.name} želi ${n}`, "active"], say: inner ? `Program ${code(p.name)} hoće ${code("round")}. Ta funkcija je napisana samo da bi je zvao ${code("invoice")}, i autor je nikome nije ponudio.` : `Program ${code(p.name)} hoće ${code(n)}. Zbog toga biblioteka i postoji.` });
      });
      const path = programs.map((q) => last(q.path));
      f.push({ v: "1.1", path, res: [...res], hot: { Vat: "active", mrates: "active" }, note: [`novi fajl: rates.rs`, "active"], say: `Verzija 1.1: ${code("Vat")} prelazi u svoj fajl, a ${code("round")} dobija novo ime. Kod tipa je isti, znak po znak.` });
      f.push({ v: "1.1", path, res: [...res], hot: {}, note: ["testovi biblioteke prolaze", "found"], say: `Autor popravi ${code("use")} u svojim fajlovima, i svi njegovi testovi prolaze. Tuđe programe ne vidi.` });
      f.push({ v: "1.1", path, res: [...res], hot: Object.fromEntries(want.map((n) => [n, n === "round" ? "compare" : "found"])), note: [`različitih imena koja programi žele: ${want.length}`, "seen"], answer: `traženih imena: ${want.length}`, say: `Programi žele imena, a ne fajlove: različitih je ${code(want.length)}. Može li im se dati ime, a da se fajl ne pomene?` });
      return f;
    },
    draw: board({ pub: "mod" }),
  };

  // ---------- 1. javni moduli ----------
  const open = {
    id: "moduli", tab: "1. Javni moduli", name: "Samo pub mod", file: "open_modules", title: "Raspored fajlova je postao adresa", height: H,
    lead: "Ispred svakog modula stoji <code>pub</code>, pa se do svega stiže putanjom kroz fajlove. Ništa više nije potrebno da bi biblioteka radila.",
    pro: "Nema šta da se održava: putanja je mesto u kodu", con: "Svako premeštanje je lom za korisnike, a i unutrašnje funkcije su javne",
    article: [
      ["Zašto se ovako počinje", `
        <p>Kad se program podeli na fajlove, kompajler kaže da je modul privatan. Poruka E0603 pokaže baš na njegov red, pa je najkraća popravka <code>pub</code> ispred njega. Za jedan program je to u redu. Za biblioteku je time objavljeno sve što u fajlu ima <code>pub</code>.</p>`],
      ["Zašto je i round javna", `
        <p><code>invoice</code> i <code>tax</code> su dva modula, pa <code>round</code> mora da bude vidljiva van svog. <code>pub</code> to rešava, ali kaže „svima“, a mislilo se „nama“. Ko je nađe u dokumentaciji ili u dopuni editora, nema način da zna da nije za njega.</p>`],
      ["Koje su to greške", `
        <p>Posle izmene program dobija:</p>
        <pre><code>error[E0432]: unresolved import `+"`billing::tax::Vat`"+`</code></pre>
        <p>Da je <code>tax</code> i dalje uvozio <code>Vat</code> za sebe, običnim <code>use</code>, poruka bi bila E0603, <code>struct `+"`Vat`"+` is private</code>. Uzrok je isti: na toj adresi više nema javnog imena.</p>`],
      ["Šta kažu pravila o verzijama", `
        <p>Premeštanje javne stavke je velika izmena, i traži verziju 2.0: <a href="https://doc.rust-lang.org/cargo/reference/semver.html#item-remove" target="_blank" rel="noopener">SemVer Compatibility</a>. Dakle, uz ovakav raspored autor ne sme da podeli fajl bez nove velike verzije.</p>`],
      ["Kada je ovo ispravno", `
        <p>U programu koji niko ne uvozi: svi koji koriste modul su u istom projektu, i kompajler ih sve prijavi odjednom. I kad je modul <b>smislena celina</b> za korisnika, kao <code>std::fs</code> ili <code>std::collections</code>. Tada je njegovo ime namerno deo adrese.</p>`],
    ],
    frames({ programs }) {
      const path = [], res = [], f = [{ v: "1.0", res: [], note: ["oba modula su javna", "idle"], hl: ["pub mod invoice {", "pub mod tax {"], say: `Dva fajla, dva javna modula. Do svakog imena vodi tačno jedna putanja, i u njoj piše ime fajla.` }];
      programs.forEach((p, i) => {
        const d = deep(p.path), n = last(p.path);
        path[i] = `billing::${d}`; res[i] = ["1.0: prolazi", "found"];
        f.push({ v: "1.0", i, path: [...path], res: [...res], hot: { [n]: "active" }, note: [`${p.name} uvozi ${d}`, "active"], hl: [n === "round" ? "pub fn round(para: u64) -> u64 {" : n === "Vat" ? "pub struct Vat(u64);" : "pub struct Invoice(u64);"], say: n === "round" ? `${code(p.name)} je našao ${code("round")}. Funkcija je ${code("pub")} zbog modula ${code("invoice")}, a to znači i zbog svih ostalih.` : !isDeep(p.path) ? `${code(p.name)} bi hteo samo ${code(`billing::${n}`)}, ali te adrese nema. Napisao je ${code(path[i])}.` : `${code(p.name)} je napisao ${code(path[i])}, sa imenom modula u sredini.` });
      });
      f.push({ v: "1.1", path: [...path], res: [...res], hot: { Vat: "active", mrates: "active", round: "active" }, note: ["Vat je u rates, a round je to_dinars", "active"], hl: ["pub mod tax {"], say: `Izlazi verzija 1.1. ${code("Vat")} je prešao u ${code("rates")}. Na staroj adresi nema ničega.` });
      programs.forEach((p, i) => {
        const d = deep(p.path), bad = moved(d);
        res[i] = bad ? ["1.1: E0432", "compare"] : ["1.1: prolazi", "found"];
        f.push({ v: "1.1", i, path: [...path], res: [...res], hot: { [last(d)]: bad ? "compare" : "found" }, note: [bad ? `nema više ${d}` : `${d} je ostao gde je bio`, bad ? "compare" : "found"], hl: [d.startsWith("tax") ? "pub mod tax {" : "pub mod invoice {"], say: bad ? `${code(p.name)} ne može da se prevede: ${code("unresolved import")}. ${last(d) === "Vat" ? "Tip postoji, isti je, samo mu se promenio fajl." : "Autor nije ni znao da ovu funkciju neko koristi."}` : `${code(p.name)} prolazi, jer se baš taj fajl nije menjao.` });
      });
      const late = programs.filter((p) => moved(deep(p.path))).length;
      f.push({ v: "1.1", path, res, note: [total(0, late), late ? "compare" : "found"], answer: total(0, late), hl: ["pub mod invoice {", "pub mod tax {"], say: late ? `Puklo je programa: ${code(late)} od ${code(programs.length)}, zbog izmene koja nije promenila nijedan rezultat.` : `Ovog puta nije puklo ništa, jer niko nije uvezao premešteno. Autor to nije mogao da zna.` });
      return f;
    },
    draw: board(),
  };

  // ---------- 2. dve putanje ----------
  const two = {
    id: "dve", tab: "2. Dve putanje", name: "pub mod uz pub use", file: "two_paths", title: "Kratka adresa postoji, ali ni duga nije zatvorena", height: H,
    lead: "Na vrh biblioteke su dodata dva reda <code>pub use</code>. Sada postoji i <code>billing::Vat</code>. Moduli su ostali javni, da se ne bi pokvarilo ništa staro.",
    pro: "Ništa postojeće ne puca, a novi programi dobijaju adresu koja ne zavisi od fajla", con: "Isto ime ima dve adrese, i samo jedna od njih je sigurna",
    article: [
      ["Šta radi pub use", `
        <p>Običan <code>use</code> uvodi ime za ovaj modul. <code>pub use</code> ga usput i objavi pod ovom adresom. Tip se ne kopira i ne nastaje drugi: <code>billing::Vat</code> i <code>billing::tax::Vat</code> su isti tip, i mogu se mešati. Test <code>two_paths_are_one_type</code>.</p>`],
      ["Šta je popravljeno", `
        <p>U verziji 1.1 autor promeni desnu stranu: <code>pub use rates::Vat;</code>. Adresa <code>billing::Vat</code> ostaje, samo pokazuje na drugi fajl. Ko je uvozio nju, ne primeti ništa.</p>`],
      ["Šta je ostalo", `
        <p>Obećanje je dato dva puta. Duga adresa i dalje radi, stoji u starim primerima i u kodu koji neko prepiše. Zato autor fajl opet ne sme da pomeri. A <code>round</code> niko nije ni dirao: javna je kao i pre.</p>`],
      ["Kada je ovo prava mera", `
        <p>Kad je biblioteka već objavljena sa javnim modulima. Zatvaranje modula bi samo po sebi bilo lom, pa ide u sledeću veliku verziju. Do tada se nova adresa doda, a stara označi kao zastarela. Kako, i zašto oznaka na <code>pub use</code> ne radi, pokazuje animacija u tabu Dublje.</p>
        <p>Namerno dve adrese ima i standardna biblioteka: <code>std::collections::HashMap</code> i <code>std::collections::hash_map::HashMap</code>. Tu modul čuva ono što treba ređe, na primer <code>Entry</code>.</p>`],
    ],
    frames({ programs }) {
      const path = programs.map((p) => `billing::${p.path}`), res = [], USE = ["pub use invoice::Invoice;", "pub use tax::Vat;"];
      const f = [{ v: "1.0", res: [], hot: { kInvoice: "active", kVat: "active" }, note: ["Invoice i Vat imaju i kratku adresu", "active"], hl: USE, say: `Dva reda na vrhu iznose ${code("Invoice")} i ${code("Vat")} u koren paketa. Moduli ispod su i dalje javni.` }];
      programs.forEach((p, i) => {
        const n = last(p.path), d = isDeep(p.path);
        res[i] = ["1.0: prolazi", "found"];
        f.push({ v: "1.0", i, path: path.slice(0, i + 1), res: [...res], hot: d ? { [n]: "active" } : { [n]: "active", [`k${n}`]: "active" }, note: [`${p.name}: ${d ? "duga" : "kratka"} adresa`, "active"], hl: [d ? (p.path.startsWith("tax") ? "pub mod tax {" : "pub mod invoice {") : USE[n === "Vat" ? 1 : 0]], say: d ? n === "round" ? `${code("round")} nije iznet u koren, ali je modul otvoren. ${code(p.name)} do njega stiže bez ikakve prepreke.` : `${code(p.name)} koristi dugu adresu. Radi, i ništa ne kaže da postoji bolja.` : `${code(p.name)} uvozi iz korena. U njegovom redu nema imena fajla.` });
      });
      f.push({ v: "1.1", path, res: [...res], hot: { kVat: "active", Vat: "active", mrates: "active" }, note: ["pub use sada vodi u rates", "active"], hl: [USE[1]], say: `U verziji 1.1 autor taj red promeni u ${code("pub use rates::Vat;")}. Kratka adresa je ista, a vodi u drugi fajl.` });
      programs.forEach((p, i) => {
        const bad = moved(p.path), n = last(p.path), d = isDeep(p.path);
        res[i] = bad ? ["1.1: E0432", "compare"] : ["1.1: prolazi", "found"];
        f.push({ v: "1.1", i, path, res: [...res], hot: { [n]: bad ? "compare" : "found", ...(d ? {} : { [`k${n}`]: "active" }) }, note: [bad ? `nema više ${p.path}` : `${p.path} i dalje postoji`, bad ? "compare" : "found"], hl: [d ? (p.path.startsWith("tax") ? "pub mod tax {" : "pub mod invoice {") : USE[n === "Vat" ? 1 : 0]], say: bad ? `${code(p.name)} pada, isto kao u prvom rešenju. ${n === "Vat" ? "Kratka adresa mu nije pomogla, jer je nije koristio." : "Novo ime vidi samo onaj ko pogleda u kod biblioteke."}` : d ? `${code(p.name)} prolazi, ali samo zato što se baš taj fajl nije pomerio.` : `${code(p.name)} prolazi${n === "Vat" ? ", iako se fajl pomerio" : ""}.` });
      });
      const late = programs.filter((p) => moved(p.path)).length;
      f.push({ v: "1.1", path, res, note: [total(0, late), late ? "compare" : "found"], answer: total(0, late), hl: USE, say: late ? `Puklo je programa: ${code(late)}. Dobra adresa postoji, ali je pored nje ostala i loša, a korisnik ne zna koja je koja.` : `Nije puklo ništa: svako je pogodio adresu koja je ostala. Na to autor nije mogao da utiče.` });
      return f;
    },
    draw: board({ root: true }),
  };

  // ---------- 3. privatni moduli ----------
  const closed = {
    id: "izneto", tab: "3. Privatni moduli", name: "Privatan mod, pub use u korenu", file: "reexport", title: "Javno je tačno ono što piše na vrhu", height: H, best: true,
    lead: "Moduli gube <code>pub</code>, a dva reda <code>pub use</code> ostaju. <code>round</code> dobija <code>pub(crate)</code>: vide je svi fajlovi paketa i niko drugi.",
    pro: "Fajlovi se dele i spajaju bez nove velike verzije; ceo javni spisak je na jednom mestu", con: "Spisak se vodi ručno, a zaboravljen tip se ne prijavi sam",
    article: [
      ["Ideja", `
        <p>Vidljivost imena je lanac: da bi se stiglo do <code>billing::tax::Vat</code>, moraju da budu javni i <code>tax</code> i <code>Vat</code>. Kad <code>tax</code> nije javan, ta adresa spolja ne postoji. <code>pub use</code> otvara drugu, kraću, u kojoj modula nema.</p>`],
      ["Zašto Vat i dalje ima pub", `
        <p><code>pub use</code> može da iznese samo ono što je zaista javno. Sa <code>pub(crate) struct Vat</code> red <code>pub use tax::Vat;</code> ne prolazi, E0364. Reč <code>pub</code> uz tip kaže „sme da izađe“, a spisak u korenu kaže „izlazi, i to pod ovom adresom“.</p>`],
      ["pub(crate) za round", `
        <p>Isti red u kodu, a drugačije značenje: „nama“, a ne „svima“. Čak i da neko u žurbi doda <code>pub use tax::*;</code>, <code>round</code> ne bi izašla: zvezdica je preskoči. Zaboravljeno <code>pub</code> u privatnom modulu nađe provera <code>unreachable_pub</code>, koja se uključuje posebno; test <code>pub_that_reaches_nobody</code>.</p>`],
      ["Kada korisnik sazna da nešto ne sme", `
        <p>Kad piše kod, a ne posle nadogradnje. <code>use billing::tax::Vat;</code> odmah daje E0603, <code>module `+"`tax`"+` is private</code>, pa se napiše kratka adresa. Ko je hteo <code>round</code>, sazna da je nema i napiše svoju, ili zamoli autora da je objavi.</p>`],
      ["Dokumentacija", `
        <p><code>rustdoc</code> stavku iznetu iz privatnog modula opiše na mestu gde je izneta, kao da je tu i napisana: <a href="https://doc.rust-lang.org/rustdoc/write-documentation/re-exports.html" target="_blank" rel="noopener">Re-exports</a>. Čitalac vidi dva imena na prvoj strani, umesto dva modula u koja treba ući.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen tip.</b> Funkcija vraća <code>Summary</code>, a on nije na spisku. Program može da ga dobije, ali ne i da mu napiše ime. Vidi animaciju u tabu Dublje.</li>
        <li><b><code>pub use tax::*;</code></b> iznosi i ono što se u modul doda sledeće godine. Test <code>glob_exports_whatever_is_public</code>.</li>
        <li><b>Imena bez konteksta.</b> <code>tax::Error</code> i <code>invoice::Error</code> ne mogu oba u koren. Tada jedno treba preimenovati, <code>pub use tax::Error as TaxError;</code>, ili modul ipak ostaviti javnim.</li></ul>`],
    ],
    frames({ programs }) {
      const path = [], res = [], USE = ["pub use invoice::Invoice;", "pub use tax::Vat;"], CRATE = "pub(crate) fn round(para: u64) -> u64 {";
      const f = [{ v: "1.0", res: [], hot: { kInvoice: "active", kVat: "active" }, note: ["javno: Invoice i Vat, i ništa više", "active"], hl: USE, say: `Koren je isti kao malopre, ali moduli ispod nisu javni. Ova dva reda su sada <b>ceo</b> javni spisak.` }];
      programs.forEach((p, i) => {
        const n = last(p.path);
        path[i] = `billing::${p.path}`;
        if (isDeep(p.path)) {
          res[i] = ["1.0: E0603", "compare"];
          f.push({ v: "1.0", i, path: [...path], res: [...res], hot: { [`m${HOME[n]}`]: "compare" }, note: [`module \`${HOME[n]}\` is private`, "compare"], hl: [`mod ${HOME[n]} {`], say: `${code(p.name)} piše dugu adresu i odmah dobija grešku: modul ${code(HOME[n])} je privatan. To se dešava <b>dok se program piše</b>.` });
        }
        const none = n === "round";
        if (!none) path[i] = `billing::${n}`;
        res[i] = none ? ["piše svoju funkciju", "seen"] : ["1.0: prolazi", "found"];
        f.push({ v: "1.0", i, path: [...path], res: [...res], hot: none ? { round: "compare" } : { [n]: "active", [`k${n}`]: "active" }, note: [none ? "round je samo za ovaj paket" : `billing::${n}`, none ? "seen" : "found"], hl: [none ? CRATE : USE[n === "Vat" ? 1 : 0]], say: none ? `Kratke adrese za ${code("round")} nema, jer je ${code("pub(crate)")}. ${code(p.name)} piše svoju, i od tuđe unutrašnjosti ne zavisi.` : isDeep(p.path) ? `Ispravka je kraća od greške: ${code(path[i])}.` : `${code(p.name)} uvozi iz korena, i to je jedina adresa koja postoji.` });
      });
      f.push({ v: "1.1", path: [...path], res: [...res], hot: { kVat: "active", Vat: "active", mrates: "active" }, note: ["pub use sada vodi u rates", "active"], hl: [USE[1]], say: `Verzija 1.1: ${code("Vat")} je u novom fajlu, a taj red postaje ${code("pub use rates::Vat;")}. Spisak imena je isti.` });
      const early = programs.filter((p) => last(p.path) === "round").length;
      programs.forEach((p, i) => { if (last(p.path) !== "round") res[i] = ["1.1: prolazi", "found"]; });
      if (early < programs.length) f.push({ v: "1.1", path: [...path], res: [...res], hot: { kInvoice: "active", kVat: "active" }, note: ["nijedan use se ne menja", "found"], hl: USE, say: `Svi programi koji koriste biblioteku prolaze bez izmene. U njihovom kodu ne piše ništa što se pomerilo.` });
      f.push({ v: "1.1", path, res, note: [total(early, 0), "found"], answer: total(early, 0), hl: [...USE, CRATE], say: `Puklo je programa: ${code(0)}. ${early ? `Programa koji nisu dobili ono što su tražili: ${code(early)}, i to se saznalo prvog dana.` : "Niko nije ostao bez onoga što mu treba."} Autor sada sme da deli fajlove kad god hoće.` });
      return f;
    },
    draw: board({ pub: "mod", root: true }),
  };

  const compare = {
    verdictTitle: "Izabrano: privatni moduli i pub use u korenu",
    verdict: () => `<p>U sva tri rešenja biblioteka radi isto. Razlika je u tome šta je sve obećano. Javni moduli obećavaju raspored fajlova. Dve putanje obećavaju i raspored i spisak. Privatni moduli obećavaju samo spisak, i to onaj koji je neko namerno napisao.</p>
      <ul><li><b>Gde izabrano gubi:</b> u programu koji niko ne uvozi. Tu je <code>pub use</code> red više za svaki tip, a premeštanje ionako prijavi kompajler, svuda odjednom.</li>
      <li><b>Gde još:</b> u velikoj biblioteci. Kad ima sto tipova, jedan ravan spisak je teži za čitanje od nekoliko javnih modula sa smislenim imenima. Tada se isto pravilo primeni po modulu: javni su <code>http</code> i <code>json</code>, a fajlovi ispod njih nisu.</li>
      <li><b>I kad je kasno:</b> ako su moduli već objavljeni kao javni, zatvaranje je samo po sebi lom. Tada je drugo rešenje prelaz do sledeće velike verzije.</li>
      <li><b>Brzina nije merena,</b> jer nema šta: putanja postoji samo dok se program prevodi.</li></ul>`,
    article: [
      ["Pet putanja, tri biblioteke", `
        <p>Test <code>page_example</code> svaku biblioteku prevede kao poseban paket, u obe verzije, i uz nju po jedan program za svaku putanju:</p>
        <table><thead><tr><th>program piše</th><th>javni moduli</th><th>dve putanje</th><th>privatni moduli</th></tr></thead><tbody>
        <tr><td><code>billing::Invoice</code></td><td>nema je</td><td>radi, pa radi</td><td>radi, pa radi</td></tr>
        <tr><td><code>billing::Vat</code></td><td>nema je</td><td>radi, pa radi</td><td>radi, pa radi</td></tr>
        <tr><td><code>billing::invoice::Invoice</code></td><td>radi, pa radi</td><td>radi, pa radi</td><td>odmah E0603</td></tr>
        <tr><td><code>billing::tax::Vat</code></td><td>radi, pa E0432</td><td>radi, pa E0432</td><td>odmah E0603</td></tr>
        <tr><td><code>billing::tax::round</code></td><td>radi, pa E0432</td><td>radi, pa E0432</td><td>odmah E0603</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>javni moduli</th><th>dve putanje</th><th>privatni moduli</th></tr></thead><tbody>
        <tr><td>podeli fajl na dva</td><td>nova velika verzija</td><td>nova velika verzija</td><td>jedan red u korenu</td></tr>
        <tr><td>preimenuj pomoćnu funkciju</td><td>nova velika verzija</td><td>nova velika verzija</td><td>samo unutar paketa</td></tr>
        <tr><td>dodaj nov javni tip</td><td>ništa više</td><td>red u korenu, ili se zaboravi</td><td>red u korenu, inače ga nema</td></tr>
        <tr><td>kaži šta je sve javno</td><td>pročitaj sve fajlove</td><td>pročitaj sve fajlove</td><td>pročitaj vrh jednog fajla</td></tr>
        <tr><td>preimenuj javni tip</td><td>nova velika verzija</td><td>nova velika verzija</td><td>nova velika verzija</td></tr></tbody></table>
        <p>U poslednjem redu nema razlike. <code>pub use</code> štiti od promene mesta, a ne od promene imena.</p>`],
      ["Iz standardne biblioteke", `
        <p><code>Vec</code> uvozimo iz <code>std</code>, a napisan je u paketu <code>alloc</code>. To se vidi samo u porukama: <code>std::any::type_name::&lt;Vec&lt;u8&gt;&gt;()</code> daje <code>alloc::vec::Vec&lt;u8&gt;</code>. Kod <code>HashMap</code>-e piše <code>std::collections::hash::map::HashMap</code>, a modul <code>hash</code> spolja ne može ni da se uveze. Test <code>standard_library</code>. Dokumentacija za <code>type_name</code> zato i kaže da tekst nije zagarantovan.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>#[doc(hidden)] pub mod</code>.</b> Sakrije modul iz dokumentacije, ali ne i iz jezika: adresa radi i dalje. Koristi se kad makro mora da stigne do nečega što korisnik ne treba da zove.</li>
        <li><b>Modul <code>prelude</code>.</b> Posebno mesto za <code>use billing::prelude::*;</code>. Isti alat, <code>pub use</code>, a drugi cilj: kraći uvoz, najčešće za trait-ove.</li>
        <li><b><code>pub(super)</code> i <code>pub(in putanja)</code>.</b> Uže od <code>pub(crate)</code>, za podmodule. Vidi <a href="../../architecture/modular_monolith/index.html">Modular monolith</a>.</li>
        <li><b>Podela na više paketa.</b> Tada <code>pub use</code> iznosi i tuđe tipove, pa se vezuje i za njihovu verziju.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const unnamed = {
    label: "Tip koji ne može da se imenuje", height: 262,
    frames: () => [
      { n: 0, say: "<code>Invoice</code> je na spisku. Njegova metoda <code>summary()</code> vraća <code>Summary</code>, a taj tip je ostao u privatnom modulu. Biblioteka se prevede bez ijedne poruke." },
      { n: 1, say: "Program zove metodu i čita polje. Sve radi, jer ime tipa nigde nije napisano." },
      { n: 2, say: "Sada bi rezultat da stavi u svoju strukturu. Polje mora da ima tip, a za njega nema adrese: iz korena E0432, kroz modul E0603." },
      { n: 3, say: "Autor to može da otkrije sam. Provera <code>unnameable_types</code> kaže: <code>struct `Summary` is reachable but cannot be named</code>. Podrazumevano je isključena." },
      { n: 4, say: "Popravka je jedna reč na spisku: <code>pub use invoice::{Invoice, Summary};</code>. Pravilo je da na spisku bude i svaki tip iz javnih potpisa." },
    ],
    draw(f) {
      const L = { x: 16, y: 34, w: 250, h: 176 }, m = [label("a", 16, 24, "paket billing"), mark.cell("lib", L.x, L.y, L.w, L.h, "", { state: "idle" }), label("b", 330, 24, "program")];
      m.push(mark.cell("ki", 30, 48, 104, 34, "Invoice", { size: 14, state: "found" }), mark.cell("ks", 146, 48, 104, 34, f.n === 4 ? "Summary" : "", { size: 14, state: f.n === 4 ? "found" : "ghost" }));
      m.push(mark.cell("mi", 30, 100, 220, 96, "", { state: "dim" }), mark.text("mt", 140, 120, "mod invoice", { anchor: "middle", size: 12 }), mark.cell("i1", 40, 142, 94, 34, "Invoice", { size: 13, state: "seen" }), mark.cell("i2", 146, 142, 94, 34, "Summary", { size: 13, state: f.n === 3 ? "active" : f.n === 4 ? "seen" : f.n === 2 ? "compare" : "idle" }));
      [["let n = invoice.summary().net;", 1], ["struct Page { s: billing::Summary }", 2]].forEach(([t, k], i) => {
        const y = 48 + i * 82, show = f.n >= k, ok = k === 1 || f.n === 4;
        m.push(mark.cell(`q${i}`, 330, y, 414, 36, t, { size: 14, state: f.n === k ? "active" : show ? "seen" : "ghost" }), mark.cell(`o${i}`, 330, y + 38, 414, 28, show ? (ok ? "prolazi" : "E0432: unresolved import") : "", { size: 13, state: show ? (ok ? "found" : "compare") : "ghost" }));
      });
      m.push(mark.cell("w", 16, 222, 728, 30, f.n === 3 ? "unnameable_types: `Summary` is reachable but cannot be named" : f.n === 4 ? "bez upozorenja" : "podrazumevano: bez upozorenja", { size: 13, state: f.n === 3 ? "compare" : f.n === 4 ? "found" : "dim" }));
      return m;
    },
  };
  const WAYS = [["pub use crate::rates::Vat;", "nema", 0], ["#[deprecated] pub use ...", "nema", 0], ["#[deprecated] pub mod tax", "nema", 0], ["#[deprecated] pub type Vat = ...", "use of deprecated type alias", 1]];
  const old = {
    label: "Stara adresa kad je modul već bio javan", height: 268,
    frames: () => [
      { n: 0, say: "Moduli su objavljeni kao javni, a <code>Vat</code> je prešao u <code>rates</code>. Stari program i dalje piše <code>use billing::tax::Vat;</code>. Šta ostaviti na staroj adresi?" },
      { n: 1, say: "<code>pub use</code> u modulu <code>tax</code>: stari program radi. Ali niko ne sazna da adresu treba menjati, pa će isti problem stići u sledećoj velikoj verziji." },
      { n: 2, say: "Oznaka <code>#[deprecated]</code> na tom redu se prevede, a program ne dobije ništa. Kompajler gleda oznaku na samoj stavci, a ne na redu koji je iznosi." },
      { n: 3, say: "Ni oznaka na modulu ne stigne do ovog programa. Upozorenje dobija samo ko uveze sam modul, <code>use billing::tax;</code>." },
      { n: 4, say: "<code>type</code> je nova stavka, sa svojom oznakom, a isti tip. Stari program se prevede i dobije upozorenje sa novom adresom. Test <code>keeping_the_old_path</code> proverava sva četiri slučaja." },
    ],
    draw(f) {
      const m = [label("a", 16, 26, "u modulu tax ostaje"), label("b", 344, 26, "stari program"), label("c", 460, 26, "upozorenje")];
      WAYS.forEach(([t, w, good], k) => {
        const y = 38 + k * 56, on = f.n === k + 1, seen = f.n > k + 1, show = on || seen;
        m.push(mark.cell(`t${k}`, 16, y, 314, 42, t, { size: 14, state: on ? "active" : seen ? "seen" : "idle" }), mark.cell(`s${k}`, 344, y, 102, 42, show ? "prolazi" : "", { size: 13, state: show ? "found" : "ghost" }), mark.cell(`w${k}`, 460, y, 284, 42, show ? w : "", { size: 13, state: show ? (good ? "found" : "compare") : "ghost" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Re-export the public API", group: "Modules and testing", home: "rust_patterns/index.html", strict: true,
    summary: "Moduli su privatni, a pub use u korenu daje spisak javnih imena, pa premeštanje fajla ne kvari tuđi use.",
    input: {
      fields: [{ id: "programs", label: "program: šta uvozi", size: 58 }],
      presets: [
        { label: "Četiri programa", values: { programs: "sajt: Vat, kiosk: tax::Vat, izvoz: tax::round, knjiga: Invoice" } },
        { label: "Svi kratko", values: { programs: "sajt: Vat, kiosk: Invoice" } },
        { label: "Svi kroz module", values: { programs: "sajt: invoice::Invoice, kiosk: tax::Vat, izvoz: tax::Vat" } },
        { label: "Samo pomoćna funkcija", values: { programs: "izvoz: tax::round" } },
      ],
      parse({ programs }) {
        const list = programs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^([\p{L}\d]{1,7}):\s*(\S+)$/u.exec(t);
          if (!m) throw new Error(`„${t}“: piše se ime programa do 7 slova, dvotačka i putanja.`);
          if (!["Invoice", "Vat", "invoice::Invoice", "tax::Vat", "tax::round"].includes(m[2])) throw new Error(`„${m[2]}“: moguće su Invoice, Vat, invoice::Invoice, tax::Vat i tax::round.`);
          return { name: m[1], path: m[2] };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz od jednog do četiri programa, odvojena zarezom.");
        if (new Set(list.map((p) => p.name)).size !== list.length) throw new Error("Svaki program treba da ima svoje ime.");
        return { programs: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { programs: ["sajt", "kiosk", "izvoz", "knjiga"].slice(0, 1 + Math.floor(rnd() * 4)).map((name) => ({ name, path: pick(["Invoice", "Vat", "invoice::Invoice", "tax::Vat", "tax::round"]) })) };
      },
      // Ishodi su prepisani iz testa page_example, koji programe zaista prevodi.
      valid({ programs }, answer, { id }) {
        const late = { moduli: { Vat: 1, "tax::Vat": 1, "tax::round": 1 }, dve: { "tax::Vat": 1, "tax::round": 1 }, izneto: {} }[id];
        if (!late) return answer === `traženih imena: ${new Set(programs.map((p) => p.path.replace(/^.*::/, ""))).size}`;
        const early = id === "izneto" ? programs.filter((p) => p.path === "tax::round").length : 0;
        return answer === `odbijeno pri pisanju: ${early}, puklo posle izmene: ${programs.reduce((n, p) => n + (late[p.path] ?? 0), 0)}`;
      },
    },
    scenes: [task, open, two, closed],
    compare,
    deep: {
      figures: { Struktura: unnamed, "Kako se implementira": old },
      article: [
        ["Problem", `
          <p>Raspored fajlova se menja često i s razlogom: fajl naraste, dve teme se razdvoje, ime postane jasnije. Javna adresa ne sme da se menja skoro nikad. Kad su to iste stvari, jedna od njih pati. Ili autor ne dira raspored koji mu smeta, ili korisnici posle svake nadogradnje popravljaju <code>use</code>.</p>`],
        ["Rešenje", `
          <p>Adresa i mesto se razdvoje. Fajlovi su raspoređeni kako odgovara onome ko ih piše, a u korenu stoji spisak imena za onoga ko ih koristi. Između njih je jedan red po imenu, i samo se on menja kad se fajl pomeri.</p>`],
        ["Analogija", `
          <p>Firma ima centralu. Ko traži računovodstvo, zove jedan broj, a centrala ga prebaci u sobu gde računovođa tog meseca sedi. Kad bi u imeniku pisao broj lokala, svako preseljenje bi značilo nov imenik. A lokali koje centrala ne daje postoje i dalje, samo se zovu iznutra. To je <code>pub(crate)</code>.</p>`],
        ["Struktura", `
          <ul><li><b>Koren</b>, <code>lib.rs</code>: redovi <code>pub use</code>, i ništa drugo što bi ih sakrilo.</li>
          <li><b>Privatni moduli</b>: <code>mod tax;</code>, raspoređeni po volji autora.</li>
          <li><b><code>pub</code> tip</b> u privatnom modulu: sme da izađe, ako je na spisku.</li>
          <li><b><code>pub(crate)</code> stavka</b>: deli se među fajlovima, i ne može da izađe ni greškom.</li>
          <li><b>Tipovi iz potpisa</b>: sve što javna funkcija prima ili vraća mora i samo da bude na spisku.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Kad paket uvozi neko ko nije u istom projektu, ili se ne prevodi zajedno sa njim.</li>
          <li>Kad jedan projekat ima više paketa: i između njih je <code>lib.rs</code> granica.</li>
          <li>Pre prvog objavljivanja. Posle toga je zatvaranje modula već lom.</li>
          <li><b>Ne:</b> u samom programu, i ne za module čije ime korisniku nešto znači.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>U <code>lib.rs</code> zameni svaki <code>pub mod</code> sa <code>mod</code>. Kompajler sada prijavi svako mesto u testovima i primerima koje je zavisilo od rasporeda.</li>
          <li>Za svako ime koje korisniku treba dodaj <code>pub use</code>. Nabroj ih, bez zvezdice.</li>
          <li>Pomoćne funkcije koje dele moduli prebaci u <code>pub(crate)</code>.</li>
          <li>Pusti jednom <code>unnameable_types</code> i <code>unreachable_pub</code>: prva nađe šta fali na spisku, a druga višak reči <code>pub</code>.</li>
          <li>Primere u dokumentaciji piši preko javne adrese. Doktestovi je tada i proveravaju.</li></ol>
          <p>Ako je biblioteka već objavljena, prvi korak mora da sačeka veliku verziju. Šta do tada ostaviti na staroj adresi, pokazuje animacija.</p>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> podela fajla ne menja ništa što korisnik vidi.</li>
          <li><b>Za:</b> javni spisak može da se pročita, pa i da se o njemu raspravlja pri pregledu izmena.</li>
          <li><b>Protiv:</b> nov tip se lako zaboravi na spisku.</li>
          <li><b>Protiv:</b> poruke kompajlera i <code>type_name</code> ponekad pokažu unutrašnju putanju, onu koja se ne može uvesti.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: ista granica, modul, a štiti vrednost umesto adrese.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait instead of open trait</b></a>: tamo privatan modul namerno drži tip koji se ne može imenovati.</li>
          <li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: druga odluka koja se donosi pre prvog objavljivanja.</li>
          <li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: šta greška biblioteke obećava, a šta zadržava za sebe.</li>
          <li><a href="../../patterns/facade/index.html"><b>Facade</b></a>: jedan ulaz u podsistem, tamo kao tip sa metodama, ovde kao spisak imena.</li>
          <li><a href="../../architecture/modular_monolith/index.html"><b>Modular monolith</b></a>: iste granice unutar jednog programa.</li><li><a href="../additive_features/index.html"><b>Additive features</b></a>: i feature je deo javnog obećanja: sme da doda ime, a ne da postojeće promeni.</li><li><a href="../expect_lint/index.html"><b>#[expect] instead of #[allow]</b></a>: kako da se <code>dead_code</code> utiša dok funkcija čeka, a da se kasnije ipak javi.</li></ul>`],
        ["Dokumentacija", `
          <p>Poglavlje knjige <a href="https://doc.rust-lang.org/book/ch14-02-publishing-to-crates-io.html#exporting-a-convenient-public-api" target="_blank" rel="noopener">Exporting a Convenient Public API</a>, <a href="https://doc.rust-lang.org/reference/visibility-and-privacy.html" target="_blank" rel="noopener">Visibility and privacy</a>, <a href="https://doc.rust-lang.org/cargo/reference/semver.html" target="_blank" rel="noopener">SemVer Compatibility</a> i <a href="https://doc.rust-lang.org/rustc/lints/listing/allowed-by-default.html#unnameable-types" target="_blank" rel="noopener">unnameable_types</a>.</p>`],
      ],
    },
  });
})();
