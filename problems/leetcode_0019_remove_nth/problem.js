// Remove Nth Node From End of List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? `<code>${d.join(" → ")}</code>` : "prazna lista");
  const without = (d, k) => d.filter((_, i) => i !== k);
  /** Mesto čvora koji se uklanja, od nule, brojano od početka. */
  const target = ({ v, n }) => v.length - n;

  // Iza poslednjeg čvora je uvek nacrtan i kraj liste, pa mesta ima jedno više.
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + 24 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  /**
   * Povezana lista sa oznakom kraja. state(i) je stanje čvora, ili null ako ga nema.
   * `out` je uklonjen čvor: spušta se ispod, a strelica prelazi preko njegovog mesta.
   */
  function list(id, v, y, state, { out = null, link = () => true, none = true } = {}) {
    const len = v.length, m = [], shown = [...v.keys()].filter((i) => state(i) != null), chain = shown.filter((i) => i !== out);
    for (const i of shown) m.push(mark.cell(id + i, X(i, len), i === out ? y + 66 : y, CW, CH, v[i], { size: 19, state: i === out ? "compare" : state(i) }));
    chain.forEach((i, k) => {
      const next = k + 1 < chain.length ? chain[k + 1] : none ? len : null;
      if (next != null && link(i)) m.push(mark.link(`${id}l${i}`, X(i, len) + CW + 4, y + CH / 2, X(next, len) - 5, y + CH / 2, { arrow: true, state: out != null && i < out && next > out ? "found" : "idle" }));
    });
    if (none) m.push(mark.cell(id + "none", X(len, len), y + 6, CW, CH - 12, "None", { size: 13, state: state(len) ?? "ghost" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Data je povezana lista i broj <code>n</code>. Ukloni n-ti čvor <b>brojano od kraja</b> i vrati početak liste.",
    frames(input) {
      const { v, n } = input, L = v.length, k = target(input), rest = without(v, k), f = [];
      f.push({ say: `Ulaz je lista ${arrows(v)} i broj <code>n = ${n}</code>. Svaki čvor zna samo za sledećeg, pa se kroz listu može ići isključivo sleva nadesno. Nazad se ne može, a ni dužina nigde nije zapisana.` });
      f.push({ count: n, say: `Brojanje kreće od kraja, i to od jedan: poslednji čvor je prvi od kraja. ${n === 1 ? `Za n = 1 se dakle uklanja baš poslednji, ${v[k]}.` : `Čvor broj ${n} od kraja je ${v[k]}.`}` });
      f.push({ count: n, hi: true, text: `${L} − ${n} = ${k}`, say: `Gledano od početka, ispred njega ${plural(k, "stoji", "stoje", "stoji")} ${nodes(k)}: dužina je ${L}, a ${L} − ${n} = ${k}. Sva rešenja na neki način dolaze do te razlike.` });
      f.push({ out: true, answer: rest, text: k ? `${v[k - 1]} → ${k + 1 < L ? v[k + 1] : "None"}` : L > 1 ? `novi početak: ${v[1]}` : "lista je prazna",
        say: `${k ? `Ukloniti čvor znači promeniti vezu <b>ispred</b> njega: čvor ${v[k - 1]} sada pokazuje na ${k + 1 < L ? v[k + 1] : "kraj liste"}.` : L > 1 ? `Uklonjen je prvi čvor, pa ispred njega nema veze koja bi se menjala. Menja se sam početak liste, i to je slučaj na kom se najčešće greši.` : "To je bio jedini čvor, pa ostaje prazna lista, <code>None</code>."} ${rest.length ? `Vraća se ${arrows(rest)}.` : ""}` });
      return f;
    },
    draw(f, input) {
      const { v } = input, L = v.length, k = target(input);
      const m = [counter(`n = ${input.n}`), ...list("a", v, 100, (i) => (i === k && f.hi ? "compare" : i < L && i >= L - (f.count ?? 0) ? "active" : i < L ? "idle" : "ghost"), { out: f.out ? k : null })];
      if (f.count) for (let i = L - f.count; i < L; i++) m.push(mark.text("c" + i, mid(i, L), 84, L - i, { anchor: "middle", cls: "strong", size: 17 }));
      if (f.count) m.push(mark.text("cl", 14, 84, "od kraja", { cls: "label", size: 14 }));
      return [...m, ...formula(285, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U redu stoji nekoliko osoba, i svaka zna samo ko je iza nje. Treba zamoliti n-tu od kraja da izađe, a onda red ponovo spojiti. Pošto se red može obići samo od početka, pitanje je kako prepoznati n-tu od kraja pre nego što se kraj uopšte vidi.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5,  n = 2   ->  1 → 2 → 3 → 5
1,                  n = 1   ->  prazna lista
1 → 2,              n = 1   ->  1</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Lista ima od 1 do 30 čvorova.</b> Nije prazna, ali posle uklanjanja može da ostane prazna.</li>
        <li><b>n je između 1 i dužine liste.</b> Traženi čvor uvek postoji, pa se to ne mora proveravati.</li>
        <li><b>Vrednosti su od 0 do 100 i smeju da se ponavljaju.</b> Zato se čvor traži po položaju, a nikako po vrednosti.</li></ul>
        <p>Uz zadatak stoji i dodatno pitanje: može li u jednom prolazu? Na to odgovara rešenje sa sporim i brzim pokazivačem, a u poređenju se vidi šta to u Rustu zaista donosi.</p>`],
      ["Zašto se gleda mesto, a ne čvor", `
        <p>Da bi čvor nestao, mora da se promeni ono što pokazuje na njega. To je polje <code>next</code> prethodnog čvora. Ko stane na samom čvoru, zakasnio je: nazad ne može.</p>
        <p>Prvi čvor nema prethodnog. U mnogim jezicima se zato ispred liste dodaje lažni čvor. U Rustu nije potreban: i promenljiva <code>head</code> i svako polje <code>next</code> istog su tipa, <code>Option&lt;Box&lt;ListNode&gt;&gt;</code>. Dovoljno je pamtiti <b>mesto</b> tog tipa, a ne sam čvor. Više o tome je na stranici <a href="../../concepts/mut-option.html">&mut Option</a>.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Uklanjanje prvog čvora.</b> Kad je n jednako dužini, menja se početak liste. Rešenje koje traži prethodni čvor tu nema šta da nađe.</li>
        <li><b>Pomeraj za jedan.</b> Brojanje od kraja kreće od 1, a indeksi od 0. Ispred traženog čvora je tačno L − n čvorova.</li>
        <li><b>Izgubljen ostatak.</b> Ako se čvor izbaci pre nego što se sačuva njegov <code>next</code>, nestaje i sve iza njega.</li></ul>`],
    ],
  };

  // ---------- 1. svi čvorovi u niz ----------
  const vector = {
    id: "niz", tab: "1. Čvorovi u nizu", name: "Čvorovi u nizu", file: "node_vector", title: "Rastavi listu u niz, pa je ponovo sastavi", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Niz ima indekse i zna svoju dužinu, pa je mesto od kraja obično oduzimanje. Čvorovi se zato prebace u niz, izbaci se jedan, i ostali se opet povežu.",
    pro: "Nema rada sa mestima u listi; svaki korak je jednostavan", con: "Sve veze se prekidaju i prave iznova zbog jedne jedine",
    why: [["Prednost", "Kad je lista u nizu, isti kod rešava i mnoge druge zadatke sa listama."], ["Mana", "Dodatna memorija i dva prolaza, iako se menja samo jedna veza."]],
    frames(input) {
      const { v, n } = input, L = v.length, k = target(input), rest = without(v, k), f = [];
      f.push({ taken: 0, hl: ["let mut nodes = Vec::new()"], say: "Pomoćni niz je na početku prazan. U njega će ući sami čvorovi, a ne kopije vrednosti: premešta se samo adresa svakog čvora." });
      for (let i = 0; i < L; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači: <code>take</code> izvadi ostatak liste iz njega i ostavi <code>None</code>. Ostatak postaje nova lista, a čvor ide u niz.` : i === L - 1 ? `I poslednji čvor, ${v[i]}, je u nizu. Lista je prazna, a niz zna da ih je ${L}.` : `Na redu je čvor ${v[i]}.` });
      f.push({ taken: L, mark: k, text: `${L} − ${n} = ${k}`, hl: ["let index = nodes.len() - n as usize"], say: `Sada je dužina poznata, pa je traženi čvor na indeksu <code>${L} − ${n} = ${k}</code>. To je ${v[k]}.` });
      f.push({ taken: L, gone: true, hl: ["nodes.remove(index)"], say: `<code>remove</code> ga izbaci iz niza, a elemente iza njega pomeri za jedno mesto ulevo.${k + 1 === L ? " Iza njega ovde nema nikog." : ""} Izbačen čvor se odmah oslobađa.` });
      for (let i = rest.length - 1; i >= 0; i--) f.push({ taken: L, gone: true, built: i, hl: ["node.next = head;", "head = Some(node);"], say: i === rest.length - 1 ? `Povezuje se od poslednjeg. <code>pop</code> daje ${rest[i]}, i iza njega je kraj liste. Redosled od kraja je zgodan jer svaki čvor odmah dobije gotov ostatak.` : i === 0 ? `Poslednji izlazi ${rest[0]} i postaje početak liste.` : `Čvor ${rest[i]} pokazuje na do sada sastavljen deo i postaje njegov početak.` });
      f.push({ taken: L, gone: true, built: 0, done: true, answer: rest, hl: ["nodes.pop()"], say: `Niz je prazan, a vraća se ${arrows(rest)}. ${nodes(L)} ${plural(L, "je otkačen", "su otkačena", "je otkačeno")}, a ${rest.length} ponovo ${plural(rest.length, "povezan", "povezana", "povezano")}, zbog jedne veze.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, L = v.length, k = target(input), rest = [...v.keys()].filter((i) => i !== k), m = [];
      m.push(counter(f.built != null ? "3. poveži čvorove od kraja" : f.mark != null || f.gone ? "2. izbaci jedan iz niza" : "1. otkači čvorove"), label("l1", 96, "head"), label("l2", 206, "nodes"), label("l3", 306, "lista"));
      m.push(...list("a", v, 68, (i) => (i < L ? (i >= f.taken ? "idle" : "ghost") : "ghost"), { link: (i) => i >= f.taken }));
      // Niz: čvorovi bez veza, stisnuti jedan uz drugi.
      const S = 54, x = (i) => X(0, L) + i * S, popped = (i) => f.built != null && rest.indexOf(i) >= f.built;
      let at = 0;
      for (let i = 0; i < f.taken; i++) {
        if (f.gone && i === k) continue;
        if (!popped(i)) m.push(mark.cell("v" + i, x(at), 178, CW, CH, v[i], { size: 19, sub: at, state: i === f.mark ? "compare" : i === f.at ? "active" : "seen" }));
        at++;
      }
      if (f.built != null) {
        const r = rest.map((i) => v[i]), len = r.length;
        r.forEach((val, i) => {
          if (i < f.built) return;
          const px = X(i, L);
          m.push(mark.cell("r" + i, px, 278, CW, CH, val, { size: 19, state: f.done || i === f.built ? "found" : "idle" }), mark.link("rl" + i, px + CW + 4, 300, X(i + 1, L) - 5, 300, { arrow: true, state: "idle" }));
        });
        m.push(mark.cell("rnone", X(len, L), 284, CW, CH - 12, "None", { size: 13, state: "ghost" }));
      }
      return [...m, ...formula(370, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Lista je nezgodna jer do čvora vodi samo jedan put i jer ne zna svoju dužinu. Niz nema nijednu od tih mana. Ako se čvorovi premeste u <code>Vec</code>, n-ti od kraja je na indeksu <code>len − n</code>, i izbacuje se jednim pozivom.</p>
        <p>Zatim se od niza opet pravi lista. Ide se od poslednjeg čvora ka prvom, jer je ostatak liste tada uvek već gotov.</p>`],
      ["Zašto je tačno", `
        <p>Redosled čvorova u nizu je isti kao u listi. Izbacivanje jednog ne menja redosled ostalih. Pri povezivanju svaki čvor dobija vezu ka onom koji je u nizu odmah iza njega, pa je lista na kraju ista kao početna, samo bez jednog čvora.</p>
        <p>Prvi i poslednji čvor nisu posebni slučajevi. Ako niz posle izbacivanja ostane prazan, petlja se ne izvrši nijednom i <code>head</code> ostaje <code>None</code>.</p>`],
      ["Niz čvorova ili niz vrednosti", `
        <p>Moglo bi da se prepišu samo brojevi, pa da se na kraju napravi sasvim nova lista. To bi za svaki čvor tražilo novo zauzimanje memorije. Ovde se premeštaju <code>Box</code>-ovi, dakle adrese, a čvorovi ostaju gde jesu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n ovde dužina liste. Svaki čvor se jednom otkači i jednom poveže, a <code>remove</code> u najgorem slučaju pomeri ceo ostatak niza, što je opet najviše n.</p>
        <p><b>Memorija, O(n)</b> za niz adresa: 8 bajtova po čvoru.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>node.next.take()</code> izvadi ostatak liste, a na njegovom mestu ostavi <code>None</code>. Bez toga bi čvor u nizu i dalje bio vlasnik svega iza sebe.</li>
        <li>Petlja <code>while let Some(mut node) = head</code> preuzme vrednost iz <code>head</code>. Kompajler to dozvoljava jer se u istom krugu u <code>head</code> odmah upisuje nova.</li>
        <li><code>nodes.remove(index)</code> vraća izbačen čvor. Pošto ga niko ne prihvati, oslobađa se na kraju tog reda. U njemu je <code>next</code> već <code>None</code>, pa se ne oslobađa ništa drugo.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Siđi do kraja, pa broji pri povratku", height: 370,
    time: "O(n)", space: "O(n)",
    lead: "Od početka se ne vidi koliko čvorova ima do kraja. Ali kad se rekurzija vraća, ide se baš od kraja ka početku, i tada je brojanje prirodno.",
    pro: "Jedan silazak i jedan povratak; dužina se nigde ne računa posebno", con: "Za svaki čvor jedan poziv čeka na steku",
    why: [["Prednost", "Kod direktno kaže šta se traži: čvor koji je pri povratku n-ti."], ["Mana", "Sve veze se prekidaju i ponovo uspostavljaju, a stek raste sa dužinom liste."]],
    frames(input) {
      const { v, n } = input, L = v.length, k = target(input), rest = without(v, k), f = [];
      f.push({ deep: 0, hl: ["go(head, n).0"], say: "Funkcija <code>go</code> dobija listu, a vraća dve stvari: listu bez traženog čvora i broj čvorova u njoj. Prva je rezultat, a druga govori čvoru ispred na kom je on mestu od kraja." });
      for (let i = 0; i < L; i++) f.push({ deep: i + 1, at: i, hl: ["let (rest, after) = go(node.next.take(), n)"], say: i === 0 ? `Čvor ${v[0]} ne zna koliko ih ima iza njega. Zato svoj ostatak preda novom pozivu i čeka odgovor.` : `Ni čvor ${v[i]} to ne zna, pa i on čeka. Na steku je sada ${i + 1} ${plural(i + 1, "poziv", "poziva", "poziva")}.` });
      f.push({ deep: L, bottom: true, back: L, hl: ["return (None, 0);"], say: "Lista je prazna, i to je kraj. Iza kraja nema nijednog čvora, pa se vraćaju <code>None</code> i 0. Odavde kreće brojanje." });
      for (let i = L - 1; i >= 0; i--) {
        const pos = L - i, hit = i === k;
        f.push({ deep: i + 1, back: i, at: i, text: `${pos - 1} + 1 = ${pos}`, hl: hit ? ["let position = after + 1", "(rest, position)"] : ["let position = after + 1", "node.next = rest;"],
          say: hit ? `Čvor ${v[i]} je na mestu ${pos} od kraja, a to je baš n. On se ne vraća, nego samo ostatak iza njega. Čvor ispred zato neće ni znati da je između njih neko stajao.`
            : `Ostatak je javio da ima ${nodes(pos - 1)}, pa je ${v[i]} na mestu ${pos}. ${pos < n ? `To nije ${n}, pa` : pos === n + 1 ? "Traženi čvor je već preskočen, pa" : "Nije traženi, pa"} se čvor poveže sa dobijenim ostatkom i vrati.` });
      }
      f.push({ deep: 0, back: 0, done: true, answer: rest, hl: ["go(head, n).0"], say: `Prvi poziv je gotov. Iz para se uzima samo lista, <code>.0</code>: ${arrows(rest)}. Broj čvorova, ${L}, više nije potreban.` });
      return f;
    },
    draw(f, input) {
      const { v, n } = input, L = v.length, k = target(input), returned = (i) => f.back != null && i >= f.back, out = returned(k) ? k : null;
      const m = [counter(f.done ? "gotovo" : `poziva na steku: ${f.deep + (f.bottom ? 1 : 0)} · traži se mesto ${n}`)];
      m.push(...list("a", v, 110, (i) => (i === L ? (f.bottom ? "active" : "ghost") : f.done ? "found" : i === f.at ? (returned(i) ? "found" : "active") : i < f.deep ? "seen" : "idle"), { out, link: (i) => (f.back == null ? i >= f.deep : returned(i)) }));
      m.push(mark.text("cl", 14, 94, "od kraja", { cls: "label", size: 14 }));
      for (let i = 0; i <= L; i++) if (returned(i)) m.push(mark.text("c" + i, mid(i, L), 94, L - i, { anchor: "middle", cls: "strong", size: 17 }));
      if (f.at != null) m.push(mark.pointer("go", mid(f.at, L), out === f.at ? 226 : 162, f.back == null ? "silazak" : "povratak", { state: "active" }));
      return [...m, ...formula(335, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Povezana lista se ne može čitati unazad, ali pozivi funkcije mogu. Kad svaki čvor pozove istu funkciju za svoj ostatak, pozivi se naslažu do kraja liste. Vraćaju se obrnutim redom: prvo poslednji čvor, pa pretposlednji. To je baš redosled u kom treba brojati.</p>`],
      ["Šta funkcija obećava", `
        <p>Kod rekurzije je najvažnije tačno reći šta se vraća. Ovde je to par:</p>
        <ul><li>lista koju je funkcija dobila, ali bez n-tog čvora od kraja;</li>
        <li>koliko je čvorova ta lista imala <b>pre</b> uklanjanja.</li></ul>
        <p>Ako obećanje važi za ostatak, lako se ispuni i za celu listu. Čvor doda 1 na dobijen broj i time sazna svoje mesto od kraja. Ako je to n, vrati samo ostatak. Inače se poveže sa ostatkom i vrati sebe.</p>`],
      ["Zašto se broji pre uklanjanja", `
        <p>I kad je čvor preskočen, vraća se <code>position</code>, kao da je još tu. Kad bi se broj smanjio, čvor ispred njega bi takođe dobio mesto n, pa bi i on bio uklonjen, i tako redom do početka liste.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv za svaki čvor.</p>
        <p><b>Memorija, O(n)</b> za pozive koji čekaju. Za 30 čvorova to nije ništa, ali za listu od milion čvorova bi stek mogao da se prepuni i program bi se prekinuo. Petlje tu opasnost nemaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Some(mut node) = list else { return (None, 0); };</code> izvadi čvor, ili napusti funkciju ako ga nema. Posle tog reda <code>node</code> sigurno postoji. Vidi <a href="../../concepts/let-else.html">let else</a>.</li>
        <li><code>node.next.take()</code> predaje ostatak sledećem pozivu. Čvor je dotle bez ostatka, i dobija nov kad se poziv vrati.</li>
        <li>Grana <code>(rest, position)</code> čvor ne pominje. On je lokalna promenljiva, pa se na izlazu iz funkcije sam oslobađa.</li></ul>`],
    ],
  };

  // ---------- 3. spori i brzi ----------
  const fastSlow = {
    id: "spori_brzi", tab: "3. Spori i brzi", name: "Spori i brzi pokazivač", file: "fast_slow", title: "Dva pokazivača na stalnom razmaku", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Brzi pokazivač krene n koraka ranije. Zatim idu zajedno, pa kad brzi stigne do kraja, spori je na n-tom mestu od kraja. Dužina liste se nikad ne sazna.",
    pro: "Poznat i lep postupak; lista se pređe bez prethodnog brojanja", con: "U bezbednom Rustu dva pokazivača ne mogu deliti listu koja se menja, pa treba kopija",
    why: [["Prednost", "Razmak nosi podatak o kraju, pa nema ni niza ni računanja dužine."], ["Cena", "Kopija cele liste: novo zauzimanje memorije za svaki čvor."]],
    frames(input) {
      const { v, n } = input, L = v.length, k = target(input), rest = without(v, k), f = [];
      f.push({ hl: ["let copy = head.clone()"], say: "Spori pokazivač na kraju menja listu, pa drži promenljivu referencu. Dok ona postoji, Rust ne dozvoljava nijednu drugu referencu na istu listu. Zato se pravi <b>kopija</b>, i brzi ide po njoj. Obe liste su iste dužine, pa je svejedno po kojoj se broji." });
      f.push({ fast: 0, hl: ["let mut fast = &copy"], say: "Brzi pokazivač kreće od početka kopije. Spori još čeka." });
      for (let i = 1; i <= n; i++) f.push({ fast: i, gap: i, hl: ["fast = &fast.as_ref().unwrap().next"], text: `razmak ${i}${i < n ? ` od ${n}` : ""}`, say: i === n ? `Brzi je odmakao ${n} ${plural(n, "korak", "koraka", "koraka")}. To je tačno onoliko koliko je traženi čvor udaljen od kraja.${n === L ? " Ovde je time već stigao do kraja liste, pa spori neće ni krenuti." : ""}` : i === 1 ? "Brzi ide sam, jedan po jedan čvor. Sme bez provere, jer zadatak garantuje da čvorova ima bar n." : "Još jedan korak." });
      f.push({ fast: n, slow: 0, gap: n, text: `razmak ${n}`, hl: ["let mut slow = &mut head"], say: "Sada i spori staje na početak, ali prave liste. On pamti <b>mesto</b> u kom čvor stoji: na početku je to <code>head</code>, a kasnije polje <code>next</code> prethodnog čvora." });
      for (let i = 1; i <= k; i++) f.push({ fast: n + i, slow: i, gap: n, text: `razmak ${n}`, hl: ["fast = &node.next;", "slow = &mut slow.as_mut().unwrap().next"], say: i === 1 ? `Oba idu za po jedan čvor, pa razmak ostaje ${n}.${n + i === L ? " Brzi je već stigao do kraja." : ""}` : n + i === L ? `Brzi je stigao do kraja liste. Spori je za njim ${n} ${plural(n, "mesto", "mesta", "mesta")}, dakle baš na čvoru ${v[k]}.` : "Oba idu dalje, a razmak je isti." });
      f.push({ fast: L, slow: k, out: true, answer: rest, hl: ["*slow = slow.take().and_then(|node| node.next)"], say: `<code>take</code> vadi čvor ${v[k]}, a na njegovo mesto se upisuje ono što je bilo iza njega. ${k ? `Čvor ${v[k - 1]} zato sada pokazuje na ${k + 1 < L ? v[k + 1] : "kraj"}.` : "Pošto je to mesto bio sam početak liste, menja se <code>head</code>, i poseban slučaj nije potreban."} Vraća se ${arrows(rest)}, a kopija se oslobađa.` });
      return f;
    },
    draw(f, input) {
      const { v, n } = input, L = v.length, k = target(input), m = [counter(`n = ${n}`), label("l1", 98, "copy"), label("l2", 216, "head")];
      m.push(...list("c", v, 70, (i) => (i === f.fast ? "compare" : "idle")));
      m.push(...list("a", v, 188, (i) => (i === f.slow && !f.out ? "active" : i === L ? "ghost" : f.out ? "found" : "idle"), { out: f.out ? k : null }));
      if (f.fast != null) m.push(mark.pointer("fast", mid(f.fast, L), 122, "fast", { state: "compare" }));
      if (f.slow != null && !f.out) m.push(mark.pointer("slow", mid(f.slow, L), 240, "slow", { state: "active" }));
      if (f.gap && !f.out) m.push(mark.link("gap", mid(f.slow ?? 0, L), 166, mid(f.fast, L), 166, { state: "compare" }));
      return [...m, ...formula(368, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zamisli štap dužine n. Jedan kraj drži brzi, a drugi spori pokazivač. Štap se vuče duž liste dok prednji kraj ne udari u njen kraj. Zadnji kraj je tada tačno n mesta od kraja, kakva god da je dužina liste.</p>
        <p>To je jedan oblik opštijeg postupka sa dva pokazivača koji idu istim putem, opisanog na stranici <a href="../../concepts/spori-i-brzi-pokazivac.html">Spori i brzi pokazivač</a>.</p>`],
      ["Zašto je u Rustu teško", `
        <p>U jezicima sa slobodnim pokazivačima oba pokazuju na istu listu, i kod je kratak. Rust traži da važi jedno od dva: ili mnogo referenci koje samo čitaju, ili tačno jedna koja menja. Spori mora da menja, a brzi čita čvorove <b>iza</b> njega, dakle baš onaj deo koji spori drži.</p>
        <p>Kompajler ne može da zna da spori neće dirati taj deo pre nego što brzi završi. Zato odbija program koji bi u ovom slučaju radio ispravno. Ostaju tri izlaza:</p>
        <ul><li><b>Kopija liste</b>, kao ovde. Bezbedno i kratko, ali se plaća memorijom i vremenom.</li>
        <li><b>Blok <code>unsafe</code></b> sa običnim pokazivačem. Nema kopije, ali ispravnost garantuje onaj ko je kod napisao, a ne kompajler.</li>
        <li><b>Razdvajanje čitanja i izmene.</b> Prvo se referencom za čitanje sazna gde treba stati, a zatim se drugom, za izmenu, tamo dođe. To je sledeće rešenje.</li></ul>`],
      ["Je li to zaista jedan prolaz", `
        <p>Zadatak pita može li u jednom prolazu, i ovo je odgovor koji se očekuje. Ali vredi izbrojati korake. Brzi pređe svih L čvorova, a spori njih L − n. Kod brojanja dužine prvi prolaz ima L koraka, a drugi L − n. <b>Zbir je isti.</b></p>
        <p>Prava korist postoji samo kad se podaci mogu pročitati jednom, na primer kad stižu preko mreže. Za listu u memoriji razlika je u obliku petlje, a ne u količini posla. Uz to <code>clone</code> ovde dodaje još jedan ceo prolaz.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvih n koraka brzi je na mestu n, a spori na 0. U svakom sledećem krugu oba porastu za jedan, pa je razlika stalno n. Petlja staje kad je brzi na mestu L, dakle iza poslednjeg čvora. Spori je tada na L − n, i ispred njega je tačno toliko čvorova koliko treba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n dužina liste: kopiranje, hod brzog i hod sporog.</p>
        <p><b>Memorija, O(n)</b> zbog kopije. Sam postupak, bez ograničenja vlasništva, traži samo O(1).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>fast.as_ref().unwrap().next</code>: <code>fast</code> je referenca, pa <code>unwrap</code> ne sme da iznese čvor iz nje. <code>as_ref</code> zato prvo napravi <code>Option</code> sa referencom. Isto radi <code>as_mut</code>, ali za izmenu. Vidi <a href="../../concepts/as-mut-i-as-ref.html">as_mut i as_ref</a>.</li>
        <li><code>clone</code> za listu kopira sve čvorove, jer svaki kopira i ono što je iza njega.</li>
        <li><code>and_then(|node| node.next)</code> preuzme čvor, iz njega izvuče ostatak, a sam čvor se oslobodi. Ako je iza njega kraj, dobija se <code>None</code>.</li></ul>`],
    ],
  };

  // ---------- 4. dva prolaza ----------
  const twoPass = {
    id: "dva_prolaza", tab: "4. Dva prolaza", name: "Dva prolaza", file: "two_pass", best: true, technique: [], title: "Prvo izbroj, pa stani na pravom mestu", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Prvi prolaz samo čita i broji čvorove. Pošto je dužina tada poznata, drugi prolaz tačno zna koliko koraka treba da napravi i menja jednu jedinu vezu.",
    pro: "Bez ikakve dodatne memorije; čitanje i izmena su jasno razdvojeni", con: "Početak liste se prelazi dvaput",
    why: [["Prednost", "Menja se samo jedna veza, a svi ostali čvorovi ostaju kako jesu."], ["Zašto prolazi kroz kompajler", "Referenca za čitanje prestaje da se koristi pre nego što nastane referenca za izmenu."]],
    frames(input) {
      const { v, n } = input, L = v.length, k = target(input), rest = without(v, k), f = [];
      f.push({ length: 0, cur: 0, hl: ["let mut length = 0", "let mut current = &head"], say: "Prvi prolaz ništa ne menja, pa je dovoljna obična referenca, <code>&head</code>. Brojač kreće od nule." });
      for (let i = 1; i <= L; i++) f.push({ length: i, cur: i, hl: ["length += 1;", "current = &node.next;"], say: i === 1 ? `Čvor ${v[0]} postoji, pa se broji, i prelazi se na sledeće mesto.` : i === L ? `Izbrojan je i poslednji, ${v[i - 1]}. Na sledećem mestu nema čvora, pa petlja staje. Dužina je ${L}.` : `Izbrojan je čvor ${v[i - 1]}.` });
      f.push({ length: L, slot: 0, text: `${L} − ${n} = ${k}`, hl: ["let mut slot = &mut head"], say: `Referenca <code>current</code> više nije potrebna, pa sme da nastane promenljiva, <code>slot</code>. Treba da napravi <code>${L} − ${n} = ${k}</code> ${plural(k, "korak", "koraka", "koraka")}.${k ? "" : " Uklanja se dakle prvi čvor, a <code>slot</code> je već na pravom mestu."}` });
      for (let i = 1; i <= k; i++) f.push({ length: L, slot: i, text: `korak ${i} od ${k}`, hl: ["slot = &mut slot.as_mut().unwrap().next"], say: i === 1 ? `<code>slot</code> prelazi na polje <code>next</code> čvora ${v[0]}. To je mesto u kom stoji čvor ${v[1]}: pamti se mesto, a ne sam čvor.${k === 1 ? " Dovoljan je bio jedan korak." : ""}` : i === k ? `Napravljeno je svih ${k}. <code>slot</code> je mesto u kom stoji ${v[k]}, a to je polje <code>next</code> čvora ${v[k - 1]}.` : `Sledeće mesto je ono u kom stoji ${v[i]}.` });
      f.push({ length: L, slot: k, out: true, answer: rest, text: `${k ? v[k - 1] : "head"} → ${k + 1 < L ? v[k + 1] : "None"}`, hl: ["*slot = slot.take().and_then(|node| node.next)"], say: `<code>take</code> izvadi čvor ${v[k]}, a u isto mesto se upiše njegov ostatak. ${k ? `Veza iz ${v[k - 1]} sada ide na ${k + 1 < L ? v[k + 1] : "kraj liste"}.` : `Promenio se sam <code>head</code>, i to istim redom koda kao i bilo koja druga veza.`} Uklonjen čvor se oslobađa, a vraća se ${arrows(rest)}.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, L = v.length, k = target(input), m = [counter(f.slot == null ? `1. prolaz: length = ${f.length}` : `2. prolaz: length = ${f.length}, n = ${input.n}`)];
      m.push(...list("a", v, 90, (i) => (f.out ? (i === L ? "ghost" : "found") : i === (f.slot ?? f.cur) ? "active" : i === L ? "ghost" : f.slot == null && i < f.cur ? "seen" : "idle"), { out: f.out ? k : null }));
      if (!f.out) m.push(mark.pointer("p", mid(f.slot ?? f.cur, L), 142, f.slot == null ? "current" : "slot", { state: "active" }));
      return [...m, ...formula(300, f.text)];
    },
    article: [
      ["Ideja", `
        <p>„N-ti od kraja“ je teško samo zato što se ne zna gde je kraj. Kad se čvorovi jednom izbroje, zadatak postaje običan: preskoči prvih L − n i ukloni sledeći.</p>`],
      ["Zašto je tačno", `
        <p>Iza traženog čvora ih je n − 1, a on sam je još jedan. Od ukupno L ih zato ispred njega ostaje L − n. Toliko puta se <code>slot</code> pomeri, pa pokazuje na mesto u kom stoji baš taj čvor. Pošto je n između 1 i L, broj koraka je između 0 i L − 1, i svaki čvor preko kog se prelazi sigurno postoji.</p>`],
      ["Mesto umesto prethodnog čvora", `
        <p><code>slot</code> ima tip <code>&mut Option&lt;Box&lt;ListNode&gt;&gt;</code>. To nije referenca na čvor, nego na mesto u kom čvor stoji: prvo na <code>head</code>, a zatim na polje <code>next</code> čvora preko kog se prešlo. Upis kroz <code>*slot</code> menja baš tu vezu.</p>
        <p>Zbog toga uklanjanje prvog čvora nije poseban slučaj. Nema ni lažnog čvora ispred liste, ni provere da li je n jednako dužini.</p>`],
      ["Zašto dva prolaza nisu dvostruko više posla", `
        <p>Drugi prolaz ima samo L − n koraka. Kad se uklanja prvi čvor, nema nijedan. Rešenje sa dva pokazivača pređe potpuno isti broj čvorova, samo ih obilazi naizmenično. Ovde su zato dve jednostavne petlje bolje od jedne složenije.</p>
        <p>Razdvajanje ima i drugu korist. Prvo se samo čita, a tek onda menja, i to je baš redosled koji pravila pozajmljivanja traže. Zato nije potrebna ni kopija ni <code>unsafe</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n dužina liste. Ukupno ima L + (L − n) koraka. Za listu od 30 čvorova to je najviše 59.</p>
        <p><b>Memorija, O(1).</b> Jedan brojač i jedna referenca. Nijedan čvor se ne pravi i ne kopira.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>current</code> i <code>slot</code> gledaju u istu listu, ali ne istovremeno. Kompajler vidi da se <code>current</code> posle prve petlje više ne koristi, pa dozvoljava <code>&mut head</code>.</li>
        <li><code>slot.as_mut().unwrap().next</code>: <code>as_mut</code> od reference na <code>Option</code> pravi <code>Option</code> sa referencom, pa <code>unwrap</code> ništa ne iznosi iz liste.</li>
        <li><code>*slot = slot.take().and_then(...)</code>: desna strana se izračuna prva. Mesto je tada na trenutak prazno, pa se odmah popuni ostatkom.</li>
        <li><code>length</code> je <code>i32</code>, jer se kompajleru iz izraza <code>length - n</code> vidi da mora da bude istog tipa kao <code>n</code>.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se lista menja, traži se <b>mesto</b>, a ne čvor. Isti potez rešava zadatke 203 (uklanjanje po vrednosti), 83 (uklanjanje ponovljenih) i 24 (zamena suseda).</p>
        <p>Drugo, „jedan prolaz“ nije samo po sebi cilj. Izbroj korake pre nego što zbog njega zakomplikuješ kod.</p>`],
    ],
  };

  LC.start({
    number: 19, title: "Remove Nth Node From End of List", difficulty: "Srednje", url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste se u Rustu retko prave ručno",
      summary: "Ukloni n-ti čvor povezane liste, brojano od kraja.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Recursion", "Slow and fast pointers", "In-place modification"],
      structures: ["Linked list", "Vec"],
      rust: ["Option<Box<T>>", "&mut Option", "as_mut and as_ref", "let else", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "n", label: "n", size: 3 }],
      presets: [
        { label: "Jednake vrednosti", values: { v: "4, 7, 1, 7, 3, 9", n: "3" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5", n: "2" } },
        { label: "LeetCode 2: jedini čvor", values: { v: "1", n: "1" } },
        { label: "LeetCode 3: poslednji", values: { v: "1, 2", n: "1" } },
        { label: "Uklanja se prvi", values: { v: "8, 5, 6, 2", n: "4" } },
        { label: "Poslednji u dužoj listi", values: { v: "3, 1, 4, 1, 5, 9, 2", n: "1" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→-]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 100) throw new Error(`lista: „${t}“ nije broj od 0 do 100.`); return +t; });
        if (v.length < 1 || v.length > 7) throw new Error("lista: za prikaz treba od 1 do 7 čvorova.");
        if (!/^\d+$/.test(q.n.trim()) || +q.n < 1 || +q.n > v.length) throw new Error(`n: treba broj od 1 do ${v.length}, koliko lista ima čvorova.`);
        return { v, n: +q.n };
      },
      random(rnd) {
        const v = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => Math.floor(rnd() * (rnd() < 0.5 ? 4 : 101)));
        return { v, n: 1 + Math.floor(rnd() * v.length) };
      },
      /** Nezavisno od scena: obrni, preskoči n-ti, obrni. */
      valid: ({ v, n }, ans) => String(ans) === String([...v].reverse().filter((_, i) => i + 1 !== n).reverse()),
    },
    scenes: [task, vector, recursive, fastSlow, twoPass],
    compare: {
      nLabel: "dužina liste",
      layouts: [["last", "uklanja se poslednji"], ["first", "uklanja se prvi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulazne liste i oslobađanje rezultata se ne mere, a oslobađanje uklonjenog čvora i pomoćnih podataka da. Zadatak dozvoljava najviše 30 čvorova; duže liste su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: dva prolaza",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => { const r = at(layout, n); return round(r[f] / r.two_pass); }, big = at("last", 1000);
        return `<p>Jedino ne traži dodatnu memoriju, a menja tačno jednu vezu. Za 30 čvorova, što je granica zadatka, izmereno je ${x("last", 30, "node_vector")} puta brže od niza čvorova, ${x("last", 30, "recursive")} puta od rekurzije i ${x("last", 30, "fast_slow")} puta od sporog i brzog pokazivača sa kopijom.</p>
        <ul><li><b>Zašto ne spori i brzi:</b> broj pređenih čvorova je isti kao kod dva prolaza, a u bezbednom Rustu se plaća i kopija cele liste.</li>
        <li><b>Zašto ne rekurzija:</b> svaka veza se prekida i pravi iznova, a za svaki čvor jedan poziv čeka na steku.</li>
        <li><b>Zašto ne niz čvorova:</b> zauzima memoriju i rastavlja celu listu da bi se uklonio jedan čvor.</li>
        <li><b>Gde izbor nije očigledan:</b> kod lista mnogo dužih od dozvoljenih razlika prema nizu čvorova se smanjuje. Za 1.000 čvorova, kad se uklanja poslednji, niz traži ${round(big.node_vector / 1000)} µs, a dva prolaza ${round(big.two_pass / 1000)} µs.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri su linearna i sva prvo moraju da saznaju gde je kraj liste. Razlikuju se po tome kako to pamte. Niz pamti sve čvorove. Rekurzija pamti put nazad, na steku. Spori i brzi pokazivač pamti razmak. Dva prolaza pamte samo jedan broj, dužinu.</p>
          <p>Bolja složenost od O(n) nije moguća: poslednji čvor se ne može naći dok se ne prođe kroz sve ostale.</p>`],
        ["Šta se dobija jednim prolazom", `
          <p>Poznat savet kaže da je rešenje sa dva pokazivača bolje, jer listu prelazi jednom. Merenje ovde kaže suprotno, i to iz dva razloga. Prvi je kopija, koju bezbedan Rust traži. Drugi je važniji i ne zavisi od jezika: oba pokazivača zajedno pređu L + (L − n) čvorova, tačno koliko i dva odvojena prolaza.</p>
          <p>To ne znači da postupak treba zaboraviti. Nezamenljiv je kad se dužina ne može saznati, na primer kod liste koja ima krug.</p>`],
        ["Zašto kopija toliko košta", `
          <p>Prelazak na sledeći čvor je jedno čitanje iz memorije. Kopiranje čvora traži od alokatora nov blok, a na kraju i njegovo oslobađanje. Za svaki čvor je to mnogo više posla nego sam zadatak.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Lista se menja i u tvom je vlasništvu:</b> dva prolaza.</li>
          <li><b>Lista se samo čita</b>, a traži se n-ti od kraja: spori i brzi pokazivač. Tada su obe reference za čitanje, kopija nije potrebna i Rust se ne buni.</li>
          <li><b>Posle uklanjanja slede i druge izmene po položaju:</b> niz čvorova, jer se lista rastavi jednom.</li>
          <li><b>Stvaran program:</b> verovatno <code>Vec</code> od početka. On zna svoju dužinu, pa je n-ti od kraja jedno oduzimanje.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva pokazivača sa <code>unsafe</code>.</b> Brzi bi bio običan pokazivač na istu listu, pa kopije nema. Broj koraka ostaje isti kao kod izabranog rešenja, a kompajler više ne proverava ispravnost. Nema dobitka koji bi to opravdao.</li>
          <li><b>Red od poslednjih n čvorova.</b> Čvorovi se otkače jedan po jedan i čekaju u redu dužine n, a oni koji iz njega ispadnu odmah idu u rezultat. To je pravi jedan prolaz bez kopije i bez <code>unsafe</code>, ali se sve veze ponovo prave, kao kod niza čvorova.</li>
          <li><b>Obrtanje liste.</b> Obrni, ukloni n-ti od početka, pa opet obrni. Radi u O(1) memorije, ali sa više prolaza i mnogo više izmena veza.</li></ul>`],
      ],
    },
  });
})();
