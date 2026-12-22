// Abstract Factory (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  // Iste svetline kao u src/*.rs: prozor, pa [tekst, podloga]; null je podloga prozora.
  const THEMES = {
    svetla: { in: "svetloj", fam: "Light", name: "LIGHT", window: 96, dugme: [100, 40], polje: [10, 100], "kućica": [10, null] },
    tamna: { in: "tamnoj", fam: "Dark", name: "DARK", window: 14, dugme: [5, 75], polje: [90, 25], "kućica": [90, null] },
  };
  const PARTS = { dugme: { type: "Button", fn: "button" }, "kućica": { type: "Checkbox", fn: "checkbox" }, polje: { type: "Field", fn: "field" } };
  const NAMES = Object.keys(PARTS);
  const other = (theme) => (theme === "svetla" ? "tamna" : "svetla");
  /** Deo iz porodice `from` na prozoru teme `theme`. */
  const look = (from, part, theme) => { const [text, back] = THEMES[from][part]; return { text, back: back ?? THEMES[theme].window }; };
  const gap = (l) => Math.abs(l.text - l.back);
  const pair = (l) => `${l.text} na ${l.back}`;
  /** U prvom rešenju kućica uvek dolazi iz svetle porodice. */
  const picked = (theme, part) => (part === "kućica" ? "svetla" : theme);
  const badCount = (theme, parts) => parts.filter((p) => gap(look(picked(theme, p), p, theme)) < 50).length;

  // ---------- 0. zadatak ----------
  const SX = 396, SW = 290, rowY = (i) => 104 + i * 84;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prozor u kome svi delovi moraju da budu iz iste teme", height: 350,
    lead: "Prozor ima dugme, kućicu za potvrdu i polje za unos. Program ima svetlu i tamnu temu. Delovi se crtaju odvojeno, a čitljivi su samo ako su svi iz iste teme.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je tema i spisak delova prozora. Svaki deo ima dve svetline, od 0 (crno) do 100 (belo): svetlinu teksta i svetlinu podloge. Ovde važi dogovor da se tekst čita ako je razlika bar 50.</p>
        <p>Izlaz je broj delova koji se <b>ne mogu pročitati</b>, i treba da bude 0. Račun je oduzimanje; pravo pitanje je ko bira temu, i koliko puta.</p>`],
      ["Zašto kućica nije kao ostali", `
        <p>Dugme i polje donose svoju podlogu, pa su čitljivi i u pogrešnom prozoru, samo izgledaju strano. Kućica je providna: njen tekst stoji pravo na prozoru. Svetla kućica ima taman tekst (10), a tamni prozor ima podlogu 14. Razlika je 4 i natpis nestaje.</p>
        <p>Zato se ovakva greška teško nađe. Većina mešavina samo ružno izgleda, a jedna se uopšte ne vidi.</p>`],
      ["Porodica, a ne tri odvojena dela", `
        <p>Tri dela i dve teme daju 2 · 2 · 2 = 8 prozora, a samo su dva ispravna: ceo svetao i ceo taman. Sa trećom temom bilo bi ih 27, a ispravna 3. Skup delova koji važe samo zajedno zove se <b>porodica</b>. Dobar kod ne proverava svih 27, nego dopušta samo ta 3.</p>`],
    ],
    frames({ theme, parts }) {
      const T = THEMES[theme], f = [], last = parts.includes("kućica") ? "kućica" : parts.at(-1), o = other(theme), l = look(o, last, theme);
      f.push({ n: 0, say: `Prozor je u ${T.in} temi: podloga mu je ${code(T.window)} na lestvici od 0 (crno) do 100 (belo). Za svaki deo merimo koliko je svetlina teksta (T) udaljena od podloge (P).` });
      parts.forEach((p, i) => { const k = look(theme, p, theme); f.push({ n: i + 1, say: `${code(p)}: tekst ${code(k.text)}, podloga ${code(k.back)}, razlika ${code(gap(k))}. ${p === "kućica" ? "Kućica je providna, pa je njena podloga sam prozor." : i ? "Čita se." : "Dovoljno je 50, pa se čita."}` }); });
      f.push({ n: parts.length, swap: last, say: `Sad ubacimo ${code(last)} iz druge teme. Tekst ${code(l.text)} stoji na podlozi ${code(l.back)}. ${gap(l) < 50 ? `Razlika je samo ${code(gap(l))}: deo je tu, radi na klik, a natpis se ne vidi.` : "Čita se, jer ima svoju podlogu, ali više ne liči na ostatak prozora."}` });
      f.push({ n: parts.length, count: 2, say: `Ako se svaki deo bira zasebno, tri dela i dve teme daju ${code(8)} različitih prozora. Ispravna su samo ${code(2)}.` });
      f.push({ n: parts.length, count: 3, answer: 0, say: `Treća tema podiže broj na ${code(27)}, a ispravnih je ${code(3)}. Tražimo kod u kome se bira <b>cela porodica</b>, pa mešavina ne može ni da se napiše.` });
      return f;
    },
    draw(f, { theme, parts }) {
      const m = [mark.text("wt", 24, 32, `prozor, ${theme} tema`, { cls: "label", size: 14 }), mark.cell("win", 24, 46, 300, 286, "", { state: "idle" })];
      parts.forEach((p, i) => {
        const alien = f.swap === p, l = look(alien ? other(theme) : theme, p, theme), y = rowY(i), bad = gap(l) < 50;
        m.push(...box(`p${i}`, { x: 54, y: y - 26, w: 240, h: 54 }, alien ? `${p} (${other(theme)})` : p, { lines: [`tekst ${l.text}, podloga ${l.back}`], state: alien ? "compare" : !f.count && !f.swap && i === f.n - 1 ? "active" : i < f.n ? "seen" : "idle" }));
        if (f.count) return;
        m.push(mark.cell(`line${i}`, SX, y - 1, SW, 2, "", {}));
        if (i >= f.n) return;
        const px = (v) => SX + v * SW / 100, a = Math.min(l.text, l.back), w = Math.max(6, gap(l) * SW / 100), state = bad ? "compare" : alien ? "compare" : "found";
        m.push(mark.cell(`seg${i}`, px(a), y - 4, w, 8, "", { state, over: true }),
          token(`T${i}`, px(l.text), y - 20, "T", {}), token(`P${i}`, px(l.back), y + 21, "P", {}),
          mark.text(`d${i}`, 744, y + 6, gap(l), { anchor: "end", size: 17, cls: "strong" }));
      });
      if (!f.count) m.push(mark.text("s0", SX, 32, "0 crno", { cls: "label", size: 13 }), mark.text("s1", SX + SW, 32, "100 belo", { cls: "label", size: 13, anchor: "end" }), mark.text("sd", 744, 32, "razlika", { cls: "label", size: 13, anchor: "end" }));
      if (f.count) {
        m.push(mark.text("ch", 380, 32, "mogući prozori, i koliko je ispravnih", { cls: "label", size: 14 }));
        // Svaki kvadratić je jedan mogući prozor; istaknuti su celi iz jedne teme.
        for (let t = 2; t <= f.count; t++) {
          const y = t === 2 ? 60 : 168, total = t ** 3;
          m.push(mark.text(`ct${t}`, 380, y + 18, `teme: ${t}`, { size: 14 }));
          for (let k = 0; k < total; k++) {
            const same = k % (t * t + t + 1) === 0;
            m.push(mark.cell(`c${t}_${k}`, 470 + (k % 9) * 30, y + Math.floor(k / 9) * 34, 24, 28, "", { state: same ? "found" : "idle" }));
          }
          m.push(mark.text(`cn${t}`, 380, y + 44, `${t} od ${total}`, { size: 14, cls: "strong" }));
        }
      }
      return m;
    },
  };

  // ---------- 1. svako bira sam ----------
  const L1 = { svetla: { x: 330, y: 56, w: 190, h: 278 }, tamna: { x: 546, y: 56, w: 190, h: 278 } };
  const row1 = (i) => ({ x: 24, y: 100 + i * 76, w: 236, h: 56 });
  const HL1 = { dugme: { svetla: "look(100, 40)", tamna: "look(5, 75)" }, polje: { svetla: "look(10, 100)", tamna: "look(90, 25)" } };
  const scattered = {
    id: "svako", tab: "1. Bez obrasca", name: "Svaki deo bira sam", file: "scattered", title: "Svaki deo sam bira svoju temu", height: 350,
    time: "O(w)", space: "O(1)",
    lead: "Svaka funkcija za crtanje ima svoj <code>if</code> na temu. Kućica je napisana pre tamne teme, i niko se nije setio da je dopuni.",
    pro: "Nema nijednog novog tipa; za jednu temu je sasvim dovoljno", con: "Izbor teme postoji na onoliko mesta koliko ima delova, i svako može da se zaboravi",
    article: [
      ["Kako se do ovoga dolazi", `
        <p>Program je počeo sa jednom temom i tekst je svuda bio 10. Kad je stigla tamna, dodat je <code>if</code> u prozor, dugme i polje. Kućica je ostala kakva je bila. Nije to nemar vredan podsmeha: spisak mesta koja treba izmeniti ne postoji nigde u kodu.</p>`],
      ["Zašto prevodilac ćuti", `
        <p><code>checkbox</code> uopšte ne prima <code>Theme</code>, pa nema šta da se proveri. Čak i <code>match</code> bez grane <code>_</code> pomaže samo onde gde je neko već napisao <code>match</code>. Funkcija koja temu ne pominje ostaje nevidljiva.</p>`],
      ["Zašto i testovi prolaze", `
        <p>U svetloj temi sve radi. I u tamnoj rade dugme i polje. Pogrešan je samo jedan spoj: svetla kućica na tamnom prozoru. Test koji proverava kućicu samu za sebe nema prozor, pa taj spoj ne vidi.</p>`],
      ["Složenost", `<p>Za w delova radi se w malih izbora. Brzina nije problem, nego to što se isto pitanje „koja je tema“ postavlja w puta, pa može da dobije i različite odgovore.</p>`],
    ],
    frames({ theme, parts }) {
      const T = THEMES[theme], f = [{ n: 0, hl: ["if theme == Theme::Dark { 14 } else { 96 }"], say: `Prozor bira prvi: ${theme} tema, podloga ${code(T.window)}. Dobri su samo delovi iz istaknute kolone.` }];
      parts.forEach((p, i) => {
        const from = picked(theme, p), l = look(from, p, theme), k = p === "kućica";
        f.push({ n: i + 1, ask: true, hl: [k ? "pub fn checkbox(window: u8) -> Look {" : `pub fn ${PARTS[p].fn}(theme: Theme) -> Look {`], say: k ? `Na redu je ${code(p)}. Funkcija ne prima temu, nego samo podlogu prozora. Izbora nema.` : `${code(p)} postavlja isto pitanje ispočetka: koja je tema?` });
        f.push({ n: i + 1, hl: [k ? "look(10, window)" : HL1[p][from]], say: `${code(p)} dobija ${code(pair(l))}, razlika ${code(gap(l))}. ${from === theme ? (k ? "Ovog puta je tema svetla, pa je to slučajno tačno." : "Kolona je prava.") : "To je deo iz <b>svetle</b> porodice u tamnom prozoru."}` });
      });
      const bad = badCount(theme, parts);
      f.push({ n: parts.length, end: true, answer: bad, hl: ["count += 1;"], say: bad
        ? `Nečitljivih delova: ${code(bad)}. Nijedna funkcija sama za sebe nije pokvarena, pogrešan je njihov <b>spoj</b>, a spoj niko ne bira.`
        : `Nečitljivih delova: ${code(0)}. ${theme === "svetla" ? "U svetloj temi se greška ne vidi; probaj „Tamna tema“." : "U ovom prozoru nema kućice, pa se propust ne vidi."}` });
      return f;
    },
    draw(f, { theme, parts }) {
      const m = [mark.text("a", 24, 32, "ko bira temu", { cls: "label", size: 14 })];
      for (const t of ["svetla", "tamna"]) {
        const c = L1[t];
        m.push(mark.text(`h${t}`, c.x + c.w / 2, 42, `${t} porodica`, { anchor: "middle", cls: "label", size: 14 }), mark.cell(`col${t}`, c.x, c.y, c.w, c.h, "", { state: t === theme ? "seen" : "idle", over: true }));
        if (t === theme) m.push(mark.text("w", c.x + c.w / 2, 82, `prozor: ${THEMES[t].window}`, { anchor: "middle", size: 14 }));
      }
      parts.forEach((p, i) => {
        const now = i === f.n - 1 && !f.end, done = i < f.n && !(now && f.ask), from = picked(theme, p), l = look(from, p, theme), r = row1(i), wrong = from !== theme;
        m.push(...box(`r${i}`, r, PARTS[p].fn, { lines: [p === "kućica" ? "bez izbora, tekst je 10" : "if theme == Dark"], state: now ? "active" : i < f.n ? "seen" : "idle" }));
        if (!done) return;
        const c = L1[from], b = { x: c.x + 15, y: r.y, w: 160, h: 56 };
        m.push(...box(`g${i}`, b, p, { lines: [pair(l)], state: wrong ? "compare" : now ? "active" : "found" }));
        // Strelica do desne kolone stoji samo dok se taj deo bira, da slika ostane čitka.
        if (now || f.end) m.push(mark.link(`l${i}`, r.x + r.w + 2, r.y + 28, b.x - 3, r.y + 28, { arrow: true, state: wrong ? "compare" : "active" }));
      });
      return m;
    },
  };

  // ---------- 2. fabrika porodice ----------
  const L2 = { svetla: { x: 40, y: 112, w: 320, h: 254 }, tamna: { x: 400, y: 112, w: 320, h: 254 } };
  const CL = { x: 270, y: 16, w: 220, h: 54 };
  const factory = {
    id: "fabrika", tab: "2. Abstract Factory", name: "Fabrika porodice", file: "abstract_factory", title: "Jedan objekat pravi sve delove jedne teme", height: 380,
    time: "O(w)", space: "O(w)",
    lead: "Tema se bira jednom, izborom fabrike. Posle toga klijent traži „dugme“ i „kućicu“, a ne „tamno dugme“ i „tamnu kućicu“. Reč „tamno“ u njegovom kodu ne postoji.",
    pro: "Delovi iz dve porodice ne mogu da se pomešaju; svaki deo sme da ima svoje ponašanje i stanje", con: "Četiri nova tipa po temi; nov deo menja trait i svaku postojeću fabriku",
    article: [
      ["Ideja", `
        <p><code>GuiFactory</code> ima po jednu metodu za svaki deo prozora. <code>LightFactory</code> u svim metodama vraća svetle delove, a <code>DarkFactory</code> tamne. Klijent dobije jednu fabriku i od nje traži sve.</p>
        <p>Bitno je šta se time izgubilo: klijent više nema gde da napiše temu. Greška iz prvog rešenja traži da jedan deo zna za temu, a drugi ne. Ovde za nju ne zna nijedan.</p>`],
      ["Zašto je spoj uvek ispravan", `
        <p>Svi delovi potiču iz metoda istog objekta <code>gui</code>, a svaka fabrika u svojim metodama pominje samo svoju porodicu. Dakle, dovoljno je pregledati <b>jednu fabriku</b>, jedan ekran koda, da bi se znalo da su svi prozori u toj temi dobri. Broj prozora više nije važan.</p>
        <p>Trait pomaže i pri pisanju: fabrika bez metode <code>checkbox</code> se ne prevodi. Zaboravljena kućica postaje greška prevodioca, a ne prijava korisnika.</p>`],
      ["Zamke", `
        <ul><li><b>Obrazac ne čita misli.</b> Ako neko u <code>DarkFactory::checkbox</code> napiše <code>LightCheckbox</code>, prevodilac to prima, jer su oba <code>Checkbox</code>. Dobitak je što je to mesto jedno i što se lako pregleda.</li>
        <li><b>Nov deo je skup.</b> Klizač traži metodu u <code>GuiFactory</code>, pa izmenu svih fabrika, i onih iz tuđih paketa. Vidi figuru u tabu „Dublje“.</li>
        <li><b>Dve fabrike u istom programu.</b> Ako se <code>factory_for</code> zove na više mesta, izbor je opet rasut. Zove se jednom, a fabrika se prosleđuje.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Metode vraćaju <code>Box&lt;dyn Button&gt;</code>, jer klijent ne zna konkretan tip, a ni njegovu veličinu. Kad je porodica poznata pri prevođenju, bolji su pridruženi tipovi: <code>trait GuiFactory { type Button: Button; … }</code>. Tada nema kutija, a porodica postaje deo tipa. Cena je da se tema više ne može izabrati dok program radi, osim ako se ceo program napiše kao generička funkcija i pozove iz <code>match</code>-a.</p>
        <p>Tipovi <code>LightButton</code> i ostali nisu <code>pub</code>. Spolja se do njih dolazi samo kroz fabriku.</p>`],
      ["Složenost", `<p>Za w delova: w poziva fabrike i w kutija. Delovi ovde nemaju polja, pa <code>Box</code> za njih ne zauzima ništa na heap-u, ali već sa jednim poljem svaki bi bio jedna alokacija.</p>`],
    ],
    frames({ theme, parts }) {
      const T = THEMES[theme], f = [];
      f.push({ n: 0, hl: ["pub trait GuiFactory {"], say: "Postoje dve fabrike. Svaka ume da napravi sva tri dela, ali samo iz svoje porodice. Klijent za sada nema nijednu." });
      f.push({ n: 0, pick: true, hl: [`"${theme}" => Some(Box::new(${T.fam}Factory)),`], say: `Tema ${code(theme)} postaje objekat ${code(`${T.fam}Factory`)}. To je jedini izbor teme u celom programu.` });
      parts.forEach((p, i) => {
        const l = look(theme, p, theme), { type, fn } = PARTS[p];
        f.push({ n: i + 1, pick: true, make: true, hl: [p === "kućica" ? `gui.${fn}().paint(window)` : `gui.${fn}().paint()`, `Box::new(${T.fam}${type})`], say: i ? `Sledeće je ${code(p)}. Klijent opet pita istu fabriku, pa je i ${code(T.fam + type)} iz iste kolone.` : `Klijent traži ${code(`${fn}()`)} i ne kaže „${theme}“. Fabrika pravi ${code(T.fam + type)}, a klijent vidi samo ${code(`dyn ${type}`)}.` });
        f.push({ n: i + 1, pick: true, hl: [p === "kućica" ? `look(${l.text}, window)` : `look(${l.text}, ${l.back})`], say: `Deo se crta sam: ${code(pair(l))}, razlika ${code(gap(l))}.${p === "kućica" ? " Providnoj kućici klijent daje podlogu, a tekst je izabran baš za takvu." : ""}` });
      });
      f.push({ n: parts.length, pick: true, end: true, answer: 0, hl: ["pub fn unreadable(gui: &dyn GuiFactory, parts: &[&str]) -> usize {"], say: `Nečitljivih delova: ${code(0)}. ${badCount(theme, parts) ? "Prvo rešenje je za isti prozor izgubilo kućicu. " : ""}Ceo prozor je iz jedne kolone, jer klijent drugu i ne može da dohvati.` });
      return f;
    },
    draw(f, { theme, parts }) {
      const m = [], now = parts[f.n - 1], t = now && !f.end ? look(theme, now, theme) : null;
      m.push(...box("kl", CL, "unreadable", { lines: [f.end ? "svi delovi iz jedne ruke" : now ? `gui.${PARTS[now].fn}()` : f.pick ? "ima gui: &dyn GuiFactory" : "još nema fabriku"], state: f.end ? "found" : f.n ? "active" : "idle" }));
      for (const th of ["svetla", "tamna"]) {
        const c = L2[th], mine = th === theme, off = f.pick && !mine, fam = THEMES[th].fam;
        m.push(mark.cell(`col${th}`, c.x, c.y, c.w, c.h, "", { state: off ? "dim" : f.pick ? "seen" : "idle" }),
          ...box(`f${th}`, { x: c.x + 20, y: c.y + 12, w: c.w - 40, h: 48 }, `${fam}Factory`, { lines: [`prozor: ${THEMES[th].window}`], state: off ? "dim" : f.pick && (f.make || !f.n) ? "active" : "idle" }));
        NAMES.forEach((p, i) => {
          const at = parts.indexOf(p), made = mine && at >= 0 && at < f.n, cur = made && now === p && !f.end;
          m.push(...box(`${th}${i}`, { x: c.x + 50, y: c.y + 78 + i * 56, w: c.w - 100, h: 46 }, fam + PARTS[p].type, { lines: [cur && f.make ? "novi objekat" : pair(look(th, p, th))], state: off ? "dim" : cur ? (f.make ? "active" : "found") : made ? (f.end ? "found" : "seen") : "ghost" }));
        });
        if (f.pick ? mine : false) m.push(...wire("use", CL, c, { state: "active" }));
      }
      if (t && !f.make) m.push(mark.text("res", 510, 48, `razlika ${gap(t)}, čita se`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. tema kao podatak ----------
  const COLS = ["window", "text", "field", "button", "on_button"];
  const VAL = { svetla: [96, 10, 100, 40, 100], tamna: [14, 90, 25, 75, 5] };
  const READS = { dugme: ["on_button", "button"], "kućica": ["text", "window"], polje: ["text", "field"] };
  const colX = (k) => 156 + k * 116, fnBox = (i) => ({ x: 60 + i * 222, y: 278, w: 196, h: 54 });
  const palette = {
    id: "podaci", tab: "3. Tema kao podatak", name: "Tema kao podatak", file: "palette", title: "Tema je struktura sa pet brojeva", height: 350,
    time: "O(w)", space: "O(1)", best: true,
    lead: "Delovi u obe teme rade isto, razlikuju se samo brojevi. Onda porodici nisu potrebni tipovi: dovoljna je jedna struktura, a svaki deo se piše jednom.",
    pro: "Nova tema je jedna konstanta; zaboravljeno polje je greška pri prevođenju; tema može da stigne i iz fajla", con: "Sve teme dele isto ponašanje delova; čim jedna traži drugačiji deo, brojevi više nisu dovoljni",
    article: [
      ["Ideja", `
        <p>Pogledaj <code>LightCheckbox</code> i <code>DarkCheckbox</code> iz prethodnog rešenja: razlikuju se za jedan broj. Kad se porodice razlikuju samo po vrednostima, te vrednosti se skupe u <code>Palette</code>, a funkcija <code>checkbox</code> ostane jedna.</p>`],
      ["Zašto ni ovde nema mešanja", `
        <p>Isti razlog kao kod fabrike: postoji jedan izvor, <code>p</code>, i svi delovi čitaju iz njega. Struktura čuva porodicu na okupu isto kao što je čuvala fabrika. Razlika je u tome što je jedan red tabele podatak, a ne skup tipova.</p>
        <p>Zaboravljanje hvata prevodilac: <code>Palette</code> bez polja <code>on_button</code> je greška E0063 (nedostaje polje).</p>`],
      ["Zamka: putevi oko palete", `
        <p>Funkcija i dalje sme da napiše <code>look(10, p.window)</code>, sa brojem umesto polja. To je ista greška kao u prvom rešenju. Odbrana je dogovor: u kodu delova nema brojeva, svi su u konstantama. Takvo pravilo se lako i proveri, jer se traži broj u fajlu u kome ga ne sme biti.</p>`],
      ["Gde prestaje da važi", `
        <p>Pretpostavimo da na jednom sistemu kućica treba da bude prekidač koji klizi i pamti dokle je stigao. To nije šesti broj u tabeli, nego drugi tip sa svojim stanjem. Ako takvih razlika ima više, prelazi se na fabriku. Ako je jedna, dovoljan je i <code>enum</code> u paleti.</p>`],
      ["Složenost", `<p>Nema alokacija: palete su konstante, a prosleđuje se referenca <code>&amp;'static Palette</code>.</p>`],
    ],
    frames({ theme, parts }) {
      const T = THEMES[theme], f = [];
      f.push({ n: 0, hl: ["pub struct Palette {"], say: "Cela porodica staje u jedan red tabele. Kolone su uloge boja, a ne delovi prozora." });
      f.push({ n: 0, pick: true, hl: [`"${theme}" => Some(&${T.name}),`], say: `Za temu ${code(theme)} uzima se referenca na red ${code(T.name)}. Od sada postoji samo ${code("p")}.` });
      parts.forEach((p, i) => { const l = look(theme, p, theme), [a, b] = READS[p]; f.push({ n: i + 1, pick: true, hl: [`look(p.${a}, p.${b})`], say: `${code(`${PARTS[p].fn}(p)`)} čita ${code(a)} i ${code(b)}: ${code(pair(l))}, razlika ${code(gap(l))}.${i ? "" : " Funkcija je jedna za sve teme i nema nijedan <code>if</code>."}` }); });
      f.push({ n: parts.length, pick: true, end: true, answer: 0, hl: ["pub fn unreadable(p: &Palette, parts: &[&str]) -> usize {"], say: `Nečitljivih delova: ${code(0)}, isto kao sa fabrikom. Šest malih tipova je zamenilo pet brojeva po temi.` });
      f.push({ n: parts.length, pick: true, limit: true, answer: 0, hl: ["pub fn checkbox(p: &Palette) -> Look {"], say: "Granica: kućica koja se klizanjem prebacuje ima svoje stanje i svoj način crtanja. To nije broj i nema kolonu u tabeli. Tada je potrebna fabrika." });
      return f;
    },
    draw(f, { theme, parts }) {
      const m = [], now = !f.end && !f.limit ? parts[f.n - 1] : null;
      COLS.forEach((c, k) => m.push(mark.text(`h${c}`, colX(k) + 52, 32, c, { anchor: "middle", cls: "label", size: 14 })));
      ["svetla", "tamna"].forEach((t, r) => {
        const y = 44 + r * 46, state = f.pick ? (t === theme ? "active" : "dim") : "idle";
        m.push(mark.cell(`n${t}`, 24, y, 110, 36, THEMES[t].name, { size: 14, state }));
        VAL[t].forEach((v, k) => m.push(mark.cell(`${t}${k}`, colX(k), y, 104, 36, v, { size: 15, state })));
      });
      if (f.pick) {
        m.push(mark.cell("np", 24, 170, 110, 42, "p", { size: 15, state: "seen" }));
        COLS.forEach((c, k) => m.push(mark.cell(`p${k}`, colX(k), 170, 104, 42, VAL[theme][k], { size: 16, state: now && READS[now].includes(c) ? "active" : "seen" })));
      }
      if (f.limit) m.push(...box("sw", { x: 60, y: 266, w: 250, h: 66 }, "SlideCheckbox", { lines: ["stanje: dokle je stigao"], state: "compare" }), mark.text("no", 334, 304, "nema kolonu u Palette", { size: 15, cls: "strong" }));
      else parts.forEach((p, i) => {
        const b = fnBox(i), l = look(theme, p, theme);
        m.push(...box(`fn${i}`, b, `${PARTS[p].fn}(p)`, { lines: [i < f.n ? `${pair(l)}, razlika ${gap(l)}` : "isti kod za sve teme"], state: p === now ? "active" : i < f.n ? "found" : "idle" }));
        if (p === now) READS[p].forEach((c, j) => m.push(mark.link(`r${j}`, colX(COLS.indexOf(c)) + 52, 214, b.x + b.w / 2 + (j ? 30 : -30) * (COLS.indexOf(READS[p][0]) < COLS.indexOf(READS[p][1]) ? 1 : -1), b.y - 3, { arrow: true, state: "active" })));
      });
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: tema kao podatak",
    verdict: () => `<p>Prvo rešenje otpada jer u tamnoj temi izgubi kućicu. Fabrika i paleta su obe tačne, i to iz istog razloga: porodica se bira jednom i ostaje na okupu. Ovde se porodice razlikuju samo po brojevima, pa je paleta isto jemstvo sa mnogo manje koda.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad delovi iste vrste rade različito ili pamte različito stanje. Paleta tada dobija zastavice i svaka funkcija opet ima <code>if</code>.</li>
      <li><b>Znak da ti treba fabrika:</b> porodice su skupovi <i>tipova</i> sa različitim kodom, na primer veza, upit i transakcija za dve baze, ili ih dodaju tuđi paketi.</li>
      <li><b>Brzina nije merena.</b> Reč je o nekoliko delova po prozoru.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svaki deo bira sam</th><th>fabrika</th><th>paleta</th></tr></thead><tbody>
        <tr><td>treća tema</td><td>varijanta u <code>Theme</code> i svaka funkcija koja bira, i ona koja je zaboravljena</td><td>4 nova tipa i jedan red u <code>factory_for</code>; staro se ne dira</td><td>jedna konstanta i jedan red u <code>palette_for</code></td></tr>
        <tr><td>nov deo, klizač</td><td>jedna funkcija, sa još jednim izborom teme</td><td>nov trait, metoda u <code>GuiFactory</code>, u obe fabrike, i dva nova tipa</td><td>jedna funkcija, i polje ako treba nova boja</td></tr>
        <tr><td>tema iz fajla</td><td>ne može bez prepravke</td><td>jedna fabrika koja u sebi drži paletu</td><td>može, polja su obični brojevi</td></tr>
        <tr><td>kućica koja klizi, samo u jednoj temi</td><td>još jedan <code>if</code></td><td>nov tip, menja se jedna fabrika</td><td>ne staje u tabelu</td></tr>
        <tr><td>tema iz drugog paketa</td><td>ne može</td><td>može, implementira <code>GuiFactory</code></td><td>može, dok su joj dovoljni isti brojevi</td></tr></tbody></table>`],
      ["Kako to izgleda u poznatom paketu", `
        <p>U paketu <code>sqlx</code> trait <code>Database</code> vezuje porodicu preko pridruženih tipova: <code>type Connection</code>, <code>type Row</code>, <code>type Arguments</code> i drugi. Ko napiše kod za <code>Postgres</code>, dobije i njegovu vezu i njegove redove, i prevodilac ne da da se umešaju oni iz <code>Sqlite</code>. To je ideja porodice bez samih metoda za pravljenje, pa je rođak ovog obrasca, a ne njegov udžbenički oblik.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Fabrika sa pridruženim tipovima.</b> Isto rešenje kao drugo, samo se porodica bira pri prevođenju. U <code>lib.rs</code> postoji test koji je pokazuje.</li>
        <li><b>Jedna metoda <code>make(kind)</code></b> umesto tri. Kraća je, ali svi delovi moraju da imaju isti interfejs, a ovde kućica traži podlogu prozora koju dugme ne traži.</li>
        <li><b>Globalna promenljiva sa temom.</b> Delovi bi je čitali svaki za sebe; izbor bi bio jedan, ali bi test jednog prozora zavisio od prethodnog. O tome je strana <a href="../singleton/index.html">Singleton</a>.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 20, w: 150, h: 56 }, fac: { x: 250, y: 20, w: 200, h: 56 }, prod: { x: 540, y: 20, w: 200, h: 56 }, lf: { x: 190, y: 164, w: 150, h: 54 }, df: { x: 360, y: 164, w: 150, h: 54 }, lb: { x: 530, y: 164, w: 104, h: 54 }, db: { x: 646, y: 164, w: 104, h: 54 } };
  const structure = {
    label: "Uloge u obrascu Abstract Factory i veze među njima", height: 290,
    frames: () => [
      { on: ["client", "fac"], say: "<b>Klijent</b> drži jednu <b>AbstractFactory</b>, ovde <code>GuiFactory</code>. Ne zna koja je." },
      { on: ["lf", "df", "fac"], say: "<b>ConcreteFactory</b> postoji za svaku porodicu. Isprekidana strelica znači „implementira“." },
      { on: ["lb", "db", "prod"], say: "Za svaki deo postoji <b>AbstractProduct</b> (<code>trait Button</code>), a ispod njega po jedan <b>ConcreteProduct</b> iz svake porodice. Isto važi za polje i kućicu." },
      { on: ["lf", "lb"], make: "l", say: "<code>LightFactory</code> pravi samo svetle delove…" },
      { on: ["df", "db"], make: "d", say: "…a <code>DarkFactory</code> samo tamne. Strelica od jedne porodice ka delu druge ne postoji, i to je ceo smisao obrasca." },
    ],
    draw(f) {
      const on = (k) => (f.on.includes(k) ? "active" : "idle"), up = (k, t) => mark.link(`u${k}`, S[k].x + S[k].w / 2, S[k].y - 2, t === "fac" ? (k === "lf" ? 310 : 400) : (k === "lb" ? 595 : 690), 79, { arrow: true, state: f.on.includes(k) && f.on.includes(t) ? "active" : "ghost" });
      const m = [
        ...box("client", S.client, "unreadable", { lines: ["klijent"], state: on("client") }), ...box("fac", S.fac, "trait GuiFactory", { lines: ["button(), field()…"], state: on("fac") }),
        ...box("prod", S.prod, "trait Button", { lines: ["paint()"], state: on("prod") }),
        ...box("lf", S.lf, "LightFactory", { state: on("lf") }), ...box("df", S.df, "DarkFactory", { state: on("df") }),
        ...box("lb", S.lb, "LightButton", { size: 13, state: on("lb") }), ...box("db", S.db, "DarkButton", { size: 13, state: on("db") }),
        ...wire("c", S.client, S.fac, { state: f.on.includes("client") ? "active" : "idle" }), up("lf", "fac"), up("df", "fac"), up("lb", "prod"), up("db", "prod"),
      ];
      if (f.make) {
        const a = S[`${f.make}f`], b = S[`${f.make}b`], x1 = a.x + a.w / 2, x2 = b.x + b.w / 2;
        m.push(mark.link("m1", x1, 220, x1, 254, { state: "active" }), mark.link("m2", x1, 254, x2, 254, { state: "active" }), mark.link("m3", x2, 254, x2, 221, { arrow: true, state: "active" }), mark.text("mt", (x1 + x2) / 2, 274, "pravi", { anchor: "middle", size: 13 }));
      }
      return m;
    },
  };
  const FAM = ["LightFactory", "DarkFactory", "ContrastFactory"], KIND = ["Button", "Field", "Checkbox", "Slider"];
  const growth = {
    label: "Cena nove porodice i cena novog dela", height: 320,
    frames: () => [
      { cols: 2, rows: 3, say: "Kolone su fabrike, redovi su delovi. U svakom polju je jedan tip koji je neko napisao: ovde ih je 6." },
      { cols: 3, rows: 3, fresh: "col", say: "Nova porodica je nova kolona: jedna fabrika i tri dela. Nijedan stari fajl se ne otvara. Za ovo je obrazac napravljen." },
      { cols: 3, rows: 4, fresh: "row", say: "Nov deo je nov red. Trait dobija metodu, pa <b>svaka</b> postojeća fabrika mora da se izmeni, i ona u tuđem paketu." },
      { cols: 3, rows: 4, end: true, say: "Zato se pre obrasca pita šta će češće stizati. Ako su to porodice, fabrika je dobra. Ako su to delovi, smeta više nego što pomaže." },
    ],
    draw(f) {
      const m = [mark.text("t", 24, 74, "trait GuiFactory", { size: 13, cls: "strong" })];
      if (f.fresh === "row") m.push(mark.text("tc", 24, 94, "+ slider()", { size: 13 }));
      for (let r = 0; r < f.rows; r++) m.push(mark.text(`r${r}`, 24, 136 + r * 42, KIND[r], { size: 14 }));
      for (let c = 0; c < f.cols; c++) {
        const x = 190 + c * 184, isNew = f.fresh === "col" && c === 2, hit = f.fresh === "row";
        m.push(...box(`f${c}`, { x, y: 46, w: 168, h: 46 }, FAM[c], { lines: hit ? ["mora da se menja"] : isNew ? ["nov fajl"] : [], state: hit ? "compare" : isNew ? "found" : "idle" }));
        for (let r = 0; r < f.rows; r++) m.push(mark.cell(`c${c}_${r}`, x, 114 + r * 42, 168, 34, FAM[c].replace("Factory", "") + KIND[r], { size: 13, state: isNew || (hit && r === 3) ? "found" : "seen" }));
      }
      m.push(mark.text("sum", 24, 306, f.end ? "nova porodica: ništa staro se ne menja" : f.fresh === "row" ? "izmenjeno: trait i 3 fabrike" : f.fresh ? "izmenjeno starih tipova: 0" : "napisanih delova: 6", { size: 14, cls: "strong" }));
      if (f.end) m.push(mark.text("sum2", 736, 306, "nov deo: trait i 3 fabrike", { size: 14, cls: "strong", anchor: "end" }));
      return m;
    },
  };

  LC.start({
    title: "Abstract Factory", group: "Creational", home: "patterns/index.html", strict: true,
    summary: "Jedan objekat pravi celu porodicu delova, pa delovi iz dve porodice ne mogu da se pomešaju.",
    input: {
      fields: [{ id: "theme", label: "tema", size: 8 }, { id: "parts", label: "delovi", size: 24 }],
      presets: [
        { label: "Tamna tema", values: { theme: "tamna", parts: "dugme, kućica, polje" } },
        { label: "Svetla tema", values: { theme: "svetla", parts: "dugme, kućica, polje" } },
        { label: "Tamna bez kućice", values: { theme: "tamna", parts: "polje, dugme" } },
        { label: "Samo kućica", values: { theme: "tamna", parts: "kućica" } },
      ],
      parse({ theme, parts }) {
        const t = theme.trim().toLowerCase(), list = parts.toLowerCase().split(/[\s,]+/).filter(Boolean).map((p) => (p === "kucica" ? "kućica" : p));
        if (!THEMES[t]) throw new Error("Tema je „svetla“ ili „tamna“.");
        const bad = list.find((p) => !PARTS[p]);
        if (bad) throw new Error(`„${bad}“ nije deo prozora: ${NAMES.join(", ")}.`);
        if (!list.length) throw new Error("Prozor mora da ima bar jedan deo.");
        if (new Set(list).size < list.length) throw new Error("Svaki deo navedi jednom.");
        return { theme: t, parts: list };
      },
      random(rnd) {
        const pool = [...NAMES], parts = [];
        for (let n = 1 + Math.floor(rnd() * 3); n > 0; n--) parts.push(...pool.splice(Math.floor(rnd() * pool.length), 1));
        return { theme: rnd() < 0.5 ? "svetla" : "tamna", parts };
      },
      // Prvo rešenje namerno gubi kućicu u tamnoj temi; ostala moraju da daju nulu.
      valid: ({ theme, parts }, answer, scene) => answer === (scene.id === "svako" && theme === "tamna" && parts.includes("kućica") ? 1 : 0),
    },
    scenes: [task, scattered, factory, palette],
    compare,
    deep: {
      title: "Abstract Factory, dublje",
      figures: { "Struktura": structure, "Rešenje": growth },
      article: [
        ["Problem", `
          <p>Neki objekti imaju smisla samo zajedno: delovi prozora iste teme, veza i upit za istu bazu, šifrovanje i potpis istog standarda. Svaki pojedinačno je ispravan, a pogrešan je spoj dva iz različitih skupova.</p>
          <p>Ako se svaki pravi tamo gde zatreba, svako to mesto mora da zna koji je skup na snazi. Jedno koje ne zna dovoljno je da pokvari celinu, a greška se vidi negde drugde, tek kad se delovi sretnu.</p>`],
        ["Rešenje", `
          <p>Pravljenje svih srodnih objekata dobije jedan interfejs, i po jednu implementaciju za svaki skup. Program na početku izabere implementaciju, a dalje traži „dugme“, bez prideva.</p>
          <p>Pravilo „svi iz iste porodice“ time prestaje da bude dogovor koji se pamti, i postaje posledica toga što postoji samo jedan izvor. Cena se vidi na figuri: lako se dodaje porodica, a teško nova vrsta dela.</p>`],
        ["Analogija", `
          <p>Pribor za jelo iz jedne fioke. Ko postavlja sto otvori fioku sa svečanim priborom i iz nje vadi viljuške, noževe i kašike, ne gledajući oznaku na svakom komadu. Greška može da se napravi samo pri slaganju fioke, a to se proveri jednom. Ako se, međutim, uvedu viljuške za kolače, moraju da se dopune sve fioke u kući.</p>`],
        ["Struktura", `
          <ul><li><b>AbstractFactory</b>: <code>trait GuiFactory</code>, po metoda za svaku vrstu dela.</li>
          <li><b>ConcreteFactory</b>: <code>LightFactory</code> i <code>DarkFactory</code>. Obično nemaju polja.</li>
          <li><b>AbstractProduct</b>: <code>Button</code>, <code>Field</code>, <code>Checkbox</code>. Namerno nisu jedan trait, jer <code>Checkbox::paint</code> prima podlogu prozora.</li>
          <li><b>ConcreteProduct</b>: <code>DarkButton</code> i ostali, privatni za svoj modul.</li>
          <li><b>Klijent</b>: <code>unreadable</code>, pominje samo trait-ove.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Postoje bar dve porodice i bar dve vrste delova, i mešavina je greška.</li>
          <li>Delovi iste vrste imaju različit kod, a ne samo različite vrednosti.</li>
          <li>Porodicu bira podešavanje, sistem ili test, a ne onaj ko koristi delove.</li></ul>
          <p>Ne primenjuje se kad je porodica jedna („možda će jednom biti druga“ nije razlog), niti kad se porodice razlikuju samo po brojevima i tekstovima. Za to služi struktura sa podacima, treće rešenje na ovoj stranici.</p>`],
        ["Kako se implementira", `
          <ol><li>Nacrtaj tabelu: porodice u kolonama, vrste delova u redovima. Ako u poljima ispadnu samo brojevi, stani i napravi strukturu.</li>
          <li>Za svaki red napiši trait sa onim što klijent zaista zove.</li>
          <li>Napiši trait fabrike, sa po jednom metodom za svaki red.</li>
          <li>Za svaku kolonu napravi fabriku. Konkretne delove ostavi privatnim, da niko ne može da ih napravi mimo nje.</li>
          <li>Izbor fabrike stavi na početak programa, na jedno mesto, i prosleđuj <code>&amp;dyn GuiFactory</code>.</li>
          <li>Test piši za <b>celu porodicu</b>, kao <code>unreadable</code> nad svim delovima. Test jednog dela ne vidi pogrešan spoj.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> klijent ne pominje temu, pa nema šta da zaboravi.</li>
          <li><b>Za:</b> fabrika kojoj nedostaje kućica ne prolazi prevođenje.</li>
          <li><b>Za:</b> u testu može da se podmetne cela lažna porodica odjednom.</li>
          <li><b>Protiv:</b> dve teme i tri dela su već 6 tipova, 2 fabrike i 4 trait-a, i to za kod koji vraća po dva broja.</li>
          <li><b>Protiv:</b> nova vrsta dela lomi sve fabrike, pa je interfejs teško menjati kad ga koriste drugi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../factory_method/index.html"><b>Factory Method</b></a> ostavlja otvoren jedan korak u poslu koji je već napisan. Metode apstraktne fabrike često izgledaju isto, ali ih je više i vezuje ih pravilo „sve iz iste porodice“.</li>
          <li><a href="../builder/index.html"><b>Builder</b></a> sastavlja jedan složen objekat u više koraka. Fabrika odmah vraća gotov objekat, ali ume više vrsta.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> može da zameni konkretne fabrike: čuva po jedan primerak svakog dela i vraća kopije.</li>
          <li><a href="../bridge/index.html"><b>Bridge</b></a> razdvaja dve strane koje se slobodno kombinuju. Ovde je obrnuto: kombinacije se zabranjuju.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/abstract-factory" target="_blank" rel="noopener">Abstract Factory</a>.</p>`],
      ],
    },
  });
})();
