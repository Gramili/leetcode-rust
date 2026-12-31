---
title: Presek, unija i razlika velikih skupova brojeva
when: Skupovi sadrže hiljade ili milione oznaka (kupci, dokumenti, artikli), a stalno se pita ko je u oba, bar u jednom ili u prvom a ne u drugom: segmenti kupaca, filteri u pretrazi, obrnut indeks.
signals: presek skupova, unija, razlika, segment kupaca, kupili i otvorili poruku, ko je u oba spiska, kombinovanje filtera, filteri u prodavnici, fasete, obrnut indeks, skup oznaka, milioni id brojeva, ciljna grupa, set intersection, union, difference, bitmap index, roaring bitmap, inverted index, faceted search, audience segments, posting lists, filter by many attributes, large id sets
code: number_set
pages: data_structures/roaring_bitmap, data_structures/bitset
bench: skupovi-brojeva, skupovi-brojeva-pravljenje
---
**Prvo proveri**
- Jesu li podaci u bazi i pita se ponekad? `INTERSECT`, `EXISTS` ili spajanje sa indeksom. PostgreSQL i sam pravi bitmape kad kombinuje više indeksa.
- Pretražuje se tekst ili prodavnica sa filterima? Elasticsearch, Meilisearch i slični ovo već imaju u sebi.
- Je li jedan skup mali, do nekoliko hiljada? Prođi kroz njega i pitaj `HashSet` drugog; kartica `uparivanje-po-kljucu`.
- Treba podatak trajno ili ga dele različiti jezici? Paket `roaring` ima isti oblik, i sačuvan format koji čitaju Java, Go i ostali (nije meren ovde).

**Uzmi**
- `NumberSet` iz `collect()`, pa `and`, `or` i `minus`. Svaki deo raspona sam bira spisak ili bitove, pa ne moraš unapred da znaš da li je skup gust ili redak.
- treba samo **koliko** ih je: `len()` nad rezultatom.
- uz više filtera odjednom kreni od **najmanjeg** skupa: međurezultat se odmah smanji.

**Drugačije ako**
- raspon je mali ili su svi skupovi gusti: bit za svaki broj, `Vec<u64>` i `&` reč po reč. Najkraći kod, i na malom rasponu ubedljivo najbrže; cena je bit za svaki broj u rasponu, bio u skupu ili ne.
- skup je redak i samo se čita redom: uređen `Vec<u32>` i dva pokazivača, bez ikakve strukture.
- skoro sve su dugački **neprekidni opsezi** (dodeljeni brojevi, dani): čuvaj parove od–do; kartica `spajanje-opsega`. `NumberSet` nema poseban oblik za opsege, a `data_structures/roaring_bitmap` ga ima.
- samo se pita da li je **jedan** broj u skupu: običan niz bitova je najkraći put, a kad je raspon ogroman i skup redak, `HashSet` je najprostiji.
- osobina je najviše 64, a zapisa mnogo: obrnuto, jedan broj po zapisu; kartica `skup-osobina`.
- treba samo približan odgovor da li je **jedan** ključ u skupu, bez preseka i spiska: kartica `vec-vidjeno`.

**Zamka:** `NumberSet` prima samo `u32`; veće oznake (`BIGINT`) moraju u redne brojeve. I inače se isplati samo kad su brojevi **zbijeni**. Nasumične 32-bitne oznake ili heševi padnu svaki u svoj deo raspona, pa ostane samo trošak; dodeli im redne brojeve i čuvaj tabelu oznaka ↔ broj. Druga: „svi osim ovih“ traži skup svih koji postoje, `svi.minus(&ovi)`, a taj skup mora da prati nove i obrisane zapise.
