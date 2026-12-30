---
title: Keš ograničene veličine (LRU)
when: Rezultati skupih poziva (API, disk, račun) se čuvaju za ponovnu upotrebu, ali memorija je ograničena, pa kad se keš napuni ispada najdavnije korišćen zapis.
signals: keš, keširanje, ograničen keš, najdavnije korišćen, izbaci najstariji, memoizacija sa ograničenjem, sličice u memoriji, odgovori API-ja, ograničena memorija, cache eviction, LRU cache, least recently used, bounded cache, memoize with limit, max entries, evict oldest, recently used list, LFU, least frequently used, najređe korišćen, popularni zapisi, pregled izbaci ceo keš, scan pollutes cache, frequency based eviction
code: bounded_cache
problems: 0146, 0460
---
**Prvo proveri**
- Postoji gotov paket `lru` (nije meren ovde), a `moka` (nije meren ovde) radi i sa više niti i sa istekom po vremenu. Za ozbiljnu upotrebu uzmi njih; ovaj kod je za kad zavisnost nije dozvoljena.
- Da li je ograničenje broj zapisa ili ukupna veličina u bajtovima? Ovde je broj zapisa; za bajtove čuvaj zbir veličina i izbacuj dok ne padne ispod granice.
- Da li zapis zastareva i po vremenu (TTL)? Tada LRU nije dovoljan; vidi „Drugačije ako“.

**Uzmi**
- `LruCache`: mapa ključ → mesto u nizu, i dvostruko povezana lista kroz isti niz, sa indeksima umesto pokazivača. `get` i `put` su O(1) u svakom slučaju, a izbačeno mesto odmah prima novi zapis.
- keš od desetak zapisa: `SmallLru`, jedan niz od najstarijeg ka najnovijem. Svaka naredba je O(n), ali za malo zapisa je brža od heširanja.

**Drugačije ako**
- postoji stalan krug popularnih zapisa, a između njih prolazi mnogo onih koji se traže samo jednom (robot koji obilazi stranice, noćni izveštaj, pregled celog kataloga): LFU, izlazi najmanje puta korišćen, a među jednakima najdavnije. Rešenje `count_lists` u zadatku 460 je O(1): lista za svaki broj korišćenja i zapamćen najmanji broj. U programu koji dugo radi brojevi rastu bez granice, pa liste po broju drži u mapi ili broju stavi gornju granicu. Ne uzimaj LFU kad se interesovanje pomera (današnje vesti): čuva jučerašnje, a nove izbacuje čim uđu. Ako nije jasno koji je slučaj, propusti snimak stvarnih zahteva kroz oba i uporedi broj pogodaka.
- LFU, ali korišćenje ne vredi uvek isto (skuplji upit vredi više, stari pogoci slabe), ili se izbacuje retko: za prvo `BTreeSet` trojki (vrednost, vreme, ključ), a za drugo samo mapa sa brojem i vremenom, i prolaz kad neko mora da izađe (rešenja `ordered_set` i `scan_all` u zadatku 460).
- zapis ističe posle zadatog vremena: uz vrednost čuvaj vreme upisa i proveri ga pri `get`; za čišćenje bez čekanja na `get`, uređena mapa (`BTreeMap`) vreme → ključ.
- više niti čita i piše: jedna brava oko celog keša je najprostija, ali je i usko grlo; približan LRU (CLOCK, zapisi po delovima sa posebnim bravama) ili `moka`.
- kod sme da bude kraći po cenu malo memorije: lenji red (`VecDeque` parova ključ i oznaka vremena), gde se zastareli parovi preskaču tek pri izbacivanju. U zadatku 146 nije brži od liste u nizu, a red ume da naraste preko kapaciteta.

**Zamka:** `get` koji pogodi mora da osveži redosled, inače keš izbacuje baš zapis koji se stalno čita. `put` postojećeg ključa samo menja vrednost i ne izbacuje nikoga. Izbačen ključ mora da ode i iz mape, inače mapa raste bez granice. Lista sa `Rc<RefCell<_>>` čvorovima u Rustu je spora i krhka; niz sa indeksima je i brži i bez `unsafe`.
