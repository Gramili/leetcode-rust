---
title: Heap's algorithm
serbian: Hipov algoritam
summary: Obilazak svih redosleda u kom se svaki sledeći dobija jednom jedinom zamenom, bez vraćanja unazad.
related: permutacije, vracanje-unazad, izmena-u-mestu, faktorijel, swap-i-reverse, leksikografski-poredak
---
## Čemu služi

Niz od n različitih elemenata ima n! [redosleda](pojam:permutacije). Hipov algoritam ih obiđe sve, a od jednog do drugog stiže **jednom zamenom dva elementa**. Manje od toga ne može, jer se dva različita redosleda razlikuju na bar dva mesta.

Objavio ga je B. R. Hip (B. R. Heap) 1963. godine. Ime nema veze sa hipom, strukturom podataka, iako se na engleskom oba zovu *heap*.

```niz
polazni        | 1 2 3
zamena 0 i 1   | (2) (1) 3
zamena 0 i 2   | (3) 1 (2)
zamena 0 i 1   | (1) (3) 2
zamena 0 i 2   | (2) 3 (1)
zamena 0 i 1   | (3) (2) 1
```

## Od manjeg dela ka većem

Posmatra se početak niza dužine k. Da bi se obišli svi njegovi redosledi, na njegovo poslednje mesto treba dovesti svaki od k elemenata, i svaki put obići sve redoslede prvih k − 1 mesta.

To je isto kao kod [vraćanja unazad](pojam:vracanje-unazad). Razlika je u tome što se ovde posle obilaska ništa ne vraća na staro. Niz ostane ispremeštan, pa pravilo zamene mora to da uzme u obzir.

## Pravilo o parnosti

Neka je `i` poslednje mesto dela, brojano od nule. Dok se obilazi njegovih i + 1 elemenata, zamena se radi `i` puta:

- ako je `i` **neparno**, menja se redom sa mestima 0, 1, 2, …
- ako je `i` **parno**, menja se uvek sa mestom 0.

Razlog je u tome kako deo levo od mesta `i` izgleda pošto je obišao sve svoje redoslede. Dužina tog dela je baš `i`:

```niz
dužina 3, pre    | 1 2 3
dužina 3, posle  | (3) 2 (1)
dužina 4, pre    | 1 2 3 4
dužina 4, posle  | (2) (3) (4) (1)
dužina 5, pre    | 1 2 3 4 5
dužina 5, posle  | (5) 2 3 4 (1)
```

**Neparna dužina** zameni samo krajeve. Ostali stoje gde su bili, pa ih treba uzimati redom, sa sve daljih mesta.

**Parna dužina** se cela ispremešta. Zajedno sa zamenom sa mesta 0, taj raspored pomera elemente u krug: svaki od i + 1 elemenata redom prođe kroz mesto `i`. Zato je uvek dobro isto mesto.

## Kod

Rekurzija može da se zameni brojačima. Brojač `turns[i]` kaže koliko je zamena mesto `i` već uradilo:

```rust
fn heap_orders(mut items: Vec<i32>) -> Vec<Vec<i32>> {
    let n = items.len();
    let mut found = vec![items.clone()];
    let mut turns = vec![0; n];
    let mut i = 1;
    while i < n {
        if turns[i] == i {
            turns[i] = 0; // ovo mesto je videlo sve: pređi na sledeće
            i += 1;
            continue;
        }
        let from = if i % 2 == 1 { turns[i] } else { 0 };
        items.swap(from, i);
        found.push(items.clone());
        turns[i] += 1;
        i = 1; // sve levo od mesta i se vrti ispočetka
    }
    found
}

let all = heap_orders(vec![1, 2, 3, 4]);
assert_eq!(all.len(), 24);
assert_eq!(all[23], [2, 3, 4, 1]);

// Svi su različiti.
let mut sorted = all.clone();
sorted.sort_unstable();
sorted.dedup();
assert_eq!(sorted.len(), 24);

// Svaka dva uzastopna se razlikuju na tačno dva mesta.
for pair in all.windows(2) {
    let moved = pair[0].iter().zip(&pair[1]).filter(|(a, b)| a != b);
    assert_eq!(moved.count(), 2);
}
```

Brojači rade kao brojčanik na kilometar-satu. Mesto 1 se okreće najbrže, a kad se neko mesto iscrpi, vraća se na nulu i pomeri se sledeće.

## Na delu

U zadatku [Permutations](problem:0046#hip) se vidi svaki korak, uz brojače ispod niza. Na stranici sa [poređenjem](problem:0046#poredjenje) su i brojke: posao između dva redosleda je toliko mali da najveći deo vremena odlazi na upis rezultata.

## Složenost

Zamena ima tačno n! − 1. Na jedno vraćanje brojača na nulu dođe u proseku više zamena, pa je prelaz na sledeći redosled **u proseku O(1)**. Ako se svaki redosled i kopira, ukupno je O(n · n!), a to je veličina samog rezultata.

Dodatna memorija je O(n), za brojače ili za rekurziju.

## Kada nije pravi izbor

- **Ima jednakih elemenata.** Algoritam gleda mesta, a ne vrednosti, pa bi isti redosled izašao više puta. Tada je bolji prelaz na sledeći redosled po veličini, kao u zadatku [Permutations II](problem:0047#sledeci).
- **Važan je poredak rezultata.** Ovde nema nikakvo očigledno pravilo. Za [rečnički poredak](pojam:leksikografski-poredak) je potreban drugi postupak.
- **Postoje uslovi koji rano isključuju redoslede.** Ovaj obilazak ne gradi redosled sleva nadesno, pa nema grane koja bi mogla da se preskoči. [Odsecanje](pojam:odsecanje) traži vraćanje unazad.

## Zamke

- **Parnost po mestu ili po dužini.** U mnogim opisima se broji od jedan ili se gleda dužina dela, pa uslov izgleda obrnuto. Ako se samo prepiše, greška se lako provuče.
- **Provera na premalom nizu.** Sa pogrešnim pravilom „uvek sa mesta 0“ je za tri elementa sve tačno, a tek za četiri nedostaju redosledi:

```rust
use std::collections::HashSet;

fn always_first(n: usize) -> usize {
    let mut items: Vec<usize> = (0..n).collect();
    let mut seen = HashSet::from([items.clone()]);
    let mut turns = vec![0; n];
    let mut i = 1;
    while i < n {
        if turns[i] == i {
            turns[i] = 0;
            i += 1;
            continue;
        }
        items.swap(0, i); // pogrešno za neparna mesta od 3 nadalje
        seen.insert(items.clone());
        turns[i] += 1;
        i = 1;
    }
    seen.len()
}

assert_eq!(always_first(3), 6); // izgleda ispravno
assert_eq!(always_first(4), 18); // a treba 24
```

- **Suvišne zamene.** Česta rekurzivna verzija zameni i posle poslednjeg kruga. Redosledi su i tada svi tu, ali zamena ima više od n! − 1, i uzastopni redosledi se više ne razlikuju uvek na samo dva mesta.
