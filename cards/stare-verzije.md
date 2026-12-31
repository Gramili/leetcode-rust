---
title: Stara stanja mape koja ostaju čitljiva dok se nova menja
when: Podaci po ključu se stalno menjaju, a ranija stanja moraju da ostanu cela, zbog poništavanja koraka, poređenja „pre i posle“, izveštaja koji dugo čita ili više probnih varijanti, i kopiranje cele mape je preskupo.
signals: poništi, vrati korak, undo i redo, snimak stanja, istorija izmena, stanje u nekom trenutku, probna varijanta, šta ako, čitanje dok se menja, dosledan snimak, čuvanje verzija, kopija podešavanja, undo redo, snapshot, versioned state, immutable map, persistent data structure, structural sharing, time travel, copy on write, HAMT, consistent read while writing, branching state, redux state
code: versioned_map
pages: data_structures/hamt, data_structures/persistent_vector
bench: stare-verzije, stare-verzije-obicna-mapa
---
**Prvo proveri**
- Je li mapa mala ili se snimak pravi retko? Obična kopija, `clone()`, je dovoljna; za jednu verziju koju čita više niti `Arc<HashMap>`, a menja se preko `Arc::make_mut`.
- Treba li samo **poništavanje**, korak po korak unazad? Tada ne čuvaj stanja, nego uz svaku izmenu staru vrednost ključa, na jednom steku. To je najjeftinije; vidi i `patterns/command`.
- Istorija mora da preživi gašenje, ili je treba pretraživati? To je posao za bazu: red po izmeni, sa vremenom od kad važi.
- Ima li gotove biblioteke? U Rustu paketi `im` i `rpds`, u JavaScript-u Immer i Immutable.js, a u Clojure-u i Scali su takve mape ugrađene (nisu merene ovde).

**Uzmi**
- `VersionedMap`: `clone()` je nova verzija i ne kopira nijedan par, a svaka se dalje menja za sebe. Izmena kopira samo čvorove na putu do ključa, zajedno sa vrednostima u njima, pa veće vrednosti (tekst, spisak) stavi u `Arc`. Uzmi je kad se čita **celo** staro stanje. Verzije smeju u druge niti, pa izveštaj čita svoju dok se glavna menja.

**Drugačije ako**
- pita se „kolika je bila vrednost ovog ključa tada“, a verzije idu samo **napred**: uz svaki ključ uređen spisak (vreme, vrednost), pa binarna pretraga; `data_structures/hamt`, rešenje `records`, i kartica `opseg-u-uredjenom`.
- treba **šta se promenilo** između dve verzije: modul to nema. Uz svaku verziju čuvaj spisak izmenjenih ključeva.
- čuva se **niz**, a ne mapa: `data_structures/persistent_vector`.
- čuva se dugačak tekst koji se uređuje: `data_structures/piece_table`, izmena ne pomera slova, a poništavanje je ugrađeno.
- verzija nema: ostani na `HashMap`. `VersionedMap` je tada sporija i veća, kao što se vidi u drugoj tabeli.

U prvoj tabeli memorija je samo dodatak za sto verzija, bez početne mape.

**Zamka:** verzija deli delove sa ostalima, pa se memorija oslobodi tek kad nestane **poslednja** koja ih drži. Jedna zaboravljena stara verzija drži sve što je od tada izmenjeno; broj koraka za poništavanje zato ograniči. Druga: deli se samo mapa. Ako je vrednost pokazivač na nešto promenljivo (`Arc<Mutex<...>>`, objekat u JavaScript-u ili Pythonu), izmena kroz njega vidi se u svim verzijama.
