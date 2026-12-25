---
title: Povezane oblasti u mreži
when: Mreža polja (mapa, slika, tabela, plan): treba naći povezane oblasti, njihov broj i veličinu, ili šta je povezano sa ivicom, izlazom ili zadatim poljima.
signals: povezane oblasti, ostrva, jezera, mrlje na slici, popunjavanje bojom, kanta za boju, spojene ćelije, šta je zatvoreno, okruženo, dostupno od ulaza, izlaz iz lavirinta, broj oblasti, najveća oblast, piksel, mapa, mreža, flood fill, connected components, islands, regions, blobs, surrounded, reachable cells, paint bucket, grid, union find, suvišna veza, petlja u mreži, da li je mreža stablo, sve povezano bez kruga, na koliko delova se mreža raspala, broj odvojenih grupa, ko je sa kim u grupi, grupe povezanih naloga, spajanje duplikata u grupe, clusters of linked records, number of connected components, group linked accounts, network loop, redundant link, is it a tree, spanning tree, okvir oko mrlje, najmanji pravougaonik oko oblasti, bounding box, broj ostrva posle svakog dodavanja, incremental connectivity
code: connected_areas
problems: 0130, 0200, 0261, 0302, 0305, 0323
---
**Prvo proveri**
- Da li se susedi računaju u četiri ili u osam smerova (dijagonala)? Kod je za četiri; za osam dodaj četiri dijagonalna suseda.
- Je li mreža zaista mreža, ili su veze proizvoljne (ko je kome prijatelj, koji servis zove koji)? Za proizvoljne veze ista ideja radi nad listom suseda, ili sa `DisjointSets`.
- Za slike: biblioteka za obradu slike (npr. `imageproc`, nije merena ovde) već ima označavanje oblasti.

**Uzmi**
- šta je povezano sa ivicom, izlazom ili zadatim poljima: `reachable_from` (`touching_edge` za ivicu). Sva početna polja idu na stek odjednom, pa je to jedan prolaz O(broj polja), bez obzira na broj početaka. Ono što nije dosegnuto je zatvoreno (zadatak 130).
- sve oblasti, njihov broj i veličina: `label_areas`, svakom polju broj njegove oblasti.

**Drugačije ako**
- veze stižu jedna po jedna (nov put, spojena ćelija), a između njih se pita „jesu li ova dva povezana“: `DisjointSets`. Isto važi kad se polja dodaju, a posle svakog treba broj oblasti: plus jedan za novo polje, minus jedan za svako spajanje koje je zaista spojilo (zadatak 305). Pre toga proveri da polje nije već dodato, inače se broji dvaput. Za jedno pitanje nad gotovom mrežom je sporiji od steka i troši više memorije, osim kad su skoro sve oblasti od po jednog polja (zadatak 200).
- mreža stiže red po red ili je veća od memorije (ogromna slika, fajl), a treba broj oblasti ili zbir po oblasti: pamti samo grupe prethodnog reda i spajaj ih sa nizovima novog (zadatak 200, rešenje „Red po red“). Memorija prati širinu, a ne visinu mreže. Ne kaže koja polja čine koju oblast, i sporije je od steka kad mreža već stoji u memoriji.
- treba samo **okvir** oko oblasti (najmanji pravougaonik), a ne njena polja (zadatak 302): kad je oblast sigurno jedna i povezana, a jedno njeno polje poznato, redovi i kolone sa njom nemaju rupu, pa se svaka stranica nađe binarno, bez čitanja cele mreže. Ako povezanost nije sigurna, taj način tiho vrati pogrešan okvir; tada pročitaj sve i pamti najmanji i najveći red i kolonu.
- veze su proizvoljne i neusmerene (kablovi između uređaja, putevi, cevi), a treba proveriti da je **sve povezano, a nigde nema petlje** (zadatak 261): prvo broj veza, mora da ih bude tačno n − 1. Zatim `DisjointSets`: `union` koji vrati `false` je baš ta suvišna veza, i možeš je prijaviti. Ako je potreban samo odgovor da ili ne, isto brzo je i skidanje čvorova sa jednom vezom, bez traženja predstavnika. Sam broj veza ne dokazuje ništa: petlja na jednom mestu i odvojen uređaj na drugom daju isti broj. Ista veza upisana dvaput je takođe petlja, pa prvo izbaci duplikate ako to nije namera. Kad veze imaju smer, uzmi karticu `redosled-zavisnosti`.
- umesto mreže polja imaš **spisak proizvoljnih veza** (uređaji i kablovi, nalozi sa istim telefonom, parovi zapisa proglašeni duplikatima), a treba broj odvojenih grupa ili ko je u kojoj (zadatak 323): `DisjointSets`, i brojač koji kreće od broja stavki, a smanji se samo kad `union` vrati `true`. Brže je od obilaska, jer ne pravi spisak suseda. Ako spisak suseda već imaš, obilazak je jednako dobar i odmah daje članove. Broj stavki minus broj veza nije odgovor čim negde postoji krug, a stavka bez ijedne veze je takođe grupa. Lančanje ume da iznenadi: ako je a duplikat od b, a b od c, u istoj grupi su i a i c, koji možda uopšte ne liče.
- treba i najmanji broj koraka do polja, a ne samo da li se stiže: red umesto steka (vidi karticu `najmanje-koraka`). Za samo dosezanje je red neznatno sporiji.
- mreža je ogromna i retka (koordinate do milijardu): umesto niza `seen` koristi `HashSet` posećenih koordinata.

**Zamka:** rekurzivno popunjavanje prepuni stack na velikoj oblasti (zmija preko cele mreže), i greška obara ceo program; zato ovde stek nije rekurzija. Polje se označava kad ide na stek, ne kad se skine, inače isto polje uđe mnogo puta. Pokretanje pretrage iz svakog polja ivice posebno, bez zajedničkog `seen`, obilazi istu oblast iznova.
