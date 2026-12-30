---
title: Alias method
serbian: Izbor po težini u stalnom vremenu
summary: Težine se jednom prerasporede u stupce iste visine, sa najviše dva vlasnika po stupcu. Posle toga je svaki izbor po težini jedan slučajan indeks i jedno poređenje.
related: inverzna-raspodela, slucajni-brojevi, rezervoarsko-uzorkovanje, prefiksni-zbirovi, fenvikovo-stablo, partition, while-let
---
## Problem

Server A treba da dobije 1 zahtev od deset, B njih 3, a C ostalih 6. Bira se nasumice, veoma mnogo puta, a težine se ne menjaju.

Uobičajen put su [zbirovi od početka i binarna pretraga](pojam:inverzna-raspodela): O(log n) po izboru. Za nekoliko desetina težina je to sasvim dovoljno. Alias method izbor svodi na O(1), ma koliko težina bilo.

## Ideja

Kad bi sve težine bile iste, izbor bi bio običan slučajan indeks. Zato ih treba **napraviti istim**. Zamisli stupce čija je visina težina. Neki su iznad proseka, a neki ispod. Višak sa visokih se preseče i stavi na niske, dok svi ne budu tačno prosečni.

Ključno je da se to uvek može uraditi tako da u svakom stupcu budu **najviše dva** vlasnika: svoj, dole, i jedan tuđi, gore.

Da ne bi bilo razlomaka, svaka težina se pomnoži brojem stubaca. Za 1, 3 i 6 to je 3, 9 i 18, a visina stupca je zbir težina, 10:

```niz
težine puta 3 | (3) (9) [18]
A dobije 7 od C | {3+7} (9) [11]
B dobije 1 od C | {3+7} {9+1} {10}
```

## Zašto uvek uspe

Zbir svih delova je tačno n · visina. Dok nekom stupcu fali, neki drugi mora da ima bar prosek. Taj ima bar celu visinu, a fali manje od cele visine, pa **sam** popunjava ceo nedostatak. Popunjen stubac se više ne dira. Svaki korak zauvek završi jedan stubac, pa ih je manje od n, i priprema je O(n).

Ko je dao, posle toga možda i sam padne ispod proseka. Tada pređe među one kojima fali, i njega popuni neko drugi.

## Kod

```rust
/// U stupcu i donji deo, visine own, je njegov, a ostatak pripada other.
struct Column {
    own: u64,
    other: usize,
}

fn columns(weights: &[u64]) -> (Vec<Column>, u64) {
    let n = weights.len();
    let height: u64 = weights.iter().sum();
    let mut left: Vec<u64> = weights.iter().map(|w| w * n as u64).collect();
    let mut columns: Vec<Column> =
        (0..n).map(|i| Column { own: height, other: i }).collect();

    let (mut small, mut large): (Vec<usize>, Vec<usize>) =
        (0..n).partition(|&i| left[i] < height);
    while let Some(i) = small.pop() {
        let rich = *large.last().expect("neko ima bar prosek");
        columns[i] = Column { own: left[i], other: rich };
        left[rich] -= height - left[i];
        if left[rich] < height {
            large.pop();
            small.push(rich);
        }
    }
    (columns, height)
}

/// Stubac i visina u njemu su slučajni, i to je sve što izbor traži.
fn pick(columns: &[Column], column: usize, level: u64) -> usize {
    let c = &columns[column];
    if level < c.own { column } else { c.other }
}

let (table, height) = columns(&[1, 3, 6]);
assert_eq!(height, 10);

// Svih 3 · 10 ishoda, svaki sa istom šansom.
let mut times = [0; 3];
for column in 0..3 {
    for level in 0..height {
        times[pick(&table, column, level)] += 1;
    }
}
assert_eq!(times, [3, 9, 18]); // tačno 1 : 3 : 6
```

Provera ne uzima uzorak, nego prolazi sve ishode, pa nema ni tolerancije.

## Jedan slučajan broj je dovoljan

Stubac i visina mogu da se izvuku odvojeno, ali i iz istog broja. Slučajan razlomak od 0 do 1 se pomnoži brojem stubaca: ceo deo je stupac, a ono iza zareza je ponovo slučajan razlomak, za visinu. Kako to izgleda sa 64 bita, bez decimalnih brojeva, vidi se u zadatku [Random Point in Non-overlapping Rectangles](problem:0497#alias).

## Prema drugim načinima

| | priprema | izbor | promena jedne težine |
|---|---|---|---|
| redom oduzimanje | ništa | O(n) | O(1) |
| [zbirovi i pretraga](pojam:inverzna-raspodela) | O(n) | O(log n) | O(n) |
| [Fenwick tree](pojam:fenvikovo-stablo) | O(n) | O(log n) | O(log n) |
| Alias method | O(n) | O(1) | O(n), sve iznova |
| [rezervoar](pojam:rezervoarsko-uzorkovanje) | ništa | O(n), sa n slučajnih brojeva | O(1) |

## Kada ne pomaže

- **Težina je malo.** Pretraga kroz deset zbirova je nekoliko poređenja. Razlika se jedva meri, a kod je osetno duži.
- **Izbora je malo.** Priprema je nekoliko puta skuplja od pravljenja zbirova, pa treba dosta izbora da se vrati.
- **Težine se menjaju.** Jedna promena pomeri prosek, a sa njim i sve stupce.
- **Redosled je važan.** Zbirovi od početka čuvaju red vrednosti, pa umeju da odgovore i na „koliko je ispred“. Ovde se red izgubi.

## Zamke

- **Decimalni brojevi.** Mnogi zapisi rade sa verovatnoćama i prosekom 1. Zbog zaokruživanja jedna od dve gomile ostane neprazna kad se druga potroši, i te ostatke treba proglasiti punima. Sa celim brojevima ostatka nema, ali proizvod zbira i broja težina mora da stane u tip.
- **Izgubljen vlasnik.** U stupcu mora da piše **ko** je dao deo, a ne samo da je popunjen.
- **Znak na granici.** Visine idu od 0, pa je svoj deo `level < own`. Sa `<=` svako dobije po jedan ishod previše.
