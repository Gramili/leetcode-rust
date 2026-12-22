---
title: Keš ograničene veličine (LRU)
when: Rezultati skupih poziva (API, disk, račun) se čuvaju za ponovnu upotrebu, ali memorija je ograničena, pa kad se keš napuni ispada najdavnije korišćen zapis.
signals: keš, keširanje, ograničen keš, najdavnije korišćen, izbaci najstariji, memoizacija sa ograničenjem, sličice u memoriji, odgovori API-ja, ograničena memorija, cache eviction, LRU cache, least recently used, bounded cache, memoize with limit, max entries, evict oldest, recently used list
code: bounded_cache
problems: 0146
---
**Prvo proveri**
- Postoji gotov paket `lru` (nije meren ovde), a `moka` (nije meren ovde) radi i sa više niti i sa istekom po vremenu. Za ozbiljnu upotrebu uzmi njih; ovaj kod je za kad zavisnost nije dozvoljena.
- Da li je ograničenje broj zapisa ili ukupna veličina u bajtovima? Ovde je broj zapisa; za bajtove čuvaj zbir veličina i izbacuj dok ne padne ispod granice.
- Da li zapis zastareva i po vremenu (TTL)? Tada LRU nije dovoljan; vidi „Drugačije ako“.

**Uzmi**
- `LruCache`: mapa ključ → mesto u nizu, i dvostruko povezana lista kroz isti niz, sa indeksima umesto pokazivača. `get` i `put` su O(1) u svakom slučaju, a izbačeno mesto odmah prima novi zapis.
- keš od desetak zapisa: `SmallLru`, jedan niz od najstarijeg ka najnovijem. Svaka naredba je O(n), ali za malo zapisa je brža od heširanja.

**Drugačije ako**
- zapis ističe posle zadatog vremena: uz vrednost čuvaj vreme upisa i proveri ga pri `get`; za čišćenje bez čekanja na `get`, uređena mapa (`BTreeMap`) vreme → ključ.
- više niti čita i piše: jedna brava oko celog keša je najprostija, ali je i usko grlo; približan LRU (CLOCK, zapisi po delovima sa posebnim bravama) ili `moka`.
- kod sme da bude kraći po cenu malo memorije: lenji red (`VecDeque` parova ključ i oznaka vremena), gde se zastareli parovi preskaču tek pri izbacivanju. U zadatku 146 nije brži od liste u nizu, a red ume da naraste preko kapaciteta.

**Zamka:** `get` koji pogodi mora da osveži redosled, inače keš izbacuje baš zapis koji se stalno čita. `put` postojećeg ključa samo menja vrednost i ne izbacuje nikoga. Izbačen ključ mora da ode i iz mape, inače mapa raste bez granice. Lista sa `Rc<RefCell<_>>` čvorovima u Rustu je spora i krhka; niz sa indeksima je i brži i bez `unsafe`.
