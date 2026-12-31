# Za kasnije

## Da drugi projekti koriste ovu zbirku za izbor metode

**Cilj.** Kad Claude u nekom drugom projektu naiđe na problem (pretraga, spajanje, duplikati…), da ovde brzo nađe najbolju metodu, proveren Rust kod i izmereno vreme i memoriju, umesto da smišlja iz početka.

**Urađeno (proba, 13. 12. 2026):** 12 kartica (`cards/`, u međuvremenu dodato: `stablo`, `najjeftiniji-put`), praktični Rust oblici sa merenjem vremena i memorije (`crates/methods`), pretraga (`scripts/nadji.mjs`) i skill `izbor-metode`. Kako se prave i održavaju piše u `CLAUDE.md`, „Kartice za druge projekte“. Jedno pitanje košta oko 1.500–2.000 tokena (procena po broju znakova): skill, pretraga i jedna kartica.

**Rezultat slepe probe:** 15 od 15. Jedan agent je napisao 15 izmišljenih opisa (11 pokrivenih, 4 ne), a drugi ih je rešavao samo preko skilla. Doslovno ubačen opis pogađa pravu karticu samo u 6 od 11 slučajeva, pa skill traži da se problem opiše opštim rečima, a skripta uvek ispisuje i naslove ostalih kartica. Posle probe su kartice i kod popravljeni po kritikama agenta; sa tim izmenama proba nije ponavljana.

**Ponovljena proba posle kartice `stablo` (13. 12. 2026):** opet 15 od 15 (11 pokrivenih, 4 ne). Po kritikama su dopunjeni kartica i `tree_walk.rs`; sa tim izmenama proba nije ponavljana. Ostalo od kritika: `slican-tekst` ne kaže kako se daje nekoliko predloga, a `najduzi-deo` nema kod za najduži niz kad uslov važi za svaki zapis posebno.

**Ponovljena proba posle kartice `najjeftiniji-put` (13. 12. 2026):** 15 od 15, sa drugim opisima (11 pokrivenih, 4 ne, birana da liče na najjeftiniji put). Skripta je za sva četiri nepokrivena na prvo mesto stavila baš tu karticu, pa sada njen `when` kaže i šta ne pokriva. Sa tim izmenama proba nije ponavljana.

**Nove kartice posle bloka 121–130 (17. 12. 2026):** `najveci-rast`, `povezane-oblasti`, `najmanje-koraka`; `najduzi-deo` je dobila `longest_streak` i `longest_run_of_values`. Opis skilla je dopunjen, a slepa proba sa njima još nije ponovljena.

**Nove kartice posle bloka 131–140 (17. 12. 2026):** `najnize-stanje`, `kopija-sa-vezama`, `rastavljanje-na-reci`. Opis skilla je dopunjen, a slepa proba sa njima nije ponovljena.

**Nova kartica posle bloka 151–160 (17. 12. 2026):** `citanje-u-delovima`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Nove kartice posle bloka 141–150 (17. 12. 2026):** `krug-u-lancu`, `lru-kes`. Opis skilla je dopunjen, a slepa proba sa njima nije ponovljena.

**Nova kartica posle prerade 181–190 (19. 12. 2026):** `prvih-k-po-grupi`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Posle prerade 201–240 (20. 12. 2026):** iznova su napisane `redosled-zavisnosti`, `pretraga-po-prefiksu`, `najveci-k`, `najvece-istovremeno`, `izraz-iz-teksta` i `maksimum-u-prozoru`, sa modulima i merenjem. Opis skilla je dopunjen, a slepa proba nije ponovljena. Predlozi koji nisu napravljeni, jer su ređi: `bez-jednog` (šta ostaje bez svakog pojedinačnog člana, 0238), preklapanje kraja jednog i početka drugog izvoda (KMP, 0214), zbir nad prozorom koji ne može da se oduzme (dva steka, 0232).

**Slepa proba ponovljena 22. 12. 2026**, sa svim karticama do `najblizi-dogadjaj`: 15 od 15 tačno, a sva četiri nepokrivena opisa su prepoznata. Našla je grešku u `read_framed` (prekid usred dužine se računao kao uredan kraj) i zastareo spisak nepokrivenog u skillu; oba su ispravljena. Ostale zamerke, nisu urađene: `nadji.mjs` i za nepokriven problem ponudi do četiri kartice; `rastavljanje-na-reci` ne kaže šta kad reč nije u rečniku; `spajanje-uredjenih` ne kaže da se poredi ceo zapis; `povezane-oblasti` ne kaže kako se dobija najveća površina.

**Nove kartice posle bloka 271–290 (22. 12. 2026):** `prva-promena-odgovora`, `naizmenicno-opsluzivanje`; `najmanje-koraka` je dobila `distance_to_nearest`. Opis skilla je dopunjen, a slepa proba sa njima nije ponovljena.

**Nova kartica posle bloka 291–300 (25. 12. 2026):** `najmanje-premestanja`; `najveci-k` je dobila stalnu medijanu i najmanji zbir udaljenosti. Opis skilla je dopunjen, a slepa proba nije ponovljena. Predlog: modul za stalnu medijanu (dva hipa).

**Nova kartica posle bloka 301–310 (25. 12. 2026):** `zbir-dela-niza`; dopunjene `povezane-oblasti` i `ugnjezdjenost`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 311–320 (25. 12. 2026.):** nove `skup-osobina` i `neslaganje-redosleda`; dopunjene `grupisanje` i `najmanje-koraka`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 321–330 (25. 12. 2026.):** nova `izbor-do-zbira`, pa zadaci 39 i 40 više ne čekaju; dopunjene `najduzi-deo`, `neslaganje-redosleda`, `povezane-oblasti` i `redosled-zavisnosti`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 331–340 (25. 12. 2026.):** nova `spajanje-deonica`; dopunjene `stablo` i `najduzi-deo`. Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 341–350 (29. 12. 2026.):** novih nema; dopunjene `stablo`, `maksimum-u-prozoru` (pokretni prosek), `najveci-k` (k najčešćih), `uparivanje-po-kljucu` i `grupisanje`. Slepa proba nije ponovljena.

**Kartice posle bloka 351–360 (29. 12. 2026.):** nova `razmak-istih-poslova`; dopunjene `spajanje-opsega` (pojedinačni brojevi), `spajanje-uredjenih` (samo prvih nekoliko) i `bez-duplikata` (isti zapis ponovo tek posle zadatog vremena). Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 361–370 (29. 12. 2026.):** novih nema; dopunjene `najvece-istovremeno` (isti iznos celom opsegu), `zbir-dela-niza` (najveći zbir do granice), `maksimum-u-prozoru` (broj događaja u poslednjih N minuta) i `stablo` (krugovi od dna). Slepa proba nije ponovljena.

**Kartice posle bloka 371–380 (30. 12. 2026.):** nove `slobodan-broj` (pokriva i zadatak 41, koji je čekao) i `slucajan-clan`; dopunjene `najveci-k` (k kombinacija iz dva spiska), `prva-promena-odgovora` (provera sa tri odgovora) i `izbor-do-zbira` (na koliko načina). Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 381–390 (30. 12. 2026.):** nova `stablo-iz-uvlacenja` (388); dopunjene `slucajan-clan` (381, 382, 384), `grupisanje` (383, 387) i `uparivanje-po-kljucu` (389). Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Kartice posle bloka 391–400 (30. 12. 2026.):** nove `tacno-pokrivanje` (391) i `preracunavanje-jedinica` (399); dopunjene `najduzi-deo` (395), `slican-tekst` (392), `citanje-u-delovima` (393), `zbir-dela-niza` (396) i `slucajan-clan` (398). Opis skilla je dopunjen, a slepa proba nije ponovljena.

**Slepa proba ponovljena 30. 12. 2026**, sa svim karticama do `preracunavanje-jedinica` i skraćenim opisom skilla: 15 od 15 tačno (11 pokrivenih, među njima svih pet novih posle bloka 371, i 4 nepokrivena). Ograda: oba agenta su videla spisak ključnih reči iz opisa skilla. Po zamerkama je dopunjeno osam kartica i rečenica u skillu o izboru po težini; sa tim izmenama proba nije ponavljana. Nije urađeno: izvlačenje više dobitnika po težini bez ponavljanja, i sve greške odjednom u `exact_cover`.

**Kartice posle bloka 401–410 (30. 12. 2026.):** novih nema; dopunjene `prva-promena-odgovora` (410) i `najjeftiniji-put` (407, put čija je najgora deonica najmanja). Predlog, nije urađeno: oblik „najgora deonica“ u `crates/methods`. Slepa proba nije ponovljena.

**Kartice posle bloka 411–420 (30. 12. 2026.):** novih nema; dopunjene `najduzi-deo` (413), `najveci-k` (414), `izbor-do-zbira` (416), `krug-u-lancu` (418, stanje posle ogromnog broja koraka) i `povezane-oblasti` (417, 419). Predlog, nije urađeno: `reachable_from` sa uslovom nad prelazom, a ne samo nad poljem. Slepa proba nije ponovljena.

**Kartice posle bloka 421–430 (30. 12. 2026.):** novih nema; dopunjene `najduzi-deo` (424, isti uz najviše k izuzetaka), `sve-kombinacije` (425) i `stablo` (427, 428, 429). Slepa proba nije ponovljena.

**Kartice posle bloka 431–440 (30. 12. 2026.):** nova `najcesci-uz-promene` (432, modul `live_counts`); dopunjene `stablo` (431), `zbir-dela-niza` (437), `najmanje-koraka` (433), `najvece-istovremeno` (435, jedna sala i što više termina), `opseg-u-uredjenom` (436), `tekst-u-tekstu` (438) i `izraz-iz-teksta` (439). Opis skilla je dopunjen, a slepa proba nije ponovljena. Predlog, nije urađeno: `most_compatible` u `overlap_peak`.

**Kartice posle bloka 441–450 (30. 12. 2026.):** novih nema; dopunjene `bez-duplikata` (442), `slobodan-broj` (448), `grupisanje` (443, 447), `redosled-zavisnosti` (444, kad je redosled jedini mogući) i `stablo` (449, 450). Bez kartice su 441, 445 i 446.

**Kartice posle bloka 451–460 (30. 12. 2026.):** nova `najmanji-dovoljan` (455, modul `smallest_enough`); dopunjene `grupisanje` (451), `najvece-istovremeno` (452), `izbor-do-zbira` (454), `krug-u-lancu` (457), `prva-promena-odgovora` (458), `tekst-u-tekstu` (459) i `lru-kes` (460). Opis skilla je dopunjen, a slepa proba nije ponovljena. Predlog, nije urađeno: LFU oblik u `crates/methods`.

**Kartice posle bloka 461–470 (30. 12. 2026.):** nova `poravnanje-dugova` (465, modul `settle_up`); dopunjene `najveci-k` (462), `povezane-oblasti` (463), `krug-u-lancu` (466) i `slucajan-clan` (470). Opis skilla je dopunjen, a slepa proba nije ponovljena. Predlog, nije urađeno: skok kroz krug sa budžetom u `cycle_in_chain`.

**Kartice posle bloka 471–480 (30. 12. 2026.):** nova `klizni-percentil` (480, modul `rolling_ranks`); dopunjene `rastavljanje-na-reci` (472), `izbor-do-zbira` (473, 474) i `najblizi-dogadjaj` (475). Opis skilla je dopunjen, a slepa proba nije ponovljena. Zadatku 149 je dodat pojam „Cross product“.

**Kartice posle bloka 481–490 (30. 12. 2026.):** novih kartica nema; dopunjene `najduzi-deo` (485, 487) i `povezane-oblasti` (490). Skill nije menjan.

**Kartice posle bloka 491–500 (30. 12. 2026.):** nova `izbor-po-tezini` (497, modul `weighted_pick`); dopunjene `izbor-do-zbira` (494), `spajanje-opsega` (495), `najblizi-dogadjaj` (496), `neslaganje-redosleda` (493), `najjeftiniji-put` (499) i `najmanje-koraka`. Opis skilla je dopunjen. Predlog, nije urađeno: kartica „prvi sledeći veći ili manji“ uz zadatke 84 i 85, koji i dalje čekaju.

**Slepa proba ponovljena 30. 12. 2026. uveče**, sa svim karticama do `izbor-po-tezini`: 15 od 15 tačno (11 pokrivenih, među njima svih pet novih posle bloka 431, i 4 nepokrivena). Po zamerkama je dopunjeno šest kartica, među njima netačan savet u `najduzi-deo` („oduzmi prekid“), i spisak nepokrivenog u skillu; sa tim izmenama proba nije ponavljana. Nije urađeno: opšta funkcija za stanje i zbir posle ogromnog broja koraka (418), sve greške odjednom u `exact_cover` i `parents`, oznaka slabog pogotka u `nadji.mjs`.

**Kartice za strukture (30. 12. 2026. uveče):** prvih šest koje potiču od stranica, a ne od zadataka (zaglavlje `pages`): `percentil-toka` (modul `stream_percentile`), `vec-vidjeno` (`seen_filter`), `mapa` (`map_index`), `razlike-kopija` (`copy_diff`), `stare-verzije` (`versioned_map`) i `skupovi-brojeva` (`number_set`). Skill je dopunjen, a slepa proba ponovljena: 15 od 15 (11 pokrivenih, 4 ne). Po zamerkama su posle probe dodati `nearest_k`, provera broja delova u `copy_diff`, i slanje i čuvanje za percentile i filter; sa tim izmenama proba nije ponavljana. Predlog, nije urađeno: rang u skupu koji se menja (treap), veliki tekst koji se uređuje (piece table).

### Koraci

- [ ] Proba na **stvarnim** problemima iz drugih projekata. Zapisati šta je traženo, šta je nađeno i da li je savet bio dobar.
- [ ] Kartice koje čekaju: 6 njih, za 8 zadataka iz prvih 100. Spisak: `node scripts/dev/check_cards.mjs`. Prvo one koje zatrebaju u praksi.
- [x] Svaki zadatak ima odluku (`meta.card`): kartica, čeka ili samo vežba. `build.mjs` to traži i za nove.
- [ ] Kad kartica bude preko 40, proveriti da li ispis svih naslova i dalje košta malo.
- [ ] Odluka: samo za lično korišćenje, ili i `methods` kao Rust biblioteka koju projekti direktno uključe.

### Kako se ponavlja slepa proba

Zaključaj kartice. Jedan agent, kome se ne pokažu kartice, piše 15 opisa iz raznih oblasti, od toga 4 nepokrivena, i ključ u poseban fajl. Drugi dobija samo opise i skill, i za svaki kaže karticu ili „nema“, uz kritiku saveta. Prolazi ako je tačno bar 12 i ako nijedan nepokriven nije uklopljen na silu.

### Na šta paziti

- Izbor „najboljeg“ ovde važi za ograničenja sa LeetCode-a. U stvarnom projektu su veličine drugačije, pa kartica mora da kaže i za koje veličine važi, i šta izabrati van njih.
- Za mnogo toga je u stvarnom programu najbolje ono iz standardne biblioteke (`sort`, `dedup`, `find`, `binary_search`). Kartica to treba da kaže prva.
- Zbirka ne pokriva grafove, keš, geografske upite, raspoređivanje uz ograničenja ni rad sa bazom. Deo toga dolazi sa kasnijim zadacima.

## Poseban odeljak: poznati algoritmi

Algoritmi sami za sebe, nezavisno od LeetCode-a: ne moraju da se javljaju ni u jednom zadatku. Svaki dobija isto što i zadatak: Rust izvedbe, animaciju korak po korak, merenje i poređenje. Poređenje ovde ne bira jednog pobednika, nego kaže kada koji vredi (veličina ulaza, stabilnost, skoro uređen ulaz...).

### Pre prvog algoritma

- [x] Raspored: `algorithms/<ime>/` (`algorithm.js` umesto `problem.js`, bez broja zadatka), tabela u `algorithms/index.html`, pravi je `scripts/dev/build_algorithms.mjs`, koji je dodat u `verify.sh`. Traka (`shell.js`) ima „Algoritmi“. Motor (`lc.js`) prihvata algoritam bez broja i bez LeetCode veze.
- [ ] Veza sa stranicama pojmova: pojam ostaje objašnjenje, a algoritam je živa stranica. Povezati ih u oba smera. (Još nije urađeno; `data.js` algoritma ima `concepts: []`.)
- [ ] Kartice: pošto je cilj učenje, verovatno ih algoritmi ne dobijaju (ili svi „samo vežba“). Potvrditi pre početka. (Algoritmi nemaju `meta.card`, nisu u zbirci kartica.)
- [x] Cilj je **učenje** (odluka 17. 12. 2026). Težište je na animaciji i razumevanju: zašto algoritam radi, kako je nastao, gde greši naivna verzija. Merenje ostaje, ali da pokaže teoriju na delu (npr. n² protiv n log n), a ne da bira pobednika.

### Spisak (32)

Van spiska je urađen i Prefix sums (`algorithms/prefix_sums`).

Sortiranje:
- [x] 1. Sortiranje umetanjem (insertion sort): `algorithms/insertion_sort`
- [x] 2. Sortiranje spajanjem (merge sort): `algorithms/merge_sort`
- [x] 3. Brzo sortiranje (quicksort): `algorithms/quicksort`
- [x] 4. Sortiranje gomilom (heapsort): `algorithms/heapsort`
- [x] 5. Sortiranje prebrojavanjem i radix sort: `algorithms/counting_radix_sort`

Pretraga:
- [x] 6. Binarna pretraga (`algorithms/binary_search`: linearna i binarna, merenje, poređenje)
- [ ] 7. Interpolaciona pretraga (predlog: preskočiti, varijanta binarne i retko se koristi)

Grafovi:
- [x] 8. Pretraga u širinu (BFS): `algorithms/bfs`
- [x] 9. Pretraga u dubinu (DFS): `algorithms/dfs`
- [x] 10. Dijkstrin algoritam: `algorithms/dijkstra`
- [x] 11. Bellman-Ford: `algorithms/bellman_ford`
- [x] 12. Floyd-Warshall: `algorithms/floyd_warshall`
- [ ] 13. Topološko sortiranje (obrađeno u `algorithms/dfs` i zadatku 210; posebna stranica verovatno ne treba)
- [x] 14. Kruskalov algoritam (sa union-find): `algorithms/kruskal`
- [ ] 15. Primov algoritam (obrađen kao rešenje u `algorithms/kruskal`; predlog: preskočiti)

Tekst:
- [x] 16. Knuth-Morris-Pratt (KMP): `algorithms/kmp`
- [x] 17. Rabin-Karp: `algorithms/rabin_karp`
- [ ] 18. Z-algoritam (predlog: preskočiti, rešava isto što i KMP)

Dinamičko programiranje:
- [x] 19. Najduži zajednički podniz (LCS): prvo rešenje u `algorithms/myers_diff`
- [x] 20. Edit distanca (Levenštajn): `algorithms/edit_distance`
- [x] 21. Problem ranca (knapsack): `algorithms/knapsack`

Ostalo:
- [x] 22. Euklidov algoritam (NZD): `algorithms/euclid`
- [x] 23. Eratostenovo sito: `algorithms/sieve`
- [x] 24. Brzo stepenovanje: `algorithms/fast_exponentiation`
- [x] 25. Rezervoarsko uzorkovanje: `algorithms/reservoir_sampling`

Dodato 20. 12. 2026, urađeno 30. 12. 2026. na zahtev korisnika:
- [x] 26. A*: Dijkstra koji zna gde je cilj (nastavlja `algorithms/dijkstra`): `algorithms/astar`
- [x] 27. Quickselect: k-ti najmanji bez sortiranja celog niza (podela kao u `algorithms/quicksort`; zadatak 215): `algorithms/quickselect`
- [x] 28. Tarjan's SCC: grupe čvorova koji se međusobno dosežu, kružne zavisnosti: `algorithms/tarjan_scc`
- [x] 29. Huffman coding: česta slova dobiju kraći zapis: `algorithms/huffman`
- [x] 30. Myers diff: najmanje izmena između dva teksta, kao `git diff`: `algorithms/myers_diff`
- [x] 31. Aho-Corasick: mnogo reči u jednom prolazu (nastavlja `algorithms/kmp`): `algorithms/aho_corasick`
- [x] 32. Max flow: koliko najviše prolazi kroz mrežu i gde je usko grlo: `algorithms/max_flow`

Od spiska su ostali samo 7, 13, 15 i 18, sa predlogom da se preskoče.

## Memory: primeri

Celina `memory/` ima 75 stranica. Urađen je ceo ovaj spisak, a van njega Lifetimes, Shared state between threads i Thread functions (20. 12. 2026). Petnaest novih (21–35) dodato je 22. 12. 2026. na zahtev korisnika. Svaki nov dobija isto što i postojeći: „Samo funkcija“ i „Sa main“, sva tri izgleda crteža, i bar jedan program koji namerno ne radi, gde to ima smisla.

Prvih šest (preporuka):
- [x] 1. Vec of Strings: heap u dva nivoa, niz drži `String`-ove, a svaki od njih svoja slova; zašto `let s = v[0]` ne može (E0507) → `memory/vec_of_strings`
- [x] 2. for loop: `v`, `&v`, `&mut v`: kad petlja pojede ceo niz, a kad ga samo gleda → `memory/for_loop`
- [x] 3. Closures: zatvorenje je struktura na stack-u; pogled na promenljivu naspram `move` → `memory/closures`
- [x] 4. Threads and Arc: dva stack-a i jedan zajednički heap; zašto `Rc` ne sme u drugu nit (E0277) → `memory/threads`
- [x] 5. Static memory: treći prostor, gde stoji `"hvala"`, i zašto `&'static str` ne pravi ništa na heap-u → `memory/static_memory`
- [x] 6. Recursion and stack overflow: okviri se ređaju dok ne ponestane mesta → `memory/recursion`

Posle njih:
- [x] 7. RefCell at runtime: brojač pozajmica koji se menja dok program radi, i panika kad se prekrši pravilo → `memory/refcell_runtime`
- [x] 8. `Box<dyn Trait>`: pokazivač od dva dela, adresa podatka i adresa tabele metoda → `memory/trait_objects`
- [x] 9. Struct layout and padding: prazni bajtovi između polja, i redosled polja uz `repr(C)` → `memory/struct_layout`
- [x] 10. Option and enum size: zašto je `Option<Box<T>>` iste veličine kao `Box<T>`, a `Option<u64>` duplo veći od `u64` → `memory/enum_size`

Dodato 22. 12. 2026:
- [x] 21. Array, Vec and boxed slice: `[T; N]` ceo na stack-u, `Vec` sa praznim mestom, `Box<[T]>` bez njega → `memory/array_vec_slice`
- [x] 22. Partial moves: iz strukture ode jedno polje, a ostala ostanu; kad to ne sme → `memory/partial_moves`
- [x] 23. Iterator chains: `map` i `filter` su strukture na stack-u, a heap se dira tek kod `collect` → `memory/iterator_chains`
- [x] 24. Generics and monomorphization: jedna funkcija u kodu, po jedna u programu za svaki tip → `memory/generics`
- [x] 25. Self-referential struct: zašto struktura ne sme da drži pogled na samu sebe, i šta umesto toga → `memory/self_reference`
- [x] 26. Reborrowing: kraća pozajmica kroz `&mut`, i kada ne nastane sama → `memory/reborrowing`
- [x] 27. Take, replace and swap: vrednost iza `&mut` se zameni, a slova na heap-u ostaju → `memory/take_replace_swap`
- [x] 28. Nested and flat Vec: tabela kao niz nizova i kao jedan blok → `memory/nested_flat_vec`
- [x] 29. HashMap in memory: šta je na stack-u, šta u tabeli, a šta posebno na heap-u → `memory/hash_map_layout`
- [x] 30. Async functions and futures: stanje koje preživi `.await`, i zašto `Pin` → `memory/async_futures`
- [x] 31. Fn, FnMut and FnOnce: šta poziv radi sa closure-om (nastavlja 3) → `memory/fn_traits`
- [x] 32. Temporaries: gde stoji i kad nestaje vrednost bez imena → `memory/temporaries`
- [x] 33. Zero-sized types: `()`, `PhantomData` i `Vec<()>` → `memory/zero_sized`
- [x] 34. Rc<str>, Box<str> and String: isti tekst u četiri oblika → `memory/shared_strings`
- [x] 35. Raw pointers: adresa bez pravila, i predaja vlasništva → `memory/raw_pointers`

Dodato 23. 12. 2026, na zahtev korisnika:
- [x] 36. Cell and OnceCell: izmena kroz pogled bez brojača pozajmica → `memory/cell_types`
- [x] 37. Memory leaks: `mem::forget`, `Box::leak` i `ManuallyDrop` → `memory/memory_leaks`
- [x] 38. Reusing a Vec: `clear` zadrži mesto, `take` ga odnese → `memory/vec_reuse`
- [x] 39. Thread-local storage: svaka nit ima svoju vrednost → `memory/thread_local_storage`
- [x] 40. Pattern binding modes: šta `match` premesti, a šta samo pogleda → `memory/binding_modes`
- [x] 41. Mutable sub-slices: dva `&mut` u isti blok, `split_at_mut` i `chunks_mut` → `memory/mutable_slices`
- [x] 42. Panic and unwinding: okviri se razmotaju, a vlasnici puste redom → `memory/panic_unwind`
- [x] 43. Chars in UTF-8: slova, bajtovi i sečenje usred slova → `memory/utf8_chars`
- [x] 44. VecDeque in memory: dva dela u jednom bloku → `memory/vec_deque_ring`
- [x] 45. Array of structs, struct of arrays: isti zapisi u jednom nizu ili po poljima → `memory/struct_of_arrays`

Predloženo i traženo 30. 12. 2026, radi se po 10:
- [x] 46. Function calls and stack frames: gde završe argumenti, povratna vrednost i lokalne promenljive; okvir nastane pri pozivu i nestane pri povratku → `memory/stack_frames`
- [x] 47. What the allocator does: spisak slobodnih blokova, ponovna upotreba oslobođenog i fragmentacija; mali alokator od nule nad nizom bajtova, bez tvrdnji o tačnom ponašanju sistemskog → `memory/allocator`
- [x] 48. Vec insert and remove: ko se sve pomera, swap_remove, drain; blok ostaje isti → `memory/vec_insert_remove`
- [x] 49. Cache lines: procesor čita po 64 bajta: obilazak tabele po redovima i po kolonama; sa merenjem → `memory/cache_lines`
- [x] 50. Virtual memory and pages: adresa nije mesto u RAM-u: stranice, tabela stranica, prvi dodir (page fault), i zašto veliki with_capacity ne zauzme odmah RAM. Tvrdnje o Linux-u proveri na ovom računaru (/proc/self/statm, getconf PAGESIZE) → `memory/virtual_memory`
- [x] 51. Floats in memory: znak, izložilac i mantisa; zašto 0,1 + 0,2 nije 0,3; to_bits, razmak do sledećeg broja, NaN → `memory/float_bits`
- [x] 52. Cow in memory: Borrowed pokazuje na tuđe, Owned nastane tek pri izmeni (to_mut) → `memory/cow_memory`
- [x] 53. Rc::make_mut and copy on write: brojač 1: menja se u mestu; brojač 2: prvo kopija; get_mut vraća None → `memory/rc_make_mut`
- [x] 54. Atomics and ordering: šta druga nit sme da vidi, i kojim redom: Relaxed naspram Release i Acquire; raspored niti je ulaz, pa je ponovljivo. Tvrdnje samo iz zvanične dokumentacije → `memory/atomics_ordering`
- [x] 55. Channels in memory: send premesti vrednost: na stack-u jedne niti je nema, blok na heap-u ostaje na istoj adresi, i dobije ga druga nit → `memory/channels_memory`
- [x] 56. Returning large values: šta se stvarno kopira kad funkcija vrati veliku strukturu: skriven pokazivač na mesto kod pozivaoca, i kada Box ima smisla. Tvrdnje o optimizaciji proveri asemblerom (rustc --emit asm) i navedi izdanje → `memory/return_values`
- [x] 57. Shadowing: stara vrednost živi i kad joj se ime sakrije, i pusti se tek na kraju bloka; razlika od dodele → `memory/shadowing`
- [x] 58. Dangling references: zašto pogled na lokalnu promenljivu ne sme napolje (prave greške rustc-a), i šta umesto toga → `memory/dangling_references`
- [x] 59. Uninitialized memory: MaybeUninit: mesto bez vrednosti, zašto je čitanje nedefinisano ponašanje, niz koji se puni redom. Svaki unsafe sa SAFETY → `memory/uninitialized_memory`
- [x] 60. BTreeMap in memory: više ključeva u jednom čvoru, pa manje skokova nego kod čvora po ključu; podaci o std-u iz zvaničnog izvornog koda → `memory/btree_map_layout`
- [x] 61. BinaryHeap in memory: stablo u običnom nizu: deca od i su 2i+1 i 2i+2, nema pokazivača → `memory/binary_heap_layout`
- [x] 62. LinkedList in memory: po jedan blok na heap-u za svaki član; obilazak prema Vec-u, sa merenjem; kada lista ipak vredi → `memory/linked_list_layout`
- [x] 63. String building: plus, push_str i format!: koliko alokacija i kada stari blok ostane isti; broj alokacija ima test → `memory/string_building`
- [x] 64. Small string optimization: kratak tekst u samoj strukturi, bez heap-a: String u std to nema, pa je sopstveni tip; veličina, grananje i cena → `memory/small_string`
- [x] 65. Bump allocation: sve jedno za drugim iz jednog bloka, pa sve odjednom nazad; šta je sa Drop-om. Bezbedno (indeksi ili &mut [u8]) gde može → `memory/bump_allocation`
- [x] 66. Alignment: zašto u64 ne počinje na bilo kojoj adresi; align_of, Layout, nizovi i repr(align) → `memory/alignment`
- [x] 67. Numbers in bytes: komplement dvojke, prekoračenje, redosled bajtova (to_le_bytes, to_be_bytes), as skraćuje → `memory/integer_bytes`
- [x] 68. Unions and transmute: isti bajtovi, drugo značenje; bezbedne zamene (to_bits, from_ne_bytes, TryFrom za enum), i zašto pogrešan bajt u bool ili enum nije dozvoljen → `memory/union_transmute`
- [x] 69. repr(packed) and repr(transparent): packed: bez praznina, ali pogled na polje je greška (E0793); transparent: omotač istog rasporeda → `memory/packed_transparent`
- [x] 70. Rc::try_unwrap: kako se vrednost vadi iz deljenog vlasništva kad je brojač 1, i vrati Rc kad nije; into_inner → `memory/rc_try_unwrap`
- [x] 71. Box<dyn Error>: šta upitnik napravi na heap-u: konkretna greška iza pokazivača od dva dela; downcast; uspešan put ne alocira → `memory/box_dyn_error`
- [x] 72. PhantomData and variance: kada duži životni vek sme na mesto kraćeg, i zašto kroz &mut T ne sme (prave greške); PhantomData bira pravilo za tip sa sirovim pokazivačem → `memory/variance`
- [x] 73. RwLock and lock poisoning: više čitalaca ili jedan pisac; panika dok se drži brava otruje bravu, into_inner je vrati → `memory/rwlock_poison`
- [x] 74. False sharing: dva brojača u istoj keš liniji, repr(align(64)); sa merenjem u dve niti → `memory/false_sharing`
- [x] 75. Scoped threads: nit sme da gleda tuđ stack jer thread::scope čeka kraj; zašto običan spawn ne sme (E0373) → `memory/scoped_threads`

## Data structures: sledeće strukture

Celina `data_structures/` ima 45 stranica: prvih pet (Hash map, Ring buffer, Bloom filter, Skip list, B-tree) i ceo ovaj spisak, urađen 20, 22. i 30. 12. 2026. Svaka dobija isto što i postojeće: izvedbe od nule u Rustu, animaciju, „Dublje“, merenje dvaput i poređenje sa gotovom strukturom tamo gde je Rust ima.

Prvih pet (preporuka):
- [x] 1. Binary heap: stablo smešteno u niz, najmanji je uvek na vrhu (delom u `algorithms/heapsort`) → `data_structures/binary_heap`
- [x] 2. Union-Find: spajanje grupa i skraćivanje puta pri traženju (delom u `algorithms/kruskal`) → `data_structures/union_find`
- [x] 3. LRU cache: hash mapa i dvostruko povezana lista zajedno (zadatak 146, kartica `lru-kes`) → `data_structures/lru_cache`
- [x] 4. Trie: reči sa istim početkom dele put; zbijeni oblik, radix (zadatak 208) → `data_structures/trie`
- [x] 5. Fenwick tree: zbir dela niza koji se stalno menja → `data_structures/fenwick_tree`

Posle njih:
- [x] 6. Segment tree: isto, ali i najmanji, najveći i izmena celog opsega → `data_structures/segment_tree`
- [x] 7. Red-black tree: stablo koje se samo ispravlja rotacijama → `data_structures/red_black_tree`
- [x] 8. Slab with generations: mesta se ponovo koriste, a stari ključ se prepozna kao nevažeći (srodno: `rust_patterns/arena_indices`) → `data_structures/slab_generations`
- [x] 9. Gap buffer: tekst sa rupom na mestu kursora → `data_structures/gap_buffer`
- [x] 10. Count-Min Sketch: približno brojanje u maloj, stalnoj memoriji → `data_structures/count_min_sketch`

Dodato 22. 12. 2026, na zahtev korisnika:
- [x] 11. Bitset: skup malih brojeva kao bitovi, i kad raspon postane preredak → `data_structures/bitset`
- [x] 12. HyperLogLog: približan broj različitih u stalnoj memoriji → `data_structures/hyperloglog`
- [x] 13. Rope: dugačak tekst kao stablo komada → `data_structures/rope`
- [x] 14. K-d tree: najbliža tačka i pravougaonik → `data_structures/kd_tree`
- [x] 15. LSM tree: dopisivanje pa spajanje, naspram izmene na mestu → `data_structures/lsm_tree`
- [x] 16. Indexed heap: važnost se menja i posle ubacivanja → `data_structures/indexed_heap`
- [x] 17. Timing wheel: mnogo tajmera, većina se otkaže → `data_structures/timing_wheel`
- [x] 18. Interval tree: koji termini se preklapaju → `data_structures/interval_tree`
- [x] 19. Suffix array: mnogo upita nad istim tekstom → `data_structures/suffix_array`
- [x] 20. Persistent vector: nova verzija, a stara ostaje → `data_structures/persistent_vector`

Dodato 30. 12. 2026, na zahtev korisnika:
- [x] 21. Treap: visinu stabla čuva slučajna važnost; sve preko podele i spajanja → `data_structures/treap`
- [x] 22. Splay tree: traženi ključ dolazi u koren; gubi od uređenog niza → `data_structures/splay_tree`
- [x] 23. Pairing heap: dva reda se spoje jednim poređenjem → `data_structures/pairing_heap`
- [x] 24. B+ tree: vrednosti u povezanim listovima, za čitanje opsega → `data_structures/b_plus_tree`
- [x] 25. Adaptive radix tree: čvor menja oblik po broju dece → `data_structures/adaptive_radix_tree`
- [x] 26. Van Emde Boas tree: sledeći veći broj u ograničenom rasponu; pobeđuju bitovi u nivoima → `data_structures/van_emde_boas`
- [x] 27. Sparse table: najmanji u opsegu kad se niz ne menja → `data_structures/sparse_table`
- [x] 28. Sqrt decomposition: blokovi za pitanja koja stablo ne ume lako → `data_structures/sqrt_decomposition`
- [x] 29. Wavelet tree: k-ti najmanji u opsegu → `data_structures/wavelet_tree`
- [x] 30. Swiss table: bajt heša po mestu, pa se osam mesta proveri odjednom → `data_structures/swiss_table`
- [x] 31. Cuckoo filter: približan skup koji ume i da briše → `data_structures/cuckoo_filter`
- [x] 32. Minimal perfect hash: ključevi poznati unapred, bez praznih mesta → `data_structures/perfect_hash`
- [x] 33. Quadtree: tačke koje se pomeraju i gomilaju → `data_structures/quadtree`
- [x] 34. R-tree: pravougaonici u grupama sa zajedničkim okvirom → `data_structures/r_tree`
- [x] 35. Merkle tree: gde se dva velika skupa podataka razlikuju → `data_structures/merkle_tree`
- [x] 36. Hash array mapped trie: nova verzija mape, a stara ostaje → `data_structures/hamt`
- [x] 37. Piece table: tekst kao spisak komada, sa vraćanjem unazad → `data_structures/piece_table`
- [x] 38. Roaring bitmap: svaki komad raspona bira manji oblik → `data_structures/roaring_bitmap`
- [x] 39. T-digest: percentili toka u maloj memoriji; izabrane su korpe koje rastu → `data_structures/t_digest`
- [x] 40. SPSC queue: jedna nit šalje, jedna prima, bez brave → `data_structures/spsc_queue`

Fenwick tree i Segment tree rešavaju sličan problem; predlog je da budu dve stranice, povezane međusobno. Postojećem B-tree nedostaje brisanje; to je posebna dopuna.

## Rust patterns: sledeće stranice

Celina `rust_patterns/` ima 65 stranica. Novih petnaest, 22. 12. 2026, na zahtev korisnika:
- [x] 1. Enum state instead of flags: `bool` i `Option` polja dozvoljavaju stanja koja ne postoje → `rust_patterns/enum_state`
- [x] 2. Flexible parameters: `&str`, `AsRef` i `Into` umesto `&String` i `&Vec<T>` → `rust_patterns/flexible_params`
- [x] 3. Collect into Result: prva greška ili sve greške, bez ručne petlje → `rust_patterns/collect_result`
- [x] 4. Short lock scope: brava se pušta pre sporog posla; koliko dugo živi privremeni čuvar → `rust_patterns/lock_scope`
- [x] 5. Options struct with Default: imenovana podešavanja umesto dugog spiska argumenata → `rust_patterns/options_default`
- [x] 6. Entry API instead of double lookup → `rust_patterns/entry_api`
- [x] 7. Option combinators instead of nested match → `rust_patterns/option_combinators`
- [x] 8. Let-else and guard clauses → `rust_patterns/let_else`
- [x] 9. Custom iterator instead of returning a Vec → `rust_patterns/custom_iterator`
- [x] 10. Associated types vs generic parameters → `rust_patterns/associated_types`
- [x] 11. TryFrom instead of as → `rust_patterns/try_from_conversion`
- [x] 12. Explicit overflow handling → `rust_patterns/explicit_overflow`
- [x] 13. Weak back references → `rust_patterns/weak_back_refs`
- [x] 14. Error context and source chain → `rust_patterns/error_context`
- [x] 15. Safe wrapper around unsafe → `rust_patterns/safe_unsafe`

Dodato 23. 12. 2026, na zahtev korisnika:
- [x] 16. Hash and Eq that agree: jednaki ključevi sa različitim hešom se u mapi ne nađu → `rust_patterns/hash_eq_contract`
- [x] 17. Total order for floats: `partial_cmp` i NaN, `total_cmp` i omotač sa `Ord` → `rust_patterns/total_order`
- [x] 18. Blanket implementation: jedan `impl` za sve tipove sa određenom osobinom, i sudar dva takva → `rust_patterns/blanket_impl`
- [x] 19. Const generics for sizes: veličina tabele u tipu, umesto provere dok program radi → `rust_patterns/const_generics`
- [x] 20. Retain and drain instead of removing in a loop: `remove` u petlji preskoči susedni element → `rust_patterns/retain_drain`
- [x] 21. Read and Write instead of File: funkcija nad `impl BufRead` i `impl Write`, i `flush` → `rust_patterns/io_traits`
- [x] 22. Redacted Debug for secrets: lozinka koja preko `derive(Debug)` završi u dnevniku → `rust_patterns/redacted_debug`
- [x] 23. Panic or Result: greška u programu naspram očekivanog kvara → `rust_patterns/panic_or_result`
- [x] 24. Atomic update instead of load and store: izgubljena izmena, `fetch_update` i kad je bolji `Mutex` → `rust_patterns/atomic_updates`
- [x] 25. Closure scope instead of returned guard: kraj posla koji ne zavisi od pozivaoca → `rust_patterns/scoped_access`

Predloženo i traženo 30. 12. 2026, radi se po 10:
- [x] 46. Return the input on failure: greška vrati i vrednost, umesto da nestane (kao SendError); inače pozivalac mora unapred da klonira → `rust_patterns/return_input_on_error`
- [x] 47. Explicit close instead of Drop: Drop ne ume da vrati grešku pri upisu, npr. BufWriter; finish(self) -> Result. Pisac koji pada je determinističan ulaz → `rust_patterns/explicit_close`
- [x] 48. FromStr and Display round trip: ispis i čitanje koji se slažu, provereno testom u oba smera; Debug nije za to → `rust_patterns/from_str_display`
- [x] 49. Inject the clock: vreme i slučajnost kao ulaz, pa je test ponovljiv; prosto: prosledi now, trait tek kad zatreba → `rust_patterns/inject_clock`
- [x] 50. Dyn-compatible trait: zašto dyn odbije trait (E0038), where Self: Sized, i razdvajanje na dva traita → `rust_patterns/dyn_compatible`
- [x] 51. LazyLock instead of static mut: jednom napravljena globalna vrednost; static mut i pogled na njega; OnceLock kad vrednost stiže spolja; bolje je i proslediti → `rust_patterns/lazy_lock`
- [x] 52. Lock ordering: dve brave i zastoj: isti red uvek, ili jedna brava; raspored niti je ulaz, bez pravog zastoja u testu → `rust_patterns/lock_ordering`
- [x] 53. Graceful shutdown: zatvori kanal, pa sačekaj niti (join); zaboravljen Sender drži petlju živom; šta je sa poslom u redu → `rust_patterns/graceful_shutdown`
- [x] 54. From for errors instead of map_err: upitnik sam pretvara; kada map_err ipak treba (kontekst, dva puta isti izvor) → `rust_patterns/from_errors`
- [x] 55. Condvar instead of a busy loop: čekanje bez trošenja procesora; zašto petlja ili wait_while (lažno buđenje), i izgubljeno buđenje kad se uslov menja bez brave → `rust_patterns/condvar`
- [x] 56. Look up by &str: traženje u HashMap<String, _> bez pravljenja String-a: Borrow i njegov ugovor → `rust_patterns/borrowed_lookup`
- [x] 57. Reuse the read buffer: read_line u isti String, clear; lines() pravi nov po redu; zamka: zaboravljen clear. Broj alokacija ima test, uz merenje → `rust_patterns/buffer_reuse`
- [x] 58. #[non_exhaustive]: nova varijanta bez kvarenja tuđeg koda, i cena: korisnik mora da ima _; važi samo preko granice crate-a, pa primer mora to da pokaže → `rust_patterns/non_exhaustive`
- [x] 59. #[must_use]: zanemaren rezultat postane upozorenje; na tipu i na funkciji; prava upozorenja rustc-a → `rust_patterns/must_use`
- [x] 60. IntoIterator for your own type: for x in &moj_tip: tri oblika (T, &T, &mut T) i iter() → `rust_patterns/into_iterator`
- [x] 61. impl Trait instead of Box<dyn Iterator>: povratni tip bez alokacije; dva različita tipa u granama ne može (E0308), i kada Box ostaje; pozajmice u izdanju 2024 → `rust_patterns/return_impl_trait`
- [x] 62. macro_rules! only for repetition: kada je dovoljna obična ili generička funkcija, a kada makro vredi (impl za mnogo tipova); poruka greške i višestruko izračunavanje argumenta → `rust_patterns/macro_repetition`
- [x] 63. Collect all errors: sve greške obrasca odjednom, ne samo prva → `rust_patterns/collect_errors`
- [x] 64. Slice patterns instead of indexing: [prvi, .., poslednji], [] i [x] kao posebni slučajevi; nema panike van opsega → `rust_patterns/slice_patterns`
- [x] 65. Scoped threads instead of Arc: podela posla nad podacima sa stack-a pozivaoca; kada Arc ipak treba → `rust_patterns/scoped_threads`

## Architecture: sledeće stranice

Celina `architecture/` ima 30 stranica. Prvih pet su Hexagonal architecture, Composition root, Events between modules, Anti-corruption layer i Layered architecture, a ceo ovaj spisak je urađen 22. 12. 2026. Prave se kao i postojeće (`scripts/dev/OBRASCI.md`), bez merenja brzine osim gde ima smisla.

Prvih pet (preporuka), svaka polazi od kvara koji se odigra korak po korak:
- [x] 1. Transactional outbox: izmena i poruka se upišu zajedno, pa se poruka ne izgubi kad program padne između (nastavlja `architecture/events`) → `architecture/outbox`
- [x] 2. Idempotency and retries: isti zahtev stigne dvaput, a naplati se jednom (nastavlja 1) → `architecture/idempotency`
- [x] 3. Circuit breaker: tuđ servis ne radi, pa se neko vreme ni ne zove → `architecture/circuit_breaker`
- [x] 4. Saga: posao kroz više servisa; kad treći korak padne, prva dva se poništavaju → `architecture/saga`
- [x] 5. Event sourcing: čuva se svaka promena, a stanje se izračuna iz njih → `architecture/event_sourcing`

Posle njih:
- [x] 6. CQRS: odvojeni oblici podataka za upis i za čitanje → `architecture/cqrs`
- [x] 7. Modular monolith: jedan program sa čvrstim granicama između modula → `architecture/modular_monolith`
- [x] 8. Actor model: svako stanje ima jednog vlasnika, koji prima poruke redom (srodno: `rust_patterns/channels`) → `architecture/actor_model`
- [x] 9. Pipes and filters: obrada kao niz malih koraka, i šta biva kad je jedan spor → `architecture/pipes_filters`
- [x] 10. Functional core, imperative shell: pravila su čiste funkcije, a čitanje i upis su na obodu (srodno: `architecture/hexagonal`) → `architecture/functional_core`

Dodato 22. 12. 2026, na zahtev korisnika:
- [x] 11. Cache-aside: stara vrednost ostane u kešu, i navala kad ključ istekne → `architecture/cache_aside`
- [x] 12. Optimistic concurrency control: izgubljena izmena i broj verzije → `architecture/optimistic_concurrency`
- [x] 13. Lease with fencing token: ko sme da upiše posle pauze → `architecture/lease_fencing`
- [x] 14. Bulkhead: spor servis ne sme da zauzme sve radnike → `architecture/bulkhead`
- [x] 15. Strangler fig: zamena starog programa deo po deo → `architecture/strangler_fig`

Dodato 23. 12. 2026, na zahtev korisnika:
- [x] 16. Retry with backoff and jitter: ponavljanje koje ne pretrpa servis dok se oporavlja → `architecture/retry_backoff`
- [x] 17. Rate limiter: fiksni i klizni prozor, i kofa sa žetonima → `architecture/rate_limiter`
- [x] 18. Deadline propagation: rok putuje kroz pozive, pa niko ne radi za kupca koji je otišao → `architecture/deadline_propagation`
- [x] 19. Dead letter queue: neispravna poruka se odloži sa razlogom, umesto da zaustavi red → `architecture/dead_letter_queue`
- [x] 20. Two-phase commit: dva skladišta potvrde zajedno, i šta kad koordinator padne → `architecture/two_phase_commit`
- [x] 21. Write-ahead log: prvo dnevnik pa podaci, i oporavak posle pada → `architecture/write_ahead_log`
- [x] 22. Consistent hashing: nov server preseli samo svoj deo ključeva → `architecture/consistent_hashing`
- [x] 23. Quorum reads and writes: zaostala kopija, i zašto W + R mora da bude veće od N → `architecture/quorum`
- [x] 24. Expand and contract migration: kolona se preimenuje dok rade i staro i novo izdanje → `architecture/expand_contract`
- [x] 25. Microkernel and plugins: jezgro zna samo ugovor, a dodaci rade ostalo → `architecture/microkernel`

Mikroservisi namerno nisu na spisku: to je odluka o podeli sistema, a glavne teškoće pokrivaju 1–4 i 7.

## Putanje učenja: sledeće

Urađeno je jedanaest (20. 12. 2026, `paths/`). Predlozi, izbor još nije potvrđen:
- [ ] Sorting: merge sort, quicksort, heapsort, 75, 179, 215
- [ ] Hashing: 1, hash mapa iznutra, 49, 128, 187, Bloom filter
- [ ] Prefix sums: pojam, algoritam, 209, 238, Fenwick tree (kratka)
- [ ] Bit manipulation: binarni zapis, 191, 190, 231, 136, 137, 201
- [ ] SQL: 175, 181, 183, 182, 176, 178, 184, 185, 180 (treća grupa u `PATH_GROUPS`)
- [ ] Software design: Strategy, Decorator, Adapter, Observer, slojevita, heksagonalna, composition root, događaji
