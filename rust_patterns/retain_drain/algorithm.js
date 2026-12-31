// Retain and drain instead of removing in a loop: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 320, Y = 70, STEP = 122, slotX = (i) => 16 + i * STEP;

  // Obaveštenje je { name, off }: ime i da li je otkazano. Red je niz mesta, a null je prazno mesto.
  const names = (list) => list.map((j) => j.name).join(", ") || "niko";
  const answerOf = (batch, rest) => `šalje se: ${names(batch)}; čeka: ${names(rest)}`;
  const live = (jobs) => jobs.filter((j) => !j.off);
  const right = ({ jobs, size }) => { const l = live(jobs); return [l.slice(0, size), l.slice(size)]; };

  // Broj premeštanja po pravilu iz dokumentacije: remove pomera sve iza mesta, swap_remove samo
  // poslednjeg, a retain svakog preostalog iza prvog izbačenog. Isti račun je u testu moves_by_rule.
  const CLEAN = {
    petlja: (jobs) => { const q = [...jobs]; let i = 0, moves = 0; while (i < q.length) { if (q[i].off) { q.splice(i, 1); moves += q.length - i; } i++; } return { q, moves }; },
    ispravna: (jobs) => { const q = [...jobs]; let i = 0, moves = 0; while (i < q.length) { if (q[i].off) { q.splice(i, 1); moves += q.length - i; } else i++; } return { q, moves }; },
    retain: (jobs) => { const first = jobs.findIndex((j) => j.off), q = live(jobs); return { q, moves: first < 0 ? 0 : q.length - first }; },
    zamena: (jobs) => { const q = [...jobs]; let i = 0, moves = 0; while (i < q.length) { if (q[i].off) { const last = q.pop(); if (i < q.length) { q[i] = last; moves++; } } else i++; } return { q, moves }; },
  };
  const everySecond = Array.from({ length: 1000 }, (_, i) => ({ name: String(i), off: i % 2 === 1 }));
  const onThousand = (way) => CLEAN[way](everySecond).moves.toLocaleString("sr-Latn");

  /** Gore red sa mestima, dole levo ko se šalje i desno ko je izbačen. Isti ključ, pa se vidi kako putuju. */
  const board = (f, { jobs }) => {
    const m = [label("l1", 16, 20, "queue"), label("l2", 16, 196, "šalje se"), label("l3", 370, 196, "izbačeni")];
    jobs.forEach((_, i) => m.push(mark.cell(`s${i}`, slotX(i), Y, 110, 40, "", { state: "ghost" })));
    if (!jobs.length) m.push(mark.text("none", 16, 94, "prazan red", { size: 14 }));
    f.q.forEach((j, i) => j && m.push(mark.cell(`j${j.name}`, slotX(i), Y, 110, 40, j.name, { size: 16, sub: f.was ? (f.was[j.name] === i ? "ostalo" : `bilo na ${f.was[j.name]}`) : j.off ? "otkazano" : "", state: f.mark?.[j.name] ?? "idle" })));
    if (f.i != null) m.push(mark.pointer("i", slotX(f.i) + 55, Y - 4, f.iName ?? "i", { down: true, state: "active" }));
    if (f.w != null) m.push(mark.pointer("w", slotX(f.w) + 55, 134, "upis", { state: "found" }));
    (f.batch ?? []).forEach((j, k) => m.push(mark.cell(`j${j.name}`, 16 + k * 80, 206, 74, 32, j.name, { size: 14, sub: j.off ? "otkazano" : "", state: f.end ? (f.bad?.includes(j.name) ? "compare" : "found") : "active" })));
    if (f.end && !f.batch?.length) m.push(mark.text("nobody", 16, 226, "niko", { size: 14 }));
    (f.gone ?? []).forEach((j, k) => m.push(mark.cell(`j${j.name}`, 370 + k * 63, 206, 58, 32, j.name, { size: 13, state: "dim" })));
    if (f.moves != null) m.push(mark.text("mv", 16, 296, `premeštanja: ${f.moves}`, { size: 15 }));
    if (f.want) m.push(mark.text("want", 370, 296, `treba: ${f.want}`, { size: 15, cls: "strong" }));
    if (f.bars) f.bars.forEach(([t, n], k) => m.push(mark.text(`bt${k}`, 370, 270 + k * 28, `${t}: ${n}`, { size: 14, cls: k ? "strong" : "" })));
    return m;
  };
  const start = ({ jobs }) => [...jobs];
  const pad = (q, n) => [...q, ...Array(n - q.length).fill(null)];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Brisanje menja mesta onima koji ostaju", height: H,
    lead: "Obaveštenja čekaju u redu. U svakom krugu treba izbaciti otkazana, pa prvih nekoliko preostalih poslati. Ko je duže čekao, ide pre.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je red obaveštenja i broj koliko ih staje u jedno slanje. Zvezdica uz ime znači da je obaveštenje <b>otkazano</b> dok je čekalo. Posle jednog kruga važi tri stvari: nijedno otkazano nije poslato, nijedno otkazano nije ostalo u redu, a redosled ostalih je isti kao pre.</p>
        <p>Ako je preostalih manje nego što staje, šalju se svi.</p>`],
      ["Zašto to nije sitnica", `
        <p>U nizu mesto nije svojstvo elementa. Kad jedan ode, svi iza njega dobiju nov broj mesta. Ko kroz niz prolazi po mestima i usput briše, broji po numeraciji koja više ne važi.</p>
        <p>Drugi problem je što pomeranje nije besplatno. Ako se briše jedan po jedan, isti element se pomera iznova za svakog izbačenog ispred sebe, a dovoljno je da se pomeri jednom, pravo na konačno mesto.</p>`],
      ["Gde se ovo sreće", `
        <p>Istekle prijave, zatvorene veze, završeni poslovi, mrtvi neprijatelji u igri: svaki program koji drži spisak nečeg živog ima i korak čišćenja.</p>`],
    ],
    frames(input) {
      const { jobs, size } = input, n = jobs.length, [batch, rest] = right(input), off = jobs.filter((j) => j.off), f = [];
      f.push({ q: start(input), say: `U redu čeka obaveštenja: ${code(n)}. Prvo levo čeka najduže. U jedno slanje staje najviše ${code(size)}.` });
      f.push({ q: start(input), mark: Object.fromEntries(jobs.map((j) => [j.name, j.off ? "compare" : "seen"])), say: off.length ? `Otkazana su: ${code(names(off))}. Ona ne smeju ni da se pošalju ni da ostanu u redu.` : `Otkazanih ovaj put nema, ali kod to ne zna unapred.` });
      f.push({ q: pad(rest, n), batch, gone: off, end: true, say: `Traženi ishod: ${batch.length ? `šalje se ${code(names(batch))}` : "ne šalje se ništa"}, a u redu ${rest.length ? `ostaje ${code(names(rest))}, istim redosledom kao pre` : "ne ostaje ništa"}.` });
      if (off.length) {
        const at = jobs.findIndex((j) => j.off), q = jobs.filter((_, i) => i !== at), was = Object.fromEntries(jobs.map((j, i) => [j.name, i])), next = q[at];
        f.push({ q: pad(q, n), gone: [jobs[at]], was, i: at, iName: String(at), mark: Object.fromEntries(q.map((j, i) => [j.name, i >= at ? "compare" : "seen"])), moves: q.length - at, say: next
          ? `Vratimo se na početak i izbacimo samo obaveštenje ${code(jobs[at].name)}, sa mesta ${code(at)}. Svi iza su dobili <b>nov broj mesta</b>, a na mestu ${code(at)} sada stoji ${code(next.name)}.`
          : `Vratimo se na početak i izbacimo samo obaveštenje ${code(jobs[at].name)}. Stajalo je na kraju, pa ovaj put niko ne menja mesto.` });
      }
      const one = CLEAN.ispravna(jobs).moves, least = CLEAN.retain(jobs).moves;
      f.push({ q: pad(live(jobs), n), gone: off, was: Object.fromEntries(jobs.map((j, i) => [j.name, i])), bars: [["jedan po jedan", one], ["svaki najviše jednom", least]], answer: answerOf(batch, rest), say: `${off.length ? `Kad se izbacuje jedan po jedan, premeštanja je ukupno ${code(one)}. Kad bi svako išao pravo na konačno mesto, bilo bi ih ${code(least)}.` : "Bez otkazanih se niko i ne pomera, pa ovakav red ne otkriva nijednu grešku."} Traži se način koji ne broji mesta ručno i ne pomera iste dvaput.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. remove u petlji ----------
  const loop = {
    id: "petlja", tab: "1. remove u petlji", name: "remove u petlji", file: "by_index", title: "Posle brisanja se preskoči sused", height: H,
    time: "O(n²)", space: "O(n)",
    lead: "Prođi kroz red po indeksu i otkazane izbaci sa <code>remove(i)</code>. Kod se prevodi, prolazi test sa jednim otkazanim, i pošalje obaveštenje koje nije smeo.",
    pro: "Svaki korak je vidljiv, i lako se dopuni", con: "Preskoči element iza izbačenog; svako brisanje pomera ceo ostatak",
    article: [
      ["Gde je greška", `
        <p>Indeks <code>i</code> znači „sve pre ovog mesta je pregledano“. Posle <code>remove(i)</code> na mesto <code>i</code> dolazi element koji <b>nije</b> pregledan. Bezuslovno <code>i += 1</code> ga preskoči.</p>
        <p>Zato greška zavisi od rasporeda: vidi se samo kad su dva otkazana jedno do drugog. Test <code>all_patterns</code> prolazi sve rasporede do deset elemenata i potvrđuje da je tačno to uslov. Test sa jednim otkazanim nikad je ne bi pokazao.</p>`],
      ["Najmanja popravka", `
        <p>Pomeraj <code>i</code> samo kad element ostaje:</p>
        <pre><code>if queue[i].cancelled {
    queue.remove(i);
} else {
    i += 1;
}</code></pre>
        <p>Tačan je i prolaz unazad, <code>for i in (0..queue.len()).rev()</code>: tada se pomeraju samo već pregledani. Oba oblika i dalje pomeraju ceo ostatak za svako izbacivanje.</p>`],
      ["Zašto ne for i in 0..queue.len()", `
        <p>Raspon se izračuna jednom, pre prvog brisanja. Posle toga je niz kraći od njega, pa petlja ode preko kraja i program padne: <code>index out of bounds: the len is 4 but the index is 4</code>. Korak po korak je u tabu „Dublje“.</p>`],
      ["Zašto ne for job in &amp;queue", `
        <p>To prevodilac odbije:</p>
        <pre><code>error[E0502]: cannot borrow \`queue\` as mutable because
              it is also borrowed as immutable
  for (i, name) in queue.iter().enumerate() {
                   ------------------------ immutable borrow
      queue.remove(i);
      ^^^^^^^^^^^^^^^ mutable borrow occurs here</code></pre>
        <p>U Javi se isto obično otkrije tek dok program radi, kao <code>ConcurrentModificationException</code>. Prelazak na indeks je ovde uklonio poruku, a ne problem: i indeks je vrsta pogleda na niz, samo ga prevodilac ne prati.</p>`],
      ["Drugi deo: uzimanje sa početka", `
        <p><code>remove(0)</code> u petlji je tačan, ali za svaki uzet element pomera sve ostale. Ko uzima samo sa početka i dodaje na kraj, bolje je da ima <code>VecDeque</code>.</p>`],
    ],
    frames(input) {
      const { jobs, size } = input, n = jobs.length, q = [...jobs], gone = [], batch = [], f = [], seen = {}, skipped = [];
      let i = 0, moves = 0;
      f.push({ q: pad(q, n), moves, hl: ["while i < queue.len() {"], say: `Petlja ide po mestima, od ${code(0)}, dok ima elemenata. Dužina se pita u svakom krugu, pa preko kraja ne može da ode.` });
      while (i < q.length) {
        const j = q[i];
        if (j.off) {
          q.splice(i, 1); gone.push(j); moves += q.length - i;
          const next = q[i];
          f.push({ q: pad(q, n), gone: [...gone], i, moves, mark: { ...seen, ...(next ? { [next.name]: "compare" } : {}) }, hl: ["queue.remove(i);"], say: next
            ? `Obaveštenje ${code(j.name)} je otkazano i izlazi. Pomerenih ulevo: ${code(q.length - i)}, pa na mestu ${code(i)} sada stoji ${code(next.name)}, još nepregledano.`
            : `Obaveštenje ${code(j.name)} je otkazano i izlazi. Iza nema nikoga, pa se niko ne pomera.` });
          if (next) {
            seen[next.name] = next.off ? "compare" : "seen";
            if (next.off) skipped.push(next);
            f.push({ q: pad(q, n), gone: [...gone], i: Math.min(i + 1, n - 1), moves, mark: { ...seen }, hl: ["i += 1;"], say: next.off
              ? `${code("i")} svejedno raste na ${code(i + 1)}. ${code(next.name)} ostaje iza pokazivača, i niko neće proveriti da je otkazano. <b>Ovo je greška.</b>`
              : `${code("i")} raste na ${code(i + 1)}. Obaveštenje ${code(next.name)} je preskočeno, ali nije otkazano, pa se greška ovaj put ne vidi.` });
          }
        } else {
          seen[j.name] = "seen";
          f.push({ q: pad(q, n), gone: [...gone], i, moves, mark: { ...seen, [j.name]: "active" }, hl: ["if queue[i].cancelled {"], say: `Na mestu ${code(i)} je ${code(j.name)}: nije otkazano i ostaje.` });
        }
        i++;
      }
      while (batch.length < size && q.length) {
        const j = q.shift(); batch.push(j); moves += q.length;
        f.push({ q: pad(q, n), gone, batch: [...batch], moves, hl: ["batch.push(queue.remove(0));"], say: `${batch.length === 1 ? "Uzimanje za slanje: prvi iz reda je" : "Sledeći sa početka je"} ${code(j.name)}.${j.off ? " Otkazano je, a <b>odlazi na slanje</b>." : ""} Ostali se opet pomeraju: ${code(q.length)}.` });
      }
      const [want] = right(input), all = [...batch, ...q].filter((j) => j.off), bad = batch.filter((j, k) => j !== want[k]).map((j) => j.name);
      f.push({ q: pad(q, n), gone, batch, moves, end: true, bad, mark: Object.fromEntries(q.map((j) => [j.name, j.off ? "compare" : "seen"])), want: all.length || bad.length ? names(want) : null, answer: answerOf(batch, q), hl: ["pub fn next_batch(queue: &mut Vec<Job>, size: usize) -> Vec<Job> {"], say: all.length
        ? `Otkazana koja su preživela čišćenje: ${code(names(all))}. ${bad.length ? `Poslato je ${code(names(batch))}, ${want.length ? `a trebalo je ${code(names(want))}` : "a nije trebalo ništa"}.` : "Nisu poslata u ovom krugu, ali čekaju sledeći."} Nema ni pada ni upozorenja.`
        : `Ishod je ispravan, uz premeštanja: ${code(moves)}. ${jobs.some((j) => j.off) ? "Sreća je u rasporedu: nije bilo dva otkazana jedno do drugog." : "Nije bilo šta da se izbacuje, pa greška nije ni mogla da se pokaže."}` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. retain i drain ----------
  const best = {
    id: "retain", tab: "2. retain i drain", name: "retain i drain", file: "by_retain", title: "Reci ko ostaje i koliko se uzima", height: H, best: true,
    time: "O(n)", space: "O(n)",
    lead: "<code>retain</code> prolazi jednom, svakoga pita da li ostaje, i preostale odmah slaže na konačna mesta. <code>drain(..k)</code> izvadi ceo početak odjednom. Indeksa u našem kodu nema.",
    pro: "Nema indeksa koji može da zastari; redosled ostaje, a ostatak se pomera jednom", con: "Izbačeni se gube; uvek prolazi ceo red, i kad treba izbaciti samo jedan poznat",
    article: [
      ["Ideja", `
        <p>Dva mesta u istom nizu: <b>čita</b> ide kroz sve elemente, a <b>upis</b> pokazuje gde ide sledeći koji ostaje. Ko ostaje, prelazi na mesto upisa i oba se pomere; ko ispada, pomera se samo čitanje.</p>
        <p>To je ista zamisao kao u zadatku <a href="../../problems/leetcode_0027_remove_element/index.html#citanje_i_pisanje">Remove Element</a>, samo što je ovde već napisana u standardnoj biblioteci.</p>`],
      ["Zašto ne može da preskoči", `
        <p>Čitanje se pomeri tačno za jedan u svakom koraku i nikad ne zavisi od toga ko je izbačen. Dokumentacija to i obećava: svaki element se poseti <b>tačno jednom, prvobitnim redosledom</b>, a redosled preostalih se čuva. Pošto upis nikad ne pretekne čitanje, nijedan nepregledan se ne prepiše.</p>`],
      ["drain vadi raspon", `
        <p><code>queue.drain(..size)</code> daje elemente u vlasništvo, jedan po jedan, a ostatak zatvori rupu jednom, kad se završi. <code>collect()</code> od njih napravi nov niz. Imena se ne kopiraju: <code>String</code> samo promeni vlasnika.</p>
        <p>Dok <code>drain</code> traje, red je pozajmljen, pa <code>queue.push(...)</code> usred toga ne prolazi (E0499).</p>`],
      ["Zamke", `
        <ul><li><b>Uslov kaže ko ostaje.</b> Ko misli „izbaci otkazane“ i napiše <code>job.cancelled</code>, zadrži samo njih. Čitaj ime doslovno: <i>retain</i> je <i>zadrži</i>.</li>
        <li><b>Raspon preko kraja je panika.</b> <code>drain(..3)</code> nad dva elementa obara program. Zato <code>size.min(queue.len())</code>.</li>
        <li><b><code>drain</code> izbaci sve iz raspona i kad se iterator ne pročita do kraja.</b> <code>queue.drain(..3).next()</code> vrati jednog, a nestanu sva tri. Proverava ga test <code>drain_removes_the_whole_range_anyway</code>.</li></ul>`],
      ["Kad trebaju i izbačeni", `
        <p><code>retain</code> ih samo pusti. Ako treba zapisati ko je izbačen ili vratiti novac, uzmi <code>extract_if</code>, stabilan od Rusta 1.87. Nacrtan je u tabu „Dublje“, zajedno sa svojom zamkom.</p>`],
      ["Složenost", `
        <p>Jedan prolaz kroz n elemenata, i najviše jedno premeštanje po elementu. Zatim <code>drain</code> jednom pomeri ostatak. Dodatna memorija je samo niz koji se vraća.</p>`],
    ],
    frames(input) {
      const { jobs, size } = input, n = jobs.length, slots = [...jobs], gone = [], f = [], seen = {}, keep = "queue.retain(|job| !job.cancelled);";
      let w = 0, moves = 0;
      f.push({ q: [...slots], moves, hl: [keep], say: `${code("retain")} dobija uslov koji kaže <b>ko ostaje</b>: svako obaveštenje koje nije otkazano. Mesta broji sam, unutar biblioteke.` });
      jobs.forEach((j, r) => {
        slots[r] = null;
        if (j.off) {
          gone.push(j);
          f.push({ q: [...slots], gone: [...gone], i: r, iName: "čita", w, moves, mark: { ...seen }, hl: [keep], say: `${code(j.name)} ne ispunjava uslov i izlazi. ${gone.length === 1 ? `Mesto ${code(w)} čeka prvog koji ostaje, i <b>niko iza se ne pomera</b>.` : "Opet se niko ne pomera; rupa je samo veća."}` });
        } else {
          const moved = w !== r;
          slots[w] = j; seen[j.name] = "seen"; if (moved) moves++;
          f.push({ q: [...slots], gone: [...gone], i: r, iName: "čita", w, moves, mark: { ...seen, [j.name]: moved ? "found" : "active" }, hl: [keep], say: moved ? `${code(j.name)} ostaje, i sa mesta ${code(r)} ide <b>pravo</b> na ${code(w)}, svoje konačno mesto.` : `${code(j.name)} ostaje. Ispred nije bilo izbacivanja, pa ne menja mesto.` });
          w++;
        }
      });
      const l = live(jobs), k = Math.min(size, l.length), batch = l.slice(0, k), rest = l.slice(k);
      if (k) f.push({ q: pad(l, n), gone, moves, mark: Object.fromEntries(l.map((j, i) => [j.name, i < k ? "active" : "seen"])), hl: ["let size = size.min(queue.len());"], say: `U redu je ostalo ${code(l.length)}. Traži se ${code(size)}, pa se uzima ${code(k)}${k < size ? ": raspon duži od reda bi oborio program" : ""}.` });
      if (k) f.push({ q: [...Array(k).fill(null), ...pad(rest, n - k)], batch, gone, moves, hl: ["queue.drain(..size).collect()"], say: `${code(`drain(..${k})`)} izvadi ceo početak odjednom. ${rest.length ? "Ostatak još stoji na starim mestima." : "Iza nema nikoga, pa nema ni koga da pomeri."}` });
      if (k && rest.length) moves += rest.length;
      f.push({ q: pad(rest, n), batch, gone, moves, end: true, mark: Object.fromEntries(rest.map((j) => [j.name, "found"])), answer: answerOf(batch, rest), hl: ["pub fn next_batch(queue: &mut Vec<Job>, size: usize) -> Vec<Job> {"], say: `${k && rest.length ? "Rupa se zatvori jednom, za sve. " : ""}${k ? `Poslato: ${code(names(batch))}` : "Nema šta da se pošalje"}. Premeštanja: ${code(moves)}, a petlja iz prvog rešenja ih ima ${code(loopMoves(input))}.` });
      return f;
    },
    draw: board,
  };
  const loopMoves = ({ jobs, size }) => { const { q, moves } = CLEAN.petlja(jobs); let sum = moves; for (let k = 1; k <= Math.min(size, q.length); k++) sum += q.length - k; return sum; };

  // ---------- 3. swap_remove ----------
  const swap = {
    id: "zamena", tab: "3. swap_remove", name: "swap_remove", file: "by_swap", title: "Poslednji skače na upražnjeno mesto", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Rupu ne mora da zatvori ceo ostatak. Dovoljno je da na to mesto dođe poslednji element. Izbacivanje je tada jedno premeštanje, ali redosled više nije isti.",
    pro: "Najviše jedno premeštanje po izbačenom; idealno za skup u kome redosled ne znači ništa", con: "Menja redosled, pa ko je duže čekao više nije prvi",
    article: [
      ["Zašto se ovde ne preskače", `
        <p>I ovde na mesto <code>i</code> stigne neko ko nije pregledan, samo sa kraja umesto iz susedstva. Razlika je u <code>else</code>: indeks se pomera samo kad element ostaje, pa došljak bude pregledan u sledećem krugu.</p>`],
      ["Šta se gubi", `
        <p>Niko otkazan ne ode na slanje i niko se ne izgubi, ali poslednji u redu prestigne ostale. Ako se redovi čiste u svakom krugu, neko iz sredine može dugo da čeka dok ga novi preskaču.</p>`],
      ["Kad je baš ovo pravo", `
        <ul><li>Redosled ne znači ništa: otvorene veze, čestice, zauzeta mesta.</li>
        <li>Mesto je već poznato, pa ne treba prolaziti ceo niz. To <code>retain</code> ne ume: <code>swap_remove(i)</code> je O(1), a <code>retain</code> uvek O(n).</li></ul>
        <p>Ako neko drugi pamti mesta u nizu, posle svake zamene mora da ispravi mesto premeštenog; vidi stranicu pojma <a href="../../concepts/swap-remove.html">swap_remove</a>.</p>`],
      ["Složenost", `
        <p>Svaki krug ili izbaci jednog ili pomeri <code>i</code>, pa krugova ima tačno n. Premeštanja je najviše koliko i izbačenih.</p>`],
    ],
    frames(input) {
      const { jobs, size } = input, n = jobs.length, q = [...jobs], gone = [], f = [], seen = {};
      let i = 0, moves = 0;
      f.push({ q: pad(q, n), moves, hl: ["while i < queue.len() {"], say: `Opet petlja po mestima, sa dve razlike: drugačije brisanje, i indeks koji raste samo ponekad.` });
      while (i < q.length) {
        const j = q[i];
        if (j.off) {
          const last = q.pop(), moved = last !== j;
          if (moved) { q[i] = last; moves++; }
          gone.push(j);
          f.push({ q: pad(q, n), gone: [...gone], i, moves, mark: { ...seen, ...(moved ? { [last.name]: "compare" } : {}) }, hl: ["queue.swap_remove(i);"], say: moved ? `Obaveštenje ${code(j.name)} je otkazano. Na mesto ${code(i)} dolazi <b>poslednji</b>, ${code(last.name)}, a ostali stoje. ${code("i")} ostaje ${code(i)}, jer došljak još nije pregledan.` : `${code(j.name)} je i samo poslednje, pa samo ispadne.` });
        } else {
          seen[j.name] = "seen";
          f.push({ q: pad(q, n), gone: [...gone], i, moves, mark: { ...seen, [j.name]: "active" }, hl: ["i += 1;"], say: `Na mestu ${code(i)} je ${code(j.name)}. Ostaje, pa ${code("i")} raste.` });
          i++;
        }
      }
      const k = Math.min(size, q.length), batch = q.slice(0, k), rest = q.slice(k), [want] = right(input);
      if (k) f.push({ q: [...Array(k).fill(null), ...pad(rest, n - k)], batch, gone, moves, hl: ["queue.drain(..size).collect()"], say: `Izbacivanje je gotovo uz premeštanja: ${code(moves)}. Za slanje izlazi početak reda: ${code(names(batch))}.` });
      if (k && rest.length) moves += rest.length;
      const bad = batch.filter((j) => !want.includes(j)).map((j) => j.name), order = bad.length || batch.some((j, x) => j !== want[x]);
      f.push({ q: pad(rest, n), batch, gone, moves, end: true, bad, mark: Object.fromEntries(rest.map((j) => [j.name, "seen"])), want: order ? names(want) : null, answer: answerOf(batch, rest), hl: ["pub fn next_batch(queue: &mut Vec<Job>, size: usize) -> Vec<Job> {"], say: bad.length
        ? `Otkazanih nema, ali su preko reda prošli: ${code(names(batch.filter((j) => bad.includes(j.name))))}. Po čekanju je trebalo ${code(names(want))}. Za skup bez redosleda ovo bi bilo sasvim u redu.`
        : order ? `Šalju se ista kao i kod ${code("retain")}, samo drugim redom.` : `Ovaj put slanje je isto kao kod ${code("retain")}${gone.length ? ", ali na to se ne sme računati" : ", jer nije bilo izbacivanja"}.` });
      return f;
    },
    draw: board,
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: retain i drain",
    verdict: () => `<p>Jedino od tri rešenja koje ispunjava ceo zahtev: nijedno otkazano ne prođe, a redosled ostane. Uz to nema indeksa, pa nema ni mesta za grešku iz prvog rešenja.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad treba izbaciti <b>jednog</b> čije je mesto poznato, <code>retain</code> bez potrebe pita sve. Tada je <code>remove(i)</code>, ili <code>swap_remove(i)</code> kad redosled nije važan.</li>
      <li><b>I gde još:</b> kad su izbačeni potrebni. Uslov u <code>retain</code> dobija samo pogled na element, pa ne može da ga iznese; za to je <code>extract_if</code>.</li>
      <li><b>Premeštanja, prebrojana po pravilu</b> za hiljadu elemenata sa svakim drugim otkazanim, bez slanja: ispravljena petlja sa <code>remove</code> ${onThousand("ispravna")}, <code>swap_remove</code> ${onThousand("zamena")}, <code>retain</code> ${onThousand("retain")}.</li>
      <li><b>Brzina nije merena ovde.</b> Vremena za isti posao nad brojevima su u zadatku <a href="../../problems/leetcode_0027_remove_element/index.html#poredjenje">Remove Element</a>.</li></ul>`,
    article: [
      ["Pitanje pa metoda", `
        <table><thead><tr><th>šta treba izbaciti</th><th>metoda</th><th>izbačeni</th></tr></thead><tbody>
        <tr><td>sve koji (ne) ispunjavaju uslov</td><td><code>retain</code></td><td>nestaju</td></tr>
        <tr><td>isto, uz izmenu preostalih</td><td><code>retain_mut</code></td><td>nestaju</td></tr>
        <tr><td>isto, a izbačeni trebaju</td><td><code>extract_if</code></td><td>dobijaju se redom</td></tr>
        <tr><td>poznat raspon mesta</td><td><code>drain</code></td><td>dobijaju se redom</td></tr>
        <tr><td>sve posle nekog mesta</td><td><code>truncate</code></td><td>nestaju</td></tr>
        <tr><td>jedan, redosled važan</td><td><code>remove</code></td><td>vraća ga</td></tr>
        <tr><td>jedan, redosled nevažan</td><td><code>swap_remove</code></td><td>vraća ga</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>remove u petlji</th><th>retain i drain</th><th>swap_remove</th></tr></thead><tbody>
        <tr><td>izbaci i one starije od sat vremena</td><td>uslov u <code>if</code></td><td>uslov u <code>retain</code></td><td>uslov u <code>if</code></td></tr>
        <tr><td>zapiši ko je izbačen</td><td><code>remove</code> ga već vraća</td><td><code>retain</code> postaje <code>extract_if</code></td><td><code>swap_remove</code> ga već vraća</td></tr>
        <tr><td>svakom preostalom smanji broj pokušaja</td><td>red u petlji</td><td><code>retain_mut</code></td><td>red u petlji</td></tr>
        <tr><td>red postaje <code>VecDeque</code></td><td>indeksi i <code>remove</code> koji vraća <code>Option</code></td><td>ništa, obe metode postoje</td><td>nema <code>swap_remove</code>, nego <code>swap_remove_back</code></td></tr>
        <tr><td>čekanje mora da bude pošteno</td><td>uz ispravku indeksa</td><td>ništa</td><td>ne može</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p><code>retain</code> imaju i <code>String</code>, <code>VecDeque</code>, <code>HashMap</code>, <code>HashSet</code>, <code>BTreeMap</code>, <code>BTreeSet</code> i <code>BinaryHeap</code>. Kod mapa i skupova petlja sa indeksom i ne postoji, pa je <code>retain</code> tamo najkraći put: bez njega se ključevi za brisanje prvo skupe u poseban niz.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Ispravljena petlja sa <code>remove</code>.</b> Tačna je, ali je ista ideja kao prva, uz sva premeštanja. Broj je gore.</li>
        <li><b>Nov niz</b> kroz <code>filter(...).collect()</code>. Tačno i čitljivo, ali zauzme još jedan niz i baci stari. Vredi kad original treba da ostane.</li>
        <li><b><code>partition</code></b> razdvoji u dva nova niza, kad trebaju i jedni i drugi, svi odjednom.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const EX = [{ name: "Ana" }, { name: "Boba", off: true }, { name: "Ceca", off: true }, { name: "Dule" }, { name: "Ema" }];
  const rowOf = (q, st) => [...EX.map((_, i) => mark.cell(`s${i}`, 16 + i * 122, 64, 110, 40, "", { state: "ghost" })), ...q.map((j, i) => mark.cell(`j${j.name}`, 16 + i * 122, 64, 110, 40, j.name, { size: 16, sub: j.off ? "otkazano" : "", state: st(j, i) }))];
  const without = (...out) => EX.filter((j) => !out.includes(j.name));
  const range = {
    label: "for i in 0..queue.len(): granica se računa jednom", height: 214,
    frames: () => [
      { i: 0, q: EX, say: "Raspon <code>0..queue.len()</code> se izračuna pre prvog kruga: <code>0..5</code>. Ana ostaje." },
      { i: 1, q: without("Boba"), say: "Boba izlazi i dužina pada na 4. Raspon o tome ništa ne zna." },
      { i: 2, q: without("Boba"), say: "Ceca je preskočena, isto kao u petlji <code>while</code>. Na mestu 2 je Dule." },
      { i: 3, q: without("Boba"), say: "Ema je poslednja, na mestu 3. Ovde bi petlja trebalo da stane." },
      { i: 4, q: without("Boba"), bad: true, say: "Raspon ima još jedan krug. Mesto 4 ne postoji i program pada: <code>index out of bounds: the len is 4 but the index is 4</code>." },
    ],
    draw(f) {
      return [...rowOf(f.q, (j, i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")), mark.pointer("i", 71 + f.i * 122, 60, `i = ${f.i}`, { down: true, state: f.bad ? "compare" : "active" }),
        mark.text("r", 16, 162, "raspon: 0..5", { size: 15 }), mark.text("n", 200, 162, `dužina reda: ${f.q.length}`, { size: 15 }), ...(f.bad ? [mark.text("p", 16, 194, "panika: mesto 4 ne postoji", { size: 15, cls: "strong" })] : [])];
    },
  };
  const extract = {
    label: "extract_if: izbačeni izlaze jedan po jedan", height: 250,
    frames: () => [
      { q: EX, out: [], note: "iterator napravljen", say: "<code>queue.extract_if(.., |job| job.cancelled)</code> samo napravi iterator. Još niko nije izbačen, i ako se tu stane, neće ni biti." },
      { q: without("Boba"), out: ["Boba"], note: "next()", say: "Prvi <code>next()</code> traži dok ne nađe otkazanog, i <b>preda ga u vlasništvo</b>. Uslov ovde kaže ko izlazi, obrnuto nego kod <code>retain</code>." },
      { q: without("Boba"), out: ["Boba"], stop: true, note: "iterator bačen ranije", say: "Zamka: ko ovde stane, na primer sa <code>break</code>, ostavi Cecu u redu. Ko nije pregledan, zadržan je." },
      { q: without("Boba", "Ceca"), out: ["Boba", "Ceca"], note: "pročitan do kraja", say: "Kad se iterator pročita do kraja, izašli su svi otkazani, a preostali stoje istim redom. Za to je dovoljan <code>for</code> ili <code>collect()</code>." },
    ],
    draw(f) {
      return [label("a", 16, 28, "queue"), label("n", 744, 28, f.note, { anchor: "end" }), ...rowOf(f.q, (j) => (f.stop && j.off ? "compare" : "idle")),
        label("b", 16, 172, "predati nama"), ...f.out.map((t, k) => mark.cell(`j${t}`, 16 + k * 122, 186, 110, 40, t, { size: 16, state: "found" }))];
    },
  };

  LC.start({
    title: "Retain and drain instead of removing in a loop", group: "Iterators", home: "rust_patterns/index.html", strict: true,
    summary: "Brisanje po indeksu preskoči susedni element; retain i drain izbace sve odjednom, bez indeksa i bez promene redosleda.",
    input: {
      fields: [{ id: "queue", label: "red (* je otkazano)", size: 34 }, { id: "size", label: "staje u slanje", size: 3 }],
      presets: [
        { label: "Dva otkazana jedno do drugog", values: { queue: "Ana Boba* Ceca* Dule Ema", size: "2" } },
        { label: "Otkazana razdvojena", values: { queue: "Ana Boba* Ceca Dule* Ema", size: "2" } },
        { label: "Tri zaredom, šest u redu", values: { queue: "Ana* Boba* Ceca* Dule Ema Filip", size: "3" } },
        { label: "Niko nije otkazan", values: { queue: "Ana Boba Ceca", size: "2" } },
        { label: "Svi otkazani", values: { queue: "Ana* Boba* Ceca*", size: "2" } },
      ],
      parse({ queue, size }) {
        const parts = queue.split(/[\s,]+/).filter(Boolean);
        if (!parts.length) throw new Error("Red treba da ima bar jedno ime.");
        if (parts.length > 6) throw new Error("Za prikaz najviše šest imena.");
        const jobs = parts.map((p) => {
          if (!/^\p{L}{1,5}\*?$/u.test(p)) throw new Error(`„${p}“: ime ima do pet slova, i po potrebi zvezdicu na kraju.`);
          return { name: p.replace("*", ""), off: p.endsWith("*") };
        });
        if (new Set(jobs.map((j) => j.name)).size < jobs.length) throw new Error("Imena moraju da budu različita.");
        if (!/^[1-4]$/.test(size.trim())) throw new Error("U slanje staje od 1 do 4.");
        return { jobs, size: Number(size) };
      },
      random: (rnd) => ({ jobs: ["Ana", "Boba", "Ceca", "Dule", "Ema", "Filip"].slice(0, 1 + Math.floor(rnd() * 6)).map((name) => ({ name, off: rnd() < 0.5 })), size: 1 + Math.floor(rnd() * 4) }),
      // Prvo rešenje zadrži svako drugo iz niza susednih otkazanih; treće čuva skup, ali ne i redosled.
      valid({ jobs, size }, answer, scene) {
        const m = /^šalje se: (.*); čeka: (.*)$/.exec(answer), list = (t) => (t === "niko" ? [] : t.split(", "));
        if (!m) return false;
        const [batch, rest] = [list(m[1]), list(m[2])], all = [...batch, ...rest];
        let run = 0;
        const keep = jobs.filter((j) => { run = j.off ? run + 1 : 0; return !j.off || (scene.id === "petlja" && run % 2 === 0); }).map((j) => j.name);
        if (batch.length !== Math.min(size, keep.length)) return false;
        return scene.id === "zamena" ? String([...all].sort()) === String([...keep].sort()) : String(all) === String(keep);
      },
    },
    scenes: [task, loop, best, swap],
    compare,
    deep: {
      title: "Retain and drain instead of removing in a loop, dublje",
      figures: { "Struktura": range, "Rešenje": extract },
      article: [
        ["Problem", `
          <p>Prolaz kroz niz i izmena istog niza su dva posla koja dele jedan podatak: mesto. Prolaz pretpostavlja da mesta miruju, a brisanje ih menja. Ko ih meša ručno, mora posle svakog brisanja da se seti šta indeks sada znači.</p>`],
        ["Rešenje", `
          <p>Predaj oba posla jednoj metodi. Ona drži indekse, a ti joj daš samo odluku o <i>jednom</i> elementu. Iz iste ideje dolaze tri oblika: <code>retain</code> kad izbačeni ne trebaju, <code>extract_if</code> kad trebaju, i <code>drain</code> kad se ne bira po uslovu nego po mestu.</p>
          <p>Ne ponašaju se isto kad se iterator napusti ranije: <code>extract_if</code> nepregledane zadrži, a <code>drain</code> izbaci ceo raspon. Oba slučaja su u testovima.</p>`],
        ["Analogija", `
          <p>Red ispred šaltera. Ako ljude proziva neko ko broji „prvi, drugi, treći“, a red se posle svakog odlaska pomeri, onaj ko je upravo stupio na upražnjeno mesto ne bude prozvan. Ako umesto toga službenik jednom prođe pored reda i svakog pita da li ostaje, niko ne može da bude preskočen.</p>`],
        ["Struktura", `
          <ul><li><b>Uslov</b>: zatvorenje koje dobija jedan element. O mestima ne zna ništa.</li>
          <li><b>Čitanje i upis</b>: dva mesta unutar metode; vidi <a href="../../concepts/citanje-i-pisanje.html">stranicu pojma</a>.</li>
          <li><b>Pozajmica</b>: metoda drži <code>&amp;mut</code> na ceo niz dok radi, pa ga niko drugi ne vidi u međustanju.</li></ul>
          <p>Ručna petlja nema nijedan od ta tri dela. Na crtežu je oblik koji se najčešće napiše prvi: raspon izračunat unapred.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Izbacuje se više elemenata po uslovu, a niz nastavlja da živi.</li>
          <li>Uzima se grupa sa početka, na primer sto redova za jedan upis u bazu.</li>
          <li>Niz se prazni u krug: <code>drain(..)</code> izvadi sve, a zauzeta memorija ostane za sledeći put.</li></ul>
          <p>Ne primenjuje se kad se izbacuje jedan element na poznatom mestu, ni kad se stalno uzima po jedan sa početka: za to je <code>VecDeque</code> i <code>pop_front</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>.remove(</code> unutar petlje. Svako takvo mesto je kandidat.</li>
          <li>Uslov za brisanje okreni u uslov za ostanak i stavi ga u <code>retain</code>.</li>
          <li>Ako se povratna vrednost <code>remove</code> koristi, uzmi <code>extract_if</code> i uslov ostavi neokrenut.</li>
          <li>Ako se briše sa početka ili iz sredine u komadu, uzmi <code>drain</code> i ograniči raspon dužinom.</li>
          <li>Test neka ima dva elementa za brisanje <b>jedan do drugog</b>, i jedan na samom kraju.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> greška sa preskočenim susedom ne može da se napiše.</li>
          <li><b>Za:</b> svaki preostali se premesti najviše jednom.</li>
          <li><b>Protiv:</b> ne može da se stane ranije; <code>retain</code> pita sve, i kad je prvi pogodak bio jedini.</li>
          <li><b>Protiv:</b> iz zatvorenja ne može <code>?</code> ka spoljnoj funkciji. Ako provera ume da ne uspe, prvo je uradi u posebnom prolazu.</li>
          <li><b>Protiv:</b> smer uslova se lako pobrka, pogotovo pored <code>extract_if</code> koji traži obrnut.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: ista zamisao za čitanje, bez izmene niza.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace instead of clone</b></a>: kad se uzima ceo niz, a na njegovo mesto stavlja prazan.</li>
          <li><a href="../arena_indices/index.html"><b>Arena indices instead of Rc&lt;RefCell&gt;</b></a>: kad drugi pamte mesta u nizu, pa brisanje ne sme da ih pomera.</li>
          <li><a href="../../memory/borrowing/index.html"><b>Shared and exclusive borrows</b></a>: zašto niz ne može da se menja dok ga neko gleda.</li><li><a href="../../memory/vec_insert_remove/index.html"><b>Vec insert and remove</b></a>: kako <code>remove</code> i <code>drain</code> izgledaju u bloku.</li><li><a href="../collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: kad obrada jednog elementa menja ili briše druge.</li><li><a href="../../memory/vec_shrink/index.html"><b>Shrinking a Vec</b></a>: posle izbacivanja kapacitet ostaje; kada ga vratiti.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.retain" target="_blank" rel="noopener">Vec::retain</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.drain" target="_blank" rel="noopener">Vec::drain</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extract_if" target="_blank" rel="noopener">Vec::extract_if</a> i <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove" target="_blank" rel="noopener">Vec::swap_remove</a>. Pojmovi na ovom sajtu: <a href="../../concepts/retain.html">retain</a>, <a href="../../concepts/drain.html">Vec::drain</a>, <a href="../../concepts/vec-remove.html">Vec::remove</a>.</p>`],
      ],
    },
  });
})();
