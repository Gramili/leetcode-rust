---
title: Najmanje koraka između dva stanja
when: Stanje se menja korak po korak, svaki korak vredi isto, a traži se najmanji broj koraka do cilja, jedan takav niz koraka ili svi najkraći.
signals: najmanje koraka, najkraći niz izmena, slovo po slovo, jedna izmena odjednom, lanac reči, prelaz između verzija, put kroz lavirint, najmanje poteza, koliko je daleko, stepen povezanosti, prijatelj prijatelja, sve najkraće putanje, word ladder, fewest steps, shortest path unweighted, minimum moves, degrees of separation, BFS, bidirectional search, all shortest paths, state space search
code: fewest_steps
problems: 0126, 0127
---
**Prvo proveri**
- Da li svaki korak zaista vredi isto? Ako koraci imaju cenu (vreme, novac, dužina puta), ovo ne važi; vidi karticu `najjeftiniji-put`.
- Jesu li veze u bazi grafova ili u SQL-u? `WITH RECURSIVE` sa brojem koraka radi za male dubine; za velike učitaj veze jednom.
- Je li cilj jedno poznato stanje? Ako se traži „najbliže koje ispunjava uslov“, dvosmerna pretraga ne može, uzmi `shortest_path` i proveru uslova.

**Uzmi**
- cilj je poznat, a susedstvo obostrano (izmena slova se može i vratiti): `shortest_path_both_ways`. Širi se od oba kraja, uvek manja granica, pa obiđe mnogo manje stanja.
- susedstvo nije obostrano, ili cilj nije jedno stanje: `shortest_path`, pretraga u širinu. Niz posećenih je ujedno i red.
- trebaju svi najkraći nizovi: `all_shortest_paths`. Pamti sve roditelje iz prethodnog sloja, pa sastavi nizove od cilja unazad.

**Drugačije ako**
- skup stanja je mali (desetine): susede je jednostavnije naći poređenjem sa svima nego pravljenjem varijanti i skupa.
- mnogo pitanja nad istim rečnikom: jednom napravi kante po obrascu (`h*t` → hit, hot, hat), pa su susedi gotovi za svako pitanje (zadatak 127).
- treba samo broj najkraćih nizova: saberi brojeve roditelja po slojevima, ne pravi nizove.

**Zamka:** stanje se označava kad ulazi u red, inače isto stanje uđe mnogo puta. Kod svih najkraćih nizova je obrnuto: stanje se zaključava tek posle celog sloja, inače se izgube nizovi koji do njega stižu drugim roditeljem. Broj najkraćih nizova može da raste eksponencijalno. Pretraga u dubinu ovde ne daje najkraći niz, a kad puta nema, isproba sve puteve.
