---
title: Spajanje više uređenih izvora u jedan
when: Svaki izvor je već uređen (dnevnici, delovi izvoza, stranice API-ja), a treba jedan uređen tok.
signals: više datoteka, logovi sa servera, dnevnici, hronološki, spoji tokove, uređeni izvori, ne staje u memoriju, strimovanje, merge sorted, k-way merge, log files, timeline, chronological, streams, external sort, without loading into memory, shards
code: merge_sorted
problems: 0023, 0088, 0021, 0355
---
**Prvo proveri**
- Staje li sve u memoriju?
- Da li je svaki izvor zaista uređen? Dnevnici iz više niti često nisu potpuno.

**Uzmi**
- sve staje: `merge_all`, nadoveži pa `sort`. Biblioteka prepozna uređene delove, pa ih samo spaja. U merenju je to i najbrže.
- ne staje, ili se rezultat odmah troši: `merge_streams`, hip sa po jednim zapisom iz svakog izvora. O(n log k) vreme, O(k) memorija.

**Drugačije ako**
- izvora ima samo dva: dva pokazivača. Kad prvi niz ima mesta na kraju, popunjavaj ga otpozadi (zadatak 88); za povezane liste vidi 21.
- treba samo prvih nekoliko od svega (deset najnovijih stavki iz više izvora, zadatak 355): `merge_streams(...).take(10)`. Iz svakog izvora se pročita najviše onoliko koliko je uzeto i još jedan. Izvor uređen od najstarijeg čitaj od kraja, a rang okreni sa `std::cmp::Reverse`. Ako se isti pregled čita mnogo češće nego što se izvori menjaju, drži ga gotovog i dopunjuj pri upisu; tada uklanjanje izvora traži pravljenje ispočetka.
- datoteke su velike, a dovoljna je komanda: `sort -m`.

**Zamka:** koristi `sort`, ne `sort_unstable`: samo prvi prepoznaje gotove delove i čuva redosled jednakih. Kod datoteka čitaj kroz `BufReader`, a grešku pri čitanju obradi pre spajanja, jer `merge_streams` traži tip koji se poredi (`io::Result` to nije). Svi izvori moraju da imaju isti oblik vremena i istu vremensku zonu.
