// State (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const ACTIONS = ["plati", "pošalji", "otkaži"], FN = { plati: "pay", pošalji: "ship", otkaži: "cancel" }, ACT = { plati: "Pay", pošalji: "Ship", otkaži: "Cancel" };
  const NAME = { New: "nova", Paid: "plaćena", Shipped: "poslata", Canceled: "otkazana" };
  const STATES = Object.keys(NAME);
  // Ista tabela prelaza kao u src/machine.rs; čega nema, to je odbijeno.
  const NEXT = { New: { plati: "Paid", otkaži: "Canceled" }, Paid: { pošalji: "Shipped", otkaži: "Canceled" }, Shipped: {}, Canceled: {} };
  const full = (s) => NAME[s.id] + (s.refund ? " uz povraćaj" : "");
  /** Stanje pre prve radnje i posle svake: { id, refund, refused, ok }. */
  const trail = (actions) => actions.reduce((out, a) => {
    const s = out.at(-1), to = NEXT[s.id][a];
    out.push(to ? { id: to, refund: to === "Canceled" && s.id === "Paid", refused: s.refused, ok: true } : { ...s, refused: s.refused + 1, ok: false });
    return out;
  }, [{ id: "New", refund: false, refused: 0, ok: true }]);
  const answer = (s) => `${full(s)}, odbijeno: ${s.refused}`;
  const chips = (actions, at) => actions.map((a, i) => mark.cell(`a${i}`, 24 + i * 86, 16, 78, 28, a, { size: 13, round: true, state: i === at ? "active" : i < at ? "seen" : "idle" }));

  // ---------- 0. zadatak ----------
  const G = { New: { x: 30, y: 74, w: 150, h: 52 }, Paid: { x: 305, y: 74, w: 150, h: 52 }, Shipped: { x: 580, y: 74, w: 150, h: 52 }, Canceled: { x: 305, y: 180, w: 150, h: 52 } };
  const EDGES = [["New", "Paid", "plati"], ["Paid", "Shipped", "pošalji"], ["New", "Canceled", "otkaži"], ["Paid", "Canceled", "otkaži"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Porudžbina koja ne sme svuda", height: 352,
    lead: "Porudžbina se plaća, šalje i otkazuje. Ista radnja je čas dozvoljena, čas besmislena: zavisi od toga dokle je porudžbina stigla.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je niz radnji <code>plati</code>, <code>pošalji</code> i <code>otkaži</code>, u bilo kom redosledu. Nova porudžbina može da se plati ili otkaže, plaćena da se pošalje ili otkaže, a poslata i otkazana su gotove. Otkazivanje plaćene porudžbine povlači povraćaj novca. Radnja koja nije dozvoljena ne menja ništa, samo se broji kao odbijena.</p>
        <p>Izlaz je stanje na kraju i broj odbijenih, na primer <code>otkazana uz povraćaj, odbijeno: 2</code>.</p>`],
      ["Zašto radnje stižu bilo kojim redom", `
        <p>Dugme „pošalji“ je možda sakriveno dok porudžbina nije plaćena, ali zahtev može da stigne i sa stare stranice, dvaput, ili posle otkazivanja iz drugog prozora. Porudžbina zato sama mora da zna šta prima.</p>`],
      ["Koliko ima pravila", `
        <p>Četiri stanja puta tri radnje je dvanaest pitanja, a samo četiri imaju odgovor „da“. Preostalih osam su jednako važna pravila, ali ih niko ne zapiše dok se ne desi šteta. Zato se na poslednjoj slici vide sva polja, a ne samo strelice.</p>`],
    ],
    frames({ actions }) {
      const t = trail(actions), f = [{ at: -1, s: t[0], say: "Kutije su četiri stanja, a strelice su jedine dozvoljene radnje. Nova porudžbina čeka uplatu." }];
      actions.forEach((a, i) => {
        const s = t[i + 1], from = t[i];
        f.push({ at: i, s, from: s.ok ? from.id : null, edge: s.ok ? `${from.id}${s.id}` : null, no: s.ok ? null : a, say: s.ok
          ? `${code(a)} je dozvoljeno: ${NAME[from.id]} porudžbina postaje ${NAME[s.id]}.${s.refund ? " Pošto je bila plaćena, novac se vraća." : ""}`
          : `${code(a)} se odbija: iz stanja „${NAME[s.id]}“ ta strelica ne postoji. Odbijenih je sada ${code(s.refused)}.` });
      });
      const s = t.at(-1);
      f.push({ at: actions.length, s, table: 1, say: `Strelice pokazuju samo ono što sme. Kad se svako stanje ukrsti sa svakom radnjom, pitanja je ${code("4 × 3 = 12")}, i na 8 odgovor je „ne“.` });
      f.push({ at: actions.length, s, table: 2, answer: answer(s), say: "Novo stanje, na primer „vraćena“, donosi još tri pitanja, a svaka nova radnja po jedno za svako stanje. Tražimo oblik u kome ni jedno od njih ne može da ostane bez odgovora." });
      return f;
    },
    draw(f, { actions }) {
      const m = chips(actions, f.at);
      for (const id of STATES) m.push(...box(id, G[id], NAME[id], { size: 15, lines: id === "Canceled" && f.s.id === id ? [f.s.refund ? "novac se vraća" : "bez povraćaja"] : [], state: f.s.id === id ? (f.no ? "compare" : "active") : f.from === id ? "seen" : "idle" }));
      for (const [a, b, l] of EDGES) m.push(...wire(`${a}${b}`, G[a], G[b], { label: l, labelSize: 13, labelDy: a === b || l !== "otkaži" ? -8 : 4, state: f.edge === a + b ? "active" : "idle" }));
      if (f.no) { const g = G[f.s.id]; m.push(mark.text("no", g.x + g.w / 2, f.s.id === "Canceled" ? g.y + g.h + 20 : g.y - 8, `${f.no}: ne`, { anchor: "middle", size: 13, cls: "strong" })); }
      if (f.table) {
        const cols = f.table > 1 ? [...STATES, "vraćena"] : STATES;
        ACTIONS.forEach((a, r) => {
          m.push(mark.text(`tr${r}`, 30, 279 + r * 28, a, { size: 13 }));
          cols.forEach((c, k) => { const yes = NEXT[c]?.[a]; m.push(mark.cell(`t${r}_${k}`, 108 + k * 126, 262 + r * 28, 118, 24, !NEXT[c] ? "?" : yes ? `${NAME[yes]}` : "ne", { size: 12, state: !NEXT[c] ? "compare" : yes ? "active" : "seen" })); });
        });
        cols.forEach((c, k) => m.push(mark.text(`th${k}`, 167 + k * 126, 254, NAME[c] ?? c, { anchor: "middle", size: 12, cls: "strong" })));
      }
      return m;
    },
  };

  // ---------- 1. zastavice ----------
  const flagName = (o) => (o.shipped ? "poslata" : o.canceled && o.paid ? "otkazana uz povraćaj" : o.canceled ? "otkazana" : o.paid ? "plaćena" : "nova");
  const flagTrail = (actions) => actions.reduce((out, a) => {
    const o = out.at(-1), k = { plati: "paid", pošalji: "shipped", otkaži: "canceled" }[a];
    const ok = a === "plati" ? !o.paid : a === "pošalji" ? o.paid && !o.shipped : !o.shipped && !o.canceled;
    out.push(ok ? { ...o, [k]: true, ok, set: k } : { ...o, refused: o.refused + 1, ok, set: null });
    return out;
  }, [{ paid: false, shipped: false, canceled: false, refused: 0, ok: true, set: null }]);
  const bits = (o) => [o.paid, o.shipped, o.canceled].map(Number).join(" ");
  // Osam kombinacija; tri nemaju nikakvo značenje u poslu.
  const COMBOS = [["0 0 0", "nova"], ["1 0 0", "plaćena"], ["1 1 0", "poslata"], ["0 0 1", "otkazana"], ["1 0 1", "otkazana, povraćaj"], ["0 1 0", null], ["0 1 1", null], ["1 1 1", null]];
  const WHY = { "0 1 0": "poslata, neplaćena", "0 1 1": "ništa smisleno", "1 1 1": "poslata i otkazana" };
  const flags = {
    id: "zastavice", tab: "1. Bez obrasca", name: "Zastavice", file: "flags", title: "Za svaku činjenicu po jedan bool", height: 330,
    time: "O(1) po radnji", space: "O(1)",
    lead: "Plaćena, poslata, otkazana: tri polja tipa <code>bool</code>, a svaka metoda proverava ona koja su joj važna.",
    pro: "Nema novih tipova; za dve nezavisne činjenice je to pravi oblik", con: "Tri zastavice opisuju osam kombinacija, a posao ih poznaje pet; ostale tri niko ne sprečava",
    article: [
      ["Zašto se ovako počinje", `
        <p>Sa jednom zastavicom, <code>paid</code>, sve je u redu: dva stanja, dve vrednosti. Zatim se doda slanje, pa otkazivanje, svaki put jedno polje. Svaka dopuna udvostruči broj kombinacija, a broj stvarnih stanja poraste za jedan ili dva.</p>`],
      ["Gde je tačno propust", `
        <p><code>ship</code> proverava da li je porudžbina plaćena i da već nije poslata. To je bilo potpuno tačno dok otkazivanje nije postojalo. Ko je dodao <code>canceled</code>, trebalo je da pregleda uslove u <b>svim</b> starim metodama, i da doda <code>!self.canceled</code> u dve od njih. Ništa ga na to nije podsetilo.</p>
        <p>Isto se desi sa <code>pay</code>: otkazana porudžbina koja nije bila plaćena može naknadno da se plati, i tada izgleda kao da joj sleduje povraćaj.</p>`],
      ["Naziv postaje pravilo", `
        <p><code>name</code> iz zastavica nagađa stanje. Kad su i <code>shipped</code> i <code>canceled</code> tačni, pobeđuje ona koja je napisana prva. Drugi deo programa, recimo izveštaj o povraćajima, pitaće prvo za <code>canceled</code> i dobiti drugačiji odgovor za istu porudžbinu.</p>`],
      ["Kada su zastavice u redu", `
        <p>Kad su činjenice stvarno nezavisne: „poklon“ i „hitno“ daju četiri kombinacije i sve četiri imaju smisla. Znak da nisu nezavisne je uslov koji gleda dve odjednom.</p>`],
    ],
    frames({ actions }) {
      const t = flagTrail(actions), want = trail(actions), f = [{ at: -1, o: t[0], hl: ["pub struct Order {"], say: `Tri zastavice daju ${code("2 × 2 × 2 = 8")} kombinacija. Pet njih nešto znači, a tri isprekidane ne bi smele da se pojave.` }];
      const HLS = { plati: ["if !self.paid {", "self.paid = true;"], pošalji: ["if self.paid && !self.shipped {", "self.shipped = true;"], otkaži: ["if !self.shipped && !self.canceled {", "self.canceled = true;"] };
      actions.forEach((a, i) => {
        const o = t[i + 1], lost = o.ok && t[i].canceled;
        f.push({ at: i, o, lost, hl: o.ok ? HLS[a] : [HLS[a][0]], say: lost
          ? (a === "pošalji" ? `${code("ship")} pita samo da li je plaćena i neposlata. Jeste, pa <b>otkazana porudžbina odlazi kupcu</b>.` : `${code("pay")} pita samo da li je već plaćena. Nije, pa se <b>naplaćuje otkazana porudžbina</b>.`)
          : o.ok ? `${code(a)} prolazi proveru i pali ${code(o.set)}. Kombinacija je sada ${code(bits(o))}.` : `${code(a)} ne prolazi uslov, pa se odbija. Zastavice se ne menjaju.` });
      });
      const o = t.at(-1), got = `${flagName(o)}, odbijeno: ${o.refused}`, good = answer(want.at(-1));
      f.push({ at: actions.length, o, end: true, want: got === good ? null : want.at(-1), answer: got, hl: ["pub fn name(&self) -> &'static str {"], say: got === good
        ? `Ishod ${code(got)} je tačan. Propust se vidi tek kad posle otkazivanja stigne još neka radnja.`
        : `Program javlja ${code(got)}, a treba ${code(good)}. Uslov u ${code("ship")} i ${code("pay")} nije pogrešno napisan; zastareo je onog dana kad je dodata treća zastavica.` });
      return f;
    },
    draw(f, { actions }) {
      const m = chips(actions, f.at), o = f.o;
      [["paid", o.paid], ["shipped", o.shipped], ["canceled", o.canceled]].forEach(([k, v], i) => m.push(...box(k, { x: 24, y: 66 + i * 62, w: 180, h: 48 }, `${k}: ${v}`, { state: o.set === k && !f.end ? (f.lost ? "compare" : "active") : v ? "seen" : "idle" })));
      m.push(mark.text("r", 24, 276, `odbijeno: ${o.refused}`, { size: 14 }), mark.text("h", 256, 70, "kombinacije: paid shipped canceled", { cls: "label", size: 14 }));
      COMBOS.forEach(([b, n], i) => {
        const here = bits(o) === b, p = { x: 256 + (i % 2) * 244, y: 82 + Math.floor(i / 2) * 58, w: 236, h: 50 };
        m.push(...box(`k${i}`, p, n ?? WHY[b], { lines: [b], state: here ? (n && !f.lost && !f.want ? "active" : "compare") : n ? "seen" : "ghost" }));
      });
      if (f.want) m.push(mark.text("w", 24, 302, `treba: ${NAME[f.want.id]}`, { size: 14, cls: "strong" }), mark.text("w2", 24, 322, `odbijeno: ${f.want.refused}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. objekat po stanju ----------
  const O = { x: 24, y: 64, w: 170, h: 254 }, R = (i) => ({ x: 336, y: 64 + i * 65, w: 400, h: 58 }), ROWS = { New: "pay → Paid, cancel → Canceled", Paid: "ship → Shipped, cancel → Canceled", Shipped: "ništa ne dozvoljava", Canceled: "ništa ne dozvoljava" };
  const GO = { NewPaid: "Some(Box::new(Paid))", NewCanceled: "Some(Box::new(Canceled { refund: false }))", PaidShipped: "Some(Box::new(Shipped))", PaidCanceled: "Some(Box::new(Canceled { refund: true }))" };
  const CALL = { plati: '"plati" => self.state.pay(),', pošalji: '"pošalji" => self.state.ship(),', otkaži: '"otkaži" => self.state.cancel(),' };
  const objects = {
    id: "objekti", tab: "2. State", name: "Objekat po stanju", file: "state", title: "Porudžbina drži stanje, a stanje zna pravila", height: 340,
    time: "O(1) po radnji", space: "O(1)",
    lead: "Svako stanje je svoj tip iza istog trait-a. Porudžbina mu prosledi radnju, a ono vrati sledeće stanje, ili ništa ako radnju ne dozvoljava.",
    pro: "Sve o jednom stanju stoji na jednom mestu; novo stanje može da doda i drugi paket", con: "Tabela prelaza se ne vidi nigde u celini, a zaboravljena metoda tiho znači „odbijeno“",
    article: [
      ["Ideja", `
        <p><code>Order</code> je <i>Context</i>: ima trenutno stanje i ni jedno pravilo. <code>trait State</code> ima po metodu za svaku radnju. <code>New</code>, <code>Paid</code>, <code>Shipped</code> i <code>Canceled</code> su <i>ConcreteState</i>.</p>
        <p>Ista naredba, <code>self.state.ship()</code>, radi različito zavisno od toga na koga pokazuje <code>state</code>. Uslov „da li je plaćena“ više nigde ne piše: ako se izvršava metoda iz <code>Paid</code>, plaćena je.</p>`],
      ["Zašto nemoguća kombinacija ne postoji", `
        <p>Polje <code>state</code> drži tačno jedan objekat. „Poslata i otkazana“ nije zabranjeno proverom, nego nema gde da se zapiše. Podatak o povraćaju postoji samo u <code>Canceled</code>, pa se ne postavlja pitanje šta bi on značio kod nove porudžbine.</p>`],
      ["Zašto metode vraćaju Option", `
        <p>U knjizi stanje samo zameni sebe unutar objekta koji ga drži. U Rustu bi za to stanje moralo da drži referencu na porudžbinu koja drži njega. Zato ovde stanje samo <b>predloži</b> naslednika, a <code>change</code> ga postavi na jednom mestu. Tu je onda prirodno i brojanje odbijenih, zapis u dnevnik ili slanje obaveštenja.</p>
        <p><code>None</code> je podrazumevano ponašanje u trait-u. Stanje piše samo ono što dozvoljava, pa <code>Shipped</code> ima samo naziv.</p>`],
      ["Zamke", `
        <ul><li><b>Podrazumevana metoda krije propust.</b> Kad se doda radnja <code>refund</code>, sva stanja je odmah odbijaju. To je bezbedno, ali se na mesto gde je trebalo da bude dozvoljena niko ne upozorava.</li>
        <li><b>Stanje se ne poredi lako.</b> Iz <code>Box&lt;dyn State&gt;</code> ne može da se pita „da li je poslata“ osim preko metode u trait-u. Za čuvanje u bazi opet treba spisak naziva.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Često se vidi oblik <code>fn pay(self: Box&lt;Self&gt;) -&gt; Box&lt;dyn State&gt;</code>, koji stanje potroši. Tada porudžbina mora da drži <code>Option&lt;Box&lt;dyn State&gt;&gt;</code> i da ga izvadi pre poziva, a „ne menja se“ ne može da bude podrazumevana metoda. Sa <code>&amp;self</code> i <code>Option</code> oba problema nestaju. Potrošnja se isplati kad stanje nosi nešto što treba premestiti u naredno.</p>
        <p><code>New</code>, <code>Paid</code> i <code>Shipped</code> nemaju polja, pa njihov <code>Box</code> ne zauzima memoriju na heap-u.</p>`],
    ],
    frames({ actions }) {
      const t = trail(actions), f = [{ at: -1, s: t[0], cur: "New", hl: ["state: Box::new(New),"], say: `Porudžbina ima jedno polje za stanje i ono sada pokazuje na ${code("New")}. Kutije desno su tipovi; svaka zna samo svoja pravila.` }];
      actions.forEach((a, i) => {
        const from = t[i], s = t[i + 1];
        f.push({ at: i, s: from, cur: from.id, call: `${FN[a]}()`, hl: [CALL[a]], say: i === 0 ? `Stiže ${code(a)}. Porudžbina ne proverava ništa, samo zove ${code(FN[a] + "()")} na onome na šta pokazuje.` : `${code(a)}: isti poziv bi otišao bilo kom stanju, a sada ga dobija ${code(from.id)}.` });
        f.push({ at: i, s, cur: s.id, from: s.ok ? from.id : null, no: !s.ok, hl: s.ok ? [GO[from.id + s.id], "Some(state) => self.state = state,"] : ["None => self.refused += 1,"], say: s.ok
          ? `${code(from.id)} vraća ${code(s.id)}${s.refund ? ", sa upisanim povraćajem" : ""}. Pokazivač se premešta, i time su se promenila sva pravila odjednom.`
          : `${code(s.id)} tu radnju ne pominje, pa važi podrazumevano ${code("None")}. Porudžbina broji odbijanje.` });
      });
      const s = t.at(-1), o = flagTrail(actions).at(-1), bad = `${flagName(o)}, odbijeno: ${o.refused}`;
      f.push({ at: actions.length, s, cur: s.id, end: true, answer: answer(s), hl: ["state: Box<dyn State>,"], say: `Na kraju: ${code(answer(s))}.${bad !== answer(s) ? ` Zastavice su za iste radnje dale ${code(bad)}.` : ""} Nijedna metoda nije morala da pita da li je porudžbina otkazana.` });
      return f;
    },
    draw(f, { actions }) {
      const i = STATES.indexOf(f.cur), m = [...chips(actions, f.at), mark.cell("O", O.x, O.y, O.w, O.h, "", { state: f.call ? "active" : "idle" }), mark.text("Ot", 40, 92, "Order", { size: 16, cls: "strong" }), mark.text("Os", 40, 118, "state: Box<dyn>", { size: 13 }), mark.text("Or", 40, 296, `odbijeno: ${f.s.refused}`, { size: 13, cls: f.no ? "strong" : "" })];
      STATES.forEach((id, k) => m.push(...box(id, R(k), id + (id === "Canceled" && f.cur === id ? ` { refund: ${f.s.refund} }` : ""), { lines: [ROWS[id]], state: f.cur === id ? (f.end ? "found" : f.no ? "compare" : "active") : f.from === id ? "seen" : "idle" })));
      m.push(...wire("now", { ...O, y: R(i).y, h: 58 }, R(i), { state: f.no ? "compare" : "active" }));
      if (f.call) m.push(token("call", 265, R(i).y + 10, f.call, { state: "active", size: 12 }));
      if (f.no) m.push(token("call", 265, R(i).y + 10, "None", { state: "compare", size: 12 }));
      return m;
    },
  };

  // ---------- 3. enum ----------
  const CW = 184, RH = 44, cx = (k) => 180 + k * CW, ry = (r) => 92 + r * (RH + 6);
  const PAIR = { NewPaid: "(New, Pay) => Some(Paid),", NewCanceled: "(New, Cancel) => Some(Canceled { refund: false }),", PaidShipped: "(Paid, Ship) => Some(Shipped),", PaidCanceled: "(Paid, Cancel) => Some(Canceled { refund: true })," };
  const machine = {
    id: "enum", tab: "3. Enum", name: "Enum i match", file: "machine", title: "Cela tabela prelaza u jednom match-u", height: 372,
    time: "O(1) po radnji", space: "O(1)", best: true,
    lead: "Stanje je <code>enum</code>, radnja je <code>enum</code>, a pravilo je par. Prevodilac proverava da nijedan par nije ostao bez odgovora.",
    pro: "Svi prelazi na jednom mestu; novo stanje ne može da se doda a da se ne odluči o svakoj radnji", con: "Spisak stanja je zatvoren, a kad svako stanje ima mnogo svog koda, match naraste",
    article: [
      ["Ideja", `
        <p>Tabela iz taba „Zadatak“ je ovde prepisana u kod, skoro red po red. <code>next</code> dobija stanje i radnju i vraća novo stanje ili <code>None</code>. Ne menja ništa i ne zavisi ni od čega drugog, pa je test spisak parova.</p>`],
      ["Zašto polje ne može da ostane prazno", `
        <p><code>match</code> nad parom mora da pokrije sve kombinacije. Kad se doda <code>Returned</code>, program se ne prevodi dok se u <code>next</code> ne napiše šta vraćena porudžbina dozvoljava, i dok u <code>name</code> ne dobije naziv. Greška je <code>E0004</code> i navodi par koji nedostaje.</p>
        <p>Tu pomoć gasi grana <code>_ =&gt; None</code> na dnu. Kraća je za dva reda, a posle nje novo stanje tiho odbija sve. Zato su odbijeni parovi ovde ispisani.</p>`],
      ["Podatak živi u stanju", `
        <p><code>Canceled { refund: bool }</code> postoji samo dok je porudžbina otkazana. Ako poslata porudžbina treba broj paketa, ide <code>Shipped { parcel: u32 }</code>, i nova porudžbina nema prazno polje koje bi neko pročitao.</p>`],
      ["Gde prestaje da važi", `
        <p>Kad svako stanje ima mnogo sopstvenog ponašanja, na primer po desetak metoda i svoje podatke, jedan <code>match</code> po metodi razbaca jedno stanje na deset mesta. Tada je pregledniji oblik sa objektom po stanju. Isto važi ako stanja dodaje neko drugi.</p>`],
      ["Detalji u Rustu", `
        <p><code>State</code> je <code>Copy</code>, pa <code>state.next(action)</code> uzima kopiju i nema pozajmica. Kad stanje nosi <code>String</code> ili fajl, <code>next</code> uzima <code>self</code> po vrednosti i premešta podatke u novo stanje; tada za odbijenu radnju mora da vrati i staro, na primer kroz <code>Result&lt;State, State&gt;</code>.</p>`],
    ],
    frames({ actions }) {
      const t = trail(actions), f = [{ at: -1, s: t[0], hl: ["match (self, action) {"], say: `Red je stanje, kolona je radnja. Porudžbina je u redu ${code("New")}. Svih 12 polja je popunjeno, i ona sa ${code("None")}.` }];
      actions.forEach((a, i) => {
        const from = t[i], s = t[i + 1];
        f.push({ at: i, s: from, look: [from.id, a], ok: s.ok, hl: [s.ok ? PAIR[from.id + s.id] : from.id === "New" || from.id === "Paid" ? "(New, Ship) | (Paid, Pay) => None," : "(Shipped | Canceled { .. }, _) => None,"], say: s.ok
          ? `Par ${code(`(${from.id}, ${ACT[a]})`)} daje ${code(s.id)}${s.refund ? ", i to sa povraćajem, jer se zna odakle se došlo" : ""}.`
          : `Par ${code(`(${from.id}, ${ACT[a]})`)} je u tabeli i odgovor je ${code("None")}. Odbijeno je odlukom, a ne slučajno.` });
        if (s.ok) f.push({ at: i, s, moved: true, hl: ["Some(next) => state = next,"], say: `Porudžbina prelazi u red ${code(s.id)}. Sledeća radnja se traži samo u njemu.` });
      });
      const s = t.at(-1);
      f.push({ at: actions.length, s, end: true, hl: ['format!("{}, odbijeno: {refused}", state.name())'], answer: answer(s), say: `Ishod je ${code(answer(s))}, isti kao kod objekata. Koda je manje, i cela tabela staje na ekran.` });
      f.push({ at: actions.length, s, end: true, more: true, hl: ["pub fn next(self, action: Action) -> Option<State> {"], answer: answer(s), say: `Kad se doda stanje ${code("Returned")}, tri nova polja su prazna i program se <b>ne prevodi</b> dok se ne popune. Zastavice bi se prevele, a objekat po stanju bi sve tiho odbio.` });
      return f;
    },
    draw(f, { actions }) {
      const m = chips(actions, f.at);
      m.push(mark.text("rf", 560, 35, `odbijeno: ${f.s.refused + (f.look && !f.ok ? 1 : 0)}`, { size: 14 }));
      ACTIONS.forEach((a, k) => m.push(mark.text(`c${k}`, cx(k) + 88, 80, ACT[a], { anchor: "middle", size: 14, cls: "strong" })));
      [...STATES, ...(f.more ? ["Returned"] : [])].forEach((id, r) => {
        const here = f.s.id === id;
        m.push(mark.cell(`s${id}`, 24, ry(r), 140, RH, id, { size: 14, state: id === "Returned" ? "compare" : here ? (f.end ? "found" : "active") : "idle" }));
        ACTIONS.forEach((a, k) => {
          const to = NEXT[id]?.[a], at = f.look && f.look[0] === id && f.look[1] === a;
          m.push(mark.cell(`p${id}${k}`, cx(k), ry(r), CW - 8, RH, !NEXT[id] ? "?" : to ? to + (to === "Canceled" ? (id === "Paid" ? " true" : " false") : "") : "None", { size: 13, state: !NEXT[id] ? "compare" : at ? (f.ok ? "found" : "compare") : here && !f.end ? "seen" : to ? "idle" : "ghost" }));
        });
      });
      if (f.more) m.push(mark.text("e", 180, 360, "error[E0004]: non-exhaustive patterns", { size: 13, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: enum i match",
    verdict: () => `<p>Zastavice otpadaju jer otkazana porudžbina ode kupcu. Objekat po stanju i <code>enum</code> su oba tačni. Izabran je <code>enum</code>: stanja ove porudžbine su poznata i malobrojna, a prevodilac traži odgovor za svako polje tabele, dok kod objekta zaboravljena radnja tiho bude odbijena.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad stanja dodaje neko van tvog koda, ili kad svako ima mnogo svog ponašanja. Tada je objekat po stanju čitljiviji, jer je sve o jednom stanju zajedno.</li>
      <li><b>Kad je redosled poznat dok se piše kod</b>, stanje može da bude u samom tipu, pa se pogrešan korak ne prevodi. Vidi tab „Dublje“.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zastavice</th><th>objekat po stanju</th><th>enum</th></tr></thead><tbody>
        <tr><td>novo stanje „vraćena“</td><td>polje, i provera uslova u svakoj metodi; ništa ne podseća</td><td>nov tip i prelaz u <code>Shipped</code></td><td>varijanta i polja tabele; prevodilac ih nabraja</td></tr>
        <tr><td>nova radnja</td><td>metoda sa uslovom</td><td>metoda u trait-u i u stanjima koja je dozvoljavaju</td><td>varijanta u <code>Action</code>; traži odgovor za <code>New</code> i <code>Paid</code></td></tr>
        <tr><td>broj paketa kod poslate</td><td><code>Option</code> polje, prazno u ostalim</td><td>polje u <code>Shipped</code></td><td>polje u varijanti</td></tr>
        <tr><td>upis stanja u bazu</td><td>tri kolone</td><td>metoda koja vraća naziv, i tabela nazad</td><td>naziv varijante</td></tr>
        <tr><td>stanje iz drugog paketa</td><td>ne može</td><td>može</td><td>ne može</td></tr>
        <tr><td>crtež svih prelaza za dokumentaciju</td><td>ne može da se izvede</td><td>mora da se čita tip po tip</td><td>čita se iz <code>next</code></td></tr></tbody></table>
        <p>U drugom redu je i jedna slabost: <code>(Shipped | Canceled { .. }, _)</code> i za novu radnju odgovara „ne“. Za krajnja stanja je to obično tačno, ali je ipak pretpostavka.</p>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>HashMap::entry</code> vraća <code>Entry</code>, <code>enum</code> sa dva stanja: <code>Occupied</code> i <code>Vacant</code>. Svaka varijanta nosi svoj tip sa svojim metodama: <code>VacantEntry</code> ume <code>insert</code>, a <code>remove</code> ima samo <code>OccupiedEntry</code>. Brisanje nepostojećeg unosa tako nije greška pri radu, nego poziv koji ne postoji.</p>
        <p>I svaka <code>async</code> funkcija je ovaj obrazac: prevodilac od nje napravi mašinu stanja, sa po jednim stanjem za svako mesto na kome se čeka, i u njemu čuva samo promenljive koje su tu još potrebne.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Jedan <code>enum</code> bez radnji kao podataka,</b> sa metodama <code>pay</code>, <code>ship</code> i <code>cancel</code>, svaka sa svojim <code>match</code>. Ista ideja, ali su prelazi na tri mesta.</li>
        <li><b>Tabela kao podatak,</b> niz trojki (stanje, radnja, novo stanje). Korisna kad pravila dolaze iz podešavanja, ali tada prevodilac ne proverava ni da li je potpuna.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { client: { x: 20, y: 30, w: 130, h: 56 }, ctx: { x: 220, y: 30, w: 170, h: 56 }, st: { x: 500, y: 30, w: 220, h: 56 }, a: { x: 400, y: 178, w: 140, h: 60 }, b: { x: 596, y: 178, w: 140, h: 60 } };
  const structure = {
    label: "Uloge u obrascu State i smer promene", height: 262,
    frames: () => [
      { on: ["client", "ctx"], w: "c", say: "<b>Klijent</b> zove samo porudžbinu. Za stanja ne mora ni da zna da postoje." },
      { on: ["ctx", "st"], w: "h", say: "<b>Context</b>, ovde <code>Order</code>, drži jedno stanje iza trait-a i radnju mu prosleđuje." },
      { on: ["a", "b", "st"], w: "i", say: "<b>ConcreteState</b>: svako stanje je tip koji implementira <b>State</b> i sadrži samo svoja pravila." },
      { on: ["a", "b"], w: "n", say: "Stanje zna svog naslednika i vraća ga. To je razlika prema Strategy: tamo zamenljivi delovi ne znaju jedni za druge." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, rest = "idle") => (f.w === k ? "active" : rest);
      return [...box("client", S.client, "run", { lines: ["klijent"], state: st("client") }), ...box("ctx", S.ctx, "Order", { lines: ["state, change()"], state: st("ctx") }), ...box("st", S.st, "trait State", { lines: ["pay, ship, cancel"], state: st("st") }),
        ...box("a", S.a, "Paid", { lines: ["ship()"], state: st("a") }), ...box("b", S.b, "Shipped", { lines: ["krajnje"], state: st("b") }),
        ...wire("c", S.client, S.ctx, { state: w("c") }), ...wire("h", S.ctx, S.st, { state: w("h") }), ...wire("ia", S.a, S.st, { state: w("i", "ghost") }), ...wire("ib", S.b, S.st, { state: w("i", "ghost") }), ...wire("n", S.a, S.b, { state: w("n") })];
    },
  };
  const T = [{ x: 24, y: 40, w: 190, h: 58 }, { x: 285, y: 40, w: 190, h: 58 }, { x: 546, y: 40, w: 190, h: 58 }], TN = ["Order<New>", "Order<Paid>", "Order<Shipped>"], TM = ["pay, cancel", "ship, cancel", "nema metoda"];
  const typestate = {
    label: "Stanje u tipu: pogrešan korak se ne prevodi", height: 230,
    frames: () => [
      { at: 0, code: "let order = Order::new();", say: "Svako stanje je drugi <b>tip</b>, i svaki ima samo svoje metode. Počinje se od <code>Order&lt;New&gt;</code>." },
      { at: 0, bad: true, code: "order.ship()   error[E0599]: no method `ship`", say: "Slanje neplaćene se ne odbija tokom rada: metoda za taj tip ne postoji, pa se program ne prevodi." },
      { at: 1, code: "let order = order.pay();", say: "<code>pay(self)</code> potroši staru vrednost i vrati novu, drugog tipa. Stara promenljiva više ne može da se upotrebi." },
      { at: 2, code: "let order = order.ship();", say: "Tako je redosled zapisan u potpisima metoda, i nema šta da se proverava." },
      { at: 2, db: true, code: "let order: Order<?> = load(id);", say: "Granica: kad porudžbina stiže iz baze, tip ne može da zavisi od reda u tabeli. Zato naš primer, sa radnjama iz unosa, koristi <code>enum</code>." },
    ],
    draw(f) {
      return [...T.flatMap((b, i) => box(`t${i}`, b, TN[i], { lines: [TM[i]], state: f.db ? "ghost" : i === f.at ? (f.bad ? "compare" : "active") : i < f.at ? "seen" : "idle" })),
        ...wire("p", T[0], T[1], { state: f.at === 1 ? "active" : "idle" }), ...wire("s", T[1], T[2], { state: f.at === 2 && !f.db ? "active" : "idle" }),
        mark.text("pn", 249, 34, "pay", { anchor: "middle", size: 13 }), mark.text("sn", 510, 34, "ship", { anchor: "middle", size: 13 }),
        mark.cell("code", 24, 150, 712, 44, f.code, { size: 15, state: f.bad || f.db ? "compare" : "seen" })];
    },
  };

  LC.start({
    title: "State", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Objekat je uvek u tačno jednom stanju, a stanje određuje šta koja radnja sme da uradi.",
    input: {
      fields: [{ id: "actions", label: "radnje", size: 44 }],
      presets: [
        { label: "Slanje posle otkazivanja", values: { actions: "pošalji plati otkaži pošalji" } },
        { label: "Uobičajen put", values: { actions: "plati pošalji" } },
        { label: "Plaćanje otkazane", values: { actions: "otkaži plati pošalji" } },
        { label: "Kasno otkazivanje", values: { actions: "plati plati pošalji otkaži" } },
        { label: "Samo otkazivanje", values: { actions: "otkaži" } },
      ],
      parse({ actions }) {
        const list = actions.trim().split(/[\s,]+/).filter(Boolean).map((a) => ({ posalji: "pošalji", otkazi: "otkaži" })[a] ?? a);
        const bad = list.find((a) => !ACTIONS.includes(a));
        if (bad) throw new Error(`„${bad}“ nije radnja: ${ACTIONS.join(", ")}.`);
        if (!list.length || list.length > 6) throw new Error("Za prikaz treba jedna do šest radnji.");
        return { actions: list };
      },
      random: (rnd) => ({ actions: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => ACTIONS[Math.floor(rnd() * 3)]) }),
      // Zastavice se proveravaju po svojim uslovima: ni plaćanje ni slanje ne gledaju otkazivanje.
      valid({ actions }, got, scene) {
        let s = "nova", no = 0, p = false, sh = false, c = false;
        for (const a of actions) {
          if (scene.id === "zastavice") {
            if (a === "plati" && !p) p = true; else if (a === "pošalji" && p && !sh) sh = true; else if (a === "otkaži" && !sh && !c) c = true; else no++;
            s = sh ? "poslata" : c ? (p ? "otkazana uz povraćaj" : "otkazana") : p ? "plaćena" : "nova";
          } else if (s === "nova" && a === "plati") s = "plaćena"; else if (s === "nova" && a === "otkaži") s = "otkazana"; else if (s === "plaćena" && a === "pošalji") s = "poslata"; else if (s === "plaćena" && a === "otkaži") s = "otkazana uz povraćaj"; else no++;
        }
        return got === `${s}, odbijeno: ${no}`;
      },
    },
    scenes: [task, flags, objects, machine],
    compare,
    deep: {
      title: "State, dublje",
      figures: { "Struktura": structure, "Rešenje": typestate },
      article: [
        ["Problem", `
          <p>Postoje stvari koje žive kroz faze: porudžbina, dokument na odobravanju, mrežna veza, igra. Ista radnja u raznim fazama znači različite stvari, a u nekima ne znači ništa.</p>
          <p>Ako se faza opiše sa nekoliko nezavisnih polja, svaka metoda mora da proveri sva. Broj provera raste sa proizvodom metoda i polja, a nova faza zastari stare provere a da ih niko ne dodirne.</p>`],
        ["Rešenje", `
          <p>Daj fazi svoje ime i svoju vrednost, i neka u svakom trenutku postoji tačno jedna. Pravila se tada vezuju za fazu, a ne za metodu: pitanje više nije „da li smem da šaljem“, nego „šta plaćena porudžbina radi kad joj kažu da se pošalje“.</p>
          <p>U Rustu za to postoje tri oblika. Dva su u scenama: objekat po stanju i <code>enum</code>. Treći, na slici, stavlja stanje u sam tip.</p>`],
        ["Analogija", `
          <p>Semafor za pešake. Dugme je isto, a šta uradi zavisi od svetla: dok je crveno, zabeleži zahtev; dok je zeleno, ništa. Niko na semaforu nema prekidač „crveno“ i prekidač „zeleno“ koji bi greškom mogli oba da budu uključeni; postoji jedno trenutno svetlo, i ono zna koje dolazi posle njega.</p>`],
        ["Struktura", `
          <ul><li><b>Context</b>: <code>Order</code>. Drži stanje i zamenjuje ga u <code>change</code>.</li>
          <li><b>State</b>: <code>trait State</code>, po jedna metoda za radnju.</li>
          <li><b>ConcreteState</b>: <code>New</code>, <code>Paid</code>, <code>Shipped</code>, <code>Canceled</code>.</li></ul>
          <p>U izabranom rešenju <code>enum State</code> zamenjuje i trait i tipove, a metoda <code>next</code> sadrži sve što bi bilo rasuto po njima.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Uslovi u više metoda gledaju ista polja, i svaki put iz početka zaključuju „dokle smo stigli“.</li>
          <li>Neke kombinacije polja nemaju značenje, a program ima kod za slučaj da se ipak pojave.</li>
          <li>Neki podatak važi samo u jednoj fazi, pa je inače <code>Option</code> koji se svuda proverava.</li></ul>
          <p>Ne primenjuje se kad su činjenice nezavisne. „Poklon“ i „hitno“ nisu faze porudžbine, nego osobine, i tu su dva <code>bool</code> polja tačan opis.</p>`],
        ["Kako se implementira", `
          <ol><li>Nacrtaj stanja i strelice na papiru. Ako neko stanje nema ime koje bi korisnik razumeo, verovatno nije stanje.</li>
          <li>Napravi tabelu stanja i radnji i popuni <b>sva</b> polja, i ona sa odgovorom „ne“.</li>
          <li>Napiši <code>enum State</code>, a podatke stavi u varijantu u kojoj važe.</li>
          <li>Napiši <code>next(state, action)</code> bez grane <code>_</code> nad stanjima.</li>
          <li>Polje sa stanjem neka bude privatno, i neka ga menja samo jedna metoda. Inače neko upiše <code>Shipped</code> bez plaćanja.</li>
          <li>Na objekat po stanju pređi kad stanje dobije mnogo svog koda, a na stanje u tipu kad je redosled koraka poznat dok se program piše.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> „poslata i otkazana“ ne može ni da se zapiše, pa nema ni provere za to.</li>
          <li><b>Za:</b> prelaz je jedno mesto na koje staje dnevnik, obaveštenje ili upis u bazu.</li>
          <li><b>Protiv:</b> za dva stanja i jednu radnju to je više koda od jednog <code>if</code>.</li>
          <li><b>Protiv:</b> stanja koja se ukrštaju rastu kao proizvod. Ako uz tok porudžbine postoji i nezavisan tok reklamacije, treba dva <code>enum</code>-a, a ne jedan sa svim parovima.</li>
          <li><b>Protiv kod objekta po stanju:</b> ceo tok se vidi tek kad se otvore svi tipovi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../strategy/index.html"><b>Strategy</b></a> ima isti crtež: objekat drži zamenljiv deo iza trait-a. Razlika je ko menja: strategiju bira klijent i ona ne zna za druge, a stanje samo određuje svog naslednika.</li>
          <li><a href="../memento/index.html"><b>Memento</b></a> čuva stanje da bi se na njega vratilo, i ne zanima ga šta ono dozvoljava.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a>: stanja bez podataka su svuda ista, pa jedan primerak može da služi svim porudžbinama. U Rustu to tip bez polja već daje.</li>
          <li><a href="../command/index.html"><b>Command</b></a>: <code>Action</code> je radnja kao vrednost. Zato niz radnji može da se sačuva i ponovi, pa da se iz njega stanje ponovo izračuna.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/state" target="_blank" rel="noopener">State</a>.</p>`],
      ],
    },
  });
})();
