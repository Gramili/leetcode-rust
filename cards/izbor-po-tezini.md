---
title: Slučajan izbor po težini
when: Treba nasumice birati jednog od više, ali tako da neki dolaze češće od drugih po zadatom odnosu: jači server dobija više zahteva, varijanta oglasa 10 % posetilaca, ređa nagrada manju šansu.
signals: izbor po težini, slučajan izbor po težini, podela saobraćaja po udelu, udeo saobraćaja, jači server dobija više, šansa po procentu, verovatnoća po stavci, nagradna igra sa šansama, ređa nagrada, A/B test sa udelima, postepeno uključivanje, uzorak po veličini, test podaci sa zadatom raspodelom, weighted random choice, weighted random, weighted pick, weighted sampling, weighted load balancing, traffic split, canary percentage, loot table, drop rate, A/B test split, alias method, roulette wheel selection, probability distribution, random.choices weights
code: weighted_pick
problems: 0497
---
**Prvo proveri**
- Jezik to već ima? Python `random.choices(stavke, weights=...)`, a u Rustu paket `rand` ima `WeightedIndex` i alias oblik (nisu mereni ovde).
- Isti korisnik treba **svaki put** da dobije istu varijantu? Onda ovo nije slučajan izbor: uzmi heš oznake korisnika po modulu zbira težina, i tu tačku traži u istim zbirovima.
- Raspored zahteva po serverima treba da bude ravnomeran i na kratkom delu, a ne samo u proseku? Bolji je naizmeničan red sa težinama; slučajan izbor ume da pogodi istog nekoliko puta zaredom. Kad se opterećenje zna: kartica `najcesci-uz-promene`.
- Sve težine su iste, a članovi se menjaju? Kartica `slucajan-clan`.

**Uzmi**
- `Weighted`: tekući zbirovi težina i binarna pretraga. Priprema je jedan prolaz, a izbor nekoliko koraka.

**Drugačije ako**
- bira se samo jednom, ili se težine menjaju pred skoro svaki izbor: `pick_in_order`, redom oduzimanje, bez ikakve pripreme. Čim se nad istim težinama bira više puta, `Weighted` je brži i za desetak članova.
- članova je na stotine ili više, težine se ne menjaju, a izbora je mnogo više nego članova: `Alias`, izbor bez pretrage. Dobitak je umeren, a priprema skuplja: kad je izbora koliko i članova, ne isplati se. Tabela meri 10.000 izbora zajedno sa pripremom, pa za 10.000 članova zato izgleda sporiji. Traži slučajan broj do broj članova × zbir težina, što lako pređe 32 bita.
- članova je na hiljade i težine se stalno menjaju: Fenwick tree nad težinama (`data_structures/fenwick_tree`), i izmena i izbor su O(log n). Nije meren ovde.
- članovi stižu u toku, a broj im se ne zna: jedan prolaz, novi zameni sačuvanog sa šansom težina / dosadašnji zbir (0497, `reservoir`).
- treba **više različitih** odjednom: ponavljanje istog izbora daje duplikate. Posle svakog izbora stavi težinu na 0 i biraj ponovo.
- bira se tačka ili zapis iz više oblasti (dan iz više perioda, red iz više datoteka): težina je broj članova oblasti, a isti slučajan broj određuje i mesto u njoj (0497, `prefix_sums`).
- težine su razlomci: pomnoži ih u cele brojeve (procente u stote delove). Sa `f64` zbir ume da bude malo manji od 1, pa tačka blizu kraja ne nađe nikoga.

**Zamka:** granica u pretrazi mora da bude „prvi kraj **strogo iza** tačke“. Sa pogrešnim znakom prvi član dobija jednu šansu više, poslednji jednu manje, a član težine 0 ume da bude izabran; na velikim težinama se to u probi ne vidi. Težina je ono što se **broji**, a ne ono što se meri: od 10. do 20. u mesecu je jedanaest dana, a ne deset. Zbir svih težina 0 znači da nema koga da se bira, i to mora da bude poseban slučaj.
