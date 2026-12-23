---
title: Traženje teksta u tekstu
when: Treba naći gde se, i koliko puta, zadat tekst pojavljuje u dužem.
signals: nađi reč, pretraga dokumenta, istakni pojavljivanja, traženje fraze, Ctrl+F, sadrži, find text, substring, search in document, highlight matches, occurrences, contains, indexOf, needle
code: find_text
problems: 0028
bench: tekst-u-tekstu, tekst-u-tekstu-ponavljanja
---
**Prvo proveri**
- Da li je dovoljna funkcija iz biblioteke? Skoro uvek jeste.

**Uzmi:** `str::find`, `contains` ili `match_indices`. O(n + m) i u najgorem slučaju, bez memorije. Svoj algoritam ovde ne piši.

**Drugačije ako**
- trebaju i pojavljivanja koja se preklapaju (DNK, obrasci): `overlapping_positions`, ista pretraga koja nastavlja jedno slovo dalje. Sme dok su pogoci retki ili je traženi tekst kratak. Dugačak traženi tekst koji se stalno ponavlja (kao „aaaa“) to usporava na O(n · m): tada KMP iz `algorithms/kmp`, koji nađe i preklopljena mesta u jednom prolazu.
- traži se mnogo reči odjednom: paket `aho-corasick` (nije meren ovde).
- isti tekst se pretražuje stalno: napravi indeks reč → mesta, ili koristi pretraživač. Kad se traži i deo reči, a tekst se ne menja: niz završetaka iz `data_structures/suffix_array`. Priprema se isplati tek posle mnogo upita.
- velika i mala slova su ista: prevedi oba teksta, ali pazi da se time mogu pomeriti mesta.
- druga biblioteka nema garanciju za najgori slučaj: KMP iz zadatka 28.

**Zamka:** mesta su u *bajtovima*, a ne u slovima. `match_indices` ne vraća preklopljena pojavljivanja. Ako ekran i dalje zastaje, proveri iscrtavanje: sama pretraga 1 MB traje oko milisekunde.
