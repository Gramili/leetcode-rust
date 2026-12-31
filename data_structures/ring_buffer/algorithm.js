// Ring buffer od nule: pomeranje, dva steka i prsten. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const mid = (key, y, t, o = {}) => label(key, 380, y, t, { anchor: "middle", ...o });

  // ---------- zajedničko ----------
  // Operacija je { push: vrednost, id } ili { pop: true }. `id` je redni broj dodavanja, pa služi i kao key.
  const OPW = 46;
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, 380 - (ops.length * OPW) / 2 + i * OPW, 8, OPW - 6, 28, o.pop ? "−" : String(o.push), { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const list = (items) => (items.length ? items.map((x) => x.push).join(", ") : "ništa");
  const answer = (out, rest) => `izašlo: ${list(out)} · čeka: ${list(rest)}`;
  const expected = (ops) => { const q = [], out = []; for (const o of ops) { if (!o.pop) q.push(o); else if (q.length) out.push(q.shift()); } return answer(out, q); };
  const capacity = (n) => { let c = 4; while (c < n) c *= 2; return c; };
  const START = "Red je prazan. Broj znači da taj element ulazi, a minus da jedan izlazi, uvek onaj koji najduže čeka.";
  const EMPTY = "Red je prazan, pa nema ko da izađe. U Rustu je to None, a ne greška.";

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Napravi red: ko prvi uđe, prvi izlazi", height: 330,
    lead: "Dodavanje ide na kraj, uzimanje sa početka. Niz ume brzo samo na jednom kraju, pa treba smisliti šta sa drugim.",
    article: [
      ["Šta treba da ume", `<p>Dve operacije: ${code("push")} stavlja element na kraj, a ${code("pop")} vraća onaj koji najduže čeka. To je ${concept("red", "red")}. Tako čekaju poslovi, poruke i polja u obilasku u širinu. Gotov oblik u biblioteci je ${concept("vecdeque", "VecDeque")}; ovde se pravi od običnog ${code("Vec")}-a.</p>`],
      ["Gde je teškoća", `<p>${code("Vec")} na kraju i dodaje i skida za stalno vreme. Ali element na početku ne može da nestane sam, jer prvi uvek mora da bude na mestu 0. Zato uzimanje sa početka pomera sve ostale.</p>`],
      ["Ključno zapažanje", `<p>Ne mora da se pomera niko, ako se umesto elemenata pomera <b>početak</b>. Red je tada prozor koji klizi udesno po traci. Iza prozora ostaju mesta koja više nikome ne trebaju, a ispred njega bi traka morala stalno da raste.</p>
        <p>Pošto prozor nikad nije duži od broja onih koji čekaju, oslobođena mesta sa početka mogu ponovo da se koriste: mesto <i>i</i> na traci postaje mesto <i>i</i> mod <i>k</i> u nizu od <i>k</i> mesta. Dva elementa koja istovremeno čekaju razlikuju se po položaju za manje od <i>k</i>, pa nikad ne dobiju isto mesto. Na crtežu se to vidi u donjem redu.</p>`],
    ],
    frames({ ops }) {
      const total = ops.filter((o) => !o.pop).length; let most = 0, n = 0;
      for (const o of ops) { if (!o.pop) most = Math.max(most, ++n); else if (n) n--; }
      const cap = capacity(most), tape = [], out = []; let head = 0;
      const frames = [], push = (op, say, o = {}) => frames.push({ op, tape: [...tape], head, cap, total, say, ...o });
      push(-1, `${START} Gore je traka na kojoj svaki dobija novo mesto, a dole niz od samo ${cap} mesta.`);
      ops.forEach((o, i) => {
        if (!o.pop) {
          tape.push(o); const at = tape.length - 1;
          push(i, `Ulazi ${o.push}, na mesto ${at} trake. Dole je to mesto ${at} mod ${cap} = ${at % cap}.${at >= cap ? " Ono je nekad bilo zauzeto, ali je onaj sa njega već izašao." : ""}`, { fresh: at });
        } else if (head < tape.length) {
          const x = tape[head]; out.push(x); head++;
          push(i, `Izlazi ${x.push}. Niko se ne pomera, samo početak prelazi na mesto ${head} trake. Mesto iza njega gore je potrošeno, a dole je opet slobodno.`);
        } else push(i, EMPTY);
      });
      const rest = tape.slice(head);
      push(ops.length, `Na traci je potrošeno ${total} mesta, a istovremeno ih je čekalo najviše ${most}. Zato je donjih ${cap} bilo dovoljno. Rezultat: ${answer(out, rest)}.`, { answer: answer(out, rest) });
      return frames;
    },
    draw(f, { ops }) {
      const m = [...opsRow(ops, f.op), label("a", 40, 72, "traka: svaki dobija novo mesto"), label("b", 40, 200, `niz od ${f.cap} mesta: položaj na traci mod ${f.cap}`)];
      for (let i = 0; i < f.total; i++) {
        const x = 40 + i * 48, o = f.tape[i], gone = i < f.head;
        m.push(mark.cell(`t${i}`, x, 84, 44, 44, o ? String(o.push) : "", { size: 16, sub: String(i), state: o ? (gone ? "dim" : f.fresh === i ? "active" : i === f.head ? "found" : "idle") : "ghost" }));
      }
      for (let j = 0; j < f.cap; j++) {
        const x = 40 + j * 42; let i = -1;
        for (let k = f.head; k < f.tape.length; k++) if (k % f.cap === j) i = k;
        m.push(mark.cell(`r${j}`, x, 214, 40, 44, i < 0 ? "" : String(f.tape[i].push), { size: 16, sub: String(j), state: i < 0 ? "ghost" : f.fresh === i ? "active" : i === f.head ? "found" : "idle" }));
      }
      m.push(mid("leg", 316, `čeka ih: ${f.tape.length - f.head}`));
      return m;
    },
  };

  // ---------- 1. Pomeranje ----------
  const shifting = {
    id: "pomeranje", tab: "Pomeranje", name: "Pomeranje", file: "shifting", title: "Običan niz: prvi je uvek na mestu 0", height: 230,
    time: "push O(1), pop O(n)", space: "O(n)",
    lead: "Vec::remove(0) vrati prvog, pa sve ostale pomeri za jedno mesto ulevo.",
    pro: "Nema šta da se pogreši, i za desetak elemenata je dovoljno brzo.", con: "Svaki izlazak pomera ceo ostatak reda.",
    article: [
      ["Ideja", `<p>Najprostije moguće: red je ${code("Vec")}, ulaz je ${code("push")}, a izlaz ${code("remove(0)")}. Pravilo da je prvi uvek na mestu 0 čini kod očiglednim, i baš to pravilo je skupo.</p>`],
      ["Zašto je tačno, a sporo", `<p>${concept("vec-remove", "Vec::remove")} čuva redosled, pa je odgovor uvek ispravan. Ali posle njega na mestu 0 mora da bude dotadašnji drugi, na mestu 1 treći, i tako do kraja. Ko uđe kad pred njim čeka <i>n</i> drugih, pomeri se <i>n</i> puta pre nego što izađe.</p>`],
      ["Složenost sa brojevima", `<p>Ako u red uđe n elemenata pa svi izađu, pomeranja ima n · (n − 1) / 2. Za 1.000 to je oko pola miliona, a za 100.000 oko pet milijardi. Na kratkom redu se to ne primeti: pomeranje je jedno kopiranje susedne memorije, koje procesor radi po više elemenata odjednom.</p>`],
      ["Zamka: swap_remove", `<p>${concept("swap-remove", "swap_remove(0)")} je O(1), ali na početak dovede <b>poslednjeg</b>. To više nije red, i greška se ne vidi dok ih nema bar tri.</p>`],
    ],
    frames({ ops }) {
      const q = [], out = [], frames = []; let moves = 0;
      const push = (op, say, hl, o = {}) => frames.push({ op, q: [...q], out: [...out], moves, say, hl, ...o });
      push(-1, START, []);
      ops.forEach((o, i) => {
        if (!o.pop) { q.push(o); return push(i, `Element ${o.push} ide na kraj niza, na mesto ${q.length - 1}. Niko se ne pomera.`, ["self.items.push(item);"], { look: o.id }); }
        if (!q.length) return push(i, EMPTY, ["if self.items.is_empty()"]);
        push(i, `Izlazi ${q[0].push}, sa mesta 0. ${q.length > 1 ? `Iza njega ih je ${q.length - 1}, i svi moraju za jedno mesto ulevo.` : "Iza njega nema nikoga, pa je ovo jeftin slučaj."}`, ["self.items.remove(0)"], { gone: q[0].id });
        out.push(q.shift()); moves += q.length;
        push(i, q.length ? `Pomereno ih je ${q.length}. Ukupno pomeranja do sada: ${moves}.` : `Red je prazan. Ukupno pomeranja do sada: ${moves}.`, ["self.items.remove(0)"], { moved: true });
      });
      push(ops.length, `Gotovo. Ukupno pomeranja: ${moves}. Broj raste sa kvadratom dužine reda, a nijedno pomeranje nije promenilo odgovor. Rezultat: ${answer(out, q)}.`, [], { answer: answer(out, q) });
      return frames;
    },
    draw(f, { ops }) {
      const m = [...opsRow(ops, f.op), mid("a", 74, `pomeranja do sada: ${f.moves}`)];
      f.q.forEach((o, i) => m.push(mark.cell(`e${o.id}`, 40 + i * 49, 94, 45, 45, String(o.push), { size: 17, sub: String(i), state: f.gone === o.id ? "found" : f.look === o.id ? "active" : f.moved ? "compare" : "idle" })));
      if (!f.q.length) m.push(mark.cell("none", 40, 94, 120, 45, "prazno", { size: 15, state: "ghost" }));
      m.push(mid("o", 206, `izašlo: ${list(f.out)}`));
      return m;
    },
  };

  // ---------- 2. Dva steka ----------
  const stacks = {
    id: "dva-steka", tab: "Dva steka", name: "Dva steka", file: "two_stacks", title: "Dva steka: jedan za ulaz, drugi za izlaz", height: 470,
    time: "O(1) prosečno, O(n) najgore", space: "O(n)",
    lead: "Presipanje iz jednog steka u drugi okrene redosled, pa najstariji dođe na vrh.",
    pro: "Od običnog Vec-a, bez ijednog računanja mesta, a u proseku O(1).", con: "Povremeno jedan izlazak čeka da se presipaju svi.",
    article: [
      ["Ideja", `<p>Stek vraća poslednjeg koji je ušao, dakle obrnuto od reda. Ali dva obrtanja vraćaju prvobitni redosled. Novi uvek idu na ulazni stek. Kad izlazni ostane prazan, ceo ulazni se presipa u njega, i najstariji završi na vrhu.</p>`],
      ["Zašto je tačno", `<p>Svi u izlaznom steku su ušli pre svih u ulaznom, jer se presipa samo kad je izlazni prazan. Zato je vrh izlaznog uvek najstariji od svih. <b>Presipanje ranije je greška:</b> novi bi pali preko starijih koji još čekaju, i izašli pre njih.</p>`],
      ["Zašto je u proseku O(1)", `<p>Svaki element u svom životu uđe u ulazni stek, jednom se presipa i jednom izađe. To su najviše četiri operacije nad nizom, ma koliko ih bilo. Skup izlazak je unapred plaćen jeftinim ulascima.</p>`],
      ["Gde to nije dovoljno", `<p>Prosek ne pomaže onome ko baš tada čeka. Ako se skupi 100.000 elemenata, prvi izlazak presipa svih 100.000. U zvuku ili igri se to čuje i vidi. U <a href="#poredjenje">poređenju</a> je taj jedan izlazak izmeren posebno.</p>`],
      ["Gde je baš ovo dobro", `<p>Na ovoj ideji počiva red koji uz to odmah zna najveći ili najmanji element: svaki stek pamti svoj, a kod prstena to ne može ovako. Isti postupak je i <a href="../../problems/leetcode_0232_implement_queue_using_stacks/index.html">zadatak 232</a>.</p>`],
    ],
    frames({ ops }) {
      const a = [], b = [], out = [], frames = []; let spills = 0;
      const push = (op, say, hl, o = {}) => frames.push({ op, a: [...a], b: [...b], out: [...out], say, hl, ...o });
      push(-1, START, []);
      ops.forEach((o, i) => {
        if (!o.pop) { a.push(o); return push(i, `Element ${o.push} ide na vrh ulaznog steka.${b.length ? " Izlazni se ne dira: u njemu su stariji, i oni izlaze pre njega." : ""}`, ["self.inbox.push(item);"], { look: o.id }); }
        if (!b.length && a.length) {
          push(i, `Izlazni stek je prazan, a u ulaznom je najstariji na dnu. Zato se presipa ceo ulazni, odozgo nadole.`, ["if self.outbox.is_empty()"]);
          spills++;
          while (a.length) { const x = a.pop(); b.push(x); push(i, `${x.push} prelazi na vrh izlaznog steka. ${a.length ? `U ulaznom ih je još ${a.length}.` : "To je bio poslednji, i najstariji je sada na vrhu."}`, ["while let Some(item) = self.inbox.pop()", "self.outbox.push(item);"], { look: x.id }); }
        }
        if (!b.length) return push(i, EMPTY, ["self.outbox.pop()"]);
        const x = b.pop(); out.push(x);
        push(i, `Sa vrha izlaznog steka izlazi ${x.push}, najstariji od svih. ${b.length ? "Za sledeći izlazak ne treba ništa presipati." : "Izlazni stek je sada prazan, pa će sledeći izlazak morati da presipa."}`, ["self.outbox.pop()"]);
      });
      const rest = [...b].reverse().concat(a);
      push(ops.length, `Gotovo. Presipanja je bilo ${spills}. Svaki element je presut najviše jednom. Rezultat: ${answer(out, rest)}.`, [], { answer: answer(out, rest) });
      return frames;
    },
    draw(f, { ops }) {
      const m = [...opsRow(ops, f.op), label("ta", 240, 430, "ulazni", { anchor: "middle" }), label("tb", 520, 430, "izlazni", { anchor: "middle" })];
      for (const [k, x, s] of [["a", 180, f.a], ["b", 460, f.b]]) {
        m.push(mark.link(`${k}l`, x - 6, 56, x - 6, 412), mark.link(`${k}d`, x - 6, 412, x + 126, 412), mark.link(`${k}r`, x + 126, 412, x + 126, 56));
        s.forEach((o, i) => m.push(mark.cell(`e${o.id}`, x, 384 - i * 25, 120, 23, String(o.push), { size: 14, state: f.look === o.id ? "active" : k === "b" && i === s.length - 1 ? "found" : "idle" })));
      }
      m.push(mid("o", 460, `izašlo: ${list(f.out)}`));
      return m;
    },
  };

  // ---------- 3. Prsten ----------
  const CX = 380, CY = 240, R = 146, polar = (i, cap, r) => { const t = (i / cap) * 2 * Math.PI - Math.PI / 2; return [CX + r * Math.cos(t), CY + r * Math.sin(t)]; };
  const ring = {
    id: "prsten", tab: "Prsten", name: "Prsten", file: "ring", title: "Prsten: posle poslednjeg mesta dolazi nulto", height: 440, best: true,
    time: "O(1), rast u proseku O(1)", space: "O(n)",
    lead: "Pamti se gde je najstariji i koliko ih ima. Elementi stoje gde su upisani, a početak obilazi krug.",
    pro: "Ni ulaz ni izlaz ne pomeraju nikoga, a sve je u jednom komadu memorije.", con: "Kad se napuni, rast prepiše sve. Elementi mogu da budu u dva dela, pa red nije običan isečak niza.",
    article: [
      ["Ideja", `<p>Niz od <i>k</i> mesta se gleda kao krug. ${code("head")} je mesto najstarijeg, a prvo slobodno je ${code("head + len")}, ukrug. Ulaz upiše na slobodno mesto i poveća ${code("len")}, a izlaz pomeri ${code("head")} za jedno i smanji ${code("len")}.</p>`],
      ["Zašto je tačno", `<p>Zauzeta mesta su uvek ${code("head")}, ${code("head + 1")}, ... ${code("head + len − 1")}, po modulu <i>k</i>, i to baš redom kojim su ušli. Dok je ${code("len")} najviše <i>k</i>, to su sve različita mesta. Upis sa ${code("len < k")} zato ne može da pregazi nikog, a kad je ${code("len = k")}, prvo se raste.</p>`],
      ["Zašto se pamti dužina, a ne kraj", `<p>Da se pamte početak i kraj, prazan i pun red bi izgledali isto: u oba slučaja pokazuju na isto mesto. Uobičajeno rešenje je da jedno mesto uvek ostane prazno. Sa dužinom toga nema, i svih <i>k</i> mesta se koristi. Crtež je u tabu „Dublje“.</p>`],
      ["Maska umesto ostatka", `<p>Deljenje je među najsporijim celobrojnim naredbama. Kad je <i>k</i> stepen dvojke, ostatak su samo donji bitovi, pa je ${code("i & (k − 1)")} isto što i ${code("i % k")} (${concept("bitmaska", "bitmaska")}). Zato tabela kreće od 4 i samo se udvostručuje. Sa bilo kojom drugom veličinom maska daje pogrešna mesta, bez ikakve greške pri prevođenju.</p>`],
      ["Rast", `<p>Nije dovoljno samo produžiti niz. Ako je početak na mestu 3, najstariji je na kraju starog niza, a oni posle njega na početku. U dvaput većem krugu ti više nisu jedan do drugog. Zato se pre produžavanja niz zarotira tako da najstariji dođe na mesto 0. Rast je O(n), ali se dešava posle sve više ulazaka, pa je u proseku O(1) (${concept("udvostrucavanje", "udvostručavanje")}).</p>`],
      ["Detalji u Rustu", `<p>Mesto bez elementa mora nešto da sadrži, pa je tip ${code("Option<T>")}. ${code("take()")} vrati element i ostavi ${code("None")}, čime element odmah dobija novog vlasnika. Da se samo pomeri ${code("head")}, tekst ili datoteka bi ostali živi dok ih neko ne pregazi; to proverava test ${code("a_popped_item_is_released")}. Cena je što ${code("Option<u64>")} ima 16 bajtova umesto 8. ${code("VecDeque")} to izbegava neupisanom memorijom i ${code("unsafe")} kodom.</p>`],
    ],
    frames({ ops }) {
      let slots = Array(4).fill(null), head = 0, len = 0; const out = [], frames = [];
      const push = (op, say, hl, o = {}) => frames.push({ op, slots: [...slots], head, len, out: [...out], say, hl, ...o });
      push(-1, START, []);
      ops.forEach((o, i) => {
        if (o.pop) {
          if (!len) return push(i, EMPTY, ["self.slots[self.head].take()?"]);
          const x = slots[head], from = head; slots[head] = null; head = (head + 1) & (slots.length - 1); len--; out.push(x);
          return push(i, `Sa mesta ${from} izlazi ${x.push}. Početak prelazi na mesto ${head}${head === 0 ? ", jer posle poslednjeg dolazi nulto" : ""}. Ostali nisu ni pipnuti.`, ["self.slots[self.head].take()?", "self.head = (self.head + 1) & (self.slots.len() - 1);"], { left: from });
        }
        if (len === slots.length) {
          push(i, `Svih ${len} mesta je zauzeto, pa za ${o.push} nema gde. Početak je na mestu ${head}.${head ? " Kad bi se niz samo produžio, krug bi se prekinuo na pogrešnom mestu." : ""}`, ["if self.len == self.slots.len()", "self.grow();"], { all: "compare" });
          if (head) { slots = [...slots.slice(head), ...slots.slice(0, head)]; head = 0; push(i, `Niz se prvo zarotira, tako da najstariji, ${slots[0].push}, dođe na mesto 0. Redosled sada ide pravo, bez preloma.`, ["self.slots.rotate_left(self.head);", "self.head = 0;"], { all: "active" }); }
          slots = [...slots, ...Array(slots.length).fill(null)];
          push(i, `Sada se dodaje još toliko praznih mesta. Krug ima ${slots.length} mesta, a svi su i dalje jedan iza drugog.`, ["self.slots.resize_with(size, || None);"], { all: "seen" });
        }
        const raw = head + len, at = raw & (slots.length - 1); slots[at] = o; len++;
        push(i, `Prvo slobodno mesto je ${head} + ${len - 1} = ${raw}${raw !== at ? `, a ukrug je to ${raw} & ${slots.length - 1} = ${at}. Tu je nekad stajao neko ko je već izašao` : ""}. Na njega ide ${o.push}.`, ["[(self.head + self.len) & mask] = Some(item);", "self.len += 1;"], { look: o.id });
      });
      const rest = Array.from({ length: len }, (_, k) => slots[(head + k) & (slots.length - 1)]);
      push(ops.length, `Gotovo. Osim pri rastu, nijedan element nije promenio mesto. Rezultat: ${answer(out, rest)}.`, [], { answer: answer(out, rest) });
      return frames;
    },
    draw(f, { ops }) {
      const cap = f.slots.length, m = [...opsRow(ops, f.op)], tail = (f.head + f.len) % cap;
      f.slots.forEach((o, i) => {
        const [x, y] = polar(i, cap, R), [lx, ly] = polar(i, cap, R - 38);
        m.push(mark.cell(`s${i}`, x - 19, y - 19, 38, 38, "", { state: f.left === i ? "compare" : o ? "idle" : "ghost" }), label(`i${i}`, lx, ly + 4, String(i), { anchor: "middle", size: 12 }));
        if (o) m.push(mark.cell(`e${o.id}`, x - 16, y - 16, 32, 32, String(o.push), { size: 15, state: f.all ?? (f.look === o.id ? "active" : i === f.head ? "found" : "idle") }));
      });
      const ray = (key, i, o) => { const [x1, y1] = polar(i, cap, 46), [x2, y2] = polar(i, cap, R - 52); return mark.link(key, x1, y1, x2, y2, { arrow: true, ...o }); };
      m.push(ray("h", f.head, { state: "found" }));
      if (f.len && f.len < cap) m.push(ray("t", tail, { state: "active" }));
      m.push(mid("c1", CY - 6, `prvi: ${f.head}`, { size: 13 }), mid("c2", CY + 14, f.len < cap ? `upis: ${tail}` : "pun", { size: 13 }));
      m.push(mid("o", 428, `izašlo: ${list(f.out)}`));
      return m;
    },
  };

  // ---------- poređenje ----------
  const LAYOUTS = [["stalno", "stalno isti broj čeka"], ["talas", "svi uđu, pa svi izađu"], ["zastoj", "samo prvi izlazak"]];
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata u redu", layouts: LAYOUTS,
    benchNote: "Elementi su <code>u64</code>. Prva dva rasporeda su vreme za <b>1.000 elemenata</b> (svaki jednom uđe i jednom izađe), medijana 15 krugova od po najmanje 8 ms. Treći je vreme <b>jednog jedinog</b> izlaska iz reda u kome ih čeka n, medijana 5 krugova nad mnogo takvih redova. Svako merenje je u novom procesu, <code>cargo run --release</code>. Krug duži od 100 ms meren je tri puta, a duži od sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: prsten",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (x) => (x == null ? "nije mereno" : x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const N = 100000, FILES = [["shifting", "pomeranje"], ["two_stacks", "dva steka"], ["ring", "prsten"], ["modulo", "prsten sa %"], ["std", "VecDeque"]];
      const a = (k, n = N) => row(bench[k], n), versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brže` : `${r(mine / other)} puta sporije`);
      const listed = (file) => LAYOUTS.map(([k, name]) => [name, bench[k].filter((b) => b[file] != null && b[file] < b.ring * 0.9)]).filter(([, bs]) => bs.length).map(([name, bs]) => `${name} (n = ${bs.map((b) => num(b.n)).join("; ")}; najviše ${r(Math.max(...bs.map((b) => b.ring / b[file])))} puta)`).join("; ") || "ni u jednom merenju za više od 10 %";
      return `<p>Red od 100.000 elemenata:</p><table><thead><tr><th>raspored</th>${FILES.map(([, s]) => `<th>${s}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.map(([k, name]) => `<tr><td>${name}</td>${FILES.map(([f]) => `<td>${t(a(k)[f])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <p>Pomeranje otpada zbog složenosti: izlazak je O(n). Dva steka i prsten su u proseku jednaki po složenosti, ali prsten pri izlasku <b>nikad</b> nema skup slučaj. Prvi izlazak iz reda od 100.000 kod dva steka traje ${t(a("zastoj").two_stacks)}, a kod prstena ${t(a("zastoj").ring)}. Skup potez kod prstena postoji samo pri ulasku koji pokrene rast, i prestaje kad veličina jednom bude dovoljna.</p>
        <ul><li><b>Gde gubi od dva steka:</b> ${listed("two_stacks")}.</li>
        <li><b>Gde gubi od pomeranja:</b> ${listed("shifting")}. Na 10 elemenata je pomeranje u stalnom redu ${t(a("stalno", 10).shifting)} prema ${t(a("stalno", 10).ring)}, pa za tako kratke redove razlika retko ima značaja.</li>
        <li><b>Maska naspram ostatka:</b> sa ${code("%")} je isti prsten u stalnom redu od 100.000 ${versus(a("stalno").modulo, a("stalno").ring)}. U druga dva rasporeda poređenje nije sasvim isto, jer je njemu veličina zadata unapred i nikad ne raste.</li>
        <li><b>Gde pobeđuje biblioteka:</b> ${code("VecDeque")} je brži od izabranog ovde: ${listed("std")}.</li>
        <li><b>U stvarnom programu</b> uzmi ${code("VecDeque")}. Sopstveni prsten vredi kad veličina mora da bude stalna: poslednjih k merenja, zvuk, ili mesto bez alokacije.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pomeranje</th><th>dva steka</th><th>prsten</th></tr></thead><tbody>
        <tr><td>i-ti od početka</td><td>${code("items[i]")}</td><td>zavisi u kom je steku</td><td>${code("slots[(head + i) & mask]")}</td></tr>
        <tr><td>dodavanje i na početak</td><td>pomera sve</td><td>na izlazni stek, O(1)</td><td>${code("head")} ide unazad, O(1)</td></tr>
        <tr><td>uzimanje i sa kraja</td><td>O(1)</td><td>kad je ulazni prazan, presipanje unazad</td><td>O(1)</td></tr>
        <tr><td>svi kao jedan isečak</td><td>odmah</td><td>ne može</td><td>najviše dva isečka</td></tr>
        <tr><td>najveći element u redu</td><td>pregleda sve</td><td>svaki stek pamti svoj, O(1)</td><td>treba još jedan red</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>U stalnom redu su dva steka i prsten ravne linije, a pomeranje raste srazmerno dužini. U talasu je cena po elementu na početku viša, jer se mala tabela pravi i raste iznova u svakom krugu, pa se taj trošak deli na malo elemenata.</p>
        <p>Raspored „samo prvi izlazak“ pokazuje ono što prosek krije. Kod dva steka je to presipanje svih koji čekaju, i stubac raste kao i kod pomeranja. I kod prstena broj blago raste, ali ne zbog posla: mnogo velikih redova ne staje u keš, pa se čeka memorija.</p>`],
      ["Stalna veličina: pun red", `
        <p>Čest oblik prstena uopšte ne raste. Tada mora da se odluči šta se radi kad je pun, i to je odluka programa, a ne strukture:</p>
        <ul><li><b>odbij novi</b>, kao modul ${code("modulo")} u ovom paketu: ${code("push")} vraća ${code("Err(item)")}, pa onaj ko šalje zna da uspori;</li>
        <li><b>pregazi najstarijeg</b>: poslednjih k merenja ili redova dnevnika;</li>
        <li><b>čekaj</b> dok se ne oslobodi mesto: tako se ponaša ${code("std::sync::mpsc::sync_channel")} između niti.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Povezana lista.</b> Ulaz i izlaz su O(1) i bez rasta, ali je svaki element posebna alokacija. Zašto je to skupo vidi se na stranici <a href="../../memory/box_list/index.html">o listi na heap-u</a>.</li>
        <li><b>Prozor bez kruga.</b> ${code("Vec")} i brojač početka, pa se povremeno obrišu svi potrošeni odjednom. U proseku je O(1), ali opet sa retkim skupim potezom, kao dva steka.</li>
        <li><b>Prsten između niti.</b> Jedan piše, drugi čita, bez zaključavanja. Raspored je isti, a težina je u redosledu upisa u memoriju, što je druga tema.</li><li><a href="../../memory/vec_deque_ring/index.html"><b>VecDeque in memory</b></a>: gotov tip iz std, i njegova dva dela u memoriji.</li>
        <li><b>Dve niti.</b> Isti krug između jedne koja šalje i jedne koja prima, bez brave: <a href="../spsc_queue/index.html"><b>SPSC queue</b></a>.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const strip = (key, y, items, o = {}) => items.flatMap((v, i) => [mark.cell(`${key}${i}`, 140 + i * 60, y, 56, 44, v, { size: 17, sub: String(i), state: o.look?.(i, v) ?? (v === "" ? "ghost" : "idle") })]);
  const deep = {
    title: "Prsten iznutra",
    figures: {
      "Pun ili prazan": {
        label: "početak i kraj na istom mestu", height: 190,
        frames: () => [
          { v: ["", "", "", ""], head: 0, tail: 0, say: "Prazan red. Početak pokazuje na mesto 0, a i kraj (mesto za sledeći upis) na mesto 0." },
          { v: ["A", "B", "", ""], head: 0, tail: 2, say: "Posle dva ulaska je kraj na mestu 2. Broj elemenata je razlika: 2 − 0." },
          { v: ["A", "B", "C", "D"], head: 0, tail: 0, say: "Posle još dva, kraj je obišao krug i opet je na 0. Razlika je 0, isto kao kod praznog reda, a u njemu su četiri elementa. Iz početka i kraja se to ne vidi." },
          { v: ["A", "B", "C", "D"], head: 0, tail: 0, len: 4, say: "Zato se pamti dužina. Prazan je len = 0, pun je len = 4, a kraj se izračuna kad zatreba." },
        ],
        draw: (f) => [...strip("a", 46, f.v, { look: (i, v) => (v === "" ? "ghost" : f.len ? "found" : "idle") }), label("h", 420, 60, `početak: ${f.head}`), label("t", 420, 84, `kraj: ${f.tail}`), label("l", 420, 108, f.len ? `len: ${f.len}` : `kraj − početak: ${f.tail - f.head}`), mid("leg", 160, f.len ? "dužina razlikuje pun od praznog" : f.v[3] ? "pun, a izgleda kao prazan" : f.v[0] ? "dva čekaju" : "prazan")],
      },
      "Zašto maska traži stepen dvojke": {
        label: "i & (k − 1) za k = 8 i za k = 6", height: 230,
        frames: () => [
          { n: 0, say: "Red od 8 mesta. Broj 8 − 1 = 7 je u binarnom zapisu 0111: sve jedinice na donjim mestima." },
          { n: 1, say: "Položaj 10 je 1010. Maska zadrži donja tri bita, 010, dakle 2. Tačno toliko je i 10 mod 8, jer su viši bitovi umnošci broja 8." },
          { n: 2, say: "Sa 6 mesta je maska 5, odnosno 0101, i u njoj postoji rupa. Za položaj 10 daje 0, a 10 mod 6 je 4." },
          { n: 3, say: "Gore od toga: sa maskom 0101 mogu da se dobiju samo 0, 1, 4 i 5. Mesta 2 i 3 se nikad ne bi koristila, a elementi bi se gazili." },
        ],
        draw(f) {
          const six = f.n >= 2, bits = (n) => n.toString(2).padStart(4, "0"), m = [label("r1", 60, 56, "položaj 10"), label("r2", 60, 112, six ? "maska 5" : "maska 7"), label("r3", 60, 168, "rezultat")];
          const line = (key, y, n, state) => [...bits(n)].forEach((b, i) => m.push(mark.cell(`${key}${i}`, 200 + i * 50, y, 44, 40, b, { size: 18, state: typeof state === "function" ? state(i) : state })));
          const mask = six ? 5 : 7;
          line("p", 30, 10, "idle"); line("m", 86, mask, (i) => (bits(mask)[i] === "1" ? "active" : "dim"));
          if (f.n >= 1) line("z", 142, 10 & mask, six ? "compare" : "found");
          m.push(label("c", 440, 168, f.n === 0 ? "" : `= ${10 & mask}, a 10 mod ${six ? 6 : 8} = ${10 % (six ? 6 : 8)}`));
          if (f.n === 3) m.push(label("d", 440, 112, "moguće: samo 0, 1, 4, 5"));
          return m;
        },
      },
      "Šta se pokvari kad se niz samo produži": {
        label: "pun krug sa početkom na mestu 2", height: 200,
        frames: () => [
          { v: ["C", "D", "A", "B"], head: 2, t: "pun krug, najstariji je A", say: "Najstariji je A na mestu 2. Redosled je A, B, pa preko ivice C, D." },
          { v: ["C", "D", "A", "B", "", "", "", ""], head: 2, bad: true, t: "samo produžen: posle B dolazi prazno", say: "Niz je samo produžen na 8 mesta. Posle B se sada ide na mesto 4, a ono je prazno. C i D su ostali na početku, i do njih se stiže tek posle celog kruga." },
          { v: ["A", "B", "C", "D"], head: 0, t: "prvo rotacija", say: "Ispravno je da se prvo zarotira. A dolazi na mesto 0, i preloma više nema." },
          { v: ["A", "B", "C", "D", "", "", "", ""], head: 0, t: "pa produžavanje", say: "Tek onda se dodaju prazna mesta. Posle D dolazi prvo slobodno, kako i treba." },
        ],
        draw: (f) => [mid("t", 30, f.t), ...strip("g", 60, f.v, { look: (i, v) => (f.bad && i === 4 ? "compare" : v === "" ? "ghost" : i === f.head ? "found" : "idle") }), mid("h", 170, `početak: ${f.head}`)],
      },
    },
    article: [
      ["Odakle ime", `<p>Memorija računara nema krug: niz uvek ima prvo i poslednje mesto. Krug postoji samo u računanju sledećeg mesta. Zato se isto zove i kružni red, ili kružni bafer.</p>`],
      ["Pun ili prazan", `<p>Postoje tri uobičajena izlaza. Može da se pamti dužina, kao ovde. Može jedno mesto uvek da ostane prazno, pa je pun onaj kome je kraj jedno mesto ispred početka. A mogu i početak i kraj samo da rastu, bez modula, i da se modul računa tek pri čitanju: tada je dužina uvek razlika. Treći oblik je čest između niti, jer jedan brojač menja samo onaj ko piše, a drugi samo onaj ko čita.</p>`],
      ["Zašto maska traži stepen dvojke", `<p>Stepen dvojke manje jedan je broj čije su donje cifre sve jedinice, pa maska zadrži baš ostatak (${concept("operacije-nad-bitovima", "operacije nad bitovima")}). Cena je što veličina ne može da bude tačno onolika koliko treba: za 1.025 elemenata se zauzme 2.048 mesta.</p>
        <p>Prevodilac masku sam napravi samo kad je veličina poznata pri prevođenju. Ovde je poznata tek pri pokretanju, pa sa ${code("%")} ostaje pravo deljenje.</p>`],
      ["Šta se pokvari kad se niz samo produži", `<p>Ovu grešku ne otkriva test koji samo dodaje pa skida, jer je tada početak na nuli svaki put kad se raste. Zato test u ovom paketu naizmenično pušta da red raste i da se prazni, 200.000 koraka, i svaki odgovor poredi sa ${code("VecDeque")}.</p>`],
      ["Kako to radi VecDeque", `<p>Isti raspored, sa tri razlike. Prazna mesta su neupisana memorija umesto ${code("None")}, pa ${code("u64")} zauzima 8 bajtova. Veličina ne mora da bude stepen dvojke: umesto maske je jedno poređenje i oduzimanje, što je takođe mnogo jeftinije od deljenja. A pri rastu se premešta samo kraći od dva dela, a ne ceo red.</p>
        <p>Pošto sadržaj može da bude u dva dela, postoji ${code("as_slices")}, koji vraća oba, i ${code("make_contiguous")}, koji ih spoji. Opis svih metoda: <a href="https://doc.rust-lang.org/std/collections/struct.VecDeque.html">dokumentacija za VecDeque</a>.</p>`],
      ["Kad se primenjuje", `<ul><li><b>Obilazak u širinu:</b> polja čekaju redom kojim su otkrivena, kao u <a href="../../algorithms/bfs/index.html">Breadth-first search</a>.</li><li><b>Poslednjih k vrednosti:</b> prosek ili najveća vrednost u prozoru, sa stalnom memorijom.</li><li><b>Tajmeri:</b> mesta u krugu su trenuci, a kazaljka ide od jednog do drugog, kao u <a href="../timing_wheel/index.html">Timing wheel</a>.</li><li><b>Zvuk, mreža, serijska veza:</b> jedan deo programa upisuje, drugi čita, i ne idu istom brzinom.</li></ul>`],
      ["Prednosti i mane", `<table><thead><tr><th>prednost</th><th>mana</th></tr></thead><tbody><tr><td>ulaz i izlaz bez pomeranja</td><td>rast prepisuje sve</td></tr><tr><td>jedan komad memorije, i posle starta bez alokacija</td><td>memorija se ne smanjuje sama kad se red isprazni</td></tr><tr><td>i-ti element u O(1)</td><td>umetanje ili brisanje u sredini i dalje pomera</td></tr></tbody></table>`],
    ],
  };

  LC.start({
    title: "Ring buffer", group: "Queues", home: "data_structures/index.html", strict: true,
    summary: "Red u kome se niko ne pomera: početak obilazi krug, a oslobođena mesta se ponovo koriste. Napravljen od običnog Vec-a, sa maskom i rastom.",
    input: {
      fields: [{ id: "ops", label: "operacije", size: 44 }],
      presets: [
        { label: "Krug se zatvori, pa raste", values: { ops: "1 2 3 - - 4 5 6 - 7" } },
        { label: "Rast dok je početak u sredini", values: { ops: "1 2 3 4 - - 5 6 7" } },
        { label: "Uvek samo jedan čeka", values: { ops: "1 - 2 - 3 - 4 - 5 - 6 -" } },
        { label: "Svi uđu, pa svi izađu", values: { ops: "1 2 3 4 5 - - - - -" } },
        { label: "Izlazak iz praznog", values: { ops: "- 1 - - 2" } },
        { label: "Dva rasta", values: { ops: "1 2 3 4 5 6 7 8 9 - - 10" } },
      ],
      parse(v) {
        const parts = v.ops.trim().split(/[\s,]+/).filter(Boolean);
        if (parts.length < 1 || parts.length > 14) throw new Error("Za prikaz treba od 1 do 14 operacija.");
        const ops = parts.map((p, id) => {
          if (p === "-") return { pop: true };
          if (!/^\d{1,2}$/.test(p)) throw new Error(`„${p}“: piše se broj od 0 do 99 (ulazi) ili minus (izlazi prvi).`);
          return { push: Number(p), id };
        });
        if (ops.every((o) => o.pop)) throw new Error("Bar jedan element treba da uđe.");
        return { ops };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 14), odds = 0.5 + rnd() * 0.5;
        const ops = Array.from({ length: n }, (_, id) => (rnd() < odds ? { push: Math.floor(rnd() * 100), id } : { pop: true }));
        if (ops.every((o) => o.pop)) ops[0] = { push: 7, id: 0 };
        return { ops };
      },
      valid: ({ ops }, ans) => ans === expected(ops),
    },
    scenes: [task, shifting, stacks, ring], compare, deep,
  });
})();
