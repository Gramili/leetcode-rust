// Hash map od nule: ulančavanje, tragovi i vraćanje unazad. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC, { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const keysText = (n) => `${n} ${plural(n, "ključ", "ključa", "ključeva")}`;

  // ---------- ista heš funkcija kao u Rustu ----------
  const MASK = (1n << 64n) - 1n, MUL = 0x9e3779b97f4a7c15n;
  const product = (k) => (BigInt(k) * MUL) & MASK;
  const home = (k, bits) => Number(product(k) >> BigInt(64 - bits));

  // ---------- zajednički crtež ----------
  const OPW = 52, TOP = 118, HEIGHT = 250;
  const opText = (o) => `${{ put: "+", del: "-", get: "?" }[o.kind]}${o.key}`;
  /** Red operacija na vrhu: gotove su prigušene, a trenutna istaknuta. */
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, 380 - (ops.length * OPW) / 2 + i * OPW, 8, OPW - 6, 28, opText(o), { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const slotBox = (i, cap) => { const w = cap === 8 ? 72 : 44; return { x: 380 - (cap * w) / 2 + i * w, w }; };

  /** Tabela sa otvorenim adresiranjem: `slots[i]` je broj, "trag" ili null. */
  const drawOpen = (f, { ops }) => {
    const cap = f.slots.length, m = [...opsRow(ops, f.op), label("what", 380, 68, f.note, { anchor: "middle" })];
    f.slots.forEach((s, i) => {
      const { x, w } = slotBox(i, cap);
      m.push(label(`i${i}`, x + w / 2, TOP - 10, String(i), { anchor: "middle", size: 13 }));
      m.push(mark.cell(`s${i}`, x + 1, TOP, w - 2, 46, s === "trag" ? "✝" : "", { size: 16, state: f.hole === i ? "ghost" : s === "trag" ? "dim" : f.at === i && s == null ? "active" : "idle" }));
      if (typeof s === "number") m.push(mark.cell(`k${s}`, x + 5, TOP + 4, w - 10, 38, String(s), { size: 17, sub: String(home(s, Math.log2(cap))), state: f.look?.[s] ?? "idle" }));
    });
    if (f.at != null) { const { x, w } = slotBox(f.at, cap); m.push(mark.pointer("at", x + w / 2, TOP + 70, f.verb ?? "gleda se")); }
    m.push(label("legend", 380, HEIGHT - 8, `broj ispod ključa je njegovo početno mesto · mesta: ${cap} · ključeva: ${f.slots.filter((s) => typeof s === "number").length}`, { anchor: "middle", size: 13 }));
    return m;
  };

  /** Odgovori na pitanja i broj preostalih ključeva, nezavisno od scena. */
  const expected = (ops) => {
    const set = new Set(), out = [];
    for (const { kind, key } of ops) { if (kind === "put") set.add(key); else if (kind === "del") set.delete(key); else out.push(`${key} ${set.has(key) ? "ima" : "nema"}`); }
    return answer(out, set.size);
  };
  const answer = (out, size) => `${out.length ? out.join(", ") + " · " : ""}u tabeli ${size}`;

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Napravi mapu: ključ → vrednost, bez pretrage cele tabele", height: 400,
    lead: "Niz odmah daje element kad se zna njegov indeks. Hash map od ključa izračuna indeks, pa gleda samo okolinu tog mesta.",
    article: [
      ["Šta treba da ume", `
        <p>Tri operacije nad parovima ključ i vrednost: ${code("insert")} (znak <b>+</b>), ${code("remove")} (znak <b>−</b>) i ${code("get")} (znak <b>?</b>). Ključevi su ovde brojevi ${code("u64")}, i svaki postoji najviše jednom. Na crtežu se vrednost ne vidi: ona stoji uz svoj ključ i svuda putuje sa njim.</p>
        <p>Gotova tabela je u biblioteci, kao ${concept("hashmap", "HashMap")}. Ovde je pitanje kako ona iznutra radi, pa se pravi od običnog ${code("Vec")}-a.</p>`],
      ["Zašto ne direktno po ključu", `
        <p>Kad bi ključ sam bio indeks, svaka operacija bi bila jedno čitanje. To je ${concept("direktno-adresiranje", "direktno adresiranje")}, i odlično je kad su ključevi mali brojevi. Za ključeve od 64 bita bi takva tabela imala 2<sup>64</sup> mesta, pa i za četiri ključa. Druga krajnost je običan spisak: memorije troši tačno koliko treba, ali se za svako pitanje pregleda od početka.</p>`],
      ["Ključno zapažanje", `
        <p>Veliki raspon ključeva može da se <b>sabije</b> na mali broj mesta, ako postoji funkcija koja za isti ključ uvek vrati isto mesto. Tada ni pri traženju ne treba gledati drugde. Cena je što dva različita ključa mogu da dobiju isto mesto. To se zove <b>sudar</b>.</p>
        <p>Sudar ne može da se izbegne boljom funkcijom: čim je mogućih ključeva više nego mesta, neka dva moraju da dele mesto (${concept("golubiji-princip", "Dirihleov princip")}). Zato se hash tabele razlikuju po tome <b>šta rade kad se sudar desi</b>, a ne po tome da li ga imaju. Sledeće tri scene su tri odgovora na to pitanje.</p>`],
      ["Sudari dolaze pre nego što se tabela napuni", `
        <p>U tabeli od 8 mesta već četiri nasumična ključa imaju oko 59 % šanse za bar jedan sudar: 1 − (8 · 7 · 6 · 5) / 8<sup>4</sup>. Isti račun je poznat kao paradoks rođendana. Tabela koja bi se oslanjala na sreću bila bi pogrešna već na ovako malom ulazu.</p>`],
    ],
    frames({ ops }) {
      const keys = [...new Set(ops.filter((o) => o.kind === "put").map((o) => o.key))], last = keys.at(-1), out = [];
      out.push({ mode: "direct", say: `Različitih ključeva je ${keys.length}. Prvi pokušaj je da ključ bude i indeks: 100 mesta za ključeve od 0 do 99. Svako se nađe u jednom koraku, ali je popunjeno samo ${keys.length} od 100 mesta, a za ključeve od 64 bita takva tabela ne bi stala ni u jedan računar.` });
      out.push({ mode: "list", say: `Druga krajnost je spisak bez praznih mesta. Memorije je taman, ali se ključ ${last}, koji je dodat poslednji, nađe tek posle ${keys.length} ${plural(keys.length, "poređenja", "poređenja", "poređenja")}. Na milion ključeva to je milion poređenja.` });
      out.push({ mode: "hash", n: 0, say: "Treći put: samo 8 mesta, i funkcija koja od ključa izračuna jedno od njih. Za isti ključ uvek vrati isto mesto, pa se i pri traženju gleda samo tamo." });
      const seen = {};
      keys.forEach((k, i) => {
        const h = home(k, 3), other = seen[h]?.slice(); (seen[h] ??= []).push(k);
        out.push({ mode: "hash", n: i + 1, say: other ? `Ključ ${k} takođe dobija mesto ${h}, gde ${other.length === 1 ? "je" : "su"} već ${other.join(", ")}. Ovo je sudar. Svi oni moraju da ostanu u tabeli i da se razlikuju.` : `Ključ ${k} dobija mesto ${h}. Funkcija je množenje velikim neparnim brojem i uzimanje najviša tri bita proizvoda.` });
      });
      const hit = Object.values(seen).filter((a) => a.length > 1).length;
      out.push({ mode: "hash", n: keys.length, done: true, answer: expected(ops), say: `${hit ? `Sudar ${hit === 1 ? "je na jednom mestu" : `je na ${hit} mesta`}, iako tabela ${keys.length < 8 ? "nije ni puna" : "ima samo 8 mesta"}.` : "Ovde sudara slučajno nema, ali bi ih devet ključeva u osam mesta imalo sigurno."} Pravilo zato mora da kaže gde ide drugi ključ i kako se posle nalazi. Na ove operacije tačan odgovor je: ${expected(ops)}.` });
      return out;
    },
    draw(f, { ops }) {
      const keys = [...new Set(ops.filter((o) => o.kind === "put").map((o) => o.key))], m = [];
      if (f.mode === "list") {
        m.push(label("cap", 30, 26, "spisak: traži se od početka"));
        keys.forEach((k, i) => m.push(mark.cell(`k${k}`, 30 + i * 58, 60, 52, 40, String(k), { size: 18, sub: `${i + 1}.`, state: i === keys.length - 1 ? "found" : "compare" })));
        return m;
      }
      m.push(label("cap", 30, 26, "svi mogući ključevi, od 0 do 99"));
      const shown = f.mode === "direct" ? keys : keys.slice(0, f.n);
      for (let i = 0; i < 100; i++) m.push(mark.cell(`t${i}`, 30 + i * 7, 40, 7, 26, "", { state: shown.includes(i) ? "found" : keys.includes(i) ? "compare" : "idle" }));
      if (f.mode === "direct") { m.push(label("sum", 30, 100, `zauzeto ${keys.length} od 100 mesta`)); return m; }
      const at = {};
      for (let i = 0; i < 8; i++) m.push(mark.cell(`s${i}`, 30 + i * 88, 170, 84, 30, String(i), { size: 14, state: (f.done ? keys : shown).filter((k) => home(k, 3) === i).length > 1 ? "compare" : "idle" }));
      shown.forEach((k, i) => {
        const h = home(k, 3), n = (at[h] = (at[h] ?? -1) + 1), newest = !f.done && i === shown.length - 1;
        m.push(mark.link(`l${k}`, 30 + k * 7 + 3.5, 68, 30 + h * 88 + 42, 168, { arrow: true, state: newest ? "active" : "idle" }));
        m.push(mark.cell(`k${k}`, 30 + h * 88 + (n % 2) * 42, 206 + Math.floor(n / 2) * 30, 40, 26, String(k), { size: 14, state: newest ? "active" : "idle" }));
      });
      m.push(label("sum", 380, 392, "8 mesta · ispod svakog su ključevi koji su ga dobili", { anchor: "middle" }));
      return m;
    },
  };

  // ---------- 1. Ulančavanje ----------
  const CH = { home: "&self.buckets[home(key, self.bits)]", scan: "bucket.iter().find(", same: "bucket.iter_mut().find(|p| p.0 == key)", push: "bucket.push((key, value));", full: "if self.len > self.buckets.len()", bits: "self.bits += 1;", move: "self.buckets[home(key, self.bits)].push", pos: "bucket.iter().position(|pair| pair.0 == key)?", swap: "bucket.swap_remove(at)" };
  const chaining = {
    id: "ulancavanje", tab: "Ulančavanje", name: "Ulančavanje", file: "chaining", title: "Ulančavanje: svako mesto ima svoj spisak", height: 430,
    time: "O(1) prosečno, O(n) najgore", space: "O(n)",
    lead: "Ključevi koji dobiju isto mesto stoje zajedno u malom spisku. Traži se samo u njemu.",
    pro: "Najjednostavnije: brisanje ne dira nijedno drugo mesto.", con: "Svaki spisak je posebno zauzeta memorija, pa čitanje ide dvaput, na dva kraja memorije.",
    article: [
      ["Ideja", `<p>Tabela je niz spiskova. Ključ bira spisak, a unutar spiska se poredi redom. Ako heš ključeve raspoređuje ravnomerno, n ključeva u n spiskova znači u proseku jedan ključ po spisku, pa je i posao u proseku stalan.</p>`],
      ["Zašto je tačno", `<p>Funkcija ${code("home")} za isti ključ uvek vraća isti broj, dok se veličina tabele ne promeni. Zato ključ može da bude samo u jednom spisku, i dovoljno je pregledati njega. Kad se veličina promeni, ${code("grow")} svaki ključ stavi na njegovo novo mesto pre nego što iko ponovo pita.</p>`],
      ["Rast", `<p>Kad ključeva bude više nego spiskova, tabela se udvostruči. Svaki ključ mora ponovo da se rasporedi, jer mesto zavisi od veličine: sa 8 mesta se uzimaju tri najviša bita, a sa 16 četiri. Zato ključevi sa mesta <i>i</i> odu na 2<i>i</i> ili 2<i>i</i> + 1, i spiskovi se razdele. Jedno takvo dodavanje košta O(n), ali se dešava posle sve dužih pauza, pa je u proseku O(1), kao kod ${code("Vec")}-a (${concept("udvostrucavanje", "udvostručavanje")}).</p>`],
      ["Brisanje", `<p>Red u spisku ne znači ništa, pa se rupa popunjava poslednjim parom (${concept("swap-remove", "swap_remove")}). Nema pomeranja i nijedan drugi spisak se ne menja. To je glavna prednost ulančavanja: brisanje je lokalno.</p>`],
      ["Zamke", `<ul><li><b>Ključ mora da stoji u tabeli.</b> Nije dovoljno zapamtiti samo mesto: u istom spisku su i drugi ključevi, pa se bez poređenja ne zna čija je vrednost.</li>
        <li><b>Prvo proveri da li ključ već postoji.</b> Bez toga bi drugo dodavanje istog ključa napravilo dva para, a brisanje bi uklonilo samo jedan.</li>
        <li><b>Prazan spisak nije besplatan.</b> ${code("Vec")} bez elemenata ne zauzima ništa na heap-u, ali sam zauzima 24 bajta u tabeli: pokazivač, dužinu i kapacitet.</li></ul>`],
      ["Složenost sa brojevima", `<p>Na 1.000 ključeva tabela ima 1.024 spiska, pa je u spisku koji se pregleda u proseku oko jedan ključ. U najgorem slučaju su svi u istom spisku i tada svako pitanje pregleda do 1.000 parova. Taj slučaj je izmeren u <a href="#poredjenje">poređenju</a>, kao „namešteni ključevi“.</p>`],
      ["Detalji u Rustu", `<p>U ${code("grow")} se stara tabela izvadi sa ${code("std::mem::replace")}, jer se iz ${code("&mut self")} ne može samo odneti. ${code("into_iter().flatten()")} zatim prolazi kroz sve spiskove kao kroz jedan niz i usput ih oslobađa.</p>`],
    ],
    frames({ ops }) {
      let bits = 3, b = Array.from({ length: 8 }, () => []), len = 0; const out = [], answers = [];
      const push = (op, say, hl, o = {}) => out.push({ op, b: b.map((x) => [...x]), bits, say, hl, ...o });
      ops.forEach(({ kind, key }, op) => {
        const h = home(key, bits), bucket = b[h], found = bucket.indexOf(key);
        const look = {}; bucket.forEach((k, i) => { if (found < 0 || i <= found) look[k] = i === found ? "found" : "compare"; });
        const where = `Ključ ${key} ima mesto ${h}. `, scan = bucket.length ? `U spisku ${bucket.length === 1 ? "je" : "su"} ${bucket.join(", ")}` : "Spisak je prazan";
        if (kind === "get") {
          answers.push(`${key} ${found >= 0 ? "ima" : "nema"}`);
          push(op, where + (found >= 0 ? `${scan}, i ključ se nađe posle ${found + 1} ${plural(found + 1, "poređenja", "poređenja", "poređenja")}. Ostala mesta se ne gledaju.` : `${scan}, a ključa ${key} nema. Pošto nigde drugde ne sme da bude, odgovor je konačan.`), [CH.home, CH.scan], { at: h, look });
        } else if (kind === "put") {
          if (found >= 0) return push(op, where + `${scan}: ključ već postoji, pa se menja samo vrednost. Broj ključeva ostaje isti.`, [CH.same], { at: h, look });
          push(op, where + `${scan}, dakle ključa još nema. Pre dodavanja to mora da se proveri, ${op === 0 ? "inače bi isti ključ postojao dvaput" : "kao i svaki put"}.`, [CH.same], { at: h, look });
          bucket.push(key); len++;
          push(op, `Ključ ${key} ide na kraj spiska ${h}. ${bucket.length > 1 ? "Sudar je rešen tako što oba ključa dele spisak." : "Za sada je u njemu sam."}`, [CH.push], { at: h, look: { [key]: "active" } });
          if (len > b.length) {
            push(op, `Ključeva je ${len}, a spiskova ${b.length}. Da spiskovi ne bi postajali sve duži, tabela se udvostručuje.`, [CH.full], { all: "compare" });
            const old = b.flat(); bits++; b = Array.from({ length: 1 << bits }, () => []);
            old.forEach((k) => b[home(k, bits)].push(k));
            push(op, `Svi ključevi su ponovo raspoređeni u ${b.length} spiskova. Sa mesta i se prelazi na 2i ili 2i + 1, jer se sada gleda i četvrti bit proizvoda.`, [CH.bits, CH.move], { all: "active" });
          }
        } else {
          if (found < 0) return push(op, where + `${scan}, a ključa ${key} nema, pa nema šta da se briše.`, [CH.pos], { at: h, look });
          push(op, where + `${scan}, i ključ je na mestu ${found} u spisku.`, [CH.pos], { at: h, look });
          const tail = bucket.pop(); if (tail !== key) bucket[found] = tail; len--;
          push(op, tail === key ? `Ključ ${key} je bio poslednji u spisku, pa se samo skine. Druga mesta u tabeli se ne diraju.` : `Rupu popunjava poslednji par iz istog spiska, ključ ${tail}. Druga mesta u tabeli se ne diraju.`, [CH.swap], { at: h, look: tail === key ? {} : { [tail]: "active" } });
        }
      });
      push(ops.length, `Gotovo. U tabeli ${len === 1 ? "ostaje" : "ostaju"} ${keysText(len)}, a najduži spisak ima ${Math.max(...b.map((x) => x.length))}. Toliko najviše košta jedno pitanje.`, [], { answer: answer(answers, len) });
      return out;
    },
    draw(f, { ops }) {
      const cap = f.b.length, m = [...opsRow(ops, f.op), label("what", 380, 62, `${cap} spiskova · ključeva: ${f.b.flat().length}`, { anchor: "middle" })];
      f.b.forEach((bucket, i) => {
        const { x, w } = slotBox(i, cap);
        m.push(mark.cell(`s${i}`, x + 1, 78, w - 2, 28, String(i), { size: 13, state: f.at === i ? "active" : "idle" }));
        bucket.forEach((k, j) => m.push(mark.cell(`k${k}`, x + 4, 112 + j * 34, w - 8, 30, String(k), { size: 16, state: f.all ?? f.look?.[k] ?? "idle" })));
      });
      return m;
    },
  };

  // ---------- 2. Tragovi ----------
  const TB = { none: "Slot::Empty => return None", hit: "Slot::Full(k, _) if k == key => return Some(at)", next: "_ => at = (at + 1) & mask", full: "if (self.used + 1) * 4 > self.slots.len() * 3", walk: "while let Slot::Full(..) = self.slots[at]", put: "self.slots[at] = Slot::Full(key, value);", del: "&mut self.slots[at], Slot::Deleted", fresh: "let fresh = vec![Slot::Empty; 1 << self.bits];", half: "if self.len * 2 >= self.slots.len()", swap: "std::mem::replace(&mut self.slots[at], new)" };
  const BS = { start: "let mut at = home(key, self.bits);", same: "if k == key", hit: "break;", get: "Some(self.slots[self.find(key)]?.1)", swap: "if let Some(pair) = &mut self.slots[at]", full: "if (self.len + 1) * 4 > self.slots.len() * 3", put: "self.len += 1;", take: "self.slots[hole].take()?", home: "let start = home(k, self.bits);", test: "at.wrapping_sub(start) & mask >= back", move: "self.slots[hole] = self.slots[at].take();", grow: "let at = self.find(key);", bigger: "let bigger = vec![None; 1 << self.bits];" };

  /** Korak po korak od početnog mesta do ključa ili praznog. Vraća mesto i da li je ključ nađen. */
  const probe = (slots, key, emit) => {
    const cap = slots.length; let at = home(key, Math.log2(cap)), n = 0;
    for (;;) {
      const s = slots[at], first = n++ === 0 ? `Ključ ${key} ima početno mesto ${at}. ` : at === 0 ? "Posle poslednjeg mesta dolazi nulto. " : "";
      if (s === key) { emit(at, "hit", `${first}Na mestu ${at} je baš ${key}. Pogledanih mesta: ${n}.`, { [key]: "found" }, n); return { at, found: true, n }; }
      if (s == null) { emit(at, "none", `${first}Mesto ${at} je prazno, pa potraga staje: da je ključ ${key} u tabeli, ne bi bio dalje od prvog praznog mesta.`, {}, n); return { at, found: false, n }; }
      emit(at, "next", s === "trag" ? `${first}Na mestu ${at} je trag obrisanog ključa. Tu se ne staje, jer je ${key} možda dodat dok je to mesto bilo zauzeto.` : `${first}Na mestu ${at} je ${s}, a ne ${key}. ${n === 1 ? "To je sudar, i sledi prvo mesto zdesna." : "Dalje udesno."}`, s === "trag" ? {} : { [s]: "compare" }, n);
      at = (at + 1) % cap;
    }
  };

  const tombstones = {
    id: "tragovi", tab: "Tragovi", name: "Tragovi", file: "tombstones", title: "Otvoreno adresiranje, sa tragom na obrisanom mestu", height: HEIGHT,
    time: "O(1) prosečno, O(n) najgore", space: "O(n)",
    lead: "Svi parovi su u samoj tabeli. Ko zatekne zauzeto mesto, ide na prvo slobodno zdesna, a obrisani za sobom ostavlja trag.",
    pro: "Jedan komad memorije, a brisanje je samo promena oznake.", con: "Tragovi se gomilaju i produžavaju potragu, pa tabela povremeno mora da se prepiše i kad ne raste.",
    article: [
      ["Ideja", `<p>Umesto spiskova, sudar se rešava u samoj tabeli: ako je mesto zauzeto, proba se sledeće, pa sledeće. Posle poslednjeg dolazi nulto. To se zove <b>otvoreno adresiranje</b>, a ovaj oblik <b>linearno probanje</b>. Susedna mesta su najčešće u istom redu keš memorije, pa je i nekoliko proba jeftino.</p>`],
      ["Zašto potraga sme da stane na praznom", `<p>Važi jedno pravilo: <b>između početnog mesta ključa i mesta na kome on stoji nema praznih</b>. Pri dodavanju je to očigledno, jer se uzima prvo slobodno. Zato potraga koja naiđe na prazno mesto zna da ključa nema. Sve što menja tabelu mora to pravilo da sačuva.</p>`],
      ["Zašto brisanje ostavlja trag", `<p>Kad bi se obrisano mesto samo ispraznilo, pravilo bi palo: svi koji su preko njega prešli postali bi nevidljivi, iako su u tabeli. Trag kaže „ovde je nešto bilo“: potraga prelazi preko njega, a dodavanje sme da ga iskoristi. Ovo je oblik ${concept("lenjo-brisanje", "lenjog brisanja")}. Šta se desi bez traga vidi se u animaciji u tabu „Dublje“.</p>`],
      ["Zamka: tragovi troše prazna mesta", `<p>U tabeli u koju se stalno dodaje i iz koje se stalno briše, ključeva može da bude malo, a praznih mesta nijedno. Potraga za nepostojećim ključem tada nikad ne bi stala. Zato ${code("used")} broji i pune i tragove, i kad ih je tri četvrtine, tabela se prepiše. Ako je ključeva malo, nova je <b>iste veličine</b>, samo bez tragova. Test ${code("rebuild_without_growth")} to proverava sa 10.000 dodavanja i brisanja.</p>`],
      ["Zamka: na prvi trag, ali ne odmah", `<p>Pri dodavanju se naiđe na trag, i zgodno bi bilo odmah tu upisati ključ. Ali isti ključ možda stoji malo dalje. Zato se prvo traži do praznog mesta, pa tek kad je sigurno da ga nema, uzima se prvi trag.</p>`],
      ["Detalji u Rustu", `<p>Tri moguća stanja mesta su ${code("enum Slot")}, pa ${code("match")} ne dozvoljava da se trag zaboravi. Par od dva broja ${code("u64")} ima 16 bajtova, a sa oznakom stanja 24, zbog poravnanja. Biblioteka oznake drži u posebnom nizu i tako uštedi sedam bajtova po mestu.</p>`],
    ],
    frames({ ops }) {
      let slots = Array(8).fill(null), used = 0; const out = [], answers = [], len = () => slots.filter((s) => typeof s === "number").length;
      const push = (op, at, note, say, hl, look = {}, o = {}) => out.push({ op, slots: [...slots], at, note, say, hl, look, ...o });
      const place = (key) => { let at = home(key, Math.log2(slots.length)); while (typeof slots[at] === "number") at = (at + 1) % slots.length; if (slots[at] == null) used++; slots[at] = key; return at; };
      ops.forEach(({ kind, key }, op) => {
        const title = { put: "dodavanje", del: "brisanje", get: "pitanje" }[kind];
        const r = probe(slots, key, (at, why, say, look, n) => push(op, at, `${title} ${key}, korak ${n}`, say, [TB[why]], look));
        if (kind === "get") { answers.push(`${key} ${r.found ? "ima" : "nema"}`); return; }
        if (kind === "del") {
          if (!r.found) return;
          slots[r.at] = "trag";
          return push(op, r.at, `brisanje ${key}`, `Mesto ${r.at} dobija trag, a ne postaje prazno. Ključevi iza njega ostaju gde jesu, i potraga će i dalje stizati do njih.`, [TB.del], {}, { verb: "trag" });
        }
        if (r.found) return push(op, r.at, `dodavanje ${key}: već postoji`, `Ključ ${key} već postoji, pa se menja samo vrednost.`, [TB.swap], { [key]: "active" }, { verb: "menja se" });
        if ((used + 1) * 4 > slots.length * 3) {
          const old = slots.filter((s) => typeof s === "number"), grows = old.length * 2 >= slots.length;
          push(op, null, `zauzeto ${used} od ${slots.length}, sa tragovima`, `Još jedno zauzeto mesto bi prešlo tri četvrtine tabele. Broje se i tragovi (${used - old.length}), jer i oni produžavaju potragu. Ključeva je ${old.length}, pa je nova tabela ${grows ? "dvaput veća" : "iste veličine, samo bez tragova"}.`, [TB.full, TB.half], Object.fromEntries(old.map((k) => [k, "compare"])));
          slots = Array(slots.length * (grows ? 2 : 1)).fill(null); used = 0; old.forEach(place);
          push(op, null, `nova tabela, ${slots.length} mesta`, "Svaki ključ je ponovo dodat od svog početnog mesta, a tragovi nisu preneti.", [TB.fresh], Object.fromEntries(old.map((k) => [k, "active"])));
        }
        const reuse = slots.includes("trag"), before = used, at = place(key);
        push(op, at, `dodavanje ${key}`, `Ključa sigurno nema, pa ide na prvo mesto bez ključa od početnog ${home(key, Math.log2(slots.length))} nadalje: to je ${at}.${reuse && used === before ? " Tu je bio trag, i sada je iskorišćen." : ""}`, [TB.walk, TB.put], { [key]: "active" }, { verb: "upis" });
      });
      const left = slots.filter((s) => s === "trag").length;
      push(ops.length, null, "kraj", `Gotovo. Ključeva u tabeli: ${len()}, a tragova: ${left}.${left ? " Svaki od njih i dalje produžava neku potragu, sve dok ga neko ne popuni ili se tabela ne prepiše." : ""}`, [], {}, { answer: answer(answers, len()) });
      return out;
    },
    draw: drawOpen,
  };

  // ---------- 3. Vraćanje unazad ----------
  const backshift = {
    id: "unazad", tab: "Vraćanje unazad", name: "Vraćanje unazad", file: "backshift", title: "Otvoreno adresiranje, bez ikakvih tragova", height: HEIGHT, best: true,
    time: "O(1) prosečno, O(n) najgore", space: "O(n)",
    lead: "Traži se isto, ali brisanje popuni rupu ključevima koji su zbog obrisanog stajali dalje. Tabela posle toga izgleda kao da obrisani nikad nije ni dodat.",
    pro: "Nema tragova, pa potraga nikad nije duža nego što mora, i nema prepisivanja bez rasta.", con: "Brisanje prolazi kroz ceo niz zauzetih mesta iza rupe i svakom ponovo računa početno mesto.",
    article: [
      ["Ideja", `<p>Dodavanje i traženje su isti kao sa tragovima. Razlika je samo u brisanju. Rupa se ne obeležava, nego se gleda ko iza nje sme da se vrati. Ko se vrati, ostavi novu rupu, pa se isto pita za ostale, sve do prvog praznog mesta.</p>`],
      ["Ko sme da se vrati", `<p>Ključ na mestu <i>at</i> sme na rupu samo ako rupa nije <b>ispred</b> njegovog početnog mesta, jer ga tamo niko ne bi tražio. Mere se dva rastojanja unazad od ${code("at")}: do početnog mesta i do rupe. Ako je početno mesto bar toliko daleko koliko i rupa, rupa je na putu koji je ključ prešao, i premeštanje je dozvoljeno.</p>
        <p>Rastojanja idu ukrug, pa običan uslov ${code("start <= hole")} nije dovoljan: ključ sa početkom 7 može da stoji na mestu 1. Oduzimanje sa prelivom i maska (${concept("wrapping-add", "wrapping računanje")}) daju tačan broj koraka i preko ivice.</p>`],
      ["Zašto je tačno", `<p>Čuva se isto pravilo: između početnog mesta ključa i njega samog nema praznih. Kad se petlja završi, poslednja rupa ostaje prazna. Za svaki ključ iza nje je provereno da mu ona nije na putu, a iza prvog praznog mesta nijedan put ionako nije prolazio kroz rupu. Zato je svaki ključ i dalje dostupan.</p>
        <p>Testovi puštaju po 200.000 slučajnih operacija kroz ovu tabelu i kroz ${code("HashMap")}, sa malo ključeva (da sudara bude mnogo) i sa više, i porede svaki odgovor.</p>`],
      ["Zašto ne sve za jedno mesto ulevo", `<p>Zamka je pomeriti ceo niz iza rupe. Ključ koji već stoji na svom početnom mestu tada bi otišao ispred njega, i potraga ga ne bi našla. Preko takvog se prelazi, a rupa ga čeka dok se ne nađe neko ko sme. Primer „Jedan ne sme da se pomeri“ pokazuje baš to.</p>`],
      ["Složenost sa brojevima", `<p>Sa najviše tri četvrtine popunjenih mesta, pod pretpostavkom ravnomernog heša, uspešna potraga u proseku gleda do 2,5 mesta, a neuspešna do 8,5 (${code("½(1 + 1/(1 − a)²)")}, Knut). Na pola popunjenoj su to 1,5 i 2,5. Zato vreme ne raste glatko sa brojem ključeva: neposredno pre udvostručavanja je sporije nego posle njega.</p>`],
      ["Detalji u Rustu", `<p>Pošto su stanja samo dva, dovoljan je ${code("Option<(u64, u64)>")}, a ${code("take()")} istovremeno pročita par i ostavi ${code("None")}. ${code("find")} vraća mesto i kad ključa nema: to je prazno mesto na koje on sme da se upiše, pa ga ${code("insert")} odmah koristi. Posle ${code("grow")} to mesto više ne važi i traži se ponovo. Veličina je uvek stepen dvojke, pa je „sledeće ukrug“ jedno sabiranje i maska (${concept("bitmaska", "bitmaska")}).</p>`],
    ],
    frames({ ops }) {
      let slots = Array(8).fill(null); const out = [], answers = [], len = () => slots.filter((s) => s != null).length;
      const push = (op, at, note, say, hl, look = {}, o = {}) => out.push({ op, slots: [...slots], at, note, say, hl, look, ...o });
      const place = (key) => { let at = home(key, Math.log2(slots.length)); while (slots[at] != null) at = (at + 1) % slots.length; slots[at] = key; return at; };
      ops.forEach(({ kind, key }, op) => {
        const title = { put: "dodavanje", del: "brisanje", get: "pitanje" }[kind];
        const r = probe(slots, key, (at, why, say, look, n) => push(op, at, `${title} ${key}, korak ${n}`, say, { hit: [BS.same, BS.hit], none: kind === "get" ? [BS.start, BS.get] : [BS.start], next: [BS.same] }[why], look));
        if (kind === "get") { answers.push(`${key} ${r.found ? "ima" : "nema"}`); return; }
        if (kind === "put") {
          if (r.found) return push(op, r.at, `dodavanje ${key}: već postoji`, `Ključ ${key} već postoji, pa se menja samo vrednost.`, [BS.swap], { [key]: "active" }, { verb: "menja se" });
          if ((len() + 1) * 4 > slots.length * 3) {
            const old = slots.filter((s) => s != null);
            push(op, null, `zauzeto ${old.length} od ${slots.length}`, `Još jedan ključ bi prešao tri četvrtine tabele, a tada nizovi zauzetih mesta naglo postaju dugi. Zato tabela prvo raste na ${slots.length * 2} mesta.`, [BS.full], Object.fromEntries(old.map((k) => [k, "compare"])));
            slots = Array(slots.length * 2).fill(null); old.forEach(place);
            push(op, null, `nova tabela, ${slots.length} mesta`, "Početna mesta zavise od veličine, pa je svaki ključ dodat iznova. I mesto za novi ključ mora ponovo da se nađe.", [BS.bigger, BS.grow], Object.fromEntries(old.map((k) => [k, "active"])));
          }
          const at = place(key);
          return push(op, at, `dodavanje ${key}`, `Ključ ${key} se upisuje na mesto ${at}, prvo prazno od njegovog početnog mesta ${home(key, Math.log2(slots.length))}. Na putu do njega nema praznih, i to pravilo mora stalno da važi.`, [BS.put], { [key]: "active" }, { verb: "upis" });
        }
        if (!r.found) return;
        const cap = slots.length; let hole = r.at, at = (hole + 1) % cap, moved = 0;
        slots[hole] = null;
        push(op, hole, `brisanje ${key}: rupa na ${hole}`, `Ključ ${key} je izvađen i na mestu ${hole} je rupa. Da se ovde stane, oni koji su preko tog mesta prešli više ne bi mogli da se nađu. Zato se gleda redom ko stoji iza nje.`, [BS.take], {}, { hole, verb: "rupa" });
        while (slots[at] != null) {
          const k = slots[at], start = home(k, Math.log2(cap)), far = (at - start + cap) % cap, back = (at - hole + cap) % cap, ok = far >= back;
          if (ok) {
            push(op, at, `ključ ${k}: početak ${start}, rupa ${hole}`, `Ključ ${k} je ${far} ${plural(far, "mesto", "mesta", "mesta")} iza svog početka, a rupa je ${back} levo od njega. Rupa je dakle na njegovom putu, i ${k} sme u nju.`, [BS.home, BS.test], { [k]: "compare" }, { hole });
            slots[hole] = k; slots[at] = null; moved++;
            push(op, hole, `ključ ${k} je prešao na ${hole}`, `Ključ ${k} je sada na mestu ${hole}, bliže svom početku. Rupa je prešla na ${at}, pa se od nje nastavlja.`, [BS.move], { [k]: "active" }, { hole: at, verb: "došao" });
            hole = at;
          } else push(op, at, `ključ ${k}: početak ${start}, rupa ${hole}`, `Ključ ${k} ${far === 0 ? "je na svom početnom mestu" : `je samo ${far} iza svog početka`}, a rupa je ${back} levo od njega. Tamo ga niko ne bi tražio, pa ostaje, a gleda se sledeći.`, [BS.home, BS.test], { [k]: "compare" }, { hole });
          at = (at + 1) % cap;
        }
        push(op, at, `brisanje ${key}: kraj niza`, `Mesto ${at} je prazno, i tu se niz završava. ${moved ? `Vraćenih ključeva: ${moved}` : "Niko nije morao da se vrati"}, a tabela je ista kao da ${key} nikad nije ni bio dodat.`, ["Some(value)"], {}, { verb: "kraj" });
      });
      push(ops.length, null, "kraj", `Gotovo. Ključeva u tabeli: ${len()}, i nema nijednog traga. Svako mesto je ili puno ili stvarno prazno.`, [], {}, { answer: answer(answers, len()) });
      return out;
    },
    draw: drawOpen,
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const LAYOUTS = [["pogodak", "traži se postojeći ključ"], ["promasaj", "traži se ključ kog nema"], ["smena", "najstariji izlazi, novi ulazi"], ["punjenje", "punjenje od prazne tabele"], ["napad", "namešteni ključevi"]];
  const compare = {
    nLabel: "broj ključeva u tabeli", layouts: LAYOUTS,
    benchNote: "Svaki broj je vreme za <b>1.000 operacija</b>, medijana 15 krugova od po najmanje 8 ms, svaki u novom procesu, <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Ključevi i vrednosti su <code>u64</code>, i svaki sledeći poziv pita za drugi, nasumičan ključ. „Smena“ je brisanje i dodavanje, dakle dve operacije. „Namešteni ključevi“ su izabrani tako da svima početno mesto bude isto.",
    verdictTitle: "Izabrano: vraćanje unazad",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), us = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const at = (k, n) => row(bench[k], n), big = 1e6, mid = 1e4;
      const FILES = [["chaining", "ulančavanje"], ["tombstones", "tragovi"], ["backshift", "vraćanje unazad"], ["std", "HashMap"], ["std_fast", "HashMap, isti heš"]];
      const table = (n) => `<table><thead><tr><th>${num(n)} ključeva</th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.filter(([k]) => at(k, n)).map(([k, t]) => `<tr><td>${t}</td>${FILES.map(([f]) => `<td>${us(at(k, n)[f])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brže` : `${r(mine / other)} puta sporije`);
      const losses = (file) => LAYOUTS.flatMap(([k, t]) => bench[k].filter((b) => b[file] < b.backshift * 0.9).map((b) => [t, b])).reduce((m, [t, b]) => m.set(t, [...(m.get(t) ?? []), b]), new Map());
      const listed = (file) => { const m = losses(file); return m.size ? [...m].map(([t, bs]) => `${t} (n = ${bs.map((b) => num(b.n)).join("; ")}; najviše ${r(Math.max(...bs.map((b) => b.backshift / b[file])))} puta)`).join("; ") : "ni u jednom merenju za više od 10 %"; };
      const mem = row(bench.memorija, big), fill = at("punjenje", big), hit = at("pogodak", big), bad = at("napad", mid);
      return `${table(mid)}${table(big)}
        <p>Sva tri rešenja imaju istu složenost, u proseku O(1) i u najgorem slučaju O(n), pa odlučuju merenje i memorija. Vraćanje unazad na milion ključeva traži postojeći ključ ${versus(hit.backshift, hit.chaining)} od ulančavanja, a tabelu puni ${versus(fill.backshift, fill.chaining)}. Po ključu drži ${r(mem.backshift)} bajtova, a ulančavanje ${r(mem.chaining)}. Prema tragovima je brzina slična, ali nema tragova koji se gomilaju, nema prepisivanja bez rasta, i stanja su dva umesto tri.</p>
        <ul><li><b>Gde gubi od ulančavanja:</b> ${listed("chaining")}. Neuspešna potraga mora da stigne do praznog mesta, a u spisku se staje na njegovom kraju, i brisanje iz spiska ne dira nikog drugog.</li>
        <li><b>Gde gubi od tragova:</b> ${listed("tombstones")}.</li>
        <li><b>Gde pobeđuje biblioteka:</b> sa istom heš funkcijom, ${code("HashMap")} je brži od izabranog u ovim merenjima: ${listed("std_fast")}. Po ključu drži ${r(mem.std)} bajtova.</li>
        <li><b>Podrazumevani heš košta:</b> na 10.000 ključeva običan ${code("HashMap")} za postojeći ključ radi ${versus(at("pogodak", mid).std, at("pogodak", mid).std_fast)} od istog sa množenjem. Za tu cenu se dobija otpornost: kad su ključevi namešteni, na 10.000 njih mu treba ${us(bad.std)}, a izabranoj tabeli ${us(bad.backshift)}.</li>
        <li><b>U stvarnom programu</b> uzmi ${code("HashMap")} iz biblioteke. Sopstvena tabela ima smisla kad su ključevi mali brojevi iz poverljivog izvora, a kod mora da bude kratak ili bez zavisnosti.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ulančavanje</th><th>tragovi</th><th>vraćanje unazad</th></tr></thead><tbody>
        <tr><td>mnogo brisanja</td><td>ništa, brisanje je lokalno</td><td>češća prepisivanja</td><td>svako brisanje pregleda niz iza rupe</td></tr>
        <tr><td>velike vrednosti</td><td>prazna mesta ostaju mala</td><td colspan="2">i prazno mesto je veliko, pa vrednosti idu iza ${code("Box")}-a</td></tr>
        <tr><td>tabela skoro puna</td><td>radi i preko 100 %</td><td colspan="2">probe naglo rastu, pa je granica tri četvrtine</td></tr>
        <tr><td>ključ kome je heš skup</td><td>računa se pri rastu</td><td>računa se pri rastu</td><td>računa se i pri svakom brisanju, osim ako se čuva uz ključ</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Linije nisu ravne, iako je složenost u proseku O(1). Dva su razloga. Prvi je memorija: mala tabela stane u keš procesora, a velika ne, pa svako pitanje čeka glavnu memoriju. Drugi je popunjenost: na 10.000 ključeva je otvorena tabela popunjena 61 %, a na 100.000 samo 38 %, jer je neposredno pre toga porasla. Zato veća tabela ponekad ispadne brža od manje.</p>
        <p>Red „namešteni ključevi“ je jedini u kome vreme raste srazmerno broju ključeva. To je onaj najgori slučaj O(n) iz naslova scena, i nije redak ako ključeve bira neko drugi.</p>`],
      ["Zašto je biblioteka brža", `
        <p>Biblioteka koristi tabelu ${code("hashbrown")}, napravljenu po uzoru na SwissTable. Uz mesta drži poseban niz od po jednog bajta: sedam bitova heša, ili oznaka da je mesto prazno. Na x86-64 procesor jednom naredbom uporedi 16 takvih bajtova, pa neuspešna potraga najčešće ne pročita nijedan ključ. Zato tabela sme da bude puna do sedam osmina. Crtež je u tabu „Dublje“.</p>`],
      ["Memorija po ključu", `
        <p>Par ima 16 bajtova. U našim otvorenim tabelama mesto ima 24, a popunjeno je između tri osmine i tri četvrtine mesta, pa na ključ ide od 32 do 64 bajta. Ulančavanje ima 24 bajta po spisku, i još prvi spisak odmah zauzme mesto za četiri para, jer ${code("Vec")} tako raste. Uz to alokator svakom komadu dodaje svoje zaglavlje, što ovo merenje ne broji.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Robin Hood heširanje.</b> Pri dodavanju ključ koji je dalje od svog početka istisne onog koji je bliže. Najduža potraga se skrati, a prosečna ostaje ista. Brisanje je isto vraćanje unazad. To je varijanta izabranog rešenja, sa jednim poređenjem više.</li>
        <li><b>Kvadratno probanje i dvostruko heširanje.</b> Koraci nisu susedna mesta, pa se nizovi ne spajaju, ali svaka proba može da bude nov promašaj u kešu, a vraćanje unazad više ne može ovako, jer ključevi kroz isto mesto prolaze različitim putevima.</li>
        <li><b>Cuckoo.</b> Svaki ključ ima dva moguća mesta, pa je potraga u najgorem slučaju dva čitanja. Dodavanje je složeno i ume da ne uspe.</li>
        <li><b>Ulančavanje preko povezane liste.</b> Ista ideja kao prva scena, a svaki čvor je posebna alokacija; zašto je to sporo vidi se na stranici ${concept("povezana-lista", "Povezana lista")}.</li><li><a href="../../architecture/consistent_hashing/index.html"><b>Consistent hashing</b></a>: ostatak pri deljenju kad su police serveri, a njihov broj se menja.</li><li><a href="../../rust_patterns/hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: šta se desi kad jednaki ključevi imaju različit heš.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const bin = (k, n) => product(k).toString(2).padStart(64, "0").slice(0, n);
  const deep = {
    title: "Hash map iznutra",
    figures: {
      "Od ključa do mesta": {
        label: "četiri ključa deljiva sa 8", height: 270,
        frames: () => [
          { n: 0, say: "Ključevi 8, 24, 40 i 56 su svi deljivi sa 8. Takvi nizovi su česti: adrese, veličine, identifikatori koji rastu po koracima." },
          { n: 1, say: "Najniža tri bita su im ista, 000. Ko mesto bira po njima (ključ po modulu 8), sve četiri stavlja na mesto 0." },
          { n: 2, say: "Množenje velikim neparnim brojem svaki bit ključa prenosi naviše. Najviši bitovi proizvoda zato zavise od svih bitova ključa." },
          { n: 3, say: "Mesto su najviša tri bita proizvoda. Isti ključevi sada dobijaju četiri različita mesta: 7, 6, 5 i 4. Sudar je i dalje moguć, ali više nije pravilo." },
        ],
        draw(f) {
          const m = [label("h1", 80, 24, "ključ", { anchor: "middle" })];
          if (f.n >= 1) m.push(label("h2", 250, 24, "ključ mod 8", { anchor: "middle" }));
          if (f.n >= 2) m.push(label("h3", 450, 24, "početak proizvoda", { anchor: "middle" }));
          if (f.n >= 3) m.push(label("h4", 660, 24, "mesto", { anchor: "middle" }));
          [8, 24, 40, 56].forEach((k, i) => {
            const y = 40 + i * 56;
            m.push(mark.cell(`k${k}`, 40, y, 80, 40, String(k), { size: 18, state: f.n === 0 ? "active" : "idle" }));
            if (f.n >= 1) m.push(mark.cell(`m${k}`, 215, y, 70, 40, String(k % 8), { size: 18, state: f.n === 1 ? "compare" : "dim" }));
            if (f.n >= 2) { const b = bin(k, 12); m.push(mark.cell(`t${k}`, 370, y, 50, 40, b.slice(0, 3), { size: 16, state: "active" }), mark.cell(`r${k}`, 424, y, 120, 40, `${b.slice(3)}…`, { size: 15 })); }
            if (f.n >= 3) m.push(mark.link(`l${k}`, 546, y + 20, 620, y + 20, { arrow: true }), mark.cell(`p${k}`, 625, y, 70, 40, String(home(k, 3)), { size: 18, state: "found" }));
          });
          return m;
        },
      },
      "Zašto obrisano mesto ne sme da bude prazno": {
        label: "ključ koji je u tabeli, a ne može da se nađe", height: 190,
        frames: () => [
          { s: [5, 18, 10, 31], say: "Ključevi 5 i 18 imaju početno mesto 0, a 10 i 31 mesto 1. Svako je uzeo prvo slobodno mesto zdesna, pa je 31 stigao do mesta 3." },
          { s: [5, null, 10, 31], at: 1, say: "Briše se 18 i mesto 1 se samo isprazni. Na prvi pogled ništa drugo nije promenjeno." },
          { s: [5, null, 10, 31], at: 1, lost: true, say: "Sada se traži 31. Njegovo početno mesto je 1, a ono je prazno, pa potraga odmah kaže da ga nema. Ključ je i dalje na mestu 3, ali do njega više ne vodi nijedan put. Isto važi i za 10." },
          { s: [5, 10, 31, null], ok: true, say: "Vraćanje unazad popuni rupu: 10 dolazi na mesto 1, a 31 na mesto 2. Između svakog ključa i njegovog početka opet nema praznih mesta." },
        ],
        draw(f) {
          const m = [label("t", 380, 26, f.lost ? "traži se 31" : f.ok ? "posle vraćanja unazad" : f.at != null ? "18 je obrisan" : "pre brisanja", { anchor: "middle" })];
          for (let i = 0; i < 8; i++) {
            const x = 92 + i * 72, k = f.s[i];
            m.push(label(`i${i}`, x + 36, 58, String(i), { anchor: "middle", size: 13 }), mark.cell(`s${i}`, x + 1, 66, 70, 46, "", { state: f.at === i ? (f.lost ? "compare" : "active") : "idle" }));
            if (k != null) m.push(mark.cell(`k${k}`, x + 5, 70, 62, 38, String(k), { size: 17, sub: String(home(k, 3)), state: f.lost && (k === 31 || k === 10) ? "ghost" : f.ok && k !== 5 ? "found" : "idle" }));
          }
          m.push(label("leg", 380, 172, "broj ispod ključa je njegovo početno mesto", { anchor: "middle", size: 13 }));
          return m;
        },
      },
      "Koliko puna sme da bude": {
        label: "prosečan broj pogledanih mesta kad ključa nema", height: 260,
        frames: () => [[50, "2,5"], [75, "8,5"], [90, "50,5"]].map(([p], i, all) => ({ n: i + 1, say: [
          "Kad je popunjena polovina mesta, neuspešna potraga u proseku pogleda 2,5 mesta. Zauzeta mesta su uglavnom kratki nizovi.",
          "Na tri četvrtine je to 8,5. Nizovi se spajaju: dva susedna niza jedan jedini ključ pretvori u jedan dugačak, a duži niz češće pogodi i sledeći ključ.",
          "Na 90 % je već oko 50. Ušteda memorije je mala, a posao višestruko veći. Zato otvorene tabele sa linearnim probanjem rastu mnogo pre nego što se napune.",
        ][i] })),
        draw(f) {
          const m = [];
          [[50, 2.5, "2,5"], [75, 8.5, "8,5"], [90, 50.5, "50,5"]].slice(0, f.n).forEach(([p, v, t], i) => m.push(
            label(`p${p}`, 30, 62 + i * 70, `${p} % puno`), mark.cell(`b${p}`, 150, 40 + i * 70, v * 10, 36, "", { state: i === f.n - 1 ? "active" : "idle" }), mark.text(`v${p}`, 162 + v * 10, 63 + i * 70, t, { size: 16 })));
          return m;
        },
      },
      "Kako radi HashMap iz biblioteke": {
        label: "po jedan bajt oznake za svako mesto (crtež sa 8 mesta umesto 16)", height: 250,
        frames: () => [
          { n: 0, say: "Pored mesta za parove stoji poseban niz bajtova. Za puno mesto bajt čuva sedam bitova heša, a za prazno posebnu oznaku." },
          { n: 1, say: "Traži se ključ čijih sedam bitova daje 2C. Procesor jednom naredbom uporedi celu grupu bajtova sa 2C. Pogodak je samo na mestu 4." },
          { n: 2, say: "Tek sada se čita par na mestu 4 i poredi se ceo ključ. Ostali parovi nisu ni učitani iz memorije." },
          { n: 3, say: "Za ključ kog nema, recimo sa 51, nijedan bajt se ne poklapa, a u grupi ima praznih mesta. Odgovor „nema“ stiže bez ijednog čitanja para." },
        ],
        draw(f) {
          const tags = ["1F", "·", "63", "07", "2C", "·", "5A", "·"], m = [label("a", 92, 26, f.n === 0 ? "bajtovi oznaka" : `bajtovi oznaka, traži se ${f.n === 3 ? "51" : "2C"}`), label("b", 92, 136, "parovi")];
          tags.forEach((t, i) => {
            const x = 92 + i * 72, free = t === "·";
            m.push(mark.cell(`t${i}`, x, 40, 64, 40, t, { size: 16, state: f.n === 0 ? "idle" : f.n === 3 ? (free ? "found" : "compare") : t === "2C" ? "found" : "compare" }));
            m.push(mark.cell(`p${i}`, x, 150, 64, 60, free ? "" : "par", { size: 14, state: free ? "ghost" : f.n === 2 && t === "2C" ? "active" : f.n === 3 ? "dim" : "idle" }));
          });
          if (f.n === 2) m.push(mark.link("l", 92 + 4 * 72 + 32, 84, 92 + 4 * 72 + 32, 146, { arrow: true, state: "active" }));
          return m;
        },
      },
    },
    article: [
      ["Od ključa do mesta", `
        <p>Posao heš funkcije je da ključeve koji liče razbaca. Ovde je to jedno množenje konstantom ${code("0x9E37_79B9_7F4A_7C15")}, što je 2<sup>64</sup> podeljeno zlatnim presekom i zaokruženo na neparan broj. Pošto je broj neparan, množenje po modulu 2<sup>64</sup> ima inverz, pa različiti ključevi uvek daju različite proizvode. Sudar nastaje tek kad se od proizvoda zadrži samo nekoliko bitova.</p>
        <p>Uzimaju se <b>najviši</b> bitovi, jer se pri množenju prenos kreće naviše: najniži bit proizvoda zavisi samo od najnižeg bita ključa, a najviši od svih. Ko bi uzeo najniže, za ključeve deljive sa 8 opet bi dobio jedno te isto mesto.</p>`],
      ["Zašto obrisano mesto ne sme da bude prazno", `
        <p>Ovo je greška koja se u testovima lako promaši. Dodavanje radi, brisanje radi, a tek neki treći ključ nestane, i to samo ako je ranije bilo sudara. Zato testovi na ovoj stranici koriste mali raspon ključeva: sa 12 mogućih ključeva su nizovi dugi i brisanje stalno pada u njihovu sredinu.</p>`],
      ["Koliko puna sme da bude", `
        <p>Odnos broja ključeva i broja mesta zove se <b>popunjenost</b>. Brojevi na slici su iz formula koje je izveo Donald Knut, i važe za ravnomerno raspoređene ključeve: ½(1 + 1/(1 − a)²) za ključ kog nema, i ½(1 + 1/(1 − a)) za onaj koji postoji. Na 90 % su to 50,5 i 5,5.</p>
        <p>Kod ulančavanja popunjenost sme da pređe i 100 %: na 200 % su u spisku u proseku dva ključa, i ništa se naglo ne pokvari.</p>`],
      ["Rast i zašto je u proseku jeftin", `
        <p>Udvostručavanje prepiše sve ključeve. Ali da bi se tabela sa <i>m</i> mesta napunila, pre toga je moralo da se doda bar 3<i>m</i>/8 novih ključeva. Na svaki od njih zato otpadne stalan broj prepisivanja, najviše dva. To je isti račun kao za <a href="../../memory/vec_growth/index.html">rast Vec-a</a>. Da tabela raste za stalan broj mesta, recimo po 100, ukupan posao bi bio O(n²).</p>
        <p>Prosek ne štiti od jednog sporog poziva: dodavanje koje pokrene rast miliona ključeva ume da traje milisekundama. Ko to ne sme da dozvoli, veličinu zada unapred (${concept("with-capacity", "with_capacity")}).</p>`],
      ["Kako radi HashMap iz biblioteke", `
        <p>Mesto se bira donjim bitovima heša, a oznaka su sedam najviših. Grupa je 16 bajtova na x86-64. Ako nijedan bajt u grupi nije prazan, prelazi se na sledeću grupu, sa sve većim korakom. Dve oznake se slučajno poklope u jednom od 128 slučajeva, pa je suvišno čitanje para retko.</p>
        <p>Brisanje i ovde ponekad mora da ostavi trag, kao u drugoj sceni. Ali ako u okolini već ima praznih mesta, zbog kojih bi svaka potraga ionako stala, mesto odmah postaje prazno. Detalji: <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html">dokumentacija za HashMap</a>.</p>`],
      ["Namešteni ključevi", `
        <p>Naša konstanta je javna i uvek ista, pa svako može da izračuna ključeve koji svi počinju na mestu 0. Dovoljno je pomnožiti 0, 1, 2, 3... njenim inverzom: proizvodi su tada mali brojevi, i svi njihovi najviši bitovi su nule. Test ${code("chosen_keys_share_one_home")} pravi baš takve.</p>
        <p>Ako ključevi stižu spolja (imena polja u zahtevu, na primer), tako može da se obori server. Zato ${code("HashMap")} podrazumevano koristi SipHash sa tajnim, nasumičnim ključem za svaku mapu. Sporiji je, ali se sudari ne mogu unapred izračunati. Kako se menja, piše u ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</p>`],
      ["Prednosti i mane", `
        <table><thead><tr><th>osobina</th><th>hash map</th><th>uređen niz ili stablo</th></tr></thead><tbody>
        <tr><td>traženje jednog ključa</td><td>prosečno O(1)</td><td>O(log n)</td></tr>
        <tr><td>najgori slučaj</td><td>O(n)</td><td>O(log n)</td></tr>
        <tr><td>obilazak po redu, sledeći veći</td><td>ne može</td><td>može</td></tr>
        <tr><td>šta traži od ključa</td><td>${code("Hash + Eq")}</td><td>${code("Ord")}</td></tr></tbody></table>`],
      ["Veze", `
        <p>Gde šta stoji u memoriji kod <code>HashMap</code>-a iz biblioteke crta <a href="../../memory/hash_map_layout/index.html">HashMap in memory</a>. Tabela bez vrednosti je ${concept("hashset", "HashSet")}. Kad ni sami ključevi ne moraju da se čuvaju, nego je dovoljno „verovatno ima“, dolazi se do <a href="../bloom_filter/index.html">Bloom filtera</a>. O tome kada hash tabela pomaže u zadacima govori ${concept("hes-tabela", "Heš tabela")}, a tipična upotreba je <a href="../../problems/leetcode_0001_two_sum/index.html">zadatak 1</a>. Tabela kakvu koristi biblioteka je napravljena od nule na stranici <a href="../swiss_table/index.html"><b>Swiss table</b></a>, a kad se svi ključevi znaju unapred, dovoljan je <a href="../perfect_hash/index.html"><b>Minimal perfect hash</b></a>.</p>`],
    ],
  };

  const POOL = [5, 18, 10, 31, 8, 16, 21, 0, 2, 13, 50, 99];
  LC.start({
    title: "Hash map", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Tabela koja od ključa izračuna mesto, napravljena od običnog Vec-a: šta se radi kad dva ključa dobiju isto mesto, kako se briše i kada raste.",
    input: {
      fields: [{ id: "ops", label: "operacije", size: 44 }],
      presets: [
        { label: "Brisanje usred niza", values: { ops: "+5 +18 +10 +31 -18 ?31 ?18" } },
        { label: "Jedan ne sme da se pomeri", values: { ops: "+5 +18 +7 +13 -5 ?13 ?7" } },
        { label: "Preko kraja tabele", values: { ops: "+8 +16 +5 +21 -8 ?21" } },
        { label: "Tabela raste", values: { ops: "+1 +2 +3 +4 +5 +6 +7 ?5 ?9" } },
        { label: "Spiskovi rastu tek posle osam", values: { ops: "+0 +1 +2 +3 +4 +5 +6 +7 +8 ?8" } },
        { label: "Tragovi bez rasta", values: { ops: "+1 -1 +2 -2 +3 -3 +4 -4 +6 -6 +7 -7" } },
        { label: "Isti ključ dvaput", values: { ops: "+5 +5 -5 ?5" } },
      ],
      parse(v) {
        const parts = v.ops.trim().split(/[\s,]+/).filter(Boolean);
        if (parts.length < 1 || parts.length > 12) throw new Error("Za prikaz treba od 1 do 12 operacija.");
        const ops = parts.map((p) => {
          const m = /^([+\-?])(\d{1,2})$/.exec(p);
          if (!m) throw new Error(`„${p}“: piše se +12 (dodaj), -12 (obriši) ili ?12 (da li postoji), sa ključem od 0 do 99.`);
          return { kind: { "+": "put", "-": "del", "?": "get" }[m[1]], key: Number(m[2]) };
        });
        if (!ops.some((o) => o.kind === "put")) throw new Error("Bar jedna operacija treba da bude dodavanje, recimo +5.");
        return { ops };
      },
      random(rnd) {
        const pick = () => (rnd() < 0.8 ? POOL[Math.floor(rnd() * POOL.length)] : Math.floor(rnd() * 100)), grow = rnd() < 0.3;
        const ops = [{ kind: "put", key: pick() }], n = 1 + Math.floor(rnd() * 12);
        while (ops.length < n) { const x = rnd(); ops.push({ kind: x < (grow ? 0.95 : 0.55) ? "put" : x < 0.8 ? "del" : "get", key: grow ? Math.floor(rnd() * 100) : pick() }); }
        return { ops };
      },
      valid: ({ ops }, ans) => ans === expected(ops),
    },
    scenes: [task, chaining, tombstones, backshift], compare, deep,
  });
})();
