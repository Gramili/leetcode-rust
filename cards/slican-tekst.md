---
title: Sličnost dva teksta i greške u kucanju
when: Treba oceniti koliko se dva teksta razlikuju, ili naći najbliži naziv iz spiska.
signals: greška u kucanju, da li ste mislili, slični nazivi, predlog, pogrešno napisano, približno poređenje, razlika tekstova, fuzzy, typo, did you mean, edit distance, levenshtein, similar names, spell check, approximate match, suggestions
code: similar_text
problems: 0072, 0161
---
**Prvo proveri**
- Postoji li već pretraga koja to ume: `pg_trgm` u PostgreSQL-u, ili pretraživač?
- Tražiš tačan broj izmena, ili samo „da li ih je najviše 2“? Drugo je mnogo jeftinije.

**Uzmi:** `within(a, b, max)`. Računa samo uzak pojas i staje čim granica ne može da se postigne. Za predloge iz spiska: prođi sve nazive sa `max` 1 za kratke i 2–3 za duže, i ponudi sve sa najmanjim brojem izmena, a ne samo prvi.

**Drugačije ako**
- treba tačan broj za kratke tekstove: `edit_distance`.
- pita se samo „tačno jedna izmena“ (jedan promašen, viška ili zamenjen znak): prva razlika iz zadatka 161, pa poređenje ostatka odjednom. Linearno, bez tabele i bez zauzimanja memorije.
- tekstovi su dugi, a razlika velika: kolona kao bitovi iz zadatka 72. Taj kod prima samo mala slova a–z.
- naziva je mnogo (stotine hiljada) ili se traži pri svakom pritisku tastera: prvo suzi kandidate po zajedničkim trojkama slova.
- treba prikazati *šta* je izmenjeno: to je diff, gotova biblioteka.

**Zamka:** pre poređenja izjednači velika i mala slova i kvačice. Zamena dva susedna slova se ovde broji kao dve izmene. Upit od više reči poredi reč po reč.
