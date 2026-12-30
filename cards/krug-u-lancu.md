---
title: Krug u lancu sledbenika
when: Svaki zapis vodi na najviše jedan sledeći (preusmeravanje, alijas, roditelj jednog zapisa, sledeće stanje), a treba otkriti da li se lanac vrti u krug, gde krug počinje i koliko je dug.
signals: beskonačno preusmeravanje, krug preusmeravanja, redirect loop, alijas pokazuje na sebe, prosleđivanje pošte u krug, roditelj zapisa se vrti, ciklus, petlja u lancu, da li se ponavlja, period, sledeće stanje, stanje posle mnogo koraka, simulacija koja se ponavlja, koliko puta staje u budžet, serije iz zalihe, preskakanje celih krugova, fast forward, zaglavljeno u petlji, cycle detection, loop detection, redirect chain, alias chain, Floyd, tortoise and hare, Brent, functional graph, linked list cycle
code: cycle_in_chain
problems: 0141, 0142, 0202, 0418, 0457, 0466
---
**Prvo proveri**
- Da li se proverava **cela tabela** odjednom (svi redovi sa `parent_id`)? Tada je to kartica `stablo`: `arrange` otkriva sve krugove u jednom prolazu, a ne lanac po lanac.
- Da li svaki zapis zaista ima najviše jedan sledeći? Ako ih može biti više (zavisnosti, linkovi), to je graf, i krug se traži pretragom u dubinu.

**Uzmi**
- treba poruka korisniku sa celim krugom („a → b → c → a“): `cycle_members`, skup viđenih. O(n) memorije, ali je lanac obično kratak.
- lanac je dug ili memorija mora da bude stalna (generator, stanje koje se računa, ne čuva): `cycle_floyd`, spori i brzi pokazivač. Daje početak kruga i njegovu dužinu.
- dovoljno je odustati posle razumnog broja koraka (preusmeravanja u pregledaču, alijasi u konfiguraciji): `follow_limited`. Najjeftinije je, ali ne razlikuje krug od predugačkog lanca.

**Drugačije ako**
- mogućih stanja je malo, ili se unapred zna u kom krugu lanac završava: ne treba ni skup ni pokazivač. Prati lanac do poznatog člana kruga, a za mnogo pitanja jednom izračunaj tabelu odgovora za sva stanja. Vidi zadatak 202 (zbir kvadrata cifara: posle prvog koraka najviše 810 stanja, a svi krugovi su 1 i krug sa brojem 4). Važi samo dok se pravilo koraka ne promeni; za nepoznat lanac ostaje opšti postupak.
- svaki poziv `next` je skup (upit u bazu, mrežni zahtev): `cycle_brent` ga zove ređe od Flojda, a skup viđenih samo jednom po zapisu. Kad je `next` čitanje iz niza, Brent ovde nije brži.
- ne traži se krug, nego **stanje ili ukupan zbir posle ogromnog broja koraka**, a stanja je malo: za svako pamti korak kad je prvi put viđeno, i zbir do svakog koraka. Kad se stanje ponovi, celi krugovi se preskoče jednim deljenjem, a ostatak se pročita iz zapamćenih zbirova. Vidi zadatak 418. Krug ne mora da počne od prvog koraka, pa se računa od prvog viđenja, a ne od nule.
- nije zadat broj koraka, nego **budžet** koji se troši, a svaki korak košta drugačije (koliko celih serija proizvoda izlazi iz zalihe, koliko obilazaka staje u radno vreme): uz svako stanje pamti koliko je dotad potrošeno. Kad se stanje ponovi, ostatak budžeta podeli **cenom kruga**, a ne brojem koraka, pa u nizu potrošenog sa početka kruga binarnom pretragom nađi koliko još koraka staje u ono što preostane. Cena kruga mora da bude veća od nule. Vidi zadatak 466.
- isto pitanje se postavlja **mnogo puta, iz raznih početaka i za razne brojeve koraka**: umesto kruga napravi tabele skokova za 1, 2, 4, 8... koraka, pa svaki broj sastavi od njih. Za jedno pitanje je to više posla od traženja kruga. Vidi treće rešenje zadatka 466.
- lanci se proveravaju za mnogo početaka iz iste tabele: obeležavaj zapise kao „provereno, nema kruga“, pa svaki sledeći lanac staje na prvom već proverenom. Oznaka neka bude **broj obilaska**, a ne samo „viđen“: sopstvena znači krug, a tuđa da odatle kruga nema. Tako je cela tabela proverena u jednom prolazu, zadatak 457. Ako lanac sme da stane i na uslovu (drugi smer, druga vrsta zapisa), zapis na kom je stao se ne obeležava: za njega se to još ne zna.
- zapis se menja dok se lanac prati (konkurentne izmene): provera ne važi bez zaključavanja ili verzije zapisa.

**Zamka:** poređenje po sadržaju umesto po identitetu: dva različita zapisa sa istim tekstom izgledaju kao krug. Kod `Rc` veza krug se nikad ne oslobodi sam, pa ga raskini posle provere. Flojd na kraju lanca (`None`) mora da stane i kod brzog pokazivača, koji ide dva koraka.
