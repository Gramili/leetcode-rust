---
title: Skup osobina iz poznatog spiska, kao bitovi jednog broja
when: Zapisi imaju oznake, dozvole, dane u nedelji ili veštine iz kratkog poznatog spiska, a stalno se pita da li se dva skupa preklapaju, ko ima sve traženo i šta mu nedostaje.
signals: dozvole korisnika, prava pristupa, uloge, oznake, veštine, dani u nedelji, ima sve tražene, ima bar jednu, šta nedostaje, zajedničke osobine, preklapanje skupova, filtriranje po više oznaka, zastavice, bitmask, bit flags, flags, permissions, roles, feature flags, tags filter, has all tags, has any, set intersection, subset check, disjoint, required skills
code: label_set
problems: 0318
---
**Prvo proveri**
- Je li spisak osobina poznat unapred i najviše 64 duga? Ako korisnici sami dodaju oznake, ovo nije taj slučaj.
- Jesu li podaci u bazi? Filtriraj tamo: tabela veza sa indeksom, a u PostgreSQL-u niz sa GIN indeksom (`@>` za „ima sve“, `&&` za „ima bar jednu“).
- Je li zapisa malo? `HashSet` i `is_subset` su čitljiviji, i razlika se ne primeti.
- Ima li jezik gotovo? U Rustu paket `bitflags` pravi isto sa imenovanim konstantama (nije meren ovde).

**Uzmi**
- `Labels` jednom, od spiska osobina, pa `set` za svaki zapis: osam bajtova po zapisu.
- `has_all` za „ima sve traženo“, `overlaps` za „ima bar jednu“, `missing` i `names` za poruku šta nedostaje.

Skup napravi jednom, pri učitavanju. Ako se pravi iznova pri svakom pitanju, sporije je i od običnog `HashSet`-a.

**Drugačije ako**
- osobina ima do 128: isto sa `u128`. Za više, niz takvih brojeva; vidi stranicu Bitset u `data_structures`.
- osobina ima mnogo, a svaka je retka: obrnut spisak, osobina → zapisi koji je imaju, pa presek (kartica `uparivanje-po-kljucu`).
- traži se najbolji **par** koji se ne preklapa (dva tima bez zajedničkog člana): uredi po veličini i prekini čim ostatak ne može da bude bolji (zadatak 318).
- treba izbor skupova koji zajedno pokriju sve: to je drugi problem, i bitovi su tu samo zapis stanja.

**Zamka:** broj sačuvan u bazi ili datoteci važi samo dok je redosled spiska isti; nova osobina ide na kraj, a obrisana ostavlja prazno mesto. `1 << k` bez tipa je `i32`, pa za k od 31 naviše ne važi; piši `1u64 << k`. „Ima sve“ je `a & b == b`, a ne `a & b != 0`: druga provera propusti onog ko ima samo jednu od traženih dozvola. Prazan zahtev ispunjava svako, pa kod dozvola proveri da zahtev nije prazan greškom.
