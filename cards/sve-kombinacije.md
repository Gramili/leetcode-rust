---
title: Nabrajanje svih kombinacija
when: Treba proći kroz sve izbore: po k stavki iz spiska, ili po jednu vrednost iz svake osobine.
signals: sve mogućnosti, varijante proizvoda, boja veličina, svaki sa svakim, izbor k od n, podskupovi, parametri za test, combinations, variants, cartesian product, all possibilities, subsets, permutations, test matrix, grid search, SKU
code: combinations
problems: 0077, 0078, 0017, 0090, 0046, 0047, 0031, 0216, 0267, 0425
---
**Prvo proveri**
- Koliko ih ima? Proizvod dužina spiskova, odnosno „n nad k“. Izračunaj to *pre* pravljenja (`checked_mul`) i odbij preveliko.
- Trebaju li zaista sve, ili samo najbolja? Za najbolju obično postoji bolji put od nabrajanja.

**Uzmi:** `each_product` (po jedna iz svakog spiska) ili `each_combination` (po k iz jednog). Van Rusta, ili uz paket `itertools` (nije meren ovde), to već postoji gotovo. Prave jednu po jednu, pa je memorija O(k) ma koliko ih bilo.

**Drugačije ako**
- svi izbori moraju da ostanu u memoriji: sakupi ih, ali računaj na svaki poseban niz.
- mnogo izbora otpada zbog uslova: vraćanje unazad, koje odbaci celu granu (zadatak 39).
- treba svaki *redosled*: zadatak 46, a kad ima jednakih stavki 47. Redosleda je n!, pa je to izvodljivo do desetak stavki. Korak na sledeći redosled, bez pamćenja ostalih, je zadatak 31.
- spisak ima jednake stavke, a isti izbor sme samo jednom: zadatak 90.
- izbor mora da ima zadat broj stavki i zadat zbir: vraćanje unazad koje pre svake stavke pita da li je ostatak između najmanjeg i najvećeg mogućeg zbira preostalih, zadatak 216. Prolazak kroz sve maske je u merenju sporiji. Stavke prvo uredi; kad nisu uzastopni brojevi, granice odsecaju manje, ali i dalje ništa ne propuštaju.
- jedan deo izbora određuje drugi (raspored simetričan oko sredine, povratni put isti kao odlazni, parovi koji idu zajedno): nabrajaj samo slobodan deo, a ostatak izračunaj. Pravljenje svih izbora pa filtriranje raste mnogo brže od odgovora. Kad u slobodnom delu ima jednakih stavki, uredi ga i idi korakom na sledeći redosled, pa duplikati ne nastaju (zadatak 267).
- sledeća stavka mora da se složi sa već izabranim (konfigurator: procesor određuje ploču, ploča memoriju): ne prolazi ceo spisak za svaki korak. Podeli ga unapred po onome što mora da se poklopi, i posle svakog izbora proveri da li je za **svako** preostalo mesto ostala bar jedna mogućnost, a ne samo za sledeće (zadatak 425, `trie_cells`). Za desetak stavki je i prolaz kroz ceo spisak dovoljan.
- treba svaki podskup: brojač kao maska bitova, `for mask in 0..1 << n`, do dvadesetak stavki.

**Zamka:** broj eksplodira: 5 osobina po 10 vrednosti je 100.000 varijanti. Ako je jedan spisak prazan, nema nijedne varijante.
