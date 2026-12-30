// Convert a Number to Hexadecimal: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEX = "0123456789abcdef";
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digitsText = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (v) => String(v).replace("-", "−").replace(/\B(?=(\d{3})+$)/g, ".");

  // ---------- račun ----------
  /** Isti bitovi, pročitani kao broj bez znaka. */
  const raw = (v) => v >>> 0;
  /** Cifra u grupi g; grupa 0 je krajnja leva. */
  const nib = (v, g) => (raw(v) >>> (28 - 4 * g)) & 15;
  const full = (v) => range(8).map((g) => HEX[nib(v, g)]).join("");
  const hex = (v) => full(v).replace(/^0{1,7}/, "");
  const bin = (v, w = 32) => raw(v).toString(2).padStart(w, "0");
  const worth = (d) => (d > 9 ? `${d}, a to je slovo ${HEX[d]}` : String(d));

  // ---------- crtanje ----------
  const BX = (i) => 16 + i * 21 + Math.floor(i / 4) * 8, GX = (g) => BX(g * 4), GW = 82;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Svih 32 bita u osam grupa po četiri. */
  const bitsRow = (key, y, v, name, look) => [label(key + "_n", 16, y - 9, name), ...[...bin(v)].map((c, i) => mark.cell(key + i, BX(i), y, 19, 30, c, { size: 14, state: look(Math.floor(i / 4), c) }))];
  /** Po jedna cifra ispod svake grupe; null je još prazno mesto. */
  const digitRow = (key, y, cells, look) => cells.map((c, g) => mark.cell(key + g, GX(g) + (GW - 44) / 2, y, 44, 42, c ?? "", { size: 21, state: c == null ? "ghost" : look(g) }));
  const LEFT = 236;
  const row = (key, y, name, text, look) => [label(key + "_n", LEFT - 16, y + 28, name, { anchor: "end" }), ...[...text].map((c, i) => mark.cell(key + i, LEFT + i * 48, y, 44, 42, c, { size: 21, state: look(i) }))];

  const sumOf = (v) => [...hex(v)].map((c, i, a) => [HEX.indexOf(c), a.length - 1 - i]).filter(([d]) => d).map(([d, e]) => (e ? `${d}·16${e > 1 ? "⁰¹²³⁴⁵⁶⁷"[e] : ""}` : d)).join(" + ") + ` = ${fmt(v)}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri bita su jedna cifra", height: 290,
    lead: "Ceo broj od 32 bita treba zapisati heksadecimalno, malim slovima i <b>bez vodećih nula</b>. Za negativne brojeve se zapisuje njihov komplement dvojke. Gotova funkcija koja to radi nije dozvoljena.",
    frames({ v }) {
      const f = [], ans = hex(v), lead = 8 - ans.length;
      if (v < 0) {
        const p = -v;
        f.push({ v: p, name: `${fmt(p)}, broj bez minusa`, say: `Računar minus ne čuva kao poseban znak. Zapis broja ${fmt(v)} se dobija iz broja ${fmt(p)}, u dva koraka.` });
        f.push({ v: ~p, name: "svaki bit obrnut", say: `Prvo se svaki bit obrne: nula postaje jedinica, a jedinica nula.` });
        f.push({ v, name: `${fmt(v)}, posle dodavanja jedinice`, say: `Zatim se doda 1. To je ${b("komplement dvojke")}. Isti bitovi, pročitani bez znaka, su broj 2<sup>32</sup> − ${fmt(p)} = ${fmt(raw(v))}. U Rustu je ovo već urađeno: broj je u memoriji tako i zapisan.` });
      } else f.push({ v, name: `${fmt(v)} u 32 bita`, say: `Broj ${fmt(v)} je u memoriji već zapisan u osnovi 2, sa 32 bita. Treba ga samo drugačije ispisati.` });
      f.push({ v, name: "osam grupa po četiri bita", digits: [...full(v)], say: `Heksadecimalna cifra ima 16 mogućih vrednosti, od 0 do 15, a 16 = 2<sup>4</sup>. Zato su četiri bita uvek <b>tačno jedna cifra</b>. Vrednosti od 10 do 15 se pišu slovima od a do f.` });
      if (v > 0) f.push({ v, name: "osam grupa po četiri bita", digits: [...full(v)], sum: true, say: `Provera: svaka cifra vredi 16 puta više od iste cifre desno od nje. Kad se saberu, dobija se baš ${fmt(v)}.` });
      if (v > 0) f.push({ v: -v, name: `za poređenje: ${fmt(-v)}`, digits: [...full(-v)], say: `Negativan broj nema minus u zapisu. Za ${fmt(-v)} bi se ispisali bitovi broja 2<sup>32</sup> − ${fmt(v)}, dakle ${b(hex(-v))}. Počinje jedinicom, pa uvek ima svih osam cifara.` });
      f.push({ v, name: `${fmt(v)} u 32 bita`, digits: [...full(v)], lead, done: true, answer: ans, say: `Odgovor je ${b(ans)}. ${v === 0 ? "Sve cifre su nule, ali jedna mora da ostane." : lead ? `${plural(lead, "Vodeća nula se ne piše", "Vodeće nule se ne pišu", "Vodeće nule se ne pišu")}, ovde ih je ${lead}.${ans.includes("0") ? " Nule iza prve prave cifre ostaju, jer drže mesta ostalima." : ""}` : "Vodećih nula nema, pa ostaje svih osam cifara."}` });
      return f;
    },
    draw(f) {
      const m = bitsRow("b", 58, f.v, f.name, (g, c) => (f.done && g < f.lead ? "ghost" : c === "1" ? "active" : "idle"));
      if (f.digits) m.push(...digitRow("d", 110, f.digits, (g) => (f.done ? (g < f.lead ? "ghost" : "found") : "active")));
      m.push(center("c", 210, f.done ? `odgovor: ${f.answer}` : f.sum ? sumOf(f.v) : f.digits ? "jedna grupa, jedna cifra" : "32 bita, najviši je levo", f.sum ? 14 : 17), label("t", W / 2, 250, "10 = a, 11 = b, 12 = c, 13 = d, 14 = e, 15 = f", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code(26)} je odgovor ${code("1a")}, jer je 26 = 1 · 16 + 10. Za ${code(-1)} je ${code("ffffffff")}: svih 32 bita su jedinice.</p>`],
      ["Zašto baš osnova 16", `
        <p>Binarni zapis je dugačak i nepregledan, a desetični se sa bitovima ne poklapa: nijedna desetična cifra ne odgovara određenim bitovima. Šesnaest je stepen dvojke, pa se heksadecimalni zapis dobija samo grupisanjem. Zato se tako pišu adrese u memoriji, boje, heševi i sadržaj fajlova.</p>`],
      ["Negativni brojevi", `
        <p>Sa 32 bita ima 2<sup>32</sup> različitih zapisa. Prva polovina je za brojeve od 0 naviše, a druga za negativne: broj −x dobija zapis broja 2<sup>32</sup> − x. Zato sabiranje radi isto za oba znaka, a najviši bit je kod negativnih uvek jedinica. Vidi ${concept("binarni-zapis", "Binary representation")}.</p>
        <p>U Rustu <code>num as u32</code> ne menja nijedan bit, nego samo kaže da se čitaju kao broj bez znaka. Posle toga negativni brojevi nisu poseban slučaj.</p>`],
      ["Gde se greši", `
        <ul><li><b>Nula.</b> Petlja „dok broj nije nula“ za nju ne napiše ništa, a treba ${code("0")}.</li>
        <li><b>Nule u sredini.</b> Izbacuju se samo vodeće. Broj 256 je ${code("100")}, a ne ${code("1")}.</li>
        <li><b>Deljenje broja sa znakom.</b> Ostatak <code>-1 % 16</code> je u Rustu −1, a to nije cifra. Pomeranje <code>&gt;&gt;</code> kod broja sa znakom spreda dovodi jedinice, pa petlja koja čeka nulu nikad ne stane.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Broj je bilo koji <code>i32</code>, od −2<sup>31</sup> do 2<sup>31</sup> − 1.</li>
        <li>Odgovor ima od 1 do 8 cifara.</li>
        <li>Ne sme da se koristi gotova funkcija za ovaj ispis. U Rustu bi to bio ${code('format!("{num:x}")')}, koji i sam negativne brojeve ispisuje u komplementu dvojke.</li></ul>`],
    ],
  };

  // ---------- 1. deljenje ----------
  const divide = {
    id: "deljenje", tab: "1. Deljenje sa 16", name: "Deljenje sa 16", file: "divide", technique: ["Digit by digit"], title: "Ostatak je poslednja cifra, količnik je ostalo", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Broj se deli sa 16. Ostatak je poslednja cifra, a količnik je broj bez nje. Cifre tako izlaze od poslednje, pa se na kraju okrenu.",
    pro: "Isti postupak radi za svaku osnovu, i 7 i 26", con: "Cifre izlaze obrnutim redom, pa treba još jedan prolaz",
    why: [["Prednost", "Vodeće nule ne mogu ni da nastanu: petlja staje čim ostane nula."], ["Mana", "U merenju najsporije od tri, za svaki broj cifara."]],
    frames({ v }) {
      const f = [], ans = hex(v), HL = "text.push(DIGITS[(rest % 16) as usize]);";
      let rest = raw(v), text = "";
      f.push({ rest, text, hl: ["let mut rest = num as u32;"], say: v < 0 ? `Broj je negativan, pa se njegovi bitovi pročitaju bez znaka: ${fmt(rest)}. Ostatak pri deljenju broja sa minusom bi i sam imao minus, a to nije cifra.` : `Broj ${fmt(v)} nije negativan, pa čitanje bez znaka ne menja ništa.` });
      while (true) {
        const d = rest % 16, q = Math.floor(rest / 16), first = !text;
        text += HEX[d];
        f.push({ rest, d, q, text, hl: [HL], say: `${fmt(rest)} = 16 · ${fmt(q)} + ${d}. ${first ? `Ostatak je ${worth(d)}. To je <b>poslednja</b> cifra zapisa.` : `Cifra je ${b(HEX[d])}.`}${q === 0 ? " Količnik je nula, pa je ovo bila prva cifra zapisa i petlja staje." : first ? ` Količnik ${fmt(q)} je isti broj bez nje, i sa njim se nastavlja.` : ""}` });
        rest = q;
        if (!rest) break;
      }
      f.push({ rest: 0, text: ans, done: true, answer: ans, hl: ["text.reverse();"], say: `${ans.length > 1 ? `Cifre su nastale obrnutim redom, pa se ${code(text)} okrene.` : "Cifra je samo jedna, pa okretanje ne menja ništa."} Odgovor je ${b(ans)}, posle ${ans.length} ${plural(ans.length, "deljenja", "deljenja", "deljenja")}.` });
      return f;
    },
    draw(f) {
      const m = [label("tn", 60, 34, "cifre i njihove vrednosti"), ...[...HEX].map((c, i) => mark.cell("h" + i, 60 + i * 40, 44, 36, 34, c, { size: 17, sub: String(i), state: f.d === i ? "active" : "idle" }))];
      m.push(center("r", 156, f.done ? "od prve ka poslednjoj" : f.d == null ? `rest = ${fmt(f.rest)}` : `${fmt(f.rest)} / 16 = ${fmt(f.q)}, ostatak ${f.d}`));
      return [...m, ...row("t", 200, f.done ? "odgovor" : "text", f.text, (i) => (f.done ? "found" : i === f.text.length - 1 ? "active" : "seen")), label("o", W / 2, 286, f.done ? `cifara: ${f.text.length}` : "levo je poslednja cifra zapisa", { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Svaki broj je 16 · q + r, gde je r od 0 do 15. U zapisu sa osnovom 16 je r poslednja cifra, a q je sve ispred nje. Isto pitanje se zatim postavi za q. Vidi ${concept("cifra-po-cifra", "Digit by digit")}.</p>`],
      ["Zašto je tačno", `
        <p>Rastavljanje na q i r je jedinstveno, pa nema izbora ni u jednom koraku. Kad količnik postane nula, nema više cifara. Poslednja napisana je pravi ostatak različit od nule, osim kad je ceo broj nula. Zato vodećih nula nema.</p>`],
      ["Zamka: provera na kraju petlje", `
        <p>Oblik <code>while rest != 0</code> bi za nulu vratio prazan tekst. <code>loop</code> sa proverom na kraju prvo napiše cifru, pa tek onda pita da li ima još.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: po jedan krug za svaku cifru, najviše osam. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Da li se zaista deli", `
        <p>Ne. Kad je delilac poznata konstanta i stepen dvojke, a broj je bez znaka, prevodilac deljenje sa 16 zameni pomeranjem za četiri bita, a ostatak maskom. Ovo rešenje zato radi skoro iste naredbe kao sledeće. Razlika je u redosledu cifara i u okretanju na kraju.</p>`],
      ["Srodan zadatak", `
        <p>U zadatku <a href="../leetcode_0168_excel_column_title/index.html">168</a> se na isti način prave nazivi kolona, u osnovi 26. Tamo cifre nule nema, pa se pre deljenja oduzima jedan.</p>`],
    ],
  };

  // ---------- 2. po četiri bita ----------
  const four = {
    id: "cetiri_bita", tab: "2. Po četiri bita od vrha", name: "Po četiri bita od vrha", file: "four_bits", best: true, technique: ["Digit by digit"], title: "Nađi prvu grupu koja nije nula, pa čitaj redom", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Mesto najviše jedinice kaže koliko cifara treba. Zatim se grupe od četiri bita čitaju od te naniže, i svaka je odmah cifra na svom mestu.",
    pro: "Cifre izlaze pravim redom, bez okretanja; najbrže za kraće zapise, a blizu najbržeg za najduže", con: "Radi samo za osnove koje su stepen dvojke",
    why: [["Zašto je izabrano", "Najkraće je, bez pomoćne tabele od 512 bajtova, i u merenju prvo na većini dužina."], ["Ključ", "Broj cifara se zna unapred, pa vodeće nule ne treba ni praviti ni brisati."]],
    frames({ v }) {
      const f = [], ans = hex(v), n = ans.length, skip = 8 - n, high = 31 - Math.clz32(raw(v) | 1), bits = [...bin(v)];
      let zeroTold = false;
      f.push({ skip: 0, hl: ["let bits = num as u32;"], say: v < 0 ? `Bitovi broja ${fmt(v)} se čitaju bez znaka. Svi su tu, i jedinica na vrhu.` : `Bitovi broja ${fmt(v)}, u osam grupa po četiri.` });
      f.push({ skip, high, hl: ["let highest = (bits | 1).ilog2();"], say: v === 0 ? "Nula nema nijednu jedinicu, a logaritam nule ne postoji. Zato se za ovo pitanje upali najniži bit. Dobija se mesto 0, dakle jedna cifra." : `Najviša jedinica je na mestu ${high}, brojano zdesna od nule. ${high} / 4 = ${Math.floor(high / 4)}, pa ${plural(n, "treba", "trebaju", "treba")} ${digitsText(n)}.${skip ? ` ${plural(skip, "Grupa", "Grupe", "Grupe")} levo od nje ${plural(skip, "je vodeća nula i preskače", "su vodeće nule i preskaču", "su vodeće nule i preskaču")} se.` : " Nijedna grupa se ne preskače."}` });
      for (let i = 0; i < n; i++) {
        const g = skip + i, d = nib(v, g), shift = 28 - 4 * g;
        f.push({ skip, g, made: i + 1, shift, d, hl: ["text.push(char::from(DIGITS[digit as usize]));"], say: i === 0 ? `Broj se pomeri udesno za ${shift}, pa ova grupa dođe na kraj. Maska 1111 odseče sve iznad nje. Ostaje ${bits.slice(g * 4, g * 4 + 4).join("")}, dakle ${worth(d)}.` : `Pomeranje za ${shift}: ${bits.slice(g * 4, g * 4 + 4).join("")} je ${worth(d)}.${d === 0 && !zeroTold ? " Ova nula ostaje, jer nije vodeća." : ""}` });
        if (d === 0 && i) zeroTold = true;
      }
      f.push({ skip, made: n, done: true, answer: ans, hl: ["for group in (0..=highest / 4).rev() {"], say: `Pročitana je i poslednja grupa. Odgovor je ${b(ans)}. ${n > 1 ? "Cifre su odmah bile u pravom redu, pa nema okretanja." : "Bio je potreban samo jedan krug."}` });
      return f;
    },
    draw(f, { v }) {
      const digits = [...full(v)].map((c, g) => (f.made && g >= f.skip && g < f.skip + f.made ? c : null));
      const m = [...bitsRow("b", 58, v, "bits", (g, c) => (g < f.skip ? "ghost" : f.done ? "seen" : g === f.g ? "active" : f.g != null && g < f.g ? "seen" : "idle")), ...digitRow("d", 118, digits, (g) => (f.done ? "found" : g === f.g ? "active" : "seen"))];
      m.push(center("c", 214, f.done ? `odgovor: ${f.answer}` : f.g != null ? `(bits >> ${f.shift}) & 1111 = ${bin(f.d, 4)} = ${f.d}` : f.high != null ? `najviša jedinica: mesto ${f.high}` : "32 bita"));
      m.push(label("n", W / 2, 254, f.high != null || f.made ? `cifara: ${8 - f.skip}` : "koliko cifara treba?", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Cifre su već u broju, po četiri bita. Pomeranjem se izabrana grupa dovede na desni kraj, a maskom se odseče sve ostalo. Pošto se zna gde koja počinje, može da se krene od najviše i cifre odmah izlaze redom kojim se pišu.</p>`],
      ["Koliko cifara treba", `
        <p><code>ilog2</code> vraća mesto najviše jedinice, brojano od nule. Grupa kojoj ona pripada je to mesto podeljeno sa 4. Za 4.106 je najviša jedinica na mestu 12, pa je prva cifra u grupi 3, a cifara ima četiri. Vidi ${concept("leading-zeros-i-ilog2", "leading_zeros and ilog2")}.</p>`],
      ["Zašto se nuli pali jedan bit", `
        <p><code>0_u32.ilog2()</code> prekida program, jer logaritam nule ne postoji. <code>bits | 1</code> to rešava bez grananja. Kod ostalih brojeva ne menja grupu najviše jedinice, jer dodaje samo najniži bit. Taj promenjen broj služi samo za brojanje, a cifre se čitaju iz pravog.</p>`],
      ["Zašto je tačno", `
        <p>Vrednost broja je zbir cifara puta 16<sup>j</sup>, a 16<sup>j</sup> = 2<sup>4j</sup>. Grupa j je baš ono što stoji na mestima od 4j do 4j + 3. Prva pročitana grupa sadrži najvišu jedinicu, pa nije nula, i vodećih nula nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: po jedan krug za svaku cifru, najviše osam. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pomeranje udesno kod <code>u32</code> spreda dovodi nule, a kod <code>i32</code> kopije znaka. Ovde maska ionako odseče gornje bitove, ali bi <code>ilog2</code> kod negativnog broja prekinuo program. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li><code>(0..=highest / 4).rev()</code> ide od najviše grupe do nulte. Vidi ${concept("rev", "rev")}.</li>
        <li><code>*b"0123456789abcdef"</code> je niz od 16 bajtova, a zvezdica ga kopira iz veze u konstantu.</li></ul>`],
    ],
  };

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela po bajtovima", name: "Tabela po bajtovima", file: "byte_table", technique: ["Direct addressing"], title: "Dve cifre jednim čitanjem", height: 360,
    time: "O(1)", space: "O(1)",
    lead: "Za svaki od 256 bajtova su njegove dve cifre pripremljene pri prevođenju. Broj ima četiri bajta, pa su četiri čitanja dovoljna za svih osam cifara. Vodeće nule se odseku na kraju.",
    pro: "Uvek isti posao, bez petlje čija dužina zavisi od broja; najbrže kad svi zapisi imaju osam cifara", con: "Tabela od 512 bajtova, i posao za cifre koje će biti odbačene",
    why: [["Prednost", "Kad se ispisuje mnogo dugačkih zapisa, na primer heševa, čitanje po bajt je prirodan oblik."], ["Mana", "Za broj od jedne cifre se ipak naprave svih osam."]],
    frames({ v }) {
      const f = [], ans = hex(v), n = ans.length, bytes = range(4).map((i) => (raw(v) >>> (24 - 8 * i)) & 255), all = full(v);
      f.push({ made: 0, hl: ["let mut text = [0; 8];"], say: `Tabela već postoji: za bajt 0 u njoj piše „00“, za 26 piše „1a“, za 255 „ff“. Sprema se mesto za svih osam cifara, ma koliki broj bio.` });
      bytes.forEach((x, i) => f.push({ made: i + 1, at: i, hl: ["pair.copy_from_slice(&PAIRS[usize::from(byte)]);"], say: `${i === 0 ? "Bajtovi se čitaju od najvišeg. Prvi je" : "Sledeći bajt je"} ${bin(x, 8)} = ${x}. U tabeli na mestu ${x} piše ${b(all.slice(2 * i, 2 * i + 2))}.${i === 0 ? " Obe cifre se prepišu odjednom." : ""}` }));
      f.push({ made: 4, lead: 8 - n, hl: ["let zeros = (num as u32 | 1).leading_zeros() as usize / 4;"], say: `Sada se broje nule na početku broja: ${Math.clz32(raw(v) | 1)} ${plural(Math.clz32(raw(v) | 1), "bit", "bita", "bitova")}, a podeljeno sa 4 to ${plural(8 - n, "je", "su", "je")} ${digitsText(8 - n)}.${v === 0 ? " Najniži bit je za ovo brojanje upaljen, pa poslednja cifra ostaje." : ""}` });
      f.push({ made: 4, lead: 8 - n, done: true, answer: ans, hl: ["String::from_utf8(text[zeros..].to_vec()).expect(\"samo cifre i slova\")"], say: `Ostatak se prepiše u nov tekst. Odgovor je ${b(ans)}. ${n < 8 ? `Napravljeno je osam cifara, a ${plural(n, "upotrebljena je", "upotrebljene su", "upotrebljeno je")} ${n}.` : "Svih osam cifara je upotrebljeno."}` });
      return f;
    },
    draw(f, { v }) {
      const all = [...full(v)], digits = all.map((c, g) => (g < 2 * f.made ? c : null)), byteAt = (g) => Math.floor(g / 2);
      const m = [...bitsRow("b", 58, v, "četiri bajta", (g) => (byteAt(g) === f.at ? "active" : byteAt(g) < f.made ? "seen" : "idle"))];
      const bytes = range(4).map((i) => (raw(v) >>> (24 - 8 * i)) & 255);
      m.push(...bytes.map((x, i) => mark.cell("y" + i, GX(2 * i) + 40, 112, 94, 34, x, { size: 17, state: i === f.at ? "compare" : i < f.made ? "seen" : "idle" })));
      m.push(...digitRow("d", 176, digits, (g) => (f.lead != null && g < f.lead ? "ghost" : f.done ? "found" : byteAt(g) === f.at ? "active" : "seen")));
      m.push(center("c", 270, f.done ? `odgovor: ${f.answer}` : f.lead != null ? `vodeće nule: ${f.lead}` : f.at != null ? `PAIRS[${bytes[f.at]}] = ${all.slice(2 * f.at, 2 * f.at + 2).join("")}` : "tabela PAIRS: 256 parova cifara"));
      m.push(label("n", W / 2, 310, `čitanja iz tabele: ${f.made}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Bajt ima samo 256 vrednosti, pa se odgovor za svaku može pripremiti. Vrednost bajta je mesto u tabeli, i to je ${concept("direktno-adresiranje", "Direct addressing")}. Isti način je u zadatku <a href="../leetcode_0191_number_of_1_bits/index.html">191</a> upotrebljen za brojanje jedinica.</p>`],
      ["Zašto je tačno", `
        <p>Bajt je tačno dve grupe po četiri bita. <code>byte / 16</code> je gornja, a <code>byte % 16</code> donja. Bajtovi se čitaju od najvišeg, pa cifre odmah stoje kako se i pišu.</p>`],
      ["Vodeće nule", `
        <p>Ovde nastaju, za razliku od prva dva rešenja, i moraju da se preskoče. Umesto da se pregledaju cifre, izbroje se nule na početku broja i podele sa 4. Upaljen najniži bit obezbeđuje da ih nikad ne bude svih osam.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: uvek četiri čitanja. Pošto i ostala dva rešenja imaju najviše osam krugova, razlika u oznaci ovde ne znači mnogo. <b>Memorija, O(1)</b>: tabela od 512 bajtova, ista za svaki broj.</p>`],
      ["Kada zaista vredi", `
        <p>Kad se ispisuje dugačak niz bajtova: heš, ključ, sadržaj paketa. Tada nema vodećih nula koje se odbacuju, a svaki bajt daje tačno dve cifre. Za to postoje i gotovi paketi, na primer <code>hex</code> (nije meren ovde).</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela se pravi u bloku iza <code>const</code>, dok se program prevodi. U takvom kodu <code>for</code> nije dozvoljen, pa stoji <code>while</code>. Vidi ${concept("const", "const")}.</li>
        <li>${concept("from-be-bytes-i-to-be-bytes", "to_be_bytes")} rastavlja broj na četiri bajta, od najvišeg. Radi i za <code>i32</code>, jer su bitovi isti.</li>
        <li><code>text.chunks_exact_mut(2)</code> daje četiri para mesta za upis. Vidi ${concept("chunks-exact", "chunks_exact")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 405, title: "Convert a Number to Hexadecimal", difficulty: "Lako", url: "https://leetcode.com/problems/convert-a-number-to-hexadecimal/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: heksadecimalni ispis je gotov u format!, sa {:x} za broj i {:02x} za svaki bajt",
      summary: "Heksadecimalni zapis 32-bitnog broja, negativni u komplementu dvojke, bez gotove funkcije.",
      topics: ["Binary representation", "Bit manipulation", "Math", "Strings"],
      techniques: ["Digit by digit", "Direct addressing"],
      structures: ["Array", "String", "Vec"],
      rust: ["Bit shifts", "char::from", "chunks_exact", "const", "copy_from_slice", "from_be_bytes and to_be_bytes", "leading_zeros and ilog2", "rev", "String::from_utf8", "swap and reverse", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "v", label: "num", size: 14 }],
      presets: [
        { label: "Nule u sredini i na početku", values: { v: "4106" } },
        { label: "LeetCode 1", values: { v: "26" } },
        { label: "LeetCode 2: minus jedan", values: { v: "-1" } },
        { label: "Nula", values: { v: "0" } },
        { label: "Negativan broj", values: { v: "-1000" } },
        { label: "Najmanji ulaz", values: { v: "-2147483648" } },
        { label: "Najveći ulaz", values: { v: "2147483647" } },
      ],
      parse(q) {
        const s = q.v.trim().replace(/−/g, "-").replace(/[._\s]/g, ""), v = Number(s);
        if (!/^-?\d+$/.test(s)) throw new Error("num: treba ceo broj.");
        if (v < -2147483648 || v > 2147483647) throw new Error("num: broj mora da stane u 32 bita, od −2147483648 do 2147483647.");
        return { v: v || 0 };
      },
      random(rnd) {
        const size = 2 ** Math.floor(rnd() * 32), v = Math.floor(rnd() * size);
        return { v: rnd() < 0.4 ? -v || 0 : v };
      },
      /** Nezavisno od scena: zapis se vrati u broj, a oblik se proveri posebno. */
      valid: ({ v }, ans) => /^(0|[1-9a-f][0-9a-f]{0,7})$/.test(ans) && (Number(`0x${ans}`) | 0) === v,
    },
    scenes: [task, divide, four, table],
    compare: {
      nLabel: "broj cifara u zapisu",
      race: [1, 2, 4, 8],
      layouts: [["exact", "tačno n cifara"], ["mixed", "od 1 do n cifara, izmešano"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj, a sat se čita oko 2.000 poziva odjednom. Zauzimanje memorije za odgovor ulazi u vreme, i ono je njegov veliki deo. Oslobađanje se ne meri.",
      verdictTitle: "Izabrano: po četiri bita od vrha",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), t = (v) => `${num(Math.round(v * 10) / 10)} ns`;
        const one = at("exact", 1), eight = at("exact", 8), mix = at("mixed", 8);
        const names = { divide: "deljenje sa 16", byte_table: "tabela po bajtovima" }, kinds = { exact: "tačno", mixed: "najviše" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.four_bits * 0.97).map((k) => `${names[k]}, ${kinds[l]} ${digitsText(r.n)}: ${t(r[k])} prema ${t(r.four_bits)}`)));
        return `<p>Najviše osam krugova, bez okretanja i bez pomoćne tabele. Za brojeve od jedne do osam cifara, izmešane, traje ${t(mix.four_bits)}, tabela ${t(mix.byte_table)}, a deljenje ${t(mix.divide)}.</p>
        <ul><li><b>Zašto ne deljenje sa 16:</b> za osam cifara ${t(eight.divide)} prema ${t(eight.four_bits)}, a za jednu ${t(one.divide)} prema ${t(one.four_bits)}. Cifre pravi od pogrešnog kraja, pa mora i da ih okrene.</li>
        <li><b>Zašto ne tabela po bajtovima:</b> za jednu cifru ${t(one.byte_table)} prema ${t(one.four_bits)}, jer uvek pravi svih osam. Tek kod najdužih zapisa se to isplati.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Slučajan 32-bitni broj najčešće ima baš osam cifara, pa bi za takve ulaze tabela bila malo brža.` : "ni na jednoj merenoj dužini za više od 3 %."}</li>
        <li><b>Gotova funkcija</b>, <code>format!("{num:x}")</code>, za osam cifara traje ${t(eight.library)}. Zadatak je ne dozvoljava, ali u stvarnom programu je to prvi izbor. Sporija je jer prolazi kroz opšti mehanizam za ispis, sa širinom, poravnanjem i dopunom.</li></ul>`;
      },
      article: [
        ["Šta zaista troši vreme", `
          <p>Sva tri rešenja zauzmu memoriju za odgovor, i to je velik deo svakog merenja. Od jedne do osam cifara vreme poraste najviše za petnaestak nanosekundi. Zato su linije blizu jedna drugoj, a oznake O(log n) i O(1) ovde ne govore mnogo: zapis nikad nema više od osam cifara.</p>`],
        ["Tri rešenja jedno pored drugog", `
          <table><thead><tr><th>rešenje</th><th>krugova</th><th>redosled cifara</th><th>vodeće nule</th></tr></thead><tbody>
          <tr><td>deljenje sa 16</td><td>koliko i cifara</td><td>od poslednje</td><td>ne nastaju</td></tr>
          <tr><td>po četiri bita</td><td>koliko i cifara</td><td>od prve</td><td>preskoče se unapred</td></tr>
          <tr><td>tabela po bajtovima</td><td>uvek četiri</td><td>od prve</td><td>odseku se na kraju</td></tr></tbody></table>`],
        ["Svih osam cifara odjednom", `
          <p>Postoji i oblik bez petlje i bez tabele. Osam grupa se razmakne tako da svaka dobije svoj bajt u jednom broju od 64 bita, kao u zadatku <a href="../leetcode_0190_reverse_bits/index.html">190</a>. Zatim se svim bajtovima jednim sabiranjem doda kôd znaka „0“, a onima iznad devet još 39, da se stigne do slova.</p>
          <p>Izmeren je uz ostale, u <code>bench.json</code> pod imenom <code>parallel</code>, i u merenju je vrlo blizu tabeli. Nema svoju scenu jer je za ovaj zadatak teže razumljiv, a ništa ne donosi.</p>`],
        ["Šta upotrebiti u stvarnom programu", `
          <ul><li><b>Jedan broj:</b> <code>format!("{num:x}")</code>. Sa dopunom do osam cifara je <code>{num:08x}</code>, a sa oznakom osnove <code>{num:#x}</code>. Vidi ${concept("format", "format!")}.</li>
          <li><b>Obrnut smer:</b> <code>u32::from_str_radix(text, 16)</code>. Za negativne brojeve treba baš <code>u32</code>, pa zatim <code>as i32</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pomeranje sa kraja.</b> Uzmu se najniža četiri bita, pa se broj pomeri udesno. To je deljenje sa 16 zapisano drugim znacima.</li>
          <li><b>Dopisivanje cifre na početak teksta.</b> Izbegne se okretanje, ali <code>insert(0, …)</code> svaki put pomera ceo tekst.</li>
          <li><b>Rekurzija</b> koja prvo ispiše količnik, pa ostatak. Cifre izađu pravim redom, uz poziv funkcije za svaku.</li></ul>`],
      ],
    },
  });
})();
