---
title: Ko je na vrhu dok se brojači stalno menjaju
when: Broj uz svaki ključ stalno raste i pada za jedan (otvorene veze, aktivni zahtevi, gledaoci), a u svakom trenutku se pita ko ima najviše, ko najmanje ili ko je u prvih k.
signals: brojači uživo, najviše otvorenih veza, najmanje opterećen server, najmanje zauzet radnik, rang lista uživo, trenutno najgledaniji, najčešći i najređi ključ, aktivni zahtevi po korisniku, broj raste i pada, prijava i odjava, live leaderboard, least connections, load balancer, most viewed now, active sessions per user, increment decrement counters, current top keys, running counts, max and min count
code: live_counts
problems: 0432
bench: najcesci-uz-promene, najcesci-uz-promene-retko
---
**Prvo proveri**
- Pita li se stvarno posle svake promene? Ako se pregled osvežava povremeno, dovoljna je obična `HashMap` i prolaz kroz nju kad pitanje stigne.
- Podaci miruju dok se računa (dnevni izveštaj)? To je kartica `najveci-k`.
- Više procesa deli iste brojače? Tada brojači žive van programa: Redis `ZINCRBY` i `ZREVRANGE`, ili tabela sa indeksom po broju (nije mereno ovde).

**Uzmi**
- `LiveCounts`: `add`, `remove`, `most`, `least`, i `ranked().take(k)` za prvih k. Sve promene su O(1) u proseku, jer je ključ kome se broj promeni za jedan uvek na granici susednog bloka.

**Drugačije ako**
- broj skače za više od jedan (bodovi, iznosi, bajtovi): `HashMap` i `BTreeSet` parova (broj, ključ), O(log n) po promeni.
- ključeva je desetak, ili ih je do hiljadu a pita se retko: samo `HashMap`. Sa sto hiljada ključeva i retko pitanje postane skuplje od svih promena zajedno.
- broj samo raste: isti oblik radi, a ako treba samo najveći, dovoljno je uz mapu pamtiti trenutni rekord.
- važan je redosled među jednakima (prvo onaj koji je najduže nekorišćen, kao kod LFU keša): zamena sa ivicom bloka taj redosled kvari. Tada za svaki broj drži poseban red.
- važi samo poslednjih N minuta: događaj koji ispadne iz prozora je `remove`, a njihov redosled pamti `VecDeque`.
- spisak ključeva je stalan i nula je važeća vrednost (prazan magacin, slobodan server): `LiveCounts` ključ sa nulom briše, pa ga `least` ne vidi. Na početku svakom ključu daj jedno `add`, a pri ispisu oduzmi 1.

**Zamka:** odjava bez prijave ili odjava dvaput. `remove` tada vraća `None`; ako se to zanemari, brojevi ostaju tiho pogrešni. Druga zamka je ključ sa nulom: ako ključevi dolaze i odlaze, mora da nestane, inače je „najmanje opterećen“ zauvek neko koga više nema.
