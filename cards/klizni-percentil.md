---
title: Medijana ili percentil poslednjih N merenja
when: Merenja stižu stalno, a posle svakog treba medijana ili percentil samo poslednjih N (p95 vremena odgovora, očitavanje senzora koji ponekad poskoči).
signals: klizna medijana, medijana u prozoru, klizni percentil, p95 u poslednjih N, p99 poslednjih hiljadu zahteva, izglađivanje merenja, izbacivanje skokova senzora, medijana poslednjih N, tipično vreme odgovora uživo, prag po poslednjim merenjima, rolling median, moving median, sliding window median, rolling percentile, rolling quantile, median filter, running p95, latency percentile over last N, outlier filter
code: rolling_ranks
problems: 0480
bench: klizni-percentil
---
**Prvo proveri**
- Da li je dovoljno približno? Za praćenje rada servisa se obično broji po korpama (histogram), pa se percentil procenjuje; Prometheus ima `histogram_quantile`. Memorija tada ne zavisi od broja merenja, a delovi sa više servera mogu da se saberu.
- Treba li odgovor posle svakog merenja ili jednom u minutu? Ako je retko, čuvaj poslednjih N i pozovi `select_nth_unstable` nad kopijom kad pitanje stigne.
- Podaci su sakupljeni u datoteci? pandas ima `rolling(n).median()` i `rolling(n).quantile(0.95)`.

**Uzmi**
- `RollingRanks::new(n)`, a za `f64` `RollingRanks::by(n, f64::total_cmp)`: `push` za svako merenje, pa `percentile(95.0)` ili `middle()`. Uređen niz i jedno pomeranje bloka memorije; sa istim prozorom se čita koliko god različitih percentila.

**Drugačije ako**
- prozor ima nekoliko hiljada merenja i više: dva uređena skupa, zadatak 480, rešenje `two_sets`. Troše više memorije, ali im vreme skoro ne raste sa prozorom. Granicu između njih vidi u tabeli.
- ceo niz je već u memoriji, a prozor je dugačak: zadatak 480, rešenje `block_lists`.
- prozor je zadat vremenom, a ne brojem: broj merenja se tada menja, pa uz uređen niz čuvaj i vreme i izbacuj istekla jedno po jedno, kao `forget_before` u kartici `maksimum-u-prozoru`.
- traži se najveće ili najmanje, zbir ili prosek u prozoru: kartica `maksimum-u-prozoru`, mnogo jeftinije.
- percentil celog skupa, bez prozora: kartica `najveci-k`, a kad merenja stižu bez kraja i dovoljno je približno, `percentil-toka`.

**Zamka:** percentil ima više definicija. Ovde je to najmanje merenje od kog bar toliko odsto nije veće, pa je uvek jedno od stvarnih merenja; pandas i Excel podrazumevano računaju između dva susedna, i brojke se neće poklopiti. Druga: dok prozor nije pun, p95 od nekoliko merenja je prosto najveće, pa ne diži uzbunu pre nego što `len()` dostigne dovoljno. Prosek percentila sa više servera nije percentil svih zajedno.
