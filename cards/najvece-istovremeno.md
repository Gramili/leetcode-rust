---
title: Koliko toga traje istovremeno, i kada je najviše
when: Zapisi imaju početak i kraj (sastanci, veze, najam, sesije, poslovi) i treba znati koliko ih se najviše preklapa, kada, koliko zato treba sala, vozila ili radnika, i ko dobija koji.
signals: koliko istovremeno, najviše istovremenih, najveće zauzeće, najveća gužva, kada je gužva, koliko sala treba, koliko vozila treba, koliko radnika treba, broj istovremenih sastanaka, istovremene veze, istovremeni korisnici, aktivne sesije, dodela sala, raspodela vozila, najam, potreban kapacitet, vršno opterećenje, potrošnja memorije kroz vreme, koja cena važi u kom trenutku, najveći popust koji važi, meeting rooms, minimum rooms, max concurrent, peak concurrency, concurrent sessions, concurrent users, peak usage, capacity planning, resource allocation, room assignment, overlapping bookings count, sweep line, skyline, usage over time, effective price, dodaj isti iznos celom periodu, zauzeće po danima, vrednost za svaki dan, add amount to a date range, range update, difference array, per-day totals
code: overlap_peak
problems: 0218, 0252, 0253, 0370
---
**Prvo proveri**
- Pripada li kraj zapisu? Ovde **ne**: ko odlazi u 10 i ko dolazi u 10 nisu tu istovremeno, i dovoljna je jedna sala. Datumi su često obrnuto („od 1. do 5. uključivo“): tada za kraj prosledi sledeći dan. Ako između dva treba čišćenje ili priprema, produži kraj za toliko.
- Ima li zapisa bez kraja (veza još traje)? Prosledi trenutak izveštaja ili najveću vrednost tipa.
- Treba li samo provera za **jedan** novi termin, staje li u raspored? Ovo ne treba: u bazi je to upit `start < :kraj AND end > :početak`, a PostgreSQL preklapanje ume i da zabrani (`EXCLUDE`).

**Uzmi**
- koliko najviše, i kada: `busiest`. Vrati broj, od kada i do kada. Taj broj je ujedno najmanji potreban broj sala, vozila ili radnika. O(n log n), a zapisi ne moraju da budu uređeni.
- ko dobija koju salu ili vozilo: `assign`. Brojevi sala redom kao u ulazu, i potroši ih tačno onoliko koliko kaže `busiest`.

**Drugačije ako**
- pita se samo **da li se ikoja dva preklapaju** (može li sve jedna osoba ili jedna sala): uredi po početku i uporedi susede, `windows(2)`, rešenje `sort_neighbors` iz zadatka 252. Treba i koja dva: isti prolaz ih daje. Isto pitanje za jedan po jedan novi termin je `BTreeSet` po početku, rešenje `ordered_set`: dovoljno je pogledati jednog suseda.
- osa je kratka i u celim brojevima (minuti dana, dani godine), a zapisa ima stotine i više: niz promena, +1 na početku i −1 na kraju, pa zbir redom, rešenje `difference_array` iz zadatka 253. Tada nema uređivanja. Za sekunde ili milisekunde ne.
- na takvoj kratkoj osi treba **vrednost na svakom mestu**, a zapis dodaje svoj iznos celom opsegu (rezervisani komadi po danima, dodatak na cenu od–do): isti niz promena, ali sa iznosom umesto jedinice, i sa zbirom upisanim na svako mesto, rešenje `difference_array` iz zadatka 370. Tamo kraj **pripada** opsegu, pa se oduzima na sledećem mestu. Kad je zapisa svega nekoliko, a osa dugačka, brže je `sorted_events` odande: uredi promene i popuni deo između dve. Ako se vrednosti čitaju i između dodavanja, treba Fenwick tree nad razlikama, rešenje `fenwick`.
- zapis ne vredi jedan, nego nekoliko (MB, kW, broj gostiju), ili treba ceo grafikon kroz vreme: `sum_over_time`. Vrati promene, a najveća gužva je najveći zbir među njima. Za običan broj prosledi 1.
- ne sabira se, nego važi **najveća** vrednost (najveći popust, najviši prioritet otvorenog kvara): `highest_over_time`, obris iz zadatka 218. Za najmanju cenu vrednost je `std::cmp::Reverse(cena)`.
- broj sala je zadat i pita se ko neće stati: prođi po početku sa `assign`, pa su višak oni čiji je broj sale prevelik. To nije i najmanji mogući broj odbijenih; za najviše primljenih u jednu salu bira se uvek onaj koji se prvi završava.
- brojevi stižu uživo: ne čuvaj zapise, nego brojač koji raste na početku i pada na kraju, i pamti najveći.
- treba ukupno zauzeto vreme ili slobodni termini: kartica `spajanje-opsega`.
- treba najveća vrednost u prozoru od poslednjih k merenja: kartica `maksimum-u-prozoru`.

**Zamka:** kad se kraj i početak poklope, kraj mora da se obradi pre početka, ili sve iz istog trenutka zajedno. Obrnutim redom svaki niz spojenih termina pokaže jednu salu više, a greška se ne vidi dok nema dodira. Gledanje samo na pun sat propusti gužvu koja nastane i prođe između. Zapis čiji kraj nije posle početka se ovde tiho preskače; ako je to greška u podacima, proveri pre poziva. Vremena svedi na istu zonu: lokalno vreme se jednom godišnje vrati unazad, pa kraj ume da ispadne pre početka.
