# Rad na više zadataka odjednom

Za jedan ili dva zadatka ovo ne treba: dovoljan je odeljak „Novi zadatak“ u `CLAUDE.md`. Ovde je postupak kojim su rađeni zadaci 61–120: blokovi po 10, četiri radnika (agenta) uporedo, a glavna sesija spaja, meri i proverava.

Radnike pokreći samo kad je traženo više zadataka odjednom. Važi ceo `CLAUDE.md`; ovaj fajl dodaje samo ono što je posebno za blokove.

## Oznake

- `P` je koren projekta.
- `R` je radni folder bloka, `P/scratch/blok_<prvi>_<poslednji>` (na primer `scratch/blok_101_110`). Ne ide u `/tmp`, jer se `/tmp` briše pri restartu, pa bi nedovršen blok propao.
- Grupe su `A`, `B`, `C`, `D`. Svaka radi u svojoj kopiji `R/<grupa>`.

## Postupak glavne sesije

1. **Podela.** Srodni zadaci idu istoj grupi (liste zajedno, stabla zajedno). Unapred odredi koje nove pojmove blok uvodi, sa tačnim imenom fajla i naslovom, i dodeli svaki tačno jednoj grupi.
2. **Motor unapred.** Ako bloku treba nova vrsta crteža ili novi LeetCode tip, dodaj ih u `shared/lc.js` i `crates/leetcode_types` **pre** pravljenja kopija. Tako su stabla (`LC.tree`, `TreeNode`) stigla pre zadataka 94–100.
3. **Kopije.** `node scripts/dev/copies.mjs make R A B C D`. Folder `R` pre toga ne sme da postoji.
4. **Radnici.** Svakom pošalji: oznaku grupe, pun put do `P` i `R`, zadatke, dodeljene pojmove i pojmove koje prave druge grupe. Uputi ga da pročita `CLAUDE.md` i odeljak „Pravila za radnike“ u ovom fajlu.
   - Ako radnika prekine istekla prijava ili ograničenje, nastavi istog radnika porukom. Rad u njegovoj kopiji ostaje.
   - Dok radnici rade, glavna sesija sme da doteruje projekat: spajanje je trostrano, pa se izmene ne gube.
5. **Spajanje**, kad sve četiri grupe završe: `node scripts/dev/copies.mjs merge R A B C D`. Zatim `node scripts/dev/build.mjs` bez broja.
   - Pogledaj da li su dve grupe napravile istu stranicu pojma pod različitim imenom. Ako jesu, spoji ih u jednu i ispravi veze.
   - `grep -rl ZAMENA concepts/src` ne sme da nađe ništa.
   - **Kartice za druge projekte.** Radnici su u `meta.card` upisali odluku za svaki zadatak. Nove kartice pravi glavna sesija, sada, jer sve dele `crates/methods` i jedno merenje: pregledaj predloge iz izveštaja, spoji slične, napravi karticu, modul, testove i merenje, i zameni `čeka: ...` imenom kartice. `node scripts/dev/check_cards.mjs` mora da prođe.
6. **Konačno merenje.** `scripts/dev/bench_all.sh 0101 0102 ...`, kao posao u pozadini, sa izlazom u `R/bench.txt`. Posle njega, ako ima novih kartica, `cargo run --release -p methods --example measure`.
   - Za to vreme ne radi ništa drugo: ni build, ni testovi, ni slike, ni radnici sledećeg bloka.
   - Znak `(!staro)` u izlazu znači da se krugovi razlikuju preko 15 %. Kad sva rešenja skoče zajedno, to je takt procesora i odnosi važe. Kad skoči samo jedno, ili se promeni redosled, taj zadatak izmeri ponovo.
   - Pre `bench_all.sh` pogledaj `uptime` i da li build još radi. Posle ponovljenog merenja opet `build.mjs`: stranica čita `data.js`, a ne `bench.json`.
   - Tek sada se potvrđuje izabrano rešenje. Ako je redosled drugačiji nego kod radnika, menja se izbor, a ne merenje.
7. **Tvrdnje o brzini.** Radnici u izveštaju navode `fajl:red` svake rečenice o brzini koja nije izračunata iz `bench.json`. Svaku uporedi sa konačnim brojkama i ispravi. Pročitaj i izračunat tekst poređenja: rečenica oko broja („čas na jednu, čas na drugu stranu“) ume da prestane da važi.
8. **Provere.** `node scripts/dev/build.mjs`, pa `scripts/dev/verify.sh`, pa `node scripts/dev/check_docs.mjs` (treba internet).
9. **Bez slika i bez telefona.** Korisnik ne želi snimke ekrana, a verzija za telefon se ne pravi. Crtež čuvaju stroge provere: `strict: true` u `LC.start` svakog novog zadatka (preklapanje teksta, strelice kroz kutije, kadrovi bez promene). U izveštaju piše da izgled nije gledan okom.
10. **Posle svake ispravke** ponovo `build.mjs XXXX` za taj zadatak, i `check_pages.mjs` na kraju.
11. **Izveštaj korisniku**, posle svakog bloka: tabela „zadatak, izabrano, gde gubi“ sa brojkama, nove i dopunjene kartice, zatim šta je popravljeno usput i šta nije provereno.
12. **Čišćenje.** Vidi „Procesi“. Upiši novo stanje u `CLAUDE.md` (odeljak „Stanje“). `R` obriši tek kad su provere prošle i izveštaj poslat.

## Prerada postojećeg zadatka

- Teme, tehnike, strukture, delovi Rusta, izabrano rešenje i odluka o kartici stoje samo u `meta` i u scenama. Upiši ih **iznova, prema novom rešenju**; glavna tabela, filteri i spiskovi na stranicama pojmova se sami prepravljaju.
- Stranica pojma koju posle prerade niko ne koristi se briše. Ona koju koriste i drugi zadaci zadržava naslov i ime fajla.
- Nazivi scena (`id`) su deo veza `problem:0173#stek`. Posle promene potraži stare: `grep -rn "problem:0173" concepts/src problems`.
- Kartice: proveri red `problems` i rečenicu koja pominje zadatak.
- Spajaj sa `scripts/dev/merge_block.sh R A:0201 B:0203 ...`. Običan `copies.mjs merge` ne prenosi brisanje i preskače nepromenjene fajlove, pa skripta ceo folder zadatka zameni kopijom. Obrisane stranice pojmova ukloni ručno.

## Procesi

- Petlja koja čeka neki proces preko `pgrep -f tekst` nađe i samu sebe, jer i njena komanda sadrži taj tekst, pa se nikad ne završi. Umesto toga čekaj određen pid (`tail --pid=PID -f /dev/null`) ili pusti posao u pozadini i sačekaj obaveštenje.
- Iz istog razloga ne koristi `pkill -f`: ume da ugasi sopstveni shell. Gasi po pid-u, i samo ono što je ova sesija pokrenula.
- Pre poruke „gotovo“ pogledaj šta je ostalo: `ps -eo pid,ppid,etime,args | grep -E 'shell-snapshots|bench|headless|shots'`. Nije dovoljno tražiti samo Chrome i merenja. Procesi drugih Claude sesija se prepoznaju po roditelju i radnom folderu (`readlink /proc/PID/cwd`) i ne diraju se.

## Pravila za radnike

**Gde se radi**

- Piši samo u svojoj kopiji `R/<grupa>` i u `R/tmp_<grupa>`. Glavni projekat je samo za čitanje. Koristi uvek pune putanje, jer se shell vraća u glavni projekat.
- U svakoj cargo komandi stoji `CARGO_TARGET_DIR=R/target_<grupa>`. Bez toga grupe dele jedan `target`, pa se izmeri tuđ program.
- Radi direktno, bez daljih agenata. Ništa ne objavljuj i ne šalji nikome.

**Zadatak**

- Od dva do pet suštinski različitih rešenja (dva samo kad ih zaista nema više), tačno jedno sa `best`. Ako izabrano na dozvoljenom ulazu gubi preko 10 %, prvo pokušaj da ga ubrzaš; ako ne uspe, to piše i na stranici i u izveštaju.
- `article` ima 5–7 odeljaka po rešenju. Čitaocu se obraćaj u neutralnom rodu. Prvi red svakog Rust fajla je `//!` opis.
- `src/lib.rs` ima LeetCode primere, krajnje slučajeve, najveća ograničenja i poređenje svih rešenja na slučajnim ulazima.
- Početni primer ima najviše oko 40 kadrova po sceni. Tekst iz ulaza u `say` ide kroz `LC.esc`. `parse` ograničava ulaz na ono što staje na scenu, a `valid` proverava odgovor nezavisno od scena.
- Pre prvog `problem.js` pročitaj ceo jedan sa istim crtežom: niz 0055, tekst 0058, matrica 0054, lista 0092, tabela 0097, kombinacije 0090, stubovi 0084, stablo 0094, dva stabla 0100.
- `meta.date` je dan kada se zadatak radi.

**Merenje kod radnika je okvirno**

- `flock R/bench.lock env CARGO_TARGET_DIR=... cargo run --release -p <paket> --example bench`, dvaput, najviše oko minut po pokretanju. Brava čuva da dve grupe ne mere istovremeno.
- Brojke u poređenju računaj iz `bench`. Rečenice o brzini bez brojke neka budu oprezne, i svaku navedi u izveštaju.
- Trka uzima samo veličine za koje sva rešenja imaju merenje. Sporom rešenju za veliko n upiši `null`, ali bar jedna veličina mora da bude zajednička.

**Pojmovi**

- Prvo pogledaj postojeće nazive u `shared/catalog.data.js`. Novu stranicu pravi za dodeljene pojmove, i za one koje zadatak uvede a nisu dodeljeni drugima.
- Kad ti treba pojam koji pravi druga grupa, napravi kratku zamenu sa tačno tim imenom fajla i naslovom, i sa rečju `ZAMENA` u `summary`. Spajanje je preskače.
- Postojeće stranice smeš malo da dopuniš (`related`, rečenica sa vezom). Ne vezuj se za zadatke druge grupe iz istog bloka.

**Kartice za druge projekte**

- Za svaki zadatak upiši odluku u `meta.card`, po pravilima iz `CLAUDE.md`. Postojeće kartice vidiš sa `node scripts/nadji.mjs --spisak`.
- Kad zadatak ide uz postojeću karticu, dopuni je (`problems` i red u „Drugačije ako“).
- Kad zaslužuje novu, upiši `čeka: naziv` i u izveštaju predloži: kako problem izgleda u stvarnom programu, šta uzeti, kada drugačije, zamku i koje načine izmeriti. Karticu i modul pravi glavna sesija.

**Zajednički fajlovi**

- `shared/`, `scripts/` i `crates/` se ne menjaju, osim spiska `COMPLEXITY` u `build.mjs`. Ako je izmena motora neophodna, neka bude najmanja moguća, i prijavi je.

**Pre kraja**

- `cargo fmt --check`, clippy bez upozorenja i testovi za svoje pakete, `cargo test -p concept_examples --doc`, `build.mjs` za svoje zadatke, jednom `check_pages.mjs`.
- Slike ne pravi. Umesto toga `strict: true` u `LC.start`, i pročitaj redom tekst svih kadrova početnog primera (`node scripts/dev/say.mjs XXXX`). SQL rešenja proveri i sa `node scripts/dev/sql_maria.mjs XXXX`.
- Proveri da nijedan tvoj proces ne radi, ni petlja koja nešto čeka.
- **Izveštaj**, najviše 40 redova: po zadatku izabrano i razlog sa odnosima; gde gubi; odluka o kartici i predlozi za nove; novi pojmovi; izmene zajedničkih fajlova; `fajl:red` tvrdnji o brzini za proveru; šta nije provereno ili urađeno.
