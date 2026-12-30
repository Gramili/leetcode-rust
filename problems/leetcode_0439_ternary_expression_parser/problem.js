// Ternary Expression Parser: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const conditions = (n) => `${n} ${plural(n, "uslov", "uslova", "uslova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_Q = 7, MAX = 4 * MAX_Q + 1;

  // ---------- račun ----------
  /** Stablo izraza: { from, to } su mesta u zapisu, `to` iza poslednjeg znaka; uslov ima i yes, no, colon, holds. */
  function parse(s, at = 0) {
    if (!/[0-9TF]/.test(s[at] ?? "")) throw new Error(`mesto ${at}: očekuje se cifra, T ili F.`);
    if (s[at + 1] !== "?") return { from: at, to: at + 1, value: s[at] };
    if (!"TF".includes(s[at])) throw new Error(`mesto ${at}: ispred znaka pitanja mora da bude T ili F.`);
    const yes = parse(s, at + 2);
    if (s[yes.to] !== ":") throw new Error(`mesto ${yes.to}: nedostaje dvotačka.`);
    const no = parse(s, yes.to + 1), holds = s[at] === "T";
    return { from: at, to: no.to, yes, no, colon: yes.to, holds, value: (holds ? yes : no).value };
  }
  const flat = (e) => (e.yes ? [e, ...flat(e.yes), ...flat(e.no)] : [e]);
  const cut = (s, e) => s.slice(e.from, e.to);
  const final = (v) => `Odgovor je <b>${v}</b>.`;

  // ---------- crtanje ----------
  const CW = 25, X = (s, i) => (W - s.length * CW) / 2 + i * CW, MID = (s, i) => X(s, i) + (CW - 2) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const head = (t) => label("head", W / 2, 22, t, { anchor: "middle" });
  const foot = (y, t, o = {}) => mark.text("foot", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const span = (from, to, state) => Object.fromEntries(range(Math.max(0, to - from)).map((i) => [from + i, state]));
  const strip = (s, look = {}, y = 40) => [...s].map((c, i) => mark.cell("c" + i, X(s, i), y, CW - 2, 34, c, { size: 16, state: look[i] ?? "idle" }));
  const cursor = (s, at, y = 80) => (at == null ? [] : [mark.pointer("at", MID(s, at), y, "at")]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kojoj grani pripada koja dvotačka", height: 250,
    lead: "Zapis <code>T?a:b</code> vredi a, a <code>F?a:b</code> vredi b. Na mestu a ili b može da stoji nov takav zapis, i to bez ijedne zagrade. Treba naći vrednost celog izraza.",
    frames({ s }) {
      const f = [], root = parse(s), all = flat(root), ifs = all.filter((e) => e.yes);
      f.push({ look: Object.fromEntries(ifs.map((e) => [e.from, "active"])), head: `${chars(s.length)}, ${conditions(ifs.length)}`, say: `Plavi su uslovi: slova ${code("T")} (tačno) i ${code("F")} (netačno) ispred znaka pitanja. Znak ${code("?")} otvara prvu granu, a ${code(":")} razdvaja prvu od druge. Ostali znakovi su vrednosti${/[TF](?!\?)/.test(s) ? `, a među njima mogu da budu i ${code("T")} i ${code("F")}` : ""}.` });
      let h = 0;
      const rows = [];
      for (let i = 2; i < s.length; i++) { h += s[i] === "?" ? 1 : s[i] === ":" ? -1 : 0; rows.push([i, h]); if (h < 0) break; }
      const firstColon = s.indexOf(":");
      if (firstColon !== root.colon) f.push({ look: { 0: "active", 1: "active", [firstColon]: "compare" }, head: "najbliža dvotačka nije uvek prava", say: `<b>Zamka:</b> prva dvotačka, na mestu ${firstColon}, ne pripada prvom znaku pitanja. Pre nje je otvoren još neki uslov, i ona pripada njemu.` });
      f.push({ rows, look: { 0: "active", 1: "active", ...span(root.yes.from, root.yes.to, "seen"), [root.colon]: "found" }, head: "znakovi pitanja manje dvotačke, brojano iza prvog ?", say: `Kako se nađe prava? Od mesta 2 se za ${code("?")} dodaje jedan, a za ${code(":")} oduzima. Unutar cele grane zbir nikad ne padne ispod nule. Prva dvotačka na kojoj padne, na mestu ${root.colon}, završava prvu granu.` });
      f.push({ look: { 0: "active", ...span(root.yes.from, root.yes.to, "seen"), ...span(root.no.from, root.no.to, "found") }, names: [[root.yes, "prva grana"], [root.no, "druga grana"]], head: "podela na dve grane je jedina moguća", say: `Prva grana je ${code(cut(s, root.yes))}, a druga je sve ostalo, ${code(cut(s, root.no))}. Kraj prve je određen računom, pa zapis ne može da se pročita na dva načina.` });
      f.push({ group: true, say: `Zato se uslovi zaredom grupišu <b>zdesna</b>: ${code("T?F:T?1:2")} je ${code("T?F:(T?1:2)")}, i vredi F. Kad bi se grupisalo sleva, uslov bi bio ${code("(T?F:T)")}, i vrednost 2. Ali uslov u ovom zapisu je uvek <b>jedno slovo</b>, a nikad ceo izraz, pa taj način čitanja ne postoji.` });
      let e = root;
      while (e.yes) {
        const next = e.holds ? e.yes : e.no;
        f.push({ look: { ...span(0, s.length, "dim"), [e.from]: "active", ...span(next.from, next.to, "found") }, head: `uslov na mestu ${e.from}`, value: next.yes ? null : next.value, say: `${e.holds ? `${code("T")}: važi prva grana` : `${code("F")}: važi druga grana`}, ${code(cut(s, next))}. ${next.yes ? "I ona je uslov, pa se isto radi sa njom." : "To je vrednost, i tu se staje."}` });
        e = next;
      }
      f.push({ look: { [e.from]: "found" }, value: e.value, done: true, answer: e.value, head: "vrednost celog izraza", say: `${final(e.value)} Uslovi u granama koje ne važe nisu uticali ni na šta.` });
      return f;
    },
    draw(f, { s }) {
      if (f.group) {
        const row = (key, y, t, name, v, state) => [label(key + "l", 60, y + 24, name), ...[...t].map((c, i) => mark.cell(key + i, 230 + i * 30, y, 28, 36, c, { size: 17, state: /[()]/.test(c) ? "compare" : "idle" })), mark.text(key + "v", 620, y + 25, `= ${v}`, { size: 20, cls: "strong", state })];
        return [head("T?F:T?1:2"), ...row("r", 60, "T?F:(T?1:2)", "zdesna", "F"), ...row("l", 130, "(T?F:T)?1:2", "sleva", "2"), foot(214, "uslov je uvek samo jedno slovo, pa važi prvi red", { size: 15 })];
      }
      const out = [head(f.head), ...strip(s, f.look)];
      for (const [i, h] of f.rows ?? []) out.push(mark.cell("h" + i, X(s, i), 88, CW - 2, 28, String(h).replace("-", "−"), { size: 13, state: h < 0 ? "found" : "seen" }));
      if (f.rows) out.push(foot(160, "na −1 se grana završava", { size: 15 }));
      for (const [k, [e, t]] of (f.names ?? []).entries()) {
        const x1 = X(s, e.from), x2 = X(s, e.to) - 2;
        out.push(mark.link("n" + k, x1, 84, x2, 84), label("nt" + k, k ? Math.min(W - 90, (x1 + x2) / 2 + 20) : Math.max(60, (x1 + x2) / 2 - 20), 110 + k * 22, t, { anchor: "middle" }));
      }
      if (f.value != null) out.push(foot(140, `vrednost: ${f.value}`));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Mnogi jezici imaju kratak zapis za „ako je tačno, onda ovo, inače ono“. Ovde je taj zapis sveden na jedan znak po delu, a grane smeju da budu iste takve.</p>
        <pre>T?2:3        ->  2
F?1:T?4:5    ->  4    prvi uslov ne važi, pa drugi: T?4:5
T?T?F:5:3    ->  F    unutrašnji uslov vredi F, i to je odgovor</pre>`],
      ["Gramatika", `
        <p>Ceo zapis opisuje jedno pravilo: izraz je <b>vrednost</b>, ili <b>T odnosno F, pa ?, pa izraz, pa :, pa izraz</b>. Ispred znaka pitanja pravilo dozvoljava samo jedno slovo. To je razlog što zagrade nisu potrebne.</p>`],
      ["Dokaz da postoji samo jedno čitanje", `
        <p>Neka je <b>višak</b> broj znakova pitanja manje broj dvotačaka u delu koji je do sada pročitan.</p>
        <ol><li><b>U celom izrazu je višak na kraju nula, a usput nikad ispod nule.</b> Za jednu vrednost je to očigledno. Za ${code("U?A:B")} je posle znaka pitanja višak 1. Dok se čita A, nije manji od 1, jer A sam ne ide ispod nule. Posle A je opet 1, dvotačka ga vrati na nulu, a B ne ide ispod nje.</li>
        <li><b>Zato je kraj prve grane jednoznačan.</b> Kad se broji od početka grane A, višak u njoj nije negativan, a na njenom kraju je nula. Dvotačka odmah iza nje je prva koja ga spusti na −1.</li>
        <li><b>Druga grana ide do kraja izraza u kom je.</b> Za spoljni uslov to je kraj zapisa.</li></ol>
        <p>Svaki znak pitanja tako ima tačno jednu svoju dvotačku, kao što otvorena zagrada ima svoju zatvorenu. Grupisanje zdesna nije dodatni dogovor, nego posledica.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Zapis je ispravan i ima od 5 do 10.000 znakova, dakle najviše 2.499 uslova.</li>
        <li>Svaki broj je jedna cifra. Zato se vrednosti i razdvajači smenjuju: na parnim mestima su cifre, T i F, a na neparnim ${code("?")} i ${code(":")}.</li>
        <li>Rezultat je uvek jedan znak: cifra, ${code("T")} ili ${code("F")}.</li></ul>`],
      ["Zamke", `
        <ul><li><b>${code("T")} i ${code("F")} imaju dve uloge.</b> Ispred znaka pitanja su uslov, a inače vrednost. Po samom slovu se to ne vidi, nego po znaku iza njega.</li>
        <li><b>Prva dvotačka</b> pripada prvom znaku pitanja samo ako u prvoj grani nema novih uslova.</li></ul>`],
      ["Srodni zadaci", `
        <p>Ugnježdene delove čitaju i ${problem("0224", "basic_calculator", "Basic Calculator")}, ${problem("0385", "mini_parser", "Mini Parser")} i ${problem("0394", "decode_string", "Decode String")}. Tamo granice delova pokazuju zagrade, a ovde ih treba izračunati.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const RY = (i) => 122 + i * 34, RH = RY(MAX_Q) + 42;
  const recursion = {
    id: "rekurzija", tab: "1. Po gramatici", name: "Rekurzija po gramatici", file: "recursion", technique: ["Recursive descent parsing", "Recursion"], title: "Jedno pravilo, jedna funkcija", height: RH,
    time: "O(n)", space: "O(n)",
    lead: "Funkcija pročita jedan ceo izraz i vrati njegovu vrednost. Za uslov pozove samu sebe dvaput: za prvu i za drugu granu. Svaki red ispod zapisa je poziv koji još traje.",
    pro: "Kod je prepisana gramatika, i lako se proširi na veće brojeve ili nove operacije", con: "Računa i grane koje ne važe, a dubina stack-a zavisi od ulaza",
    why: [["Prednost", "Granice grana se ne traže: poziv se završi baš tamo gde se njegov izraz završava."], ["Mana", "Svaki uslov u uslovu je još jedan poziv na stack-u."]],
    frames({ s }) {
      const f = [], calls = [], told = {};
      let deepest = 0;
      const snap = (o) => f.push({ calls: calls.map((c) => ({ ...c })), ...o });
      snap({ at: 0, head: "nijedan poziv još nije počeo", hl: ["char::from(value(expression.as_bytes(), &mut 0)).to_string()"], say: `Prvi poziv čita od mesta 0. Mesto ${code("at")} je zajedničko za sve pozive: svaki nastavlja tamo gde je prethodni stao.` });
      const walk = (e, role) => {
        if (!e.yes) {
          const top = calls.at(-1), slot = role === "prva" ? "yes" : "no";
          if (top) top[slot] = e.value;
          snap({ at: Math.min(e.to, s.length - 1), done_to: e.to, on: [e.from, e.to], head: "vrednost bez uslova", hl: ["return first;"], say: `Na mestu ${e.from} je ${code(e.value)}, a iza ${e.to < s.length ? "je dvotačka, a ne znak pitanja" : "nema više ničega"}. ${told.leaf ? `Vraća se ${e.value}` : `To je ceo izraz, i poziv odmah vraća ${e.value}`}${top ? ` kao ${role === "prva" ? "prvu" : "drugu"} granu uslova sa mesta ${top.from}` : ""}.` });
          told.leaf = true;
          return;
        }
        calls.push({ from: e.from, first: s[e.from], yes: null, no: null });
        deepest = Math.max(deepest, calls.length);
        snap({ at: e.from + 2, done_to: e.from + 2, on: [e.from, e.from + 2], head: `otvorenih uslova: ${calls.length}`, hl: ["let yes = value(bytes, at);"], say: told.open ? `Mesto ${e.from}: ${code(`${s[e.from]}?`)}, nov uslov. Otvorenih je ${calls.length}, a ovaj prvi čeka vrednosti.` : `${code(s[e.from])} pa znak pitanja: ovo je uslov. Poziv ga pamti i traži vrednost prve grane, novim pozivom od mesta ${e.from + 2}.` });
        told.open = true;
        walk(e.yes, "prva");
        walk(e.no, "druga");
        calls.at(-1).done = true;
        const c = calls.at(-1), unused = e.holds ? c.no : c.yes;
        snap({ at: e.to < s.length ? e.to : undefined, done_to: e.to, head: `uslov sa mesta ${e.from} je gotov`, result: e.value, hl: ["if first == b'T' { yes } else { no }"], say: `Obe grane uslova sa mesta ${e.from} su poznate: ${c.yes} i ${c.no}. Uslov je ${code(c.first)}, pa se vraća <b>${e.value}</b>. ${told.lost ? "" : `Vrednost ${unused} se baca, iako je i ona morala da se pročita.`}` });
        told.lost = true;
        calls.pop();
        const top = calls.at(-1);
        if (top) top[role === "prva" ? "yes" : "no"] = e.value;
      };
      const root = parse(s);
      walk(root, "prva");
      snap({ done_to: s.length, head: "svi pozivi su se vratili", done: true, value: root.value, answer: root.value, hl: ["pub fn parse_ternary"], say: `${final(root.value)} Pročitano je svih ${chars(s.length)}, a najviše otvorenih uslova odjednom je bilo ${deepest}.` });
      return f;
    },
    draw(f, { s }) {
      const out = [head(f.head), ...strip(s, { ...span(0, f.done_to ?? 0, "seen"), ...(f.on ? span(...f.on, "active") : {}) }), ...cursor(s, f.at)];
      f.calls.forEach((c, i) => {
        const now = i === f.calls.length - 1, half = (key, x, name, v, won) => [label(key + i, x, RY(i) + 20, name), mark.cell(key + "v" + i, x + 92, RY(i), 34, 28, v ?? "", { size: 15, state: v == null ? "ghost" : won ? "found" : "seen" })];
        out.push(label("r" + i, 60, RY(i) + 20, `uslov sa mesta ${c.from}`, { cls: now ? "strong" : "label", size: 13 }), mark.cell("rf" + i, 236, RY(i), 34, 28, c.first, { size: 15, state: now ? "active" : "idle" }), ...half("ry", 320, "prva grana", c.yes, c.done && c.first === "T"), ...half("rn", 500, "druga grana", c.no, c.done && c.first === "F"));
      });
      if (f.done) out.push(foot(150, `vrednost: ${f.value}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")} u najmanjem obliku: jedno pravilo, jedna funkcija. Kad pravilo na mestu grane kaže „izraz“, funkcija pozove samu sebe.</p>`],
      ["Dogovor koji sve drži", `
        <p>Poziv kreće od prvog znaka svog izraza, a po povratku ${code("at")} stoji odmah <b>iza</b> poslednjeg. Zato onaj ko je pozvao zna da je na tom mestu dvotačka, i preskoči je bez provere. Niko ne traži kraj grane: on se dobije sam, čitanjem.</p>`],
      ["Zašto je tačno", `
        <p>Po dubini izraza. Za jednu vrednost je očigledno. Za ${code("U?A:B")} poziv pretpostavlja da će unutrašnji pozivi pročitati tačno A i tačno B. Oni su manji izrazi, pa za njih tvrdnja već važi. Izbor između dve dobijene vrednosti je definicija uslova.</p>`],
      ["Zašto se i nevažeća grana čita", `
        <p>Kad je uslov ${code("T")}, druga grana ne utiče na vrednost. Ipak mora da se pročita, jer se inače ne zna gde se ovaj izraz završava, a to je potrebno spoljnom pozivu. Poslednje rešenje polazi od toga da je potreban samo <b>kraj</b> grane, a ne i njena vrednost.</p>`],
      ["Duboko ugnježdeno: koliko stack-a troši", `
        <p>Otvoren je po jedan poziv za svaki uslov čija grana još nije gotova. Kod zapisa ${code("T?T?T?…")} to su svi uslovi. Isto važi i za lanac u drugoj grani, ${code("F?1:F?2:…")}, jer i ona čeka povratak.</p>
        <p>Za najduži dozvoljen zapis je to 2.499 uslova. Izmereno je da stack od 8 MB podnosi oko 175.000 uslova jedan u drugom u optimizovanom izdanju, a oko 87.000 u razvojnom. Za ovaj zadatak je to više nego dovoljno. Kad tekst stiže od nekog drugog i nema granicu, dubinu treba ograničiti, ili uzeti rešenje bez rekurzije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki znak se pročita jednom. <b>Memorija, O(n)</b> u najgorem slučaju: po jedan poziv za svaki otvoren uslov, a njih je do n / 4.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("bytes.get(*at) != Some(&b'?')")} jednim uslovom pokriva i dvotačku i kraj zapisa. ${concept("get", "get")} iza kraja vrati ${code("None")} umesto da prekine program.</li>
        <li>${code("at: &mut usize")} je zajedničko mesto. Da se prosleđuje kopija, spoljni poziv ne bi znao dokle je unutrašnji stigao.</li>
        <li>${concept("char-from", "char::from")} od bajta pravi znak, a ${code("to_string")} od njega tekst.</li></ul>`],
    ],
  };

  // ---------- 2. zdesna nalevo ----------
  const right = {
    id: "stek", tab: "2. Zdesna, sa stekom", name: "Zdesna nalevo, sa stekom", file: "right_to_left", technique: [], title: "Kad stigne znak pitanja, obe grane su već gotove", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Zapis se čita od kraja. Vrednosti idu na stek. Kad se naiđe na znak pitanja, dve sa vrha su njegove grane: uzmu se obe, a vrati se ona koju uslov bira.",
    pro: "Bez rekurzije i bez traženja granica; svaki znak se obradi odmah", con: "Čita ceo zapis uvek, i kad prvi uslov odbaci skoro sve",
    why: [["Prednost", "Dubinu ograničava samo memorija, a ne stack programa."], ["Mana", "Izračuna vrednost svakog uslova, i onih koji ne važe."]],
    frames({ s }) {
      const f = [], ready = [], told = {};
      let most = 0;
      const snap = (o) => f.push({ ready: [...ready], ...o });
      snap({ from: s.length, head: "čita se od poslednjeg znaka", hl: ["let mut ready: Vec<u8> = Vec::new();"], say: "Stek je prazan. Čita se zdesna, jer su tada obe grane uslova poznate pre samog uslova." });
      for (let i = s.length - 1; i >= 0; i--) {
        const c = s[i];
        if (c === ":") {
          snap({ from: i, at: i, head: "dvotačka samo razdvaja", hl: ["b':' => {}"], say: told.colon ? "Dvotačka, ništa se ne menja." : `Dvotačka ne radi ništa: vrednosti desno i levo od nje su na steku svaka za sebe. ` });
          told.colon = true;
        } else if (c === "?") {
          const yes = ready.pop(), no = ready.pop(), cond = s[i - 1], v = cond === "T" ? yes : no;
          ready.push(v);
          snap({ from: i - 1, at: i - 1, picked: [yes, no], cond, head: `${cond} ? ${yes} : ${no}`, hl: ["let condition = bytes.next().unwrap();", "ready.push(if condition == b'T' { yes } else { no });"], say: `Znak pitanja, a levo od njega uslov ${code(cond)}. Sa vrha se skidaju ${yes} i ${no}. ${told.order ? "" : `Prva skinuta je <b>prva</b> grana: bliža je znaku pitanja, pa je zdesna stigla poslednja. `}${cond === "T" ? "Važi prva" : "Važi druga"}, i na stek se vraća ${v}.` });
          told.order = true;
          i--;
        } else {
          ready.push(c);
          snap({ from: i, at: i, pushed: true, head: "vrednost ide na stek", hl: ["value => ready.push(value),"], say: `${code(c)} je vrednost, pa ide na stek. ${told.value ? `Na njemu ih je ${ready.length}.` : "Da je iza nje znak pitanja, on bi stigao pre nje i odmah je uzeo kao uslov. Zato ovde nema zabune."}` });
          told.value = true;
        }
        most = Math.max(most, ready.length);
      }
      snap({ from: 0, done: true, head: "zapis je pročitan", answer: ready[0], hl: ["char::from(ready[0]).to_string()"], say: `Na steku je ostala tačno jedna vrednost. ${final(ready[0])} Najviše ih je odjednom bilo ${most}.` });
      return f;
    },
    draw(f, { s }) {
      const out = [head(f.head), ...strip(s, { ...span(f.from, s.length, "seen"), ...(f.at == null ? {} : { [f.at]: "active", ...(f.picked ? { [f.at + 1]: "active" } : {}) }) }), ...cursor(s, f.at)];
      out.push(label("st", 24, 162, "ready, vrh je desno"));
      const n = f.ready.length;
      f.ready.forEach((v, i) => out.push(mark.cell("k" + i, 200 + i * 44, 142, 40, 34, v, { size: 17, state: f.done ? "found" : i === n - 1 ? (f.picked ? "found" : f.pushed ? "active" : "idle") : "seen" })));
      if (!n) out.push(label("e", 200, 162, "prazan"));
      if (f.picked) out.push(label("pk", 24, 222, `skinuto: prva grana ${f.picked[0]}, druga ${f.picked[1]}, uslov ${f.cond}`, { size: 15 }));
      if (f.done) out.push(foot(222, `vrednost: ${f.ready[0]}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Sleva se kod uslova ne zna ništa o granama. Zdesna je obrnuto: do znaka pitanja se stiže tek kad je sve iza njega pročitano. Obe grane su tada već svedene na po jednu vrednost, i čekaju na ${concept("stek", "steku")}. Isti redosled ima ${concept("obrnuta-poljska-notacija", "obrnuta poljska notacija")}: prvo vrednosti, pa operacija.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad se neki ceo izraz pročita zdesna, stek ima tačno jednu vrednost više nego pre toga, i to vrednost tog izraza. Za jedan znak važi. Za ${code("U?A:B")} se prvo pročita B, i doda svoju vrednost, pa A svoju. Znak pitanja skine baš te dve i vrati jednu. Na kraju je ceo zapis pročitan, i ostala je jedna vrednost.</p>`],
      ["Kako se razlikuje uslov od vrednosti", `
        <p>${code("T")} ispred znaka pitanja se nikad ne obradi kao vrednost: zdesna se prvo vidi znak pitanja, a on odmah pročita i slovo levo od sebe. Kad bi se čitalo sleva, za svako ${code("T")} bi moralo da se gleda i sledeće mesto.</p>`],
      ["Zamka: redosled skidanja", `
        <p>Prvo skinuta vrednost je prva grana, iako je na stek stavljena <b>posle</b> druge. Kod čitanja sleva je redosled obrnut. Pogrešan redosled daje tačan rezultat kad su grane jednake, pa ga slab test ne otkrije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz. <b>Memorija, O(n)</b>: najviše vrednosti čeka kod zapisa ${code("T?T?T?1:2:3:4")}, gde se sve vrednosti pročitaju pre prvog uslova. Kod lanca ${code("F?1:F?2:3")} na steku nikad nisu više od dve.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(byte) = bytes.next()")} umesto ${code("for")}: grana za znak pitanja i sama uzima sledeći bajt, a ${code("for")} bi iterator držao samo za sebe. Vidi ${concept("while-let", "while let")}.</li>
        <li>${concept("rev", "rev")} radi nad ${code("bytes()")}, jer su bajtovi dostupni sa oba kraja.</li></ul>`],
    ],
  };

  // ---------- 3. preskakanje ----------
  const skip = {
    id: "preskakanje", tab: "3. Preskakanje grane", name: "Preskakanje nepotrebne grane", file: "skip_branch", best: true, technique: [], title: "Idi samo tamo gde uslov vodi", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Čita se sleva. Uslov T vodi pravo u prvu granu. Uslov F preskače prvu granu: broje se znakovi pitanja i dvotačke dok se ne nađe njen kraj. Ništa se ne pamti osim mesta i tog jednog broja.",
    pro: "Bez steka i rekurzije, i staje čim stigne do vrednosti", con: "Računa samo jednu vrednost; za izraz sa pravim operacijama treba više od brojača",
    why: [["Zašto je izabrano", "Isto O(n), a jedino bez memorije koja raste sa ulazom. Na svim merenim zapisima dužim od pet znakova je i najbrže."], ["Ključ", "Za granu koja ne važi dovoljno je znati gde se završava."]],
    frames({ s }) {
      const f = [], told = {};
      let at = 0, looked = 0;
      const gone = {}, snap = (o) => f.push({ gone: { ...gone }, looked, ...o });
      snap({ at, head: "počinje se od prvog znaka", hl: ["let mut at = 0;"], say: `Stoji se na mestu 0. Mesto ${code("at")} je uvek na vrednosti ili na uslovu, nikad na razdvajaču. Šta je od ta dva, kaže znak desno od njega.` });
      while (s[at + 1] === "?") {
        const holds = s[at] === "T", was = at;
        looked += 2; gone[at] = gone[at + 1] = "seen"; at += 2;
        if (holds) {
          snap({ at, on: [was, was + 2], head: "T: ulazi se u prvu granu", hl: ["let holds = bytes[at] == b'T';"], say: `Na mestu ${was} je ${code("T?")}, uslov važi. Prva grana počinje odmah iza, na mestu ${at}. ${told.t ? "" : "Druga grana se ne mora ni potražiti: ako se vrednost nađe u prvoj, do druge se nikad neće stići."}` });
          told.t = true;
          continue;
        }
        let open = 1;
        snap({ at, open, on: [was, was + 2], head: "F: prva grana se preskače", hl: ["let mut open = 1;"], say: `Na mestu ${was} je ${code("F?")}, uslov ne važi, pa prvu granu treba preskočiti. ${told.f ? "Brojač opet kreće od 1." : `${code("open")} broji dvotačke koje još treba proći. Za sada jednu, onu koja završava ovu granu.`}` });
        told.f = true;
        while (open > 0) {
          const sep = s[at + 1];
          gone[at] = gone[at + 1] = "ghost"; looked += 1;
          open += sep === "?" ? 1 : -1; at += 2;
          snap({ at, open, on: [at - 1, at], head: open ? "traži se kraj prve grane" : "prva grana je preskočena", hl: ["open += if bytes[at + 1] == b'?' { 1 } else { -1 };"], say: sep === "?" ? `Mesto ${at - 1}: znak pitanja. ${told.deep ? "" : "U grani koja se preskače počinje nov uslov, i on ima svoju dvotačku, pa treba proći jednu više. Da li taj uslov važi, nije važno. "}Još ${open}.` : open ? `Mesto ${at - 1}: dvotačka, ali pripada unutrašnjem uslovu. Još ${open}.` : `Mesto ${at - 1}: dvotačka, i brojač pada na nulu. Druga grana počinje na mestu ${at}.` });
          if (sep === "?") told.deep = true;
        }
      }
      const left = s.length - at - 1;
      looked += at + 1 < s.length ? 1 : 0;
      snap({ at, done: true, value: s[at], head: "iza vrednosti nema znaka pitanja", answer: s[at], hl: ["char::from(bytes[at]).to_string()"], say: `Iza ${code(s[at])} ${left ? "je dvotačka, a ne znak pitanja" : "nema više ničega"}, pa je to vrednost. ${final(s[at])} ${left ? `Iza nje je još ${chars(left)}, a od toga je pogledan samo prvi.` : "Ovde je put vodio do samog kraja zapisa."}` });
      return f;
    },
    draw(f, { s }) {
      const out = [head(f.head), ...strip(s, { ...f.gone, ...(f.on ? span(...f.on, "compare") : {}), [f.at]: f.done ? "found" : "active" }), ...cursor(s, f.at)];
      out.push(label("lk", 24, 222, `pogledano znakova: ${f.looked} od ${s.length}`));
      if (f.open != null) out.push(label("ol", 270, 172, "open"), mark.cell("open", 330, 148, 50, 38, f.open, { size: 19, state: f.open ? "active" : "found" }));
      if (f.done) out.push(foot(172, `vrednost: ${f.value}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Od dve grane svakog uslova važi jedna. Druga ne utiče ni na šta, pa njenu vrednost ne treba ni računati. Kad je suvišna druga, posle prve se jednostavno stane. Kad je suvišna prva, mora se naći gde se završava, a za to je dovoljno brojanje.</p>
        <p>To je isto pravilo koje programski jezici imaju za ${code("a ? b : c")}: izračuna se samo grana koja važi.</p>`],
      ["Kako se nađe kraj grane", `
        <p>Svaki znak pitanja unutar grane donosi još jednu dvotačku koja pripada njemu, a ne nama. Zato ${code("open")} kreće od 1, raste na ${code("?")} i opada na ${code(":")}. Kad padne na nulu, pročitana je naša dvotačka. To je brojanje iz dokaza na prvoj stranici, samo pomereno za jedan.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: vrednost celog zapisa je vrednost izraza koji počinje na mestu ${code("at")}. Na početku je to ceo zapis. Uslov ${code("T")} vredi koliko i njegova prva grana, a ${code("F")} koliko i druga, pa prelazak na početak te grane tvrdnju ne kvari. Petlja staje na izrazu od jednog znaka, a njegova vrednost je on sam.</p>`],
      ["Zašto može skok od dva mesta", `
        <p>Svaka vrednost ima tačno jedan znak, pa su razdvajači uvek na neparnim mestima. Dok se grana preskače, zato se gleda samo svako drugo mesto. Kad bi brojevi imali više cifara, moralo bi da se gleda svako. I tada bi postupak radio, samo bi dugačko preskakanje bilo sporije; izmeren je i taj oblik.</p>`],
      ["Koliko se najviše pročita", `
        <p>Mesto ${code("at")} ide samo napred, pa je <b>vreme O(n)</b> i kad se preskače mnogo grana. Najviše posla je kad svaki uslov vodi u drugu granu, ili kad je skoro ceo zapis jedna grana koja se preskače. Najmanje je kad se put rano završi: ${code("T?1:…")} se reši posle četiri znaka, ma koliko dugačak bio ostatak.</p>
        <p><b>Memorija, O(1)</b>: mesto i jedan brojač.</p>`],
      ["Zašto ovde ne treba stek", `
        <p>Stek pamti <b>gde se treba vratiti</b>. Ovde povratka nema: kad se jednom uđe u granu, spoljni uslov više ničemu ne služi, jer je njegova vrednost ono što se nađe unutra. Kod sabiranja to ne važi. U ${code("1+(2+3)")} posle zagrade treba dodati i odloženu jedinicu, pa zadatak ${problem("0224", "basic_calculator", "Basic Calculator")} mora da je pamti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("bytes.get(at + 1) == Some(&b'?')")} radi i na poslednjem znaku, gde desnog suseda nema.</li>
        <li>${code("bytes[at + 1]")} u unutrašnjoj petlji ne može preko kraja, jer je zapis ispravan. Kod neispravnog, na primer ${code("F?1")}, prekinuo bi program. Za tuđ unos i tu treba ${concept("get", "get")} i prijava greške.</li>
        <li>${code("if")} je u Rustu izraz, pa može da stoji desno od ${code("+=")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 439, title: "Ternary Expression Parser", difficulty: "Srednje", url: "https://leetcode.com/problems/ternary-expression-parser/",
    meta: {
      date: "2026-12-30",
      card: "izraz-iz-teksta",
      summary: "Vrednost ugnježdenih uslova oblika T?a:b, zapisanih bez zagrada.",
      topics: ["Recursion", "Stack", "Strings"],
      techniques: ["Recursion", "Recursive descent parsing"],
      structures: ["Stack", "String", "Vec"],
      rust: ["as_bytes", "char::from", "get", "match", "push and pop", "rev", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "izraz", size: 32 }],
      presets: [
        { label: "Uslov u prvoj i u drugoj grani", values: { s: "F?T?1:2:T?F?3:4:5" } },
        { label: "LeetCode 1", values: { s: "T?2:3" } },
        { label: "LeetCode 2: lanac", values: { s: "F?1:T?4:5" } },
        { label: "LeetCode 3: vrednost je F", values: { s: "T?T?F:5:3" } },
        { label: "Zamka: grupisanje", values: { s: "T?F:T?1:2" } },
        { label: "Sve u prvoj grani", values: { s: "F?T?T?F?T?1:2:3:4:5:6" } },
        { label: "Rano se staje", values: { s: "T?7:F?T?1:2:F?3:T?4:5" } },
      ],
      parse(q) {
        const s = q.s.replace(/\s/g, "");
        if (s.length < 5 || s.length > MAX) throw new Error(`izraz: za prikaz treba od 5 do ${MAX} znakova.`);
        const bad = s.search(/[^0-9TF?:]/);
        if (bad >= 0) throw new Error(`izraz: znak „${s[bad]}“ ne može da se pojavi; dozvoljeni su cifre, T, F, ? i :`);
        const e = parse(s);
        if (e.to !== s.length) throw new Error(`mesto ${e.to}: izraz je tu završen, a ima još znakova.`);
        return { s };
      },
      random(rnd) {
        const pick = (t) => t[Math.floor(rnd() * t.length)];
        const make = (q) => { if (!q) return pick("0123456789TF"); const a = Math.floor(rnd() * q); return `${pick("TF")}?${make(a)}:${make(q - 1 - a)}`; };
        return { s: make(1 + Math.floor(rnd() * MAX_Q)) };
      },
      /** Nezavisno od scena: poslednji znak pitanja uvek ima dve gotove vrednosti, pa se taj deo zameni jednom. */
      valid({ s }, ans) {
        for (let q; (q = s.lastIndexOf("?")) >= 0;) s = s.slice(0, q - 1) + s[s[q - 1] === "T" ? q + 1 : q + 3] + s.slice(q + 4);
        return ans === s;
      },
    },
    scenes: [task, recursion, right, skip],
    compare: {
      nLabel: "najveća dužina zapisa",
      layouts: [["mixed", "nasumičan oblik"], ["first", "sve u prvoj grani"], ["second", "sve u drugoj grani"], ["last", "u drugoj, svi uslovi F"], ["skipped", "skoro sve se preskače"]],
      race: [101, 1001, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u krugu dobija drugačiji zapis. Uslovi su nasumični, osim gde piše drugačije. U vreme ulazi i oslobađanje ulaznog teksta i pravljenje teksta od jednog znaka koji se vraća.",
      verdictTitle: "Izabrano: preskakanje nepotrebne grane",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { mixed: "nasumičan oblik", first: "sve u prvoj grani", second: "sve u drugoj grani", last: "svi uslovi F", skipped: "skoro sve se preskače" }, names = { recursion: "rekurzija", right_to_left: "zdesna sa stekom" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.skip_branch * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.skip_branch)}`)));
        const N = 10000, m = at("mixed", N), s = at("second", N), w = at("last", N), k = at("skipped", N), five = Object.keys(kinds).map((l) => at(l, 5));
        const least = Math.min(...five.flatMap((r) => [r.recursion, r.right_to_left, r.skip_branch])), most = Math.max(...five.flatMap((r) => [r.recursion, r.right_to_left, r.skip_branch]));
        return `<p>O(n) vremena i O(1) memorije. Za zapis od 10.000 znakova nasumičnog oblika treba mu ${t(m.skip_branch)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> na istom zapisu ${t(m.recursion)}, ${x(m.recursion, m.skip_branch)} puta duže. Čita i grane koje ne važe, i za svaki uslov otvara poziv.</li>
        <li><b>Zašto ne stek zdesna:</b> ${t(m.right_to_left)}, ${x(m.right_to_left, m.skip_branch)} puta duže. I ono računa sve uslove.</li>
        <li><b>Kad se put rano završi:</b> u lancu u drugoj grani već prvi uslov ${code("T")} daje odgovor. Za 10.000 znakova je to ${t(s.skip_branch)} prema ${t(s.recursion)} i ${t(s.right_to_left)}.</li>
        <li><b>Kad ništa ne može da se uštedi:</b> svi uslovi su F, i odgovor je na samom kraju. I tada je za 10.000 znakova ${t(w.skip_branch)} prema ${t(w.right_to_left)} za stek i ${t(w.recursion)} za rekurziju.</li>
        <li><b>Koliko donosi skok od dva mesta:</b> kad se preskače skoro ceo zapis, ${t(k.skip_branch)} umesto ${t(k.every_char)}, koliko traje gledanje svakog znaka.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom obliku i dužini."} Za zapis od pet znakova su sva tri između ${t(least)} i ${t(most)}, a dobar deo toga je rad sa memorijom za ulazni i izlazni tekst.</li></ul>`;
      },
      article: [
        ["Ko šta čita i šta pamti", `
          <table><thead><tr><th>rešenje</th><th>smer</th><th>pročitano</th><th>izračunato uslova</th><th>pamti</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>sleva</td><td>sve</td><td>svi</td><td>otvorene uslove, na stack-u</td></tr>
          <tr><td>stek</td><td>zdesna</td><td>sve</td><td>svi</td><td>gotove vrednosti</td></tr>
          <tr><td>preskakanje</td><td>sleva</td><td>do vrednosti koja važi</td><td>samo oni na putu</td><td>jedan broj</td></tr></tbody></table>`],
        ["Kad je rekurzija ipak bolji izbor", `
          <p>Preskakanje radi zato što uslov samo <b>bira</b>. Čim grane mogu da sadrže sabiranje, poređenje ili pozive funkcija, vrednosti moraju da se spajaju, i neko mora da pamti šta čeka. Tada je rekurzija prirodan početak, jer se nova operacija dodaje kao nova funkcija.</p>
          <p>Za formulu koju upisuje korisnik važi i drugo: zapis može da bude neispravan, pa mora da se pročita ceo, i da se prijavi mesto greške. Preskakanje greške u drugoj grani uopšte ne bi primetilo. Kad ista formula važi za mnogo redova podataka, najbolje je jednom je pročitati u spisak koraka, sa skokom preko grane koja ne važi.</p>`],
        ["Grupisanje u pravim jezicima", `
          <p>U jezicima C, Java i JavaScript se ${code("a ? b : c ? d : e")} grupiše zdesna, kao ovde. PHP ga je do verzije 8 grupisao sleva, i lanac uslova je davao neočekivane rezultate; od verzije 8 je takav zapis bez zagrada greška. Tamo uslov može da bude ceo izraz, pa je grupisanje stvarno stvar dogovora. Rust ovaj zapis nema: ${code("if")} je već izraz.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zamena poslednjeg uslova njegovom vrednošću.</b> Iza poslednjeg znaka pitanja su uvek dve gotove vrednosti, pa se tih pet znakova zameni jednim, dok uslova ima. Kad se svaki put pravi nov tekst i ponovo traži, to je O(n²). Kad se to izbegne, dobija se rešenje sa stekom.</li>
          <li><b>Stek sleva nadesno.</b> Na steku čekaju uslovi, a vrednost ih razrešava kad stigne kraj druge grane. Isti račun, uz teže uslove.</li>
          <li><b>Unapred upisana dvotačka za svaki znak pitanja.</b> Jedan prolaz sa stekom napravi tabelu, i svako preskakanje je onda jedan skok. Isplati se kad se isti zapis računa mnogo puta sa različitim uslovima, a ovde se računa jednom.</li>
          <li><b>Rekurzija koja nevažeću granu samo preskače.</b> To je izabrano rešenje, a rekurzivni poziv na kraju je obična petlja.</li></ul>`],
      ],
    },
  });
})();
