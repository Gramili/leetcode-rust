// Reverse Words in a String II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const q = (t) => `„${LC.esc(t)}“`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const slots = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;

  // ---------- račun ----------
  const solve = (s) => s.split(" ").reverse().join(" ");
  /** Znakovi sa stalnim id, da ih motor prati dok se premeštaju. */
  const chars = (s) => [...s].map((c, id) => ({ c, id }));
  const join = (a) => a.map((x) => x.c).join("");
  /** Granice reči [od, do), redom. */
  const words = (a) => { const out = []; let from = 0; for (let i = 0; i <= a.length; i++) if (i === a.length || a[i].c === " ") { out.push([from, i]); from = i + 1; } return out; };
  const within = (i, r) => r && i >= r[0] && i < r[1];

  // ---------- crtanje ----------
  const grid = (n) => { const w = Math.min(46, Math.floor(700 / n)); return { w, x0: (W - n * w) / 2 }; };
  const H = 300, TOP = 56, LOW = 176;
  /** Red znakova. look(i, znak) daje stanje; razmak se vidi kao ␣. */
  function row(key, a, y, n, look) {
    const { w, x0 } = grid(n), size = Math.min(20, w * 0.5);
    return a.map((x, i) => mark.cell(key + x.id, x0 + (x.at ?? i) * w, y, w - 4, 42, x.c === " " ? "␣" : x.c, { size, state: look(i, x) }));
  }
  const title = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const indices = (y, n) => { const { w, x0 } = grid(n); return Array.from({ length: n }, (_, i) => mark.text("i" + i, x0 + i * w + (w - 4) / 2, y, i, { anchor: "middle", cls: "label", size: 11 })); };
  const pointer = (key, i, y, n, t) => { const { w, x0 } = grid(n); return mark.pointer(key, x0 + i * w + (w - 4) / 2, y, t); };
  const middle = (i, n) => { const { w, x0 } = grid(n); return x0 + i * w + (w - 4) / 2; };
  const spaced = (state) => (i, x) => (x.c === " " ? "ghost" : state);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Obrtanje pogodi mesta, a promaši slova", height: H,
    lead: "Dat je niz znakova sa rečima razdvojenim po jednim razmakom. Obrni redosled reči, a slova u rečima ostavi kako jesu. Sve mora da se uradi u istom nizu, bez drugog.",
    frames({ s }) {
      const a = chars(s), n = a.length, w = words(a), want = solve(s), f = [], first = w[0], last = w.at(-1);
      const put = (o) => f.push({ low: null, ...o });
      put({ say: `Niz ima ${signs(n)} i ${w.length} ${plural(w.length, "reč", "reči", "reči")}. Znak ␣ je razmak: i on zauzima mesto u nizu.${w.length === 1 ? " Reč je samo jedna, pa nema šta da promeni redosled." : ""}` });
      if (w.length > 1) {
        put({ low: "goal", say: `Ovako treba da izgleda: ${q(want)}. Donji red je samo cilj. Drugi niz nije dozvoljen, pa znakovi moraju da se razmeste u gornjem.` });
        const [p, r] = [first[1] - first[0], last[1] - last[0]], still = a.filter((x, i) => want[i] === x.c).length;
        put({ low: "goal", trap: true, say: p === r ? `Prva i poslednja reč ovde imaju po ${signs(p)}, pa bi mogle da zamene mesta. To je slučajnost: čim su dužine različite, zamena ne staje.` : `Prva pomisao je da prva i poslednja reč zamene mesta. Ne staje: ${q(join(a.slice(...first)))} ima ${signs(p)}, a ${q(join(a.slice(...last)))} ${signs(r)}.${w.length > 2 ? " Zbog te razlike se i reči u sredini pomeraju." : ""} Na istom znaku kao u cilju je samo ${still} od ${slots(n)}.` });
        put({ low: "goal", mirror: 0, say: `Gledaj mesta, a ne slova. ${q(join(a.slice(...first)))} stoji na samom početku, a treba da stoji na samom kraju. Koliko je znakova bilo levo od reči, toliko treba da ih bude desno.` });
        if (w.length > 2) put({ low: "goal", mirror: "all", say: "Isto važi za svaku reč: rastojanje od početka postaje rastojanje od kraja. To je ogledalo. Strelice spajaju svaku reč sa njenim novim mestom." });
        put({ low: "reversed", mirror: "all", say: `Niz obrnut znak po znak je baš takvo ogledalo. Uporedi ${q([...s].reverse().join(""))} sa ciljem: razmaci su tamo gde treba i svaka reč je u svojim granicama. Samo je napisana naopako.` });
      } else put({ low: "goal", say: "Rezultat je isti kao ulaz. Rešenje to mora da pogodi bez posebnog uslova." });
      put({ low: "goal", done: true, answer: want, say: w.length > 1 ? `Ostaje da se svaka reč ispravi na mestu. Odgovor je <b>${q(want)}</b>.` : `Odgovor je <b>${q(want)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const a = chars(s), n = a.length, w = words(a), first = w[0], last = w.at(-1);
      const out = [title("t", 24, "dati niz"), ...indices(44, n), ...row("a", a, TOP, n, (i, x) => (f.done ? (x.c === " " ? "ghost" : "dim") : x.c === " " ? "ghost" : f.trap ? (within(i, first) ? "active" : within(i, last) ? "compare" : "idle") : f.mirror === 0 ? (within(i, first) ? "active" : "idle") : "idle"))];
      if (f.low) {
        const back = f.low === "reversed", b = back ? [...a].reverse() : words(a).reverse().flatMap(([p, r], k) => [...(k ? [a[a.findIndex((x, i) => x.c === " " && i >= 0 && words(a)[w.length - 1 - k][1] === i)]] : []), ...a.slice(p, r)]);
        const spot = (r) => [n - r[1], n - r[0]], goal = spot(first);
        out.push(...row("b", b, LOW, n, (i, x) => (x.c === " " ? "ghost" : f.done ? "found" : back ? "compare" : f.trap ? (i < last[1] - last[0] ? "compare" : i >= goal[0] ? "active" : "idle") : f.mirror === 0 ? (within(i, goal) ? "active" : "idle") : "idle")),
          title("u", LOW + 70, back ? "ceo niz obrnut znak po znak" : f.done ? "odgovor" : "cilj"));
        if (f.mirror != null) (f.mirror === "all" ? w : [first]).forEach((r, k) => { const t = spot(r); out.push(mark.link("l" + k, middle((r[0] + r[1] - 1) / 2, n), TOP + 46, middle((t[0] + t[1] - 1) / 2, n), LOW - 5, { arrow: true, state: "active" })); });
      }
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Dobija se ${code("&mut Vec<char>")}, dakle niz znakova koji se menja, a ne tekst koji se vraća. Posle poziva u njemu treba da stoje iste reči obrnutim redom:</p>
        <pre>the sky is blue   ->   blue is sky the
a                 ->   a</pre>
        <p>Zadatak izričito traži izmenu ${concept("izmena-u-mestu", "u mestu")}, bez zauzimanja dodatnog prostora. To je suština: sa drugim nizom je lako.</p>`],
      ["Razlika prema zadatku 151", `
        <p>U zadatku <a href="../leetcode_0151_reverse_words/index.html">Reverse Words in a String</a> razmaci mogu da budu višestruki i na krajevima, pa rezultat može da bude kraći od ulaza. Ovde je između reči tačno jedan razmak, a na krajevima nijedan. Dužina ostaje ista, i to je ono što obrtanje u mestu čini tako kratkim.</p>`],
      ["Zašto reči ne mogu samo da zamene mesta", `
        <p>Kod niza brojeva se prvi i poslednji element zamene, jer oba zauzimaju po jedno mesto. Reč zauzima onoliko mesta koliko ima slova. Kad na mesto od dva slova treba da dođe reč od četiri, sve između mora da se pomeri za dva.</p>`],
      ["Ogledalo", `
        <p>Neka reč zauzima mesta od ${code("a")} do ${code("b")} u nizu dužine n. Levo od nje je ${code("a")} znakova. Kad se redosled reči obrne, sve što je bilo levo, zajedno sa razmacima, dođe desno. Reč zato završava na mestima od ${code("n − 1 − b")} do ${code("n − 1 − a")}.</p>
        <p>Obrtanje celog niza šalje mesto ${code("i")} na mesto ${code("n − 1 − i")}, pa deo od ${code("a")} do ${code("b")} pada tačno na iste granice. Poklapaju se i reči i razmaci, bez obzira na dužine. Jedina razlika je smer slova unutar reči.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 100.000 znakova: slova, cifre i razmaci.</li>
        <li>Bar jedna reč, po jedan razmak između reči, nijedan na krajevima.</li></ul>
        <p>Prazna reč zato ne može da se pojavi, a dužina rezultata je uvek ista kao dužina ulaza.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednja reč.</b> Iza nje nema razmaka. Petlja koja reč obrađuje tek kad naiđe na razmak nju preskoči.</li>
        <li><b>Samo jedna reč.</b> Nema nijednog razmaka, a niz mora da ostane isti.</li>
        <li><b>Samo jedno obrtanje.</b> Na rečima kao „ana“ ili „a“ rezultat izgleda dobro i bez drugog koraka, pa takav test ne otkriva grešku.</li></ul>`],
    ],
  };

  // ---------- 1. drugi niz ----------
  const second = {
    id: "drugi_niz", tab: "1. Drugi niz", name: "Drugi niz", file: "second_array", title: "Čitaj reči od kraja, dopisuj od početka", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Poslednja reč je prva u rezultatu. Reči se zato uzimaju od kraja ulaza i redom dopisuju u drugi niz, a on se na kraju prepiše preko ulaza.",
    pro: "Najlakše se piše i proverava, i radi za reči bilo koje dužine", con: "Traži još jedan niz iste dužine, a zadatak to zabranjuje",
    why: [["Prednost", "Ulaz ostaje netaknut dok rezultat nije gotov, pa ništa ne može da se pregazi."], ["Mana", "Za 100.000 znakova zauzme još 400 KB i prepiše svaki znak dvaput."]],
    frames({ s }) {
      const a = chars(s), w = words(a), f = [], out = [];
      const snap = (o) => f.push({ out: [...out], ...o });
      snap({ hl: ["Vec::with_capacity(s.len())"], say: `Drugi niz je prazan, ali je memorija za ${signs(a.length)} već zauzeta. Rezultat je dugačak tačno koliko i ulaz, pa niz neće morati da raste.` });
      [...w].reverse().forEach((r, k) => {
        const word = q(join(a.slice(...r)));
        snap({ word: r, hl: ["s.rsplit(|&c| c == ' ')"], say: k === 0 ? `Čita se od kraja. Prva reč na koju se naiđe je ${word}, i ona treba da bude prva u rezultatu. U ulazu se ništa ne menja.` : `Sledeća ulevo je ${word}.` });
        if (k) out.push({ c: " ", id: r[1] });
        out.push(...a.slice(...r));
        snap({ word: r, fresh: out.length - (r[1] - r[0]), hl: k ? ["result.push(' ');", "result.extend_from_slice(word);"] : ["result.extend_from_slice(word);"], say: k === 0 ? `Reč se dopiše cela, istim redom slova. Razmak ispred nje ne ide, jer je rezultat bio prazan.` : k === 1 ? `Prvo razmak, pa ${word}. Razmak se piše ispred reči, a ne iza, pa na kraju ne ostaje višak.` : `Razmak, pa ${word}. Upisano je ${out.length} od ${a.length}.` });
      });
      snap({ back: true, answer: join(out), hl: ["s.copy_from_slice(&result);"], say: `Drugi niz je gotov i prepiše se preko ulaza: <b>${q(join(out))}</b>. Svaki znak je kopiran dvaput, i u tom trenutku postoje dva niza od po ${signs(a.length)}.` });
      return f;
    },
    draw(f, { s }) {
      const a = chars(s), n = a.length, { w, x0 } = grid(n);
      const top = f.back ? f.out.map((x) => ({ ...x })) : a;
      return [title("t", 24, f.back ? "s, posle prepisivanja" : "s"), ...indices(44, n), ...row("a", top, TOP, n, (i, x) => (x.c === " " ? "ghost" : f.back ? "found" : within(i, f.word) ? "active" : f.word && i >= f.word[1] ? "dim" : "idle")),
        ...Array.from({ length: n - f.out.length }, (_, k) => mark.cell("e" + (n - 1 - k), x0 + (n - 1 - k) * w, LOW, w - 4, 42, "", { state: "ghost" })),
        ...row("b", f.out, LOW, n, (i, x) => (x.c === " " ? "ghost" : f.back ? "dim" : f.fresh != null && i >= f.fresh ? "active" : "seen")),
        title("u", LOW + 70, "result, drugi niz")];
    },
    article: [
      ["Ideja", `
        <p>Kad za rezultat postoji poseban prostor, nema šta da se pregazi. Dovoljno je reči čitati obrnutim redom i dopisivati ih. Opšti oblik ove ideje je na stranici ${concept("pomocni-niz", "Pomoćni niz")}.</p>`],
      ["Zašto je tačno", `
        <p>${code("rsplit")} vraća delove između razmaka od poslednjeg ka prvom, a unutar svakog je redosled znakova nepromenjen. Dopisivanjem se dobija baš ono što se traži. Razmaka se upiše za jedan manje nego reči, koliko ih ima i u ulazu, pa je dužina ista. To je i uslov da ${code("copy_from_slice")} uopšte radi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se jednom pročita pri traženju razmaka i dvaput kopira: u drugi niz i nazad.</p>
        <p><b>Memorija, O(n).</b> Tip ${code("char")} u Rustu zauzima 4 bajta, jer mora da primi svaki Unicode znak. Za 100.000 znakova je to 400.000 bajtova povrh ulaza.</p>`],
      ["Zašto ne samo <code>*s = result</code>", `
        <p>I to bi radilo: ${code("s")} bi dobio novi niz, a stari bi se oslobodio. Razlika je u tome šta vidi onaj ko je pozvao. Sa ${concept("copy-from-slice", "copy_from_slice")} niz ostaje na istom mestu u memoriji i zadržava svoj kapacitet, što više odgovara zahtevu „izmeni dati niz“. Ni jedno ni drugo nije O(1) memorije.</p>`],
      ["Zamke", `
        <ul><li><b>Razmak iza svake reči.</b> Tada na kraju ostane jedan viška, rezultat je duži od ulaza i ${code("copy_from_slice")} prekida program.</li>
        <li><b>Obrtanje u istom prolazu.</b> Ko bi reči sa kraja upisivao pravo na početak ulaza, pregazio bi prve reči pre nego što ih pročita.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rsplit")} je ${concept("split", "split")} koji ide od kraja. Delovi su pogledi u ${code("s")}, ništa se ne kopira dok to ne uradi ${code("extend_from_slice")}.</li>
        <li>${concept("with-capacity", "with_capacity")} zauzme memoriju odjednom. Bez toga bi niz pri rastu nekoliko puta menjao mesto.</li></ul>`],
    ],
  };

  // ---------- 2. reč na početak ----------
  const front = {
    id: "na_pocetak", tab: "2. Reč na početak", name: "Svaka reč na početak", file: "word_to_front", title: "Sledeća reč preskoči sve složeno", height: H,
    time: "O(n · w)", space: "O(1)",
    lead: "Reči se obrađuju sleva. Početak niza je uvek već složen, a sledeća reč se premesti ispred njega. Slova nikad ne budu naopako, ali se složeni deo svaki put pomera ceo. Broj reči je w.",
    pro: "Nema drugog niza, i posle svakog koraka je početak niza ispravno složen", con: "Što je više složeno, to je sledeći korak skuplji: sa mnogo kratkih reči O(n²)",
    why: [["Prednost", "Koristi samo gotovu rotaciju i lako se proverava korak po korak."], ["Mana", "Prva reč se pomera u svakom koraku, iako je mogla da ode na svoje mesto odjednom."]],
    frames({ s }) {
      let a = chars(s), done = words(a)[0][1], moved = 0;
      const n = a.length, f = [], snap = (o) => f.push({ a: [...a], done, moved, ...o });
      const rotate = (from, to, k) => { a = [...a.slice(0, from), ...a.slice(to - k, to), ...a.slice(from, to - k), ...a.slice(to)]; moved += to - from; };
      snap({ hl: ["let mut done ="], say: done === n ? `Razmaka nema, pa je reč ${q(s)} jedina i već je složena. Petlja se neće izvršiti nijednom.` : `Prva reč, ${q(join(a.slice(0, done)))}, sama za sebe je složena. Taj deo će rasti dok ne obuhvati ceo niz.` });
      let round = 0;
      while (done < n) {
        let end = done + 1; while (end < n && a[end].c !== " ") end++;
        const len = end - done - 1, word = q(join(a.slice(done + 1, end)));
        snap({ word: [done + 1, end], hl: ["let word = &s[done + 1..];"], say: round ? `Sledeća reč je ${word}, dužine ${len}. Ispred nje je već ${signs(done)}, i svi će morati da se pomere.` : `Iza složenog dela je razmak, a iza njega sledeća reč, ${word}. Ona treba da dođe ispred svega što je složeno.` });
        rotate(0, end, len);
        snap({ word: [0, len], gap: end - 1, hl: ["s[..end].rotate_right(len);"], say: round ? `Reč pređe na početak, a razmak opet ostane na kraju dela.` : `Deo od ${signs(end)} se okrene za ${len} udesno: reč sa kraja pređe na početak, a ostalo se pomeri. Razmak je pritom ostao na pogrešnoj strani, pa su dve reči slepljene.` });
        rotate(len, end, 1);
        done = end;
        snap({ word: [0, len], space: len, hl: ["s[len..end].rotate_right(1);"], say: round ? `Razmak dođe iza nje. Složeno je ${done} od ${n}, a brojač premeštanja je stigao do ${moved}.` : `Još jedno okretanje, za jedno mesto i bez nove reči, vrati razmak između njih. Složeno je ${done} od ${n}.` });
        round++;
      }
      snap({ over: true, answer: join(a), hl: ["while done < s.len() {"], say: `Složen je ceo niz: <b>${q(join(a))}</b>. ${moved ? `Znakovi su premeštani ukupno ${moved} puta, a niz ih ima ${n}.${moved > 2 * n ? " Isti znakovi su pomerani iznova u svakom koraku." : ""}` : "Nijedan znak nije premešten."}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, { w, x0 } = grid(n), y = 92;
      return [title("t", 40, "s"), ...indices(78, n),
        ...row("a", f.a, y, n, (i, x) => (f.over ? (x.c === " " ? "ghost" : "found") : i === f.gap || i === f.space ? "compare" : within(i, f.word) ? "active" : x.c === " " ? "ghost" : i < f.done ? "seen" : "idle")),
        mark.link("len", x0, y + 60, x0 + (f.gap != null ? f.gap + 1 : f.done) * w - 4, y + 60, { state: "active" }),
        mark.text("lab", x0, y + 82, f.gap != null ? "deo koji se okreće" : `složeno: ${f.done} od ${n}`, { cls: "label", size: 14 }),
        mark.text("cost", W / 2, 240, `znakova premeštano do sada: ${f.moved}`, { anchor: "middle", size: 16, cls: "strong" })];
    },
    article: [
      ["Ideja", `
        <p>Kad drugog niza nema, najprirodnije je da se rezultat gradi na početku istog niza. Reč koja sledi treba da bude ispred svih koje su već složene, pa se ceo složeni deo pomeri udesno za dužinu te reči i još jedno mesto za razmak.</p>`],
      ["Šta radi rotacija", `
        <p>${code("rotate_right(len)")} nad delom niza uzme poslednjih ${code("len")} znakova i stavi ih na početak, a ostale pomeri udesno. Redosled unutar oba dela ostaje isti, pa slova nikad nisu naopako. Više o metodi je na stranici ${concept("rotate-left-i-rotate-right", "rotate_left i rotate_right")}, a kako radi iznutra pokazuje zadatak <a href="../leetcode_0189_rotate_array/index.html">Rotate Array</a>.</p>
        <pre>to␣nije   ->   nijeto␣   ->   nije␣to
          za 4           za 1</pre>`],
      ["Zašto su potrebne dve rotacije", `
        <p>Pre koraka razmak stoji <b>ispred</b> nove reči, a posle njega treba da stoji <b>iza</b> nje. Jedna rotacija premešta neprekidan deo, pa razmak ostane uz stari složeni deo, sa pogrešne strane. Druga, za jedno mesto, vrati ga između.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · w)</b>, gde je w broj reči. Sa rečima od po jednog slova je w oko n/2. Za 100.000 znakova to je 50.000 reči, i svaka u proseku pomeri 50.000 znakova: oko 2,5 milijardi premeštanja, i još toliko zbog druge rotacije.</p>
        <p><b>Memorija, O(1).</b> Rotacija koristi samo mali, stalan prostor.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednja reč.</b> Iza nje nema razmaka, pa ${code("position")} vrati ${code("None")}. Tada je kraj reči kraj niza.</li>
        <li><b>Brojanje od početka dela.</b> ${code("position")} daje mesto u isečku ${code("word")}, a ne u celom nizu. Zato se dodaje ${code("done + 1")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("position", "position")} vraća ${code("Option<usize>")}, a ${code("unwrap_or")} pokriva slučaj bez razmaka bez posebne grane.</li>
        <li>${code("word")} pozajmljuje ${code("s")} samo dok se ne izračuna ${code("len")}. Zato red niže ${code("s")} sme da se menja, iako promenljiva formalno i dalje postoji.</li></ul>`],
    ],
  };

  // ---------- 3. dva obrtanja ----------
  const twice = {
    id: "dva_obrtanja", tab: "3. Dva obrtanja", name: "Dva obrtanja", file: "two_reversals", best: true, technique: ["In-place modification"], title: "Prvo mesta, pa slova", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Obrni ceo niz i svaka reč dođe tačno na svoje mesto, ali naopako. Zatim obrni svaku reč posebno. Svaki znak se premesti najviše dvaput, i ništa se ne pamti sa strane.",
    pro: "Jedino koje je i u mestu i linearno; u Rustu tri reda", con: "Na pola puta niz ne liči ni na šta, pa greška ne upada u oči",
    why: [["Zašto ovo", "Poštuje zabranu drugog niza i ne pomera ništa više od dvaput."], ["Kada ne", "Kad su reči dobijene kao tekst i rezultat sme da bude nov: tada je split, rev i join čitljivije."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], snap = (o) => f.push({ a: [...a], ...o });
      const goal = solve(s), w0 = words(a).length;
      snap({ hl: ["s.reverse();"], say: `Donji red je cilj, da se vidi kad koja reč dođe na mesto; program ga nema. Prvo se obrće ceo niz${n > 1 ? ": prvi i poslednji znak menjaju mesta, pa drugi i pretposlednji, ka sredini" : ", a on ima samo jedan znak"}.` });
      for (let l = 0, r = n - 1; l < r; l++, r--) {
        [a[l], a[r]] = [a[r], a[l]];
        const show = (x) => (x.c === " " ? "razmak" : q(x.c));
        snap({ pair: [l, r], hl: ["s.reverse();"], say: l === 0 ? `Mesta 0 i ${n - 1}: ${show(a[l])} dolazi napred, a ${show(a[r])} ide na kraj.` : `Mesta ${l} i ${r}: ${a[l].c === a[r].c ? "isti znak, pa se ne vidi razlika" : `${show(a[l])} i ${show(a[r])}`}.` });
      }
      const w = words(a);
      snap({ flipped: true, hl: ["s.split_mut(|&c| c == ' ')"], say: w0 > 1 ? `Ceo niz je obrnut. Uporedi sa ciljem: razmaci su tačno iznad razmaka, pa je svaka reč u svojim granicama. Niko više ne mora da izađe iz svoje reči.` : "Ceo niz je obrnut. Razmaka nema, pa je ceo niz jedna reč, i ona je sada naopako." });
      w.forEach(([p, r], k) => {
        const before = q(join(a.slice(p, r))), part = a.slice(p, r).reverse();
        a.splice(p, r - p, ...part);
        const after = q(join(part)), last = k === w.length - 1;
        snap({ fixed: r, word: [p, r], hl: ["word.reverse();"], say: r - p === 1 ? `Reč ${after} ima jedno slovo, pa je obrtanje ne menja.` : before === after ? `Reč ${after} se isto čita sa obe strane, pa se ne vidi promena.` : `${before} se obrne u ${after}.${last && w.length > 1 ? " Iza ove reči nema razmaka; split_mut je ipak vrati, jer je to poslednji deo." : k === 0 ? " Obrće se samo unutar granica reči, pa razmaci i ostale reči ostaju gde jesu." : ""}` });
      });
      snap({ fixed: n, done: true, answer: join(a), hl: ["word.reverse();"], say: `Gornji red je isti kao cilj: <b>${q(goal)}</b>. Svaki znak je premešten najviše dvaput, a dodatni niz nije korišćen.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, goal = chars(solve(s));
      return [title("t", 24, "s"), ...indices(44, n),
        ...row("a", f.a, TOP, n, (i, x) => (f.done ? (x.c === " " ? "ghost" : "found") : f.pair?.includes(i) ? "active" : within(i, f.word) ? "active" : x.c === " " && (f.flipped || f.fixed) ? "ghost" : f.fixed ? (i < f.fixed ? "seen" : "compare") : f.flipped ? "compare" : f.pair && (i < f.pair[0] || i > f.pair[1]) ? "compare" : x.c === " " ? "ghost" : "idle")),
        ...(f.pair ? [pointer("l", f.pair[0], TOP + 48, n, "levo"), ...(f.pair[1] - f.pair[0] > 1 || n <= 14 ? [pointer("r", f.pair[1], TOP + 48, n, "desno")] : [])].slice(0, (f.pair[1] - f.pair[0]) * grid(n).w < 52 ? 1 : 2) : []),
        ...row("g", goal, LOW + 22, n, (i, x) => (x.c === " " ? "ghost" : f.done || (f.fixed && i < f.fixed) ? "seen" : "dim")),
        title("u", LOW + 92, "cilj")];
    },
    article: [
      ["Ideja", `
        <p>Posao se razdvoji na dva koja se lako rade u mestu. Prvo obrtanje sređuje <b>mesta</b>: svaka reč padne tačno u svoje granice. Drugo sređuje <b>slova</b> unutar granica, i pritom ne dira ništa drugo.</p>
        <pre>to nije kraj   ->   jark ejin ot   ->   kraj nije to</pre>`],
      ["Zašto je tačno", `
        <p>Znak na mestu ${code("a + t")} reči koja zauzima od ${code("a")} do ${code("b")} ide ovako:</p>
        <ul><li>posle prvog obrtanja je na ${code("n − 1 − a − t")};</li>
        <li>reč sada zauzima od ${code("n − 1 − b")} do ${code("n − 1 − a")}, pa drugo obrtanje to mesto prebaci na ${code("n − 1 − b + t")}.</li></ul>
        <p>Reč je na novom mestu, a znak je opet t-ti po redu u njoj. Dužine ostalih reči se u računu ne pojavljuju.</p>`],
      ["Može i obrnutim redom", `
        <p>Svejedno je da li se prvo obrću reči pa ceo niz, ili ceo niz pa reči: rezultat je isti. Ista zamisao stoji iza rotacije niza sa tri obrtanja, u zadatku <a href="../leetcode_0189_rotate_array/index.html#tri_obrtanja">Rotate Array</a>: ceo niz je kao tekst od dve „reči“ bez razmaka između.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Obrtanje celog niza ima n/2 zamena, a sva obrtanja reči zajedno najviše još toliko. Za 100.000 znakova je to najviše 100.000 zamena, uz jedan prolaz koji traži razmake.</p>
        <p><b>Memorija, O(1).</b> Zamena traži mesto za jedan znak.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednja reč.</b> U jezicima bez gotovog deljenja petlja obrće reč kad naiđe na razmak, pa se za kraj niza piše poseban uslov. ${code("split_mut")} vraća i poslednji deo, pa uslov ne treba.</li>
        <li><b>Razmak ne sme u obrtanje.</b> Ako se uz reč obrne i razmak iza nje, razmak pređe ispred reči.</li>
        <li><b>Tekst u UTF-8.</b> Ovaj niz je od tipa ${code("char")}, pa je i „č“ jedan element. Isto obrtanje nad bajtovima teksta bi rasturilo slova od više bajtova, a sastavilo bi ih tek drugo obrtanje, reč po reč.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_mut")} daje delove koji smeju da se menjaju. Prevodilac to dozvoljava jer se delovi ne preklapaju, pa nema dve promenljive pozajmice istog mesta. Vidi ${concept("split", "split")}.</li>
        <li>Niz se tokom petlje ne indeksira ručno, pa nema ni proverâ granica ni računa „početak sledeće reči je kraj plus jedan“.</li>
        <li>${concept("swap-i-reverse", "reverse")} je metoda isečka, pa isti poziv radi i za ceo ${code("Vec")} i za jednu reč.</li></ul>`],
    ],
  };

  LC.start({
    number: 186, title: "Reverse Words in a String II", difficulty: "Srednje", url: "https://leetcode.com/problems/reverse-words-in-a-string-ii/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "samo vežba: reči se u programu obrću sa split, rev i join, a zabrana drugog niza je pravilo zadatka",
      summary: "Obrni redosled reči u nizu znakova, bez drugog niza.",
      topics: ["Array", "Strings"],
      techniques: ["Brute force", "In-place modification", "Auxiliary array"],
      structures: ["Vec"],
      rust: ["copy_from_slice", "Slice", "position", "rotate_left and rotate_right", "split", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 24 }],
      presets: [
        { label: "Nejednake reči", values: { s: "to nije kraj" } },
        { label: "LeetCode 1", values: { s: "the sky is blue" } },
        { label: "Reči od jednog slova", values: { s: "a b c d e f" } },
        { label: "Kratka i duga", values: { s: "i neverovatno" } },
        { label: "Iste dužine", values: { s: "dan sat rad" } },
        { label: "LeetCode 2: jedna reč", values: { s: "a" } },
      ],
      parse(v) {
        const s = v.s.replace(/^["'„]|["'“]$/g, "");
        if (!s) throw new Error("s: potrebna je bar jedna reč.");
        if (!/^[\p{L}\d ]+$/u.test(s)) throw new Error("s: dozvoljena su samo slova, cifre i razmaci.");
        if (/^ | $| {2}/.test(s)) throw new Error("s: između reči ide tačno jedan razmak, a na krajevima nijedan.");
        if ([...s].length !== s.length || s.length > 18) throw new Error("s: za prikaz je dozvoljeno najviše 18 znakova.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), top = [1, 3, 6][r(3)], count = 1 + r(6), list = [];
        for (let i = 0; i < count; i++) { const word = Array.from({ length: 1 + r(top) }, () => "abc"[r(3)]).join(""); if ([...list, word].join(" ").length <= 18) list.push(word); }
        return { s: list.join(" ") };
      },
      /** Nezavisno od scena: reč po reč, sa dva brojača. */
      valid({ s }, ans) {
        const a = s.split(" "), b = ans.split(" ");
        return a.length === b.length && a.every((word, i) => word === b[b.length - 1 - i]);
      },
    },
    scenes: [task, second, front, twice],
    compare: {
      nLabel: "broj znakova",
      layouts: [["words", "reči od 1 do 10 slova"], ["letters", "reči od jednog slova"], ["long", "reči od 100 do 300 slova"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere, a zauzimanje drugog niza da. Reč na početak je merena do 10.000 znakova.",
      verdictTitle: "Izabrano: dva obrtanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("words", 100000), m = at("letters", 10000);
        const names = { second_array: "drugi niz", word_to_front: "reč na početak" }, kinds = { words: "obične reči", letters: "reči od jednog slova", long: "duge reči" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] && b[k] < b.two_reversals).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[k])} prema ${t(b.two_reversals)}`)));
        return `<p>Jedino ispunjava oba zahteva: radi u samom nizu i svaki znak premesti najviše dvaput. Najveći ulaz, 100.000 znakova sa običnim rečima, obradi za ${t(r.two_reversals)}.</p>
        <ul><li><b>Zašto ne drugi niz:</b> zadatak zabranjuje dodatni prostor. Uz to je na istom ulazu ${x(r.second_array, r.two_reversals)} puta sporiji (${t(r.second_array)}), jer svaki znak kopira i tamo i nazad.</li>
        <li><b>Zašto ne reč na početak:</b> u mestu je, ali kvadratno. Za 10.000 znakova i reči od jednog slova traje ${t(m.word_to_front)} prema ${t(m.two_reversals)}, ${x(m.word_to_front, m.two_reversals)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Reči od 100 slova naviše znače da je tako kratak ulaz samo jedna reč. Tada reč na početak ne radi ništa, a dva obrtanja obrnu niz i vrate ga.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje radi sa nejednakim rečima", `
          <p>Teškoća zadatka je u tome što reč zauzima više mesta od one na čije mesto dolazi. Svako rešenje to zaobiđe drugačije:</p>
          <table><thead><tr><th>rešenje</th><th>kako izbegne gaženje</th><th>cena</th></tr></thead><tbody>
          <tr><td>drugi niz</td><td>piše na drugo mesto</td><td>n znakova memorije</td></tr>
          <tr><td>reč na početak</td><td>pomeri sve što smeta</td><td>pomeranje u svakom koraku</td></tr>
          <tr><td>dva obrtanja</td><td>zamenjuje samo znak za znak</td><td>svaki znak najviše dvaput</td></tr></tbody></table>`],
        ["Isti tekst, a drugačiji izbor nego u zadatku 151", `
          <p>U zadatku <a href="../leetcode_0151_reverse_words/index.html">151</a> se vraća nov ${code("String")}, pa je tamo izabrano čitanje od kraja sa upisom u nov niz. Ovde bi isto to bilo prvo rešenje, i ono ne poštuje pravilo zadatka. Zahtev o memoriji menja izbor, iako je pitanje isto.</p>`],
        ["Šta uzeti u stvarnom programu", `
          <p>Reči u programu najčešće stižu kao ${code("&str")}. Tada je ${code('text.split(\' \').rev().collect::<Vec<_>>().join(" ")')} jedan red i sasvim dovoljno. Obrtanje u mestu vredi znati zbog same zamisli: dva obrtanja zamene dva susedna dela različite dužine.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak reči, pa spajanje.</b> Isto što i drugi niz, samo sa još jednim spiskom i po jednim malim nizom za svaku reč.</li>
          <li><b>Jedno obrtanje sa pamćenjem.</b> Svaki znak može pravo na konačno mesto, jer se ono zna računom. Ali znak koji tu stoji mora negde da sačeka, pa se prate krugovi zamena i pamti ko je već smešten. Zadatak 189 pokazuje taj postupak tamo gde krugovi imaju pravilan korak.</li>
          <li><b>Obrtanje reči pre celog niza.</b> Isto rešenje sa zamenjenim redovima.</li></ul>`],
      ],
    },
  });
})();
