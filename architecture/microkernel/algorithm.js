// Microkernel and plugins: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const LIMIT = 30, SIGN = " - Salon Iva", CONTRACT = 2;

  // ---------- isti račun kao u src/ ----------
  /** Dodatak: faza, broj ugovora i posao. `null` znači da je pukao. */
  const P = {
    sat: { stage: 0, contract: 2, rule: "u 10 → u 10:00", run(t) {
      const at = t.lastIndexOf(" u ");
      if (at < 0) return t;
      const hour = t.slice(at + 3);
      return /^\d+$/.test(hour) && +hour < 2 ** 32 ? `${t.slice(0, at)} u ${+hour}:00` : null;
    } },
    skrati: { stage: 1, contract: 2, rule: `najviše ${LIMIT} znakova`, run: (t) => [...t].slice(0, LIMIT).join("") },
    potpis: { stage: 2, contract: 2, rule: "dopiše Salon Iva", run: (t) => t + SIGN },
    prevod: { stage: 0, contract: 3, rule: "prevede poruku", run: (t) => t },
  };
  const STAGES = ["sadržaj", "dužina", "potpis"], RULES = ["sat", "skrati", "potpis"];
  const byStage = (list) => [...list].sort((a, b) => P[a].stage - P[b].stage);
  /** Redom kojim piše, bez zaštite. Vraća tekst, ili null ako je neki dodatak pukao. */
  const plain = (text, list) => list.reduce((t, n) => (t == null || n === "prevod" ? t : P[n].run(t)), text);
  /** Po fazama, sa zaštitom. */
  const guarded = (text, list) => {
    const out = list.filter((n) => P[n].contract !== CONTRACT);
    for (const n of byStage(list.filter((x) => P[x].contract === CONTRACT))) { const next = P[n].run(text); if (next == null) out.push(n); else text = next; }
    return { text, out };
  };
  const result = ({ text, out }) => `„${text}“; bez: ${out.join(", ") || "ništa"}`;
  const quote = (t) => code(t);

  // ---------- 0. zadatak ----------
  const ORDERS = RULES.flatMap((a) => RULES.filter((b) => b !== a).map((b) => [a, b, RULES.find((c) => c !== a && c !== b)]));
  const SAMPLE = "Termin je sutra u 10";
  const outcome = (text, order) => { const t = plain(text, order); return t == null ? "ne ode" : t.endsWith(SIGN) ? "ispravna" : "potpis odsečen"; };
  const good = (text) => ORDERS.filter((o) => outcome(text, o) === "ispravna").length;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri sitna dodatka, šest redosleda", height: 340,
    lead: "Program šalje poruke mušterijama. Saloni traže sitnice: pun sat umesto broja, ograničenu dužinu, potpis na kraju. Svaka je par redova koda. Šta može da pođe naopako?",
    article: [
      ["Šta se tačno traži", `
        <p>Poruka pre slanja prolazi kroz dodatke koje je salon uključio:</p>
        <ul><li><b>sat</b> pretvara „u 10“ u „u 10:00“,</li>
        <li><b>skrati</b> ostavlja najviše 30 znakova,</li>
        <li><b>potpis</b> na kraj dopisuje „ - Salon Iva“, i mora da ostane ceo.</li></ul>
        <p>Dva zahteva se lako previde. Poruka mora da ode i kad neki dodatak zakaže, jer je termin važniji od ulepšavanja. I treba da važi za dodatke koje će napisati <b>neko drugi</b>, a koje mi nikad nećemo videti.</p>`],
      ["Zašto je redosled deo zadatka", `
        <p>Svaki dodatak je ispravan za sebe. Ali potpis pa skraćivanje odseče potpis, a potpis pa sat zbuni dodatak koji iza „u“ očekuje samo broj. Greška nije ni u jednom od njih, nego u spoju, pa je ne nalazi ni onaj ko je dodatak pisao.</p>`],
      ["Zašto se dodatak ne može samo popraviti", `
        <p>Dodatak za sat puca na „u podne“, i to je njegova greška. Popravićemo je. Ali sledeći dodatak imaće svoju, a program tada već radi kod mušterije. Pitanje je zato šta program radi sa <i>neispravnim</i> dodatkom, a ne kako da takvih ne bude.</p>`],
    ],
    frames({ text }) {
      const k = good(text), f = [];
      f.push({ step: 0, say: `Poruka je ${quote(text)}. Pre slanja prolazi kroz tri dodatka. Svaki prima tekst i vraća tekst, pa može da stoji na bilo kom mestu.` });
      f.push({ step: 1, say: `Tri dodatka mogu da se poređaju na šest načina. Ko odlučuje koji je pravi? U podešavanjima salona stoji samo <b>spisak uključenih</b>.` });
      f.push({ step: 2, say: `Prvo obična poruka, ${quote(SAMPLE)}. Ispravnih redosleda ima ${code(good(SAMPLE))} od 6. U ostalima je potpis odsečen, ili dodatak za sat naiđe na potpis umesto na broj i <b>pukne</b>.` });
      f.push({ step: 3, say: k ? `Zadata poruka daje ${code(k)} ispravnih od 6. Nijedan dodatak nije menjan, samo tekst kroz koji prolaze.` : `Zadata poruka ne prođe <b>ni u jednom</b> redosledu. ${plain(text, ["sat"]) == null ? `Iza „u“ ne stoji broj, pa dodatak za sat uvek pukne, a sa njim propadne i cela poruka.` : "Bar jedno pravilo je svaki put prekršeno."}` });
      f.push({ step: 4, answer: `ispravnih redosleda: ${k} od 6`, say: `A sutra stiže i dodatak koji je napisala druga firma, za nešto noviji program od našeg. Traži se oblik u kome program sam zna redosled, preživi dodatak koji pukne, i odbije onaj koji mu ne odgovara.` });
      return f;
    },
    draw(f, { text }) {
      const m = [label("lm", 16, 26, "poruka"), mark.cell("msg", 90, 6, 420, 32, text || " ", { size: 14, state: f.step === 0 ? "active" : "idle" })];
      if (f.step === 0) RULES.forEach((n, i) => m.push(...box(`r${n}`, { x: 16 + i * 248, y: 120, w: 232, h: 62 }, n, { lines: [P[n].rule], state: "seen" })));
      else {
        m.push(label("h0", 16, 66, "redosled"), label("h1", 316, 66, `„${SAMPLE}“`), label("h2", 544, 66, "zadata poruka"));
        ORDERS.forEach((o, i) => {
          const y = 76 + i * 36, a = outcome(SAMPLE, o), b = outcome(text, o), s = (v) => (v === "ispravna" ? "found" : "compare");
          m.push(mark.cell(`o${i}`, 16, y, 284, 30, o.join(", "), { size: 14, state: "idle" }), mark.cell(`a${i}`, 316, y, 212, 30, f.step >= 2 ? a : "", { size: 14, state: f.step >= 2 ? s(a) : "ghost" }), mark.cell(`b${i}`, 544, y, 200, 30, f.step >= 3 ? b : "", { size: 14, state: f.step >= 3 ? s(b) : "ghost" }));
        });
      }
      if (f.step >= 4) m.push(mark.text("sum", 16, 326, `ispravnih redosleda: ${good(text)} od 6`, { size: 15, cls: "strong" }), mark.text("new", 744, 326, "sutra: dodatak druge firme", { anchor: "end", size: 14 }));
      return m;
    },
  };

  // ---------- 1. grananje ----------
  const BR = ["potpis", "skrati", "sat", "_"];
  const branches = {
    id: "grananje", tab: "1. Grananje", name: "Grananje po imenu", file: "branches", title: "Program zna svaki dodatak po imenu", height: 340,
    lead: "Podešavanja daju spisak imena, a petlja za svako ime ima granu. Radi se redom sa spiska, jer drugog redosleda nema.",
    pro: "Sve je u jednoj funkciji, i tok se čita odozgo nadole", con: "Nov dodatak menja program; pogrešan redosled, nepoznato ime i pad jednog dodatka ne zaustavlja niko",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prvi dodatak je bio <code>if</code>. Kad ih je bilo tri, <code>if</code> je postao <code>match</code>. Dok sve dodatke piše isti tim i dok se uključuju uvek istim redom, ovo je sasvim dovoljno.</p>`],
      ["Tri kvara na istom mestu", `
        <ul><li><b>Redosled.</b> Određuje ga onaj ko je kliknuo u podešavanjima. Niko mu nije rekao da potpis mora na kraj.</li>
        <li><b>Pad.</b> Panika u <code>full_hour</code> ide kroz <code>send</code> do pozivaoca. Poruka koja je bila sasvim dobra ne ode.</li>
        <li><b>Nepoznato ime.</b> Grana <code>_</code> ga prećuti. Salon je uključio „prevod“, plaća ga, i ne zna da ne radi.</li></ul>`],
      ["Šta se desi kad dodatak piše neko drugi", `
        <p>Ne može. Njegovo ime mora da stoji u našem <code>match</code> bloku, pa mora da nam pošalje kod, i da čeka naše sledeće izdanje. Svaki dodatak bilo kog salona završi u programu svih salona.</p>`],
      ["Detalji u Rustu", `
        <p>Panika nije greška koju bi pozivalac video u potpisu: <code>send</code> vraća <code>String</code>, kao da ne može da ne uspe. Zato je ovaj kvar iznenađenje. Kad bi <code>full_hour</code> vraćala <code>Result</code>, kompajler bi tražio odluku; to radi treće rešenje.</p>`],
    ],
    frames({ text, plugins }) {
      const f = [], rows = [{ name: "početak", text }], snap = (o) => f.push({ rows: rows.map((r) => ({ ...r })), ...o });
      snap({ hl: ["pub fn send(text: &str, installed: &[&str]) -> String {"], say: `Levo su grane, desno tekst posle svakog dodatka. Uključeni su, ovim redom: ${plugins.map(code).join(", ")}.` });
      let now = text;
      for (const n of plugins) {
        const known = n !== "prevod", next = known ? P[n].run(now) : now;
        if (next == null) {
          rows.push({ name: n, text: "panika", bad: true });
          snap({ on: n, bad: true, hl: ["let hour: u32 = hour.parse().expect(\"iza „u“ stoji broj\");"], say: `${code("sat")} iza „u“ očekuje broj, a nalazi ${code(now.slice(now.lastIndexOf(" u ") + 3))}. Funkcija <b>pukne</b>, i to ide kroz ${code("send")} do pozivaoca.` });
          snap({ end: true, note: "poruka nije otišla", bad: true, on: n, answer: `nije poslato; pukao je: ${n}`, hl: ["\"sat\" => text = full_hour(&text),"], say: `Poruka nije otišla. Termin je bio ispravan i bez punog sata, ali je ulepšavanje odnelo i njega.${rows.some((r) => r.cut) ? " A i da nije puklo, potpis je već bio odsečen." : ""}` });
          return f;
        }
        const cut = n === "skrati" && now.includes(SIGN) && !next.includes(SIGN);
        rows.push({ name: n, text: next, cut, same: !known });
        snap({ on: known ? n : "_", hl: [known ? { potpis: "\"potpis\" => text.push_str(\" - Salon Iva\"),", skrati: "\"skrati\" => text = text.chars().take(LIMIT).collect(),", sat: "format!(\"{head} u {hour}:00\")" }[n] : "_ => {}"], say: !known ? `Ime ${code(n)} program ne poznaje. Grana ${code("_")} ne radi ništa i <b>ne javlja ništa</b>. U podešavanjima i dalje piše da je uključen.` : cut ? `${code(n)} ostavlja ${LIMIT} znakova, i odseca deo potpisa. Oba dodatka su uradila tačno ono što piše u njima.` : next === now ? `${code(n)} ovde nema šta da promeni.` : `${code(n)} menja tekst u ${quote(next)}.` });
        now = next;
      }
      const ok = now === guarded(text, plugins).text, lost = plugins.includes("prevod");
      snap({ end: true, note: ok ? "poruka je otišla" : "otišla je pogrešna poruka", answer: `„${now}“`, hl: ["for name in installed {"], say: `Odlazi ${quote(now)}. ${ok ? (lost ? `Tekst je dobar, ali da ${code("prevod")} ne radi, nije saznao niko.` : "Ovog puta je sve tačno, jer se spisak slučajno poklopio sa pravim redosledom.") : "Redosled sa spiska nije bio pravi, i to niko nije proverio."}` });
      return f;
    },
    draw(f) {
      const m = [mark.cell("F", 16, 36, 280, 236, "", { state: f.bad ? "compare" : "idle" }), mark.text("Ft", 32, 62, "send: match po imenu", { size: 14, cls: "strong" }), label("lr", 336, 26, "tekst posle svakog dodatka")];
      BR.forEach((n, i) => m.push(...box(`b${i}`, { x: 30, y: 74 + i * 48, w: 252, h: 42 }, n === "_" ? "_ : bilo šta drugo" : n, { lines: [n === "_" ? "ništa" : P[n].rule], state: f.on === n ? (f.bad ? "compare" : "active") : "idle" })));
      f.rows.forEach((r, i) => {
        const y = 42 + i * 54, last = i === f.rows.length - 1;
        m.push(mark.text(`n${i}`, 336, y + 12, r.name, { size: 13, cls: last ? "strong" : "label" }), mark.cell(`t${i}`, 336, y + 18, 408, 28, r.text || " ", { size: 13, state: r.bad || r.cut ? "compare" : r.same ? "ghost" : last ? (f.end ? "found" : "active") : "seen" }));
      });
      if (f.note) m.push(mark.text("note", 16, 326, f.note, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. jezgro ----------
  const slot = (i) => ({ x: 16 + i * 186, y: 44, w: 170, h: 66 }), CORE = { x: 16, y: 160, w: 728, h: 104 };
  const kernel = {
    id: "jezgro", tab: "2. Jezgro i dodaci", name: "Microkernel", file: "kernel", title: "Jezgro zna ugovor, a ne dodatke", height: 340, best: true,
    lead: "Jezgro ne pominje nijedan dodatak. Zna samo šta svaki mora da kaže o sebi: ime, broj ugovora, fazu u kojoj radi, i funkciju. Red, proveru i zaštitu radi ono, jednom za sve.",
    pro: "Dodatak iz drugog paketa radi bez izmene jezgra; kvar jednog ne zaustavlja poruku, a vidi se koji je", con: "Ugovor se teško menja kad ga koriste drugi; hvatanje panike ne štiti od petlje, prevelike memorije ni zlonamernog koda",
    article: [
      ["Ideja", `
        <p>Program se podeli na malo <b>jezgro</b>, koje mora da radi uvek, i <b>dodatke</b>, bez kojih se može. Jezgro ovde ume jedno: da tekst provuče kroz dodatke i pošalje ga. Sve što je posebno za neki salon je izvan njega.</p>
        <p>Granica je trait <code>Plugin</code>. Dodaci zavise od jezgra, a jezgro od njih ne. Zato novi može da napiše neko koga ne poznajemo.</p>`],
      ["Redosled je deo ugovora", `
        <p>Dodatak ne kaže „ja sam treći“, jer ne zna ko je još ugrađen. Kaže <b>fazu</b>: menjam sadržaj, menjam dužinu, dopisujem na kraj. Jezgro ih ređa po fazi, a unutar iste faze po redosledu ugradnje. Test prolazi kroz sve redoslede ugradnje, i poruka je uvek ista.</p>
        <p>Brojevi prioriteta, 10, 20, 30, izgledaju savitljivije. U praksi svako stavi najveći da bi bio poslednji. Nekoliko imenovanih faza to ne dozvoljava.</p>`],
      ["Dodatak koji pukne", `
        <p>Poziv ide kroz <code>catch_unwind</code>. Dodatak dobija pozajmljen tekst i vraća <b>nov</b>, pa kad pukne na pola, stari tekst je netaknut. Jezgro ga zatim isključi, da ne bi pucao na svakoj sledećoj poruci, i upiše ko je to bio.</p>`],
      ["Dodatak za drugi ugovor", `
        <p>Uz jezgro stoji broj ugovora, a svaki dodatak nosi broj za koji je napisan. Ako se ne slažu, odbija se <b>pri ugradnji</b>, dok neko gleda, a ne usred noći pri slanju.</p>
        <p>Ovde je pravilo najprostije: broj mora da bude isti. Stvaran program obično prihvata i nekoliko starijih, i jezgro tada mora da ume da ih pozove na stari način. To je cena koja raste sa svakim novim ugovorom.</p>`],
      ["Dokle štiti catch_unwind", `
        <ul><li>Dokumentacija kaže da nije zamena za <code>try/catch</code>, i da hvata samo paniku koja razmotava stack. Uz <code>panic = "abort"</code> ceo program stane.</li>
        <li>Beskonačnu petlju ne prekida, i memoriju ne ograničava.</li>
        <li>Dodatak u istom programu može da čita i ono što mu nije dato: fajlove, mrežu, podešavanja. Od nepoznatog autora štiti tek odvojen program ili ograničeno okruženje; o tome je druga slika u tabu „Dublje“.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>AssertUnwindSafe</code> je potreban jer kompajler ne zna da li <code>dyn Plugin</code> posle panike ostaje u ispravnom stanju. Ovde to smemo da tvrdimo: posle panike se dodatak više nikad ne zove, a tekst nije ni menjan.</p>
        <p><code>retain</code> prolazi redom i usput izbacuje one za koje zatvorenje vrati <code>false</code>, pa se isključivanje i prolaz pišu jednom petljom. <code>sort_by_key</code> čuva redosled jednakih, i zato unutar faze važi redosled ugradnje.</p>`],
    ],
    frames({ text, plugins }) {
      const f = [], out = [], ready = [];
      let now = text, places = [...plugins];
      const snap = (o) => f.push({ text: now, out: [...out], ready: [...ready], places: [...places], ...o });
      snap({ hl: ["pub trait Plugin {"], say: `Dole je jezgro sa porukom. Ono zna samo ugovor, broj ${code(CONTRACT)}. Gore su dodaci koje salon hoće da ugradi, i svaki o sebi kaže fazu i broj ugovora.` });
      let told = false;
      for (const n of plugins) {
        const ok = P[n].contract === CONTRACT;
        if (ok) ready.push(n); else out.push(n);
        snap({ at: n, reject: !ok, hl: [ok ? "self.plugins.push(plugin);" : "if plugin.contract() != CONTRACT {"], say: ok ? (told ? `${code(n)}: ugovor je isti, ugrađen.` : `Ugradnja: ${code(n)} je pisan za ugovor ${code(P[n].contract)}, isti koji jezgro razume. Prima se.`) : `${code(n)} je pisan za ugovor ${code(P[n].contract)}, a jezgro zna ${code(CONTRACT)}. Odbija se <b>odmah</b>, uz ime, dok neko još gleda u podešavanja.` });
        told ||= ok;
      }
      const sorted = byStage(ready);
      if (String([...sorted, ...out]) !== String(places)) {
        places = [...sorted, ...out];
        snap({ sorted: true, hl: ["self.plugins.sort_by_key(|p| p.stage());"], say: `Jezgro ređa dodatke po fazi: prvo sadržaj, zatim dužina, potpis na kraju. Redosled sa spiska više nije važan.` });
      }
      for (const n of sorted) {
        const next = P[n].run(now);
        if (next == null) {
          out.push(n);
          snap({ at: n, crash: true, hl: ["Err(_) => {"], say: `${code(n)} iza „u“ ne nalazi broj i pukne. Jezgro hvata paniku. Tekst je ostao onakav kakav je bio <b>pre</b> njega, a dodatak se isključuje.` });
        } else {
          const same = next === now;
          now = next;
          snap({ at: n, run: true, hl: ["text = next;"], say: same ? `${code(n)} dobija tekst i vraća ga istog, jer nema šta da promeni.` : `${code(n)} vraća ${quote(next)}.` });
        }
      }
      snap({ end: true, answer: result({ text: now, out }), hl: ["pub fn send(&mut self, text: &str) -> String {"], say: `Poruka odlazi: ${quote(now)}. ${out.length ? `Bez dodataka: ${out.map(code).join(", ")}, i to negde <b>piše</b>, pa salon može da sazna.` : "Svi dodaci su uradili svoje, redom koji su sami prijavili."}` });
      return f;
    },
    draw(f) {
      const m = [label("l", 16, 28, f.sorted || f.run || f.crash || f.end ? "dodaci, po fazama" : "dodaci, redom sa spiska")];
      f.places.forEach((n, i) => {
        const b = slot(i), off = f.out.includes(n), on = f.at === n, st = on ? (f.reject || f.crash ? "compare" : "active") : off ? "ghost" : f.ready.includes(n) ? (f.end ? "found" : "seen") : "idle";
        m.push(...box(`p${n}`, b, n, { lines: [`faza: ${STAGES[P[n].stage]}`, off && P[n].contract === CONTRACT ? "isključen" : off ? `ugovor ${P[n].contract}, odbijen` : `ugovor ${P[n].contract}`], state: st }));
        if (!off || (on && f.crash)) m.push(mark.link(`w${n}`, b.x + 85, b.y + b.h + 3, b.x + 85, CORE.y - 4, { arrow: true, state: on ? (f.crash ? "compare" : "active") : f.ready.includes(n) ? "idle" : "ghost" }));
      });
      m.push(mark.cell("C", CORE.x, CORE.y, CORE.w, CORE.h, "", { state: f.end ? "found" : "idle" }), mark.text("Ct", 32, 186, `jezgro, ugovor ${CONTRACT}`, { size: 14, cls: "strong" }), mark.cell("T", 32, 204, 696, 42, f.text || " ", { size: 15, state: f.run ? "active" : f.end ? "found" : "idle" }));
      m.push(mark.text("out", 16, 304, f.out.length ? `ne rade: ${f.out.join(", ")}` : "ne rade: nijedan", { size: 14, cls: f.out.length ? "strong" : "label" }));
      if (f.end) m.push(mark.text("sent", 744, 304, "poslato", { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. zatvoren spisak ----------
  const ST = { sat: "Clock", skrati: "Cut", potpis: "Sign" };
  const steps = {
    id: "spisak", tab: "3. Zatvoren spisak", name: "enum i match", file: "steps", title: "Svi dodaci su poznati kompajleru", height: 340,
    lead: "Ako sve dodatke pišemo sami, trait nije potreban. Spisak je <code>enum</code>, redosled varijanti je redosled rada, a neuspeh je vrednost umesto panike.",
    pro: "Najkraće ispravno rešenje; kompajler nađe svako mesto koje novi dodatak mora da dopuni", con: "Dodatak može da napiše samo onaj ko menja i prevodi ceo program",
    article: [
      ["Ideja", `
        <p>Od jezgra je preuzeto ono što je popravilo poruku: redosled ne zavisi od podešavanja, a dodatak koji ne uspe ne obara ostale. Odbačeno je ono što služi samo tuđem kodu: trait, <code>Box</code> i broj ugovora. Ugovor između delova istog programa proverava kompajler.</p>`],
      ["Zašto nema hvatanja panike", `
        <p><code>apply</code> vraća <code>Option</code>, pa <code>parse().ok()?</code> neuspeh pretvori u <code>None</code>. To smemo da tražimo od svog koda. Od tuđeg ne: on može da obeća <code>Option</code>, a da ipak pukne.</p>`],
      ["Šta kompajler proverava, a šta ne", `
        <p>Nova varijanta bez grane u <code>apply</code> ne prolazi prevođenje. Ali <code>parse</code> ide od teksta, pa ima granu <code>_</code>, i novo ime tamo može da se zaboravi. Dodatak bi tada postojao, a niko ne bi mogao da ga uključi.</p>`],
      ["Kada je ovo bolje od jezgra", `
        <p>Skoro uvek na početku. Dok ne postoji bar jedan dodatak koji piše neko drugi, jezgro sa ugovorom je priprema za zahtev koji možda neće stići. Prelazak je kasnije lak: svaka grana postaje jedan <code>impl</code>.</p>`],
    ],
    frames({ text, plugins }) {
      const f = [], out = plugins.filter((n) => !ST[n]), list = byStage(plugins.filter((n) => ST[n]));
      let now = text;
      const snap = (o) => f.push({ text: now, out: [...out], ...o });
      f.push({ text, out: [], raw: true, hl: ["pub enum Step {"], say: `Program ima tačno tri dodatka, i njihov redosled piše u ${code("enum")}-u. Iz podešavanja stiže: ${plugins.map(code).join(", ")}.` });
      snap({ map: true, hl: ["match Step::parse(name) {"], say: `Imena se odmah pretvaraju u varijante.${out.length ? ` Za ${out.map(code).join(", ")} varijante nema, i to se <b>zapiše</b> umesto da se prećuti.` : " Sva su poznata."}` });
      list.forEach((n, i) => {
        const next = P[n].run(now);
        if (next == null) { out.push(n); snap({ at: n, bad: true, hl: ["let hour: u32 = hour.parse().ok()?;"], say: `${code("Clock")} ne nalazi broj i vraća ${code("None")}. Nema panike, jer je neuspeh deo potpisa. Tekst ostaje isti.` }); } else {
          const same = next === now;
          now = next;
          snap({ at: n, hl: [i ? { sat: "Some(format!(\"{head} u {hour}:00\"))", skrati: "Step::Cut => Some(text.chars().take(30).collect()),", potpis: "Step::Sign => Some(format!(\"{text} - Salon Iva\"))," }[n] : "steps.sort_unstable();"], say: `${i ? "Sledeći" : "Posle uređivanja prvi na redu je"} ${code(ST[n])}.${same ? " Nema šta da promeni." : ` Tekst je sada ${quote(next)}.`}` });
        }
      });
      snap({ end: true, answer: result({ text: now, out }), hl: ["(text, out)"], say: `Ista poruka kao kod jezgra: ${quote(now)}. Razlika je u tome ko može da doda četvrti dodatak: ovde samo onaj ko ima ceo program.` });
      return f;
    },
    draw(f, { plugins }) {
      const m = [label("l1", 16, 28, "iz podešavanja"), label("l2", 16, 116, "enum Step, redom kojim se radi")], B = (i) => ({ x: 16 + i * 256, y: 128, w: 216, h: 62 });
      plugins.forEach((n, i) => m.push(mark.cell(`i${n}`, 16 + i * 130, 40, 118, 36, n, { size: 14, state: f.raw ? "active" : f.out.includes(n) ? "compare" : "seen" })));
      RULES.forEach((n, i) => {
        const used = plugins.includes(n);
        m.push(...box(`s${n}`, B(i), ST[n], { lines: [used || f.raw ? P[n].rule : "nije uključen"], state: f.raw ? "idle" : !used ? "ghost" : f.at === n ? (f.bad ? "compare" : "active") : f.end ? (f.out.includes(n) ? "compare" : "found") : "seen" }), ...(i ? wire(`w${n}`, B(i - 1), B(i)) : []));
      });
      m.push(mark.cell("T", 16, 222, 728, 42, f.text || " ", { size: 15, state: f.at && !f.bad ? "active" : f.end ? "found" : "idle" }), mark.text("out", 16, 304, f.out.length ? `ne rade: ${f.out.join(", ")}` : "ne rade: nijedan", { size: 14, cls: f.out.length ? "strong" : "label" }));
      if (f.end) m.push(mark.text("sent", 744, 304, "poslato", { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: jezgro i dodaci",
    verdict: () => `<p>U zadatku dodatke piše i neko drugi. To rešava samo jezgro: dodatak se ugradi bez izmene programa, a red, proveru i zaštitu ne mora niko da ponavlja.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad sve dodatke piše isti tim. Tada zatvoren spisak daje istu poruku i isti izveštaj, bez trait-a, bez ugovora i bez hvatanja panike. Većina programa treba da počne tako.</li>
      <li><b>I gde još:</b> ugovor je obećanje. Metoda dodata u <code>Plugin</code> lomi svaki tuđi dodatak, osim ako ima podrazumevano telo.</li>
      <li><b>Nije uvek ispravno nastaviti bez dodatka.</b> Ako jedan od njih proverava da li primalac uopšte želi poruke, kad on pukne poruka <b>ne sme</b> da ode. Takva provera pripada jezgru, ili ugovor mora da kaže da je dodatak obavezan.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Ista poruka, tri ishoda", `
        <p>Poruka „Termin je sutra u podne“, uključeni potpis, skrati, sat i prevod. Isto proverava test <code>page_example</code>.</p>
        <table><thead><tr><th></th><th>grananje</th><th>jezgro</th><th>zatvoren spisak</th></tr></thead><tbody>
        <tr><td>poruka</td><td><b>nije otišla</b></td><td>otišla</td><td>otišla</td></tr>
        <tr><td>potpis</td><td><b>odsečen</b></td><td>ceo</td><td>ceo</td></tr>
        <tr><td>„sat“ ne ume „u podne“</td><td><b>obori sve</b></td><td>isključen</td><td>preskočen</td></tr>
        <tr><td>„prevod“ nije podržan</td><td><b>ne bi se saznalo</b></td><td>odbijen pri ugradnji</td><td>nepoznato ime, zapisano</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>grananje</th><th>jezgro</th><th>zatvoren spisak</th></tr></thead><tbody>
        <tr><td>naš nov dodatak</td><td>nova grana</td><td>nov <code>impl Plugin</code></td><td>varijanta, i grane koje kompajler traži</td></tr>
        <tr><td>dodatak druge firme</td><td>ne može</td><td>može, bez izmene jezgra</td><td>ne može</td></tr>
        <tr><td>dodatak mora posle potpisa</td><td>objasniti svakom salonu</td><td>nova faza, i to je izmena ugovora</td><td>nova varijanta na kraju</td></tr>
        <tr><td>dodatak sme da zabrani slanje</td><td>nova povratna vrednost</td><td>nov ugovor, i svi dodaci se menjaju</td><td>nova povratna vrednost, sve je kod nas</td></tr>
        <tr><td>jedan dodatak samo za jedan salon</td><td>u programu je kod svih</td><td>ugradi se samo tamo</td><td>u programu je kod svih</td></tr></tbody></table>
        <p>Četvrti red pokazuje slabost jezgra. Ono što ugovor nije predvideo skuplje je nego u običnom programu, jer se menja i tuđ kod.</p>`],
      ["Iz stvarnih programa", `
        <p><a href="https://code.visualstudio.com/api/advanced-topics/extension-host">Visual Studio Code</a> dodatke pušta u posebnom delu, <i>extension host</i>, da ne bi usporili pokretanje i rad u prozoru. Dodatak unapred prijavi događaje na koje se budi, pa se učita tek kad zatreba.</p>
        <p>Uređivač <a href="https://zed.dev/docs/extensions/developing-extensions">Zed</a>, pisan u Rustu, traži da se kod dodatka prevede u WebAssembly. A <a href="https://doc.rust-lang.org/cargo/reference/external-tools.html#custom-subcommands">Cargo</a> ima najprostiji ugovor od svih: program sa imenom <code>cargo-nešto</code> postaje naredba <code>cargo nešto</code>.</p>`],
      ["Kako dodatak uopšte stigne u program", `
        <p>Na stranici su svi dodaci prevedeni zajedno sa jezgrom, kao paketi u <code>Cargo.toml</code>. To je najčešći oblik u Rustu, i često dovoljan. Učitavanje tokom rada je teže nego što izgleda: <a href="https://doc.rust-lang.org/reference/items/external-blocks.html">Rust Reference</a> kaže da pozivni oblik <code>extern "Rust"</code> nema garanciju stabilnosti, pa <code>dyn Plugin</code> iz biblioteke prevedene drugim izdanjem ne sme da se pozove. Ostaju C interfejs, WebAssembly ili odvojen program.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zatvorenja umesto trait-a.</b> <code>Vec&lt;(Stage, Box&lt;dyn Fn(&amp;str) -&gt; String&gt;)&gt;</code> je isto jezgro sa kraćim ugovorom. Dobro je dok dodatak nema ime, broj i svoje stanje.</li>
        <li><b>Zavisnosti među dodacima.</b> „Radim samo ako postoji sat“. Tada jezgro mora da ih uredi topološki i da prijavi krug.</li>
        <li><b>Događaji.</b> Dodatak se prijavi na nešto što se desilo, umesto da menja tekst u prolazu. O tome je stranica <a href="../events/index.html">Events between modules</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const structure = {
    label: "Ko koga poznaje", height: 250,
    frames: () => [
      { on: ["k", "c"], w: ["kc"], say: "<b>Jezgro</b> poznaje samo ugovor. Ni u jednom njegovom redu ne piše ime nekog dodatka." },
      { on: ["a", "b", "c"], w: ["ac", "bc"], say: "<b>Dodaci</b> ispunjavaju isti ugovor. Zavisnost ide od njih ka jezgru, a jedan za drugog ne znaju." },
      { on: ["m", "a", "b", "k"], w: [], say: "<b>Mesto spajanja</b> je jedino koje zna sve: čita podešavanja, pravi dodatke i ugrađuje ih." },
      { on: ["x", "c"], w: ["xc"], fresh: true, say: "Nov dodatak dodaje jednu kutiju i jednu strelicu. Jezgro, ugovor i stari dodaci se ne diraju." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k) => (f.w.includes(k) ? "active" : "idle"), K = { x: 16, y: 86, w: 150, h: 56 }, C = { x: 280, y: 86, w: 180, h: 56 }, A = { x: 584, y: 16, w: 160, h: 48 }, B = { x: 584, y: 90, w: 160, h: 48 }, X = { x: 584, y: 164, w: 160, h: 48 };
      return [...box("k", K, "Kernel", { lines: ["red, zaštita"], state: s("k") }), ...box("c", C, "trait Plugin", { lines: ["ime, ugovor, faza"], state: s("c") }), ...box("a", A, "Clock", { state: s("a") }), ...box("b", B, "Sign", { state: s("b") }), ...box("x", X, "tuđ dodatak", { state: f.fresh ? "active" : "ghost" }), ...box("m", { x: 280, y: 186, w: 180, h: 48 }, "main", { lines: ["podešavanja"], state: s("m") }),
        ...wire("kc", K, C, { state: w("kc") }), ...wire("ac", A, C, { state: w("ac") }), ...wire("bc", B, C, { state: w("bc") }), ...wire("xc", X, C, { state: f.fresh ? "active" : "ghost" })];
    },
  };
  const apart = {
    label: "Dodatak koji ne pukne, nego se nikad ne vrati", height: 230,
    frames: () => [
      { say: "Dodatak u istom programu. Jezgro ga pozove i čeka da se vrati." },
      { spin: true, say: "Dodatak uđe u petlju bez kraja. Panike nema, pa <code>catch_unwind</code> nema šta da uhvati. Stoje <b>i jezgro i sve poruke</b>." },
      { split: true, say: "Isti dodatak kao odvojen program. Jezgro mu pošalje tekst i čeka odgovor, ali najviše dve sekunde." },
      { split: true, spin: true, say: "Opet petlja. Ovog puta se vrti tuđ program, a jezgro može da meri vreme." },
      { split: true, kill: true, say: "Rok je istekao. Jezgro ugasi taj program i pošalje poruku bez njega. Cena je što tekst putuje između dva programa pri svakom pozivu." },
    ],
    draw(f) {
      const K = { x: 60, y: 76, w: 190, h: 66 }, D = { x: 480, y: 76, w: 200, h: 66 }, stuck = f.spin && !f.split, m = [];
      if (!f.split) m.push(mark.cell("one", 30, 34, 684, 136, "", { state: "seen" }), label("lo", 46, 58, "jedan program"));
      else m.push(mark.cell("p1", 30, 34, 250, 136, "", { state: "seen" }), mark.cell("p2", 450, 34, 260, 136, "", { state: f.kill ? "ghost" : "seen" }), label("lo", 46, 58, "naš program"), label("l2", 466, 58, f.kill ? "ugašen program" : "drugi program"));
      m.push(...box("k", K, "jezgro", { lines: [stuck ? "čeka zauvek" : f.kill ? "šalje dalje" : f.split && f.spin ? "meri vreme" : "zove dodatak"], state: stuck ? "compare" : f.kill ? "found" : "active" }), ...box("d", D, "dodatak", { lines: [f.kill ? "ne radi" : f.spin ? "petlja bez kraja" : "radi"], state: f.kill ? "ghost" : f.spin ? "compare" : "active" }), ...wire("w", K, D, { state: f.kill ? "ghost" : stuck ? "compare" : "active" }));
      m.push(mark.text("n", 380, 206, stuck ? "nijedna poruka više ne odlazi" : f.kill ? "poruka je otišla, bez dodatka" : f.split ? "rok za odgovor: 2 s" : "poziv obične funkcije", { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Microkernel and plugins", group: "Boundaries", home: "architecture/index.html", strict: true,
    summary: "Malo jezgro zna samo ugovor, a dodaci rade ostalo: jezgro ih ređa, odbija one za drugi ugovor i preživi onaj koji pukne.",
    input: {
      fields: [{ id: "text", label: "poruka", size: 30 }, { id: "plugins", label: "dodaci, redom ugradnje", size: 28 }],
      presets: [
        { label: "Sat nije broj", values: { text: "Termin je sutra u podne", plugins: "potpis, skrati, sat, prevod" } },
        { label: "Loš redosled", values: { text: "Termin je sutra u podne", plugins: "potpis, skrati" } },
        { label: "Spisak je slučajno dobar", values: { text: "Termin je sutra u 10", plugins: "sat, skrati, potpis" } },
        { label: "Potpis pre sata", values: { text: "Termin je sutra u 10", plugins: "potpis, sat" } },
        { label: "Duga poruka", values: { text: "Radno vreme za praznike je promenjeno", plugins: "potpis, prevod, skrati" } },
      ],
      parse({ text, plugins }) {
        const t = text.trim().replace(/\s+/g, " ");
        if (!t || [...t].length > 40 || !/^[\p{L}\p{N} .,!?:-]+$/u.test(t)) throw new Error("Poruka ima od 1 do 40 znakova: slova, brojevi, razmaci i . , ! ? : -");
        const list = plugins.split(/[\s,]+/).filter(Boolean), bad = list.find((n) => !P[n]);
        if (bad) throw new Error(`„${bad}“ ne postoji. Dodaci su: ${Object.keys(P).join(", ")}.`);
        if (!list.length || new Set(list).size !== list.length) throw new Error("Bar jedan dodatak, i svaki najviše jednom.");
        return { text: t, plugins: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], names = Object.keys(P).map((n) => [rnd(), n]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
        const text = `${pick(["Termin je", "Vidimo se", "Podsetnik: dolazite", "Pomeren je termin"])} ${pick(["sutra", "danas", "u petak", "za praznik"])}${pick(["", " u 9", " u 17", " u podne", " u 10 i 30"])}`;
        return { text, plugins: names.slice(0, 1 + Math.floor(rnd() * 4)) };
      },
      // Nezavisno od scena: ispravna poruka se slaže direktno, a grananje se prati redom sa spiska.
      valid({ text, plugins }, answer, scene) {
        const has = (n) => plugins.includes(n), hour = (t) => t.match(/^(.*) u (.*)$/), full = (t) => { const h = hour(t); return !h ? t : /^\d+$/.test(h[2]) ? `${h[1]} u ${Number(h[2])}:00` : null; };
        if (scene.id === "zadatak") {
          // Svaki redosled se odigra još jednom, uz pravilo za sat napisano drugačije.
          const work = { sat: full, skrati: (t) => t.slice(0, LIMIT), potpis: (t) => t + SIGN };
          const right = [["sat", "skrati", "potpis"], ["sat", "potpis", "skrati"], ["skrati", "sat", "potpis"], ["skrati", "potpis", "sat"], ["potpis", "sat", "skrati"], ["potpis", "skrati", "sat"]]
            .map((o) => o.reduce((t, n) => t && work[n](t), text)).filter((t) => t?.slice(-SIGN.length) === SIGN).length;
          return answer === `ispravnih redosleda: ${right} od 6`;
        }
        if (scene.id === "grananje") {
          let t = text;
          for (const n of plugins) { if (n === "sat") t = full(t); if (t == null) return answer === "nije poslato; pukao je: sat"; if (n === "skrati") t = t.slice(0, LIMIT); if (n === "potpis") t += SIGN; }
          return answer === `„${t}“`;
        }
        const broken = has("sat") && full(text) == null, body = has("sat") && !broken ? full(text) : text, out = [has("prevod") && "prevod", broken && "sat"].filter(Boolean);
        return answer === `„${has("skrati") ? body.slice(0, LIMIT) : body}${has("potpis") ? SIGN : ""}“; bez: ${out.join(", ") || "ništa"}`;
      },
    },
    scenes: [task, branches, kernel, steps],
    compare,
    deep: {
      title: "Microkernel and plugins, dublje",
      figures: { "Struktura": structure, "Rešenje": apart },
      article: [
        ["Problem", `
          <p>Program ima mali posao koji je svima isti, i mnogo sitnica koje svako hoće drugačije. Ako sitnice uđu u program, on raste sa brojem korisnika, svaka izmena dodiruje sve, i kvar u jednoj sitnici obori glavni posao.</p>`],
        ["Rešenje", `
          <p>Odredi šta mora da radi i kad ništa drugo ne radi. To je jezgro. Sve ostalo se priključuje kroz ugovor koji jezgro propisuje, a jezgro jednom reši ono što bi inače svaki dodatak morao: red, proveru verzije i oporavak.</p>
          <p>Koliko je zaštita jaka, bira se posebno. Slika poredi dodatak u istom programu i dodatak kao odvojen program.</p>`],
        ["Analogija", `
          <p>Kuhinjski aparat sa nastavcima. Kućište ima motor i jedan priključak. Nastavak određuje šta se radi, a motor ne zna da li melje ili muti. Nastavak starijeg modela ne može da se zakači, i to se vidi pre uključivanja. A kad se jedan slomi, ne baca se ceo aparat.</p>`],
        ["Struktura", `
          <ul><li><b>Jezgro</b>: <code>Kernel</code>. Glavni posao, redosled, zaštita, i spisak onih koji ne rade.</li>
          <li><b>Ugovor</b>: trait <code>Plugin</code>, faze i broj <code>CONTRACT</code>. Pripada jezgru.</li>
          <li><b>Dodaci</b>: <code>Clock</code>, <code>Cut</code>, <code>Sign</code>, i oni koje ne poznajemo.</li>
          <li><b>Mesto spajanja</b>: čita podešavanja i ugrađuje. U testu je to funkcija <code>load</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dodatke piše neko ko ne menja program: druga firma, korisnici, drugi tim sa svojim izdanjima.</li>
          <li>Različiti kupci dobijaju različit skup mogućnosti.</li>
          <li>Glavni posao ima smisla i bez ijednog dodatka.</li></ul>
          <p>Ne primenjuje se kad bez dodataka nema ničega. Tada „jezgro“ samo prosleđuje pozive, a pravi program je razbacan po delovima koji se moraju čitati zajedno.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši dva ili tri dodatka kao običan kod, bez ugovora. Tek iz njih se vidi šta im je zajedničko.</li>
          <li>Izdvoj trait sa <b>najmanje</b> metoda. Dodati se može i kasnije, sa podrazumevanim telom; oduzeti ne može.</li>
          <li>Dodatku daj samo ono što mu treba. Ovde je to tekst, a ne cela poruka sa brojem telefona.</li>
          <li>Odredi šta se radi kad pukne, kad kasni i kad je za drugi ugovor, i svaki od ta tri slučaja proveri lažnim dodatkom u testu.</li>
          <li>Prikaži korisniku koji dodaci ne rade i zašto. Bez toga je isključivanje isto što i prećutkivanje.</li>
          <li>Ugovor objavi kao poseban paket, da dodaci ne zavise od celog programa.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> jezgro se proverava sa dva lažna dodatka, i ti testovi se ne menjaju kad stigne deseti pravi.</li>
          <li><b>Za:</b> greška u dodatku za sat ima ime „sat“ u izveštaju, a ne samo mesto u zajedničkoj funkciji.</li>
          <li><b>Protiv:</b> ugovor se ne menja slobodno. Pogrešna odluka iz prvog izdanja ostaje, jer je na njoj tuđ kod.</li>
          <li><b>Protiv:</b> ponašanje programa zavisi od toga šta je ugrađeno, pa prijava kvara bez spiska dodataka ne znači mnogo.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a> ubacuje <i>jedan</i> zamenljiv način računanja. Ovde ih radi više, redom, i program radi i bez njih.</li>
          <li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a> takođe ima trait koji propisuje sredina. Adapter donosi nešto bez čega se ne može, baza ili banka, a dodatak nešto bez čega se može.</li>
          <li><a href="../pipes_filters/index.html"><b>Pipes and filters</b></a>: tekst isto prolazi kroz niz koraka, ali ceo niz sastavlja onaj ko piše program.</li>
          <li><a href="../composition_root/index.html"><b>Composition root</b></a> je mesto gde se dodaci prave i ugrađuju.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a> takođe slaže dodatke jedan na drugi, a redosled bira onaj ko ih omotava.</li>
          <li><a href="../../rust_patterns/dispatch/index.html"><b>Enum, dyn or generics</b></a> je isti izbor kao između drugog i trećeg rešenja: otvoren ili zatvoren skup.</li><li><a href="../deadline_propagation/index.html"><b>Deadline propagation</b></a>: rok za dodatak koji predugo radi.</li><li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta se desi kad dodatak pukne, a jezgro nastavi.</li></ul>`],
      ],
    },
  });
})();
