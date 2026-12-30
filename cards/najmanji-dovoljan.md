---
title: Dodela najmanjeg dovoljnog resursa
when: Svaki zahtev traži resurs bar neke veličine (grupa salu, pošiljka vozilo, posao server sa dovoljno memorije), svaki resurs se daje jednom, a treba ispuniti što više zahteva i ne trošiti velike na male.
signals: dodela sala po broju mesta, najmanja dovoljna sala, raspored grupa po salama, najmanje vozilo koje može da nosi, pošiljke i vozila po nosivosti, kutija koja je dovoljno velika, server sa dovoljno memorije, sto za goste, najmanji koji zadovoljava, da ne trošim velike na male, dodela resursa po kapacitetu, assign smallest sufficient, best fit, smallest room that fits, capacity matching, match requests to resources, allocate by size, table seating, bin that fits
code: smallest_enough
problems: 0455
bench: najmanji-dovoljan
---
**Prvo proveri**
- Resursi su u bazi, a zahtev je jedan? Dovoljan je upit: `WHERE slobodan AND velicina >= ? ORDER BY velicina LIMIT 1 FOR UPDATE SKIP LOCKED`, uz indeks po veličini.
- Važi li dodela samo u zadatom terminu? Tada je bitno preklapanje, pa pogledaj karticu `najvece-istovremeno`.
- Koja je stvarna mera uspeha: najviše ispunjenih zahteva, ili najviše smeštenih ljudi? Ova kartica daje prvo.

**Uzmi**
- `assign(&needs, &sizes)` kad su svi zahtevi poznati unapred: obe strane se urede, pa jedan prolaz. Vraća za svaki zahtev mesto resursa ili `None`.
- `Available` kad zahtevi stižu jedan po jedan, ili se resursi vraćaju: `put(velicina, resurs)` i `take(&potrebno)`.

**Drugačije ako**
- jedan resurs prima više zahteva (paketi u kamionu, poslovi na serveru): to je pakovanje, koje nema brzo tačno rešenje. Uzmi najveći zahtev prvi, pa ga stavi tamo gde ostaje najmanje mesta, i proveri da li je dobijeno dovoljno dobro.
- zahtevi ne vrede isto: uzimaj ih od najvrednijeg. Zahtev se prima samo ako svi do sada primljeni i dalje mogu da stanu; sa „najmanji dovoljan“ to važi čim `take` uspe.
- uslova ima više od jednog (veličina, oprema, sprat): najmanji više ne postoji. To je uparivanje u bipartitnom grafu (Hopcroft-Karp).
- traži se najbliži po veličini, a ne najmanji dovoljan: kartica `opseg-u-uredjenom`.
- zahteva je svega nekoliko: prolaz kroz slobodne je dovoljan.

**Zamka:** „prvi dovoljan“ umesto najmanjeg dovoljnog. Radi na probnim podacima, a onda mala grupa dobije veliku salu i velika ostane bez mesta. Druga: kad nema za sve, `assign` ostavlja bez resursa najveće zahteve. Ako oni imaju prednost, uzimaj zahteve od najvećeg kroz `Available`; broj ispunjenih ostaje isti, a menja se ko je ostao bez.
