// Find the Index of the First Occurrence in a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = 44, STEP = 50, TY = 58, NY = 138, BY = 222;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const result = (a) => (a < 0 ? "odgovor: -1" : `odgovor: ${a}`);

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const note = (text) => (text ? [mark.text("note", W - 24, 30, text, { anchor: "end", cls: "strong", size: 15 })] : []);
  const formula = (text) => (text ? [mark.text("formula", W / 2, 334, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const left = ({ haystack, needle }) => (W - Math.max(haystack.length, needle.length) * STEP + STEP - C) / 2;
  /** Tekst u gornjem redu i reč ispod njega, poravnata sa mestom `at`. */
  function rows(input, f, textState, wordState) {
    const { haystack, needle } = input, x0 = left(input);
    const m = [...haystack].map((c, i) => mark.cell("t" + i, x0 + i * STEP, TY, C, C, c, { sub: i, size: 21, state: f.answer != null ? (f.answer >= 0 && i >= f.answer && i < f.answer + needle.length ? "found" : "dim") : textState?.(i) ?? "idle" }));
    if (f.at != null) [...needle].forEach((c, j) => {
      const x = x0 + (f.at + j) * STEP;
      // Pri kraju teksta reč može da viri preko ivice scene; taj deo se ne crta.
      if (x >= 0 && x + C <= W) m.push(mark.cell("w" + j, x, NY, C, C, c, { size: 21, state: f.answer != null ? "found" : wordState?.(j) ?? "idle" }));
    });
    return m;
  }
  /** Mali red polja sa natpisom levo: tabele koje neka rešenja pripremaju. */
  function table(label, items, state) {
    const w = 48, x0 = (W - items.length * w) / 2 + 40;
    return [mark.text("tl", x0 - 14, BY + 25, label, { anchor: "end", cls: "label", size: 15 }),
      ...items.map(([c, v], i) => mark.cell("b" + i, x0 + i * w, BY, w - 6, 38, c, { sub: v ?? "", size: c.length > 2 ? 11 : 18, state: state(i) }))];
  }
  const TOO_LONG = (h, w) => `Reč ima ${letters(w.length)}, a tekst samo ${h.length}. Ne može da stane, pa je odgovor odmah -1.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nađi gde se reč prvi put pojavljuje", height: 350,
    lead: "Dati su tekst <code>haystack</code> (plast sena) i reč <code>needle</code> (igla). Vrati mesto na kom reč prvi put počinje u tekstu. Ako je nema, vrati <code>-1</code>.",
    frames({ haystack: h, needle: w }) {
      const ans = h.indexOf(w), f = [];
      f.push({ at: 0, say: `Tekst ima ${letters(h.length)}, a reč ${code(w)} ${letters(w.length)}. Reč treba postaviti ispod teksta tako da se <b>svako</b> slovo poklopi sa onim iznad, bez preskakanja.` });
      let best = null;
      for (let s = 0; s + w.length <= h.length && s !== ans; s++) { let k = 0; while (h[s + k] === w[k]) k++; if (k && (!best || k > best[1])) best = [s, k]; }
      if (best) f.push({ at: best[0], k: best[1], say: `Na mestu ${best[0]} se poklapa ${letters(best[1])} od početka, ali sledeće ne. To nije pogodak. ${ans > best[0] && ans < best[0] + best[1] ? `Zamka: pravi pogodak počinje na mestu ${ans}, dakle <b>unutar</b> dela koji je upravo pročitan. Ko posle neuspeha nastavi iza pročitanog, preskočiće ga.` : "Pitanje je koliko se od pročitanog sme preskočiti."}` });
      const more = ans >= 0 && h.indexOf(w, ans + 1) >= 0;
      f.push({ at: ans >= 0 ? ans : null, answer: ans, text: result(ans), say: ans >= 0 ? `Na mestu ${ans} se poklapaju sva slova, pa je odgovor ${ans}.${more ? ` Ista reč počinje i na mestu ${h.indexOf(w, ans + 1)}, ali se traži prvo pojavljivanje.` : ""} Mesta se broje od nule.` : `Reč ${code(w)} se ne poklapa ni na jednom mestu${w.length > h.length ? ", jer je duža od teksta" : ""}. Tada se vraća -1.` });
      return f;
    },
    draw(f, input) {
      return [counter(`tekst: ${input.haystack.length}, reč: ${input.needle.length}`), ...rows(input, f, (i) => (f.k == null ? "idle" : i >= f.at && i < f.at + f.k ? "found" : i === f.at + f.k ? "compare" : "idle"), (j) => (f.k == null ? "active" : j < f.k ? "found" : j === f.k ? "compare" : "idle")), ...formula(f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>To je ono što radi pretraga u svakom programu za tekst: upišeš reč, a program skoči na prvo mesto gde je nađe. Ovde treba vratiti broj tog mesta.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>haystack = "sadbutsad", needle = "sad"    ->   0
haystack = "leetcode",  needle = "leeto"  ->  -1</pre>
        <p>U prvom primeru reč postoji na dva mesta, 0 i 6. Vraća se prvo. U drugom se poklapaju četiri slova, ali ne i peto.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Oba teksta imaju od 1 do 10.000 slova.</b> Prazna reč se ne pojavljuje, pa ne treba razmišljati šta bi za nju bio odgovor.</li>
        <li><b>Slova su mala engleska.</b> Svako je jedan bajt, pa je mesto u bajtovima isto što i mesto u slovima.</li>
        <li><b>Reč može da bude duža od teksta.</b> To nije zabranjeno, a odgovor je tada -1.</li></ul>`],
      ["Gde je težina zadatka", `
        <p>Rešenje „probaj svako mesto“ je očigledno i tačno. Pitanje je šta se dešava kad se reč <b>skoro</b> poklopi. Ako je pročitano pet hiljada slova i tek poslednje ne valja, da li sve mora iz početka, za jedno mesto dalje?</p>
        <p>Pet rešenja daje pet odgovora:</p>
        <ol><li>Gruba sila: da, kreni iz početka.</li>
        <li>Kotrljajući heš: ne čitaj slova, uporedi po jedan broj za svako mesto.</li>
        <li>Horspul: gledaj s kraja, pa često preskoči celu dužinu reči.</li>
        <li>Knut-Moris-Prat: iz same reči unapred izračunaj koliko pročitanog i dalje važi.</li>
        <li>Ugrađena metoda <code>find</code>: pametna podela reči na dva dela, bez ikakve tabele.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Preskakanje posle delimičnog poklapanja.</b> Za tekst <code>aabaabaaf</code> i reč <code>aabaaf</code> prvi pokušaj stane na petom mestu. Pravi pogodak je na mestu 3, u već pročitanom delu.</li>
        <li><b>Granica petlje.</b> Poslednje moguće mesto je n − m, i ono mora da se proveri. Sa <code>&lt;</code> umesto <code>&lt;=</code> promaši se reč na samom kraju.</li>
        <li><b>Oduzimanje kad je reč duža.</b> Dužine su tipa <code>usize</code>, pa <code>n - m</code> ispod nule prekida program u razvojnom režimu, a u izdanju daje ogroman broj.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Postavi reč na svako mesto i uporedi", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Reč se stavi ispod početka teksta i poredi slovo po slovo. Na prvoj razlici se pomeri za jedno mesto i sve počne iz početka.",
    pro: "Jedan red, bez pripreme; na običnom tekstu razlika se nađe već na prvom slovu", con: "Kad se reč skoro poklapa, ista slova čita iznova na svakom mestu",
    why: [["Prednost", "Nema šta da se pripremi, pa je na tekstu od desetak slova najbrža."], ["Mana", "Sve što je saznala o tekstu zaboravi čim se pomeri."]],
    frames({ haystack: h, needle: w }) {
      const n = h.length, m = w.length, f = [];
      let cmp = 0, explained = false;
      if (m > n) return [{ cmp, at: 0, hl: [".windows(needle.len())"], say: `${TOO_LONG(h, w)} <code>windows</code> tada ne daje nijedan deo.` }, { cmp, answer: -1, text: result(-1), hl: [".map_or(-1, |start| start as i32)"], say: "<code>position</code> nema šta da pregleda i vraća <code>None</code>, a <code>map_or</code> ga pretvara u -1." }];
      f.push({ cmp, at: 0, hl: [".windows(needle.len())"], say: `<code>windows(${m})</code> daje sve uzastopne delove teksta dužine ${m}. Ima ih ${n - m + 1}, od mesta 0 do mesta ${n - m}. Svaki se poredi sa rečju ${code(w)}.` });
      for (let s = 0; s + m <= n; s++) {
        let k = 0;
        while (k < m && h[s + k] === w[k]) k++;
        cmp += Math.min(k + 1, m);
        if (k === m) {
          f.push({ cmp, at: s, k, hl: [".position(|window| window == needle.as_bytes())"], text: `${m} od ${m}`, say: `Mesto ${s}: poklapaju se sva slova. <code>position</code> staje na prvom pogotku.` });
          f.push({ cmp, at: s, answer: s, text: result(s), hl: [".map_or(-1, |start| start as i32)"], say: `Odgovor je ${s}. Ukupno je bilo ${cmp} poređenja slova za tekst od ${letters(n)}.` });
          return f;
        }
        f.push({ cmp, at: s, k, hl: [".position(|window| window == needle.as_bytes())"], text: `poklapa se: ${k}`,
          say: `Mesto ${s}: ${k ? `poklapa se ${letters(k)}, a onda je ${code(h[s + k])} naspram ${code(w[k])}.` : `već prvo slovo je ${code(h[s])} umesto ${code(w[0])}.`} ${k > 1 && !explained ? `Reč se pomera za samo jedno mesto, pa će slova od ${s + 1} do ${s + k} biti pročitana ponovo.` : "Reč se pomera za jedno mesto."}` });
        if (k > 1) explained = true;
      }
      f.push({ cmp, answer: -1, text: result(-1), hl: [".map_or(-1, |start| start as i32)"], say: `Nijedno od ${n - m + 1} mesta ne odgovara. <code>position</code> vraća <code>None</code>, pa je odgovor -1.` });
      return f;
    },
    draw(f, input) {
      const pick = (d) => (f.k == null ? null : d < 0 ? "dim" : d < f.k ? "found" : d === f.k ? "compare" : "idle");
      return [counter(`poređenja slova: ${f.cmp}`), ...rows(input, f, (i) => (f.k == null ? (f.at != null && i < input.needle.length ? "active" : "idle") : i >= f.at + input.needle.length ? "idle" : pick(i - f.at)), (j) => pick(j) ?? "active"), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Reč može da počne na bilo kom mestu od 0 do n − m. Proverimo ih redom. Prvo koje odgovara je i odgovor, jer se ide sleva.</p>
        <p>Pošto se proveravaju sva moguća mesta, ništa ne može da se promaši. Zato je ovo rešenje i dobra provera za ostala.</p>`],
      ["Kada je spora, a kada nije", `
        <p>U običnom tekstu se prvo slovo najčešće ne poklapa, pa se sa skoro svakog mesta ode posle jednog poređenja. Vreme je tada blizu n.</p>
        <p>Najgore je kad se reč stalno <b>skoro</b> poklapa. Tekst <code>aaaaaaaaab</code> i reč <code>aaaab</code> na svakom mestu prođu sva slova a, pa tek na kraju vide razliku. Izaberi taj primer iznad i prati brojač.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>, gde je n dužina teksta, a m dužina reči. Mesta ima n − m + 1, a na svakom najviše m poređenja. Najviše posla ima kad je reč upola kraća od teksta: za 10.000 i 5.000 slova to je oko 25 miliona poređenja.</p>
        <p><b>Memorija, O(1).</b> Prozori su pogledi na tekst, ništa se ne kopira.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/windows.html"><code>windows</code></a> daje preklopljene isečke. Kad je tekst kraći od reči, ne daje nijedan, pa <code>n - m</code> nigde ne mora da se računa.</li>
        <li><code>window == needle.as_bytes()</code> poredi dva isečka. Za bajtove to radi naredba koja obrađuje po više njih odjednom, pa je u stvarnosti brže nego slovo po slovo, kako je prikazano.</li>
        <li><code>position</code> vraća <code>Option&lt;usize&gt;</code>, a <code>map_or(-1, …)</code> spaja oba slučaja u jedan broj.</li></ul>`],
    ],
  };

  // ---------- 2. kotrljajući heš ----------
  const BASE = 31, MOD = 1000000007, add = (h, c) => (h * BASE + c.charCodeAt(0)) % MOD, hashOf = (t) => [...t].reduce(add, 0);
  const rolling = {
    id: "hes", tab: "2. Kotrljajući heš", name: "Kotrljajući heš", file: "rolling_hash", title: "Uporedi jedan broj umesto cele reči", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Svaki deo teksta se sažme u jedan broj, heš. Kad se prozor pomeri, novi heš se dobija iz starog u nekoliko računskih koraka, bez ponovnog čitanja.",
    pro: "U proseku O(m + n); lako se proširi na traženje više reči odjednom", con: "Za svako mesto dva deljenja, a najgori slučaj ostaje O(m · n)",
    why: [["Prednost", "Cena pomeranja ne zavisi od dužine reči."], ["Mana", "Isti heš ne znači isti tekst, pa pogodak mora da se potvrdi slovima."]],
    frames({ haystack: h, needle: w }) {
      const n = h.length, m = w.length, f = [], target = hashOf(w);
      if (m > n) return [{ at: 0, hl: ["if m > text.len()"], say: TOO_LONG(h, w) }, { answer: -1, text: result(-1), hl: ["if m > text.len()"], say: "Ovde je provera obavezna, jer bi <code>text[..m]</code> na kraćem tekstu prekinulo program." }];
      let top = 1; for (let i = 1; i < m; i++) top = (top * BASE) % MOD;
      f.push({ target, at: 0, hl: ["let target = word.iter()"], say: `Reč ${code(w)} se pretvara u broj. Svako slovo se gleda kao cifra u osnovi ${BASE}: dosadašnji broj se pomnoži sa ${BASE} i doda se kod slova. Pamti se ostatak pri deljenju sa 1.000.000.007, da broj ne bi rastao. Rezultat je ${target}.` });
      let hash = hashOf(h.slice(0, m));
      f.push({ target, hash, at: 0, hl: ["let mut hash = text[..m]"], say: `Isti račun za prvih ${letters(m)} teksta daje ${hash}. Samo ovaj prvi prozor se računa od početka.` });
      let said = false;
      for (let s = 0; s + m <= n; s++) {
        if (hash === target) {
          const ok = h.slice(s, s + m) === w;
          f.push({ target, hash, at: s, eq: ok, bad: !ok, hl: ["if hash == target"], text: ok ? "isti heš, ista slova" : "isti heš, a slova nisu ista", say: ok ? `Mesto ${s}: heš je isti. Pošto i različite reči mogu da imaju isti heš, slova se ipak porede, i ista su.` : `Mesto ${s}: heš je isti, ${hash}, ali ${code(h.slice(s, s + m))} nije ${code(w)}. Ovo se zove <b>sudar</b>. Bez provere slova bi ovde bio vraćen pogrešan odgovor.` });
          if (ok) { f.push({ target, hash, at: s, answer: s, text: result(s), hl: ["return start as i32"], say: `Odgovor je ${s}. Slova su poređena samo tamo gde se heš poklopio.` }); return f; }
        } else f.push({ target, hash, at: s, ne: true, hl: ["if hash == target"], text: "heš se razlikuje", say: `Mesto ${s}: heš je različit, pa je i tekst sigurno različit. ${said ? "" : "U ovom smeru zaključak je uvek siguran, i nijedno slovo se ne poredi."}` });
        if (s + m < n) {
          const without = (hash + MOD - (h.charCodeAt(s) * top) % MOD) % MOD, next = add(without, h[s + m]);
          f.push({ target, hash: next, at: s + 1, out: s, in: s + m, hl: ["let without = hash + MOD", "hash = add(without % MOD, next)"], text: `izlazi ${h[s]}, ulazi ${h[s + m]}`, say: said ? `Izlazi ${code(h[s])}, ulazi ${code(h[s + m])}. Novi heš je ${next}.` : `Prozor se kotrlja. Oduzme se udeo slova ${code(h[s])}, koje izlazi, ostatak se pomnoži sa ${BASE} i doda se ${code(h[s + m])}. To je isti broj koji bi se dobio računanjem od početka, ${next}, a posao je isti ma koliko reč bila duga.` });
          hash = next; said = true;
        }
      }
      f.push({ target, answer: -1, text: result(-1), hl: ["for start in 0..=text.len() - m"], say: "Sva mesta su proverena i nijedno nije potvrđeno. Posle petlje se vraća -1." });
      return f;
    },
    draw(f, input) {
      const m = input.needle.length, inside = (i) => i >= f.at && i < f.at + m;
      return [counter(f.target == null ? "" : `traženi heš: ${f.target}`), ...rows(input, f, (i) => (i === f.out ? "compare" : i === f.in ? "found" : f.at != null && inside(i) && f.hash != null ? (f.eq ? "found" : f.bad ? "compare" : "active") : i < f.at ? "dim" : "idle"), () => (f.eq ? "found" : f.bad ? "compare" : "idle")),
        ...(f.hash == null || f.answer != null ? [] : [mark.cell("hash", W / 2 - 180, BY, 160, 42, String(f.hash), { size: 18, sub: "heš prozora", state: f.eq ? "found" : f.bad || f.ne ? "compare" : "active" }), mark.text("rel", W / 2, BY + 28, f.hash === f.target ? "=" : "≠", { anchor: "middle", cls: "strong", size: 24 }), mark.cell("goal", W / 2 + 20, BY, 160, 42, String(f.target), { size: 18, sub: "heš reči", state: f.eq ? "found" : "idle" })]), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Poređenje dva broja je jedan korak, a poređenje dve reči do m koraka. Zato svaki deo teksta dužine m pretvorimo u broj. Ako se brojevi razlikuju, razlikuju se i tekstovi, i ide se dalje.</p>
        <p>Da bi se to isplatilo, broj za sledeći prozor ne sme da se računa od početka. Ovaj je izabran baš tako da može da se popravi. To je <a href="../../concepts/kotrljajuci-hes.html">kotrljajući heš</a>, a ceo postupak se po autorima zove Rabin-Karp.</p>`],
      ["Kako se heš kotrlja", `
        <p>Uzmimo obične cifre i osnovu 10. Prozor <code>314</code> treba da postane <code>141</code>:</p>
        <pre>314 - 3 · 100  =   14     prva cifra izlazi
 14 · 10 + 1  =  141     nova ulazi</pre>
        <p>Sa slovima je isto, samo je osnova 31 umesto 10. Promenljiva <code>top</code> ima ulogu stotine: to je vrednost prvog mesta u prozoru, 31 na stepen m − 1. Računa se jednom.</p>`],
      ["Zašto potvrda mora da postoji", `
        <p>Mogućih reči od sedam slova ima oko osam milijardi, a različitih ostataka samo milijardu. Neke reči zato moraju da dele isti heš. Takav par su <code>telosak</code> i <code>sanumis</code>. Izaberi primer „Sudar heša“ i pogledaj prvo mesto.</p>
        <p>Zbog toga red <code>if hash == target &amp;&amp; …</code> ima dva uslova. Drugi se izvršava samo kad prvi prođe, dakle retko.</p>`],
      ["Složenost", `
        <p><b>Vreme, u proseku O(m + n).</b> Priprema pročita m slova reči i m slova teksta, a svako pomeranje traži stalan broj koraka.</p>
        <p><b>U najgorem slučaju O(m · n)</b>, ako bi se heš lažno poklopio na mnogo mesta. Slučajno se to praktično ne dešava. Ko zna osnovu i modul, može namerno da sastavi takav tekst. Zato se u programima koji primaju tuđe podatke osnova bira nasumično.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>hash + MOD - …</code>: brojevi su bez znaka, pa razlika ne sme da ode ispod nule. Dodavanje modula ne menja ostatak.</li>
        <li>Proizvod <code>hash * BASE</code> je manji od 32 milijarde i staje u <code>u64</code>. U <code>u32</code> ne bi stao.</li>
        <li><code>fold(0, add)</code> prolazi kroz slova i prenosi međurezultat. Isto zatvorenje <code>add</code> koristi se i za reč, i za prvi prozor, i za svako novo slovo.</li>
        <li><code>text.get(start + m)</code> na kraju teksta vraća <code>None</code>, pa poslednji krug prosto nema šta da doda.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Za jednu reč nije: svaki korak ima deljenja, a ona su spora. Prednost se vidi kad se traži <b>mnogo reči iste dužine</b>. Njihovi heševi stanu u skup, i jednim prolazom kroz tekst traže se sve odjednom. Na sličan način rade i programi koji otkrivaju prepisane delove teksta.</p>`],
    ],
  };

  // ---------- 3. Horspul ----------
  const horspool = {
    id: "horspul", tab: "3. Horspul", name: "Horspul", file: "horspool", title: "Pogledaj poslednje slovo i preskoči što više", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Slovo teksta ispod kog je kraj reči govori koliko reč sme da se pomeri. Ako se ono u reči uopšte ne pojavljuje, preskače se cela njena dužina.",
    pro: "Na raznovrsnom tekstu preskoči većinu slova i nikad ih ne pročita", con: "Na ponovljenim slovima se pomera za po jedno mesto, kao gruba sila",
    why: [["Prednost", "Što je reč duža i slova raznovrsnija, to su skokovi veći."], ["Mana", "Najgori slučaj nije ništa bolji od grube sile."]],
    frames({ haystack: h, needle: w }) {
      const n = h.length, m = w.length, f = [], shift = {};
      [...w.slice(0, -1)].forEach((c, i) => (shift[c] = m - 1 - i));
      const of = (c) => shift[c] ?? m, tab = [...Object.entries(shift).map(([c, v]) => [c, v]), ["ostala", m]];
      let cmp = 0, said = false, skip = false;
      f.push({ cmp, tab, at: 0, hl: ["let mut shift = [m; 256]", "shift[usize::from(byte)] = m - 1 - i"], say: `Za svako slovo se unapred zapiše koliko je njegovo poslednje mesto u reči ${code(w)} daleko od kraja. Slova kojih nema dobijaju punu dužinu, ${m}. Poslednje slovo reči se namerno ne upisuje sa tog mesta: pomak bi bio 0 i program bi stajao u mestu.` });
      let s = 0;
      while (s + m <= n) {
        let k = 0;
        while (k < m && h[s + k] === w[k]) k++;
        cmp += Math.min(k + 1, m);
        if (k === m) {
          f.push({ cmp, tab, at: s, k, hl: ["if window == word"], text: `${m} od ${m}`, say: `Mesto ${s}: prozor je jednak reči.` });
          f.push({ cmp, tab, at: s, answer: s, text: result(s), hl: ["return start as i32"], say: `Odgovor je ${s}. Nijedno ranije mesto nije moglo da bude pogodak, jer svaki skok preskače samo mesta na kojima se to slovo sigurno ne bi poklopilo.` });
          return f;
        }
        const c = h[s + m - 1], by = of(c), known = shift[c] != null;
        f.push({ cmp, tab, at: s, k, last: s + m - 1, use: known ? c : "ostala", hl: ["if window == word", "start += shift[usize::from(window[m - 1])]"], text: `slovo ${c}: pomeri za ${by}`,
          say: `Mesto ${s}: prozor nije jednak reči. Na njegovom kraju je slovo ${code(c)}. ${known ? `${said ? "" : "Da bi reč odgovarala na nekom sledećem mestu, ispod njega mora da dođe isto takvo slovo iz reči. "}Najbliže se dobija pomeranjem za ${by}.` : `${c === w[m - 1] ? "U reči ga nema nigde osim na samom kraju" : "U reči ga nema"}, pa nijedan prozor koji ${c === w[m - 1] ? "ga ima pre kraja" : "ga sadrži"} ne može da odgovara. Preskače se ${places(by)}.${skip ? "" : " Većina preskočenih slova se nikad ne pročita."}`}` });
        if (known) said = true; else skip = true;
        s += by;
      }
      f.push({ cmp, tab, answer: -1, text: result(-1), hl: ["while let Some(window) = text.get(start..start + m)"], say: `${m > n ? TOO_LONG(h, w) + " " : `Sledeći prozor bi počeo na mestu ${s} i izašao iz teksta. `}<code>get</code> vraća <code>None</code>, petlja se završava, a odgovor je -1.` });
      return f;
    },
    draw(f, input) {
      const m = input.needle.length;
      return [counter(`poređenja slova: ${f.cmp}`), ...rows(input, f, (i) => (f.k == null ? "idle" : i === f.last ? "active" : i < f.at ? "dim" : i < f.at + f.k ? "found" : i === f.at + f.k && f.k < m ? "compare" : "idle"), (j) => (f.k == null ? "idle" : j < f.k ? "found" : j === f.k ? "compare" : "idle")),
        ...table("pomak", f.tab, (i) => (f.tab[i][0] === f.use ? "active" : f.k == null && f.answer == null ? "idle" : "dim")), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Gruba sila se posle neuspeha pomera za jedno mesto. Ovde se prvo pita da li to ima smisla.</p>
        <p>Pogledaj slovo teksta koje je iznad poslednjeg slova reči. Posle malog pomeranja ono će biti iznad nekog ranijeg slova reči. Ako tamo nije isto takvo slovo, pomeranje je uzaludno. Zato se odmah skače na prvo koje može da uspe.</p>`],
      ["Tabela pomaka", `
        <p>Za reč <code>ranje</code>, dužine 5, rastojanja od kraja su:</p>
        <pre>r 4    a 3    n 2    j 1    sva ostala 5</pre>
        <p>Ako se slovo ponavlja, važi njegovo <b>poslednje</b> mesto, jer daje najmanji pomak. Veći bi mogao da preskoči pravi pogodak. Petlja ide sleva, pa kasniji upis sam zamenjuje raniji.</p>`],
      ["Zašto ništa ne preskoči", `
        <p>Recimo da je pomak 4, a da je pogodak ipak bio za 2 mesta dalje. Tada bi slovo sa kraja prozora stajalo iznad reči, dva mesta pre njenog kraja, i bilo jednako slovu na tom mestu. Ali onda bi u tabeli za njega pisalo najviše 2. To je protivrečnost, pa takav pogodak ne postoji.</p>`],
      ["Složenost", `
        <p><b>Najbolje je bolje od linearnog</b>, oko n / m koraka: pročita se jedno slovo, pa se preskoči cela reč. Zato pretraga može da bude brža kad je reč duža.</p>
        <p><b>U najgorem slučaju O(m · n).</b> Za tekst <code>aaaaaaaaab</code> i reč <code>aaaab</code> pomak slova a je 1, a svako poređenje ide skoro do kraja. Pomaže tek pravi, složeniji Bojer-Murov algoritam, koji čuva još jednu tabelu.</p>
        <p><b>Memorija, O(1).</b> Tabela uvek ima 256 brojeva, koliko i mogućih bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[m; 256]</code> je niz stalne dužine na steku, popunjen brojem m. Bajt kao indeks ne može da izađe iz njega. To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>.</li>
        <li><code>while let Some(window) = text.get(…)</code> spaja dve stvari: uzima prozor i proverava da li on postoji.</li>
        <li><code>word[..m - 1]</code> je bezbedno jer reč ima bar jedno slovo.</li></ul>`],
    ],
  };

  // ---------- 4. KMP ----------
  const borders = (w) => { const b = [0]; for (let i = 1, l = 0; i < w.length; i++) { while (l && w[i] !== w[l]) l = b[l - 1]; if (w[i] === w[l]) l++; b[i] = l; } return b; };
  const kmp = {
    id: "kmp", tab: "4. Knut-Moris-Prat", name: "Knut-Moris-Prat", file: "kmp", title: "Tekst se čita samo jednom, bez vraćanja", height: 350,
    time: "O(m + n)", space: "O(m)",
    lead: "Kad poklapanje stane, pročitani deo teksta je poznat: to je početak same reči. Zato se unapred može izračunati koliko od njega i dalje vredi.",
    pro: "Linearno i u najgorem slučaju; tekst može da stiže slovo po slovo", con: "Traži pomoćni niz, a na običnom tekstu ne preskače ništa",
    why: [["Prednost", "Mesto u tekstu nikad ne ide unazad, pa tekst ne mora ni da se čuva."], ["Mana", "Svako slovo teksta se pročita, i kad je očigledno da ne odgovara."]],
    frames({ haystack: h, needle: w }) {
      const f = [], m = w.length, b = Array(m).fill(null);
      let cmp = 0, len = 0, fall = false, same = false;
      b[0] = 0;
      f.push({ cmp, b: [...b], build: true, hl: ["let mut border = vec![0; word.len()]"], say: `Prvo se proučava sama reč ${code(w)}. Za svaki njen početak se traži koliko se slova sa <b>njegovog</b> početka ponavlja na njegovom kraju. Za jedno slovo je to 0, jer se ceo deo ne računa.` });
      for (let i = 1; i < m; i++) {
        let back = [];
        while (len && w[i] !== w[len]) { cmp++; back.push(len); len = b[len - 1]; }
        cmp++;
        const ok = w[i] === w[len];
        if (ok) len++;
        b[i] = len;
        f.push({ cmp, b: [...b], build: true, i, len, hl: back.length ? ["len = border[len - 1]", "border[i] = len"] : ok ? ["if word[i] == word[len]", "border[i] = len"] : ["border[i] = len"], text: `${w.slice(0, i + 1)}: ${len ? w.slice(0, len) : "ništa"}`,
          say: `${back.length ? `Slovo ${code(w[i])} ne produžava poklapanje dužine ${back[0]}, pa se probaju kraća. ` : ""}${len ? `Deo ${code(w.slice(0, i + 1))} počinje i završava se sa ${code(w.slice(0, len))}, pa se upisuje ${len}.` : `Deo ${code(w.slice(0, i + 1))} nema nijedan početak koji mu je i kraj. Upisuje se 0.`}${len && !same ? " Taj broj će kasnije reći koliko slova ne mora ponovo da se poredi." : ""}` });
        if (len) same = true;
      }
      let k = 0;
      f.push({ cmp, b: [...b], at: 0, i: 0, k: 0, start: true, hl: ["let mut matched = 0"], say: "Tabela je gotova. Sada se čita tekst, slovo po slovo. <code>matched</code> je broj slova reči koja se trenutno poklapaju." });
      for (let i = 0; i < h.length; i++) {
        while (k && h[i] !== w[k]) {
          cmp++;
          const keep = b[k - 1];
          f.push({ cmp, b: [...b], at: i - k, i, k, bad: true, use: k - 1, hl: ["while matched > 0 && byte != word[matched]", "matched = border[matched - 1]"], text: `${k} → ${keep}`,
            say: `Na mestu ${i} je ${code(h[i])}, a treba ${code(w[k])}. ${fall ? "" : `Pročitano ${code(w.slice(0, k))} nije propalo. `}Tabela za ${letters(k)} kaže ${keep}${keep ? `: kraj pročitanog je ${code(w.slice(0, keep))}, a tako počinje i reč. Ta slova već stoje na pravom mestu, pa se reč samo pomeri` : ", dakle ništa od pročitanog ne može da bude početak reči"}.${fall ? "" : ` Mesto u tekstu ostaje ${i}.`}` });
          fall = true; k = keep;
        }
        cmp++;
        const ok = h[i] === w[k], at = i - k;
        if (ok) k++;
        f.push({ cmp, b: [...b], at, i, k, hit: ok, miss: !ok, hl: ok ? ["if byte == word[matched]"] : ["for (i, byte) in haystack.bytes().enumerate()"], text: `matched = ${k}`, say: ok ? `Slovo ${code(h[i])} na mestu ${i} se poklapa. Za sada ${letters(k)}.` : `Slovo ${code(h[i])} na mestu ${i} nije ni prvo slovo reči. Ide se na sledeće.` });
        if (k === m) {
          f.push({ cmp, b: [...b], at: i + 1 - k, answer: i + 1 - k, text: result(i + 1 - k), hl: ["return (i + 1 - matched) as i32"], say: `Poklopilo se svih ${letters(m)}. Poslednje je na mestu ${i}, pa je početak ${i} + 1 − ${m} = ${i + 1 - k}. Ukupno je bilo ${cmp} poređenja, zajedno sa pravljenjem tabele.` });
          return f;
        }
      }
      f.push({ cmp, b: [...b], answer: -1, text: result(-1), hl: ["for (i, byte) in haystack.bytes().enumerate()"], say: `Tekst je pročitan do kraja, a cela reč se nijednom nije poklopila. Odgovor je -1.${m > h.length ? " Za predugačku reč nije potrebna posebna provera." : ""}` });
      return f;
    },
    draw(f, input) {
      const { needle: w } = input;
      return [counter(`poređenja slova: ${f.cmp}`), ...note(f.build ? "1. tabela za reč" : "2. čitanje teksta"),
        ...rows(input, f, (i) => (f.build ? "dim" : f.start ? "idle" : i === f.i ? (f.hit ? "found" : "compare") : i > f.i ? "idle" : i >= f.at ? "found" : "dim"), (j) => (f.start ? "idle" : f.bad ? (j < f.k ? "found" : j === f.k ? "compare" : "idle") : f.miss && j === 0 ? "compare" : j < f.k ? "found" : "idle")),
        ...table("border", [...w].map((c, i) => [c, f.b[i]]), (j) => (f.build ? (f.i == null ? (j ? "idle" : "active") : j > f.i ? "idle" : f.len && (j < f.len || j > f.i - f.len) ? "found" : j === f.i ? "active" : "seen") : j === f.use ? "active" : "dim")), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Recimo da se od reči <code>aabaaf</code> poklopilo pet slova, a šesto nije. Znamo tačno šta piše u tekstu: <code>aabaa</code>. Nema potrebe da se to čita ponovo.</p>
        <p>Pitanje je samo da li unutar tih pet slova može da počinje novi pogodak. Može ako se kraj pročitanog poklapa sa početkom reči. Ovde je to <code>aa</code>: i na kraju i na početku. Dva slova su dakle već potvrđena, i poredi se odmah treće.</p>
        <p>Odgovor zavisi samo od reči, ne i od teksta. Zato može da se izračuna unapred.</p>`],
      ["Tabela border", `
        <p>Deo teksta koji je istovremeno njegov početak i njegov kraj, a nije ceo, zove se <b>granica</b> (engleski <i>border</i>). Tabela za svaki početak reči čuva dužinu najduže:</p>
        <pre>a a b a a f
0 1 0 1 2 0</pre>
        <p>Zašto najduža, a ne bilo koja? Zato što najduža znači najmanje pomeranje. Kraća bi mogla da preskoči pogodak.</p>`],
      ["Tabela se pravi istim postupkom", `
        <p>Reč se poredi sama sa sobom, pomerenom za jedno mesto. Ako se granica dužine <code>len</code> ne može produžiti sledećim slovom, sledeći kandidat je najduža granica <b>te granice</b>, a ona je već u tabeli: <code>border[len - 1]</code>. Zato obe petlje u kodu izgledaju isto. Detaljnije na stranici <a href="../../concepts/kmp.html">Knut-Moris-Pratov algoritam</a>.</p>`],
      ["Zašto je linearno", `
        <p>Unutrašnja petlja <code>while</code> može da napravi više koraka za jedno slovo, pa složenost nije očigledna. Posmatraj <code>matched</code>. Svako slovo teksta ga poveća najviše za 1, a svaki krug petlje <code>while</code> ga smanji bar za 1. Pošto ne ide ispod nule, smanjenja ukupno ne može da bude više nego povećanja, dakle najviše n.</p>
        <p><b>Vreme, O(m + n).</b> Za tekst od 10.000 i reč od 5.000 slova najviše oko 30.000 poređenja, prema 25 miliona kod grube sile. <b>Memorija, O(m)</b>, za tabelu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja uzima <code>haystack.bytes()</code> redom i nikad ne traži ranije slovo. Isti kod bi radio i kad tekst stiže sa mreže, deo po deo.</li>
        <li>Uslov <code>matched &gt; 0</code> mora da bude prvi: bez njega bi <code>matched - 1</code> otišlo ispod nule.</li>
        <li><code>word[matched]</code> ne može da izađe iz reči, jer se funkcija završava čim <code>matched</code> dostigne njenu dužinu.</li></ul>`],
    ],
  };

  // ---------- 5. ugrađeno: Two-Way ----------
  /** Početak i period najvećeg kraja reči, isto kao maximal_suffix u biblioteci. */
  function suffix(w, greater) {
    let l = 0, r = 1, o = 0, p = 1;
    while (r + o < w.length) {
      const a = w[r + o], b = w[l + o];
      if (greater ? a > b : a < b) { r += o + 1; o = 0; p = r - l; }
      else if (a === b) { if (o + 1 === p) { r += o + 1; o = 0; } else o++; }
      else { l = r; r++; o = 0; p = 1; }
    }
    return [l, p];
  }
  function split(w) {
    const a = suffix(w, false), b = suffix(w, true), [crit, p] = a[0] > b[0] ? a : b;
    const short = w.slice(0, crit) === w.slice(p, p + crit);
    return { crit, short, period: short ? p : Math.max(crit, w.length - crit) + 1, set: new Set(short ? w.slice(0, p) : w) };
  }
  const LINE = ["haystack.find(&needle)"];
  const builtIn = {
    id: "ugradjeno", tab: "5. Ugrađeno find", name: "Ugrađeno find", file: "built_in", best: true, technique: [], title: "Jedan poziv, a unutra algoritam Two-Way", height: 350,
    time: "O(m + n)", space: "O(1)",
    lead: "Standardna biblioteka već ima ovu pretragu. Kod je jedan red, a animacija prikazuje šta se dešava unutra: reč se preseče na dva dela, pa se prvo poredi desni.",
    pro: "Linearno u najgorem slučaju, bez dodatne memorije, i preskače kad može", con: "Postupak je teško napisati samostalno, a dokaz je dug",
    why: [["Prednost", "Spaja dobre strane ostalih: ne vraća se kao KMP, preskače kao Horspul, a ne pravi tabelu."], ["Mana", "Na razgovoru za posao ili kad je cilj vežba, jedan poziv ne pokazuje kako pretraga radi."]],
    frames({ haystack: h, needle: w }) {
      const n = h.length, m = w.length, f = [], { crit, short, period, set } = split(w);
      const L = w.slice(0, crit), R = w.slice(crit);
      let at = 0, mem = 0, cmp = 0; const seen = {};
      f.push({ cmp, at: 0, plain: true, hl: LINE, say: "Na strani programa ovo je jedan poziv. Sve što sledi radi standardna biblioteka. Prikazani su isti koraci koje ona pravi, jer su zanimljiviji od samog poziva." });
      f.push({ cmp, at: 0, crit, hl: LINE, text: crit ? `${L} | ${R}` : `| ${R}`, say: `Reč se prvo preseče${crit ? ` na levi deo ${code(L)} i desni ${code(R)}` : ". Ovde je rez na samom početku, pa je levi deo prazan, a desni cela reč"}. Mesto reza nije proizvoljno: bira se tako da razlika u desnom delu odmah dozvoli veliko pomeranje. ${short ? `Reč se ponavlja na svakih ${places(period)}, i to se pamti.` : `Kad razlika bude u levom delu, sme se preskočiti ${places(period)}.`}` });
      while (at + m <= n) {
        const tail = h[at + m - 1];
        if (!set.has(tail)) {
          f.push({ cmp, at, crit, last: at + m - 1, hl: LINE, text: `slova ${tail} nema u reči: pomeri za ${m}`, say: `Mesto ${at}: poslednje slovo prozora je ${code(tail)}, a njega u reči nema. Preskače se cela dužina, ${m}.${seen.skip ? "" : " Skup slova reči staje u jedan broj od 64 bita, pa je ova provera gotovo besplatna."}` });
          seen.skip = true; at += m; mem = 0; continue;
        }
        const from = short ? Math.max(crit, mem) : crit;
        let i = from;
        while (i < m && h[at + i] === w[i]) { i++; cmp++; }
        if (i < m) {
          cmp++;
          const by = i - crit + 1;
          f.push({ cmp, at, crit, good: [from, i], bad: i, mem, hl: LINE, text: `razlika u desnom delu: pomeri za ${by}`, say: `Mesto ${at}: ${i > from ? `u desnom delu se poklapa ${letters(i - from)}, pa razlika` : "desni deo se razlikuje već na prvom proverenom slovu"}${i > from ? ` na mestu ${at + i}` : `, na mestu ${at + i}`}. Reč se pomera za ${by}${seen.right ? "." : ", tačno iza mesta razlike merenog od reza. Zbog načina na koji je rez izabran, nijedan kraći pomak ne bi mogao da uspe. Levi deo nije ni pogledan."}` });
          seen.right = true; at += by; mem = 0; continue;
        }
        const low = short ? mem : 0;
        let j = crit - 1;
        while (j >= low && h[at + j] === w[j]) { j--; cmp++; }
        if (j >= low) {
          cmp++;
          f.push({ cmp, at, crit, good: [j + 1, m], bad: j, mem, hl: LINE, text: `razlika u levom delu: pomeri za ${period}`, say: `Mesto ${at}: desni deo se poklapa. Levi se proverava zdesna nalevo i razlikuje se na mestu ${at + j}. Pomera se za ${places(period)}${short ? `, koliko iznosi period reči. Posle toga je prvih ${letters(m - period)} već potvrđeno, pa se ne čita ponovo.` : "."}` });
          at += period; mem = short ? m - period : 0; continue;
        }
        f.push({ cmp, at, crit, good: [0, m], mem, hl: LINE, text: "oba dela se poklapaju", say: `Mesto ${at}: poklapa se desni deo${crit > low ? ", pa i levi" : ""}. Reč je nađena.${mem ? ` Prvih ${letters(mem)} je bilo poznato od ranije.` : ""}` });
        f.push({ cmp, at, answer: at, text: result(at), hl: LINE, say: `<code>find</code> vraća <code>Some(${at})</code>, a <code>map_or</code> iz toga vadi broj ${at}. Poređenja slova teksta je bilo ${cmp}.` });
        return f;
      }
      f.push({ cmp, answer: -1, text: result(-1), hl: LINE, say: `${m > n ? TOO_LONG(h, w) : "Reč više ne staje do kraja teksta."} <code>find</code> vraća <code>None</code>, a <code>map_or</code> daje -1.` });
      return f;
    },
    draw(f, input) {
      const m = input.needle.length, x0 = left(input);
      const st = (j) => (f.good ? (j === f.bad ? "compare" : j >= f.good[0] && j < f.good[1] ? "found" : j < (f.mem || 0) ? "seen" : "idle") : null);
      const cut = f.crit != null && f.at != null && f.answer == null ? x0 + (f.at + f.crit) * STEP - (STEP - C) / 2 : null;
      return [counter(`poređenja slova: ${f.cmp}`),
        ...rows(input, f, (i) => (i === f.last ? "compare" : i < f.at ? "dim" : i < f.at + m ? st(i - f.at) ?? "idle" : "idle"), (j) => st(j) ?? (f.plain ? "active" : f.last != null ? "idle" : j < f.crit ? "seen" : "active")),
        ...(cut == null ? [] : [mark.link("cut", cut, NY - 8, cut, NY + C + 34, { state: "compare" }), ...(f.crit ? [mark.text("ln", cut - 10, NY + C + 28, "levi", { anchor: "end", cls: "label", size: 15 })] : []), mark.text("rn", cut + 10, NY + C + 28, "desni", { cls: "label", size: 15 })]),
        ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>KMP je linearan, ali traži tabelu dužine reči. Horspul preskače, ali može da padne na O(m · n). Algoritam Two-Way (dva smera) ima obe dobre osobine, i to bez tabele. Objavili su ga Krošmor i Peren (Crochemore, Perrin) 1991. godine, a koristi ga i standardna biblioteka Rusta.</p>
        <p>Ime je dobio po redosledu čitanja. Reč se preseče na dva dela. Desni se poredi sleva nadesno, a tek kad se ceo poklopi, levi se poredi zdesna nalevo.</p>`],
      ["Zašto baš taj rez", `
        <p>Svaka reč ima period: najmanji pomak posle kog se poklapa sama sa sobom. Za <code>aabaaf</code> je to cela dužina, a za <code>ababab</code> je 2. Svaka reč ima i mesto, zvano <b>kritično</b>, na kom se ni u neposrednoj okolini ne vidi ponavljanje kraće od tog perioda.</p>
        <p>Ako se reč preseče tu, važe dva pravila:</p>
        <ul><li>Razlika na k-tom slovu desnog dela dozvoljava pomak za k. Kraći pomak bi značio ponavljanje kraće od perioda, a njega na tom mestu nema.</li>
        <li>Razlika u levom delu dozvoljava pomak za ceo period, ili bar za donju granicu koju biblioteka lako izračuna.</li></ul>
        <p>Rez se nalazi tako što se uporede dva najveća kraja reči po abecedi, jednom u običnom, a jednom u obrnutom redosledu slova. To je linearan posao sa nekoliko brojeva i bez niza.</p>`],
      ["Dodatak za preskakanje", `
        <p>Pre svakog poređenja biblioteka pogleda poslednje slovo prozora. Ako ga u reči sigurno nema, preskače celu dužinu, kao Horspul. Skup slova je zapisan u 64 bita jednog broja. Zato je na raznovrsnom tekstu metoda mnogo brža od n koraka.</p>
        <p>Izaberi primer „Veliki skokovi“ i uporedi broj kadrova ovde i kod KMP-a.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>, i u najgorem slučaju. Desni deo se nikad ne vraća unazad, a kad se zbog perioda pomeri malo, zapamćeni deo se ne čita ponovo.</p>
        <p><b>Memorija, O(1).</b> Nekoliko brojeva, bez obzira na dužinu reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/str-find.html"><code>find</code></a> vraća <code>Option&lt;usize&gt;</code>. Mesto se broji u <b>bajtovima</b>. Za engleska slova je to isto što i redni broj slova, a za naša ne bi bilo.</li>
        <li><code>&amp;needle</code> je tipa <code>&amp;String</code>, i to je dozvoljeno. <code>find</code> prima i jedan znak, niz znakova, pa i uslov.</li>
        <li>Ovako radi u verziji 1.91. Dokumentacija garantuje rezultat, a ne i postupak.</li></ul>`],
      ["Da li se ovo računa kao rešenje", `
        <p>LeetCode ga prihvata, i u stvarnom programu je to jedini razuman izbor. Ali zadatak postoji zbog vežbe. Ako neko na razgovoru za posao traži da pretragu napišeš bez gotove metode, očekuje grubu silu, a kao nastavak <a href="#kmp">KMP</a>. Two-Way napamet ne očekuje niko.</p>`],
    ],
  };

  LC.start({
    number: 28, title: "Find the Index of the First Occurrence in a String", difficulty: "Lako", url: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/",
    meta: {
      date: "2026-12-13",
      card: "tekst-u-tekstu",
      summary: "Nađi gde se data reč prvi put pojavljuje u tekstu.",
      topics: ["Strings"],
      techniques: ["Brute force", "Rolling hash", "Knuth-Morris-Pratt", "Direct addressing"],
      structures: ["String"],
      rust: ["windows", "str::find", "as_bytes", "while let", "enumerate"],
    },
    input: {
      fields: [{ id: "haystack", label: "haystack", size: 16 }, { id: "needle", label: "needle", size: 9 }],
      presets: [
        { label: "Pogodak u pročitanom delu", values: { haystack: "aabaabaaf", needle: "aabaaf" } },
        { label: "LeetCode 1", values: { haystack: "sadbutsad", needle: "sad" } },
        { label: "LeetCode 2: nema ga", values: { haystack: "leetcode", needle: "leeto" } },
        { label: "Najgore za grubu silu", values: { haystack: "aaaaaaaaab", needle: "aaaab" } },
        { label: "Veliki skokovi", values: { haystack: "dobroprogram", needle: "gram" } },
        { label: "Sudar heša", values: { haystack: "telosaksanumis", needle: "sanumis" } },
        { label: "Ponavljanje u reči", values: { haystack: "ababacababab", needle: "ababab" } },
        { label: "Reč duža od teksta", values: { haystack: "more", needle: "moreuz" } },
      ],
      parse(v) {
        const haystack = v.haystack.trim().replace(/"/g, ""), needle = v.needle.trim().replace(/"/g, "");
        for (const [name, t, max] of [["haystack", haystack, 14], ["needle", needle, 8]]) {
          if (!/^[a-z]+$/.test(t)) throw new Error(`${name}: potrebno je bar jedno slovo, i to samo mala engleska.`);
          if (t.length > max) throw new Error(`${name}: za prikaz je dozvoljeno najviše ${max} slova.`);
        }
        return { haystack, needle };
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * 3), word = (n) => Array.from({ length: n }, () => "abc"[Math.floor(rnd() * k)]).join("");
        const haystack = word(1 + Math.floor(rnd() * 14)), m = 1 + Math.floor(rnd() * 8), at = Math.floor(rnd() * haystack.length);
        return { haystack, needle: rnd() < 0.5 ? haystack.slice(at, at + m) : word(m) };
      },
      /** Nezavisno od scena: ugrađena pretraga iz JavaScripta. */
      valid: ({ haystack, needle }, ans) => ans === haystack.indexOf(needle),
    },
    scenes: [task, brute, rolling, horspool, kmp, builtIn],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["repeat", "aaa…ab"], ["random", "nasumična slova"], ["two_letters", "samo a i b"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Reč je uvek na samom kraju teksta. U prvom rasporedu je dugačka kao pola teksta, u drugom ima 10, a u trećem 20 slova (kod najkraćih tekstova najviše pola teksta). Zadatak dozvoljava najviše 10.000 slova; duži tekstovi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: ugrađeno find",
      verdict(bench, num) {
        const at = (layout, n = 10000) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => round(v / 1000);
        const w = at("repeat"), r = at("random"), t = at("two_letters"), x = (row, f) => round(row[f] / row.built_in);
        const faster = [["brute_force", "gruba sila"], ["horspool", "Horspul"], ["kmp", "KMP"]].filter(([f]) => t[f] < t.built_in);
        return `<p>Samo dva rešenja su linearna i u najgorem slučaju: KMP i ugrađeno <code>find</code>. Ugrađeno uz to ne traži dodatnu memoriju. Za 10.000 slova je ${x(w, "kmp")} puta brže od KMP-a u najgorem rasporedu, a ${x(r, "kmp")} puta na nasumičnim slovima.</p>
        <ul><li><b>Zašto ne gruba sila:</b> na tekstu aaa…ab joj za 10.000 slova treba ${us(w.brute_force)} µs, prema ${us(w.built_in)} µs. To je ${x(w, "brute_force")} puta sporije, a odnos raste sa dužinom.</li>
        <li><b>Zašto ne kotrljajući heš:</b> deljenje u svakom koraku košta. Na nasumičnim slovima je ${x(r, "rolling_hash")} puta sporiji${r.rolling_hash > r.brute_force ? ", sporiji čak i od grube sile" : ""}.</li>
        <li><b>Zašto ne Horspul:</b> na nasumičnim slovima je odličan, ali je u najgorem rasporedu spor kao gruba sila.</li>
        <li><b>Zašto ne KMP:</b> ista složenost, ali uz pomoćni niz i bez preskakanja. Ako pretragu moraš da napišeš bez gotove metode, ovo je pravi izbor.</li>
        <li><b>Gde izabrano gubi:</b> ${faster.length ? `na tekstu samo od slova a i b. Za 10.000 slova traži ${us(t.built_in)} µs, a ${faster.map(([f, name]) => `${name} ${us(t[f])} µs`).join(", ")}. ` : ""}I na tekstu od desetak slova je najbrža gruba sila, jer nema nikakvu pripremu.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje pamti", `
          <p>Razlika među rešenjima je u tome šta urade sa onim što su već saznala:</p>
          <ul><li><b>Gruba sila</b> zaboravi sve.</li>
          <li><b>Kotrljajući heš</b> pamti jedan broj koji opisuje ceo prozor.</li>
          <li><b>Horspul</b> pamti rastojanja slova u reči i koristi jedno slovo teksta.</li>
          <li><b>KMP</b> pamti kako se reč preklapa sama sa sobom, i koristi sve pročitano.</li>
          <li><b>Two-Way</b> pamti samo mesto reza i period, dakle dva broja.</li></ul>`],
        ["Najgori slučaj nije čest, ali postoji", `
          <p>Pogledaj raspored „aaa…ab“. Linije grube sile i Horspula imaju dvostruko veći nagib od ostalih: deset puta duži tekst znači oko sto puta duže vreme. Na kratkim tekstovima to se ne vidi, jer poređenje dva isečka obrađuje po više bajtova odjednom.</p>
          <p>U tekstu na prirodnom jeziku se takav ulaz ne pojavljuje. Ali pojavljuje se u podacima sa dugim nizovima nula, u genetskim zapisima, i kod svakoga ko namerno želi da uspori program. Zato standardna biblioteka bira algoritam sa garancijom.</p>`],
        ["Kako veličina azbuke menja redosled", `
          <p>Na nasumičnim slovima prednjače Horspul i ugrađeno <code>find</code>, jer uglavnom naiđu na slovo kog nema u reči, i preskoče deset mesta odjednom. KMP pročita svako slovo.</p>
          <p>Kad postoje samo dva slova, oba su u reči, pa takvih skokova nema. Delimična poklapanja su česta, a njihov ishod procesor teško pogađa. Rešenja koja tada rade više posla po koraku gube prednost, a jednostavna petlja grube sile se pokaže iznenađujuće dobro.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Stvaran program:</b> ugrađeno <code>find</code>, bez razmišljanja.</li>
          <li><b>Razgovor za posao:</b> gruba sila, pa KMP kao nastavak.</li>
          <li><b>Tekst stiže deo po deo i ne čuva se:</b> KMP, jer nikad ne traži ranije slovo.</li>
          <li><b>Mnogo reči iste dužine odjednom:</b> kotrljajući heš sa skupom traženih heševa.</li>
          <li><b>Mnogo pretraga istog teksta:</b> nijedno od ovih, nego unapred pripremljen indeks teksta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Z-funkcija.</b> Za svako mesto u spojenom tekstu <code>reč#tekst</code> računa koliko se poklapa sa početkom. Ista ideja i složenost kao KMP, uz niz dužine celog teksta.</li>
          <li><b>Konačni automat.</b> KMP u kom su svi povratci izračunati unapred, za svako slovo posebno. Jedan korak po slovu, ali tabela ima 26 puta više mesta.</li>
          <li><b>Pun Bojer-Murov algoritam.</b> Horspul je njegov pojednostavljen oblik. Pun oblik ima i drugu tabelu, koja popravlja deo loših slučajeva, a znatno je teže napisati je ispravno.</li>
          <li><b>Sufiksni niz ili stablo.</b> Priprema se tekst, a ne reč. Isplati se tek kad se u istom tekstu traži mnogo puta.</li>
          <li><b>Rabin-Karp.</b> Heš prozora koji klizi. Za jednu reč ne pobeđuje, a vredi kad se traži mnogo reči iste dužine: <a href="../../algorithms/rabin_karp/index.html">Rabin-Karp</a>.</li></ul>`],
      ],
    },
  });
})();
