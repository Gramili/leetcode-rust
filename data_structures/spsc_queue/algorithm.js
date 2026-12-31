// SPSC queue: red između tačno dve niti, bez brave, naspram Mutex-a i sync_channel-a. Raspored niti je ulaz. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, diagram } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const doc = (path, text) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const list = (a) => (a.length ? a.join(", ") : "ništa");

  // ---------- dve niti, korak po korak ----------
  // `plan` je niz slova: P je korak niti koja šalje, C niti koja prima. Posle njega idu naizmenično, dok sve ne stigne.
  const LIMIT = 400;
  /**
   * Pusti obe niti po rasporedu. `actor(who, s)` uradi jedan korak i vrati polja kadra, ili null kad ta nit nema više posla.
   * Stanje `s` je zajedničko: mesta (`slots`: { v, state }), brojači head i tail, šta je sledeće za slanje i šta je primljeno.
   */
  function play({ items, cap, plan }, actor, intro, extra = {}) {
    const s = { items, cap, slots: Array.from({ length: cap }, () => ({ v: "?", state: "ghost" })), head: 0, tail: 0, sent: 0, got: [], p: 0, c: 0, tries: 0, asks: 0, told: {}, ...extra }, f = [];
    const snap = (o) => f.push({ slots: s.slots.map((x) => ({ ...x })), head: s.head, tail: s.tail, sent: s.sent, got: [...s.got], at: -1, who: null, pSay: "", cSay: "", right: "", ...o });
    const once = (key, long, short = "") => { const first = !s.told[key]; s.told[key] = true; return first ? long : short; };
    s.once = once;
    const finished = () => s.got.length === items.length && s.c === 0 && s.sent === items.length && s.p === 0;
    snap({ top: "red je prazan", ...intro });
    let at = 0, turn = 0;
    while (!finished() && at + turn < LIMIT) {
      const inPlan = at < plan.length, who = inPlan ? plan[at] : "PC"[turn % 2], o = actor(who, s, inPlan), before = f.at(-1);
      // Isti neuspeo pokušaj iste niti više puta zaredom je jedan kadar; brojači ipak broje svaki.
      if (o?.fail && before.fail && before.who === who) Object.assign(before, { at, after: !inPlan, right: o.right ?? before.right, headSeen: o.headSeen, tailSeen: o.tailSeen });
      else if (o) snap({ at, who, after: !inPlan, ...o });
      if (inPlan) at++; else turn++;
    }
    return { f, s, snap };
  }
  const nextItem = (s) => (s.sent < s.items.length ? s.items[s.sent] : null);
  const full = (s) => s.tail - s.head === s.cap;

  // ---------- crtež ----------
  const SX = 252, SW = 64, LEFT = { x: 16, y: 74, w: 200, h: 106 }, RIGHT = { x: 544, y: 74, w: 200, h: 106 };
  const draw = (o = {}) => (f, { items, cap, plan }) => {
    const out = [strong("top", 16, 24, f.top), ...(f.right ? [strong("cnt", W - 16, 24, f.right, { anchor: "end" })] : [])];
    [...plan].forEach((w, i) => out.push(mark.cell(`pl${i}`, 16 + i * 18, 38, 16, 22, w, { size: 12, state: i < f.at || f.after ? "seen" : i === f.at ? "active" : "idle" })));
    const next = f.sent < items.length ? items[f.sent] : null;
    out.push(...diagram.box("P", LEFT, "Producer", { lines: [next == null ? "sve je poslato" : `šalje: ${next}`, ...(o.pLines?.(f) ?? []), f.pSay || "—"], state: f.who === "P" ? (f.bad ? "compare" : "active") : "idle" }));
    out.push(...diagram.box("C", RIGHT, "Consumer", { lines: [`primljeno poruka: ${f.got.length}`, ...(o.cLines?.(f) ?? []), f.cSay || "—"], state: f.who === "C" ? (f.bad ? "compare" : "active") : "idle" }));
    const x0 = SX + ((4 - cap) * SW) / 2;
    f.slots.forEach((x, i) => out.push(mark.cell(`s${i}`, x0 + i * SW, 100, SW - 6, 42, String(x.v), { size: 17, sub: o.sub ? o.sub(x) : `mesto ${i}`, state: x.state })));
    if (o.lock) out.push(mark.cell("lock", 300, 196, 160, 30, f.lock ? `brava: ${f.lock}` : "brava: slobodna", { size: 13, state: f.lock ? "active" : "ghost" }));
    else out.push(mark.cell("tail", 252, 196, 122, 30, `tail: ${f.tail}`, { size: 14, state: f.touch === "tail" ? (f.bad ? "compare" : "found") : f.read === "tail" ? "active" : "idle" }), mark.cell("head", 386, 196, 122, 30, `head: ${f.head}`, { size: 14, state: f.touch === "head" ? "found" : f.read === "head" ? "active" : "idle" }), label("tl", 242, 216, "upisano", { anchor: "end" }), label("hl", 518, 216, "uzeto"));
    out.push(label("gl", 16, 270, "primljeno"));
    items.forEach((v, i) => { const g = f.got[i]; out.push(mark.cell(`g${i}`, 110 + i * 66, 250, 60, 32, g == null ? "" : String(g), { size: 15, state: g == null ? "ghost" : g === v ? "found" : "compare" })); });
    return out;
  };
  const HEIGHT = 300;
  const answer = (items) => `primljeno: ${items.join(", ")}`;

  // ---------- zadatak: brojač pre podatka ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Bez brave: brojač objavljen pre poruke", height: HEIGHT,
    lead: "Jedna nit šalje poruke, druga ih prima, kroz niz stalne veličine. Red gore je raspored: <b>P</b> je jedan korak niti koja šalje, <b>C</b> niti koja prima. Šta može da pođe po zlu ako samo dva reda zamene mesta?",
    article: [
      ["Šta se traži", `<p>${code("push(poruka)")} vraća poruku nazad kad mesta nema, a ${code("pop()")} vraća ${code("None")} kad je prazno. Poruke stižu <b>sve, jednom i redom</b>. Pošiljalac je tačno jedan i primalac je tačno jedan; to je uslov, i od njega zavisi sve što sledi.</p><p>Takav par se sreće kod zvuka (nit koja čita fajl i nit koja pušta), kod mreže (jedna nit čita, druga obrađuje) i u dnevniku koji piše posebna nit.</p>`],
      ["Kako je red napravljen", `<p>To je ${page("data_structures/ring_buffer", "kružni niz")}: posle poslednjeg mesta dolazi nulto. Umesto početka i dužine ovde stoje dva brojača koji samo rastu: ${code("tail")} kaže koliko je poruka ukupno upisano, a ${code("head")} koliko je uzeto. Mesto poruke je ostatak pri deljenju sa brojem mesta. Zašto ne može zajednička dužina, pokazuje tab „Dublje“.</p>`],
      ["Ključno zapažanje", `<p>Mesta između ${code("head")} i ${code("tail")} pripadaju primaocu, sva ostala pošiljaocu. Brojač je, dakle, <b>predaja vlasništva</b>: čim ga pošiljalac poveća, mesto više nije njegovo. Zato mora da bude poslednja stvar koju uradi. Ako ga poveća pre upisa, predao je mesto u kome još ništa ne piše.</p>`],
      ["Zašto se to ne vidi u probi", `<p>Greška se javlja samo kad druga nit uđe baš između ta dva koraka. To može da bude jednom u milion poruka. Ovde je raspored deo unosa, pa se isti slučaj može ponoviti koliko god puta treba. Test ${code("data_before_counter")} na malom modelu isproba <b>sve</b> rasporede: sa brojačem na kraju nijedan ne pukne, a sa brojačem na početku neki pukne.</p>`],
      ["Nije dovoljno da redovi budu dobro poređani", `<p>I kad u kodu piše prvo poruka, pa brojač, ni prevodilac ni procesor nisu dužni da druga nit to vidi tim redom. To mora da se zatraži, parom ${code("Release")} i ${code("Acquire")}. Objašnjeno je u sceni „Dva brojača“.</p>`],
    ],
    frames(input) {
      const { items } = input;
      const { f, s, snap } = play(input, (who, s) => {
        if (who === "P") {
          const v = nextItem(s); if (v == null) return null;
          const i = s.tail % s.cap;
          if (s.p === 0) { if (full(s)) { s.tries++; return { fail: true, top: "nema mesta", pSay: "puno, opet kasnije", read: "head", say: `Upisano je ${s.tail}, a uzeto ${s.head}: razlika je ${s.cap}, dakle red je pun. ${v} čeka.` }; } s.p = 1; return { top: `provera: mesto ${i} je slobodno`, pSay: "ima mesta", read: "head", say: `Upisano je ${s.tail}, a uzeto ${s.head}. Ima mesta, pa će ${v} na mesto ${i}.` }; }
          if (s.p === 1) { s.p = 2; s.tail++; s.slots[i].state = "active"; return { top: "brojač je objavljen, a poruka nije upisana", pSay: "prvo brojač!", touch: "tail", bad: true, say: s.once("early", `Ovaj pošiljalac prvo poveća <code>tail</code> na ${s.tail}, pa tek onda upiše poruku. Od ovog trenutka primalac misli da je mesto ${i} spremno.`, `Opet prvo brojač: ${s.tail}. Na mestu ${i} još stoji ono od ranije.`) }; }
          const at = (s.tail - 1) % s.cap, late = s.got.length > s.sent; s.p = 0; s.sent++; s.slots[at] = { v, state: s.head >= s.tail ? "ghost" : "idle" };
          return { top: `upis: ${v} na mesto ${at}`, pSay: "tek sada upis", say: late ? `Poruka ${v} je stigla na mesto ${at}, ali prekasno: primalac je to mesto već pročitao. Niko je više neće uzeti.` : s.once("lucky", `Poruka ${v} je na mestu ${at}. Ovog puta primalac nije stigao da je pročita pre upisa, pa se greška ne vidi.`, `${v} je na mestu ${at}, slučajno na vreme.`) };
        }
        if (s.got.length === s.items.length && s.c === 0) return null;
        const i = s.head % s.cap;
        if (s.c === 0) { if (s.head === s.tail) { s.tries++; return { fail: true, top: "prazno", cSay: "nema ničega", read: "tail", say: `<code>head</code> i <code>tail</code> su oba ${s.head}, pa nema šta da se uzme.` }; } s.c = 1; return { top: `primalac vidi tail ${s.tail}`, cSay: "nešto je stiglo", read: "tail", say: `<code>tail</code> je ${s.tail}, a uzeto je ${s.head}. Primalac zaključuje da ga na mestu ${i} čeka poruka.` }; }
        if (s.c === 1) { const v = s.slots[i].v, want = s.items[s.got.length], ok = v === want; s.c = 2; s.got.push(v); return { top: ok ? `pročitano: ${v}` : `pročitano je pogrešno: ${v}`, cSay: ok ? `uzima ${v}` : v === "?" ? "smeće iz memorije" : `stara poruka ${v}`, bad: !ok, say: ok ? s.once("ok", `Na mestu ${i} je ${v}, i to je baš poruka koja je na redu.`, `Uzima se ${v}, kako i treba.`) : v === "?" ? `Na mestu ${i} još <b>ništa nije upisano</b>. Pročitani su bajtovi koji su se tu zatekli. Za broj je to pogrešan broj, a za <code>String</code> pokazivač u nigde.` : `Na mestu ${i} je još ${v}, iz prethodnog kruga. Trebalo je ${want}. Poruka ${v} je primljena <b>dvaput</b>, a sa tekstom bi se ista memorija dvaput oslobodila.` }; }
        s.c = 0; s.head++; if (s.slots[i].state !== "active") s.slots[i].state = "ghost"; return { top: `mesto ${i} je vraćeno`, cSay: "gotovo", touch: "head", say: s.once("back", `<code>head</code> je ${s.head}: mesto ${i} opet pripada pošiljaocu.`, `Mesto ${i} je vraćeno, <code>head</code> je ${s.head}.`) };
      }, { say: `Poruke za slanje: ${list(items)}. Mesta u redu: ${input.cap}, i u svakom je ono što se zateklo u memoriji. <code>tail</code> broji upisane, a <code>head</code> uzete poruke.` });
      const wrong = s.got.filter((v, i) => v !== items[i]).length;
      snap({ after: true, top: wrong ? `pogrešno primljeno: ${wrong} od ${items.length}` : "ovog puta je prošlo", bad: wrong > 0, answer: `treba da stigne: ${items.join(", ")}`, say: `Poslato je ${items.join(", ")}, a primljeno ${list(s.got)}. ${wrong ? "Nijedna nit nije pala i nijedan broj nije van opsega; pogrešan je samo redosled dva reda." : "U ovom rasporedu primalac nijednom nije ušao između brojača i upisa. Greška je i dalje tu, i čeka drugi raspored."} Rešenja koja slede dobijaju isti raspored.` });
      return f;
    },
    draw: draw(),
  };

  // ---------- 1. brava ----------
  const locked = {
    id: "brava", tab: "1. Mutex", name: "Mutex i VecDeque", file: "locked", title: "Obična brava: tačno, ali se niti čekaju", height: HEIGHT,
    time: "O(1)", space: "O(kapacitet)",
    lead: "Red iz standardne biblioteke iza brave. Ko drži bravu, radi sa redom sam, pa redosled koraka unutra nije važan.",
    pro: "Desetak redova, bez nesigurnog koda, i radi za bilo koji broj niti", con: "Jedna nit drži bravu, druga stoji, iako bi radile na različitim mestima",
    article: [
      ["Ideja", `<p>${code("Arc<Mutex<VecDeque<T>>>")}, i ograničenje broja mesta. Svaki ${code("push")} i ${code("pop")} zaključa, uradi posao i otključa. ${concept("vecdeque", "<code>VecDeque</code>")} je kružni niz, pa su oba O(1).</p>`],
      ["Zašto je tačno", `<p>Unutra je uvek najviše jedna nit. Ona može i da upiše brojač pre poruke, niko to neće videti: brava se otpušta tek kad je sve gotovo, a sledeća nit posle zaključavanja vidi sve što je prethodna uradila.</p>`],
      ["Šta se plaća", `<p>Pošiljalac piše na kraj, primalac čita sa početka. U redu sa hiljadu poruka oni nemaju ništa zajedničko, a brava ih ipak stavlja u isti red čekanja. Još gore: nit koja drži bravu može da ostane bez procesora, i tada druga čeka dok se prva ne vrati.</p>`],
      ["Primalac koji stalno pita", `<p>Ovde ${code("pop")} odmah vraća ${code("None")}. Ako primalac u petlji pita „ima li nešto“, svaki put zaključa, i baš time smeta pošiljaocu. Uobičajen lek je ${code("Condvar")}, na kome primalac spava dok ga ne probude. Kako izgleda, i ko drži bravu u kom trenutku, prikazano je na stranici ${page("memory/shared_state", "Shared state")}.</p>`],
      ["Kad je baš ovo dobro", `<p>Kad poruka ima stotinu u sekundi, ili je obrada svake mnogo duža od zaključavanja. Tada razlika ne može ni da se izmeri, a kod može da pročita svako. Uz to jedino ovde može „pogledaj sve što čeka“ ili „izbaci poruku iz sredine“.</p>`],
      ["Detalji u Rustu", `<p>${code("lock()")} vraća grešku ako je neka nit pala dok je držala bravu. Ovde se red ipak koristi dalje, kroz ${code("PoisonError::into_inner")}, jer se jednim ${code("push_back")} ne može ostaviti napola izmenjen.</p>`],
    ],
    frames(input) {
      const { items } = input; let holder = null, waits = 0;
      const right = () => `čekanja na bravu: ${waits}`;
      const { f, s, snap } = play(input, (who, s, inPlan) => {
        const mine = who === "P" ? "Producer" : "Consumer", me = who === "P" ? "p" : "c", say = who === "P" ? "pSay" : "cSay", push = who === "P";
        if (push && nextItem(s) == null && s.p === 0) return null;
        if (!push && s.got.length === s.items.length && s.c === 0) return null;
        if (s[me] === 0) {
          if (holder && !inPlan) return null;
          if (holder) { waits++; return { fail: true, lock: holder, right: right(), top: `${mine} čeka bravu`, [say]: "čeka bravu", bad: true, hl: push ? ["let mut items = self.lock();"] : ["self.lock().pop_front()"], say: s.once("wait", `Bravu drži ${holder}, pa ${mine} stoji, iako mu treba drugo mesto u redu. Korak je potrošen, a ništa nije urađeno.`, `${mine} opet čeka: bravu drži ${holder}.`) }; }
          holder = mine; s[me] = 1; return { lock: holder, right: right(), top: `${mine} zaključava`, [say]: "drži bravu", hl: push ? ["let mut items = self.lock();"] : ["self.lock().pop_front()"], say: s.once(`lock${who}`, `${mine} uzima bravu. Dok je drži, druga nit ne može ni da pogleda u red.`, `${mine} uzima bravu.`) };
        }
        if (s[me] === 1) {
          s[me] = 2;
          if (push) {
            const v = nextItem(s), i = s.tail % s.cap;
            if (full(s)) { s.p = 3; s.tries++; return { lock: holder, right: right(), top: "red je pun", pSay: "puno", hl: ["if items.len() == self.capacity {", "return Err(item);"], say: `U redu je već ${s.cap}. ${v} se vraća pošiljaocu, koji će probati ponovo. Za to je ipak morao da zaključa.` }; }
            s.slots[i] = { v, state: "idle" }; s.tail++; s.sent++; return { lock: holder, right: right(), top: `upis: ${v}`, pSay: `upisuje ${v}`, hl: ["items.push_back(item);"], say: `${v} ide na kraj reda. ${s.once("inside", "Šta se unutra menja prvo, nije važno: niko ne gleda.")}` };
          }
          if (s.head === s.tail) { s.tries++; return { lock: holder, right: right(), top: "red je prazan", cSay: "prazno", hl: ["self.lock().pop_front()"], say: "Red je prazan, i vraća se <code>None</code>. I za to je trebala brava." }; }
          const i = s.head % s.cap, v = s.slots[i].v; s.slots[i].state = "ghost"; s.head++; s.got.push(v); return { lock: holder, right: right(), top: `uzeto: ${v}`, cSay: `uzima ${v}`, hl: ["self.lock().pop_front()"], say: `Uzima se najstarija poruka, ${v}.` };
        }
        s[me] = 0; holder = null; return { lock: null, right: right(), top: `${mine} otključava`, [say]: "otključano", hl: push ? ["Ok(())"] : ["pub fn pop(&self) -> Option<T> {"], say: s.once(`free${who}`, `Funkcija se završava i čuvar brave nestaje. Sledeća nit koja zaključa vidi sve što je ${mine} uradio.`, `Brava je slobodna.`) };
      }, { lock: null, right: right(), hl: ["items: Arc<Mutex<VecDeque<T>>>,"], say: `Isti raspored kao u „Zadatku“. Svaki posao su tri koraka: zaključaj, uradi, otključaj. Kad se raspored potroši, nit koja čeka bravu više ne troši korake.` });
      snap({ after: true, lock: null, right: right(), top: "kraj", answer: answer(items), hl: ["items: Arc<Mutex<VecDeque<T>>>,"], say: `Primljeno je ${list(s.got)}, tačno i redom. Koraka potrošenih na čekanje brave: ${waits}. Na pravom računaru je svaki od njih nit koja se vrti ili spava.` });
      return f;
    },
    draw: draw({ lock: true }),
  };

  // ---------- 2. sync_channel ----------
  const channel = {
    id: "kanal", tab: "2. sync_channel", name: "sync_channel", file: "channel", title: "Gotov kanal: svako mesto ima svoju oznaku", height: HEIGHT,
    time: "O(1)", space: "O(kapacitet)",
    lead: "Kanal sa ograničenim brojem mesta iz standardne biblioteke. Pošiljalaca sme da bude više, pa sam brojač ne može da kaže da li je mesto upisano. To piše na samom mestu.",
    pro: "Gotov, bez nesigurnog koda; ume da spava dok čeka, i javlja kad druga strana ode", con: "Plaća se mogućnost da pošiljalaca bude više, i kad je samo jedan",
    article: [
      ["Ideja", `<p>${doc("sync/mpsc/fn.sync_channel.html", "<code>sync_channel(n)</code>")} pravi kanal sa n mesta. Kad je pun, ${code("send")} čeka da se mesto oslobodi, a ${code("try_send")} odmah vrati poruku. Ovde se koristi drugi, da bi sva četiri rešenja imala isti oblik.</p>`],
      ["Kako je iznutra", `<p>Izvorni kod za Rust 1.91 (${code("std/src/sync/mpmc/array.rs")}) je niz mesta, a svako mesto uz poruku ima i broj, ${code("stamp")}. Pošiljalac prvo pomeri ${code("tail")} i tako <b>zauzme</b> mesto, zatim upiše poruku, i na kraju promeni oznaku. Primalac ne veruje brojaču, nego oznaci.</p><p>To je izvedba, a ne obećanje: dokumentacija opisuje samo ponašanje, i iznutra može da se promeni.</p>`],
      ["Zašto ovde sme prvo brojač", `<p>Redosled je isti kao u sceni „Zadatak“, a greške nema. Razlika je u tome <b>na osnovu čega</b> primalac odlučuje. Tamo je brojač značio „spremno“, a ovde znači samo „zauzeto“. Pomeranjem brojača dva pošiljaoca podele mesta, pa mogu da upisuju istovremeno, a oznaka za svako mesto posebno kaže kad je gotovo.</p>`],
      ["Šta to košta", `<p>Brojač se pomera operacijom ${code("compare_exchange")}, koja uspe samo ako ga niko nije promenio u međuvremenu. Kad je pošiljalac samo jedan, uspe svaki put, ali se i tada plaća. Posle svakog upisa se još proverava da li neko spava i čeka poruku.</p>`],
      ["Šta se dobija", `<ul><li>${code("send")} i ${code("recv")} <b>spavaju</b> dok čekaju, i ne troše procesor.</li><li>Kad druga strana ode, to se sazna: ${code("Disconnected")}.</li><li>${code("SyncSender")} može da se kopira, pa drugi pošiljalac ne traži nov red.</li></ul><p>Kako se kanal koristi umesto zajedničkog stanja, pokazuje ${page("rust_patterns/channels", "Channels")}.</p>`],
      ["Zamka: nula mesta", `<p>${code("sync_channel(0)")} je dozvoljen i znači da se svaki ${code("send")} završava tek kad ga neko primi. Za ${code("try_send")} bi to značilo da skoro uvek vraća poruku, pa omotač ovde traži bar jedno mesto.</p>`],
    ],
    frames(input) {
      const { items } = input;
      const { f, s, snap } = play(input, (who, s) => {
        const right = () => `neuspelih pokušaja: ${s.tries}`;
        if (who === "P") {
          const v = nextItem(s); if (v == null) return null;
          if (s.p === 0) {
            const i = s.tail % s.cap;
            if (full(s) || s.slots[i].tag === "čita se") { s.tries++; return { fail: true, right: right(), top: "nema mesta", pSay: "puno", read: "head", hl: ["TrySendError::Full(item) => item,"], say: full(s) ? `Mesto ${i} još drži poruku iz prethodnog kruga, pa se ${v} vraća.` : `Primalac je zauzeo mesto ${i}, ali još čita. Oznaka to kaže, i ${v} mora da sačeka.` }; }
            s.p = 1; s.tail++; s.slots[i] = { ...s.slots[i], state: "active", tag: "piše se" }; return { right: right(), top: `mesto ${i} je zauzeto`, pSay: `zauzima ${i}`, touch: "tail", hl: ["self.to.try_send(item).map_err(|error| match error {"], say: s.once("claim", `<code>tail</code> ide na ${s.tail}, pre upisa. Ovde to znači samo da mesto ${i} više ne može da uzme drugi pošiljalac. Na mestu ne piše da je spremno.`, `Zauzeto je mesto ${i}; <code>tail</code> je ${s.tail}.`) };
          }
          const i = (s.tail - 1) % s.cap;
          if (s.p === 1) { s.p = 2; s.slots[i].v = v; return { right: right(), top: `upis: ${v} na mesto ${i}`, pSay: `upisuje ${v}`, hl: ["self.to.try_send(item).map_err(|error| match error {"], say: `Poruka ${v} je na mestu ${i}, ali oznaka to još ne kaže.` }; }
          s.p = 0; s.sent++; s.slots[i] = { v, state: "idle", tag: "spremno" }; return { right: right(), top: `oznaka: mesto ${i} je spremno`, pSay: "oznaka", hl: ["self.to.try_send(item).map_err(|error| match error {"], say: s.once("stamp", `Tek sada se menja oznaka mesta ${i}. To je predaja: ko je pročita, vidi i poruku upisanu pre nje.`, `Mesto ${i} je spremno.`) };
        }
        if (s.got.length === s.items.length && s.c === 0) return null;
        const i = s.head % s.cap;
        if (s.c === 0) {
          if (s.slots[i].tag !== "spremno") { s.tries++; const busy = s.slots[i].tag === "piše se" && s.tail > s.head; return { fail: true, right: right(), top: busy ? "zauzeto, ali nije spremno" : "prazno", cSay: busy ? "čeka oznaku" : "prazno", hl: ["self.from.try_recv().ok()"], bad: busy, say: busy ? `<code>tail</code> kaže ${s.tail}, a oznaka mesta ${i} da se još piše. Primalac veruje oznaci i pokušava ponovo. <b>Isti trenutak je u „Zadatku“ doneo pogrešnu poruku.</b>` : `Na mestu ${i} nema spremne poruke, i nijedan pošiljalac ga nije zauzeo.` }; }
          s.c = 1; s.head++; s.slots[i] = { ...s.slots[i], state: "active", tag: "čita se" }; return { right: right(), top: `mesto ${i}: oznaka kaže spremno`, cSay: `zauzima ${i}`, touch: "head", hl: ["self.from.try_recv().ok()"], say: `Oznaka kaže da je poruka upisana, pa primalac pomeri <code>head</code> na ${s.head}.` };
        }
        const j = (s.head - 1) % s.cap;
        if (s.c === 1) { s.c = 2; s.got.push(s.slots[j].v); return { right: right(), top: `pročitano: ${s.slots[j].v}`, cSay: `uzima ${s.slots[j].v}`, hl: ["self.from.try_recv().ok()"], say: `Čita se ${s.slots[j].v}. ${s.once("still", "Mesto još nije slobodno, iako je <code>head</code> već pomeren.")}` }; }
        s.c = 0; s.slots[j] = { v: s.slots[j].v, state: "ghost", tag: "prazno" }; return { right: right(), top: `oznaka: mesto ${j} je slobodno`, cSay: "oznaka", hl: ["self.from.try_recv().ok()"], say: s.once("free", `Oznaka opet kaže prazno. I u ovom smeru predaju javlja oznaka, a ne brojač.`, `Mesto ${j} je slobodno za sledeći krug.`) };
      }, { right: "neuspelih pokušaja: 0", hl: ["let (to, from) = sync_channel(capacity.max(1));"], say: "Isti raspored. Ispod svakog mesta piše njegova oznaka. Kod sa strane samo zove kanal; koraci na slici su ono što se dešava u njemu." });
      snap({ after: true, right: `neuspelih pokušaja: ${s.tries}`, top: "kraj", answer: answer(items), hl: ["let (to, from) = sync_channel(capacity.max(1));"], say: `Primljeno je ${list(s.got)}. Svaka poruka je tražila dva upisa sa svake strane: brojač i oznaku. Kad je pošiljalac samo jedan, zauzimanje mesta nema od koga da ga sačuva.` });
      return f;
    },
    draw: draw({ sub: (x) => x.tag ?? "prazno" }),
  };

  // ---------- 3. i 4. dva brojača ----------
  /** Isti koraci za oba reda bez brave. `cached`: strana pamti poslednji viđen tuđi brojač i pita tek kad mora. */
  function counters(input, cached) {
    const HL = cached
      ? { ask: ["self.head_seen = shared.head.0.load(Ordering::Acquire);"], skip: ["let slot = &shared.slots[self.tail & (size - 1)];"], full: ["return Err(item);"], write: ["unsafe { (*slot.get()).write(item) };"], pub: ["shared.tail.0.store(self.tail, Ordering::Release);"], look: ["self.tail_seen = shared.tail.0.load(Ordering::Acquire);"], pass: ["let slot = &shared.slots[self.head & (shared.slots.len() - 1)];"], none: ["return None;"], read: ["let item = unsafe { (*slot.get()).assume_init_read() };"], back: ["shared.head.0.store(self.head, Ordering::Release);"] }
      : { ask: ["let head = shared.head.load(Ordering::Acquire);"], full: ["if tail.wrapping_sub(head) == shared.slots.len() {"], write: ["unsafe { (*slot.get()).write(item) };"], pub: ["shared.tail.store(tail.wrapping_add(1), Ordering::Release);"], look: ["let tail = shared.tail.load(Ordering::Acquire);"], none: ["return None;"], read: ["let item = unsafe { (*slot.get()).assume_init_read() };"], back: ["shared.head.store(head.wrapping_add(1), Ordering::Release);"] };
    return play(input, (who, s) => {
      const seen = () => ({ headSeen: s.headSeen, tailSeen: s.tailSeen, right: `čitanja tuđeg brojača: ${s.asks}` });
      if (who === "P") {
        const v = nextItem(s); if (v == null) return null;
        const i = s.tail % s.cap;
        if (s.p === 0) {
          const ask = !cached || s.tail - s.headSeen === s.cap, before = s.headSeen;
          if (ask) { s.asks++; s.headSeen = s.head; }
          if (s.tail - s.headSeen === s.cap) { s.tries++; return { ...seen(), fail: true, top: "red je pun", pSay: "puno", read: "head", hl: [...HL.ask, ...HL.full], say: cached ? `Zapamćeni <code>head</code> je bio ${before}, po njemu je puno. Pravi je ${s.head}, i zaista je puno: ${s.tail} − ${s.head} = ${s.cap}. ${v} se vraća.` : `Upisano je ${s.tail}, uzeto ${s.head}, a mesta je ${s.cap}. Red je pun, pa se ${v} vraća pošiljaocu.` }; }
          s.p = 1;
          if (cached && !ask) return { ...seen(), top: `mesto ${i} je slobodno, bez pitanja`, pSay: "zna da ima mesta", hl: HL.skip, say: s.once("skipP", `Upisano je ${s.tail}, a poslednji viđen <code>head</code> je ${s.headSeen}. Već po tome ima mesta. Pravi može samo da bude veći, dakle mesta je tada još više. Deljeni brojač se <b>ne čita</b>.`, `${s.tail} − ${s.headSeen} je manje od ${s.cap}, pa mesta sigurno ima. Ni sada se ne pita.`) };
          return { ...seen(), top: `mesto ${i} je slobodno`, pSay: "ima mesta", read: "head", hl: HL.ask, say: cached ? `Po zapamćenom (${before}) bi red bio pun, pa se sada pita. Pravi <code>head</code> je ${s.head}, i mesta ima.` : s.once("askP", `Sopstveni <code>tail</code> je ${s.tail}, i niko drugi ga ne menja. Tuđi <code>head</code> mora da se pročita iz deljene memorije: ${s.head}. Razlika je manja od ${s.cap}, pa mesta ima.`, `<code>head</code> je ${s.head}, a <code>tail</code> ${s.tail}. Ima mesta.`) };
        }
        if (s.p === 1) { s.p = 2; s.slots[i] = { v, state: "active" }; return { ...seen(), top: `upis: ${v} na mesto ${i}`, pSay: `upisuje ${v}`, hl: HL.write, say: s.once("write", `Poruka se upisuje na mesto ${i}, a <code>tail</code> je i dalje ${s.tail}. Primalac za nju još ne zna, pa sme da uđe u bilo kom trenutku.`, `${v} je na mestu ${i}, još neobjavljena.`) }; }
        s.p = 0; s.sent++; s.tail++; s.slots[i].state = "idle"; return { ...seen(), top: `objava: tail je ${s.tail}`, pSay: "objavljuje", touch: "tail", hl: HL.pub, say: s.once("pub", `Brojač je <b>poslednji</b>. <code>Release</code> znači: ko ovaj broj pročita sa <code>Acquire</code>, vidi i sve što je pre njega upisano, dakle i poruku.`, `Mesto ${i} od sada pripada primaocu.`) };
      }
      if (s.got.length === s.items.length && s.c === 0) return null;
      const i = s.head % s.cap;
      if (s.c === 0) {
        const ask = !cached || s.head === s.tailSeen;
        if (ask) { s.asks++; s.tailSeen = s.tail; }
        if (s.head === s.tailSeen) { s.tries++; return { ...seen(), fail: true, top: "prazno", cSay: "prazno", read: "tail", hl: [...HL.look, ...HL.none], say: s.p === 2 ? `Poruka je već na mestu ${i}, ali <code>tail</code> je i dalje ${s.tail}. Primalac kaže „prazno“, i to je tačno: još mu nije predata. <b>Tu je „Zadatak“ pogrešio.</b>` : `Uzeto je ${s.head} i upisano ${s.tail}, dakle nema ničega.` }; }
        s.c = 1;
        if (cached && !ask) return { ...seen(), top: `na mestu ${i} sigurno ima poruke`, cSay: "zna da ima", hl: HL.pass, say: s.once("skipC", `Uzeto je ${s.head}, a prošli put je viđeno da je upisano ${s.tailSeen}. Znači bar još jedna čeka, i pitanje nije potrebno.`, `Po zapamćenom <code>tail</code> (${s.tailSeen}) ima još. Ne pita se.`) };
        return { ...seen(), top: `primalac vidi tail ${s.tail}`, cSay: "ima poruke", read: "tail", hl: HL.look, say: s.once("askC", `<code>tail</code> je ${s.tail}, a uzeto je ${s.head}. Čitanje sa <code>Acquire</code> je drugi deo dogovora: posle njega se vidi i poruka na mestu ${i}.${cached ? ` Broj ${s.tail} se pamti.` : ""}`, `<code>tail</code> je ${s.tail}, dakle na mestu ${i} čeka poruka.`) };
      }
      if (s.c === 1) { const v = s.slots[i].v; s.c = 2; s.slots[i].state = "active"; s.got.push(v); return { ...seen(), top: `pročitano: ${v}`, cSay: `uzima ${v}`, hl: HL.read, say: s.once("read", `Poruka ${v} se uzima. <code>head</code> još nije pomeren, pa pošiljalac ne sme preko nje.`, `Uzima se ${v}.`) }; }
      s.c = 0; s.head++; s.slots[i].state = "ghost"; return { ...seen(), top: `mesto ${i} je vraćeno: head je ${s.head}`, cSay: "vraća mesto", touch: "head", hl: HL.back, say: s.once("back", `Isti dogovor u drugom smeru: tek kad je čitanje gotovo, <code>head</code> ide na ${s.head}, i mesto ${i} opet pripada pošiljaocu.`, `Mesto ${i} je opet slobodno.`) };
    }, { headSeen: 0, tailSeen: 0, right: "čitanja tuđeg brojača: 0", hl: cached ? ["head_seen: usize,", "tail_seen: usize,"] : ["head: AtomicUsize,", "tail: AtomicUsize,"], say: cached ? "Isti raspored i isti koraci kao u prethodnoj sceni. Novo je po jedno polje sa svake strane: poslednji <b>viđen</b> tuđi brojač." : "Isti raspored kao u „Zadatku“, a pošiljalac sada prvo upiše poruku, pa tek onda poveća <code>tail</code>." }, { headSeen: 0, tailSeen: 0 });
  }
  const last = (s) => ({ headSeen: s.headSeen, tailSeen: s.tailSeen, right: `čitanja tuđeg brojača: ${s.asks}` });

  const ring = {
    id: "dva-brojaca", tab: "3. Dva brojača", name: "Dva brojača", file: "ring", title: "Prvo poruka, pa brojač, i nijedna brava", height: HEIGHT,
    time: "O(1)", space: "O(kapacitet)",
    lead: "Isti kružni niz kao u „Zadatku“, sa ispravnim redosledom. <code>tail</code> menja samo pošiljalac, a <code>head</code> samo primalac, pa nema šta da se zaključa.",
    pro: "Nijedna strana nikad ne čeka drugu; kratko je i najbrži je odgovor na jednu poruku", con: "Svaki korak čita brojač koji druga nit stalno menja; traži unsafe",
    article: [
      ["Zašto je tačno", `<p>Svaki brojač ima <b>jednog</b> pisca. Zato ne treba ni ${code("fetch_add")} ni ${code("compare_exchange")}: niko ne može da ga promeni između čitanja i upisa. Tuđi brojač sme da bude zastareo, ali samo na jednu stranu. Ako pošiljalac vidi stariji ${code("head")}, misli da mesta ima manje nego što ga ima. Odustane kad nije morao, ali nikad ne piše preko nepročitane poruke.</p>`],
      ["Release i Acquire", `<p>Iz ${doc("sync/atomic/enum.Ordering.html", "dokumentacije")}: kad se upis sa ${code("Release")} pročita sa ${code("Acquire")}, svi upisi pre njega postaju vidljivi niti koja je pročitala. Ovde ih ima dva para. ${code("tail")} nosi poruku: „upisano je“. ${code("head")} nosi mesto: „pročitano je, piši slobodno“.</p><p>${code("Relaxed")} po istoj dokumentaciji ne daje nikakav redosled, samo nedeljivost. Zato je dovoljan za čitanje <b>sopstvenog</b> brojača, a za tuđi nije.</p>`],
      ["Zašto obična proba to ne uhvati", `<p>Kad se u objavi ${code("Release")} zameni sa ${code("Relaxed")}, test sa dve niti na ovom računaru i dalje prođe. Isti program pušten kroz ThreadSanitizer prijavi trku, i za ${code("tail")} i za ${code("head")}, a za ispravan oblik nijednu u kodu reda. Pogrešan ${code("Ordering")} se dakle ne traži ponavljanjem testa, nego alatom i obrazloženjem.</p>`],
      ["Zašto unsafe", `<p>Prevodilac ne može da zna da niti nikad nisu na istom mestu; to sledi iz brojača. Zato su mesta ${code("UnsafeCell")}, a tip mora sam da izjavi ${code("Sync")}. Bez toga se može samo tako što svako mesto dobije svoju bravu. Taj oblik je izmeren, u <a href="#poredjenje">poređenju</a> je kao „bez unsafe“.</p><p>Koliko je ${code("unsafe")} zatvoren iza sigurnih funkcija, i zašto je to važno, opisuje ${page("rust_patterns/safe_unsafe", "Safe wrapper around unsafe")}.</p>`],
      ["Kako tip čuva „jedan i jedan“", `<p>${code("queue()")} vraća dva različita tipa. Nijedan nema ${code("Clone")}, a ${code("push")} i ${code("pop")} traže ${code("&mut self")}. Dva pošiljaoca zato ne mogu ni da se napišu:</p><pre><code>error[E0599]: no method named \`clone\` found for struct \`Producer\`</code></pre><p>Uslov od koga zavisi ceo dokaz tako ne stoji u komentaru, nego ga proverava prevodilac. To, i zabranu slanja ${code("Rc")}-a, potvrđuju tri primera u ${code("lib.rs")} koji ne smeju da se prevedu.</p>`],
      ["Neuzete poruke", `<p>${code("MaybeUninit")} ne oslobađa ništa sam. Kad obe strane odu, ${code("Drop")} prolazi od ${code("head")} do ${code("tail")} i oslobađa ono što niko nije uzeo. Test ${code("nothing_leaks")} broji: svaka poruka tačno jednom.</p>`],
      ["Brojači koji se prevrnu", `<p>Brojač raste stalno, i jednom bi prešao najveći ${code("usize")}. ${code("wrapping_sub")} i tada daje pravu razliku, a mesto ostaje pravo samo ako je broj mesta stepen dvojke. Zato se kapacitet zaokružuje naviše. Sa 64 bita se do toga ne stiže, ali sa 32 bita su dovoljne četiri milijarde poruka.</p>`],
    ],
    frames(input) {
      const { f, s, snap } = counters(input, false);
      snap({ ...last(s), after: true, top: "kraj", answer: answer(input.items), hl: ["head: AtomicUsize,", "tail: AtomicUsize,"], say: `Primljeno je ${list(s.got)}, tačno i redom, bez ijednog čekanja. Tuđi brojač je pročitan ${s.asks} puta, jednom u svakom pokušaju. To je sada najskuplji deo, jer ga druga nit stalno menja u svom kešu.` });
      return f;
    },
    draw: draw(),
  };

  const spsc = {
    id: "spsc", tab: "4. SPSC queue", name: "SPSC queue", file: "spsc", title: "Pitaj drugu stranu samo kad moraš", height: HEIGHT, best: true,
    time: "O(1)", space: "O(kapacitet)",
    lead: "Isti red, uz dve izmene: svaka strana <b>pamti poslednji viđen tuđi brojač</b>, i brojači stoje daleko jedan od drugog u memoriji.",
    pro: "Dok u redu ima i poruka i mesta, deljeni brojač se skoro ne čita", con: "Kad je red stalno prazan ili stalno pun, pitati se mora svaki put, pa dobitka nema",
    article: [
      ["Ideja", `<p>Tuđi brojač može samo da raste. Ako je pošiljalac video da je uzeto pet, uzeto je i sada <b>bar</b> pet. Po tom broju može da upisuje sve dok ne ispadne da je red pun. Tek tada čita pravi broj, i obično odjednom sazna za mnogo oslobođenih mesta. Isto radi i primalac: jednom sazna da ih čeka dvadeset, pa dvadeset puta ne pita.</p>`],
      ["Zašto je i dalje tačno", `<p>Zapamćen broj je zastareo, a zastareo greši samo na sigurnu stranu, kao i ranije. Red nikad neće reći „puno“ na osnovu zapamćenog: pre toga uvek pročita pravi. Zato oba reda bez brave na istom rasporedu urade iste korake, a razlika je samo u broju čitanja.</p>`],
      ["Zašto je čitanje tuđeg brojača skupo", `<p>Jezgro radi nad kopijom memorije u svom kešu, u komadima od po 64 bajta. Kad jedno jezgro upiše u takav komad, kopija kod drugog više ne važi, i sledeće čitanje mora da je ponovo dovuče. Brojač koji druga nit menja posle svake poruke je zato skoro uvek zastareo u kešu.</p>`],
      ["Razmak između brojača", `<p>Dva brojača od 8 bajtova bi stala u isti komad. Tada bi upis u ${code("tail")} izbacio iz keša i ${code("head")}, iako ga niko nije pipnuo. To je lažno deljenje, i prikazano je u tabu „Dublje“. ${code("#[repr(align(128))]")} svaki brojač stavlja u zaseban komad. Zašto 128, a ne 64: paket <code>crossbeam-utils</code> u svom ${code("CachePadded")} za x86-64 uzima 128, uz objašnjenje da noviji Intelovi procesori dovlače po dva susedna komada odjednom.</p>`],
      ["Kako se broji u animaciji", `<p>Broj gore desno je broj čitanja <b>tuđeg</b> brojača. Na početnom primeru, sa samo dva mesta, ušteda je mala. Pusti primer sa četiri mesta u kome pošiljalac radi nekoliko koraka zaredom.</p>`],
      ["Kad ne pomaže", `<p>Kad primalac stigne čim poruka uđe, red je stalno prazan i svaki ${code("pop")} mora da pita. Isto je kad je red od dva mesta stalno pun. Tada su zapamćen broj i dodatno poređenje čist trošak. Vidi se u merenju, na redu od dva mesta i u odzivu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("tail")} i ${code("head_seen")} su obična polja u ${code("Producer")}-u, bez ičeg atomskog: ${code("&mut self")} garantuje da ih niko drugi ne vidi.</li><li>Sopstveni brojač se zato i ne čita iz deljene memorije, nego se samo upisuje.</li><li>${code("Err(item)")} vraća poruku. Da je vraćeno samo „nije uspelo“, poruka bi bila izgubljena.</li></ul>`],
    ],
    frames(input) {
      const { f, s, snap } = counters(input, true), plain = counters(input, false).s.asks;
      snap({ ...last(s), after: true, top: "kraj", answer: answer(input.items), hl: ["struct Apart(AtomicUsize);"], say: `Primljeno je ${list(s.got)}, istim redom i u istim koracima kao bez pamćenja. Tuđi brojač je pročitan ${s.asks} puta umesto ${plain}. ${s.asks === plain ? "Ovde je red stalno bio prazan ili pun, pa uštede nema." : "Što je red duži, to jedno čitanje pokrije više poruka."}` });
      return f;
    },
    draw: draw({ pLines: (f) => [`viđeni head: ${f.headSeen}`], cLines: (f) => [`viđeni tail: ${f.tailSeen}`] }),
  };

  // ---------- poređenje ----------
  const FILES = [["locked", "Mutex"], ["channel", "sync_channel"], ["ring", "dva brojača"], ["spsc", "SPSC queue"], ["safe", "bez unsafe"]];
  const compare = {
    nLabel: "mesta u redu", race: [16, 1024, 16384],
    layouts: [["protok", "protok, po poruci"], ["odziv", "poruka ode i vrati se"], ["jedna", "ista nit, bez takmičenja"]],
    benchNote: "Nanosekunde. Dve niti su zakucane za dva različita jezgra, a poruka je <code>u64</code>. <b>Protok</b>: jedna šalje koliko može, druga prima. <b>Odziv</b>: jedna poruka ode kroz jedan red i vrati se kroz drugi, pa su redovi stalno skoro prazni. Ko ne može dalje, pokušava ponovo bez spavanja. Medijana 9 krugova od po najmanje 20 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Protok između niti se od pokretanja do pokretanja menja više nego obična merenja, i po nekoliko desetina odsto; male razlike ne znače ništa.",
    verdictTitle: "Izabrano: SPSC queue sa zapamćenim brojačem",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (x) => (x < 1e3 ? `${r(x)} ns` : `${r(x / 1e3)} µs`), at = (rows, n) => rows.find((x) => x.n === n);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${num(Math.round((other / mine) * 10) / 10)} puta brži` : mine / other >= 1.1 ? `${num(Math.round((mine / other) * 10) / 10)} puta sporiji` : "otprilike jednako brz");
      const big = at(bench.protok, 1024), two = at(bench.protok, 2), back = at(bench.odziv, 1024), one = at(bench.jedna, 1024);
      const line = (name, x) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${t(x[k])}</td>`).join("")}</tr>`;
      const wins = bench.protok.filter((x) => x.spsc * 1.1 < x.ring).map((x) => num(x.n)), loses = bench.protok.filter((x) => x.ring * 1.1 < x.spsc).map((x) => num(x.n));
      const effect = (x) => `ništa ${t(x.ring)}, samo pamćenje ${t(x.cached)}, samo razmak ${t(x.apart)}, oba ${t(x.spsc)}`;
      return `<p>Sva četiri reda su tačna i svi su O(1), pa odlučuju merenje i to šta program sme da traži. Za jednog pošiljaoca i jednog primaoca, uz red od 1.024 mesta, poruka košta ${t(big.spsc)}. Prema bravi (${t(big.locked)}) je ${versus(big.spsc, big.locked)}, a prema gotovom kanalu (${t(big.channel)}) ${versus(big.spsc, big.channel)}.</p>
        <table><thead><tr><th></th>${FILES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${line("protok, 1.024 mesta", big)}${line("protok, 2 mesta", two)}${line("odziv, 1.024 mesta", back)}${line("ista nit", one)}</tbody></table>
        <ul><li><b>Prema dva brojača bez pamćenja:</b> u protoku je osetno brži za broj mesta ${wins.length ? wins.join(", ") : "— ni za jedan"}, a osetno sporiji za ${loses.length ? loses.join(", ") : "— nijedan"}.</li>
        <li><b>Gde gubi, kad je red skoro prazan:</b> u odzivu je prema dva brojača ${versus(back.spsc, back.ring)} (${t(back.spsc)} prema ${t(back.ring)}). Ako uvek putuje samo jedna poruka, uzmi prostiji oblik.</li>
        <li><b>Koja izmena šta donosi</b>, protok na 1.024 mesta: ${effect(big)}. Na 16.384: ${effect(at(bench.protok, 16384))}.</li>
        <li><b>Cena bez ${code("unsafe")}:</b> sa bravom na svakom mestu, koja nikad nije zauzeta, protok je ${t(big.safe)}. Prema običnoj bravi je ${versus(big.safe, big.locked)}, a prema gotovom kanalu ${versus(big.safe, big.channel)}.</li>
        <li><b>Gde gubi, čekanje:</b> ovaj red ne ume da spava. Primalac koji nema šta da radi u petlji troši celo jezgro. Isti kanal sa ${code("send")} i ${code("recv")}, koji spavaju, na 1.024 mesta je ${t(big.blocking)}, a na dva mesta ${t(two.blocking)} po poruci. Za većinu programa je zato <b>gotov kanal pravi prvi izbor</b>, a ovaj red kad merenje pokaže da je baš on usko grlo.</li></ul>`;
    },
    article: [
      ["Kako da izabereš", `
        <table><thead><tr><th>posao</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>poruke su retke ili je obrada duga</td><td>${code("sync_channel")}, sa ${code("send")} i ${code("recv")}</td></tr>
        <tr><td>više pošiljalaca</td><td>${code("sync_channel")}; ovaj red to ne dozvoljava</td></tr>
        <tr><td>treba pregledati ili menjati ono što čeka</td><td>${code("Mutex<VecDeque>")}</td></tr>
        <tr><td>nit nikad ne sme da čeka drugu (zvuk, obrada signala)</td><td>SPSC queue</td></tr>
        <tr><td>milioni malih poruka u sekundi između dve niti</td><td>SPSC queue, ili slanje u gomilama kroz kanal</td></tr></tbody></table>`],
      ["Prvo probaj veće poruke", `
        <p>Ako je poruka jedan broj, u svakom redu se plaća uglavnom prenos, a ne posao. Kanal kroz koji ide ${code("Vec")} od hiljadu brojeva plati jedan prenos na hiljadu. To je manja izmena od novog reda, bez ${code("unsafe")}, i često je dovoljna. Nije mereno ovde.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Mutex</th><th>sync_channel</th><th>redovi bez brave</th></tr></thead><tbody>
        <tr><td>još jedan pošiljalac</td><td>${code("clone")}</td><td>${code("clone")}</td><td>ne prevodi se; po red za svakog, ili drugi red</td></tr>
        <tr><td>javi kad je druga strana otišla</td><td>zastavica pod istom bravom</td><td>već javlja, ${code("Disconnected")}</td><td>još jedan atomski broj</td></tr>
        <tr><td>spavaj dok nema ničega</td><td>${code("Condvar")}</td><td>${code("recv")}</td><td>${code("thread::park")} uz pažljivo buđenje, ili kanal</td></tr>
        <tr><td>red bez granice</td><td>izbaci proveru</td><td>${code("channel()")}</td><td>ne može; kružni niz ima stalnu veličinu</td></tr>
        <tr><td>uzmi sve odjednom</td><td>${code("mem::take")}</td><td>${code("try_iter")}</td><td>pročitaj do viđenog ${code("tail")}, pa pomeri ${code("head")} jednom</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Paket <code>rtrb</code> je baš ovo: red stalne veličine za jednog pošiljaoca i jednog primaoca, podeljen na ${code("Producer")} i ${code("Consumer")}. Prema njegovoj dokumentaciji, posle pravljenja ne zauzima memoriju i nijedna strana ne čeka drugu. Nije meren ovde. Za stvaran program je bolji izbor od sopstvenog ${code("unsafe")} koda.</p>`],
      ["Kako čitati merenje", `
        <p>U redu „ista nit“ nema druge niti, pa se vidi samo cena koda: zaključavanje i otključavanje bez ikakvog takmičenja, naspram nekoliko poređenja. Razlika između tog reda i protoka je cena prenosa između jezgara.</p>
        <p>Protok zavisi i od toga da li je red uglavnom pun ili uglavnom prazan, a to zavisi od sitnih razlika u brzini dve strane. Zato isti red u dva pokretanja ume da da prilično različit broj. Merenje je zato ponovljeno pet puta: dva brojača su na 1.024 mesta u četiri pokretanja trošila oko 30 ns po poruci, a u jednom upola manje, dok se SPSC queue svaki put držao između 11 i 15 ns. Jezgra su birana tako da ne dele isto fizičko jezgro; na drugom paru bi brojke bile drugačije.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Objava u gomilama.</b> Pošiljalac upiše nekoliko poruka, pa jednom pomeri ${code("tail")}. Protok raste, a poruka kasni.</li>
        <li><b>Red za više pošiljalaca i primalaca.</b> To je drugačiji algoritam, sa oznakom na svakom mestu; scena „sync_channel“ pokazuje njegovu ideju.</li>
        <li><b>Neograničen red od povezanih komada.</b> Tako radi ${code("mpsc::channel()")}. Ne vraća „puno“, pa spor primalac troši memoriju bez granice.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const lines = {
    label: "dva brojača, dve niti, i komad keša od 64 bajta", height: 300,
    frames: () => [
      { n: 0, moves: 0, own: "oba", say: "Oba brojača stoje u istom komadu od 64 bajta. Svako jezgro ima svoju kopiju, i obe važe." },
      { n: 1, moves: 1, own: "A", hot: "tail", say: "Jezgro A poveća <code>tail</code>. Upis važi za ceo komad, pa kopija kod jezgra B više ne važi, zajedno sa <code>head</code>, koji niko nije menjao." },
      { n: 2, moves: 2, own: "B", hot: "head", say: "Jezgro B hoće da poveća svoj <code>head</code>. Mora prvo da dovuče komad od A, a onda kopija kod A prestaje da važi. Dve niti pišu u različite brojeve, a otimaju se o isti komad." },
      { n: 3, moves: 0, own: "", apart: true, say: "Sa razmakom je svaki brojač u svom komadu. A piše u svoj, B u svoj, i nijedan upis ne kvari tuđu kopiju. Komad putuje samo kad neko stvarno zatraži <b>tuđi</b> broj, a baš to pamćenje proređuje." },
    ],
    draw(f) {
      const core = (k, x, name) => { const ok = f.apart || f.own === "oba" || f.own === k, wordsA = f.apart ? (k === "A" ? ["tail"] : ["head"]) : ["tail", "head"]; return [mark.cell(`c${k}`, x, 50, 300, 130, "", { state: ok ? "idle" : "ghost" }), strong(`t${k}`, x + 14, 74, name), ...wordsA.map((w, i) => mark.cell(`${k}${w}`, x + 14 + i * 138, 92, 130, 40, w, { size: 16, state: !ok ? "ghost" : f.hot === w && f.own === k ? "active" : f.apart ? "found" : "seen" })), label(`s${k}`, x + 14, 164, ok ? "kopija važi" : "kopija ne važi")]; };
      return [label("h", 16, 28, f.apart ? "razmak: dva komada, svaki kod svog jezgra" : "bez razmaka: jedan komad, dve kopije"), ...core("A", 16, "jezgro A, Producer"), ...core("B", 444, "jezgro B, Consumer"), ...(f.n === 1 || f.n === 2 ? [mark.link("mv", f.n === 1 ? 322 : 322, f.n === 1 ? 100 : 124, 438, f.n === 1 ? 100 : 124, { arrow: true, state: "compare" }), label("mvt", 380, 88, "poništava", { anchor: "middle" })] : []), strong("m", 16, 224, f.apart ? "poništavanja zbog tuđeg broja: 0" : `poništavanja do sada: ${f.moves}`), label("d", 16, 254, "niko još nije pročitao tuđi brojač, samo se upisivao sopstveni")];
    },
  };
  const length = {
    label: "da umesto dva brojača stoji jedna zajednička dužina", height: 250,
    frames: () => [
      { len: 1, a: "", b: "", say: "U redu je jedna poruka, i zajednička dužina je 1. Producer dodaje još jednu, a Consumer istovremeno uzima." },
      { len: 1, a: "pročitao 1", b: "", w: "A", say: "Producer pročita dužinu: 1. Upisaće 2." },
      { len: 1, a: "pročitao 1", b: "pročitao 1", w: "B", say: "Pre nego što je upisao, i Consumer pročita 1. On će upisati 0." },
      { len: 2, a: "upisao 2", b: "pročitao 1", w: "A", say: "Producer upiše 2." },
      { len: 0, a: "upisao 2", b: "upisao 0", w: "B", bad: true, say: "Consumer upiše 0, preko dvojke. Jedna poruka je dodata i jedna uzeta, pa u redu stoji <b>jedna</b>, a dužina kaže 0. Ta poruka je izgubljena. Dva brojača to izbegavaju bez posebnih operacija, jer svaki ima samo jednog pisca." },
    ],
    draw: (f) => [mark.cell("A", 40, 40, 190, 44, "Producer", { size: 16, state: f.w === "A" ? "active" : "idle" }), mark.cell("B", 530, 40, 190, 44, "Consumer", { size: 16, state: f.w === "B" ? "active" : "idle" }), mark.cell("len", 300, 110, 160, 50, `len: ${f.len}`, { size: 18, state: f.bad ? "compare" : "seen" }), label("a", 135, 110, f.a, { anchor: "middle" }), label("b", 625, 110, f.b, { anchor: "middle" }), strong("t", 380, 212, f.bad ? "u redu je 1 poruka, a piše 0" : "u redu je bila 1 poruka", { anchor: "middle" })],
  };
  const deep = {
    title: "Dve niti, dva brojača i jedan dogovor",
    figures: { "Lažno deljenje": lines, "Zašto nema zajedničke dužine": length },
    article: [
      ["Problem", `<p>Red između dve niti izgleda kao posao za bravu, jer obe diraju istu strukturu. Kad se pogleda pažljivije, nikad ne diraju isti <b>deo</b>. Jedna piše na kraj, druga čita sa početka. Zajedničko im je samo jedno pitanje: dokle je druga stigla.</p>`],
      ["Rešenje", `<p>Na to pitanje odgovara po jedan broj za svaku stranu. Svaki broj ima jednog pisca i jednog čitaoca. Sve ostalo su posledice: nema brave, jer nema dva pisca; nema čekanja, jer se zastareo broj uvek sme upotrebiti; i nema trke nad porukom, jer se broj objavljuje posle nje.</p>`],
      ["Zašto nema zajedničke dužine", `<p>Kružni niz za jednu nit obično pamti početak i dužinu, vidi ${page("data_structures/ring_buffer", "Ring buffer")}. Dužinu bi ovde menjale obe niti, pa bi običan upis pregazio tuđi. Može atomsko sabiranje i oduzimanje, ali to je skuplja operacija nad brojem o koji se obe niti otimaju. O tome je stranica ${page("rust_patterns/atomic_updates", "Atomic update instead of load and store")}.</p>`],
      ["Pun i prazan se razlikuju sami", `<p>Kad bi se pamtila samo mesta, pun i prazan red bi izgledali isto: početak jednak kraju. Brojači koji samo rastu nemaju taj problem. Razlika nula je prazno, razlika jednaka broju mesta je puno, i nijedno mesto se ne žrtvuje.</p>`],
      ["Lažno deljenje", `<p>Deljenje je lažno jer niti ne dele nijednu promenljivu, a hardver ipak misli da dele. Ne vidi se ni u kodu ni u testu, samo u merenju. Isti problem se javlja i kad niti sabiraju svaka u svoje polje istog niza. Test ${code("sizes")} potvrđuje da dva brojača sa razmakom zauzimaju 256 bajtova umesto 16.</p>`],
      ["Analogija", `<p>Traka na kasi. Kupac stavlja robu na početak, kasir uzima sa kraja, i nijedan ne kaže drugom „stani“. Kupac gleda samo da li ima mesta, a kasir da li ima robe. Pregrada iza poslednjeg artikla je brojač: ako je kupac spusti pre nego što je spustio robu, kasir naplati ono što je tu ostalo od prethodnog.</p>`],
      ["Kako se proverava ovakav kod", `<ol><li><b>Svi rasporedi na malom modelu.</b> Dva mesta i četiri poruke: test ${code("data_before_counter")}.</li><li><b>Poređenje sa prostim redom</b> na jednoj niti, nasumične operacije: ${code("same_as_deque")}.</li><li><b>Dve prave niti</b> i poruke na heap-u, da pogrešno pročitano mesto obori program: ${code("two_threads_keep_order")}.</li><li><b>Alat koji traži trke.</b> Prva tri ne vide pogrešan ${code("Ordering")}. Miri i ThreadSanitizer umeju. Ovde je pušten drugi, jednokratno i van redovnih testova.</li></ol><p>Model iz prve tačke izvršava korake jedan za drugim, pa ni on ne dokazuje da su ${code("Release")} i ${code("Acquire")} na pravom mestu.</p>`],
      ["Kako se implementira", `<ol><li>Podeli red na dva tipa, bez ${code("Clone")}, sa ${code("&mut self")}.</li><li>Brojači samo rastu, kapacitet je stepen dvojke.</li><li>Pošiljalac: proveri mesto, upiši poruku, objavi ${code("tail")} sa ${code("Release")}.</li><li>Primalac: pročitaj ${code("tail")} sa ${code("Acquire")}, uzmi poruku, objavi ${code("head")} sa ${code("Release")}.</li><li>Napiši ${code("Drop")} za neuzete poruke.</li><li>Tek kad radi i kad je izmereno, dodaj pamćenje tuđeg brojača i razmak.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> nijedna strana ne može da zadrži drugu, ni kad ostane bez procesora usred posla.</li><li><b>Za:</b> memorija se zauzme jednom, na početku.</li><li><b>Protiv:</b> tačno dve niti. Za treću je potreban drugi red.</li><li><b>Protiv:</b> pun red mora neko da reši: čekati, baciti novu ili baciti staru poruku.</li><li><b>Protiv:</b> ${code("unsafe")} koji mora da se održava. Izmena dva reda pokvari sve, a testovi ćute.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/ring_buffer", "Ring buffer")}</b>: isti niz za jednu nit, sa rastom i maskom.</li><li><b>${page("rust_patterns/channels", "Channels instead of shared state")}</b>: kako se program podeli na niti koje šalju poruke.</li><li><b>${page("memory/shared_state", "Shared state")}</b>: ${code("Mutex")}, ${code("Condvar")} i ostali, sa trakom vremena po niti.</li><li><b>${page("rust_patterns/safe_unsafe", "Safe wrapper around unsafe")}</b>: kako se piše SAFETY i šta mora da obećava.</li><li><b>${page("rust_patterns/interior_mutability", "Interior mutability")}</b>: šta je ${code("UnsafeCell")} ispod ${code("Cell")}-a i ${code("Mutex")}-a.</li><li><a href="../../memory/atomics_ordering/index.html"><b>Atomics and ordering</b></a>: par Release i Acquire na najmanjem primeru.</li><li><a href="../../memory/false_sharing/index.html"><b>False sharing</b></a>: zašto dva brojača stoje na odvojenim linijama, sa merenjem.</li></ul>`],
    ],
  };

  LC.start({
    title: "SPSC queue", group: "Queues", home: "data_structures/index.html", strict: true,
    summary: "Red između tačno dve niti bez brave: poruka se upiše, pa se brojač objavi, a svaka strana pamti dokle je druga stigla.",
    input: {
      fields: [{ id: "items", label: "poruke, redom", size: 16 }, { id: "cap", label: "mesta u redu (2 ili 4)", size: 3 }, { id: "plan", label: "raspored: P šalje, C prima", size: 40 }],
      presets: [
        { label: "Primalac uđe usred upisa", values: { items: "10 20 30 40", cap: "2", plan: "PPCCPCPPPCCCPPCCPCPPPCCC" } },
        { label: "Pošiljalac radi u naletu", values: { items: "10 20 30 40 50", cap: "4", plan: "PPPPPPPPPPPPPCCCCCCCCCPPPP" } },
        { label: "Niti idu naizmenično", values: { items: "7 8 9", cap: "2", plan: "PCPCPCPCPCPC" } },
        { label: "Primalac kasni, red je pun", values: { items: "1 2 3 4", cap: "2", plan: "PPPPPPPPPPCCCPPPCCC" } },
        { label: "Primalac žuri u prazan red", values: { items: "5 6 7", cap: "4", plan: "CCPPCPCCCPPCPCCC" } },
      ],
      parse(v) {
        const items = v.items.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error(`„${s}“: poruka je broj od 1 do 99.`); return Number(s); });
        if (items.length < 2 || items.length > 5) throw new Error("Za prikaz treba od 2 do 5 poruka.");
        if (new Set(items).size !== items.length) throw new Error("Poruke treba da budu različite, da bi se videlo koja je stigla.");
        if (!/^[24]$/.test(v.cap.trim())) throw new Error("Broj mesta je 2 ili 4: stepen dvojke, zbog maske.");
        const plan = v.plan.toUpperCase().replace(/[\s,]/g, "");
        if (!/^[PC]{0,40}$/.test(plan)) throw new Error("Raspored ima samo slova P i C, najviše 40.");
        return { items, cap: Number(v.cap), plan };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), items = [], n = 2 + below(4), bias = rnd();
        while (items.length < n) { const x = 1 + below(99); if (!items.includes(x)) items.push(x); }
        return { items, cap: rnd() < 0.5 ? 2 : 4, plan: Array.from({ length: below(41) }, () => (rnd() < bias ? "P" : "C")).join("") };
      },
      /** Red ne sme ništa da izgubi, udvostruči ni da ispremešta: izlaz je tačno ulaz. */
      valid: ({ items }, ans, scene) => ans === `${scene.id === "zadatak" ? "treba da stigne" : "primljeno"}: ${items.join(", ")}`,
    },
    scenes: [task, locked, channel, ring, spsc], compare, deep,
  });
})();
