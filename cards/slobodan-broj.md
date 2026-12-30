---
title: Dodela i vraćanje slobodnih brojeva ili mesta
when: Iz ograničenog opsega se izdaju brojevi (portovi, sedišta, mesta u nizu, oznake veza), posle se vraćaju i izdaju ponovo; ili treba najmanji broj koji u spisku još nije zauzet.
signals: slobodan port, slobodno sedište, slobodno mesto, najmanji slobodan broj, prvi slobodan broj, prvi broj koji nedostaje, rupa u brojevima, dodela brojeva, vraćanje broja, ponovna upotreba oznaka, izdaj i vrati, id pool, port allocator, free list, slot allocator, svi slobodni brojevi, koji brojevi nedostaju, all missing numbers, first available number, smallest missing id, lowest free, reuse ids, release number, gap in ids
code: number_pool
problems: 0041, 0379, 0448
---
**Prvo proveri**
- Mora li broj uopšte da se koristi ponovo? Brojač koji samo raste u 64 bita se ne potroši, i nema nijednu zamku sa ove stranice.
- Brojevi su u bazi? Dodela mora da bude u jednoj transakciji, sa zaključanim redom (`FOR UPDATE SKIP LOCKED`) ili jedinstvenim ključem. Računanje u programu dva korisnika dovede do istog broja.
- Portove za svoj server ne biraj: port 0 znači da slobodan bira sistem.

**Uzmi**
- bilo koji slobodan je dobar: `NumberPool`. Slobodna mesta su lanac u samom nizu, i dodela i vraćanje su stalni.
- mora baš **najmanji** slobodan, ili se ponekad zauzima tačno zadat broj: `LowestFree`, bitovi u spratovima. Troši i najmanje memorije.
- jednokratno, iz spiska zauzetih: `first_free`, jedan prolaz bez uređivanja (zadatak 41).

**Drugačije ako**
- treba **ceo spisak** slobodnih od 1 do n, a ne samo prvi (slobodni stolovi, neiskorišćene licence; zadatak 448): niz oznaka dužine n + 1, jedan prolaz kroz zauzete, pa jedan kroz oznake. Ponovljen zauzet broj ne smeta. Zaključak tek posle celog spiska. Ako je opseg ogroman, a rupa malo, uredi zauzete i ispiši raspone između suseda.
- stari vlasnik može da zadrži broj i posle vraćanja (oznaka veze, pokazivač na mesto): uz broj izdaj i generaciju, koja raste pri svakom vraćanju. Vidi `data_structures/slab_generations`.
- vraćen broj treba da odstoji (port, broj telefona): red umesto lanca, pa se izdaje onaj koji je najduže slobodan.
- opseg nije poznat unapred: `Vec` koji raste i spisak vraćenih; nov broj samo kad vraćenih nema.
- opseg je ogroman, a izdatih je malo: brojač i `BTreeSet` samo za vraćene, koji su manji od brojača.
- brojeva je do nekoliko desetina: niz oznaka i prolaz su dovoljni.

**Zamka:** broj vraćen dvaput. U lancu bez provere to napravi krug, pa isti broj dobiju dva korisnika, a greška se vidi mnogo kasnije. Zato `give_back` vraća `false`; taj odgovor ne treba zanemariti.
