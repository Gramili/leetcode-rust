// Flyweight: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "shared",
    rows: [["typeset", "GlyphFactory"], ["Placed", "Glyph"]],
    classes: {
      typeset: { kind: "fn", role: "Client" },
      GlyphFactory: { kind: "struct", role: "FlyweightFactory", fields: ["made: HashMap<char, Rc<Glyph>>"], methods: ["get(letter: char): Rc<Glyph>", "made(): usize"] },
      Placed: { kind: "struct", role: "Context", fields: ["glyph: Rc<Glyph>", "x: u16"] },
      Glyph: { kind: "struct", role: "Flyweight", fields: ["letter: char", "pixels: [u8; 256]"] },
    },
    relations: [["typeset", "uses", "GlyphFactory"], ["typeset", "creates", "Placed"], ["GlyphFactory", "holds", "Glyph", "1 po slovu"], ["Placed", "holds", "Glyph"]],
    note: "Do <code>Glyph</code> vode dva prazna romba: niko ga ne poseduje sam. Mnogo objekata <code>Placed</code> drži malo objekata <code>Glyph</code>, i u tom odnosu je sva ušteda. Mesto <code>x</code> je u <code>Placed</code>, a ne u slici; čim bi prešlo u nju, deljenje više ne bi bilo moguće.",
    sequence: {
      actors: ["typeset", "GlyphFactory", "rasterize"],
      messages: [["typeset", "GlyphFactory", "get('a')"], ["GlyphFactory", "rasterize", "rasterize('a')"], ["rasterize", "GlyphFactory", "Glyph", "back"], ["GlyphFactory", "typeset", "Rc → slika 1", "back"], ["typeset", "GlyphFactory", "get('a')"], ["GlyphFactory", "typeset", "Rc → ista slika 1", "back"]],
    },
    sequenceNote: "Slovo <code>a</code> dvaput. Drugi put se crtanje ne zove: fabrika vraća pokazivač na istu sliku. Klijent u oba slučaja radi isto i ne mora da pita da li slika već postoji.",
  },
  list: [
    {
      file: "interned_names", title: "Imena iz dnevnika", height: 320,
      lead: "Dnevnik ima milione redova, a u njima se ponavlja nekoliko imena servera. Umesto teksta uz svaki red, čuva se mali broj, a imena stoje jednom u tabeli.",
      nodes: {
        line: { at: [20, 116, 190, 74], title: "red dnevnika", lines: ["web-1 20"] },
        tab: { at: [290, 40, 180, 92], title: "Interner", lines: ["prazan"] },
        ent: { at: [550, 40, 190, 128], title: "zapisi", lines: ["prazno"] },
        q: { at: [290, 210, 180, 74], title: "drugi Interner", lines: ["0: arhiva"], hidden: true },
        res: { at: [550, 210, 190, 74], title: "zbir za web-1", lines: ["?"], hidden: true },
      },
      wires: { a: { from: "line", to: "tab" }, b: { from: "tab", to: "ent" } },
      steps: [
        { say: "Prvi red donosi novo ime. Tekst se upiše jednom, i dobije oznaku 0. Zapis nosi samo oznaku i trajanje.", hl: ["let symbol = Symbol(self.names.len()", "self.names.push(Rc::clone(&shared))"], on: ["a", "b", "line"], ok: ["tab"], set: { tab: { lines: ["0: web-1"] }, ent: { lines: ["(0, 20)"] } } },
        { say: "Drugo ime dobija oznaku 1. Mapa (od teksta do oznake) i spisak (od oznake do teksta) dele isti tekst kroz <code>Rc&lt;str&gt;</code>, pa ni unutra nema kopije.", hl: ["let shared: Rc<str> = name.into()", "self.ids.insert(shared, symbol)"], on: ["a", "b"], ok: ["tab"], set: { line: { lines: ["baza 5"] }, tab: { lines: ["0: web-1", "1: baza"] }, ent: { lines: ["(0, 20)", "(1, 5)"] } } },
        { say: "Ostala tri reda nose poznata imena. Tabela više ne raste, rastu samo zapisi.", hl: ["return known;", "println!(\"zapisa"], out: ["zapisa 5, imena 2"], on: ["b", "ent"], old: ["tab"], set: { line: { lines: ["web-1, web-1, baza"] }, ent: { lines: ["(0, 20) (1, 5)", "(0, 35) (0, 11)", "(1, 9)"] } } },
        { say: "Pretraga po imenu: tekst se potraži jednom, a zatim se za svaki zapis porede <b>dva broja</b>. Isto ime uvek ima istu oznaku, pa je to dovoljno.", hl: ["filter(|e| e.host == web)", "hosts.name(web), sum"], out: ["web-1: 66 ms"], show: ["res"], on: ["ent", "tab"], ok: ["res"], set: { res: { lines: ["20 + 35 + 11 = 66"] } } },
        { say: "Ceo zapis je 8 bajtova. Samo zaglavlje jednog <code>String</code>-a je 24, i to bez slova, koja su na heap-u.", hl: ["size_of::<Entry>()"], out: ["zapis 8 B, String 24 B"], ok: ["ent"], old: ["res"], set: { ent: { title: "zapis: 8 B" } } },
        { say: "Zamka: oznaka 0 je samo broj. U drugoj tabeli i on postoji, ali znači nešto drugo, i program to ne primeti.", hl: ["other.intern(\"arhiva\")", "u drugoj tabeli"], out: ["Symbol(0) u drugoj tabeli: arhiva"], show: ["q"], bad: ["q"], old: ["tab"], dim: ["ent", "res", "line"], set: { q: { lines: ["0: arhiva, a ne web-1"] } } },
      ],
      uml: {
        rows: [["Interner", "Entry"], ["Symbol"]],
        classes: {
          Interner: { kind: "struct", role: "FlyweightFactory", fields: ["ids: HashMap<Rc<str>, Symbol>", "names: Vec<Rc<str>>"], methods: ["intern(name: &str): Symbol", "name(symbol: Symbol): &str"] },
          Entry: { kind: "struct", role: "Context", fields: ["host: Symbol", "millis: u32"] },
          Symbol: { kind: "struct", fields: ["0: u32"] },
        },
        relations: [["Interner", "creates", "Symbol"], ["Entry", "owns", "Symbol"]],
        note: "Između zapisa i teksta nema strelice, i to je suština ove varijante: zapis nema pokazivač, nego broj koji nešto znači samo uz pravu tabelu. <b>Flyweight</b> je ovde <code>str</code> u tabeli.",
      },
      article: [
        ["Problem", "<p>Učitan dnevnik zauzme više memorije nego fajl, jer svako ime postaje poseban <code>String</code>: zaglavlje i zasebna memorija za slova. A različitih imena ima malo.</p>"],
        ["Broj umesto Rc", "<p><code>Rc&lt;str&gt;</code> bi takođe delio tekst, ali je pokazivač na tekst 16 bajtova i svaka kopija menja brojač. Oznaka je četiri bajta, <code>Copy</code>, i sme u drugu nit. Cena je što za ispis treba imati tabelu pri ruci.</p>"],
        ["Zamka: oznaka iz tuđe tabele", "<p>Oznaka se ne može proveriti sama po sebi. Najčešće rešenje je da postoji jedna tabela za ceo program ili da tabela i zapisi žive u istoj strukturi. Isti problem imaju i indeksi u nizu; vidi <a href=\"../../rust_patterns/arena_indices/index.html\">Arena indices</a>.</p>"],
        ["U stvarnom kodu", "<p>Tako prevodioci čuvaju imena promenljivih; i <code>rustc</code> ima tip <code>Symbol</code>. Isto radi i kolona sa malo različitih vrednosti u bazama za analitiku. Tabela nikad ne zaboravlja, pa nije za tekst koji stiže spolja bez granice.</p>"],
      ],
    },
    {
      file: "map_tiles", title: "Polja na mapi", height: 320,
      lead: "Mapa ima ogroman broj polja, a samo tri vrste. Opis vrste je zajednički, a mesto polja se ne pamti u opisu, nego se predaje pri pozivu.",
      nodes: {
        m0: { at: [130, 40, 76, 56], title: ".", lines: ["0"] }, m1: { at: [236, 40, 76, 56], title: ".", lines: ["1"] }, m2: { at: [342, 40, 76, 56], title: "~", lines: ["2"] }, m3: { at: [448, 40, 76, 56], title: "#", lines: ["3"] }, m4: { at: [554, 40, 76, 56], title: ".", lines: ["4"] },
        grass: { at: [120, 196, 150, 74], title: "GRASS", lines: ["cost: Some(1)"] },
        swamp: { at: [310, 196, 150, 74], title: "SWAMP", lines: ["cost: Some(3)"] },
        wall: { at: [500, 196, 150, 74], title: "WALL", lines: ["cost: None"] },
        note: { at: [380, 304], text: "pet polja, tri opisa" },
      },
      wires: { a: { from: "m0", to: "grass" }, b: { from: "m1", to: "grass" }, c: { from: "m2", to: "swamp" }, d: { from: "m3", to: "wall" }, d2: { from: "m3", to: "grass", hidden: true }, e: { from: "m4", to: "grass", hidden: true } },
      steps: [
        { say: "Tri vrste su <code>static</code>: postoje tokom celog programa. Zato ne treba ni <code>Rc</code> ni fabrika sa mapom, dovoljan je pogled <code>&amp;'static</code>.", hl: ["static GRASS: TileKind", "static SWAMP: TileKind", "static WALL: TileKind"], on: ["grass", "swamp", "wall"] },
        { say: "Pri čitanju mape svaki znak postaje pogled na svoju vrstu. Polja 0, 1 i 4 gledaju u isti opis trave (strelica za četvrto je izostavljena).", hl: ["kinds.into_iter().find(|k| k.sign == c)", "Map::parse(\"..~#.\")"], out: ["..~#."], on: ["a", "b", "c", "d"], ok: ["grass"], set: { note: { text: "tri polja, jedan opis trave" } } },
        { say: "Opis zna cenu, ali ne i mesto. Zato <code>enter</code> mesto dobija kao <b>argument</b>. To je spoljno stanje; da stoji u opisu, svako polje bi opet imalo svoj.", hl: ["fn enter(&self, at: usize)", "map.tiles[2].enter(2)"], out: ["polje 2: cena 3"], on: ["m2", "c"], ok: ["swamp"], set: { note: { text: "SWAMP.enter(2): mesto dolazi spolja" } } },
        { say: "Polje 3 je zid. Isti poziv, drugi opis.", hl: ["map.tiles[3].enter(3)", "None => format!(\"polje {at}: zid\")"], out: ["polje 3: zid"], on: ["m3", "d"], bad: ["wall"], set: { note: { text: "WALL.enter(3)" } } },
        { say: "Zid se ruši. Menja se <b>pogled</b> u tom polju, a opis zida ostaje kakav jeste. Izmena samog opisa srušila bi sve zidove na mapi odjednom; pošto je nepromenljiv, prevodilac je ne dozvoljava.", hl: ["map.tiles[3] = &GRASS"], out: ["..~.."], show: ["d2"], hide: ["d"], on: ["d2", "m3"], ok: ["grass"], old: ["wall"], set: { m3: { title: "." }, note: { text: "polje 3 sada gleda u travu" } } },
        { say: "Polja 0 i 3 zaista dele isti objekat, a ne dva jednaka. A deljenje se isplati jer je pogled manji od opisa.", hl: ["std::ptr::eq(map.tiles[0]", "size_of::<&TileKind>()"], out: ["ista trava: true", "pogled manji od opisa: true"], ok: ["m0", "m3", "a", "d2", "grass"], set: { note: { text: "ista adresa, a ne samo ista vrednost" } } },
      ],
      uml: {
        rows: [["Map", "TileKind"]],
        classes: {
          Map: { kind: "struct", role: "Context", fields: ["tiles: Vec<&'static TileKind>"], methods: ["parse(text: &str): Map", "draw(): String"] },
          TileKind: { kind: "struct", role: "Flyweight", fields: ["sign: char", "cost: Option<u32>"], methods: ["enter(at: usize): String"] },
        },
        relations: [["Map", "holds", "TileKind"]],
        note: "Nema <b>FlyweightFactory</b>. Ona postoji da bi se objekat napravio prvi put kad zatreba; ovde su svi poznati pri prevođenju. Uloga spoljnog stanja se vidi u potpisu metode: <code>enter(at)</code>.",
      },
      article: [
        ["Problem", "<p>Ako svako polje čuva znak, cenu, ime i sliku, mapa od milion polja ponavlja iste podatke milion puta. A izmena cene močvare znači prolaz kroz celu mapu.</p>"],
        ["Unutrašnje i spoljno", "<p>Pitanje koje razdvaja podatke glasi: da li je ovo isto za <b>svaku</b> travu? Cena jeste, pa ide u opis. Mesto nije, pa ostaje van njega. Podatak koji pripada jednom polju, recimo koliko je oštećeno, ide u mapu, pored pogleda.</p>"],
        ["Zamka: deljen objekat koji se menja", "<p>U jezicima gde se deljen objekat slobodno menja, „ova trava je izgorela“ lako postane „sva trava je izgorela“. Ovde je opis iza <code>&amp;'static</code>, pa takav red ne može ni da se prevede. Za izgorelu travu dodaje se nova vrsta.</p>"],
        ["Kad ni pogled nije potreban", "<p>Pogled je 8 bajtova na 64-bitnom računaru. Ako je vrsta malo, <code>enum Tile { Grass, Swamp, Wall }</code> staje u jedan bajt, a cenu daje <code>match</code>. To je isto deljenje, samo što opis stoji u kodu, i za ovako mali primer je bolji izbor. Pogledi vrede kad se vrste učitavaju iz podešavanja.</p>"],
      ],
    },
    {
      file: "text_styles", title: "Stilovi u uređivaču", height: 330,
      lead: "Delovi teksta dele stilove, a korisnik ih stalno menja. Fabrika treba da nađe postojeći stil, ali ne i da zauvek čuva one koje više niko ne koristi.",
      nodes: {
        r0: { at: [30, 34, 160, 66], title: "Dobar", lines: ["stil 14"] }, r1: { at: [300, 34, 160, 66], title: "dan", lines: ["stil 14 bold"] }, r2: { at: [570, 34, 160, 66], title: ", svete", lines: ["stil 14"] },
        big: { at: [30, 164, 160, 66], title: "20", lines: ["vlasnika: 1"], hidden: true }, bold: { at: [300, 164, 160, 66], title: "14 bold", lines: ["vlasnika: 1"] }, plain: { at: [570, 164, 160, 66], title: "14", lines: ["vlasnika: 2"] },
        fab: { at: [240, 262, 280, 56], title: "Styles", lines: ["zapisa: 2"] },
      },
      wires: { a: { from: "r0", to: "plain" }, a2: { from: "r0", to: "big", hidden: true }, b: { from: "r1", to: "bold" }, c: { from: "r2", to: "plain" } },
      steps: [
        { say: "Tri dela teksta, dva stila. Prvi i treći su tražili isti stil i dobili isti objekat, pa on ima dva vlasnika.", hl: ["return rc;", "Rc::strong_count(&runs[0].style)"], out: ["stilova 2, običan dele 2"], on: ["a", "c"], ok: ["plain"] },
        { say: "Fabrika stilove zna preko <code>Weak</code>: ume da ih nađe, ali se ne računa kao vlasnik. Zato je broj vlasnika 2, a ne 3.", hl: ["known: HashMap<Style, Weak<Style>>", "Rc::downgrade(&rc)"], on: ["fab"], old: ["plain", "bold"], set: { fab: { lines: ["zapisa: 2, a vlasnik nijednog"] } } },
        { say: "Korisnik uveća prvu reč. Stil se ne menja, nego se traži <b>drugi</b>, sa veličinom 20. Treći deo teksta ostaje na 14, iako je do malopre delio isti objekat.", hl: ["runs[0].style = styles.get(&changed)", "runs[0].text, runs[0].style.size"], out: ["Dobar 20, 14"], show: ["big", "a2"], hide: ["a"], on: ["r0", "a2"], ok: ["big"], old: ["plain"], set: { r0: { lines: ["stil 20"] }, plain: { lines: ["vlasnika: 1"] }, fab: { lines: ["zapisa: 3"] } } },
        { say: "Reč „dan“ se briše. Podebljan stil je imao samo nju, pa sa njom nestaje i on. Da fabrika drži <code>Rc</code>, ostao bi zauvek.", hl: ["runs.remove(1)", "println!(\"stilova pre"], out: ["stilova pre 3, posle 2"], hide: ["r1"], bad: ["bold"], ok: ["big", "plain"], set: { bold: { title: "oslobođen", lines: ["vlasnika: 0"] } } },
        { say: "Zapis u mapi je ipak ostao: ključ i <code>Weak</code> koji više ne vodi nikud. Mnogo manje curenje, ali curenje. Fabrika povremeno treba da izbaci takve zapise sa <code>retain</code>.", hl: ["println!(\"zapisa u fabrici"], out: ["zapisa u fabrici 3"], hide: ["bold"], bad: ["fab"], old: ["big", "plain"], set: { fab: { lines: ["zapisa: 3, živih stilova: 2"] } } },
      ],
      uml: {
        rows: [["Styles", "Run"], ["Style"]],
        classes: {
          Styles: { kind: "struct", role: "FlyweightFactory", fields: ["known: HashMap<Style, Weak<Style>>"], methods: ["get(style: &Style): Rc<Style>", "alive(): usize"] },
          Run: { kind: "struct", role: "Context", fields: ["text: &str", "style: Rc<Style>"] },
          Style: { kind: "struct", role: "Flyweight", fields: ["font: String", "size: u32", "bold: bool"] },
        },
        relations: [["Styles", "knows", "Style", "Weak"], ["Run", "holds", "Style", "Rc"]],
        note: "Dve strelice ka istom stilu nisu iste: <code>Run</code> ga drži u životu, a fabrika samo zna gde je. U osnovnom primeru i fabrika drži <code>Rc</code>; tamo slike slova treba da prežive, ovde stilovi ne.",
      },
      article: [
        ["Problem", "<p>Isti font, veličina, boja i razmak važe za cele pasuse, a uređivač tekst deli na mnogo malih delova. Kopija stila uz svaki deo troši memoriju, a i provera „da li su ova dva dela istog izgleda“ mora da poredi sva polja. Kod deljenih stilova iz iste fabrike dovoljno je <code>Rc::ptr_eq</code>.</p>"],
        ["Izmena bez kvarenja drugih", "<p>Deljeni stil je nepromenljiv, pa „uvećaj“ znači: napravi kopiju sa izmenom i zatraži je od fabrike. Ako takav stil već postoji, biće iskorišćen. <code>Rc::make_mut</code> bi takođe napravio kopiju, ali mimo fabrike, pa bi se deljenje postepeno izgubilo.</p>"],
        ["Zamka: fabrika koja sve pamti", "<p>Vuče li korisnik klizač za veličinu od 14 do 72, nastane šezdesetak stilova, a ostane jedan. Fabrika sa <code>Rc</code> ih sve čuva do kraja programa. <code>Weak</code> pušta stil, ali ostavlja ključ, koji ovde ponavlja ceo opis; čišćenje mrtvih zapisa je zato obavezan deo rešenja.</p>"],
        ["U stvarnom kodu", "<p>Pregledači dele izračunate stilove između elemenata, a program za tabele isti format ćelije čuva jednom i u ćeliji drži njegov redni broj. Kad stilova ima malo, a dokument se ceo odbaci odjednom, običan spisak i redni broj su jednostavniji od <code>Weak</code>.</p>"],
      ],
    },
  ],
});
