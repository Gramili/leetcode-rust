---
title: Svi zapisi između dve granice u uređenim podacima
when: Podaci su već uređeni (vreme, cena, id), a treba brzo izdvojiti deo od–do ili naći mesto jedne vrednosti.
signals: uređeno po vremenu, kružni bafer, prsten, najstariji zapis, dnevnik koji se prepisuje, isečak, od do, između, vremenski opseg, period, grafikon, prvi veći od, najbliži, pretraga u uređenom, brzo nađi, binary search, sorted, range query, between, time series, slice, lower bound, timestamps, zoom, najbliža vrednost, zaokruži na ponuđenu vrednost, najbliža veličina, closest value, nearest value, k najbližih, k closest, okolina zapisa, snap to, floor, ceiling, sledeći zapis, prethodni zapis, prvi posle, next record, previous record, successor, keyset pagination
code: range_in_sorted
problems: 0034, 0035, 0074, 0153, 0154, 0270, 0272, 0275, 0285, 0436
---
**Prvo proveri**
- Da li je niz *stvarno* uvek uređen po tom ključu? Ako nije, rezultat je pogrešan bez ikakve greške.
- Jesu li podaci u bazi? Tada treba indeks po toj koloni.

**Uzmi:** `range_of`, dva polovljenja (`partition_point`), pa isečak bez kopiranja. O(log n).

**Drugačije ako**
- niz ima do nekoliko desetina zapisa: običan prolaz je jednako dobar.
- zapisi se stalno dodaju i u sredinu: `BTreeMap::range`. Ako se dodaju samo na kraj, običan niz ostaje najbolji.
- traži se samo **sledeći** ili prethodni zapis posle zadatog (dugme „sledeća stavka“, prvi slobodan termin posle 14:30, nastavak prelistavanja; zadatak 285): u nizu je sledeći na mestu `partition_point(|x| x.key <= zadat)`, a prethodni jedno mesto pre `partition_point(|x| x.key < zadat)`. U `BTreeMap`-u su to `range((Excluded(zadat), Unbounded)).next()` i `range(..zadat).next_back()`, a u bazi `WHERE key > ? ORDER BY key LIMIT 1`. Zadat ključ ne mora da postoji. Na kraju sledećeg nema, i to je običan odgovor, a ne greška. Kad se ključ ponavlja, poredi se par (ključ, id), inače se preskoče svi jednaki.
- za **svaki zapis** iz spiska treba prvi koji počinje kad se on završi (sledeći slobodan let posle sletanja, sledeća smena posle ove; zadatak 436): uredi početke jednom, uz svaki njegovo staro mesto, pa za svaki kraj `partition_point(|x| x.start < kraj)`, rešenje `sorted_starts`. Ako su i krajevi već uređeni, dovoljna su dva pokazivača, `two_pointers`. Kad su počeci dani ili minuti iz kratkog raspona, a zapisa hiljade, brža je tabela po vrednosti, `start_table`. Zapis bez trajanja nađe samog sebe; ako to ne sme, preskoči svoje mesto.
- traži se jedna **najbliža** vrednost (najbliža ponuđena veličina, cena ili nivo zumiranja; zadatak 270): odgovor je uvek jedan od dva suseda cilja, poslednji koji nije veći i prvi koji jeste. U nizu su to mesta pre i posle `partition_point(|x| x.key <= cilj)`, a u `BTreeMap`-u `range(..=cilj).next_back()` i `range(cilj..).next()`. Uporedi oba i unapred odluči ko pobeđuje kad su jednako daleko. Pazi na oba kraja, gde jednog suseda nema. U sopstvenom stablu pretrage je to jedan silazak, uz pamćenje najbližeg sa puta: susedi cilja su uvek na tom putu.
- traži se **k najbližih** (pet ponuda oko zadate cene, deset zapisa oko trenutka; zadatak 272): najbližih k je uvek neprekidan deo oko cilja. Od `partition_point` kreni na obe strane i k puta uzmi bližeg od dva sledeća. U `BTreeMap`-u su to iteratori `range(..=cilj).rev()` i `range((Excluded(cilj), Unbounded))`, oba kroz `peekable()`. U bazi su to dva upita sa `LIMIT k`, naniže i naviše od cilja. Pazi kad se jedna strana potroši. Kad je k blizu ukupnog broja, jednostavnije je proći sve.
- traženo mesto je skoro uvek **blizu kraja** (poslednjih nekoliko minuta dugačkog dnevnika), ili uslov zavisi i od toga koliko zapisa ima do kraja, a ne samo od vrednosti (zadatak 275): probaj 1, 2, 4, 8 mesta od kraja dok uslov važi, pa polovi samo poslednji skok. Broj čitanja tada zavisi od udaljenosti od kraja, a ne od dužine niza, i čitaju se susedna mesta. Kad mesto može da bude bilo gde, obično polovljenje je kraće i čita manje.
- podaci su podeljeni na uređene stranice ili blokove: prvo nađi blok po njegovom prvom ključu, pa polovi unutra (zadatak 74).
- podaci su u velikoj datoteci: polovi po *bajtovima* (skoči, odbaci započet red, pročitaj ključ sledećeg), ili jednom zapiši mesto svakog hiljaditog reda. Ne učitavaj sve.
- niz je uređen *kružno* (prsten na disku ili u memoriji, dnevnik koji se prepisuje od početka, a pokazivač na najstariji zapis je izgubljen): najstariji zapis je granica `partition_point(|x| x.key >= prvi.key)`, a ako je ona iza kraja, najstariji je prvi (zadatak 153). Posle toga je niz običan uređen niz koji počinje od te granice.
- u takvom prstenu ključevi smeju da se ponavljaju (vreme u sekundama, broj kruga): prvo skini sa kraja zapise sa istim ključem kao prvi, pa traži granicu (zadatak 154). Kad je skoro sve isto, u najgorem slučaju se mora pročitati ceo prsten, i nijedan postupak to ne izbegava.
- upit je jedan jedini, a niz nije uređen: prođi ga jednom, uređivanje se ne isplati.

**Zamka:** odluči da li gornja granica ulazi. `range_of` je ne uključuje, pa „do 9. marta“ znači granicu 10. mart u ponoć. `binary_search` kod jednakih vrednosti vraća bilo koju od njih, pa za granice koristi `partition_point`.
