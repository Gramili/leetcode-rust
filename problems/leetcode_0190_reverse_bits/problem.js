// Reverse Bits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const MAX = 2 ** 31 - 2;

  // ---------- račun ----------
  const bin = (v, w = 32) => (v >>> 0).toString(2).padStart(w, "0");
  const flip = (t) => [...t].reverse().join("");
  /** Nezavisno od scena: obrnut zapis od 32 cifre. */
  const reversed = (n) => parseInt(flip(bin(n)), 2);
  const bit = (v, k) => Number(bin(v)[31 - k]);
  const reversedByte = (b) => parseInt(flip(bin(b, 8)), 2);

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  /** `key` nosi mesto sa kog je bit krenuo, pa bit klizi kad promeni mesto. */
  const bitCell = (key, p, y, v, state) => mark.cell(key, X(p), y, 20, 28, v, { size: 15, state });
  const places = (y, ps = [31, 24, 23, 16, 15, 8, 7, 0]) => ps.map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Bit koji se prati kroz kadrove: najviša jedinica, a ako je nema, mesto 2. */
  const tracked = (n) => (n ? bin(n).length - 1 - bin(n).indexOf("1") : 2);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Binarni zapis čitan zdesna", height: 330,
    lead: "Dat je ceo broj od 32 bita. Obrni redosled njegovih bitova: najniži postaje najviši. Vrati broj koji tako nastane.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Broj se zapiše kao tačno 32 nule i jedinice, pa se taj zapis pročita od kraja ka početku. Mesta se broje zdesna, od 0 do 31, jer mesto k vredi 2<sup>k</sup>. Bit sa mesta 0 prelazi na 31, sa mesta 1 na 30, i uopšte <b>sa mesta k na mesto 31 − k</b>.</p>`],
      ["Vodeće nule su deo zapisa", `
        <p>Kad broj pišemo za sebe, nule ispred izostavljamo. Ovde to kvari rezultat. Broj 43.261.596 ima 26 binarnih cifara i šest nula ispred. Te nule posle obrtanja stoje na <b>kraju</b>, na najnižim mestima, i pomeraju sve ostalo za šest mesta ulevo. Ko ih izostavi, dobije 64 puta manji broj.</p>`],
      ["Mesto u binarnom zapisu", `
        <p>I samo mesto k je broj, od 0 do 31, i staje u pet binarnih cifara. Pošto je 31 = 11111, oduzimanje 31 − k nigde ne pozajmljuje, nego samo <b>svaku od pet cifara okrene</b>: nula postane jedinica i obrnuto. Mesto 25 je 11001, a 31 − 25 = 6 je 00110.</p>
        <p>To znači da obrtanje 32 bita može da se rastavi na pet nezavisnih koraka, po jedan za svaku cifru mesta. Treće rešenje radi baš to.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Ulaz je paran broj od 0 do 2<sup>31</sup> − 2.</b> Prvi bit je zato uvek 0, a i poslednji. Posle obrtanja opet važi isto, pa je rezultat nenegativan <code>i32</code>.</li>
        <li><b>Potpis je menjan.</b> Danas je <code>reverse_bits(n: i32) -&gt; i32</code>. Ranije je bio <code>(x: u32) -&gt; u32</code>, sa svim vrednostima dozvoljenim, pa se u starijim tekstovima sreću primeri kao 4.294.967.293. Rešenja ovde računaju bez znaka, i rade za svih 2<sup>32</sup> ulaza.</li></ul>`],
      ["Pitanje za kraj", `
        <p>Zadatak na kraju pita: ako se funkcija poziva mnogo puta, kako bi se ubrzala? Uobičajen odgovor je tabela sa unapred obrnutim delovima, i ona je drugo rešenje. Merenje pokazuje da to na današnjem procesoru nije najbolji odgovor.</p>`],
    ],
    frames({ n }) {
      const f = [], k = tracked(n), ones = bin(n).split("1").length - 1, short = n.toString(2), wrong = parseInt(flip(short), 2), out = reversed(n);
      f.push({ say: `Broj ${fmt(n)} zapisan sa tačno 32 bita. Mesta se broje zdesna: krajnje desno je 0, a krajnje levo 31.` });
      f.push({ links: [k], show: [k], say: `Bit sa mesta ${k} prelazi na mesto 31 − ${k} = ${31 - k}. Koliko je bio udaljen od levog kraja, toliko je sada od desnog.` });
      f.push({ links: range(32).filter((p) => bit(n, p)), show: range(32), say: n ? `${ones === 1 ? "Ostali bitovi su nule i prelaze isto tako" : `Tako ide svih 32 bita; strelice su nacrtane samo za jedinice, a ima ih ${ones}`}. Slika je kao u ogledalu, sa osom između mesta 16 i 15.` : "Svi bitovi su nule, pa ogledalo ništa ne menja." });
      if (n) f.push({ trap: short, wrong, say: `Zamka: zapis bez nula ispred ima ${short.length} ${plural(short.length, "cifru", "cifre", "cifara")}. Obrnut tako, daje ${fmt(wrong)}, a tačno je ${fmt(out)}. ${32 - short.length === 1 ? "Nula ispred mora da pređe" : `${32 - short.length} ${plural(32 - short.length, "nula", "nule", "nula")} ispred ${plural(32 - short.length, "mora", "moraju", "mora")} da pređe`.replace("moraju da pređe", "moraju da pređu")} na desni kraj.` });
      f.push({ digits: k, say: `Ključno zapažanje: zapiši i samo <b>mesto</b> u binarnom obliku. ${k} je ${bin(k, 5)}, a 31 − ${k} = ${31 - k} je ${bin(31 - k, 5)}. Svih pet cifara se okrenulo, i tako je za svako mesto, jer je 31 = 11111. Zato je dovoljno pet koraka, po jedan za svaku cifru.` });
      f.push({ show: range(32), done: true, answer: out, say: `Odgovor je ${fmt(out)}.${out === n ? " Zapis je isti i kad se čita zdesna, pa se broj nije promenio." : ""} Do njega se može u 32 koraka, preko tabele, ili u pet zamena.` });
      return f;
    },
    draw(f, { n }) {
      if (f.digits != null) {
        const row = (key, v, y, state) => [...bin(v, 5)].map((c, i) => mark.cell(key + i, 300 + i * 56, y, 50, 40, c, { size: 20, state }));
        return [label("h", 120, 60, "cifre mesta vrede"), ...[16, 8, 4, 2, 1].map((v, i) => mark.text("w" + i, 325 + i * 56, 60, v, { anchor: "middle", cls: "label", size: 14 })),
          label("a", 120, 105, `mesto ${f.digits}`, { size: 16 }), ...row("a", f.digits, 80, "active"), label("b", 120, 185, `mesto ${31 - f.digits}`, { size: 16 }), ...row("b", 31 - f.digits, 160, "found"), center("c", 260, "svaka cifra se okrenula")];
      }
      const m = [label("a", 20, 24, `n = ${fmt(n)}`), ...places(46)], lead = 32 - n.toString(2).length;
      m.push(...range(32).map((p) => bitCell("i" + p, p, 54, bit(n, p), f.trap ? (p > 31 - lead ? "compare" : "idle") : f.links?.includes(p) ? "active" : f.links ? "dim" : bit(n, p) ? "seen" : "idle")));
      if (f.trap) {
        const t = flip(f.trap);
        m.push(label("b", 20, 134, `bez nula ispred: ${fmt(f.wrong)}`), ...[...t].map((c, i) => bitCell("w" + i, t.length - 1 - i, 146, c, "compare")),
          label("c", 20, 224, `tačno: ${fmt(reversed(n))}`), ...range(32).map((p) => bitCell("o" + p, 31 - p, 236, bit(n, p), 31 - p < lead ? "compare" : "found")));
        return m;
      }
      for (const p of f.links ?? []) m.push(mark.link("l" + p, X(p) + 10, 86, X(31 - p) + 10, 196, { arrow: true, state: "active" }));
      if (f.show) m.push(...range(32).map((p) => bitCell("o" + p, 31 - p, 200, f.show.includes(p) ? bit(n, p) : "", !f.show.includes(p) ? "ghost" : f.done ? (bit(n, p) ? "found" : "idle") : f.links?.includes(p) ? "found" : "idle")));
      if (f.done) m.push(center("r", 280, `rezultat: ${fmt(reversed(n))}`, 20));
      return m;
    },
  };

  // ---------- 1. bit po bit ----------
  const loop = {
    id: "bit_po_bit", tab: "1. Bit po bit", name: "Bit po bit", file: "bit_by_bit", technique: ["Digit by digit"], title: "Skidaj zdesna, dopisuj zdesna", height: 320,
    time: "O(w)", space: "O(1)",
    lead: "U svakom krugu se sa ulaza skine najniži bit i dopiše na desni kraj rezultata. Šta prvo izađe, posle 32 kruga stoji najviše levo.",
    pro: "Nema maski ni tabele, i radi za svaku širinu; najlakše se napiše napamet", con: "32 kruga umesto pet koraka; brzina zavisi od toga da li prevodilac prepozna šta petlja radi",
    why: [["Prednost", "Jedna petlja i dve operacije po krugu. Teško je pogrešiti."], ["Mana", "Broj krugova je jednak broju bitova."]],
    article: [
      ["Ideja", `
        <p>Isto kao okretanje špila karata: uzimaš jednu po jednu sa vrha i slažeš na novu gomilu. Prva uzeta završi na dnu. Ovde se karte uzimaju sa desnog kraja ulaza, a na desni kraj rezultata se dopisuju, i svako dopisivanje gurne ranije bitove za mesto ulevo.</p>
        <p>U dekadnom zapisu se isto radi u <a href="../leetcode_0007_reverse_integer/index.html">zadatku 7</a>: ostatak pri deljenju sa 10 je cifra, a rezultat puta 10 pravi mesto za nju. Osnova je ovde 2, pa su deljenje i množenje pomeranja.</p>`],
      ["Zašto je tačno", `
        <p>Posle t krugova su u <code>out</code> poslednjih t bitova ulaza, obrnutim redom, a <code>rest</code> je ulaz bez njih. Bit sa mesta k ulazi u krugu k + 1 i posle toga ga svaki od preostalih 31 − k krugova pomeri za jedno mesto. Na kraju je zato na mestu 31 − k, što se i traži.</p>`],
      ["Zašto baš 32 kruga", `
        <p>Deluje prirodno da petlja stane kad ostatak postane nula, kao kod cifara u zadatku 7. Tamo je to ispravno, jer se nule ispred dekadnog broja ne računaju. Ovde bi izostala poslednja pomeranja, i rezultat bi bio premali. Može i sa ranijim izlazom, ali se tada na kraju mora dodati pomeranje za sve preskočene krugove.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj bitova: ovde uvek 32 kruga, bez obzira na vrednost. Za zadatak sa stalnom širinom to je isto što i O(1). <b>Memorija, O(1):</b> dva broja.</p>`],
      ["Šta od petlje ostane posle prevođenja", `
        <p>Uz <code>opt-level=3</code>, koji <code>cargo --release</code> podrazumeva, prevodilac korišćen ovde (rustc 1.91.1) prepozna da petlja obrće bitove i zameni je istim kodom koji pravi gotova metoda <code>reverse_bits</code>. Zato je u merenju jednako brza kao najbolje rešenje.</p>
        <p>Na to ne treba računati. Uz <code>opt-level=2</code> ili <code>"s"</code> isti prevodilac ostavlja petlju, i jednokratna proba je pokazala oko četiri puta sporiji kod. Druga verzija ili mala izmena u telu petlje mogu da promene ishod.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>n as u32</code> ne menja nijedan bit, samo način čitanja prvog. Pomeranje udesno kod <code>i32</code> dopisuje znak, a kod <code>u32</code> nulu. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li><code>out &lt;&lt; 1</code> ne prijavljuje bit koji ispadne levo. Ovde nijedan ne ispadne, jer se posle prvog upisa pomera još najviše 31 put.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], len = n.toString(2).length, end = n ? len : 0;
      const body = ["out = (out << 1) | (rest & 1);", "rest >>= 1;"];
      f.push({ t: 0, hl: ["let mut rest = n as u32;", "let mut out = 0_u32;"], say: "Gore je ostatak ulaza, dole rezultat, na početku prazan. Bitovi izlaze iz gornjeg zdesna i ulaze u donji zdesna." });
      const stops = [1, 2, 3, 4, 8, 12, 16, 20, 24, 28].filter((t) => t < (end || 32));
      let was = 0;
      const jump = (t) => {
        const part = flip(bin(n).slice(32 - t, 32 - was));
        f.push({ t, was, hl: body, say: t === 1 ? `Najniži bit ostatka je ${bit(n, 0)}. Prelazi u rezultat, a ostatak se pomeri za jedno mesto udesno. Zadatak daje paran broj, pa je prvi bit uvek 0.`
          : t === 2 ? `Sledeći je ${bit(n, 1)}. Rezultat se pre upisa pomeri ulevo, pa raniji bit prelazi na mesto 1 i oslobađa mesto 0.`
            : t - was === 1 ? `Isto i dalje: ${bit(n, t - 1)} izlazi gore i ulazi dole, a sve ranije ide za mesto ulevo.`
              : `Još ${t - was} ${plural(t - was, "krug", "kruga", "krugova")}: redom su ušli ${[...part].join(", ")}. Ukupno ih je ${t}, i u rezultatu stoje obrnutim redom.` });
        was = t;
      };
      stops.forEach(jump);
      if (end && was < end) jump(end);
      if (n) f.push({ t: end, was: end, trap: true, hl: ["for _ in 0..32 {"], say: `Ostatak je sada 0. Petlja oblika „dok ima ostatka“ bi ovde stala i vratila ${fmt(parseInt(flip(n.toString(2)), 2))}. Ali u 32 bita ${32 - end === 1 ? "je ostala još jedna nula koja treba da pređe" : `${plural(32 - end, "je ostala još", "su ostale još", "je ostalo još")} ${32 - end} ${plural(32 - end, "nula koja treba", "nule koje treba", "nula koje treba")} da pređu`}.` });
      f.push({ t: 32, was, hl: body, say: n ? `${32 - end === 1 ? "Poslednji krug dopiše nulu i gurne" : `Preostalih ${32 - end} ${plural(32 - end, "krug", "kruga", "krugova")} dopisuju nule i guraju`} rezultat ulevo, na njegovo pravo mesto.`.replace(/Preostalih (\d+) (krug|krugova) dopisuju nule i guraju/, "Preostalih $1 $2 dopisuje nule i gura") : "I ostali krugovi prebacuju samo nule, ali ih petlja ne preskače: uvek ih ima 32." });
      const out = reversed(n);
      f.push({ t: 32, was: 32, done: true, answer: out, hl: ["out as i32"], say: `Posle 32 kruga rezultat je ${fmt(out)}. Broj krugova ne zavisi od ulaza.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("a", 20, 24, "rest, ostatak ulaza"), ...places(46), label("b", 20, 154, "out, rezultat"), label("t", W - 20, 24, `krugova: ${f.t}`, { anchor: "end" })];
      for (let p = 0; p < 32; p++) {
        const k = p + f.t;
        m.push(k < 32 ? bitCell("b" + k, p, 54, bit(n, k), f.trap ? "compare" : p === 0 ? "active" : "idle") : bitCell("g" + p, p, 54, 0, "ghost"));
        const j = f.t - 1 - p;
        m.push(j >= 0 ? bitCell("b" + j, p, 166, bit(n, j), f.done ? (bit(n, j) ? "found" : "idle") : j >= f.was ? "active" : "seen") : bitCell("h" + p, p, 166, "", "ghost"));
      }
      if (f.trap) m.push(center("c", 250, "ostatak je 0, a rezultat još nije na svom mestu"));
      if (f.done) m.push(center("c", 250, `rezultat: ${fmt(reversed(n))}`, 20));
      return m;
    },
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela za bajt", name: "Tabela za bajt", file: "byte_table", technique: ["Direct addressing"], title: "Četiri bajta, svaki već obrnut u tabeli", height: 350,
    time: "O(w)", space: "O(1)",
    lead: "Broj se podeli na četiri bajta. Obrnut oblik svakog od 256 bajtova je unapred izračunat, pa ostaju četiri čitanja i obrnut redosled bajtova.",
    pro: "Četiri čitanja umesto 32 kruga; ista ideja vredi za svaku funkciju nad bajtom, a ne samo za obrtanje", con: "256 bajtova tabele mora da bude u brzoj memoriji procesora, i čitanja traju duže od nekoliko operacija nad bitovima",
    why: [["Prednost", "Odgovor na pitanje šta ako se funkcija zove mnogo puta, kad nema boljeg postupka."], ["Mana", "Ovde bolji postupak postoji: pet zamena ne čita memoriju."]],
    article: [
      ["Ideja", `
        <p>Tabela za svih 2<sup>32</sup> ulaza bi imala 16 GB. Tabela za jedan bajt ima 256 mesta od po jednog bajta. Pošto se obrtanje celine sastoji od obrtanja delova i obrtanja njihovog redosleda, mala tabela je dovoljna.</p>
        <p>Bajt je ujedno i mesto u tabeli, pa nema nikakve pretrage: ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka je bit na mestu i u bajtu broj j, dakle na mestu 8j + i. Tabela ga premešta na 7 − i, a okretanje redosleda bajtova na bajt 3 − j. Novo mesto je 8(3 − j) + (7 − i) = 31 − (8j + i), kao što se traži. Samo jedno od to dvoje nije dovoljno.</p>`],
      ["Kako tabela nastaje", `
        <p>Bajt b bez poslednjeg bita je b / 2, manji broj, čiji je obrnut oblik već u tabeli. U njemu je taj deo za jedno mesto previše levo, pa se pomeri udesno, a poslednji bit bajta b dođe na oslobođeno mesto na vrhu:</p>
        <p><code>table[b] = (table[b / 2] &gt;&gt; 1) | ((b &amp; 1) &lt;&lt; 7)</code></p>
        <p>Svako mesto se dobije iz jednog ranijeg, u stalnom broju operacija.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w):</b> w / 8 čitanja, ovde četiri. <b>Memorija, O(1):</b> 256 bajtova, jednom za ceo program. Tabela se računa pri prevođenju, pa je prvi poziv jednako brz kao i ostali.</p>`],
      ["Veličina tabele", `
        <p>Sa polubajtima je tabela 16 bajtova, a čitanja osam. Sa dva bajta odjednom su samo dva čitanja, ali tabela zauzima 128 KB. Ona više ne staje u najbrži deo memorije procesora, pa čitanja na slučajnim ulazima postaju sporija. Bajt je uobičajena sredina.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>const REVERSED: [u8; 256] = { … }</code> izvršava blok pri prevođenju. U ${concept("const", "const")} bloku petlja <code>for</code> nije dozvoljena, pa stoji <code>while</code>.</li>
        <li><code>${concept("from-be-bytes-i-to-be-bytes", "to_be_bytes")}</code> daje bajtove od najvišeg. Redosled <code>[d, c, b, a]</code> ih okrene, a <code>from_be_bytes</code> sastavi.</li>
        <li>Indeks je <code>u8</code> pretvoren u <code>usize</code>, pa je uvek manji od 256. Prevodilac to zna i izostavi proveru granica.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], bytes = [3, 2, 1, 0].map((j) => (n >>> (8 * j)) & 255), names = ["a", "b", "c", "d"];
      f.push({ placed: 0, hl: ["let [a, b, c, d] = n.to_be_bytes();"], say: `Broj se podeli na četiri bajta, od najvišeg: ${bytes.map((v, i) => `${names[i]} = ${v}`).join(", ")}. Svaki će se obrnuti za sebe.` });
      f.push({ placed: 0, build: bytes[3], hl: ["table[b] = (table[b / 2] >> 1) | ((b as u8 & 1) << 7);"], say: `Odakle tabela, na primeru bajta ${bytes[3]}: bez poslednjeg bita to je ${bytes[3] >> 1}, a njegov obrnut oblik je već upisan. Pomeri se za jedno mesto udesno, i poslednji bit, ovde ${bytes[3] & 1}, dođe na vrh. Sve se to desi pri prevođenju.` });
      [3, 2, 1, 0].forEach((i, turn) => {
        const v = bytes[i], r = reversedByte(v), at = ["prvo", "drugo", "treće", "poslednje"][turn];
        f.push({ placed: turn, look: i, hl: [".map(|byte| REVERSED[usize::from(byte)])"], say: turn === 0 ? `Bajt d = ${v} je mesto u tabeli, i tu piše ${r}: isti bitovi, obrnutim redom. Osam bitova je obrnuto jednim čitanjem.` : `Bajt ${names[i]} = ${v}, a u tabeli na tom mestu piše ${r}.${r === v ? " Zapis mu je isti sa obe strane." : ""}` });
        f.push({ placed: turn + 1, last: i, hl: ["i32::from_be_bytes([d, c, b, a]"], say: turn === 0 ? `Bajt d je bio poslednji, pa u rezultatu ide na prvo mesto. Da je ostao na kraju, bitovi bi bili obrnuti samo unutar bajta.` : `Ide na ${at} mesto u rezultatu.` });
      });
      const out = reversed(n);
      f.push({ placed: 4, done: true, answer: out, hl: ["pub fn reverse_bits"], say: `Četiri čitanja i sastavljanje. Rezultat je ${fmt(out)}.` });
      return f;
    },
    draw(f, { n }) {
      const bytes = [3, 2, 1, 0].map((j) => (n >>> (8 * j)) & 255), names = ["a", "b", "c", "d"], m = [label("a", 20, 24, "ulaz, po bajtovima")];
      const mid = (i) => X(27 - 8 * i) - 2;
      range(32).forEach((c) => { const i = Math.floor(c / 8); m.push(bitCell("i" + (31 - c), 31 - c, 36, bit(n, 31 - c), i === f.look ? "active" : 3 - i < f.placed ? "dim" : "idle")); });
      bytes.forEach((v, i) => m.push(mark.text("n" + i, mid(i), 84, `${names[i]} = ${v}`, { anchor: "middle", size: 14 })));
      const row = (key, v, w, x, y, state) => [...bin(v, w)].map((c, j) => mark.cell(key + j, x + j * 30, y, 28, 32, c, { size: 16, state: typeof state === "function" ? state(j) : state }));
      if (f.look != null) {
        const v = bytes[f.look];
        m.push(label("l1", 70, 128, `mesto ${v}`), ...row("q", v, 8, 70, 140, "active"), mark.link("ar", 320, 156, 436, 156, { arrow: true, state: "active" }), label("l2", 448, 128, `REVERSED[${v}] = ${reversedByte(v)}`), ...row("z", reversedByte(v), 8, 448, 140, "found"));
      }
      if (f.build != null) {
        const v = f.build, h = v >> 1;
        m.push(label("l1", 70, 128, `REVERSED[${h}] = ${reversedByte(h)}`), ...row("q", reversedByte(h), 8, 70, 140, "seen"), mark.link("ar", 320, 156, 436, 156, { arrow: true, state: "active" }), label("l2", 448, 128, `REVERSED[${v}] = ${reversedByte(v)}`), ...row("z", reversedByte(v), 8, 448, 140, (j) => (j === 0 ? "active" : "seen")));
      }
      m.push(label("o", 20, 222, "rezultat"));
      range(32).forEach((c) => {
        const slot = Math.floor(c / 8), from = 3 - slot, on = slot < f.placed;
        m.push(bitCell("o" + c, 31 - c, 234, on ? bit(n, c) : "", !on ? "ghost" : f.done ? (bit(n, c) ? "found" : "idle") : from === f.last ? "active" : "seen"));
        if (c % 8 === 0 && on) m.push(mark.text("on" + slot, mid(slot), 282, `iz ${names[from]}: ${reversedByte(bytes[from])}`, { anchor: "middle", size: 14 }));
      });
      if (f.done) m.push(center("r", 326, `rezultat: ${fmt(reversed(n))}`, 20));
      return m;
    },
  };

  // ---------- 3. zamene ----------
  const STEPS = [
    { size: 16, hl: "x = x.rotate_left(16);", what: "polovine" },
    { size: 8, hl: "x = ((x >> 8) & 0x00FF_00FF)", what: "bajtovi u svakoj polovini", hex: "00FF00FF" },
    { size: 4, hl: "x = ((x >> 4) & 0x0F0F_0F0F)", what: "četvorke u svakom bajtu", hex: "0F0F0F0F" },
    { size: 2, hl: "x = ((x >> 2) & 0x3333_3333)", what: "parovi u svakoj četvorci", hex: "33333333" },
    { size: 1, hl: "x = ((x >> 1) & 0x5555_5555)", what: "susedni bitovi", hex: "55555555" },
  ];
  const swaps = {
    id: "zamene", tab: "3. Zamena blokova", name: "Zamena blokova", file: "swap_blocks", best: true, technique: ["Divide and conquer", "Swapping bit groups"], title: "Pet zamena: polovine, bajtovi, četvorke, parovi, bitovi", height: 360,
    time: "O(log w)", space: "O(1)",
    lead: "Prvo leva i desna polovina zamene mesta. Zatim se u svakoj polovini zamene njene polovine, i tako dok blokovi ne spadnu na jedan bit. Svaki korak menja ceo broj odjednom.",
    pro: "Pet koraka za 32 bita, bez petlje, grananja i čitanja memorije; isto toliko brzo i kad prevodilac ne pomaže", con: "Maske moraju tačno da odgovaraju veličini bloka, a greška se ne vidi na prvi pogled",
    why: [["Zašto je izabrano", "Najbolja složenost, i brzina koja ne zavisi od toga da li prevodilac prepozna petlju."], ["U stvarnom programu", "Piši <code>n.reverse_bits()</code>. Na ovom procesoru to je isti ovaj postupak, gotov u biblioteci."]],
    article: [
      ["Ideja", `
        <p>Da bi se obrnuo red od 32 bita, dovoljno je zameniti levu i desnu polovinu, pa obrnuti svaku za sebe. Za svaku polovinu važi isto: zameni njene polovine, pa obrni četvrtine. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}, ali bez rekurzije, jer se svi blokovi iste veličine obrađuju <b>istom operacijom odjednom</b>.</p>`],
      ["Zašto je tačno", `
        <p>Zamena susednih blokova veličine 16 okreće prvu cifru u binarnom zapisu mesta, onu koja vredi 16. Zamena blokova od 8 okreće cifru koja vredi 8, i tako do 1. Posle pet koraka je svaka od pet cifara okrenuta tačno jednom, pa je bit sa mesta k na mestu 31 − k.</p>
        <p>Odavde sledi i nešto što se iz slike ne vidi: pošto svaki korak dira samo svoju cifru, <b>redosled koraka nije bitan</b>. Mnogi pišu obrnutim redom, od susednih bitova ka polovinama, i rezultat je isti.</p>`],
      ["Kako radi jedna zamena", `
        <p>Maska ima jedinice na desnom bloku svakog para. Za blokove od 8 to je <code>0x00FF_00FF</code>. Zamena ima dva dela, koja se na kraju spoje sa <code>|</code>:</p>
        <ul><li><code>(x &gt;&gt; 8) &amp; maska</code>: sve siđe za 8 mesta, pa maska zadrži samo blokove koji su došli sleva;</li>
        <li><code>(x &amp; maska) &lt;&lt; 8</code>: prvo se zadrže desni blokovi, pa se popnu za 8.</li></ul>
        <p>U prvom delu se odseca posle pomeranja, a u drugom pre. Tako je ista maska dovoljna za oba.</p>`],
      ["Kako zapamtiti maske", `
        <p>Maske ne treba učiti napamet. Blok od 4 je <code>0000 1111</code>, dakle <code>0F</code>. Blok od 2 je <code>0011</code>, dakle 3. Blok od 1 je <code>0101</code>, dakle 5. Svaka maska je taj obrazac ponovljen do 32 bita. Za polovine maska ne treba: rotacija za 16 vrati levo sve što ispadne desno. Više na stranici ${concept("zamena-grupa-bitova", "Zamena grupa bitova")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log w):</b> za 32 bita pet koraka, za 64 šest. Udvostručena širina dodaje jedan korak, dok petlji bit po bit dodaje još toliko krugova. <b>Memorija, O(1):</b> jedan broj.</p>`],
      ["Odnos prema gotovoj metodi", `
        <p>Za procesor ovog računara <code>u32::reverse_bits</code> se prevede u okretanje redosleda bajtova jednom naredbom (<code>bswap</code>) i tri zamene sa maskama 0F, 33 i 55. Izabrano rešenje se prevede u isti broj naredbi, pa su u merenju jednaki. Procesori ARM imaju i jednu naredbu za ceo posao, <code>rbit</code>, i gotova metoda može da je upotrebi. Na njima nije mereno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>${concept("rotate-left-i-rotate-right", "rotate_left")}(16)</code> na broju pomera bitove ukrug. Za pola širine je svejedno da li je ulevo ili udesno.</li>
        <li>Prevodilac proveri da konstanta staje u <code>u32</code>, ali ne i da li ima pravi obrazac. Test sa po jednom jedinicom na svakom od 32 mesta uhvati svaku pogrešnu masku.</li>
        <li>Donja crta u <code>0x0F0F_0F0F</code> služi samo čitanju.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], k = tracked(n);
      let done = 0;
      f.push({ done: 0, hl: ["let mut x = n as u32;"], say: `Početni redosled. Prati se bit sa mesta ${k}, u binarnom zapisu ${bin(k, 5)}. Treba da stigne na mesto ${31 - k}, ${bin(31 - k, 5)}.` });
      STEPS.forEach((st, i) => {
        const at = k ^ done, { size } = st, to = at ^ size, left = (at & size) !== 0;
        f.push({ done, mark: i, hl: [st.hl], say: i === 0 ? "Prvi korak: leva i desna polovina treba da zamene mesta, svaka kao celina."
          : i === 1 ? `Zatim ${st.what}. Maska 0x${st.hex} ima jedinice na desnom bloku svakog para, i njome se levi i desni blokovi razdvajaju.`
            : `${st.what[0].toUpperCase() + st.what.slice(1)}: blokovi od ${size === 1 ? "jednog" : size} bita, maska 0x${st.hex}. ${i === 4 ? "Svih 16 parova se menja odjednom." : `Parova blokova je ${16 / size}, i svi se menjaju istom operacijom.`}` });
        f.push({ done, split: i, hl: [st.hl], say: i === 0 ? "Leva polovina silazi za 16 mesta, a desna se penje za 16. Kod rotacije se to dešava ukrug, pa maska nije potrebna."
          : `Gornji red je <code>(x &gt;&gt; ${size}) &amp; maska</code>, levi blokovi spušteni za ${size}. Donji je <code>(x &amp; maska) &lt;&lt; ${size}</code>, desni podignuti za ${size}. Prazna mesta su nule.` });
        done |= size;
        f.push({ done, joined: i, hl: [st.hl], say: `${i === 0 ? "Dve polovine su na svojim mestima, a unutar njih je redosled još stari." : "Spojeno sa <code>|</code>, jer se dva reda nigde ne preklapaju."} Praćeni bit je otišao ${left ? `udesno, sa ${at} na ${to}` : `ulevo, sa ${at} na ${to}`}: okrenula se cifra koja vredi ${size}.` });
      });
      const out = reversed(n);
      f.push({ done: 31, end: true, answer: out, hl: ["x as i32"], say: `Svih pet cifara mesta je okrenuto, i to važi za svaki bit, a ne samo za praćeni. Rezultat je ${fmt(out)}, posle pet koraka umesto 32.` });
      return f;
    },
    draw(f, { n }) {
      const k = tracked(n), m = [], i = f.mark ?? f.split ?? f.joined, size = i == null ? 0 : STEPS[i].size;
      m.push(label("a", 20, 24, i == null ? (f.end ? "rezultat" : "ulaz") : `korak ${i + 1} od 5: blokovi od ${size}`), ...places(46));
      for (let from = 0; from < 32; from++) {
        const p = from ^ f.done, left = size && (p & size) !== 0;
        if (f.split != null) m.push(bitCell("b" + from, p ^ size, left ? 92 : 148, bit(n, from), from === k ? "found" : left ? "active" : "compare"));
        else m.push(bitCell("b" + from, p, 54, bit(n, from), from === k ? "found" : f.mark != null ? (left ? "active" : "compare") : f.end ? (bit(n, from) ? "found" : "idle") : bit(n, from) ? "seen" : "idle"));
      }
      if (f.split != null) m.push(label("u", 20, 84, "levi blokovi, spušteni udesno"), label("d", 20, 140, "desni blokovi, podignuti ulevo"));
      if (f.mark) m.push(label("ma", 20, 112, "maska: jedinice na desnim blokovima"), ...range(32).map((p) => bitCell("m" + p, p, 124, p & size ? 0 : 1, p & size ? "dim" : "seen")));
      const place = k ^ f.done;
      m.push(label("w", 250, 232, "cifra vredi"), ...[16, 8, 4, 2, 1].map((v, j) => mark.text("w" + j, 375 + j * 56, 232, v, { anchor: "middle", cls: "label", size: 14 })), mark.text("pb", 250, 268, `mesto ${place}`, { size: 15 }), label("pt", 60, 268, "praćeni bit (zelen) je na"));
      [...bin(place, 5)].forEach((c, j) => { const v = 16 >> j; m.push(mark.cell("g" + j, 350 + j * 56, 244, 50, 36, c, { size: 18, state: f.joined != null && v === size ? "active" : f.done & v ? "found" : "idle" })); });
      if (f.end) m.push(center("r", 334, `rezultat: ${fmt(reversed(n))}`, 20));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 190, title: "Reverse Bits", difficulty: "Lako", url: "https://leetcode.com/problems/reverse-bits/",
    meta: {
      date: "2026-12-19",
      card: "samo vežba: u programu se zove gotova metoda reverse_bits, a ona je ovaj isti postupak",
      summary: "Obrni redosled 32 bita broja: najniži bit postaje najviši.",
      topics: ["Binary representation", "Bit manipulation"],
      techniques: ["Digit by digit", "Direct addressing", "Divide and conquer", "Swapping bit groups"],
      structures: ["Array"],
      rust: ["const", "from_be_bytes and to_be_bytes", "Bit shifts", "rotate_left and rotate_right"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 34 }],
      presets: [
        { label: "LeetCode 1", values: { n: "43261596" } },
        { label: "LeetCode 2", values: { n: "2147483644" } },
        { label: "Samo jedna jedinica", values: { n: "2" } },
        { label: "Isto i obrnuto", values: { n: "98304" } },
        { label: "Binarno: četvorke", values: { n: "0b1010110011110000" } },
        { label: "Nula", values: { n: "0" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "").toLowerCase();
        if (!/^(0b[01]{1,32}|\d{1,10})$/.test(t)) throw new Error("n: ceo broj, ili binarno sa 0b na početku.");
        const n = Number(t);
        if (n > MAX) throw new Error("n: najviše 2147483646, što je 2³¹ − 2.");
        if (n % 2) throw new Error("n: zadatak dozvoljava samo parne brojeve.");
        return { n };
      },
      random(rnd) {
        const bits = 1 + Math.floor(rnd() * 30);
        return { n: 2 * Math.floor(rnd() * 2 ** bits) };
      },
      valid: ({ n }, ans) => ans === reversed(n),
    },
    scenes: [task, loop, table, swaps],
    compare: {
      nLabel: "koliko brojeva se obrće zaredom",
      race: [10, 1000, 10000],
      layouts: [["chain", "sledeći ulaz zavisi od prethodnog rezultata"], ["array", "nezavisni brojevi iz niza"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vreme je za svih n brojeva. Svaki poziv ide preko pokazivača na funkciju, pa je u njemu i cena samog poziva. Ona je kod nezavisnih brojeva veća od posla, pa razliku bolje pokazuje prvi raspored.",
      verdictTitle: "Izabrano: zamena blokova",
      verdict(bench, num) {
        const one = (l, k) => { const r = bench[l].find((x) => x.n === 1000); return r[k] / 1000; };
        const ns = (v) => `${num(Math.round(v * 100) / 100)} ns`, pct = (l, k) => Math.round((one(l, k) / one(l, "swap_blocks") - 1) * 100);
        const than = (p) => (Math.abs(p) <= 3 ? "isto, u granicama merenja" : `${Math.abs(p)} % ${p > 0 ? "sporije" : "brže"}`);
        const names = { bit_by_bit: "bit po bit", byte_table: "tabela" };
        const lost = ["chain", "array"].flatMap((l) => Object.keys(names).filter((k) => pct(l, k) < -3).map((k) => `${names[k]}, ${l === "chain" ? "zavisni" : "nezavisni"} brojevi: ${than(pct(l, k))}`));
        return `<p>Pet koraka umesto 32, i bez čitanja memorije. Jedan broj u lancu zavisnih poziva traje ${ns(one("chain", "swap_blocks"))}, zajedno sa cenom poziva.</p>
        <ul><li><b>Gotova metoda:</b> <code>u32::reverse_bits</code> u istom merenju traje ${ns(one("chain", "library"))}: ${than(pct("chain", "library"))}. To je isti postupak, pa <b>u stvarnom programu treba pisati nju</b>. Kao posebno rešenje nije izdvojena, jer ne bi pokazala ništa novo.</li>
        <li><b>Zašto ne bit po bit:</b> izmereno je ${than(pct("chain", "bit_by_bit"))}, ali zato što je prevodilac petlju prepoznao i zamenio. Sa slabijom optimizacijom petlja ostaje petlja i gubi, a izabrano ne.</li>
        <li><b>Zašto ne tabela:</b> ${ns(one("chain", "byte_table"))}, ${than(pct("chain", "byte_table"))}. Kod nezavisnih brojeva: ${than(pct("array", "byte_table"))}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? lost.join("; ") + "." : "nigde za više od 3 %, što je i granica tačnosti ovog merenja."}</li></ul>`;
      },
      article: [
        ["Isti rezultat, različit broj koraka", `
          <table><thead><tr><th>rešenje</th><th>šta se premešta odjednom</th><th>koraka za 32 bita</th><th>za 64 bita</th></tr></thead><tbody>
          <tr><td>bit po bit</td><td>jedan bit</td><td>32</td><td>64</td></tr>
          <tr><td>tabela za bajt</td><td>osam bitova</td><td>4</td><td>8</td></tr>
          <tr><td>zamena blokova</td><td>svi bitovi</td><td>5</td><td>6</td></tr></tbody></table>
          <p>Tabela ima korak manje, ali je njen korak čitanje memorije, a ovde nekoliko operacija u registru. Broj koraka zato sam za sebe ne odlučuje.</p>`],
        ["Kad je prevodilac pametniji od merenja", `
          <p>Ko bi gledao samo izmerena vremena, zaključio bi da je petlja dobra koliko i pet zamena. Mašinski kod pokazuje zašto: uz <code>opt-level=3</code> od petlje ne ostane ništa, nego ista funkcija kao za gotovu metodu. Petlja je tu samo opis onoga što se želi.</p>
          <p>Jednokratna proba istim prevodiocem, za jedan broj u lancu:</p>
          <table><thead><tr><th>optimizacija</th><th>bit po bit</th><th>zamena blokova</th></tr></thead><tbody>
          <tr><td>0, bez optimizacije</td><td>oko 250 ns</td><td>oko 20 ns</td></tr>
          <tr><td>1</td><td>oko 17 ns</td><td>oko 4,6 ns</td></tr>
          <tr><td>2</td><td>oko 17 ns</td><td>oko 4,6 ns</td></tr>
          <tr><td>s, mali kod</td><td>oko 22 ns</td><td>oko 4,5 ns</td></tr>
          <tr><td>3, <code>--release</code></td><td>oko 4,6 ns</td><td>oko 4,6 ns</td></tr></tbody></table>
          <p>Pouka je dvostruka. Jednostavan kod često bude dovoljno brz, ali rešenje koje je samo po sebi dobro ne zavisi od podešavanja.</p>`],
        ["Ručno ili gotovo", `
          <p>Na LeetCode-u je poziv <code>(n as u32).reverse_bits() as i32</code> ispravno rešenje u jednom redu, ali preskače ono što zadatak traži da se nauči. Van vežbe je obrnuto: gotova metoda je kraća, proverena, radi za sve širine od <code>u8</code> do <code>u128</code> i koristi posebnu naredbu procesora ako postoji. Ručni oblik ima smisla tamo gde metode nema, ili kad treba neka srodna, a ne baš ova razmena bitova.</p>`],
        ["Gde se obrtanje bitova sreće", `
          <p>Kod brze Furijeove transformacije se elementi niza na početku premeste na mesta sa obrnutim bitovima indeksa. Neki serijski protokoli šalju najniži bit prvi, pa primalac mora da okrene bajt. Isto važi za računanje CRC zbira, gde se sreću oba redosleda.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Upis pravo na mesto 31 − k.</b> Umesto pomeranja rezultata, svaki bit se odmah postavi gde treba. Ista petlja od 32 kruga.</li>
          <li><b>Pet zamena obrnutim redom</b>, od susednih bitova ka polovinama. Koraci su nezavisni, pa je to isto rešenje.</li>
          <li><b>Pretvaranje u tekst.</b> <code>format!("{n:032b}")</code>, pa obrtanje znakova i čitanje nazad. Tačno je, i u testovima služi za proveru, ali zauzima memoriju i za svaki bit obrađuje ceo znak.</li>
          <li><b>Pamćenje ranijih rezultata u HashMap-u.</b> Predlaže se za česte pozive, ali jedna pretraga traje duže od samog računa.</li></ul>`],
      ],
    },
  });
})();
