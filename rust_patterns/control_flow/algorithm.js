// ControlFlow for early exit: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 7, DEEP = 3;
  const answer = (name) => (name == null ? "staje" : `prelazi kod: ${name}`);
  /** Preci foldera `i`, od korena do njega samog. */
  const path = (list, i) => { const out = [i]; for (let k = i - 1; k >= 0; k--) if (list[k].depth < list[out[0]].depth) out.unshift(k); return out; };
  /** Prvo mesto iza celog podstabla foldera `i`. */
  const after = (list, i) => { let k = i + 1; while (k < list.length && list[k].depth > list[i].depth) k++; return k; };
  /** Mesto na kom zbir prvi put pređe granicu, ili -1. */
  const crossing = ({ list, limit }) => { let sum = 0; return list.findIndex((f) => (sum += f.size) > limit); };

  // ---------- zajednički crtež ----------
  /** Levo folderi, redom obilaska, uvučeni po dubini. */
  const tree = (f, { list }) => [label("lt", 16, 22, "folderi, redom obilaska"), ...list.map((d, i) => mark.cell(`d${i}`, 16 + d.depth * 24, 32 + i * 38, 162, 32, `${d.name} ${d.size}`, {
    size: 14, state: i === f.hit ? "compare" : i === f.at ? "active" : f.wrong?.includes(i) ? "compare" : f.seen?.includes(i) ? "seen" : f.end ? "ghost" : "idle",
  }))];
  /** U sredini pozivi koji još traju, spoljni gore. `up` je nivo do kog se odgovor popeo. */
  const calls = (f, { list }, fn) => {
    const m = [label("lc", 278, 22, "pozivi koji traju")];
    (f.stack ?? []).forEach((i, k) => {
      const last = k === f.stack.length - 1;
      m.push(...box(`s${k}`, { x: 278, y: 32 + k * 64, w: 214, h: 48 }, `${fn}(${list[i].name})`, { lines: [f.notes?.[k] ?? (last ? "sabira svoju veličinu" : "čeka folder ispod")], size: 14, state: last ? (f.tone ?? "active") : "idle" }));
    });
    if (!f.stack?.length) m.push(mark.text("s_none", 278, 56, "nijedan", { size: 14 }));
    return m;
  };
  const side = (f, { limit, list }, title, value, state) => [
    label("lz", 520, 22, `granica: ${limit}`), mark.cell("z", 520, 32, 224, 40, `zbir: ${f.total ?? 0}`, { size: 16, state: (f.total ?? 0) > limit ? "compare" : "idle" }),
    label("lr", 520, 104, title), mark.cell("r", 520, 114, 224, 44, value, { size: 15, state }),
    label("ln", 520, 200, "obiđeno foldera"), mark.text("n", 520, 224, `${f.seen?.length ?? 0} od ${list.length}`, { size: 16, cls: "strong" }),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kod kog foldera se pređe granica", height: 310,
    lead: "Pre kopiranja na disk se sabiraju veličine foldera, redom kojim će ići. Traži se prvi folder kod kog zbir pređe slobodno mesto. Čim se nađe, ostale ne treba ni otvarati.",
    article: [
      ["Šta se tačno traži", `
        <p>Folder ima ime, veličinu svojih fajlova i foldere u sebi. Obilazi se on, pa redom oni ispod njega, svaki sa svojim podfolderima. Odgovor je ime prvog foldera kod kog zbir postane <b>veći</b> od granice, ili „staje“ ako takvog nema.</p>
        <p>U pravom programu veličina ne stoji u strukturi, nego se čita sa diska, i to je skupo. Zato je važno i da se posle odgovora ne ide dalje.</p>`],
      ["Šta je teško", `
        <p>U jednoj petlji bi ovo bio <code>break</code>. Ali stablo se obilazi rekurzivno: u trenutku kad se granica pređe, istovremeno traje po jedna petlja na svakom nivou. <code>return</code> izlazi samo iz poslednje. Svaka iznad mora nekako da sazna da treba da stane i ona.</p>`],
      ["Zašto ovo nije greška", `
        <p>Prelazak granice je odgovor na postavljeno pitanje. Ništa nije pošlo naopako. Prava greška bi bila folder kome nema pristupa, i nju neko treba drugačije da obradi.</p>`],
    ],
    frames(input) {
      const { list, limit } = input, hit = crossing(input), f = [{ seen: [], total: 0, say: `Foldera: ${code(list.length)}, granica ${code(limit)}. Uvučeni su oni koji stoje u folderu iznad.` }], seen = [];
      let total = 0;
      for (let i = 0; i < list.length && (hit < 0 || i <= hit); i++) {
        total += list[i].size; seen.push(i);
        f.push({ seen: [...seen], total, at: i, hit: i === hit ? i : undefined, stack: path(list, i), notes: i === hit ? path(list, i).map((_, k, a) => (k === a.length - 1 ? "ovde je pređena" : "petlja još traje")) : undefined, tone: i === hit ? "compare" : undefined, say: i === hit ? `${code(list[i].name)}: zbir je ${code(total)}, više od ${code(limit)}. To je odgovor.` : `${code(list[i].name)} dodaje ${code(list[i].size)}. Zbir je ${code(total)}${total === limit ? ", tačno na granici, i to još staje" : ""}.` });
      }
      const depth = hit < 0 ? 0 : list[hit].depth;
      f.push({ seen: [...seen], total, hit: hit < 0 ? undefined : hit, end: true, stack: hit < 0 ? [] : path(list, hit), notes: hit < 0 ? undefined : path(list, hit).map((_, k, a) => (k === a.length - 1 ? "zna odgovor" : "ne zna da treba stati")), tone: "found", ask: true, answer: answer(hit < 0 ? null : list[hit].name),
        say: hit < 0 ? `Sve staje, ukupno ${code(total)}. Ovde nije bilo šta da se prekine, ali funkcija to nije mogla da zna unapred.` : depth ? `Odgovor zna samo poslednji poziv. Poziva iznad njega: ${code(depth)}, i svaki je usred svoje petlje. Kako im javiti da stanu?` : `Granica je pređena već u korenu, pa iznad nema nijedne petlje. Dublje u stablu nije tako.` });
      return f;
    },
    draw: (f, input) => [...tree(f, input), ...calls(f, input, "obiđi"), ...side(f, input, "traženi folder", f.hit != null ? input.list[f.hit].name : f.ask ? "nema ga" : "još se ne zna", f.hit != null || f.ask ? "found" : "idle")],
  };

  // ---------- 1. zastavica ----------
  const withFlag = {
    id: "zastavica", tab: "1. Zastavica", name: "polje over u zajedničkom stanju", file: "with_flag", title: "Zapisano je da treba stati, ali niko ne čita", height: 310,
    lead: "Zbir i odgovor stoje u jednoj strukturi, koju svi pozivi dele. Kad se granica pređe, ime se upiše i pozove se <code>return</code>.",
    pro: "Potpis obilaska ostaje jednostavan, bez povratne vrednosti", con: "return prekida jedan nivo; petlje iznad nastave i pregaze tačan odgovor",
    article: [
      ["Šta pukne", `
        <p><code>return</code> izlazi iz poziva za folder koji je prešao granicu. Vraća se u petlju foldera iznad, a ona uzima sledeći. Zbir je i dalje iznad granice, pa se <code>over</code> upiše ponovo, sada sa pogrešnim imenom. Na kraju u njemu stoji <b>poslednji</b> obiđen folder umesto prvog koji ne staje.</p>`],
      ["Zašto se teško primeti", `
        <p>Da li je granica pređena, ova verzija uvek pogodi. Pogrešno je samo gde. A kad se pređe baš kod poslednjeg foldera, i ime je tačno. Test <code>many_trees</code> na dve hiljade slučajnih stabala potvrđuje oba: <code>is_some()</code> se uvek slaže, a ime u više od tri stotine slučajeva ne.</p>`],
      ["Popravka jednim redom", `
        <p>U petlju, posle svakog poziva, treba dodati <code>if state.over.is_some() { return; }</code>. Tada je rešenje tačno. Ali tu proveru mora da ima <b>svako</b> mesto koje poziva <code>walk</code>, a <code>walk</code> ne vraća ništa što bi na nju podsetilo. Ko sutra doda drugu petlju, na primer za prečice, dobija istu grešku iznova.</p>`],
      ["Vraćen bool je korak bliže", `
        <p>Funkcija može da vrati <code>bool</code>: da li treba stati. Onda se bar vidi da nešto stiže nazad. Ali ne piše da li <code>true</code> znači „stani“ ili „nastavi“, i <code>bool</code> sme da se odbaci bez upozorenja. Dokumentacija za <code>ControlFlow</code> navodi baš tu nedoumicu kao razlog što postoji.</p>`],
    ],
    frames(input) {
      const { list, limit } = input, f = [{ seen: [], total: 0, stack: [], hl: ["let mut state = Walk {"], say: `Jedno stanje za ceo obilazak: zbir, granica i mesto za odgovor, ${code("over")}. Svaki poziv ga dobija na izmenu.` }];
      const seen = [], wrong = [], first = crossing(input);
      let total = 0, over = null;
      for (let i = 0; i < list.length;) {
        const stack = path(list, i), parent = stack.at(-2);
        total += list[i].size; seen.push(i);
        const hit = total > limit, was = over;
        if (hit) { over = list[i].name; if (i !== first) wrong.push(i); }
        f.push({ seen: [...seen], total, at: i, hit: first >= 0 && i > first ? first : i === first ? i : undefined, wrong: [...wrong], stack, over, bad: i !== first && hit, tone: hit ? "compare" : "active", notes: hit ? stack.map((_, k) => (k === stack.length - 1 ? "upisao over, pa return" : "petlja se nastavlja")) : undefined,
          hl: hit ? ["if state.total > state.limit {", "state.over = Some(&folder.name);"] : ["state.total += folder.size;"],
          say: !hit ? `${code(list[i].name)}: zbir je ${code(total)}, i još staje.` : i === first ? `${code(list[i].name)}: zbir ${code(total)} prelazi granicu. Upisuje se ${code(over)}, i to je tačan odgovor. ${code("return")} izlazi iz ovog poziva${stack.length > 1 ? ", i samo iz njega" : ", a drugih nema"}.` : `Petlja u ${code(list[parent].name)} nije saznala ništa, pa zove i ${code(list[i].name)}. Zbir je i dalje iznad granice, i ${code(was)} je pregaženo.` });
        i = hit ? after(list, i) : i + 1;
      }
      const right = first < 0 ? null : list[first].name, extra = wrong.length;
      f.push({ seen: [...seen], total, wrong, hit: first < 0 ? undefined : first, stack: [], end: true, over, bad: over !== right, answer: answer(over), hl: ["walk(root, &mut state);"], say: first < 0 ? `Granica nije pređena, pa ${code("over")} ostaje ${code("None")}. Kad nema prekida, zastavica radi.` : extra ? `Vraća se ${code(over)}${over === right ? "" : `, a treba ${code(right)}`}. Foldera otvorenih posle odgovora: ${code(extra)}.` : `Vraća se ${code(over)}. Tačno, ali samo zato što iza njega nije bilo nijednog foldera u nekoj petlji iznad.` });
      return f;
    },
    draw: (f, input) => [...tree(f, input), ...calls(f, input, "walk"), ...side(f, input, "state.over", f.over ?? "None", f.bad ? "compare" : f.over ? "found" : "idle")],
  };

  /** Zajednički tok za Err i Break: silazak do prelaska, pa penjanje nivo po nivo. */
  const climb = (input, o) => {
    const { list, limit } = input, hit = crossing(input), f = [{ seen: [], total: 0, stack: [], hl: o.startHl, say: o.start }], seen = [];
    let total = 0, value, told = false;
    for (let i = 0; i < list.length && (hit < 0 || i <= hit); i++) {
      const stack = path(list, i), leaf = after(list, i) === i + 1;
      total += list[i].size; seen.push(i);
      if (i === hit) f.push({ seen: [...seen], total, at: i, hit: i, stack, tone: "compare", value: o.stop(list[i].name), notes: stack.map((_, k) => (k === stack.length - 1 ? `vraća ${o.stop(list[i].name)}` : "čeka folder ispod")), hl: o.stopHl, say: o.sayStop(list[i].name, total) });
      else {
        // Vraća se tek folder bez podfoldera; ostali prvo obilaze svoje.
        if (leaf) value = o.go(total);
        f.push({ seen: [...seen], total, at: i, stack, value, hl: o.goHl, say: `${code(list[i].name)} dodaje ${code(list[i].size)}, i zbir je ${code(total)}. ${!leaf ? (i ? "Još se ne vraća, jer i on ima foldere u sebi." : "Sada na red dolaze folderi u njemu.") : told ? "I to staje." : `Nema šta da obiđe ispod sebe, pa vraća ${code(value)}, i sabiranje se nastavlja.`}` });
        if (leaf) told = true;
      }
    }
    if (hit < 0) { f.push({ seen: [...seen], total, stack: [], end: true, value: o.go(total), good: true, answer: answer(null), hl: o.endHl, say: o.none(total) }); return f; }
    const stack = path(list, hit), name = list[hit].name;
    for (let k = stack.length - 2; k >= 0; k--) {
      const skipped = list.slice(hit + 1).filter((_, j) => path(list, hit + 1 + j).at(-2) === stack[k]);
      f.push({ seen: [...seen], total, hit, stack: stack.slice(0, k + 1), tone: "compare", value: o.stop(name), notes: stack.slice(0, k + 1).map((_, j) => (j === k ? "prekida petlju i prosleđuje" : "čeka folder ispod")), hl: o.upHl, say: `${o.up(list[stack[k]].name, k === stack.length - 2)}${skipped.length ? ` Ne otvara se: ${skipped.map((d) => code(d.name)).join(", ")}.` : ""}` });
    }
    f.push({ seen: [...seen], total, hit, stack: [], end: true, value: o.last(name), good: o.good, answer: answer(name), hl: o.endHl, say: o.done(name, list.length - seen.length) });
    return f;
  };

  // ---------- 2. Err ----------
  const withError = {
    id: "greska", tab: "2. Err", name: "Err kao prekid", file: "with_error", title: "Radi, ali odgovor putuje kao greška", height: 310,
    lead: "Upitnik ume baš ono što treba: prekine petlju na svakom nivou i ponese vrednost. Da bi se upotrebio, nađen folder se vraća kao <code>Err</code>.",
    pro: "Tačno i kratko; upitnik prekida sve petlje, a prevodilac upozori ako se Result odbaci", con: "Uspeh piše kao greška, pa se meša sa pravim greškama čim ih bude",
    article: [
      ["Zašto radi", `
        <p><code>add(child, total, limit)?</code> znači: ako je <code>Err</code>, vrati ga odmah. Pošto to piše u petlji svakog poziva, prvi <code>Err</code> prođe kroz sve nivoe. Zaboravljena provera nije moguća: bez upitnika <code>total</code> ne bi bio broj, pa se kod ne bi preveo.</p>`],
      ["Šta smeta", `
        <p>Pogledaj poslednju granu u <code>first_over</code>: <code>Err</code> postaje <code>Some</code>, a <code>Ok</code> postaje <code>None</code>. Ko to čita, mora da zastane. Tip <code>Over</code> nije greška, nema poruku i niko ga nikad neće ispisati, ali stoji na mestu gde svaki Rust programer očekuje grešku.</p>`],
      ["Šta se desi kad stigne prava greška", `
        <p>Čitanje sa diska može da ne uspe. Tada <code>Err</code> treba da nosi dve različite stvari, pa nastaje <code>enum Stop { Over(..), Io(..) }</code>. Svako ko zove mora da ih razdvoji. Ko to zaboravi i napiše samo <code>?</code>, prosleđuje „nađeno je“ kao kvar programa. Figura „Rešenje“ u tabu „Dublje“ pokazuje oba puta.</p>`],
      ["Gde se ovo sreće", `
        <p>Sve do izdanja 1.55 <code>ControlFlow</code> nije bio dostupan u stabilnom Rustu, pa je u starijem kodu ovo uobičajeno. Posebno kod biblioteka koje obilaze nešto umesto tebe i prekid nude samo preko <code>Err</code>. Tu nema izbora, a posle poziva se <code>Err</code> odmah pretvori u ono što jeste.</p>`],
    ],
    frames: (input) => climb(input, {
      startHl: ["struct Over<'a>(&'a str);"], start: `Tip ${code("Over")} nosi ime foldera. Vraća se kao ${code("Err")}, jer u funkciji koja vraća ${code("Result")} upitnik prekida samo na njemu.`,
      go: (t) => `Ok(${t})`, stop: (n) => `Err(${n})`, last: (n) => `Err(${n})`, good: false,
      goHl: ["let mut total = before + folder.size;"], stopHl: ["return Err(Over(&folder.name));"], upHl: ["total = add(child, total, limit)?;"], endHl: ["match add(root, 0, limit) {"],
      sayStop: (n, t) => `${code(n)}: zbir ${code(t)} prelazi granicu. Nađeno je ono što se tražilo, a vraća se ${code("Err")}.`,
      up: (n, first) => (first ? `Upitnik u ${code(n)} vidi ${code("Err")} i odmah ga vraća dalje, usred petlje.` : `Isto i u ${code(n)}.`),
      none: (t) => `Sve staje, ukupno ${code(t)}. Ovde je ${code("Ok")} odgovor „nije nađeno“, pa ga ${code("first_over")} pretvara u ${code("None")}.`,
      done: (n, left) => `Odgovor je tačan: ${code(n)}. Neotvorenih foldera: ${code(left)}. Ali stigao je kao ${code("Err")}, pa ${code("first_over")} mora da ga prevede: greška u ${code("Some")}, uspeh u ${code("None")}.`,
    }),
    draw: (f, input) => [...tree(f, input), ...calls(f, input, "add"), ...side(f, input, "vraćena vrednost", f.value ?? "još ništa", f.value?.startsWith("Err") ? "compare" : f.good ? "found" : f.value ? "seen" : "idle")],
  };

  // ---------- 3. ControlFlow ----------
  const controlled = {
    id: "controlflow", tab: "3. ControlFlow", name: "ControlFlow i try_fold", file: "controlled", title: "Isti prekid, pod pravim imenom", height: 310, best: true,
    lead: "<code>ControlFlow</code> ima dve varijante: <code>Break</code> nosi odgovor i prekida, a <code>Continue</code> nosi ono sa čim se nastavlja. Upitnik i <code>try_fold</code> rade i sa njim.",
    pro: "Iz potpisa se vidi da se obilazak može prekinuti, i šta tada stiže", con: "Manje poznat tip; upitnik ga ne meša sa Result, pa uz prave greške treba ručni match",
    article: [
      ["Ideja", `
        <p><code>ControlFlow&lt;B, C&gt;</code> je isti oblik kao <code>Result&lt;C, B&gt;</code>: dve varijante, jedna nastavlja, druga prekida. Razlika je samo u značenju, i ono je jedino što se promenilo prema prethodnom rešenju. <code>Break(&amp;folder.name)</code> kaže: gotovo je, evo odgovora.</p>`],
      ["Šta radi try_fold", `
        <p>Isto što i <code>fold</code>: nosi zbir kroz sve elemente. Ali zatvorenje vraća <code>ControlFlow</code>. Za <code>Continue(sum)</code> se ide na sledeće dete sa tim zbirom. Prvi <code>Break</code> prekida, i <code>try_fold</code> vrati baš njega. Kad dece nema, vrati <code>Continue</code> sa početnim zbirom (test <code>try_fold_stops</code>).</p>
        <p>Kad se ništa ne nosi, dovoljan je <code>try_for_each</code>, sa <code>ControlFlow::Continue(())</code>. Obe metode primaju i <code>Result</code> i <code>Option</code>, pa se način prekida bira po značenju.</p>`],
      ["Obična petlja može isto", `
        <p>Umesto <code>try_fold</code> sme i <code>for</code>, sa <code>total = add(child, total, limit)?;</code> i <code>ControlFlow::Continue(total)</code> na kraju. Upitnik nad <code>ControlFlow</code> radi u svakoj funkciji koja i sama vraća <code>ControlFlow</code> sa istim tipom u <code>Break</code>.</p>`],
      ["Prevodilac pazi na odbačen", `
        <p>Red <code>add(child, total, limit);</code>, bez ičega, daje upozorenje <code>unused `+"`ControlFlow`"+` that must be used</code>. Zastavica iz prvog rešenja takvu pomoć nema.</p>`],
      ["Na kraju: Option", `
        <p>Pozivaoca zanima samo ime, pa <code>break_value()</code> pretvara <code>Break(x)</code> u <code>Some(x)</code>, a <code>Continue</code> u <code>None</code>. Tu su i <code>is_break()</code>, <code>is_continue()</code> i <code>continue_value()</code>. Tako <code>ControlFlow</code> ostaje unutrašnja stvar obilaska.</p>`],
      ["Zamke", `
        <ul><li><b>Upitnik ne prelazi iz jednog tipa u drugi.</b> <code>ControlFlow</code> u funkciji koja vraća <code>Result</code> daje E0277 (primer je u <code>lib.rs</code>).</li>
        <li><b>Redosled parametara je obrnut nego kod <code>Result</code>:</b> prvo ono što prekida, pa ono što nastavlja. <code>ControlFlow&lt;B&gt;</code> je isto što i <code>ControlFlow&lt;B, ()&gt;</code>.</li>
        <li><b>U zatvorenju za <code>try_for_each</code> <code>return</code> ne izlazi iz funkcije</b>, nego samo završava taj element. Prekida tek vrednost <code>Break</code>.</li></ul>`],
      ["Složenost", `
        <p>Obilazi se samo do prelaska granice, pa je posao srazmeran broju otvorenih foldera, a u najgorem slučaju to su svi. Dubina rekurzije je dubina stabla.</p>`],
    ],
    frames: (input) => climb(input, {
      startHl: ["fn add(folder: &Folder, before: u32, limit: u32) -> ControlFlow<&str, u32> {"], start: `U potpisu piše sve: ili ${code("Break")} sa imenom foldera, ili ${code("Continue")} sa zbirom do sada.`,
      go: (t) => `Continue(${t})`, stop: (n) => `Break(${n})`, last: (n) => `Some(${n})`, good: true,
      goHl: ["let total = before + folder.size;"], stopHl: ["return ControlFlow::Break(&folder.name);"], upHl: ["children.try_fold(total, |sum, child| add(child, sum, limit))"], endHl: ["add(root, 0, limit).break_value()"],
      sayStop: (n, t) => `${code(n)}: zbir ${code(t)} prelazi granicu. Vraća se ${code("Break")} sa imenom.`,
      up: (n, first) => (first ? `${code("try_fold")} u ${code(n)} dobija ${code("Break")} i staje. Isti ${code("Break")} je i njegov rezultat.` : `Isto i u ${code(n)}.`),
      none: (t) => `${code("Continue")} sa zbirom ${code(t)}: niko nije prekinuo. ${code("break_value()")} od toga pravi ${code("None")}.`,
      done: (n, left) => `${code("break_value()")} vraća ${code(`Some(${n})`)}. Neotvorenih foldera: ${code(left)}. Nijedan nivo nije morao ništa posebno da proveri.`,
    }),
    draw: (f, input) => [...tree(f, input), ...calls(f, input, "add"), ...side(f, input, "vraćena vrednost", f.value ?? "još ništa", f.good ? "found" : f.value?.startsWith("Break") ? "active" : f.value ? "seen" : "idle")],
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: ControlFlow i try_fold",
    verdict: () => `<p>Zastavica daje pogrešan odgovor čim iza traženog foldera ima još neki, jer prekid mora da proveri svaki nivo, a ništa na to ne podseća. Druga dva rešenja su tačna i rade isto. Između njih odlučuje <b>značenje</b>: nađen folder nije greška, pa ne treba ni da izgleda kao greška.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad obilazak može i da ne uspe. <code>Result</code> i <code>ControlFlow</code> upitnik ne meša, pa <code>Result&lt;ControlFlow&lt;B, C&gt;, E&gt;</code> traži ručni <code>match</code>. Ako prekid postoji samo zbog greške, ostani kod običnog <code>Result</code>.</li>
      <li><b>I gde još:</b> za niz bez grananja ne treba ništa od ovoga. <code>find</code>, <code>any</code>, <code>position</code> i <code>take_while</code> već staju na vreme, a <code>break</code> sa vrednošću iz <code>loop</code> je najkraći.</li>
      <li><b>Čitljivost:</b> ko tip vidi prvi put, mora da ga potraži. <code>Err</code> svi znaju, pa makar i na pogrešnom mestu.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti folderi, tri odgovora", `
        <table><thead><tr><th>granica</th><th>zastavica</th><th>Err</th><th>ControlFlow</th></tr></thead><tbody>
        <tr><td>60</td><td>muzika, obiđeno 5 od 6</td><td>slike, 4 od 6</td><td>slike, 4 od 6</td></tr>
        <tr><td>104</td><td>muzika, 6 od 6</td><td>muzika, 6 od 6</td><td>muzika, 6 od 6</td></tr>
        <tr><td>105</td><td>staje</td><td>staje</td><td>staje</td></tr></tbody></table>
        <p>Folderi su iz početnog primera, ukupno 105. Test koji proverava samo poslednja dva reda ne bi našao grešku u prvoj koloni.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zastavica</th><th>Err</th><th>ControlFlow</th></tr></thead><tbody>
        <tr><td>još jedna petlja u obilasku</td><td>još jedna provera, koju niko ne traži</td><td>upitnik; ako se zaboravi, javlja prevodilac</td><td>upitnik ili <code>try_fold</code>; odbačen daje upozorenje</td></tr>
        <tr><td>folder kome nema pristupa</td><td>još jedno polje u stanju</td><td><code>enum</code> koji meša nađeno i kvar</td><td><code>Result</code> oko <code>ControlFlow</code></td></tr>
        <tr><td>vrati i zbir kod prelaska</td><td>još jedno polje</td><td>još jedno polje u <code>Over</code></td><td><code>Break((ime, zbir))</code></td></tr>
        <tr><td>drugi razlog za prekid, na primer ime</td><td>nov obilazak ili <code>if</code> unutra</td><td>nova „greška“</td><td>obilazak prima zatvorenje, slika u „Dublje“</td></tr></tbody></table>`],
      ["U poznatom kodu", `
        <p>Dokumentacija standardne biblioteke kao primer navodi baš obilaske grafova i posetioce, u kojima korisnik bira da li se staje. Tako radi i sam prevodilac: posetioci nad tipovima u <code>rustc</code>-u implementiraju <code>TypeVisitor</code>, čiji je pridruženi tip <code>Result</code> ili <code>()</code>, kad se obilazi sve, ili <code>ControlFlow</code>, kad se može prekinuti.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Iterator nad folderima.</b> Obilazak se napiše kao <a href="../custom_iterator/index.html">sopstveni iterator</a> sa svojim stekom, pa pozivalac koristi običan <code>find</code>. Najviše slobode za pozivaoca, a najviše koda za onoga ko piše. Vredi kad obilazak koriste mnogi.</li>
        <li><b><code>break 'spolja</code>.</b> Oznaka petlje prekida i spoljnu petlju, ali samo u istoj funkciji. Kroz rekurziju ne može.</li>
        <li><b>Panika i <code>catch_unwind</code>.</b> Prekida sve nivoe, ali je za kvarove, i ne radi kad je program preveden sa <code>panic = "abort"</code>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const WALK = ["home 5", "docs 10", "cv 20", "slike 30", "leto 25", "muzika 15"];
  const DECIDE = [["traži ime cv", 2, "Break(20)"], ["zbir preko 60", 3, "Break(slike)"], ["samo prebroj", 6, "Continue(())"]];
  const visitors = {
    label: "Jedan obilazak, a odluku donosi zatvorenje", height: 280,
    frames: () => [
      { k: -1, say: "Funkcija <code>visit_all(&amp;root, &amp;mut |f| ...)</code> samo obilazi foldere. Da li se staje, kaže zatvorenje: vraća <code>ControlFlow</code>." },
      { k: 0, say: "Prvo zatvorenje traži folder po imenu. Za <code>cv</code> vraća <code>Break(20)</code>, njegovu veličinu. Obiđena su 3 foldera." },
      { k: 1, say: "Drugo sabira i staje preko granice. Isti obilazak, a sada <code>Break</code> nosi ime. Obiđena su 4 foldera." },
      { k: 2, say: "Treće samo broji, i uvek vraća <code>Continue(())</code>. Obiđeno je svih 6. Obilazak nije promenjen ni za jedno od njih (test <code>one_walk_many_decisions</code>)." },
    ],
    draw({ k }) {
      const m = [label("l0", 16, 22, "visit_all, redom")], stop = k < 0 ? 0 : k === 0 ? 3 : k === 1 ? 4 : 6;
      WALK.forEach((t, i) => m.push(mark.cell(`w${i}`, 16 + i * 123, 34, 114, 38, t, { size: 14, state: k < 0 ? "idle" : i === stop - 1 && k < 2 ? "active" : i < stop ? "seen" : "ghost" })));
      m.push(label("l1", 16, 112, "zatvorenje"), label("l2", 300, 112, "šta obilazak vrati"), label("l3", 560, 112, "obiđeno"));
      DECIDE.forEach(([t, , r], i) => {
        const y = 122 + i * 50, on = i <= k;
        m.push(mark.cell(`a${i}`, 16, y, 250, 38, t, { size: 14, state: i === k ? "active" : on ? "seen" : "idle" }), mark.cell(`b${i}`, 300, y, 230, 38, on ? r : "", { size: 14, state: on ? (i < 2 ? "found" : "seen") : "ghost" }), mark.cell(`c${i}`, 560, y, 170, 38, on ? `${[3, 4, 6][i]} od 6` : "", { size: 14, state: on ? "seen" : "ghost" }));
      });
      return m;
    },
  };
  const outcomes = {
    label: "Nađeno i kvar, u istoj varijanti ili u dve", height: 300,
    frames: () => [
      { k: 0, say: "Sada folder može i da se ne otvori. Obilazak ima tri ishoda: sve staje, granica je pređena, ili nema pristupa." },
      { k: 1, say: "Levo je sve što prekida <code>Err</code>. Pozivalac napiše <code>?</code>, i „granica je pređena kod slike“ ode istim putem kao kvar." },
      { k: 2, say: "Desno je <code>Result&lt;ControlFlow&lt;&amp;str, u32&gt;, String&gt;</code>. Upitnik propušta samo kvar, a <code>Break</code> ostaje kod pozivaoca kao odgovor." },
      { k: 3, say: "Cena je u petlji obilaska: posle upitnika ide i <code>match</code>, za <code>Continue</code> i za sve ostalo. Tri ishoda potvrđuje test <code>errors_stay_errors</code>." },
    ],
    draw({ k }) {
      const m = [];
      const col = (id, x, title, over, on) => {
        const S = { x, y: 34, w: 330, h: 40 }, A = { x, y: 128, w: 158, h: 56 }, B = { x: x + 172, y: 128, w: 158, h: 56 };
        m.push(label(`${id}t`, x, 22, title), mark.cell(`${id}s`, S.x, S.y, S.w, S.h, "petlja u obilasku", { size: 14, state: k === 3 && id === "r" ? "active" : "idle" }));
        m.push(...box(`${id}a`, A, over, { lines: ["granica pređena"], size: 14, state: on ? (id === "l" ? "compare" : "found") : "idle" }), ...box(`${id}b`, B, id === "l" ? "Err(Io)" : "Err(poruka)", { lines: ["nema pristupa"], size: 14, state: on ? "compare" : "idle" }));
        m.push(mark.link(`${id}w1`, x + 79, 77, x + 79, 125, { arrow: true, state: on ? "active" : "idle" }), mark.link(`${id}w2`, x + 251, 77, x + 251, 125, { arrow: true, state: on ? "active" : "idle" }));
        if (!on) return;
        if (id === "l") m.push(mark.cell("le", x, 232, 330, 44, "? prosleđuje oba kao grešku", { size: 14, state: "compare" }), mark.link("lw3", x + 79, 187, x + 79, 229, { arrow: true, state: "compare" }), mark.link("lw4", x + 251, 187, x + 251, 229, { arrow: true, state: "compare" }));
        else m.push(mark.cell("re1", x, 232, 158, 44, "odgovor", { size: 14, state: "found" }), mark.cell("re2", x + 172, 232, 158, 44, "? prosleđuje", { size: 14, state: "compare" }), mark.link("rw3", x + 79, 187, x + 79, 229, { arrow: true, state: "active" }), mark.link("rw4", x + 251, 187, x + 251, 229, { arrow: true, state: "compare" }));
      };
      col("l", 16, "Result<u32, Stop>", "Err(Over)", k >= 1);
      col("r", 408, "Result<ControlFlow<&str, u32>, String>", "Ok(Break)", k >= 2);
      return m;
    },
  };

  LC.start({
    title: "ControlFlow for early exit", group: "Iterators", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Break prekida obilazak stabla na svim nivoima i nosi odgovor. Zastavicu petlje iznad ne gledaju, a Err bi od odgovora napravio grešku.",
    input: {
      fields: [{ id: "folders", label: "folderi", size: 54 }, { id: "limit", label: "granica", size: 5 }],
      presets: [
        { label: "Pređe se u sredini", values: { folders: "home 5, -docs 10, --cv 20, -slike 30, --leto 25, -muzika 15", limit: "60" } },
        { label: "Sve staje", values: { folders: "home 5, -docs 10, --cv 20, -slike 30", limit: "65" } },
        { label: "Duboko u stablu", values: { folders: "a 1, -b 2, --c 3, ---d 9, ---e 1, --f 1, -g 1", limit: "10" } },
        { label: "Pređe se na kraju", values: { folders: "home 5, -docs 10, -slike 50", limit: "60" } },
        { label: "Već u korenu", values: { folders: "home 90, -docs 10", limit: "60" } },
      ],
      parse({ folders, limit }) {
        const cap = Number(limit);
        if (!/^\d{1,3}$/.test(String(limit).trim())) throw new Error("Granica je ceo broj od 0 do 999.");
        const list = folders.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^(-*)([a-z0-9]{1,8}) +(\d{1,3})$/.exec(t);
          if (!m) throw new Error(`„${t}“: treba crtice za dubinu, ime do 8 malih slova i veličina do 999, na primer --leto 25.`);
          return { depth: m[1].length, name: m[2], size: Number(m[3]) };
        });
        if (!list.length || list.length > MAX) throw new Error(`Za prikaz: od jednog do ${MAX} foldera.`);
        list.forEach((d, i) => {
          if (!i !== !d.depth) throw new Error(i ? `„${d.name}“: samo prvi folder je bez crtice.` : "Prvi folder je koren, bez crtice.");
          if (d.depth > DEEP) throw new Error(`Za prikaz: najviše ${DEEP} nivoa ispod korena.`);
          if (i && d.depth > list[i - 1].depth + 1) throw new Error(`„${d.name}“ preskače nivo.`);
        });
        return { list, limit: cap };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), list = [{ depth: 0, name: "f0", size: int(30) }];
        for (let i = 1, n = int(MAX); i <= n; i++) list.push({ depth: 1 + int(Math.min(DEEP, list[i - 1].depth + 1)), name: `f${i}`, size: int(30) });
        return { list, limit: int(110) };
      },
      // Zastavica: od prvog prelaska se preskače samo podstablo, a svaki sledeći folder prepiše ime.
      valid({ list, limit }, got, scene) {
        let sum = 0, skip = Infinity, name = null;
        for (const d of list) {
          if (d.depth > skip) continue;
          skip = Infinity;
          sum += d.size;
          if (sum <= limit) continue;
          name = d.name;
          if (scene.id !== "zastavica") break;
          skip = d.depth;
        }
        return got === (name === null ? "staje" : `prelazi kod: ${name}`);
      },
    },
    scenes: [task, withFlag, withError, controlled],
    compare,
    deep: {
      title: "ControlFlow for early exit, dublje",
      figures: { "Struktura": visitors, "Rešenje": outcomes },
      article: [
        ["Problem", `
          <p>Obilazak zna kako se ide, a neko drugi zna kada je dosta. Kad su to dve funkcije, ili ista funkcija na više nivoa, <code>break</code> ne dopire dovoljno daleko. Odluka „stani“ mora da postane <b>vrednost</b> koja se vraća.</p>`],
        ["Rešenje", `
          <p>Tip sa dva značenja: nastavi, ili stani i ponesi ovo. <code>Result</code> ima taj oblik, ali mu <code>Err</code> znači kvar. <code>ControlFlow</code> ima isti oblik, bez tog značenja.</p>
          <p>Razlika postane opipljiva kad se pojavi i pravi kvar. Na slici isti obilazak ima tri ishoda, i vidi se koji se dva pomešaju kad je sve što prekida <code>Err</code>.</p>`],
        ["Analogija", `
          <p>Potraga za izgubljenim ključem kroz zgradu, sprat po sprat. Kad ga neko nađe, javlja „nađen“ i svi se vraćaju. To nije isto što i uzbuna zbog požara, iako se i tada svi vraćaju. Ko za oba koristi istu sirenu, jednom će zvati vatrogasce zbog ključa.</p>`],
        ["Struktura", `
          <ul><li><b>Obilazak</b>: rekurzivna funkcija koja vraća <code>ControlFlow&lt;B&gt;</code>, i <code>B</code> ne poznaje.</li>
          <li><b>Odluka</b>: zatvorenje <code>FnMut(&amp;Folder) -&gt; ControlFlow&lt;B&gt;</code>.</li>
          <li><b>Prenos</b>: upitnik iza posete, i <code>try_for_each</code> nad decom.</li>
          <li><b>Pozivalac</b>: <code>break_value()</code> ili <code>match</code>.</li></ul>
          <p>Tako razdvojeno, obilazak se piše jednom. Na slici ga koriste tri zatvorenja, a svako u <code>Break</code> stavlja drugi tip.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Rekurzivan obilazak koji sme da stane pre kraja: stablo, graf, sintaksno stablo.</li>
          <li>Funkcija koja prima zatvorenje i zove ga više puta, a zatvorenje treba da može da kaže „dosta“.</li>
          <li>Sabiranje kroz iterator koje prestaje kad se pređe granica.</li></ul>
          <p>Ne primenjuje se za jednu petlju, gde je dovoljan <code>break</code>, ni kad je razlog prekida stvarno greška.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Zapitaj se da li bi pozivalac prekid nazvao kvarom. Ako bi, uzmi <code>Result</code>.</li>
          <li>Promeni povratni tip obilaska u <code>ControlFlow&lt;Odgovor, Stanje&gt;</code>.</li>
          <li>Iza svakog rekurzivnog poziva stavi <code>?</code>, ili petlju zameni sa <code>try_fold</code> ili <code>try_for_each</code>.</li>
          <li>Na granici modula vrati običan tip, sa <code>break_value()</code>.</li>
          <li>U test stavi stablo u kom posle traženog mesta ima još grana, i proveri i ime i broj poseta.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> prekid prolazi kroz sve nivoe bez ijedne provere koju neko može da zaboravi.</li>
          <li><b>Za:</b> odgovor putuje u povratnoj vrednosti, pa nema zajedničkog stanja koje sledeća poseta može da pregazi.</li>
          <li><b>Za:</b> odbačen <code>ControlFlow</code> daje upozorenje.</li>
          <li><b>Protiv:</b> <code>ControlFlow::Continue(())</code> na kraju svakog zatvorenja je dug zapis za „ništa posebno“.</li>
          <li><b>Protiv:</b> uz prave greške nastaje tip u tipu, i ručni <code>match</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: isti upitnik, kad je prekid zaista greška.</li>
          <li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: zašto <code>break</code> ne izlazi iz zatvorenja, i kako se odluka iznese napolje.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: metode koje same staju na vreme.</li>
          <li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: ista misao za argumente, reč umesto <code>true</code>.</li>
          <li><a href="../../patterns/visitor/index.html"><b>Visitor</b></a>: obilazak i posao kao dve uloge.</li>
          <li><a href="../cancellation/index.html"><b>Cooperative cancellation</b></a>: kad „stani“ stiže spolja, iz druge niti.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/ops/enum.ControlFlow.html" target="_blank" rel="noopener">std::ops::ControlFlow</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.try_fold" target="_blank" rel="noopener">Iterator::try_fold</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.try_for_each" target="_blank" rel="noopener">Iterator::try_for_each</a> i <a href="https://doc.rust-lang.org/nightly/nightly-rustc/rustc_middle/ty/trait.TypeVisitor.html" target="_blank" rel="noopener">TypeVisitor u rustc-u</a>.</p>`],
      ],
    },
  });
})();
