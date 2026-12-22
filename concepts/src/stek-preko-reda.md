---
title: Stack using a queue
serbian: Stek preko reda
summary: Red daje ono što je stiglo prvo, a stek poslednje. Ako se posle svakog upisa red okrene, vrh steka stalno stoji na čelu.
related: red, stek, vecdeque, dva-steka, mem-swap, mem-take
---
## Problem

[Red](pojam:red) dodaje na kraj, a uzima sa čela. [Stek](pojam:stek) i dodaje i uzima na istom kraju. Kad se stek pravi od reda, sve što treba vratiti je na pogrešnoj strani:

```niz
upisano 1, 2, 3 | [1]:čelo 2 {3}:vrh
```

Od radnji koje red dozvoljava samo jedna menja raspored: skini sa čela i stavi na kraj. Elementi pri tome idu ukrug.

## Okretanje ne obrće

Iz reda 1 2 3 okretanjem nastaju samo ova tri rasporeda. Obrnuti, 3 2 1, nije među njima:

```niz
početak | 1 2 3
jedno premeštanje | 2 3 1
dva premeštanja | 3 1 2
```

Posle dva premeštanja je 3 na čelu i može da se skine. Ali iza njega su 1 pa 2, a stek sledeće traži 2. Zato okretanje u trenutku skidanja mora da se ponavlja **pri svakom skidanju**.

## Rešenje: okreni posle svakog upisa

Obrnut raspored ne može da nastane odjednom, ali može da se **održava**. Ako je red već obrnut i stigne nov element, dovoljno je da svi stari pređu iza njega:

```niz
obrnut red | 2:čelo 1
upis 3, na kraj | 2 1 [3]
2 ide na kraj | 1 [3] (2)
1 ide na kraj | {3}:čelo 2 (1)
```

Stari su među sobom ostali istim redom, a novi je ispred njih, pa je ceo red opet obrnut. Skidanje i čitanje vrha su zato obične radnje nad čelom.

```rust
use std::collections::VecDeque;

#[derive(Default)]
struct Stack(VecDeque<i32>);

impl Stack {
    fn push(&mut self, x: i32) {
        let older = self.0.len(); // pre upisa, da se novi ne pomeri
        self.0.push_back(x);
        for _ in 0..older {
            let front = self.0.pop_front().unwrap();
            self.0.push_back(front);
        }
    }

    fn pop(&mut self) -> Option<i32> {
        self.0.pop_front()
    }
}

let mut stack = Stack::default();
for x in [1, 2, 3] {
    stack.push(x);
}
assert_eq!(stack.0, [3, 2, 1]); // obrnut
assert_eq!(stack.pop(), Some(3));
stack.push(4);
assert_eq!(stack.0, [4, 2, 1]);
```

Korak po korak: [Implement Stack using Queues](problem:0225#okretanje).

## Ko plaća premeštanje

| Način | upis | skidanje | redova |
|---|---|---|---|
| [premesti pri skidanju](problem:0225#skupo-skidanje) | O(1) | O(n) | 2 |
| [okreni pri upisu](problem:0225#okretanje) | O(n) | O(1) | 1 |
| [okreći samo mali red](problem:0225#mali-i-veliki) | O(√n) u proseku | O(1) | 2 |
| [red u redu](problem:0225#red-u-redu) | O(1) | O(1) | n + 1 |

Prva dva samo premeštaju cenu sa jedne naredbe na drugu. Kad se n elemenata upiše pa skine, oba urade isto: n · (n − 1) / 2 premeštanja.

## Mali i veliki red

Treći način je zanimljiv i van ovog zadatka. Noviji elementi su u malom redu, i okreće se samo on. Stariji su u velikom i ne diraju se. Kad mali preraste koren velikog, veliki se nadoveže iza njega, i spojeni red postaje nov veliki.

```niz
mali | 6:čelo 5
veliki | 3:čelo 2 1
spojeni | {6}:čelo {5} 3 2 1
```

Spajanje ne zahteva okretanje: oba su obrnuta, i sve u malom je novije. Što je mali red veći, upisi su skuplji, a spajanja ređa. Koren je mesto gde se te dve cene izjednače. Koliko to vredi, vidi se prebrojavanjem:

```rust
/// Premeštanja pri n upisa zaredom, kad se okreće ceo red.
fn rotate_all(n: usize) -> usize {
    (0..n).sum()
}

/// Isto, sa malim i velikim redom.
fn small_and_large(n: usize) -> usize {
    let (mut small, mut large, mut moves) = (0, 0, 0);
    for _ in 0..n {
        moves += small; // okretanje malog
        small += 1;
        if small * small > large {
            moves += large; // veliki se nadovezuje
            (small, large) = (0, large + small);
        }
    }
    moves
}

assert_eq!((rotate_all(100), small_and_large(100)), (4_950, 882));
assert_eq!((rotate_all(3_000), small_and_large(3_000)), (4_498_500, 159_253));
```

## Zašto obrnuto ide lakše

Red od [dva steka](pojam:dva-steka) je O(1) u proseku, bez ikakvog korena. Razlog je što presipanje iz steka u stek **obrne** redosled, pa je jedno dovoljno. Presipanje iz reda u red ga ostavlja istim, i ništa se time ne dobija. To je zadatak [Implement Queue using Stacks](problem:0232#lenjo).

## Kada pomaže, a kada ne

U programu skoro nikad: ako ima reda, ima i steka, a u Rustu je stek običan [Vec](pojam:vec). Vredi zbog tri navike koje ostaju:

- **pravilo koje se održava**, umesto popravke na kraju. Svaki upis zatiče ispravno stanje i ostavlja ispravno stanje;
- **pitanje ko plaća**, upis ili čitanje. Isto se pita kod indeksa u bazi i kod keša;
- **mali deo uz veliki**, sa povremenim spajanjem, kad je izmena celine preskupa.

## Na šta paziti

- **Tačan broj premeštanja.** Koliko je elemenata bilo pre upisa, ni jedan više. Sa jednim više se novi vrati na kraj, a to se ne primeti dok je element samo jedan.
- **Ostale metode.** `VecDeque` ume da uzme i sa kraja, sa `pop_back`, pa je sam po sebi i stek. Ako je red zaista samo red (kanal između niti, red poruka na serveru), te metode nema.
- **`rotate_left`.** Kad je dozvoljen, radi isto okretanje u jednom pozivu.
