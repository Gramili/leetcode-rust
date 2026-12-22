// Subsets: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const subsetsN = (n) => `${n} ${plural(n, "podskup", "podskupa", "podskupova")}`;
  const list = (c) => `[${c.join(", ")}]`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const bits = (m, n) => m.toString(2).padStart(n, "0");

  // ---------- zajedničko crtanje ----------
  const X0 = 24, CW = 172, RH = 44;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const small = (text) => (text.length > 17 ? 12 : text.length > 12 ? 14 : 16);
  const row = (nums, y, state, sub = () => undefined) => nums.map((x, i) => mark.cell("n" + i, X0 + i * 64, y, 56, 42, x, { size: 20, state: state(i), sub: sub(i) }));
  /** Podskupovi redom, po četiri u redu; mesta koja tek dolaze su prazna. */
  const grid = (items, total, y, state) => range(total).map((j) => mark.cell("g" + j, X0 + (j % 4) * (CW + 8), y + Math.floor(j / 4) * RH, CW, 36, items[j] ?? "", { size: small(items[j] ?? ""), state: j < items.length ? state(j) : "ghost" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 312, fromLeft: true,
    lead: "Dat je niz različitih brojeva <code>nums</code>. Vrati sve njegove podskupove, i prazan i ceo, bez ponavljanja. Redosled nije bitan.",
    frames({ nums }) {
      const n = nums.length, all = [[]];
      for (let size = 1; size <= n; size++) (function go(from, c) { if (c.length === size) { all.push(c); return; } for (let i = from; i < n; i++) go(i + 1, [...c, i]); })(0, []);
      const f = [{ at: [], shown: 0, say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Za svaki se odlučuje posebno: uzeti ga ili ne. Svaki skup takvih odluka je jedan podskup.` }];
      f.push({ at: [], shown: 1, hot: [0], say: `Ako se ne uzme ništa, nastaje <b>prazan</b> podskup, ${code("[]")}. On je ispravan i mora da bude u rezultatu. To je najčešći propust u ovom zadatku.` });
      for (let size = 1; size <= n; size++) {
        const here = range(all.length).filter((j) => all[j].length === size);
        f.push({ at: here.length === 1 ? all[here[0]] : [], shown: here.at(-1) + 1, hot: here, say: size === n ? `I ceo niz je svoj podskup: ${code(list(nums))}.` : `Podskupova sa ${size === 1 ? "jednim članom" : `${size} člana`} ima ${here.length}.${size === 2 ? ` Redosled nije bitan, pa su ${code(list(all[here[0]].map((i) => nums[i])))} i ${code(list([...all[here[0]]].reverse().map((i) => nums[i])))} isti podskup i broje se jednom.` : ""}` });
      }
      const ans = all.map((c) => c.map((i) => nums[i]));
      f.push({ at: [], shown: ans.length, hot: range(ans.length), answer: ans, say: `Ukupno ${subsetsN(ans.length)}. Odluka ima ${n}, a svaka može na dva načina, pa je to 2 na ${n}.` });
      return f.map((x) => ({ ...x, items: ans.slice(0, x.shown).map(list) }));
    },
    draw: (f, { nums }) => [label("t", X0, 24, "nums"), ...row(nums, 36, (i) => (f.at.includes(i) ? "active" : "idle")), label("c", X0, 112, `podskupova: ${f.shown} od ${2 ** nums.length}`), ...grid(f.items, 2 ** nums.length, 124, (j) => (f.hot?.includes(j) ? "found" : "seen"))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na picu može da se stavi bilo koji izbor od ponuđenih dodataka. Koje sve pice postoje? Računa se i ona bez ijednog dodatka, i ona sa svima. Redosled stavljanja nije bitan.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1,2,3]  ->  [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]
nums = [0]      ->  [[],[0]]</pre>`],
      ["Koliko ih ima", `
        <p>Za svaki broj postoje dve mogućnosti, nezavisno od ostalih. Za n brojeva je to 2 · 2 · … · 2, dakle 2<sup>n</sup>. Za 10 brojeva, koliko zadatak najviše dozvoljava, ima ih 1.024.</p>
        <p>Pošto se traže svi, <b>nema bržeg rešenja</b> od onog koje ih samo ispiše. U njima je ukupno n · 2<sup>n−1</sup> brojeva, jer je svaki broj u tačno polovini podskupova. Zato sva rešenja na ovoj stranici imaju istu složenost, i razlikuju se samo po tome koliko posla rade uz sam ispis.</p>`],
      ["Gde se greši", `
        <ul><li><b>Izostane prazan podskup.</b> Obično zato što se rezultat beleži tek posle prvog dodatog broja.</li>
        <li><b>Isti podskup u dva redosleda.</b> Ako se posle 2 opet ponudi 1, nastanu i <code>[1, 2]</code> i <code>[2, 1]</code>.</li>
        <li><b>U rezultat ide spisak koji se i dalje menja.</b> U mnogim jezicima to prođe, pa na kraju svi podskupovi ispadnu isti. Rust to ne dozvoljava: mora da se napravi kopija.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojevi su različiti.</b> Zato dva različita izbora mesta uvek daju i različite vrednosti, pa duplikata nema. Sa jednakim brojevima to više ne bi važilo.</li>
        <li><b>Dužina je od 1 do 10, a vrednosti od −10 do 10.</b> Vrednosti ne igraju nikakvu ulogu, jer se nigde ne porede ni ne sabiraju.</li></ul>`],
      ["Tri načina da se nabroje", `
        <ol><li>vraćanje unazad: podskup se proširuje brojevima desno od poslednjeg;</li>
        <li>bitmaske: svaki broj od 0 do 2<sup>n</sup> − 1 je jedan podskup;</li>
        <li>udvostručavanje: svaki novi broj duplira spisak koji već postoji.</li></ol>
        <p>Pojam je opširnije obrađen na stranici <a href="../../concepts/podskupovi.html">Podskupovi</a>.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  /** Svi podskupovi kao stablo: čvor je spisak mesta, a deca ga proširuju većim mestima. */
  function tree(n) {
    const nodes = []; let leaf = 0;
    const walk = (at) => {
      const node = { at, key: "t" + at.join("_"), depth: at.length }; nodes.push(node);
      const kids = range(n).filter((i) => i > (at.at(-1) ?? -1)).map((i) => walk([...at, i]));
      node.x = kids.length ? (kids[0].x + kids.at(-1).x) / 2 : leaf++;
      node.kids = kids.map((c) => c.key);
      return node;
    };
    walk([]);
    return { nodes, leaves: leaf };
  }
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Svaki čvor stabla je podskup", height: 330,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Kreće se od praznog podskupa. Svaki se proširuje redom brojevima koji su u nizu <b>desno</b> od poslednjeg dodatog, a svako proširenje je novi podskup.",
    pro: "Lako se dopunjava pravilima: zbir, dužina, jednaki brojevi", con: "Po jedan poziv funkcije za svaki podskup",
    why: [["Prednost", "Isti kostur rešava i Combinations i Combination Sum, samo sa drugim uslovom."], ["Mana", "Kad pravila nema, pozivi su čist trošak."]],
    frames({ nums }) {
      const f = [], done = [], chosen = [], first = tick(), n = nums.length;
      const snap = (o) => f.push({ chosen: [...chosen], done: [...done], ...o });
      const extend = (from) => {
        done.push([...chosen]);
        const values = chosen.map((i) => nums[i]);
        snap({ hit: true, hl: chosen.length ? ["chosen.push(x)", "found.push(chosen.clone())"] : ["found.push(chosen.clone())"], say: !chosen.length ? `Prvi poziv ima prazan spisak i odmah ga beleži. Beleženje je na <b>početku</b> funkcije, a ne na dnu: svaki čvor stabla je gotov podskup, pa i koren.` : first("push") ? `Dodaje se ${nums[chosen.at(-1)]} i beleži se ${code(list(values))}. U rezultat ide kopija, jer će se isti spisak dalje menjati.` : `Dodaje se ${nums[chosen.at(-1)]}: ${code(list(values))}.` });
        if (from === n) { if (first("leaf")) snap({ bad: true, hl: ["for (i, &x) in rest.iter().enumerate()"], say: `Desno od ${nums[n - 1]} nema više brojeva. Petlja nema nijedan korak, pa se poziv vraća. Uslov za kraj rekurzije ne mora posebno ni da se piše.` }); return; }
        for (let i = from; i < n; i++) {
          chosen.push(i); extend(i + 1); chosen.pop();
          if (i + 1 < n && (first("pop") || (chosen.length === 0 && first("root" + i)))) snap({ hl: ["chosen.pop()"], say: chosen.length ? `Skida se ${nums[i]}, i na isto mesto dolazi sledeći broj, ${nums[i + 1]}.` : `Nađeni su svi podskupovi koji počinju sa ${nums[i]}. Skida se, a od ${nums[i + 1]} nadalje ${nums[i]} više nije u ponudi. Zato se ${code(list([nums[i + 1], nums[i]]))} nikad ne pojavi.` });
        }
      };
      extend(0);
      const ans = done.map((c) => c.map((i) => nums[i]));
      snap({ all: true, answer: ans, hl: ["extend(&nums, &mut chosen, &mut found)"], say: `Stablo je obiđeno: ${ans.length} ${plural(ans.length, "čvor", "čvora", "čvorova")}, i isto toliko podskupova. Nijedan poziv nije bio uzaludan, jer svaki zabeleži po jedan.` });
      return f;
    },
    draw(f, { nums }) {
      const { nodes, leaves } = tree(nums.length), w = 80, gap = Math.min(94, (W - 24 - w) / Math.max(1, leaves - 1)), x0 = W / 2 - ((leaves - 1) * gap) / 2;
      const at = new Map(nodes.map((t) => [t.key, { x: x0 + t.x * gap, y: 46 + t.depth * 60 }])), done = new Set(f.done.map((c) => "t" + c.join("_"))), now = "t" + f.chosen.join("_");
      const onPath = (t) => t.at.every((v, i) => f.chosen[i] === v), out = [label("c", X0, 24, `chosen = ${list(f.chosen.map((i) => nums[i]))}`), label("d", W - X0, 24, `nađeno: ${f.done.length} od ${2 ** nums.length}`, "end")];
      for (const t of nodes) for (const k of t.kids) { const a = at.get(t.key), b = at.get(k); out.push(mark.link("e" + k, a.x, a.y + 34, b.x, b.y, { state: !done.has(k) ? "dim" : !f.all && onPath(nodes.find((z) => z.key === k)) ? "active" : "idle" })); }
      for (const t of nodes) {
        const text = t.at.length ? t.at.map((i) => nums[i]).join(" ") : "[ ]", p = at.get(t.key), seen = done.has(t.key);
        out.push(mark.cell(t.key, p.x - w / 2, p.y, w, 34, seen ? text : "", { size: text.length > 9 ? 10 : text.length > 7 ? 13 : 15, state: !seen ? "ghost" : f.all ? "found" : t.key === now ? (f.hit ? "found" : f.bad ? "compare" : "active") : onPath(t) ? "active" : "seen" }));
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Podskupovi mogu da se poređaju u stablo. U korenu je prazan, a dete nastaje kad se doda jedan broj koji je u nizu desno od poslednjeg dodatog. <a href="../../concepts/vracanje-unazad.html">Vraćanje unazad</a> to stablo obiđe po dubini, sa jednim spiskom koji se usput produžava i skraćuje.</p>`],
      ["Razlika u odnosu na Combinations", `
        <p>U zadatku <a href="../leetcode_0077_combinations/index.html#vracanje">Combinations</a> rezultat je samo ono što je na dubini k. Ovde je rezultat <b>svaki</b> čvor. Zato beleženje stoji pre petlje i bez ikakvog uslova, a odsecanja nema: nema grane koju bi trebalo preskočiti.</p>`],
      ["Zašto je tačno", `
        <p>Svaki podskup, kad mu se članovi napišu redom kojim stoje u nizu, opisuje tačno jedan put od korena: dodaj prvi, pa drugi, i tako dalje. Pošto se uvek ide nadesno, taj put postoji, i nema drugog koji vodi do istog podskupa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Poziva je tačno 2<sup>n</sup>, a svaki kopira najviše n brojeva. Za 10 brojeva to su 1.024 poziva.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: spisak u izradi i najviše n otvorenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Rekurziji se prosleđuje <a href="../../concepts/isecak.html">isečak</a> <code>&rest[i + 1..]</code>. Za poslednji broj je prazan, i to nije greška.</li>
        <li>Obrazac <code>(i, &x)</code> odmah vadi broj iz reference, pa <code>push(x)</code> dobija običan <code>i32</code>.</li>
        <li><code>clone()</code> praznog vektora ne zauzima memoriju, pa prazan podskup ne košta skoro ništa.</li></ul>`],
      ["Šta se lako menja", `
        <p>Ako u nizu ima jednakih brojeva, dovoljan je još jedan uslov u petlji, opisan na stranici <a href="../../concepts/preskakanje-duplikata.html">Preskakanje duplikata</a>. Ako trebaju samo podskupovi sa nekim zbirom, petlja može ranije da stane. Druga dva rešenja takve grane ne umeju da preskoče.</p>`],
    ],
  };

  // ---------- 2. bitmaske ----------
  const masks = {
    id: "bitmaske", tab: "2. Bitmaske", name: "Bitmaske", file: "bitmasks", title: "Svaki broj od 0 do 2ⁿ − 1 je jedan podskup", height: 330, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(1)",
    lead: "Odluka „uzet ili nije“ je jedan bit. Odluke za ceo niz su onda jedan broj, pa je nabrajanje podskupova obično brojanje.",
    pro: "Bez rekurzije, a svaki podskup može da se napravi nezavisno od ostalih", con: "Nema međurezultata: svaki se sastavlja od početka, broj po broj",
    why: [["Prednost", "Posao može da se podeli na više niti, i lako se nađe podskup po rednom broju."], ["Mana", "Dugačke podskupove sastavlja sporije nego što se gotov kopira."]],
    frames({ nums }) {
      const n = nums.length, total = 2 ** n, f = [], items = [], first = tick(), ans = [];
      const snap = (o) => f.push({ items: [...items], mask: 0, ...o });
      snap({ hl: ["(0_u32..1 << nums.len())"], say: `Broj mesta u nizu je ${n}, pa su maske brojevi od 0 do ${total - 1}. Bit krajnje desno pripada mestu 0. Zato je niz ovde nacrtan <b>obrnuto</b>, zdesna nalevo, da svaki broj stoji iznad svog bita.` });
      for (let m = 0; m < total; m++) {
        const at = range(n).filter((i) => (m >> i) & 1), c = at.map((i) => nums[i]);
        ans.push(c); items.push(`${bits(m, n)}: ${c.length ? c.join(" ") : "[ ]"}`);
        snap({ mask: m, hit: true, hl: m ? ["subset.push(nums[rest.trailing_zeros() as usize]);", "rest &= rest - 1;"] : ["while rest != 0"], say: !m ? `Maska 0 nema nijednu jedinicu, pa petlja nema nijedan krug. To je prazan podskup, i dobija se bez posebnog slučaja.` : first("one") ? `Maska ${m} ima jedinicu na mestu ${at[0]}, pa se uzima ${code(`nums[${at[0]}] = ${nums[at[0]]}`)}. <code>trailing_zeros</code> daje mesto najniže jedinice, a <code>rest &= rest - 1</code> je gasi.` : first("two" + (at.length > 1)) ? `Maska ${m} ima ${at.length} jedinice: mesta ${at.join(" i ")}. Krugova je koliko i jedinica, a nule se preskaču. Nastaje ${code(list(c))}.` : `Maska ${m}: ${at.length === 1 ? "mesto" : "mesta"} ${at.join(", ")}, dakle ${code(list(c))}.` });
      }
      snap({ mask: total - 1, all: true, answer: ans, hl: [".collect()"], say: `Izbrojano je do ${total - 1}, gde su sve jedinice, i to je ceo niz. Svaka maska je dala tačno jedan podskup, pa ih je ${total}.` });
      return f;
    },
    draw: (f, { nums }) => {
      const n = nums.length, x = (i) => X0 + (n - 1 - i) * 64, on = (i) => (f.mask >> i) & 1;
      return [...nums.map((v, i) => mark.cell("n" + i, x(i), 14, 56, 38, v, { size: 19, state: on(i) ? "active" : "idle" })),
        ...nums.map((_, i) => mark.cell("b" + i, x(i), 60, 56, 32, on(i), { size: 17, state: on(i) ? "active" : "ghost", sub: i })),
        mark.text("m", X0 + n * 64 + 24, 82, `maska = ${f.mask}`, { cls: "strong", size: 17 }),
        ...grid(f.items, 2 ** n, 136, (j) => (f.all || j === f.items.length - 1 ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Podskup od n brojeva je n odluka da ili ne. Kad se „da“ napiše kao 1, a „ne“ kao 0, ceo podskup postaje binarni broj. Takav broj se zove <a href="../../concepts/bitmaska.html">bitmaska</a>.</p>
        <p>Svih brojeva sa n bitova ima tačno 2<sup>n</sup>, od 0 do 2<sup>n</sup> − 1. Petlja koja broji od nule zato prođe kroz sve podskupove.</p>`],
      ["Zašto je tačno", `
        <p>Veza ide u oba smera: iz maske se tačno zna podskup, a iz podskupa maska. Dve različite maske se razlikuju bar u jednom bitu, pa i podskupovi u bar jednom broju. Ništa ne nedostaje i ništa se ne ponavlja, i za to nije potreban nikakav uslov.</p>`],
      ["Skok sa jedinice na jedinicu", `
        <p>Očigledna petlja bi za svako mesto pitala da li je bit 1. Ovde se umesto toga pita gde je najniža jedinica, uzme se taj broj i jedinica se ugasi. Krugova je koliko i članova, u proseku n / 2.</p>
        <p>Gašenje radi zato što <code>rest − 1</code> najnižu jedinicu pretvara u nulu, a nule desno od nje u jedinice. Posle <code>&</code> sve to nestane, a viši bitovi ostanu. Više na stranici <a href="../../concepts/trailing-zeros-i-count-ones.html">trailing_zeros i count_ones</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Ukupan broj krugova unutrašnje petlje je broj svih jedinica u svim maskama, n · 2<sup>n−1</sup>. Za n = 10 to je 5.120.</p>
        <p><b>Memorija, O(1)</b> bez rezultata: samo maska i njen ostatak.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0_u32..1 << nums.len()</code>: opseg ima niži prioritet od pomeranja, pa zagrada oko <code>1 << …</code> nije potrebna. Zagrada oko celog opsega jeste, jer se na njemu poziva <code>map</code>.</li>
        <li><code>collect</code> zna koliko maski ima, jer opseg zna svoju dužinu. Zato i bez <code>with_capacity</code> zauzme mesto samo jednom.</li>
        <li>Zatvorenje u <code>map</code> samo čita <code>nums</code>, pa je dovoljna pozajmica i vektor se ne troši.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad je potreban podskup po rednom broju, kad se podskup kasnije koristi kao indeks u tabeli, ili kad se posao deli na više niti: svaka dobije svoj opseg maski i ne čeka ostale. Za n preko tridesetak nijedno nabrajanje nema smisla, pa ni širina broja nije stvarno ograničenje.</p>`],
    ],
  };

  // ---------- 3. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "3. Udvostručavanje", name: "Udvostručavanje", file: "doubling", best: true, technique: ["Doubling"], title: "Svaki novi broj duplira spisak", height: 330, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(1)",
    lead: "Spisak počinje od praznog podskupa. Za svaki broj se svi dosadašnji podskupovi kopiraju, i kopijama se taj broj doda na kraj.",
    pro: "Dve obične petlje, bez rekurzije i bez bitova; gotov podskup se kopira odjednom", con: "Svi podskupovi moraju da budu u memoriji da bi se pravili novi",
    why: [["Zašto je izabrano", "Najjednostavnije je, a za najduže nizove i najbrže."], ["Zamka", "Dužina spiska mora da se pročita pre petlje, jer spisak u njoj raste."]],
    frames({ nums }) {
      const f = [], found = [[]], first = tick(), n = nums.length;
      const snap = (o) => f.push({ items: found.map(list), ...o });
      snap({ now: -1, old: 0, fresh: 0, hl: ["found.push(Vec::new());"], say: `Na početku je u spisku samo prazan podskup. On je jedini koji može da se napravi bez ijednog broja, a bez njega ne bi bilo od čega da se krene.` });
      nums.forEach((x, k) => {
        const old = found.length, step = old > 4 ? 2 : 1;
        snap({ now: k, old, fresh: old, hl: ["for x in nums", "for i in 0..found.len()"], say: first("start") ? `Na redu je ${x}. U spisku je ${old} podskup, i petlja će imati tačno toliko koraka. Dužina se čita jednom, pre petlje: kad bi se čitala iznova, spisak bi rastao brže nego što se prelazi, i petlja se ne bi nikad završila.` : `Na redu je ${x}. Svaki od ${old} ${plural(old, "postojećeg podskupa", "postojeća podskupa", "postojećih podskupova")} dobija kopiju sa brojem ${x}.` });
        for (let i = 0; i < old; i += step) {
          for (let j = i; j < Math.min(old, i + step); j++) found.push([...found[j], x]);
          const last = Math.min(old, i + step) - 1;
          snap({ now: k, old, fresh: old, from: range(old).filter((j) => j >= i && j <= last), hl: ["longer.extend_from_slice(old);", "longer.push(x);", "found.push(longer);"], say: first("copy") ? `Kopira se ${code(list(found[i]))} i dodaje se ${x}, pa nastaje ${code(list(found[old + i]))}. Original ostaje u spisku: to su podskupovi <b>bez</b> broja ${x}.` : step > 1 && first("pairs") ? `Od sada su po dva koraka u jednom kadru: ${code(list(found[old + i]))} i ${code(list(found[old + last]))}.` : `Nastaje ${range(last - i + 1).map((j) => code(list(found[old + i + j]))).join(" i ")}.` });
        }
        snap({ now: k, old, fresh: old, block: true, hl: ["for i in 0..found.len()"], say: `${first("twice") ? `Spisak je udvostručen, sa ${old} na ${found.length}. Prva polovina je bez broja ${x}, a druga sa njim.` : `Sa ${old} na ${found.length}.`}` });
      });
      const ans = found.map((c) => [...c]);
      f.push({ items: found.map(list), now: n, old: 0, fresh: 0, all: true, answer: ans, hl: ["Vec::with_capacity(1 << nums.len());"], say: `Svi brojevi su potrošeni. Posle ${n} ${plural(n, "udvostručavanja", "udvostručavanja", "udvostručavanja")} ima ih ${ans.length}, i to su svi podskupovi.` });
      return f;
    },
    draw: (f, { nums }) => [label("t", X0, 24, "nums"), ...row(nums, 36, (i) => (i === f.now ? "active" : i < f.now ? "seen" : "idle")),
      ...(f.from ? [mark.text("s", X0 + nums.length * 64 + 24, 64, `${f.items[f.from[0]]} + ${nums[f.now]} → ${f.items[f.old + f.from[0]]}`, { cls: "strong", size: 16 })] : []),
      label("c", X0, 116, `podskupova: ${f.items.length}`), ...grid(f.items, 2 ** nums.length, 130, (j) => (f.all ? "found" : f.from?.includes(j) ? "compare" : f.from?.includes(j - f.old) || (f.block && j >= f.fresh) ? "found" : j >= f.fresh && f.fresh ? "active" : "seen"))],
    article: [
      ["Ideja", `
        <p>Neka su već poznati svi podskupovi prvih nekoliko brojeva. Kad se doda još jedan broj x, svaki novi podskup ili nema x, pa je već u spisku, ili ga ima, pa je stari podskup uz dodato x. Spisak se zato tačno udvostruči.</p>
        <p>To je <a href="../../concepts/udvostrucavanje.html">udvostručavanje</a> u doslovnom smislu: 1, 2, 4, 8, sve do 2<sup>n</sup>.</p>`],
      ["Zašto je tačno", `
        <p>Kreće se od praznog niza, koji ima jedan podskup. U svakom krugu nastaju tačno podskupovi sa novim brojem, svaki iz svog originala. Dva različita originala daju dva različita podskupa, a nijedan novi nije jednak starom, jer stari nemaju x. Zato nema ni ponavljanja ni propusta.</p>
        <p>Da u nizu ima jednakih brojeva, poslednji korak ne bi važio: stari podskupovi bi već mogli da sadrže istu vrednost.</p>`],
      ["Zamka: spisak koji raste dok se prelazi", `
        <p>Novi podskupovi idu na kraj istog spiska koji se upravo prelazi. Kad bi petlja išla „dok ima elemenata“, stizala bi i do tek dodatih, dodavala im x još jednom, i nikad ne bi završila.</p>
        <p><code>for i in 0..found.len()</code> tu grešku isključuje. Opseg se izračuna jednom, na početku, i kasnije dodavanje ga ne menja. Petlja <code>while i < found.len()</code> bi dužinu čitala svaki put.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Podskupova je 2<sup>n</sup>, i svaki se kopira jednom. U njima je ukupno n · 2<sup>n−1</sup> brojeva, pa je i posla toliko. Poslednji krug sam napravi polovinu celog rezultata.</p>
        <p><b>Memorija, O(1)</b> bez rezultata. Sam rezultat služi kao radni prostor.</p>`],
      ["Zašto je brzo", `
        <p>Novi podskup nastaje od gotovog, pa se svi njegovi članovi osim poslednjeg kopiraju odjednom, kao blok memorije. Kod maski se skuplja broj po broj. Razlika je mala dok su podskupovi kratki, a raste sa dužinom niza.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Pozajmica traje kratko.</b> <code>old</code> je referenca na član istog spiska u koji se posle dodaje. Rust to dozvoljava zato što se <code>old</code> poslednji put čita pre <code>found.push</code>. Kad bi se koristio i posle, program se ne bi preveo, i s razlogom: <code>push</code> ume da premesti ceo spisak.</li>
        <li><b>Mesto za jedan više.</b> <code>old.clone()</code> zauzme memoriju tačno za stare članove, pa bi <code>push</code> odmah tražio veći blok. Zato <a href="../../concepts/with-capacity.html"><code>with_capacity(len + 1)</code></a> i <code>extend_from_slice</code>.</li>
        <li><code>for x in nums</code> troši ulaz, što je u redu: funkcija ga je dobila u vlasništvo.</li></ul>`],
    ],
  };

  LC.start({
    number: 78, title: "Subsets", difficulty: "Srednje", url: "https://leetcode.com/problems/subsets/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Svi podskupovi niza različitih brojeva, zajedno sa praznim i celim",
      topics: ["Array", "Bit manipulation", "Subsets", "Recursion"],
      techniques: ["Bitmask", "Recursion", "Doubling", "Backtracking"],
      structures: ["Vec"],
      rust: ["clone", "enumerate", "extend", "Slice", "Bit shifts", "push and pop", "trailing_zeros and count_ones", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 18 }],
      presets: [
        { label: "LeetCode 1: tri broja", values: { nums: "1, 2, 3" } },
        { label: "LeetCode 2: jedan broj", values: { nums: "0" } },
        { label: "Četiri broja", values: { nums: "4, 1, 7, 3" } },
        { label: "Negativni, bez reda", values: { nums: "5, -3, 0" } },
        { label: "Dva broja", values: { nums: "9, -10" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); return +t || 0; });
        if (nums.length < 1 || nums.length > 4) throw new Error("Za prikaz treba od 1 do 4 broja (zadatak dozvoljava do 10).");
        if (nums.some((x) => Math.abs(x) > 10)) throw new Error("Brojevi su između -10 i 10.");
        if (new Set(nums).size < nums.length) throw new Error("Brojevi moraju da budu različiti.");
        return { nums };
      },
      random(rnd) {
        const pool = range(21).map((i) => i - 10);
        return { nums: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]) };
      },
      /** Nezavisno od scena: 2ⁿ različitih skupova, a svaki ima samo brojeve iz niza. */
      valid: ({ nums }, ans) => ans.length === 2 ** nums.length && new Set(ans.map((c) => String([...c].sort((a, b) => a - b)))).size === ans.length && ans.every((c) => new Set(c).size === c.length && c.every((x) => nums.includes(x))),
    },
    scenes: [task, back, masks, doubling],
    compare: {
      nLabel: "dužina niza",
      race: [4, 8, 10],
      layouts: [["any", "različiti brojevi"]],
      benchNote: "Medijana 21 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u zasebnom procesu. Vrednosti brojeva ne utiču na posao, pa postoji samo jedan raspored. Pravljenje rezultata se meri, a njegovo oslobađanje ne. Zadatak dozvoljava do 10 brojeva, a 14 je tu samo da se vidi dalji rast.",
      verdictTitle: "Izabrano: udvostručavanje",
      verdict(bench, num) {
        const rows = bench.any, at = (n) => rows.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : `${round(v / 1e3)} µs`), t = at(10), far = at(14), pct = (x, y) => Math.round((x / y - 1) * 100);
        const diff = (x, y) => (pct(x, y) >= 0 ? `${pct(x, y)} % sporije` : `${-pct(x, y)} % brže`);
        const lost = rows.filter((r) => r.n <= 10 && r.doubling > r.bitmasks * 1.02).map((r) => `n = ${r.n}: ${time(r.doubling)} prema ${time(r.bitmasks)}`);
        return `<p>Sva tri rešenja imaju istu složenost, i bolja ne postoji, jer je rezultat sam toliko velik. Za 10 brojeva, najviše koliko zadatak dozvoljava, udvostručavanje traži ${time(t.doubling)}, bitmaske ${time(t.bitmasks)}, a vraćanje unazad ${time(t.backtracking)}. Razlike su male, pa mnogo znači i to što je ono najkraće i najlakše za čitanje: dve petlje, bez rekurzije i bez bitova.</p>
        <ul><li><b>Zašto ne bitmaske:</b> jednako dobar izbor za kratke nizove. Za 14 brojeva su ${diff(far.bitmasks, far.doubling)}, jer svaki podskup sastavljaju broj po broj.</li>
        <li><b>Zašto ne vraćanje unazad:</b> za 10 brojeva je ${diff(t.backtracking, t.doubling)}, a donosi prilagodljivost koja ovde ne treba.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `od bitmaski na kratkim nizovima. ${lost.join("; ")}.` : "u ovom merenju nigde osetno."}</li></ul>`;
      },
      article: [
        ["Isti rezultat, tri redosleda", `
          <p>Za niz 1, 2, 3 rešenja daju iste podskupove, ali drugim redom:</p>
          <table><thead><tr><th>Rešenje</th><th>Redosled</th></tr></thead><tbody>
          <tr><td>Vraćanje unazad</td><td><code>[] 1 12 123 13 2 23 3</code></td></tr>
          <tr><td>Bitmaske</td><td><code>[] 1 2 12 3 13 23 123</code></td></tr>
          <tr><td>Udvostručavanje</td><td><code>[] 1 2 12 3 13 23 123</code></td></tr></tbody></table>
          <p>Druga dva se poklapaju, i to nije slučajno. Udvostručavanje u krugu za broj na mestu k pravi podskupove od rednog broja 2<sup>k</sup> do 2<sup>k+1</sup> − 1. To su baš maske kojima je najviša jedinica na mestu k. Redni broj u spisku je dakle maska, samo se ona nigde ne računa.</p>`],
        ["Odakle dolazi vreme", `
          <p>Za svaki podskup osim praznog program mora da zauzme memoriju. Za 10 brojeva to je 1.023 zauzimanja, i ona su zajednička za sva tri rešenja. Zato su razlike male, i nijedan trik ne može mnogo da ih poveća.</p>
          <p>Ono što ostaje je punjenje. Udvostručavanje kopira gotov blok i doda jedan broj, bitmaske dodaju broj po broj, a vraćanje unazad kopira ceo spisak, ali uz poziv funkcije.</p>`],
        ["Kako čitati grafikon", `
          <p>Linije rastu ravnomerno, jer svaki novi broj udvostručuje posao, a skoro su zalepljene jedna uz drugu. To je ispravan zaključak: za ovaj zadatak je svejedno koje se rešenje izabere, dok god ne radi ništa suvišno.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju svi podskupovi, u memoriji:</b> udvostručavanje.</li>
          <li><b>Podskupovi se obrađuju jedan po jedan i ne čuvaju:</b> bitmaske. Udvostručavanje mora da ih drži sve.</li>
          <li><b>Postoji pravilo koje neke izbore isključuje:</b> vraćanje unazad, jer jedino ono preskače celu granu.</li>
          <li><b>Trebaju samo podskupovi određene veličine:</b> to je zadatak <a href="../leetcode_0077_combinations/index.html">Combinations</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uzmi ili preskoči.</b> Rekurzija koja za svaki broj ima dva poziva, sa njim i bez njega. Beleži tek na dnu, pa ima skoro dvaput više poziva nego što ima podskupova. Ista ideja kao vraćanje unazad.</li>
          <li><b>Po veličini.</b> Za svako k od 0 do n se puste sve kombinacije od k brojeva. Korisno kad je redosled po veličini bitan, a inače samo duži kod.</li>
          <li><b>Redosled sa jednom promenom.</b> Maske mogu da se poređaju tako da se susedne razlikuju u jednom bitu. To pomaže kad se za podskup održava neki zbir, a ovde se ionako svaki prepisuje ceo.</li>
          <li><b>Udvostručavanje sa <code>clone</code>, pa <code>push</code>.</b> Kraće za jedan red, ali svaka kopija odmah mora da se preseli u veći blok memorije.</li></ul>`],
      ],
    },
  });
})();
