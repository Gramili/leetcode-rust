---
title: Percentil toka bez kraja, približno i uz stalnu memoriju
when: Merenja stižu stalno i ne čuvaju se (vremena odgovora, veličine poruka), a treba p50, p95 ili p99 svega od početka, po minutu ili sa više servera zajedno, uz grešku od najviše zadatog procenta.
signals: p95 uživo, p99 svih zahteva, percentil bez čuvanja merenja, percentil sa više servera, spajanje percentila, zbirni percentil, histogram latencija, korpe, stalna memorija, praćenje rada servisa, metrika, SLA, raspodela vremena odgovora, streaming percentile, streaming quantiles, latency histogram, approximate percentile, merge percentiles across servers, mergeable, HDR histogram, DDSketch, t-digest, metrics, unbounded stream
code: stream_percentile
pages: data_structures/t_digest
---
**Prvo proveri**
- Već postoji sistem za praćenje? Prometheus, OpenTelemetry i slični imaju svoje histograme, i tamo se percentil računa pri pitanju. Ne pravi svoj pored njih.
- Staju li sva merenja u memoriju, a pita se jednom na kraju? Tačan odgovor je tada jednostavniji: kartica `najveci-k`.
- Vrednosti su celi brojevi iz malog opsega (ocene, broj stavki)? Brojač po vrednosti je tačan i još prostiji.

**Uzmi**
- `Percentiles::new(greška, najmanja, najveća)`, `add` za svako merenje, `percentile(95.0)` kad zatreba. Granice korpi rastu za isti procenat, pa je greška ista za kratka i za dugačka trajanja. Memorija zavisi samo od greške i raspona. Dobitak je memorija, a ne brzina.
- više servera, niti ili minuta: svako puni svoj, pošalje `parts()`, a na zbirnom mestu `from_parts` i `merge`. Zbir je isti kao da je sve brojao jedan. Greška i granice moraju svuda da budu iste; inače `merge` vrati `false` i ništa ne doda, pa taj odgovor proveri.

**Drugačije ako**
- treba samo **poslednjih N** merenja: kartica `klizni-percentil`. Za „poslednjih sat vremena“ drži po jedan `Percentiles` za svaki minut i pri pitanju spoj šezdeset.
- vrednosti su negativne ili oko nule (temperatura, dobitak i gubitak), ili im se raspon ne zna: t-digest, `data_structures/t_digest`, rešenje `digest`. On sam prilagođava korpe, ali ne obećava grešku, a na dugačkom repu ume da promaši više.
- sva merenja ionako stoje u memoriji: `select_nth_unstable` je i tačan i brži.
- traži se samo najveća, najmanja ili prosek: dovoljne su jedna ili dve promenljive.
- brojanje mora da bude tačno (obračun po ugovoru, medicina): sačuvaj sva merenja ili ih upiši u bazu.

**Zamka:** percentili se **ne** usrednjavaju. Prosek p95 sa deset servera nije p95 svih zahteva, i server sa malo saobraćaja ga lako iskrivi; sabiraju se korpe, pa se tek onda čita. Druga: vrednost van zadatih granica pada u krajnju korpu, i tamo obećana greška ne važi, pa `najveća` neka bude iznad isteka vremena (timeout). Treća: ako se meri samo ono što je uspelo, istekli zahtevi nedostaju, a baš oni čine rep.
