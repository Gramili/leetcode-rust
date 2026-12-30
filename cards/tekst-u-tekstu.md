---
title: Traženje teksta u tekstu
when: Treba naći gde se, i koliko puta, zadat tekst pojavljuje u dužem.
signals: nađi reč, pretraga dokumenta, istakni pojavljivanja, traženje fraze, Ctrl+F, sadrži, find text, substring, search in document, highlight matches, occurrences, contains, indexOf, needle, anagram, ista slova drugim redom, isti događaji bilo kojim redosledom, permutation in string, any order, sadržaj zalepljen dvaput, tekst ponovljen više puta, isti tekst zavrten, ciklus koji se ponavlja, pasted twice, repeated pattern, repeating cycle, rotation of a string
code: find_text
problems: 0028, 0438, 0459
bench: tekst-u-tekstu, tekst-u-tekstu-ponavljanja
---
**Prvo proveri**
- Da li je dovoljna funkcija iz biblioteke? Skoro uvek jeste.

**Uzmi:** `str::find`, `contains` ili `match_indices`. O(n + m) i u najgorem slučaju, bez memorije. Svoj algoritam ovde ne piši.

**Drugačije ako**
- trebaju i pojavljivanja koja se preklapaju (DNK, obrasci): `overlapping_positions`, ista pretraga koja nastavlja jedno slovo dalje. Sme dok su pogoci retki ili je traženi tekst kratak. Dugačak traženi tekst koji se stalno ponavlja (kao „aaaa“) to usporava na O(n · m): tada KMP iz `algorithms/kmp`, koji nađe i preklopljena mesta u jednom prolazu.
- redosled nije važan: traže se mesta gde stoje **isti elementi, svaki isti broj puta, bilo kojim redom** (anagrami, tri koraka procesa u bilo kom redosledu, ista grupa šifara zaredom). Ne uređuj i ne broj svaki deo iznova. Drži prozor stalne širine, za svaki element koliko ga fali, i jedan brojač elemenata koji nisu tačno na nuli; pogodak je kad je on nula. Pogoci smeju da se preklapaju, a traženo duže od podataka obradi pre isecanja. Zbir kodova elemenata umesto brojača nije dovoljan dokaz, jer se različiti sadržaji mogu poklopiti. Vidi zadatak 438.
- pita se da li je **ceo** tekst ili niz isti deo ponovljen više puta (sadržaj zalepljen ili poslat dvaput, smena koja se ponavlja): ne seci ga i ne gradi ponovljenu kopiju. Za svaki prost delilac p dužine n uporedi isečke `t[n/p..]` i `t[..n - n/p]`; za „dvaput“ je dovoljno p = 2. To kaže samo da ili ne. Kad treba najkraći deo, uzmi dužinu minus najduži početak koji je i kraj (tabela iz KMP-a), ali samo ako ta razlika deli n. Poklapanje bez deljivosti nije dovoljno: „ababa“ nije ponovljeno „ab“. Da li je jedan tekst drugi sa početkom prebačenim na kraj: iste dužine, i prvi se nalazi u udvojenom drugom. Vidi zadatak 459.
- traži se mnogo reči odjednom: paket `aho-corasick` (nije meren ovde).
- isti tekst se pretražuje stalno: napravi indeks reč → mesta, ili koristi pretraživač. Kad se traži i deo reči, a tekst se ne menja: niz završetaka iz `data_structures/suffix_array`. Priprema se isplati tek posle mnogo upita.
- velika i mala slova su ista: prevedi oba teksta, ali pazi da se time mogu pomeriti mesta.
- druga biblioteka nema garanciju za najgori slučaj: KMP iz zadatka 28.

**Zamka:** mesta su u *bajtovima*, a ne u slovima. `match_indices` ne vraća preklopljena pojavljivanja. Ako ekran i dalje zastaje, proveri iscrtavanje: sama pretraga 1 MB traje oko milisekunde.
