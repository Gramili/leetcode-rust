---
title: Šta je na mapi u ovom delu, i šta je najbliže
when: Predmeti imaju mesto u ravni (prodavnice, vozila, igrači, oblici na crtežu), a stalno se pita koji su u vidljivom pravougaoniku ili u krugu, šta je kliknuto ili koji je najbliži.
signals: mapa, najbliža prodavnica, najbliži vozač, najbliži slobodan, šta je u vidljivom delu, predmeti u krugu, u krugu od pet kilometara, koordinate, geografska širina i dužina, GPS, klik na oblik, sudar predmeta, igra, crtež, plan, kvadrat, pravougaonici u ravni, R-tree, quadtree, k-d tree, nearest neighbor, closest point, k nearest, within radius, bounding box, viewport query, spatial index, hit test, collision detection, geo query, lat lon
code: map_index
pages: data_structures/r_tree, data_structures/quadtree, data_structures/kd_tree
bench: mapa-miruje, mapa-krece-se, mapa-krece-se-ravnomerno, mapa-najblizi
---
**Prvo proveri**
- Jesu li podaci u bazi? PostGIS (GiST indeks, `ST_DWithin`, `<->` za najbliže), SQLite R*Tree, ili Redis `GEOSEARCH`. Ne povlači sve tačke u program.
- Koliko ih je? Do nekoliko stotina prolaz kroz sve je dovoljan i najprostiji.
- Treba li udaljenost **putem**, a ne vazdušnom linijom? To je drugi problem (mreža puteva), a ovo tada samo suzi izbor.

**Uzmi**
- predmeti miruju ili se retko menjaju: `Boxes::new(&okviri)` jednom, pa `touching(&prozor)`, `nearest(tačka)` ili `nearest_k(tačka, k)`. Tačka je okvir sa dva ista ugla. Odgovori su mesta u ulaznom nizu. Posle izmene se napravi iznova.
- tačke se **stalno pomeraju**: `MovingPoints::new(površina mape)`, `put` za nov položaj, `within`, `nearest` i `nearest_k`. Predmete označi malim uzastopnim brojevima, jer su mesta u nizu; svoje oznake prevedi (kartica `slobodan-broj`). Polja se dele tamo gde je gužva, pa ne moraš da pogađaš njihovu veličinu.
- krug zadatog poluprečnika: `within` (ili `touching`) nad kvadratom oko kruga, pa za svaki rezultat proveri udaljenost.

**Drugačije ako**
- nema gotovog koda za tvoj jezik, a pogled je uvek otprilike iste veličine: mreža polja u heš mapi, polje → spisak predmeta. Kraća je, a koliko zaostaje vidi u drugoj i trećoj tabeli. Najbliže se iz nje teže čita.
- traži se najbliži **slobodan**: zauzete izbaci iz `MovingPoints` kad ih zauzmeš, umesto da ih preskačeš pri pretrazi.
- traži se najsličnije po **mnogo** osobina (slike, tekst kao vektor od stotina brojeva): ovo ne pomaže, jer u toliko dimenzija nijedna podela ne odseca dovoljno. Tu idu približni indeksi (HNSW; `pgvector`, FAISS).
- oblik nije pravougaonik: `touching` nad njegovim okvirom daje kandidate, pa se tačna provera radi samo za njih.
- položaji su polja iste mreže, a pita se šta je povezano ili koliko je koraka do cilja: kartice `povezane-oblasti` i `najmanje-koraka`.
- opsezi su po **jednoj** osi (vreme): kartice `spajanje-opsega` i `opseg-u-uredjenom`.

U poslednjoj tabeli memorija je samo za pitanja; sama struktura je ista kao u tabelama iznad nje.

**Zamka:** stepeni geografske širine i dužine nisu ista jedinica. Stepen dužine je sve kraći prema polovima, pa „najbliži“ računat pravo nad stepenima bira pogrešno. Za područje veličine grada ili manje države pretvori u metre: x = dužina · cos(srednja širina) · 111.320, y = širina · 110.574. Za ceo svet to ne važi, a ne važi ni preko 180. meridijana; tu uzmi bazu ili biblioteku koja zna za kuglu. Druga zamka je red koordinata: GeoJSON piše dužinu pa širinu, a mnogi API-ji obrnuto.
