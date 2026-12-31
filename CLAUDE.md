# LeetCode vežbe u Rustu

Svaki zadatak ima Rust rešenja i HTML animaciju koja redom prikazuje: zadatak, svako rešenje korak po korak, pa poređenje sa obrazloženjem zašto je izabrano baš ono. Tekst na stranici je srpski (latinica), a imena u kodu i naslovi pojmova su engleski.

## Stanje

- Urađeni su zadaci 1–500, redom kao na LeetCode-u. Sledeći je 501. Ovaj red promeni čim se doda novi zadatak.
- Zadaci 171–200 su urađeni po blokovima od 10. Zadaci preko 200 nisu na redu dok korisnik ne kaže. SQL zadaci (175–178, 180, 181–185, 196, 197, 262) i shell (192–195) su bez Rust-a: folder ima `sql/` ili `sh/` umesto `src/`, rešenja se proveravaju sqlite3 (`scripts/dev/sql_check.mjs`), bez merenja vremena. Kad MySQL oblik ne radi u SQLite-u (računanje datuma), `spec.sql.sqlite(upit)` ga prevodi samo za proveru; uzor je 0197.
- Tekstovi i ograničenja zadataka su napisani po sećanju, a nijedno rešenje nije slato na LeetCode. To u izveštajima tako i piše, dok se ne proveri.
- Kad se traži više zadataka odjednom, postupak i uputstvo za radnike su u `scripts/dev/BLOKOVI.md`.
- Drugi projekti koriste zbirku preko kartica i skilla `izbor-metode`; vidi „Kartice za druge projekte“. Plan i ostatak posla su u `todo.md`.
- Planiran je poseban odeljak sa poznatim algoritmima (32, nezavisno od zadataka); spisak je u `todo.md`.

## Raspored

```
index.html             glavna tabela svih zadataka (shared/catalog.js; podaci u shared/catalog.data.js su generisani)
problems/leetcode_XXXX_<kratko_ime>/
  src/<resenje>.rs     jedno rešenje po fajlu, slobodna funkcija sa LeetCode potpisom
  src/lib.rs           spisak SOLUTIONS i testovi koji teraju sva rešenja kroz iste slučajeve
  examples/bench.rs    merenje, upisuje bench.json
  problem.js           kadrovi, crtanje i tekst poređenja
  index.html           isti za sve zadatke osim <title>
  data.js, bench.json  generisano, ne menjati ručno
concepts/
  src/<pojam>.md       objašnjenje jedne teme, tehnike, strukture ili dela Rusta (izvor)
  *.html               generisano, ne menjati ručno
crates/concept_examples/ pušta sav Rust kod iz concepts/src kroz `cargo test`
map/index.html         mapa znanja: graf pojmova, popunjen pređenim zadacima (shared/map.js, shared/map.css)
paths/<putanja>.json   putanja učenja: stanice redom i zašto je svaka tu (izvor); paths.data.js je generisan
log/log.json           šta je kad dodato, jedan red po zahtevu (izvor); ostalo u log/ je generisano
cards/<problem>.md     kartica za druge projekte: kako problem izgleda, šta uzeti i kada drugačije (izvor)
cards/bench.json       vreme i memorija praktičnih oblika, generisano
crates/methods/        praktični Rust oblici metoda sa kartica, i njihovo merenje
skills/izbor-metode/   Claude skill; ~/.claude/skills/izbor-metode je veza ka ovom folderu
scripts/nadji.mjs      pretraga kartica; scripts/cards.mjs ih čita i proverava
crates/leetcode_types/ ListNode, TreeNode, Node (sa `next`), GraphNode, RandomNode, CycleNode i slični tipovi koje LeetCode dodaje sam, plus pomoćne funkcije za testove
shared/                motor (lc.js, lc.css) i lokalni D3; stranice rade bez interneta i preko file://
shared/uml.js          UML dijagrami klasa i sekvenci iz opisa (tabovi „UML“ i „Primeri“ u patterns/)
scripts/dev/build.mjs  pravi data.js, tabele i stranice pojmova (concepts.mjs) i proverava ih
scripts/dev/build_block.sh  gradi zadatke jednog bloka u četiri dela uporedo
scripts/dev/log.mjs    pravi stranicu Log i proverava da je svaka stranica upisana
scripts/dev/paths.mjs  proverava putanje i pravi paths/paths.data.js
scripts/dev/verify.sh  sve provere (fmt, clippy, testovi, build, stranice); nezavisni delovi idu uporedo (POSLOVA=7; sa 10 ponestane memorije)
scripts/dev/tests.mjs  svi testovi kao `cargo test --workspace --lib`, više paketa uporedo; zove ga verify.sh
scripts/dev/add_measure.mjs  upisuje merenje jedne kartice u cards/bench.json, bez merenja svih
scripts/dev/shots.mjs  slike scena, poređenja i pojmova za pregled okom
scripts/dev/bench_all.sh  konačno merenje više zadataka, dvaput, sa poređenjem krugova
scripts/dev/check_cards.mjs  spisak kartica koje čekaju; greška ako neki nov zadatak nema odluku
scripts/dev/check_docs.mjs   proverava adrese Rust dokumentacije i `#mesta` u pojmovima, zadacima i celinama (treba internet)
scripts/dev/check_phone.mjs  spisak scena gde se na telefonu ne vidi aktivno polje; sa brojem zadatka i odsečeni natpisi
scripts/dev/say.mjs XXXX        ispisuje tekst svih kadrova i zaključak poređenja, za čitanje; može i `algorithms/<ime>`
scripts/dev/sql_maria.mjs XXXX  pušta SQL rešenja i u privremenoj MariaDB, uz redovnu proveru u sqlite3
scripts/dev/add_links.mjs spisak.txt  upisuje povratne veze ka novim stranicama u stare
scripts/dev/copies.mjs pravi i spaja radne kopije kad više grupa radi uporedo
scripts/dev/BLOKOVI.md postupak za više zadataka odjednom
scratch/               rezervne kopije i radni folderi, ne ulazi u git
```

## Izgled

Tema je sveska na kvadratiće: kobaltne korice u zaglavlju, list sa mrežom na sceni, težina u bojama (lako zeleno, srednje narandžasto, teško crveno). Sve boje su promenljive na početku `shared/lc.css`, svaka kao `light-dark(svetla, tamna)`. U `problem.js` ne upisuj boje, nego koristi stanja oznaka, pa obe teme rade same. Temu bira jedna ikona iz `shared/shell.js` (sunce ili mesec; dok korisnik ne klikne, važi tema sistema), a učitava se u `<head>` pre CSS-a. Fontovi (Rubik, JetBrains Mono) su ugrađeni u `shared/fonts.css`. Novi izgled proveri u obe teme i na uskom ekranu; `?tema=dark` otvara stranicu u tamnoj.

## Novi zadatak

1. Prekopiraj oblik iz `problems/leetcode_0001_two_sum` (uzor). Workspace sam nalazi `problems/leetcode_*`.
2. `cargo fmt`, `cargo clippy --all-targets`, `cargo test --workspace --lib`, `cargo test --workspace --doc`
   - Ne običan `cargo test --workspace`: on gradi i primere, a svi paketi prave `examples/bench` pod istim imenom, pa ponekad padne na brisanju tog fajla.
3. `cargo run --release -p <paket> --example bench` (samo jedno merenje u isto vreme; tvrdnje o brzini u tekstu uporedi sa brojkama)
   - Kad rešenja zauzimaju memoriju čvor po čvor (liste, stabla), svako merenje ide kroz `leetcode_types::bench::in_fresh_process`. Inače ono koje je prvo na redu dobije urednu memoriju, a ostala razbacanu.
   - Kod lista i stabala pre svakog kruga zatraži i oslobodi oko 100 KB, da se sitni oslobođeni komadi spoje. Uzor: `problems/leetcode_0082_remove_duplicates_list_2/examples`.
   - Duboko stablo ili dugačka lista se oslobađaju rekurzivno, pa i samo brisanje ulaza može da prepuni stek.
   - Konačno merenje je na mirnom računaru, dvaput: `scripts/dev/bench_all.sh XXXX`. Odluku donose odnosi, a ne same nanosekunde.
   - Kad samo rešenje traje desetine nanosekundi, oslobađanje ulaza sakrije razliku. Uzor sa odloženim oslobađanjem: `problems/leetcode_0034_first_last_position/examples`.
   - Kad vreme zavisi od grananja, svaki poziv mora da dobije drugačiji ulaz. Isti ulaz procesor nauči napamet.
   - Svi projekti na ovom računaru dele jedan `target` (`~/.cargo/config.toml`). Kad se radi u više kopija projekta odjednom, svaka mora da ima svoj `CARGO_TARGET_DIR`, inače se izmeri program iz druge kopije.
   - Sat ne čitaj oko svakog poziva posebno, nego oko celog kruga: sistemski sat je ovde `hpet`, i jedno čitanje košta oko 1,2 µs.
   - Programe za merenje ne gradi zajedno (`cargo build -p a -p b --examples`): svi se zovu `bench`, pa jedan ume da dobije tuđ sadržaj i upiše tuđe brojke. `bench_all.sh` ih gradi jedan po jedan.
   - Putanja za `bench.json` se čita pri pokretanju (`std::env::var`), nikad `env!`.
4. `node scripts/dev/build.mjs XXXX` posle svake izmene Rust koda, merenja ili `problem.js`.
   - Kad je promenjen samo naslov, opis ili oznaka, dodaj `--samo-tekst` (radi i u `build_algorithms.mjs`): traje sekunde, jer ne prevodi Rust i ne proverava animacije. Cela provera tada nije potrebna.
   - Rešenja `build.mjs` prevodi kao Rust 2021, da bi kopirano rešenje radilo i na starijem izdanju, iako je projekat 2024. Zato `if let ... && ...` ne prolazi, iako ga clippy predlaže.
   - Nova oznaka složenosti se upisuje u spisak `COMPLEXITY` u `build.mjs`, na mesto po brzini rasta.
5. `node scripts/dev/check_phone.mjs XXXX` kaže šta je na telefonu odsečeno, a `node scripts/dev/check_pages.mjs` otvara sve stranice u Chrome-u, široko i na telefonu.
6. Pogledaj slike; provera ne vidi preklapanje teksta: `node scripts/dev/shots.mjs <folder> XXXX [dark] [phone]`. `index.html#<scena>:<kadar>` otvara tačno određen kadar.

7. Odluči šta je od zadatka korisno drugim projektima i upiši to u `meta.card`, **u istom poslu, bez posebnog zahteva**. Pravila su u „Kartice za druge projekte“. `build.mjs` staje dok odluke nema.

## Glavna tabela

`build.mjs` je popunjava iz `meta` u `problem.js` (`date`, `summary`, `topics`, `techniques`, `structures`, `rust`), a izabrano rešenje i složenost čita iz scena. Za oznake koristi nazive koji već postoje u `shared/catalog.data.js`, inače se isti pojam u filteru pojavi dvaput. `rust` su delovi jezika koje zadatak uvežbava.

## Stranice pojmova

Svaka tema, tehnika, struktura i deo Rusta iz `meta` ima stranicu u `concepts/`, a svaka od te četiri grupe ima i tabelu (`teme.html`, `tehnike.html`, `strukture.html`, `rust.html`).

- Kad zadatak uvede pojam koji još nema stranicu, napiši `concepts/src/<pojam>.md` **u istom poslu, bez posebnog zahteva**. `build.mjs` staje sa greškom dok stranica ne postoji, a isto tako i na stranici koju nijedan zadatak ne koristi i na vezi koja ne vodi nikud.
- `title` u zaglavlju je tačno onaj naziv koji stoji u `meta`. Naslovi su na **engleskom** (odluka korisnika), a uobičajen srpski naziv ide u red `serbian:`; prikazuje se ispod naslova i nalazi se pretragom. Tekst stranice ostaje srpski. Isti naziv u dve grupe (npr. Recursion kao tema i tehnika) deli jednu stranicu.
- Tekst je opširan: čemu služi, kako radi, zašto je tačno, kada ne pomaže, zamke, i veza ka sceni zadatka gde se vidi na delu. Uzor: `dva-pokazivaca.md`.
- Stranica za deo Rusta u zaglavlju ima bar jedan red `docs: naziv | https://doc.rust-lang.org/...` (može više); prikazuje se pre prvog odeljka, a `build.mjs` je zahteva. Pre upisa proveri da adresa i `#mesto` postoje; sve odjednom proverava `check_docs.mjs`.
- Veze: `[tekst](pojam:niz)`, `[tekst](problem:0001#scena)`. Spisak zadataka i srodni pojmovi na dnu nastaju sami.
- Rust blokovi se prevode i izvršavaju (`cargo test -p concept_examples --doc`), pa neka tvrdnje budu `assert_eq!`. Kod koji namerno ne radi ide u `rust,compile_fail`. Redovi do oko 85 znakova, da na širokom ekranu stanu bez pomeranja.
- Blok ` ```niz ` crta polja: red je `opis | 3 [7] (8) {15} ~2 _ -> 7:L`, redom obično, aktivno, poređeno, nađeno, prigušeno, prazno, strelica i polje sa natpisom ispod.

Svaki spisak i sve oznake su po abecedi (`alphabetical` u `concepts.mjs`; znaci se preskaču, pa je `&mut Option` kod slova m). Veze ka prethodnoj i sledećoj stranici (`LCShell.steps`) prate taj red, a kod zadataka broj zadatka. Nastaju same, na vrhu i na dnu. Pojam iz dve grupe ima po jedan red za svaku.

Traka sa vezama ka glavnim stranicama (`LCShell.bar` u `shared/shell.js`) mora da bude na **svakoj** stranici, sa svim vezama vidljivim i na telefonu i dok se stranica lista. Istaknuta je glavna stranica kojoj trenutna pripada (kod pojma iz dve grupe obe).

## Kartice za druge projekte

Kad Claude u drugom projektu piše kod koji traži, spaja ili nabraja podatke, skill `izbor-metode` ga upućuje na `scripts/nadji.mjs`, a ona na jednu karticu. Drugi projekat nikad ne čita celu zbirku.

Svaki zadatak u `meta.card` ima jednu odluku, ovim redom:

1. **Ime postojeće kartice**, kad zadatak daje bolju ili drugačiju varijantu istog problema. Upiši ga i u `problems` te kartice, i dodaj red u „Drugačije ako“ koji kaže kada baš on vredi.
2. **Ime nove kartice**, kad rešava problem koji se sreće u stvarnim programima, a još ga nema. Tada idu kartica, modul u `crates/methods` sa testovima, merenje u `examples/measure.rs`, i po potrebi dopuna skilla.
3. **`samo vežba: razlog`**, kad toga nema: gotova funkcija u biblioteci, zagonetka, oblik koji se ne sreće. Takvih je više od polovine, i to je u redu; suvišna kartica otežava pretragu.

`čeka: naziv buduće kartice` je dozvoljeno samo zadacima 1–100, koji su stariji od kartica. Za novije je to greška u `verify.sh`. Spisak onih koje čekaju: `node scripts/dev/check_cards.mjs`. Kad se takva kartica napravi, svim njenim zadacima promeni `meta.card`.

- Kartica je za **problem kakav se sreće u stvarnom programu**, a ne za zadatak ili metodu. Više zadataka deli jednu karticu, a zadatak bez praktične primene je nema.
- Zaglavlje: `title`, `when` (jedna rečenica, ispisuje se u pretrazi), `signals` (kako ljudi opisuju problem, na srpskom i engleskom), `code` (modul u `crates/methods`), `problems` ili `pages` (stranice drugih celina od kojih kartica potiče, npr. `data_structures/r_tree`; može i oba), i po potrebi `bench` (kad merenje nema isto ime kao kartica).
- Telo ima delove „Prvo proveri“ (baza, biblioteka, da li je ulaz uređen), „Uzmi“, „Drugačije ako“ i „Zamka“. Bez brojki u tekstu: tabela merenja se dodaje sama pri ispisu. Tvrdnje o brzini uporedi sa njom. Ime paketa koji nije meren nosi napomenu „nije meren ovde“.
- Kod u `crates/methods` je nad opštim tipovima, modul ne zavisi od drugih, i testovi ga porede sa rešenjem iz zadatka ili sa prostijim oblikom.
- Merenje: `cargo run --release -p methods --example measure`. Sa imenom kartice meri samo nju i ništa ne upisuje; izlaz tada upisuje `scripts/dev/add_measure.mjs`.
- `build.mjs` proverava da kartica ima sve delove, kod, zadatke ili stranice i merenje.
- Posle novih kartica dopuni skill ako uvode novu vrstu problema, i ponovi slepu probu iz `todo.md`. U `description` ide nekoliko reči (ceo opis do 1.450 znakova, jer se u spisku skillova ostatak ne vidi), a u „Šta zbirka pokriva“ pun opis.

## Kako radi animacija

- `frames(input)` vraća niz kadrova. Kadar je potpuno stanje, ne razlika, pa korak unazad radi sam od sebe. Svaki ima `say` (objašnjenje), `hl` (delovi teksta Rust redova koji se ističu, svaki se u fajlu javlja tačno jednom) i, u poslednjem kadru, `answer`.
- `draw(frame, input)` vraća oznake iz `LC.mark` (`cell`, `text`, `pointer`, `arc`, `link`). Isti `key` kroz kadrove znači isti predmet, i motor ga animira. Stanja: `idle`, `active`, `compare`, `found`, `seen`, `ghost`, `dim`.
- Binarno stablo: `LC.tree` (`parse`, `format`, `inorder`, `place`, `marks`); u Rustu `tree_from` i `tree_to_vec`.
- Stablo sa proizvoljnim brojem dece: `LC.nary` (isti oblik kao `LC.tree`, plus `levels`); u Rustu `nary_from`, `nary_to_vec` i `nary_free`. Tu su i `QuadNode` (427), `MultiNode` (430) i `ring_to_vec` za krug od čvorova stabla (426).
- `link` sa `arrow: true` je strelica (povezane liste, stabla).
- Scena je široka 760, a visinu zadaje `height`. Sa `fromLeft: true` se na telefonu vidi od leve ivice, a ne od sredine (tabla sudokua). Kad je istaknuto polje van ekrana, motor scenu sam pomeri do njega; natpisi i brojači se ne prate, pa neka stoje blizu crteža.
- `compare.race: [4, 6, 8]` zadaje veličine za trku. Bez njega trka nudi samo merene stepene desetice (1, 10, 100...).
- `input.random` i `input.valid` služe proveri: na slučajnim ulazima svaka scena mora da završi ispravnim odgovorom.
- Ako novom zadatku treba nova vrsta oznake (stablo, matrica, lista), dodaj je u `shared/lc.js`, pa ponovo pokreni proveru za sve zadatke.

## Tekst i komentari

- Objašnjenja su opširna, ne po jedna rečenica. Svaka scena ima `article` (spisak `[naslov, html]`): ideja, zašto je tačno, zamke, složenost sa konkretnim brojevima, detalji u Rustu. `compare.article` isto to radi za poređenje.
- `say` objašnjava i zašto, ne samo šta se desilo. Duže je kod prvog pojavljivanja koraka, a kraće kod ponavljanja.
- Pomoćne funkcije u rešenju idu unutar glavne funkcije, da bi „Kopiraj za LeetCode“ radilo.
- Rust kod ima komentare uz svaki bitan korak; prikazuju se i na stranici. Redovi do 76 znakova, da stanu bez pomeranja. Komentar ne sme da sadrži tekst iz `hl`.

## Poređenje

- Obradi sve **suštinski različite** pristupe, najviše pet po zadatku. Nema unapred određenog broja: tri su dovoljna ako ih više nema. Varijante iste ideje ne dobijaju svoju scenu, nego se pominju u odeljku „Šta je izostavljeno“ u `compare.article`, sa razlogom.
- Izabrano je uvek najbolje rešenje, ovim redom: (1) ispravno je i poštuje sva ograničenja zadatka, (2) ima najbolju složenost u najgorem slučaju, (3) kad je složenost ista, brže je u merenju, (4) kad je i to blizu, troši manje memorije i jednostavnije je. Izbor se donosi tek **posle** merenja. Ako izabrano negde gubi, to piše uz brojke.
- Tvrdnje o brzini dolaze iz `bench.json`, ne iz pretpostavki. Ako je rešenje sa gorom složenošću u praksi brže, to mora da piše.
- Početni primer treba da pokaže razliku između rešenja i bar jednu zamku, a ne da se reši u prvom koraku.

## Celine van zadataka

Pored zadataka postoji šest celina. Svaka ima folder sa `algorithm.js` (spec), generisanim `data.js` i `index.html`, i Rust crate u istom folderu. Crate-ovi su u workspace-u (`algorithms/*`, `data_structures/*`, `patterns/*`, `rust_patterns/*`, `memory/*`, `architecture/*`).

- `algorithms/`: nezavisni algoritmi iz `todo.md`. Urađeni su Binary search, Prefix sums, Merge sort, Quicksort, Heapsort, Breadth-first search, Depth-first search, Dijkstra's algorithm, Bellman-Ford, Floyd-Warshall, Kruskal's algorithm, Knuth-Morris-Pratt, Edit distance, Knapsack, Reservoir sampling, Insertion sort, Counting and radix sort, Quickselect, A* search, Tarjan's SCC, Max flow, Rabin-Karp, Aho-Corasick, Myers diff (obuhvata i LCS), Euclidean algorithm, Sieve of Eratosthenes, Fast exponentiation i Huffman coding. Uzor za kvalitet je `bfs` (i ostali): scena „Zadatak“ dokazuje ključno zapažanje slikom, a ne samo ponavlja ulaz i odgovor; početni primer pokazuje razliku i zamku.
- `data_structures/`: strukture napravljene od nule, sa merenjem i poređenjem sa std: Hash map, Ring buffer, Bloom filter, Skip list, B-tree (bez brisanja), Binary heap, Union-Find, LRU cache, Trie, Fenwick tree, Segment tree, Red-black tree, Slab with generations, Gap buffer, Count-Min Sketch, Bitset, HyperLogLog, Rope, K-d tree, LSM tree (delovi su nizovi u memoriji, bez diska), Indexed heap, Timing wheel, Interval tree, Suffix array, Persistent vector, Treap, Splay tree, Pairing heap, B+ tree (brisanje bez spajanja listova), Adaptive radix tree (bez brisanja), Van Emde Boas tree, Sparse table, Sqrt decomposition, Wavelet tree, Swiss table, Cuckoo filter, Minimal perfect hash, Quadtree, R-tree, Merkle tree (heš je samo za učenje, nije kriptografski), Hash array mapped trie, Piece table, Roaring bitmap, T-digest, SPSC queue. Izabrano rešenje ne mora da bude naslovna struktura: kad prostiji oblik pobedi u merenju, stranica to kaže (uzor `splay_tree`). Ko koristi gotovu strukturu, tome je stranica pojma; ovde je šta je unutra. Uzor je `hash_map`.
- `patterns/`: GoF obrasci (Adapter, Singleton, Command, Observer, Strategy, Builder, Decorator). Nazivi su na engleskom, a grupe su „Creational“, „Structural“ i „Behavioral“.
- `rust_patterns/`: obrasci i antiobrasci vezani za Rust jezik. Naslovi su na engleskom, tekst na srpskom.
- Urađeni su u `rust_patterns/`: Borrow instead of clone, Iterators, Exhaustive match, Question mark, Reserve String capacity, Newtype, Parse don't validate, Typestate, RAII guard, Arena indices, Cow, Take and replace, Split borrows, Enum/dyn/generics (`dispatch`), Error enum, Extension trait, Sealed trait, Interior mutability, Channels, Composition instead of Deref, Enum state instead of flags, Flexible parameters, Collect into Result, Short lock scope, Options struct with Default, Entry API, Option combinators, Let-else, Custom iterator, Associated types, TryFrom instead of as, Explicit overflow (`explicit_overflow`; ponašanje se razlikuje u debug i release izdanju, pa ga `verify.sh` pušta u oba, kao i `panic_or_result`), Weak back references, Error context, Safe wrapper around unsafe, Hash and Eq that agree, Total order for floats, Blanket implementation, Const generics for sizes, Retain and drain instead of removing in a loop, Read and Write instead of File, Redacted Debug for secrets, Panic or Result, Atomic update instead of load and store, Closure scope instead of returned guard, Return the input on failure, Explicit close instead of Drop, FromStr and Display round trip, Inject the clock, Dyn-compatible trait, LazyLock instead of static mut, Lock ordering, Graceful shutdown, From for errors instead of map_err, Condvar instead of a busy loop, Look up by &str, Reuse the read buffer, #[non_exhaustive], #[must_use], IntoIterator for your own type, impl Trait instead of Box<dyn Iterator>, macro_rules! only for repetition, Collect all errors, Slice patterns instead of indexing, Scoped threads instead of Arc, Owned struct instead of a lifetime parameter, Collect changes then apply, Enum instead of bool arguments, Private fields for invariants, Manual Clone instead of derive, No side effects in map, ExitCode instead of process::exit (testovi prevode i pokreću prave programe), Snapshot behind Arc, Check and act under one lock, Char boundaries instead of byte indices, Cheap clone handle, as_/to_/into_ conversions, Least demanding closure bound, Operator traits only when obvious, Capability token, Small required core with default methods, Bounds on impl instead of struct, FromIterator and Extend, Multi-key ordering, Enum instead of Any, Peekable instead of a flag, ControlFlow for early exit, Cached sort key, Opaque error with kind(), #[track_caller] (brojevi redova iz `src/` su u `LINES` u `algorithm.js`, menjaju se zajedno), Local results then merge, Cooperative cancellation, Return impl Display instead of String, Path instead of String, Re-export the public API (verzija 1.1 je u `next/`), Additive features (testovi grade male radne prostore, `--offline`), Compile-time assertions, #[expect] instead of #[allow], Table-driven tests i Test against a simple model. Kod koji namerno ne radi ide u `compile_fail,E0XXX` doktest; `verify.sh` proverava i kod greške.
- `architecture/`: 30 stranica o granicama, porukama, kvarovima i podacima; spisak je u `todo.md`. Pad, kvar i vreme su determinističan ulaz (na kom koraku pada), pa su i animacija i testovi ponovljivi, bez prave baze i mreže. Uzor je `architecture/outbox`.
- `memory/`: stack i heap uživo. Kratki Rust programi, red po red; crtež pravi `LC.memory` (`shared/lc.js`) iz opisa stanja `{ stack, heap, count }`, pa se položaji ne računaju rukom. Uzor je `memory/moves`. Program koji namerno ne radi je u `fail/`, a scena ima `fails: "E0382"`; generator proverava da `rustc` daje baš tu grešku. Blok sa `static: true` stoji u posebnom prostoru iznad heap-a (tekst u programu, `static`), a okvir sa `thread: "ime"` na stack-u druge niti. Scena koja vraća broj ima `number: true`. Kadar sa `life: { cols, rows, at }` ispod crteža dobija traku trajanja (`LC.lifeline`, uzor `memory/lifetimes`): red je vlasnik ili pogled (`of`), a deo pogleda posle kraja vlasnika je crven; generator traži crveno tačno kod programa sa `fails`. Red sa `parts` je nit, šta radi u kom koraku (uzor `memory/shared_state`), a `lock` na bloku piše ko drži bravu. Scena sa `crashes: "deo poruke"` je program koji se prevodi, a padne dok radi (panika, prepunjen stack): poslednji kadrovi nose `crash`, i generator proverava da program stvarno padne uz tu poruku (uzor `memory/refcell_runtime`). Kadar sa `bytes` ispod crteža dobija traku bajtova (`LC.byteRows`, do 24 u redu, uzor `memory/struct_layout`), a promenljiva sa `vt` je pokazivač od dva dela (uzor `memory/trait_objects`). Veličine i mesta polja imaju test; raspored bez `repr(C)` se prvo izmeri, pa crta. Šta je u registru a šta u programu, čita se iz asemblera i alatima `nm`, `size` i `readelf` (`memory/register_arguments`, `memory/executable_sections`; testovi ih traže na računaru). Alokator koji broji sme samo jednom po paketu (`memory/counting_allocator`). Program sa nedefinisanim ponašanjem (`memory/aliasing_rules`, `tricked`) se samo prevodi, nikad ne pokreće. Testovi koji čitaju asembler zavise od izdanja `rustc`-a: posle novog izdanja uporedi i tekst. Poslednji tab je „Pravila“ (`compare.tab`), bez izabranog rešenja. Kapaciteti i adrese sa slike imaju test u `lib.rs`. Iznad koda je prekidač „Samo funkcija | Sa main“ (početno je samo funkcija, izbor se pamti): `main/main.rs` i `spec.main` daju podatke, a kadrove pravi `LC.withMain`, pa se po stranici ne pišu posebno. Generator ceo program pokrene i ispis poredi sa slikom. Pošto su slike visoke, isti red dugmadi (Pusti, ◀ ▶, klizač) stoji i gore desno, u visini naslova; motor ga dodaje svakoj stranici sa `spec.main`. Iznad crteža se bira izgled: „Sažeto“ (`LC.memory`, početni), „Detaljno“ (polja `ptr`, `len`, `cap`, boja po vlasniku, premeštanje kao kretanje) i „Adrese“ (tabele sa izmišljenim adresama). Druga dva pravi `LC.memoryView` iz istih kadrova, pa stranica za njih ne piše ništa; generator ih proverava.
- Delovi memorije se pišu na engleskom, `stack` i `heap` (na stack-u, sa heap-a), jer su „stek“ i „hip“ korisniku zbunjujući. Stek kao struktura podataka (stranica pojma, monotoni stek) ostaje tako.
- Grupe se uvek pišu na engleskom. Nazivi scena i tekst ostaju na srpskom.
- Za svaku celinu generator je `node scripts/dev/build_algorithms.mjs [celina] [folder]`. Uvek zovi sa filterom, da ne prepravlja sve. `verify.sh` pokreće sve celine.
- Prethodna i sledeća stranica na stranici jedinice dolaze iz `nav.data.js` te celine (piše ga generator iz `nav.json` svake jedinice, uvek iz svih). Redosled: grupa (Creational, Structural, Behavioral, Searching, Ports and adapters), pa naziv.
- Kako se pravi stranica u `patterns/`, `rust_patterns/` i `architecture/`: `scripts/dev/OBRASCI.md`. Uzor je `patterns/decorator`. Sve stranice u te tri celine su rađene tako (`strict: true`).
- Ne pravi verziju za telefon u ovim celinama.

**Tab „Dublje“.** Ako spec ima `deep`, pojavljuje se tab „Dublje“ pre „Poređenja“. Sadrži dublje objašnjenje u odeljcima: Problem, Rešenje, Analogija, Struktura, Kad se primenjuje, Kako se implementira, Prednosti i mane, Veze sa drugim obrascima. Uz odeljke mogu da stoje male animacije, `deep.figures`, čiji su ključevi tačni naslovi odeljaka. Figura je `{ label, height, frames(input), draw(frame, input) }` i crta se kroz `LC.mark`, kao scena. Generator figure ne proverava. Za pregled svih kadrova: `node scripts/dev/figures.mjs patterns/<ime>` (slike u `scratch/figs/`, jedna zbirna po figuri).

Za sve scene i poređenje bilo koje jedinice: `node scripts/dev/frames.mjs algorithms/<ime> [dark]` (slike u `scratch/frames/`, sa tekstom ispod svakog kadra). Pregledaj ih pre kraja posla, jer generator ne vidi preklapanja.

**Tabovi „Primeri“ i „UML“.** Svaka stranica u `patterns/` ima tri cela programa u `examples/*.rs` i opis u `examples.js` (`LC.examples({ uml, list })`): crtež po koracima, istaknuti redovi i ispis programa, a ispod toga UML dijagram klasa. Tab „UML“ ima dijagram klasa i dijagram sekvence osnovnog primera. Generator svaki program pokrene i ispis poredi sa slikom, a klase, metode i veze „implements“ sa kodom. Dijagrame iz opisa crta `shared/uml.js`, bez ručnih položaja. Kako se pravi: `scripts/dev/OBRASCI.md`, „Primeri i UML“. `#primeri-2:3` otvara drugi primer na četvrtom kadru. Nov GoF obrazac dobija oba taba **u istom poslu**; ostale celine ih nemaju.

## Uporedo i mapa znanja

- Tab „Uporedo“ pravi motor sam (`pairView` u `shared/lc.js`), na svakoj stranici sa bar dva rešenja. `problem.js` i `algorithm.js` za njega ne pišu ništa. `#uporedo:<kadar>` otvara određen kadar.
- Mapa (`map/`) se crta iz `shared/catalog.data.js`: krug je pojam, linija je `related`, a popunjenost je udeo pređenih zadataka. Novi zadaci i pojmovi se pojave sami posle `build.mjs`.
- „Pređeno“ postavlja čitalac, dugmetom na zadatku ili na mapi. Čuva se u pregledaču (`LCShell.progress`, ključ `leetcode-predjeno`), ne u projektu.

## Putanje

Stranica `paths/` (`shared/paths.js`, `shared/paths.css`) vodi kroz postojeće stranice redom kojim se nadovezuju: pojam, algoritam ili struktura, pa zadaci.

- Izvor je `paths/<ime>.json`: `group` („Algorithms and data structures“, „Rust“ ili „Architecture“), `title` (engleski), `serbian`, `summary`, `intro` i `steps`. Stanica je `{ page, scene, why }`; `page` je broj zadatka, `concepts/<pojam>` ili `<celina>/<folder>`, a `scene` je tab koji se gleda, i ne mora da bude izabrano rešenje. Posle izmene: `node scripts/dev/paths.mjs`. Nova putanja se upisuje i u `ORDER` u toj skripti.
- Putanja ima 6 do 12 stanica. `why` kaže šta stanica donosi posle prethodne, i oslanja se samo na ono što je već pređeno. Red se piše ručno.
- Urađene su dvadeset četiri: Sliding window, Binary search, Stack, Linked list, Binary tree, Graphs, Backtracking, Dynamic programming, Hashing, Sorting, Prefix sums and range queries, Heap, Ownership and memory, Borrow checker, Smart pointers, Memory layout and speed, Idiomatic Rust, Error handling, Traits and generics, API design, Iterators and closures, Threads, Concurrency i Reliable messaging. Predlozi za ostale su u `todo.md`.
- Stranica otvorena sa `?putanja=<ime>` ispod trake dobija red sa mestom u putanji, razlogom i susednim stanicama. Pravi ga `shared/shell.js`, pa same stranice ne menjaju ništa.
- Pređeni zadaci su u istom spisku kao na mapi, a ostale stranice u `leetcode-predjeno-strane`.
- Putanje se ne upisuju u Log, jer ne dodaju nove stranice sa gradivom.

## Log

Tab „Log“ pokazuje šta je kad dodato: jedan red po zahtevu korisnika, a kolone su glavni tabovi sa vezama ka stranicama.

- Posle svakog zahteva iz kog nastanu stranice (zadaci, pojmovi, algoritmi, obrasci, arhitektura) dopiši red u `log/log.json`, **u istom poslu, bez posebnog zahteva**, pa pusti `node scripts/dev/log.mjs`. `when` je vreme zahteva, `done` vreme završetka, `session` prvih osam znakova oznake sesije.
- Izmene izgleda, alata i pravila, pitanja i predlozi se ne upisuju (odluka korisnika); `log.mjs` odbija red bez ijedne stranice. Više zahteva istog dana je više redova.
- `log.mjs` staje kad neki zadatak, pojam ili stranica celine nije ni u jednom redu.
- Ono što je radio Haiku se ne upisuje (odluka korisnika); te stranice stoje uz zahtev u kom su napisane ponovo.

Traka na vrhu ima tri grupe (`GROUPS` u `shared/shell.js`): stranice nastale iz zadataka u svom polju, samostalne celine, pa iza uspravne linije Putanje, Mapa i Log. **Log je uvek poslednji** (odluka korisnika); nova glavna stranica ide ispred njega, a broj veza se menja i u `check_pages.mjs`.

## Kraj posla

- `scripts/dev/verify.sh` pušta sve provere, osim `check_docs.mjs` i pregleda slika.
- Izveštaj kaže šta je izabrano, gde izabrano gubi (sa brojkama) i šta nije provereno.
- Pre poruke „gotovo“ proveri da nijedan sopstveni proces ili petlja ne radi. Kako, i zašto ne `pkill -f`: `scripts/dev/BLOKOVI.md`, odeljak „Procesi“.
