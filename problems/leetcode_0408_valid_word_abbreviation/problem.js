// Valid Word Abbreviation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const isDigit = (c) => c >= "0" && c <= "9";
  const MAX_N = 20, MAX_A = 10;

  // ---------- račun ----------
  /**
   * Skraćenica podeljena na delove, redom: slovo ili ceo broj. Staje na prvoj grešci.
   * Deo je { from, to, text, at, take }: mesta u skraćenici, i koja mesta reči zauzima.
   */
  function read(word, abbr) {
    const parts = [];
    let at = 0;
    for (let i = 0; i < abbr.length;) {
      let j = i + 1;
      if (isDigit(abbr[i])) while (j < abbr.length && isDigit(abbr[j])) j++;
      const text = abbr.slice(i, j), num = isDigit(text[0]), take = num ? Number(text) : 1, p = { from: i, to: j, text, num, at, take };
      parts.push(p);
      if (num && text[0] === "0") return { parts, ok: false, why: "zero" };
      if (at + take > word.length) return { parts, ok: false, why: num ? "long" : "end" };
      if (!num && word[at] !== text) return { parts, ok: false, why: "letter" };
      at += take;
      i = j;
    }
    return { parts, ok: at === word.length, why: at === word.length ? null : "short", at };
  }
  /** Rečenica o tome zašto deo ne valja. */
  const reason = (r, word) => {
    const p = r.parts.at(-1), left = word.length - p.at;
    if (r.why === "zero") return `Broj ${code(p.text)} počinje nulom, a to nije dozvoljeno.`;
    if (r.why === "long") return `Broj ${code(p.text)} traži više slova nego što ih je ostalo (${left}).`;
    if (r.why === "end") return `Skraćenica ima još slovo ${code(p.text)}, a reč je već potrošena.`;
    if (r.why === "letter") return `U reči je na tom mestu ${code(word[p.at])}, a u skraćenici ${code(p.text)}.`;
    return `Skraćenica je pročitana, a u reči ${plural(word.length - r.at, "je ostalo", "su ostala", "je ostalo")} još ${letters(word.length - r.at)}.`;
  };
  const answerText = (ok) => `Odgovor je <b>${ok}</b>.`;

  // ---------- crtanje ----------
  const CW = 36, X0 = 22, X = (i) => X0 + i * CW;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  /** Red znakova od levog kraja; indeksi ispod po želji. */
  const row = (key, y, name, text, look) => [label("l" + key, X0, y - 9, name), ...[...text].map((c, i) => mark.cell(key + i, X(i), y, CW - 4, 38, c, { size: 18, state: look(i) }))];
  const index = (n, y) => range(n).map((i) => label("ix" + i, X(i) + CW / 2 - 2, y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj stoji umesto preskočenih slova", height: 330,
    lead: "Date su reč i skraćenica. Broj u skraćenici znači „ovde je preskočeno toliko slova“. Da li skraćenica odgovara reči?",
    frames({ word, abbr }) {
      const f = [], r = read(word, abbr);
      f.push({ parts: 0, say: `Reč ima ${letters(word.length)}, a skraćenica ${abbr.length} ${plural(abbr.length, "znak", "znaka", "znakova")}. Slovo iz skraćenice mora da stoji i u reči, na svom mestu. Broj pokriva toliko mesta, i ne pita koja su slova na njima.` });
      r.parts.forEach((p, k) => {
        const bad = !r.ok && r.why !== "short" && k === r.parts.length - 1;
        f.push({ parts: k + 1, bad, say: bad ? reason(r, word) : p.num ? `Broj ${code(p.text)} pokriva ${letters(p.take)}: od mesta ${p.at} do mesta ${p.at + p.take - 1}.${p.text.length > 1 && !r.parts.slice(0, k).some((q) => q.num && q.text.length > 1) ? " Cifre jedna do druge čine <b>jedan</b> broj, a ne dva." : ""}` : `Slovo ${code(p.text)} zauzima tačno jedno mesto, ${p.at}, i tu je u reči isto slovo.` });
      });
      f.push({ parts: r.parts.length, bad: !r.ok && r.why !== "short", done: true, answer: r.ok, say: r.ok ? `Sva mesta su pokrivena, svako tačno jednom. ${answerText(true)}` : `${r.why === "short" ? reason(r, word) : "Jedna greška je dovoljna."} ${answerText(false)}` });
      return f;
    },
    draw(f, { word, abbr }) {
      const r = read(word, abbr), shown = r.parts.slice(0, f.parts), now = f.done ? null : shown.at(-1), last = shown.at(-1);
      const inPart = (p, i) => p && i >= p.at && i < p.at + p.take;
      const cover = (i) => { const k = shown.findIndex((p) => inPart(p, i)); return k < 0 ? "idle" : f.bad && shown[k] === last ? "compare" : shown[k] === now ? "active" : f.done && r.ok ? "found" : shown[k].num ? "seen" : "found"; };
      return [...row("w", 40, "reč", word, cover), ...index(word.length, 96),
        ...row("a", 140, "skraćenica", abbr, (i) => { const p = shown.find((q) => i >= q.from && i < q.to); return !p ? "idle" : f.bad && p === last ? "compare" : p === now ? "active" : p.num ? "seen" : "found"; }),
        label("k", X0, 216, "razvijeno: tačka je preskočeno slovo"),
        ...range(word.length).map((i) => { const p = shown.find((q) => inPart(q, i) && !(f.bad && q === last)); return mark.cell("e" + i, X(i), 226, CW - 4, 38, p ? (p.num ? "·" : p.text) : "", { size: 18, state: p ? (p.num ? "seen" : "found") : "ghost" }); }),
        strong("v", 306, f.done ? (r.ok ? "odgovara" : "ne odgovara") : f.parts ? `deo ${f.parts}: ${last.text}` : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>${code("i12iz4n")} odgovara reči ${code("internationalization")}: slovo i, dvanaest preskočenih, slova i i z, četiri preskočena, slovo n. Zajedno je to 1 + 12 + 2 + 4 + 1 = 20 mesta, baš koliko reč ima slova. Sa druge strane, ${code("a2e")} ne odgovara reči ${code("apple")}: posle a i dva preskočena slova na redu je l, a ne e.</p>`],
      ["Obrnut zadatak", `
        <p>U zadatku ${problem("0320_generalized_abbreviation", "Generalized Abbreviation")} se od reči prave sve skraćenice. Ovde je jedna već data, i samo se proverava. Nabrajanje svih nije potrebno: skraćenica sama kaže koja su slova sakrivena, pa je dovoljan jedan prolaz.</p>`],
      ["Šta je ispravna skraćenica", `
        <ul><li>Broj zamenjuje <b>neprazan</b> deo reči, pa nula nije dozvoljena.</li>
        <li>Broj nema vodeće nule: ${code("s010n")} ne valja, iako bi ${code("s10n")} valjalo.</li>
        <li>Dva zamenjena dela se ne dodiruju. To se iz teksta i ne može videti: ${code("55")} se čita kao pedeset pet, a nikad kao pet i pet.</li>
        <li>I cela reč bez ijednog broja je ispravna, a i sam broj, ako je jednak dužini reči.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Vodeća nula.</b> Proverava se samo prva cifra broja. U ${code("10")} je nula u redu.</li>
        <li><b>Broj preko kraja reči.</b> Posle skoka mesto može da bude iza kraja, pa se slovo tu ne sme čitati bez provere.</li>
        <li><b>Broj na samom kraju.</b> Iza njega nema slova koje bi pokrenulo skok, pa poslednji broj lako ostane neobrađen.</li>
        <li><b>Ostatak reči.</b> ${code("app")} se slaže sa početkom reči ${code("apple")}, ali je ne pokriva celu.</li>
        <li><b>Ogroman broj.</b> Skraćenica sme da ima deset znakova, a deset devetki ne staje u 32 bita.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reč ima od 1 do 20 malih engleskih slova.</li>
        <li>Skraćenica ima od 1 do 10 znakova, malih slova i cifara.</li>
        <li>Svaki broj u njoj staje u 32 bita. Rešenja se na to ne oslanjaju: testovi puštaju i broj od hiljadu cifara.</li></ul>`],
    ],
  };

  // ---------- 1. razvijanje ----------
  const expand = {
    id: "razvijanje", tab: "1. Razvijanje", name: "Razvijanje", file: "expand", technique: ["Wildcard matching"], title: "Napravi obrazac, pa uporedi", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Skraćenica se prvo pretvori u obrazac pune dužine, u kom svako preskočeno slovo ima svoj upitnik. Posle toga su dva teksta iste vrste, i porede se mesto po mesto.",
    pro: "Čitanje brojeva i poređenje slova su dva odvojena koraka, pa se svaki lako proverava", con: "Upisuje znak za svako preskočeno slovo, iako ga posle niko ne gleda",
    why: [["Prednost", "Obrazac može da se ispiše, pa se greška odmah vidi."], ["Mana", "Traži memoriju, i prvo razlikovanje se otkrije tek kad je ceo obrazac gotov."]],
    frames({ word, abbr }) {
      const f = [], first = (() => { const s = new Set(); return (k) => !s.has(k) && !!s.add(k); })();
      let made = "", bad = false;
      f.push({ made, i: 0, hl: ["let mut pattern: Vec<u8> = Vec::with_capacity(word.len());"], say: "Obrazac je prazan. Čita se samo skraćenica, a reč za sada daje samo svoju dužinu." });
      for (let i = 0; i < abbr.length;) {
        if (!isDigit(abbr[i])) {
          made += abbr[i];
          f.push({ made, from: i, i: i + 1, hl: ["pattern.push(c);"], say: `Slovo ${code(abbr[i])} prelazi u obrazac kakvo jeste.${first("l") ? " Da li je isto i u reči, još se ne gleda." : ""}` });
          i++;
          continue;
        }
        let j = i + 1;
        while (j < abbr.length && isDigit(abbr[j])) j++;
        const text = abbr.slice(i, j), left = Math.max(0, word.length - made.length);
        if (text[0] === "0") { bad = true; f.push({ made, from: i, i: i + 1, bad, hl: ["if c == b'0' {"], say: `Broj počinje nulom. Takva skraćenica nije ispravna, ma kakva reč bila.` }); break; }
        f.push({ made, from: i, i: j, num: text, hl: ["while let Some(d) = rest.next_if(u8::is_ascii_digit) {"], say: text.length > 1 ? `Cifre ${[...text].map(code).join(", ")} su jedna do druge, pa čine jedan broj: ${text}. ${code("next_if")} uzima sledeći znak samo ako je cifra.` : `Cifra ${code(text)}. Sledeći znak nije cifra, pa je broj gotov.` });
        if (Number(text) > left) { bad = true; f.push({ made, from: i, i: j, bad, num: text, over: true, hl: ["if hidden > word.len().saturating_sub(pattern.len()) {"], say: `U obrascu ${plural(left, "je slobodno", "su slobodna", "je slobodno")} još ${left} ${plural(left, "mesto", "mesta", "mesta")}, a traži se ${text}. Prekida se <b>pre</b> upisa, da ogroman broj ne bi zauzeo ogromnu memoriju.` }); break; }
        made += "?".repeat(Number(text));
        f.push({ made, from: i, i: j, grew: Number(text), hl: ["pattern.resize(pattern.len() + hidden, b'?');"], say: `${Number(text) === 1 ? "Upisuje se jedan upitnik" : `${plural(Number(text), "Upisuje", "Upisuju", "Upisuje")} se ${text} ${plural(Number(text), "upitnik", "upitnika", "upitnika")}`}.${first("q") ? " Upitnik će se složiti sa svakim slovom." : ""}` });
        i = j;
      }
      if (bad) { f.push({ made, i: abbr.length, bad, done: true, answer: false, hl: ["pub fn valid_word_abbreviation"], say: `Do poređenja sa rečju nije ni došlo. ${answerText(false)}` }); return f; }
      const same = made.length === word.length, miss = [...made].findIndex((p, i) => i < word.length && p !== "?" && p !== word[i]);
      if (!same) { f.push({ made, i: abbr.length, bad: true, done: true, answer: false, hl: ["pattern.len() == word.len() && pairs.all(|(p, w)| *p == b'?' || p == w)"], say: `Obrazac ima ${made.length}, a reč ${letters(word.length)}. Različite dužine su odmah odgovor, i zato se proveravaju prve: ${code("zip")} bi stao kod kraćeg i ne bi video ostatak. ${answerText(false)}` }); return f; }
      f.push({ made, i: abbr.length, cmp: miss < 0 ? word.length : miss + 1, miss, done: true, answer: miss < 0, hl: ["let mut pairs = pattern.iter().zip(word.as_bytes());", "pattern.len() == word.len() && pairs.all(|(p, w)| *p == b'?' || p == w)"], say: miss < 0 ? `Dužine su iste, pa se porede parovi. Svaki je ili upitnik, ili isto slovo. ${answerText(true)}` : `Dužine su iste, ali na mestu ${miss} obrazac traži ${code(made[miss])}, a u reči je ${code(word[miss])}. ${code("all")} staje na prvoj razlici. ${answerText(false)}` });
      return f;
    },
    draw(f, { word, abbr }) {
      const from = f.grew ? f.made.length - f.grew : f.from != null && !f.num && !f.bad ? f.made.length - 1 : f.made.length, extra = f.made.length > word.length;
      return [...row("a", 40, "skraćenica", abbr, (i) => (f.from != null && i >= f.from && i < f.i ? (f.bad ? "compare" : "active") : i < f.i ? "seen" : "idle")),
        ...row("p", 124, "pattern", f.made.padEnd(word.length, " "), (i) => (i >= f.made.length ? "ghost" : f.cmp ? (i === f.miss ? "compare" : i < f.cmp ? "found" : "seen") : f.done && extra && i >= word.length ? "compare" : i >= from ? "active" : "seen")),
        ...row("w", 208, "reč", word, (i) => (f.cmp ? (i === f.miss ? "compare" : i < f.cmp ? "found" : "idle") : "idle")), ...index(word.length, 264),
        strong("v", 306, f.done ? (f.answer ? "odgovara" : "ne odgovara") : f.num ? `hidden = ${f.num}${f.over ? ", previše" : ""}` : `znakova u obrascu: ${f.made.length}`)];
    },
    article: [
      ["Ideja", `
        <p>Skraćenica i reč nisu iste dužine, pa ne mogu direktno da se porede. Kad se svaki broj zameni sa toliko upitnika, postaju iste dužine, i ostaje najprostije moguće poređenje. Upitnik ovde znači isto što i u ${concept("dzokeri-u-obrascu", "poređenju sa džokerima")}: bilo koje jedno slovo.</p>`],
      ["Zašto je tačno", `
        <p>Mesto u obrascu je isto ono koje taj znak zauzima u reči, jer su svi preskočeni pre njega već upisani. Skraćenica zato odgovara tačno kad obrazac ima dužinu reči, i kad je na svakom mestu upitnik ili pravo slovo.</p>`],
      ["Zamka: broj koji zauzme memoriju", `
        <p>Skraćenica ${code("a999999999")} ima samo deset znakova. Bez provere bi ovaj postupak pokušao da upiše skoro milijardu upitnika, dakle oko gigabajt, da bi na kraju ustanovio da reč ima najviše dvadeset slova. Zato se pre upisa pita da li broj uopšte staje u ostatak reči.</p>
        <p>To je opšte pravilo kad god mali ulaz određuje koliko se memorije zauzima, kao kod raspakivanja arhive: prvo granica, pa zauzimanje.</p>`],
      ["Zamka: prekoračenje pri čitanju broja", `
        <p>Broj se čita celim nizom cifara, i tek se onda poredi. Zato usput sme da bude ogroman. ${concept("saturating-mul", "saturating_mul")} ga u tom slučaju zadrži na najvećoj mogućoj vrednosti, umesto da se prelije i postane neki mali, naizgled ispravan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n dužina reči: obrazac nikad nije duži od reči i jedne skraćenice zajedno, a skraćenica ima najviše deset znakova. <b>Memorija, O(n)</b> za obrazac.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("peekable", "peekable")} dodaje metodu ${code("next_if")}: uzmi sledeći znak samo ako ispunjava uslov, a inače ga ostavi za sledeći krug.</li>
        <li>${concept("resize", "resize")} produži niz do nove dužine i popuni ga zadatom vrednošću.</li>
        <li>${concept("zip", "zip")} staje kod kraćeg od dva niza i to nikome ne javi. Zato poređenje dužina stoji ispred njega.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "2. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", best: true, technique: ["Two pointers"], title: "Broj pomeri mesto u reči", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Jedan pokazivač ide kroz skraćenicu, znak po znak. Drugi, <code>at</code>, stoji u reči. Cifre grade broj <code>skip</code>, a prvo slovo iza njih izvrši skok i uporedi se sa rečju.",
    pro: "Ništa se ne upisuje, i staje na prvoj grešci", con: "Broj na kraju nema slovo koje ga zatvara, pa se dodaje posebno",
    why: [["Zašto je izabrano", "Iste složenosti po vremenu, a bez ikakve dodatne memorije, i brže u svakom merenju."], ["Ključ", "Za skok nije potrebno znati koja se slova preskaču, nego samo koliko ih je."]],
    frames({ word, abbr }) {
      const f = [], n = word.length, once = new Set(), first = (k) => !once.has(k) && !!once.add(k);
      let at = 0, skip = 0;
      const START = "let mut skip = 0;", ZERO = "if c == b'0' && skip == 0 {", GROW = "skip = skip * 10 + usize::from(c - b'0');", FAR = "if skip > word.len() - at {", JUMP = "at += skip;", SAME = "if word.get(at) != Some(&c) {", END = "at + skip == word.len()";
      f.push({ i: -1, at, skip, hl: ["let mut at = 0;", START], say: `Oba pokazivača su na početku. ${code("at")} je prvo nepotrošeno mesto u reči, a ${code("skip")} broj koji se trenutno čita. Nula znači da nijedan broj nije započet.` });
      const stop = (i, say, hl) => { f.push({ i, at, skip, bad: true, hl, say }); f.push({ i, at, skip, bad: true, done: true, answer: false, hl: ["pub fn valid_word_abbreviation"], say: `Ostatak skraćenice se ne čita. ${answerText(false)}` }); return f; };
      for (let i = 0; i < abbr.length; i++) {
        const c = abbr[i];
        if (isDigit(c)) {
          if (c === "0" && skip === 0) return stop(i, `Cifra 0, a nijedan broj nije započet. To bi bila vodeća nula, i skraćenica nije ispravna.`, [ZERO]);
          const was = skip;
          skip = skip * 10 + Number(c);
          if (skip > n - at) return stop(i, `${code("skip")} je sada ${skip}, a od mesta ${at} do kraja reči ${plural(n - at, "je ostalo", "su ostala", "je ostalo")} ${letters(n - at)}. Svaka sledeća cifra bi broj samo uvećala, pa se staje odmah.`, [GROW, FAR]);
          f.push({ i, at, skip, hl: [GROW], say: was ? `Još jedna cifra: ${was} · 10 + ${c} = ${skip}.${c === "0" ? " Ovde nula nije vodeća, jer je broj već započet." : ""} Skok i dalje čeka.` : `Cifra ${code(c)}: ${code("skip")} je ${skip}. ${first("wait") ? `${code("at")} se <b>još ne pomera</b>, jer iza može da bude još cifara.` : "Skok čeka kraj broja."}` });
          continue;
        }
        const jumped = skip;
        at += skip;
        skip = 0;
        if (jumped) f.push({ i, at, skip, jumped, hl: [JUMP], say: `Slovo ${code(c)} zatvara broj. Skok za ${jumped}: ${at - jumped} + ${jumped} = ${at}. ${first("jump") ? "Preskočena slova nisu ni pogledana." : ""}`.trim() });
        if (at >= n) return stop(i, `Na mestu ${at} reč se već završila, a skraćenica ima još slovo ${code(c)}. ${code("get")} tu vraća ${code("None")}, pa se slovo ne poklapa.`, [SAME]);
        if (word[at] !== c) return stop(i, `U reči je na mestu ${at} slovo ${code(word[at])}, a u skraćenici ${code(c)}. Ne poklapa se.`, [SAME]);
        at++;
        f.push({ i, at, skip, hit: at - 1, hl: [SAME, "at += 1;"], say: `${code(c)} je i u reči, na mestu ${at - 1}. Oba pokazivača idu za jedno dalje.` });
      }
      const ok = at + skip === n;
      f.push({ i: abbr.length, at, skip, tail: skip, bad: !ok, done: true, answer: ok, hl: [END], say: `Skraćenica je pročitana. ${skip ? `Broj ${skip} sa kraja niko nije zatvorio, pa se dodaje ovde: ${at} + ${skip} = ${at + skip}` : `Potrošeno je ${at}`}, a reč ima ${letters(n)}. ${ok ? "Tačno do kraja." : "Ostatak reči nije pokriven."} ${answerText(ok)}` });
      return f;
    },
    draw(f, { word, abbr }) {
      const look = (i) => (f.done && f.answer ? "found" : f.jumped && i >= f.at - f.jumped && i < f.at ? "active" : f.tail && i >= f.at && i < f.at + f.tail ? "active" : i === f.hit ? "found" : i === f.at && !f.done ? (f.bad ? "compare" : "active") : i < f.at ? "seen" : "idle");
      const px = X(f.at) + CW / 2 - 2, text = f.at < word.length ? "at" : "kraj";
      return [...row("a", 40, "skraćenica", abbr, (i) => (i === f.i ? (f.bad ? "compare" : "active") : i < f.i ? "seen" : "idle")),
        ...row("w", 140, "reč", word, look), ...index(word.length, 196), mark.text("at", Math.min(px, W - 30), 220, text, { anchor: "middle", cls: "strong", size: 15 }),
        strong("s", 266, `at = ${f.at}     skip = ${f.skip}`), strong("v", 306, f.done ? (f.answer ? "odgovara" : "ne odgovara") : "")];
    },
    article: [
      ["Ideja", `
        <p>Od obrasca iz <a href="#razvijanje">prethodnog rešenja</a> upitnici nikad ne učestvuju u poređenju: sa njima se sve slaže. Zato ne moraju ni da se upišu. Dovoljno je znati do kog mesta u reči se stiglo. To su ${concept("dva-pokazivaca", "dva pokazivača")} koji ne idu istim korakom: jedan uvek za jedan znak, drugi za koliko broj kaže.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog znaka važi: pročitani deo skraćenice pokriva tačno prvih ${code("at + skip")} slova reči, i sva slova u njemu se poklapaju. Cifra menja samo ${code("skip")}. Slovo prvo prebaci ${code("skip")} u ${code("at")}, pa potroši još jedno mesto. Na kraju je odgovor potvrdan kad pokriveni deo jeste cela reč.</p>`],
      ["Zašto skok čeka", `
        <p>Kad se pročita cifra 1, ne zna se da li je to broj 1 ili početak broja 12. Kad bi se skočilo odmah za 1, pa za 2, preskočila bi se tri slova umesto dvanaest. Zato cifre samo grade broj, a skok izvrši prvo slovo iza njih. Ako takvog slova nema, to uradi poslednji red.</p>`],
      ["Jedna promenljiva za dva pitanja", `
        <p>${code("skip == 0")} znači „nijedan broj nije započet“. To je pouzdano samo zato što se vodeća nula odmah odbija: započet broj nikad nije nula. Provera nule tako čuva i samu sebe, i ne treba posebna oznaka „u broju sam“.</p>`],
      ["Zašto ništa ne može da se prelije", `
        <p>Posle svake cifre se proveri da li broj prelazi ostatak reči, i tada se odmah izlazi. Broj koji se dalje množi sa 10 zato nikad nije veći od dužine reči, dakle od 20. Ni skraćenica od hiljadu devetki ne pravi problem: staje se najkasnije kod druge ili treće cifre.</p>
        <p>Ista provera čuva i oduzimanje ${code("word.len() - at")}: ${code("at")} nikad ne pređe dužinu reči.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz kroz skraćenicu, a preskočena slova reči se i ne čitaju. Skraćenica koja odgovara nije duža od reči, a ona koja je duža otpada najkasnije na prvom slovu preko kraja. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("word.get(at) != Some(&c)")} pokriva dva slučaja odjednom: drugo slovo, i mesto iza kraja. Pisanje ${code("word[at]")} bi u drugom slučaju prekinulo program. Vidi ${concept("get", "get")}.</li>
        <li>${concept("as-bytes", "as_bytes")} daje pristup po mestu bez kopiranja. To je u redu jer su u reči samo mala engleska slova, po jedan bajt.</li>
        <li>${code("usize::from(c - b'0')")}: razlika dva bajta je vrednost cifre, a pretvaranje u ${code("usize")} ne može da izgubi ništa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 408, title: "Valid Word Abbreviation", difficulty: "Lako", url: "https://leetcode.com/problems/valid-word-abbreviation/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: skraćenice sa brojem preskočenih slova (i18n, k8s) se u programima prepoznaju iz spiska, a ne proveravaju; za pravila sa džokerima postoji kartica sablon-sa-zvezdicom",
      summary: "Da li skraćenica, u kojoj brojevi stoje umesto preskočenih slova, odgovara reči.",
      topics: ["Strings"],
      techniques: ["Two pointers", "Wildcard matching"],
      structures: ["String", "Vec"],
      rust: ["any and all", "as_bytes", "get", "peekable", "resize", "saturating_mul", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "word", label: "reč", size: 22 }, { id: "abbr", label: "skraćenica", size: 12 }],
      presets: [
        { label: "Dvocifren broj, i broj na kraju", values: { word: "administracija", abbr: "a10i2" } },
        { label: "LeetCode 1", values: { word: "internationalization", abbr: "i12iz4n" } },
        { label: "LeetCode 2", values: { word: "apple", abbr: "a2e" } },
        { label: "Vodeća nula", values: { word: "substitution", abbr: "s010n" } },
        { label: "Broj preko kraja", values: { word: "kuca", abbr: "k4" } },
        { label: "Ogroman broj", values: { word: "kuca", abbr: "k999999999" } },
        { label: "Reč ostane nepokrivena", values: { word: "kuca", abbr: "k2" } },
        { label: "Slovo iza kraja reči", values: { word: "kuca", abbr: "4a" } },
        { label: "Samo broj", values: { word: "programiranje", abbr: "13" } },
      ],
      parse(q) {
        const word = q.word.trim(), abbr = q.abbr.trim();
        if (!/^[a-z]+$/.test(word) || word.length > MAX_N) throw new Error(`reč: potrebno je od 1 do ${MAX_N} malih engleskih slova.`);
        if (!/^[a-z0-9]+$/.test(abbr) || abbr.length > MAX_A) throw new Error(`skraćenica: potrebno je od 1 do ${MAX_A} znakova, malih engleskih slova i cifara.`);
        return { word, abbr };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), word = range(n).map(() => "abc"[pick(3)]).join("");
        let abbr;
        do {
          const density = rnd();
          let run = 0;
          abbr = "";
          for (const c of word) { if (rnd() < density) run++; else { abbr += (run || "") + c; run = 0; } }
          abbr += run || "";
        } while (abbr.length > MAX_A);
        if (pick(2)) { const i = pick(abbr.length); abbr = abbr.slice(0, i) + "abc0123456789"[pick(13)] + abbr.slice(i + pick(2)); }
        return { word, abbr: abbr.slice(0, MAX_A) };
      },
      /** Nezavisno od scena: skraćenica postane regularni izraz. */
      valid: ({ word, abbr }, ans) => ans === (!/(^|[a-z])0/.test(abbr) && new RegExp(`^${abbr.replace(/\d+/g, (d) => (Number(d) > MAX_N ? "[0-9]" : `.{${d}}`))}$`).test(word)),
    },
    scenes: [task, expand, pointers],
    compare: {
      nLabel: "dužina reči", race: [3, 5, 10, 20],
      layouts: [["mixed", "ispravna"], ["changed", "jedno slovo pogrešno"], ["number", "samo broj"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju reč i skraćenicu, od najviše deset znakova. U vreme ulazi i oslobađanje oba teksta. Zadatak dozvoljava reč do 20 slova.",
      verdictTitle: "Izabrano: dva pokazivača",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => `${num(Math.round(v))} ns`;
        const a = at("mixed", 20), s = at("mixed", 3), c = at("changed", 20), o = at("number", 20), kinds = { mixed: "ispravna", changed: "jedno slovo pogrešno", number: "samo broj" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.expand < r.two_pointers * 0.97).map((r) => `<li>${kinds[l]}, n = ${r.n}: ${t(r.expand)} prema ${t(r.two_pointers)}</li>`));
        return `<p>Oba rešenja su O(n), ali dva pokazivača ne traže nikakvu dodatnu memoriju. Za reč od 20 slova i ispravnu skraćenicu treba im ${t(a.two_pointers)}.</p>
        <ul><li><b>Zašto ne razvijanje:</b> ${t(a.expand)} za isti ulaz, odnos ${x(a.expand, a.two_pointers)}. Za reč od tri slova je odnos ${x(s.expand, s.two_pointers)}. Obrazac mora da se zauzme, upiše, pročita i oslobodi.</li>
        <li><b>Kad je jedno slovo pogrešno:</b> ${t(c.two_pointers)} prema ${t(c.expand)} za 20 slova. Razvijanje grešku vidi tek kad je obrazac gotov.</li>
        <li><b>Kad je cela reč jedan broj:</b> ${t(o.two_pointers)} prema ${t(o.expand)}. Dva pokazivača tada reč i ne čitaju, a razvijanje upisuje 20 upitnika.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>
        <p>Vremena su reda sto nanosekundi, i u svakom je i oslobađanje dva ulazna teksta. Odnosi samih postupaka su zato veći od ovih.</p>`;
      },
      article: [
        ["Šta svako rešenje pravi od broja", `
          <table><thead><tr><th>rešenje</th><th>broj 12 postaje</th><th>kad se vidi greška u slovu</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>razvijanje</td><td>12 upisanih upitnika</td><td>posle celog obrasca</td><td>dužina reči</td></tr>
          <tr><td>dva pokazivača</td><td>jedno sabiranje</td><td>na tom slovu</td><td>dva broja</td></tr></tbody></table>`],
        ["Zašto su samo dva rešenja", `
          <p>Skraćenica ne ostavlja nikakav izbor: svaki njen znak ima tačno jedno značenje i jedno mesto u reči. Nema šta da se pretražuje, pa nema ni vraćanja unazad ni tabele. Ostaje samo pitanje da li se preskočena mesta upisuju ili samo broje.</p>
          <p>Drugačije je kod obrazaca sa zvezdicom, gde jedan znak pokriva nepoznat broj slova. Vidi ${problem("0044_wildcard_matching", "Wildcard Matching")}.</p>`],
        ["Treći oblik, izmeren ali bez scene", `
          <p>Skraćenica može prvo da se podeli na grupe cifara i grupe slova, sa ${concept("chunk-by", "chunk_by")}. Grupa slova skine svoj deo sa početka reči pomoću ${concept("strip-prefix", "strip_prefix")}, a grupa cifara se pretvori u broj sa ${concept("parse", "parse")} i skine toliko slova. Ako reč na kraju ostane prazna, sve se slaže.</p>
          <p>To su ista dva pokazivača, samo korakom od cele grupe. Prekoračenje tu rešava ${code("parse")}, koji za prevelik broj vraća grešku. Kod je pregledan, ali kroz svaku grupu prolazi više puta, i u merenju je bio sporiji od znaka po znak na svakoj merenoj dužini.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Nabrajanje svih skraćenica reči</b>, pa traženje zadate među njima. Tačno je po definiciji, i testovi ga koriste kao uzor za kratke reči. Za 20 slova ih je preko milion.</li>
          <li><b>Regularni izraz.</b> Od ${code("i12iz4n")} nastane ${code("^i.{12}iz.{4}n$")}. Vodeća nula mora da se proveri posebno, a u Rustu za to treba spoljni paket.</li>
          <li><b>Provera samo dužine.</b> Zbir slova i brojeva mora da bude dužina reči. To je potrebno, ali nije dovoljno: ${code("a3x")} pokriva pet mesta, koliko ima i reč ${code("apple")}, a poslednje slovo nije isto.</li></ul>`],
      ],
    },
  });
})();
