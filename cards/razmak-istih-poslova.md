---
title: Isti ključ ponovo tek posle zadatog razmaka
when: Zahtevi, poruke ili poslovi za isti sajt, primaoca, nalog ili mašinu moraju da budu razmaknuti bar zadato vreme ili broj koraka, a dotle treba raditi ostale.
signals: pauza između zahteva istom sajtu, razmak između poruka istom primaocu, ne dva puta zaredom, isti izvođač ne zaredom, hlađenje, mirovanje, sačekaj pre ponavljanja, raspored sa razmakom, koliko najmanje traje ceo spisak, cooldown, crawl delay, politeness delay, minimum interval per key, per host delay, task scheduler, spacing, no two adjacent, shuffle without repeats
code: spaced_jobs
problems: 0358
---
**Prvo proveri**
- Koristiš red iz oblaka ili posrednika poruka? Mnogi imaju odloženu isporuku ili grupu po ključu. Tada pauza stoji tamo, i važi za sve procese.
- Da li ograničenje kaže „najviše N u minutu“, a ne „bar toliko između“? To je ograničenje brzine (brojač ili kofa žetona po ključu), a ne razmak.
- Treba li samo da jedan korisnik ne zadrži ostale, bez zadate pauze? To je kartica `naizmenicno-opsluzivanje`.

**Uzmi**
- poslovi stižu stalno: `CooldownQueue`. Na pitanje „šta sada“ vraća posao, trenutak do kog vredi spavati, ili da posla nema.
- ceo spisak je poznat, a važno je da što pre bude gotov: `spaced_order`, uvek ključ kome je ostalo najviše poslova. Mesto na kome ne može ništa vraća kao `None` (pauza, džingl), i takvih je najmanje moguće.
- treba samo trajanje, ili odgovor da li može bez praznog hoda: `least_slots`, iz broja poslova po ključu.

**Drugačije ako**
- svaki ključ ima svoj razmak: red onih koji miruju više nije uređen sam od sebe. Umesto njega ide gomila po vremenu.
- praznih koraka ne sme da bude (raspored pesama, reči, pitanja): prvo uporedi `least_slots` sa brojem poslova. Ako je veći, takav raspored ne postoji. Zadatak 358 ga pravi i bez gomile, po blokovima.
- razmak se računa od **završetka** posla: ključ ne šalji na mirovanje pri uzimanju, nego kad posao javi da je gotov.
- više procesa radi isto: vreme poslednjeg posla po ključu mora da bude na zajedničkom mestu, u bazi ili kešu.
- ključeva je nekoliko: niz sa vremenom od kog svaki sme, i prolaz kroz sve.

**Zamka:** ključ bez poslova koji još miruje ne sme odmah da se zaboravi. Ako se izbaci, sledeći njegov posao prođe pre isteka razmaka. Druga: razmak 3 ovde znači da između dva ista stoje bar dva druga. Ko misli na „tri između“, neka zada 4.
