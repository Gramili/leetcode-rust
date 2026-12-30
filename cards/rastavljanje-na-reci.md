---
title: Tekst bez razmaka rastavljen na reči
when: Tekst bez razmaka (hešteg, ime domena, spojene reči u pretrazi, složenica, pismo bez razmaka) treba rastaviti na reči iz rečnika: da li može, najbolje rastavljanje, ili sva.
signals: rastaviti na reči, tekst bez razmaka, spojene reči, hešteg u reči, ime domena u reči, složenice, segmentacija, kineski bez razmaka, da li se može sastaviti od reči iz rečnika, koje su reči sa spiska spojene od drugih, sva rastavljanja, word break, word segmentation, split concatenated words, hashtag split, compound splitting, dictionary segmentation, no spaces
code: word_split
problems: 0139, 0140, 0472
---
**Prvo proveri**
- Za stvarni jezik (kineski, japanski, tajlandski, nemačke složenice) postoji gotova biblioteka sa rečnikom i učestalostima (npr. `jieba-rs`, nije merena ovde). Sopstveni rečnik retko dostiže njen kvalitet.
- Je li rečnik mali i stalan, a tekstova mnogo? Tada se isplati napraviti strukturu jednom (vidi „Drugačije ako“).

**Uzmi**
- da li može, ili jedno rastavljanje na najmanje reči: `split_words`. DP nad prefiksima: za svaki kraj se gleda samo do najduže reči unazad. O(n · L) provera u skupu, gde je L najduža reč.
- najverovatnije rastavljanje (realni tekst je dvosmislen): `split_best` sa cenom reči, npr. −log učestalosti. Isti prolaz.
- sva rastavljanja: `all_splits`, sa ograničenjem broja. Prvo se od kraja izračuna odakle se stiže do kraja, pa pretraga ne ulazi u slepe ulice (zadatak 140).

**Drugačije ako**
- isti rečnik služi za mnogo tekstova, a reči su dugačke ili ih je mnogo: trie napravljen jednom, pa se od svakog mesta ide niz trie, bez pravljenja podnizova (zadatak 139). Za jedan tekst se ne isplati, jer pravljenje triea traje duže od celog DP-a.
- u samom rečniku treba naći reči sastavljene od drugih (složenice, suvišni nazivi, oznake spojene od postojećih): `split_words` bi svaku reč našao kao samu sebe. Uredi rečnik po dužini i svaku reč proveri pre nego što je dodaš u skup, a spojenu ne dodaj: umesto nje služe njeni delovi (zadatak 472). Praznu reč izbaci unapred.
- traži se samo broj rastavljanja: isti DP, ali se umesto najbolje cene sabiraju brojevi.
- dozvoljene su i greške u kucanju: to je kombinacija sa karticom `slican-tekst`, i znatno je skuplje.

**Zamka:** pohlepno „uzmi najdužu reč koja odgovara“ ne radi: kod rečnika {car, ca, rs} i teksta „cars“ uzme „car“ i zaglavi se na „s“. Broj rastavljanja raste eksponencijalno („aaaa…“ uz „a“ i „aa“), pa ispis svih bez ograničenja nije moguć. Rezanje po bajtovima umesto po znakovima puca na ćirilici i kineskom.
