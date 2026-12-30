---
title: Tačno pokrivanje: bez rupe i bez preklapanja
when: Pravila ili periodi važe za opsege po jednoj ili dve ose, a treba proveriti da je svaki slučaj pokriven tačno jednom, i pokazati gde nije.
signals: tabela pravila, cenovnik po količini i datumu, razredi, pragovi, stope po iznosu, smene bez praznine, periodi važenja, rupa u cenovniku, dva pravila za isti slučaj, da li je sve pokriveno, pločice, raspored blokova na površini, exact cover, tiling, no gaps no overlaps, rate table validation, price tiers, tax brackets, validity periods, coverage check, decision table, shift coverage
code: exact_cover
problems: 0391
---
**Prvo proveri**
- Jesu li periodi u bazi? PostgreSQL ograničenjem `EXCLUDE` ne dozvoljava preklapanje po opsegu (nije mereno ovde). Rupu ne sprečava, pa provera pokrivenosti ostaje.
- Mogu li pravila da se zapišu samo početkom? „Važi od“, a kraj je početak sledećeg: tada ni rupa ni preklapanje ne mogu da nastanu, i provera ne treba.
- Šta je celina? Kraj „bez ograničenja“ zameni najvećom vrednošću tipa, i to tek pošto su ostali krajevi prevedeni u poluotvorene; dodavanje jedinice na nju se preliva.

**Uzmi**
- jedna osa: `check_line`, uredi po početku i uporedi svaki početak sa krajem prethodnog.
- dve ose: `check_area`, uspravna linija preko uređenih otvorenih odsečaka.
- Obe funkcije vraćaju prvu grešku sa mestom: koja dva pravila se preklapaju, ili koji opseg niko ne pokriva. To korisnik mora da vidi da bi ispravio tabelu. U dve ose vraćena rupa je stvarno prazna, ali može da se nastavlja i desno od prikazanog dela. Za sve greške odjednom nema gotove funkcije: ispravi prvu, pa proveri ponovo.

**Drugačije ako**
- treba samo da ili ne, u dve ose: zbir površina i temena (zadatak 391, rešenje `corners`). Kraće je i brže, ali ne kaže gde je greška.
- pravila je do dvadesetak: može i svaki par na preklapanje, uz zbir površina.
- preklapanje je dozvoljeno, a traži se samo šta nije pokriveno: kartica `spajanje-opsega`.
- treba naći koje pravilo važi za zadatu vrednost: posle provere po jednoj osi, binarna pretraga po početku (kartica `opseg-u-uredjenom`).
- treba više od dve ose, ili neka osa nema redosled (država, vrsta kupca): prvo grupiši po onome što nema redosled, pa proveri svaku grupu posebno.

**Zamka:** zbir površina sam nije dokaz, jer jednaka rupa i preklapanje daju tačan zbir. Granice „od 1 do 10, od 11 do 20“ su zatvorene: ako vrednost sme da bude 10,5, tu je rupa. Zato sve prvo prevedi u poluotvorene opsege. Površinu računaj u 64 bita.
