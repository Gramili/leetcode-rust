// Iterator (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Sve pesme redom, svaka sa svojim mestom (disk d, pesma t) i rednim brojem. */
  const flat = (disks) => disks.flatMap((disk, d) => disk.map((s, t) => ({ ...s, d, t }))).map((s, i) => ({ ...s, i }));
  const total = (disks) => flat(disks).reduce((s, x) => s + x.minutes, 0);
  const pick = ({ disks, min, n }) => flat(disks).filter((s) => s.minutes > min).slice(0, n);
  const names = (list) => (list.length ? list.map((s) => s.name).join(", ") : "ništa");
  /** Pesme koje obilazak stvarno pogleda: do n-te nađene, ili sve. */
  const looked = (input) => { const all = flat(input.disks), hits = pick(input); return hits.length === input.n ? all.slice(0, hits.at(-1).i + 1) : all; };
  /** Ručni indeksi iz src/indexes.rs: staju na prvom praznom disku. */
  const broken = ({ disks, min, n }) => {
    const steps = [], found = []; let d = 0, t = 0;
    while (found.length < n && d < disks.length) {
      const s = disks[d][t];
      if (!s) { steps.push({ d, t, gap: true, found: [...found] }); break; }
      if (s.minutes > min) found.push({ ...s, d, t });
      const at = { d, t, s, hit: s.minutes > min, found: [...found] };
      if (++t === disks[d].length) { d++; t = 0; }
      steps.push({ ...at, nd: d, nt: t });
    }
    return { steps, found };
  };

  // Album je levo: diskovi su redovi, pesme su kutije. Klijent i obilazak su desno.
  const cell = (d, t) => ({ x: 92 + t * 106, y: 48 + d * 58, w: 98, h: 44 });
  const P = { x: 548, w: 188 };
  const album = (m, disks, look = () => "idle", { numbers = false, gap = () => "ghost" } = {}) => {
    m.push(mark.text("at", 24, 30, "album", { cls: "label", size: 14 }));
    let i = 0;
    disks.forEach((disk, d) => {
      m.push(mark.text(`d${d}`, 24, cell(d, 0).y + 27, `disk ${d}`, { size: 13 }));
      if (!disk.length) m.push(mark.cell(`s${d}_0`, cell(d, 0).x, cell(d, 0).y, 98, 44, "prazan", { size: 13, state: gap(d) }));
      disk.forEach((s, t) => { const k = i++; m.push(...box(`s${d}_${t}`, cell(d, t), numbers ? `${k + 1}. ${s.name}` : s.name, { size: 13, lines: [`${s.minutes} min`], state: look(d, t, k) })); });
    });
  };
  const output = (m, found, state = "found") => {
    m.push(mark.text("ol", 24, 314, "nađeno", { cls: "label", size: 14 }));
    if (!found.length) m.push(mark.text("o0", 96, 314, "još ništa", { size: 13 }));
    found.forEach((s, i) => m.push(token(`o${i}`, 136 + i * 92, 309, s.name, { state })));
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pesme raspoređene po diskovima", height: 336,
    lead: "Album ima više diskova, a svaki disk svoje pesme. Jednom klijentu treba ukupno trajanje, drugom prvih nekoliko dužih pesama. Nijednom od njih nije važno na kom je disku koja pesma.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su diskovi sa pesmama, najmanje trajanje i broj <code>n</code>. Traži se prvih <code>n</code> pesama dužih od zadatog broja minuta, redom kojim se album sluša. Ako ih je manje, vraćaju se sve koje postoje. Uz to, drugi deo programa računa ukupno trajanje albuma.</p>
        <p>Disk može da bude i prazan: pesme su skinute, ili tek treba da stignu.</p>`],
      ["Ključno zapažanje", `
        <p>Svaki od ova dva klijenta vidi album kao <b>jedan niz</b>: prva pesma, sledeća, sledeća. Podaci nisu jedan niz, nego niz nizova. Neko mora da prevede „sledeća“ u „ovaj disk, naredno mesto, a ako ga nema, onda sledeći disk koji nije prazan“.</p>
        <p>To prevođenje je sitnica od nekoliko redova, ali u njemu je cela težina: poslednja pesma diska, prazan disk, više praznih zaredom, kraj albuma. Pitanje je koliko puta će biti napisano.</p>`],
      ["Zašto ne prepisati sve u jedan niz", `
        <p>To bi radilo, i ponekad je dobro. Ali drugi klijent staje čim nađe dovoljno. Za album od deset pesama svejedno je; za spisak koji se čita iz fajla ili sa mreže, prepisivanje svega znači čekanje na podatke koje niko neće pogledati.</p>`],
    ],
    frames(input) {
      const { disks, min, n } = input, all = flat(disks), f = [], hits = pick(input), seen = looked(input), gaps = disks.filter((d) => !d.length).length;
      f.push({ at: -1, say: `Album ima diskova: ${disks.length}, a pesama: ${all.length}.${gaps ? ` Praznih diskova: ${gaps}, i to je dozvoljeno.` : ""}` });
      f.push({ at: -1, num: true, say: `Za slušaoca je to jedan niz. Brojevi pokazuju redosled, koji ${disks.length > 1 ? "prelazi sa diska na disk i prazne ne primećuje" : "ovde prati jedini disk"}.` });
      seen.forEach((s, i) => { const ok = s.minutes > min; f.push({ at: i, num: true, say: `${code(s.name)} traje ${s.minutes} min, ${ok ? `duže od ${min}: ide u rezultat.` : `nije duže od ${min}.`}${i === seen.length - 1 ? (hits.length === n ? ` Nađeno je traženih ${n}, pa se dalje ne gleda.` : " To je bila poslednja pesma.") : ""}` }); });
      f.push({ at: seen.length - 1, num: true, sum: true, say: `Drugi klijent istim redom sabira trajanja: ${code(total(disks))} min. Njemu trebaju <b>sve</b> pesme, a ne samo prvih nekoliko.` });
      f.push({ at: seen.length - 1, num: true, sum: true, more: true, answer: names(hits), say: `Sutra stižu i drugi zahtevi. Svima treba isto, „daj sledeću pesmu“, i svako bi morao da zna za diskove. Tražimo da se to znanje napiše jednom.` });
      return f;
    },
    draw(f, input) {
      const m = [], all = flat(input.disks), hits = pick(input).filter((s) => s.i <= f.at);
      album(m, input.disks, (d, t, k) => (k > f.at ? "idle" : hits.some((h) => h.i === k) ? "found" : k === f.at && !f.sum ? "active" : "seen"), { numbers: f.num });
      m.push(mark.text("ct", P.x, 30, "ko traži pesme", { cls: "label", size: 14 }));
      m.push(...box("c1", { ...P, y: 48, h: 44 }, "prvih nekoliko", { size: 13, lines: [`n = ${input.n}, duže od ${input.min}`], state: f.at >= 0 && !f.sum ? "active" : "idle" }));
      m.push(...box("c2", { ...P, y: 106, h: 44 }, "ukupno trajanje", { size: 13, lines: [f.sum ? `${total(input.disks)} min` : "sve pesme"], state: f.sum ? (f.more ? "idle" : "active") : "idle" }));
      if (f.more) ["najduža pesma", "pesme unazad"].forEach((t, i) => m.push(mark.cell(`c${i + 3}`, P.x, 164 + i * 58, P.w, 44, t, { size: 13, state: "compare" })));
      output(m, hits);
      return m;
    },
  };

  // ---------- 1. ručni indeksi ----------
  const indexes = {
    id: "indeksi", tab: "1. Bez obrasca", name: "Indeksi kod klijenta", file: "indexes", title: "Svaki klijent sam obilazi diskove", height: 336,
    time: "O(p + d)", space: "O(1)",
    lead: "Zbir se lepo piše sa dve ugnežđene petlje. Drugi klijent mora da stane na pola puta, pa umesto petlji vodi dva indeksa. Isti obilazak je sada napisan dvaput, i druga verzija ima rupu.",
    pro: "Nema novog tipa; za jednog klijenta koji prolazi kroz sve je najčitljivije", con: "Svaki klijent zna kako su pesme složene i ponavlja iste granične slučajeve",
    article: [
      ["Zašto se ovako počinje", `
        <p>Dve petlje u <code>total</code> su tačne i niko im ništa ne bi zamerio. <code>pick</code> dobija isti zadatak sa jednim dodatkom, „stani kad ih ima dovoljno“, i tu petlje postaju nezgodne: trebalo bi izaći iz obe. Zato se prelazi na indekse.</p>`],
      ["Gde tačno pukne", `
        <p>Indeks se posle svake pesme pomera, a kad se disk potroši prelazi na sledeći, na mesto 0. U tom trenutku se <b>podrazumeva</b> da na mestu 0 nešto postoji. Na praznom disku ne postoji, <code>get</code> vrati <code>None</code>, i grana „nema pesme, znači kraj“ prekine obilazak. Sve iza praznog diska postaje nevidljivo.</p>
        <p>Program ne pada i ne javlja ništa. Kraći spisak izgleda kao da dužih pesama nema.</p>`],
      ["Zašto zbir to ne otkrije", `
        <p>Trajanje računa drugi kod, sa petljama, i on prazan disk preskoči bez razmišljanja. Isti album tako daje tačan zbir i nepotpun izbor. Kad se isto znanje piše dvaput, može da bude pogrešno samo na jednom mestu.</p>`],
      ["Šta bi bila popravka", `
        <p>Umesto <code>break</code> treba preći na sledeći disk i pokušati ponovo. To je jedan red, ali u <b>ovom</b> klijentu. Sledeći koji bude pisao svoj obilazak počinje ponovo od praznog ekrana.</p>`],
      ["Složenost", `<p>Za p pesama i d diskova najviše p + d koraka, bez dodatne memorije osim rezultata.</p>`],
    ],
    frames(input) {
      const { steps, found } = broken(input), want = pick(input), f = [{ k: -1, who: 0, hl: ["sum += song.minutes;"], say: `Prvi klijent prolazi kroz sve sa dve petlje: ${code(total(input.disks))} min. Prazan disk petlji ne smeta, jer se unutrašnja ne izvrši nijednom.` },
        { k: -1, who: 1, hl: ["let (mut disk, mut track) = (0, 0);"], say: `Drugi klijent mora da stane ranije, pa vodi dva indeksa. Znanje o diskovima se piše ispočetka.` }];
      steps.forEach((s, k) => f.push({ k, who: 1, hl: [s.gap ? "break;" : s.hit ? "found.push(song.name);" : "if song.minutes > min {"], say: s.gap ? `Na disku ${s.d} nema pesme ${s.t}. Kod to čita kao kraj albuma i <b>prekida obilazak</b>${s.d < input.disks.length - 1 ? ", iako posle ovog ima još diskova" : ""}.`
        : `${code(s.s.name)}, ${s.s.minutes} min: ${s.hit ? "ide u rezultat" : "nije dovoljno duga"}. Indeksi prelaze na ${code(`(${s.nd}, ${s.nt})`)}${s.nd > s.d ? ", jer je disk potrošen" : ""}.` }));
      const ok = names(found) === names(want);
      f.push({ k: steps.length, who: 1, end: true, answer: names(found), hl: ["pub fn pick("], say: ok ? `Nađeno je ${code(names(found))}, i to je ovog puta tačno${steps.at(-1)?.gap ? ", jer iza praznog diska nije bilo onoga što se traži" : ", jer obilazak nije naišao na prazan disk"}. Probaj primer „Prazan disk u sredini“.`
        : `Nađeno je ${code(names(found))}, a treba ${code(names(want))}. Zbir je tačan, izbor nije, a oba klijenta rade nad istim albumom.` });
      return f;
    },
    draw(f, input) {
      const { steps } = broken(input), m = [], s = f.end ? null : steps[f.k], seen = steps.slice(0, f.end ? steps.length : f.k + 1).filter((x) => x.s), found = f.k < 0 ? [] : (steps[Math.min(f.k, steps.length - 1)]?.found ?? []), want = pick(input), lost = f.end ? want.filter((w) => !found.some((x) => x.name === w.name && x.d === w.d && x.t === w.t)) : [];
      const is = (list, d, t) => list.some((x) => x.d === d && x.t === t);
      album(m, input.disks, (d, t) => f.who === 0 ? "seen" : is(lost, d, t) ? "compare" : is(found, d, t) ? "found" : s && s.d === d && s.t === t ? "active" : is(seen, d, t) ? "seen" : "idle", { gap: (d) => (steps.at(-1)?.gap && steps.at(-1).d === d && (f.end || s?.gap) ? "compare" : "ghost") });
      m.push(mark.text("ct", P.x, 30, "klijenti", { cls: "label", size: 14 }));
      m.push(...box("c1", { ...P, y: 48, h: 60 }, "total", { lines: ["dve petlje", `${total(input.disks)} min`], state: f.who === 0 ? "active" : "idle" }));
      const at = f.k < 0 ? "(0, 0)" : s?.gap ? `(${s.d}, ${s.t})` : s ? `(${s.nd}, ${s.nt})` : "gotovo";
      m.push(...box("c2", { ...P, y: 130, h: 60 }, "pick", { lines: ["dva indeksa", at], state: f.who === 0 ? "idle" : s?.gap || lost.length ? "compare" : f.end ? "idle" : "active" }));
      output(m, found);
      if (lost.length) m.push(mark.text("want", P.x, 314, `izgubljeno: ${lost.length}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. sopstveni iterator ----------
  /** Koraci metode next(): pesma, ili prelazak na sledeći disk unutar istog poziva. */
  const walk = (input) => {
    const { disks } = input, seen = looked(input), out = []; let d = 0;
    for (const s of seen) { while (d < s.d) { out.push({ hop: true, d, from: disks[d].length }); d++; } out.push({ s, d: s.d, t: s.t }); }
    if (pick(input).length < input.n) { while (d < disks.length) { out.push({ hop: true, d, from: disks[d].length }); d++; } out.push({ none: true, d }); }
    return out;
  };
  const own = {
    id: "iterator", tab: "2. Iterator", name: "Sopstveni iterator", file: "iterator", title: "Obilazak je objekat sa jednom metodom", height: 336,
    time: "O(p + d)", space: "O(1)",
    lead: "Oba indeksa se sele u tip <code>Songs</code>. Klijent zna samo za <code>next()</code>: daj sledeću pesmu, ili reci da je kraj. Kako se prelazi sa diska na disk piše na jednom mestu, pa je i prazan disk rešen jednom.",
    pro: "Radi za svaku strukturu, i kad nema gotovih delova od kojih bi se složio; polja albuma ostaju privatna", con: "Za „niz nizova“ ponovo piše ono što u biblioteci već postoji; indekse i dalje treba pogoditi, makar samo jednom",
    article: [
      ["Ideja", `
        <p>Posao je podeljen na troje. <code>Album</code> drži pesme i ne zna ko ih čita. <code>Songs</code> pamti <b>jedan obilazak</b>: disk i mesto na njemu. Klijent drži <code>Songs</code> i pita za sledeću.</p>
        <p>Mesto obilaska nije u albumu, i to nije slučajno. Da je tamo, dva klijenta ne bi mogla da prolaze kroz isti album u isto vreme, jer bi jedan drugom pomerali mesto.</p>`],
      ["Zašto je next tačan", `
        <p>Pri svakom pozivu važi: sve pesme pre mesta <code>(disk, track)</code> su već vraćene, a nijedna od njega nadalje nije. Ako na tom mestu pesma postoji, ona je sledeća, i mesto se pomera za jedan. Ako ne postoji, nijedna pesma tog diska nije ostala, pa prelazak na sledeći disk ništa ne preskače.</p>
        <p>Petlja <code>while let</code> to ponavlja dok ne nađe pesmu ili ne potroši diskove. Potrošen disk i prazan disk su isti slučaj. Zato poseban uslov za praznine i ne postoji, i nema šta da se zaboravi.</p>`],
      ["Zamke", `
        <ul><li><b><code>if</code> umesto petlje.</b> Radi za jedan prazan disk, a pada na dva zaredom.</li>
        <li><b>Izmena tokom obilaska.</b> U mnogim jezicima dodavanje pesme usred petlje ili pukne pri izvršavanju, ili preskoči element. Ovde <code>Songs&lt;'a&gt;</code> drži pozajmljene diskove, pa izmenu albuma dok obilazak traje prevodilac odbija (greška E0502).</li>
        <li><b>Obilazak se troši.</b> Posle prolaska do kraja isti <code>Songs</code> više ništa ne daje. Za nov prolaz treba nov <code>album.iter()</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Uloga <i>Iterator</i> iz knjige je trait u standardnoj biblioteci. Knjiga ima četiri metode: prva, sledeća, da li je kraj, trenutna. Rust ih spaja u jednu, <code>next() -&gt; Option&lt;Item&gt;</code>, pa ne može da se uzme trenutna pesma a da se prethodno ne proveri kraj.</p>
        <p>Za tu jednu metodu dobija se <code>for</code> petlja i sve gotove metode traita: <code>map</code>, <code>filter</code>, <code>max</code>, <code>count</code>. Test <code>own_iterator_gets_adapters</code> to koristi nad <code>Songs</code>, koji nijednu od njih nije napisao.</p>
        <p>Vraćena pesma ima trajanje <code>'a</code>, a ne trajanje poziva <code>next</code>. Zato klijent sme da sačuva pesmu i da nastavi dalje.</p>`],
      ["Složenost", `<p>Ceo obilazak ima p + d koraka. Jedan poziv <code>next</code> ume da bude duži, kad naiđe na mnogo praznih diskova, ali svaki disk se preskoči samo jednom. Dodatna memorija su dva broja i jedna referenca.</p>`],
    ],
    frames(input) {
      const steps = walk(input), want = pick(input), f = [{ k: -1, hl: ["pub fn iter(&self) -> Songs<'_> {"], say: `${code("album.iter()")} pravi nov obilazak, postavljen ispred prve pesme. Nijedna pesma još nije pogledana.` }];
      let told = false;
      steps.forEach((s, k) => {
        if (s.hop) f.push({ k, hl: ["self.disk += 1;"], say: s.from ? `${told ? "" : `Klijent opet zove ${code("next()")}. `}Disk ${s.d} je potrošen, pa ${code("Songs")} <b>unutar istog poziva</b> prelazi na sledeći.` : `Disk ${s.d} je prazan. Za petlju je to isto što i potrošen disk: ide dalje, a klijent o tome ne zna ništa.` });
        else if (s.none) f.push({ k, hl: ["while let Some(disk) = self.disks.get(self.disk) {"], say: `Diskova više nema, ${code("next()")} vraća ${code("None")}. Klijent staje, sa manje od traženih ${input.n}.` });
        else f.push({ k, hl: [s.s.minutes > input.min ? "found.push(song.name);" : "return Some(song);"], say: `${code("next()")} vraća ${code(s.s.name)}. ${s.s.minutes > input.min ? `${s.s.minutes} min je dovoljno, klijent je zadržava.` : `${s.s.minutes} min nije duže od ${input.min}, pa klijent traži dalje.`}` });
        told = !!s.hop;
      });
      const n = looked(input).length, all = flat(input.disks).length;
      f.push({ k: steps.length, done: true, hl: ["pub fn pick(album: &Album, min: u32, n: usize) -> Vec<&str> {"], say: `Rezultat je ${code(names(want))}. Pogledano je pesama: ${n} od ${all}.${n < all ? " Ostale nisu ni dotaknute, jer ih niko nije tražio." : ""}` });
      f.push({ k: steps.length, done: true, sum: true, answer: names(want), hl: ["for song in album.iter() {"], say: `Drugi klijent dobija svoj, nov obilazak i sabira ${code(total(input.disks))} min. Ni on ne pominje diskove.` });
      return f;
    },
    draw(f, input) {
      const steps = walk(input), m = [], s = steps[f.k], past = steps.slice(0, f.k + 1).filter((x) => x.s), hits = past.filter((x) => x.s.minutes > input.min).map((x) => x.s);
      m.push(mark.cell("frame", 14, 38, 504, input.disks.length * 58 + 12, "", { state: "idle" }));
      album(m, input.disks, (d, t) => f.sum ? "seen" : s?.s && s.d === d && s.t === t ? (s.s.minutes > input.min ? "found" : "active") : hits.some((h) => h.d === d && h.t === t) ? "found" : past.some((x) => x.d === d && x.t === t) ? "seen" : "idle", { gap: (d) => (s?.hop && s.d === d ? "active" : "ghost") });
      const c = { ...P, y: 48, h: 52 }, it = { ...P, y: 160, h: 62 }, prev = past.at(-1);
      const at = f.sum ? "disk 0, track 0" : f.k < 0 ? "disk 0, track 0" : s?.hop ? `disk ${s.d + 1}, track 0` : s?.none ? `disk ${s.d}, kraj` : prev ? `disk ${prev.d}, track ${prev.t + 1}` : `disk 0, track 0`;
      m.push(mark.text("ct", P.x, 30, "klijent", { cls: "label", size: 14 }), ...box("cl", c, f.sum ? "total" : "pick", { lines: [f.sum ? `${total(input.disks)} min` : f.done ? "ima šta mu treba" : "next()"], state: f.sum ? "found" : f.k < 0 || f.done ? "idle" : "active" }));
      m.push(...box("it", it, f.sum ? "Songs (nov)" : "Songs", { lines: ["mesto obilaska", at], state: f.k < 0 || s?.hop || f.sum ? "active" : f.done ? "seen" : "idle" }));
      m.push(...wire("ask", c, it, { shift: 60, state: s?.hop || f.sum ? "active" : "idle" }), ...wire("ans", it, c, { shift: 60, state: s?.s || s?.none ? "active" : "idle" }));
      m.push(mark.text("pass", P.x + P.w / 2, 134, s?.s ? s.s.name : s?.none ? "None" : "", { anchor: "middle", size: 13, cls: "strong" }));
      output(m, f.done ? pick(input) : hits);
      return m;
    },
  };

  // ---------- 3. gotovi adapteri ----------
  const CH = ["collect", "take", "filter", "flatten"];
  const adapters = {
    id: "adapteri", tab: "3. Gotovi adapteri", name: "Gotovi adapteri", file: "adapters", title: "flatten, filter i take umesto sopstvenog tipa", height: 336,
    time: "O(p + d)", space: "O(1)", best: true,
    lead: "Niz nizova je toliko čest da obilazak za njega već postoji: <code>flatten</code>. Zahtev klijenta postaje lanac u kome svaki deo traži od prethodnog tačno onoliko koliko mu treba.",
    pro: "Nema indeksa, pa ni greške u indeksima; svaki uslov je jedan red, i ništa se ne računa unapred", con: "Pokriva samo obilaske koji se mogu složiti od gotovih delova; tip rezultata je teško napisati po imenu",
    article: [
      ["Ideja", `
        <p>Adapter je iterator koji drži drugi iterator. <code>flatten</code> drži obilazak diskova i daje pesme, <code>filter</code> drži <code>flatten</code> i propušta samo neke, <code>take</code> broji i posle <code>n</code> staje. Svaki od njih ima samo <code>next()</code>, isto kao <code>Songs</code> iz drugog rešenja.</p>`],
      ["Ko koga pokreće", `
        <p>Lanac se čita odozgo nadole, ali se pokreće <b>od kraja</b>. <code>collect</code> traži jednu pesmu od <code>take</code>, ovaj od <code>filter</code>, a <code>filter</code> zove <code>flatten</code> onoliko puta koliko treba da nađe jednu koja prolazi. Kad <code>take</code> izbroji do <code>n</code>, više nikog ne pita, i pesme iza toga ostaju netaknute.</p>
        <p>Zato se ne pravi nikakav međuspisak. Test <code>lazy</code> broji poglede: pre pokretanja 0, a za početni primer tačno 3 od 5 pesama.</p>`],
      ["Zamke", `
        <ul><li><b>Bez potrošača se ne dešava ništa.</b> <code>songs(d).map(|s| ispiši(s))</code> ne ispiše nijednu pesmu. Prevodilac na to upozorava, jer su adapteri označeni sa <code>#[must_use]</code>.</li>
        <li><b>Redosled delova.</b> <code>take(2)</code> ispred <code>filter</code> znači „od prve dve pesme, one koje su duže“, a to je drugo pitanje.</li>
        <li><b><code>impl Iterator</code> sakriva osobine.</b> <code>flatten</code> ovde ume i unazad (<code>rev</code>), ali kroz potpis funkcije <code>songs</code> to se ne vidi. Ako klijentima treba, u potpisu mora da piše <code>impl DoubleEndedIterator</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Tip koji vraća <code>songs</code> je <code>Flatten&lt;slice::Iter&lt;'_, Vec&lt;Song&gt;&gt;&gt;</code>. Svaki sledeći adapter dodaje još jedan sloj, a <code>filter</code> i zatvorenje kome se ime ne može napisati. Zato u potpisu stoji <code>impl Iterator</code>. Svi slojevi su poznati pri prevođenju, pa nema alokacije ni poziva preko <code>dyn</code>.</p>
        <p><code>&amp;Vec&lt;Song&gt;</code> ume da se pretvori u iterator, i jedino to <code>flatten</code> traži. Isti red bi radio i za diskove u mapi ili listi.</p>`],
      ["Složenost", `<p>Isti broj koraka kao kod sopstvenog iteratora. Memorija je rezultat i nekoliko brojeva unutar adaptera.</p>`],
    ],
    frames(input) {
      const { disks, min, n } = input, seen = looked(input), want = pick(input), all = flat(disks), f = [];
      f.push({ k: -2, hl: ["disks.iter().flatten()"], say: `${code("flatten")} je gotov obilazak niza nizova. Za sada je samo opisan: pogledano pesama je ${code(0)}.` });
      f.push({ k: -1, hl: [".collect()"], say: `${code("collect")} je taj koji pokreće: traži pesmu od ${code("take")}, i zahtev redom stiže do ${code("flatten")}. Korak ${code("map")}, koji samo uzima ime, na slici je izostavljen.` });
      let d = 0;
      seen.forEach((s, k) => {
        const gaps = disks.slice(d, s.d).some((x) => !x.length) || (k === 0 && s.d > 0); d = s.d;
        const ok = s.minutes > min;
        f.push({ k, hl: [ok ? ".map(|song| song.name)" : ".filter(|song| song.minutes > min)"], say: `${code("flatten")} daje ${code(s.name)}${gaps ? ", a prazan disk je sam preskočio" : ""}. ${ok ? `Duža je od ${min} min, pa prolazi do kraja lanca.` : `${code("filter")} je ne propušta i odmah traži sledeću.`}` });
      });
      f.push({ k: seen.length, hl: [want.length === n ? ".take(n)" : "pub fn songs(disks: &[Vec<Song>]) -> impl Iterator<Item = &Song> {"], say: want.length === n ? `${code("take")} je izbrojao do ${n} i završava. Pogledano: ${seen.length} od ${all.length}.${seen.length < all.length ? " Ostatak albuma niko nije tražio." : ""}` : `${code("flatten")} nema više pesama i vraća ${code("None")}, pa se ceo lanac završava sa manje od ${n}.` });
      f.push({ k: seen.length, sum: true, answer: names(want), hl: ["songs(disks).map(|song| song.minutes).sum()"], say: `Drugi klijent na isti ${code("flatten")} nastavlja drugi lanac i dobija ${code(total(disks))} min. Novi zahtev je nov red, a ne nov obilazak.` });
      return f;
    },
    draw(f, input) {
      const m = [], seen = looked(input), s = seen[f.k], ok = s && s.minutes > input.min, hits = pick(input).filter((h) => h.i <= f.k), end = f.k === seen.length;
      album(m, input.disks, (d, t, i) => f.sum ? "seen" : i === f.k && s ? (ok ? "found" : "active") : hits.some((h) => h.i === i) ? "found" : i < f.k ? "seen" : "idle");
      const chain = f.sum ? ["sum", "map", "flatten"] : CH, note = { take: `najviše ${input.n}`, filter: `duže od ${input.min}`, flatten: "svi diskovi", collect: "pokreće", sum: `${total(input.disks)} min`, map: "samo minuti" };
      m.push(mark.text("ct", P.x, 30, f.sum ? "lanac za zbir" : "lanac, od kraja", { cls: "label", size: 14 }));
      const b = chain.map((_, i) => ({ ...P, y: 44 + i * 66, h: 42 }));
      chain.forEach((c, i) => {
        const full = end && !f.sum && pick(input).length === input.n;
        const state = f.sum ? (i ? "seen" : "found") : f.k === -2 ? "ghost" : f.k === -1 ? "active" : s ? (ok ? "found" : c === "flatten" ? "active" : c === "filter" ? "compare" : "idle") : full ? (c === "take" ? "active" : "idle") : "seen";
        m.push(...box(`b${i}`, b[i], c, { size: 13, lines: [note[c]], state }));
        // Zahtev ide nadole, ka izvoru, a pesma se vraća naviše.
        if (i) m.push(...(f.k === -1 ? wire(`w${i}`, b[i - 1], b[i], { state: "active" }) : wire(`w${i}`, b[i], b[i - 1], { state: s && (ok || i === 3) ? "active" : f.sum ? "active" : f.k === -2 ? "ghost" : "idle" })));
      });
      output(m, hits);
      m.push(mark.text("seen", 350, 314, f.sum ? "" : `pogledano: ${Math.max(0, Math.min(f.k + 1, seen.length))}`, { size: 13, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: gotovi adapteri",
    verdict: () => `<p>Indeksi kod klijenta otpadaju: prazan disk prekine obilazak, i sve iza njega nestane bez greške. Sopstveni iterator i adapteri su oba tačni i gledaju isti broj pesama. Pošto je album običan niz nizova, <code>flatten</code> već radi ono što bi sopstveni tip radio, pa nema šta da se piše.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad obilazak ne može da se složi od gotovih delova, na primer stablo, spisak u delovima sa mreže, ili „nasumice bez ponavljanja“. Tada se piše sopstveni tip sa <code>next()</code>, a klijenti i dalje koriste adaptere.</li>
      <li><b>Običan <code>for</code> je u redu.</b> Za zbir su dve petlje iz prvog rešenja jednako tačne. Obrazac se isplati kod drugog klijenta.</li>
      <li><b>Brzina nije merena.</b> Broj pogledanih pesama je prebrojan testom, a vreme nije.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>indeksi kod klijenta</th><th>sopstveni iterator</th><th>adapteri</th></tr></thead><tbody>
        <tr><td>najduža pesma na albumu</td><td>još jedan obilazak, sa istim zamkama</td><td><code>album.iter().max_by_key(…)</code></td><td><code>songs(disks).max_by_key(…)</code></td></tr>
        <tr><td>pesme unazad</td><td>nova aritmetika, od poslednjeg diska</td><td>još i <code>DoubleEndedIterator</code>, sa dva mesta</td><td><code>.rev()</code>, uz izmenu potpisa</td></tr>
        <tr><td>diskovi postaju jedan niz sa oznakama</td><td>izmena u svakom klijentu</td><td>izmena u <code>Album</code> i <code>Songs</code></td><td>izmena u <code>songs</code> i u parametru klijenata</td></tr>
        <tr><td>preskoči prvih 10, pa uzmi 10</td><td>brojač u petlji</td><td><code>.skip(10).take(10)</code></td><td><code>.skip(10).take(10)</code></td></tr>
        <tr><td>pesme stižu sa mreže, deo po deo</td><td>ne može bez učitavanja svega</td><td>može, <code>next</code> učita deo kad zatreba</td><td>samo ako neko već daje iterator delova</td></tr>
        <tr><td>dva obilaska u isto vreme</td><td>dva para indeksa</td><td>dva <code>Songs</code></td><td>dva lanca</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p>U Rustu je ovaj obrazac deo jezika: <code>for x in kolekcija</code> se prevodi u poziv <code>into_iter()</code> i petlju koja zove <code>next()</code> do <code>None</code>. Zbirke obično nude tri obilaska: <code>iter()</code> daje <code>&amp;T</code>, <code>iter_mut()</code> daje <code>&amp;mut T</code>, a <code>into_iter()</code> na samoj zbirci predaje vlasništvo.</p>
        <p>Isti trait imaju i stvari koje nisu zbirke. <code>BufRead::lines</code> čita red po red iz fajla, <code>str::split</code> seče tekst, a <code>1..</code> nema kraja i radi samo zato što se ništa ne računa unapred.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Funkcija koja prima posao,</b> <code>album.for_each(|song| …)</code>. Obilazak tada vodi zbirka, a klijent samo daje šta da se uradi. Kratko je, ali ne ume lako da stane na pola i ne spaja dva obilaska.</li>
        <li><b>Prepisivanje u jedan <code>Vec</code>,</b> <code>disks.concat()</code>. U redu je kad isti spisak treba mnogo puta; ovde bi prepisao i pesme koje niko ne gleda, i tražio bi da <code>Song</code> bude <code>Clone</code>.</li>
        <li><b><code>std::iter::from_fn</code></b> i <b><code>successors</code></b>. Sopstveni iterator bez imena, dobar kad je stanje jedan ili dva broja.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 28, w: 140, h: 56 }, trait: { x: 400, y: 28, w: 190, h: 56 }, agg: { x: 120, y: 180, w: 150, h: 60 }, con: { x: 400, y: 180, w: 190, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Iterator", height: 268,
    frames: () => [
      { on: ["client", "trait"], w: "a", say: "<b>Klijent</b> obilazak koristi samo kroz <code>next()</code>. Kad bi <code>pick</code> umesto albuma primao <code>impl Iterator</code>, ista funkcija bi radila i za pesme koje stižu iz fajla." },
      { on: ["agg", "con"], w: "b", say: "<b>Aggregate</b>, ovde <code>Album</code>, ume da napravi obilazak. To je jedino što o obilasku zna." },
      { on: ["con", "trait"], w: "c", say: "<b>ConcreteIterator</b>, <code>Songs</code>, implementira trait i čuva mesto do kog se stiglo." },
      { on: ["con", "agg"], w: "d", say: "Da bi čitao pesme, on drži <b>pozajmicu</b> albuma. Zbog nje prevodilac ne dozvoljava izmenu albuma dok obilazak traje." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d = "idle") => ({ state: f.w === k ? "active" : d });
      return [
        ...box("client", S.client, "pick, total", { lines: ["klijent"], state: st("client") }), ...box("trait", S.trait, "trait Iterator", { lines: ["next()"], state: st("trait") }),
        ...box("agg", S.agg, "Album", { lines: ["disks"], state: st("agg") }), ...box("con", S.con, "Songs<'a>", { lines: ["disk, track"], state: st("con") }),
        ...wire("a", S.client, S.trait, w("a")), ...wire("b", S.agg, S.con, { shift: -14, ...w("b") }), ...wire("d", S.con, S.agg, { shift: -14, ...w("d") }), ...wire("c", S.con, S.trait, w("c", "ghost")),
        mark.text("bn", 335, 188, "iter() pravi", { anchor: "middle", size: 12 }), mark.text("dn", 335, 244, "čita &'a", { anchor: "middle", size: 12 }),
      ];
    },
  };
  // Dva obilaska nad istim nizom, i zašto izmena mora da sačeka.
  const ROW = ["zora", "reka", "most", "kiša", "ulica"], sx = (i) => 60 + i * 130;
  const cursors = {
    label: "Dva obilaska nad istim albumom", height: 236,
    frames: () => [
      { a: 0, say: "Prvi obilazak, A, stoji ispred prve pesme. Album o njemu ne zna ništa." },
      { a: 2, say: "A je uzeo dve pesme. Mesto je zapisano u njemu, a ne u albumu." },
      { a: 2, b: 0, say: "Drugi klijent pravi svoj obilazak, B. On počinje od početka, i <b>A se zbog toga ne pomera</b>." },
      { a: 3, b: 1, say: "Svaki napreduje svojim tempom. Da album čuva jedno zajedničko mesto, B bi pokvario A." },
      { a: 3, b: 1, push: true, say: "Dodavanje pesme sada ne može: <code>push</code> traži ceo album za sebe, a A i B ga još čitaju. Program se ne prevodi, greška je E0502." },
      { push: true, ok: true, say: "Kad se oba obilaska završe, pozajmice prestaju i <code>push</code> prolazi. U jezicima bez ove provere ista izmena usred petlje može da preskoči element ili da obori program." },
    ],
    draw(f) {
      const m = [], list = f.ok ? [...ROW, "nova"] : ROW, w = 104;
      const x = (i) => (f.ok ? 30 + i * 120 : sx(i));
      list.forEach((t, i) => m.push(mark.cell(`s${i}`, x(i), 92, w, 44, t, { size: 14, state: i === 5 ? "found" : i === f.a || i === f.b ? "active" : "idle" })));
      const cur = (k, i, y, dir) => { const cx = x(i) + w / 2; m.push(token(`c${k}`, cx, y, `${k}: next()`, { state: "active" }), mark.link(`l${k}`, cx, y + dir * 15, cx, dir > 0 ? 89 : 139, { arrow: true, state: "active" })); };
      if (f.a != null) cur("A", f.a, 44, 1);
      if (f.b != null) cur("B", f.b, 184, -1);
      if (f.push) m.push(mark.cell("push", 560, 170, 176, 34, f.ok ? "push: prolazi" : "push: E0502", { size: 14, state: f.ok ? "found" : "compare" }));
      return m;
    },
  };

  LC.start({
    title: "Iterator", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Obilazak je zaseban objekat koji daje sledeći element, pa klijent ne zna kako su podaci složeni.",
    input: {
      fields: [{ id: "disks", label: "diskovi", size: 46 }, { id: "min", label: "duže od (min)", size: 3 }, { id: "n", label: "n", size: 2 }],
      presets: [
        { label: "Prazan disk u sredini", values: { disks: "zora 3, reka 5 / / most 4, kiša 2, ulica 6", min: "3", n: "2" } },
        { label: "Dva prazna zaredom", values: { disks: "zora 3 / / / most 7, kiša 2", min: "1", n: "3" } },
        { label: "Prvi disk prazan", values: { disks: "/ zora 4, reka 5", min: "3", n: "1" } },
        { label: "Bez praznih", values: { disks: "zora 3, reka 5 / most 4, kiša 2", min: "3", n: "2" } },
        { label: "Nema dovoljno dugih", values: { disks: "zora 3, reka 2 / most 1", min: "5", n: "2" } },
      ],
      parse({ disks, min, n }) {
        const list = disks.split("/").map((d) => d.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^([a-zčćšđž]{1,6}) (\d{1,2})$/.exec(s.replace(/\s+/g, " "));
          if (!m) throw new Error(`„${s}“: piši ime (do 6 malih slova) i minute, na primer reka 5.`);
          return { name: m[1], minutes: Number(m[2]) };
        }));
        if (list.length > 4 || list.some((d) => d.length > 4)) throw new Error("Za prikaz najviše četiri diska, sa po najviše četiri pesme.");
        const count = list.flat().length;
        if (!count || count > 10) throw new Error("Album ima od jedne do deset pesama.");
        if (!/^\d{1,2}$/.test(min.trim())) throw new Error("Najmanje trajanje je ceo broj od 0 do 99.");
        if (!/^[1-3]$/.test(n.trim())) throw new Error("n je od 1 do 3.");
        return { disks: list, min: Number(min), n: Number(n) };
      },
      random(rnd) {
        const pool = ["zora", "reka", "most", "kiša", "ulica", "vetar", "sunce", "zima", "more", "grad"], int = (k) => Math.floor(rnd() * k);
        const disks = Array.from({ length: 1 + int(4) }, () => Array.from({ length: int(4) }, () => 0));
        if (!disks.flat().length) disks[disks.length - 1].push(0);
        let i = 0;
        const out = disks.map((d) => d.filter(() => i < 10).map(() => (i < 10 ? { name: pool[i++], minutes: 1 + int(8) } : null)).filter(Boolean));
        return { disks: out, min: int(7), n: 1 + int(3) };
      },
      // Ručni indeksi se proveravaju po svom pravilu: album im se završava na prvom praznom disku do kog stignu.
      valid({ disks, min, n }, answer, scene) {
        const out = [];
        for (const disk of disks) { if (!disk.length && scene.id === "indeksi") break; for (const s of disk) if (s.minutes > min && out.length < n) out.push(s.name); }
        return answer === (out.join(", ") || "ništa");
      },
    },
    scenes: [task, indexes, own, adapters],
    compare,
    deep: {
      title: "Iterator, dublje",
      figures: { "Struktura": structure, "Rešenje": cursors },
      article: [
        ["Problem", `
          <p>Podaci su složeni onako kako je zgodno za čuvanje: po diskovima, u stablu, u delovima koji stižu sa mreže. Oni koji ih koriste gotovo uvek žele isto, element po element, nekim redom.</p>
          <p>Ako svako sam vodi obilazak, svako mora da zna raspored i sve njegove ivice: prazan deo, poslednji element, kraj. Te ivice su mesto na kome se greši, a svaki prepis je nova prilika.</p>`],
        ["Rešenje", `
          <p>Izdvoj obilazak u poseban objekat. On zna raspored i pamti dokle se stiglo, a prema spolja nudi jednu radnju: daj sledeći, ili reci da je kraj. Zbirka samo pravi takve objekte.</p>
          <p>Pošto je mesto u obilasku, a ne u zbirci, obilazaka može da bude više odjednom. Slika pokazuje dva, i šta se dešava kad neko pokuša da izmeni zbirku dok oni traju.</p>`],
        ["Analogija", `
          <p>Obeleživač u knjizi iz biblioteke. Knjiga ne pamti dokle je ko stigao; to pamti obeleživač, i svaki čitalac ima svoj. Čitaocu je dovoljno „sledeća strana“, i kad poglavlje počinje na novom listu posle prazne strane, ne mora da zna zašto.</p>`],
        ["Struktura", `
          <ul><li><b>Iterator</b>: trait <code>Iterator</code> iz standardne biblioteke.</li>
          <li><b>ConcreteIterator</b>: <code>Songs</code>, pozajmljeni diskovi i dva broja.</li>
          <li><b>Aggregate</b>: u knjizi je to interfejs sa metodom koja pravi iterator. U Rustu mu odgovara <code>IntoIterator</code>; ovde je dovoljna obična metoda <code>iter</code>.</li>
          <li><b>ConcreteAggregate</b>: <code>Album</code>.</li></ul>
          <p>U trećem rešenju ulogu <i>ConcreteIterator</i> ima <code>Flatten</code>, gotov tip iz biblioteke.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Raspored podataka je složeniji od jednog niza, a klijentima treba niz.</li>
          <li>Klijenti staju na različitim mestima, pa ne sme unapred da se računa sve.</li>
          <li>Isti podaci se obilaze na više načina: redom, unazad, samo neprazni diskovi.</li></ul>
          <p>Ne primenjuje se kad klijentu treba baš raspored. Ko ispisuje „Disk 2: …“ treba da ide kroz diskove, jer mu je podatak o disku deo posla. Niti kad se stalno skače na element po broju; za to služi indeks.</p>`],
        ["Kako se implementira", `
          <ol><li>Proveri da li se obilazak može složiti: <code>flatten</code>, <code>chain</code>, <code>zip</code>, <code>rev</code>, <code>windows</code>. Ako može, vrati <code>impl Iterator</code> i tu je kraj.</li>
          <li>Ako ne može, napravi strukturu sa pozajmicom zbirke i najmanjim mogućim mestom.</li>
          <li>Napiši rečenicom šta važi između dva poziva <code>next</code>, pa tek onda telo. Ovde: „sve pre mesta je vraćeno, ništa posle nije“.</li>
          <li>Prelazak na sledeći deo stavi u petlju, ne u <code>if</code>.</li>
          <li>Dodaj <code>iter()</code> na zbirci, i <code>impl IntoIterator for &amp;Album</code> ako hoćeš <code>for song in &amp;album</code>.</li>
          <li>Testiraj sve male rasporede protiv običnog spiska, sa praznim delovima na početku, u sredini, na kraju i zaredom.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> prazan disk je rešen na jednom mestu, pa važi i za klijenta koji će tek biti napisan.</li>
          <li><b>Za:</b> raspored sme da se promeni. Klijenti <code>Album</code>-a ne pominju diskove, pa se ne menjaju.</li>
          <li><b>Za:</b> gleda se samo onoliko pesama koliko neko zatraži.</li>
          <li><b>Protiv:</b> dok obilazak traje, album ne može da se menja. Kad izmena zavisi od obilaska, prvo se skupi šta treba uraditi, pa se uradi posle.</li>
          <li><b>Protiv:</b> dugačak lanac adaptera se teže prati korak po korak nego petlja. Tu pomaže <code>inspect</code>.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../composite/index.html"><b>Composite</b></a> se najčešće i obilazi iteratorom, jer klijentu stabla retko treba njegov oblik.</li>
          <li><a href="../visitor/index.html"><b>Visitor</b></a> je druga podela: tamo zbirka vodi obilazak, a spolja dolazi posao koji zavisi od vrste elementa.</li>
          <li><a href="../decorator/index.html"><b>Decorator</b></a> je oblik adaptera: <code>filter</code> je iterator koji drži iterator.</li>
          <li><a href="../factory_method/index.html"><b>Factory Method</b></a>: <code>iter()</code> je metoda kojom svaka zbirka pravi svoju vrstu obilaska.</li>
          <li><a href="../memento/index.html"><b>Memento</b></a>: <code>clone()</code> iteratora, gde postoji, čuva mesto na koje se može vratiti.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/iterator" target="_blank" rel="noopener">Iterator</a>.</p>`],
      ],
    },
  });
})();
