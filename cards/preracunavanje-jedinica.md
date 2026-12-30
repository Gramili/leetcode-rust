---
title: Preračunavanje jedinica i valuta iz poznatih odnosa
when: Poznati su samo neki odnosi (kutija = 12 komada, paleta = 40 kutija), a treba bilo koji drugi, ili otkriti odnos koji se sa ostalima ne slaže.
signals: jedinica mere, preračunavanje, konverzija, kurs, valuta, pakovanje, kutija, paleta, odnos dve jedinice, faktor konverzije, protivrečni odnosi, lanac pretvaranja, unit conversion, conversion factor, currency rate, exchange rate, packaging units, ratio graph, cross rate, inconsistent rates, relative scale
code: known_ratios
problems: 0399
---
**Prvo proveri**
- Može li svaka jedinica da ima jednu kolonu „koliko osnovnih jedinica“? Tada je svaki odnos količnik dva broja, i ništa sa ove stranice ne treba. Za dužinu, masu i vreme je to uvek moguće.
- Važi li odnos za sve? Kutija jednog artikla ima 12, drugog 24 komada: odnosi se drže posebno za svaki artikal.
- Je li ovo novac? Kupovni i prodajni kurs nisu recipročni, a iznosi traže decimalni tip i propisano zaokruživanje. Ova kartica daje samo odnos.

**Uzmi**
- `Ratios`: `relate` upisuje odnos i odmah vraća grešku ako se ne slaže sa ranijima, sa brojem koji iz njih sledi. Smer je „1 a = ratio puta b“: `relate("kutija", "komad", 12.0)`. `ratio(a, b)` kaže koliko b staje u 1 a, a vraća `None` i kad je jedinica nepoznata i kad veze nema; ako korisniku treba različita poruka, `ratio(a, a)` je `None` samo za nepoznatu.

**Drugačije ako**
- odnosi se učitaju jednom i više se ne menjaju: jedan obilazak svake grupe zapiše koliko jedinica vredi u osnovnoj, i posle toga se samo čita (zadatak 399, rešenje `one_unit`). U merenju to nije brže; prednost je što ostaje običan spisak vrednosti, koji može i da se sačuva. Protivrečnost mora posebno da se proveri: na kraju svaki zadat odnos uporedi sa izračunatim.
- pitanja je nekoliko, ili korisniku treba pokazati ceo lanac pretvaranja: obilazak grafa za svako pitanje, sa pamćenjem puta.
- odnosi su razlike, a ne količnici (vremenske zone, visine, pomeraj satova): ista struktura, samo umesto množenja i deljenja idu sabiranje i oduzimanje.
- pretvaranje ima i pomeraj (Celzijus u Farenhajt): jedan broj na vezi nije dovoljan, nego par (množilac, pomeraj).

**Zamka:** poređenje dva decimalna odnosa sa `==`. Isti odnos izračunat drugim putem razlikuje se u poslednjim ciframa, zato `new` traži dozvoljenu razliku. Nepoznato ime u pitanju ne sme da se doda u strukturu, jer bi pogrešno otkucana jedinica tada postojala. Pazi i na smer: „1 a = 12 b“ i „12 a = 1 b“ su recipročni, a oba prolaze svaku proveru oblika.
