---
title: Redosled poslova sa zavisnostima
when: Neki poslovi smeju tek posle drugih (koraci izgradnje, migracije, tabele sa stranim ključevima, uvoz modula, pokretanje servisa), a treba redosled, grupe koje mogu uporedo, ili poruka koji se poslovi čekaju u krug.
signals: zavisnosti, redosled po zavisnostima, zavisi od, koji korak prvo, redosled izvršavanja, redosled migracija, redosled brisanja tabela, redosled punjenja tabela, strani ključevi, kružna zavisnost, krug u zavisnostima, kružni uvoz, šta može paralelno, šta može uporedo, faze izgradnje, pokretanje servisa, redosled računanja formula, predmeti sa preduslovima, topološko sortiranje, dependency order, depends on, dependency graph, build order, migration order, foreign key order, seed order, topological sort, toposort, circular dependency, circular import, dependency cycle, startup order, task graph, DAG, pipeline steps, parallel stages, spreadsheet recalculation, prerequisites, zaključi redosled iz primera, nepoznat redosled, spoji redosled kolona iz više fajlova, redosled statusa iz istorije, infer order from examples, merge column order, reconstruct ordering, custom sort order, kritični put, najduži lanac zavisnosti, koliko najmanje traje sve zajedno, critical path, longest dependency chain, minimum total time, da li je redosled jedini mogući, jednoznačan redosled, unique ordering, is the order unambiguous
code: dependency_order
problems: 0207, 0210, 0269, 0329, 0444
---
**Prvo proveri**
- Radi li to već alat? Alati za izgradnju i migracije, `docker compose` (`depends_on`) i paketni menadžeri sami računaju redosled. Piši svoj samo za sopstvene korake.
- Za tabele sa stranim ključevima: ako baza ume da odloži proveru do kraja transakcije (`DEFERRABLE` u PostgreSQL-u), redosled punjenja ne treba. Brisanje ide obrnutim redom od punjenja.
- Ima li projekat već paket za grafove? U Rustu `petgraph` ima `toposort`, u Pythonu je `graphlib` deo standardne biblioteke (nisu mereni ovde).
- Jesu li zavisnosti uopšte potrebne? Ako svaki posao čeka samo prethodni, dovoljan je spisak.

**Uzmi**
- redosled za izvršavanje jedan po jedan: `run_order_near_input`. Od slobodnih uvek uzima onog ko je ranije u ulazu, pa spisak koji već valja ostaje isti, a novi posao ne ispremešta ostale. Cena prema sledećem je mala.
- redosled nikome nije bitan, samo da valja: `run_order`, linearno.
- šta sme uporedo: `parallel_groups`. Svaki posao iz grupe čeka samo ranije grupe, i grupa je najmanje moguće.
- Sva tri kod greške kažu razlog: `Cycle` (samo članovi kruga, redom ko koga čeka, spremno za ispis), `Unknown` (čeka nekoga ko ne postoji, najčešće greška u kucanju) ili `Duplicate`.

**Drugačije ako**
- traje različito dugo, a radi se uporedo: grupe nisu najbrže, jer brz posao iz naredne grupe čeka najsporiji iz prethodne. Drži brojače i pokreni svaki posao čim njegov padne na nulu; to je petlja iz `run_order`, samo što kraj posla javlja radnik.
- treba samo **koliko** krugova ili koliko najmanje traje sve zajedno (kritični put, zadatak 329): broj grupa iz `parallel_groups` je dužina najdužeg lanca. Kad poslovi traju različito, idi redom iz `run_order` i za svaki upiši kraj = svoje trajanje + najkasniji kraj među onima koje čeka; najveći kraj je najkraće moguće ukupno vreme, uz dovoljno radnika. Rekurzija sa pamćenjem daje isto, ali na dugom lancu ume da prepuni stack.
- pita se samo ima li kruga u grafu koji je već u brojevima 0..n: obilazak sa tri boje iz zadatka 207. Stane čim naiđe na krug, pa je tada brži, ali je rekurzivan.
- svako čeka najviše jednog (preusmeravanja, `parent_id`): graf ne treba. Uzmi karticu `krug-u-lancu`, a za hijerarhiju `stablo`.
- zavisnosti niko nije zapisao, nego se redosled **čita iz primera koji su već uređeni** (redosled kolona iz više izvoza, redosled statusa iz istorije naloga, nepoznato pravilo sortiranja, zadatak 269): iz svakog primera uzmi samo susedne parove, jer ostali slede iz njih, pa `run_order`. Kod uređenih *tekstova* svaki susedni par daje najviše jedno pravilo, sa prvog mesta na kom se razlikuju; sve iza toga ne govori ništa. Stavke koje nisu ni u jednom pravilu takođe moraju u rezultat. Krug znači da primeri protivreče jedan drugom, a `Cycle` kaže koje stavke. Ako je redosleda moguće više, primeri nisu dovoljni da se pravilo pouzdano odredi: to je tačno kad je u nekom trenutku slobodno više od jedne stavke.
- pita se da li je redosled **jedini mogući** (redosled statusa ili kolona iz primera sme da postane pravilo samo ako drugog nema; migracije koje na svakom računaru moraju da idu istim redom, zadatak 444): uzmi redosled iz `run_order` i proveri da svaka dva suseda u njemu imaju **neposrednu** zavisnost. Dovoljno je upisati mesto svake stavke, pa jednom proći kroz zavisnosti i označiti one sa mesta p na p + 1; ista zavisnost ume da se ponovi, pa broji oznake, a ne pogotke. Svaki neoznačen par sme da zameni mesta, i to je tačno pitanje koje treba postaviti čoveku. Kad je redosled već zadat, graf ne treba, ali proveri i da nijedna zavisnost ne ide unazad.
- zavisnosti su meke (poželjno, a ne obavezno) ili krug sme da postoji: ovo ne pomaže. Prvo izbaci meke, ili članove kruga obradi zajedno kao jedan posao (jako povezane komponente, nisu merene ovde).
- poslova je desetak i piše se jednokratna skripta: i prolazak „uzmi sve koji mogu, pa ponovo“ je dobar, uz proveru da je prolaz nekoga doneo. Na dugom lancu je kvadratan.

**Zamka:** smer. „a zavisi od b“ znači da b ide prvi; pogrešan smer daje redosled koji izgleda uredno, a potpuno je naopak, i provera kruga ga ne otkrije. Ono što Kanov algoritam ne stigne da obradi **nije krug**: tu su i poslovi koji na krug samo čekaju. Ne izvršavaj deo redosleda pre nego što se zna da kruga nema, jer pola migracija je gore nego nijedna. Ispravnih redosleda obično ima više, pa test neka proverava svaku zavisnost, a ne jednakost sa jednim spiskom.
