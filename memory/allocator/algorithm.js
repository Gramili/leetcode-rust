// What the allocator does: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, SIZE = 16;
  const START = "pub fn run(n: usize)", EMPTY = "let mut pool = Pool::empty();", SEARCH = "let i = self.free.iter().position(|hole| hole.1 >= size)?;";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const some = (n) => `${n} ${n === 1 ? "bajt" : n < 5 ? "bajta" : "bajtova"}`;

  /** Isto što rade programi: prvi dovoljan deo, a pri vraćanju upis u spisak po mestu, sa spajanjem ili bez njega. */
  const pool = () => {
    const bytes = Array(SIZE).fill("-"); let free = [[0, SIZE]];
    return {
      get bytes() { return [...bytes]; }, get free() { return free.map((h) => [...h]); },
      alloc(size, name) {
        const i = free.findIndex((h) => h[1] >= size);
        if (i < 0) return null;
        const [at, len] = free[i];
        if (len === size) free.splice(i, 1); else free[i] = [at + size, len - size];
        bytes.fill(name, at, at + size);
        return at;
      },
      dealloc(at, size, merge) {
        free = [...free, [at, size]].sort((a, b) => a[0] - b[0]);
        if (merge) free = free.reduce((all, h) => { const last = all.at(-1); if (last && last[0] + last[1] === h[0]) last[1] += h[1]; else all.push([...h]); return all; }, []);
      },
    };
  };
  const list = (free) => free.map(([at, len]) => `(${at}, ${len})`).join(", ") || "prazan: ništa nije slobodno";
  /** Dva bloka na heap-u: naš prostor i spisak. `on` su istaknuti bajtovi; slobodni su isprekidani, ali slova ostaju. */
  const heap = (p, on = {}, o = {}) => {
    const empty = new Set(p.free.flatMap(([at, len]) => Array.from({ length: len }, (_, i) => at + i)));
    return [{ id: "bytes", title: "naš prostor: 16 bajtova", cells: p.bytes, cap: SIZE, on: Object.fromEntries(p.bytes.map((_, i) => [i, on[i] ?? (empty.has(i) ? "ghost" : "seen")])) },
      { id: "free", title: "spisak slobodnih: (mesto, dužina)", text: list(p.free), ...o }];
  };
  const span = (at, len, state) => Object.fromEntries(Array.from({ length: len }, (_, i) => [at + i, state]));
  const P = (p, o = {}, f = {}) => [v("pool.bytes", "ptr, len 16, cap 16", { to: "bytes", size: 24, ...o }), v("pool.free", `ptr, len ${p.free.length}, cap 8`, { to: "free", size: 24, ...f })];
  const step = (stack, h, hl, say, o = {}) => ({ stack, heap: h, count: [2, 0], hl: [hl].flat(), say, ...o });
  const begin = (say) => step([run()], [], START, say, { count: [0, 0] });
  const made = (p, say) => step([run(...P(p, ON, ON))], heap(p), EMPTY, say);
  const end = (answer, hl, say) => step([], [{ id: "bytes", title: "naš prostor", freed: true }, { id: "free", title: "spisak slobodnih", freed: true }], hl, say, { count: [2, 2], answer });
  const frame = (name, ...vars) => ({ name, vars });

  // ---------- 1. isto mesto opet ----------
  const reused = {
    id: "ponovo", tab: "1. Isto mesto opet", name: "Isto mesto opet", file: "reused", title: "Oslobođeno mesto dobije novog vlasnika", ...pic(290),
    lead: "Mali alokator od nule: 16 bajtova i spisak slobodnih delova. Blok <code>b</code> se oslobodi, a na njegovo mesto dođe <code>d</code>. Ko je zapamtio staro mesto, sada čita tuđe podatke.",
    pro: "Isti bajtovi služe mnogo puta, bez novog traženja od sistema", con: "Zapamćeno mesto ne zna da je vlasnik drugi",
    article: [
      ["Dva posla", `<p>Alokator radi samo dvoje: na traženje nađe slobodan deo dovoljne dužine, a pri vraćanju ga upiše nazad u spisak. Bajtovi se pri tome ne prazne. Oslobađanje je izmena <b>u spisku</b>, i zato stari sadržaj ostane čitljiv onome ko i dalje ima mesto.</p>`],
      ["Šta je ovde nacrtano", `<p>Naš prostor je ${code("Vec<u8>")}, a mesto u njemu običan broj. To je model, sa svojim pravilima, i ne tvrdi kako je napravljen alokator tvog sistema. Od njega program traži dva bloka, i to je brojač ispod slike. Test <code>two_real_blocks</code> proverava da ih je dva i posle sto traženja iz našeg prostora.</p>`],
      ["Zašto se ovo u Rustu ne desi sa Box", `<p>Ovde je ${code("b")} broj, pa ga prevodilac ne povezuje sa oslobođenim delom. Pogled na sadržaj ${code("Box")}-a ne može da nadživi njegovo oslobađanje; to je greška E0505. Kad svoj program umesto pogleda čuva brojeve mesta, ovu zamku pravi ponovo. Rešenje je broj generacije: <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</p>`],
      ["Zašto se deo podeli", `<p>Slobodan deo je obično duži od traženog. Početak se zauzme, a ostatak ostane u spisku kao kraći deo. Tako prostor vremenom postaje sve sitniji, i o tome su sledeća tri programa.</p>`],
    ],
    frames({ n }) {
      const p = pool(), f = [begin(`Treba izdavati delove prostora različite dužine, i primati ih nazad.`)];
      f.push(made(p, `Dva bloka na heap-u: 16 bajtova koje ćemo deliti, i spisak u kome piše šta je slobodno. Na početku je to jedan deo: od mesta 0, dužine 16.`));
      p.alloc(2, "a");
      f.push(step([run(...P(p))], heap(p, span(0, 2, "active"), ON), "pool.alloc(2, b'a');", `Traže se 2 bajta. Uzet je početak slobodnog dela, a u spisku sada piše da slobodno počinje od mesta 2.`));
      const b = p.alloc(8, "b");
      f.push(step([run(...P(p), v("b", `mesto ${b}`, ON))], heap(p, span(b, 8, "active")), "let b = pool.alloc(8, b'b')", `Osam bajtova za ${code("b")}. Pozivalac dobija samo broj mesta, i preko njega dolazi do svog dela.`));
      p.alloc(2, "c");
      f.push(step([run(...P(p), v("b", "mesto 2"))], heap(p, span(10, 2, "active")), "pool.alloc(2, b'c');", `Još 2 bajta. Slobodna su poslednja četiri.`));
      p.dealloc(b, 8);
      f.push(step([run(...P(p, {}, ON), v("b", "mesto 2"))], heap(p, {}, ON), "pool.dealloc(b, 8);", `Oslobađanje: u spisak je dodat red ${code("(2, 8)")}. Slova <b>b</b> su i dalje u memoriji, i broj ${code("2")} je i dalje u promenljivoj ${code("b")}.`));
      f.push(step([run(...P(p), v("b", "mesto 2")), frame("alloc", v("size", n, ON), v("i", 0, ON))], heap(p, span(2, n, "compare")), SEARCH, `Za ${code("d")} treba ${some(n)}. Spisak se pregleda od početka, i već prvi deo je dovoljan: ima ih 8.`));
      p.alloc(n, "d");
      f.push(step([run(...P(p), v("b", "mesto 2"), v("d", "Some(2)", ON))], heap(p, span(2, n, "active"), ON), "let d = pool.alloc(n, b'd');", `${code("d")} dobija <b>isto mesto</b> koje je imao ${code("b")}. ${n < 8 ? `Od starog dela je u spisku ostalo ${some(8 - n)}, i u njima su još slova b.` : "Zauzet je ceo, bez ostatka."}`));
      f.push(step([run(...P(p), v("b", "mesto 2", BAD), v("d", "Some(2)"), v("seen", "'d'", ON))], heap(p, { 2: "compare" }), "let seen = pool.bytes[b] as char;", `Čita se po starom broju. Nema ni greške ni upozorenja, a slovo je tuđe: ${code("d")}.`));
      f.push(end("Some(2), b: d", 'format!("{d:?}, b: {seen}")', `Da je kroz ${code("b")} nešto <b>upisano</b>, pokvaren bi bio ${code("d")}, a greška bi se videla tek kad ga neko pročita.`));
      return f;
    },
  };

  // ---------- zajednički početak: četiri puna dela po 4 bajta ----------
  const filled = (intro) => {
    const p = pool(), f = [begin(intro), made(p, `Prazan prostor. U spisku je jedan deo, dužine 16.`)];
    for (const name of "abcd") p.alloc(4, name);
    f.push(step([run(...P(p, {}, ON))], heap(p, span(0, 16, "active"), ON), "pool.alloc(4, name);", `Četiri dela po 4 bajta. Prostor je pun, i spisak je prazan.`));
    return { p, f };
  };
  /** Kraj: traženje n bajtova i ishod. `why` objašnjava odbijanje, a `fits` uspeh. */
  const ask = (p, f, n, found, why, fits, last) => {
    const i = p.free.findIndex((h) => h[1] >= n), hole = p.free[i], none = i < 0;
    f.push(step([run(...P(p)), frame("alloc", v("size", n, ON), v("i", none ? "nema dovoljnog" : i, none ? BAD : ON))], heap(p, none ? Object.assign({}, ...p.free.map(([at, len]) => span(at, len, "compare"))) : span(hole[0], n, "active")), SEARCH, none ? why : found));
    const at = p.alloc(n, "e"), out = none ? "None" : `Some(${at})`;
    f.push(step([run(...P(p), v("place", out, none ? BAD : { state: "found" }))], heap(p, none ? {} : span(at, n, "found")), "let place = pool.alloc(n, b'e');", none ? `Upitnik u prethodnom redu je prekinuo funkciju, i odgovor je ${code("None")}.` : fits));
    f.push(end(out, 'format!("{place:?}")', last(none)));
    return f;
  };

  // ---------- 2. susedi koji ne znaju jedan za drugog ----------
  const unmerged = {
    id: "susedi", tab: "2. Dva suseda", name: "Bez spajanja", file: "unmerged", title: "Osam bajtova zaredom, a mesta nema", ...pic(290),
    lead: "Oslobođena su dva dela koji stoje jedan do drugog. U memoriji je to osam slobodnih bajtova, a u spisku dva reda po četiri. Alokator gleda spisak.",
    pro: "Vraćanje je najprostije moguće: jedan red u spisak", con: "Prostor se usitni i kad je slobodno sve jedno do drugog",
    article: [
      ["Gde je greška", `<p>${code("alloc")} je ispravan: ne postoji red u spisku sa dovoljnom dužinom. Pogrešan je ${code("dealloc")}, jer u spisku ostavlja granicu koja je imala smisla samo dok su ${code("b")} i ${code("c")} bili zauzeti.</p>`],
      ["Zašto se teško primeti", `<p>Mali zahtevi prolaze. Probaj drugi primer iz menija, sa 4 bajta. Program koji dugo radi vremenom ostane sa mnogo kratkih delova, i jednog dana odbije zahtev koji je prvog dana prolazio.</p>`],
      ["Šta radi pravi program kad mesta nema", `<p>Alokator vrati prazan pokazivač, a ${code("Box")} i ${code("Vec")} tada zovu ${doc("std/alloc/fn.handle_alloc_error.html", "handle_alloc_error")}, koji podrazumevano prekine program. Ko želi da odgovori drugačije, ima ${code("Vec::try_reserve")}, koji vraća ${code("Result")}.</p>`],
    ],
    frames({ n }) {
      const { p, f } = filled(`Prostor će se napuniti, a onda će se osloboditi dva dela koja stoje jedan do drugog.`);
      p.dealloc(4, 4);
      f.push(step([run(...P(p, {}, ON))], heap(p, {}, ON), "pool.dealloc(4, 4);", `Oslobođen je ${code("b")}: četiri bajta od mesta 4.`));
      p.dealloc(8, 4);
      f.push(step([run(...P(p, {}, ON))], heap(p, {}, ON), "pool.dealloc(8, 4);", `Oslobođen je i ${code("c")}, odmah iza njega. U spisku su sada <b>dva reda</b>, iako je u memoriji to jedan slobodan deo, od mesta 4 do 11.`));
      return ask(p, f, n, `Treba ${some(n)}. Prvi red u spisku ima 4, i to je dovoljno.`, `Treba ${some(n)}. Prvi red ima 4, drugi ima 4. Nijedan nije dovoljan, a niko ne primećuje da se dodiruju.`, `Ovaj zahtev je prošao, jer nije veći od 4. Greška se ovim primerom ne vidi.`,
        (none) => (none ? `Zahtev je odbijen, a slobodno je bilo osam bajtova zaredom. Podaci su u redu; pogrešan je opis u spisku.` : `Tek zahtev veći od 4 bajta pokaže da su dva suseda ostala razdvojena.`));
    },
  };

  // ---------- 3. spajanje ----------
  const merged = {
    id: "spajanje", tab: "3. Spajanje", name: "Sa spajanjem", file: "merged", title: "Dva reda u spisku postaju jedan", ...pic(320),
    lead: "Pri vraćanju se pogledaju samo susedni redovi u spisku. Ako se slobodan deo na nekoga nastavlja, spoje se u jedan duži.",
    pro: "Posle svakog vraćanja slobodni delovi su najduži mogući", con: "Vraćanje ima više posla, a spisak mora da bude uređen po mestu",
    article: [
      ["Zašto su dovoljna dva poređenja", `<p>Spisak je uređen po mestu, i pre vraćanja se u njemu nijedna dva reda ne dodiruju. Nov red zato može da dodirne samo onaj pre sebe i onaj posle sebe. Kad se sa njima spoji, pravilo opet važi.</p>`],
      ["Kako je provereno", `<p>Test <code>nothing_overlaps_and_nothing_is_lost</code> radi 20.000 slučajnih traženja i vraćanja. Posle svakog proverava tri stvari: zauzeti delovi su netaknuti, zauzeto i slobodno zajedno daju 16, a dva slobodna dela se nikad ne dodiruju. Kad se na kraju sve vrati, u spisku je opet samo ${code("(0, 16)")}.</p>`],
      ["Prvi dovoljan ili najmanji dovoljan", `<p>Ovaj alokator uzima prvi deo koji je dovoljan. Drugi običaj je da se uzme najmanji među dovoljnima. Nijedan ne pobeđuje uvek:</p>
        <table><thead><tr><th>slobodni delovi</th><th>zahtevi redom</th><th>prvi dovoljan</th><th>najmanji dovoljan</th></tr></thead><tbody>
        <tr><td>6 i 4</td><td>4, 6</td><td>odbije 6</td><td>staje sve</td></tr>
        <tr><td>6 i 5</td><td>4, 2, 5</td><td>staje sve</td><td>odbije 5</td></tr></tbody></table>
        <p>Oba reda proverava test <code>neither_choice_always_wins</code>.</p>`],
      ["Gde može da stoji spisak", `<p>Ovde je u posebnom nizu, da bi se video. Može da stoji i u samim slobodnim delovima, jer njihove bajtove niko ne koristi: na početku svakog piše koliko je dug i gde je sledeći. Tada svaki deo mora da bude dovoljno velik da u njega stanu ta dva broja. Isti trik, sa delovima iste veličine, objašnjen je kao pojam <a href="../../concepts/spisak-slobodnih.html">spisak slobodnih</a>.</p>`],
    ],
    frames({ n }) {
      const { p, f } = filled(`Isti redosled kao u prošlom programu. Promenjen je samo ${code("dealloc")}.`);
      p.dealloc(4, 4, true);
      f.push(step([run(...P(p, {}, ON))], heap(p, {}, ON), "pool.dealloc(4, 4);", `Oslobođen je ${code("b")}. Susedi u memoriji su zauzeti, pa nema šta da se spaja.`));
      const half = { bytes: p.bytes, free: [[4, 4], [8, 4]] };
      f.push(step([run(...P(half)), frame("dealloc", v("at", 8, ON), v("size", 4, ON), v("i", 1, ON))], heap(half, {}, ON), "self.free.insert(i, (at, size));", `Vraća se ${code("c")}. Nov red ide na mesto 1 u spisku, iza dela koji počinje ranije. Do ovde je sve kao pre.`));
      p.dealloc(8, 4, true);
      f.push(step([run(...P(p, {}, ON)), frame("dealloc", v("at", 8), v("size", 4), v("i", 1))], heap(p, span(4, 8, "active"), ON), ["self.free[i - 1].0 + self.free[i - 1].1 == at", "self.free[i - 1].1 += len;"], `Prethodni deo počinje na 4 i dug je 4, pa se završava na 8, tačno gde ovaj počinje. Dva reda postaju jedan, dužine 8.`));
      return ask(p, f, n, `Treba ${some(n)}, a jedini slobodan deo ima 8. ${n > 4 ? "Isti zahtev je malopre bio odbijen." : ""}`, "", `${code("e")} počinje na mestu 4${n > 4 ? " i prelazi preko nekadašnje granice između b i c" : ""}.`, () => (n > 4 ? `Bajtovi su isti kao u prošlom programu, a odgovor je drugačiji samo zbog spiska.` : `Ovoliko bi stalo i bez spajanja. Razlika se vidi tek od 5 bajtova.`));
    },
  };

  // ---------- 4. usitnjen prostor ----------
  const broken = {
    id: "usitnjeno", tab: "4. Usitnjen prostor", name: "Usitnjen prostor", file: "fragmented", title: "Pola je slobodno, a ne staje", ...pic(290),
    lead: "Isti alokator, sa spajanjem. Ovog puta između dva slobodna dela stoji zauzet. Spajati nema šta, i osam slobodnih bajtova ne može da primi ni pet.",
    pro: "Zahtevi do veličine rupe i dalje prolaze", con: "Slobodno ukupno i najduži slobodan deo su dva različita broja",
    article: [
      ["Zašto se b ne pomeri", `<p>Kad bi se ${code("b")} prepisao na početak, slobodno bi bilo osam bajtova zaredom. Ali neko drži broj mesta 4, i alokator ne zna ko. U Rustu je isto: blok ${code("Box")}-a ne menja adresu dok ga vlasnik drži, jer pogledi na sadržaj računaju da stoji. Jezici koji pomeraju blokove moraju uz to da isprave svaku adresu u programu.</p>`],
      ["Kako se programi brane", `<ul><li><b>Delovi iste veličine.</b> Tada svaka rupa odgovara svakom zahtevu. Test <code>equal_sizes_do_not_fragment</code> to proverava za svaki izbor oslobođenih delova. Tako radi <a href="../../data_structures/slab_generations/index.html">slab</a>.</li>
        <li><b>Sve u jednom nizu.</b> Umesto hiljadu blokova, jedan ${code("Vec")} i brojevi mesta: <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</li>
        <li><b>Blok koji se koristi ponovo.</b> Ko ne vraća, ne pravi ni rupe: <a href="../vec_reuse/index.html">Reusing a Vec</a>.</li></ul>`],
      ["Zašto se ovo ne vidi kao curenje", `<p>Svaki deo ima vlasnika, i svaki će biti vraćen. Program ipak drži više memorije nego što koristi. Kod pravog curenja vlasnika nema; to je stranica <a href="../memory_leaks/index.html">Memory leaks</a>.</p>`],
      ["Kako napraviti slabiju usitnjenost", `<p>Blokove koji žive isto toliko dugo dobro je tražiti zajedno. Kad se kratkotrajni i dugotrajni mešaju, dugotrajni ostanu kao ovo ${code("b")}: pregrada usred praznog prostora.</p>`],
    ],
    frames({ n }) {
      const { p, f } = filled(`Opet četiri dela po 4 bajta, ali se oslobađaju prvi i treći.`);
      p.dealloc(0, 4, true);
      f.push(step([run(...P(p, {}, ON))], heap(p, {}, ON), "pool.dealloc(0, 4);", `Oslobođen je ${code("a")}, na početku prostora.`));
      p.dealloc(8, 4, true);
      f.push(step([run(...P(p, {}, ON))], heap(p, span(4, 4, "compare"), ON), "pool.dealloc(8, 4);", `Oslobođen je i ${code("c")}. Prethodni slobodan deo se završava na mestu 4, a ovaj počinje na 8. Ne dodiruju se, jer je između njih ${code("b")}.`));
      return ask(p, f, n, `Treba ${some(n)}, a prvi slobodan deo ima 4.`, `Treba ${some(n)}, a slobodno je ukupno 8. Spisak je tačan i spajanje je urađeno, ali deo mora da bude <b>zaredom</b>.`, `Ovoliko staje u prvu rupu. Dužine do 4 prolaze, a već 5 ne bi.`,
        (none) => (none ? `Ovde nema greške u programu. Prostor je usitnjen, i popraviće se tek kad se oslobodi ${code("b")}.` : `Dok su zahtevi mali, usitnjen prostor se ne primećuje.`));
    },
  };

  // ---------- 5. dvaput vraćen ----------
  const ERR = "E0382: b je već predat, pa ne može opet da se vrati";
  const twice = {
    id: "greska", tab: "5. E0382", name: "Dvaput vraćen", file: "freed_twice", fails: "E0382", title: "Dva vlasnika istog mesta", ...pic(350),
    lead: "Isti blok se vrati dvaput. Ovde mesto nije goli broj, nego vrednost <code>Block</code> koja se pri vraćanju predaje. Zato prevodilac drugi red odbije. Slika pokazuje šta bi se inače desilo sa spiskom.",
    pro: "Dvostruko vraćanje se ne prevodi", con: "Važi samo dok se mesto ne čuva i kao običan broj",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: use of moved value: \`b\`</code>, i uz to <code>move occurs because \`b\` has type \`Block\`, which does not implement the \`Copy\` trait</code>. U prethodnim programima je mesto bilo ${code("usize")}, a on jeste ${code("Copy")}, pa bi se ista greška prevela.</p>`],
      ["Zašto šteta nastane kasnije", `<p>Drugo vraćanje samo doda još jedan red. Prostor je i dalje ceo i ništa nije palo. Tek dva sledeća zahteva dobiju isto mesto, i tek kad oba upišu, neko pročita tuđe. Između uzroka i posledice može da prođe pola programa.</p>`],
      ["Box radi isto to", `<p>${code("Box")} je vlasnik jednog bloka, i pri nestajanju ga vrati sam, tačno jednom. Uz adresu vrati i veličinu i poravnanje: ${doc("std/alloc/trait.GlobalAlloc.html#tymethod.dealloc", "dealloc")} traži isti ${code("Layout")} sa kojim je blok tražen. Test <code>the_owner_says_the_size_again</code> to vidi kod ${code("Vec")} i kod ${code("Box")}. Zato ni naš spisak ne mora da pamti dužine <b>zauzetih</b> delova.</p>`],
      ["Šta je ostalo nepokriveno", `<p>Ko od ${code("Block")}-a prepiše polje ${code("at")}, opet ima goli broj iz prvog programa. I obrnuto: ko ${code("Block")} samo zaboravi, nikad ga ne vrati. To nije greška u memoriji, nego curenje. Da bi se vraćao sam, trebalo bi mu dati ${code("Drop")}: <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
    ],
    frames({ n }) {
      const p = pool(), B = (at, o) => v("b", `mesto ${at}, dužina ${n}`, { size: 16, ...o }), over = v("b", "", { moved: true }), f = [begin(`Prostor je isti. Novo je samo to što ${code("alloc")} vraća ${code("Block")}: mesto i dužinu zajedno.`)];
      p.alloc(n, "a"); p.alloc(n, "b");
      f.push(step([run(...P(p), B(n, ON))], heap(p, span(n, n, "active")), "let b = pool.alloc(n, b'b')", `Zauzeta su dva dela po ${some(n)}. Drugi ima vlasnika ${code("b")}.`));
      p.dealloc(n, n);
      f.push(step([run(...P(p, {}, ON), over)], heap(p, {}, ON), "fn dealloc(&mut self, block: Block) {", `Prvo vraćanje. Vrednost je <b>predata</b> funkciji, pa promenljiva ${code("b")} više ne važi. U spisku je red ${code(`(${n}, ${n})`)}.`));
      f.push(step([run(...P(p), v("b", "", { moved: true, ...BAD }))], heap(p), "pool.dealloc(b); // isti blok, još jednom", `Isti ${code("b")} se vraća još jednom. Prevodilac zna da je već predat, i staje tu.`, { error: ERR }));
      p.dealloc(n, n);
      f.push(step([run(...P(p, {}, BAD), v("b", "", { moved: true, ...BAD }))], heap(p, {}, BAD), "self.free.insert(i, (block.at, block.size));", `Da se prevede: u spisku bi bila <b>dva ista reda</b>. Alokator bi verovao da ima ${some(n)} više nego što ima.`, { error: ERR }));
      p.alloc(n, "c");
      const own = (name, o) => v(name, `mesto ${n}, dužina ${n}`, { size: 16, ...o });
      f.push(step([run(...P(p), over, own("c", ON))], heap(p, span(n, n, "active")), "let c = pool.alloc(n, b'c')", `${code("c")} dobija mesto ${code(n)}, i prvi od dva reda je potrošen. Zasad sve izgleda u redu.`, { error: ERR }));
      p.alloc(n, "d");
      f.push(step([run(...P(p), over, own("c", BAD), own("d", BAD))], heap(p, span(n, n, "compare")), "let d = pool.alloc(n, b'd')", `${code("d")} dobija <b>isto mesto</b>, iz drugog reda, i upisuje preko. ${code("c")} od sada čita slova d, a niko nije napravio grešku u ovom redu.`, { error: ERR, answer: "ne prevodi se: E0382" }));
      return f;
    },
  };

  LC.start({
    title: "What the allocator does", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Mali alokator od nule: spisak slobodnih delova, isto mesto za novog vlasnika, spajanje suseda i usitnjen prostor.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "koliko bajtova se traži na kraju", size: 4 }],
      presets: [{ label: "Šest: više od jedne rupe", values: { n: "6" } }, { label: "Četiri: staje u rupu", values: { n: "4" } }, { label: "Osam: koliko i dve rupe", values: { n: "8" } }],
      parse({ n }) {
        if (!/^\s*[1-8]\s*$/.test(n)) throw new Error("Za prikaz: od 1 do 8 bajtova.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      valid: ({ n }, answer, { id }) => answer === { ponovo: "Some(2), b: d", susedi: n > 4 ? "None" : "Some(4)", spajanje: "Some(4)", usitnjeno: n > 4 ? "None" : "Some(0)", greska: "ne prevodi se: E0382" }[id],
    },
    scenes: [reused, unmerged, merged, broken, twice],
    compare: {
      tab: "Pravila", verdictTitle: "Slobodno je ono što piše u spisku",
      verdict: () => `<table><thead><tr><th>šta pođe naopako</th><th>uzrok</th><th>ko to sprečava</th></tr></thead><tbody>
        <tr><td>čita se tuđe</td><td>zapamćeno mesto posle vraćanja</td><td>pozajmice (E0505); kod brojeva mesta, generacija</td></tr>
        <tr><td>dva vlasnika istog mesta</td><td>vraćeno dvaput</td><td>vlasništvo (E0382)</td></tr>
        <tr><td>odbijen zahtev, a susedi slobodni</td><td>spisak bez spajanja</td><td>alokator</td></tr>
        <tr><td>odbijen zahtev, a ukupno ima dovoljno</td><td>zauzet deo između rupa</td><td>niko; pomaže raspored traženja</td></tr></tbody></table>
        <p>Prva dva reda u bezbednom Rustu ne mogu da se dese sa ${code("Box")}, ${code("Vec")} i ${code("String")}. Druga dva su briga alokatora i oblika programa. Brzina nije merena.</p>`,
      article: [
        ["Kada pisati svoj alokator", `<p>Skoro nikad za ceo program. Podrazumevani je opšte namene, a drugi se uključuje jednim redom, atributom ${code("#[global_allocator]")}. Svoj prostor sa brojevima mesta ima smisla za mnogo malih vrednosti iste vrste i istog trajanja.</p>`],
        ["Šta pravi alokator ima, a ovaj nema", `<ul><li><b>Poravnanje.</b> Traženje u Rustu nosi ${code("Layout")}: veličinu i broj kojim adresa mora da bude deljiva. Naša slova su po jedan bajt, pa im svako mesto odgovara.</li>
          <li><b>Promena veličine.</b> ${code("realloc")} sme da produži blok na mestu, ako je iza njega slobodno. To koristi ${code("Vec")} kad raste.</li>
          <li><b>Više niti.</b> Dve niti ne smeju istovremeno da menjaju spisak. ${code("GlobalAlloc")} zato prima ${code("&self")}, i mora sam da se pobrine za to.</li>
          <li><b>Odnos sa sistemom.</b> Oslobođen blok se vraća alokatoru. Da li će ga on odmah vratiti sistemu, njegova je odluka.</li></ul>`],
        ["Povezane stranice", `<ul><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: zašto stack nema ni spisak ni rupe.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: ko najčešće traži sve veće blokove.</li>
          <li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: jedno traženje po čvoru.</li>
          <li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: kako se do bloka dolazi bez vlasnika.</li>
          <li><a href="../../data_structures/slab_generations/index.html"><b>Slab with generations</b></a>: mesta iste veličine i ključ koji pamti stanara.</li><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: odakle alokatoru memorija, i kada ona stvarno zauzme RAM.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: struktura koja traži blok za svaki član.</li><li><a href="../bump_allocation/index.html"><b>Bump allocation</b></a>: alokator bez spiska slobodnih: sve se vraća odjednom.</li><li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: mali višak koji se vrati samo na papiru.</li><li><a href="../counting_allocator/index.html"><b>Counting allocator</b></a>: svoj alokator ispred sistemskog, koji samo broji zahteve.</li><li><a href="../zeroed_allocation/index.html"><b>Zeroed allocation</b></a>: kad alokator sam briše vraćen blok, a kad zna da ne mora.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: šta se vidi kroz staru adresu kad mesto dobije nov vlasnik, i kako se takva greška učini vidljivom.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/alloc/index.html", "std::alloc")}, ${doc("std/alloc/trait.GlobalAlloc.html", "GlobalAlloc")}, ${doc("std/alloc/struct.Layout.html", "Layout")} i ${doc("error_codes/E0382.html", "E0382")}.</p>`],
      ],
    },
  });
})();
