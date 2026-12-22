---
title: Poklapanje sa šablonom sa zvezdicama
when: Korisnik zada pravilo sa `*` i `?`, a treba odlučiti da li mu naziv ili putanja odgovara.
signals: zvezdica, džoker, šablon naziva, pravilo, maska datoteke, filter putanja, dozvoljeni domeni, wildcard, glob, pattern, file mask, allow list, ignore rules, routing rule, star
code: glob
problems: 0044
bench: sablon-sa-zvezdicom, sablon-sa-zvezdicom-najgore
---
**Prvo proveri**
- Sme li `*` da pređe preko `/`? Ovde sme. Kod putanja se često očekuje da ne sme, a `**` da sme; to ume paket `globset` uz `literal_separator(true)` (nije meren ovde).
- Šta kad odgovara više pravila: prvo, ili najodređenije? To odluči pre koda.
- Treba li i `[a-z]` ili izbor? Tada biblioteka ili regex.

**Uzmi:** `glob_match`, pamti samo poslednju zvezdicu. Bez memorije, i jedan prolaz za uobičajene šablone.

**Drugačije ako**
- šablon unosi nepoznat korisnik, a tekstovi su dugi: ograniči dužinu, ili uzmi „komadi“ iz zadatka 44 (prima samo mala slova a–z, pa ga treba proširiti). Najgori slučaj je O(m · n), što se vidi u drugoj tabeli.
- pravila ima mnogo, a tekstova još više: prvo uporedi nepromenljiv početak šablona.

**Zamka:** poredi se *ceo* tekst, a ne deo. Nemoj pisati rekurziju koja za zvezdicu proba sve mogućnosti: vreme joj raste eksponencijalno sa brojem zvezdica.
