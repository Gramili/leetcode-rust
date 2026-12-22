---
title: Myers' bit-parallel algorithm
serbian: Majersov postupak
summary: Rastojanje izmene računa po 64 polja odjednom: kolona tabele se pamti kao bitovi koji kažu gde raste, a gde opada.
related: rastojanje-izmene, bitmaska, shift-and, wrapping-add, sabiranje-po-blokovima, operacije-nad-bitovima, dinamicko-programiranje
---
## Problem koji rešava

Tabela za [rastojanje izmene](pojam:rastojanje-izmene) ima m · n polja. Svako polje zavisi od gornjeg, levog i gornjeg levog, pa deluje kao da se moraju računati jedno po jedno. Ipak, u njoj ima mnogo manje podataka nego što izgleda.

## Susedi se razlikuju najviše za jedan

Uzmimo dva polja jedno ispod drugog. Donje odgovara početku dužem za jedno slovo, a jedno slovo više može da promeni odgovor najviše za jednu izmenu. Razlika je zato uvek **+1, 0 ili −1**. Isto važi za polja jedno pored drugog.

```niz
kolona        | 3 2 1 2 3
razlike       | _ {-1} {-1} (+1) (+1)
```

Kolona se onda može zapisati kao dva niza bitova: `up` ima jedinicu gde je razlika +1, a `down` gde je −1. Gde su obe nule, susedi su isti. Šezdeset četiri reda staju u dva broja tipa `u64`.

## Jedan korak

Za svako slovo drugog teksta se iz stare kolone dobije nova. Pre toga se, kao kod postupka [Shift-And](pojam:shift-and), za svako slovo zapiše na kojim mestima prvog teksta stoji.

```rust
/// Rastojanje izmene; prva reč ima od 1 do 64 mala slova.
fn distance(word: &str, text: &str) -> i32 {
    let mut places = [0_u64; 26];
    for (bit, c) in word.bytes().enumerate() {
        places[usize::from(c - b'a')] |= 1 << bit;
    }
    // Prva kolona je 0, 1, 2, 3..., dakle svuda raste.
    let (mut up, mut down) = (u64::MAX, 0_u64);
    let mut score = word.len() as i32;

    for c in text.bytes() {
        let same = places[usize::from(c - b'a')];
        // Gde je novo polje jednako polju gore levo?
        let equal = (((same & up).wrapping_add(up)) ^ up) | same | down;
        // Razlike prema levoj koloni.
        let plus = down | !(equal | up);
        let minus = up & equal;
        // Poslednji red: samo on se pamti kao broj.
        score += (plus >> (word.len() - 1) & 1) as i32;
        score -= (minus >> (word.len() - 1) & 1) as i32;
        // Spusti razlike za jedan red. U nultom redu je uvek +1.
        let (plus, minus) = (plus << 1 | 1, minus << 1);
        let touched = same | down;
        up = minus | !(touched | plus);
        down = plus & touched;
    }
    score
}

assert_eq!(distance("horse", "ros"), 3);
assert_eq!(distance("intention", "execution"), 5);
assert_eq!(distance("abc", ""), 3);
```

## Otkud ove naredbe

Svaka se dobija iz slike četiri susedna polja: gore levo, gore, levo i novo. Dve su jednostavne:

- **`minus = up & equal`**. Levo polje je za 1 veće od gore levog (`up`), a novo je jednako gore levom (`equal`). Novo je dakle za 1 manje od levog.
- **`plus = down | !(equal | up)`**. Ako je levo za 1 manje od gore levog, novo mora da bude veće od levog. Isto i ako su gore levo i levo jednaki, a novo nije jednako njima.

Na isti način se iz razlika prema levoj koloni i podatka o istim slovima dobiju nove razlike po redovima, samo što se gleda polje iznad. Otuda pomeranje za jedno mesto.

## Uloga sabiranja

Podatak `equal` je najteži, jer za jedan red može da zavisi od reda iznad u istoj koloni, a taj od reda iznad njega. Niz takvih zavisnosti ide baš preko uzastopnih jedinica u `up`.

Prenos kod sabiranja radi isto: jedinica dodata na početak niza jedinica stigne do njegovog kraja. Zato jedno sabiranje zameni celu petlju.

```rust
let up = 0b0001_1110_u64;
let hit = 0b0000_0010_u64; // pogodak na početku niza jedinica

assert_eq!(hit + up, 0b0010_0000); // prenos je prošao kroz ceo niz
assert_eq!((hit + up) ^ up, 0b0011_1110); // i usput obeležio sva mesta
```

Prenos sme i da ispadne sa vrha broja, pa se koristi [wrapping_add](pojam:wrapping-add).

## Duži tekstovi

Kolona duža od 64 reda se deli na blokove. Iz bloka u blok prelazi samo razlika prema levoj koloni u poslednjem redu, dakle +1, 0 ili −1. Na delu, sa blokovima: [Edit Distance](problem:0072#bitovi).

## Složenost

Vreme je O(m · n / 64), a memorija O(m). Vreme **ne zavisi od sadržaja**: isto je za slične i za potpuno različite tekstove.

## Kad ne pomaže

- **Različite cene.** Ako zamena košta 2, a brisanje 1, razlike suseda mogu da budu i veće, pa dva bita više nisu dovoljna.
- **Treba i spisak izmena.** Bitovi svake kolone bi se tada morali čuvati, što je i dalje 32 puta manje od tabele brojeva od 64 bita, ali kod postaje složeniji.
- **Vrlo slični tekstovi.** [Talasi po dijagonalama](problem:0072#dijagonale) tada pogledaju samo mali deo tabele i budu brži.
- **Sasvim kratke reči.** Priprema tabele za sva slova košta više od samog računa.

## Na šta paziti

- Bitovi iznad dužine reči sadrže besmislene vrednosti. To ne smeta, jer se podaci kreću samo ka višim bitovima, a čita se tačno bit poslednjeg slova.
- U nulti red uvek ulazi +1 (`plus << 1 | 1`). Bez toga se dobija drugi zadatak: najbolje pojavljivanje reči **bilo gde** u tekstu. I on je koristan, i baš zbog njega je postupak prvobitno objavljen.
