# Kako se pravi stranica u celini (patterns, rust_patterns, architecture)

Uzor je `patterns/decorator` (sva tri fajla u `src/`, `lib.rs` i `algorithm.js`). Pročitaj ga celog pre prvog reda. Važe i pravila iz `CLAUDE.md` za tekst i komentare.

## Oblik stranice

1. **Zadatak.** Konkretan problem sa brojevima ili tekstom iz unosa, najmanje 5 kadrova. Slika pokazuje nešto što čitalac pre toga nije znao: da redosled menja iznos, da se dve teme pomešaju, da broj vrsta raste kao proizvod. Poslednji kadrovi pokažu cenu naivnog rešenja ili nov zahtev koji ga lomi. Ne pokazuj rešenje i ne ponavljaj samo ulaz i izlaz.
2. **1. Bez obrasca.** Ono što bi razuman programer napisao prvo, u svom fajlu u `src/`. Nije karikatura. Vidi se **gde tačno** pukne na početnom primeru (pogrešan rezultat, zaboravljeno mesto, duplirana grana). Ako daje pogrešan odgovor, `valid(input, answer, scene)` ga proverava po njegovom, opisanom pravilu. Ako je tačno ali skupo za izmenu, to se vidi na crtežu.
3. **2. Obrazac**, sa ulogama iz knjige, u Rustu. Animacija prati stvarni tok poziva i podatke iz unosa, i ističe redove koda.
4. **3. Kraći oblik u Rustu** (zatvorenje, `enum` i `match`, `Clone`, `Iterator`, `OnceLock`...), samo kad je suštinski drugačiji. Ako ne postoji, scene su dve.
5. **Dublje**: odeljci Problem, Rešenje, Analogija, Struktura, Kad se primenjuje, Kako se implementira, Prednosti i mane, Veze sa drugim obrascima (sa vezama `../<ime>/index.html`), Više na refactoring.guru. Dve figure: „Struktura“ (uloge) i „Rešenje“ (nešto čega nema u scenama: zamka, varijanta, granica).
6. **Poređenje**: `verdict` kaže zašto je izabrano, „Gde izabrano gubi“, i „Brzina nije merena“ ako nije. U `article` obavezno tabela „Šta se menja kad stigne zahtev“, sa 4–6 stvarnih zahteva i kolonom za svako rešenje, zatim primer iz standardne biblioteke ili poznatog paketa (proveren, ne napamet ako nisi siguran), i „Šta je izostavljeno“.

`best` dobija ono što bi iskusan Rust programer uzeo za **taj** problem. To sme da bude i kraći oblik umesto obrasca iz knjige; tada stranica jasno kaže kada se ide na obrazac.

## Crtanje

- `strict: true` u `LC.start` je obavezno. Generator tada obara: preklopljen tekst, strelicu kroz tuđu kutiju ili preko teksta, kadar koji ništa ne menja, i premalo kadrova.
- `LC.diagram`: `box(key, {x,y,w,h}, naslov, {lines, state})`, `wire(key, a, b, {label, shift, state})` od ivice do ivice, `token(key, x, y, tekst)` za poruku koja putuje. Sve sem `token` vraća spisak oznaka, pa ide sa `...`.
- Isprekidana strelica (`state: "ghost"`) znači „implementira“, puna „zove“ ili „drži“. Stanja: `active` trenutno, `compare` upozorenje ili pogrešno, `found` rezultat, `seen` obrađeno.
- Oblik crteža neka odgovara ideji: omotači su ugnežđene kutije, stanje je graf prelaza, flyweight su mnoge strelice ka jednom primerku, medijator je zvezda naspram mreže svih sa svima, kompozit je stablo. Ne isti red kutija za sve.
- Slova najmanje 12. Scena stoji pored koda, pa je na ekranu oko 85 %. Visina 260–380.
- Iza poslednje rečenice ne ostaje prazna scena: sve što je važno je na slici i u poslednjem kadru, koji ima `answer`.

## Tekst

- Srpski, latinica, neutralan rod, bez nepotrebnih stranih reči. Nazivi obrazaca, uloga i kod su na engleskom. Broj i imenica se slažu (1 ivica, 2 ivice, 5 ivica); za promenljiv broj piši „kutija: 4“.
- Objašnjava se zašto. Bez fraza koje važe za svaki obrazac („fleksibilnost“, „lako održavanje“); svaka prednost i mana kaže na šta se tačno misli u ovom primeru.
- Tvrdnje o Rustu i biblioteci proveri kodom ili dokumentacijom. O brzini ne tvrdi ništa što nije izmereno. Broj mesta koja se menjaju prebroj u stvarnom kodu.
- Tekst sa refactoring.guru se ne prepisuje i ne prevodi; tamo vodi samo veza.

## Rust

- Svaki fajl se prevodi sam za sebe, izdanje 2021. Redovi do 76 znakova. Komentar uz svaki bitan korak, bez teksta koji je u `hl`. Bez neiskorišćenih delova i bez `unwrap` nad unosom.
- `lib.rs`: kratak `//!` opis, `mod` za svaki fajl, test `page_example` sa početnim primerom, krajnji slučajevi, i gde ima smisla poređenje rešenja na mnogo ulaza. Test treba da dokaže i tvrdnje iz teksta (nov omotač bez izmene starih, zamka koja puca).
- Globalno stanje u testovima: testovi idu uporedo, pa se ne oslanjaj na tačan broj.

## Primeri i UML

Svaki obrazac u `patterns/` ima i tabove „Primeri“ (tri cela programa) i „UML“. Oba su u `patterns/<ime>/examples.js`, a programi u `patterns/<ime>/examples/<ime_primera>.rs`. Uzor je `patterns/decorator`. Postojeći `algorithm.js` i `src/` se zbog toga ne menjaju.

**Program**

- Ceo, sa `main`, samo `std`, 40–100 redova do 76 znakova, na početku `//!` opis. Komentar uz svaki bitan korak. Bez neiskorišćenog koda i bez `unwrap` nad unosom.
- Problem iz stvarnog programa, iz druge oblasti nego osnovni primer i druga dva. Tri primera pokazuju tri različite strane obrasca: drugu varijantu, zamku ili granicu, a ne isto sa drugim imenima.
- Ispis je kratak (najviše oko 8 redova) i uvek isti: bez vremena, slučajnosti, adresa i obilaska `HashMap`-e. Vreme i kvar su ulaz. Niti samo ako im je ispis uređen.

**Opis primera** (oblik je u komentaru iznad `exampleScene` u `shared/lc.js`)

- `title` do oko 26 znakova, jer tri dugmeta stoje u jednom redu. `lead` kaže problem.
- 5–9 koraka. Svaki ima `say` (i zašto, ne samo šta), `hl` (delovi redova koji se u fajlu javljaju tačno jednom, posle `cargo fmt`) i menja nešto na slici. `out` je ono što program u tom koraku ispiše; sve zajedno mora da bude isto kao pravi ispis.
- Slika prikazuje **podatke** koji se menjaju (`set`), ne samo koja je kutija na redu. Raspored prati ideju obrasca. Širina scene je 760, a znak naslova je oko 8,4, reda ispod 7,2.
- `article` ima 3–5 odeljaka: problem, zašto baš ovaj obrazac, zamka, u stvarnom kodu. Tvrdnje o standardnoj biblioteci i paketima samo ako su sigurne.

**UML** (oblik je na početku `shared/uml.js`)

- `uml` na vrhu je osnovni primer sa stranice, iz jednog fajla u `src/` (onog sa ulogama iz knjige), sa ulogama u `role` i dijagramom sekvence. Svaki primer ima svoj `uml` sa klasama iz svog programa.
- `note` kaže po čemu se obrazac na dijagramu prepoznaje ili šta je u Rustu drugačije nego u knjizi. Ne prepričava strelice.
- Vrste veza biraj tačno: `owns` je polje, `Box` ili `Vec`; `holds` je `&`, `Rc`, `Arc`; `knows` je ključ, indeks ili kanal; `uses` je parametar ili poziv; `creates` pravi i vraća.
- Generator proverava da klase, polja i metode postoje u kodu, da svaka veza „implements“ ima svoj `impl`, i da linije ne idu kroz kutije i natpise. Kad ne prolazi, promeni red klasa ili ih prebaci u drugi red. Redova je najviše tri.
- Natpis `«create»` se dodaje sam uz `creates`. Kad ne staje ili se preklapa, ukloni ga praznim četvrtim članom: `["Live", "creates", "Bank", ""]`. Izostavljena veza se navodi u `note`.

## Provera

```
cargo fmt -p pat_<ime> && cargo clippy -q -p pat_<ime> --all-targets -- -D warnings && cargo test -q -p pat_<ime> --lib
awk 'length>76' patterns/<ime>/src/*.rs          # lib.rs sme duže; broji bajtove, pa naša slova računaj kao jedno
node scripts/dev/build_algorithms.mjs patterns <ime>   # uvek sa filterom
node scripts/dev/frames.mjs patterns/<ime> [dark]      # pa POGLEDAJ svaku sliku
node scripts/dev/figures.mjs patterns/<ime>
node scripts/dev/check_pages.mjs patterns/<ime>        # otvara stranicu, prolazi kroz sve primere i UML
```

Provera ne vidi da je crtež nejasan, pa se svaka zbirna slika pogleda, i ispravi ono što ne bi razumeo neko ko obrazac vidi prvi put. Bar jedna stranica po grupi i u tamnoj temi.
