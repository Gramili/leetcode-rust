// Candy: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 62, S = 44, BASE = 168, LOW = 26, TALL = 112, ROW = 200, H = 330;
  const origin = (n) => (W - n * STEP) / 2 + 30;
  const mid = (i, n) => origin(n) + i * STEP + STEP / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const candiesWord = (n) => `${n} ${plural(n, "bombona", "bombone", "bombona")}`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  // ---------- zajedničko ----------
  /** Nezavisno od scena: najmanja raspodela je najveća od dve dužine uspona (sleva i zdesna). */
  function best(r) {
    const n = r.length, left = r.map(() => 1), right = r.map(() => 1);
    for (let i = 1; i < n; i++) if (r[i] > r[i - 1]) left[i] = left[i - 1] + 1;
    for (let i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) right[i] = right[i + 1] + 1;
    return left.map((v, i) => Math.max(v, right[i]));
  }
  /** Mesta gde raspodela krši pravilo: bolji od suseda, a nema više od njega. */
  const broken = (r, c) => r.flatMap((v, i) => ((i > 0 && v > r[i - 1] && c[i] <= c[i - 1]) || (i + 1 < r.length && v > r[i + 1] && c[i] <= c[i + 1]) ? [i] : []));

  const counter = (n, t) => mark.text("count", Math.max(12, origin(n) - 70), 24, t, { cls: "label", size: 15 });
  const right = (n, t) => mark.text("right", Math.min(W - 12, origin(n) + n * STEP), 24, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t) => (t ? [mark.text("formula", W / 2, H - 14, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const label = (key, y, t, n) => mark.text(key, origin(n) - 12, y, t, { anchor: "end", cls: "label", size: 15 });
  /** Stubovi sa ocenama; visina raste sa ocenom. look(i) daje stanje stuba. */
  function bars(r, look = () => "idle") {
    const n = r.length, lo = Math.min(...r), hi = Math.max(...r), out = [label("lr", BASE - 8, "ocena", n)];
    r.forEach((v, i) => {
      const h = hi === lo ? (LOW + TALL) / 2 : LOW + ((v - lo) / (hi - lo)) * (TALL - LOW);
      out.push(mark.cell("b" + i, mid(i, n) - S / 2, BASE - h, S, h, v, { size: String(v).length > 3 ? 13 : 16, state: look(i) }));
    });
    return out;
  }
  /** Red sa bombonama; null je prazno polje. */
  function row(c, look = () => "idle", name = "bombone") {
    const n = c.length, out = [label("lc", ROW + 28, name, n)];
    c.forEach((v, i) => { if (v != null) out.push(mark.cell("c" + i, mid(i, n) - S / 2, ROW, S, S, v, { sub: i, size: 18, state: look(i) })); });
    return out;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Svako dete dobija bar jednu bombonu. Ko ima veću ocenu od suseda, dobija više bombona od tog suseda. Koliko je bombona najmanje potrebno?",
    frames({ ratings: r }) {
      const n = r.length, ones = r.map(() => 1), f = [];
      f.push({ c: ones, say: `U redu ${n === 1 ? "je jedno dete" : `je ${n} dece`}. Visina stuba je ocena. Za početak svako dobija po jednu bombonu, koliko najmanje mora.` });
      const bad = broken(r, ones);
      if (bad.length) f.push({ c: ones, bad, say: `Pravilo je prekršeno kod ${bad.length === 1 ? "deteta" : "dece"} ${bad.join(", ")}: ocena je veća od nekog suseda, a bombona nema više. Pravilo gleda <b>samo susede</b>, i samo strogo veću ocenu.` });
      const left = r.map(() => 1); for (let i = 1; i < n; i++) if (r[i] > r[i - 1]) left[i] = left[i - 1] + 1;
      const trap = broken(r, left);
      if (trap.length) f.push({ c: left, bad: trap, say: `Zamka: ako se gleda samo levi sused (ko je bolji od levog, dobije jednu više od njega), ostaju prekršaji kod ${trap.join(", ")}. Dete posle kog ocene dugo padaju mora da dobije više nego što mu daje uspon sleva.` });
      const eq = r.findIndex((v, i) => i > 0 && v === r[i - 1]), b = best(r);
      if (eq > 0) f.push({ c: b, eq, say: `Deca ${eq - 1} i ${eq} imaju istu ocenu. Tu pravilo ne traži ništa, pa smeju da dobiju i različit broj bombona (${b[eq - 1]} i ${b[eq]}).` });
      f.push({ c: b, done: true, answer: sum(b), text: `${b.join(" + ")} = ${sum(b)}`, say: `Najmanja raspodela daje ukupno ${candiesWord(sum(b))}. Vraća se samo zbir.` });
      return f;
    },
    draw(f, { ratings: r }) {
      const n = r.length;
      const bad = f.bad || [];
      return [counter(n, `dece: ${r.length}`), right(n, `ukupno: ${sum(f.c)}`), ...bars(r, (i) => (bad.includes(i) ? "compare" : f.eq != null && (i === f.eq || i === f.eq - 1) ? "active" : f.done ? "found" : "idle")), ...row(f.c, (i) => (bad.includes(i) ? "compare" : f.done ? "found" : "idle")), ...formula(f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Deca stoje u redu, i svako ima ocenu. Dele se bombone: svako dobija bar jednu, a dete sa većom ocenom od suseda (levog ili desnog) dobija više bombona od tog suseda. Treba naći najmanji ukupan broj bombona.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dece ima od 1 do 20.000.</b></li>
        <li><b>Ocene su od 0 do 20.000.</b> Mogu da se ponavljaju.</li>
        <li>Najveći zbir je kad ocene samo rastu: 1 + 2 + … + 20.000 = 200.010.000, i to staje u <code>i32</code>.</li></ul>`],
      ["Šta pravilo ne kaže", `
        <ul><li><b>Jednake ocene ne traže jednake bombone.</b> Između dva deteta sa istom ocenom nema nikakvog uslova.</li>
        <li><b>Samo susedi.</b> Dete sa ocenom 9 na jednom kraju i dete sa ocenom 1 na drugom nisu u vezi.</li></ul>`],
      ["Kako izgleda odgovor", `
        <p>Svako dete dobija onoliko koliko je dug najduži niz strogo opadajućih ocena koji od njega kreće, ulevo ili udesno. Dno doline dobija 1, sledeće uz padinu 2, i tako do vrha. Vrh dobija veći od dva broja koje mu daju njegove dve padine.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Samo jedan prolaz sleva.</b> Poštuje levog suseda, a desnog ne: vrh posle kog ocene dugo padaju dobije premalo.</li>
        <li><b>Jednake ocene kao „ne veće“, pa jednake bombone.</b> To daje više bombona nego što treba.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const DETAIL = 28;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Popravljaj dok ima greške", file: "brute_force", title: "Prolazi kroz red dok se nešto menja", height: H,
    time: "O(n²)", space: "O(n)",
    lead: "Svi dobiju po jednu. Zatim se red prolazi iznova i iznova, i svako ko ima manje nego što pravilo traži dobije tačno koliko treba. Kad jedan ceo prolaz ništa ne promeni, raspodela je gotova.",
    pro: "Ne treba nikakav uvid u oblik rešenja", con: "Dug pad udesno popravlja samo za jedno mesto po prolazu",
    why: [["Prednost", "Očigledno ispravno: nikad ne daje više nego što pravilo traži."], ["Mana", "Kad ocene samo padaju, treba n prolaza."]],
    frames({ ratings: r }) {
      const n = r.length, c = r.map(() => 1), f = [];
      let pass = 0, told = false;
      f.push({ c: [...c], pass, hl: ["let mut candies = vec![1; n];"], say: "Svako dete dobija po jednu bombonu. To je najmanje što pravilo dozvoljava, a manjak će popravke da dodaju." });
      for (let changed = true; changed;) {
        changed = false; pass++;
        const fixed = [];
        for (let i = 0; i < n; i++) {
          let need = c[i];
          if (i > 0 && r[i] > r[i - 1]) need = Math.max(need, c[i - 1] + 1);
          if (i + 1 < n && r[i] > r[i + 1]) need = Math.max(need, c[i + 1] + 1);
          if (need > c[i]) {
            const old = c[i]; c[i] = need; changed = true; fixed.push(i);
            if (f.length < DETAIL) f.push({ c: [...c], pass, at: i, hl: ["candies[i] = need;"], say: told ? `Prolaz ${pass}, dete ${i}: ${old} → ${need}.` : (told = true, `Dete ${i} ima ocenu ${r[i]}, veću od suseda, a ima ${old}. Pravilo traži bar jednu više od suseda, dakle ${need}. Daje se tačno toliko, ne više.`) });
          }
        }
        if (f.length >= DETAIL && fixed.length) f.push({ c: [...c], pass, fixed, hl: ["while changed {"], say: `Prolaz ${pass} je popravio ${fixed.length} ${plural(fixed.length, "dete", "deteta", "dece")}: ${fixed.join(", ")}.` });
        else if (changed) f.push({ c: [...c], pass, hl: ["while changed {"], say: `Kraj prolaza ${pass}. Bilo je promena, pa se red prolazi još jednom: popravka jednog deteta je mogla da pokvari pravilo za suseda levo od njega.` });
      }
      f.push({ c: [...c], pass, done: true, answer: sum(c), text: `${c.join(" + ")} = ${sum(c)}`, hl: ["candies.iter().sum()"], say: `Prolaz ${pass} nije promenio ništa, pa su svi uslovi ispunjeni. Ukupno ${candiesWord(sum(c))}, posle ${pass} ${plural(pass, "prolaza", "prolaza", "prolaza")}.` });
      return f;
    },
    draw(f, { ratings: r }) {
      const n = r.length;
      const fx = f.fixed || [];
      return [counter(n, `prolaz: ${f.pass}`), right(n, `ukupno: ${sum(f.c)}`), ...bars(r, (i) => (i === f.at || fx.includes(i) ? "active" : f.done ? "found" : "idle")), ...row(f.c, (i) => (i === f.at || fx.includes(i) ? "active" : f.done ? "found" : "idle")), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Počne se od najmanje moguće raspodele, po jedna svakom, i popravlja se samo ono što je prekršeno. Kad nema prekršaja, gotovo je. Ovo je ${concept("gruba-sila", "gruba sila")} u obliku ${concept("simulacija", "simulacije")}: ništa se ne zaključuje o obliku odgovora.</p>`],
      ["Zašto je rezultat najmanji", `
        <p>Svaka popravka daje detetu tačno onoliko koliko mu pravilo u tom trenutku nameće. Indukcijom: nijedna vrednost nikad nije veća od one u najmanjoj ispravnoj raspodeli, jer se svaka izvodi iz manjih vrednosti suseda. Kad nema prekršaja, raspodela je ispravna, a nije veća od najmanje, dakle jeste najmanja.</p>`],
      ["Koliko prolaza", `
        <p>Prolaz ide sleva, pa uspon sleva popravi u jednom prolazu. Pad udesno je drugačiji: dete i gleda desnog suseda pre nego što je on popravljen, pa se dug pad popravlja po jedno mesto po prolazu. Za pad dužine k treba oko k prolaza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Do n prolaza po n dece. Kad ocene samo padaju, za 20.000 dece to je 400 miliona koraka.</p>
        <p><b>Memorija, O(n).</b> Niz bombona.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Promenljiva <code>changed</code> je uslov spoljne petlje; postavlja se na <code>true</code> pre prvog kruga da bi on uopšte počeo.</li>
        <li>${code("candies.iter().sum()")}: tip zbira (<code>i32</code>) Rust zna iz povratnog tipa funkcije. Vidi ${concept("sum-i-product", "sum i product")}.</li></ul>`],
    ],
  };

  // ---------- 2. po oceni ----------
  const sorted = {
    id: "po_oceni", tab: "2. Po oceni", name: "Po oceni, od najniže", file: "by_rating", title: "Prvo deca sa najnižom ocenom", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Deca se obrađuju od najniže ocene. Kad dođe red na neko dete, susedi sa manjom ocenom su već obrađeni i njihov broj je konačan. Dete dobija jednu više od većeg od njih.",
    pro: "Svaka vrednost se izračuna jednom i odmah je konačna", con: "Sortiranje je skuplje od celog posla posle njega",
    why: [["Prednost", "Radi i kad susedi nisu u redu, nego u bilo kom grafu bez kruga."], ["Mana", "O(n log n) i dodatni niz indeksa."]],
    frames({ ratings: r }) {
      const n = r.length, order = r.map((_, i) => i).sort((a, b) => r[a] - r[b]), c = r.map(() => 1), done = [], f = [];
      let told = false;
      f.push({ c: r.map(() => null), done: [], hl: ["order.sort_unstable_by_key(|&i| ratings[i]);"], say: `Mesta se poređaju po oceni: ${order.join(", ")}. Dete sa najnižom ocenom ne mora da ima više ni od koga.` });
      for (const i of order) {
        const from = [];
        if (i > 0 && r[i - 1] < r[i]) from.push(i - 1);
        if (i + 1 < n && r[i + 1] < r[i]) from.push(i + 1);
        c[i] = Math.max(1, ...from.map((j) => c[j] + 1)); done.push(i);
        const show = r.map((_, j) => (done.includes(j) ? c[j] : null));
        f.push({ c: show, at: i, from, done: [...done], hl: from.length ? from.map((j) => (j < i ? "candies[i] = candies[i].max(candies[i - 1] + 1);" : "candies[i] = candies[i].max(candies[i + 1] + 1);")) : ["for i in order {"], say: !from.length ? `Dete ${i} (ocena ${r[i]}) nema suseda sa manjom ocenom, pa dobija 1.` : !told ? (told = true, `Dete ${i} (ocena ${r[i]}) je bolje od ${from.length === 1 ? `suseda ${from[0]}` : `oba suseda`}. ${from.length === 1 ? "On je" : "Oni su"} već obrađen${from.length === 1 ? "" : "i"}, jer je manja ocena ranije na redu. Dete dobija jednu više od većeg: ${c[i]}.`) : `Dete ${i} (ocena ${r[i]}): jedna više od ${from.map((j) => c[j]).join(" i ")}, dakle ${c[i]}.` });
      }
      f.push({ c: [...c], done, finished: true, answer: sum(c), text: `${c.join(" + ")} = ${sum(c)}`, hl: ["candies.iter().sum()"], say: `Svi su obrađeni. Ukupno ${candiesWord(sum(c))}.` });
      return f;
    },
    draw(f, { ratings: r }) {
      const n = r.length;
      const from = f.from || [];
      return [counter(n, `obrađeno: ${f.done.length}`), right(n, `ukupno: ${sum(f.c.filter((v) => v != null))}`), ...bars(r, (i) => (i === f.at ? "active" : from.includes(i) ? "compare" : f.finished ? "found" : f.done.includes(i) ? "seen" : "idle")), ...row(f.c, (i) => (i === f.at ? "active" : from.includes(i) ? "compare" : f.finished ? "found" : "seen")), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Broj bombona deteta zavisi samo od suseda sa <b>manjom</b> ocenom. Ako se deca obrađuju od najniže ocene, ti susedi su uvek gotovi pre deteta. ${concept("sortiranje", "Sortiranje")} tako određuje redosled u kom je svaka vrednost konačna čim se izračuna.</p>`],
      ["Zašto je tačno", `
        <p>Dete dobija 1 + najveći broj među manjim susedima, ili 1 ako takvih nema. Manje od toga ne sme, po pravilu. Više od toga ne treba: susedi sa većom ili jednakom ocenom ne nameću ništa. Pošto su vrednosti manjih suseda već najmanje moguće, i ova je.</p>`],
      ["Jednake ocene", `
        <p>Redosled među decom sa istom ocenom nije važan. Jednak sused se ne gleda, pa ni jedan od njih ne čeka drugog. Zato je dovoljno <code>sort_unstable_by_key</code>, koje ne čuva prvobitni redosled jednakih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, zbog sortiranja. Sam prolaz posle njega je O(n). Za 20.000 dece sortiranje je oko 300.000 poređenja.</p>
        <p><b>Memorija, O(n).</b> Niz indeksa i niz bombona.</p>`],
      ["Kad je ovo pravi izbor", `
        <p>Kad veze nisu samo levi i desni sused, nego proizvoljne (deca u krugu, u mreži, u grafu), dva prolaza više ne pomažu. Obrada po oceni i dalje radi, jer koristi samo to da manja ocena ide pre veće. To je topološki redosled grafa „ko mora da ima više od koga“.</p>`],
    ],
  };

  // ---------- 3. dva prolaza ----------
  const passes = {
    id: "dva_prolaza", tab: "3. Dva prolaza", name: "Dva prolaza", file: "two_passes", title: "Sleva za levog suseda, zdesna za desnog", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Prvi prolaz sleva poštuje samo levog suseda. Drugi, zdesna, poštuje desnog, ali ne smanjuje ono što je dao prvi. Svako dete na kraju ima veći od dva broja.",
    pro: "Dva jednostavna prolaza, svaki gleda u smeru u kom je sve već poznato", con: "Niz od n brojeva, i dva čitanja reda",
    why: [["Prednost", "Najlakše za dokaz i proveru."], ["Mana", "U merenju sporije od nagiba, koji ne pamti ništa."]],
    frames({ ratings: r }) {
      const n = r.length, c = r.map(() => 1), f = [];
      let told = false, told2 = false;
      f.push({ c: [...c], dir: "→", hl: ["let mut candies = vec![1; n];"], say: "Svako dobija po jednu. Prvi prolaz ide sleva i gleda samo levog suseda." });
      for (let i = 1; i < n; i++) {
        const up = r[i] > r[i - 1];
        if (up) c[i] = c[i - 1] + 1;
        f.push({ c: [...c], dir: "→", at: i, by: i - 1, up, hl: ["candies[i] = candies[i - 1] + 1;"], say: up ? (told ? `Dete ${i} je bolje od levog suseda: ${c[i]}.` : (told = true, `Dete ${i} (ocena ${r[i]}) je bolje od levog suseda (${r[i - 1]}). Levi je već konačan za ovaj prolaz, pa dete dobija jednu više od njega: ${c[i]}.`)) : `Dete ${i} nije bolje od levog suseda, pa mu levi ne nameće ništa i ostaje ${c[i]}.` });
      }
      const left = [...c];
      let total = c[n - 1];
      f.push({ c: [...c], left, dir: "←", total, hl: ["let mut total = candies[n - 1];"], say: `Levi uslov je svuda ispunjen. Drugi prolaz ide zdesna nalevo i usput sabira. Poslednje dete nema desnog suseda, pa njegov broj ${c[n - 1]} odmah ulazi u zbir.` });
      for (let i = n - 2; i >= 0; i--) {
        const down = r[i] > r[i + 1], old = c[i];
        if (down) c[i] = Math.max(c[i], c[i + 1] + 1);
        total += c[i];
        f.push({ c: [...c], left, dir: "←", at: i, by: i + 1, up: down, grew: c[i] > old, total, hl: down ? ["candies[i] = candies[i].max(candies[i + 1] + 1);"] : ["total += candies[i];"], say: down ? (c[i] > old ? (told2 ? `Dete ${i}: desni traži ${c[i + 1] + 1}, više od ${old}. Sada ${c[i]}.` : (told2 = true, `Dete ${i} je bolje od desnog suseda, koji ima ${c[i + 1]}. Treba mu bar ${c[i + 1] + 1}, a prvi prolaz mu je dao ${old}. Uzima se veće, ${c[i]}: tako ostaje ispunjen i levi uslov.`)) : `Dete ${i} je bolje od desnog suseda, ali već ima ${old}, što je dovoljno (bar ${c[i + 1] + 1}). Veće od dva je ${old}, pa se ništa ne menja.`) : `Dete ${i} nije bolje od desnog suseda. Ostaje ${c[i]}, a zbir je ${total}.` });
      }
      f.push({ c: [...c], left, done: true, total, answer: total, text: `${c.join(" + ")} = ${total}`, hl: ["total += candies[i];"], say: `Oba uslova su ispunjena, i svako ima najmanje što mu dva prolaza nameću. Ukupno ${candiesWord(total)}.` });
      return f;
    },
    draw(f, { ratings: r }) {
      const n = r.length, m = [counter(n, f.dir === "→" ? "prolaz sleva →" : f.done ? "gotovo" : "← prolaz zdesna"), ...(f.total != null ? [right(n, `total: ${f.total}`)] : [])];
      m.push(...bars(r, (i) => (i === f.at ? "active" : i === f.by ? "compare" : f.done ? "found" : "idle")));
      m.push(...row(f.c, (i) => (i === f.at ? (f.grew || (f.up && f.dir === "→") ? "found" : "active") : i === f.by ? "compare" : f.done ? "found" : f.dir === "←" && f.at != null && i > f.at ? "seen" : f.dir === "→" && f.at != null && i < f.at ? "seen" : "idle")));
      if (f.left) f.left.forEach((v, i) => m.push(mark.text("lv" + i, mid(i, n), ROW + S + 36, `sleva ${v}`, { anchor: "middle", cls: "label", size: 12 })));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo gleda na obe strane, ali se razlaže na dva jednostrana: „više od levog boljeg suseda“ i „više od desnog“. Svako jednostrano pravilo se reši jednim prolazom u svom smeru, jer je tada sused od kog se zavisi već gotov. To je tehnika ${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza u suprotnim smerovima")}.</p>`],
      ["Zašto drugi prolaz ne kvari prvi", `
        <p>Drugi prolaz vrednost samo povećava (<code>max</code>), a levi uslov traži „bar onoliko“. Povećanje deteta i ne može da prekrši njegov levi uslov. Može li da prekrši levi uslov deteta i + 1? Taj uslov bi se pokvario samo kad bi i + 1 trebalo da ima više od i, a i + 1 je već obrađen i ne menja se više, dok i raste. Ali i raste samo kad je bolje od i + 1, a tada i + 1 nije bolje od i, pa njegov levi uslov ne postoji.</p>`],
      ["Zašto je najmanje", `
        <p>Posle prvog prolaza svako ima tačno dužinu uspona koji se završava kod njega, sleva. Manje od toga ne sme. Drugi prolaz isto za uspon zdesna. Veći od ta dva broja je donja granica koju pravilo nameće, a raspodela je ispravna, pa je baš najmanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, 2n koraka. <b>Memorija, O(n).</b> Niz bombona; za 20.000 dece to je 80 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Prepisivanje umesto <code>max</code>.</b> <code>candies[i] = candies[i + 1] + 1</code> bi vrhu dao samo onoliko koliko traži desna padina, i obrisao levu.</li>
        <li><b>Jednake ocene.</b> Uslov je strogo <code>&gt;</code>; jednak sused ne nameće ništa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..n - 1).rev()</code> ide od n − 2 do 0. Pošto je n bar 1, <code>n - 1</code> ne pada ispod nule; za jedno dete je opseg prazan. Vidi ${concept("rev", "rev")}.</li>
        <li>Zbir se računa u drugom prolazu, pa za njega ne treba treći prolaz.</li></ul>`],
    ],
  };

  // ---------- 4. nagibi ----------
  const slopes = {
    id: "nagibi", tab: "4. Usponi i padovi", name: "Usponi i padovi", file: "slopes", best: true, technique: ["Greedy"], title: "Broji dužinu uspona i pada, bez niza", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Na usponu svako dobija jednu više od prethodnog. Na padu je obrnuto, pa se ne zna unapred koliko dobija prvi: kad pad poraste za jedan, svi na njemu dobiju po jednu više. Dovoljno je brojati dužine.",
    pro: "Jedan prolaz i četiri broja, bez ikakvog niza", con: "Teže se dokazuje: pravilo za vrh nije očigledno",
    why: [["Zašto je izabrano", "Ista složenost kao dva prolaza, bez memorije, i brže u merenju na svim rasporedima."], ["Ključ", "Pad dužine k košta 1 + 2 + … + k, a vrh dobija veći od uspona i pada."]],
    frames({ ratings: r }) {
      const n = r.length, f = [];
      let total = 1, up = 0, down = 0, peak = 0, toldUp = false, toldDown = false, toldPeak = false;
      f.push({ k: 0, total, up, down, peak, hl: ["let mut total = 1;"], say: "Prvo dete dobija jednu bombonu. Nizovi se ne prave: pamte se samo dužina sadašnjeg uspona, dužina pada, i visina vrha pre pada." });
      for (let i = 1; i < n; i++) {
        if (r[i] > r[i - 1]) {
          up++; peak = up; down = 0; total += up + 1;
          f.push({ k: i, kind: "up", total, up, down, peak, hl: ["total += up + 1;"], say: toldUp ? `Uspon: dete ${i} dobija ${up + 1}.` : (toldUp = true, `Dete ${i} je bolje od prethodnog: uspon je sada dug ${up}, pa dete dobija ${up + 1}, jednu više od prethodnog. Vrh je za sada ovde, visine ${peak}.`) });
        } else if (r[i] === r[i - 1]) {
          up = 0; down = 0; peak = 0; total += 1;
          f.push({ k: i, kind: "eq", total, up, down, peak, hl: ["Ordering::Equal => {"], say: `Dete ${i} ima istu ocenu kao prethodno. Između njih nema uslova, pa red kao da kreće iznova: dete dobija 1, a sve dužine se brišu.` });
        } else {
          up = 0; down++; const lift = down > peak; total += down + (lift ? 1 : 0);
          f.push({ k: i, kind: "down", lift, total, up, down, peak, hl: ["total += down + i32::from(down > peak);"],
            say: lift ? (toldPeak ? `Pad je dug ${down}, duži od uspona (${peak}): raste i vrh. +${down + 1}.` : (toldPeak = true, `Pad je sada dug ${down}, a uspon pre vrha samo ${peak}. Vrh mora da ima više od deteta ispod sebe na padu, pa i on dobija jednu više. Zato se dodaje ${down} + 1.`))
              : toldDown ? `Pad dužine ${down}: +${down}.` : (toldDown = true, `Dete ${i} je lošije od prethodnog: pad je dug ${down}. Novo dete na dnu dobija 1, a svako iznad njega na padu po jednu više nego pre. Ukupno se dodaje ${down}. Vrh pre pada ima uspon ${peak}, pa je i dalje dovoljno visok.`) });
        }
      }
      f.push({ k: n - 1, total, up, down, peak, done: true, answer: total, text: `ukupno = ${total}`, hl: ["for pair in ratings.windows(2) {"], say: `Prošli su svi parovi suseda. Ukupno ${candiesWord(total)}, a nijedan niz nije napravljen.` });
      return f;
    },
    draw(f, { ratings: r }) {
      const view = best(r.slice(0, f.k + 1)), n = r.length, m = [counter(n, `up ${f.up}  down ${f.down}  peak ${f.peak}`), right(n, `total: ${f.total}`)];
      const inDown = (i) => f.down && i > f.k - f.down && i <= f.k, top = f.k - f.down;
      m.push(...bars(r, (i) => (i > f.k ? "dim" : i === f.k && !f.done ? "active" : f.done ? "found" : inDown(i) ? "compare" : f.kind === "down" && f.lift && i === top ? "found" : "seen")));
      m.push(...row(r.map((_, i) => (i <= f.k ? view[i] : null)), (i) => (f.done ? "found" : i === f.k ? "active" : inDown(i) ? "compare" : f.lift && i === top ? "found" : "ghost"), "zamišljeno"));
      m.push(mark.text("note", mid(0, n) - S / 2, ROW + S + 42, "Niz se ne pravi; ove vrednosti samo pokazuju šta znači zbir.", { cls: "label", size: 12 }));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Red se sastoji od uspona, padova i ravnih mesta. Na usponu dužine k deca dobijaju 1, 2, …, k + 1. Na padu je isto, samo zdesna nalevo: dno dobija 1. Zbir zavisi samo od <b>dužina</b> tih delova, pa nikakav niz ne treba. Kad pad poraste za jedno dete, sva deca na padu dobiju po jednu više, pa se zbir poveća za dužinu pada.</p>`],
      ["Pravilo za vrh", `
        <p>Vrh je dete između uspona i pada. Uspon mu daje <code>peak + 1</code>, a pad mu traži <code>down + 1</code>. Dobija veće od ta dva. Dok je pad kraći od uspona, vrh je već dovoljno visok, i pri rastu pada se ne dira. Kad pad prestigne uspon, vrh mora da raste zajedno sa padom, pa se dodaje još 1. Otud <code>down + (down &gt; peak)</code>.</p>`],
      ["Zašto je tačno", `
        <p>Ovo je isto što i ${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza")}: dužina uspona je vrednost iz prolaza sleva, a dužina pada vrednost iz prolaza zdesna. Umesto da se zapišu u niz pa uporede, zbir se ažurira odmah, u trenutku kad se dužina promeni. Jednake ocene presecaju red na nezavisne delove, pa se sve dužine brišu.</p>`],
      ["Primer", `
        <pre>ocene      1  2  6  5  4  3  3  1
uspon      0  1  2
pad                 1  2  3     1
dodato     1  2  3  1  2  4  1  2   →  16
                          ^ pad 3 &gt; uspon 2: raste i vrh</pre>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz, jedno poređenje po paru suseda. <b>Memorija, O(1).</b> Četiri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>ratings.windows(2)</code> daje svaki par suseda kao isečak od dva broja. Vidi ${concept("windows", "windows")}.</li>
        <li><code>match pair[1].cmp(&amp;pair[0])</code> deli tri slučaja bez ponovljenih poređenja; vidi ${concept("ordering", "Ordering")}.</li>
        <li><code>i32::from(down &gt; peak)</code> pretvara <code>bool</code> u 0 ili 1, bez grananja.</li></ul>`],
    ],
  };

  LC.start({
    number: 135, title: "Candy", difficulty: "Teško", url: "https://leetcode.com/problems/candy/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: raspodela u kojoj bolji sused dobija više je zagonetka; sama tehnika dva prolaza je opisana na stranici pojma",
      summary: "Najmanje bombona, tako da dete sa većom ocenom od suseda dobije više od njega.",
      topics: ["Array"],
      techniques: ["Forward and backward passes", "Brute force", "Greedy", "Simulation", "Sorting"],
      structures: ["Vec"],
      rust: ["match", "Ordering", "rev", "sort_unstable_by_key", "sum and product", "windows"],
    },
    input: {
      fields: [{ id: "ratings", label: "ratings", size: 30 }],
      presets: [
        { label: "Dug pad posle vrha", values: { ratings: "1, 2, 6, 5, 4, 3, 3, 1" } },
        { label: "LeetCode 1", values: { ratings: "1, 0, 2" } },
        { label: "LeetCode 2: jednake ocene", values: { ratings: "1, 2, 2" } },
        { label: "Samo pad", values: { ratings: "9, 7, 5, 4, 2, 1" } },
        { label: "Dve doline", values: { ratings: "5, 3, 1, 4, 6, 2, 3" } },
        { label: "Jedno dete", values: { ratings: "4" } },
      ],
      parse(v) {
        const ratings = v.ratings.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`ratings: „${LC.esc(t)}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!ratings.length || ratings.length > 10) throw new Error("ratings: za prikaz treba od 1 do 10 dece.");
        if (ratings.some((x) => x > 20000)) throw new Error("ratings: ocena sme da bude najviše 20.000.");
        return { ratings };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), top = [2, 5, 20000][Math.floor(rnd() * 3)];
        return { ratings: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ ratings }, ans) => ans === sum(best(ratings)),
    },
    scenes: [task, brute, sorted, passes, slopes],
    compare: {
      nLabel: "broj dece",
      layouts: [["random", "slučajne ocene"], ["hills", "usponi i padovi do 100"], ["few", "samo ocene 0, 1 i 2"], ["falling", "ocene samo padaju"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 3.000 dece.",
      verdictTitle: "Izabrano: usponi i padovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const all = Object.values(bench).flat(), ratio = all.map((r) => r.two_passes / r.slopes), lo = Math.min(...ratio), hi = Math.max(...ratio);
        const big = at("random", 20000), fall = at("falling", 3000), r3 = at("random", 3000), lose = all.filter((r) => r.slopes > r.two_passes);
        return `<p>Jedan prolaz i četiri broja. Za 20.000 slučajnih ocena, najviše što zadatak dozvoljava, traje ${us(big.slopes)} µs.</p>
        <ul><li><b>Zašto ne dva prolaza:</b> ista složenost, ali niz od n brojeva i dva čitanja reda. U merenju je od ${x(lo)} do ${x(hi)} puta sporije; za 20.000 slučajnih ocena ${us(big.two_passes)} prema ${us(big.slopes)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${lose.length ? `na ${lose.length} merenja od ${all.length} je sporije od dva prolaza.` : "nigde u ovom merenju. Cena je samo to što je pravilo za vrh teže objasniti."}</li>
        <li><b>Zašto ne po oceni:</b> O(n log n), sortiranje je skuplje od svega ostalog. Za 20.000 slučajnih ocena ${us(big.by_rating)} µs, ${x(big.by_rating / big.slopes)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²) kad ocene padaju. Za 3.000 dece sa padom traje ${us(fall.brute_force)} µs, prema ${us(fall.slopes)} µs.${r3.brute_force < r3.by_rating ? ` Na slučajnim ocenama su padovi kratki, pa je potrebno svega nekoliko prolaza: tamo je gruba sila brža i od obrade po oceni, za 3.000 dece ${us(r3.brute_force)} prema ${us(r3.by_rating)} µs.` : ""}</li></ul>`;
      },
      article: [
        ["Od n prolaza do jednog", `
          <p>Gruba sila ponavlja prolaze dok se nešto menja. Sortiranje bira redosled u kom je svaka vrednost odmah konačna. Dva prolaza vide da su važna samo dva smera, i obrađuju svaki jednom. Usponi i padovi vide da su važne samo dužine, pa ni niz ne treba.</p>`],
        ["Kako čitati grafikon", `
          <p>Raspored „ocene samo padaju“ je najgori slučaj grube sile: svaki prolaz popravi samo jedno mesto više. Raspored „samo ocene 0, 1 i 2“ ima mnogo jednakih suseda, pa su delovi kratki, a grananje u svim rešenjima nepredvidljivo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva niza, levi i desni, pa zbir većih.</b> Isto kao dva prolaza, sa još jednim nizom.</li>
          <li><b>Od svake doline ka vrhovima.</b> Nađu se lokalni minimumi i od njih se ide u oba smera. To je opet dva prolaza, samo u delovima.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Broj deteta je 1 + najveći broj manjih suseda, sa pamćenjem. To je obrada po oceni, samo redosled određuje rekurzija umesto sortiranja, i za dug pad duboka rekurzija.</li></ul>`],
      ],
    },
  });
})();
