---
title: Prva vrednost ili verzija od koje provera odgovara drugačije
when: Provera daje „ne“ do nekog mesta, a od njega nadalje „da“ (izmena koja je pokvarila test, najmanja memorija ili broj radnika koji je dovoljan), svaka provera je skupa, a treba to mesto uz što manje provera.
signals: pogađanje broja uz manje ili više, guess higher or lower, od koje verzije ne radi, koja izmena je pokvarila, prva neispravna verzija, najmanja dovoljna vrednost, najmanji broj radnika, najmanja memorija, najveće opterećenje koje prolazi, prag, granica, koji red ruši uvoz, uz što manje pokušaja, skupa provera, bisect, git bisect, first bad version, regression, find the commit, minimum capacity, smallest value that works, largest value that passes, threshold search, monotonic predicate, binary search on the answer, capacity planning
code: first_change
problems: 0278, 0374, 0375
---
**Prvo proveri**
- Da li odgovor posle promene **zaista ostaje isti**? Ako ume da se vrati, ni jedan postupak sa malo provera ne garantuje prvo mesto.
- Istorija u git-u: `git bisect run <komanda>` radi ovo sam, i ume da preskoči verziju koja se ne prevodi (izlazni kod 125).
- Podaci su uređen niz, a provera je obično poređenje: kartica `opseg-u-uredjenom` (`partition_point`).
- Može li se odgovor izračunati formulom? Tada provera ne treba.

**Uzmi:** `first_true`, polovljenje nad opsegom celih brojeva. Vraća `None` kad provera nigde ne odgovori „da“, i nikad ne proverava isti broj dvaput. Provera ima oko log₂ od broja mogućnosti: za hiljadu najviše deset, za milion dvadeset.

**Drugačije ako**
- gornja granica nije poznata, ili je promena verovatno blizu početka (poslednjih nekoliko izmena): `first_true_from`, koraci koji se udvostručuju, pa polovljenje poslednjeg. Kad promena može da bude bilo gde, pita više nego polovljenje (zadatak 278). Za promenu blizu kraja broji unazad.
- traži se **najveća** vrednost koja još prolazi: nađi prvu koja ne prolazi i uzmi jednu manje.
- vrednost nije ceo broj (vreme, udeo): izaberi najmanji korak koji ti znači (milisekunda, promil) i broji korake.
- ima više mašina, a važno je čekanje: proveri nekoliko ravnomerno raspoređenih tačaka odjednom i zadrži deo u kom se odgovor menja. Provera je ukupno više, a krugova manje.
- provera kaže i **u kom je smeru** tačna vrednost (premalo, previše, tačno): pitaj da li je odgovor „tačno“ ili „previše“, i to je opet `first_true`. Ručna petlja može da stane čim stigne „tačno“, ali u najgorem slučaju ne štedi ništa bitno (zadatak 374). Smer prvo proveri na jednom poznatom primeru.
- cena provere je unapred poznata i raste sa vrednošću, a mogućih vrednosti ima do nekoliko stotina: najmanji najgori ukupni trošak ne daje sredina, nego tabela po delovima opsega (zadatak 375). U njoj vrednost koja je prošla ostaje moguća, pa leva strana sadrži i nju.
- veća vrednost traje mnogo duže (test sa deset puta više zahteva): kreni od malih, sa `first_true_from`, da se skupe provere ne rade bez potrebe.
- provera ume da pogreši (nestabilan test): ponovi je nekoliko puta u istoj tački i uzmi većinu. Jedan pogrešan odgovor inače odbaci polovinu u kojoj je rešenje, i to se nigde ne vidi.
- opseg je mali, a provera jeftina: običan prolaz.

**Zamka:** `(low + high) / 2` prelazi najveći broj kad su granice velike; piši `low + (high - low) / 2`. Druga je da rezultat izgleda ispravno i kad uslov nije ispunjen, pa ako u uslov nisi siguran, proveri i nekoliko mesta dalje od granice, sa obe strane. Nađeno mesto i ono pre njega je `first_true` već proverio. Kad provera može i da ne uspe (nema mreže, ne prevodi se), to nije ni „da“ ni „ne“: prekini ili preskoči, a ne računaj je kao neispravnu.
