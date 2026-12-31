// Explicit close instead of Drop: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${t}</a>`;
  const indexText = (files) => `${files.map((x) => `${x.name} ${x.size}\n`).join("")}KRAJ ${files.length}\n`;
  const total = (readable, erased) => `arhiva: ${readable ? "čitljiva" : "neupotrebljiva"}, originali: ${erased ? "obrisani" : "sačuvani"}`;
  /** Koliko je bajtova svakog dela stalo; `stop` je redni broj dela koji nije stao ceo (files.length je spisak). */
  const fill = ({ room, files }) => {
    const parts = [...files.map((x) => x.size), indexText(files).length], got = [];
    let left = room, stop = null;
    for (const [i, n] of parts.entries()) { const g = Math.min(n, left); got.push(g); left -= g; if (g < n) { stop = i; break; } }
    return { got, stop, last: files.length, size: parts.at(-1), sum: parts.reduce((a, b) => a + b, 0) };
  };

  // ---------- zajednički crtež ----------
  const X = (i) => 16 + i * 122, DX = 504;
  const FN = { x: 16, y: 178, w: 232, h: 58 }, RET = { x: 300, y: 178, w: 180, h: 58 }, CALL = { x: 532, y: 178, w: 212, h: 58 };
  /** `done` je broj delova koji su do sada pisani; poslednji je spisak. */
  const board = (f, input) => {
    const { got, last, size } = fill(input), { files, room } = input, used = got.slice(0, f.done).reduce((a, b) => a + b, 0);
    const m = [label("l1", 16, 22, "originali"), label("l2", 16, 94, `disk, mesta: ${room}, zauzeto: ${used}`)];
    files.forEach((x, i) => {
      m.push(mark.cell(`o${i}`, X(i), 30, 112, 34, f.erased ? "obrisan" : `${x.name} ${x.size}`, { size: 12, state: f.erased ? (f.bad ? "compare" : "ghost") : f.hot === i ? "active" : "idle" }));
      const g = got[i], on = i < f.done, full = g === x.size;
      m.push(mark.cell(`d${i}`, X(i), 102, 112, 40, !on ? "" : full ? `${g}` : `${g} od ${x.size}`, { size: 13, state: !on ? "ghost" : full ? (f.hot === i ? "active" : "seen") : "compare" }));
    });
    const on = f.done > last, full = got[last] === size, any = got[last] != null && got[last] > 0;
    m.push(mark.cell("ix", DX, 102, 240, 40, on ? (full ? `spisak: svih ${size}` : any ? `spisak: ${got[last]} od ${size}` : "spisak: ništa") : "spisak čeka u memoriji", { size: 13, state: on ? (full ? "found" : "compare") : f.hot === "ix" ? "active" : "ghost" }));
    if (f.tag) m.push(mark.text("tag", DX, 94, f.tag, { size: 13, cls: "strong" }));
    m.push(...box("fn", FN, "backup", { lines: [f.fn ?? "piše deo po deo"], state: f.fnState ?? (f.ret ? "seen" : "active") }));
    m.push(...box("ret", RET, f.ret ?? "?", { lines: [f.ret ? "povratna vrednost" : "još nije izabrana"], state: !f.ret ? "ghost" : f.lie ? "compare" : f.ret === "Ok(())" ? "found" : "active" }));
    m.push(...box("call", CALL, "pozivalac", { lines: [f.call ?? "čeka"], state: f.callState ?? "idle" }));
    m.push(...wire("w1", FN, RET, { state: f.ret ? "active" : "idle" }), ...wire("w2", RET, CALL, { state: f.call ? "active" : "idle" }));
    return m;
  };
  const adds = (f, input, extra, first, ADD) => {
    const { files } = input, { got } = fill(input);
    for (const [i, x] of files.entries()) {
      const cut = got[i] !== x.size;
      f.push({ ...extra, done: i + 1, hot: i, fnState: cut ? "compare" : "active", fn: cut ? "add je vratio Err" : `add: ${x.name}`, hl: cut ? ["archive.add(name, data)?;"] : ADD, say: cut ? `Za ${code(x.name)} ima mesta samo ${code(got[i])} od ${code(x.size)}. Disk je pun <b>usred posla</b>, dok ${code("backup")} još traje, pa upitnik ima kome da vrati grešku.` : i ? `Staje i ${code(x.name)}, bajtova: ${code(x.size)}. Spisak u memoriji je duži za jedan red.` : first });
      if (cut) return false;
    }
    return true;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poslednji upis dolazi kad je sve gotovo", height: 250,
    lead: "Arhiva se piše redom: podaci svih fajlova, pa na kraju spisak. Kad funkcija vrati Ok, pozivalac briše originale. Šta ako disk ostane bez mesta baš kod spiska?",
    article: [
      ["Šta se tačno traži", `
        <p>Podaci idu na disk čim stignu. Spisak imena i dužina zna se tek kad prođu svi, pa stoji na kraju, sa redom <code>KRAJ n</code>. Čitač polazi od kraja: bez celog spiska ne zna gde koji fajl počinje, i arhiva je <b>neupotrebljiva</b> iako su svi podaci u njoj.</p>
        <p>Pravilo: originali smeju da se obrišu <b>samo</b> ako je arhiva čitljiva. Ako nije, funkcija mora da vrati grešku.</p>`],
      ["Gde se ovo sreće", `
        <p>Svaki format koji nešto dopisuje na kraju ima isti trenutak: spisak u ZIP arhivi, završni zapis kompresije, zbir za proveru, <code>COMMIT</code> transakcije. I običan bafer: poslednji komad čeka u memoriji dok ga neko ne isprazni.</p>`],
    ],
    frames(input) {
      const { files, room } = input, { got, stop, last, size, sum } = fill(input), f = [], ok = stop == null, data = sum - size;
      f.push({ done: 0, say: `Fajlova ima ${code(files.length)}, a na disku je slobodno bajtova: ${code(room)}. Podaci zauzimaju ${code(data)}.` });
      f.push({ done: Math.min(last, got.length), fn: "podaci poslati", say: stop != null && stop < last ? `Mesta je nestalo već kod podataka: ${code(files[stop].name)} staje samo ${code(got[stop])} od ${code(files[stop].size)}.` : `Svi podaci su na disku. Ko ovde stane i pogleda, reći će da je arhiva gotova.` });
      if (stop == null || stop === last) f.push({ done: last + 1, hot: "ix", fn: "poslat i spisak", say: ok ? `Spisak ima ${code(size)} bajtova i staje. Arhiva ukupno zauzima ${code(sum)}.` : `Spisak ima ${code(size)} bajtova, a mesta je ostalo za ${code(got[last])}. Bez njega čitač ne zna gde koji fajl počinje: <b>cela</b> arhiva je neupotrebljiva.` });
      f.push({ done: got.length, fn: "gotovo", ret: ok ? "Ok(())" : "Err(...)", say: ok ? `Funkcija sme da kaže ${code("Ok")} tek sada, a ne posle poslednjeg podatka.` : `Jedini pošten odgovor je greška, ma koliko da je podataka već zapisano.` });
      f.push({ done: got.length, fn: "gotovo", ret: ok ? "Ok(())" : "Err(...)", erased: ok, call: ok ? "briše originale" : "čuva originale", callState: "found", answer: total(ok, ok), say: ok ? `Originali smeju da nestanu, jer je arhiva čitljiva.` : `Originali ostaju, pa ništa nije izgubljeno. Sve zavisi od toga da li greška pri <b>poslednjem</b> upisu ume da stigne dovde.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. Drop ----------
  const PUT = ["self.out.write_all(data)?;"], EAT = "let _ = self.out.write_all(end.as_bytes());";
  const inDrop = {
    id: "drop", tab: "1. Upis u drop", name: "Spisak u drop", file: "in_drop", title: "Greška nastane kad više nema kome da se javi", height: 250,
    lead: "Kad arhiva nestane, <code>drop</code> sam dopiše spisak. Niko ne može da zaboravi, i nijedan red u <code>backup</code> nije posvećen zatvaranju. Ni greški.",
    pro: "Ne može da se zaboravi; izvrši se na svakom izlazu", con: "Greška pri poslednjem upisu se odbaci, a pozivalac je već dobio Ok",
    article: [
      ["Zašto deluje ispravno", `
        <p>Ovo je <a href="../raii_guard/index.html">čuvar sa <code>Drop</code></a>, obrazac koji se s pravom preporučuje: obaveza je vezana za vrednost, a ne za sećanje programera. Razlika je u tome šta je obaveza. Vraćanje veze u skup ne može da ne uspe. Upis na disk može.</p>`],
      ["Redosled koji odlučuje", `
        <p>Izraz <code>Ok(())</code> se izračuna, pa se <b>tek onda</b> puštaju lokalne promenljive. Kad <code>drop</code> počne, povratna vrednost je već izabrana. Potpis <code>fn drop(&amp;mut self)</code> nema povratnu vrednost, i ne može da je dobije: trait je takav.</p>
        <p><code>let _ =</code> ovde nije nemar. Alternativa je <code>unwrap</code>, a panika u <code>drop</code>-u dok već traje druga panika prekida ceo program.</p>`],
      ["Kolika je rupa", `
        <p>Test <code>every_disk_size</code> prolazi kroz sve veličine diska od 0 do 119. Za 60 do 94 bajta podaci staju, a spisak ne: na svih 35 veličina ova funkcija javi uspeh, a arhiva je neupotrebljiva. Ispod 60 je greška uredno javljena, pa se problem ne vidi u testu sa <i>veoma</i> punim diskom.</p>`],
      ["Kada je ipak u redu", `
        <p>Kad ishod nikome nije važan: brisanje privremenog fajla, završna poruka u dnevniku, vraćanje boje u terminalu. Tada je uredan pokušaj sve što se traži.</p>`],
    ],
    frames(input) {
      const { got, stop, last, size } = fill(input), f = [];
      f.push({ done: 0, fn: "pravi arhivu", hl: ["let mut archive = Archive::new(out);"], say: `${code("backup")} napravi arhivu. O spisku ne mora da misli: to je posao za ${code("drop")}.` });
      if (!adds(f, input, {}, `Podaci idu pravo na disk, a ime i dužina se dopišu u spisak u memoriji.`, PUT)) {
        f.push({ done: got.length, fn: "gotovo", ret: "Err(...)", call: "čuva originale", callState: "found", answer: total(false, false), hl: ["archive.add(name, data)?;"], say: `Greška stigne do pozivaoca. Ovaj test bi prošao, i iz njega bi se zaključilo da je pun disk pokriven.` });
        return f;
      }
      f.push({ done: last, fn: "poslednji red", ret: "Ok(())", hl: ["pub fn backup<W: Write>(files: &[(&str, &[u8])], out: W) -> io::Result<()> {"], say: `Petlja je gotova i bira se ${code("Ok(())")}. Pogledaj spisak: <b>još je u memoriji</b>.` });
      const ok = stop == null;
      f.push({ done: last + 1, hot: "ix", fn: ok ? "drop: upisano" : "drop: greška odbačena", fnState: ok ? "found" : "compare", ret: "Ok(())", lie: !ok, hl: [EAT], say: ok ? `Tek sada ${code("drop")} dopisuje spisak, svih ${code(size)} bajtova. Ovaj put staje.` : `Tek sada ${code("drop")} piše spisak. Staje ${code(got[last])} od ${code(size)}, a greška se baca: ${code("drop")} ne vraća ništa, i odgovor je već izabran.` });
      f.push({ done: last + 1, fn: "gotovo", ret: "Ok(())", lie: !ok, erased: true, bad: !ok, call: "briše originale", callState: ok ? "found" : "compare", answer: total(ok, true), hl: ["fn drop(&mut self) {"], say: ok ? `Sve je ispravno, ali niko nije <b>proverio</b> da jeste. Da je mesta bilo manje, odgovor bi bio isti.` : `Pozivalac je dobio ${code("Ok")} i obrisao originale. Podaci su na disku, spiska nema, a poruke o tome nema nigde.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. close(&mut self) ----------
  const FLAG = "closed: bool,", SET = "self.closed = true;", CLOSE = "archive.close()?;";
  const byRef = {
    id: "oznaka", tab: "2. close i oznaka", name: "close(&mut self)", file: "by_ref", title: "Greška stiže, a arhiva ostaje da visi", height: 250,
    lead: "Zatvaranje je obična metoda koja vraća <code>Result</code>. <code>drop</code> ostaje kao mreža. Pošto arhiva posle zatvaranja i dalje postoji, mora da pamti da je zatvorena.",
    pro: "Greška stiže do pozivaoca; zatvara se i kroz &mut, na primer kad je arhiva polje strukture", con: "Oznaka closed se proverava u svakoj metodi, a upis posle zatvaranja prolazi kroz prevodilac",
    article: [
      ["Šta je popravljeno", `
        <p>Spisak se piše dok <code>backup</code> još traje, pa <code>archive.close()?</code> grešku vrati kao i svaku drugu. Isti test po veličinama diska sada javlja <code>Ok</code> tačno od 95 bajtova naviše, kad arhiva zaista cela stane.</p>`],
      ["Čemu služi oznaka", `
        <p>Na tri mesta. <code>add</code> mora da odbije fajl posle zatvaranja, inače bi podaci završili iza spiska. <code>close</code> mora da podnese drugi poziv. A <code>drop</code>, koji se izvrši uvek, ne sme da upiše spisak još jednom.</p>
        <p>Redosled je bitan: oznaka se menja <b>pre</b> upisa. Da je posle, neuspeo upis bi je ostavio na <code>false</code>, i <code>drop</code> bi pokušao ponovo, iza već zapisanog dela spiska.</p>`],
      ["Mreža koja ume da šteti", `
        <p><code>drop</code> ne zna <i>zašto</i> arhiva nestaje. Ako <code>add</code> jednom ne uspe zbog prolaznog kvara, <code>backup</code> vrati grešku, a <code>drop</code> usput dopiše spisak fajlova koji su do tada prošli. Na disku ostane arhiva koja izgleda ispravno, a nedostaju joj fajlovi. Test <code>drop_seals_an_incomplete_archive</code> to pokazuje. Isto se desi i pri panici.</p>`],
      ["Kada je pravi izbor", `
        <p>Kad arhivu ne poseduješ u trenutku zatvaranja: polje je strukture koja živi dalje, ili stoji iza <code>&amp;mut dyn Trait</code>. Metoda sa <code>self</code> tada ne može da se pozove, osim ako vrednost prvo izvadiš, na primer iz <code>Option</code> pomoću <a href="../take_replace/index.html"><code>take</code></a>.</p>`],
    ],
    frames(input) {
      const { got, stop, last, size } = fill(input), f = [], open = { tag: "closed: false" }, shut = { tag: "closed: true" };
      f.push({ ...open, done: 0, fn: "pravi arhivu", hl: [FLAG], say: `Arhiva ima jedno polje više: ${code("closed")}. Pamti ono što se iz samog tipa ne vidi.` });
      if (!adds(f, input, open, `${code("add")} prvo pita da li je arhiva zatvorena, pa tek onda piše.`, ["return Err(io::Error::other(\"arhiva je zatvorena\"));", ...PUT])) {
        f.push({ ...shut, done: got.length, fn: "drop: zove close", fnState: "compare", ret: "Err(...)", hl: ["let _ = self.close();"], say: `Na izlazu se zove i ${code("drop")}, a on pokuša da dopiše spisak. Disk je pun, pa ni to ne uspe. Da se kvar u međuvremenu povukao, uspelo bi, i nepotpuna arhiva bi ličila na ispravnu.` });
        f.push({ ...shut, done: got.length, fn: "gotovo", ret: "Err(...)", call: "čuva originale", callState: "found", answer: total(false, false), hl: ["archive.add(name, data)?;"], say: `Pozivalac dobija grešku iz ${code("add")} i zadržava originale.` });
        return f;
      }
      f.push({ ...shut, done: last, hot: "ix", fn: "close: menja oznaku", hl: [SET], say: `Podaci su gotovi i zove se ${code("close")}. Oznaka se menja pre upisa, da neuspeo upis ne bi krenuo još jednom iz ${code("drop")}-a.` });
      const ok = stop == null;
      f.push({ ...shut, done: last + 1, hot: "ix", fn: ok ? "close: Ok" : "close: Err", fnState: ok ? "active" : "compare", hl: ["self.out.write_all(end.as_bytes())?;"], say: ok ? `Spisak staje, svih ${code(size)} bajtova.` : `Staje ${code(got[last])} od ${code(size)}. Razlika prema prvom rešenju je samo u trenutku: ${code("backup")} još traje.` });
      f.push({ ...shut, done: last + 1, fn: "drop: već zatvoreno", ret: ok ? "Ok(())" : "Err(...)", hl: [CLOSE, "return Ok(());"], say: `${ok ? "Izabran je odgovor" : "Upitnik vraća grešku"}, a ${code("drop")} se svejedno izvrši. Vidi oznaku i ne radi ništa.` });
      f.push({ ...shut, done: last + 1, fn: "gotovo", ret: ok ? "Ok(())" : "Err(...)", erased: ok, call: ok ? "briše originale" : "čuva originale", callState: "found", answer: total(ok, ok), hl: ["return Err(io::Error::other(\"arhiva je zatvorena\"));"], say: `Ishod je ispravan. Ostaje rupa u tipu: red ${code('archive.add("kasno", data)')} posle zatvaranja <b>prevodi se</b>, i tek dok radi javi da ne može.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. finish(self) ----------
  const FIN = "pub fn finish(mut self) -> io::Result<W> {", CALLF = "archive.finish()?;";
  const finish = {
    id: "finish", tab: "3. finish(self)", name: "finish(self) -> Result", file: "finish", title: "Zatvaranje potroši arhivu i kaže kako je prošlo", height: 250, best: true,
    lead: "<code>finish</code> uzima celu arhivu, dopiše spisak i vrati <code>Result</code>. Posle toga arhive nema, pa nema ni pitanja da li je zatvorena.",
    pro: "Greška stiže; dvaput zatvoriti ili dodati posle kraja ne može da se prevede", con: "Zaboravljen finish ne daje upozorenje, a sa Drop-om na istom tipu polja ne mogu da se izvade",
    article: [
      ["Ideja", `
        <p>Zatvaranje je <b>poslednja</b> radnja, i potpis to kaže: <code>self</code> bez <code>&amp;</code>. Vrednost ulazi u metodu i iz nje ne izlazi, pa prevodilac sam odbija svaki kasniji poziv:</p>
        <pre><code>error[E0382]: borrow of moved value: \`archive\`
3 |     archive.finish();
  |             -------- \`archive\` moved due to this method call
4 |     archive.add();
  |     ^^^^^^^ value borrowed here after move</code></pre>
        <p>Polje <code>closed</code> i sve njegove provere nestaju. Stanje „zatvorena“ više nije vrednost koju neko mora da pogleda, nego odsustvo vrednosti.</p>`],
      ["Zašto nema Drop", `
        <p>Nedovršena arhiva treba da <b>izgleda</b> nedovršeno. Kad <code>add</code> ne uspe ili posao padne, na disku ostanu podaci bez spiska, i čitač ih odbije. To je bezbednija greška nego uredna arhiva u kojoj nedostaju fajlovi. Sam fajl i dalje zatvara njegov vlasnik, tip <code>W</code>; ovde se ne odričemo tog čišćenja, nego samo upisa iz njega.</p>`],
      ["Šta se vraća", `
        <p><code>io::Result&lt;W&gt;</code>: ako je uspelo, dobiješ nazad ono u šta se pisalo. Sa fajlom tada može <code>archive.finish()?.sync_all()?</code>, što od sistema traži da podatke stvarno prenese na uređaj. <code>Ok</code> iz <code>finish</code> znači samo da ih je sistem primio.</p>
        <p><code>flush</code> unutra je obavezan kad je <code>W</code> bafer: inače bi greška samo prešla iz našeg <code>drop</code>-a u <code>drop</code> <code>BufWriter</code>-a. Test <code>buffer_below</code> to proverava.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>finish</code>.</b> <code>#[must_use]</code> na tipu upozori samo ako arhiva nije ni sačuvana u promenljivu. Čim se nad njom pozove <code>add</code>, prevodilac je smatra iskorišćenom. Doktest u <code>lib.rs</code> to potvrđuje uz <code>#![deny(warnings)]</code>. Lek je oblik poput <code>backup</code>: jedna funkcija koja pravi i završava, ili posao kao <a href="../scoped_access/index.html">zatvorenje</a>.</li>
        <li><b><code>Drop</code> na istom tipu.</b> Tada <code>Ok(self.out)</code> daje <code>E0509: cannot move out of type, which implements the Drop trait</code>. Polje mora u <code>Option</code>, pa <code>take()</code>.</li>
        <li><b>Neuspeo <code>finish</code> je potrošio arhivu.</b> Ponovo se ne može. Ako pozivaocu treba nazad, greška mora da je nosi; vidi <a href="../return_input_on_error/index.html">Return the input on failure</a>.</li>
        <li><b><code>let _ = archive.finish();</code></b> je isto što i prvo rešenje, samo napisano rukom.</li></ul>`],
    ],
    frames(input) {
      const { got, stop, last, size } = fill(input), f = [], live = { tag: "archive: postoji" }, gone = { tag: "archive: potrošena" };
      f.push({ ...live, done: 0, fn: "pravi arhivu", hl: [FIN], say: `Pogledaj ${code("self")} bez znaka ${code("&")}: ${code("finish")} će arhivu uzeti celu. Nema polja ${code("closed")} i nema ${code("Drop")}.` });
      if (!adds(f, input, live, `Dodavanje je isto kao pre, samo bez pitanja da li je arhiva zatvorena. Zatvorena arhiva ne postoji.`, PUT)) {
        f.push({ ...gone, done: got.length, fn: "gotovo", ret: "Err(...)", call: "čuva originale", callState: "found", answer: total(false, false), hl: ["archive.add(name, data)?;"], say: `${code("finish")} nije ni pozvan, i niko ne dopisuje spisak umesto njega. Na disku je nešto što se jasno vidi kao nedovršeno, a originali su tu.` });
        return f;
      }
      const ok = stop == null;
      f.push({ ...gone, done: last, hot: "ix", fn: "finish: uzima arhivu", hl: [CALLF, FIN], say: `Arhiva ulazi u ${code("finish")}. U ${code("backup")} je od ovog reda više nema, pa se u nju ne može ništa ni dodati.` });
      f.push({ ...gone, done: last + 1, hot: "ix", fn: ok ? "finish: Ok" : "finish: Err", fnState: ok ? "active" : "compare", hl: ["self.out.write_all(end.as_bytes())?;"], say: ok ? `Spisak staje, svih ${code(size)} bajtova.` : `Staje ${code(got[last])} od ${code(size)}. Upis ne uspe dok funkcija još traje, i upitnik ima kuda.` });
      f.push({ ...gone, done: last + 1, fn: "gotovo", ret: ok ? "Ok(())" : "Err(...)", hl: ok ? ["Ok(self.out)"] : [CALLF], say: ok ? `Tek posle uspešnog spiska se stiže do ${code("Ok")}. Odgovor je izabran na osnovu svega što je upisano.` : `Greška izlazi iz ${code("finish")}, pa iz ${code("backup")}. Do ${code("Ok(())")} se ne stigne.` });
      f.push({ ...gone, done: last + 1, fn: "gotovo", ret: ok ? "Ok(())" : "Err(...)", erased: ok, call: ok ? "briše originale" : "čuva originale", callState: "found", answer: total(ok, ok), hl: [CALLF], say: ok ? `Originali se brišu, a arhiva je čitljiva. Ovo ${code("Ok")} to stvarno znači.` : `Originali ostaju. Pozivalac zna razlog i može da oslobodi mesto, pa da pokuša ponovo.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: finish(self)",
    verdict: () => `<p>Upis u <code>drop</code>-u javi uspeh za arhivu koja se ne može otvoriti. Druga dva javljaju grešku na vreme. Između njih odlučuje šta može da se pogreši posle: <code>close(&amp;mut self)</code> ostavlja vrednost u stanju koje svaka metoda mora da proverava, a <code>finish(self)</code> to stanje ukida.</p>
      <ul><li><b>Gde izabrano gubi:</b> može da se zaboravi, i prevodilac tada ćuti. Upis u <code>drop</code>-u se ne može zaboraviti. Ovde je zaborav makar vidljiv: arhiva bez spiska ne može da se otvori.</li>
      <li><b>I gde još:</b> kad vrednost nije tvoja, nego je polje ili stoji iza <code>&amp;mut</code>. Tada uzmi <code>close(&amp;mut self)</code>.</li>
      <li><b>Kad je <code>Drop</code> dovoljan:</b> kad završetak ne može da ne uspe, ili kad ishod nikome nije važan.</li>
      <li><b>Brzina nije merena.</b> Sva tri pišu iste bajtove istim redom.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>upis u drop</th><th>close(&amp;mut self)</th><th>finish(self)</th></tr></thead><tbody>
        <tr><td>javi da spisak nije stao</td><td>ne može</td><td>već radi</td><td>već radi</td></tr>
        <tr><td>nova metoda, na primer <code>add_dir</code></td><td>ništa</td><td>još jedna provera <code>closed</code></td><td>ništa</td></tr>
        <tr><td>prenos na uređaj, <code>sync_all</code></td><td>greška opet nema kuda</td><td>u <code>close</code>, ali samo za <code>File</code></td><td>pozivalac, nad vraćenim <code>W</code></td></tr>
        <tr><td>arhiva kao polje servera</td><td>ništa</td><td>ništa</td><td><code>Option&lt;Archive&gt;</code> i <code>take()</code></td></tr>
        <tr><td>obriši nedovršen fajl</td><td>ne zna da je nedovršen</td><td>u <code>drop</code>, ako nije <code>closed</code></td><td>poseban čuvar oko putanje</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>BufWriter::into_inner(self)</code></b> je baš ovaj oblik: isprazni bafer, vrati ono ispod, a neuspeh javi. Greška <code>IntoInnerError</code> usput vraća i sam <code>BufWriter</code>, sa neupisanim bajtovima (test <code>std_into_inner</code>).</li>
        <li><b><code>BufWriter</code> i <code>drop</code>.</b> Kad samo nestane, pokuša da isprazni bafer i grešku odbaci. Kako to izgleda na punom disku je na stranici <a href="../io_traits/index.html">Read and Write instead of File</a>.</li>
        <li><b><code>File</code></b>: dokumentacija izričito kaže da se greške pri zatvaranju u <code>Drop</code>-u zanemaruju, i da za njih treba pozvati <code>sync_all</code>.</li>
        <li><b><code>JoinHandle::join(self)</code></b> takođe troši vrednost i vraća <code>Result</code>: nit se sačeka tačno jednom.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Panika u <code>drop</code>-u</b> umesto odbačene greške. Glasnija je, ali obara program zbog punog diska, a ako već traje druga panika, prekida ga bez čišćenja.</li>
        <li><b>Greška upisana u dnevnik iz <code>drop</code>-a.</b> Bolje nego ništa, i dobra dopuna drugom rešenju. Pozivalac i dalje dobija <code>Ok</code>.</li>
        <li><b>Posao kao zatvorenje</b>, <code>with_archive(out, |a| …)</code>. Zaborav postaje nemoguć, jer <code>finish</code> zove biblioteka. Ceo obrazac je na stranici <a href="../scoped_access/index.html">Closure scope instead of returned guard</a>.</li>
        <li><b>Privremeno ime pa preimenovanje.</b> Piši u drugi fajl i preimenuj ga tek posle uspešnog <code>finish</code>. Ide uz izabrano rešenje, a ne umesto njega.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L = { a: { x: 20, y: 30, w: 170, h: 60 }, b: { x: 290, y: 30, w: 180, h: 60 }, c: { x: 570, y: 30, w: 170, h: 60 }, d: { x: 290, y: 156, w: 180, h: 60 } };
  const life = {
    label: "Kuda vrednost može da ode", height: 232,
    frames: () => [
      { on: "a", say: "<code>new</code> napravi arhivu. Od sada je neko njen vlasnik." },
      { on: "b", say: "<code>add(&amp;mut self)</code> je samo pozajmi. Može koliko god puta, i vrednost ostaje na mestu." },
      { on: "c", say: "<code>finish(self)</code> je uzme. Izlaz nosi odgovor, a arhive posle njega nema. Strelica nazad ne postoji." },
      { on: "d", say: "Drugi izlaz je da vlasnik nestane pre toga: <code>?</code>, <code>return</code> ili zaborav. Taj put ne nosi odgovor, pa na njemu ne sme da bude ništa čiji ishod nekoga zanima." },
    ],
    draw: (f) => [
      ...box("a", L.a, "Archive::new", { state: f.on === "a" ? "active" : "seen" }), ...box("b", L.b, "add(&mut self)", { lines: ["pozajmica"], state: f.on === "b" ? "active" : "idle" }),
      ...box("c", L.c, "finish(self)", { lines: ["Ok(W) ili Err"], state: f.on === "c" ? "found" : "idle" }), ...box("d", L.d, "vrednost nestane", { lines: ["bez odgovora"], state: f.on === "d" ? "compare" : "idle" }),
      ...wire("w1", L.a, L.b, { state: f.on === "b" ? "active" : "idle" }), ...wire("w2", L.b, L.c, { state: f.on === "c" ? "active" : "idle" }), ...wire("w3", L.b, L.d, { state: f.on === "d" ? "compare" : "ghost" }),
    ],
  };
  const EXITS = [["sve uspe", "čitljiva", "čitljiva", true], ["add jednom ne uspe", "čitljiva, nepotpuna", "bez spiska", false], ["panika usred posla", "čitljiva, nepotpuna", "bez spiska", false], ["zaboravljeno zatvaranje", "čitljiva, ako stane", "bez spiska", false]];
  const exits = {
    label: "Šta ostane na disku posle svakog izlaza", height: 246,
    frames: () => [
      { n: 1, say: "Kad sve uspe, razlike nema." },
      { n: 2, say: "Jedan upis ne uspe zbog prolaznog kvara, a disk posle opet radi. <code>drop</code> dopiše spisak onoga što je prošlo, i arhiva se otvara kao da je sve u redu. Fajla koji nije prošao nema ni u spisku." },
      { n: 3, say: "Isto pri panici: razmotavanje pusti arhivu, a ona se uredno zatvori. Nepotpun posao dobije pečat gotovog." },
      { n: 4, say: "Jedini red u kome upis iz <code>drop</code>-a pomaže. Bez njega je arhiva neupotrebljiva, ali se to vidi pri prvom otvaranju." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "kako se izašlo"), label("h1", 270, 24, "drop dopisuje spisak"), label("h2", 520, 24, "samo finish(self)")];
      EXITS.slice(0, f.n).forEach(([t, a, b, same], i) => {
        const y = 36 + i * 52, on = i === f.n - 1;
        m.push(mark.cell(`t${i}`, 16, y, 230, 38, t, { size: 13, state: on ? "active" : "seen" }), mark.cell(`a${i}`, 270, y, 226, 38, a, { size: 13, state: same || i === 3 ? "found" : "compare" }), mark.cell(`b${i}`, 520, y, 226, 38, b, { size: 13, state: same ? "found" : "idle" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Explicit close instead of Drop", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Drop ne ume da vrati grešku pri poslednjem upisu; finish(self) je javi pozivaocu i usput ukine zatvorenu vrednost.",
    input: {
      fields: [{ id: "room", label: "mesta", size: 4 }, { id: "files", label: "fajlovi", size: 40 }],
      presets: [
        { label: "Fali za spisak", values: { room: "80", files: "slika 30, pismo 10, tabela 20" } },
        { label: "Sve staje", values: { room: "95", files: "slika 30, pismo 10, tabela 20" } },
        { label: "Fali jedan bajt", values: { room: "94", files: "slika 30, pismo 10, tabela 20" } },
        { label: "Pun već kod podataka", values: { room: "50", files: "slika 30, pismo 10, tabela 20" } },
        { label: "Mesta tačno za podatke", values: { room: "60", files: "slika 30, pismo 10, tabela 20" } },
      ],
      parse({ room, files }) {
        if (!/^\s*\d{1,4}\s*$/.test(room)) throw new Error("Mesta na disku: broj od 0 do 9999.");
        const list = files.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,8})\s+([1-9]\d{0,2})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime (do 8 slova engleske abecede) i dužinu od 1 do 999, na primer „pismo 10“.`);
          return { name: hit[1], size: Number(hit[2]) };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz: fajlova od 1 do 4.");
        return { room: Number(room), files: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), files = Array.from({ length: 1 + int(4) }, () => ({ name: ["slika", "pismo", "tabela", "spis"][int(4)], size: 1 + int(40) }));
        return { files, room: int(180) };
      },
      // Upis u drop zaista javi uspeh kad podaci stanu, a spisak ne; od njega se to i traži.
      valid({ room, files }, answer, scene) {
        let data = 0, index = 7;
        for (const { name, size } of files) { data += size; index += name.length + 2 + String(size).length; }
        const fits = data + index <= room, erased = scene.id === "drop" ? data <= room : fits;
        return answer === `arhiva: ${fits ? "čitljiva" : "neupotrebljiva"}, originali: ${erased ? "obrisani" : "sačuvani"}`;
      },
    },
    scenes: [task, inDrop, byRef, finish],
    compare,
    deep: {
      title: "Explicit close instead of Drop, dublje",
      figures: { "Struktura": life, "Rešenje": exits },
      article: [
        ["Problem", `
          <p>Neke vrednosti imaju poslednju radnju: isprazni, dopiši, potvrdi. <code>Drop</code> je privlačno mesto za nju, jer se izvrši sam. Ali se izvrši <i>posle</i> odluke o povratnoj vrednosti i nema čime da odgovori. Sve što tamo može da ne uspe, ne uspe ćutke.</p>`],
        ["Rešenje", `
          <p>Podeli završetak na dva dela. <b>Čišćenje</b>, koje ne može da ne uspe ili čiji ishod nije važan, ostaje u <code>Drop</code>-u. <b>Dovršavanje</b>, čiji ishod nekome treba, postaje metoda koja uzima <code>self</code> i vraća <code>Result</code>.</p>
          <p>Slika poredi šta ostane na disku. Oba neugodna reda u sredini potvrđena su testovima <code>drop_seals_an_incomplete_archive</code> i <code>panic_in_the_middle</code>.</p>`],
        ["Analogija", `
          <p>Vrata koja se sama zatvaraju su dobra stvar. Ali pismo koje mora da stigne ne ostavlja se na izlazu u nadi da će ga neko poneti: preda se na šalteru i sačeka potvrda. Potvrda je <code>Result</code>, a šalter radi samo dok si još unutra.</p>`],
        ["Struktura", `
          <ul><li><b>Vrednost sa nedovršenim poslom</b>, <code>Archive</code>: drži spisak koji još nije na disku.</li>
          <li><b>Radnje usput</b>, <code>add(&amp;mut self) -&gt; Result</code>: pozajme je i vrate.</li>
          <li><b>Završna radnja</b>, <code>finish(self) -&gt; Result&lt;W&gt;</code>: troši je i odgovara.</li>
          <li><b><code>Drop</code></b>, ako je uopšte potreban: samo oslobađa ili poništava, nikad ne potvrđuje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Poslednji korak piše, šalje ili potvrđuje, i može da ne uspe.</li>
          <li>Na osnovu <code>Ok</code> neko preduzima nešto nepovratno: briše izvor, šalje potvrdu, oslobađa zaključan red.</li></ul>
          <p>Ne primenjuje se na brave, pozajmljene veze i memoriju. Tu nema greške koju bi neko obradio, a izričito zatvaranje bi samo dodalo mogućnost da se zaboravi.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži u svakom <code>impl Drop</code> red koji odbacuje <code>Result</code>: <code>let _ =</code>, <code>.ok()</code>.</li>
          <li>Pitaj se da li bi iko postupio drugačije da zna za tu grešku.</li>
          <li>Ako bi, preseli upis u <code>finish(self) -&gt; Result&lt;…&gt;</code>, i na kraju pozovi <code>flush</code>.</li>
          <li>Ako tip mora da zadrži <code>Drop</code>, stavi polja koja <code>finish</code> vraća u <code>Option</code>, i neka <code>drop</code> po <code>None</code> pozna da je posao završen (test <code>drop_and_finish_together</code>).</li>
          <li>Dodaj <code>#[must_use]</code> sa razlogom, i zapiši u dokumentaciju šta znači nedovršena vrednost.</li>
          <li>U testu upotrebi pisca sa ograničenim mestom i prođi kroz <b>sve</b> veličine, ne samo kroz prazan disk.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>Ok</code> znači da je i poslednji bajt primljen.</li>
          <li><b>Za:</b> nema oznake <code>closed</code>, ni grešaka „već je zatvoreno“.</li>
          <li><b>Protiv:</b> zaborav nije greška pri prevođenju.</li>
          <li><b>Protiv:</b> vrednost iza <code>&amp;mut</code> ne može da se završi bez vađenja.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: suprotan slučaj, kad vraćanje ne može da ne uspe i <code>Drop</code> je pravo mesto.</li>
          <li><a href="../typestate/index.html"><b>Typestate instead of runtime flags</b></a>: <code>self</code> koji se troši, za više od dva stanja.</li>
          <li><a href="../return_input_on_error/index.html"><b>Return the input on failure</b></a>: kad potrošena vrednost posle greške treba nazad.</li>
          <li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: isti gubitak greške, u <code>BufWriter</code>-u.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace instead of clone</b></a>: vađenje iz polja kad je arhiva deo veće strukture.</li>
          <li><a href="../../memory/drop_order/index.html"><b>Drop order</b></a>: kad se tačno puštaju lokalne promenljive.</li>
          <li><a href="../../architecture/outbox/index.html"><b>Transactional outbox</b></a>: šta kad posle potvrde treba uraditi još nešto, a program padne između.</li><li><a href="../must_use/index.html"><b>#[must_use]</b></a>: kako prevodilac podseti na <code>Result</code> koji niko nije pogledao.</li><li><a href="../exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: <code>process::exit</code> ne pusti ni <code>BufWriter</code>, pa se izgubi sve što nije ispražnjeno.</li><li><a href="../cheap_clone_handle/index.html"><b>Cheap clone handle</b></a>: kad vezu drži više ručki, zatvara je tek poslednja, ili <code>close()</code> za sve odjednom.</li></ul>`],
        ["Dokumentacija", `
          <p>${doc("ops/trait.Drop.html", "std::ops::Drop")}, ${doc("io/struct.BufWriter.html", "BufWriter")}, ${doc("io/struct.IntoInnerError.html", "IntoInnerError")}, ${doc("fs/struct.File.html#method.sync_all", "File::sync_all")} i <a href="https://doc.rust-lang.org/error_codes/E0509.html" target="_blank" rel="noopener">E0509</a>.</p>`],
      ],
    },
  });
})();
