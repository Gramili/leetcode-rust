// Generalized Abbreviation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const abbrs = (n) => `${n} ${plural(n, "skraćenica", "skraćenice", "skraćenica")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 4;

  // ---------- račun ----------
  /** Skraćenica za izbor: `hide[i]` kaže da li je slovo i sakriveno. */
  const build = (word, hide) => {
    let text = "", run = 0;
    hide.forEach((h, i) => { if (h) run++; else { text += (run || "") + word[i]; run = 0; } });
    return text + (run || "");
  };
  const bitsOf = (mask, n) => range(n).map((i) => (mask >> i) & 1);
  const all = (word) => range(2 ** word.length).map((m) => build(word, bitsOf(m, word.length)));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const LW = 64, LX = (i, n) => (W - n * LW) / 2 + i * LW + 3;
  /** Slova reči; `hide[i]`: true sakriveno, false ostaje, undefined još nije odlučeno. */
  const wordRow = (word, y, hide, at) => [...word].map((c, i) => mark.cell("w" + i, LX(i, word.length), y, LW - 6, 42, c, { size: 20, state: i === at ? "compare" : hide[i] == null ? "idle" : hide[i] ? "seen" : "found" }));
  /** Skraćenice redom, po osam u redu. */
  const grid = (items, count, y, look) => range(count).map((j) => mark.cell("g" + j, 28 + (j % 8) * 88, y + Math.floor(j / 8) * 46, 80, 36, items[j] ?? "", { size: 16, state: j < items.length ? look(j) : "ghost" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Neka slova postaju broj", height: 300,
    lead: "Skraćenica nastaje kad se neki delovi reči zamene svojom dužinom. Vrati <b>sve</b> skraćenice zadate reči, u bilo kom redosledu.",
    frames({ word }) {
      const n = word.length, f = [], A = all(word);
      f.push({ hide: [], shown: 0, title: word, say: `Reč ${code(word)} ima ${letters(n)}. Za svako se posebno odlučuje: ostaje, ili se sakrije i samo prebroji.` });
      f.push({ hide: Array(n).fill(false), shown: 0, title: `ništa nije sakriveno: ${word}`, say: `Ako ništa nije sakriveno, ostaje cela reč. I ona je ispravna skraćenica.` });
      if (n > 1) {
        const two = range(n).map((i) => i < 2);
        f.push({ hide: two, shown: 0, title: `ispravno: ${build(word, two)}`, say: `Zamka: sakrivena su dva <b>susedna</b> slova. To je jedan broj, ${code(build(word, two))}, a ne dva broja jedan do drugog, ${code("11" + word.slice(2))}. Delovi koji se menjaju ne smeju da se dodiruju.` });
      }
      if (n > 2) {
        const gap = range(n).map((i) => i !== 1);
        f.push({ hide: gap, shown: 0, title: `ispravno: ${build(word, gap)}`, say: `Dva broja smeju da postoje samo ako je između njih bar jedno slovo: ${code(build(word, gap))}.` });
      }
      f.push({ hide: Array(n).fill(true), shown: 0, title: `sve je sakriveno: ${n}`, say: `Kad se sakrije sve, ostaje samo dužina, ${code(n)}.` });
      f.push({ hide: [], shown: A.length, title: `skraćenica ima ${A.length}`, answer: A, say: `Svako od ${n} slova ima dve mogućnosti, pa izbora ima 2 na ${n}, dakle ${A.length}. Svaki daje drugačiji tekst, i to su sve skraćenice.` });
      return f;
    },
    draw: (f, { word }) => [label("l", 28, 30, "zeleno ostaje, sivo je sakriveno"), ...wordRow(word, 48, f.hide), center("t", 136, f.title), ...grid(f.shown ? all(word) : [], 2 ** word.length, 176, () => "found")],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("word")} su to ${code("word, 1ord, w1rd, 2rd, wo1d, 1o1d, w2d, 3d, wor1, 1or1, w1r1, 2r1, wo2, 1o2, w3, 4")}. Ima ih 16. Za ${code("a")} su dve: ${code("a")} i ${code("1")}.</p>`],
      ["Skraćenica je izbor slova", `
        <p>Kad se zna koja su slova sakrivena, skraćenica je određena: svaka neprekinuta grupa sakrivenih postaje njihov broj. Zato je zadatak isti kao nabrajanje svih ${concept("podskupovi", "podskupova")}, kao u zadatku <a href="../leetcode_0078_subsets/index.html">Subsets</a>. Novo je samo to što susedna sakrivena slova moraju da se saberu.</p>`],
      ["Zašto nema duplikata", `
        <p>Iz skraćenice se izbor može pročitati nazad: broj preskače toliko slova, a slovo stoji na svom mestu. Dva različita izbora zato ne mogu da daju isti tekst, čak ni kad reč ima jednaka slova. Za ${code("aa")} su ${code("1a")} i ${code("a1")} dve različite skraćenice.</p>`],
      ["Granice iz zadatka", `
        <p>Reč ima od 1 do 15 malih slova, pa skraćenica ima najviše 32.768. Pošto se traže sve, nijedno rešenje ne može brže od samog ispisa. Od desetog slova broj ima dve cifre, na primer ${code("a12n1")}. Na slici se to ne vidi, jer reč ima najviše četiri slova, ali testovi idu do 15.</p>`],
      ["Zamke", `
        <ul><li><b>Dva broja jedan do drugog.</b> ${code("11rd")} bi značilo jedanaest sakrivenih, a ne jedno i još jedno.</li>
        <li><b>Broj na kraju.</b> Upisuje se tek kad naiđe slovo koje ostaje. Ako ga nema, mora da se upiše posle poslednjeg slova.</li>
        <li><b>Nula.</b> Kad ništa ne čeka, ne piše se ništa: ${code("w0ord")} nije skraćenica.</li></ul>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Dve grane za svako slovo", height: 370,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Rekurzija ide slovo po slovo. Prvo ga sakrije i uveća brojač, pa se vrati i zadrži ga. Na dnu je jedna gotova skraćenica.",
    pro: "Jedan zajednički tekst, i lako se dodaje uslov koji odseca grane", con: "Poziva ima oko dva puta više nego skraćenica",
    why: [["Prednost", "Ako trebaju samo neke skraćenice, na primer do određene dužine, cela grana može da se preskoči."], ["Mana", "Kad trebaju sve, sami pozivi su čist trošak."]],
    frames({ word }) {
      const n = word.length, f = [], done = [], seen = [];
      let first = true, kept = false;
      f.push({ path: "", seen: ["r"], done: 0, hl: ["extend(&word, 0, &mut text, &mut found);"], say: `Početak: tekst je prazan i ništa ne čeka. Svaki nivo stabla odlučuje o jednom slovu. Levo se ide kad se slovo sakrije, desno kad ostaje.` });
      seen.push("r");
      const go = (path) => {
        const i = path.length;
        if (i === n) return;
        for (const h of ["h", "k"]) {
          const next = path + h, hide = [...next].map((c) => c === "h"), text = build(word.slice(0, i + 1), hide), leaf = i + 1 === n;
          const run = /h*$/.exec(next)[0].length, wait = /h*$/.exec(path)[0].length;
          seen.push("r" + next);
          if (leaf) done.push(text);
          const what = h === "h" ? `${word[i]} se <b>sakriva</b>, i čeka ${run}.` : `${word[i]} <b>ostaje</b>.${wait ? ` Pre njega se upiše broj koji je čekao, ${wait}.` : ""}`;
          f.push({ path: next, seen: [...seen], done: done.length, leaf,
            hl: leaf ? ["found.push(text.clone());"] : h === "h" ? ["extend(letters.as_str(), hidden + 1, text, found);"] : ["text.push(letter);", "extend(letters.as_str(), 0, text, found);"],
            say: `${what}${leaf ? ` Kraj reči: ${h === "h" ? "zaostali broj se upiše i sačuva" : "sačuva"} se ${code(text)}.${first ? " Čuva se kopija, jer se isti tekst dalje menja." : ""}` : h === "h" && run === 1 && i === 0 ? " Broj se još ne upisuje, jer i sledeće slovo može da bude sakriveno." : h === "k" && !kept ? " Tekst je pre toga vraćen na dužinu koju je imao na ulazu u poziv." : ""}` });
          if (leaf) first = false;
          if (h === "k") kept = true;
          go(next);
        }
      };
      go("");
      f.push({ path: null, seen: [...seen], done: done.length, answer: done, hl: ["pub fn generate_abbreviations"], say: `Svi listovi su obiđeni: ${abbrs(done.length)}. Za to je bilo ${2 ** (n + 1) - 1} poziva.` });
      return f;
    },
    draw(f, { word }) {
      const n = word.length, m = [], seen = new Set(f.seen), H = 62;
      const at = (path) => { const d = path.length, idx = [...path].reduce((v, c) => v * 2 + (c === "k" ? 1 : 0), 0); return { x: 66 + ((idx + 0.5) * 680) / 2 ** d, y: 40 + d * H }; };
      const w = n < 4 ? 64 : 39;
      const visit = (path) => {
        const p = at(path), here = "r" + path, on = f.path != null && f.path.startsWith(path), text = build(word.slice(0, path.length), [...path].map((c) => c === "h"));
        if (path) { const q = at(path.slice(0, -1)); m.push(mark.link("e" + path, q.x, q.y + 32, p.x, p.y, { state: !seen.has(here) ? "dim" : on ? "active" : "idle" })); }
        if (path.length < n) for (const c of ["h", "k"]) visit(path + c);
        m.push(mark.cell(here, p.x - w / 2, p.y, w, 32, seen.has(here) ? text : "", { size: n < 4 ? 15 : 14, state: !seen.has(here) ? "ghost" : f.path === path ? (f.leaf ? "found" : "active") : path.length === n ? "found" : on ? "active" : "seen" }));
      };
      visit("");
      for (let i = 0; i < n; i++) m.push(label("d" + i, 8, 40 + (i + 1) * H + 21, `slovo ${word[i]}`, { size: 12 }));
      m.push(label("c", 740, 24, `sačuvano: ${f.done} od ${2 ** n}`, { anchor: "end" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Za svako slovo postoje dve odluke, pa pozivi čine binarno stablo dubine n. Svaki list je jedna skraćenica. Na slici u čvoru stoji skraćenica pročitanog dela reči. U kodu je to rastavljeno na dvoje: ${code("text")} je ono što je sigurno upisano, a ${code("hidden")} broj koji još čeka.</p>`],
      ["Zašto broj čeka", `
        <p>Dok se slova kriju jedno za drugim, broj se menja: 1, pa 2, pa 3. Da se upisuje odmah, morao bi stalno da se briše i ispravlja. Zato se upisuje tek kad se grupa završi, a to se dešava na slovu koje ostaje ili na kraju reči.</p>`],
      ["Zašto se tekst vraća", `
        <p>Svi pozivi pišu u isti ${code("String")}. Poziv zapamti dužinu na ulazu i na izlazu skrati tekst na nju, sa ${concept("truncate", "truncate")}. Pojedinačan ${code("pop")} ne bi bio dovoljan, jer je pored slova možda upisan i broj od jedne ili dve cifre. To je ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>: poziva je 2ⁿ⁺¹ − 1, a na svakom listu se kopira do n znakova. Za 15 slova to je 65.535 poziva. <b>Memorija, O(n)</b> pored odgovora: jedan tekst i n poziva u dubinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("letters.as_str()")} je ostatak reči posle pročitanog slova, bez kopiranja i bez računanja mesta.</li>
        <li>${code("close")} upisuje cifre samo. Oblik ${code("hidden.to_string()")} je kraći, ali svaki put napravi nov ${code("String")}, pa ga odmah baci. Koliko to košta, piše u poređenju.</li>
        <li>${concept("let-else", "let … else")} odvaja kraj reči od glavnog toka funkcije.</li></ul>`],
    ],
  };

  // ---------- 2. bitmaske ----------
  const masks = {
    id: "bitmaske", tab: "2. Bitmaske", name: "Bitmaske", file: "bitmasks", technique: ["Bitmask"], title: "Svaki broj od 0 do 2ⁿ − 1 je jedan izbor", height: 330,
    time: "O(n · 2ⁿ)", space: "O(1)",
    lead: "Bit i kaže da li je slovo i sakriveno. Brojanjem od 0 do 2ⁿ − 1 prođu se svi izbori, a svaki se pretvara u tekst jednim prolazom kroz reč.",
    pro: "Bez rekurzije i bez pomoćnog stanja; svaka skraćenica se dobija nezavisno, po rednom broju", con: "Zajednički počeci se svaki put prave iznova",
    why: [["Prednost", "Posao može da se podeli na delove, na primer po nitima, samo podelom opsega."], ["Mana", "Za svaku skraćenicu se čita cela reč."]],
    frames({ word }) {
      const n = word.length, f = [], made = [];
      f.push({ mask: null, items: [], hl: ["for mask in 0_u32..1 << word.len() {"], say: `Maske idu od 0 do ${2 ** n - 1}. Najniži bit pripada <b>prvom</b> slovu, pa je na slici ispod njega, levo. U običnom zapisu broja bi stajao krajnje desno.` });
      let grouped = false, tail = false;
      for (let m = 0; m < 2 ** n; m++) {
        const hide = bitsOf(m, n), text = build(word, hide), on = range(n).filter((i) => hide[i]);
        made.push(text);
        const group = on.some((i) => hide[i + 1]), end = hide[n - 1];
        let say = !m ? `Maska 0: nijedan bit nije upaljen, pa ostaje cela reč.` : m === 2 ** n - 1 ? `Maska ${m}: upaljeni su svi bitovi. Ostaje samo broj, ${code(text)}.` : `Maska ${m}: ${on.length === 1 ? "sakriveno je" : "sakrivena su"} ${on.map((i) => word[i]).join(", ")}, i nastaje ${code(text)}.`;
        if (group && !grouped && m < 2 ** n - 1) { grouped = true; say += " Susedne jedinice su jedna grupa i daju jedan broj."; }
        if (end && !tail) { tail = true; say += " Reč se završava sakrivenim slovom, pa se broj upisuje tek posle petlje."; }
        f.push({ mask: m, items: [...made], hl: !m ? ["text.push(letter);"] : ["if mask >> i & 1 == 1 {", "hidden += 1;"], say });
      }
      f.push({ mask: null, items: made, done: true, answer: made, hl: ["pub fn generate_abbreviations"], say: `Sve maske su prošle: ${abbrs(made.length)}. Reč je pročitana ${made.length} puta, ukupno ${made.length} · ${n} = ${made.length * n} slova.` });
      return f;
    },
    draw(f, { word }) {
      const n = word.length, hide = f.mask == null ? [] : bitsOf(f.mask, n).map(Boolean);
      return [label("l", 28, 30, "reč, i ispod svakog slova njegov bit"), ...wordRow(word, 44, hide), ...range(n).map((i) => mark.cell("b" + i, LX(i, n), 92, LW - 6, 34, f.mask == null ? "" : hide[i] ? "1" : "0", { size: 17, state: f.mask == null ? "ghost" : hide[i] ? "active" : "idle" })),
        center("t", 164, f.mask == null ? (f.done ? `skraćenica: ${f.items.length}` : "nijedna maska još nije uzeta") : `maska ${f.mask}: ${f.items.at(-1)}`), ...grid(f.items, 2 ** n, 200, (j) => (f.done || j === f.items.length - 1 ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Izbor sakrivenih slova je ${concept("bitmaska", "bitmaska")}. Svaki izbor je tačno jedan broj od 0 do 2ⁿ − 1, pa nabrajanje postaje obična petlja.</p>`],
      ["Od maske do teksta", `
        <p>Prolazi se kroz slova. Upaljen bit uvećava brojač. Ugašen bit prvo upiše brojač, ako nije nula, pa slovo. Zato susedne jedinice same postanu jedan broj.</p>`],
      ["Zamka: grupa na kraju reči", `
        <p>Broj se upisuje kad naiđe slovo koje ostaje. Ako se reč završava sakrivenim slovima, takvog nema. Zato posle petlje mora da stoji još jedan ${code("close")}. Bez njega bi maska 0 radila ispravno, pa se greška na prvi pogled ne vidi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>, i to uvek ceo proizvod: za 15 slova je 32.768 · 15, oko pola miliona koraka. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("0_u32..1 << word.len()")}: tip na početku važi i za kraj opsega. Sa 32 bita ima mesta za reč do 31 slova, dakle mnogo više od 15.</li>
        <li>${code("mask >> i & 1 == 1")} se čita kao ${code("((mask >> i) & 1) == 1")}. U jeziku C bi poređenje imalo prednost, pa bi rezultat bio pogrešan.</li></ul>`],
    ],
  };

  // ---------- 3. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "3. Udvostručavanje", name: "Udvostručavanje", file: "doubling", best: true, technique: ["Doubling"], title: "Od svake započete skraćenice nastaju dve", height: 330,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Čuva se spisak skraćenica za pročitani deo reči. Svako novo slovo ga udvostruči: original slovo sakrije, a njegova kopija ga zadrži.",
    pro: "Bez rekurzije, a zajednički počeci se prave samo jednom; na dužim rečima najbrže u merenju", con: "Uz svaki tekst ide i broj koji čeka, pa spisak zauzima više dok traje posao",
    why: [["Zašto je izabrano", "Složenost je svuda ista, a ovde se najmanje radi uz sam ispis: jedna kopija po skraćenici."], ["Ključ", "Sakrivanje slova ne dira tekst, samo uveća broj uz njega."]],
    frames({ word }) {
      const n = word.length, f = [], list = [["", 0]];
      const snap = (o) => f.push({ list: list.map((x) => [...x]), ...o });
      snap({ at: null, hl: ["started.push((String::with_capacity(n), 0));"], say: "Pre prvog slova postoji jedna započeta skraćenica: prazan tekst, i ništa ne čeka." });
      let waited = false;
      for (let k = 0; k < n; k++) {
        const c = word[k], size = list.length;
        for (let i = 0; i < size; i++) {
          const [text, run] = list[i];
          const kept = text + (run || "") + c;
          list[i] = [text, run + 1];
          list.push([kept, 0]);
          snap({ at: k, old: i, fresh: list.length - 1, hl: ["kept.push(letter);", "*hidden += 1;"], say: `${i === 0 ? `Slovo <b>${c}</b>: ${size === 1 ? "u spisku je jedna" : `u spisku ih je ${size}, a petlja ide samo kroz njih`}. ` : ""}Kopija ${run && !waited ? `upiše broj koji je čekao i zadrži ${c}` : `zadržava ${c}`}: ${code(kept)}. Original ga sakriva, pa sada čeka ${run + 1}.${run === 0 && i > 0 && text ? ` Njegov tekst ostaje ${code(text)}.` : ""}` });
          if (run) waited = true;
        }
      }
      const ans = list.map(([t, r]) => t + (r || ""));
      snap({ at: null, end: true, hl: ["close(&mut text, hidden);"], say: "Reč je pročitana. Neki tekstovi još imaju broj koji čeka, i on sada ide na kraj." });
      f.push({ list: ans.map((t) => [t, 0]), done: true, at: null, answer: ans, hl: ["started.into_iter().map(finish).collect()"], say: `Brojevi su upisani. Ukupno ${plural(ans.length, "je", "su", "je")} ${abbrs(ans.length)}, jer je svako slovo udvostručilo spisak.` });
      return f;
    },
    draw(f, { word }) {
      const n = word.length, items = f.list.map(([t, r]) => (r ? `${t}+${r}` : t || "prazno"));
      return [label("l", 28, 30, "reč"), ...wordRow(word, 44, [], f.at ?? -1), center("t", 124, f.done ? `skraćenica: ${f.list.length}` : f.at == null ? (f.end ? "ostalo je da se upišu brojevi" : "pre prvog slova") : `slovo ${word[f.at]}: u spisku ${f.list.length}`),
        label("s", 28, 164, f.done ? "gotove skraćenice" : "started: tekst, a iza znaka + broj koji čeka"), ...grid(items, 2 ** n, 178, (j) => (f.done ? "found" : j === f.fresh ? "found" : j === f.old ? "active" : "seen")),
        ...(f.old == null ? [] : [label("k", 28, 300, "zeleno je kopija koja zadržava slovo, a drugo istaknuto polje je original")])];
    },
    article: [
      ["Ideja", `
        <p>Skraćenice reči ${code("wo")} se dobijaju iz skraćenica reči ${code("w")}: svakoj se doda slovo o, vidljivo ili sakriveno. Zato je dovoljno krenuti od prazne i dodavati slovo po slovo. Isto ${concept("udvostrucavanje", "udvostručavanje")} pravi i sve podskupove.</p>`],
      ["Zašto uz tekst ide broj", `
        <p>Iz teksta ${code("w1")} se posle sakrivanja sledećeg slova mora dobiti ${code("w2")}. Da je jedinica već upisana, trebalo bi je naći, pročitati i zameniti. Ovako je tekst i dalje ${code("w")}, a broj sa strane poraste sa 1 na 2.</p>`],
      ["Zašto je tačno", `
        <p>Posle k slova spisak sadrži tačno po jednu stavku za svaki izbor među njima. Za k = 0 je to jedan prazan izbor. Sledeće slovo svaki izbor deli na dva, a nijedna dva ne spaja. Posle n slova ih je zato 2ⁿ.</p>`],
      ["Zamka: petlja nad spiskom koji raste", `
        <p>U petlji se na kraj spiska dodaju nove stavke, a one za ovo slovo ne smeju ponovo da se obrade. Opseg ${code("0..started.len()")} se izračuna jednom, pre prvog koraka, pa u njega ulaze samo stare. U jezicima u kojima se uslov petlje proverava svaki put, ovo bi bila beskonačna petlja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>: skraćenica ima 2ⁿ, i svaka je do n znakova. Kopija se pravi tačno po jedna za svaku osim prve.</p>
        <p><b>Memorija, O(2ⁿ)</b> pored samih tekstova: jedan broj uz svaki, a zbog poravnanja par zauzima 32 bajta umesto 24.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let (text, hidden) = &mut started[i]")} pozajmljuje stavku samo dok se pravi kopija. Pozajmica se završi pre ${code("push")}, pa prevodilac dozvoljava da spisak posle toga raste.</li>
        <li>${concept("with-capacity", "String::with_capacity(n)")} odmah uzme dovoljno za najdužu skraćenicu, a to je cela reč. Tekst zato nikad ne mora da se seli.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 320, title: "Generalized Abbreviation", difficulty: "Srednje", url: "https://leetcode.com/problems/generalized-abbreviation/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: nabrajanje svih podskupova je već na kartici sve-kombinacije, a ovakav zapis skraćenica se u programima ne sreće",
      summary: "Nabroj sve skraćenice reči, gde se svaka grupa sakrivenih slova zamenjuje svojom dužinom.",
      topics: ["Strings", "Subsets"],
      techniques: ["Backtracking", "Bitmask", "Doubling"],
      structures: ["String", "Vec"],
      rust: ["Bit shifts", "char::from", "let else", "truncate", "with_capacity"],
    },
    input: {
      fields: [{ id: "word", label: "reč", size: 10 }],
      presets: [
        { label: "Tri slova", values: { word: "sat" } },
        { label: "LeetCode 1", values: { word: "word" } },
        { label: "LeetCode 2: jedno slovo", values: { word: "a" } },
        { label: "Jednaka slova", values: { word: "aaa" } },
        { label: "Dva slova", values: { word: "da" } },
      ],
      parse(q) {
        const word = q.word.trim();
        if (!/^[a-z]+$/.test(word) || word.length > MAX_N) throw new Error(`reč: za prikaz ima od 1 do ${MAX_N} mala slova engleske abecede.`);
        return { word };
      },
      random: (rnd) => ({ word: range(1 + Math.floor(rnd() * MAX_N)).map(() => "abcdxyz"[Math.floor(rnd() * 7)]).join("") }),
      /** Nezavisno od scena: svaka se pročita nazad nad rečju, sve su različite, i ima ih 2ⁿ. */
      valid({ word }, ans) {
        const fits = (s) => { let i = 0; for (const [t] of s.matchAll(/\d+|[a-z]/g)) { if (/\d/.test(t)) i += t[0] === "0" ? NaN : Number(t); else if (word[i++] !== t) return false; } return i === word.length; };
        return ans.length === 2 ** word.length && new Set(ans).size === ans.length && ans.every(fits);
      },
    },
    scenes: [task, back, masks, doubling],
    compare: {
      nLabel: "dužina reči",
      layouts: [["word", "slučajna slova"]],
      race: [4, 8, 12, 15],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju reč, ali od slova posao ne zavisi, samo od dužine. U vreme ulazi i oslobađanje svih skraćenica, jednako za sva rešenja.",
      verdictTitle: "Izabrano: udvostručavanje",
      verdict(bench, num) {
        const at = (n) => bench.word.find((r) => r.n === n), one = (v) => num(Math.round(v * 10) / 10), pct = (a, b) => num(Math.round((a / b - 1) * 100));
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at(15), mid = at(8), names = { backtracking: "vraćanje unazad", bitmasks: "bitmaske" };
        const loses = bench.word.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.doubling * 0.97).map((k) => `${names[k]} za ${letters(r.n)}, ${t(r[k])} prema ${t(r.doubling)}`));
        return `<p>Sva tri imaju istu složenost, jer se sve skraćenice moraju ispisati. Za reč od 15 slova izabrano traje ${t(top.doubling)}, a za reč od 8 slova ${t(mid.doubling)}.</p>
        <ul><li><b>Zašto ne bitmaske:</b> za 15 slova ${t(top.bitmasks)}, ${one(top.bitmasks / top.doubling)} puta duže. Svaki tekst se sastavlja od prvog slova.</li>
        <li><b>Zašto ne vraćanje unazad:</b> za 15 slova ${t(top.backtracking)}, odnosno ${pct(top.backtracking, top.doubling)} % duže, a za 8 slova ${pct(mid.backtracking, mid.doubling)} %. Razlika je mala. Ako skraćenice ne treba čuvati, nego samo redom obraditi, vraćanje unazad je bolji izbor, jer mu treba samo O(n) memorije.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj dužini."} Gubi i po memoriji, jer uz svaki započet tekst drži i broj.</li>
        <li><b>Kako se upisuje broj:</b> vraćanje unazad sa ${code("to_string")} umesto ručno upisanih cifara za 15 slova traje ${t(top.to_string)}, ${one(top.to_string / top.backtracking)} puta duže. To je veća razlika od one između dva najbrža rešenja.</li></ul>`;
      },
      article: [
        ["Šta se radi ponovo", `
          <table><thead><tr><th>rešenje</th><th>zajednički počeci</th><th>posao pored ispisa</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>u jednom tekstu, kopira se na listu</td><td>2ⁿ⁺¹ − 1 poziva</td></tr>
          <tr><td>bitmaske</td><td>svaki put iznova</td><td>cela reč za svaku masku</td></tr>
          <tr><td>udvostručavanje</td><td>kopiraju se iz već gotovog</td><td>jedan broj uz svaki tekst</td></tr></tbody></table>`],
        ["Isto kao podskupovi, uz jedan broj", `
          <p>Tri rešenja su ista tri kao u zadatku <a href="../leetcode_0078_subsets/index.html">Subsets</a>. Dodat je samo broj sakrivenih slova koji čeka da se grupa završi. Isti dodatak treba svuda gde se uzastopna ponavljanja sažimaju, na primer kod zapisa ${code("3a2b")} umesto ${code("aaabb")}; vidi ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}.</p>`],
        ["Srodan zadatak", `
          <p>U zadatku <a href="../leetcode_0288_unique_word_abbreviation/index.html">Unique Word Abbreviation</a> svaka reč ima jednu skraćenicu, po čvrstom pravilu: prvo slovo, broj, poslednje. Ovde ih reč ima 2ⁿ. Iz bilo koje se, uz poznatu reč, vidi šta je sakriveno, ali se reč iz skraćenice ne može vratiti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prvo broj, pa slovo.</b> Rekurzija koja bira koliko slova sakriti pre sledećeg vidljivog, pa rešava ostatak. Isto stablo izbora, samo sa više grana po čvoru.</li>
          <li><b>Skraćenice svih završetaka reči u tabeli.</b> Svaka skraćenica se sastavi od početka i gotovog završetka. Kopiranja je više, a sve međurezultate treba čuvati.</li>
          <li><b>Lenjo nabrajanje.</b> Iterator koji daje jednu po jednu. Bitmaske to omogućavaju odmah, jer je maska ceo trag o tome dokle se stiglo.</li></ul>`],
      ],
    },
  });
})();
