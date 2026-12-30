---
title: Slučajan član skupa koji se menja
when: Članovi stalno dolaze i odlaze (živi serveri, igrači koji čekaju, zapisi u kešu), a treba često izvući jednog nasumice, tako da svi imaju istu šansu. I kad ceo spisak treba izmešati.
signals: slučajan član, nasumičan izbor, izvuci slučajnog, slučajan server, slučajan protivnik, nasumično izbacivanje iz keša, ista šansa za sve, ravnomeran izbor, izvlačenje, random element from set, random member, pick random server, random eviction, sample from a changing set, uniform random choice, get random, load balancing random, promešaj niz, slučajan redosled, izmešaj špil, slučajan uzorak, shuffle, random order, random sample, weighted by count, slučajan iz grupe, slučajan iz kategorije, slučajan server iz regiona, random from group, random per category, random matching record, slučajan broj iz bajtova, bajt u cifru, kod za potvrdu, modulo bias, pristrasnost ostatka, unbiased random digit, rejection sampling
code: random_member
problems: 0380, 0381, 0382, 0384, 0398, 0470
---
**Prvo proveri**
- Skup se ne menja, ili se bira retko? Običan `Vec` i slučajan indeks.
- Podaci su u bazi ili Redis-u? Redis ima `SRANDMEMBER`. U SQL-u `ORDER BY RANDOM() LIMIT 1` čita celu tabelu, i na velikoj je skupo.
- Paket `rand` je već u projektu? Njegov generator ide pravo u `pick`; `Random` odavde tada ne treba.

**Uzmi**
- `RandomSet`: niz bez rupa i mapa mesta. Obrisan se zameni poslednjim, pa su i dodavanje, i brisanje, i izbor stalni.

**Drugačije ako**
- članova je do nekoliko desetina: samo `Vec`, sa `position` i `swap_remove`. Kraće je, i na malom skupu ne zaostaje.
- isti član sme da bude unutra više puta, a šansa treba da raste sa brojem primeraka: uz člana spisak njegovih mesta, a u nizu uz svaki primerak njegov redni broj u tom spisku (`problems/leetcode_0381_*/src/back_links.rs`). Kad je različitih članova samo nekoliko, dovoljan je niz sa `position`.
- članovi su u povezanoj listi ili iza iteratora, a izvlači se više puta: jednom ih prepiši u `Vec` (0382). Za samo jedno izvlačenje prepis se ne isplati.
- članovi stižu u toku koji se ne čuva, ili im se broj ne zna: reservoir sampling, `algorithms/reservoir_sampling`; za jednog člana je dovoljno da i-ti zameni sačuvanog sa šansom 1/i (0382).
- bira se samo među zapisima sa zadatim ključem (server iz oblasti, pitanje iz teme, proizvod iz kategorije), a izvlači se mnogo puta: mapa iz ključa u spisak mesta, pa slučajan član spiska (0398). Za nekoliko izvlačenja priprema se ne isplati: prebroj takve zapise, izaberi redni broj, pa u drugom prolazu stani na njemu. Kad podaci samo prolaze, reservoir sampling koji broji samo zapise sa tim ključem. Kad mapa zauzima previše jer se ključevi malo ponavljaju: mesta uređena po ključu i dve binarne pretrage. Nikad „slučajno mesto, pa prvi odgovarajući iza njega“: to nije ravnomerno.
- treba ceo niz u slučajnom redosledu, ili k različitih odjednom: Fišer-Jejtsovo mešanje, `for i in 0..k { v.swap(i, i + below(n - i)) }`; za ceo niz je k = n (0384). Ne k nezavisnih izvlačenja, jer se ponavljaju.
- šanse nisu iste (jači server dobija više): kartica `izbor-po-tezini`.
- slučajnost stiže u malim komadima (bajtovi sa uređaja ili iz `getrandom`, kockica), a treba broj iz drugog raspona, na primer cifra ili znak koda: sastavi komade u jedan broj, uzmi najveći umnožak raspona koji staje, a višak odbaci (0470, `reject_49`). Kad je izvor spor, višak se ne baca nego se od njega nastavlja (`reuse_rest`), pa je poziva najmanje moguće. Za 64-bitni generator ovo već radi `below`.
- redosled članova je važan: `swap_remove` ga kvari, pa redosled mora da se čuva posebno.
- izbor ne sme da se predvidi (nagrada, lozinka, ključ): generator za šifrovanje, paket `getrandom` ili `rand` sa `OsRng`. Nije meren ovde.

**Zamka:** `HashSet::iter().next()` **nije** slučajan izbor: isti skup između izmena daje istog člana. Ni preskakanje rupa („ako je mesto prazno, uzmi sledeće“) nije ravnomerno, jer član iza duže rupe ima veću šansu. Kod mešanja se k bira od `i`, a ne od nule: zamena sa bilo kojim mestom neke rasporede daje češće. A `broj % n` malo favorizuje manje indekse.
