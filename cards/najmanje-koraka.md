---
title: Najmanje koraka između dva stanja
when: Stanje se menja korak po korak, svaki korak vredi isto, a traži se najmanji broj koraka do cilja, jedan takav niz koraka ili svi najkraći; ili koliko je svako mesto daleko od najbližeg od više zadatih, ili koje je ukupno najbliže svima.
signals: najmanje koraka, najkraći niz izmena, slovo po slovo, jedna izmena odjednom, lanac reči, prelaz između verzija, put kroz lavirint, najmanje poteza, koliko je daleko, stepen povezanosti, prijatelj prijatelja, sve najkraće putanje, udaljenost do najbližeg, najbliži izlaz, najbliža stanica, najbliži od više, mapa udaljenosti, širenje požara, word ladder, fewest steps, shortest path unweighted, minimum moves, degrees of separation, BFS, bidirectional search, all shortest paths, state space search, multi-source BFS, distance to nearest, nearest exit, distance map, distance transform, najbolje mesto za magacin, zajedničko mesto susreta, najmanji zbir udaljenosti do svih, blizu svima, meeting point with obstacles, facility location, minimum total distance
code: fewest_steps
problems: 0126, 0127, 0286, 0317, 0433
---
**Prvo proveri**
- Da li svaki korak zaista vredi isto? Ako koraci imaju cenu (vreme, novac, dužina puta), ovo ne važi; vidi karticu `najjeftiniji-put`.
- Jesu li veze u bazi grafova ili u SQL-u? `WITH RECURSIVE` sa brojem koraka radi za male dubine; za velike učitaj veze jednom.
- Je li cilj jedno poznato stanje? Ako se traži „najbliže koje ispunjava uslov“, dvosmerna pretraga ne može, uzmi `shortest_path` i proveru uslova.

**Uzmi**
- cilj je poznat, a susedstvo obostrano (izmena slova se može i vratiti): `shortest_path_both_ways`. Širi se od oba kraja, uvek manja granica, pa obiđe mnogo manje stanja.
- susedstvo nije obostrano, ili cilj nije jedno stanje: `shortest_path`, pretraga u širinu. Niz posećenih je ujedno i red.
- za **svako** mesto treba udaljenost do najbližeg od više zadatih (izlaza, stanica, magacina): `distance_to_nearest`. Daje i koji je izvor najbliži.
- trebaju svi najkraći nizovi: `all_shortest_paths`. Pamti sve roditelje iz prethodnog sloja, pa sastavi nizove od cilja unazad.

**Drugačije ako**
- skup stanja je mali (desetine): susede je jednostavnije naći poređenjem sa svima nego pravljenjem varijanti i skupa. Ako je i zapis stanja kratak, iz male azbuke (oznake, prekidači, osobine sa po nekoliko vrednosti), spakuj ga u jedan broj, pa je „razlikuju se na tačno jednom mestu“ jedan XOR i brojanje; red je tada sam spisak, rešenje `packed_xor` u zadatku 433. Kad jedno mesto ima više bitova, prvo ga svedi na jedan, inače se jedna razlika broji kao dve.
- mnogo pitanja nad istim rečnikom: jednom napravi kante po obrascu (`h*t` → hit, hot, hat), pa su susedi gotovi za svako pitanje (zadatak 127).
- udaljenost do najbližeg izvora se traži na gustoj tabeli polja: umesto mape uzmi niz, kao rešenje `all_gates` u zadatku 286. Bez prepreka, i kad je memorije malo, dovoljan je prolaz napred pa nazad kroz tabelu (`sweeps`). Pretragu ne pokreći od svakog izvora posebno.
- traži se mesto sa **najmanjim zbirom koraka do svih** zadatih (magacin za više prodavnica, sto na jednakom dohvatu, zadatak 317): ovde red sa svim izvorima odjednom ne pomaže, jer pamti samo najbližeg. Pokreni pretragu od svakog zadatog mesta posebno i na svakom polju sabiraj korake. Od druge pretrage nadalje idi samo kroz polja do kojih su stigle sve prethodne; kad neka ne stigne ni do jednog, zajedničkog mesta nema. Cena je broj zadatih mesta puta broj polja, pa nikad ne kreći od svakog praznog polja kad je zadatih malo. Kad su zadata mesta na stotine, a prepreka malo, probaj obrnuto: polja uzimaj po donjoj granici (zbir rastojanja bez prepreka) i stani kad granica dostigne najbolji nađen zbir. Bez ijedne prepreke pretraga ne treba, dovoljna je medijana po redu i po koloni (kartica `najveci-k`).
- najkraćih nizova ima više, a mora uvek da se dobije **isti**, prvi po abecedi naziva koraka: iz `shortest_path` ga dobijaš ako susede uvek vraćaš tim redom; dvosmerna pretraga to ne čuva. Poređenje nizova nije potrebno. Kad se susedi čitaju iz `HashMap` ili `HashSet`, prvo ih uredi, inače se rezultat menja od pokretanja do pokretanja. Koraci različite dužine su na kartici `najjeftiniji-put`.
- treba samo broj najkraćih nizova: saberi brojeve roditelja po slojevima, ne pravi nizove.

**Zamka:** kod više izvora svi moraju da uđu u red pre prvog koraka, inače prvi dolazak nije najkraći. Stanje se označava kad ulazi u red, inače isto stanje uđe mnogo puta. Kod svih najkraćih nizova je obrnuto: stanje se zaključava tek posle celog sloja, inače se izgube nizovi koji do njega stižu drugim roditeljem. Broj najkraćih nizova može da raste eksponencijalno. Pretraga u dubinu ovde ne daje najkraći niz, a kad puta nema, isproba sve puteve.
