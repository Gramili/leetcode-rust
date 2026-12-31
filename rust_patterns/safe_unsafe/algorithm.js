// Safe wrapper around unsafe: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Niz posle presipanja desnog dela u levi. */
  const poured = ({ data, mid }) => { const out = [...data]; for (let i = 0; i < Math.min(mid, data.length - mid); i++) { out[i] += out[mid + i]; out[mid + i] = 0; } return out; };
  const show = (a) => `[${a.join(", ")}]`;
  const NONE = "podela ne postoji, niz je netaknut", PANIC = "panika: mid je preveliko", UNKNOWN = "neodređeno";

  // ---------- zajednički crtež ----------
  // Niz je red ćelija; iza njega je tuđa memorija. Ispod su dva dela kao trake tačno ispod svojih ćelija.
  const CW = 56, X0 = 24, SLOTS = 10, cx = (i) => X0 + i * CW;
  const RULE = { x: 24, y: 222, w: 340, h: 56 }, OUT = { x: 24, y: 300, w: 712, h: 38 };
  /** `left` i `right` su [od, do, stanje]; `rule` je [naslov, red, stanje]; `cells` su trenutne vrednosti. */
  const board = (f, { data, mid }) => {
    const n = data.length, m = [label("h1", X0, 26, `niz, len = ${n}`), label("h2", Math.max(cx(n) + 14, 132), 26, "tuđa memorija")];
    for (let i = 0; i < SLOTS; i++) {
      const own = i < n, touched = [f.left, f.right].some((p) => p && i >= p[0] && i < p[1]);
      m.push(mark.cell(`c${i}`, cx(i) + (own ? 0 : 14), 38, CW - 6, 42, own ? f.cells[i] : "?", { size: own ? 16 : 13, state: own ? (f.changed?.includes(i) ? "found" : f.hot?.includes(i) ? "active" : "idle") : touched ? "compare" : "ghost" }));
    }
    m.push(label("h3", 640, 26, "mid"), mark.cell("mid", 640, 38, 96, 42, f.mid ?? mid, { size: 16, state: f.midState ?? (f.mid != null || mid <= n ? "idle" : "compare") }));
    [["left", "levi deo", 104], ["right", "desni deo", 146]].forEach(([key, name, y]) => {
      const p = f[key];
      if (!p) return;
      if (p[1] === p[0]) { m.push(mark.cell(key, 24, y, 220, 32, `${name}: prazan`, { size: 13, state: p[2] })); return; }
      const w = (p[1] - p[0]) * CW - 6 + (p[1] > n ? 14 : 0), t = `${name}, ${p[1] - p[0]}`, fits = diagram.width(t, 13) < w - 8;
      m.push(mark.cell(key, cx(p[0]), y, w, 32, fits ? t : "", { size: 13, state: p[2] }));
      if (!fits) m.push(mark.text(`${key}n`, cx(p[0]) + w + 10, y + 21, t, { size: 13 }));
    });
    if (f.rule) m.push(label("h4", RULE.x, RULE.y - 8, "ko garantuje mid <= len"), ...box("rule", RULE, f.rule[0], { lines: [f.rule[1]], state: f.rule[2] }));
    if (f.out) m.push(mark.cell("out", OUT.x, OUT.y, OUT.w, OUT.h, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  const parts = (input, st = "active") => ({ left: [0, input.mid, st], right: [input.mid, input.data.length, st] });
  /** Zajednički kraj: presipanje kad je podela ispravna. */
  const finish = (f, input, base, hlLoop, last) => {
    const out = poured(input), k = Math.min(input.mid, input.data.length - input.mid), changed = Array.from({ length: k }, (_, i) => [i, input.mid + i]).flat();
    if (k) f.push({ ...base, ...parts(input), cells: out, changed, hl: [hlLoop], say: `<code>pour</code> drži oba dela odjednom: levi raste, a desni ostaje na nuli. Parova ima ${code(k)}.` });
    f.push({ ...base, ...parts(input, "seen"), cells: out, out: [show(out), "found"], answer: show(out), ...last, say: `${k ? "" : "Jedan deo je prazan, pa <code>pour</code> nema šta da presipa. "}${last.say}` });
    return f;
  };

  /** Pozivi redom, svaki nad nizom koji je ostavio prethodni. `stops`: posle loše podele nema više poziva. */
  const series = (one, stops) => ({ data, mids }) => {
    const f = [], answers = [];
    let now = data;
    for (const [k, mid] of mids.entries()) {
      const list = one({ data: now, mid }).slice(k ? 1 : 0).map((x) => ({ ...x, data: now, call: mid }));
      if (k) list[0].say = `Još jedan poziv, sa ${code(`mid = ${mid}`)}, nad nizom kakav je ostao. ${list[0].say}`;
      answers.push(list.at(-1).answer);
      delete list.at(-1).answer;
      f.push(...list);
      if (mid <= now.length) now = poured({ data: now, mid }); else if (stops) break;
    }
    f.at(-1).answer = answers.join("; ");
    return f;
  };
  const drawCall = (f) => board(f, { data: f.data, mid: f.call });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva dela istog niza, oba za menjanje", height: 350,
    lead: "Funkcija <code>pour</code> prima dva isečka i presipa drugi u prvi. Mi imamo jedan niz i mesto podele. Delovi se ne preklapaju, a kompajler ipak odbija da ih da odjednom.",
    article: [
      ["Šta se tačno traži", `
        <p>Niz se deli na mestu <code>mid</code>: levi deo ima prvih <code>mid</code> elemenata, desni sve ostale. Svakom elementu levog dodaje se element desnog sa istog mesta, a desni se prazni. Višak se ne dira. Ako je <code>mid</code> veće od dužine, podela ne postoji, i niz mora da ostane kakav je bio. U polju „podele“ su pozivi redom, svaki nad nizom koji je ostavio prethodni.</p>
        <p>Funkcija <code>pour</code> je opšta: ne zna da njena dva isečka dolaze iz istog niza, i ne treba da zna.</p>`],
      ["Zašto kompajler odbija", `
        <pre><code>error[E0499]: cannot borrow \`*data\` as mutable
              more than once at a time
2 | (&amp;mut data[..mid], &amp;mut data[mid..])
  |           ----            ^^^^
  |     first mutable borrow  second</code></pre>
        <p>Poruka je skraćena, a dobijena na ovom računaru. Pravo pozajmljivanja se prati po promenljivoj, a ne po mestu u nizu: i <code>data[..mid]</code> i <code>data[mid..]</code> su za njega „nešto iz <code>data</code>“. Da se ne preklapaju, sledi iz računa sa brojem koji se zna tek dok program radi.</p>`],
      ["Šta tačno znači unsafe", `
        <p><code>unsafe</code> ne isključuje proveru pozajmica i ne menja pravila jezika. Dozvoljava nekoliko radnji koje kompajler ne ume da proveri, među njima pravljenje isečka od golog pokazivača. Dokaz da je ispravno pada na onoga ko piše. Pitanje ove stranice je <b>gde taj dokaz stoji</b>.</p>`],
    ],
    frames({ data, mids }) {
      const n = data.length, first = Math.min(mids[0], n), far = mids.find((m) => m > n), wrong = far ?? n + 2, f = [], add = (o) => f.push({ cells: data, data, call: first, ...o });
      add({ say: `Niz ima elemenata: ${code(n)}. Podela na mestu ${code(first)} znači: levo prvih ${code(first)}, desno ostali. Oba dela treba da se menjaju u istom pozivu.` });
      add({ ...parts({ data, mid: first }), say: `Na slici se odmah vidi: nijedna ćelija nije u oba dela. Dve odvojene promenljive reference bi ovde bile bezopasne.` });
      add({ ...parts({ data, mid: first }, "compare"), hot: data.map((_, i) => i), out: ["E0499: *data je pozajmljen dvaput", "compare"], say: `Kompajler to ne vidi. Obe pozajmice su „iz <code>data</code>“, a odnos indeksa za njega ne postoji. Zato ovakav red odbija.` });
      add({ call: wrong, left: [0, wrong, "compare"], say: `I nije bez razloga oprezan. ${far ? `Među pozivima je i ${code(`mid = ${far}`)}: tu` : `Za ${code(`mid = ${wrong}`)}`} bi levi deo zahvatio memoriju koja nije naša. Da li je podela ispravna, zavisi od broja.` });
      let now = data;
      const results = mids.map((mid) => { if (mid > n) return NONE; now = poured({ data: now, mid }); return show(now); }), answer = results.join("; ");
      add({ call: mids.at(-1), cells: now, rule: ["mid <= len", "jedini uslov koji treba dokazati", "active"], out: [results.at(-1), "found"], answer, say: `Dakle, sve zavisi od jednog uslova. ${far ? "Kad važi, delovi postoje. Kad ne važi, niz mora da ostane kakav je bio." : "Ovde važi za svaki poziv, i rezultat je tačan."} Neko mora da ga proveri <b>pre</b> nego što delovi nastanu.` });
      return f;
    },
    draw: drawCall,
  };

  // ---------- 1. samo unsafe ----------
  const LEFT = "let left = from_raw_parts_mut(ptr, mid);", RIGHT = "let right = from_raw_parts_mut(ptr.add(mid), len - mid);";
  const unchecked = {
    id: "bez-uslova", tab: "1. Samo unsafe", name: "unsafe bez uslova", file: "unchecked", title: "Prevodi se, a potpis ne govori istinu", height: 350,
    lead: "Isečci se prave od pokazivača, unutar <code>unsafe</code>. Kompajler više ne prigovara. Funkcija spolja izgleda bezbedno, a za jedan broj na ulazu nije.",
    pro: "Kratko, i tačno za svaki ispravan ulaz", con: "Bezbedan kod može da izazove nedefinisano ponašanje, a da nigde ne napiše unsafe",
    article: [
      ["U čemu je greška", `
        <p>Potpis je običan <code>pub fn</code>. To je obećanje: „pozovi me sa bilo čim, u najgorem slučaju ću izazvati paniku“. Funkcija ga ne ispunjava. Ovakav kod se na engleskom zove <i>unsound</i>: program bez ijednog <code>unsafe</code> bi kroz nju stigao do tuđe memorije.</p>
        <p>Krivac nije onaj ko je prosledio preveliko <code>mid</code>. Krivac je potpis koji to dozvoljava.</p>`],
      ["Zašto je „neodređeno“, a ne „pada“", `
        <p>Nedefinisano ponašanje znači da jezik ne propisuje ništa: ni pad, ni pogrešan broj, ni da će sutra biti isto. Isečak duži od niza je greška već kad nastane, i ako ga niko ne pročita. Dokumentacija za <code>split_at_mut_unchecked</code> to i kaže tim rečima.</p>
        <p>Proba na ovom računaru, za niz od 5 i <code>mid = 7</code>: bez optimizacije program padne na oduzimanju <code>len - mid</code>. Sa <code>-O</code> prođe bez reči, i desni deo ima dužinu 18446744073709551614. To su dva ishoda jedne probe, a ne spisak mogućih.</p>`],
      ["Zašto testovi prolaze", `
        <p>Svaki test sa ispravnom podelom prolazi, jer je račun tačan. Test sa neispravnom ne vredi pisati: šta god da izmeri, ne dokazuje ništa. Zato ga ni ova stranica nema, samo napomenu u kodu.</p>`],
      ["Ko bi to primetio", `
        <ul><li><b>Kompajler</b> ne: <code>unsafe</code> baš to i znači.</li>
        <li><b>clippy</b> podrazumevano ćuti. Provera <code>undocumented_unsafe_blocks</code> se uključuje posebno, i ovde se javi: bloku nedostaje obrazloženje.</li>
        <li><b>Miri</b>, alat koji izvršava program i prati svaki pristup memoriji, pravljen je za ovakve greške. Na ovom računaru nije instaliran, pa ovde nije pušten.</li></ul>`],
    ],
    frames: series((input) => {
      const { data, mid } = input, n = data.length, ok = mid <= n, base = { cells: data }, f = [];
      f.push({ ...base, rule: ["niko", "potpis je običan pub fn", "compare"], hl: ["pub fn split(data: &mut [u32], mid: usize) -> (&mut [u32], &mut [u32]) {"], say: `Potpis prima svaki broj. Nigde ne piše da neki nisu dozvoljeni, a funkcija ih i ne odbija.` });
      f.push({ ...base, rule: ["niko", "potpis je običan pub fn", "compare"], left: [0, mid, ok ? "active" : "compare"], hl: [LEFT], say: ok ? `Pravi se levi deo: od početka, dužine ${code(mid)}. Kompajler veruje na reč, i ovaj put je reč tačna.` : `Pravi se levi deo, dužine ${code(mid)}. Niz ima samo ${code(n)}, pa je u isečku i memorija koja nije naša. <b>Od ovog reda ponašanje nije određeno.</b>` });
      if (!ok) {
        f.push({ ...base, rule: ["niko", "len - mid je ispod nule", "compare"], left: [0, mid, "compare"], hot: data.map((_, i) => i), hl: [RIGHT], say: `Za desni deo se računa ${code(`${n} - ${mid}`)}, a dužina nema negativne vrednosti. U jednoj probi je program ovde pao, u drugoj je nastavio sa ogromnim isečkom.` });
        f.push({ ...base, rule: ["niko", "a trebalo je pre poziva", "compare"], left: [0, mid, "compare"], out: [UNKNOWN, "compare"], answer: UNKNOWN, hl: ["pour(left, right);"], say: `Pozivalac nije napisao nijedno <code>unsafe</code>, a program više ne znači ništa određeno. Greška je u potpisu, a ne u pozivu.` });
        return f;
      }
      f.push({ ...base, rule: ["niko", "potpis je običan pub fn", "compare"], ...parts(input), hl: [RIGHT], say: `Desni deo počinje tačno gde se levi završava, i ima ${code(n - mid)}. Za ovaj broj je sve ispravno.` });
      return finish(f, input, { rule: ["niko", "ovaj put je broj bio dobar", "compare"] }, "*a += *b;", { hl: ["pub fn pour_halves(data: &mut [u32], mid: usize) {"], say: `Rezultat je tačan, i test bi prošao. Zato se ovakva funkcija i zadrži: greška čeka prvi poziv sa prevelikim ${code("mid")}.` });
    }, true),
    draw: drawCall,
  };

  // ---------- 2. omotač ----------
  const checked = {
    id: "omotac", tab: "2. Omotač", name: "Omotač sa proverom", file: "checked", title: "Uslov se proveri, pa tek onda važi", height: 350,
    lead: "Isti račun, podeljen na dve funkcije. Jedna je <code>unsafe fn</code> i u opisu kaže šta traži. Druga je bezbedna: proveri uslov, pa pozove prvu.",
    pro: "Nijedan ulaz ne može da napravi štetu, a ceo dokaz staje na jedan ekran", con: "Provera se ponavlja pri svakom pozivu, a preveliko mid obara program",
    article: [
      ["Dva komentara, dva čitaoca", `
        <ul><li><b><code># Safety</code></b> stoji iznad <code>unsafe fn</code> i obraća se onome ko je <b>zove</b>: ovo moraš da obezbediš.</li>
        <li><b><code>// SAFETY:</code></b> stoji uz <code>unsafe</code> blok i obraća se onome ko kod <b>pregleda</b>: evo zašto je ovde ispunjeno.</li></ul>
        <p>Za javnu <code>unsafe fn</code> bez <code># Safety</code> clippy upozorava sam (<code>missing_safety_doc</code>). Za blok bez <code>// SAFETY:</code> ćuti dok se ne uključi <code>undocumented_unsafe_blocks</code>.</p>`],
      ["Zašto je tačno", `
        <p>Dva isečka od istog pokazivača su ispravna ako su oba u nizu i ako nemaju zajedničku ćeliju. Levi je <code>[0, mid)</code>, desni <code>[mid, len)</code>. Uz <code>mid &lt;= len</code> važi oboje. Vek trajanja daje potpis: oba dela pozajmljuju <code>data</code>, pa niz ne može da se dira dok ijedan postoji.</p>`],
      ["Kako se bira bezbedan odgovor", `
        <ul><li><b>Panika</b>, kao ovde i kao u <code>split_at_mut</code>: kad je pogrešan broj greška programera.</li>
        <li><b><code>Option</code></b>: kad broj dolazi iz podataka, pa je loš broj očekivan.</li></ul>
        <p>Panika jeste neprijatna, ali je bezbedna: desi se pre nego što je ijedan isečak napravljen.</p>`],
      ["Zamke", `
        <ul><li><b><code>debug_assert!</code> umesto <code>assert!</code>.</b> U izdanju sa optimizacijom ga podrazumevano nema, a onda nema ni uslova.</li>
        <li><b>Prevelik blok.</b> Što više redova stoji u <code>unsafe</code>, to je teže reći na šta se obrazloženje odnosi.</li>
        <li><b>Dokaz koji se ne slaže sa kodom.</b> <code>// SAFETY:</code> je komentar. Kad se kod ispod promeni, niko ne proverava da li rečenica još važi.</li></ul>`],
      ["unsafe fn i unsafe blok", `
        <p>Ovo su dve različite stvari. <code>unsafe fn</code> <b>postavlja</b> uslov, a <code>unsafe { }</code> tvrdi da je <b>ispunjen</b>. Od izdanja 2024 kompajler upozorava i kad je telo <code>unsafe fn</code> bez svog bloka, upravo da se to ne bi mešalo. Poziv bez bloka je greška E0133.</p>`],
    ],
    frames: series((input) => {
      const { data, mid } = input, n = data.length, ok = mid <= n, base = { cells: data }, f = [];
      f.push({ ...base, rule: ["split, pre svega", "uslov još nije proveren", "idle"], hl: ["pub fn split(data: &mut [u32], mid: usize) -> Pair<'_> {"], say: `Spolja je sve isto kao malopre: običan potpis i svaki broj dozvoljen. Razlika je u prvom redu tela.` });
      f.push({ ...base, rule: ["split, pre svega", `${mid} <= ${n}: ${ok ? "važi" : "ne važi"}`, ok ? "found" : "compare"], midState: ok ? "found" : "compare", hl: ['assert!(mid <= data.len(), "mid je preveliko");'], say: ok ? `Proverava se ${code(`${mid} <= ${n}`)}. Važi, pa od ovog reda nadole može da se računa na to.` : `Proverava se ${code(`${mid} <= ${n}`)}. Ne važi, i dalje se ne ide.` });
      if (!ok) { f.push({ ...base, rule: ["split, pre svega", "zaustavljeno na vreme", "found"], midState: "compare", out: [PANIC, "found"], answer: PANIC, hl: ['assert!(mid <= data.len(), "mid je preveliko");'], say: `Program staje sa jasnom porukom. Nijedan isečak nije nastao i nijedna ćelija nije dirnuta. To je loš ishod, ali <b>određen</b>.` }); return f; }
      f.push({ ...base, rule: ["split, pre svega", `${mid} <= ${n}: važi`, "found"], left: [0, mid, "active"], hl: [LEFT], say: `Tek sada se prave isečci. Ovaj red je isti kao u prvom rešenju, ali sada iza njega stoji provera.` });
      f.push({ ...base, rule: ["split, pre svega", `${mid} <= ${n}: važi`, "found"], ...parts(input), hl: [RIGHT], say: `Ni oduzimanje ${code(`${n} - ${mid}`)} ne može da ode ispod nule, iz istog razloga. Jedan uslov pokriva oba reda.` });
      return finish(f, input, { rule: ["split, pre svega", `${mid} <= ${n}: važi`, "found"] }, "*a += *b;", { hl: ["unsafe { split_unchecked(data, mid) }"], say: `Rezultat je isti kao bez provere. Razlika je u onome što se <b>ne može</b> desiti: nijedan poziv spolja više ne vodi u tuđu memoriju.` });
    }, true),
    draw: drawCall,
  };

  // ---------- 3. tip ----------
  const guarded = {
    id: "tip", tab: "3. Tip sa uslovom", name: "Tip sa privatnim poljem", file: "guarded", title: "Uslov se proveri jednom, a čuvaju ga privatna polja", height: 350,
    lead: "<code>Halves</code> pamti niz i mesto podele. Uslov proverava <code>new</code>, i posle toga važi dok vrednost postoji. <code>parts</code> više ne proverava ništa.",
    pro: "Provera na ulazu važi za sve kasnije pozive", con: "Dokaz više nije u jednoj funkciji, nego u svakoj koja dira ta polja",
    article: [
      ["Zašto tip", `
        <p>Omotač iz drugog rešenja proverava pri svakom pozivu. Kad se ista podela koristi više puta, uslov može da postane <b>osobina vrednosti</b>: ako <code>Halves</code> postoji, <code>mid</code> je ispravno. To je isti potez kao na strani <a href="../parse_dont_validate/index.html">Parse, don't validate</a>, samo je ulog veći: tamo je pogrešna vrednost greška, a ovde tuđa memorija.</p>`],
      ["Šta čuvaju privatna polja", `
        <p>Spolja <code>halves.mid = 9</code> ne prolazi (E0616), a ne prolazi ni <code>Halves { data, mid: 9 }</code> (E0451). Ostaju samo <code>new</code> i <code>advance</code>, a obe čuvaju uslov. Obe greške su među testovima.</p>`],
      ["Granica je modul, a ne tip", `
        <p>Privatnost u Rustu važi za ceo modul. Funkcija u istom fajlu sme da napiše <code>self.mid += n</code> bez ikakve provere, i <b>bez reči <code>unsafe</code></b>. Prevodi se čak i uz <code>#![forbid(unsafe_code)]</code>; to je jedan od testova. A <code>parts</code> posle toga pravi isečak preko kraja niza.</p>
        <p>Zato pregled nije gotov kad se pročitaju <code>unsafe</code> blokovi. Pregleda se <b>ceo modul</b> u kome su polja vidljiva. Odatle praktično pravilo: takav tip dobija svoj, mali modul.</p>`],
      ["Šta sve može da pokvari uslov", `
        <ul><li>Nova metoda koja menja <code>mid</code>, a zaboravi proveru.</li>
        <li><code>&lt;=</code> umesto <code>&lt;</code> u <code>advance</code>: jedan znak, u potpuno bezbednom kodu.</li>
        <li>Metoda koja zameni <code>data</code> kraćim nizom, a <code>mid</code> ostavi.</li>
        <li><code>pub</code> ispred polja, dodat radi testa.</li>
        <li><code>#[derive(Default)]</code> ili čitanje iz fajla, koji prave vrednost mimo <code>new</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>new</code> uzima <code>&amp;'a mut [u32]</code>, pa dok <code>Halves</code> postoji niko drugi ne može do niza, i njegova dužina ne može da se promeni. Zbog toga je dovoljno proveriti je jednom. Da se čuvao goli pokazivač, i to bi bio deo dokaza.</p>`],
    ],
    frames: series((input) => {
      const { data, mid } = input, n = data.length, ok = mid <= n, base = { cells: data }, f = [];
      f.push({ ...base, rule: ["Halves::new", "jedini ulaz", "idle"], hl: ["pub fn new(data: &'a mut [u32], mid: usize) -> Option<Self> {"], say: `Podela nije više samo broj, nego vrednost tipa <code>Halves</code>. Može da nastane samo kroz <code>new</code>.` });
      f.push({ ...base, rule: ["Halves::new", `${mid} > ${n}: ${ok ? "ne, prolazi" : "da, odbija se"}`, ok ? "found" : "compare"], midState: ok ? "found" : "compare", hl: [ok ? "Some(Halves { data, mid })" : "return None;"], say: ok ? `${code(mid)} nije veće od ${code(n)}, pa vrednost nastaje. Uslov je od sada <b>zapisan u tipu</b>.` : `${code(mid)} je veće od ${code(n)}. Vraća se <code>None</code>, i vrednost sa lošom podelom ne postoji ni na trenutak.` });
      if (!ok) { f.push({ ...base, rule: ["Halves::new", "nema vrednosti, nema ni parts", "found"], midState: "compare", out: [NONE, "found"], answer: NONE, hl: ["let Some(mut halves) = Halves::new(data, mid) else {"], say: `Pozivalac mora da obradi taj slučaj. Do <code>unsafe</code> reda se nije ni moglo doći, jer se <code>parts</code> zove nad vrednošću koje nema.` }); return f; }
      f.push({ ...base, rule: ["privatna polja", "provera je bila u new", "active"], left: [0, mid, "active"], hl: [LEFT], say: `<code>parts</code> ne proverava ništa. Oslanja se na to da polje <code>mid</code> niko nije mogao da promeni mimo <code>new</code> i <code>advance</code>.` });
      f.push({ ...base, rule: ["privatna polja", "provera je bila u new", "active"], ...parts(input), hl: [RIGHT], say: `Isti red kao u oba prethodna rešenja. Menja se samo odgovor na pitanje <b>zašto</b> smemo da ga napišemo.` });
      return finish(f, input, { rule: ["privatna polja", "važi za ceo modul", "found"] }, "*a += *b;", { hl: ["pub struct Halves<'a> {"], say: `Rezultat je isti. Cena se ne vidi na slici: sada <b>svaka</b> funkcija u ovom modulu može da pokvari uslov, i ona bez <code>unsafe</code>.` });
    }, false),
    draw: drawCall,
  };

  // ---------- 4. gotovo ----------
  const ready = {
    id: "gotovo", tab: "4. Bez unsafe", name: "Gotova funkcija iz std", file: "ready_made", title: "Omotač već postoji, i neko ga je proverio", height: 350, best: true,
    lead: "Standardna biblioteka ima baš ovu podelu. <code>split_at_mut_checked</code> vrati oba dela ili <code>None</code>. U našem kodu tada nema nijednog <code>unsafe</code>.",
    pro: "Nema šta da se dokazuje, a uslov ne može da se zaboravi", con: "Radi samo dok neko već nudi baš ono što ti treba",
    article: [
      ["Zašto je ovo izabrano", `
        <p>Za ispravnu podelu poslednja tri rešenja daju isti rezultat. Kod sopstvenog omotača dokaz pišeš, održavaš i ponovo čitaš pri svakoj izmeni. Kod gotove funkcije to rade drugi, a tvoj modul može da nosi <code>#![forbid(unsafe_code)]</code>.</p>`],
      ["Isti obrazac, samo tuđ", `
        <p>Ni biblioteka ne može da ubedi kompajler na drugi način, pa i ona ima <code>unsafe</code> unutra. Nudi istu podelu u tri oblika, i to su baš uloge sa ove stranice:</p>
        <ul><li><code>split_at_mut</code>: provera i panika, kao naš omotač.</li>
        <li><code>split_at_mut_checked</code>: provera i <code>Option</code>, od verzije 1.80.</li>
        <li><code>split_at_mut_unchecked</code>: <code>unsafe fn</code> sa odeljkom <i>Safety</i>, od verzije 1.79.</li></ul>`],
      ["Šta još probati pre unsafe", `
        <ul><li><b>Indeksi.</b> Za same brojeve je dovoljna petlja <code>data[i] += data[mid + i]</code>. Podela je potrebna tek kad se delovi predaju nekome.</li>
        <li><b><code>chunks_mut</code>, <code>iter_mut</code>, <code>split_first_mut</code></b> za ostale podele, a <code>get_disjoint_mut</code> za nekoliko pojedinačnih mesta.</li>
        <li><b>Drugačiji raspored podataka.</b> <a href="../arena_indices/index.html">Indeksi umesto pokazivača</a> uklone većinu razloga za <code>unsafe</code> kod lista i grafova.</li>
        <li><b><code>Cell</code> i <code>RefCell</code></b>, kad je prepreka deljenje. Vidi <a href="../interior_mutability/index.html">Interior mutability behind a shared reference</a>.</li></ul>`],
      ["Kada sopstveni omotač ipak ima smisla", `
        <ul><li>Poziv funkcije napisane u jeziku C.</li>
        <li>Struktura koju biblioteka nema, a merenje pokazuje da oblik bez <code>unsafe</code> nije dovoljno brz.</li>
        <li>Rad sa uređajem ili memorijom koju kompajler ne poznaje.</li></ul>
        <p>Nijedan od njih nije „kompajler mi ne da“. Ta poruka najčešće znači da treba promeniti oblik koda.</p>`],
    ],
    frames: series((input) => {
      const { data, mid } = input, n = data.length, ok = mid <= n, base = { cells: data }, f = [];
      const CALL = "let Some((left, right)) = data.split_at_mut_checked(mid) else {";
      f.push({ ...base, rule: ["biblioteka", "provera je u njoj", "idle"], hl: ["pub fn pour_halves(data: &mut [u32], mid: usize) -> bool {"], say: `Nema pokazivača, nema dužina i nema obrazloženja. Naš kod samo traži podelu.` });
      f.push({ ...base, rule: ["biblioteka", `${mid} <= ${n}: ${ok ? "važi" : "ne važi"}`, ok ? "found" : "compare"], midState: ok ? "found" : "compare", hl: [CALL], say: ok ? `Uslov proverava funkcija koju zovemo, i važi. Rezultat je <code>Option</code>, pa se slučaj „ne može“ vidi u tipu.` : `Uslov proverava funkcija koju zovemo. Ne važi, pa stiže <code>None</code>.` });
      if (!ok) { f.push({ ...base, rule: ["biblioteka", "delovi nisu ni nastali", "found"], midState: "compare", out: [NONE, "found"], answer: NONE, hl: ["return false;"], say: `Pozivalac dobija <code>false</code>, a niz je kakav je bio. Program radi dalje, a u našem kodu nema nijednog reda koji treba dokazati.` }); return f; }
      f.push({ ...base, rule: ["biblioteka", `${mid} <= ${n}: važi`, "found"], ...parts(input), hl: [CALL], say: `Stižu oba dela, i za kompajler su to dve odvojene vrednosti. Unutra se desilo isto što i kod nas, sa istim uslovom.` });
      return finish(f, input, { rule: ["biblioteka", "ništa za dokazivanje", "found"] }, "*a += *b;", { hl: ["pour(left, right);"], say: `Isti rezultat, a u našem kodu nema nijednog <code>unsafe</code>. Kad ovakva funkcija postoji, pisanje sopstvene je samo posao više.` });
    }, false),
    draw: drawCall,
  };

  const compare = {
    verdictTitle: "Izabrano: gotova funkcija, a omotač kad je nema",
    verdict: () => `<p>Za <b>ovaj</b> zadatak omotač već postoji u standardnoj biblioteci, i njegovo pisanje iznova ne donosi ništa. Najčešće <code>unsafe</code> ne treba uopšte. Kad gotove funkcije nema, uzmi drugo rešenje: provera, pa <code>unsafe</code>, u jednoj maloj funkciji.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad biblioteka nema baš tu radnju, ili je uslov poznat jednom, a koristi se mnogo puta. Tip sa privatnim poljem tada proverava samo na ulazu; zauzvrat se pregleda ceo modul.</li>
      <li><b>Prvo rešenje nije „brža varijanta“ drugog.</b> Ono je pogrešno, jer bezbedan potpis obećava nešto što telo ne ispunjava.</li>
      <li><b>Brzina nije merena.</b> Razlika je jedno poređenje po pozivu, i ne treba je uklanjati dok merenje ne pokaže da smeta.</li></ul>`,
    article: [
      ["Ko odgovara za uslov", `
        <table><thead><tr><th></th><th>samo unsafe</th><th>omotač</th><th>tip</th><th>gotovo</th></tr></thead><tbody>
        <tr><td>ko proverava</td><td>niko</td><td>svaki poziv</td><td><code>new</code>, jednom</td><td>biblioteka</td></tr>
        <tr><td>loš <code>mid</code></td><td>neodređeno</td><td>panika</td><td><code>None</code></td><td><code>None</code></td></tr>
        <tr><td>šta se pregleda</td><td>svi pozivaoci</td><td>jedna funkcija</td><td>ceo modul</td><td>ništa</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo unsafe</th><th>omotač</th><th>tip</th><th>gotovo</th></tr></thead><tbody>
        <tr><td><code>mid</code> stiže od korisnika</td><td>rupa u programu</td><td>treba oblik sa <code>Option</code></td><td>ništa</td><td>ništa</td></tr>
        <tr><td>pomeraj podelu za po jedno mesto</td><td>nov poziv, bez provere</td><td>nov poziv i nova provera</td><td><code>advance</code></td><td>nov poziv</td></tr>
        <tr><td>tri dela umesto dva</td><td>još jedan račun bez uslova</td><td>još jedan uslov i dokaz</td><td>još jedno polje i uslov</td><td>dva poziva zaredom</td></tr>
        <tr><td>zabrani <code>unsafe</code> u projektu</td><td>ne može</td><td>u poseban paket</td><td>u poseban paket</td><td>ništa</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p><code>Vec</code>, <code>String</code>, <code>Rc</code> i <code>RefCell</code> su tipovi sa uslovom: unutra je <code>unsafe</code>, spolja nije. <code>String</code> pokazuje sva tri lica: <code>from_utf8</code> proveri bajtove, <code>from_utf8_unchecked</code> je <code>unsafe fn</code> koja veruje pozivaocu, a sam tip posle čuva da je sadržaj ispravan UTF-8.</p>
        <p>U knjizi <i>Rustonomicon</i> isti zaključak stoji na primeru <code>Vec</code>: obična metoda koja poveća polje <code>cap</code> pokvari ga bez ijednog <code>unsafe</code>, pa je pouzdana granica tek modul sa privatnim poljima.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>unsafe trait</code></b>, kao <code>Send</code> i <code>Sync</code>. Tu uslov ispunjava onaj ko piše <code>impl</code>, a ne onaj ko zove.</li>
        <li><b>Opšti tip <code>T</code>.</b> Primer radi sa <code>u32</code> da bi se videli brojevi. Podela za <code>[T]</code> ima isti uslov i isto telo.</li>
        <li><b><code>transmute</code> i goli pokazivači u strukturi.</b> Traže mnogo duži spisak uslova od jednog poređenja.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const wall = {
    label: "Granica je modul", height: 262,
    frames: () => [
      { on: "parts", say: "U modulu je polje <code>mid</code>, i <code>parts</code> koja mu veruje. Samo ona ima <code>unsafe</code>." },
      { on: "new", call: "new", say: "Spolja se do polja stiže kroz <code>new</code> i <code>advance</code>. Obe proveravaju, pa uslov ostaje ispunjen." },
      { on: "mid", call: "mid", stop: true, say: "Upis u polje spolja ne prolazi: E0616, polje je privatno. Ovde kompajler čuva naš dokaz." },
      { on: "skip", skip: true, broken: true, say: "Ali nova metoda <b>u istom modulu</b> sme sve. <code>skip</code> poveća <code>mid</code> bez provere, i nema nijedno <code>unsafe</code>." },
      { on: "parts", skip: true, broken: true, blame: true, say: "Posledica se pojavi u <code>parts</code>, a greška je u <code>skip</code>. Zato se pregleda ceo modul, a ne samo redovi sa <code>unsafe</code>." },
    ],
    draw(f) {
      const OUTSIDE = { x: 20, y: 98, w: 150, h: 60 }, N = { x: 300, y: 50, w: 150, h: 48 }, S = { x: 300, y: 178, w: 150, h: 48 }, F = { x: 300, y: 114, w: 150, h: 48 }, P = { x: 570, y: 114, w: 150, h: 48 };
      const m = [label("l", 280, 18, "modul guarded"), mark.cell("wall", 276, 28, 464, 218, "", { state: "idle" }),
        ...box("out", OUTSIDE, "ostatak koda", { lines: [f.stop ? "halves.mid = 9" : "bez unsafe"], state: f.call ? (f.stop ? "compare" : "active") : "idle" }),
        ...box("new", N, "new, advance", { lines: ["proveravaju"], state: f.on === "new" ? "found" : "idle" }),
        ...box("mid", F, "polje mid", { lines: [f.broken ? "uslov ne važi" : "mid <= len"], state: f.broken ? "compare" : f.on === "mid" ? "active" : "idle" }),
        ...box("parts", P, "parts", { lines: ["unsafe"], state: f.blame ? "compare" : f.on === "parts" ? "active" : "idle" }),
        ...wire("r", F, P, { label: "veruje", state: f.blame ? "compare" : "idle" }), mark.link("n", 375, 100, 375, 111, { arrow: true, state: f.on === "new" ? "active" : "idle" })];
      if (f.call === "new") m.push(...wire("c", OUTSIDE, N, { state: "active" }));
      if (f.stop) m.push(mark.link("c", 173, 132, 270, 136, { arrow: true, state: "compare" }), mark.text("no", 222, 120, "E0616", { anchor: "middle", size: 13, cls: "strong" }));
      if (f.skip) m.push(...box("skip", S, "skip", { lines: ["mid += n"], state: f.on === "skip" ? "compare" : "seen" }), mark.link("k", 375, 175, 375, 165, { arrow: true, state: "compare" }));
      return m;
    },
  };
  const LADDER = [["Postoji li gotova funkcija?", "split_at_mut, chunks_mut"], ["Može li drugačiji oblik?", "indeksi, Cell, kopija"], ["Može li uslov da se proveri?", "assert ili Option, pa unsafe"], ["Može li da ga čuva tip?", "privatna polja, mali modul"], ["Ostaje pozivaocu", "unsafe fn i # Safety"]];
  const ladder = {
    label: "Pet pitanja, redom", height: 286,
    frames: () => [
      { at: 0, say: "Prvo pitanje rešava većinu slučajeva, i ovaj sa stranice. Tuđ, proveren omotač je bolji od svog." },
      { at: 1, say: "Drugo: možda ti dve reference i ne trebaju. Indeks, kopija broja ili <code>Cell</code> često uklone celu prepreku." },
      { at: 2, say: "Treće: ako mora <code>unsafe</code>, nađi uslov koji program može sam da proveri. Tada je funkcija bezbedna za svaki ulaz." },
      { at: 3, say: "Četvrto: ako se isti uslov koristi mnogo puta, neka ga proveri <code>new</code>, a čuvaju privatna polja." },
      { at: 4, say: "Tek ako uslov ne može da se proveri iznutra, prebaci ga na pozivaoca. Tada to mora da piše i u potpisu: <code>unsafe fn</code>." },
    ],
    draw(f) {
      return LADDER.flatMap(([q, a], i) => {
        const y = 14 + i * 54, st = i === f.at ? "active" : i < f.at ? "seen" : "idle";
        return [mark.cell(`q${i}`, 20, y, 330, 38, q, { size: 14, state: st }), ...(i <= f.at ? [mark.cell(`a${i}`, 420, y, 320, 38, a, { size: 14, state: i === f.at ? "found" : "seen" }), mark.link(`w${i}`, 353, y + 19, 416, y + 19, { arrow: true, state: i === f.at ? "active" : "idle" })] : []), ...(i ? [mark.link(`d${i}`, 185, y - 14, 185, y - 3, { arrow: true, state: i <= f.at ? "active" : "idle" })] : [])];
      });
    },
  };

  LC.start({
    title: "Safe wrapper around unsafe", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Uslov se proveri pre unsafe bloka ili ga čuvaju privatna polja, pa bezbedan potpis zaista važi za svaki ulaz.",
    input: {
      fields: [{ id: "data", label: "niz", size: 26 }, { id: "mids", label: "podele, redom", size: 6 }],
      presets: [
        { label: "Dobra pa loša podela", values: { data: "3, 1, 4, 1, 5", mids: "2, 7" } },
        { label: "Dve dobre podele", values: { data: "10, 20, 30, 1, 2, 3", mids: "3, 1" } },
        { label: "Na samom kraju, pa za jedan dalje", values: { data: "2, 7, 1", mids: "3, 4" } },
        { label: "Odmah loša", values: { data: "3, 1, 4, 1, 5", mids: "7, 2" } },
        { label: "Jedan poziv", values: { data: "5, 0, 0, 8", mids: "2" } },
      ],
      parse({ data, mids }) {
        const split = (t) => t.split(/[\s,]+/).filter(Boolean), list = split(data), cuts = split(mids);
        const bad = list.find((t) => !/^\d{1,3}$/.test(t));
        if (bad) throw new Error(`„${bad}“ nije broj od 0 do 999.`);
        if (!list.length || list.length > 7) throw new Error("Za prikaz niz ima od jednog do sedam brojeva.");
        if (!cuts.length || cuts.length > 2) throw new Error("Navedi jednu ili dve podele.");
        const far = cuts.find((t) => !/^\d$/.test(t) || Number(t) > list.length + 2);
        if (far) throw new Error(`„${far}“: za prikaz je podela broj od 0 do ${list.length + 2}.`);
        return { data: list.map(Number), mids: cuts.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 7), cut = () => Math.floor(rnd() * (n + 3));
        return { data: Array.from({ length: n }, () => Math.floor(rnd() * 500)), mids: rnd() < 0.4 ? [cut()] : [cut(), cut()] };
      },
      // Van niza svako rešenje ima svoj ishod; prvo ga namerno nema, i to je njegova greška.
      valid({ data, mids }, answer, scene) {
        const want = [], stop = { "bez-uslova": "neodređeno", omotac: "panika: mid je preveliko" }[scene.id];
        for (const mid of mids) {
          if (mid > data.length) { want.push(stop ?? "podela ne postoji, niz je netaknut"); if (stop) break; continue; }
          const right = data.slice(mid), left = data.slice(0, mid);
          data = [...left.map((v, i) => v + (right[i] ?? 0)), ...right.map((v, i) => (i < mid ? 0 : v))];
          want.push(`[${data.join(", ")}]`);
        }
        return answer === want.join("; ");
      },
    },
    scenes: [task, unchecked, checked, guarded, ready],
    compare,
    deep: {
      title: "Safe wrapper around unsafe, dublje",
      figures: { "Struktura": wall, "Rešenje": ladder },
      article: [
        ["Problem", `
          <p>Kompajler odbija nešto za šta znaš da je ispravno. <code>unsafe</code> otklanja prigovor, ali ne i pitanje. Dokaz koji je dotle radio kompajler sada je u tvojoj glavi, a za mesec dana više nije ni tamo. Ako ne piše u kodu, neko će ga nehotice pokvariti.</p>`],
        ["Rešenje", `
          <p>Zatvori <code>unsafe</code> u najmanju moguću celinu i pobrini se da ga spolja <b>nije moguće</b> pogrešno upotrebiti. Uslov ima tačno jedno mesto gde se obezbeđuje: provera, tip, ili jasno napisana obaveza pozivaoca. Slika pokazuje kojim redom se bira.</p>`],
        ["Analogija", `
          <p>Razvodna tabla u zgradi. Unutra je napon koji ubija, a spolja su prekidači koje sme da pritisne i dete. Bezbedna je zato što su vrata zaključana i što unutra radi samo neko ko zna, a ne zato što na njoj piše „oprez“. Ako majstor ostavi golu žicu iza vrata, prekidač spolja izgleda isto kao juče.</p>`],
        ["Struktura", `
          <ul><li><b>Bezbedan potpis</b>: <code>split</code>, <code>new</code>, <code>parts</code>. Obećava da nijedan ulaz ne vodi u nedefinisano ponašanje.</li>
          <li><b>Uslov</b>: <code>mid &lt;= len</code>, napisan rečima na jednom mestu.</li>
          <li><b>Obezbeđenje</b>: <code>assert!</code> ili <code>Option</code> pri pozivu, ili privatna polja.</li>
          <li><b><code>unsafe</code> blok</b>: što kraći, sa <code>// SAFETY:</code> koji se poziva na obezbeđenje.</li>
          <li><b>Granica</b>: modul u kome su polja vidljiva.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Oko funkcija iz drugog jezika: provera pokazivača i dužine, pa poziv.</li>
          <li>U osnovnim strukturama podataka, gde bezbedan oblik ne postoji ili je izmereno prespor.</li>
          <li>Oko tuđe <code>unsafe fn</code> čiji uslov tvoj program može sam da obezbedi.</li></ul>
          <p>Ne primenjuje se da bi se „smirio“ kompajler. Ako ne možeš da napišeš rečenicu iza <code>// SAFETY:</code>, nema ni dokaza.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Prođi kroz prva dva pitanja sa slike. Tu se najčešće i završi.</li>
          <li>U dokumentaciji funkcije koju zoveš pročitaj odeljak <i>Safety</i> i prepiši uslove svojim rečima.</li>
          <li>Za svaki uslov odluči ko ga obezbeđuje. Ako je odgovor „pozivalac“, funkcija je <code>unsafe fn</code>.</li>
          <li>Tip sa uslovom stavi u svoj modul, sa privatnim poljima i što manje metoda.</li>
          <li>Testiraj ivice: prazan niz, <code>mid = 0</code>, <code>mid = len</code>, <code>mid = len + 1</code>. Uporedi sa sporijim, bezbednim oblikom na mnogo ulaza.</li>
          <li>Ako je dostupan, pusti testove i kroz Miri. Običan test ne vidi čitanje tuđe memorije koje slučajno prođe.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ostatak programa ne mora da zna da <code>unsafe</code> postoji.</li>
          <li><b>Za:</b> kad se sumnja na pokvarenu memoriju, zna se koji se moduli čitaju.</li>
          <li><b>Protiv:</b> dokaz je komentar. Kompajler ga ne čita, i ne javlja kad prestane da važi.</li>
          <li><b>Protiv:</b> jedan pogrešan omotač čini nepouzdanim svaki bezbedan kod koji ga koristi.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../split_borrows/index.html"><b>Split borrows instead of borrowing all of self</b></a>: kad je dovoljno razdvojiti polja, bez ijednog <code>unsafe</code>.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: provera na ulazu, a posle toga tip kao dokaz.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: kad je uslov „ovo mora da se vrati“. Bezbednost ne sme da zavisi od toga da li se <code>drop</code> izvršio.</li>
          <li><a href="../../memory/raw_pointers/index.html"><b>Raw pointers</b></a>: šta je gola adresa, red po red, na stack-u i heap-u.</li>
          <li><a href="../../memory/self_reference/index.html"><b>Self-referential struct</b></a>: oblik koji mami na gole pokazivače, a rešava se i bez njih.</li>
          <li><a href="../../concepts/split-at-mut.html"><b>split_at_mut</b></a>: upotreba gotove funkcije, sa primerima iz zadataka.</li><li><a href="../../memory/uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: niz koji se puni redom, gde dokaz nosi jedan broj.</li><li><a href="../../memory/variance/index.html"><b>PhantomData and variance</b></a>: pogrešna oznaka u <code>PhantomData</code> pušta grešku u bezbedan kod.</li><li><a href="../../memory/union_transmute/index.html"><b>Unions and transmute</b></a>: šta sve mora da važi da bi <code>transmute</code> bio ispravan, i čime se zamenjuje.</li><li><a href="../lazy_lock/index.html"><b>LazyLock instead of static mut</b></a>: obična funkcija oko <code>static mut</code> čiji uslov niko ne čuva.</li><li><a href="../model_tests/index.html"><b>Test against a simple model</b></a>: slučajne operacije nad ovim tipom i nad običnim <code>Vec</code>, pa poređenje posle svakog poziva.</li><li><a href="../../memory/c_strings/index.html"><b>CString and foreign code</b></a>: šta tačno mora da važi pre poziva funkcije iz jezika C.</li><li><a href="../../memory/aliasing_rules/index.html"><b>Aliasing rules</b></a>: šta se u prevedenom programu desi kad dva pogleda <code>&mut</code> ipak vode na isto mesto.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html" target="_blank" rel="noopener">Unsafe Rust</a>, <a href="https://doc.rust-lang.org/nomicon/working-with-unsafe.html" target="_blank" rel="noopener">Working with Unsafe</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut_unchecked" target="_blank" rel="noopener">split_at_mut_unchecked</a> i <a href="https://doc.rust-lang.org/std/slice/fn.from_raw_parts_mut.html" target="_blank" rel="noopener">slice::from_raw_parts_mut</a>.</p>`],
      ],
    },
  });
})();
