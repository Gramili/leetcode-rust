---
title: Isti spisak u novom redosledu, uz što manje premeštanja
when: Spisak u starom redosledu treba dovesti u nov, a svako premeštanje košta (upis u bazu, poruka, pomeranje na ekranu), pa stavke koje su već u dobrom međusobnom redosledu treba da ostanu.
signals: najmanje premeštanja, prevlačenje stavki, promena redosleda, novi redosled, kolona redosled, kolona position, sačuvaj redosled, osvežavanje spiska na ekranu, šta se pomerilo, razlika dva redosleda, najduži rastući podniz, reorder list, drag and drop, minimal moves, fewest moves, sort order column, keyed list diff, reconcile, virtual dom diff, longest increasing subsequence, LIS, patience sorting
code: fewest_moves
problems: 0300
---
**Prvo proveri**
- Zna li se koja je stavka prevučena? Onda je to jedno premeštanje i ništa ne treba računati.
- Čuva li se redosled kao broj u koloni? Brojevi 1, 2, 3 traže izmenu svih redova između starog i novog mesta, ma koliko plan bio kratak. Sa razmacima (100, 200, 300) ili tekstualnim ključem između dva suseda menja se samo premeštena stavka.
- Je li upis jeftin, a spisak kratak? Upiši ceo novi redosled u jednoj transakciji.
- Radi li to već okvir za prikaz? React, Vue i slični sami usklađuju spisak sa ključevima.

**Uzmi**
- `plan(staro, novo)`: mesta za uklanjanje iz starog i mesta za ubacivanje iz novog. Ukloni otpozadi, pa ubaci redom. Radi i kad je nešto dodato ili obrisano.
- imaš samo brojeve (novo mesto svake stavke): `longest_increasing` vraća one koje ostaju, a sve ostale se premeštaju.

**Drugačije ako**
- traži se samo koliko ih se pomerilo, a ne koje: dovoljan je niz repova bez prethodnika (zadatak 300).
- jednake vrednosti smeju da ostanu jedna uz drugu (sortiranje po ceni, više istih): poredi parove (vrednost, staro mesto), pa su svi različiti.
- porede se dva **teksta** ili dve verzije datoteke, gde se redovi ponavljaju: to je razlika kao u `git diff`; uzmi gotovu biblioteku. Ovde ponovljen ključ daje ispravan, ali ne uvek najkraći plan.
- jedan spisak je merilo i treba samo **uređen** rezultat, a premeštanje ne košta: običan `sort_by_key`.
- cena premeštanja nije ista za sve stavke: tada se čuva grupa sa najvećim zbirom cena, a ne najbrojnija, i repovi više ne važe.

**Zamka:** poređenje mesto po mesto kaže da se promenilo sve između starog i novog mesta, pa jedno prevlačenje sa kraja na početak izgleda kao izmena celog spiska. Niz repova na kraju **nije** podniz koji ostaje, tačna je samo njegova dužina; zato se pamte prethodnici. Mesta iz `insert` važe tek kad je sve iz `remove` uklonjeno.
