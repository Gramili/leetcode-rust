// Summary Ranges: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const opseg = (n) => `${n} ${plural(n, "opseg", "opsega", "opsega")}`;

  // ---------- račun ----------
  const MAX_N = 12, MIN = -2147483648, MAX = 2147483647;
  const range = (x, y) => (x === y ? String(x) : `${x}->${y}`);
  const show = (list) => `[${list.map((t) => `"${t}"`).join(", ")}]`;
  /** Opsezi kao mesta [from, to], oba uključena. */
  const runs = (a) => { const out = []; a.forEach((x, i) => { if (i && a[i - 1] + 1 === x) out.at(-1).to = i; else out.push({ from: i, to: i }); }); return out; };
  const answerOf = (a) => show(runs(a).map((r) => range(a[r.from], a[r.to])));
  /** „10 − (−2)“: negativan broj iza minusa ide u zagradu. */
  const minus = (x, y) => `${x} − ${y < 0 ? `(${y})` : y}`;

  // ---------- crtanje ----------
  const longest = (a) => Math.max(1, ...a.map((x) => String(x).length));
  const needed = (a, size) => (2 * longest(a) + 2) * 0.6 * size + 6; // širina za „a->a“
  const size = (t, w, top) => Math.min(top, Math.floor(((w - 5) / (0.6 * String(t).length)) * 10) / 10);
  const cw = (a) => Math.min(740 / (a.length + 1), Math.max(62, needed(a, 12)));
  const X = (a, i) => (W - a.length * cw(a)) / 2 + i * cw(a), mid = (a, i) => X(a, i) + (cw(a) - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 15 });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(a, i), y, cw(a) - 4, 40, v, { size: size(v, cw(a) - 4, 17), state: look(i) }), label("i" + i, mid(a, i), y - 8, i, { anchor: "middle", size: 11 })]);
  /** Kutija ispod svojih brojeva: opseg je širok koliko brojeva pokriva. */
  const box = (a, { from, to }, y, text, state, at = from) => { const w = (to - from + 1) * cw(a) - 4; return mark.cell("r" + from, X(a, at), y, w, 32, text, { size: size(text, w, 15), state }); };
  const emptyRow = (y, done) => [mark.text("empty", W / 2, y, done ? "[]" : "niz je prazan", { anchor: "middle", size: done ? 22 : 16, cls: done ? "strong" : "label" })];

  // ---------- zadatak ----------
  /** Mesta u redu kad se između brojeva ubace rupe. `gaps` je koliko je rupa već ubačeno. */
  const slots = (a, gaps) => {
    const at = [], holes = [];
    let x = 0;
    a.forEach((v, i) => {
      if (i && a[i - 1] + 1 !== v && holes.length < gaps) holes.push({ i, x: x++, text: v - a[i - 1] === 2 ? a[i - 1] + 1 : "…" });
      at.push(x++);
    });
    return { at, holes, count: x };
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Rupe same iscrtaju opsege", height: 210,
    lead: "Dat je uređen niz različitih brojeva. Zapiši ih sa što manje opsega, tako da svaki broj iz niza bude pokriven, a nijedan drugi ne.",
    frames({ a }) {
      if (!a.length) return [{ say: "Niz sme da bude prazan. Nema nijednog broja, pa nema ni šta da se pokrije." }, { done: true, answer: "[]", say: "Odgovor je <b>prazan spisak</b>, a ne spisak sa praznim opsegom." }];
      const r = runs(a), f = [], gaps = r.length - 1;
      f.push({ gaps: 0, say: `Niz ima ${nums(a.length)}, od najmanjeg ka najvećem, i nijedan se ne ponavlja. Kad se pogleda ovako, ne vidi se šta u njemu <b>nedostaje</b>.` });
      if (gaps) {
        const [x, y] = [a[r[0].to], a[r[1].from]];
        f.push({ gaps: 1, say: `Između ${x} i ${y} nedostaje ${y - x === 2 ? `broj ${x + 1}` : "više brojeva"}. Opseg ${code(`${x}->${y}`)} bi tvrdio da je ${y - x === 2 ? "i on" : "i sve to"} u nizu, a nije. Zato nijedan opseg ne sme da pređe preko rupe.` });
      }
      if (gaps > 1) f.push({ gaps, say: `Ovo su sve rupe: ${gaps}. Svaka je tačno na mestu gde sledeći broj <b>nije</b> za jedan veći od prethodnog.` });
      const one = r.find((s) => s.from === s.to);
      f.push({ gaps, count: true, say: `${gaps ? `Rupe dele niz na ${opseg(r.length)}; ispod svakog piše koliko brojeva ima. Manje ne može, jer se preko rupe ne sme.` : "Rupa nema, pa je dovoljan jedan opseg."} Više bi moglo, ali bi se tada neki presekao bez razloga.` });
      f.push({ gaps, done: true, answer: answerOf(a), say: `Ostaje zapis. Od opsega se pišu samo prvi i poslednji broj.${one ? ` Broj ${a[one.from]} stoji sam, pa se piše ${code(a[one.from])}, a ne ${code(`${a[one.from]}->${a[one.from]}`)}.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      if (!a.length) return emptyRow(100, f.done);
      const s = slots(a, f.gaps), w = Math.min(740 / s.count, Math.max(50, longest(a) * 0.6 * 14 + 10)), x = (i) => (W - s.count * w) / 2 + i * w;
      const out = a.map((v, i) => mark.cell("a" + i, x(s.at[i]), 50, w - 4, 40, v, { size: size(v, w - 4, 17), state: f.done ? "found" : f.count ? "active" : "idle" }));
      for (const h of s.holes) out.push(mark.cell("g" + h.i, x(h.x), 50, w - 4, 40, h.text, { size: size(h.text, w - 4, 15), state: "ghost" }));
      if (f.count) out.push(label("cl", W / 2, 124, "brojeva u opsegu", { anchor: "middle" }));
      if (f.count || f.done) for (const r of runs(a)) {
        const from = x(s.at[r.from]), wide = x(s.at[r.to]) + w - 4 - from, t = f.done ? range(a[r.from], a[r.to]) : r.to - r.from + 1;
        out.push(mark.cell("r" + r.from, from, 136, wide, 34, t, { size: size(t, wide, 16), state: f.done ? "found" : "compare" }));
      }
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Uređen niz različitih celih brojeva treba pretvoriti u najkraći spisak opsega koji pokrivaju <b>tačno</b> te brojeve. Opseg od više brojeva se piše ${code("a->b")}, a jedan broj samo ${code("a")}.</p>
        <pre>[0, 1, 2, 4, 5, 7]      ->  ["0->2", "4->5", "7"]
[0, 2, 3, 4, 6, 8, 9]   ->  ["0", "2->4", "6", "8->9"]
[]                      ->  []</pre>
        <p>Tako se brojevi strana pišu u indeksu knjige („12–15, 18, 21–22“), a datumi na spisku odsustva.</p>`],
      ["Zašto je odgovor samo jedan", `
        <p>Dva susedna broja u nizu mogu da budu u istom opsegu samo ako između njih ništa ne nedostaje, dakle ako je drugi tačno za jedan veći. Ako nije, granica između njih je <b>obavezna</b>. Ako jeste, granica je moguća, ali samo povećava broj opsega.</p>
        <p>Zato nema šta da se bira: najkraći spisak ima granicu baš na svakoj rupi i nigde drugde. Broj opsega je broj rupa plus jedan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 0 do 20 brojeva. Složenost ovde zato skoro da nije važna; merenja u poređenju idu i dalje od te granice da bi se videla razlika.</li>
        <li>Brojevi su bilo koji ${code("i32")}, dakle i najmanji i najveći.</li>
        <li>Uređeni su i bez ponavljanja. Bez toga bi prvo trebalo ${concept("sortiranje", "sortirati")} i izbaciti duplikate.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Poslednji opseg.</b> Iza njega nema rupe koja bi ga zatvorila. Ako se opseg upisuje samo kad se naiđe na rupu, poslednji nikad ne bude upisan.</li>
        <li><b>Broj koji stoji sam.</b> Piše se ${code("7")}, a ne ${code("7->7")}.</li>
        <li><b>Najveći ${code("i32")}.</b> Ako se posle svakog broja računa „sledeći koji očekujem“, za 2147483647 to više ne staje u tip. Primer „Krajevi tipa“ je tu zbog toga.</li>
        <li><b>Razlika umesto zbira.</b> Ni ${code("nums[i] − nums[i − 1] == 1")} nije bezbedno: od 2147483647 do −2147483648 ima 4294967295, dvostruko više nego što ${code("i32")} može da zapiše.</li>
        <li><b>Prazan niz.</b> Čitanje prvog broja bez provere prekida program.</li></ul>`],
    ],
  };

  // ---------- 1. jedan prolaz ----------
  const walk = {
    id: "prolaz", tab: "1. Jedan prolaz", name: "Jedan prolaz", file: "walk", title: "Zatvori opseg kad sledeći nije za jedan veći", height: 240, best: true, technique: ["Grouping consecutive runs", "Two pointers"],
    time: "O(n)", space: "O(1)",
    lead: "<code>start</code> stoji na početku opsega, a <code>end</code> ide broj po broj. Svaki put pita samo jedno: da li je ovaj broj za jedan veći od prethodnog?",
    pro: "Najkraći kod, radi i kad brojevi stižu jedan po jedan", con: "Pročita svaki broj i kad je ceo niz jedan opseg",
    why: [["Zašto ovo", "Jedno poređenje po broju i ništa u memoriji osim odgovora."], ["Kada ne", "Kad su opsezi dugi hiljadama brojeva, skokovi isti odgovor nađu a da ih većinu i ne pročitaju."]],
    frames({ a }) {
      const n = a.length, f = [], done = [];
      if (!n) return [{ done, say: `Petlja ide od 1 do dužine niza, a to je 0. Zato se ne izvrši nijednom.`, hl: ["for end in 1..=nums.len() {"] }, { done, end: 0, last: true, answer: "[]", hl: ["let mut ranges = Vec::new();"], say: `Vraća se spisak kakav je i napravljen: <b>prazan</b>. Poseban uslov za prazan niz nije potreban.` }];
      let start = 0, grown = 0, closed = 0;
      f.push({ start, done: [], hl: ["let mut start = 0;"], say: `Prvi opseg počinje od mesta 0, brojem ${a[0]}. Gde se završava, još se ne zna.` });
      for (let end = 1; end <= n; end++) {
        const p = a[end - 1];
        if (end < n && p + 1 === a[end]) {
          f.push({ start, end, done: [...done], ask: `${p} + 1 = ${a[end]}`, hl: ["if end < nums.len() && nums[end - 1] + 1 == nums[end] {"], say: grown++ === 0 ? `Posle ${p} bi u istom opsegu morao da bude ${p + 1}, i baš on je na mestu ${end}. Opseg se produžava i ništa se ne upisuje, jer kraj može da bude još dalje.` : `${a[end]} je opet za jedan veći. Opseg sada ima ${nums(end - start + 1)}.` });
          continue;
        }
        const r = { from: start, to: end - 1 }, single = start === end - 1, text = range(a[start], p);
        done.push(r);
        const write = single ? `Opseg ima samo jedan broj, pa se piše ${code(text)}.` : `Upisuje se ${code(text)}.`;
        f.push({ start, end, done: [...done], closing: start, ask: end < n ? `${p} + 1 = ${p + 1}, a ne ${a[end]}` : `end = ${n}: iza poslednjeg broja nema ničega`,
          hl: [single ? "first.to_string()" : "format!(\"{first}->{last}\")", ...(end < n ? ["start = end;"] : [])],
          say: end < n ? `${closed++ === 0 ? `Posle ${p} je trebalo da dođe ${p + 1}, a stoji ${a[end]}. Tu je rupa, pa se opseg zatvara na prethodnom broju.` : `Posle ${p} dolazi ${a[end]}, opet rupa.`} ${write} Novi opseg kreće od mesta ${end}.`
            : `<b>Poslednji opseg.</b> Iza broja ${p} nema rupe koja bi ga zatvorila. Zato petlja ide jedno mesto preko kraja, i tu se upiše isto kao i ostali. ${write}` });
        start = end;
      }
      f.push({ start: null, done, last: true, answer: answerOf(a), hl: [], say: `Gotovo: ${opseg(done.length)}. ${n > 1 ? `Svaki par suseda je upoređen jednom, ukupno ${n - 1} ${plural(n - 1, "poređenje", "poređenja", "poređenja")}.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      if (!a.length) return emptyRow(100, f.last);
      const shut = (i) => f.done.some((r) => i >= r.from && i <= r.to);
      const out = row(a, 40, (i) => (f.last ? "found" : f.closing != null && i >= f.closing && i < f.end ? "found" : shut(i) ? "seen" : f.start != null && i >= f.start && i <= (f.end ?? f.start) && f.closing == null ? "active" : i === f.end ? "compare" : "idle"));
      if (f.start != null) out.push(mark.pointer("start", mid(a, f.start), 86, "start", { state: "active" }));
      if (f.end != null) out.push(mark.pointer("end", mid(a, f.end), 86, "end", { state: "compare" }));
      return [...out, strong("ask", 148, f.ask ?? ""), ...f.done.map((r) => box(a, r, 176, range(a[r.from], a[r.to]), f.last || r.from === f.closing ? "found" : "idle"))];
    },
    article: [
      ["Ideja", `<p>Sa ${concept("dva-pokazivaca", "dva pokazivača")} se drži opseg koji je u toku: ${code("start")} je njegov početak, a ${code("end")} prvo mesto koje mu još nije priključeno. Dok je broj na mestu ${code("end")} za jedan veći od prethodnog, opseg raste. Čim nije, zatvara se i počinje sledeći.</p>
        <p>To je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}, samo što umesto „jednak prethodnom“ stoji „za jedan veći od prethodnog“.</p>`],
      ["Zašto se poslednji opseg ne gubi", `
        <p>Opseg se zatvara u dva slučaja: naišla je rupa ili je niz gotov. Najčešća greška je da se drugi zaboravi, jer petlja završi pre nego što se bilo šta upiše. Uobičajena popravka je da se upis ponovi i posle petlje.</p>
        <p>Ovde petlja ide do ${code("nums.len()")} <b>uključivo</b>. Na tom mestu nema broja, pa uslov za produžavanje ne može da bude ispunjen i opseg se zatvori istim redovima kao i svi ostali.</p>`],
      ["Zašto sabiranje ne može da se prelije", `
        <p>${code("nums[end - 1] + 1")} bi se prelilo samo kad bi na mestu ${code("end - 1")} stajao najveći ${code("i32")}. Ali iza njega tada ne može da stoji veći broj, pa je on poslednji u nizu, i ${code("end < nums.len()")} je netačno. Operator ${code("&&")} u tom slučaju desnu stranu i ne računa.</p>
        <p>Zato je redosled uslova važan dvaput: čuva i od čitanja van niza i od prelivanja. Oblik koji posle svakog broja čuva „sledeći očekivani“ nema tu zaštitu i mora da koristi ${code("i64")} ili ${code("checked_add")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: n − 1 poređenje i najviše n upisa. <b>Memorija, O(1)</b> osim odgovora. Većina vremena obično ne odlazi na poređenja, nego na pravljenje teksta; koliko tačno, piše u poređenju.</p>`],
      ["Isto u jednom redu", `
        <p>Biblioteka ima gotovu podelu: ${concept("chunk-by", "chunk_by")} seče niz tamo gde uslov za dva suseda nije ispunjen, i poslednju grupu ne zaboravlja.</p>
        <pre>nums.chunk_by(|a, b| a + 1 == *b)</pre>
        <p>Svaka grupa je ${concept("isecak", "isečak")}, pa ostaju samo njen prvi i poslednji broj. To je isti algoritam, i u stvarnom programu obično najlepši zapis. Ovde je petlja ispisana jer se iz nje vidi gde su zamke.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("{first}->{last}")} u ${concept("format", "format!")} čita promenljive pravo iz teksta. Strelica je običan tekst.</li>
        <li>${code("1..=nums.len()")} je za prazan niz ${code("1..=0")}, opseg bez ijednog broja. Zato prazan niz ne traži poseban uslov.</li>
        <li>${code("if")} je izraz, pa ceo stoji unutar ${code("ranges.push(...)")}.</li></ul>`],
    ],
  };

  // ---------- 2. ključ ----------
  const keys = {
    id: "kljuc", tab: "2. Ključ: vrednost − mesto", name: "Ključ: vrednost − mesto", file: "key_groups", title: "Isti ključ znači isti opseg", height: 280,
    time: "O(n log n)", space: "O(n)",
    lead: "Unutar opsega i vrednost i mesto rastu za jedan, pa se njihova razlika ne menja. Na rupi vrednost preskoči, a mesto ne, i razlika poraste. Ona je zato ime opsega.",
    pro: "Susedi se ne porede, pa radi i tamo gde nema „prethodnog“, kao u SQL-u", con: "Mapa i uređivanje grupa, a redosled je već bio poznat",
    why: [["Prednost", "Svaki broj sam zna kom opsegu pripada."], ["Mana", "Heš mapa gubi redosled koji je niz već imao, pa se grupe uređuju ponovo."]],
    frames({ a }) {
      const n = a.length, f = [], r = runs(a);
      if (!n) return [{ hl: ["for (i, &x) in nums.iter().enumerate() {"], say: "Nema brojeva, pa mapa ostaje prazna." }, { last: true, answer: "[]", hl: ["groups.sort_unstable();"], say: "Od nula grupa nastaje <b>prazan spisak</b>." }];
      f.push({ upto: 0, hl: ["HashMap::new();"], say: `Ispod svakog broja će stajati njegov ključ, a ispod ključeva grupe iz mape: za svaki ključ prvi i poslednji broj.` });
      a.forEach((x, i) => {
        const key = x - i, at = r.find((s) => i >= s.from && i <= s.to), fresh = at.from === i, second = !fresh && at.from === 0 && i === 1;
        f.push({ upto: i + 1, now: i, hl: fresh ? ["let key = i64::from(x) - i as i64;", "groups.entry(key).or_insert((x, x)).1 = x;"] : ["groups.entry(key).or_insert((x, x)).1 = x;"],
          say: i === 0 ? `Broj ${x} na mestu 0: ključ je ${minus(x, 0)} = ${key}. U mapi ga nema, pa nastaje grupa od ${x} do ${x}.`
            : fresh ? `${r.indexOf(at) === 1 ? `Od ${a[i - 1]} do ${x} vrednost je porasla za ${x - a[i - 1]}, a mesto samo za 1. Ključ zato skoči na ${minus(x, i)} = <b>${key}</b>. Skače samo naviše, pa se stari ključ nikad ne vrati.` : `${minus(x, i)} = <b>${key}</b>, opet nov ključ.`} Nova grupa od ${x} do ${x}.`
              : second ? `I vrednost i mesto su porasli za 1: ${minus(x, i)} = ${key}. Ključ je <b>isti</b>, pa broj pripada postojećoj grupi i postaje njen poslednji. Prethodni broj nije ni pogledan.`
                : `${minus(x, i)} = ${key}. Isti ključ, kraj grupe je sada ${x}.` });
      });
      if (r.length > 1) f.push({ upto: n, mixed: true, hl: ["groups.into_values().collect();"], say: `Ključevi više ne trebaju. Mapa grupe daje <b>bilo kojim redom</b>, na primer ovako. Da se odmah ispišu, odgovor bi imao prave opsege na pogrešnim mestima.` });
      f.push({ upto: n, sorted: true, hl: ["groups.sort_unstable();"], say: r.length > 1 ? `Uređuju se parovi (prvi, poslednji). Porede se po prvom broju, a on je kod svake grupe drugačiji.` : `Grupa je samo jedna, pa uređivanje nema šta da promeni.` });
      f.push({ upto: n, last: true, answer: answerOf(a), hl: ["if first == last {"], say: `Na kraju tekst. ${r.some((s) => s.from === s.to) ? "Grupa kojoj su prvi i poslednji isti piše se kao jedan broj." : "Svaka grupa ima bar dva broja, pa su sve sa strelicom."}` });
      return f;
    },
    draw(f, { a }) {
      if (!a.length) return emptyRow(100, f.last);
      const r = runs(a), cur = f.now == null ? null : r.find((s) => f.now >= s.from && f.now <= s.to), out = row(a, 40, (i) => (f.last ? "found" : i === f.now ? "active" : i < f.upto ? "seen" : "idle"));
      out.push(label("kl", W / 2, 106, "ključ = vrednost − mesto", { anchor: "middle" }));
      for (let i = 0; i < f.upto; i++) { const k = a[i] - i, w = cw(a) - 4; out.push(mark.cell("k" + i, X(a, i), 116, w, 30, k, { size: size(k, w, 15), round: true, state: cur && i >= cur.from ? (i === f.now ? "active" : "compare") : "idle" })); }
      out.push(label("gl", W / 2, 182, f.last ? "odgovor" : f.mixed || f.sorted ? "grupe: prvi i poslednji broj" : "mapa: za svaki ključ prvi i poslednji broj", { anchor: "middle" }));
      // Pomešano: drugi deo grupa ispred prvog; ukupna širina ostaje ista.
      const half = Math.ceil(r.length / 2), order = f.mixed ? [...r.slice(half), ...r.slice(0, half)] : r;
      let at = 0;
      for (const s of order) {
        const to = Math.min(s.to, f.upto - 1), place = f.mixed ? at : s.from;
        at += s.to - s.from + 1;
        if (s.from < f.upto) out.push(box(a, { from: s.from, to }, 192, f.last ? range(a[s.from], a[to]) : `${a[s.from]}..${a[to]}`, f.last ? "found" : f.mixed ? "compare" : s === cur ? "active" : "idle", place));
      }
      return out;
    },
    article: [
      ["Ideja", `<p>Neka broj ${code("x")} stoji na mestu ${code("i")}. Sledeći broj istog opsega je ${code("x + 1")} na mestu ${code("i + 1")}, i razlika ${code("x − i")} ostaje ista. Dovoljno je zato svaki broj staviti u grupu po toj razlici, a od grupe pamtiti prvi i poslednji.</p>`],
      ["Zašto dva opsega nikad nemaju isti ključ", `
        <p>Niz je strogo rastući, pa vrednost po koraku poraste bar za 1, a mesto tačno za 1. Razlika zato nikad ne opada. Na rupi poraste vrednost za 2 ili više, i razlika strogo poraste. Kad jednom poraste, ne može da se vrati, pa se stari ključ više ne pojavljuje.</p>
        <p>Sa ponovljenim brojevima to ne bi važilo: za 1, 1 ključ bi opao sa 1 na 0. Zato se duplikati izbacuju pre računanja mesta.</p>`],
      ["Odakle ova ideja", `
        <p>Iz baza podataka, gde se zove „rupe i ostrva“ (${code("gaps and islands")}). U tabeli nema susednog reda dok se redosled ne napravi, ali se redni broj dobija lako:</p>
        <pre>SELECT MIN(x) AS first, MAX(x) AS last
FROM (
    SELECT x, x - ROW_NUMBER() OVER (ORDER BY x) AS island
    FROM nums
) AS t
GROUP BY island
ORDER BY first;</pre>
        <p>Isti postupak, sa dva redna broja, korak po korak pokazuje zadatak ${problem("0180", "consecutive_numbers", "Consecutive Numbers")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> u najgorem slučaju: upisi u mapu su u proseku O(n), a uređivanje grupa O(k log k), gde je k broj opsega, najviše n. <b>Memorija, O(n)</b>: u najgorem slučaju po jedna grupa za svaki broj.</p>`],
      ["Šta je ovde suvišno", `<p>Pošto ključevi idu redom, dovoljno je pamtiti samo poslednju grupu. Tada mapa i uređivanje otpadaju, ali se dobije prethodno rešenje sa težim računom: „isti ključ kao prethodni“ je isto što i „za jedan veći od prethodnog“. Ključ vredi tek kad prethodni nije pri ruci.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("i64-from", "i64::from(x)")}: za najmanji ${code("i32")} na mestu 1 razlika više ne staje u ${code("i32")}.</li>
        <li>${concept("entry", "entry(key).or_insert((x, x)).1 = x")} u jednom redu i pravi grupu i pomera joj kraj. Kod nove grupe drugi upis ponovi istu vrednost.</li>
        <li>${concept("into-values", "into_values")} vraća samo vrednosti, redosledom koji se od pokretanja do pokretanja razlikuje. Na malom primeru ume slučajno da ispadne dobar, pa se greška u testu ne vidi.</li></ul>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const gallop = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi", file: "gallop", title: "Koliko je porasla vrednost, a koliko mesto?", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Da li između dva mesta ima rupe vidi se i bez gledanja u sredinu: ako je vrednost porasla tačno koliko i mesto, rupe nema. Zato kraj opsega sme da se traži skokovima.",
    pro: "Dug opseg prođe za nekoliko desetina čitanja, ma koliko da je dug", con: "Više koda, a kod kratkih opsega nema šta da preskoči",
    why: [["Prednost", "Opseg od milion brojeva traži oko 40 provera umesto milion."], ["Mana", "Ceo niz mora već da bude u memoriji, uređen i bez ponavljanja."]],
    frames({ a }) {
      const n = a.length, f = [], done = [];
      if (!n) return [{ done, hl: ["while start < nums.len() {"], say: "Mesto 0 ne postoji, pa petlja i ne počne." }, { done, last: true, answer: "[]", hl: ["let mut ranges = Vec::new();"], say: "Vraća se <b>prazan spisak</b>." }];
      let start = 0, checks = 0, holes = 0, fine = 0, halves = 0;
      while (start < n) {
        const len = n - start, ok = (at) => a[start + at] - a[start] === at;
        const snap = (o) => f.push({ start, good: 0, checks, done: [...done], ...o });
        let step = 1, good = 0;
        snap({ hl: ["let rest = &nums[start..];"], say: start === 0 ? `Opseg počinje brojem ${a[0]}. Umesto sledećeg po sledećeg, proveriće se mesta na udaljenosti 1, 2, 4, 8, ...` : `Sledeći opseg počinje brojem ${a[start]}, na mestu ${start}. Korak se vraća na 1.` });
        const tell = (at, polovi) => {
          const grew = a[start + at] - a[start], math = `${minus(a[start + at], a[start])} = ${grew}`;
          if (grew === at) return at === 1 ? `Mesto je poraslo za 1, i vrednost za 1. Nema rupe, pa se korak udvostručuje.` : at > 2 && fine++ === 0 ? `Mesto je ${at} dalje, a vrednost je porasla za ${math}. Da je između ijedna rupa, porasla bi više. Zato su <b>svi</b> između u opsegu, i oni koji nisu ni pročitani.` : `${math}, a toliko je i mesto dalje. ${polovi ? "Opseg ide bar dovde." : "I dalje nema rupe."}`;
          return holes++ === 0 ? `Mesto je ${at} dalje, a vrednost je porasla za ${math}. ${grew - at === 1 ? "Višak od 1 znači da tu negde nedostaje jedan broj" : `Višak od ${grew - at} znači da tu negde ${grew - at < 5 ? "nedostaju" : "nedostaje"} ${nums(grew - at)}`}. Kraj opsega je pre ovog mesta.` : `Mesto ${at} dalje, vrednost za ${math}. Ima rupe${at === 1 ? ", i to odmah" : ""}.`;
        };
        while (step < len && ok(step)) { checks++; snap({ good: step, probe: step, checks, hl: ["step *= 2;"], say: tell(step) }); good = step; step *= 2; }
        let bad = Math.min(step, len);
        if (step < len) { checks++; snap({ good, probe: step, bad, checks, hl: ["while step < rest.len() && joined(step) {"], say: tell(step) }); }
        else snap({ good, bad, beyond: step, hl: ["let (mut good, mut bad) = (step / 2, step.min(rest.len()));"], say: `Skok za ${step} bi ${start + step === n ? "pao tačno iza poslednjeg broja" : "izašao iz niza"}. Mesto iza kraja se računa kao „nije u opsegu“.` });
        while (bad - good > 1) {
          const m = (good + bad) >> 1, yes = ok(m); checks++;
          if (yes) good = m; else bad = m;
          const open = halves++ === 0 ? `Kraj je između poslednjeg dobrog i prvog lošeg mesta. Proverava se sredina, ${m} dalje. ` : `Sredina, ${m} dalje. `;
          snap({ good, probe: m, bad, checks, hl: [yes ? "good = middle;" : "bad = middle;"], say: open + tell(m, true) });
        }
        const r = { from: start, to: start + good };
        done.push(r);
        snap({ good, bad, closing: true, done: [...done], hl: [good ? "format!(\"{first}->{last}\")" : "first.to_string()", "start += bad;"], say: `Dobro i loše mesto su sada susedi, pa je kraj poznat. Upisuje se ${code(range(a[r.from], a[r.to]))}${good ? "" : ", bez strelice, jer opseg ima samo jedan broj"}.` });
        start += bad;
      }
      f.push({ start: null, checks, done, last: true, answer: answerOf(a), hl: [], say: `Gotovo, ${checks} ${plural(checks, "provera", "provere", "provera")} za ${nums(n)}. Običan prolaz bi ih imao ${n - 1}. Na ovako kratkom nizu razlika ne znači ništa; kod opsega od milion brojeva je oko 40 prema milion.` });
      return f;
    },
    draw(f, { a }) {
      if (!a.length) return emptyRow(100, f.last);
      const shut = (i) => f.done.some((r) => i >= r.from && i <= r.to), s = f.start, p = f.probe;
      const out = row(a, 40, (i) => (f.last ? "found" : s != null && i >= s ? (f.closing && i <= s + f.good ? "found" : p != null && i === s + p && f.good !== p ? "compare" : i <= s + f.good ? "active" : f.bad != null && i >= s + f.bad ? "dim" : "idle") : shut(i) ? "seen" : "idle"));
      if (s != null) out.push(mark.pointer("start", mid(a, s), 86, "start", { state: "active" }));
      if (s != null && p != null) out.push(mark.pointer("probe", mid(a, s + p), 86, `+${p}`, { state: "compare" }));
      if (s != null && f.beyond) out.push(mark.pointer("probe", mid(a, a.length), 86, `+${f.beyond}`, { state: "compare" }));
      // Dve dužine jedna ispod druge: koliko je dalje mesto, a koliko je porasla vrednost.
      if (s != null && p != null) {
        const grew = a[s + p] - a[s], unit = 36, same = grew === p, wide = Math.min(grew * unit, 500);
        out.push(label("pl", 190, 164, "mesto dalje za", { anchor: "end" }), mark.cell("pb", 204, 146, p * unit, 26, p, { size: 14, state: "idle" }),
          label("vl", 190, 200, "vrednost veća za", { anchor: "end" }), mark.cell("vb", 204, 182, wide, 26, grew, { size: size(grew, wide, 14), state: same ? "active" : "compare" }),
          label("vv", 204, 232, same ? "iste dužine: nema rupe" : "duža traka: negde ima rupe"));
      }
      out.push(label("ch", W - 30, 232, `provera: ${f.checks}`, { anchor: "end" }));
      return [...out, ...f.done.map((r) => box(a, r, 262, range(a[r.from], a[r.to]), f.last || (f.closing && r.from === s) ? "found" : "idle"))];
    },
    article: [
      ["Ideja", `<p>Niz raste bar za 1 po mestu. Od mesta ${code("i")} do mesta ${code("j")} vrednost zato poraste <b>bar</b> za ${code("j − i")}, a tačno za toliko samo ako je svaki korak bio baš 1. Jedno oduzimanje tako odgovara na pitanje o celom delu između, bez čitanja tog dela.</p>
        <p>To je isti ključ kao u drugom rešenju, samo korišćen drugačije: dva mesta imaju istu razliku vrednosti i mesta ako i samo ako su u istom opsegu.</p>`],
      ["Zašto skokovi pa polovljenje", `
        <p>Odgovori „nema rupe od početka do ovog mesta“ idu redom „da, da, da, ne, ne“: kad se rupa jednom pojavi, svako dalje mesto je ima iza sebe. Zato kraj opsega sme da se traži ${concept("binarna-pretraga", "binarnom pretragom")}.</p>
        <p>Polovljenje celog ostatka niza bi za svaki opseg koštalo O(log n), i kad opseg ima jedan broj. ${concept("udvostrucavanje", "Udvostručavanje")} koraka prvo nađe okvir srazmeran opsegu, pa polovi samo unutar njega. Cena zavisi od dužine opsega, a ne od dužine niza.</p>`],
      ["Složenost", `
        <p>Za opseg od L brojeva treba oko 2 · log₂ L provera. Kad je k opsega jednake dužine, ukupno je <b>O(k log(n / k))</b>: jedan opseg od 100.000 brojeva tako traži oko 33 provere.</p>
        <p>Najgori slučaj je <b>O(n)</b>: kad nijedan broj nema suseda, svaki traži jednu neuspelu proveru. Dakle nikad gore od prolaza po redu veličine, a ponekad mnogo bolje. <b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Razlika koja ne staje u ${code("i32")}.</b> Dva broja u istom nizu mogu da budu udaljena preko četiri milijarde. ${concept("abs-diff", "abs_diff")} razliku vraća kao ${code("u32")}, u koji ona uvek staje.</li>
        <li><b>Ponovljeni brojevi.</b> Za 1, 1, 3 mesto poraste za 2 i vrednost za 2, pa provera kaže „nema rupe“, a dvojke nema. Tačnost stoji na tome da se brojevi ne ponavljaju.</li>
        <li><b>Skok iza kraja.</b> ${code("step.min(rest.len())")} postavlja gornju granicu odmah iza poslednjeg broja, i poslednji opseg ne traži poseban slučaj.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&nums[start..]")} je ${concept("isecak", "isečak")}: mesta se unutar njega broje od nule, pa je udaljenost isto što i indeks.</li>
        <li>${code("joined")} je zatvorena funkcija koja pozajmljuje ${code("rest")}. U svakom krugu je nova, jer je i ostatak nov.</li>
        <li>${code("bad - good > 1")}: ${code("good")} je uvek u opsegu, ${code("bad")} nikad. Kad postanu susedi, nema šta više da se pita.</li></ul>`],
    ],
  };

  LC.start({
    number: 228, title: "Summary Ranges", difficulty: "Lako", url: "https://leetcode.com/problems/summary-ranges/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "najduzi-deo",
      summary: "Uređen niz različitih brojeva zapisati najkraćim spiskom opsega a->b koji pokrivaju tačno te brojeve.",
      topics: ["Intervals", "Array"],
      techniques: ["Binary search", "Two pointers", "Grouping consecutive runs", "Hash table", "Doubling"],
      structures: ["HashMap", "Vec"],
      rust: ["abs_diff", "entry", "format!", "i64::from", "into_values", "Slice"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 44 }],
      presets: [
        { label: "Dug, pa sam, pa par na kraju", values: { a: "-2, -1, 0, 1, 2, 3, 4, 5, 7, 10, 11" } },
        { label: "LeetCode 1", values: { a: "0, 1, 2, 4, 5, 7" } },
        { label: "LeetCode 2", values: { a: "0, 2, 3, 4, 6, 8, 9" } },
        { label: "Jedan opseg", values: { a: "3, 4, 5, 6, 7, 8, 9, 10, 11" } },
        { label: "Nijedan nema suseda", values: { a: "1, 3, 5, 8, 13" } },
        { label: "Krajevi tipa", values: { a: "-2147483648, -2147483647, 2147483647" } },
        { label: "Prazan niz", values: { a: "" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (items.length > MAX_N) throw new Error(`niz: za prikaz najviše ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || +s < MIN || +s > MAX)) throw new Error("niz: potrebni su celi brojevi koji staju u i32.");
        const a = items.map((s) => Number(s) + 0);
        if (a.some((x, i) => i && a[i - 1] >= x)) throw new Error("niz: brojevi moraju da rastu i da se ne ponavljaju.");
        if (a.length && (needed(a, 8.5) > 740 / (a.length + 1) || longest(a) * 0.6 * 9 + 10 > 740 / (2 * a.length - 1))) throw new Error("niz: predugačko za prikaz; uzmi manje brojeva ili kraće.");
        return { a };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_N + 1)), gap = rnd(), a = [];
        let x = -15 + Math.floor(rnd() * 20);
        for (let i = 0; i < n; i++) { a.push(x); x += rnd() < gap ? 2 + Math.floor(rnd() * 5) : 1; }
        return { a };
      },
      /** Nezavisno od scena: početak nema prethodnika u skupu, a kraj nema sledbenika. */
      valid({ a }, ans) {
        const set = new Set(a), from = a.filter((x) => !set.has(x - 1)), to = a.filter((x) => !set.has(x + 1));
        return ans === `[${from.map((x, i) => (x === to[i] ? `"${x}"` : `"${x}->${to[i]}"`)).join(", ")}]`;
      },
    },
    scenes: [task, walk, keys, gallop],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["short", "opsezi od 1 do 5 brojeva"], ["singles", "nijedan nema suseda"], ["long", "samo tri opsega"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su do pola milijarde po apsolutnoj vrednosti, i svaki poziv dobija drugačiji niz. U vreme ulazi pravljenje teksta i oslobađanje ulaza i odgovora, jednako za sva rešenja. Zadatak dozvoljava najviše 20 brojeva; veći nizovi su tu samo da se vidi rast.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { short: "kratki opsezi", singles: "bez suseda", long: "tri opsega" }, names = { key_groups: "ključ", gallop: "skokovi" };
        const N = 100000, s = at("short", 20), o = at("singles", 20), l = at("long", 20), big = at("long", N), many = at("short", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((m) => r[m] < r.walk * 0.9).map((m) => `${names[m]}, ${kinds[k]}, n = ${num(r.n)}: ${t(r[m])} prema ${t(r.walk)}`)));
        const part = (k, n) => { const [pairs, text] = bench.borders.find((r) => r.n === n)[k]; return num(Math.max(0, Math.round((1 - pairs / text) * 100))); };
        return `<p>Zadatak dozvoljava najviše 20 brojeva. Za toliko prolaz i skokovi traju ${t(s.walk)} i ${t(s.gallop)} kad su opsezi kratki, ${t(o.walk)} i ${t(o.gallop)} kad nijedan nema suseda, a ${t(l.walk)} i ${t(l.gallop)} kad su tri opsega. Najgori slučaj im je isti, O(n), pa odlučuje jednostavnost: prolaz je kraći i ima manje mesta za grešku.</p>
        <ul><li><b>Gde odlazi vreme:</b> na tekst. Kad se isti prolaz izmeri bez pravljenja teksta, vidi se da za 20 brojeva u kratkim opsezima tekst nosi ${part("short", 20)} % vremena, a za 10.000 takvih ${part("short", 10000)} %. Tek kad su opsega samo tri, a brojeva 10.000, tekst padne na ${part("long", 10000)} %.</li>
        <li><b>Zašto ne ključ:</b> za 20 brojeva ${x(s.key_groups, s.walk)} puta sporije kad su opsezi kratki, a ${x(o.key_groups, o.walk)} puta kad nijedan nema suseda. Tada je svaki broj nova grupa u mapi.</li>
        <li><b>Zašto ne skokovi:</b> ispod granice zadatka nemaju šta da preskoče. Sa 100.000 brojeva u kratkim opsezima traju ${t(many.gallop)}, a prolaz ${t(many.walk)}.</li>
        <li><b>Gde izabrano gubi:</b> kad su opsezi dugi, i to ubedljivo. Tri opsega u ${num(N)} brojeva: skokovi ${t(big.gallop)}, prolaz ${t(big.walk)}, dakle ${x(big.walk, big.gallop)} puta duže. ${loses.length ? `Sve gde je razlika preko 10 %: ${loses.join("; ")}.` : ""}</li></ul>`;
      },
      article: [
        ["Tri pogleda na istu rupu", `
          <table><thead><tr><th>rešenje</th><th>kako vidi rupu</th><th>šta mu treba</th></tr></thead><tbody>
          <tr><td>jedan prolaz</td><td>sledeći nije za jedan veći od prethodnog</td><td>prethodni broj</td></tr>
          <tr><td>ključ</td><td>vrednost − mesto je porasla</td><td>redni broj svakog broja</td></tr>
          <tr><td>skokovi</td><td>vrednost je porasla više nego mesto, na bilo kojoj udaljenosti</td><td>ceo niz u memoriji</td></tr></tbody></table>
          <p>Drugo i treće stoje na istoj činjenici. Ključ je koristi da broj sam kaže kom opsegu pripada, a skokovi da se sredina opsega ne čita.</p>`],
        ["Zašto se razlike u poređenjima ne vide", `
          <p>Za svaki opseg se broj rastavlja na cifre i zauzima se memorija za nov tekst. Pored toga je jedno poređenje dva broja zanemarljivo. Kad je opsega mnogo, sva rešenja rade isti najveći posao, i pametniji način traženja granica nema šta da uštedi.</p>
          <p>Zato se u stvarnom programu ubrzava pravi deo: ispis pravo u jedan zajednički tekst, umesto posebnog teksta za svaki opseg. Zadatak to ne dozvoljava, jer traži spisak.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Uređen spisak u memoriji ili brojevi koji stižu redom:</b> jedan prolaz, obično kao ${concept("chunk-by", "chunk_by")}.</li>
          <li><b>Podaci su u bazi:</b> ključ, kao upit iz drugog rešenja. Ne izvlačiti sve redove da bi se spojili u programu.</li>
          <li><b>Malo dugih opsega u velikom nizu</b> (spisak zauzetih blokova na disku, primljeni paketi): skokovi. Još bolje je ako se opsezi od početka čuvaju kao parovi.</li>
          <li><b>Niz nije uređen ili ima ponavljanja:</b> prvo ${code("sort_unstable")} i ${concept("dedup", "dedup")}, pa bilo šta od ovoga.</li>
          <li><b>Datumi:</b> isto, samo „za jedan veći“ postaje „sledeći dan“. Dan treba pretvoriti u redni broj dana, jer 31. januar i 1. februar nisu susedni kao tekst.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0163", "missing_ranges", "Missing Ranges")} je ista slika u negativu: umesto opsega traži rupe između njih. ${problem("0128", "longest_consecutive", "Longest Consecutive Sequence")} traži samo najduži takav opseg, ali iz neuređenog niza. ${problem("0056", "merge_intervals", "Merge Intervals")} spaja opsege koji su već parovi, i tamo je uslov za spajanje preklapanje, a ne sused.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("chunk_by")} kao posebno rešenje.</b> Isti algoritam kao prvi, samo kraće zapisan.</li>
          <li><b>Skup brojeva.</b> Početak opsega je broj čiji prethodnik nije u skupu, a kraj onaj čiji sledbenik nije. Radi i za neuređen niz, ali ovde uređenost već postoji, a odgovor bi posle morao da se uredi.</li>
          <li><b>Podeli pa vladaj.</b> Prepolovi niz i stani čim je deo bez rupe (ista provera kao kod skokova). Dobitak je isti kao kod skokova, uz rekurziju i spajanje opsega na sredini.</li></ul>`],
      ],
    },
  });
})();
