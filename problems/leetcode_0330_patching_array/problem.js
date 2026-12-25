// Patching Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const patches = (n) => `${n} ${plural(n, "dodatak", "dodatka", "dodataka")}`;
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  const MAX_N = 24, MAX_LEN = 8;

  // ---------- račun ----------
  // Skup zbirova je broj: bit s je 1 ako zbir s postoji. Staje, jer je n najviše 24.
  const full = (n) => 2 ** (n + 1) - 1;
  const add = (mask, x, n) => (x > n ? mask : (mask | (mask << x)) & full(n));
  const sumsOf = (nums, n) => nums.reduce((m, x) => add(m, x, n), 1);
  const has = (mask, s) => ((mask >> s) & 1) === 1;
  const firstGap = (mask, n) => range(1, n).find((s) => !has(mask, s)) ?? null;
  const solution = (nums, n) => { let m = sumsOf(nums, n), out = [], g; while ((g = firstGap(m, n)) !== null) { out.push(g); m = add(m, g, n); } return out; };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 16) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const LEFT = 130;
  /** Red brojeva: niz ili dodaci. */
  const strip = (key, y, name, nums, look = () => "idle") => [label(key + "_n", LEFT - 16, y + 27, name, { anchor: "end" }), ...nums.map((x, i) => mark.cell(key + i, LEFT + i * 60, y, 54, 40, x, { size: 18, state: look(i) }))];
  /** Zbirovi od `from` do n, u jednom redu. */
  const line = (y, n, look, from = 1) => { const c = n - from + 1, w = Math.min(44, Math.floor(724 / c)), x = (W - c * w) / 2; return range(from, n).map((s) => mark.cell("s" + s, x + (s - from) * w, y, w - 3, 38, s, { size: w < 34 ? 14 : 17, state: look(s) })); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko brojeva nedostaje da svaki zbir postoji?", height: 300,
    lead: "Dat je uređen niz pozitivnih brojeva i granica <b>n</b>. Svaki broj od 1 do n mora da bude zbir nekih elemenata niza, pri čemu se svaki element koristi najviše jednom. Dodaje se što manje novih brojeva.",
    frames({ nums, n }) {
      const m = sumsOf(nums, n), g = firstGap(m, n), sol = solution(nums, n), f = [], there = range(1, n).filter((s) => has(m, s));
      f.push({ add: [], say: `Niz je ${b(nums.join(", "))}, a granica ${b(n)}. Pitanje je da li se svaki broj od 1 do ${n} dobija sabiranjem nekih od ovih brojeva.` });
      f.push({ add: [], mask: m, say: there.length === n ? `Svaki zbir od 1 do ${n} već postoji.` : there.length ? `Bez dodavanja ${plural(there.length, "postoji zbir", "postoje zbirovi", "postoje zbirovi")} ${list(there)}. ${n - there.length === 1 ? "Nedostaje samo jedan." : `Još ${n - there.length} ${plural(n - there.length, "nedostaje", "nedostaju", "nedostaje")}.`}` : `Bez dodavanja nijedan zbir do ${n} ne postoji, jer su svi brojevi veći od granice.` });
      if (g !== null) {
        f.push({ add: [], mask: m, gap: g, say: `Najmanji koji nedostaje je ${b(g)}. Da bi i on postojao, bar jedan dodatak mora da bude ${g} ili manji. Veći ne može da učestvuje u zbiru ${g}.` });
        if (g < n) f.push({ add: [g + 1], bad: true, mask: add(m, g + 1, n), gap: g, say: `Zamka: dodaje se veći broj, na primer ${b(g + 1)}, jer deluje da pokriva više. Možda i pokriva, ali zbir ${b(g)} i dalje nedostaje, pa će trebati još jedan mali dodatak.` });
      }
      const k = sol.length;
      f.push({ add: sol, mask: full(n), done: true, answer: k, say: k ? `${k === 1 ? `Dovoljan je jedan dodatak, ${b(sol[0])}` : `${plural(k, "Dovoljan je", "Dovoljna su", "Dovoljno je")} ${patches(k)}: ${b(sol.join(", "))}`}. Sa ${k === 1 ? "njim" : "njima"} postoji svaki zbir od 1 do ${n}. Odgovor je ${b(k)}; traži se samo broj dodataka, a ne koji su.` : `Ništa ne mora da se doda, pa je odgovor ${b(0)}.` });
      return f;
    },
    draw(f, { nums, n }) {
      return [...strip("a", 24, "niz", nums), ...strip("d", 88, "dodaci", f.add, () => (f.bad ? "compare" : "found")),
        label("t", W / 2, 172, "zbirovi", { anchor: "middle" }),
        ...line(186, n, (s) => (f.mask == null ? "idle" : f.done ? "found" : s === f.gap ? "compare" : has(f.mask, s) ? "seen" : "ghost")),
        center("c", 272, f.done ? "svi zbirovi postoje" : f.gap ? `najmanji zbir koji nedostaje: ${f.gap}` : f.mask == null ? `granica n = ${n}` : "koji zbirovi postoje?")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli tegove za vagu. Imaš nekoliko tegova i treba da izmeriš svaku celu težinu od 1 do n, tako što na tas staviš neke od njih. Koliko tegova najmanje moraš da dokupiš?</p>
        <p>Primeri: za ${code("[1, 3]")} i n = 6 dovoljan je jedan dodatak, 2. Za ${code("[1, 5, 10]")} i n = 20 trebaju dva, 2 i 4. Za ${code("[1, 2, 2]")} i n = 5 ne treba nijedan.</p>`],
      ["Svaki element najviše jednom", `
        <p>Od jedne jedinice ne može da se napravi 2. Ako su u nizu dve jednake dvojke, obe smeju da se upotrebe, jer su to dva elementa. Zato ${code("[1, 2, 2]")} pokriva i 4 i 5.</p>`],
      ["Najmanji koji nedostaje odlučuje", `
        <p>Ovo zapažanje nosi ceo zadatak. Ako zbir g ne postoji, bar jedan dodatak mora da bude najviše g. Veliki dodatak ne pomaže malom zbiru. Zato se uvek zna gde treba gledati: na prvu rupu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 1.000 brojeva, uređen je neopadajuće, i svaki je od 1 do 10.000.</li>
        <li>Granica n je od 1 do 2.147.483.647, najvećeg <code>i32</code>. Tabela svih zbirova bi za nju tražila 2 GB.</li>
        <li>Brojevi u nizu smeju da budu i veći od n. Oni ne pomažu, ali ni ne smetaju.</li></ul>`],
    ],
  };

  // ---------- 1. svi dodaci ----------
  /** Pokušaji redom kao u Rustu; za svaki broj dodataka zadržava samo nekoliko za prikaz. */
  const attempts = (nums, n) => {
    const base = sumsOf(nums, n), rounds = [];
    for (let count = 0; ; count++) {
      const shown = [], path = [];
      let tried = 0, best = null, hit = null;
      const go = (mask, from) => {
        if (path.length === count) {
          tried++;
          const gap = firstGap(mask, n), now = { add: [...path], mask, gap, nth: tried };
          if (gap === null) { hit = now; return true; }
          if (tried <= 2) shown.push(now);
          if (!best || gap > best.gap) best = now;
          return false;
        }
        for (let x = from; x <= n; x++) { path.push(x); const ok = go(add(mask, x, n), x); path.pop(); if (ok) return true; }
        return false;
      };
      go(base, 1);
      if (best && best.nth > 2) shown.push({ ...best, far: true });
      rounds.push({ count, tried, shown, hit });
      if (hit) return rounds;
    }
  };
  const every = {
    id: "svi_dodaci", tab: "1. Svi dodaci", name: "Svi dodaci", file: "every_patch", technique: ["Brute force", "Iterative deepening"], title: "Bez dodataka, pa sa jednim, pa sa dva…", height: 300,
    time: "O(n · 2ⁿ)", space: "O(n log n)",
    lead: "Prvo se proveri da li niz sam pokriva sve. Ako ne, proba se svaki jedan dodatak, pa svaka dva, i tako dalje. Prvi broj dodataka koji uspe je najmanji.",
    pro: "Ne pretpostavlja ništa o tome koji dodatak je dobar, pa služi kao provera ostalih", con: "Broj izbora raste sa n na onoliko koliko dodataka treba",
    why: [["Prednost", "Tačnost sledi iz samog redosleda: manje dodataka se proba pre više."], ["Mana", "Za n = 1.000 i sedam dodataka izbora ima oko 2 · 10¹⁷."]],
    frames({ nums, n }) {
      const rounds = attempts(nums, n), f = [];
      let total = 0;
      f.push({ add: [], mask: 1, total, hl: ["sums[0] = true;"], say: `Tabela kaže za svaki zbir da li postoji. Na početku nema nijednog, osim praznog zbira 0, koji nije na slici.` });
      f.push({ add: [], mask: sumsOf(nums, n), total, own: true, hl: ["sums = with(&sums, x as usize);"], say: `Kad se uključe svi brojevi niza, ${sumsOf(nums, n) === 1 ? "tabela ostaje prazna, jer su svi veći od granice" : "popuni se deo tabele"}. Od ovoga kreće svaki pokušaj.` });
      for (const { count, tried, shown, hit } of rounds) {
        shown.forEach((t, i) => f.push({ ...t, total: total + t.nth, hl: i ? ["(from..sums.len()).any("] : ["return sums.iter().all(|&exists| exists);"], say: count === 0 ? `Bez dodataka: nedostaje već ${b(t.gap)}. Nije dovoljno.` : `${t.far ? `Od ${hit ? tried - 1 : tried} pokušaja sa ${count === 1 ? "jednim dodatkom" : patches(count)}${hit ? ", koliko ih je bilo pre uspeha," : ""} najdalje je stigao ovaj` : `Pokušaj sa ${count === 1 ? "jednim dodatkom" : patches(count)}`}: ${b(t.add.join(", "))}. Prvi zbir koji nedostaje je ${b(t.gap)}.${!hit && i === shown.length - 1 ? (tried === 1 ? " Drugog izbora nema." : ` Nijedan od ${tried} takvih pokušaja nije uspeo, pa treba više dodataka.`) : ""}` }));
        if (hit) f.push({ ...hit, total: total + hit.nth, done: true, answer: count, hl: [".find(|&count| covers(&sums, 1, count))"], say: count ? `Sa ${b(hit.add.join(", "))} postoji svaki zbir od 1 do ${n}. ${count > 1 ? `Sa manje od ${count} je već probano sve, pa je` : "Bez dodatka nije išlo, pa je"} odgovor ${b(count)}. Provera je pozvana ${total + hit.nth} ${plural(total + hit.nth, "put", "puta", "puta")}.` : `Niz sam pokriva sve od 1 do ${n}. Odgovor je ${b(0)}, i nijedan dodatak nije ni proban.` });
        total += tried;
      }
      return f;
    },
    draw(f, { nums, n }) {
      return [...strip("a", 24, "niz", nums, () => (f.own ? "active" : "idle")), ...strip("d", 88, "dodaci", f.add, () => (f.done ? "found" : "active")),
        label("t", W / 2, 172, "zbirovi", { anchor: "middle" }),
        ...line(186, n, (s) => (f.done ? "found" : s === f.gap ? "compare" : has(f.mask, s) ? "seen" : "ghost")),
        center("c", 272, `provera broj: ${f.total}`)];
    },
    article: [
      ["Ideja", `
        <p>Traži se najmanji broj dodataka, pa se probaju redom: nijedan, jedan, dva. Za svaki broj se prođu svi izbori vrednosti od 1 do n. Prvi put kad neki izbor pokrije sve, odgovor je nađen. To je ${concept("iterativno-produbljivanje", "Iterative deepening")}: pretraga u dubinu kojoj se dozvoljena dubina povećava.</p>`],
      ["Zašto je tačno", `
        <p>Kad uspe izbor od p dodataka, svi izbori sa manje od p su već probani i nisu uspeli. Dodatak veći od n ne ulazi ni u jedan traženi zbir, pa ne mora da se proba. Dodaci se biraju u neopadajućem redosledu, jer redosled ne menja zbirove.</p>`],
      ["Kako se dodaje jedan broj", `
        <p>Ako je zbir s − x postojao, sa novim brojem x postoji i s. Funkcija <code>with</code> pravi novu tabelu po tom pravilu. Stara ostaje kakva je bila, pa pri povratku iz rekurzije nema šta da se poništava.</p>`],
      ["Složenost", `
        <p>Izbora sa p dodataka ima približno nᵖ / p!, a za svaki se pravi tabela od n mesta. Dovoljno je najviše log₂ n + 1 dodataka, pa je to daleko ispod <b>O(n · 2ⁿ)</b>, ali raste brže od svakog stalnog stepena broja n. <b>Memorija, O(n log n)</b>: po jedna tabela od n mesta za svaki nivo rekurzije, a nivoa ima koliko i dodataka.</p>`],
      ["Šta se vidi iz pokušaja", `
        <p>Svaki neuspešan pokušaj ima prvu rupu. Izbori čiji je najmanji dodatak veći od prve rupe niza ne mogu da uspeju, a ova pretraga ih svejedno proba. Sledeća dva rešenja kreću baš od te rupe.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>any</code> staje na prvom uspehu, pa se uspešan izbor prenese kroz celu rekurziju bez posebne promenljive. Vidi ${concept("any-i-all", "any and all")}.</li>
        <li><code>(0..)</code> je opseg bez kraja, a <code>find</code> ga prekida. Uvek se završi, jer n jedinica pokrije sve.</li></ul>`],
    ],
  };

  // ---------- 2. tabela zbirova ----------
  const table = {
    id: "tabela", tab: "2. Tabela zbirova", name: "Tabela zbirova", file: "sum_table", technique: ["Dynamic programming", "Knapsack", "Greedy"], title: "Popuni tabelu, pa krpi prvu rupu", height: 300,
    time: "O((m + log n) · n)", space: "O(n)",
    lead: "Tabela za svaki zbir od 0 do n kaže da li postoji. Uključe se svi brojevi niza, a onda se dodaje baš onaj broj koji prvi nedostaje, dok rupa ima.",
    pro: "Radi i kad niz nije uređen, i usput se zna svaki pojedinačan zbir", con: "Vreme i memorija rastu sa n, a n ume da bude preko dve milijarde",
    why: [["Prednost", "Pohlepno pravilo se vidi neposredno: rupa u tabeli postaje dodatak."], ["Mana", "Za najveće n tabela traži 2 GB, pa ne poštuje ograničenja zadatka."]],
    frames({ nums, n }) {
      const f = [], own = [];
      let m = 1, told = false;
      f.push({ add: [], mask: m, hl: ["sums[0] = true;"], say: `Na početku postoji samo prazan zbir, ${b(0)}. Tabela ima ${n + 1} ${plural(n + 1, "mesto", "mesta", "mesta")}, od 0 do ${n}.` });
      nums.forEach((x, i) => {
        const old = m;
        m = add(m, x, n);
        const fresh = range(1, n).filter((s) => has(m, s) && !has(old, s));
        f.push({ add: [], at: i, mask: m, old, hl: ["include(&mut sums, x as usize);"], say: x > n ? `Broj ${b(x)} je veći od granice ${n}, pa ne menja ništa.` : `Uključuje se ${b(x)}. ${told ? "" : `Svaki zbir koji je već postojao daje i zbir veći za ${x}. `}${fresh.length ? `${plural(fresh.length, "Nov je", "Novi su", "Novi su")} ${list(fresh)}.` : "Nijedan nov zbir ne nastaje."}` });
        if (x <= n) told = true;
      });
      let g;
      while ((g = firstGap(m, n)) !== null) {
        f.push({ add: [...own], mask: m, gap: g, hl: ["let gap = from + ahead;"], say: own.length ? `Sledeći zbir koji nedostaje je ${b(g)}.` : `Prvi zbir koji nedostaje je ${b(g)}. Neki dodatak mora da bude najviše ${g}, a od svih takvih baš ${g} stiže najdalje.` });
        const old = m;
        m = add(m, g, n);
        own.push(g);
        const fresh = range(1, n).filter((s) => has(m, s) && !has(old, s));
        f.push({ add: [...own], fresh: true, mask: m, old, hl: ["include(&mut sums, gap);"], say: `Dodaje se ${b(g)}. ${plural(fresh.length, "Nov je", "Novi su", "Novi su")} ${list(fresh)}. Dodataka je ${own.length}.` });
      }
      f.push({ add: own, mask: m, done: true, answer: own.length, hl: ["while let Some(ahead) = sums[from..].iter().position(|&exists| !exists) {"], say: `U tabeli više nema rupe. Odgovor je ${b(own.length)}.` });
      return f;
    },
    draw(f, { nums, n }) {
      return [...strip("a", 24, "niz", nums, (i) => (i === f.at ? "active" : "idle")), ...strip("d", 88, "dodaci", f.add, (i) => (f.done ? "found" : f.fresh && i === f.add.length - 1 ? "active" : "seen")),
        label("t", W / 2, 172, "tabela sums", { anchor: "middle" }),
        ...line(186, n, (s) => (f.done ? "found" : s === f.gap ? "compare" : !has(f.mask, s) ? "ghost" : f.old != null && !has(f.old, s) ? "active" : "seen"), 0),
        center("c", 272, f.done ? `dodataka: ${f.add.length}` : f.gap ? `rupa: ${f.gap}` : f.fresh ? `dodat je ${f.add.at(-1)}` : f.at != null ? `uključen je ${nums[f.at]}` : "samo prazan zbir")];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „koji zbirovi postoje“ je ${concept("problem-ranca", "Knapsack")} u najprostijem obliku: svaki broj se uzme ili ne uzme. Tabela od n + 1 mesta to pamti, a jedan broj se uključi jednim prolazom.</p>
        <p>Kad su svi brojevi uključeni, traži se prva rupa g. Dodaje se baš g, tabela se dopuni, i traži se sledeća.</p>`],
      ["Zašto baš g, a ne manji", `
        <p>Dodatak mora da bude najviše g, inače zbir g ostaje bez načina. Svi zbirovi od 1 do g − 1 već postoje. Ako se doda y ≤ g, postoji sve do g − 1 + y. To je najviše za y = g. Manji dodatak bi samo skratio pokriveni početak, a početak je ono što se računa. Ceo dokaz je kod trećeg rešenja.</p>`],
      ["Zašto unazad kroz tabelu", `
        <p>Mesto s se popunjava iz mesta s − x. Kad se ide od kraja, s − x još nosi staro stanje, bez broja x. Kad bi se išlo od početka, isti broj bi mogao da se upotrebi više puta: od jedne trojke bi nastali 3, 6 i 9.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + log n) · n)</b>, gde je m dužina niza: prolaz kroz tabelu za svaki broj, i za svaki dodatak. Dodataka je najviše oko log₂ n, jer se pokriveni početak svakim bar udvostruči. Traženje rupe se nastavlja od prethodne, pa je sva ukupno jedan prolaz.</p>
        <p><b>Memorija, O(n)</b>: jedan bajt po zbiru. Za n = 2.147.483.647 to je 2 GB, a 1.000 brojeva bi tražilo oko dve hiljade milijardi koraka. Ovo rešenje zato ne prolazi najveća ograničenja.</p>`],
      ["Šta je u tabeli suvišno", `
        <p>Traži se samo prva rupa. Sve što postoji iza nje u tom trenutku ne utiče na odluku, a ipak se računa. Treće rešenje od cele tabele zadrži jedan broj: dokle je pokriveno bez prekida.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(x..sums.len()).rev()</code> je prazan opseg kad je x veći od granice, pa takav broj ne traži posebnu proveru.</li>
        <li><code>sums[s] |= sums[s - x]</code> nad <code>bool</code> znači „ili“: jednom kad zbir postoji, ostaje.</li>
        <li><code>position</code> vraća mesto unutar isečka <code>sums[from..]</code>, zato mu se dodaje <code>from</code>. Vidi ${concept("position", "position")}.</li></ul>`],
    ],
  };

  // ---------- 3. domet ----------
  const reachScene = {
    id: "domet", tab: "3. Domet", name: "Domet", file: "reach", best: true, technique: ["Greedy", "Doubling"], title: "Od cele tabele dovoljan je jedan broj", height: 300,
    time: "O(m + log n)", space: "O(1)",
    lead: "Pamti se <b>domet</b>: najveći broj do kog svi zbirovi postoje bez prekida. Sledeći broj niza ga produži ako nije veći od domet + 1. Inače nastaje rupa, i dodaje se baš domet + 1.",
    pro: "Jedan prolaz i stalna memorija, a granica n utiče samo kroz svoj logaritam", con: "Traži uređen niz, i ne kaže koji zbirovi postoje iza rupe",
    why: [["Zašto je izabrano", "Jedino poštuje najveću granicu od preko dve milijarde, i u merenju je najbrže svuda."], ["Ključ", "Ako postoje svi zbirovi od 1 do r, broj x ≤ r + 1 produži to na r + x, bez rupe."]],
    frames({ nums, n }) {
      const f = [], own = [];
      let r = 0, i = 0, takeTold = false, gapTold = false;
      f.push({ r, add: [], next: 0, hl: ["let mut reach = 0;"], say: `Na početku nema nijednog zbira, pa je domet ${b(0)}. Prvi zbir koji nedostaje je 1.` });
      while (r < n) {
        const old = r;
        if (i < nums.length && nums[i] <= r + 1) {
          const x = nums[i++];
          r += x;
          f.push({ r, old, add: [...own], took: i - 1, next: i, hl: ["reach += x;"], say: takeTold ? `Broj ${b(x)} nije veći od ${old + 1}, pa produžava domet: ${old} + ${x} = ${b(r)}.` : `Sledeći u nizu je ${b(x)}, a to nije veće od domet + 1 = ${old + 1}. ${old ? `${old === 1 ? "Zbir 1 već postoji" : `Zbirovi od 1 do ${old} već postoje`}, a uz ${x} nastaje i sve od ${x} do ${old + x}. Praznine između nema.` : "Sa jedinicom postoji zbir 1."} Domet je ${b(r)}.` });
          takeTold = true;
        } else {
          const g = r + 1, why = i < nums.length ? `Sledeći u nizu je ${b(nums[i])}, a to je veće od ${g}. ${gapTold ? "" : `Uređeno je, pa su i svi iza njega veći, i zbir ${g} ne može da nastane. `}` : `U nizu više nema brojeva, a zbir ${g} nedostaje. `;
          r = 2 * r + 1;
          own.push(g);
          f.push({ r, old, add: [...own], patched: true, next: i, hl: ["reach = 2 * reach + 1;"], say: `${why}Dodaje se ${b(g)}, i domet je ${old} + ${g} = ${b(r)}.${gapTold ? "" : " Svaki dodatak domet bar udvostruči."}` });
          gapTold = true;
        }
      }
      f.push({ r, add: own, next: i, done: true, answer: own.length, hl: ["while reach < n {"], say: `Domet ${b(r)} ${r === n ? "je tačno na granici" : "je prešao granicu"} ${n}, pa postoji svaki traženi zbir. ${i < nums.length ? `Ostatak niza (${nums.slice(i).join(", ")}) nije ni pročitan. ` : ""}Odgovor je ${b(own.length)}.` });
      return f;
    },
    draw(f, { nums, n }) {
      return [...strip("a", 24, "niz", nums, (i) => (i === f.took ? "active" : i < f.next ? "seen" : f.patched && i === f.next ? "compare" : "idle")), ...strip("d", 88, "dodaci", f.add, (i) => (f.done ? "found" : f.patched && i === f.add.length - 1 ? "active" : "seen")),
        label("t", W / 2, 172, "zbirovi do kojih se stiže bez prekida", { anchor: "middle" }),
        ...line(186, n, (s) => (f.done ? "found" : s <= (f.old ?? f.r) ? "seen" : s <= f.r ? "active" : s === f.r + 1 ? "compare" : "ghost")),
        center("c", 272, `domet: ${f.r}, dodataka: ${f.add.length}`)];
    },
    article: [
      ["Ideja", `
        <p>Recimo da postoje svi zbirovi od 1 do r. Kad se uključi broj x, postoje i svi od x do x + r. Dva opsega se nadovezuju bez praznine tačno kad je x ≤ r + 1. Tada postoji sve od 1 do r + x.</p>
        <p>Ako je x veće, zbir r + 1 ne može da nastane. Niz je uređen, pa su svi preostali brojevi takođe preveliki. Rupa mora da se zakrpi dodatkom.</p>`],
      ["Zašto je pohlepni izbor tačan", `
        <p>Dodatak mora da bude najviše r + 1, inače zbir r + 1 nikad ne nastane. Od dozvoljenih, r + 1 daje najveći domet.</p>
        <p>Uporedi sa bilo kojim drugim izborom dodataka. Tvrdnja: posle jednakog broja dodataka, i pošto se uključe svi brojevi niza koji se nadovezuju, drugi domet nije veći. Na početku su isti. Neka je drugi domet r′ ≤ r. Njegov sledeći dodatak je najviše r′ + 1, pa stiže najviše do 2r′ + 1, a to je najviše 2r + 1. Broj niza koji se nadovezuje na manji domet nadovezuje se i na veći. Zato prednost ostaje, i niko ne stigne do n sa manje dodataka. Vidi ${concept("pohlepni-izbor", "Greedy")}.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov je x ≤ r + 1, a ne x ≤ r.</b> Broj tačno za jedan iza dometa se nadovezuje. Sa pogrešnim uslovom bi za ${code("[1, 2, 4]")} i n = 7 nastali nepotrebni dodaci.</li>
        <li><b>Posle dodatka se isti broj niza gleda ponovo.</b> On nije potrošen; možda se sada nadovezuje.</li>
        <li><b>Prekoračenje.</b> Domet može da stigne do 2 · (2³¹ − 2) + 1, a to ne staje u <code>i32</code>.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(m + log n)</b>. Svaki krug petlje ili potroši jedan broj niza, ili doda jedan. Dodatak od dometa r pravi 2r + 1, pa ih je za najveće n najviše 31, ma kakav niz bio. <b>Memorija, O(1)</b>: tri broja, a niz se samo čita.</p>`],
      ["Veza sa udvostručavanjem", `
        <p>Bez korisnih brojeva u nizu, dodaci su 1, 2, 4, 8… To su stepeni dvojke, i pokrivaju sve jer svaki broj ima binarni zapis. Brojevi iz niza samo pomere odakle se udvostručava. Vidi ${concept("udvostrucavanje", "Doubling")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>next_if</code> pogleda sledeći broj i uzme ga <b>samo</b> ako uslov važi. Tako „nije potrošen“ ne mora da se pamti indeksom. Vidi ${concept("peekable", "peekable")}.</li>
        <li><code>map(i64::from)</code> pretvara brojeve usput, bez novog niza. Vidi ${concept("i64-from", "i64::from")}. Dovoljan bi bio i <code>u32</code>, jer je najveći domet manji od 2³².</li></ul>`],
    ],
  };

  let memo = ["", 0];
  LC.start({
    strict: true,
    number: 330, title: "Patching Array", difficulty: "Teško", url: "https://leetcode.com/problems/patching-array/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: dopuna niza da svaki zbir postoji je zagonetka; izbor tegova ili apoena se u programima zadaje unapred",
      summary: "Dodaj uređenom nizu što manje brojeva da svaki broj od 1 do n bude zbir nekih elemenata.",
      topics: ["Array", "Math", "Subsets"],
      techniques: ["Brute force", "Doubling", "Dynamic programming", "Greedy", "Iterative deepening", "Knapsack"],
      structures: ["Vec"],
      rust: ["any and all", "i64::from", "if let", "peekable", "position", "rev", "while let"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 18 }, { id: "n", label: "n", size: 4 }],
      presets: [
        { label: "LeetCode 2: dve rupe", values: { nums: "1, 5, 10", n: "20" } },
        { label: "LeetCode 1", values: { nums: "1, 3", n: "6" } },
        { label: "LeetCode 3: ništa ne nedostaje", values: { nums: "1, 2, 2", n: "5" } },
        { label: "Nadovezuje se tačno na ivicu", values: { nums: "1, 2, 4, 8", n: "15" } },
        { label: "Nema jedinice", values: { nums: "2, 3, 7", n: "18" } },
        { label: "Svi brojevi su veći od n", values: { nums: "30, 40", n: "10" } },
      ],
      parse(v) {
        const parts = v.nums.split(/[\s,;[\]]+/).filter(Boolean);
        if (parts.length < 1 || parts.length > MAX_LEN) throw new Error(`nums: za prikaz treba od 1 do ${MAX_LEN} brojeva.`);
        for (const p of parts) if (!/^\d{1,3}$/.test(p) || Number(p) < 1) throw new Error(`nums: „${p}“; za prikaz treba ceo broj od 1 do 999.`);
        const nums = parts.map(Number);
        if (nums.some((x, i) => i && x < nums[i - 1])) throw new Error("nums: brojevi moraju da budu uređeni, od manjeg ka većem.");
        const n = Number(v.n.trim());
        if (!/^\d+$/.test(v.n.trim()) || n < 1 || n > MAX_N) throw new Error(`n: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        return { nums, n };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 1 + r(18);
        return { nums: Array.from({ length: 1 + r(MAX_LEN) }, () => 1 + r(n + 2)).sort((x, y) => x - y), n };
      },
      /** Nezavisno od scena: sloj po sloj svi skupovi zbirova do kojih vodi još jedan dodatak. */
      valid({ nums, n }, ans) {
        const key = JSON.stringify([nums, n]);
        if (memo[0] !== key) {
          const set = (own) => { const s = new Set([0]); for (const x of own) for (const y of [...s]) if (x + y <= n) s.add(x + y); return s; };
          const text = (s) => range(0, n).map((x) => (s.has(x) ? "1" : "0")).join("");
          let layer = new Set([text(set(nums))]), steps = 0;
          const goal = "1".repeat(n + 1);
          while (!layer.has(goal)) {
            const next = new Set();
            for (const t of layer) for (let x = 1; x <= n; x++) next.add([...t].map((c, s) => (c === "1" || (s >= x && t[s - x] === "1") ? "1" : "0")).join(""));
            layer = next; steps++;
          }
          memo = [key, steps];
        }
        return ans === memo[1];
      },
    },
    scenes: [task, every, table, reachScene],
    compare: {
      nLabel: "granica n",
      race: [10],
      layouts: [["few", "10 nasumičnih brojeva"], ["many", "1.000 nasumičnih brojeva"], ["ones", "1.000 jedinica"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz. Nasumični brojevi su od 1 do n, a najviše 10.000. „Svi dodaci“ su mereni samo za n = 10. Tabela je merena do n = 1.000.000 za kratak niz, a do 100.000 za dug, jer posle toga traje predugo.",
      verdictTitle: "Izabrano: domet",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : v < 1000 ? Math.round(v) : Number(v.toPrecision(2))); };
        const times = (p, q) => { const v = x(p, q); return `${v} ${/(^|[^1])1$/.test(v) && !v.includes(",") ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const TOP = 2147483647, small = at("few", 10), mid = at("many", 100000), top = at("many", TOP), few = at("few", TOP);
        const names = { every_patch: "svi dodaci", sum_table: "tabela" }, kinds = { few: "10 brojeva", many: "1.000 brojeva", ones: "1.000 jedinica" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((n) => q[n] != null && q[n] < q.reach * 0.97).map((n) => `${names[n]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[n])} prema ${t(q.reach)}`)));
        return `<p>Najbolja složenost, stalna memorija, i jedino koje radi za najveće n. Za n = ${num(TOP)} traje ${t(few.reach)} sa 10 brojeva u nizu i ${t(top.reach)} sa 1.000.</p>
        <ul><li><b>Zašto ne svi dodaci:</b> već za n = 10 i kratak niz ${t(small.every_patch)} prema ${t(small.reach)}, a broj izbora raste sa n na broj dodataka.</li>
        <li><b>Zašto ne tabela zbirova:</b> za n = 100.000 i 1.000 brojeva traje ${t(mid.sum_table)}, prema ${t(mid.reach)}: oko ${times(mid.sum_table, mid.reach)} duže. Za najveće n bi tražila 2 GB.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu, ni za najmanje n."} Traženi su i nepovoljni slučajevi: najmanja granica, i niz jedinica, u kom domet raste za po jedan. Jedino što ne ume je niz koji nije uređen; tada prvo ide sortiranje.</li></ul>`;
      },
      article: [
        ["Koliko se od tabele zaista koristi", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>kako bira dodatak</th></tr></thead><tbody>
          <tr><td>svi dodaci</td><td>tabelu za svaki nivo rekurzije</td><td>proba sve vrednosti od 1 do n</td></tr>
          <tr><td>tabela zbirova</td><td>svaki zbir od 0 do n</td><td>prva rupa u tabeli</td></tr>
          <tr><td>domet</td><td>jedan broj</td><td>domet + 1, a to je ista ta rupa</td></tr></tbody></table>
          <p>Drugo i treće rešenje dodaju iste brojeve, istim redom. Razlika je samo u tome što treće ne računa ono što odluka ne koristi.</p>`],
        ["Zašto pohlepno ovde radi, a kod kovanica ne", `
          <p>Kod kovanica najveći komad koji staje može da onemogući bolji nastavak. Ovde veći domet nikad ne smeta: sve što može da se uradi sa manjim, može i sa većim. Kad postoji jedna mera u kojoj je „više“ uvek bar jednako dobro, pohlepni izbor je bezbedan. Isto važi za najdalje dostižno mesto u zadatku <a href="../leetcode_0045_jump_game_2/index.html">45</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela zbirova u bitovima.</b> Umesto bajta po zbiru ide bit, a uključivanje broja je pomeranje cele tabele i „ili“. Radi isto, uz osam puta manje memorije, ali i dalje raste sa n. Nije mereno.</li>
          <li><b>Pretraga ograničena rupom.</b> „Svi dodaci“ mogu da probaju samo vrednosti do prve rupe. Izbora je mnogo manje, ali je to pola puta do pohlepnog pravila, pa nema svoju scenu.</li>
          <li><b>Više dodataka odjednom.</b> Dok sledeći broj niza ne postane dovoljno mali, domet se samo udvostručuje, pa broj dodataka može da se izračuna logaritmom. Dodataka je najviše 31, pa nema šta da se uštedi.</li></ul>`],
      ],
    },
  });
})();
