---
title: Svi zapisi između dve granice u uređenim podacima
when: Podaci su već uređeni (vreme, cena, id), a treba brzo izdvojiti deo od–do ili naći mesto jedne vrednosti.
signals: uređeno po vremenu, kružni bafer, prsten, najstariji zapis, dnevnik koji se prepisuje, isečak, od do, između, vremenski opseg, period, grafikon, prvi veći od, najbliži, pretraga u uređenom, brzo nađi, binary search, sorted, range query, between, time series, slice, lower bound, timestamps, zoom, najbliža vrednost, zaokruži na ponuđenu vrednost, najbliža veličina, closest value, nearest value, snap to, floor, ceiling
code: range_in_sorted
problems: 0034, 0035, 0074, 0153, 0154, 0270
---
**Prvo proveri**
- Da li je niz *stvarno* uvek uređen po tom ključu? Ako nije, rezultat je pogrešan bez ikakve greške.
- Jesu li podaci u bazi? Tada treba indeks po toj koloni.

**Uzmi:** `range_of`, dva polovljenja (`partition_point`), pa isečak bez kopiranja. O(log n).

**Drugačije ako**
- niz ima do nekoliko desetina zapisa: običan prolaz je jednako dobar.
- zapisi se stalno dodaju i u sredinu: `BTreeMap::range`. Ako se dodaju samo na kraj, običan niz ostaje najbolji.
- traži se jedna **najbliža** vrednost (najbliža ponuđena veličina, cena ili nivo zumiranja; zadatak 270): odgovor je uvek jedan od dva suseda cilja, poslednji koji nije veći i prvi koji jeste. U nizu su to mesta pre i posle `partition_point(|x| x.key <= cilj)`, a u `BTreeMap`-u `range(..=cilj).next_back()` i `range(cilj..).next()`. Uporedi oba i unapred odluči ko pobeđuje kad su jednako daleko. Pazi na oba kraja, gde jednog suseda nema. U sopstvenom stablu pretrage je to jedan silazak, uz pamćenje najbližeg sa puta: susedi cilja su uvek na tom putu.
- podaci su podeljeni na uređene stranice ili blokove: prvo nađi blok po njegovom prvom ključu, pa polovi unutra (zadatak 74).
- podaci su u velikoj datoteci: polovi po *bajtovima* (skoči, odbaci započet red, pročitaj ključ sledećeg), ili jednom zapiši mesto svakog hiljaditog reda. Ne učitavaj sve.
- niz je uređen *kružno* (prsten na disku ili u memoriji, dnevnik koji se prepisuje od početka, a pokazivač na najstariji zapis je izgubljen): najstariji zapis je granica `partition_point(|x| x.key >= prvi.key)`, a ako je ona iza kraja, najstariji je prvi (zadatak 153). Posle toga je niz običan uređen niz koji počinje od te granice.
- u takvom prstenu ključevi smeju da se ponavljaju (vreme u sekundama, broj kruga): prvo skini sa kraja zapise sa istim ključem kao prvi, pa traži granicu (zadatak 154). Kad je skoro sve isto, u najgorem slučaju se mora pročitati ceo prsten, i nijedan postupak to ne izbegava.
- upit je jedan jedini, a niz nije uređen: prođi ga jednom, uređivanje se ne isplati.

**Zamka:** odluči da li gornja granica ulazi. `range_of` je ne uključuje, pa „do 9. marta“ znači granicu 10. mart u ponoć. `binary_search` kod jednakih vrednosti vraća bilo koju od njih, pa za granice koristi `partition_point`.
