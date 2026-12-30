---
title: Koliko se dva redosleda ne slažu, i koliko kasnijih je bolje
when: Iste stavke su poređane na dva načina (stara i nova pretraga, dva ocenjivača, start i cilj) i treba jedan broj koji kaže koliko se razlikuju, ili za svaki zapis koliko je kasnijih, odnosno ranijih, bilo manje ili bolje.
signals: koliko se razlikuju dva redosleda, poređenje rang lista, poređenje dva rangiranja, koliko parova je obrnuto, koliko ih je preteklo, koliko kasnijih je manje, koliko ranijih je bolje, koliko je spisak neuređen, slaganje ocenjivača, promena posle novog algoritma pretrage, ranking comparison, compare two rankings, kendall tau, rank correlation, inversions, inversion count, count smaller after self, out of order pairs, overtakes, how sorted
code: rank_disagreement
problems: 0315, 0327, 0493
---
**Prvo proveri**
- Šta se stvarno traži? Ako treba **promeniti** jedan redosled u drugi uz što manje premeštanja, to je kartica `najmanje-premestanja`: jedna stavka prebačena sa kraja na početak je jedno premeštanje, a mnogo obrnutih parova.
- Je li važan samo vrh spiska? Za prvih deset rezultata pretrage poredi koliko ih je zajedničkih u prvih deset. Ovde svi parovi vrede isto.
- Ima li jezik gotovo? U Pythonu je to `scipy.stats.kendalltau` (nije meren ovde).
- Je li stavki do nekoliko desetina? Dve petlje su prostije i ne sporije.

**Uzmi**
- jedan broj za dva spiska: `disagreement`, od 0 (isto) do 1 (sasvim obrnuto). Stavke koje nisu u oba spiska se preskaču, pa njihov broj prijavi posebno.
- koliko je parova obrnuto u jednom nizu: `inversions`.
- za svaki zapis posebno: `smaller_after`. Radi za sve što ima poredak.

**Drugačije ako**
- vrednosti su mali celi brojevi iz poznatog opsega, a niz je dugačak: Fenwick tree nad samim vrednostima je brži (zadatak 315).
- zapisi stižu jedan po jedan i odgovor treba odmah: Fenwick tree po vrednosti, ili po rednom broju ako su vrednosti unapred poznate (kartica `zbir-dela-niza`).
- broje se parovi raniji–kasniji čija je **razlika u zadatom opsegu** (kasniji manji bar za 10, koliko perioda ima ukupan promet između dve granice): isto spajanje, ali se pre svakog spajanja posebnim prolazom, sa dva pokazivača, prebroji koliko je levih u opsegu za svaki desni. Za zbir perioda se to radi nad prefiksnim zbirovima, u `i64`. Vidi zadatak 327.
- uslov ima **činilac**: koliko je parova u kojima je kasnija vrednost pala ispod polovine ranije, ili je ranija bar triput veća. Opet poseban prolaz pre spajanja, sa jednim pokazivačem (zadatak 493, `merge_sort`), jer red u spajanju poredi x sa y, a uslov x sa 2y. Kad ima i negativnih vrednosti, par može da postoji i kad ranija nije veća. Ako treba samo da li takav par **postoji**, dovoljan je najveći raniji i jedan prolaz.
- traži se samo prvi sledeći manji, a ne koliko ih je: monotoni stek, zadatak 84.

**Zamka:** ukupan broj parova raste kao kvadrat, pa već za sto hiljada stavki ne staje u 32 bita. Jednaki ključevi nisu obrnuti par; ako ih ima mnogo, udeo ispadne manji nego što izgleda, a Kendalov tau-b to posebno ispravlja. Mera ne kaže **gde** je razlika: mnogo sitnih zamena na dnu i jedna velika na vrhu mogu da daju isti broj.
