// macro_rules! only for repetition: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CH = [{ id: "battery", name: "baterija", type: "u8", size: 1 }, { id: "light", name: "svetlost", type: "u16", size: 2 }, { id: "pressure", name: "pritisak", type: "u32", size: 4 }];
  const H = 372, rowY = (c) => 40 + c * 44, msgY = (i) => 212 + i * 38;
  const bytesOf = (v, size, little) => { const b = Array.from({ length: size }, (_, i) => Math.floor(v / 256 ** (size - 1 - i)) % 256); return little ? b.reverse() : b; };
  const numberOf = (b) => b.reduce((s, x) => s * 256 + x, 0);
  const hex = (b) => b.toString(16).toUpperCase().padStart(2, "0");
  const raise = (v) => Math.max(v, 1);
  const wanted = (input) => input.battery.map((_, i) => CH.map((c) => raise(input[c.id][i])));
  const listed = (msgs) => (msgs.length ? msgs.map((m) => m.join(" ")).join("; ") : "nema poruka");

  /**
   * Gore tri reda očitavanja i poruka koja se sklapa, dole šta je trebalo da stigne i šta je primalac pročitao.
   * `used[c]` je broj uzetih, `lost` su očitavanja "c_i" koja su uzeta a nisu poslata, `part` je započeta poruka.
   */
  const board = (f, input) => {
    const m = [label("h0", 16, 26, "očitavanja u redu"), label("h1", 372, 26, "šalje se"), label("h2", 476, 26, "bajtovi"), label("h3", 660, 26, "pročita se")];
    CH.forEach((c, k) => {
      m.push(mark.text(`n${k}`, 16, rowY(k) + 22, `${c.name} ${c.type}`, { size: 12 }));
      input[c.id].forEach((v, i) => {
        const on = f.on?.includes(`${k}_${i}`), lost = f.lost.includes(`${k}_${i}`);
        m.push(mark.cell(`v${k}_${i}`, 118 + i * 60, rowY(k), 56, 34, String(v), { size: 12, state: lost ? "compare" : on ? "active" : i < f.used[k] ? "seen" : "idle" }));
      });
      const p = f.part[k];
      if (!p) return;
      const bad = p.read !== p.want;
      m.push(mark.cell(`s${k}`, 372, rowY(k), 88, 34, String(p.sent), { size: 12, state: p.sent !== p.want ? "compare" : k === f.k ? "active" : "seen" }));
      p.bytes.forEach((b, j) => m.push(mark.cell(`b${k}_${j}`, 476 + j * 44, rowY(k), 40, 34, hex(b), { size: 13, state: k === f.k ? "active" : "seen" })));
      m.push(mark.cell(`r${k}`, 660, rowY(k), 88, 34, String(p.read), { size: 12, state: bad ? "compare" : "found" }));
    });
    m.push(label("h4", 16, 198, "izmereno, uz podignutu nulu"), label("h5", 400, 198, "stiglo primaocu"));
    const good = wanted(input);
    good.forEach((w, i) => m.push(mark.cell(`w${i}`, 16, msgY(i), 348, 32, w.join(", "), { size: 13, state: "idle" })));
    good.forEach((w, i) => {
      const got = f.msgs[i];
      if (got) m.push(mark.cell(`g${i}`, 400, msgY(i), 348, 32, got.join(", "), { size: 13, state: String(got) === String(w) ? "found" : "compare" }));
      else if (f.end) m.push(mark.cell(`g${i}`, 400, msgY(i), 348, 32, "nije stiglo", { size: 13, state: "ghost" }));
    });
    return m;
  };
  const start = () => ({ used: [0, 0, 0], lost: [], part: [], msgs: [] });
  const copy = (s) => ({ used: [...s.used], lost: [...s.lost], part: [...s.part], msgs: [...s.msgs] });
  const partOf = (sent, want, size, little) => { const bytes = bytesOf(sent, size, little); return { sent, want, bytes, read: numberOf(bytes) }; };

  /** Tri `impl` bloka jedan pored drugog; `list` je { order, state } za svaki, ili prazno mesto. */
  const blocks = (f) => {
    const m = [mark.cell("src", 16, 24, 728, 44, f.src, { size: 15, state: f.srcState ?? "active" })];
    CH.forEach((c, i) => {
      const b = f.list[i];
      if (!b) { m.push(mark.cell(`e${i}`, 16 + i * 248, 120, 232, 96, "još ne postoji", { size: 13, state: "ghost" })); return; }
      m.push(...box(`e${i}`, { x: 16 + i * 248, y: 120, w: 232, h: 96 }, `impl Wire for ${c.type}`, { size: 14, small: 13, lines: [`self.${b.order}()`, `daje [u8; ${c.size}]`], state: b.state }));
      if (f.wires) m.push(mark.link(`l${i}`, 132 + i * 248, 71, 132 + i * 248, 116, { arrow: true, state: b.state === "active" ? "active" : "idle" }));
    });
    m.push(...box("note", { x: 16, y: 262, w: 728, h: 70 }, f.note[0], { size: 15, small: 13, lines: [f.note[1]], state: f.note[2] ?? "idle" }));
    return m;
  };
  const draw = (f, input) => (f.list ? blocks(f) : board(f, input));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve radnje koje se ponavljaju za tri tipa", height: H,
    lead: "Merna stanica šalje poruke od tri broja. Svaki broj je drugog tipa, a sa svakim se radi isto: ako je nula, podigne se na 1, pa se upiše u bajtove. Pitanje je kako da se isto ne piše tri puta.",
    article: [
      ["Šta se tačno traži", `
        <p>Baterija je <code>u8</code> (procenti), svetlost <code>u16</code> (luksi), a pritisak <code>u32</code> (paskali). U protokolu nula znači „senzor ćuti“, pa se izmerena nula šalje kao 1. Bajtovi idu od višeg ka nižem, tako da poruka ima 1 + 2 + 4 = 7 bajtova.</p>
        <p>Očitavanja čekaju u redu. Uzeto očitavanje <b>izlazi</b> iz reda i ne može da se uzme ponovo. Ta sitnica će odlučiti o prvom rešenju.</p>`],
      ["Zašto ponavljanje uopšte smeta", `
        <p>Tri kopije istog tela se ne razlikuju dok ih niko ne menja. Kad se promeni pravilo, menja se svaka posebno, i ništa ne upozori ako je jedna preskočena. Zato je prirodno potražiti način da telo postoji jednom. Rust ih ima dva: funkciju sa parametrom tipa i makro.</p>`],
      ["Po čemu se dve radnje razlikuju", `
        <p>Poređenje je opisano trait-om: <code>PartialOrd</code> kaže „ovaj tip ume <code>&lt;</code>“, i može da se napiše kao uslov. <code>to_be_bytes</code> nije deo nijednog trait-a u standardnoj biblioteci. To je posebna metoda napisana na svakom brojčanom tipu, i kod svakog vraća niz <b>druge dužine</b>. Zato za nju nema uslova koji bi se napisao iza dvotačke:</p>
        <pre><code>error[E0599]: no method named \`to_be_bytes\` found for
              type parameter \`T\` in the current scope</code></pre>`],
    ],
    frames(input) {
      const s = start(), f = [{ ...copy(s), say: `Poruka treba da bude ${code(input.battery.length)}. Svaka uzima po jedno očitavanje iz sva tri reda.` }];
      CH.forEach((c, k) => {
        const v = input[c.id][0]; s.used[k] = 1; s.part[k] = partOf(raise(v), raise(v), c.size);
        f.push({ ...copy(s), k, on: [`${k}_0`], say: `${c.name[0].toUpperCase() + c.name.slice(1)} je ${code(c.type)}: ${v ? `${code(v)} nije nula, pa ostaje` : `izmerena je nula, pa se šalje ${code(1)}`}. Bajtova u poruci: ${code(c.size)}.` });
      });
      const good = wanted(input);
      f.push({ ...copy(s), used: CH.map(() => good.length), msgs: good, say: `Tako treba da stigne sve što je izmereno. Levo i desno u donjem delu mora da piše isto.` });
      f.push({ table: 1, say: `Sada iste radnje, gledane po tipu. Poređenje sa 1 izgleda isto za sva tri, i postoji trait koji to kaže: ${code("PartialOrd")}.` });
      f.push({ table: 2, answer: listed(good), say: `I ${code("to_be_bytes")} izgleda isto, ali ga nijedan trait iz biblioteke ne obećava, a rezultat je svaki put druge dužine. Dva ponavljanja koja liče nisu ista vrsta ponavljanja.` });
      return f;
    },
    draw(f, input) {
      if (!f.table) return board(f, input);
      const m = [label("t0", 16, 34, "tip"), label("t1", 150, 34, "poređenje"), label("t2", 430, 34, "pretvaranje u bajtove")];
      CH.forEach((c, i) => {
        const y = 52 + i * 62;
        m.push(mark.cell(`t${i}`, 16, y, 100, 46, c.type, { size: 16, state: "idle" }), mark.cell(`o${i}`, 150, y, 240, 46, "value < 1", { size: 15, state: f.table === 1 ? "found" : "seen" }), mark.cell(`b${i}`, 430, y, 314, 46, `to_be_bytes() -> [u8; ${c.size}]`, { size: 14, state: f.table === 2 ? "compare" : "idle" }));
      });
      m.push(...box("a1", { x: 150, y: 256, w: 240, h: 72 }, "zajednički trait: ima", { size: 14, lines: ["PartialOrd"], state: f.table === 1 ? "found" : "seen" }));
      if (f.table === 2) m.push(...box("a2", { x: 430, y: 256, w: 314, h: 72 }, "zajednički trait: nema", { size: 14, lines: ["svaki tip ima svoju metodu"], state: "compare" }));
      return m;
    },
  };

  // ---------- 1. makro za sve ----------
  const PART = { battery: "at_least!(station.battery.pop_front()?, 1)", light: "at_least!(station.light.pop_front()?, 1)", pressure: "at_least!(station.pressure.pop_front()?, 1)" };
  const all = {
    id: "makro", tab: "1. Makro za sve", name: "Makro umesto funkcije", file: "macro_for_all", title: "Argument makroa nije vrednost", height: H,
    lead: "Dva makroa, i nijedan trait. Rade za svaki broj, prevode se bez upozorenja, i pozivaju se kao funkcije. Samo što argument nije izračunat pre poziva, nego prepisan na svako mesto gde piše <code>$value</code>.",
    pro: "Najmanje reči, i radi za svaki tip koji ima potrebnu metodu", con: "Argument se izvrši onoliko puta koliko se u telu pojavi, a poziv to ne pokazuje",
    article: [
      ["Šta se stvarno prevodi", `
        <p>Makro radi pre provere tipova, nad kodom, a ne nad vrednostima. Red <code>at_least!(station.battery.pop_front()?, 1)</code> postaje:</p>
        <pre><code>if station.battery.pop_front()? &lt; 1 {
    1
} else {
    station.battery.pop_front()?
}</code></pre>
        <p>Kad je prvo očitavanje dovoljno veliko, uzme se <b>još jedno</b>, i pošalje se to drugo. Prvo je provereno pa izgubljeno, a drugo je poslato bez provere. Zato kroz makro koji podiže nulu može da prođe baš nula.</p>`],
      ["Zašto ovo prođe probu", `
        <p>Sa promenljivom ili konstantom, <code>at_least!(x, 1)</code> radi ispravno: čitanje promenljive dvaput ne menja ništa. Greška traži argument koji <b>nešto uradi</b>: uzme iz reda, pročita fajl, poveća brojač. I tada se krije iza nula: test <code>double_read_hides_behind_zeros</code> pokazuje da za tri nule sve stiže kako treba.</p>`],
      ["Može li makro da se popravi", `
        <p>Može. Svaki argument se jednom veže za ime, i dalje se koristi samo ime:</p>
        <pre><code>match ($value, $min) {
    (value, min) =&gt; if value &lt; min { min } else { value },
}</code></pre>
        <p>Tako je napisan i <code>assert_eq!</code> iz standardne biblioteke: <code>match (&amp;$left, &amp;$right)</code>. Tamo makro ima razlog, jer mora da prihvati i tekst poruke sa proizvoljnim brojem argumenata. Ovde razloga nema: popravljen makro radi tačno ono što i funkcija od jednog reda, kojoj popravka nikad nije ni trebala.</p>`],
      ["Šta se kod makroa ne kvari", `
        <p>Dve zamke poznate iz jezika C ovde ne postoje, i obe potvrđuje test <code>grouping_and_hygiene</code>:</p>
        <ul><li><b>Zagrade.</b> <code>$x:expr</code> je celina, pa je <code>twice!(1 + 2)</code> šest, a ne pet.</li>
        <li><b>Sudar imena.</b> Promenljiva <code>value</code> napravljena u makrou nije ista kao <code>value</code> kod pozivaoca.</li></ul>
        <p>Višestruko izračunavanje nije na tom spisku. Rust Reference kaže samo da <code>$ime</code> može da se prepiše više puta ili nijednom. Šta to znači za izraz koji nešto troši, mora da misli onaj ko makro piše.</p>`],
    ],
    frames(input) {
      const s = start(), f = [{ ...copy(s), hl: ["($value:expr, $min:expr) => {"], say: `${code("$value:expr")} znači da makro dobija <b>izraz</b>, još neizvršen. U telu piše dvaput: jednom u uslovu, jednom u ${code("else")}.` }];
      const n = input.battery.length, good = wanted(input);
      for (let r = 0; ; r++) {
        s.part = []; const steps = [];
        for (const [k, c] of CH.entries()) {
          const list = input[c.id], line = PART[c.id];
          if (s.used[k] === n) { f.push({ ...copy(s), end: true, answer: listed(s.msgs), hl: [line], ...tail(s, input, k, false) }); return f; }
          const i = s.used[k]++, v = list[i];
          if (r === 0 && v) f.push({ ...copy(s), k, on: [`${k}_${i}`], hl: ["if $value < $min {"], say: `${k ? `Isto i za ${code(c.name)}` : `Uslov izvrši ${code("pop_front()")}`}: uzeto je ${code(v)}, i nije manje od 1. ${k ? "Prelazi se u else." : "Vrednost je potrošena na poređenje i nigde nije sačuvana."}` });
          if (!v) { s.part[k] = partOf(1, good[r]?.[k], c.size); if (r === 0) f.push({ ...copy(s), k, on: [`${k}_${i}`], hl: ["if $value < $min {"], say: `${c.name}: uzeta je nula, a ona je manja od 1. Šalje se ${code(1)}, i drugog čitanja nema. Baš tada makro radi ispravno.` }); steps.push(`${c.name} 1`); continue; }
          s.lost.push(`${k}_${i}`);
          if (s.used[k] === n) { f.push({ ...copy(s), end: true, answer: listed(s.msgs), hl: ["Ceo izraz stoji i ovde"], ...tail(s, input, k, true) }); return f; }
          const j = s.used[k]++, w = list[j];
          s.part[k] = partOf(w, good[r][k], c.size);
          if (r === 0) f.push({ ...copy(s), k, on: [`${k}_${j}`], hl: ["Ceo izraz stoji i ovde"], say: `Grana ${code("else")} izvrši isti izraz <b>drugi put</b>, i u poruku ide sledeće očitavanje: ${code(w)}.${w ? ` Vrednost ${code(v)} je izgubljena.` : " To je nula, a nju niko nije proverio."}` });
          steps.push(`${c.name} ${w}`);
        }
        s.msgs.push(s.part.map((p) => p.read));
        f.push({ ...copy(s), hl: ["Some(out)"], say: r ? `Poruka ${r + 1}, istim putem: ${steps.join(", ")}.` : `Prva poruka je otišla: sedam bajtova, ispravan oblik. Da su u njoj pogrešna očitavanja, po obliku se ne vidi.` });
      }
    },
    draw,
  };
  const tail = (s, input, k, second) => {
    const n = input.battery.length, name = CH[k].name;
    const why = second ? `Drugo izvršavanje istog izraza nalazi prazan red (${name}), pa upitnik vraća ${code("None")} usred poruke.` : `${name[0].toUpperCase() + name.slice(1)} više nema očitavanja, pa funkcija vraća ${code("None")}.`;
    return { say: `${why} Poslato poruka: ${code(s.msgs.length)}, a izmereno ih je ${code(n)}.${s.lost.length ? ` Očitavanja uzetih a neposlatih: ${code(s.lost.length)}.` : ""}` };
  };

  /** Slanje sa funkcijom `at_least`: svako očitavanje se uzme jednom. `little` je tip čiji je impl ostao star. */
  const send = (input, f, { little, putLine, first, end }) => {
    const s = start(), good = wanted(input);
    f.push({ ...copy(s), hl: ["fn at_least<T: PartialOrd>(value: T, min: T) -> T {"], say: first });
    good.forEach((w, r) => {
      if (r === 0) CH.forEach((c, k) => {
        const v = input[c.id][0], old = little === k;
        s.used[k] = 1; s.part[k] = partOf(w[k], w[k], c.size, old);
        const back = s.part[k].read !== w[k];
        f.push({ ...copy(s), k, on: [`${k}_0`], hl: putLine(k), say: `${c.name}: ${code("pop_front")} se izvrši jednom, i funkcija dobija ${code(v)}. ${old ? `Bajtovi idu naopako, ${back ? `pa primalac umesto ${code(w[k])} pročita ${code(s.part[k].read)}` : `ali se kod ovog broja to ne vidi, jer je isti u oba smera`}.` : `U poruku ide ${code(w[k])}, bajtova: ${code(c.size)}.`}` });
      });
      else CH.forEach((c, k) => { s.used[k] = r + 1; s.part[k] = partOf(w[k], w[k], c.size, little === k); });
      s.msgs.push(s.part.map((p) => p.read));
      const ok = String(s.msgs.at(-1)) === String(w);
      f.push({ ...copy(s), hl: ["Some(out)"], say: ok ? `Poruka ${r + 1} je ista kao izmerena.` : `Poruka ${r + 1}: prva dva broja su tačna, treći nije.` });
    });
    const bad = s.msgs.filter((m, i) => String(m) !== String(good[i])).length;
    f.push({ ...copy(s), end: true, answer: listed(s.msgs), used: CH.map(() => good.length), part: [], ...end(bad) });
    return f;
  };

  // ---------- 2. impl ručno ----------
  const byHand = {
    id: "rucno", tab: "2. Impl ručno", name: "Funkcija i ručno pisani impl", file: "impl_by_hand", title: "Tri kopije, dve izmene", height: H,
    lead: "Poređenje je sada obična funkcija, i to je rešeno. Za bajtove je napisan trait <code>Wire</code> i po jedan <code>impl</code> za svaki tip. Posle prve izmene protokola kopije više nisu iste.",
    pro: "Bez makroa: svaki red se čita, traži i ispravlja kao i svaki drugi", con: "Izmena pravila mora ručno da se ponovi u svakom impl bloku",
    article: [
      ["Zašto funkcija rešava prvo ponavljanje", `
        <p>Argument funkcije se izračuna <b>pre</b> poziva. <code>pop_front()?</code> se izvrši jednom, i <code>value</code> je od tada obična vrednost, ma koliko puta se u telu pomenula. Uslov <code>PartialOrd</code> kaže šta tip mora da ume, a prevodilac telo proverava jednom, odmah pri pisanju.</p>`],
      ["Gde tačno pukne drugo", `
        <p>Prva verzija protokola je slala niži bajt prvi, i sva tri tela su glasila <code>to_le_bytes</code>. Kad se redosled promenio, izmenjena su dva. Treće se i dalje prevodi: obe metode vraćaju isti tip, <code>[u8; 4]</code>. Poruka je i dalje duga sedam bajtova.</p>
        <p>Nije dovoljan ni jedan jedini probni broj: test <code>old_impl_hides_behind_symmetric_numbers</code> šalje pritisak 65792, čiji su bajtovi <code>00 01 01 00</code>, i sve izgleda ispravno. Kako redosled bajtova radi, na strani <a href="../../memory/integer_bytes/index.html">Numbers in bytes</a>.</p>`],
      ["Kada je ovo ipak bolje od makroa", `
        <p>Kad su tipa dva, i kad se njihova tela stvarno razlikuju. Makro za dva kratka <code>impl</code> bloka je duži od njih, a za čitanje traži da se zna sintaksa sa dolarima. Isto važi kad se <code>impl</code> piše jednom i više ne menja.</p>`],
    ],
    frames(input) {
      const list = (n) => CH.map((_, i) => ({ order: i < n ? "to_be_bytes" : "to_le_bytes", state: n && i >= n ? "compare" : n ? "active" : "seen" }));
      const f = [
        { list: list(0), src: "protokol, 1. verzija: niži bajt prvi", srcState: "seen", note: ["tri tela, ista reč u svakom", "napisana ručno, jedno po jedno"], hl: ["pub trait Wire {"], say: `Generička funkcija ne može da pozove ${code("to_be_bytes")}, pa je napravljen trait i po jedan ${code("impl")} za svaki tip. Ovako su izgledali na početku, i svi su bili tačni.` },
        { list: list(2), src: "protokol, 2. verzija: viši bajt prvi", note: ["izmena je stigla do dva od tri", "treći se prevodi, i vraća isti tip kao pre", "compare"], hl: ["out.extend(self.to_le_bytes());"], say: `Protokol se promenio. Ista ispravka je trebalo da se unese na tri mesta, a uneta je na dva. Prevodilac ne zna da ta tri tela treba da budu ista.` },
      ];
      return send(input, f, { little: 2, first: `Slanje. Prvo ponavljanje je rešeno: ${code("at_least")} je funkcija sa uslovom ${code("PartialOrd")}, jedna za sva tri tipa.`,
        putLine: (k) => (k === 2 ? ["out.extend(self.to_le_bytes());"] : [`${CH[k].id}.put(&mut out);`]),
        end: (bad) => ({ hl: ["impl Wire for u32 {"], say: bad ? `Stiglo je onoliko poruka koliko treba, a sa pogrešnim pritiskom: ${code(bad)}. Baterija i svetlost su tačne, pa greška liči na pokvaren senzor.` : `Na ovim brojevima je sve tačno, jer su im bajtovi isti u oba smera. Stari ${code("impl")} je i dalje tu, samo ga ovaj ulaz ne otkriva.` }) });
    },
    draw,
  };

  // ---------- 3. makro samo za impl ----------
  const forImpls = {
    id: "ponavljanje", tab: "3. Makro za impl", name: "Funkcija, a makro samo za impl", file: "macro_for_impls", title: "Makro ponavlja impl, a funkcija računa", height: H, best: true,
    lead: "Poređenje ostaje funkcija. Makro dobija samo spisak tipova i za svaki ispiše isti <code>impl</code>. U njega ne ulazi nijedna vrednost, pa nema šta ni da se izvrši dvaput.",
    pro: "Telo postoji jednom, a nov tip je jedna reč u spisku", con: "Greška u telu se vidi tek kad se makro pozove, i poruka pokazuje na red u makrou",
    article: [
      ["Kako se čita makro", `
        <p><code>$($number:ty),+</code> znači: jedan ili više tipova, razdvojenih zarezom, i svaki se zove <code>$number</code>. U telu <code>$( … )+</code> kaže: ispiši ovo po jednom za svaki. Makro ima samo jedno pravilo i nijednu odluku. Slikom, u tabu „Dublje“.</p>`],
      ["Zašto ovde nema dvostrukog izračunavanja", `
        <p>Parametar je <b>tip</b>, a ne izraz. <code>u32</code> može da se prepiše sto puta i ništa se neće dogoditi. To je dobro merilo: makro koji prima <code>ty</code> i <code>ident</code> je ponavljanje, a makro koji prima <code>expr</code> možda je funkcija.</p>`],
      ["Šta pozivalac vidi", `
        <p>Trait <code>Wire</code> i metodu <code>put</code>. Da su <code>impl</code> blokovi nastali iz makroa, spolja se ne vidi ni po čemu: imaju ih i generičke funkcije kao uslov, <code>T: Wire</code>. Tip van spiska daje običnu grešku <code>E0277</code>, na mestu upotrebe.</p>`],
      ["Zamke", `
        <ul><li><b>Neproveren makro.</b> Telo sa izmišljenom metodom se prevodi dok ga niko ne pozove. Zato poziv <code>impl_wire!(…)</code> stoji odmah ispod, u istom fajlu.</li>
        <li><b>Redosled u fajlu.</b> <code>macro_rules!</code> važi tek od reda gde je napisan. Pozvan iznad toga ne postoji.</li>
        <li><b>Makro koji raste.</b> Kad jedan tip zatraži drugačije telo, ne dodaj mu drugo pravilo. Izvadi ga iz spiska i napiši mu <code>impl</code> ručno, pored poziva makroa.</li>
        <li><b>Pretraga.</b> Ko u projektu traži <code>impl Wire for u32</code>, neće ga naći. Komentar iznad makroa treba da kaže šta on ispisuje.</li></ul>`],
      ["Složenost", `<p>Makro nestane pri prevođenju. Ostaju tri obična <code>impl</code> bloka, isti kao da su pisani ručno.</p>`],
    ],
    frames(input) {
      const f = [{ list: [null, null, null], src: "impl_wire!(u8, u16, u32);", note: ["jedno telo: out.extend(self.to_be_bytes())", "$number još nema vrednost"], hl: ["($($number:ty),+) => {"], say: `Makro prima spisak tipova, i ništa drugo. Pre poziva ne postoji nijedan ${code("impl")}, samo šablon.` }];
      CH.forEach((c, i) => f.push({ wires: true, list: CH.map((_, k) => (k > i ? null : { order: "to_be_bytes", state: k === i ? "active" : "seen" })), src: "impl_wire!(u8, u16, u32);", note: ["jedno telo: out.extend(self.to_be_bytes())", `$number = ${c.type}`, i === 2 ? "found" : "idle"], hl: i ? ["$(impl Wire for $number {"] : ["impl_wire!(u8, u16, u32);"], say: [`Prvi prolaz: na mesto ${code("$number")} dolazi ${code("u8")}, i nastaje običan ${code("impl")} blok.`, `Drugi prolaz, isto telo sa ${code("u16")}. Metoda se isto zove, a prevodilac bira onu koja pripada tom tipu.`, `Treći prolaz. Tri bloka ne mogu da se raziđu, jer su nastala iz istog reda. Promena protokola je izmena na jednom mestu.`][i] }));
      return send(input, f, { first: `Slanje. ${code("at_least")} je i dalje funkcija: za poređenje postoji ${code("PartialOrd")}, pa makro tu nema šta da doda.`,
        putLine: (k) => [`${CH[k].id}.put(&mut out);`],
        end: () => ({ hl: ["impl_wire!(u8, u16, u32);"], say: `Sve je stiglo, i ništa nije izgubljeno. Ako sutra zatreba ${code("u64")}, u ovaj red se dodaje jedna reč.` }) });
    },
    draw,
  };

  const compare = {
    verdictTitle: "Izabrano: funkcija za logiku, makro za impl",
    verdict: () => `<p>Zadatak ima dva ponavljanja, i svako dobija najslabije sredstvo koje mu je dovoljno. Za poređenje postoji trait, pa je dovoljna generička funkcija. Za <code>to_be_bytes</code> trait-a nema, pa ostaje makro, ali samo da ispiše <code>impl</code>. Sve što računa ostaje u funkcijama.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod dva tipa. Tada su dva ručna <code>impl</code> bloka kraća od makroa i svako ume da ih čita.</li>
      <li><b>I gde još:</b> u porukama. Greška u telu makroa pokazuje na red u makrou i na poziv, a na kom je tipu pukla, piše samo u tekstu.</li>
      <li><b>Kad trait već postoji negde,</b> makro ne treba. Paket <code>num-traits</code> ima <code>ToBytes</code>, napisan za sve brojčane tipove; uz njega je i upis u poruku obična generička funkcija. Paket nije korišćen ovde.</li>
      <li><b>Brzina nije merena.</b> Drugo i treće rešenje posle zamene makroa imaju iste <code>impl</code> blokove, osim greške.</li></ul>`,
    article: [
      ["Kojim redom probati", `
        <ol><li><b>Obična funkcija</b>, kad je tip isti.</li>
        <li><b>Generička funkcija</b>, kad postoji trait koji kaže šta tip mora da ume.</li>
        <li><b><a href="../blanket_impl/index.html">Opšti impl</a></b>, <code>impl&lt;T: Display&gt; Field for T</code>, kad svi tipovi sa tim trait-om treba da dobiju tvoj.</li>
        <li><b>Makro</b>, kad zajedničkog trait-a nema, ili kad se ponavlja nešto što funkcija ne može da napravi: <code>impl</code>, <code>struct</code>, testovi, spisak varijanti.</li></ol>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>makro za sve</th><th>impl ručno</th><th>makro za impl</th></tr></thead><tbody>
        <tr><td>nov senzor tipa <code>i32</code></td><td><code>put!</code> već radi</td><td>nov <code>impl</code>, prepisan</td><td>jedna reč u spisku</td></tr>
        <tr><td>opet drugi redosled bajtova</td><td>jedno mesto</td><td>tri mesta</td><td>jedno mesto</td></tr>
        <tr><td>senzor tipa <code>bool</code>, bez <code>to_be_bytes</code></td><td><code>E0599</code>; nov makro</td><td>svoj <code>impl</code></td><td>svoj <code>impl</code>, van makroa</td></tr>
        <tr><td>funkcija koja prima „bilo šta što ide u poruku“</td><td>ne može, nema trait-a</td><td><code>T: Wire</code></td><td><code>T: Wire</code></td></tr>
        <tr><td>proslediti podizanje nule kao argument</td><td>ne može; makro nije vrednost</td><td><code>at_least</code></td><td><code>at_least</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Oba načina stoje jedan pored drugog. <code>std::cmp::max</code> i <code>min</code> su funkcije, jer im je <code>Ord</code> dovoljan. A pretvaranja između brojeva, poput <code>From&lt;u8&gt; for u32</code>, ispisuje makro <code>impl_from!</code> u fajlu <code>core/src/convert/num.rs</code>, sa po jednim redom za svaki par tipova.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Preko najšireg tipa.</b> <code>fn put&lt;T: Into&lt;u64&gt;&gt;</code> može da pretvori broj u <code>u64</code> i uzme poslednjih <code>size_of::&lt;T&gt;()</code> bajtova. Radi bez makroa, i test <code>generic_through_u64</code> potvrđuje iste bajtove. Ne radi za <code>i32</code> i <code>f32</code>, jer za njih <code>Into&lt;u64&gt;</code> ne postoji.</li>
        <li><b>Trait sa pridruženim nizom.</b> I njega neko mora da napiše za svaki tip, pa se pitanje samo pomeri.</li>
        <li><b>Proceduralni makroi</b> i <code>#[derive]</code>. Traže poseban crate i vrede kad se kod pravi iz opisa strukture, a ne iz spiska tipova.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const TOK = ["u8", ",", "u16", ",", "u32"], tx = (i) => 150 + i * 84;
  const parts = {
    label: "Šta se kom delu šablona pridruži", height: 280,
    frames: () => [
      { n: 0, say: "Poziv je za makro samo niz delova: tip, zarez, tip, zarez, tip. Ispod je šablon koji taj niz treba da prepozna." },
      { n: 1, at: 0, say: "<code>$number:ty</code> traži jedan ceo tip, i dobija <code>u8</code>. To je prvo ponavljanje." },
      { n: 1, at: 1, say: "Zarez stoji <b>iza</b> zagrade, <code>$(…),+</code>, pa je on razdvojnik. Ne pripada nijednom tipu, i u telo ne ulazi." },
      { n: 3, at: 4, say: "Isto dok ima delova. Bez zareza između dva tipa šablon ne odgovara: <code>no rules expected `u16`</code>." },
      { n: 3, out: true, say: "Telo u <code>$( … )+</code> se ispiše onoliko puta koliko je ponavljanja bilo. Znak <code>+</code> traži bar jedno; <code>*</code> bi dozvolio i prazan spisak." },
    ],
    draw(f) {
      const m = [label("a", 16, 52, "poziv"), label("b", 16, 132, "šablon"), label("c", 16, 212, "ispiše se")];
      TOK.forEach((t, i) => m.push(mark.cell(`t${i}`, tx(i), 30, 72, 36, t, { size: 15, state: i === f.at ? "active" : i < (f.at ?? (f.out ? 9 : 0)) ? "seen" : "idle" })));
      [0, 1, 2].forEach((k) => {
        const x = tx(k * 2);
        if (k < f.n) m.push(mark.cell(`n${k}`, x - 20, 110, 112, 36, "$number:ty", { size: 14, state: f.at === k * 2 ? "active" : "seen" }), mark.link(`l${k}`, x + 36, 69, x + 36, 106, { arrow: true, state: f.at === k * 2 ? "active" : "idle" }));
        if (f.out) m.push(mark.cell(`o${k}`, x - 20, 190, 112, 36, `impl … ${TOK[k * 2]}`, { size: 12, state: "found" }), mark.link(`p${k}`, x + 36, 149, x + 36, 186, { arrow: true, state: "active" }));
      });
      if (!f.n) m.push(mark.cell("n0", 130, 110, 200, 36, "$($number:ty),+", { size: 15, state: "active" }));
      if (f.at === 1) m.push(mark.cell("sep", tx(1) + 16, 110, 40, 36, ",", { size: 15, state: "active" }));
      m.push(mark.text("k", 380, 262, f.out ? "ponavljanja: 3, impl blokova: 3" : `prepoznatih tipova: ${f.n}`, { size: 14, anchor: "middle" }));
      return m;
    },
  };
  const when = {
    label: "Ista greška, dva trenutka", height: 300,
    frames: () => [
      { n: 0, say: "Levo je generička funkcija, desno makro. U oba tela se zove metoda koja za neke tipove ne postoji." },
      { n: 1, say: "Funkcija se proverava <b>čim je napisana</b>, i bez ijednog poziva. Prevodilac traži da uslov za <code>T</code> obeća metodu, i odmah javi da ne obećava." },
      { n: 2, say: "Makro je do sada samo šablon. Njegovo telo niko nije proverio, pa se sve prevodi. Greška čeka." },
      { n: 3, say: "Sa <code>u8</code> i dalje sve radi: taj tip metodu ima." },
      { n: 4, say: "Neko doda <code>char</code>. Tek sada stiže greška, i pokazuje na red u makrou, a tek uz njega na poziv. Ko je dodao <code>char</code>, možda taj makro nikad nije video." },
    ],
    draw(f) {
      const m = [label("a", 16, 26, "generička funkcija"), label("b", 396, 26, "makro")];
      m.push(...box("fn", { x: 16, y: 40, w: 348, h: 60 }, "fn put<T>(value: T)", { lines: ["value.to_be_bytes()"], state: f.n === 1 ? "compare" : "idle" }), ...box("mc", { x: 396, y: 40, w: 348, h: 60 }, "impl_wire!", { lines: ["self.to_be_bytes()"], state: f.n === 2 ? "active" : f.n === 4 ? "compare" : "idle" }));
      if (f.n >= 1) m.push(...box("e1", { x: 16, y: 120, w: 348, h: 60 }, "E0599, bez ijednog poziva", { lines: ["T nije obećao tu metodu"], state: "compare" }));
      if (f.n >= 2) m.push(mark.cell("m1", 396, 120, 348, 44, "nije pozvan: nema greške", { size: 14, state: f.n === 2 ? "active" : "seen" }));
      if (f.n >= 3) m.push(mark.cell("m2", 396, 174, 348, 44, "impl_wire!(u8): radi", { size: 14, state: f.n === 3 ? "found" : "seen" }));
      if (f.n >= 4) m.push(...box("m3", { x: 396, y: 228, w: 348, h: 60 }, "impl_wire!(u8, char): E0599", { lines: ["method not found in `char`"], state: "compare" }));
      return m;
    },
  };

  const FIELDS = { battery: ["baterija", 255], light: ["svetlost", 65535], pressure: ["pritisak", 999999] };
  LC.start({
    title: "macro_rules! only for repetition", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Makro kao zamena za funkciju izračuna argument dvaput; pravo mesto mu je tamo gde se isti impl ponavlja za više tipova, a zajedničkog trait-a nema.",
    input: {
      fields: [{ id: "battery", label: "baterija, u8", size: 16 }, { id: "light", label: "svetlost, u16", size: 20 }, { id: "pressure", label: "pritisak, u32", size: 32 }],
      presets: [
        { label: "Četiri merenja", values: { battery: "80, 79, 0, 78", light: "412, 0, 408, 405", pressure: "101325, 101290, 101301, 101288" } },
        { label: "Jedno merenje", values: { battery: "80", light: "412", pressure: "101325" } },
        { label: "Sve su nule", values: { battery: "0, 0, 0", light: "0, 0, 0", pressure: "0, 0, 0" } },
        { label: "Isto u oba smera", values: { battery: "7, 7", light: "7, 7", pressure: "65792, 131584" } },
      ],
      parse(values) {
        const out = {};
        for (const [id, [name, max]] of Object.entries(FIELDS)) {
          out[id] = values[id].split(",").map((t) => {
            if (!/^\s*\d{1,10}\s*$/.test(t) || Number(t) > max) throw new Error(`${name}: „${t.trim()}“ mora da bude ceo broj od 0 do ${max}.`);
            return Number(t);
          });
          if (out[id].length > 4) throw new Error("Za prikaz najviše četiri očitavanja po senzoru.");
        }
        if (out.light.length !== out.battery.length || out.pressure.length !== out.battery.length) throw new Error("Sva tri senzora moraju da imaju isti broj očitavanja.");
        return out;
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 4), make = (max) => Array.from({ length: n }, () => (rnd() < 0.3 ? 0 : Math.floor(rnd() * (max + 1))));
        return { battery: make(255), light: make(65535), pressure: make(999999) };
      },
      // Prva dva rešenja zaista šalju pogrešno, pa se od njih traži baš ono što njihov Rust kod radi.
      valid(input, answer, scene) {
        const queues = [input.battery, input.light, input.pressure].map((q) => [...q]), sent = [];
        for (;;) {
          const row = [];
          for (const q of queues) {
            let v = q.shift();
            if (scene.id === "makro" && v >= 1) v = q.shift();
            else if (v !== undefined && v < 1) v = 1;
            if (v === undefined) break;
            row.push(v);
          }
          if (row.length < 3) break;
          if (scene.id === "rucno") { const d = new DataView(new ArrayBuffer(4)); d.setUint32(0, row[2], true); row[2] = d.getUint32(0, false); }
          sent.push(row.join(" "));
        }
        return answer === (sent.join("; ") || "nema poruka");
      },
    },
    scenes: [task, all, byHand, forImpls],
    compare,
    deep: {
      title: "macro_rules! only for repetition, dublje",
      figures: { "Struktura": parts, "Kada se greška vidi": when },
      article: [
        ["Problem", `
          <p>Isto telo treba za više tipova. Kopiranje se raziđe pri prvoj izmeni, a makro je primamljiv jer ne traži nikakav uslov: prihvati bilo šta što se posle zamene prevede. Upravo zato se njime često napiše i ono što je mogla da bude funkcija, a sa tim stignu višestruko izračunavanje i nejasne poruke.</p>`],
        ["Rešenje", `
          <p>Prvo se pita može li funkcija. Ako postoji trait koji opisuje šta tip ume, ona je dovoljna i bolja. Makro ostaje za ono što funkcija po prirodi ne može: da ispiše <code>impl</code>, tip ili test. I tada je unutra samo ponavljanje, dok se računanje poziva iz njega.</p>`],
        ["Analogija", `
          <p>Funkcija je radnik kome se da predmet. Makro je pečat: gde god se udari, ostane isti tekst. Pečat je odličan za tri ista obrasca sa različitim zaglavljem. Ako na pečatu piše „uzmi jedan iz kutije“, i otisnut je dvaput, iz kutije će neko uzeti dva.</p>`],
        ["Struktura", `
          <ul><li><b>Šablon</b>: <code>$($number:ty),+</code>. Kaže koje delove poziva prihvata i kako ih zove.</li>
          <li><b>Vrsta dela</b>: <code>ty</code> je tip, <code>ident</code> ime, <code>expr</code> izraz, <code>literal</code> broj ili tekst.</li>
          <li><b>Telo</b>: ono što se ispiše. <code>$( … )+</code> u njemu prati ponavljanje iz šablona.</li>
          <li><b>Trait</b>: <code>Wire</code>. Ostatak programa zna samo za njega, a ne za makro.</li></ul>`],
        ["Kada se greška vidi", `
          <p>Poruka za pogrešan tip u spisku, skraćena:</p>
          <pre><code>error[E0599]: no method named \`to_be_bytes\` found for
              type \`char\` in the current scope
  |  out.extend(self.to_be_bytes());
  |                  ^^^^^^^^^^^ method not found in \`char\`
  |  impl_wire!(u8, char);
  |  -------------------- in this macro invocation</code></pre>
          <p>Kod kratkog makroa ovo je podnošljivo: oba mesta su u istom fajlu. Kod makroa koji zove drugi makro, između greške i onoga ko ju je napravio ima više slojeva.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Isti <code>impl</code> za više tipova koji nemaju zajednički trait, najčešće za brojeve.</li>
          <li>Spisak iz kog treba da nastane više stvari odjednom: <code>enum</code>, njegov ispis i niz svih varijanti.</li>
          <li>Isti skup testova nad više tipova ili modula. Tako rade i testovi ove stranice: moduli nisu vrednosti, pa funkcija ne može da ih primi.</li>
          <li>Promenljiv broj argumenata, kao kod <code>vec!</code>.</li></ul>
          <p>Ne primenjuje se da bi se uštedeo uslov u potpisu, da bi se sakrio <code>return</code>, ni za dva mesta koja se retko menjaju.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši prvi <code>impl</code> ručno i proveri ga.</li>
          <li>Napiši i drugi. Ako se razlikuju samo u imenu tipa, makro ima smisla.</li>
          <li>Prebaci telo u makro, a ime tipa zameni sa <code>$number</code>. Sve što računa ostavi u funkciji koju telo zove.</li>
          <li>Pozovi ga odmah ispod, jednim redom, sa svim tipovima.</li>
          <li>Ako makro mora da primi <code>expr</code>, na početku ga veži za ime kroz <code>match</code>, i dalje koristi samo ime.</li>
          <li>U testu upotrebi argument koji nešto troši, na primer red ili brojač, a ne konstantu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> tri <code>impl</code> bloka ne mogu da se raziđu, jer su iz istog reda.</li>
          <li><b>Za:</b> spisak podržanih tipova je na jednom mestu i čita se odjednom.</li>
          <li><b>Protiv:</b> telo se ne proverava dok se makro ne pozove.</li>
          <li><b>Protiv:</b> <code>impl Wire for u32</code> se u projektu ne može naći pretragom.</li>
          <li><b>Protiv:</b> uvodi sintaksu koja se drugde u programu ne koristi.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: isti cilj kad zajednički trait postoji. Tamo jedan <code>impl</code> pokriva i tipove kojih još nema, ovde samo one sa spiska.</li>
          <li><a href="../dispatch/index.html"><b>Enum, dyn or generics</b></a>: kad tip nije poznat pri prevođenju, ne pomaže ni funkcija sa parametrom tipa ni makro.</li>
          <li><a href="../extension_trait/index.html"><b>Extension trait</b></a>: <code>Wire</code> je upravo to, svoj trait nad tuđim tipovima.</li>
          <li><a href="../associated_types/index.html"><b>Associated types</b></a>: kako bi trait mogao da kaže da je dužina rezultata za svaki tip druga.</li>
          <li><a href="../../memory/integer_bytes/index.html"><b>Numbers in bytes</b></a>: šta rade <code>to_be_bytes</code> i <code>to_le_bytes</code>.</li><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: red po slučaju bez makroa, i šta se dobije kad makro od svakog reda napravi poseban <code>#[test]</code></li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/macros-by-example.html" target="_blank" rel="noopener">Macros by example</a> u Rust Reference, posebno <a href="https://doc.rust-lang.org/reference/macros-by-example.html#repetitions" target="_blank" rel="noopener">ponavljanja</a> i <a href="https://doc.rust-lang.org/reference/macros-by-example.html#hygiene" target="_blank" rel="noopener">odvojena imena</a>; poglavlje <a href="https://doc.rust-lang.org/book/ch20-05-macros.html" target="_blank" rel="noopener">Macros</a> iz knjige i <a href="https://doc.rust-lang.org/std/primitive.u32.html#method.to_be_bytes" target="_blank" rel="noopener">to_be_bytes</a>.</p>`],
      ],
    },
  });
})();
