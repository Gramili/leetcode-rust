---
title: Najniže stanje kroz prilive i odlive
when: Stanje (novac, zalihe, kapacitet, gorivo) se menja prilivima i odlivima, a pita se gde je najniže, koliko treba na početku da nikad ne padne ispod nule, ili odakle krenuti kroz ciklus.
signals: najniže stanje, minimalni saldo, koliko novca treba na početku, da račun ne ode u minus, zalihe ispod nule, prilivi i odlivi, tok novca, kružna ruta, odakle početi, gorivo do sledeće stanice, bafer, rezervacija kapaciteta, cash flow, running balance, minimum balance, never negative, overdraft, starting capital, inventory level, gas station, circular route, prefix sum minimum
code: lowest_balance
problems: 0134, 0155, 0174
---
**Prvo proveri**
- Jesu li promene u bazi? `SUM(promena) OVER (ORDER BY vreme)`, pa `MIN`, daje najniže stanje bez vađenja svih redova.
- Da li je red promena stvaran (po vremenu)? Ako su prilivi i odlivi istog dana bez reda, prvo odluči da li dan ide kao jedan zbir.

**Uzmi**
- najniže stanje i trenutak: `lowest_point`, jedan prolaz sa tekućim zbirom. O(n), bez memorije.
- koliko treba na početku: `needed_at_start`, to je minus najniže stanje (ili nula).
- ciklus, odakle krenuti da se nikad ne padne ispod nule: `cycle_start`. Ako je ukupni zbir negativan, takvog mesta nema; inače je to mesto odmah posle najnižeg stanja (zadatak 134).

**Drugačije ako**
- put kroz mrežu sa polja na polje, a traži se najmanje početno stanje za koje nijedan korak ne pada ispod nule (zadatak 174): računaj od cilja ka početku koliko treba na ulasku u svako polje, `max(1, min(desno, dole) - vrednost)`, uz jedan red memorije. Ovo nije zbir puta nego uslov na svakom koraku, pa `najjeftiniji-put` ne važi. Unapred jedan broj po polju nije dovoljan: dolazak sa većim zbirom je mogao usput da padne niže.
- treba najniže stanje u svakom kliznom periodu (npr. svakih 30 dana): red sa monotonim minimumom tekućih zbirova, a ne prolaz od početka.
- podaci stižu uživo: čuvaj samo tekući zbir i najmanji do sada.
- treba i stanje posle svake promene (grafikon salda): niz tekućih zbirova (`scan`), pa `min`. Troši O(n) memorije, a za samo minimum nije potreban.
- promene se poništavaju poslednja prva (undo, povlačenje transakcije, vraćanje na prethodno stanje), a posle svakog poništavanja treba odmah najniže stanje: stek u kom svaki zapis nosi i najniže stanje do sebe; poništavanje je `pop`, i najniže je opet na vrhu, bez novog prolaza. Vidi zadatak 155.
- početak ciklusa sme da se pomera uz posebna pravila (pauze, dopune): to više nije ovaj problem nego simulacija.
- postoji i **gornja granica** (baterija ili rezervoar se napuni, a višak se gubi): zbir više nije obično sabiranje, pa ovo ne važi. Simuliraj sa `min(stanje + promena, granica)`, a najmanje početno stanje nađi polovljenjem (kartica `prva-promena-odgovora`).

**Zamka:** zaboravljena nula pre prve promene: ako sve promene rastu, najniže stanje je početno, ne prva promena. Zbir u `i32` se lako prelije, zato `i64`; razlomljene količine (kWh, litri) prevedi u manju celu jedinicu. Kod ciklusa nije dovoljno naći najniže mesto; mora se proveriti i da je ukupni zbir nenegativan. Pohlepno „kreni iznova posle svakog pada“ daje isti početak, ali uz to mora da broji i ukupni zbir.
