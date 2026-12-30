// Mini Parser: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const show = (v) => String(v).replaceAll("-", "−");
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const itemsOf = (n) => `${n} ${plural(n, "stavka", "stavke", "stavki")}`;

  // ---------- račun ----------
  const MAX_CHARS = 26, MAX_DEPTH = 5;
  /** Čvor je { id, depth, from, to, val } ili { ..., kids }; from i to su mesta u tekstu, a depth je broj spiskova oko njega. */
  function parse(t) {
    let at = 0, id = 0;
    const item = (depth) => {
      const n = { id: id++, depth, from: at };
      if (t[at] === "[") {
        n.kids = [];
        at++;
        while (t[at] !== "]") {
          if (n.kids.length) { if (t[at] !== ",") throw new Error("zapis: između stavki ide zarez, a svaka zagrada mora da se zatvori."); at++; }
          n.kids.push(item(depth + 1));
        }
        at++;
      } else {
        const m = /^-?\d+/.exec(t.slice(at));
        if (!m) throw new Error("zapis: stavka je ceo broj ili spisak u uglastim zagradama.");
        n.val = Number(m[0]) || 0;
        at += m[0].length;
      }
      n.to = at;
      return n;
    };
    const root = item(0);
    if (at !== t.length) throw new Error("zapis: iza cele stavke ne sme da stoji ništa.");
    return root;
  }
  const isList = (n) => n.kids != null;
  const format = (n) => (isList(n) ? `[${n.kids.map(format).join(",")}]` : String(n.val));
  const all = (n) => [n, ...(n.kids ?? []).flatMap(all)];
  const levels = (root) => Math.max(...all(root).map((n) => n.depth + isList(n)));
  const columns = (n) => (n.kids?.length ? n.kids.reduce((s, k) => s + columns(k), 0) : 1);
  /** Zarezi koji razdvajaju stavke baš ovog spiska: iza svake osim poslednje. */
  const commas = (n) => (n.kids ?? []).slice(0, -1).map((k) => k.to);
  const answerText = (t) => `Odgovor je stavka čiji je zapis ${code(t)}.`;

  // ---------- crtanje ----------
  const CW = 28, X0 = (n) => (W - n * CW + 2) / 2;
  const head = (t) => mark.text("head", W / 2, 18, t, { anchor: "middle", cls: "label", size: 15 });
  const foot = (y, t, strong) => (t ? [mark.text("foot", W / 2, y, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 16 })] : []);
  const strip = (s, look) => [...s].map((c, i) => mark.cell("c" + i, X0(s.length) + i * CW, 32, CW - 2, 32, show(c), { size: 17, state: look?.[i] ?? "idle" }));
  const cursor = (s, at) => (at == null ? [] : [mark.pointer("at", X0(s.length) + at * CW + (CW - 2) / 2, 68, "at")]);
  const span = (from, to, state) => Object.fromEntries(Array.from({ length: to - from }, (_, i) => [from + i, state]));
  const spots = (list, state) => Object.fromEntries(list.map((i) => [i, state]));
  const TOP = 134, ROW = 52, BW = 56, BH = 32, H = TOP + MAX_DEPTH * ROW + 70;
  /** Stablo od čvorova koji su u `on`; svaki broj i prazan spisak ima svoju kolonu, pa se ništa ne pomera dok stablo raste. */
  function grown(root, on) {
    const step = Math.min(68, 720 / columns(root)), left = (W - step * columns(root)) / 2, at = new Map();
    let next = 0;
    const go = (n) => { if (n.kids?.length) { n.kids.forEach(go); at.set(n.id, (at.get(n.kids[0].id) + at.get(n.kids.at(-1).id)) / 2); } else at.set(n.id, left + step * (next++ + 0.5)); };
    go(root);
    const y = (n) => TOP + n.depth * ROW, out = [], nodes = all(root).filter((n) => on[n.id]);
    for (const n of nodes) for (const k of n.kids ?? []) if (on[k.id]) out.push(mark.link("e" + k.id, at.get(n.id), y(n) + BH / 2, at.get(k.id), y(k) - BH / 2));
    for (const n of nodes) { const t = isList(n) ? "[ ]" : show(n.val); out.push(mark.cell("n" + n.id, at.get(n.id) - BW / 2, y(n) - BH / 2, BW, BH, t, { round: !isList(n), size: t.length > 5 ? 11 : 16, state: on[n.id] })); }
    return out;
  }
  const paint = (...groups) => Object.fromEntries(groups.flatMap(([list, state]) => list.map((n) => [n.id, state])));
  const drawTree = (f, { s, root }) => [head(f.head), ...strip(s, f.look), ...cursor(s, f.at), ...grown(root, f.on ?? {}), ...foot(H - 14, f.foot, f.done)];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od teksta sa zagradama do pravih spiskova", height: H,
    lead: "Tekst je zapis jedne stavke: broja, ili spiska čije su stavke opet brojevi i spiskovi. Napravi ono što tekst opisuje.",
    frames({ s, root }) {
      const f = [], nodes = all(root), lists = nodes.filter(isList), minus = [...s].flatMap((c, i) => (c === "-" ? [i] : [])), text = format(root);
      f.push({ head: `ulaz: tekst od ${chars(s.length)}`, say: `Ovo je običan niz znakova. Računar u njemu još ne vidi ni spiskove ni brojeve${/\d\d/.test(s) ? ": i dvocifren broj su dva odvojena znaka" : ""}${minus.length ? ", a minus je poseban znak ispred cifre" : ""}.` });
      if (!isList(root)) {
        f.push({ look: span(0, s.length, "active"), on: paint([[root], "active"]), head: "nema nijedne zagrade", say: `Tekst ne počinje zagradom, pa je cela stavka jedan broj. I to je ispravan ulaz: rešenje koje odmah očekuje ${code("[")} ovde greši.` });
      } else {
        f.push({ look: { 0: "active", [s.length - 1]: "active" }, on: paint([[root], "active"]), head: "prva i poslednja zagrada su par", say: "Prva zagrada otvara spoljni spisak, a zatvara je tek poslednja. Sve između njih je njegov sadržaj." });
        const own = commas(root), deep = lists.slice(1).flatMap(commas);
        if (deep.length && own.length) f.push({ look: { ...spots(own, "active"), ...spots(deep, "compare") }, on: paint([[root], "seen"]), head: "zarezi spoljnog spiska i zarezi iz unutrašnjih", say: `U spoljnom spisku ${root.kids.length % 10 === 1 && root.kids.length % 100 !== 11 ? "je" : "su"} ${itemsOf(root.kids.length)}, ali zareza u tekstu ima ${own.length + deep.length}. ${own.length === 1 ? "Samo jedan razdvaja" : `Samo njih ${own.length} razdvaja`} stavke spoljnog spiska; ostali pripadaju unutrašnjim. <b>Zato tekst ne može prosto da se iseče po zarezima.</b>` });
        for (let d = 1; d <= Math.max(...nodes.map((n) => n.depth)); d++) {
          const here = nodes.filter((n) => n.depth === d), empty = here.filter((n) => n.kids?.length === 0);
          f.push({ look: Object.assign({}, ...here.map((n) => span(n.from, n.to, "active"))), on: paint([nodes.filter((n) => n.depth < d), "seen"], [here, "active"]), head: `u ${d} ${plural(d, "spisku", "spiska", "spiskova")}`, foot: here.map((n) => show(format(n))).join("   "), say: `${d === 1 ? "Stavke spoljnog spiska." : "Stavke jedan nivo dublje."}${d === 1 ? ` Krug je broj, a ${code("[ ]")} spisak.` : ""}${empty.length ? ` ${empty.length > 1 ? "Ima i praznih spiskova" : "Jedan spisak je prazan"}: ${empty.length > 1 ? "oni su stavke" : "on je stavka"} kao i svaka druga, samo ${empty.length > 1 ? "nemaju" : "nema"} ništa ispod sebe.` : ""}` });
        }
      }
      f.push({ look: span(0, s.length, "found"), on: paint([nodes, "found"]), done: true, answer: text, head: "gotova stavka", foot: show(text), say: `${answerText(text)} Ako se opet zapiše, mora da se dobije isti tekst.` });
      return f;
    },
    draw: drawTree,
    article: [
      ["Zadatak svojim rečima", `
        <p>${code("NestedInteger")} je ili jedan ceo broj ili spisak drugih ${code("NestedInteger")} vrednosti. U Rustu je to ${concept("enum", "enum")} sa dva slučaja:</p>
        <pre>enum NestedInteger { Int(i32), List(Vec&lt;NestedInteger&gt;) }</pre>
        <p>Dobija se tekst, a treba vratiti vrednost koju on opisuje:</p>
        <pre>"324"              ->  Int(324)
"[123,[456,[789]]]" ->  spisak: 123, pa spisak: 456, pa spisak: 789</pre>
        <p>U zadacima <a href="../leetcode_0339_nested_list_weight_sum/index.html">339</a>, <a href="../leetcode_0341_flatten_nested_list_iterator/index.html">341</a> i <a href="../leetcode_0364_nested_list_weight_sum_2/index.html">364</a> takva vrednost se dobija gotova. Ovde se vidi odakle ona dolazi.</p>`],
      ["Šta je ovde teško", `
        <p>Pojedinačan znak je lako pročitati. Teško je znati <b>kome pripada</b>. Ista cifra je u jednom tekstu stavka spoljnog spiska, a u drugom stavka četvrtog po dubini, a zavisi samo od zagrada ispred nje.</p>
        <p>Tri rešenja se razlikuju po tome gde čuvaju taj podatak. Sečenje ga računa iznova za svaki komad, rekurzija ga čuva u otvorenim pozivima, a treće rešenje na sopstvenom steku.</p>`],
      ["Zamke", `
        <ul><li><b>Ceo tekst je samo broj.</b> ${code("324")} nema nijednu zagradu, a ni zarez iza broja, po kom bi se videlo da je broj gotov.</li>
        <li><b>Prazan spisak.</b> ${code("[]")} ima nula stavki. Kod koji iza svake otvorene zagrade očekuje stavku pokušaće da pročita broj iz praznog teksta.</li>
        <li><b>Minus.</b> Broj ne mora da počne cifrom.</li>
        <li><b>Spisak iza spiska.</b> U ${code("[[1],2]")} ispred zareza stoji zagrada, a ne broj. Ko na svaki zarez dodaje „poslednji pročitani broj“, ovde ga doda dvaput.</li></ul>`],
      ["Koliko duboko može da ide", `
        <p>Tekst ima do 50.000 znakova, a svaki nivo troši dva: otvorenu i zatvorenu zagradu. Zato u njega staje <b>25.000 spiskova</b>, jedan u drugom. Rekurzivno rešenje tada ima 25.000 otvorenih poziva, i to je najvažnija razlika između rešenja. Izmereno je u poređenju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 50.000 znakova: cifre, zarezi, minusi i uglaste zagrade. Razmaka nema.</li>
        <li>Zapis je uvek ispravan, pa se greške ne prijavljuju.</li>
        <li>Brojevi su od −1.000.000 do 1.000.000, i staju u ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 1. sečenje ----------
  const RY = (d) => 34 + d * 46, SH = RY(MAX_DEPTH) + 80;
  const slices = {
    id: "secenje", tab: "1. Sečenje", name: "Sečenje, pa rekurzija", file: "slices", technique: ["Divide and conquer", "Recursion"], title: "Iseci na stavke, pa svaku opet iseci", height: SH,
    time: "O(n · d)", space: "O(d)",
    lead: "Skini spoljne zagrade, nađi zareze koji nisu ni u jednoj unutrašnjoj, i preseci na njima. Svaki komad je isti zadatak, samo manji. U redovima ispod teksta su komadi, svaki tačno ispod svog mesta.",
    pro: "Svaki poziv dobije ceo svoj tekst i ne zavisi ni od čega spolja", con: "Duboki znakovi se pregledaju ponovo na svakom nivou iznad sebe",
    why: [["Prednost", "Najlakše se objašnjava: „podeli po zarezima, pa ponovi“."], ["Mana", "Isti znak se čita onoliko puta u koliko je spiskova."]],
    frames({ s, root }) {
      const f = [], cut = [root], done = [], told = {};
      let read = 0;
      const snap = (o) => f.push({ cut: [...cut], ready: [...done], head: `pregledano u petlji: ${chars(read)}`, ...o });
      snap({ hl: ["build(&s)"], say: "Prvi poziv dobija ceo tekst. Svaki sledeći dobija komad koji je tačno jedna cela stavka." });
      const go = (n) => {
        if (!isList(n)) {
          done.push(n);
          snap({ now: n, foot: `Int(${show(n.val)})`, hl: ["return NestedInteger::Int(text.parse().unwrap());"], say: `Komad ${code(s.slice(n.from, n.to))} ne počinje zagradom, dakle ceo je broj.${told.num ? "" : ` Minus ne traži poseban slučaj: ${code("parse")} ga razume.`}` });
          told.num = true;
          return;
        }
        if (!n.kids.length) {
          done.push(n);
          snap({ now: n, foot: "List([ ])", hl: ["return NestedInteger::List(items);"], say: `Kad se sa ${code("[]")} skinu zagrade, ne ostaje ništa. To je prazan spisak, i mora da se proveri <b>pre</b> petlje: inače bi prazan tekst otišao u čitanje broja.` });
          return;
        }
        read += n.to - n.from - 2;
        const at = commas(n);
        cut.push(...n.kids);
        snap({ now: n, marks: at, foot: `${itemsOf(n.kids.length)}: ${n.kids.map((k) => show(s.slice(k.from, k.to))).join("   ")}`, hl: ["b',' if depth == 0 => {"], say: `${told.scan ? "" : "Skidaju se spoljne zagrade, a petlja broji koliko je unutrašnjih otvoreno. "}${at.length ? `${plural(at.length, "Zarez na nultoj dubini je označen", "Zarezi na nultoj dubini su označeni", "Zarezi na nultoj dubini su označeni")}, pa ${n.kids.length % 10 === 1 ? "je" : "su"} ovde ${itemsOf(n.kids.length)}.` : "Nema zareza na nultoj dubini, pa je unutra tačno jedna stavka."}${told.scan ? ` Ova petlja pregleda ${chars(n.to - n.from - 2)}, a sve ih je već pregledao poziv iznad.` : " Kod komad gradi čim naiđe na zarez, a ovde su svi isečeni odjednom, da se vide."}` });
        told.scan = true;
        n.kids.forEach(go);
        done.push(n);
        snap({ now: n, close: true, foot: `List: ${show(format(n))}`, hl: ["items.push(build(&inside[start..]));"], say: `Poslednja stavka nema zarez iza sebe, pa se dodaje posle petlje. ${n === root ? "Time je gotov i spoljni spisak." : `Spisak ${code(format(n))} je gotov.`}` });
      };
      go(root);
      const text = format(root), size = s.length;
      f.push({ cut: [...cut], ready: [...done], all: true, done: true, head: `pregledano u petlji: ${chars(read)}, a tekst ima ${size}`, foot: show(text), answer: text, hl: ["pub fn deserialize"], say: `${isList(root) ? `U koliko se redova znak vidi, toliko je puta bio deo nečijeg komada. ` : ""}${answerText(text)}` });
      return f;
    },
    draw(f, { s }) {
      const out = [head(f.head)], x = (i) => X0(s.length) + i * CW, ready = new Set(f.ready.map((n) => n.id));
      for (const n of f.cut) for (let i = n.from; i < n.to; i++) {
        const state = f.all ? "found" : n === f.now ? (f.marks?.includes(i) ? "compare" : f.close ? "found" : "active") : ready.has(n.id) ? "seen" : "idle";
        out.push(mark.cell(`r${n.depth}c${i}`, x(i), RY(n.depth), CW - 2, 32, show(s[i]), { size: 17, state, from: { x: x(i), y: RY(Math.max(0, n.depth - 1)) } }));
      }
      return [...out, ...foot(SH - 16, f.foot, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo zapisa kaže: spisak je zagrada, stavke razdvojene zarezom, pa zagrada. Najdoslovniji program to i uradi: skine zagrade, iseče po zarezima i svaki komad pošalje samom sebi.</p>
        <p>Jedino što traži pažnju su zarezi unutrašnjih spiskova. Zato petlja broji otvorene zagrade i seče samo kad je brojač na nuli.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je da svaki poziv dobije tačno jednu celu stavku. Za prvi to garantuje zadatak. Ako važi za spisak, važi i za njegove komade: između dva susedna zareza na nultoj dubini nema nezatvorene zagrade, a ni zareza koji bi razdvajao dve stavke. Komad je svaki put kraći bar za dve zagrade, pa se mora stići do brojeva i praznih spiskova.</p>`],
      ["Gde nastaje ponovljen posao", `
        <p>Petlja spoljnog spiska pregleda sve znakove, i one duboko unutra, samo da bi našla svoje zareze. Pozvana funkcija kreće od početka svog komada, i pregleda iste znakove opet. Znak na dubini 5 tako bude pregledan pet puta.</p>
        <p>To nije isto što i podela na pola kod ${concept("podeli-pa-vladaj", "podeli pa vladaj")}: tamo je nivoa log n, jer su delovi podjednaki. Ovde jedan komad može da bude skoro ceo tekst.</p>`],
      ["Složenost", `
        <p>n je dužina teksta, a d najveća dubina. <b>Vreme, O(n · d)</b>. Za 50.000 znakova i 25.000 ugnježdenih zagrada, prva petlja pregleda 49.998 znakova, druga 49.996, i tako do kraja: ukupno oko 625 miliona. Kod plitkog teksta je d malo, i razlika se ne vidi.</p>
        <p><b>Memorija, O(d)</b>, za otvorene pozive. Komadi se ne kopiraju, nego su pogledi u isti tekst.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednja stavka.</b> Iza nje nema zareza, pa je petlja ne vidi. Dodaje se posle.</li>
        <li><b>Prazan spisak.</b> Baš zbog tog dodavanja posle petlje bi ${code("[]")} dobio jednu stavku, od praznog teksta.</li>
        <li><b>Obično ${code("split(',')")}.</b> Od ${code("[[1,2],3]")} bi napravilo komade ${code("[1")}, ${code("2]")} i ${code("3")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("let-else", "let ... else")} istovremeno proverava da li tekst počinje zagradom i skida je. Kad je nema, grana ${code("else")} vraća broj.</li>
        <li>${concept("strip-prefix", "strip_prefix")} i isečci ${code("&inside[start..i]")} ne kopiraju ništa. Sečenje po bajtovima je bezbedno jer su svi znakovi u zapisu po jedan bajt.</li>
        <li>${code("b',' if depth == 0")} je obrazac sa uslovom: zarez na većoj dubini upada u granu ${code("_")}. Vidi ${concept("match-sa-uslovom", "match guards")}.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursion = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija sa zajedničkim mestom", file: "recursion", technique: ["Recursion", "Recursive descent parsing"], title: "Svi pozivi pomeraju isto mesto u tekstu", height: H,
    time: "O(n)", space: "O(d)",
    lead: "Jedan poziv pročita tačno jednu stavku i ostavi <code>at</code> odmah iza nje. Gde se stavka završava ne mora da se zna unapred: to se vidi kad se pročita. Narandžasti su spiskovi čiji pozivi još traju.",
    pro: "Svaki znak se pregleda jednom ili dvaput, a kod je prepisano pravilo zapisa", con: "Dubina poziva je dubina teksta, do 25.000",
    why: [["Prednost", "Nema traženja kraja: čim se stavka pročita, zna se gde počinje sledeća."], ["Mana", "Koliko će stack-a biti potrošeno određuje onaj ko je poslao tekst."]],
    frames({ s, root }) {
      const f = [], open = [], done = [], told = {};
      const snap = (o, extra = []) => f.push({ on: paint([done, "seen"], [open, "compare"], ...extra), head: `otvorenih poziva za spiskove: ${open.length}`, ...o });
      const read = (to, from, state) => ({ ...span(0, to, "seen"), ...span(from, to, state) });
      snap({ at: 0, hl: ["item(&s, &mut 0)"], say: `Mesto ${code("at")} je na početku. Postoji samo jedno, i svi pozivi ga dele preko ${code("&mut")}.` });
      const go = (n, parent, k) => {
        const comma = k > 0 ? (told.comma ? "Zarez se preskače. " : `Između dve stavke je zarez, i on se samo preskoči. `) : "";
        if (k > 0) told.comma = true;
        if (!isList(n)) {
          done.push(n);
          snap({ at: n.to < s.length ? n.to : null, look: read(n.to, n.from, "active"), foot: `Int(${show(n.val)})`, hl: ["return NestedInteger::Int(text[start..*at].parse().unwrap());"], say: `${comma}Na mestu nije zagrada, pa se čita broj: ${code(n.val)}. ${told.num ? "" : n.to < s.length ? `Staje se na prvom znaku koji nije deo broja, i on se <b>ne</b> troši. ` : "Iza njega nema ničega, i zato petlja proverava i kraj teksta. "}${told.num || !parent ? "" : "Ovaj poziv se odmah završava."}` }, [[[n], "active"]]);
          told.num = true;
          return;
        }
        open.push(n);
        snap({ at: n.from + 1, look: read(n.from + 1, n.from, "active"), hl: ["let mut items = Vec::new();"], say: `${comma}Otvorena zagrada: ovaj poziv pravi spisak i ostaje otvoren dok ne naiđe na svoju zatvorenu.${told.list || !n.kids.length ? "" : " Za svaku stavku zove samog sebe."}` }, [[[n], "active"]]);
        told.list = true;
        n.kids.forEach((x, i) => go(x, n, i));
        open.pop(); done.push(n);
        snap({ at: n.to < s.length ? n.to : null, look: read(n.to, n.to - 1, "active"), foot: `List: ${show(format(n))}`, hl: ["NestedInteger::List(items)"], say: `${n.kids.length ? "Zatvorena zagrada" : "Odmah iza otvorene je zatvorena zagrada: petlja se nijednom ne izvrši, i spisak je prazan. Ona"} pripada poslednjem otvorenom spisku. Poziv je preskoči i vrati ${code(format(n))}${parent ? ", a poziv iznad nastavlja tačno odatle" : ""}.` }, [[[n], "active"]]);
      };
      go(root, null, 0);
      const text = format(root);
      f.push({ on: paint([all(root), "found"]), look: span(0, s.length, "found"), done: true, answer: text, head: "prvi poziv je završen", foot: show(text), hl: ["pub fn deserialize"], say: `Mesto je na kraju teksta, i nijedan poziv nije ostao otvoren. ${answerText(text)}` });
      return f;
    },
    draw: drawTree,
    article: [
      ["Ideja", `
        <p>Sečenje prvo traži gde se stavka završava, pa je onda čita. Ako se čita odmah, kraj se sazna usput. Zato poziv ne dobija svoj komad, nego ceo tekst i <b>mesto</b> od kog treba da krene, a kad završi, mesto je iza njegove stavke.</p>
        <p>To je ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")}: pravilo „stavka je broj, ili zagrada, stavke, zagrada“ postalo je jedna funkcija koja zove samu sebe.</p>`],
      ["Zašto je tačno", `
        <p>Dogovor za svaki poziv je: na početku je ${code("at")} na prvom znaku stavke, a na kraju tačno iza poslednjeg. Za broj je to očigledno. Za spisak se koristi isti dogovor za njegove stavke: posle svake je ${code("at")} na zarezu ili na zatvorenoj zagradi. Ta zagrada zato mora da bude njegova, jer su unutrašnji spiskovi svoje već potrošili.</p>`],
      ["Zašto jedno mesto za sve", `
        <p>Kad bi poziv dobio kopiju broja ${code("at")}, pomerio bi samo nju, i spoljni spisak bi istu stavku čitao zauvek. Može i bez ${code("&mut")}: funkcija vrati par, stavku i novo mesto. Isto radi, samo svaki poziv mora da raspakuje dve vrednosti.</p>`],
      ["Dubina i stack", `
        <p>Najdublji dozvoljen tekst ima 25.000 ugnježdenih zagrada, pa i toliko otvorenih poziva. Na ovom računaru je za to potrebno oko 2,7 MB stack-a u optimizovanom programu, a oko 9,2 MB u probnom izdanju (${code("cargo run")} bez ${code("--release")}).</p>
        <p>Glavna nit na Linuxu obično ima 8 MB, a nova nit u Rustu 2 MB. Isti kod zato na istom tekstu može da prođe u jednom izdanju, a u drugom, ili na drugoj niti, da obori ceo program. Prepunjen stack nije greška koja se hvata.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: ${code("at")} ide samo napred, a znak se pogleda najviše nekoliko puta. <b>Memorija, O(d)</b>: po jedan poziv i jedan započet ${code("Vec")} za svaki nivo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("*at += 1")} menja broj koji pripada pozivaocu. U pozivu ${code("item(text, at)")} se ista pozajmica prosleđuje dalje, i posle povratka opet važi.</li>
        <li>${concept("matches", "matches!")} u jednom izrazu proverava da li je znak zarez ili zagrada.</li>
        <li>${concept("parse", "parse")} čita i minus. Tip broja se zna jer ga ${code("Int")} traži.</li></ul>`],
    ],
  };

  // ---------- 3. stek ----------
  const LY = 118, LH = 42, KH = LY + (MAX_DEPTH + 1) * LH + 46;
  const openStack = {
    id: "stek", tab: "3. Stek", name: "Stek otvorenih spiskova", file: "open_stack", best: true, technique: ["Recursive descent parsing"], title: "Započeti spiskovi čekaju na steku", height: KH,
    time: "O(n)", space: "O(d)",
    lead: "<code>current</code> je spisak koji se upravo puni. Otvorena zagrada ga odloži na stek i započne nov, a zatvorena uradi obrnuto: gotov spisak postane stavka onog sa vrha steka.",
    pro: "Bez rekurzije: dubinu ograničava samo memorija", con: "Prva zagrada traži memoriju za stek, i to se oseti na najkraćim tekstovima",
    why: [["Zašto je izabrano", "Isto vreme O(n) kao rekurzija, a dubok tekst ne može da prepuni stack programa."], ["Trik", "Pomoćni spisak oko celog teksta: ni broj bez zagrada ni prva zagrada nisu poseban slučaj."]],
    frames({ s, root }) {
      const f = [], told = {}, rows = [{ id: "a", items: [] }];
      const snap = (o) => f.push({ rows: rows.map((r) => ({ id: r.id, items: [...r.items] })), head: `na steku: ${rows.length - 1}`, ...o });
      const read = (to, from = to) => ({ ...span(0, to, "seen"), ...span(from, to, "active") });
      snap({ at: 0, hl: ["let mut current = Vec::new();"], say: "Pre prvog znaka postoji jedan prazan spisak. On nije deo rezultata, nego je pomoćni, oko celog teksta: u njemu će na kraju biti tačno jedna stavka, ona koja se traži." });
      const go = (n, k) => {
        if (k > 0 && !told.comma) { told.comma = true; snap({ at: n.from, look: read(n.from, n.from - 1), hl: ["b',' => at += 1,"], say: "Zarez ne menja ništa: stavka ispred njega je već u spisku. Dalje se zarezi prelaze bez posebnog kadra." }); }
        if (!isList(n)) {
          rows.at(-1).items.push(n);
          snap({ at: n.to < s.length ? n.to : null, look: read(n.to, n.from), fresh: n.id, hl: ["current.push(NestedInteger::Int(number));"], say: `Broj ${code(n.val)} ide u ${code("current")}.${told.num ? "" : n.val < 0 ? " Čita se od minusa do prvog zareza ili zagrade." : " Čita se do prvog zareza, zagrade ili kraja teksta."}` });
          told.num = true;
          return;
        }
        rows.push({ id: n.id, items: [] });
        snap({ at: n.from + 1, look: read(n.from + 1, n.from), hl: ["outer.push(std::mem::take(&mut current));"], say: told.open ? `Još jedna otvorena zagrada: dosadašnji ${code("current")} ide na stek, a novi je prazan. Na steku ${plural(rows.length - 1, "čeka", "čekaju", "čeka")} ${rows.length - 1}.` : `Otvorena zagrada: ${code("mem::take")} premesti dosadašnji spisak na stek i na njegovom mestu ostavi prazan. Premeštaju se samo pokazivač, dužina i kapacitet, a ne stavke.` });
        told.open = true;
        n.kids.forEach(go);
        rows.pop(); rows.at(-1).items.push(n);
        snap({ at: n.to < s.length ? n.to : null, look: read(n.to, n.to - 1), fresh: n.id, hl: ["let done = std::mem::replace(&mut current, around);", "current.push(NestedInteger::List(done));"], say: `Zatvorena zagrada: ${code(format(n))} je gotov${n.kids.length ? "" : ", iako u njega ništa nije stiglo"}. Sa steka se vraća spisak oko njega, i dobija ga kao jednu stavku.${told.close ? "" : " Koliko god gotov spisak bio velik, to je samo jedno dodavanje."}` });
        told.close = true;
      };
      go(root, 0);
      const text = format(root);
      f.push({ rows: rows.map((r) => ({ id: r.id, items: [...r.items] })), look: span(0, s.length, "found"), done: true, answer: text, head: "tekst je pročitan, stek je prazan", foot: show(text), hl: ["current.pop().unwrap()"], say: `${code("current")} je opet pomoćni spisak, i u njemu je jedna stavka. Ona se izvadi i vrati. ${answerText(text)}` });
      return f;
    },
    draw(f, { s }) {
      const out = [head(f.head), ...strip(s, f.look), ...cursor(s, f.at)], last = f.rows.length - 1;
      f.rows.forEach((r, d) => {
        const y = LY + d * LH;
        out.push(mark.text("l" + r.id, 24, y + 21, d === last ? "current" : d === last - 1 ? "outer, vrh" : "outer", { cls: d === last ? "strong" : "label", size: 14 }));
        let x = 130;
        for (const n of r.items) {
          const t = show(format(n)), w = Math.max(38, t.length * 9 + 14);
          out.push(mark.cell("n" + n.id, x, y, w, 32, t, { size: 14, round: !isList(n), state: f.done ? "found" : n.id === f.fresh ? "active" : d === last ? "idle" : "seen" }));
          x += w + 6;
        }
        if (!r.items.length) out.push(mark.cell("e" + r.id, x, y, 38, 32, "", { state: "ghost" }));
      });
      return [...out, ...foot(KH - 14, f.foot, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija za svaki otvoren spisak pamti tačno jednu stvar koja joj zatreba kasnije: stavke skupljene do sada. Te polupune spiskove može da čuva i običan ${concept("stek", "stek")}. Dubina teksta tada troši heap, kog ima mnogo, umesto stack-a programa, kog ima nekoliko megabajta.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku ${code("current")} je najdublji otvoren spisak, a na steku su oni oko njega, od spoljnog ka unutrašnjem. Otvorena zagrada dodaje nov najdublji. Zatvorena uvek pripada <b>poslednjem</b> otvorenom, a to je baš ${code("current")}. Posle ispravnog teksta sve zagrade su uparene, pa je stek prazan, a pomoćni spisak ima jednu stavku.</p>`],
      ["Čemu pomoćni spisak", `
        <p>Bez njega bi trebalo posebno obraditi tekst koji je samo broj, prvu otvorenu zagradu i poslednju zatvorenu, jer oko njih nema spiska. Ovako za svaki znak postoji spisak u koji nešto može da se doda. Ista zamisao je ${concept("cuvar-na-pocetku-liste", "čuvar na početku liste")}. Košta malo: jedno mesto za jednu stavku.</p>`],
      ["Šta stek ne rešava", `
        <p>Čitanje više nije rekurzivno, ali je <b>rezultat i dalje dubok</b>. Kad se obična vrednost ${code("NestedInteger")} oslobađa, spoljni spisak oslobađa svoje stavke, one svoje, i tako do dna: to su opet ugnežđeni pozivi, iako ih u kodu niko nije napisao.</p>
        <p>Za 25.000 nivoa oslobađanje ovde traži oko 1,5 MB stack-a u optimizovanom, a oko 4,2 MB u probnom izdanju. To je manje nego čitanje rekurzijom, ali raste isto, sa dubinom. Isto važi za ${code("clone")} i ${code("==")} iz ${code("derive")}.</p>
        <p>Ko mora da radi sa proizvoljnom dubinom, rezultat rastavlja u petlji: stavku stavi u niz, pa dok niz nije prazan, uzmi jednu, i ako je spisak, sve njene stavke dodaj u isti niz. Tako rade testovi ovog zadatka, sa 500.000 nivoa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki znak se pređe jednom, a zagrada i broj traže po jedno dodavanje na kraj niza. <b>Memorija, O(d)</b> preko samog rezultata: stek ima najviše jedan zapis po nivou, a svaki zapis je tri mašinske reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-take", "mem::take")} uzme vrednost iz promenljive i ostavi podrazumevanu, ovde prazan ${code("Vec")}. Prazan ${code("Vec")} ne traži memoriju, pa ni prazni spiskovi ne koštaju ništa.</li>
        <li>${concept("mem-replace", "mem::replace")} radi isto, ali na upražnjeno mesto stavi zadatu vrednost. Zajedno su par: jedan odlaže, a drugi vraća.</li>
        <li>${code("outer.pop().unwrap()")} sme da stoji zato što je tekst sigurno ispravan. Kod tuđeg teksta tu treba prijaviti grešku: zatvorena zagrada bez para.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 385, title: "Mini Parser", difficulty: "Srednje", url: "https://leetcode.com/problems/mini-parser/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ovakav zapis je ispravan JSON, pa ga čita gotova biblioteka; za proveru zagrada je kartica ugnjezdjenost, a za čuvanje dubokog stabla kartica stablo",
      summary: "Od teksta sa uglastim zagradama napravi ugnježden spisak brojeva i spiskova koji on opisuje.",
      topics: ["Recursion", "Stack", "Strings"],
      techniques: ["Divide and conquer", "Recursion", "Recursive descent parsing", "Serialization"],
      structures: ["Stack", "String", "Vec"],
      rust: ["as_bytes", "enum", "let else", "match", "match guards", "matches!", "mem::replace", "mem::take", "parse", "push and pop", "strip_prefix"],
    },
    input: {
      fields: [{ id: "s", label: "zapis", size: 34 }],
      presets: [
        { label: "Minus, dubina i prazan spisak", values: { s: "[-3,[[8,[]],41],7]" } },
        { label: "LeetCode 1: samo broj", values: { s: "324" } },
        { label: "LeetCode 2", values: { s: "[123,[456,[789]]]" } },
        { label: "Prazan spisak", values: { s: "[]" } },
        { label: "Samo prazni spiskovi", values: { s: "[[],[[]],[]]" } },
        { label: "Zagrada u zagradi", values: { s: "[[[[[5]]]]]" } },
        { label: "Bez unutrašnjih", values: { s: "[4,-15,0,26,-7]" } },
      ],
      parse(q) {
        const s = q.s.replace(/−/g, "-").replace(/\s/g, "");
        if (!s) throw new Error("zapis: upiši broj ili spisak.");
        if (s.length > MAX_CHARS) throw new Error(`zapis: za prikaz treba najviše ${chars(MAX_CHARS)}.`);
        const root = parse(s);
        if (levels(root) > MAX_DEPTH) throw new Error(`zapis: za prikaz treba najviše ${MAX_DEPTH} nivoa.`);
        if (all(root).some((n) => Math.abs(n.val ?? 0) > 1e6)) throw new Error("zapis: brojevi su od −1.000.000 do 1.000.000.");
        if (format(root) !== s) throw new Error("zapis: broj ne sme da ima nule na početku.");
        return { s, root };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), number = () => Math.round((rnd() * 2 - 1) * 10 ** r(7)) || 0;
        const list = (depth) => Array.from({ length: r(4) }, () => (depth < MAX_DEPTH && r(2) ? list(depth + 1) : number()));
        for (;;) {
          const s = JSON.stringify(r(10) ? list(1) : number());
          if (s.length <= MAX_CHARS) return { s, root: parse(s) };
        }
      },
      /** Nezavisno od scena: ovakav zapis je i JSON, pa ga čita ugrađeni čitač. */
      valid: ({ s }, answer) => answer === JSON.stringify(JSON.parse(s)),
    },
    scenes: [task, slices, recursion, openStack],
    compare: {
      nLabel: "najviše znakova u tekstu", race: [10, 100, 1000, 10000, 50000],
      layouts: [["random", "izmešano"], ["flat", "jedan spisak brojeva"], ["deep", "zagrada u zagradi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, na niti sa 64 MB stack-a, a svaki poziv dobija drugačiji tekst. Brojevi imaju od jedne do šest cifara. Meri se pravljenje stavke, zajedno sa oslobađanjem teksta; oslobađanje same stavke nije u vremenu. Raspored „zagrada u zagradi“ ima dubinu n / 2, pa je tekst uvek isti.",
      verdictTitle: "Izabrano: stek otvorenih spiskova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { slices: "sečenje", recursion: "rekurzija" }, kinds = { random: "izmešano", flat: "jedan spisak", deep: "zagrada u zagradi" };
        const N = 50000, r = at("random", N), l = at("flat", N), d = at("deep", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((s) => o[s] < o.open_stack * 0.97).map((s) => `${names[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.open_stack)}`)));
        return `<p>O(n) je i rekurzija, i na običnom tekstu su skoro jednako brze: za ${num(N)} izmešanih znakova steku treba ${t(r.open_stack)}, a rekurziji ${t(r.recursion)}. Odlučuje <b>najdublji dozvoljen tekst</b>. Tu stek traje ${t(d.open_stack)}, rekurzija ${t(d.recursion)}, i samo stek ne zavisi od toga koliko stack-a ima nit.</p>
        <ul><li><b>Zašto ne rekurzija:</b> odnos je ${x(r.recursion, r.open_stack)} na izmešanom tekstu, ${x(l.recursion, l.open_stack)} na jednom spisku i ${x(d.recursion, d.open_stack)} na ugnježdenim zagradama. Uz to joj za 25.000 nivoa treba oko 2,7 MB stack-a, više nego što ima obična nit u Rustu.</li>
        <li><b>Zašto ne sečenje:</b> O(n · d). Na jednom spisku je odnos ${x(l.slices, l.open_stack)}, na izmešanom tekstu ${x(r.slices, r.open_stack)}, a na ugnježdenim zagradama ${x(d.slices, d.open_stack)}: ${t(d.slices)} za jedan poziv.</li>
        <li><b>Šta bi ga još ubrzalo:</b> isti stek koji cifre sabira sam, bez ${code("parse")}, na jednom spisku traje ${t(l.digits)} umesto ${t(l.open_stack)}, a na izmešanom tekstu ${t(r.digits)} umesto ${t(r.open_stack)}. Isto bi moglo da se doda i rekurziji, pa to ne utiče na izbor. Ovde je ostao kraći kod.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.${loses.length ? " Prva otvorena zagrada traži memoriju za stek, a rekurzija koristi stack, koji je već spreman. Kod kratkih tekstova je to primetan deo celog posla." : ""}</li></ul>`;
      },
      article: [
        ["Ko pamti kome stavka pripada", `
          <table><thead><tr><th>rešenje</th><th>podatak o dubini</th><th>znak se pregleda</th><th>dubina troši</th></tr></thead><tbody>
          <tr><td>sečenje</td><td>brojač zagrada, iznova u svakom pozivu</td><td>jednom za svaki spisak oko njega</td><td>stack</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>stalan broj puta</td><td>stack</td></tr>
          <tr><td>stek</td><td>niz započetih spiskova</td><td>stalan broj puta</td><td>heap</td></tr></tbody></table>
          <p>Drugo i treće rešenje rade isti posao istim redom. Razlika je samo u tome ko drži započete spiskove: program sam, ili niz koji je napisan u kodu.</p>`],
        ["Koliko stack-a treba za 25.000 nivoa", `
          <table><thead><tr><th>posao</th><th>optimizovano</th><th>probno izdanje</th></tr></thead><tbody>
          <tr><td>sečenje</td><td>3,1 MB</td><td>14,1 MB</td></tr>
          <tr><td>rekurzija</td><td>2,7 MB</td><td>9,2 MB</td></tr>
          <tr><td>stek otvorenih spiskova</td><td>ispod 16 KB</td><td>ispod 16 KB</td></tr>
          <tr><td>samo oslobađanje rezultata</td><td>1,5 MB</td><td>4,2 MB</td></tr></tbody></table>
          <p>Izmereno na ovom računaru, primerom ${code("stack")} iz paketa zadatka: isti posao se pušta na nitima sa sve manje stack-a, dok ne padne. Brojevi zavise od verzije prevodioca, i nisu obećanje, ali red veličine jeste upozorenje. Nova nit u Rustu ima 2 MB.</p>
          <p>Poslednji red je najlakše prevideti. Oslobađanje se ne vidi u kodu, a za duboku stavku je i ono niz ugnežđenih poziva.</p>`],
        ["U pravom programu", `
          <p>Ovaj zapis je ispravan JSON, pa ga čita gotova biblioteka. Vredi znati kako se ona brani od dubine: ${code("serde_json")}, na primer, podrazumevano odbija više od 128 nivoa i vraća grešku. To je često bolji odgovor od čitanja bez granice, jer posle čitača podatke obrađuje kod koji je najčešće rekurzivan.</p>
          <p>Kad se piše sopstveni čitač, uz stek je granica jedno poređenje: ako je ${code("outer.len()")} prešao dozvoljenu dubinu, vrati grešku.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija koja vraća par.</b> Umesto zajedničkog mesta, poziv vrati stavku i ostatak teksta. Isti obilazak i ista cena; primer je na stranici ${concept("rastavljanje-po-gramatici", "Recursive descent parsing")}.</li>
          <li><b>Broj koji se skuplja cifru po cifru.</b> Prolaz bez unutrašnje petlje, sa promenljivama za vrednost i znak, koje se u spisak upišu kad stigne zarez ili zagrada. Tada treba posebno paziti na ${code("],")}, gde ispred zareza nema broja, i na kraj teksta.</li>
          <li><b>Jedan stek stavki sa mestima početaka.</b> Sve stavke idu u isti niz, a posebno se pamti gde koji spisak počinje. Zatvorena zagrada odseče kraj niza i od njega napravi spisak. Manje delimično popunjenih nizova, a jedno premeštanje više za svaku stavku.</li></ul>`],
      ],
    },
  });
})();
