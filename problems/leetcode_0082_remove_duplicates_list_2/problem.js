// Remove Duplicates from Sorted List II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const same = (v, i, j) => i >= 0 && j < v.length && v[i] === v[j];
  /** Redni brojevi čvorova koji ostaju: oni čiji su susedi drugačiji. */
  const singles = (v) => range(0, v.length).filter((i) => !same(v, i - 1, i) && !same(v, i, i + 1));
  /** Prvi čvor iza grupe koja počinje na mestu i. */
  const past = (v, i) => { let j = i; while (j < v.length && v[j] === v[i]) j++; return j; };

  // ---------- zajedničko crtanje ----------
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const node = (key, x, y, val, state) => mark.cell(key, x, y, CW, CH, val, { size: String(val).length > 3 ? 15 : 19, state });
  /**
   * Lista u kojoj svaki čvor stoji na svom početnom mestu. `ids` su čvorovi koji su još u njoj, pa se
   * preko izbačenog vidi duža strelica: baš ta veza je promenjena.
   */
  function row(v, ids, y, state = () => "idle", { fresh = () => false, id = "a", none = true } = {}) {
    const len = v.length, m = [], end = [...ids, ...(none ? [len] : [])];
    ids.forEach((n, k) => {
      m.push(node(id + n, X(n, len), y, v[n], state(n)));
      if (end[k + 1] != null) m.push(mark.link(`${id}l${n}`, X(n, len) + CW + 4, y + CH / 2, X(end[k + 1], len) - 5, y + CH / 2, { arrow: true, state: fresh(n) ? "found" : "idle" }));
    });
    if (none) m.push(mark.cell(`${id}none`, X(len, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  const below = (t, y) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230, fromLeft: true,
    lead: "Data je <b>sortirana</b> povezana lista. Izbaci svaku vrednost koja se javlja više od jednom, i to <b>celu</b>: od nje ne ostaje nijedan čvor.",
    frames({ v }) {
      const n = v.length, keep = singles(v), out = keep.map((i) => v[i]);
      if (!n) return [{ ids: [], answer: [], say: "Lista je prazna, pa nema šta da se izbacuje. Odgovor je prazna lista." }];
      const extra = range(0, n).filter((i) => !keep.includes(i));
      const f = [{ ids: range(0, n), say: `Lista je ${arrows(v)}. Sortirana je, pa jednake vrednosti stoje jedna do druge, u grupi.` }];
      if (extra.length) f.push({ ids: range(0, n), extra, say: `Grupe sa dva ili više čvorova nestaju cele. To su ${nodes(extra.length)}. ${extra[0] === 0 ? "Među njima je i <b>prvi čvor</b>, pa će rezultat početi nekim drugim." : ""}` });
      f.push({ ids: keep, done: true, answer: out, say: out.length ? `Ostaju samo vrednosti koje su od početka bile same: ${arrows(out)}.` : "Nijedna vrednost nije bila sama, pa je rezultat prazna lista." });
      return f;
    },
    draw: (f, { v }) => [counter(f.done ? `ostaje: ${f.ids.length}` : `čvorova: ${v.length}`), ...row(v, f.ids, 90, (i) => (f.done ? "found" : f.extra?.includes(i) ? "compare" : "idle"), { fresh: () => f.done && f.ids.length < v.length })],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na spisku su brojevi poređani po veličini. Svaki koji se ponovio precrtaj svuda gde se pojavljuje. Ostaju samo oni koji su bili jedinstveni.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 3 → 4 → 4 → 5   ->  1 → 2 → 5
1 → 1 → 1 → 2 → 3           ->  2 → 3</pre>`],
      ["Po čemu se razlikuje od lakšeg zadatka", `
        <p>U zadatku <a href="../leetcode_0083_remove_duplicates_list/index.html">Remove Duplicates from Sorted List</a> od svake grupe ostaje jedan čvor. Tamo se stoji na tom čvoru i izbacuju oni iza njega. Ovde čvor na kom se stoji može i sam da bude višak, a iz povezane liste se čvor izbacuje promenom veze <b>ispred</b> njega. Treba, dakle, stajati jedno mesto ranije.</p>`],
      ["Zamke", `
        <ul><li><b>Grupa na početku.</b> Ispred prvog čvora nema drugog čvora čija bi se veza promenila. To je razlog za ${concept("cuvar-na-pocetku-liste", "čuvara")}, odnosno za referencu na mesto.</li>
        <li><b>Neparan broj istih.</b> Ko izbacuje po dva, od tri ista čvora ostavi jedan. Zato početni primer ima grupu od tri trojke.</li>
        <li><b>Dve grupe jedna za drugom.</b> Posle izbacivanja jedne, na isto mesto može da dođe početak druge, pa se ne sme odmah ići dalje.</li>
        <li><b>Rezultat može da bude prazan.</b></li></ul>`],
      ["Kako se prepoznaje jedinstven čvor", `
        <p>U sortiranoj listi je čvor jedinstven ako se razlikuje od <b>oba</b> suseda. Dovoljno je gledati samo unapred, ako se grupa uvek potroši cela: tada čvor na kom se stoji sigurno počinje novu grupu, pa ostaje samo pitanje da li je sledeći isti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 300.</li>
        <li>Vrednosti su od −100 do 100. Dakle, različitih ima najviše 201, i to koristi prvo rešenje.</li>
        <li>Lista je sortirana od manjih ka većim vrednostima.</li></ul>`],
    ],
  };

  // ---------- 1. prebrojavanje ----------
  const table = {
    id: "brojanje", tab: "1. Prebrojavanje", name: "Prebrojavanje", file: "count_table", title: "Prvo izbroj, pa izbaci", height: 300, fromLeft: true,
    time: "O(n)", space: "O(k)",
    lead: "Vrednost ostaje ako se u celoj listi javlja tačno jednom. Prvi prolaz to prebroji, a drugi izbaci sve ostale čvorove.",
    pro: "Ne koristi to što je lista sortirana, pa radi i kad nije", con: "Dva prolaza kroz listu, a tabela postoji samo zato što je vrednosti malo",
    why: [["Prednost", "Drugi prolaz odlučuje o svakom čvoru posebno, bez gledanja suseda."], ["Mana", "Kroz listu se hoda dvaput, a hod je ovde glavni trošak."]],
    frames({ v }) {
      const n = v.length, f = [], COUNT = ["count[index(current.val)] += 1;"];
      let ids = range(0, n);
      const c = {}, snap = (o) => f.push({ ids: [...ids], c: { ...c }, ...o });
      snap({ phase: 1, hl: ["let mut count = [0u16; 201];"], say: "Tabela ima po jedno mesto za svaku moguću vrednost od −100 do 100. Na slici su samo one koje se u listi javljaju." });
      for (let i = 0; i < n; i++) { c[v[i]] = (c[v[i]] ?? 0) + 1; snap({ phase: 1, at: i, hl: COUNT, say: i === 0 ? `Čvor ${v[0]}: njegov brojač raste sa 0 na 1. Lista se ovde samo čita.` : `Brojač za ${v[i]} je sada ${c[v[i]]}.` }); }
      snap({ phase: 2, slot: 0, hl: ["let mut slot = &mut head;"], say: n ? `Brojanje je gotovo. Drugi prolaz kreće ispočetka. ${code("slot")} je mesto u kom stoji čvor o kom se odlučuje.` : "Lista je prazna, pa nema o čemu da se odlučuje." });
      let seenOut = false, seenKeep = false;
      for (let i = 0; i < n; i++) {
        if (c[v[i]] === 1) { snap({ phase: 2, slot: i + 1, passed: i, look: v[i], hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: seenKeep ? `Brojač za ${v[i]} je 1: ostaje.` : `Brojač za ${v[i]} je 1, dakle vrednost je jedinstvena. Čvor ostaje, a ${code("slot")} prelazi na mesto iza njega.` }); seenKeep = true; }
        else { ids = ids.filter((j) => j !== i); snap({ phase: 2, slot: i + 1, hold: true, gone: i, look: v[i], hl: ["*slot = slot.take().unwrap().next;"], say: seenOut ? `I ovaj čvor ${v[i]} se izbacuje.` : `Brojač za ${v[i]} je ${c[v[i]]}, pa čvor ispada. U isto <b>mesto</b> dolazi ostatak liste. ${code("slot")} se ne pomera, jer je u njemu sada novi, još neproveren čvor.` }); seenOut = true; }
      }
      const out = ids.map((i) => v[i]);
      snap({ phase: 3, answer: out, hl: ["while let Some(current) = slot.as_deref() {"], say: out.length ? `Kraj liste. Rezultat je ${arrows(out)}.` : "Kraj liste, a u njoj nije ostao nijedan čvor. Rezultat je prazna lista." });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(["", "1. prebroj", "2. izbaci ponovljene", "gotovo"][f.phase])];
      m.push(...row(v, f.ids, 90, (i) => (f.phase === 3 ? "found" : f.phase === 1 ? (i === f.at ? "active" : i < f.at ? "seen" : "idle") : i < f.slot ? "found" : "idle")));
      if (f.phase === 2) m.push(spot("slot", f.slot, n, 76, "slot"));
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 154, v[f.gone], "compare"));
      const keys = [...new Set(v)], S = 66, left = W / 2 - (keys.length * S - 16) / 2;
      if (keys.length) m.push(label("c", 214, "count"));
      keys.forEach((k, p) => m.push(mark.cell("c" + k, left + p * S, 222, 50, 40, f.c[k] ?? 0, { size: 18, sub: k, state: f.phase === 1 && v[f.at] === k ? "active" : f.phase === 2 && f.look === k ? (f.c[k] === 1 ? "found" : "compare") : "idle" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zadatak pita koliko se puta vrednost javlja. Najdirektniji put je da se to prebroji, pa da se prema brojaču odluči. To je ${concept("prebrojavanje", "prebrojavanje")}, sa tabelom umesto heš tabele, jer je mogućih vrednosti samo 201.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog prolaza ${code("count")} za svaku vrednost sadrži tačan broj čvorova. Drugi prolaz zadržava čvor samo ako je taj broj 1, a to je doslovno uslov zadatka. O redosledu se nigde ne govori, pa dokaz važi i za nesortiranu listu.</p>`],
      ["Kako vrednost postaje indeks", `
        <p>Indeks ne sme da bude negativan, a vrednosti idu od −100. Dodavanjem 100 svaka dobije svoje mesto od 0 do 200. Vidi ${concept("direktno-adresiranje", "Direktno adresiranje")}. Ako bi vrednost bila van opsega, Rust bi prekinuo program, umesto da tiho upiše u tuđu memoriju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, za 300 čvorova 600 koraka. Uz to i pražnjenje tabele na početku, što se oseti samo kod sasvim kratkih lista.</p>
        <p><b>Memorija, O(k)</b>, gde je k broj mogućih vrednosti. Za 201 brojač od po dva bajta to je 402 bajta, bez obzira na dužinu liste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Brojač je ${code("u16")}. Najveći mogući broj je 300, a to u ${code("u8")} ne staje.</li>
        <li>${code("while let Some(current) = slot.as_deref()")} pozajmi čvor samo za čitanje. Posle uslova ${code("current")} više nije potreban, pa je izmena kroz ${code("slot")} dozvoljena.</li>
        <li>${code("*slot = slot.take().unwrap().next")} prvo izvadi čvor, pa iz njega uzme ostatak. Pošto se iz čvora premešta samo polje ${code("next")}, on se odmah zatim oslobodi.</li>
        <li>${code("unwrap")} ne može da prekine program, jer je uslov petlje upravo potvrdio da čvor postoji.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Reši prvu grupu, ostatak prepusti", height: 290, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Jedan poziv se bavi jednom grupom. Potroši je celu, pozove samog sebe za ostatak, i na kraju odluči da li prvi čvor grupe ostaje.",
    pro: "Početak liste nije poseban slučaj, jer ga svaki poziv sam vraća", con: "Svaka grupa drži jedan poziv na steku",
    why: [["Prednost", "Poziv vraća početak svoje liste, pa je svejedno da li je prvi čvor nestao."], ["Mana", "Lista bez ponavljanja daje onoliko poziva koliko ima čvorova."]],
    frames({ v }) {
      const n = v.length, f = [], open = [];
      let ids = range(0, n), depth = 0, i = 0, first = true, firstPair = true;
      const snap = (o) => f.push({ ids: [...ids], open: [...open], depth, ...o });
      while (i < n) {
        depth++;
        snap({ at: i, hl: ["let mut node = list?;", "let mut rest = node.next.take();"], say: first ? `Prvi poziv dobija celu listu i odvaja njen prvi čvor, ${v[0]}, od ostatka.` : `${depth}. poziv dobija ono što je iza prethodne grupe. Njegov prvi čvor je ${v[i]}.` });
        first = false;
        const j = past(v, i);
        for (let k = i + 1; k < j; k++) { ids = ids.filter((x) => x !== k); snap({ at: i, gone: k, hl: ["while let Some(copy) = rest.take_if(|next| next.val == node.val) {", "rest = copy.next;", "repeated = true;"], say: firstPair ? `Ostatak počinje istom vrednošću, ${v[k]}. Taj čvor se odmah oslobađa, i pamti se da prvi čvor nije bio sam.` : `Još jedan čvor ${v[k]} iz iste grupe.` }); firstPair = false; }
        open.push({ i, rep: j - i > 1 });
        snap({ at: i, hl: ["let rest = go(rest);"], say: j - i > 1 ? `Grupa je potrošena. Čvor ${v[i]} će i sam ispasti, ali se prvo reši ostatak.` : `Iza ${v[i]} ${j < n ? `je ${v[j]}, druga vrednost` : "nema ničega"}, pa je ovaj čvor jedini. Sačekaće da se reši ostatak.` });
        i = j;
      }
      snap({ bottom: true, answer: n ? undefined : [], hl: ["let mut node = list?;"], say: n ? `Ostatak je prazan, pa ${code("?")} vrati ${code("None")}. Pozivi se sada zatvaraju, od poslednjeg.` : `Lista je prazna, pa ${code("?")} odmah vrati ${code("None")}.` });
      if (!n) return f;
      let back = [], retKeep = true, retDrop = true;
      while (open.length) {
        const { i: at, rep } = open.pop(); depth--;
        if (rep) { ids = ids.filter((x) => x !== at); snap({ gone: at, back: [...back], hl: ["return rest;"], say: retDrop ? `Grupa ${v[at]} je imala više čvorova, pa poziv vraća samo ostatak. Poslednji čvor grupe se oslobađa.` : `I grupa ${v[at]} nestaje cela: vraća se samo ostatak.` }); retDrop = false; }
        else { back = [at, ...back]; snap({ at, back: [...back], hl: ["node.next = rest;", "Some(node)"], say: retKeep ? `Čvor ${v[at]} je bio sam, pa ostaje. Iza njega se zakači rešen ostatak.` : `${v[at]} ostaje i dolazi ispred ${back.length > 1 ? v[back[1]] : "kraja liste"}.` }); retKeep = false; }
      }
      const out = ids.map((x) => v[x]);
      snap({ done: true, answer: out, hl: ["go(head)"], say: out.length ? `Prvi poziv je vratio ${arrows(out)}.` : "Prvi poziv je vratio praznu listu: nijedna vrednost nije bila sama." });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, waiting = new Map(f.open.map((o) => [o.i, o.rep]));
      const m = [counter(f.done ? "gotovo" : `otvorenih poziva: ${f.depth}`)];
      m.push(...row(v, f.ids, 90, (i) => (f.done || f.back?.includes(i) ? "found" : i === f.at ? "active" : waiting.has(i) ? "seen" : "idle")));
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 160, v[f.gone], "compare"), mark.text("drop", mid(f.gone, n), 224, "višak", { anchor: "middle", cls: "label", size: 14 }));
      f.open.forEach((o, k) => m.push(mark.text("w" + o.i, mid(o.i, n), 152 + (f.gone === o.i ? 100 : 0), `${k + 1}. ${o.rep ? "ispada" : "ostaje"}`, { anchor: "middle", cls: "label", size: 13 })));
      return [...m, ...(f.open.length ? below("ispod čvora: redni broj poziva koji čeka i njegova odluka", 268).map((t) => ({ ...t, cls: "label", size: 14 })) : [])];
    },
    article: [
      ["Ideja", `
        <p>Prva grupa liste se može rešiti bez gledanja dalje od nje. Ono iza nje je opet sortirana lista, samo kraća, dakle isti zadatak. Na kraju se spoje dva rezultata: prvi čvor, ako ostaje, i rešen ostatak.</p>`],
      ["Zašto je tačno", `
        <p>Unutrašnja petlja odnese sve čvorove sa vrednošću prvog, jer su u sortiranoj listi svi odmah iza njega. Zato ostatak nema nijedan takav čvor, i njegovo rešenje ne zavisi od prve grupe. Ako je grupa imala jedan čvor, on po pravilu ostaje, a ako je imala više, ne ostaje nijedan.</p>`],
      ["Zašto ovde ne treba čuvar", `
        <p>Nezgoda sa početkom liste nastaje kad neko spolja drži referencu na čvor koji nestane. Rekurzivna funkcija ne drži ništa: ona <b>vraća</b> početak nove liste, a pozivalac ga upiše gde treba. Ako je prvi čvor nestao, vrati se neki drugi, i niko ne primeti razliku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom odvoji i najviše jednom uporedi sa prvim iz grupe.</p>
        <p><b>Memorija, O(n)</b> u najgorem slučaju, kad su sve vrednosti različite. Tada je otvoreno onoliko poziva koliko ima čvorova, ovde najviše 201, jer različitih vrednosti nema više. Duga grupa ne košta ništa, jer se troši u petlji, a ne u pozivima. Vidi ${concept("rekurzija", "Rekurzija")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let rest = go(rest)")} pravi novu promenljivu istog imena. Stara je predata funkciji, pa se više ne može greškom upotrebiti.</li>
        <li>${concept("take-if", "take_if")} je kratak zapis za „uzmi, ali samo ako je iz iste grupe“.</li>
        <li>Kod ${code("return rest")} čvor ${code("node")} izlazi iz opsega i oslobađa se sam.</li></ul>`],
    ],
  };

  // ---------- 3. čuvar ----------
  const guard = {
    id: "cuvar", tab: "3. Čuvar na početku", name: "Čuvar na početku", file: "guard_node", title: "Nov red iza lažnog čvora", height: 330, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Lista se rastavlja čvor po čvor. Oni koji ostaju kače se iza <b>čuvara</b>, lažnog čvora koji postoji samo da bi „poslednji čvor“ uvek nešto značilo.",
    pro: "Uobičajen obrazac u svim jezicima, i bez ijednog unwrap", con: "Svaki čvor se otkači i ponovo zakači, i kad se ništa ne izbacuje",
    why: [["Prednost", "Prvi čvor rezultata se dodaje istim redom koda kao i svi ostali."], ["Zamka", "Vraća se <code>guard.next</code>, a ne sam čuvar."]],
    frames({ v }) {
      const n = v.length, f = [];
      let i = 0, kept = [], firstPair = true, firstKeep = true, firstDrop = true;
      const snap = (o) => f.push({ from: i, kept: [...kept], ...o });
      snap({ hl: ["let mut guard = ListNode::new(0);", "let mut last = &mut guard;"], say: `Rezultat je prazan, ali ${code("last")} ipak ima na šta da pokaže: na čuvara. Bez njega bi dodavanje prvog čvora bilo poseban slučaj.` });
      while (i < n) {
        const at = i; i++;
        snap({ node: at, hl: ["head = node.next.take();"], say: at === 0 ? `Prvi čvor, ${v[0]}, se odvaja od ostatka. ${code("head")} sada počinje sledećim čvorom.` : `Sledeći na redu je ${v[at]}.` });
        const j = past(v, at);
        while (i < j) { const g = i; i++; snap({ node: at, gone: g, rep: true, hl: ["while let Some(copy) = head.take_if(|next| next.val == node.val) {", "repeated = true;"], say: firstPair ? `Ostatak počinje istom vrednošću, pa se i taj čvor vadi. ${code("repeated")} pamti da ${v[at]} nije bio sam.` : `I ovo je ${v[g]}. Grupa se troši do kraja, ma koliko bila duga.` }); firstPair = false; }
        if (j - at > 1) { snap({ gone: at, hl: ["if !repeated {"], say: firstDrop ? `${code("repeated")} je tačno, pa ni sam čvor ${v[at]} ne ide u rezultat. Na kraju kruga se oslobađa.` : `Ni od grupe ${v[at]} ne ostaje ništa.` }); firstDrop = false; }
        else { kept.push(at); snap({ added: at, hl: ["last = last.next.insert(node);"], say: firstKeep ? `Čvor ${v[at]} je bio sam. ${code("insert")} ga upiše iza poslednjeg i vrati referencu na njega, pa je on novi ${code("last")}.` : `${v[at]} je sam, pa ide iza ${v[kept.at(-2)]}.` }); firstKeep = false; }
      }
      const out = kept.map((x) => v[x]);
      snap({ done: true, answer: out, hl: ["guard.next"], say: out.length ? `Ulaz je potrošen. Vraća se sve <b>iza</b> čuvara: ${arrows(out)}. Sam čuvar nestaje na kraju funkcije.` : `Ulaz je potrošen, a iza čuvara nema ničega. ${code("guard.next")} je ${code("None")}, dakle prazna lista, i to bez posebnog uslova.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : `u rezultatu: ${f.kept.length}`), label("h", 52, "head"), label("r", 238, "rezultat")];
      m.push(...row(v, range(f.from, n), 60));
      if (f.node != null) m.push(node("a" + f.node, X(f.node, n), 146, v[f.node], f.rep ? "compare" : "active"), mark.text("cur", mid(f.node, n), 138, "node", { anchor: "middle", cls: "strong", size: 15 }));
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 146, v[f.gone], "compare"));
      // Čuvar zauzima prvo mesto, pa je rezultat pomeren za jedno.
      const len = n + 1, at = (k) => X(k, len), y = 250;
      m.push(mark.cell("guard", at(0), y, CW, CH, "čuvar", { size: 13, state: f.kept.length ? "dim" : "ghost" }));
      f.kept.forEach((i, k) => { m.push(node("a" + i, at(k + 1), y, v[i], f.done || i === f.added ? "found" : "seen"), mark.link("g" + i, at(k) + CW + 4, y + CH / 2, at(k + 1) - 5, y + CH / 2, { arrow: true })); });
      if (!f.done) m.push(mark.text("last", at(f.kept.length) + CW / 2, y + CH + 20, "last", { anchor: "middle", cls: "strong", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se iz liste vadi ono što ne valja, pravi se nova lista od onoga što valja. Čvorovi se ne kopiraju, nego premeštaju. Za dodavanje na kraj treba znati koji je čvor poslednji, a dok je rezultat prazan, takvog nema. ${concept("cuvar-na-pocetku-liste", "Čuvar")} popuni tu prazninu.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga ${code("head")} počinje novom grupom, a iza čuvara su tačno jedinstvene vrednosti iz svih ranijih grupa. Krug potroši celu grupu i doda njen čvor samo ako je bio jedini. Zato tvrdnja važi i posle kruga, a kad je ${code("head")} prazan, važi za celu listu.</p>`],
      ["Kako isto izgleda u drugim jezicima", `
        <p>Tamo se lista obično ne rastavlja. Čuvar se zakači ispred ulazne liste, pokazivač ${code("previous")} stoji na poslednjem zadržanom čvoru, a drugi ide napred do kraja grupe. U Rustu bi to bile dve reference u istu listu, od kojih jedna menja, i kompajler to ne dozvoljava. Rastavljanjem na dve liste, ulaz i rezultat, svaka referenca ima svoju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom odvoji, i jednom ili zakači ili oslobodi. Za 300 čvorova je to 300 odvajanja.</p>
        <p><b>Memorija, O(1).</b> Čuvar je jedan čvor, i stoji na steku, pa ni za njega nema zauzimanja memorije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("last.next.insert(node)")} vraća referencu na upravo upisan čvor, pa se odmah prelazi na njega. Vidi ${concept("option-insert", "Option::insert")}.</li>
        <li>${code("last")} je referenca na ${code("ListNode")}, a ${code("insert")} daje referencu na ${code("Box&lt;ListNode&gt;")}. Kompajler je sam pretvori.</li>
        <li>Red ${code("head = node.next.take()")} dolazi odmah posle ${code("while let Some(mut node) = head")}, koji je ${code("head")} ispraznio. Petlja je ispravna samo zato što se u istom krugu u njega nešto upiše.</li>
        <li>${code("guard.next")} na kraju preuzme listu iz čuvara. Dozvoljeno je jer se ${code("last")} više ne koristi.</li></ul>`],
    ],
  };

  // ---------- 4. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "4. Mesto umesto čvora", name: "Mesto umesto čvora", file: "in_place", best: true, technique: ["In-place modification"], title: "Na mesto grupe dolazi ono iza nje", height: 290, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Pamti se <b>mesto</b> u kom stoji čvor, a ne čvor: prvo je to <code>head</code>, a kasnije polje <code>next</code>. Kroz mesto može da se izbaci i prvi čvor, pa čuvar ne treba.",
    pro: "Čvorove koji ostaju samo pročita, a početak liste nije poseban slučaj", con: "Traži razumevanje reference na <code>Option</code>, i jedan <code>unwrap</code>",
    why: [["Prednost", "Kad nema ponavljanja, u listi se ne upiše ništa."], ["Zamka", "Posle izbačene grupe mesto se ne pomera: u njemu je sada početak sledeće."]],
    frames({ v }) {
      const n = v.length, f = [];
      let ids = range(0, n), i = 0, firstOut = true, firstKeep = true, firstGroup = true;
      const snap = (o) => f.push({ ids: [...ids], ...o });
      snap({ slot: 0, hl: ["let mut slot = &mut head;"], say: n ? `${code("slot")} je na početku mesto ${code("head")}, u kom stoji ${v[0]}.` : `${code("slot")} je mesto ${code("head")}, a u njemu nema čvora.` });
      while (i < n) {
        const j = past(v, i);
        if (j - i > 1) {
          snap({ slot: i, look: [i, i + 1], text: `${v[i]} = ${v[i + 1]}`, hl: ["if node.next.as_ref().is_some_and(|next| next.val == val) {"], say: firstGroup ? `Sledeći čvor ima istu vrednost, ${v[i]}. Dakle, ovde počinje grupa, i izbacuje se cela, zajedno sa prvim čvorom.` : `Nova grupa: ${v[i]}.` });
          firstGroup = false;
          for (let k = i; k < j; k++) {
            ids = ids.filter((x) => x !== k);
            const nx = k + 1 < n ? v[k + 1] : null;
            snap({ slot: k + 1, gone: k, hl: ["while let Some(copy) = slot.take_if(|first| first.val == val) {", "*slot = copy.next;"], say: firstOut ? `${code("take_if")} izvadi čvor iz mesta, a u isto mesto se upiše ostatak liste. ${i === 0 ? `Pošto je to mesto ${code("head")}, promenio se i početak liste, bez posebnog koda.` : `Promenila se samo veza čvora ${v[ids.filter((x) => x < k).at(-1)]}.`}` : k === j - 1 ? `${j - i > 2 ? `I ${j - i}. po redu ispada, pa neparan broj nije problem. ` : ""}${nx === null ? "Iza grupe nema ničega." : `U mestu je sada ${nx}, i petlja staje.`}` : `U mestu je opet ${v[k]}, pa i on ispada.` });
            firstOut = false;
          }
        } else {
          snap({ slot: i + 1, text: j < n ? `${v[i]} ≠ ${v[j]}` : `iza ${v[i]} je None`, hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: firstKeep ? `Iza ${v[i]} ${j < n ? `je ${v[j]}, druga vrednost` : "nema čvora"}, pa je ${v[i]} jedini i ostaje. ${code("slot")} prelazi na njegovo polje ${code("next")}.` : `${v[i]} je jedini, pa ostaje.` });
          firstKeep = false;
        }
        i = j;
      }
      const out = ids.map((x) => v[x]);
      snap({ done: true, answer: out, hl: ["while let Some(node) = slot.as_deref() {"], say: out.length ? `U mestu nema čvora, pa petlja staje. Rezultat je ${arrows(out)}.` : `Mesto ${code("head")} je prazno. Rezultat je prazna lista.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : `izbačeno: ${n - f.ids.length}`)];
      m.push(...row(v, f.ids, 90, (i) => (f.done ? "found" : f.look?.includes(i) ? "compare" : i === f.slot ? "active" : i < f.slot ? "found" : "idle"), { fresh: (i) => f.gone != null && i < f.slot && i === Math.max(-1, ...f.ids.filter((x) => x < f.slot)) }));
      if (!f.done) m.push(spot("slot", f.slot, n, 76, "slot"));
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 160, v[f.gone], "compare"), mark.text("drop", mid(f.gone, n), 224, "copy", { anchor: "middle", cls: "label", size: 14 }));
      return [...m, ...below(f.text, 262)];
    },
    article: [
      ["Ideja", `
        <p>Čvor se iz povezane liste izbacuje tako što se promeni ono što na njega pokazuje. To je ili ${code("head")}, ili ${code("next")} prethodnog čvora. Oba su istog tipa, ${code("Option&lt;Box&lt;ListNode&gt;&gt;")}. Ako se pamti referenca na <b>to</b>, a ne na čvor, razlika između početka i sredine liste nestaje.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga su svi čvorovi ispred mesta ${code("slot")} jedinstvene vrednosti, a u mestu počinje nova grupa. Ako je sledeći čvor isti, cela grupa nestane i u mestu je početak sledeće, pa se tvrdnja nije promenila. Ako nije, čvor je jedini, ostaje, i mesto se pomera iza njega. Svaki krug reši tačno jednu grupu, pa petlja mora da stane.</p>`],
      ["Mesto ili čuvar", `
        <p>Oba rešavaju isti problem: kako promeniti vezu ispred prvog čvora. ${concept("cuvar-na-pocetku-liste", "Čuvar")} doda izmišljen čvor, pa „ispred“ postoji. Referenca na mesto ne dodaje ništa, nego primeti da veza ispred prvog čvora već postoji, i zove se ${code("head")}.</p>
        <p>U jeziku C je to pokazivač na pokazivač, i smatra se naprednim trikom. U Rustu je prirodan zapis, a kompajler čuva od grešaka koje bi se u C-u lako napravile.</p>`],
      ["Zašto postoje dve odvojene provere", `
        <p>Uslov ${code("if")} proverava da li grupa ima bar dva čvora, dakle gleda čvor <b>i</b> sledeći. Petlja posle toga gleda samo čvor u mestu. Kad bi postojala samo petlja, izbacila bi i jedinstvene vrednosti. Ako bi postojao samo uslov, od svake grupe bi ostao poslednji čvor: kad su svi ostali izbačeni, on izgleda kao jedini.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor ili ispadne ili ostane iza mesta, i oboje se desi jednom. Za 300 čvorova je to 300 takvih odluka.</p>
        <p><b>Memorija, O(1).</b> Jedna referenca i jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("slot")} je ${code("&mut Option&lt;Box&lt;ListNode&gt;&gt;")}. Dodela ${code("slot = …")} menja to kuda se gleda, a ${code("*slot = …")} menja samu listu. Vidi ${concept("mut-option", "&mut Option")}.</li>
        <li>Vrednost se prepiše u ${code("val")}. Da se u petlji koristi ${code("node.val")}, referenca ${code("node")} bi i dalje držala listu pozajmljenom, pa izmena ne bi bila dozvoljena.</li>
        <li>Zašto ${code("as_mut().unwrap()")}, kad je čvor već u ruci? ${code("node")} je referenca samo za čitanje. Kad bi se odmah tražila promenljiva, kompajler bi je smatrao pozajmljenom i u prvoj grani, gde se menja ${code("*slot")}. To je poznato ograničenje trenutne provere pozajmica.</li>
        <li>${concept("take-if", "take_if")} spaja proveru i vađenje, pa u petlji ${code("unwrap")} ne treba.</li></ul>`],
    ],
  };

  LC.start({
    number: 82, title: "Remove Duplicates from Sorted List II", difficulty: "Srednje", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste su retke; za nizove važi kartica o duplikatima",
      summary: "Iz sortirane povezane liste izbaci svaku vrednost koja se ponavlja.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Dummy head node", "Direct addressing", "Appending to a list tail", "In-place modification", "Counting", "Recursion"],
      structures: ["Array", "Linked list"],
      rust: ["as_mut and as_ref", "is_some_and and is_none_or", "&mut Option", "? operator", "Option<Box<T>>", "Option::insert", "take", "take_if", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 22 }],
      presets: [
        { label: "Grupa na početku, i tri ista", values: { v: "1, 1, 2, 3, 3, 3, 5" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 3, 4, 4, 5" } },
        { label: "LeetCode 2", values: { v: "1, 1, 1, 2, 3" } },
        { label: "Ništa ne ostaje", values: { v: "4, 4, 6, 6, 6" } },
        { label: "Bez ponavljanja", values: { v: "-5, 0, 2, 9" } },
        { label: "Prazna lista", values: { v: "" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100) throw new Error(`lista: „${t}“ nije broj od −100 do 100.`); return +t; });
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        if (v.some((x, i) => i && x < v[i - 1])) throw new Error("lista mora da bude sortirana.");
        return { v };
      },
      random: (rnd) => {
        const spread = 1 + Math.floor(rnd() * 14);
        return { v: Array.from({ length: Math.floor(rnd() * 8) }, () => Math.floor(rnd() * spread) - 5).sort((a, b) => a - b) };
      },
      /** Nezavisno od scena: vrednost ostaje ako su joj prvo i poslednje mesto isto. */
      valid({ v }, ans) {
        const want = v.filter((x) => v.indexOf(x) === v.lastIndexOf(x));
        return ans.length === want.length && String(ans) === String(want);
      },
    },
    scenes: [task, table, recursive, guard, inPlace],
    compare: {
      nLabel: "dužina liste",
      layouts: [["mixed", "grupe od 1 do 3"], ["distinct", "sve različito"], ["long", "grupe od dvadesetak"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačiju listu. Oslobađanje izbačenih čvorova se meri, a oslobađanje rezultata ne. Različitih vrednosti ima najviše 201, pa raspored „sve različito“ staje na 200.",
      verdictTitle: "Izabrano: mesto umesto čvora",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, us = (v) => num(Math.round(v / 10) / 100);
        const m = at("mixed", 300), d = at("distinct", 200), g = at("long", 300);
        const names = { count_table: "prebrojavanje", recursive: "rekurzija", guard_node: "čuvar" }, kinds = { mixed: "kratke grupe", distinct: "sve različito", long: "duge grupe" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.in_place * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${num(Math.round(r[s]))} prema ${num(Math.round(r.in_place))} ns`)));
        return `<p>Svako rešenje je linearno, pa odlučuje koliko se toga upisuje. Ovo ne dira čvorove koji ostaju, ne traži tabelu ni stek, i ne pravi čuvara. Kad su sve vrednosti različite, 200 čvorova pređe za ${us(d.in_place)} µs.</p>
        <ul><li><b>Zašto ne čuvar:</b> za kratke grupe je praktično isto (${us(m.guard_node)} prema ${us(m.in_place)} µs za 300 čvorova). Razlika se vidi kad se malo izbacuje: za 200 različitih traje ${x(d.guard_node, d.in_place)} puta duže, jer svaki čvor otkači i ponovo zakači.</li>
        <li><b>Zašto ne prebrojavanje:</b> kroz listu ide dvaput. Za 200 različitih je ${x(d.count_table, d.in_place)} puta sporije, a radi samo dok je opseg vrednosti mali.</li>
        <li><b>Zašto ne rekurzija:</b> za 200 različitih je ${x(d.recursive, d.in_place)} puta sporija i troši stack.</li>
        <li><b>Kod dugih grupa</b> se skoro svi čvorovi oslobađaju, i taj deo je svima isti, pa su razlike manje: od ${us(Math.min(g.count_table, g.recursive, g.guard_node, g.in_place))} do ${us(Math.max(g.count_table, g.recursive, g.guard_node, g.in_place))} µs za 300 čvorova.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Tri odgovora na isto pitanje", `
          <p>Suština zadatka je: kako izbaciti čvor ispred kog nema ničega? Svako rešenje odgovara drugačije.</p>
          <table><thead><tr><th>rešenje</th><th>kako menja početak liste</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>vrati nov početak, a pozivalac ga upiše</td></tr>
          <tr><td>čuvar</td><td>doda čvor ispred, pa početak više nije početak</td></tr>
          <tr><td>mesto umesto čvora</td><td>početak je mesto kao i svako drugo polje ${code("next")}</td></tr></tbody></table>
          <p>Prebrojavanje u drugom prolazu koristi isti treći odgovor, samo drugačije odlučuje ko ispada.</p>`],
        ["Zašto se razlika vidi samo kad se malo izbacuje", `
          <p>Izbacivanje čvora znači i vraćanje njegove memorije, a to je mnogo skuplje od poređenja dva broja. Kad se izbacuje većina, sva rešenja plaćaju isti veliki račun, pa je ostatak manji deo vremena. Kad nema šta da se izbaci, vidi se čist hod: izabrano rešenje tada samo čita, a ostala i upisuju, ili hodaju dvaput.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Rust, lista u tvom vlasništvu:</b> mesto umesto čvora.</li>
          <li><b>Drugi jezik ili razgovor za posao:</b> čuvar. Svi ga prepoznaju, i teško ga je pogrešiti.</li>
          <li><b>Lista nije sortirana:</b> prebrojavanje, sa heš tabelom umesto niza ako vrednosti nisu male.</li>
          <li><b>Podaci su u nizu:</b> ${concept("chunk-by", "chunk_by")} ih podeli na grupe, pa se uzmu one dužine jedan.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vrednosti u niz, pa nova lista.</b> Isto kao prvo rešenje srodnog zadatka <a href="../leetcode_0083_remove_duplicates_list/index.html#niz">83</a>. Tamo je izmereno da je pravljenje novih čvorova najskuplji deo.</li>
          <li><b>Heš tabela umesto niza brojača.</b> Varijanta prebrojavanja, potrebna tek kad opseg nije mali.</li>
          <li><b>Dva pokazivača sa čuvarom, bez rastavljanja.</b> Uobičajeno u drugim jezicima. U Rustu bi bile potrebne dve reference u istu listu. Objašnjeno uz treće rešenje.</li>
          <li><b>Rekurzija po čvoru umesto po grupi.</b> Morala bi da prenosi i prethodnu vrednost, a dublja je.</li></ul>`],
      ],
    },
  });
})();
