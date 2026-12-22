---
title: Naizmenično opsluživanje više korisnika ili izvora
when: Poslovi stižu od više korisnika, sajtova ili izvora u zajednički red, a onaj ko ih ima hiljade ne sme da zadrži ostale; ili se više spiskova meša tako da se uzima po jedan iz svakog.
signals: pravedan red, naizmenično, po jedan od svakog, jedan korisnik zauzme red, veliki klijent blokira male, red po korisniku, red po klijentu, red po domenu, ravnomerno mešanje, preplesti spiskove, gladovanje, kružno raspoređivanje, round robin, fair queue, fair scheduling, noisy neighbor, per tenant queue, per user queue, starvation, interleave lists, alternate between sources, crawler per host
code: fair_queue
problems: 0281
---
**Prvo proveri**
- Red je u posredniku poruka ili u bazi? Tamo se to rešava podelom po ključu i podešavanjem, a ne u programu. U bazi: `ROW_NUMBER()` po korisniku, pa `ORDER BY` prvo po tom broju.
- Da li je zaista potrebna pravednost, ili samo ograničenje po korisniku? Ako je dovoljno „najviše toliko odjednom“, brojač po ključu je prostiji.
- Treba li spojiti spiskove **po vremenu ili ključu**, a ne naizmenično? To je kartica `spajanje-uredjenih`.

**Uzmi**
- poslovi stižu stalno: `FairQueue`, red po ključu i krug ključeva koji nešto čekaju. Dodavanje i uzimanje ne zavise od broja ključeva.
- svi spiskovi su poznati unapred: `interleave`, po jedan iz svakog, uz izbacivanje potrošenih na kraju kruga (zadatak 281).

**Drugačije ako**
- poslovi nisu jednako veliki: po jedan od svakog tada nije pravedno. Svakom ključu daj količinu po krugu (bajtova, milisekundi) i uzimaj dok je ne potroši.
- neko plaća više: isti ključ dobije više uzimanja po krugu.
- ključ sme da ima samo jedan posao u toku (jedan zahtev po sajtu): ne vraćaj ga u krug pri uzimanju, nego tek kad se posao završi.
- više niti uzima poslove: ceo red pod jednom bravom, koja se pušta pre samog posla.
- red raste brže nego što se prazni: raspodela ne pomaže. Ograniči dužinu po ključu i odbij višak.
- ključeva je nekoliko i poznati su: niz redova i brojač, bez mape.

**Zamka:** ključ sme da uđe u krug samo kad mu je red bio prazan. Ako se doda pri svakom poslu, dobija više mesta i pravednost nestaje, a ništa ne puca. Potrošen ključ mora da izađe i iz mape, inače memorija raste sa svakim ikad viđenim korisnikom.
