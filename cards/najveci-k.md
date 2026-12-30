---
title: Najboljih k od svega, jedan k-ti, ili percentil
when: Iz velikog spiska ili toka treba samo nekoliko najvećih ili najmanjih (deset najsporijih zahteva, sto najskupljih porudžbina), ili jedna granica (medijana, p95, prag za najboljih 5 %), a ostatak ne mora da bude uređen.
signals: top k, top-k, najčešćih k, najčešće greške, najtraženiji proizvodi, most frequent, top k frequent, most common, Counter.most_common, top 10, najvećih k, k-ti najveći, najboljih n, najviših n ocena, n najskupljih, najsporiji zahtevi, najveće latencije, najveći fajlovi, najnovijih n iz celog dnevnika, medijana, percentil, p95, p99, prag za najboljih, rang lista, sort pa limit, sort pa prvih n, slice posle sortiranja, kth largest, kth smallest, nth element, largest n, smallest n, slowest requests, biggest files, leaderboard, najjeftinije kombinacije, let i hotel, najboljih k parova, cheapest combinations, k smallest pairs, percentil preko više servera, medijana iz više baza, distributed percentile, percentile across shards, median, running median, streaming median, tekuća medijana, najmanji zbir udaljenosti, gde postaviti skladište, percentile, quantile, latency percentile, quickselect, select_nth_unstable, nlargest, priority queue, sort then take, order by limit
code: top_k
problems: 0177, 0215, 0295, 0296, 0347, 0373, 0378
---
**Prvo proveri**
- Jesu li podaci u bazi? Onda `ORDER BY ... DESC LIMIT k`, uz indeks na toj koloni, a za percentil `percentile_disc` gde postoji. Ne povlači tabelu u program zbog deset redova.
- Je li spisak kratak, ili ga ionako treba celog uređenog? Uredi ga i uzmi početak. Za nekoliko desetina zapisa razlika se ne primeti, a kod je jedan red.
- Ima li jezik gotovo? Rust ima `select_nth_unstable` u standardnoj biblioteci: linearno i u najgorem slučaju, pa svoj quickselect ne piši. Kad treba samo granica nad nizom brojeva, dovoljan je baš taj jedan poziv, bez ovog modula. Python ima `heapq.nlargest` (nije meren ovde).
- Treba li k iz **svake** grupe (po kupcu, po servisu)? To je kartica `prvih-k-po-grupi`.

**Uzmi**
- sve je u memoriji i sme da se preuredi: `top_k_in_place`. Podeli oko k-tog mesta, pa uredi samo tih k. Za malo k je na dugom spisku sledeće nešto brže, a za veliko k je ovo mnogo brže i ne zauzima memoriju.
- ulaz je tok, čita se iz datoteke, ili se ne sme menjati: `top_k`. Gomila od k zapisa, pa memorija zavisi od k, a ne od ulaza. Kod jednakih prednost ima raniji zapis.

**Drugačije ako**
- traži se k **najčešćih** (najtraženije reči, adrese sa najviše zahteva, najprodavaniji artikli): prvo prebroj, `count_by` iz kartice `grupisanje`, pa nad parovima (ključ, broj) `top_k_in_place` sa brojem kao rangom. Skoro sve vreme ode na brojanje, a ne na izbor. Kad je ključ mali ceo broj iz poznatog raspona, broj u nizu umesto u mapi, a granicu nađi prebrojavanjem samih brojača; na dugom nizu je to višestruko brže (rešenje `count_twice` u zadatku 347). Odluči ko ima prednost kad ih je na granici više sa istim brojem, jer iz mape izlaze svaki put drugim redom. U bazi: `GROUP BY` pa `ORDER BY COUNT(*) DESC, ključ LIMIT k`.
- treba samo jedan zapis na k-tom mestu: `kth_best`, bez uređivanja ičega.
- treba medijana, p95 ili p99,9: `percentile`, u hiljaditim delovima (950, 999). Za više percentila istog niza uredi jednom, pa čitaj po mestu.
- medijana se traži **stalno**, posle skoro svakog novog zapisa, a svi staju u memoriju: dva hipa, manja polovina sa najvećim na vrhu i veća sa najmanjim (rešenje `two_heaps` u zadatku 295). Ako se pita samo jednom, na kraju, to je sporije od `percentile`. Kad se stari zapisi i brišu, dva hipa nisu dovoljna: do nekoliko stotina zapisa drži uređen niz, a za više dva uređena skupa.
- traži se mesto ili vrednost sa **najmanjim zbirom udaljenosti** do svih (skladište duž puta, zajednički termin): to je medijana, a ne prosek, dakle `percentile` sa 500. Kad se ide po ulicama, red i kolona se računaju svako za sebe (zadatak 296). Za vazdušnu liniju ne važi.
- traže se najmanji ili najstariji: isti pozivi, a rang je `std::cmp::Reverse(vrednost)`.
- k je veliki deo toka i ne staje u memoriju, ili je dovoljan približan percentil za stalno praćenje: histogram sa unapred zadatim granicama. Za cele brojeve iz malog opsega brojač po vrednosti je i tačan (rešenje `counting` u zadatku 215).
- zapisi se i dodaju i **brišu**, a lista najboljih mora stalno da važi: gomila od k ne pomaže, jer se ne zna ko je sledeći kad neko ispadne. Treba uređen skup svih (`BTreeSet`).
- traži se k-ta **različita** vrednost (druga najveća plata, ma koliko ljudi je primalo): prvo izbaci ponovljene vrednosti. U SQL-u `SELECT DISTINCT ... ORDER BY ... DESC LIMIT 1 OFFSET k-1`, zadatak 177.

- traži se k najpovoljnijih **kombinacija** iz dva spiska (let i hotel, procesor i ploča), a ocena je zbir: uredi oba spiska po ceni i ne pravi sve parove. Gomila drži po jedan par iz svakog otvorenog reda, i staje posle k (rešenje `heap` u zadatku 373). Može da se nastavi kad neko zatraži još. Važi samo kad ocena raste i po jednom i po drugom članu; čim neka kombinacija ima poseban popust ili je zabranjena, zabranjene preskoči pri uzimanju, a za popust pravi sve parove.
- podaci su u **više uređenih izvora** (serveri, particije, dnevne datoteke), a treba tačan percentil ili k-ti od svih: ne spajaj ih. Polovi vrednost, a svaki izvor neka odgovori samo koliko njegovih zapisa nije veće od nje, `partition_point` u svakom. Krugova ima najviše koliko i bitova u vrednosti. Isti postupak, nad tabelom, je rešenje `value_search` u zadatku 378. Kad sve ionako staje u jedan niz, i nije ogromno, `kth_best` je jednostavniji.

**Zamka:** gomila za k **najvećih** mora na vrhu da ima **najmanji**, jer se izbacuje najslabiji. Rustov `BinaryHeap` na vrhu drži najveći, pa treba `Reverse`; u Pythonu je obrnuto. Posle `select_nth_unstable` delovi sa strane nisu uređeni, iako na kratkom nizu u testu tako izgledaju, a za mesto jednako dužini niza program se prekida. k-ti najveći je u rastućem nizu na mestu n − k, a ne k − 1. Percentil ima više definicija: ovaj uvek vraća postojeći zapis, a neki alati računaju sredinu između dva suseda, pa se brojke malo razlikuju. Percentile po satima ili serverima ne smeš da usrednjiš u ukupan. `f64` nije `Ord`: uzmi ceo broj (mikrosekunde, pare) ili omotač sa `total_cmp`.
