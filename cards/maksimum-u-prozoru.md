---
title: Najveća ili najmanja vrednost u poslednjih N minuta, dana ili merenja
when: Vrednosti stižu kroz vreme (opterećenje, cena, temperatura), a treba najveća ili najmanja u poslednjih pet minuta, 30 dana ili k merenja, i to stalno, dok se prozor pomera.
signals: najveće u poslednjih pet minuta, najniža cena u poslednjih 30 dana, najviša cena u poslednjih 30 dana, najveće opterećenje, vršna vrednost, pik, poslednjih N merenja, poslednjih sat vremena, poslednjih nedelju dana, klizni prozor, klizni maksimum, klizni minimum, pomični maksimum, najveća vrednost u prozoru, merenja u nejednakim razmacima, senzor, tok merenja, uživo, prethodna najniža cena, sniženje, Omnibus, gornja i donja granica grafikona, rolling max, rolling min, moving maximum, sliding window maximum, window max, max over last N minutes, lowest price in the last 30 days, peak load, high watermark, time window, streaming maximum, koliko zahteva u poslednjih pet minuta, broj događaja u poslednjih N minuta, broj grešaka u minutu, brojač poseta, hit counter, requests per minute, events in the last N minutes, pokretni prosek, klizni prosek, prosek poslednjih N, moving average, rolling average, rolling mean, monotonic queue, monotonic deque, Donchian channel
code: window_max
problems: 0239, 0346, 0362
---
**Prvo proveri**
- Jesu li podaci u bazi? `MAX(v) OVER (ORDER BY t ROWS BETWEEN 29 PRECEDING AND CURRENT ROW)` broji **redove**. Za vreme u PostgreSQL-u ide `RANGE BETWEEN INTERVAL '30 days' PRECEDING AND CURRENT ROW`. Ako treba samo trenutna vrednost, dovoljan je običan `MAX` sa uslovom na vreme i indeksom po vremenu.
- Ima li već sistem za praćenje? Prometheus ima `max_over_time(x[5m])`, a pandas `rolling("5min").max()`.
- Je li prozor **vreme** ili **broj merenja**? „Poslednjih 30 dana“ je 30 redova samo ako svaki dan ima tačno jedan red.
- Treba li odgovor posle svakog merenja, ili retko, na zahtev? Ako je retko, a prozor mali, čuvaj poslednje zapise i prođi kroz njih.

**Uzmi**
- merenja stižu jedno po jedno, ili je prozor zadat vremenom: `Recent::highest()` ili `Recent::lowest()`. Za svako merenje `push(vreme, vrednost)`, zatim `forget_before(sada - prozor)`, pa `best()`. Vraća i vrednost i kada je izmerena. Razmaci smeju da budu bilo kakvi. Isto radi i za već sakupljene podatke sa vremenom: petlja kroz njih, po redu.
- ceo niz je u memoriji, a prozor je broj merenja: `rolling(&niz, k, f64::max)`. Vreme ne zavisi od k i brže je od `Recent`. Prvi rezultat je tek za prvi pun prozor: `result[i]` pripada merenjima od i do i + k − 1.

**Drugačije ako**
- treba i rezultat za početak, dok prozor još nije pun („najniža cena otkad se prati, ali najviše 30 dana“): `Recent`, sa rednim brojem umesto vremena.
- prozor je od nekoliko merenja: najveći nad `windows(k)` je dovoljan, uporedi u tabeli. Za dugačak prozor je neupotrebljiv.
- ne treba najveća nego zbir ili prosek: samo dodaj ko uđe i oduzmi ko izađe, a poslednjih k drži u nizu od k mesta, gde nov ide preko najstarijeg (zadatak 346; za prozor zadat vremenom `VecDeque`). Dok prozor nije pun, deli brojem prispelih. Kod `f64` se greška tako nagomilava, pa povremeno saberi ispočetka. `rolling` sa sabiranjem nema tu nevolju, jer ništa ne oduzima.
- treba samo **koliko je događaja** bilo u poslednjih pet minuta (zahtevi, greške, prijave): red parova (sekunda, broj) i tekući zbir. Događaj u istoj sekundi samo poveća broj na kraju reda, a pri čitanju se sa početka skine isteklo i oduzme od zbira. Memoriju tada određuje dužina prozora, a ne promet; za prozor od jednog dana broji po minutima. Ako se beleži stalno, a čita retko, dovoljan je niz od w mesta, gde t piše na `t % w` zajedno sa svojom sekundom, a čitanje sabere sva mesta koja još važe. Vidi zadatak 362.
- treba **medijana ili percentil** u prozoru: ni `Recent` ni `rolling` ne pomažu, jer na rezultat utiče svaka vrednost, i ona koju bi oni odbacili. Kartica `klizni-percentil`.
- zapisi ne ističu redom kojim su stigli (svaki ima svoj rok, početak i kraj): kartica `najvece-istovremeno`, funkcija `highest_over_time`.
- prozor nije zadat, nego se traži najduži deo koji ispunjava uslov: kartica `najduzi-deo`.
- traži se najveći **rast ili pad** između dva trenutka, a ne najveća vrednost: kartica `najveci-rast`.
- merenja ima previše da bi se pamtila, a sme da bude približno: pamti samo najveću vrednost po minutu, pa prozor od pet minuta nad tim.

**Zamka:** kad merenja prestanu da stižu, `best()` i dalje vraća staro. Pre svakog čitanja pozovi `forget_before` sa **trenutnim** vremenom, a ne sa vremenom poslednjeg merenja. Granica je uključena: merenje staro tačno pet minuta još važi; ako ne treba, pomeri granicu za najmanju jedinicu. Kod neoznačenih brojeva `sada - prozor` na početku ode ispod nule, pa uzmi `saturating_sub`. Merenje koje zakasni sme u `push`, ali „sada“ ne sme da se vrati unazad: koristi najveće viđeno vreme. NaN se u `Recent` preskače, a isto radi i `f64::max`; celi brojevi i datumi nemaju tu nevolju. „Najniža cena u poslednjih 30 dana **pre** sniženja“ ne uključuje novu cenu: pročitaj `best()` pre nego što je dodaš. Uz to je cena stanje, a ne događaj: ako se beleže samo promene, cena postavljena pre 40 dana možda važi i danas, pa uračunaj i poslednju promenu pre početka prozora.
