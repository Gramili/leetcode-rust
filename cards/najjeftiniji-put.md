---
title: Najjeftiniji put kroz mrežu ili kroz niz koraka
when: Ide se kroz mrežu polja ili kroz korake redom (dani, faze), svaki izbor ima cenu, a traži se najmanji zbir. Ne za mrežu puteva, obilazak svih mesta ni dodelu jedan na jedan.
signals: najjeftiniji put, najkraći put, najmanji zbir, mreža, mapa polja, prepreke, zabranjeno polje, plan po danima, izbor varijante, cena prelaza, trošak promene, faze, lavirint, šav kroz sliku, cheapest path, shortest path, minimum cost, grid, obstacles, stages, switching cost, seam carving, pathfinding, dynamic programming, Dijkstra, uvek isti put među jednakima, ponovljiv rezultat, deterministic tie-breaking, lexicographically smallest path, najniži prelaz, najgora deonica, usko grlo, nivo vode, bottleneck path, minimax path, depression filling
code: cheapest_path
problems: 0063, 0064, 0120, 0256, 0265, 0407, 0499
bench: najjeftiniji-put, najjeftiniji-put-koraci
---
**Prvo proveri**
- Sme li da se ide samo napred (naredni dan, naredna faza, desno i dole), ili u svim smerovima? Od toga zavisi metoda.
- Treba li sam put, ili samo cena? Za samu cenu je dovoljan jedan red zbirova.
- Mogu li cene da budu negativne (popust, zarada)? Uz kretanje samo napred smeju, a u svim smerovima ne.
- Da li je ovo uopšte taj problem? Nije ako treba obići **sva** mesta, ako se svaka mogućnost sme uzeti samo jednom (dodela radnika), ili ako je to mreža ulica ili red vožnje. Kartica to ne pokriva; za mape postoje gotovi servisi.

**Uzmi**
- izbor po koracima (dan, faza, kolona) sa cenom prelaza: `through_stages`. Zabranjen prelaz se samo ne navede. Pet linija i pranje od 20 pri promeni: `through_stages(&cost, |_, now| (0..5).map(move |before| (before, if before == now { 0 } else { 20 })))`. Zatečeno stanje je dodatni prvi korak sa jednom mogućnošću.
- mreža, samo desno i dole: `forward`. Vreme je jedan prolaz kroz polja, a put se pamti sa po jednim bajtom.
- mreža, sva četiri smera: `any_direction` (Dajkstra). Radi samo sa cenama od nule naviše. Cena je po polju, pa dijagonale i cena koja zavisi od smera traže doradu koda.

**Drugačije ako**
- svaki korak košta isto: pretraga u širinu, običan red umesto hipa.
- treba samo cena, bez puta: jedan red zbirova (zadatak 64, `one_row`).
- pišeš sam, a početak je jedan i krajeva mnogo: prostije je računati od krajeva ka početku, jer nema ivičnih slučajeva ni traženja najmanjeg na kraju (zadatak 120). Rezultat je isti.
- u svakom koraku je ista šaka mogućnosti (tri boje, dve smene), ista ne sme dvaput zaredom, a treba samo cena: po jedan zbir za svaku mogućnost, bez tabele i bez zauzimanja memorije (zadatak 256, `three_sums`). Nove zbirove izračunaj sve iz starih, pa tek onda upiši.
- isto to, ali je mogućnosti mnogo (dvadeset smena, sto ruta): pamti samo najmanji prethodni zbir, čiji je, i drugi najmanji (zadatak 265, `two_smallest`). Posao po koraku tada raste sa brojem mogućnosti, a ne sa njegovim kvadratom. Važi samo kad su svi prelazi besplatni osim zabranjenog ponavljanja; čim cena zavisi od para, vrati se na `through_stages`.
- traži se broj puteva, a ne najjeftiniji: isti prolaz, sabiranje umesto minimuma (zadatak 63).
- put vredi koliko njegova **najgora** deonica, a ne koliko zbir (najniži prevoj, dokle se diže voda, najveći rizik na putu): isti Dajkstra kao `any_direction`, samo `max(dosad, polje)` umesto sabiranja. Kreni od svih izlaza odjednom, pa dobijaš odgovor za svako polje (zadatak 407, `heap_and_stack`). Kad su vrednosti mali celi brojevi, a mreža velika, kante po vrednosti umesto gomile (zadatak 407, `buckets`). Traži li se najšire usko grlo, zameni i najmanje i najveće.
- jednako jeftinih puteva ima više, a rezultat mora uvek da bude **isti** i određen pravilom (prvi po abecedi naziva koraka, za test, keš ili uporedive izveštaje, zadatak 499): `any_direction` to ne obećava. Računaj od cilja ka početku, uz svako mesto pamti par (cena do cilja, oznaka prvog koraka) i kod iste cene zadrži manju oznaku; put se posle čita od početka, rešenje `letters_from_hole`. Zapis celog puta u ključu gomile daje isto i kraće se piše, ali se kopira uz svako mesto, pa ga ostavi za kratke puteve. Kad su cene mali celi brojevi, podeli vezu na korake po jedan i pusti običan red, sa susedima uvek po abecedi: prvi dolazak je i najkraći i prvi po abecedi, rešenje `one_cell_at_a_time`. Sve ovo traži da svaki korak košta više od nule.
- cilj je jedan i daleko, a mreža velika: A*, Dajkstra sa procenom preostalog puta. Nije mereno ovde.

**Zamka:** jeftin prvi korak ume da vodi u skup nastavak, pa izbor najmanjeg u svakom koraku nije tačan. Nedostupno polje označi sa `None`, a ne nulom (tada je „najjeftinije“) ni najvećim brojem (tada se sabiranje prelije). Tabela napred ne važi čim sme da se ide i nazad, a Dajkstra ne važi sa negativnim cenama. Ako put treba ispisati, zapamti odakle se došlo dok računaš; iz samih zbirova u jednom redu se ne može vratiti.
