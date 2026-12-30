// Optimal Account Balancing: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
  const pays = (n) => `${n} ${plural(n, "plaćanje", "plaćanja", "plaćanja")}`;
  const MAX_P = 6, DETAIL = 16;
  /** LeetCode ljude označava brojevima, a na slici su slova: 0 je A. */
  const name = (p) => String.fromCharCode(65 + p);

  // ---------- račun ----------
  const totals = (list) => { const b = Array(MAX_P).fill(0); for (const [from, to, sum] of list) { b[from] += sum; b[to] -= sum; } return b; };
  /** Ljudi sa saldom koji nije nula: [{ p, b }]. */
  const people = (list) => totals(list).map((b, p) => ({ p, b })).filter((x) => x.b);
  /** Skidanje parova sa suprotnim saldom, istim redom kao u Rustu (swap_remove). */
  const unpair = (all) => {
    const left = [], pairs = [];
    for (const x of all) {
      const i = left.findIndex((y) => y.b === -x.b);
      if (i < 0) { left.push(x); continue; }
      pairs.push([left[i], x]);
      const last = left.pop();
      if (i < left.length) left[i] = last;
    }
    return { left, pairs };
  };
  const sumOf = (list, set) => list.reduce((s, x, i) => s + (set >> i & 1 ? x.b : 0), 0);
  const inSet = (list, set) => list.filter((_, i) => set >> i & 1);
  const names = (list) => list.map((x) => name(x.p)).join(", ");
  /** Najbolja podela na grupe sa zbirom nula: spisak maski. */
  const split = (list) => {
    const best = new Map([[0, []]]);
    for (let set = 1; set < 1 << list.length; set++) {
      if (sumOf(list, set)) continue;
      let top = null;
      const first = set & -set;
      for (let part = set; part; part = (part - 1) & set) if (part & first && !sumOf(list, part)) { const plan = [part, ...best.get(set ^ part)]; if (!top || plan.length > top.length) top = plan; }
      best.set(set, top);
    }
    return best.get((1 << list.length) - 1);
  };
  /** Red ljudi: svako prosledi dotadašnji zbir sledećem. Kad je zbir nula, ne plaća se ništa. */
  const chain = (order) => { let run = 0; return order.map((x, i) => { run += x.b; return { ...x, run, pay: run && order[i + 1] ? (run > 0 ? [order[i + 1].p, x.p, run] : [x.p, order[i + 1].p, -run]) : null }; }); };
  /** Najveći dužnik najvećem poveriocu, dok ima dugova. */
  const greedy = (list) => {
    const b = totals(list), steps = [];
    for (;;) {
      let low = 0, high = 0;
      b.forEach((v, i) => { if (v < b[low]) low = i; if (v > b[high]) high = i; });
      if (!b[high]) return steps;
      const sum = Math.min(b[high], -b[low]);
      b[high] -= sum; b[low] += sum;
      steps.push({ pay: [low, high, sum], b: [...b] });
    }
  };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const CW = 74, PX = 200;
  const header = (key, y, list) => list.map((x, i) => label(key + i, PX + i * CW + (CW - 6) / 2, y, name(x.p), { anchor: "middle" }));
  const balances = (key, y, list, look, h = 34) => list.map((x, i) => mark.cell(key + i, PX + i * CW, y, CW - 6, h, signed(x.b), { size: 16, state: look(x, i) }));
  const payText = ([from, to, sum]) => `${name(from)} plaća ${name(to)}: ${sum}`;
  const everyone = (b, used) => range(MAX_P).filter((p) => used.has(p)).map((p) => ({ p, b: b[p] }));
  const usedIn = (list) => new Set(list.flatMap(([a, b]) => [a, b]));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što manje novih plaćanja", height: 370,
    lead: "Prijatelji su plaćali jedni za druge. Zna se ko je kome dao i koliko. Treba <b>najmanji broj novih plaćanja</b> posle kojih niko nikome ne duguje. Ne mora svako da vrati baš onome od koga je uzeo.",
    frames({ list }) {
      const f = [], b = Array(MAX_P).fill(0), used = usedIn(list), show = (more) => f.push({ b: [...b], used, ...more });
      show({ at: -1, say: `${plural(list.length, "Zapis je", "Zapisa su", "Zapisa je")} ${list.length}. LeetCode ljude označava brojevima, a ovde su slova: 0 je A, 1 je B, i tako redom. Ispod su salda: koliko se kome duguje. Na početku su sva nula.` });
      list.forEach(([from, to, sum], i) => {
        b[from] += sum; b[to] -= sum;
        show({ at: i, touch: [from, to], say: `${name(from)} daje ${name(to)} iznos ${sum}. Saldo ${name(from)} je sada ${signed(b[from])}, a saldo ${name(to)} ${signed(b[to])}.${i === 0 ? " Plus znači da se toj osobi duguje, minus da ona duguje." : ""}` });
      });
      const all = people(list), steps = greedy(list), plan = all.length ? split(all) : [], best = all.length - plan.length;
      show({ at: list.length, say: all.length ? `Ko je kome dao više nije važno. Ostaju samo salda, a njihov zbir je uvek 0, jer svaki zapis jednom doda i drugom oduzme isto. ${all.length < used.size ? `Ko ima saldo 0 ne učestvuje, pa ${plural(all.length, "ostaje", "ostaje", "ostaje")} ${all.length} ljudi.` : "Ovde svako ima saldo koji nije nula."}` : "Sva salda su nula: dugovi su se već poništili." });
      if (steps.length > best) {
        steps.forEach((s, k) => f.push({ b: s.b, used, greedy: steps.slice(0, k + 1).map((x) => x.pay), touch: s.pay.slice(0, 2), say: k === 0 ? `Prva ideja: najveći dužnik plaća najvećem poveriocu, koliko može. ${payText(s.pay)}. Bar jedno od njih dvoje tada izlazi iz računa.` : k === steps.length - 1 ? `${payText(s.pay)}, i svi su na nuli. Ukupno: ${pays(steps.length)}. Izgleda razumno, ali <b>nije najmanje</b>.` : `Opet isto: ${payText(s.pay)}.` }));
      }
      if (all.length) f.push({ b: totals(list), used, plan: plan.map((set) => inSet(all, set)), done: true, answer: best, say: `Odgovor je <b>${best}</b>. ${plan.length > 1 ? `Ljudi se dele na ${plan.length} ${plural(plan.length, "grupu", "grupe", "grupa")} sa zbirom nula, i svaka se izravna za sebe. ${all.length} ljudi, ${plan.length} ${plural(plan.length, "grupa", "grupe", "grupa")}: ${all.length} − ${plan.length} = ${best}.` : `Nijedan manji deo ljudi nema zbir nula, pa su svi jedna grupa: ${all.length} − 1 = ${best}.`}` });
      else f.push({ b: totals(list), used, plan: [], done: true, answer: 0, say: "Odgovor je <b>0</b>: nijedno novo plaćanje nije potrebno." });
      return f;
    },
    draw(f, { list }) {
      const who = everyone(f.b, f.used), m = [label("t", 20, 24, "dato"), label("sh", 20, 252, "saldo")];
      list.forEach(([a, b, sum], i) => m.push(mark.text("z" + i, 20 + (i > 3 ? 190 : 0), 50 + (i % 4) * 26, `${name(a)} → ${name(b)}: ${sum}`, { size: 15, state: i === f.at ? "active" : f.at == null || i < f.at ? "dim" : "idle" })));
      if (f.greedy) { m.push(label("gt", 410, 24, `najveći najvećem: ${pays(f.greedy.length)}`)); f.greedy.forEach((p, i) => m.push(mark.text("g" + i, 410, 50 + i * 26, payText(p), { size: 15, state: i === f.greedy.length - 1 ? "compare" : "idle" }))); }
      if (f.done) { m.push(label("gt", 410, 24, `najmanje: ${pays(f.answer)}`)); f.plan.forEach((g, i) => m.push(mark.text("q" + i, 410, 50 + i * 26, `${names(g)}: ${pays(g.length - 1)}`, { size: 15, state: "found" }))); }
      m.push(...header("h", 222, who), ...balances("b", 230, who, (x) => (f.done ? (x.b ? "found" : "dim") : f.touch?.includes(x.p) ? "active" : x.b ? "idle" : "dim")));
      if (f.done) f.plan.forEach((g, i) => m.push(...who.map((x, k) => (g.some((y) => y.p === x.p) ? mark.text(`k${i}_${x.p}`, PX + k * CW + (CW - 6) / 2, 292, `${i + 1}. grupa`, { anchor: "middle", size: 12 }) : null)).filter(Boolean)));
      m.push(center("c", 340, f.done ? `novih plaćanja: ${f.answer}` : `zbir svih salda: ${f.b.reduce((x, y) => x + y, 0)}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zapis ${code("[0, 1, 10]")} znači da je osoba 0 dala osobi 1 iznos 10. Za ${code("[[0,1,10],[2,0,5]]")} odgovor je 2: osoba 1 vraća 5 osobi 0 i 5 osobi 2. Za ${code("[[0,1,10],[1,0,1],[1,2,5],[2,0,5]]")} je 1: kad se sve sabere, osoba 1 duguje 4 osobi 0, a osoba 2 je na nuli.</p>
        <p>Dozvoljeno je i plaćanje između ljudi koji ranije nisu imali ništa jedno sa drugim. Zato sme da se zaboravi ko je kome dao.</p>`],
      ["Od zapisa do salda", `
        <p>Svako dobija jedan broj: koliko je dao manje koliko je primio. Pošto svaki zapis isti iznos jednom dodaje i jednom oduzima, zbir svih salda je uvek nula. Ko je na nuli, ne mora više ništa da radi.</p>`],
      ["Zašto je grupi od k ljudi dovoljno k − 1 plaćanja", `
        <p>Uzmi grupu čiji je zbir salda nula, i poređaj je u red kako god. Prvi svoj saldo prenese na drugog: ako duguje, plati mu, a ako se njemu duguje, primi od njega. Prvi je sada na nuli, a drugi nosi zbir oba salda. On ga prenese na trećeg, i tako dalje. Poslednji dobije zbir svih, a to je nula. Plaćanja ima najviše koliko i razmaka u redu, dakle k − 1.</p>`],
      ["Zašto odatle sledi formula", `
        <p>Neka je n broj ljudi čiji saldo nije nula.</p>
        <ul><li><b>Može n − g.</b> Ako se ljudi podele na g grupa sa zbirom nula, svaka grupa uštedi jedno plaćanje, pa ih je ukupno najviše n − g.</li>
        <li><b>Ne može manje.</b> Uzmi bilo koji spisak plaćanja koji sve izravna, i poveži svakog sa onima sa kojima je imao plaćanje. Ljudi se raspadnu na povezana društva. Novac ne prelazi iz društva u društvo, pa je zbir salda u svakom nula, i svako društvo je jedna grupa. Da bi se k ljudi povezalo, treba bar k − 1 veza. Posrednici koji su i pre bili na nuli mogu samo da povećaju taj broj. Zato plaćanja ima bar n manje broj društava u kojima neko ima saldo, a takvih društava ne može biti više od najvećeg mogućeg broja grupa.</li></ul>
        <p>Odgovor je, dakle, <b>n manje najveći broj grupa sa zbirom nula na koje se ljudi mogu podeliti</b>. Iznosi više nisu važni sami po sebi, nego samo to koji skupovi imaju zbir nula.</p>`],
      ["Zamka: najveći dužnik najvećem poveriocu", `
        <p>To pravilo u svakom koraku bar jednog dovede na nulu, a poslednji korak oboje, pa nikad ne pređe n − 1 plaćanja. Ali ne vidi grupe, i ume da ih izmeša.</p>
        <p>Najmanji kontraprimer je nađen testom. Sa najviše četvoro ljudi greške nema. Sa petoro je najmanji onaj sa ukupnim dugom 7: salda −4, −3, +2, +2 i +3. Pravilo traži 4 plaćanja, a dovoljna su 3: −3 i +3 su par, a −4, +2 i +2 trojka.</p>
        <p>Pravilo može da se popravi tako što se prvo skinu tačni parovi. Ni to nije dovoljno: početni primer na ovoj stranici nema nijedan par, a ono ipak promaši za jedan. Manjeg takvog primera od šest ljudi nema.</p>`],
      ["Granice iz zadatka", `
        <p>Zapisa je od 1 do 8, oznake ljudi su od 0 do 11, a iznosi od 1 do 100. Zadatak je u opštem slučaju težak: pitanje da li postoji grupa sa zbirom nula je isto pitanje kao zbir podskupa, u zadatku ${problem("0416_partition_equal_subset_sum", "Partition Equal Subset Sum")}. Zato je malo ograničenje za broj ljudi ovde suština, a ne slučajnost.</p>`],
    ],
  };

  const START = "balances[t[0] as usize] += t[2]; // dao je, pa mu se duguje", ALL = "all[t[0] as usize] += t[2]; // dao je, pa mu se duguje", PAIR = "payments += 1;";
  /** Zajednički početak dve tabele: salda, pa skidanje parova. */
  const opening = (list, f) => {
    const all = people(list), { left, pairs } = unpair(all);
    f.push({ stage: "all", all, gone: [], hl: [ALL], say: all.length ? `Od zapisa ostaju salda. ${plural(all.length, "Ima ih", "Ima ih", "Ima ih")} ${all.length} koja nisu nula.` : "Od zapisa ostaju salda, a ovde su sva nula." });
    pairs.forEach(([a, b], i) => f.push({ stage: "all", all, gone: pairs.slice(0, i + 1).flat().map((x) => x.p), pairs: i + 1, hl: [PAIR], say: `${name(a.p)} i ${name(b.p)} imaju tačno suprotna salda, ${signed(a.b)} i ${signed(b.b)}. Jedno plaćanje izravna oboje, i manje od toga ne može. Izlaze iz računa.` }));
    if (all.length && !pairs.length) f.push({ stage: "all", all, gone: [], pairs: 0, hl: ["None => balances.push(balance),"], say: "Nijedna dva salda nisu tačno suprotna, pa parova nema i svi ostaju." });
    return { all, left, pairs: pairs.length };
  };
  const drawOpening = (f) => {
    const m = [label("s", 20, 82, "saldo"), ...header("h", 52, f.all), ...balances("b", 60, f.all, (x) => (f.gone.includes(x.p) ? "dim" : "idle"))];
    m.push(center("c", 140, f.done ? `odgovor: ${f.answer}` : f.pairs == null ? (f.all.length ? "salda koja nisu nula" : "nema dugova") : `parova: ${f.pairs}`));
    return m;
  };

  // ---------- 1. vraćanje unazad ----------
  const backtracking = {
    id: "vracanje_unazad", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking", "Pruning", "Skipping duplicates"], title: "Prvi prenese ceo saldo nekome", height: 330,
    time: "O(n!)", space: "O(n)",
    lead: "Uzmi prvog čiji saldo nije nula. On ceo saldo prenese nekome suprotnog znaka i time je završen. Proba se svako takav, a od svih mogućnosti se zadrži najkraća.",
    pro: "Bez formule o grupama i bez tabele; najbrže kod jednakih trojki, za 6 do 12 ljudi", con: "Broj mogućnosti brzo raste kad su iznosi raznoliki",
    why: [["Prednost", "Kad ima mnogo jednakih ili suprotnih salda, dva pravila odseku skoro sve."], ["Mana", "Kad ih nema, isti skup ljudi rešava iznova za svaki put kojim je do njega stigao."]],
    frames({ list }) {
      const all = people(list), f = [], EXACT = "let count = 1 + settle(balances, first + 1);", TRY = "best = best.min(1 + settle(balances, first + 1));", ZERO = "return 0; // svi su izravnati";
      f.push({ rows: [{ b: all.map((x) => x.b) }], all, hl: [START], count: 0, say: all.length ? `Salda na početku. Prvi na redu je ${name(all[0].p)}, sa ${signed(all[0].b)}. Sam ne može da se izravna, pa mora da ima bar jedno plaćanje.` : "Sva salda su nula." });
      if (!all.length) { f.push({ rows: [{ b: [] }], all, hl: [ZERO], count: 0, done: true, answer: 0, say: "Nema koga da se izravna, pa je odgovor <b>0</b>." }); return f; }
      let best = Infinity, ends = 0, calls = 0, told = { exact: false, same: false, sign: false };
      const go = (rows) => {
        const b = rows.at(-1).b, first = b.findIndex(Boolean);
        calls++;
        if (first < 0) {
          ends++;
          const better = rows.length - 1 < best, old = best;
          if (better) best = rows.length - 1;
          if (calls <= DETAIL || better) f.push({ rows, all, hl: [ZERO], count: ends, best, end: true, say: `${calls > DETAIL ? "Pozivi između su preskočeni. " : ""}Svi su na nuli, posle ${rows.length - 1} ${plural(rows.length - 1, "plaćanja", "plaćanja", "plaćanja")}. ${old === Infinity ? "To je prvi nađen način, i za sada najkraći." : better ? `To je bolje od dosadašnjih ${old}.` : rows.length - 1 === old ? `Isto toliko je već nađeno.` : `Najkraći do sada ima ${old}, pa ovaj ništa ne menja.`}` });
          return;
        }
        const twin = b.findIndex((v, j) => j > first && v === -b[first]), tries = [];
        if (twin >= 0) tries.push(twin);
        else for (let j = first + 1; j < b.length; j++) if (b[first] * b[j] < 0 && !b.slice(first + 1, j).includes(b[j])) tries.push(j);
        const skipped = twin < 0 && b.some((v, j) => j > first && b[first] * v < 0 && b.slice(first + 1, j).includes(v));
        for (const j of tries) {
          const next = [...b]; next[j] += b[first]; next[first] = 0;
          const pay = b[first] > 0 ? [all[j].p, all[first].p, b[first]] : [all[first].p, all[j].p, -b[first]], more = [...rows, { b: next, pay, from: first, to: j }];
          let say = twin >= 0 ? `${name(all[first].p)} ima ${signed(b[first])}, a ${name(all[j].p)} tačno suprotno. ${payText(pay)}, i oboje su na nuli.${told.exact ? "" : " Drugi izbori se ne probaju: nijedan ne može da bude bolji."}` : `${payText(pay)}. ${name(all[first].p)} je na nuli, a ${name(all[j].p)} sada ima ${signed(next[j])}.`;
          if (twin >= 0) told.exact = true;
          else if (!told.sign) { told.sign = true; say += " Probaju se samo ljudi suprotnog znaka, jer bi se sa istim znakom dug samo gomilao."; }
          else if (skipped && !told.same) { told.same = true; say += " Od ljudi sa jednakim saldom dovoljno je probati jednog, jer bi ostali dali istu sliku."; }
          if (calls < DETAIL) f.push({ rows: more, all, hl: [twin >= 0 ? EXACT : TRY], count: ends, best, say });
          go(more);
        }
      };
      go([{ b: all.map((x) => x.b) }]);
      f.push({ rows: [{ b: all.map((x) => x.b) }], all, hl: ["settle(&mut balances, 0)"], count: ends, best, done: true, answer: best, say: `${calls > DETAIL ? "Ostali pokušaji su skraćeni. " : ""}Do kraja ${plural(ends, "je doveden", "su dovedena", "je dovedeno")} ${ends} ${plural(ends, "način", "načina", "načina")}, uz ${calls} ${plural(calls, "poziv", "poziva", "poziva")} funkcije. Najkraći ima ${pays(best)}, i to je odgovor: <b>${best}</b>.` });
      return f;
    },
    draw(f) {
      const m = [label("i", 740, 24, `završenih načina: ${f.count}${f.best != null && f.best !== Infinity ? `   najkraći: ${f.best}` : ""}`, { anchor: "end" }), ...header("h", 52, f.all)];
      f.rows.forEach((row, d) => {
        const last = d === f.rows.length - 1, y = 60 + d * 40, next = f.rows[d + 1];
        m.push(mark.text("p" + d, 20, y + 21, d ? payText(row.pay) : "salda", { size: 14, state: last && d ? "active" : "idle" }));
        m.push(...balances(`r${d}_`, y, f.all.map((x, i) => ({ p: x.p, b: row.b[i] })), (x, i) => (f.done ? "seen" : f.end && last ? "found" : next && (i === next.from || i === next.to) ? "compare" : last && d && i === row.to ? "active" : x.b ? "idle" : "dim"), 32));
      });
      if (f.done) m.push(center("c", 160, `odgovor: ${f.answer}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} ide redom kroz ljude. Prvi neizravnat mora bar jednom nešto da plati ili primi. Dovoljno je probati da to bude <b>ceo</b> njegov saldo, u jednom plaćanju. Posle toga je gotov, i isto pitanje ostaje za one iza njega.</p>`],
      ["Zašto sme da prenese sve odjednom", `
        <p>U najboljoj podeli on pripada nekoj grupi od k ljudi sa zbirom nula. U toj grupi mora da postoji bar neko sa suprotnim znakom, inače zbir ne bi bio nula. Kad na njega prenese sve, grupa ima k − 1 ljudi i zbir je i dalje nula. Tako se k ljudi izravna sa najviše k − 1 plaćanja, a više od toga ni ne treba. Ko je baš taj čovek pretraga ne zna, pa proba svakog.</p>`],
      ["Zašto se tačno suprotan saldo uzima odmah", `
        <p>Neka X i Y imaju suprotna salda. Ako su u najboljoj podeli u istoj grupi, izdvoje se kao par, a ostatak i dalje ima zbir nula, pa se broj grupa ne smanjuje. Ako su u dve različite grupe, od njih se naprave druge dve: par X i Y, i svi ostali zajedno. I taj ostatak ima zbir nula. Broj grupa je opet isti ili veći. Zato drugi izbori ne mogu da budu bolji.</p>`],
      ["Preskakanje jednakih", `
        <p>Ako dvoje imaju isti saldo, prenos na jednog i prenos na drugog daju istu sliku, samo sa zamenjenim imenima. Proba se prvi. To je isto pravilo kao kod ${concept("preskakanje-duplikata", "preskakanja duplikata")}, samo što ovde niz nije uređen, pa se gleda da li se vrednost već javila u delu koji je pregledan.</p>`],
      ["Zamka: povratak na staro", `
        <p>Salda su u jednom nizu, i svaki pokušaj ga menja. Posle povratka iz rekurzije mora da se vrati stara vrednost, i to ona zapamćena pre izmene. Saldo prvog čoveka se ovde uopšte ne menja: dovoljno je da sledeći poziv kreće od mesta iza njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!)</b> kao gornja granica: prvi bira između najviše n − 1 ljudi, sledeći između n − 2, i tako dalje. Suprotan znak i dva pravila to mnogo smanje, a koliko, zavisi od iznosa. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(skip) = open else")} odmah izlazi kad su svi na nuli; vidi ${concept("let-else", "let else")}.</li>
        <li>${concept("position", "position")} daje mesto unutar isečka ${code("balances[from..]")}, pa mu se dodaje ${code("from")}.</li>
        <li>${code("rest.clone()")} kopira samo opseg, dva broja. Opseg se troši dok se kroz njega prolazi, a ovde treba dvaput.</li></ul>`],
    ],
  };

  // ---------- 2. grupe ----------
  const groupsScene = {
    id: "grupe", tab: "2. Grupa po grupa", name: "Grupa po grupa", file: "zero_groups", technique: ["Bitmask", "Bitmask DP", "Complement lookup"], title: "Koji skupovi mogu sami da se izravnaju", height: 380,
    time: "O(3ⁿ)", space: "O(2ⁿ)",
    lead: "Prevedi pitanje u „na koliko se najviše grupa sa zbirom nula ljudi mogu podeliti“. Za svaki skup izračunaj zbir. Ako je nula, probaj svaku grupu kojoj pripada njegov prvi čovek.",
    pro: "Radi samo na skupovima čiji je zbir nula, a kod raznolikih iznosa ih je malo", con: "Kad ima mnogo jednakih salda, takvih skupova je mnogo, i za svaki prolazi kroz sve podskupove",
    why: [["Prednost", "Za dvanaestoro ljudi i iznose od 1 do 100 je u merenju najbrže."], ["Mana", "Najgori slučaj raste kao 3ⁿ, brže nego kod izabranog."]],
    frames({ list }) {
      const f = [], { all, left, pairs } = opening(list, f), n = left.length, full = (1 << n) - 1, FOUND = "groups[set] = groups[set].max(1 + groups[set ^ group]);", RESULT = "payments + n as i32 - groups[(1 << n) - 1]";
      if (!n) { f.push({ stage: "all", all, gone: all.map((x) => x.p), pairs, done: true, answer: pairs, hl: [RESULT], say: `${all.length ? "Posle parova nije ostao niko." : "Nema dugova."} Odgovor je <b>${pairs}</b>.` }); return f; }
      const zero = range(full + 1).filter((s) => s && !sumOf(left, s)), groups = new Map([[0, 0]]), found = [];
      f.push({ left, found: [], hl: ["continue; // takav skup ne može da se izravna sam"], say: `Nepraznih skupova ljudi ima ${full}. Za svaki se izračuna zbir. ${plural(zero.length, "Samo jedan ima", `Samo ${zero.length} imaju`, `Njih ${zero.length} ima`)} zbir nula, a ostali se odmah preskaču.` });
      for (const set of zero) {
        const first = set & -set, rest = set ^ first;
        let top = 0, seen = 0;
        for (let others = rest; others; others = (others - 1) & rest) {
          const group = first | others;
          if (sumOf(left, group)) continue;
          seen++;
          const other = set ^ group, count = 1 + groups.get(other), better = count > top;
          top = Math.max(top, count);
          groups.set(set, top);
          const now = [...found, { set, top }];
          f.push({ left, set, group, found: now, hl: [FOUND], say: other ? `Isti skup, druga grupa: ${names(inSet(left, group))}. Ostaju ${names(inSet(left, other))}, i to je već rešeno: najviše ${groups.get(other)}. Zajedno ${count}${better ? ", bolje nego malopre" : ", ništa bolje"}.` : `Skup ${names(inSet(left, set))} ima zbir ${inSet(left, set).map((x) => signed(x.b)).join(" ")} = 0. Prva mogućnost je da ceo bude jedna grupa, i to je uvek bar 1. ${names(inSet(left, first))} mora da bude u grupi koja se bira, jer nekoj sigurno pripada.` });
        }
        found.push({ set, top });
      }
      const top = groups.get(full), answer = pairs + n - top;
      f.push({ left, found: [...found], done: true, answer, hl: [RESULT], say: `Svi zajedno mogu na najviše ${top} ${plural(top, "grupu", "grupe", "grupa")}. Grupa od k ljudi traži k − 1 plaćanja, pa je odgovor ${pairs ? `${pairs} za parove, i još ` : ""}${n} − ${top}${pairs ? `, ukupno <b>${answer}</b>` : ` = <b>${answer}</b>`}.` });
      return f;
    },
    draw(f) {
      if (f.stage) return drawOpening(f);
      const m = [label("s", 20, 82, "saldo"), ...header("h", 52, f.left), ...balances("b", 60, f.left, (x, i) => (f.set == null ? (f.done ? "seen" : "idle") : f.group >> i & 1 ? "found" : f.set >> i & 1 ? "compare" : "dim"))];
      m.push(center("c", 126, f.done ? `odgovor: ${f.answer}` : f.set == null ? "traže se skupovi sa zbirom nula" : f.set === f.group ? "ceo skup kao jedna grupa" : `grupa: ${names(inSet(f.left, f.group))}   ostatak: ${names(inSet(f.left, f.set ^ f.group))}`, 16));
      m.push(label("lt", 20, 164, "skupovi sa zbirom nula"), label("lg", 400, 164, "najviše grupa"));
      f.found.slice(-7).forEach(({ set, top }, k, a) => { const y = 172 + k * 28; m.push(mark.cell(`n${set}`, 20, y, 340, 24, names(inSet(f.left, set)), { size: 14, state: k === a.length - 1 && f.set != null ? "active" : "seen" }), mark.cell(`t${set}`, 400, y, 60, 24, top, { size: 14, state: k === a.length - 1 ? "found" : "seen" })); });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Po formuli iz scene „Zadatak“ odgovor je broj ljudi manje najveći broj grupa. Ko kome plaća više se ne traži. Skup ljudi je ${concept("bitmaska", "bitmaska")}, i za svaki skup sa zbirom nula se pamti na koliko se najviše grupa deli.</p>`],
      ["Zašto se grupa bira oko prvog čoveka", `
        <p>Prvi čovek iz skupa mora da pripada nekoj grupi. Zato je dovoljno probati grupe koje njega sadrže, a ostatak je manji skup, već rešen. Da se grupa bira slobodno, ista podela bi se našla jednom za svaki redosled svojih grupa.</p>`],
      ["Zašto ostatak ne treba proveravati", `
        <p>Ceo skup ima zbir nula, i grupa ima zbir nula, pa i ostatak ima zbir nula. Njegova vrednost u tabeli je sigurno upisana, jer je to manji broj od ${code("set")}.</p>`],
      ["Prolaz kroz sve podskupove", `
        <p>${code("others = (others - 1) & rest")} daje sledeći manji podskup od ${code("rest")}. Oduzimanje jedinice obrne najniži upaljen bit i sve ispod njega, a ${code("&")} zadrži samo dozvoljene. Tako se obiđu svi ${concept("podskupovi", "podskupovi")}, svaki jednom, bez rekurzije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(3ⁿ)</b>: u paru „skup i njegova grupa“ svaki čovek je u grupi, u ostatku ili van skupa, dakle tri mogućnosti. To bi važilo kad bi svaki skup imao zbir nula. U stvari se podskupovi prolaze samo za one koji ga imaju, pa vreme zavisi od iznosa. <b>Memorija, O(2ⁿ)</b>.</p>`],
      ["Zašto se prvo skidaju parovi", `
        <p>Dokaz je isti kao kod vraćanja unazad: par nikad ne kvari najbolju podelu. Svaki skinut par prepolovi tabelu dvaput. Traženje para je ${concept("trazenje-dopune", "traženje dopune")}: za svaki nov saldo gleda se da li je suprotan već viđen. Za najviše dvanaest ljudi je običan prolaz kroz niz dovoljan.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("set & (set - 1)")} gasi najniži bit. Zbir skupa se tako dobija iz već izračunatog zbira, jednim sabiranjem.</li>
        <li>${concept("swap-remove", "swap_remove")} izbacuje čoveka iz sredine bez pomeranja ostalih. Red ljudi nije važan.</li></ul>`],
    ],
  };

  // ---------- 3. redosled ----------
  const SETX = 170, SW = 70;
  const moments = {
    id: "redosled", tab: "3. Koliko puta nula", name: "Koliko puta nula", file: "zero_moments", best: true, technique: ["Bitmask DP", "Complement lookup"], title: "Poređaj ljude, pa broj kad je zbir nula", height: 390,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Zamisli ljude u redu: svako prenese dotadašnji zbir sledećem. Kad god je zbir nula, nema šta da se prenese, i jedno plaćanje je ušteđeno. Traži se redosled sa najviše takvih trenutaka.",
    pro: "Najbolja složenost u najgorem slučaju; posao zavisi samo od toga koliko ljudi ostane posle parova", con: "Uvek prolazi kroz sve skupove, pa kod jednakih trojki gubi od vraćanja unazad",
    why: [["Zašto je izabrano", "O(n · 2ⁿ) umesto O(3ⁿ) ili O(n!), pa nema ulaza na kom naglo uspori."], ["Ključ", "Ne bira se grupa, nego samo ko je ušao poslednji, a to je najviše n mogućnosti."]],
    frames({ list }) {
      const f = [], { all, left, pairs } = opening(list, f), RESULT = "payments + n as i32 - zeros[(1 << n) - 1]";
      if (!left.length) { f.push({ stage: "all", all, gone: all.map((x) => x.p), pairs, done: true, answer: pairs, hl: ["return payments;"], say: `${all.length ? "Posle parova nije ostao niko." : "Nema dugova."} Odgovor je <b>${pairs}</b>.` }); return f; }
      const plan = split(left), order = plan.flatMap((set) => inSet(left, set)), plain = chain(left), good = chain(order), n = left.length - 1, table = left.slice(0, n), last = left[n], full = (1 << n) - 1, same = names(order) === names(left);
      f.push({ line: plain, hl: ["// n + 1 ljudi u redu ima n plaćanja, a svaka nula štedi jedno"], say: `Ljudi stoje u redu, i svako prenese dotadašnji zbir sledećem. Na kraju je zbir nula, jer se sva salda poništavaju. Razmaka između njih ima ${n}, pa je dovoljno ${pays(n)}.${plan.length > 1 && same ? ` Ovde je zbir nula i pre kraja, posle ${names(inSet(left, plan[0]))}, pa tu nema šta da se prenese, i jedno plaćanje je ušteđeno.` : ""}` });
      if (plan.length > 1 && !same) f.push({ line: good, hl: ["// kojim su ljudi iz skupa mogli da uđu"], say: `Isti ljudi, drugi redosled. Posle ${names(inSet(left, plan[0]))} zbir je <b>nula pre kraja</b>, pa sledećem nema šta da se prenese. Ostaje ${pays(good.filter((x) => x.pay).length)}. Svaka nula pre kraja zatvara jednu grupu.` });
      const zeros = Array(full + 1).fill(null);
      zeros[0] = 0;
      f.push({ table, zeros: [...zeros], out: last, hl: ["if balances.pop().is_none() {"], say: `Redosleda ima mnogo, ali je važno samo ko je već ušao. ${name(last.p)} uvek može da uđe na kraju: njegova grupa se stavi poslednja, i on poslednji u njoj. Zato tabela ima ${n} ${plural(n, "čoveka", "čoveka", "ljudi")}, to jest ${full + 1} ${plural(full + 1, "skup", "skupa", "skupova")}. U polju je zbir, a ispod njega najviše nula do tada.` });
      let told = 0, from = 1;
      for (let set = 1; set <= full; set++) {
        const before = range(n).filter((i) => set >> i & 1).map((i) => set ^ (1 << i)), best = Math.max(...before.map((s) => zeros[s])), sum = sumOf(table, set), zero = !sum;
        zeros[set] = best + (zero ? 1 : 0);
        const rowEnd = (set & 7) === 7 || set === full, detail = zero || (told < 3 && before.length === [1, 1, 2][told]);
        if (!detail && !rowEnd) continue;
        const between = set - from;
        const who = names(inSet(table, set));
        const say = zero ? `Skup ${who} ima zbir <b>nula</b>. Pre poslednjeg ulaska je najviše nula bilo ${best}, a sada ih je ${zeros[set]}. ${best ? "" : "Ovde se zatvara grupa."}`
          : !detail ? `${between ? "I ostala polja u redu se popune isto. " : ""}Skup ${who}: zbir ${signed(sum)} nije nula, pa ostaje najveće od prethodnih, ${zeros[set]}.`
          : told === 0 ? `Samo ${who}. Ušao je prvi, zbir je ${signed(sum)}, i nije nula. Broj nula ostaje 0.` : told === 1 ? `Samo ${who}: zbir ${signed(sum)}, opet bez nule.` : `Skup ${who}. Na kraju je mogao da uđe bilo ko od njih, pa se gledaju oba manja skupa i uzima bolji. Zbir ${signed(sum)} nije nula.`;
        if (detail && !zero) told++;
        f.push({ table, zeros: [...zeros], now: set, before, zero, hl: [zero ? "zeros[set] = best + i32::from(sums[set] == 0);" : "best = best.max(zeros[set ^ last]);"], say });
        from = set + 1;
      }
      const saved = zeros[full], answer = pairs + n - saved;
      f.push({ table, zeros: [...zeros], done: true, answer, hl: [RESULT], say: `U skupu svih iz tabele je najviše ${saved} ${plural(saved, "nula", "nule", "nula")}. ${name(last.p)} ulazi posle njih, i tada je zbir sigurno nula, ali je to kraj reda i ne štedi ništa. ${n} − ${saved}${pairs ? ` i još ${pairs} za parove` : ""}: odgovor je <b>${answer}</b>.` });
      return f;
    },
    draw(f) {
      if (f.stage) return drawOpening(f);
      if (f.line) {
        const step = 118, x0 = (W - f.line.length * step) / 2 + 9, m = [center("t", 40, `red: ${names(f.line)}`)];
        f.line.forEach((x, i) => {
          const cx = x0 + i * step;
          m.push(label("n" + x.p, cx + 25, 84, name(x.p), { anchor: "middle" }), mark.cell("b" + x.p, cx, 94, 50, 40, signed(x.b), { size: 16, state: "idle" }), mark.cell("r" + x.p, cx, 190, 50, 40, signed(x.run), { size: 16, state: x.run ? "active" : "found" }));
          if (i < f.line.length - 1) { m.push(mark.link("l" + i, cx + 54, 210, cx + step - 4, 210, { arrow: !!x.run, state: x.run ? "active" : "ghost" })); if (!x.run) m.push(label("z" + i, cx + 84, 200, "ništa", { anchor: "middle", size: 12 })); }
        });
        m.push(label("s1", 380, 74 - 10, "saldo", { anchor: "middle", size: 12 }), label("s2", 380, 176, "zbir do tog mesta, i on se prenosi dalje", { anchor: "middle" }), center("c", 290, `plaćanja: ${f.line.filter((x) => x.pay).length}`));
        return m;
      }
      const n = f.table.length, low = Math.min(n, 3), columns = 1 << low, rows = 1 << (n - low), m = [label("t", 20, 24, "ko je ušao")];
      for (let c = 0; c < columns; c++) m.push(label("c" + c, SETX + c * SW + (SW - 8) / 2, 24, c ? names(inSet(f.table, c)).replaceAll(", ", "") : "niko", { anchor: "middle" }));
      for (let r = 0; r < rows; r++) {
        const y = 36 + r * 62;
        m.push(label("r" + r, 20, y + 20, r ? `i još ${names(inSet(f.table, r << 3))}` : "samo ovi"));
        for (let c = 0; c < columns; c++) {
          const set = (r << 3) | c, known = f.zeros[set] != null, sum = sumOf(f.table, set);
          m.push(mark.cell("s" + set, SETX + c * SW, y, SW - 8, 30, known ? signed(sum) : "", { size: 15, sub: known ? String(f.zeros[set]) : "", state: !known ? "ghost" : f.done ? (set === (1 << n) - 1 ? "found" : "dim") : set === f.now ? (f.zero ? "found" : "active") : f.before?.includes(set) ? "compare" : "seen" }));
        }
      }
      m.push(center("d", 36 + rows * 62 + 30, f.done ? `odgovor: ${f.answer}` : f.now ? `najviše nula: ${f.zeros[f.now]}` : `van tabele: ${name(f.out.p)}, ulazi poslednji`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dokaz da je k ljudi moguće izravnati sa k − 1 plaćanja je red u kom svako prenosi zbir sledećem. Ovde se taj red uzima doslovno, i to za sve ljude odjednom. Plaćanje između dva suseda ne treba samo kad je dotadašnji zbir nula. Traži se redosled u kom se to desi što više puta.</p>`],
      ["Zašto je to isto što i najviše grupa", `
        <ul><li><b>Od grupa do reda:</b> stavi grupe jednu za drugom. Posle svake je zbir nula, pa nula ima koliko i grupa.</li>
        <li><b>Od reda do grupa:</b> preseci red na svakom mestu gde je zbir nula. Deo između dva preseka ima zbir 0 − 0 = 0, dakle jeste grupa.</li></ul>`],
      ["Zašto je dovoljno pamtiti skup", `
        <p>Zbir ne zavisi od redosleda, nego samo od toga ko je ušao. Zato od svih redosleda istog skupa treba zadržati samo onaj sa najviše nula. Poslednji je ušao neko iz skupa, pa je ${code("zeros[set]")} najveća vrednost među skupovima bez jednog čoveka, i još 1 ako je zbir skupa nula. To je ${concept("dp-nad-podskupovima", "dinamičko programiranje nad podskupovima")}.</p>
        <p>Umesto 12! redosleda, oko 479 miliona, ostaje najviše 2.048 skupova.</p>`],
      ["Zašto poslednji čovek nije u tabeli", `
        <p>Red grupa je proizvoljan, a i red ljudi unutar grupe. Zato bilo koji unapred izabran čovek može da bude na samom kraju, bez gubitka nijedne nule. Tabela je time upola manja, a broj ljudi u njoj je tačno broj razmaka u redu.</p>`],
      ["Zamka: nula na kraju se ne broji", `
        <p>Zbir svih je uvek nula, ali posle poslednjeg čoveka nema kome da se plati, pa ta nula ne štedi ništa. Formula „ljudi manje grupe“ je broji kao grupu, a formula „razmaci manje nule pre kraja“ ne. Obe daju isto: (n + 1) − (nule + 1) = n − nule. Greška za jedan nastaje kad se pomešaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>: za svaki skup po jedan pogled za svakog člana. Za dvanaest ljudi bez parova to je 2.048 skupova sa u proseku 5,5 članova, oko 11.000 pogleda. <b>Memorija, O(2ⁿ)</b>: dve tabele od najviše po 8 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match balances.iter().position(...)")} razdvaja „našao sam par“ od „nisam“, i u prvom slučaju odmah ima mesto; vidi ${concept("match", "match")}.</li>
        <li>${concept("push-i-pop", "pop")} ujedno skida poslednjeg i kaže da li je iko ostao.</li>
        <li>${code("i32::from(sums[set] == 0)")} pretvara ${code("bool")} u 0 ili 1.</li>
        <li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} daje člana skupa, a ${code("left &= left - 1")} prelazi na sledećeg.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 465, title: "Optimal Account Balancing", difficulty: "Teško", url: "https://leetcode.com/problems/optimal-account-balancing/",
    meta: {
      date: "2026-12-30",
      card: "poravnanje-dugova",
      summary: "Iz spiska ko je kome dao novac nađi najmanji broj novih plaćanja posle kojih niko nikome ne duguje.",
      topics: ["Bit manipulation", "Dynamic programming", "Subsets"],
      techniques: ["Backtracking", "Bitmask", "Bitmask DP", "Clearing the lowest set bit", "Complement lookup", "Greedy", "Pruning", "Skipping duplicates"],
      structures: ["Bitmask", "Vec"],
      rust: ["Bit shifts", "let else", "match", "position", "push and pop", "swap_remove", "trailing_zeros and count_ones", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "ko, kome, koliko", size: 44 }],
      presets: [
        { label: "Dve trojke, nijedan par", values: { t: "0 1 4; 0 4 2; 1 2 2; 3 2 1; 3 4 1; 3 5 2" } },
        { label: "LeetCode 1", values: { t: "0 1 10; 2 0 5" } },
        { label: "LeetCode 2", values: { t: "0 1 10; 1 0 1; 1 2 5; 2 0 5" } },
        { label: "Najmanji primer gde najveći najvećem greši", values: { t: "2 0 2; 3 0 2; 4 1 3" } },
        { label: "Jedna grupa od petoro", values: { t: "0 1 9; 0 2 4; 3 2 1; 3 4 7" } },
        { label: "U krug: sve se poništi", values: { t: "0 1 5; 1 2 5; 2 0 5" } },
        { label: "Tri para", values: { t: "0 1 3; 2 3 4; 4 5 5" } },
      ],
      parse(q) {
        const list = q.t.split(";").map((s) => s.trim()).filter(Boolean).map((s) => s.replace(/[[\],]/g, " ").trim().split(/\s+/).map(Number));
        if (!list.length || list.length > 8) throw new Error("treba od 1 do 8 zapisa, razdvojenih tačkom i zarezom.");
        for (const z of list) {
          if (z.length !== 3 || z.some((v) => !Number.isInteger(v))) throw new Error("svaki zapis su tri cela broja: ko, kome, koliko.");
          if (z[0] === z[1] || z[0] < 0 || z[1] < 0 || z[0] >= MAX_P || z[1] >= MAX_P) throw new Error(`za prikaz su oznake ljudi od 0 do ${MAX_P - 1}, i dve u zapisu moraju da budu različite.`);
          if (z[2] < 1 || z[2] > 100) throw new Error("iznos mora da bude od 1 do 100.");
        }
        return { list };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), top = [2, 5, 100][pick(3)];
        return { list: range(1 + pick(8)).map(() => { const from = pick(MAX_P); return [from, (from + 1 + pick(MAX_P - 1)) % MAX_P, 1 + pick(top)]; }) };
      },
      /** Nezavisno od scena: svi redosledi ljudi, i broj mesta na kojima zbir nije nula. */
      valid({ list }, ans) {
        const b = {};
        for (const [from, to, sum] of list) { b[from] = (b[from] ?? 0) + sum; b[to] = (b[to] ?? 0) - sum; }
        const go = (rest, run) => (rest.length ? Math.min(...rest.map((v, i) => (run + v ? 1 : 0) + go(rest.filter((_, j) => j !== i), run + v))) : 0);
        return ans === go(Object.values(b).filter(Boolean), 0);
      },
    },
    scenes: [task, backtracking, groupsScene, moments],
    compare: {
      nLabel: "broj ljudi",
      race: [6, 9, 12],
      layouts: [["spread", "iznosi 1–100"], ["small", "iznosi 1–3"], ["trios", "jednake trojke"], ["linked", "svi povezani"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija drugačiji ulaz. Prva tri rasporeda poštuju zadatak: najviše 8 zapisa. „Jednake trojke“: svako treći je platio isti iznos za sledeća dva. „Svi povezani“ ima iznose do 100 i jedan zapis manje nego ljudi, što je za 12 ljudi preko granice od 8 zapisa.",
      verdictTitle: "Izabrano: koliko puta je zbir nula",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const s = at("spread", 12), e = at("trios", 12), l = at("linked", 12), kinds = { spread: "iznosi 1–100", small: "iznosi 1–3", trios: "jednake trojke", linked: "svi povezani" }, names = { backtracking: "vraćanje unazad", zero_groups: "grupa po grupa" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((row) => Object.keys(names).filter((a) => row[a] != null && row[a] < row.zero_moments * 0.9).map((a) => `<li>${names[a]}, ${kinds[k]}, ${row.n} ljudi: ${t(row[a])} prema ${t(row.zero_moments)}</li>`)));
        const slowest = Math.max(...Object.values(bench).flatMap((rows) => rows.map((r) => r.zero_moments)));
        return `<p>Najbolja složenost u najgorem slučaju, O(n · 2ⁿ). Nijedno merenje nije prešlo ${t(slowest)} po pozivu.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> za 12 ljudi i iznose od 1 do 100 traje ${t(s.backtracking)}, ${x(s.backtracking, s.zero_moments)} puta duže. Kad su svi povezani, ${t(l.backtracking)}.</li>
        <li><b>Gde je vraćanje unazad ipak brže:</b> kod četiri jednake trojke traje ${t(e.backtracking)}, prema ${t(e.zero_moments)}. Preskakanje jednakih salda tu ostavi vrlo malo mogućnosti, a tabela se popunjava cela.</li>
        <li><b>Zašto ne grupa po grupa:</b> njeno vreme zavisi od toga koliko skupova ima zbir nula. Za četiri jednake trojke traje ${t(e.zero_groups)}, prema ${t(e.zero_moments)}. Za raznolike iznose takvih skupova je malo, i tada je ona brža: za 12 ljudi ${t(s.zero_groups)} prema ${t(s.zero_moments)}. Presudio je najgori slučaj: tamo se dobija ${t(e.zero_groups - e.zero_moments)}, a ovde gubi ${t(s.zero_moments - s.zero_groups)}.</li>
        <li><b>Zašto ne najveći dužnik najvećem poveriocu:</b> za 12 ljudi i iznose od 1 do 100 je najbrže (${t(s.greedy)}), ali ne daje uvek najmanji broj, pa kao rešenje ovog zadatka <b>nije ispravno</b>.</li></ul>
        <p><b>Gde izabrano gubi</b> (razlike od bar 10 %):</p>${loses.length ? `<ul>${loses.join("")}</ul>` : "<p>ni na jednoj merenoj veličini.</p>"}`;
      },
      article: [
        ["Tri načina da se kaže isto", `
          <table><thead><tr><th>rešenje</th><th>šta se bira</th><th>koliko mogućnosti</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>kome prvi prenosi saldo</td><td>do n − 1, za svaki put posebno</td></tr>
          <tr><td>grupa po grupa</td><td>cela grupa prvog čoveka</td><td>do 2ⁿ⁻¹, za svaki skup</td></tr>
          <tr><td>koliko puta nula</td><td>ko je ušao poslednji</td><td>do n, za svaki skup</td></tr></tbody></table>
          <p>Drugo i treće traže isti broj. Razlika je u veličini koraka: grupa se u trećem gradi čovek po čovek, pa nijedan korak nije skup.</p>`],
        ["U stvarnom programu", `
          <p>Aplikacija za zajedničke troškove ili prebijanje dugova među firmama ima isti problem, ali retko i isti zahtev. Pravilo „najveći najvećem“ nad saldima radi za hiljade učesnika, uvek završi sa najviše n − 1 plaćanja, i lako se objašnjava.</p>
          <p>Koliko promaši, zavisi od iznosa. U posebnoj probi sa dvanaestoro ljudi i 36 slučajnih zapisa, za iznose od 1 do 100 je imalo višak u oko 70 % slučajeva, prosečno manje od jednog plaćanja. Za iznose od 1 do 10.000 višak se javio u oko 3 %, jer se grupe sa zbirom nula tada retko pojave same.</p>
          <p>Tačno najmanje vredi tražiti kad je ljudi najviše dvadesetak, ili kad svako plaćanje ima primetnu cenu.</p>
          <p>Tamo često postoji i ograničenje kog ovde nema: ko kome <b>sme</b> da plati. Tada sama salda više nisu dovoljna.</p>`],
        ["Dokle tačno rešenje može", `
          <p>Tabela se udvostruči sa svakim čovekom. Za dvadeset ljudi bez parova ima oko pola miliona skupova, a za trideset pola milijarde. Prethodno skidanje parova pomaže samo kad ih ima.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0416_partition_equal_subset_sum", "Partition Equal Subset Sum")}: jedna podela na dva jednaka dela. Tamo su brojevi mali, pa tabela ide po zbiru. Ovde treba što više delova, pa ide po skupu.</li>
          <li>${problem("0078_subsets", "Subsets")}: nabrajanje svih skupova, isti zapis bitovima.</li>
          <li>${problem("0464_can_i_win", "Can I Win")}: takođe je redosled nevažan, a stanje je skup potrošenih.</li>
          <li>Matchsticks to Square (473): podela na četiri dela sa istim zbirom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prvo parovi, pa najveći najvećem.</b> Popravlja najmanji kontraprimer, ali ne i početni sa ove stranice.</li>
          <li><b>Pretraga u širinu kroz sva salda i sve iznose.</b> Ne koristi nijedno zapažanje, i zato služi testu kao nezavisna provera formule. Već za petoro ljudi stanja ima mnogo.</li>
          <li><b>Vraćanje unazad uz prethodno skidanje svih parova.</b> Pomoglo bi i njemu kad parova ima (nije mereno), ali ne menja rast kad ih nema.</li>
          <li><b>Pamćenje niza salda u heš mapi.</b> Uklanja ponovljeni rad u prvom rešenju, ali je ključ ceo niz, a tabela po skupu to rešava jednim brojem (nije mereno).</li></ul>`],
      ],
    },
  });
})();
