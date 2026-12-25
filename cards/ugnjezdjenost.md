---
title: Provera ugnježđenih parova
when: Sve što je otvoreno (zagrada, oznaka, blok) mora da bude zatvoreno pravim redom, a treba i mesto greške.
signals: zagrade, oznake, otvoreno zatvoreno, nezatvoren, uparene, ugnježdeno, šablon, formula, izraz, tagovi, brackets, parentheses, balanced, html tags, unclosed, nesting, matching pairs, begin end, parser
code: nesting
problems: 0020, 0301
---
**Prvo proveri**
- Postoji li parser za taj jezik? Za HTML, JSON i XML koristi njega: zagrade u tekstu, komentarima i atributima ručna provera pogrešno broji.

**Uzmi:** stek otvorenih sa mestom svake. `first_fault` za zagrade, a `first_fault_in` za oznake sa imenima (`<div>`, `{if}`, `begin`), koje prethodno izdvojiš iz teksta. O(n), a memorija je koliko ih je otvoreno odjednom. Kod pogrešnog para vraća oba mesta.

**Drugačije ako**
- postoji samo jedna vrsta zagrada: `one_kind_balanced`, brojač bez memorije.
- trebaju sve greške, a ne samo prva: proveravaj celinu po celinu (red, pasus), svaku sa praznim stekom.
- tekst sa jednom vrstom zagrada treba popraviti, a ne odbiti (upit iz polja za pretragu): obriši zatvorene koje su stigle dok je stek prazan, i otvorene koje su na kraju ostale na njemu. To je najmanji mogući broj brisanja, u jednom prolazu; `nesting` to ne radi. Sve različite popravke (zadatak 301) trebaju samo kad između njih neko bira.

**Zamka:** `first_fault` nad `{if}{choice}{/if}` kaže da je sve u redu, jer gleda samo vitičaste zagrade; tu treba `first_fault_in`. Greška može da bude i na kraju: ono što je ostalo na steku nije zatvoreno. Za oznake kao `<br>` i `<img>` nema zatvaranja.
