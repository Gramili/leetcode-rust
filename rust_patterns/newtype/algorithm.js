// Newtype instead of primitive: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const nameOf = (list, id) => list.find((r) => r.id === id)?.name;
  /** Isto što i Shop::cancel: prvo se traži korisnik, pa narudžbina. */
  const cancel = ({ users, orders }, user, order) => {
    const u = nameOf(users, user), o = nameOf(orders, order);
    if (u == null) return { ok: false, text: `nema korisnika ${user}` };
    if (o == null) return { ok: false, text: `nema narudžbine ${order}`, u };
    return { ok: true, text: `otkazana ${order} (${o}), upisan ${user} (${u})`, u, o };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva broja koja liče jedan na drugi", height: 330,
    lead: "Radnik podrške otkazuje narudžbinu. Zahtev nosi dva broja: koja narudžbina i ko je otkazuje. Oba su obični celi brojevi, i obe tabele počinju od malih brojeva.",
    article: [
      ["Šta se tačno traži", `
        <p>Postoje dve tabele: korisnici iz podrške i narudžbine. Uz narudžbinu piše ime kupca. Zahtev kaže <b>koju narudžbinu</b> treba otkazati i <b>koji korisnik</b> to radi. Ako oba broja postoje, narudžbina se označi kao otkazana i uz nju se upiše korisnik. Ako neki ne postoji, zahtev se odbija.</p>`],
      ["Šta znači broj 7", `
        <p>Ništa, dok se ne kaže iz koje je tabele. Korisnik 7 i narudžbina 7 nemaju nikakvu vezu, a broj je isti. Baza redne brojeve najčešće dodeljuje od jedan za svaku tabelu posebno, pa mali brojevi postoje svuda.</p>`],
      ["Zašto provera da broj postoji ne pomaže", `
        <p>Program proverava oba broja, i to izgleda kao zaštita. Ali provera pita samo „postoji li <i>neki</i> korisnik 7“. Tabela na sceni prolazi kroz sve ispravne zahteve i za svaki kaže šta bi bilo da su brojevi zamenjeni:</p>
        <ul><li><b>tiho</b>: zamenjeni brojevi i dalje postoje, pa se uradi pogrešna stvar;</li>
        <li><b>isto</b>: brojevi su jednaki, pa se zamena ne vidi;</li>
        <li><b>javi</b>: bar jedan broj ne postoji u drugoj tabeli, pa zahtev bude odbijen.</li></ul>
        <p>Ako se u obe tabele nalazi c istih brojeva, tihih grešaka je c · (c − 1). Dok je prodavnica nova i tabele se jedva preklapaju, greška se uglavnom javi. Kako tabele rastu, sve češće prođe.</p>`],
    ],
    frames(input) {
      const { users, orders, user, order } = input, f = [], right = cancel(input, user, order), swap = cancel(input, order, user);
      const said = (kind, list, id) => { const n = nameOf(list, id); return n == null ? `${kind} ${code(id)} ne postoji` : `${kind} ${code(id)} postoji (${n})`; };
      f.push({ n: 0, say: `Levo su dve tabele. Svaka broji za sebe, pa isti broj može da postoji u obe.` });
      f.push({ n: 1, o: order, say: `Zahtev kaže: otkaži narudžbinu ${code(order)}. ${nameOf(orders, order) == null ? "Takve u tabeli nema." : `Uz nju u tabeli piše kupac: ${code(nameOf(orders, order))}.`}` });
      f.push({ n: 2, o: order, u: user, say: `Drugi broj je korisnik ${code(user)}, koji je otkazuje. ${nameOf(users, user) == null ? "Takvog u tabeli nema." : `U tabeli korisnika to je ${code(nameOf(users, user))}.`}` });
      f.push({ n: 4, o: user, u: order, bad: true, say: order === user ? `Ako se brojevi zamene, ne menja se ništa, jer su jednaki. Baš takve brojeve ljudi često pišu u testove.` : `Isti brojevi, zamenjeni: ${said("korisnik", users, order)}, a ${said("narudžbina", orders, user)}. ${swap.ok ? "Oba postoje, pa zahtev i dalje izgleda ispravno." : "Ovog puta nešto ne postoji, pa bi se greška primetila."}` });
      const common = users.filter((x) => nameOf(orders, x.id) != null).length, all = users.length * orders.length;
      f.push({ grid: true, say: `Svi ispravni zahtevi, i šta bi bilo da su brojevi zamenjeni. Ukupno ih je ${code(all)}: tiho prođe ${code(common * (common - 1))}, isto ostane ${code(common)}, a javi se ${code(all - common * common)}.` });
      f.push({ grid: true, out: right, answer: right.text, say: `Ispravan odgovor na ovaj zahtev: ${code(right.text)}. Pitanje je kako da program <b>ne može</b> da zameni ta dva broja.` });
      return f;
    },
    draw(f, input) {
      const { users, orders, user, order } = input, m = [label("lu", 16, 30, "korisnici"), label("lo", 186, 30, "narudžbine")];
      const st = (id, on) => (id === on ? (f.bad ? "compare" : "active") : "idle");
      users.forEach((r, i) => m.push(mark.cell(`u${i}`, 16, 44 + i * 46, 150, 38, `${r.id} ${r.name}`, { size: 14, state: st(r.id, f.u) })));
      orders.forEach((r, i) => m.push(mark.cell(`o${i}`, 186, 44 + i * 46, 150, 38, `${r.id} ${r.name}`, { size: 14, state: st(r.id, f.o) })));
      if (!f.grid) {
        m.push(label("l1", 390, 30, "kako treba"));
        const card = (key, x, y, kind, id, list, state) => box(key, { x, y, w: 168, h: 54 }, `${kind} ${id}`, { lines: [nameOf(list, id) ?? "ne postoji"], state });
        if (f.n >= 1) m.push(...card("r0", 390, 44, "narudžbina", order, orders, f.n === 1 ? "active" : "seen"));
        if (f.n >= 2) m.push(...card("r1", 576, 44, "korisnik", user, users, f.n === 2 ? "active" : "seen"));
        if (f.n >= 4) m.push(label("l2", 390, 140, "isti brojevi, zamenjeni"), ...card("r2", 390, 154, "korisnik", order, users, "compare"), ...card("r3", 576, 154, "narudžbina", user, orders, "compare"));
        return m;
      }
      m.push(label("gh", 390, 30, "narudžbina"), label("gk", 390, 60, "korisnik"));
      orders.forEach((o, j) => m.push(mark.text(`gc${j}`, 471 + j * 76, 60, o.id, { anchor: "middle", size: 14, cls: "strong" })));
      users.forEach((u, i) => {
        m.push(mark.text(`gr${i}`, 390, 96 + i * 46, u.id, { size: 14, cls: "strong" }));
        orders.forEach((o, j) => {
          const loud = nameOf(users, o.id) == null || nameOf(orders, u.id) == null, same = u.id === o.id;
          m.push(mark.cell(`g${i}_${j}`, 436 + j * 76, 72 + i * 46, 70, 38, loud ? "javi" : same ? "isto" : "tiho", { size: 14, state: loud ? "found" : same ? "seen" : "compare" }));
        });
      });
      if (f.out) m.push(...box("out", { x: 16, y: 254, w: 728, h: 56 }, f.out.text, { lines: [f.out.ok ? "ovako treba" : "zahtev se odbija"], size: 16, state: "found" }));
      return m;
    },
  };

  // ---------- zajednički crtež poziva ----------
  const REQ = [{ x: 16, y: 44, w: 170, h: 46 }, { x: 16, y: 104, w: 170, h: 46 }];
  const SLOT = [{ x: 286, y: 44, w: 180, h: 46 }, { x: 286, y: 104, w: 180, h: 46 }];
  /** Levo zahtev i korisnici, u sredini parametri funkcije, desno narudžbine. `map` kaže u koji parametar ide koji podatak. */
  const board = (f, input, types) => {
    const { users, orders, user, order } = input, m = [label("l1", 16, 30, "handle ima"), label("l2", 286, 30, "cancel traži"), label("l3", 566, 30, "narudžbine"), label("l4", 16, 184, "korisnici")];
    const raw = [order, user], kinds = ["order", "user"], slots = ["user", "order"];
    kinds.forEach((k, i) => m.push(...box(`q${i}`, REQ[i], `${k}: ${types[k]}`, { lines: [f.values ? `broj ${raw[i]}` : "pri prevođenju"], state: f.req ?? "idle" })));
    slots.forEach((k, i) => {
      const from = f.map?.indexOf(i), v = f.values && from >= 0 ? raw[from] : null;
      m.push(...box(`s${i}`, SLOT[i], `${k}: ${types[k]}`, { lines: [v == null ? (k === "user" ? "ko otkazuje" : "šta se otkazuje") : `broj ${v}`], state: f.slot?.[i] ?? "idle" }));
    });
    (f.map ?? []).forEach((to, i) => m.push(mark.link(`w${i}`, 189, REQ[i].y + 23, 283, SLOT[to].y + 23, { arrow: true, state: f.mapState ?? "active" })));
    users.forEach((r, i) => {
      const on = f.u === r.id;
      m.push(mark.cell(`u${i}`, 16, 196 + i * 42, 150, 34, `${r.id} ${r.name}`, { size: 14, state: on ? f.uState ?? "active" : "idle" }));
      if (on && f.look === "u") m.push(mark.link("lu", 283, 86, 170, 213 + i * 42, { arrow: true, state: f.uState ?? "active" }));
    });
    orders.forEach((r, i) => {
      const on = f.o === r.id;
      m.push(...box(`o${i}`, { x: 566, y: 44 + i * 46, w: 178, h: 40 }, `${r.id} ${r.name}`, { lines: on && f.by != null ? [`otkazana, upisan ${f.by}`] : [], state: on ? f.oState ?? "active" : "idle" }));
      if (on && f.look === "o") m.push(mark.link("lo", 469, 127, 563, 64 + i * 46, { arrow: true, state: f.oState ?? "active" }));
    });
    if (f.err) m.push(...box("err", { x: 286, y: 168, w: 264, h: 56 }, "error[E0308]", { lines: ["expected `UserId`, found `OrderId`"], state: "compare" }));
    if (f.out) m.push(...box("out", { x: 206, y: 254, w: 538, h: 60 }, f.out[0], { lines: [f.out[1]], size: 15, state: f.out[2] }));
    return m;
  };

  // ---------- 1. goli broj ----------
  const bare = {
    id: "broj", tab: "1. Goli broj", name: "Oba broja kao u64", file: "bare", title: "Zamenjeni argumenti su i dalje ispravan poziv", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Funkcija traži prvo korisnika, pa narudžbinu. Na ekranu je obrnuto. Za prevodioca su oba <code>u64</code>, pa je svaki redosled dobar.",
    pro: "Nema šta da se definiše; broj iz baze ide pravo u funkciju", con: "Zamenu ne vide ni prevodilac, ni provera da broj postoji, ni test sa jednakim brojevima",
    article: [
      ["Kako nastaje ovakva greška", `
        <p>Niko ne pogreši namerno. Ekran nabraja „narudžbina, korisnik“, jer se tako čita. Funkcija je napisana „korisnik, narudžbina“, jer se prvo proverava ko zove. Poziv <code>shop.cancel(order, user)</code> izgleda sasvim uredno: imena su tačna, samo su na pogrešnim mestima.</p>
        <p>Drugi put do iste greške je još neprijatniji. Neko u <code>cancel</code> zameni mesta parametrima, da budu isti kao u ostalim funkcijama. Svi stari pozivi se i dalje prevode, i svi od tog dana rade obrnuto.</p>`],
      ["Šta se stvarno desi", `
        <p>Na početnom primeru treba otkazati narudžbinu 7. Umesto nje nestane narudžbina 12, kupca koji ništa nije tražio. Narudžbina 7 ostaje i biće poslata. U evidenciji piše pogrešan korisnik, pa i onaj ko istražuje kreće na pogrešnu stranu. Funkcija pri tome vrati <code>Ok(())</code>.</p>`],
      ["Zašto je testovi ne nađu", `
        <p>U testu se obično napravi jedan korisnik i jedna narudžbina, i oba dobiju broj 1. Tada je <code>cancel(1, 1)</code> isto u oba redosleda. Probaj primer „Isti broj u testu“: rezultat je tačan, a kod pogrešan. Ako ostaješ na golim brojevima, bar u testovima daj svakoj tabeli drugi opseg, na primer korisnici od 1, narudžbine od 1000.</p>`],
      ["Kada je goli broj u redu", `
        <p>Kad postoji samo jedna vrsta broja, ili kad broj ne putuje: brojač u petlji, dužina, indeks koji se odmah potroši. Opasnost počinje kad <b>dve vrednosti istog tipa a različitog značenja</b> stoje jedna do druge u potpisu.</p>`],
    ],
    frames(input) {
      const { user, order } = input, f = [], res = cancel(input, order, user), right = cancel(input, user, order);
      f.push({ hl: ["pub fn cancel(&mut self, user: u64, order: u64) -> Result<(), String> {"], slot: ["active", "active"], values: true, say: `${code("cancel")} traži dva broja: prvo korisnika, pa narudžbinu. Razlika je samo u imenima parametara; tip je isti.` });
      f.push({ hl: ["order: u64, // šta se otkazuje", "user: u64,  // ko otkazuje"], req: "active", values: true, say: `Zahtev sa ekrana ide obrnutim redom: narudžbina ${code(order)}, korisnik ${code(user)}.` });
      f.push({ hl: ["shop.cancel(order, user)"], map: [0, 1], mapState: "compare", slot: ["compare", "compare"], values: true, say: `Poziv prati redosled sa ekrana. Narudžbina ${code(order)} ulazi kao korisnik, a korisnik ${code(user)} kao narudžbina. Prevodilac vidi dva puta ${code("u64")} i nema primedbu.` });
      const base = { map: [0, 1], mapState: "compare", values: true }, honest = res.text === right.text;
      const luck = honest ? "ista poruka bi stigla i sa pravim redosledom" : "greška se javila, ali slučajno";
      if (res.u == null) {
        f.push({ ...base, slot: ["compare", "idle"], out: [`Err: ${res.text}`, luck, honest ? "found" : "compare"], answer: res.text, hl: ['return Err(format!("nema korisnika {user}"));'], say: honest ? `Korisnik ${code(order)} ne postoji, pa je zahtev odbijen. Brojevi su jednaki, pa se ne vidi da je poziv obrnut.` : `Korisnik ${code(order)} ne postoji, pa je zahtev odbijen. To je sreća, a ne zaštita. ${right.ok ? "I poruka navodi na pogrešan trag, jer je korisnik u zahtevu bio u redu." : "Poruka pri tome govori o pogrešnom broju."}` });
        return f;
      }
      f.push({ ...base, u: order, look: "u", uState: "compare", slot: ["active", "idle"], hl: ["if !self.users.contains_key(&user) {"], say: `Provera: postoji li korisnik ${code(order)}? Postoji, to je ${code(res.u)}. ${order === user ? "Ovde je to slučajno i pravi korisnik." : "Da taj korisnik nema veze sa zahtevom, provera ne može da zna."}` });
      if (!res.ok) {
        f.push({ ...base, u: order, uState: "seen", slot: ["seen", "compare"], out: [`Err: ${res.text}`, luck, honest ? "found" : "compare"], answer: res.text, hl: ['return Err(format!("nema narudžbine {order}"));'], say: honest ? `Narudžbina ${code(user)} ne postoji, pa je zahtev odbijen. Brojevi su jednaki, pa se ne vidi da je poziv obrnut.` : `Narudžbina ${code(user)} ne postoji, pa je zahtev odbijen. Sutra, kad neko napravi narudžbinu sa tim brojem, isti kod će je otkazati.` });
        return f;
      }
      const same = order === user;
      f.push({ ...base, u: order, uState: "seen", o: user, look: "o", oState: "compare", slot: ["seen", "active"], hl: ["let Some(found) = self.orders.get_mut(&order) else {"], say: `Narudžbina ${code(user)} takođe postoji, kupac je ${code(res.o)}. I druga provera je zadovoljna.` });
      f.push({ ...base, u: order, uState: "seen", o: user, oState: same ? "found" : "compare", by: order, slot: ["seen", "seen"], out: [res.text, same ? "tačno, ali samo zato što su brojevi jednaki" : `a trebalo je: ${right.ok ? `otkazana ${order}` : right.text}`, same ? "found" : "compare"], answer: res.text, hl: ["found.cancelled_by = Some(user);"], say: same
        ? `Rezultat je tačan, a poziv je i dalje pogrešan. Test sa jednakim brojevima ovu grešku ne može da nađe.`
        : `${code(res.o)} ostaje bez narudžbine ${code(user)}, koju niko nije tražio da se otkaže.${right.ok ? ` Narudžbina ${code(order)} (${code(right.o)}) biće poslata.` : ""} Funkcija je vratila ${code("Ok(())")}.` });
      return f;
    },
    draw: (f, input) => board(f, input, { user: "u64", order: "u64" }),
  };

  // ---------- 2. newtype ----------
  const newtype = {
    id: "newtype", tab: "2. Newtype", name: "Svaki broj ima svoj tip", file: "newtype", title: "Pogrešan redosled se više ne prevodi", height: 330, best: true,
    time: "O(1)", space: "O(1)",
    lead: "<code>UserId</code> i <code>OrderId</code> su strukture sa jednim poljem <code>u64</code>. Sadržaj im je isti, ali za prevodioca nemaju ništa zajedničko.",
    pro: "Zamena je greška pri prevođenju, sa predlogom popravke; u radu programa nema nikakve dodatne provere", con: "Ispis, poređenje i račun ne dolaze sami od sebe; na ulazu i izlazu broj treba umotati i odmotati",
    article: [
      ["Ideja", `
        <p>Tip nije samo „koliko bajtova“, nego i „šta ovo znači“. Goli <code>u64</code> kaže prvo, a drugo ostavlja imenu promenljive, koje prevodilac ne čita. <code>struct UserId(u64)</code> prenese značenje u tip, a tip prevodilac čita na svakom mestu.</p>
        <p>U Rustu su dve strukture sa istim sadržajem dva različita tipa. Nema prećutnog pretvaranja ni između njih, ni iz broja. Zato <code>OrderId</code> ne može da stigne tamo gde se traži <code>UserId</code>, ma koliko poziva bilo između.</p>`],
      ["Prava poruka", `
        <pre><code>error[E0308]: arguments to this method are incorrect
  |
  |     shop.cancel(order, user)
  |          ^^^^^^ -----  ---- expected \`OrderId\`, found \`UserId\`
  |                 |
  |                 expected \`UserId\`, found \`OrderId\`
help: swap these arguments</code></pre>
        <p>Skraćena je, ali nije prepričana: to kaže <code>rustc</code> 1.91. Uz tip dobijaš i rešenje, jer prevodilac primeti da argumente treba samo zameniti.</p>`],
      ["Šta treba vratiti ručno", `
        <p>Nov tip ne nasleđuje ništa od <code>u64</code>. To je poenta, ali i posao:</p>
        <ul><li><b>Derive:</b> <code>Clone, Copy</code> da se ponaša kao broj, <code>PartialEq, Eq, Hash</code> da može da bude ključ u <a href="../../concepts/hashmap.html"><code>HashMap</code></a>, <code>Debug</code> za testove. Dodaj <code>PartialOrd, Ord</code> tek kad ti redosled zaista treba.</li>
        <li><b>Display:</b> bez njega se ne može pisati <code>{user}</code> u poruci. Ovde samo prosledi ispis broju.</li>
        <li><b>Ulaz:</b> <code>UserId::new(raw)</code>. Ime tipa stoji na mestu poziva, pa se vidi šta je neko tvrdio.</li>
        <li><b>Izlaz:</b> metoda <code>get(self) -&gt; u64</code>, kad neko zaista mora da dobije broj (baza, tuđa biblioteka). U ovom primeru nije zatrebala, pa je i nema.</li></ul>`],
      ["Privatno polje", `
        <p>U <code>pub struct UserId(u64)</code> tip je javan, a polje nije. Van modula ne može ni <code>UserId(7)</code> (E0603), ni <code>user.0</code> (E0616). Testovi to potvrđuju. Unutar istog modula može oboje, pa tip stavi u mali modul za sebe, a ne u fajl od hiljadu redova.</p>`],
      ["Koliko košta", `
        <p>Test proverava da su <code>UserId</code> i <code>u64</code> iste veličine i poravnanja, i da niz od sto komada zauzima 800 bajtova. Uz to je provereno šta prevodilac napravi: dve funkcije (upis u niz narudžbina i prebrojavanje) napisane su jednom sa <code>u64</code>, jednom sa ovakvim tipovima. Pri <code>opt-level=3</code> dobijen je <b>isti asemblerski kod, do poslednjeg znaka</b> (<code>rustc</code> 1.91, x86-64).</p>
        <p>Bez optimizacija kod nije isti: izvedeno poređenje je tada poziv funkcije. To važi za razvojnu verziju programa, a ne za onu koja se isporučuje.</p>`],
      ["Gde greška i dalje može da se desi", `
        <p>Na samom ulazu. Ko napiše <code>UserId::new(red.broj_narudzbine)</code>, prevario je prevodioca, i dalje je sve uredno i pogrešno. Dobitak je što takvih mesta ima malo, što svako nosi ime tipa, i što su sva na ivici programa. Zato pretvaraj što ranije i samo jednom.</p>`],
    ],
    frames(input) {
      const { user, order } = input, f = [], res = cancel(input, user, order), wrong = cancel(input, order, user);
      f.push({ req: "active", slot: ["active", "active"], hl: ["pub struct UserId(u64);", "pub struct OrderId(u64);"], say: `Pre svakog zahteva dolazi prevođenje. Brojeva još nema, ali se tipovi već znaju: ${code("UserId")} i ${code("OrderId")}.` });
      f.push({ map: [0, 1], mapState: "compare", slot: ["compare", "compare"], err: true, hl: ["user: UserId,   // prima samo korisnika"], say: `Isti pogrešan poziv kao malopre, ${code("shop.cancel(order, user)")}. Prvi parametar traži ${code("UserId")}, a stiže ${code("OrderId")}. <b>Program ne nastaje</b>, pa nema ko da pogreši.` });
      f.push({ map: [1, 0], slot: ["found", "found"], mapState: "found", hl: ["shop.cancel(user, order)"], say: `Poruka sama predlaže da se argumenti zamene. Sad se tipovi slažu, i program se prevodi.` });
      const base = { map: [1, 0], values: true };
      f.push({ ...base, req: "active", mapState: "idle", hl: ["UserId(raw)", "OrderId(raw)"], say: `Tek sada stiže zahtev. Goli brojevi se na ulazu jednom umotaju: ${code(`OrderId(${order})`)} i ${code(`UserId(${user})`)}.` });
      if (res.u == null) {
        f.push({ ...base, slot: ["compare", "idle"], out: [`Err: ${res.text}`, "poruka govori o pravom broju", "found"], answer: res.text, hl: ['return Err(format!("nema korisnika {user}"));'], say: `Korisnik ${code(user)} zaista ne postoji. Tip ne zna šta ima u tabeli, pa ova provera i dalje treba.` });
        return f;
      }
      f.push({ ...base, u: user, look: "u", slot: ["active", "idle"], hl: ["if !self.users.contains_key(&user) {"], say: `Tabela korisnika prima samo ${code("UserId")}. Korisnik ${code(user)} je ${code(res.u)}.` });
      if (!res.ok) {
        f.push({ ...base, u: user, uState: "seen", slot: ["seen", "compare"], out: [`Err: ${res.text}`, "poruka govori o pravom broju", "found"], answer: res.text, hl: ['return Err(format!("nema narudžbine {order}"));'], say: `Narudžbina ${code(order)} zaista ne postoji. Tip čuva značenje broja, a ne i to da red u tabeli postoji, pa provera ostaje.` });
        return f;
      }
      f.push({ ...base, u: user, uState: "seen", o: order, look: "o", slot: ["seen", "active"], hl: ["let Some(found) = self.orders.get_mut(&order) else {"], say: `Tabela narudžbina prima samo ${code("OrderId")}. Narudžbina ${code(order)}, kupac ${code(res.o)}: baš ona iz zahteva.` });
      f.push({ ...base, u: user, uState: "seen", o: order, oState: "found", by: user, slot: ["seen", "seen"], out: [res.text, "ono što je i traženo", "found"], answer: res.text, hl: ["found.cancelled_by = Some(user);"], say: wrong.text === res.text
        ? `Rezultat je isti kao sa golim brojevima, jer su brojevi jednaki. Razlika je što je ovde i poziv ispravan.`
        : `Otkazana je tražena narudžbina, a upisan pravi korisnik. Goli brojevi su na isti zahtev dali: ${code(wrong.text)}.` });
      return f;
    },
    draw: (f, input) => board(f, input, { user: "UserId", order: "OrderId" }),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: newtype",
    verdict: () => `<p>Telo funkcije je isto u oba rešenja, red po red. Razlika je u potpisu, i ona odlučuje: sa golim brojevima zamena stigne do kupca, a sa posebnim tipovima ne stigne ni do prvog pokretanja.</p>
      <ul><li><b>Gde izabrano gubi:</b> ima više koda. Svaki nov identifikator traži derive, <code>new</code> i <code>Display</code>, ukupno dvanaest redova pre prve korisne upotrebe. U skripti sa jednom vrstom broja to je čist teret.</li>
      <li><b>I gde još:</b> kod vrednosti sa kojima se stalno računa. Za koordinate u crtanju svaka operacija mora posebno da se vrati, pa se lako završi sa mnogo koda oko običnog sabiranja.</li>
      <li><b>Brzina nije merena.</b> Umesto toga je upoređen mašinski kod dve probne funkcije: sa optimizacijama je isti. Bez njih nije, pa razvojna verzija ima nešto više posla.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>goli broj</th><th>newtype</th></tr></thead><tbody>
        <tr><td>parametri u <code>cancel</code> menjaju mesta</td><td>svi stari pozivi se prevode i rade obrnuto</td><td>prevodilac nabroji svaki poziv</td></tr>
        <tr><td>treća vrsta broja, kurir</td><td>ništa; još jedan <code>u64</code> koji može da se zameni</td><td>nov tip, dvanaest redova</td></tr>
        <tr><td>broj korisnika postaje <code>u128</code></td><td>pregledati svaki <code>u64</code> i pogoditi koji je korisnik</td><td>polje i <code>new</code>, pa dokle prevodilac odvede</td></tr>
        <tr><td>ispis kao <code>K-12</code></td><td>svako mesto ispisa posebno</td><td>jedan <code>Display</code></td></tr>
        <tr><td>iznosi se sabiraju</td><td>radi odmah, i dinari sa evrima</td><td>treba napisati <code>Add</code>, i to samo za isti novac</td></tr>
        <tr><td>podatak ide u tuđu biblioteku koja traži <code>u64</code></td><td>ništa</td><td>treba dodati <code>get()</code> i zvati ga na tom mestu</td></tr></tbody></table>`],
      ["Šta hvata zamenu, a šta ne", `
        <table><thead><tr><th>oblik</th><th>zamena se vidi pri čitanju</th><th>zamena se prevodi</th></tr></thead><tbody>
        <tr><td><code>u64</code></td><td>teško</td><td>da</td></tr>
        <tr><td><code>type UserId = u64</code></td><td>teško</td><td>da</td></tr>
        <tr><td><code>Cancel { user, order }</code>, polja su <code>u64</code></td><td>da, ime stoji uz vrednost</td><td>da</td></tr>
        <tr><td><code>struct UserId(u64)</code></td><td>da, u poruci prevodioca</td><td><b>ne</b></td></tr></tbody></table>
        <p>Imenovana polja su pošten srednji put kad funkcija ima mnogo parametara, i lepo se slažu sa newtype-om. Sama za sebe pomažu samo onome ko čita. Sva četiri reda su proverena testom.</p>`],
      ["Iz standardne biblioteke", `
        <p><a href="https://doc.rust-lang.org/std/time/struct.Duration.html" target="_blank" rel="noopener"><code>Duration</code></a> rešava isti problem za vreme. <code>thread::sleep</code> ne prima broj, pa niko ne može da zameni sekunde i milisekunde: piše se <code>Duration::from_millis(200)</code>, sa jedinicom u imenu.</p>
        <p>Omotač služi i da istoj vrednosti da <b>drugačije ponašanje</b>: <code>std::cmp::Reverse(x)</code> se poredi obrnuto, a <code>std::num::Wrapping(x)</code> pri sabiranju prelazi preko granice umesto da prijavi prekoračenje. Njima je polje javno, jer ne čuvaju značenje, nego samo biraju trait.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Jedan generički tip, <code>Id&lt;T&gt;</code>.</b> <code>struct Id&lt;T&gt;(u64, PhantomData&lt;T&gt;)</code>, pa <code>Id&lt;User&gt;</code> i <code>Id&lt;Order&gt;</code>. Ista ideja, a ispis i ostalo se pišu jednom. Isplati se kad tabela ima desetak. Zamka: <code>derive(Clone, Copy)</code> tu traži da i <code>T</code> bude <code>Copy</code>, iako ga nigde nema, pa se ti <code>impl</code>-ovi pišu ručno.</li>
        <li><b>Makro koji pravi tip.</b> Skraćuje isti kod, ali ne menja ništa u ideji.</li>
        <li><b>Provera sadržaja.</b> Ovde je svaki <code>u64</code> dozvoljen identifikator. Kad nije svaki sadržaj ispravan, na primer adresa elektronske pošte, konstruktor vraća <code>Result</code>. To je druga tema: <a href="../parse_dont_validate/index.html">Parse, don't validate</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const border = {
    label: "Broj se umota na ulazu i odmota na izlazu", height: 240,
    frames: () => [
      { on: "e", t: ["12", 81, 72], say: "Spolja stiže goli broj. Ekran, fajl i baza ne znaju za tvoje tipove." },
      { on: "n", t: ["UserId(12)", 265, 72], say: "Na ulazu se umota, <b>jednom</b>, tamo gde se još vidi iz kog je polja došao." },
      { on: "g", say: "Unutra se više ne pominje <code>u64</code>. Funkcija, ključ tabele i polje u narudžbini traže <code>UserId</code>, pa se nigde ne mora ponovo razmišljati." },
      { on: "x", t: ["12", 690, 72], say: "Na izlazu <code>Display</code> od njega opet napravi tekst." },
      { on: "n", bad: true, t: ["UserId(7)", 265, 72], say: "Slaba tačka je samo jedna: ako na ulazu umotaš pogrešan broj, tip to ne može da zna. Zato takvih mesta treba da bude što manje." },
    ],
    draw(f) {
      const E = { x: 16, y: 90, w: 130, h: 60 }, N = { x: 190, y: 90, w: 150, h: 60 }, G = { x: 384, y: 16, w: 212, h: 208 }, X = { x: 640, y: 90, w: 100, h: 60 };
      const s = (k) => (f.on === k ? (f.bad ? "compare" : "active") : "idle"), inner = f.on === "g" ? "found" : "idle";
      const m = [...box("e", E, "zahtev", { lines: ["u64"], state: s("e") }), ...box("n", N, "UserId::new", { lines: ["umotavanje"], state: s("n") }),
        mark.cell("g", G.x, G.y, G.w, G.h, "", { state: f.on === "g" ? "active" : "idle" }), mark.text("gt", 490, 40, "samo UserId", { anchor: "middle", size: 14, cls: "strong" }),
        ...["cancel(user, ..)", "users: HashMap", "cancelled_by"].map((t, i) => mark.cell(`g${i}`, 400, 54 + i * 56, 180, 44, t, { size: 14, state: inner })),
        ...box("x", X, "Display", { lines: ["tekst"], state: s("x") }),
        ...wire("w1", E, N, { state: f.on === "n" ? "active" : "idle" }), mark.link("w2", 343, 120, 381, 120, { arrow: true, state: f.on === "g" ? "active" : "idle" }), mark.link("w3", 599, 120, 637, 120, { arrow: true, state: f.on === "x" ? "active" : "idle" })];
      if (f.t) m.push(token("t", f.t[1], f.t[2], f.t[0], { state: f.bad ? "compare" : "active" }));
      return m;
    },
  };

  const KINDS = [["u64", "u64 i u64", true], ["type UserId = u64", "u64 i u64", true], ["struct UserId(u64)", "UserId i OrderId", false]];
  const alias = {
    label: "Drugo ime nije drugi tip", height: 230,
    frames: () => [
      { n: 0, say: "Isti pogrešan poziv, <code>cancel(order, user)</code>, sa tri načina da se napiše tip. Goli <code>u64</code> prolazi." },
      { n: 1, seen: false, say: "<code>type UserId = u64;</code> izgleda kao rešenje. U potpisu sada lepo piše <code>user: UserId, order: OrderId</code>." },
      { n: 1, seen: true, say: "Ali <code>type</code> daje samo <b>drugo ime</b>. Prevodilac ispod oba imena vidi <code>u64</code>, pa zamena prolazi kao i pre. Gore je utoliko što čitalac misli da je zaštićen." },
      { n: 2, seen: true, say: "<code>struct UserId(u64);</code> pravi <b>nov tip</b>. Sada su to dva različita tipa, i poziv staje." },
    ],
    draw(f) {
      const m = [label("h0", 16, 26, "napisano"), label("h1", 290, 26, "prevodilac vidi"), label("h2", 530, 26, "cancel(order, user)")];
      KINDS.slice(0, f.n + 1).forEach(([t, sees, pass], i) => {
        const y = 42 + i * 60, on = i === f.n, A = { x: 16, y, w: 210, h: 44 }, B = { x: 290, y, w: 180, h: 44 }, C = { x: 530, y, w: 214, h: 44 };
        m.push(...box(`a${i}`, A, t, { state: on ? "active" : "seen" }));
        if (on && f.seen === false) return;
        m.push(...box(`b${i}`, B, sees, { state: on ? "active" : "seen" }), ...box(`c${i}`, C, pass ? "prevodi se" : "error[E0308]", { state: pass ? "compare" : "found" }),
          ...wire(`ab${i}`, A, B, { state: on ? "active" : "idle" }), ...wire(`bc${i}`, B, C, { state: on ? "active" : "idle" }));
      });
      return m;
    },
  };

  const HOLES = [["impl From<u64> za oba", "cancel(order.into(), user.into())", "goli brojevi, zamenjeni"], ["impl Deref na u64", "load_user(&order)", "funkcija koja traži &u64"], ["pub struct UserId(pub u64)", "UserId(order.0)", "prepakovan tuđi broj"]];
  const holes = {
    label: "Tri pogodnosti koje vrate staru grešku", height: 250,
    frames: () => [
      { n: -1, say: "Tip je napravljen i ništa pogrešno ne prolazi. Onda nekome dosadi da piše <code>new</code>, pa počne da dodaje prečice." },
      { n: 0, say: "<code>From&lt;u64&gt;</code> na oba tipa: <code>.into()</code> sam izabere tip koji parametar traži. Goli brojevi opet mogu da uđu obrnuto." },
      { n: 1, say: "<code>Deref</code> na <code>u64</code>: <code>&amp;order</code> se sam pretvori u <code>&amp;u64</code>, pa ga primi svaka funkcija koja traži broj. Usput proradi i besmisleno <code>user.pow(2)</code>." },
      { n: 2, say: "Javno polje: do broja se dođe bez ijedne metode, i prepakuje se u bilo koji tip. Bar se to na mestu poziva vidi." },
    ],
    draw(f) {
      const m = [label("h0", 16, 26, "dodata prečica"), label("h1", 400, 26, "opet se prevodi")];
      HOLES.forEach(([t, call, note], i) => {
        const y = 40 + i * 68, on = i === f.n, open = i <= f.n, A = { x: 16, y, w: 250, h: 54 }, B = { x: 400, y, w: 340, h: 54 };
        m.push(...box(`a${i}`, A, t, { state: on ? "active" : open ? "seen" : "idle" }), ...box(`b${i}`, B, call, { lines: [open ? note : "ne prevodi se"], state: open ? "compare" : "idle" }), ...wire(`w${i}`, A, B, { state: on ? "active" : open ? "idle" : "ghost" }));
      });
      return m;
    },
  };

  // ---------- ulaz ----------
  const table = (text, what, max) => {
    const list = text.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
      const hit = /^([1-9]\d{0,2})\s+([A-Za-zČĆŽŠĐčćžšđ]{1,8})$/.exec(t);
      if (!hit) throw new Error(`„${t}“: piši broj od 1 do 999 i ime do 8 slova, na primer „7 Ana“.`);
      return { id: Number(hit[1]), name: hit[2] };
    });
    if (!list.length || list.length > max) throw new Error(`Za prikaz treba od 1 do ${max} redova u polju „${what}“.`);
    if (new Set(list.map((r) => r.id)).size < list.length) throw new Error(`U polju „${what}“ se isti broj javlja dvaput.`);
    return list;
  };
  const number = (t) => { if (!/^[1-9]\d{0,2}$/.test(t.trim())) throw new Error("Broj u zahtevu je od 1 do 999."); return Number(t); };
  const NAMES = ["Ana", "Boris", "Vera", "Goran", "Mira", "Dunja", "Luka"];

  LC.start({
    title: "Newtype instead of primitive", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Dva broja različitog značenja dobiju dva tipa, pa se zamenjeni argumenti ne prevode umesto da otkažu tuđu narudžbinu.",
    input: {
      fields: [{ id: "users", label: "korisnici", size: 18 }, { id: "orders", label: "narudžbine", size: 26 }, { id: "order", label: "otkaži narudžbinu", size: 4 }, { id: "user", label: "otkazuje korisnik", size: 4 }],
      presets: [
        { label: "Oba broja postoje", values: { users: "7 Mira, 12 Goran", orders: "7 Ana, 12 Boris, 19 Vera", order: "7", user: "12" } },
        { label: "Isti broj u testu", values: { users: "1 Mira", orders: "1 Ana", order: "1", user: "1" } },
        { label: "Greška se slučajno javi", values: { users: "7 Mira, 12 Goran", orders: "7 Ana, 12 Boris, 19 Vera", order: "19", user: "12" } },
        { label: "Prva provera prođe", values: { users: "7 Mira, 12 Goran", orders: "7 Ana, 19 Vera", order: "7", user: "12" } },
        { label: "Narudžbine zaista nema", values: { users: "7 Mira, 12 Goran", orders: "7 Ana, 12 Boris", order: "30", user: "12" } },
      ],
      parse: ({ users, orders, order, user }) => ({ users: table(users, "korisnici", 3), orders: table(orders, "narudžbine", 4), order: number(order), user: number(user) }),
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), rows = (n) => { const ids = new Set(); while (ids.size < n) ids.add(1 + pick(7)); return [...ids].map((id) => ({ id, name: NAMES[pick(NAMES.length)] })); };
        return { users: rows(1 + pick(3)), orders: rows(1 + pick(4)), order: 1 + pick(7), user: 1 + pick(7) };
      },
      // Goli brojevi zaista rade sa zamenjenim argumentima, pa se od njih to i traži.
      valid({ users, orders, order, user }, answer, scene) {
        const [u, o] = scene.id === "broj" ? [order, user] : [user, order];
        const who = users.filter((r) => r.id === u), what = orders.filter((r) => r.id === o);
        if (!who.length) return answer === `nema korisnika ${u}`;
        if (!what.length) return answer === `nema narudžbine ${o}`;
        return answer === `otkazana ${o} (${what[0].name}), upisan ${u} (${who[0].name})`;
      },
    },
    scenes: [task, bare, newtype],
    compare,
    deep: {
      title: "Newtype instead of primitive, dublje",
      figures: { "Struktura": border, "Rešenje": alias, "Kako se zaštita izgubi": holes },
      article: [
        ["Problem", `
          <p>U programu ima mnogo vrednosti istog oblika a različitog značenja: broj korisnika i broj narudžbine, dinari i evri, sekunde i milisekunde, širina i visina. Dok sve nose isti osnovni tip, značenje živi samo u imenu promenljive. Ime se gubi na svakom pozivu, jer funkcija argumente prepoznaje po mestu.</p>
          <p>Takva greška nema oblik greške. Nema pada, nema poruke, a rezultat je ispravan podatak na pogrešnom mestu.</p>`],
        ["Rešenje", `
          <p>Svako značenje dobije svoj tip, strukturu sa jednim poljem. Od tog trenutka prevodilac pri svakom pozivu, dodeli i poređenju proverava i značenje, a ne samo oblik. U radu programa od toga ne ostaje ništa: provera je završena pre nego što je program nastao.</p>
          <p>Animacija poredi to sa ključnom reči <code>type</code>, koja se sa ovim često meša.</p>`],
        ["Analogija", `
          <p>Utikači. Struja i telefon mogli bi da koriste istu utičnicu, uz nalepnicu koja je koja. Radilo bi, dok neko ne pogreši. Zato su im oblici različiti: pogrešan utikač ne ulazi, i nalepnicu niko ne mora da čita. <code>type</code> je nalepnica, a <code>struct</code> je drugačiji oblik.</p>`],
        ["Struktura", `
          <ul><li><b>Tip</b>: <code>pub struct UserId(u64)</code>, sa privatnim poljem.</li>
          <li><b>Ulaz</b>: <code>UserId::new</code>, zove se na ivici programa.</li>
          <li><b>Unutrašnjost</b>: potpisi, polja i ključevi tabela, svi sa pravim tipom.</li>
          <li><b>Izlaz</b>: <code>Display</code> za ljude, a <code>get()</code> za biblioteke koje traže broj.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dva parametra istog tipa stoje jedan do drugog, a zamena bi nekoga koštala.</li>
          <li>Identifikatori koji putuju kroz više slojeva programa.</li>
          <li>Količine sa jedinicom: novac, vreme, dužina.</li>
          <li>Indeksi u više nizova, da indeks jednog ne završi u drugom; primer je u <a href="../arena_indices/index.html">Arena indices</a>.</li></ul>
          <p>Ne primenjuje se na svaki broj. Ako vrednost ne izlazi iz funkcije, ili je jedina svoje vrste, ime je dovoljno.</p>`],
        ["Iznos nije identifikator", `
          <p>Oba su brojevi, ali sa njima se rade različite stvari. Zbir dva iznosa je iznos, a zbir dva broja korisnika nije ništa. Pošto se operacije vraćaju ručno, vraćaju se samo one koje imaju smisla:</p>
          <pre><code>struct Dinars(u64);

impl Add for Dinars {          // dinari + dinari
    type Output = Dinars;
    fn add(self, other: Dinars) -&gt; Dinars {
        Dinars(self.0 + other.0)
    }
}
impl Mul&lt;u64&gt; for Dinars {     // dinari * komada
    type Output = Dinars;
    fn mul(self, count: u64) -&gt; Dinars {
        Dinars(self.0 * count)
    }
}</code></pre>
          <p>Tako <code>Dinars(1200) * 2 + Dinars(300)</code> radi, a dinari puta dinari i dinari plus evri se ne prevode. Za <code>UserId</code> se ne piše nijedna od njih, pa <code>user + order</code> daje E0369. Pretvaranje evra u dinare postaje funkcija sa kursom kao parametrom, a ne nešto što se podrazumeva.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi potpis u kome dva parametra istog tipa znače različite stvari. Počni od onog gde je zamena najskuplja.</li>
          <li>U malom modulu napravi strukture sa privatnim poljem, sa <code>new</code> i potrebnim derive-ovima.</li>
          <li>Promeni <b>samo potpis</b> te funkcije i pokreni <code>cargo check</code>. Prevodilac nabroji sve pozive. Ako je neki od njih već bio obrnut, sad ćeš to videti.</li>
          <li>Na svakom mestu pomeri umotavanje što bliže ulazu. <code>UserId::new(x)</code> neposredno pred poziv ne štiti ništa više od komentara.</li>
          <li><code>Display</code>, <code>get</code> i operacije dodaj tek kad zatrebaju.</li></ol>`],
        ["Kako se zaštita izgubi", `
          <p>Newtype retko neko obriše. Obično se istroši, prečicom po prečicom:</p>
          <ul><li><b><code>From&lt;u64&gt;</code> za svaki tip.</b> Sam po sebi nije greška: <code>UserId::from(x)</code> i dalje imenuje tip. Ali uz njega dolazi i <code>x.into()</code>, gde tip bira prevodilac prema mestu, baš ono što je trebalo sprečiti. Bolji je <code>new</code>, koji ne može da se pozove bez imena.</li>
          <li><b><code>Deref</code> na osnovni tip.</b> Namenjen je pokazivačima kao što su <code>Box</code> i <code>Rc</code>. Ovde otvara sve metode broja, a <code>*user == *order</code> poredi dve nesrodne stvari. Ako treba broj, neka piše <code>user.get()</code>.</li>
          <li><b>Javno polje.</b> Svako može da ga pročita i prepakuje. Uz to kasnija promena unutrašnjeg tipa dira i sve koji su ga čitali.</li></ul>
          <p>Sva tri slučaja imaju test koji pokazuje da se pogrešan kod opet prevodi.</p>`],
        ["Kada je potreban repr(transparent)", `
          <p>Za sve sa ove stranice nije. Strukture jesu iste veličine, i test to potvrđuje, ali Rust raspored običnih struktura <b>ne obećava</b>. <code>#[repr(transparent)]</code> to pretvara u obećanje: isti raspored i isti način predaje funkciji kao kod jedinog polja. Treba ti kad se neko van Rusta na to oslanja:</p>
          <ul><li><b>Poziv ka C-u ili iz njega.</b> Bez atributa <code>extern "C" fn raw(id: Id)</code> daje upozorenje <code>not FFI-safe</code>, i sam prevodilac predlaže <code>repr(transparent)</code>.</li>
          <li><b>Pretvaranje kroz <code>unsafe</code></b>, na primer <code>&amp;[u64]</code> u <code>&amp;[UserId]</code> bez kopiranja.</li></ul>
          <p>Van toga atribut ne ubrzava ništa.</p>`],
        ["Još jedna upotreba: strani trait na stranom tipu", `
          <p>Rust ne dozvoljava da napišeš <code>impl Display for Vec&lt;String&gt;</code>, jer ni trait ni tip nisu tvoji (E0117). Kad bi smeo, dva paketa bi mogla da napišu dva različita ispisa za isti tip. To je takozvano pravilo siročeta. Omotač jeste tvoj, pa sme:</p>
          <pre><code>struct Names(Vec&lt;String&gt;);

impl fmt::Display for Names {
    fn fmt(&amp;self, f: &amp;mut fmt::Formatter) -&gt; fmt::Result {
        f.write_str(&amp;self.0.join(", "))
    }
}</code></pre>
          <p>Oblik je isti, a razlog drugi: ovde se ne štiti značenje, nego se dobija mesto za <code>impl</code>. Zato tu ni javno polje nije greška.</p>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> zamenjeni argumenti su greška pri prevođenju, na tačnom mestu.</li>
          <li><b>Za:</b> potpis <code>cancel(UserId, OrderId)</code> se razume i bez imena parametara.</li>
          <li><b>Za:</b> unutrašnji tip sme da se promeni, jer ga niko spolja ne vidi.</li>
          <li><b>Protiv:</b> dvanaest redova po tipu, i dodatni <code>impl</code> za svaku operaciju.</li>
          <li><b>Protiv:</b> tuđe biblioteke ne znaju za tvoj tip, pa se na granici stalno umotava i odmotava.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: isti oblik, ali konstruktor odbija neispravan sadržaj. Ovde tip kaže <i>šta</i> je vrednost, a tamo i <i>da je proverena</i>.</li>
          <li><a href="../typestate/index.html"><b>Typestate instead of runtime flags</b></a>: tip čuva u kom je stanju objekat, pa se ne prevodi poziv koji u tom stanju nema smisla.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: i tamo se posao provere prepušta prevodiocu.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: takođe struktura oko jedne vrednosti, ali da bi joj <i>dodala</i> ponašanje, a ovde da bi je razlikovala.</li>
          <li><a href="../../architecture/hexagonal/index.html"><b>Hexagonal architecture</b></a>: ivica programa, gde se goli brojevi umotavaju.</li><li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: ključ sa svojim pravilom jednakosti, i zašto <code>Hash</code> mora da ga prati.</li><li><a href="../const_generics/index.html"><b>Const generics for sizes</b></a>: tip koji razlikuje i veličinu.</li><li><a href="../redacted_debug/index.html"><b>Redacted Debug for secrets</b></a>: omotač koji čuva da se vrednost ne ispiše.</li><li><a href="../../memory/packed_transparent/index.html"><b>repr(packed) and repr(transparent)</b></a>: šta <code>transparent</code> obećava, i niz omotača bez kopije.</li><li><a href="../from_str_display/index.html"><b>FromStr and Display round trip</b></a>: kako sopstveni tip dobija zapis koji se čita nazad.</li><li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: ista zamena mesta kod vrednosti da i ne.</li><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: kad tip pored imena treba da čuva i pravilo o vrednosti.</li><li><a href="../conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: kako nazvati metode koje daju ono što je unutra.</li><li><a href="../operator_traits/index.html"><b>Operator traits only when obvious</b></a>: koje operacije nov tip zaslužuje da dobije nazad, i zašto <code>+</code> ne ide svakom.</li><li><a href="../multi_key_order/index.html"><b>Multi-key ordering</b></a>: omotač <code>Reverse</code>, i pravilo za redosled koje se tipu dodaje spolja.</li><li><a href="../path_not_string/index.html"><b>Path instead of String</b></a>: gotov primer iz standardne biblioteke: putanja liči na tekst, a ima svoja pravila.</li><li><a href="../../memory/register_arguments/index.html"><b>Arguments in registers</b></a>: zašto struktura od jednog ili dva polja putuje kao i sami brojevi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch20-03-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern" target="_blank" rel="noopener">Type Safety and Abstraction with the Newtype Pattern</a>, smernica <a href="https://rust-lang.github.io/api-guidelines/type-safety.html#c-newtype" target="_blank" rel="noopener">C-NEWTYPE</a>, opis greške <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a> i <a href="https://doc.rust-lang.org/reference/type-layout.html#the-transparent-representation" target="_blank" rel="noopener">The transparent Representation</a>.</p>`],
      ],
    },
  });
})();
