---
title: Povezane oblasti u mreži
when: Mreža polja (mapa, slika, tabela, plan): treba naći povezane oblasti, njihov broj i veličinu, ili šta je povezano sa ivicom, izlazom ili zadatim poljima.
signals: povezane oblasti, ostrva, jezera, mrlje na slici, popunjavanje bojom, kanta za boju, spojene ćelije, šta je zatvoreno, okruženo, dostupno od ulaza, izlaz iz lavirinta, broj oblasti, najveća oblast, piksel, mapa, mreža, flood fill, connected components, islands, regions, blobs, surrounded, reachable cells, paint bucket, grid, union find
code: connected_areas
problems: 0130, 0200
---
**Prvo proveri**
- Da li se susedi računaju u četiri ili u osam smerova (dijagonala)? Kod je za četiri; za osam dodaj četiri dijagonalna suseda.
- Je li mreža zaista mreža, ili su veze proizvoljne (ko je kome prijatelj, koji servis zove koji)? Za proizvoljne veze ista ideja radi nad listom suseda, ili sa `DisjointSets`.
- Za slike: biblioteka za obradu slike (npr. `imageproc`, nije merena ovde) već ima označavanje oblasti.

**Uzmi**
- šta je povezano sa ivicom, izlazom ili zadatim poljima: `reachable_from` (`touching_edge` za ivicu). Sva početna polja idu na stek odjednom, pa je to jedan prolaz O(broj polja), bez obzira na broj početaka. Ono što nije dosegnuto je zatvoreno (zadatak 130).
- sve oblasti, njihov broj i veličina: `label_areas`, svakom polju broj njegove oblasti.

**Drugačije ako**
- veze stižu jedna po jedna (nov put, spojena ćelija), a između njih se pita „jesu li ova dva povezana“: `DisjointSets`. Isto važi kad se polja dodaju, a posle svakog treba broj oblasti: plus jedan za novo polje, minus jedan za svako spajanje koje je zaista spojilo. Za jedno pitanje nad gotovom mrežom je sporiji od steka i troši više memorije, osim kad su skoro sve oblasti od po jednog polja (zadatak 200).
- mreža stiže red po red ili je veća od memorije (ogromna slika, fajl), a treba broj oblasti ili zbir po oblasti: pamti samo grupe prethodnog reda i spajaj ih sa nizovima novog (zadatak 200, rešenje „Red po red“). Memorija prati širinu, a ne visinu mreže. Ne kaže koja polja čine koju oblast, i sporije je od steka kad mreža već stoji u memoriji.
- treba i najmanji broj koraka do polja, a ne samo da li se stiže: red umesto steka (vidi karticu `najmanje-koraka`). Za samo dosezanje je red neznatno sporiji.
- mreža je ogromna i retka (koordinate do milijardu): umesto niza `seen` koristi `HashSet` posećenih koordinata.

**Zamka:** rekurzivno popunjavanje prepuni stack na velikoj oblasti (zmija preko cele mreže), i greška obara ceo program; zato ovde stek nije rekurzija. Polje se označava kad ide na stek, ne kad se skine, inače isto polje uđe mnogo puta. Pokretanje pretrage iz svakog polja ivice posebno, bez zajedničkog `seen`, obilazi istu oblast iznova.
