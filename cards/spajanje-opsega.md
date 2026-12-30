---
title: Spajanje opsega koji se preklapaju
when: Imaš parove (početak, kraj) i treba ti čist spisak bez preklapanja, ili slobodno vreme između njih.
signals: interval, termin, rezervacija, zauzeće, kalendar, raspored, smena, period, datum od do, IP opseg, blokovi, preklapanje, sudar termina, slobodni termini, merge intervals, overlapping ranges, calendar, booking, schedule, busy, free slots, availability, date range, brojevi u opsege, redni brojevi paketa, primljeni delovi, šta još nedostaje, received ranges, sequence numbers, missing chunks, summary ranges
code: overlapping_ranges
problems: 0056, 0057, 0163, 0352
---
**Prvo proveri**
- Da li se opsezi koji se samo dodiruju (10–11 i 11–12) spajaju? Kod ih spaja; šta se menja ako ne treba, piše u komentarima.
- Da li stižu svi odjednom ili jedan po jedan?
- Jesu li u bazi? PostgreSQL ima `range_agg` i tipove opsega.

**Uzmi:** `merge_ranges`, uredi po početku pa spajaj susede. O(n log n), bez dodatne memorije.

**Drugačije ako**
- spisak je već spojen, a dodaje se jedan: `insert_range`, O(log n) za traženje i jedno pomeranje. Ne uređuj ponovo.
- traži se koliko ih traje istovremeno: pokretna linija, rešenje `events` u zadatku 56.
- stalno se i dodaje i briše u velikom skupu: `BTreeMap` po početku.
- stižu pojedinačni celi brojevi (redni broj paketa, preuzet deo datoteke, dan), a susedni treba da čine jedan opseg: čuvaj ih kao poluotvorene `(v, v + 1)`, pa `insert_range` sam spoji i susedne i ponovljene. Kad su vrednosti iz malog poznatog raspona, dovoljan je jedan bit po vrednosti, a opsezi se čitaju tek na pitanje: rešenje `bit_table` u zadatku 352.
- traže se rupe (slobodne vrednosti) između uređenih zauzetih tačaka u zadatom opsegu: jedan prolaz sa `next` i čuvarom `upper + 1`, rešenje `one_pass` u zadatku 163. Kad je spisak dug, a rupa malo, podeli pa vladaj preskače delove bez rupa.

**Zamka:** ukupno trajanje računaj tek iz spojenih opsega. Ako pripadaju različitim stvarima (soba, osoba), prvo ih grupiši. Proveri i zapise kojima je kraj pre početka. Kraj spojenog je `max` oba kraja, jer jedan opseg može ceo da stane u drugi. Slobodni delovi su praznine između suseda u rezultatu.
