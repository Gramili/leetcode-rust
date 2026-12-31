// Timing wheel: tajmeri u kantama po ciframa trenutka, umesto u uređenom redu. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const LETTERS = "abcdefg", MOST = 13, FAR = 999, SETS = 9;
  const PLACE = ["jedinice", "desetice", "stotine"], PLACE_IN = ["jedinicama", "deseticama", "stotinama"];
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;

  // ---------- operacije i odgovor ----------
  // Operacija je { set: tajmer, at }, { del: tajmer } ili { to: trenutak }. Tajmer je broj, a na slici slovo.
  const L = (k) => LETTERS[k];
  const show = (e) => `${L(e.k)} ${e.at}`;
  const less = (a, b) => a.at - b.at || a.k - b.k;
  const opText = (o) => (o.to != null ? `>${o.to}` : o.del != null ? `−${L(o.del)}` : `${L(o.set)}:${o.at}`);
  const listOf = (a) => (a.length ? [...a].sort(less).map(show).join(", ") : "ništa");
  const answerOf = (out, rest) => `isteklo: ${listOf(out)}; čeka: ${listOf(rest)}`;
  function outcome(ops) {
    let live = []; const out = [];
    for (const o of ops) {
      if (o.to != null) { out.push(...live.filter((e) => e.at <= o.to)); live = live.filter((e) => e.at > o.to); continue; }
      live = live.filter((e) => e.k !== (o.set ?? o.del)); if (o.set != null) live.push({ k: o.set, at: o.at });
    }
    return { out, rest: live };
  }
  const answer = (ops) => { const { out, rest } = outcome(ops); return answerOf(out, rest); };
  const keysOf = (ops) => [...new Set(ops.filter((o) => o.set != null).map((o) => o.set))].sort((a, b) => a - b);
  const names = (ks) => [...ks].sort((a, b) => a - b).map(L).join(ks.length > 3 ? "" : " ");
  const andList = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);

  // ---------- cifre ----------
  const pow = (l) => 10 ** l;
  const digit = (t, l) => Math.floor(t / pow(l)) % 10;
  /** Najviša cifra po kojoj se trenutak razlikuje od sadašnjeg, kao u `place`. */
  const levelOf = (now, at) => { let l = 0; while (Math.floor(at / pow(l + 1)) !== Math.floor(now / pow(l + 1))) l++; return l; };

  // ---------- crtanje ----------
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, W / 2 - (ops.length * 56) / 2 + i * 56, 8, 52, 26, opText(o), { size: 13, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const head = (f) => [strong("top", 16, 58, f.top), strong("cnt", W - 16, 58, `${f.right ? `${f.right}, ` : ""}sat: ${f.now}`, { anchor: "end" })];
  const byKey = (keys, y, due, look = () => "idle") => keys.map((k, i) => mark.cell(`k${k}`, (W - keys.length * 84) / 2 + i * 84, y, 76, 28, due[k] == null ? "–" : String(due[k]), { size: 15, sub: L(k), state: due[k] == null ? "ghost" : look(k) }));
  const drawOut = (out, y) => label("out", 16, y, `isteklo: ${listOf(out)}`);

  // ---------- zadatak ----------
  /** Svako postavljanje kao traka: od kada, do kada je planirano, i kad je stvarno prestalo. */
  function spans(ops) {
    let now = 0; const all = [], live = new Map();
    const end = (k, how) => { const s = live.get(k); if (s) { s.end = now; s.how = how; live.delete(k); } };
    for (const o of ops) {
      if (o.set != null) { end(o.set, "cancel"); const s = { k: o.set, from: now, at: o.at, end: null, how: "wait" }; all.push(s); live.set(o.set, s); }
      else if (o.del != null) end(o.del, "cancel");
      else { now = o.to; for (const [k, s] of [...live]) if (s.at <= now) { s.end = s.at; s.how = "fire"; live.delete(k); } }
    }
    return { all, now };
  }
  const GROUPS = ["u ovih 10 trenutaka", "u ovih 100", "još kasnije"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tajmeri koji skoro nikad ne isteknu", height: 336,
    lead: "Svaki zahtev dobije rok, i skoro svaki stigne na vreme, pa se tajmer otkaže. Slika pokazuje da se red među dalekim tajmerima pravi uzalud, i šta je dovoljno znati umesto njega.",
    article: [
      ["Šta se traži", `
        <p>Tri operacije: ${code("set(id, trenutak)")} postavi tajmer ili pomeri postojeći, ${code("cancel(id)")} ga otkaže, a ${code("advance(trenutak)")} pomeri sat i vrati sve što je u međuvremenu isteklo, redom po vremenu. Redosled onih koji ističu u istom trenutku nije obećan.</p>
        <p>U polju za unos ${code("b:37")} postavlja tajmer b da istekne u trenutku 37, ${code("-b")} ga otkazuje, a ${code(">35")} pomera sat na 35.</p>`],
      ["Vreme je ulaz", `
        <p>Nijedno rešenje samo ne gleda na sat. Trenutak je broj koji daje onaj ko poziva: milisekunde od pokretanja, na primer. Zato se svaki tok može ponoviti u testu, a za istek posle 30 sekundi ne treba čekati 30 sekundi.</p>`],
      ["Zašto je ovo drugačiji red po važnosti", `
        <p>${page("data_structures/binary_heap", "Gomila")} je napravljena za red iz kog sve što uđe jednom i izađe po redu. Ovde se većina ukloni pre nego što joj dođe red. Server sa 10.000 veza od kojih svaka jednom u sekundi pomeri svoj istek od 30 sekundi radi 10.000 izmena u sekundi, a dok su sve veze žive, ne istekne nijedan tajmer.</p>`],
      ["Ključno zapažanje", `
        <p>Od tajmera koji ističu mnogo kasnije ne treba znati ko je pre koga. Dovoljno je znati da <b>nisu na redu</b>. Kad se njihovo vreme približi, preostalih je malo, i tada se razvrstaju finije. Većina se dotle otkaže, pa taj posao za njih nikad i ne dođe.</p>
        <p>Mera blizine je već zapisana u broju: najviša cifra po kojoj se trenutak isteka razlikuje od sadašnjeg.</p>`],
    ],
    frames({ ops }) {
      const { all, now } = spans(ops), gone = all.filter((s) => s.how === "cancel"), fired = all.filter((s) => s.how === "fire"), end = Math.max(now, ...all.map((s) => s.at)), f = [];
      const line = (o) => f.push({ kind: "line", all, end, ...o });
      line({ top: "od postavljanja do planiranog isteka", right: `postavljeno: ${all.length}`, look: "plan", say: `Vreme teče sleva nadesno. Svaka traka je jedan tajmer, od trenutka kad je postavljen do trenutka kad treba da istekne. Ako se isti tajmer pomeri, to je nova traka.` });
      line({ top: "šta se stvarno dogodilo", right: `otkazano: ${gone.length}, isteklo: ${fired.length}`, look: "real", say: `${gone.length ? `Isprekidan je deo koji se nije dogodio: tajmer je pre toga otkazan ili pomeren. Takvih je ${gone.length} od ${all.length}.` : "U ovom unosu niko nije otkazan, a na serveru je to izuzetak."} Isteklih je ${fired.length}, a oni koji još čekaju su obične trake.` });
      const servers = [["postavljeno", 560, "300.000", "compare"], ["isteklo, dok su sve veze žive", 4, "0", "found"]];
      f.push({ kind: "bars", rows: servers.slice(0, 1), top: "10.000 veza, istek 30 s, javljanje jednom u sekundi", say: "Ovako izgleda server: istek veze je 30 sekundi, a svaka se javi jednom u sekundi i time pomeri svoj istek. Za 30 sekundi je to 300.000 postavljenih tajmera." });
      f.push({ kind: "bars", rows: servers, top: "10.000 veza, istek 30 s, javljanje jednom u sekundi", say: "Dok su sve veze žive, ne istekne <b>nijedan</b>. Dobra struktura je zato ona u kojoj su postavljanje i otkazivanje jeftini, a ne ona u kojoj je jeftino vađenje najranijeg." });
      const row = all.map((s, id) => ({ id, k: s.k, at: s.at })).sort(less), last = row.slice(-2);
      f.push({ kind: "row", row, top: "gomila i uređen skup: ko je pre koga", say: `Ista postavljanja, poređana po trenutku isteka. ${last.length > 1 ? `Da bi red bio potpun, mora da se utvrdi i da je ${show(last[0])} pre ${show(last[1])}, iako su to najdalja dva i lako se mogu otkazati pre nego što to postane važno.` : "Ovde je samo jedan, ali sa svakim novim raste i broj poređenja."}` });
      f.push({ kind: "groups", row, top: "dovoljno je: koliko je daleko, gledano iz trenutka 0", say: `Grublje pitanje: da li se trenutak od sadašnjeg razlikuje već u stotinama, tek u deseticama, ili samo u jedinicama? Za to se tajmeri ne porede <b>među sobom</b>, nego svaki samo sa satom. Unutar grupe redosled nije poznat, i ne mora da bude.` });
      f.push({ kind: "groups", row, done: true, answer: answer(ops), top: "bliski se razvrstaju finije, daleki tek kad se približe", say: `Kad sat stigne do daleke grupe, u njoj su ostali samo neotkazani, i tek tada se dele na finije. Tako radi četvrto rešenje. Za unos iznad, ${answer(ops).replace("isteklo:", "ističe").replace("; čeka:", ", a čeka")}.` });
      return f;
    },
    draw(f) {
      const m = [strong("top", 16, 28, f.top), ...(f.right ? [strong("cnt", W - 16, 28, f.right, { anchor: "end" })] : [])];
      if (f.kind === "line") {
        const X = (t) => 60 + (t / f.end) * 640;
        m.push(label("t0", 60, 58, "0", { anchor: "middle", size: 12 }), label("t1", 700, 58, String(f.end), { anchor: "middle", size: 12 }));
        f.all.forEach((s, i) => {
          const y = 68 + i * 28, stop = f.look === "real" && s.how === "cancel" ? s.end : s.at, w = Math.max(3, X(stop) - X(s.from)), full = Math.max(3, X(s.at) - X(s.from));
          m.push(label(`n${i}`, 28, y + 16, L(s.k)));
          if (stop !== s.at) m.push(mark.cell(`g${i}`, X(s.from), y, full, 22, "", { state: "ghost", over: true }));
          m.push(mark.cell(`s${i}`, X(s.from), y, w, 22, "", { over: true, state: f.look === "plan" ? "active" : s.how === "cancel" ? "compare" : s.how === "fire" ? "found" : "idle" }));
        });
        return m;
      }
      if (f.kind === "bars") return [...m, ...f.rows.flatMap(([name, w, text, state], i) => [label(`bn${i}`, 24, 94 + i * 100, name), mark.cell(`b${i}`, 24, 106 + i * 100, w, 36, "", { state }), strong(`bv${i}`, 36 + w, 130 + i * 100, text)])];
      if (f.kind === "row") { const far = f.row.length - 2; return [...m, ...f.row.map((e, i) => mark.cell(`e${e.id}`, (W - f.row.length * 78) / 2 + i * 78, 130, 70, 34, show(e), { size: 15, state: i >= far ? "compare" : "idle" }))]; }
      const at = [0, 0, 0];
      GROUPS.forEach((g, l) => m.push(mark.cell(`G${l}`, 16 + l * 248, 76, 232, 170, "", { state: f.done && l === 0 ? "active" : "idle" }), label(`Gt${l}`, 132 + l * 248, 68, g, { anchor: "middle" })));
      f.row.forEach((e) => { const l = levelOf(0, e.at), n = at[l]++; m.push(mark.cell(`e${e.id}`, 24 + l * 248 + (n % 3) * 74, 92 + Math.floor(n / 3) * 46, 68, 34, show(e), { size: 14, state: l === 0 ? "found" : f.done ? "dim" : "idle" })); });
      return m;
    },
  };

  const START = "Iznad su operacije: slovo i broj postavljaju trenutak isteka, minus otkazuje, a > pomera sat.";

  // ---------- zapisi poređani po vremenu, za prvo i drugo rešenje ----------
  const drawList = (title) => (f, { ops }) => [...opsRow(ops, f.op), ...head(f), label("rl", 16, 98, title), ...(f.records.length ? f.records.map((r, i) => mark.cell(`r${r.id}`, 16 + i * 80, 110, 74, 30, show(r), { size: 14, state: f.look(r) })) : [label("none", 16, 130, "nema nijednog")]), label("dl", 16, 184, "kada ističe koji tajmer"), ...byKey(f.keys, 196, f.due, f.key), drawOut(f.out, 286)];

  // ---------- 1. gomila ----------
  const heap = {
    id: "gomila", tab: "1. Gomila", name: "Gomila, otkazano se označi", file: "heap", title: "Otkazan tajmer se samo označi, a zapis čeka svoje vreme", height: 306,
    time: "O(log z)", space: "O(z), z je broj postavljanja",
    lead: "Zapisi stoje u <code>BinaryHeap</code>-u po trenutku isteka. Otkazivanje je jedan upis sa strane, a zapis izlazi tek kad mu prođe vreme.",
    pro: "Otkazivanje je jedan upis; kad ništa ne ističe, pomeranje sata je jedno poređenje", con: "Gomila drži sve što je postavljeno u toku jednog isteka, i otkazane",
    article: [
      ["Ideja", `
        <p>Gomila ne ume da nađe zapis iz sredine, pa se on ni ne traži. U nizu ${code("timers")} piše kada koji tajmer stvarno ističe, i zapis sa vrha važi samo ako se sa tim slaže. To je lenjo brisanje; opširno je na stranici ${page("data_structures/indexed_heap", "Indexed heap")}.</p>`],
      ["Zašto je ovde baš lenjo brisanje skupo", `
        <p>Zapis otkazanog tajmera ostaje u gomili <b>do svog isteka</b>. Uz istek od 30 sekundi i jedno javljanje u sekundi, za svaku vezu tu stoji oko 30 zapisa, od kojih važi jedan. Gomila je zato tridesetak puta veća nego što treba, i svaki od tih zapisa se jednom i izvadi, uz O(log z).</p>
        <p>Test ${code("cancelled_stay_in_the_heap")} to pokazuje na jednoj vezi: istek je 100, javljanje u svakom trenutku, i u gomili stalno ima 100 zapisa.</p>`],
      ["Kad je dovoljno", `
        <ul><li>Tajmeri se uglavnom <b>ne</b> otkazuju: zakazani poslovi, podsetnici, ponovni pokušaji.</li>
        <li>Istek je kratak u odnosu na razmak između javljanja, pa se otkazani ne nagomilaju.</li>
        <li>Tajmera je malo. Kod je kratak, i ceo je iz standardne biblioteke.</li></ul>`],
      ["Koliko da se spava", `
        <p>Petlja koja čeka hoće da zna kada je sledeći istek. Vrh gomile to kaže, ali možda za otkazan tajmer. Tada se program probudi, ne nađe ništa i nastavi da spava. To nije greška, samo uzaludno buđenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek")} pa ${code("pop")}: prvo se pogleda da li je vreme prošlo, jer izvađen zapis bi morao da se vrati.</li>
        <li>${concept("reverse", "<code>Reverse</code>")} okreće poređenje, pa je na vrhu najraniji trenutak.</li></ul>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let records = [], id = 0, now = 0, idle = 0, told = false;
      const live = (r) => due[r.k] === r.at, order = () => [...records].sort((a, b) => less(a, b) || a.id - b.id);
      const snap = ({ hot, look, ...o }) => { const ok = Object.fromEntries(records.map((r) => [r.id, live(r)])); f.push({ keys, now, records: order(), due: { ...due }, out: [...out], right: `zapisa: ${records.length}`, look: (r) => (r.id === hot ? look : ok[r.id] ? "idle" : "ghost"), key: () => "idle", ...o }); };
      snap({ op: -1, top: "na početku", hl: ["heap: BinaryHeap<Reverse<(u64, usize)>>,"], say: `${START} Zapisi u gomili su na slici poređani po trenutku.` });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const was = due[o.set]; due[o.set] = o.at; records.push({ id: id++, k: o.set, at: o.at });
          return snap({ op, hot: id - 1, look: "active", key: (k) => (k === o.set ? "active" : "idle"), top: was == null ? `postavlja se ${L(o.set)}` : `pomera se ${L(o.set)}`, hl: ["self.timers[id] = Some(at);", "self.heap.push(Reverse((at, id)));"], say: `Zapis ${show(records.at(-1))} ulazi u gomilu${was == null ? ", a trenutak se upiše i sa strane." : `. Stari, sa trenutkom ${was}, ostaje unutra i više se ni sa čim ne slaže.`}` });
        }
        if (o.del != null) { const was = due[o.del]; delete due[o.del]; snap({ op, key: (k) => (k === o.del ? "active" : "idle"), top: `otkazuje se ${L(o.del)}`, hl: ["pub fn cancel(&mut self, id: usize) {"], say: `${L(o.del)} je otkazan jednim upisom. ${told ? `Zapis ${show({ k: o.del, at: was })} ostaje u gomili.` : `Zapis ${show({ k: o.del, at: was })} <b>ostaje u gomili</b> do trenutka ${was}, isprekidan na slici, jer se ne zna gde je u njoj.`}` }); told = true; return; }
        now = o.to; let any = false;
        for (;;) {
          const r = order()[0];
          if (!r) { snap({ op, top: `sat ide na ${now}`, hl: ["while let Some(&Reverse((at, id))) = self.heap.peek() {"], say: any ? `Gomila je prazna, pa je sat stigao na ${now}.` : `Gomila je prazna. Sat je sada ${now}, i nema šta da istekne.` }); break; }
          if (r.at > now) { snap({ op, hot: r.id, look: "active", top: `sat ide na ${now}`, hl: ["if at > to {"], say: `Na vrhu je ${show(r)}, a sat je ${now}. ${any ? "Više ništa nije na redu." : "Nije na redu, a svi ostali su još kasniji, pa je jedno poređenje dovoljno."}` }); break; }
          const ok = live(r); any = true;
          snap({ op, hot: r.id, look: ok ? "found" : "compare", key: (k) => (k === r.k ? (ok ? "found" : "compare") : "idle"), top: `sat ide na ${now}`, hl: ["self.heap.pop();", "if self.timers[id] == Some(at) {"], say: ok ? `${show(r)} je na redu i slaže se sa upisanim trenutkom: <b>${L(r.k)} ističe</b>.` : `${show(r)} izlazi sa vrha, ali ${due[r.k] == null ? `${L(r.k)} više nije postavljen` : `${L(r.k)} sada ističe u ${due[r.k]}`}. Zapis se baca.` });
          records = records.filter((x) => x !== r);
          if (ok) { delete due[r.k]; out.push(r); } else idle++;
        }
      });
      const left = records.filter((r) => !live(r)).length;
      snap({ op: ops.length, top: "kraj", key: () => "seen", answer: answer(ops), hl: ["pub fn records(&self) -> usize {"], say: `Isteklo je ono što treba. Kroz gomilu je prošlo i ovoliko otkazanih zapisa: ${idle}${left ? `, a još ih čeka: ${left}` : ""}. Na serveru sa slike iz zadatka takvi su skoro svi.` });
      return f;
    },
    draw: drawList("zapisi u gomili, poređani po trenutku (isprekidani ne važe)"),
  };

  // ---------- 2. uređen skup ----------
  const ordered = {
    id: "skup", tab: "2. BTreeSet", name: "BTreeSet po vremenu", file: "ordered", title: "Uređen skup: otkazan tajmer stvarno izlazi", height: 306,
    time: "O(log n)", space: "O(n)",
    lead: "Parovi (trenutak, tajmer) stoje u uređenom skupu. Otkazivanje nađe par i izbaci ga, pa u skupu nikad nema viška.",
    pro: "Memorija samo za postavljene tajmere; prvi u skupu je uvek stvarni sledeći istek", con: "Svako postavljanje i otkazivanje je spuštanje kroz stablo, i za tajmer koji nikad neće isteći",
    article: [
      ["Ideja", `
        <p>${concept("btreeset", "<code>BTreeSet</code>")} je mapa po vremenu bez vrednosti. Uz trenutak ide i broj tajmera, jer više njih može da ističe istovremeno, a skup dva jednaka elementa čuva kao jedan. Sama mapa ${code("BTreeMap<trenutak, tajmer>")} bi tu tiho izgubila jedan od dva.</p>`],
      ["Šta se plaća", `
        <p>Pomeranje isteka je izbacivanje pa ubacivanje: dva spuštanja od korena, sa poređenjima u svakom čvoru. Na serveru iz zadatka to se dešava pri <b>svakom</b> javljanju svake veze, a red koji se time održava skoro niko ne pročita.</p>`],
      ["Kad je baš ovo pravo", `
        <ul><li>Potreban je tačan sledeći istek, bez uzaludnog buđenja: ${code("first()")}.</li>
        <li>Traži se i nešto drugo po vremenu: šta sve ističe do podneva, koji je najdalji.</li>
        <li>Memorija je važnija od brzine: po tajmeru se troši malo, a otkazani ne ostavljaju ništa.</li></ul>`],
      ["Zašto postoji i niz sa strane", `
        <p>${code("cancel")} dobija samo broj tajmera, a skup je uređen po trenutku. Bez ${code("timers")} bi se par morao tražiti pregledom celog skupa.</p>`],
      ["Zamka", `
        <p>${code("set")} mora prvo da otkaže stari istek. Bez toga bi isti tajmer bio u skupu dvaput, i drugi put bi istekao iako je pomeren.</p>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let walks = 0, now = 0, compared = false, dropped = 0;
      const records = () => Object.entries(due).map(([k, at]) => ({ id: k, k: Number(k), at })).sort(less);
      const snap = ({ hot, look = "active", ...o }) => f.push({ keys, now, records: records(), due: { ...due }, out: [...out], right: `spuštanja: ${walks}`, look: (r) => (r.k === hot ? look : "idle"), key: (k) => (k === hot ? look : "idle"), ...o });
      snap({ op: -1, top: "na početku", hl: ["order: BTreeSet<(u64, usize)>,"], say: `${START} Skup je u svakom trenutku uređen po vremenu.` });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const was = due[o.set];
          if (was != null) { walks++; snap({ op, hot: o.set, look: "compare", top: `pomera se ${L(o.set)}, prvo stari par`, hl: ["self.cancel(id);", "self.order.remove(&(at, id));"], say: `${L(o.set)} je već postavljen za ${was}. Taj par se nađe spuštanjem kroz stablo i izbaci.` }); }
          due[o.set] = o.at; walks++;
          const told = compared; compared ||= records().length > 1;
          return snap({ op, hot: o.set, top: was == null ? `postavlja se ${L(o.set)}` : `pomera se ${L(o.set)}, sada nov par`, hl: ["self.order.insert((at, id));"], say: `Par ${show({ k: o.set, at: o.at })} dolazi na svoje mesto u redu.${told ? "" : records().length > 1 ? " Za to mora da se uporedi sa drugima, bez obzira na to koliko mu je istek daleko." : " Za sada je jedini."}` });
        }
        if (o.del != null) { walks++; snap({ op, hot: o.del, look: "compare", top: `otkazuje se ${L(o.del)}`, hl: ["if let Some(at) = self.timers[id].take() {", "self.order.remove(&(at, id));"], say: `Sa strane piše da ${L(o.del)} ističe u ${due[o.del]}, pa se par ${show({ k: o.del, at: due[o.del] })} nađe i izbaci.${dropped++ ? "" : " Iza njega ne ostaje ništa, ali je i ovo bilo spuštanje kroz stablo."}` }); delete due[o.del]; return; }
        now = o.to; let any = false;
        for (;;) {
          const r = records()[0];
          if (!r) { snap({ op, top: `sat ide na ${now}`, hl: ["while let Some(&(at, id)) = self.order.first() {"], say: `Skup je prazan, a sat je ${now}.` }); break; }
          if (r.at > now) { snap({ op, hot: r.k, top: `sat ide na ${now}`, hl: ["if at > to {"], say: `Prvi je ${show(r)}, a sat je ${now}. ${any ? "Više ništa nije na redu." : "Ništa nije na redu."} Sledeći istek je tačno poznat, jer otkazanih u skupu nema.` }); break; }
          any = true; walks++;
          snap({ op, hot: r.k, look: "found", top: `sat ide na ${now}`, hl: ["self.order.pop_first();", "out.push(id);"], say: `${show(r)} je prvi i vreme mu je prošlo: <b>${L(r.k)} ističe</b>.` });
          delete due[r.k]; out.push(r);
        }
      });
      snap({ op: ops.length, top: "kraj", key: () => "seen", answer: answer(ops), hl: ["pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {"], say: `Spuštanja kroz stablo je bilo ${walks}, a isteklih: ${out.length}. Red je bio potpun sve vreme, i za one koji su otkazani pre nego što je iko pitao za njih.` });
      return f;
    },
    draw: drawList("parovi u skupu, uvek uređeni po trenutku"),
  };

  // ---------- 3. jedan krug ----------
  const CX = 200, CY = 212, RX = 132;
  const onRing = (i, r) => { const a = (i / 10) * 2 * Math.PI - Math.PI / 2; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const wheel = {
    id: "krug", tab: "3. Jedan krug", name: "Jedan krug kanti", file: "wheel", title: "Kazaljka obilazi kante, a tajmer čeka u svojoj", height: 392,
    time: "O(1), a sat O(1 + n / k) po trenutku", space: "O(n + k), k je broj kanti",
    lead: "Kante stoje ukrug, kao brojevi na satu. Tajmer ide u kantu <code>trenutak % k</code>, bez poređenja sa bilo kim, a kazaljka svakog trenutka pređe na sledeću.",
    pro: "Postavljanje i otkazivanje ne zavise od broja tajmera; kad istek staje u jedan krug, nema nijednog suvišnog pogleda", con: "Sat mora da prođe kroz svaki trenutak, i kad se ništa ne dešava; daleki tajmeri se gledaju u svakom krugu",
    article: [
      ["Ideja", `
        <p>To je ${page("data_structures/ring_buffer", "Ring buffer")} u kom mesto znači vreme. Kad bi kanti bilo onoliko koliko i trenutaka, u svakoj bi bili tačno oni koji tada ističu. Pošto toliko mesta nema, trenutak se svede na ostatak pri deljenju, pa se kante posle celog kruga koriste ponovo.</p>`],
      ["Zašto kanta nema samo one koji su na redu", `
        <p>Uz deset kanti, trenuci 34 i 124 imaju isti ostatak, 4. Kad kazaljka stigne na 4, mora da se pogleda svaki tajmer u kanti: ako mu je trenutak baš sadašnji, ističe, a inače čeka neki od sledećih krugova. Daleki tajmer se tako pogleda jednom po krugu.</p>`],
      ["Otkazivanje bez traženja", `
        <p>Uz tajmer piše koji je po redu u svojoj kanti. Izađe kroz ${concept("swap-remove", "<code>swap_remove</code>")}, a onome ko je došao na njegovo mesto ispravi se broj. To je ista evidencija kao ${code("place")} na stranici ${page("data_structures/indexed_heap", "Indexed heap")}, samo bez ikakvog reda koji bi trebalo popravljati.</p>`],
      ["Koliko kanti", `
        <p>Više kanti znači manje suvišnih pogleda, a više memorije i kad tajmera nema. Ako su svi isteci iste dužine i kanti ima bar toliko, svaki tajmer se pogleda samo jednom, i tada od ovoga nema šta prostije. U merenju ih ima 4.096, a istek je 30.000 trenutaka, dakle oko sedam krugova.</p>`],
      ["Gde gubi", `
        <p>Sat ide trenutak po trenutak. Ako je korak mikrosekunda umesto milisekunde, kazaljka pređe hiljadu puta više kanti za isto stvarno vreme, a tajmera nije ništa više. Kad ih je malo, skoro ceo posao je obilazak praznih kanti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja kroz kantu ide unazad, jer ${code("swap_remove")} na upražnjeno mesto dovede poslednjeg, a on je već pogledan.</li>
        <li>${code("at.max(self.now + 1)")}: trenutak koji je već prošao bi čekao ceo krug, ili zauvek. Ovako ističe na sledećem koraku.</li></ul>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let now = 0, steps = 0, extra = 0;
      const snap = (o) => f.push({ keys, now, due: { ...due }, out: [...out], right: "", hot: null, look: "active", key: () => "idle", info: [`pređeno trenutaka: ${steps}`, `pogledano pre vremena: ${extra}`], ...o });
      snap({ op: -1, top: "na početku", hl: ["buckets: Vec<Vec<usize>>,"], say: `${START} Na slici je deset kanti, pa je kanta poslednja cifra trenutka. Kazaljka pokazuje kantu sadašnjeg trenutka.` });
      ops.forEach((o, op) => {
        if (o.set != null) { const was = due[o.set]; due[o.set] = o.at; const b = o.at % 10, others = keys.filter((k) => k !== o.set && due[k] != null && due[k] % 10 === b); return snap({ op, hot: b, key: (k) => (k === o.set ? "active" : "idle"), top: `${was == null ? "postavlja se" : "pomera se"} ${L(o.set)}`, hl: ["(at % self.buckets.len() as u64) as usize", "self.buckets[bucket].push(id);"], say: `${was == null ? "" : `Prvo izlazi iz kante ${was % 10}. `}${o.at} % 10 = ${b}, pa ${L(o.set)} ide u kantu ${b}. ${others.length ? `Tamo je već ${andList(others.map((k) => show({ k, at: due[k] })))}: ista kanta, a trenutak ${others.some((k) => due[k] !== o.at) ? "nije isti" : "je isti"}.` : "Ni sa kim se ne poredi."}` }); }
        if (o.del != null) { const b = due[o.del] % 10; delete due[o.del]; return snap({ op, hot: b, look: "compare", key: (k) => (k === o.del ? "active" : "idle"), top: `otkazuje se ${L(o.del)}`, hl: ["self.buckets[bucket].swap_remove(index);"], say: `Iz trenutka se zna kanta, ${b}, a uz ${L(o.del)} piše koji je po redu u njoj. Izlazi odmah, i kazaljka ga više neće sresti.` }); }
        const from = now; let s = 0, seen = 0, any = false;
        while (now < o.to) {
          now++; steps++; s++;
          const here = keys.filter((k) => due[k] != null && due[k] % 10 === now % 10), fire = here.filter((k) => due[k] === now);
          seen += here.length - fire.length; extra += here.length - fire.length;
          if (!fire.length) continue;
          fire.forEach((k) => { out.push({ k, at: now }); delete due[k]; });
          const stay = here.filter((k) => !fire.includes(k));
          snap({ op, hot: now % 10, look: "found", key: (k) => (fire.includes(k) ? "found" : "idle"), top: `sat ide od ${from} do ${o.to}`, hl: ["self.now += 1;", "if self.timers[id].is_some_and(|t| t.at == self.now) {"], say: `Posle ${count(s, "koraka", "koraka", "koraka")} kazaljka je na ${now}, u kanti ${now % 10}. <b>${andList(fire.map(L))} ${fire.length > 1 ? "ističu" : "ističe"}</b>.${stay.length ? ` ${andList(stay.map((k) => show({ k, at: due[k] })))} ${stay.length > 1 ? "ostaju" : "ostaje"} za kasniji krug.` : ""}${seen > stay.length ? ` Usput je kazaljka zatekla i druge kojima nije vreme, pogleda takvih: ${seen}.` : ""}` });
          s = 0; seen = 0; any = true;
        }
        if (s) snap({ op, hot: now % 10, top: `sat ide od ${from} do ${o.to}`, hl: ["let bucket = self.bucket(self.now);", "self.now += 1;"], say: `${any ? "Dalje se" : "Sat se"} pomera ${count(s, "korak", "koraka", "koraka")}, do ${now}, i svaki je pogled u jednu kantu. Ne ističe ništa${seen ? `, ali su usput pogledani i oni kojima nije vreme, ukupno ${seen} ${plural(seen, "put", "puta", "puta")}` : ""}.` });
      });
      snap({ op: ops.length, top: "kraj", key: () => "seen", answer: answer(ops), hl: ["pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {"], say: `Kazaljka je prešla ${count(steps, "trenutak", "trenutka", "trenutaka")} da bi isteklo ${out.length}. Postavljanja i otkazivanja su bila po jedan upis, ali se prolazak vremena plaća i kad se ništa ne dešava.` });
      return f;
    },
    draw(f, { ops }) {
      const m = [...opsRow(ops, f.op), ...head(f)], here = f.now % 10, [tx, ty] = onRing(here, 66);
      for (let b = 0; b < 10; b++) {
        const [x, y] = onRing(b, RX), [lx, ly] = onRing(b, 86), ks = f.keys.filter((k) => f.due[k] != null && f.due[k] % 10 === b);
        m.push(mark.cell(`b${b}`, x - 36, y - 15, 72, 30, names(ks), { size: 14, state: f.hot === b ? f.look : ks.length ? "idle" : "ghost" }), label(`l${b}`, lx, ly + 5, String(b), { anchor: "middle", size: 13 }));
      }
      m.push(mark.link("hand", CX, CY, tx, ty, { arrow: true, state: "active" }));
      m.push(label("dl", 420, 104, "kada ističe koji tajmer"));
      f.keys.forEach((k, i) => m.push(mark.cell(`k${k}`, 420 + (i % 3) * 104, 118 + Math.floor(i / 3) * 40, 96, 30, `${L(k)} ${f.due[k] ?? "–"}`, { size: 15, state: f.due[k] == null && f.key(k) === "idle" ? "ghost" : f.key(k) })));
      m.push(strong("i0", 420, 272, f.info[0]), strong("i1", 420, 298, f.info[1]), drawOut(f.out, 380));
      return m;
    },
  };

  // ---------- 4. krugovi po ciframa ----------
  const GX = 104, GW = 64, rowY = (l) => 100 + (2 - l) * 46;
  /** Tri reda po deset kanti; `cells[l][d]` je spisak tajmera. */
  function drawLevels(f, y = rowY) {
    const m = Array.from({ length: 10 }, (_, d) => label(`h${d}`, GX + d * GW + 29, y(2) - 8, String(d), { anchor: "middle", size: 12 }));
    for (let l = 2; l >= 0; l--) {
      m.push(label(`n${l}`, 16, y(l) + 21, PLACE[l]));
      for (let d = 0; d < 10; d++) { const ks = f.cells[l][d], key = `${l}${d}`; m.push(mark.cell(`c${key}`, GX + d * GW, y(l), 58, 32, names(ks), { size: 13, state: f.hot[key] ?? (d === digit(f.now, l) ? "seen" : ks.length ? "idle" : "ghost") })); }
    }
    return m;
  }
  const emptyCells = () => [0, 1, 2].map(() => Array.from({ length: 10 }, () => []));
  const levels = {
    id: "nivoi", tab: "4. Krugovi po ciframa", name: "Krugovi po ciframa", file: "levels", title: "Kanta je prva cifra po kojoj se istek razlikuje od sata", height: 356, best: true,
    time: "O(1)", space: "O(n)",
    lead: "Jedan red kanti za jedinice, jedan za desetice, jedan za stotine. Dalek tajmer čeka u gruboj kanti, i tek kad sat stigne do nje prelazi u finiju.",
    pro: "Postavljanje i otkazivanje su nekoliko upisa, za bilo koju daljinu; prazno vreme se preskače", con: "Najviše koda od svih; tabela kanti zauzima mesto i kad tajmera ima samo nekoliko",
    article: [
      ["Ideja", `
        <p>Napiši sadašnji trenutak i trenutak isteka jedan ispod drugog. Prva cifra sleva po kojoj se razlikuju kaže koliko je istek daleko: ako su to stotine, do njega ima još, i dovoljno je zapamtiti koja stotina. Zato je kanta <b>(red cifre, vrednost cifre)</b>.</p>
        <p>U kodu je ${code("BASE")} broj kanti u redu. Na slici je 10, da bi se cifre videle, a u merenju 64, jer tada jedan ${code("u64")} po redu kaže koje kante nisu prazne.</p>`],
      ["Kad se kanta otvara", `
        <p>Kanta „3 u deseticama“ važi za trenutke od 30 do 39. Kad sat dobije baš tu cifru, sa nulom iza nje, svi iz kante se razvrstaju ponovo. Sada im je i ta cifra ista kao na satu, pa se od njega razlikuju tek u nekoj nižoj, i svako ide <b>bar jedan red niže</b>, ili ističe.</p>`],
      ["Zašto je tačno", `
        <p>Važi pravilo: u svakoj zauzetoj kanti je cifra veća od cifre sata u tom redu, a sve cifre levo od nje su iste kao na satu. Sat se zaustavlja na početku svake zauzete kante, pa je nikad ne preskoči. U redu jedinica kanta ima tačno jedan trenutak, i svi u njoj ističu baš tada.</p>
        <p>Test ${code("same_as_scan")} poredi ovo sa prolazom kroz sve tajmere, i sa 2, 10 i 64 kante u redu.</p>`],
      ["Zašto je najniži red uvek prvi", `
        <p>Kante u redu jedinica su sve unutar tekuće desetice, a najbliža kanta desetica počinje tek posle nje. Zato se sledeći događaj nađe bez poređenja trenutaka: prvi red koji nije prazan, a u njemu najmanja cifra. ${code("trailing_zeros")} je nađe jednom naredbom.</p>`],
      ["Složenost", `
        <p>Tajmer se premesti najviše jednom po redu. Istek posle 30.000 trenutaka je, uz 64 kante u redu, najčešće u trećem, pa su do isteka dva premeštanja, a otkazani ih uglavnom ne dočekaju. Broj redova je broj cifara najvećeg ${code("u64")}, za osnovu 64 jedanaest. Zato nijedan istek nije predalek, što potvrđuje test ${code("any_distance")}.</p>`],
      ["Prazno vreme", `
        <p>${code("wake")} je trenutak pre kog nijedna kanta ne dolazi na red. Dok je sat ispred njega, ${code("advance")} je jedno poređenje. Posle otkazivanja ${code("wake")} može da bude raniji nego što treba; tada se samo jednom izračuna iznova.</p>`],
      ["Kanta kao spisak", `
        <p>Uz svaki tajmer piše ko je pre i ko posle njega u istoj kanti, pa otkazivanje poveže ta dva suseda i gotovo. To je dvostruko povezana lista, sa brojevima umesto pokazivača, kao u ${page("data_structures/lru_cache", "LRU cache")}. Kante zato nemaju svoju memoriju, i posle ${code("new")} se više ništa ne zauzima. Slika je u tabu „Dublje“.</p>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = [], cells = emptyCells(); let now = 0, moved = 0, toldCancel = false, toldOpen = false, toldIdle = false; const toldPlace = [0, 0];
      const snap = (o) => f.push({ keys, now, due: { ...due }, out: [...out], cells: cells.map((r) => r.map((c) => [...c])), right: `premeštanja: ${moved}`, hot: {}, key: () => "idle", ...o });
      const put = (k) => { const l = levelOf(now, due[k]), d = digit(due[k], l); cells[l][d].push(k); return [l, d]; };
      const drop = (k) => { for (let l = 0; l < 3; l++) for (let d = 0; d < 10; d++) if (cells[l][d].includes(k)) { cells[l][d] = cells[l][d].filter((x) => x !== k); return [l, d]; } };
      snap({ op: -1, top: "na početku", hl: ["heads: Vec<u32>,"], say: `${START} Osenčene kante su cifre sadašnjeg trenutka, za sada same nule.` });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const was = due[o.set]; if (was != null) drop(o.set);
          due[o.set] = o.at; const [l, d] = put(o.set);
          return snap({ op, hot: { [`${l}${d}`]: "active" }, key: (k) => (k === o.set ? "active" : "idle"), top: `${was == null ? "postavlja se" : "pomera se"} ${L(o.set)}: ${o.at}`, hl: ["while mine / BASE != clock / BASE {", "let digit = mine % BASE;"], say: `${was == null ? "" : `${L(o.set)} izlazi iz stare kante. `}Istek je ${o.at}, a sat ${now}. Prvi put se razlikuju u ${PLACE_IN[l]}, pa ${L(o.set)} ide u taj red, u kantu <b>${d}</b>. ${l ? `${toldPlace[1]++ ? "Na red će doći" : "Tačan trenutak za sada nije važan: na red će doći"} kad sat stigne do ${Math.floor(o.at / pow(l)) * pow(l)}.` : toldPlace[0]++ ? "" : "U redu jedinica kanta je tačan trenutak."}` });
        }
        if (o.del != null) { const [l, d] = drop(o.del); delete due[o.del]; snap({ op, hot: { [`${l}${d}`]: "compare" }, key: (k) => (k === o.del ? "active" : "idle"), top: `otkazuje se ${L(o.del)}`, hl: ["self.timers[id].bucket = NONE;"], say: `${L(o.del)} izlazi iz svoje kante, i niko drugi se ne pomera. ${toldCancel ? "" : l ? `Nikad nije ni stigao do jedinica: ${l === 2 ? "sav posao oko desetica i jedinica" : "posao oko jedinica"} je za njega izostao.` : "Bio je već u redu jedinica, dakle blizu isteka."}` }); toldCancel = true; return; }
        const from = now, top = `sat ide od ${from} do ${o.to}`; let any = false;
        for (;;) {
          const l = cells.findIndex((r) => r.some((c) => c.length));
          if (l < 0) break;
          const d = cells[l].findIndex((c) => c.length), start = (Math.floor(now / pow(l)) - digit(now, l) + d) * pow(l);
          if (start > o.to) break;
          const jump = start - now; now = start; any = true;
          const ids = cells[l][d]; cells[l][d] = [];
          const fire = ids.filter((k) => due[k] === now), rest = ids.filter((k) => due[k] !== now), hot = { [`${l}${d}`]: fire.length && !rest.length ? "found" : "active" };
          const went = rest.map((k) => { moved++; const [a, b] = put(k); hot[`${a}${b}`] = "compare"; return `${show({ k, at: due[k] })} u ${PLACE[a]}, kanta ${b}`; });
          fire.forEach((k) => { out.push({ k, at: now }); delete due[k]; });
          snap({ op, hot, key: (k) => (fire.includes(k) ? "found" : rest.includes(k) ? "compare" : "idle"), top, right: `premeštanja: ${moved}`, hl: ["self.now = self.wake;", ...(rest.length ? ["self.place(id, at);"] : []), ...(fire.length ? ["out.push(id as usize);"] : [])], say: `Prva zauzeta kanta je ${d} u ${PLACE_IN[l]}, pa sat ide pravo na ${start}${jump > 1 ? `, preko ${count(jump - 1, "praznog trenutka", "prazna trenutka", "praznih trenutaka")}` : ""}. ${fire.length ? `<b>${andList(fire.map(L))} ${fire.length > 1 ? "ističu" : "ističe"}</b>. ` : ""}${rest.length ? `Cifra se sada slaže sa satom, pa silazi: ${went.join("; ")}.${toldOpen ? "" : " Razvrstavaju se samo oni koji nisu otkazani."}` : ""}` });
          toldOpen ||= rest.length > 0;
        }
        if (now < o.to || !any) { now = o.to; const wait = Object.keys(due).length; snap({ op, top, hl: ["self.now = self.now.max(to);"], say: `${any ? "Dalje do" : "Do"} ${o.to} nema nijedne zauzete kante koja bi se otvorila, pa sat samo dobije novu vrednost. ${!wait ? "Niko više ne čeka." : toldIdle ? "" : "Kante se ne pomeraju: svi koji čekaju i dalje se od sata razlikuju u istoj cifri kao pre."}` }); toldIdle ||= wait > 0; }
      });
      snap({ op: ops.length, top: "kraj", key: () => "seen", answer: answer(ops), hl: ["pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {"], say: `Isteklih: ${out.length}, premeštanja između redova: ${moved}. Nijedna dva tajmera nisu upoređena među sobom, a prazni trenuci nisu ni pogledani.` });
      return f;
    },
    draw: (f, { ops }) => [...opsRow(ops, f.op), ...head(f), ...drawLevels(f, (l) => rowY(l)), label("dl", 16, 262, "kada ističe koji tajmer"), ...byKey(f.keys, 272, f.due, f.key), drawOut(f.out, 344)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["heap", "gomila"], ["ordered", "BTreeSet"], ["wheel", "jedan krug"], ["levels", "krugovi po ciframa"]];
  const compare = {
    nLabel: "broj postavljenih tajmera",
    layouts: [["server", "stalno pomeranje isteka"], ["gust", "isto, sat u mikrosekundama"], ["isticu", "svi isteknu"]],
    benchNote: "Nanosekunde. <b>Stalno pomeranje</b>: n veza sa istekom od 30.000 trenutaka (30 s u milisekundama), svaka se u proseku javi jednom u 1.000; vreme po javljanju, a to je pomeranje sata i nov istek. <b>Mikrosekunde</b>: isto stvarno vreme, a trenutaka 1.000 puta više. <b>Svi isteknu</b>: istek je nasumičan, do 30.000, niko ne otkazuje, sat ide trenutak po trenutak; vreme po isteklom. Jedan krug ima 4.096 kanti, a krugovi po ciframa 64 po redu. Medijana do 15 krugova merenja od po najmanje 8 ms, <code>cargo run --release</code>, svako u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: krugovi po ciframa",
    verdict(bench, num) {
      const K = 10000, B = 100000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), one = (x) => num(x < 100 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${one(other / mine)} puta brži` : mine / other >= 1.1 ? `${one(mine / other)} puta sporiji` : "otprilike jednako brzi");
      const s = at(bench.server, B), sk = at(bench.server, K), g = at(bench.gust, K), g10 = at(bench.gust, 10), e = at(bench.isticu, 10), ek = at(bench.isticu, B), mem = at(bench.memorija, B), mem10 = at(bench.memorija, 10);
      const row = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const titles = Object.fromEntries(compare.layouts), lost = compare.layouts.flatMap(([key]) => bench[key].flatMap((x) => NAMES.filter(([k]) => k !== "levels" && x[k] * 1.1 < x.levels).map(([k, name]) => `${name} u rasporedu „${titles[key]}“, n = ${num(x.n)}: ${t(x[k])} prema ${t(x.levels)}`)));
      return `<p>Kad se istek stalno pomera, a skoro nikad ne dočeka, najvažnije je da postavljanje i otkazivanje ne uređuju ništa. Sa ${num(B)} veza krugovi po ciframa troše ${t(s.levels)} po javljanju: ${versus(s.levels, s.heap)} su od gomile (${t(s.heap)}) i ${versus(s.levels, s.ordered)} od uređenog skupa (${t(s.ordered)}).</p>
        <table><thead><tr><th></th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row(`pomeranje isteka, n = ${num(K)}`, sk, t)}${row(`isto, sat u µs, n = ${num(K)}`, g, t)}${row(`isto, sat u µs, n = 10`, g10, t)}${row(`svi isteknu, n = ${num(B)}`, ek, t)}${row(`svi isteknu, n = 10`, e, t)}${row(`bajtova po tajmeru, n = ${num(B)}`, mem, r)}${row("bajtova po tajmeru, n = 10", mem10, r)}</tbody></table>
        <ul><li><b>Gust sat, a malo tajmera:</b> tu jedan krug propada. Sa 10 veza i mikrosekundama troši ${t(g10.wheel)} po javljanju, skoro sve na prazne kante, a krugovi po ciframa ${t(g10.levels)}, jer prazno vreme preskaču.</li>
        <li><b>Gde izabrano gubi u vremenu:</b> ${lost.length ? `${lost.join("; ")}.` : "u ova tri rasporeda ni na jednoj veličini nije sporije od nekog drugog za više od 10 %."} Kad svi isteknu, a tajmera ima 10, prema gomili su krugovi ${versus(e.levels, e.heap)}: gotovo sve vreme odlazi na trenutke u kojima se ništa ne dešava, a tu oba rade po jedno poređenje.</li>
        <li><b>Gde izabrano gubi u memoriji:</b> sa 10 tajmera troši ${r(mem10.levels)} bajtova po tajmeru, a skup ${r(mem10.ordered)}, jer tabela od 704 kante postoji i kad je prazna. Sa ${num(B)} je obrnuto: ${r(mem.levels)} prema ${r(mem.ordered)}.</li>
        <li><b>Gde je prostije bolje:</b> ako se tajmeri ne otkazuju, ili ih je nekoliko desetina, uzmi ${code("BinaryHeap")}. Kod je tri puta kraći, a razlika se neće osetiti.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija gomile raste sa brojem veza iz dva razloga: put kroz nju je sve duži, a sa njom raste i broj otkazanih zapisa koji čekaju, pa ih sve manje staje u keš. Skup nema otkazanih, ali svaki nov istek plaća punim spuštanjem.</p>
        <p>Kod jednog kruga linija prvo <b>pada</b>. Pomeranje sata košta isto bez obzira na broj veza, pa se sa više javljanja u istom vremenu deli na više njih. Kad veza ima malo, plaća se samo prolazak vremena.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>tajmeri</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>program je već na <code>tokio</code>-u</td><td>${code("tokio::time::timeout")}; ispod je baš ova struktura</td></tr>
        <tr><td>malo ih je, ili se skoro nikad ne otkazuju</td><td>${code("BinaryHeap")}</td></tr>
        <tr><td>treba tačan sledeći istek ili pregled po vremenu</td><td>${code("BTreeSet")} parova</td></tr>
        <tr><td>svi isteci su iste dužine</td><td>${concept("vecdeque", "<code>VecDeque</code>")}: novi uvek ide na kraj, pa je red sam po sebi uređen, a otkazani se preskoče kad dođu na početak</td></tr>
        <tr><td>mnogo ih je, različitih dužina, i većina se otkaže</td><td>krugovi po ciframa</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>gomila</th><th>BTreeSet</th><th>jedan krug</th><th>krugovi po ciframa</th></tr></thead><tbody>
        <tr><td>istek za godinu dana</td><td>radi, a otkazan zapis čeka godinu dana</td><td>radi</td><td>gleda se u svakom krugu</td><td>stoji u gruboj kanti</td></tr>
        <tr><td>koliko sme da se spava</td><td>vrh, možda otkazan</td><td>tačno, ${code("first()")}</td><td>obilazak kanti do prve zauzete</td><td>${code("wake")}, možda ranije nego što treba</td></tr>
        <tr><td>istekli istog trenutka, redom postavljanja</td><td>dodaj redni broj u zapis</td><td>dodaj redni broj u par</td><td colspan="2">uredi ih kad isteknu</td></tr>
        <tr><td>dovoljna je tačnost od desetinke</td><td colspan="2">ništa se ne menja</td><td colspan="2">trenutak podeli sa 100, zaokruženo naviše</td></tr>
        <tr><td>tajmeri se stalno dodaju i nestaju</td><td colspan="4">brojeve izdaje ${page("data_structures/slab_generations", "slab sa generacijama")}, da stari ključ ne otkaže tuđ tajmer</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema tajmere ove vrste. <code>tokio</code> ispod ${code("sleep")} i ${code("timeout")} drži šest krugova po 64 kante, sa trenutkom od jedne milisekunde, i za svaki krug jedan ${code("u64")} sa zauzetim kantama (izvorni kod verzije 1.54). Isto to kao samostalna struktura je ${code("DelayQueue")} iz paketa <code>tokio-util</code>, u kom zapisi stoje u slabu. Nijedan nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Gomila sa evidencijom mesta.</b> Otkazan zapis stvarno izlazi, u O(log n). Napravljena je na stranici ${page("data_structures/indexed_heap", "Indexed heap")}, i bolja je od lenjog brisanja kad je izmena mnogo; za ovaj posao nije merena.</li>
        <li><b>Provera pri isteku.</b> Kad se istek samo produžava, tajmer može da ostane gde je, a da se uz vezu upiše samo vreme poslednjeg javljanja. Kad istekne, pogleda se to vreme i tajmer se po potrebi postavi ponovo. Radi uz svaku od ove četiri strukture. Nije mereno ovde.</li>
        <li><b>Bez premeštanja.</b> Tajmer ostane u gruboj kanti i istekne kad ona dođe na red, sa manjom tačnošću. Dovoljno kad je istek samo zaštita, a ne raspored.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const cellsAt = (now, at) => { const c = emptyCells(); if (at != null) { const l = levelOf(now, at); c[l][digit(at, l)].push(0); } return c; };
  const miniY = (l) => 74 + (2 - l) * 46;
  const chain = (list, o) => ({ list, ...o });
  const figures = {
    "Blizu, a u gruboj kanti": {
      label: "Sat je na 97, a tajmer a ističe u 103", height: 230,
      frames: () => [
        { now: 97, at: 103, say: "Do isteka ima samo šest trenutaka, a tajmer je ipak u <b>stotinama</b>: 097 i 103 se razlikuju već u prvoj cifri. Red ne meri razliku u trenucima, nego koja cifra sata mora prva da se promeni." },
        { now: 99, at: 103, say: "Sat ide na 98, pa na 99. Nijedna zauzeta kanta se ne otvara, i ništa se ne premešta." },
        { now: 100, at: 103, hot: { 21: "active", "03": "compare" }, say: "Sa 99 na 100 menjaju se sve tri cifre. Otvara se kanta 1 u stotinama. Sada su 100 i 103 isti i u stotinama i u deseticama, pa a ide pravo u <b>jedinice</b>, preskačući red." },
        { now: 103, at: null, hot: { "03": "found" }, say: "Kanta 3 u jedinicama je tačan trenutak, i a ističe. Zbog takvih prelaza jedan jedini korak sata može da premesti mnogo tajmera odjednom, ali svaki od njih najviše jednom po redu." },
      ],
      draw: (f) => [strong("t", 16, 24, `sat: ${String(f.now).padStart(3, "0")}`), strong("u", W - 16, 24, f.at == null ? "a je istekao" : "a ističe: 103", { anchor: "end" }), ...drawLevels({ now: f.now, cells: cellsAt(f.now, f.at), hot: f.hot ?? { 21: "active" } }, miniY)],
    },
    "Izlazak iz sredine kante": {
      label: "Kanta sa tri tajmera; otkazuje se srednji", height: 210,
      frames: () => [
        chain([["c", "–", "b"], ["b", "c", "a"], ["a", "b", "–"]], { say: "U kanti su tri tajmera. Kanta pamti samo prvog, a svaki tajmer broj prethodnog i sledećeg. Zapisi stoje u nizu po broju tajmera, pa se do svakog dolazi bez hodanja kroz kantu." }),
        chain([["c", "–", "b"], ["b", "c", "a"], ["a", "b", "–"]], { hot: 1, say: "Otkazuje se b. Njegov zapis se čita direktno, i iz njega se vidi ko su mu susedi: <b>c</b> pre i <b>a</b> posle." }),
        chain([["c", "–", "a"], ["b", "", ""], ["a", "c", "–"]], { hot: 1, cut: true, say: "Dva upisa: c dobija novog sledećeg, a a novog prethodnog. Ma koliko tajmera bilo u kanti, promenjena su samo ta dva." }),
        chain([["c", "–", "a"], ["b", "", ""], ["a", "c", "–"]], { cut: true, done: true, say: "Da je otkazan prvi, promenila bi se i sama kanta. A da je bio jedini, kanta bi ostala prazna, i njen bit bi se ugasio, da je <code>advance</code> više ne gleda." }),
      ],
      draw(f) {
        const X = (i) => 170 + i * 190, m = [mark.cell("k", 20, 66, 90, 44, "kanta", { size: 15, state: "idle" }), mark.link("k0", 112, 88, X(0) - 3, 88, { arrow: true })];
        f.list.forEach(([n, prev, next], i) => { const out = f.cut && n === "b"; m.push(mark.cell(`t${n}`, X(i), 66, 110, 44, n, { size: 18, state: out ? "ghost" : f.hot != null && !out && Math.abs(i - f.hot) === 1 && f.cut ? "found" : f.hot === i ? "active" : f.done ? "seen" : "idle" }), label(`p${n}`, X(i) + 55, 134, out ? "nije ni u jednoj kanti" : `pre: ${prev}`, { anchor: "middle", size: 13 })); if (!out) m.push(label(`q${n}`, X(i) + 55, 154, `posle: ${next}`, { anchor: "middle", size: 13 })); });
        if (f.cut) m.push(mark.arc("ca", X(0) + 55, X(2) + 55, 64, { state: "found", lift: 30 }));
        else m.push(mark.link("l0", X(0) + 113, 88, X(1) - 3, 88, { arrow: true }), mark.link("l1", X(1) + 113, 88, X(2) - 3, 88, { arrow: true }));
        return m;
      },
    },
  };
  const deep = {
    title: "Timing wheel: koliko reda je dovoljno za vreme",
    figures,
    article: [
      ["Čemu služi", `
        <p>Istek veze ili zahteva, ponovno slanje poruke ako potvrda ne stigne, brisanje iz keša posle nekog vremena. Zajedničko im je da ih ima mnogo, da su isteci grubi, i da se posao za koji su postavljeni najčešće obavi pre njih.</p>
        <p>Kako se istek i ponovni pokušaji slažu u celinu, pokazuje ${page("architecture/circuit_breaker", "Circuit breaker")}.</p>`],
      ["Uređivanje po ciframa, ali lenjo", `
        <p>Kad se brojevi razvrstaju prvo po stotinama, pa svaka grupa po deseticama, pa po jedinicama, dobije se potpun red, bez ijednog međusobnog poređenja. Ovde se radi isto, samo se sledeća podela <b>odlaže</b> dok vreme ne stigne do grupe. Otkazani dotle odu, pa se njihove preostale podele nikad ne urade.</p>`],
      ["Blizu, a u gruboj kanti", `
        <p>Pravilo „prva cifra koja se razlikuje“ nije isto što i „koliko je daleko“. Slika pokazuje slučaj koji zbunjuje kad se struktura piše prvi put. Nije greška: tajmer se premesti čim sat pređe granicu, a to je pre njegovog isteka.</p>`],
      ["Izlazak iz sredine kante", `
        <p>Kante su spiskovi, jer se iz njih stalno izlazi iz sredine. Jedan krug, u trećoj sceni, isti posao radi sa ${code("Vec")}-om i mestom u njemu. Razlika je u memoriji: ${code("Vec")} po kanti zadrži prostor za najviše tajmera koliko ih je tu ikad bilo, a u gruboj kanti ih ume da bude mnogo. Veze staju u sam zapis tajmera, i ne zavise od toga kako su raspoređeni.</p>`],
      ["Sat koji kasni", `
        <p>Petlja koja poziva ${code("advance")} može da zakasni, jer je radila nešto drugo. Tada ${code("to")} preskoči mnogo trenutaka odjednom. Struktura to podnosi: kante se otvaraju redom, i sve što je trebalo da istekne izlazi po vremenu. Onaj ko poziva ipak treba da zna da istek nije <b>tačan</b> trenutak, nego najraniji u kom može da se dogodi.</p>
        <p>Za trenutak se koristi vreme od pokretanja, iz ${code("Instant")}, a ne datum sa zida. Datum može da se pomeri unazad, a sve ovde računa na to da vreme samo raste.</p>`],
      ["Analogija", `
        <p>Rokovnik. Obaveza za sledeću godinu ide na poslednju stranu, samo sa godinom. Kad dođe januar, takve se prepišu po mesecima, a prvog u mesecu po danima. Ono što je u međuvremenu otkazano niko ne prepisuje.</p>`],
      ["Kako se implementira", `
        <ol><li>Izaberi trenutak: milisekunda je obično sitnija nego što istek traži.</li>
        <li>Napravi redove od po 64 kante, i po jedan ${code("u64")} za zauzete.</li>
        <li>Red i kantu računaj na jednom mestu, iz sata i isteka, i nigde drugde.</li>
        <li>${code("advance")} piši kao petlju „nađi sledeću zauzetu kantu, pomeri sat, otvori je“, a ne trenutak po trenutak.</li>
        <li>Testiraj sa malom osnovom, na primer 2: tada redova ima 64, i svaki prelaz između njih se stalno dešava.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> otkazivanje je jednako jeftino za svaki tajmer, i ne ostavlja trag.</li>
        <li><b>Za:</b> posle pravljenja nema zauzimanja memorije, pa ni iznenadnog prepisivanja velikog niza.</li>
        <li><b>Protiv:</b> prelaz preko velike cifre premešta sve iz jedne kante odjednom, pa pojedinačan ${code("advance")} može da potraje.</li>
        <li><b>Protiv:</b> ne ume da kaže ko je drugi po redu, ni šta sve ističe do nekog trenutka.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/binary_heap", "Binary heap")}</b> i <b>${page("data_structures/indexed_heap", "Indexed heap")}</b>: red po važnosti koja nije vreme, pa ne raste sama.</li>
        <li><b>${page("data_structures/ring_buffer", "Ring buffer")}</b>: isti račun sa ostatkom, gde mesto znači redosled dolaska.</li>
        <li><b>${page("data_structures/slab_generations", "Slab with generations")}</b>: odakle brojevi tajmera, i zašto stari broj ne sme da otkaže tuđ.</li>
        <li><b>${page("data_structures/bitset", "Bitset")}</b>: zauzete kante kao bitovi, i skok na prvi upaljen.</li>
        <li>Krugove, i sa jednim i sa više nivoa, opisali su George Varghese i Tony Lauck; na njihov rad se poziva i izvorni kod <code>tokio</code>-a.</li>
        <li><a href="../van_emde_boas/index.html"><b>Van Emde Boas tree</b></a>: bitovi u nivoima, kad treba skočiti na sledeći zauzet broj.</li></ul>`],
    ],
  };

  LC.start({
    title: "Timing wheel", group: "Queues", home: "data_structures/index.html", strict: true,
    summary: "Mnogo isteka od kojih se većina otkaže: tajmer čeka u kanti po najvišoj cifri koja se razlikuje od sata, a finije se razvrstava tek kad se vreme približi.",
    input: {
      fields: [{ id: "ops", label: "redom: b:37 postavi istek, -b otkaži, >35 pomeri sat", size: 62 }],
      presets: [
        { label: "Dva reda niže do isteka", values: { ops: "a:4 b:37 c:34 d:124 -a >30 -b e:38 >35 f:120 -e >124" } },
        { label: "Svako javljanje pomera istek", values: { ops: "a:30 b:32 >5 a:35 >12 a:42 >20 a:50 >33 a:63 >40" } },
        { label: "Ista kanta, različiti krugovi", values: { ops: "a:14 b:24 c:104 d:14 >14 >24 >104" } },
        { label: "Blizu, a preko granice stotine", values: { ops: "a:97 b:103 >96 c:101 -a >100 >103" } },
        { label: "Dugo se ništa ne dešava", values: { ops: "a:900 b:905 >450 -a >899 >905" } },
      ],
      parse(v) {
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          let m = /^>(\d{1,3})$/.exec(s);
          if (m) return { to: Number(m[1]) };
          m = /^[-−–]([a-g])$/.exec(s);
          if (m) return { del: LETTERS.indexOf(m[1]) };
          m = /^([a-g]):(\d{1,3})$/.exec(s);
          if (!m) throw new Error(`„${s}“ nije ni istek (b:37), ni otkazivanje (-b), ni sat (>35). Tajmeri su slova od a do g.`);
          return { set: LETTERS.indexOf(m[1]), at: Number(m[2]) };
        });
        if (ops.length < 3 || ops.length > MOST) throw new Error(`Za prikaz treba od 3 do ${MOST} operacija.`);
        let now = 0; const live = new Map();
        for (const o of ops) {
          if (o.to != null) { if (o.to <= now) throw new Error(`Sat je već na ${now}, pa >${o.to} ne pomera ništa.`); now = o.to; for (const [k, t] of [...live]) if (t <= now) live.delete(k); }
          else if (o.del != null) { if (!live.has(o.del)) throw new Error(`Tajmer ${L(o.del)} u tom trenutku nije postavljen, pa nema šta da se otkaže.`); live.delete(o.del); }
          else { if (o.at <= now) throw new Error(`Istek ${opText(o)} je u prošlosti: sat je već na ${now}.`); live.set(o.set, o.at); }
        }
        if (!ops.some((o) => o.set != null)) throw new Error("Bar jedan tajmer treba da se postavi, na primer a:14.");
        if (ops.filter((o) => o.set != null).length > SETS) throw new Error(`Za prikaz najviše ${SETS} postavljanja.`);
        if (!ops.some((o) => o.to != null)) throw new Error("Bar jednom treba pomeriti sat, na primer >20.");
        return { ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), far = [12, 60, 300][below(3)], many = 1 + below(7), ops = []; let now = 0, sets = 0; const live = new Map();
        const set = () => { const k = below(many), at = Math.min(FAR, now + 1 + below(far)); live.set(k, at); sets++; ops.push({ set: k, at }); };
        const go = () => { now += 1 + below(Math.ceil(far / 2)); ops.push({ to: now }); for (const [k, t] of [...live]) if (t <= now) live.delete(k); };
        set();
        for (let left = 1 + below(MOST - 3); left > 0 && now < 600; left--) {
          const dice = rnd();
          if (live.size && dice < 0.2) { const k = [...live.keys()][below(live.size)]; live.delete(k); ops.push({ del: k }); }
          else if (dice < 0.65 && sets < SETS) set(); else go();
        }
        go();
        return { ops };
      },
      /** Nezavisno od scena: za svako postavljanje se pogleda ko ga prvi prekida, otkazivanje ili sat. */
      valid({ ops }, ans) {
        const out = [], rest = [];
        ops.forEach((o, i) => {
          if (o.set == null) return;
          const next = ops.slice(i + 1).find((x) => x.set === o.set || x.del === o.set || (x.to != null && x.to >= o.at));
          if (!next) rest.push([o.at, o.set]); else if (next.to != null) out.push([o.at, o.set]);
        });
        const text = (a) => a.sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([t, k]) => `${L(k)} ${t}`).join(", ") || "ništa";
        return ans === `isteklo: ${text(out)}; čeka: ${text(rest)}`;
      },
    },
    scenes: [task, heap, ordered, wheel, levels], compare, deep,
  });
})();
