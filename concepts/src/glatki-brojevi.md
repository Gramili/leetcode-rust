---
title: Smooth numbers
serbian: Glatki brojevi
summary: Brojevi koji se rastavljaju samo na male proste činioce. Sa granicom 5 to su proizvodi dvojki, trojki i petica, koje LeetCode zove ružnim brojevima.
related: probno-deljenje, matematika, spajanje-sortiranih-nizova, faktorijel, modularna-aritmetika, najveci-zajednicki-delilac, binaryheap
---
## Šta su

Broj je **p-gladak** ako nijedan njegov prost činilac nije veći od p. Najčešća granica je 5, i tada su dozvoljeni samo 2, 3 i 5:

```niz
5-glatki   | {1} {2} {3} {4} {5} {6} {8} {9} {10} {12} {15}
nisu       | 7 11 13 14
zbog čega  | 7 11 13 7
```

Isti brojevi imaju više imena: Hamingovi brojevi u knjigama o programiranju, regularni brojevi u istoriji matematike, a **ružni brojevi** (ugly numbers) na LeetCode-u. Jedinica je među njima. Ona nema nijedan prost činilac, pa nema ni preveliki.

## Provera jednog broja

Dozvoljeni činioci se skidaju dok ih ima. Ako na kraju ostane 1, drugih činilaca nije ni bilo:

```rust
fn is_smooth(mut n: u64, primes: &[u64]) -> bool {
    if n == 0 {
        return false; // nula se deli svime, pa petlja ne bi stala
    }
    for &p in primes {
        while n % p == 0 {
            n /= p;
        }
    }
    n == 1
}

assert!(is_smooth(12, &[2, 3, 5]));
assert!(!is_smooth(14, &[2, 3, 5])); // ostane 7
assert!(is_smooth(14, &[2, 3, 5, 7]));
assert!(is_smooth(1, &[2, 3, 5]));
```

Broj ne mora da se rastavi do kraja, kao kod [probnog deljenja](pojam:probno-deljenje). Dovoljno je proveriti nekoliko unapred poznatih činilaca, i zato je posao mali i za ogroman broj. Obe varijante i treća, sa jednim jedinim deljenjem, stoje jedna pored druge u zadatku [Ugly Number](problem:0263#skidanje).

## Tri broja umesto jednog

Svaki 5-gladak broj je 2^a · 3^b · 5^c, i to na samo jedan način. Broj je zato isto što i trojka (a, b, c), a množenje brojeva je sabiranje trojki. Odatle slede dve korisne stvari:

- **x deli y** tačno kad nijedan izložilac u x nije veći od onog u y;
- svi glatki brojevi do neke granice su delioci jednog velikog, onog sa najvećim izložiocima.

```rust
// Najviše trojki i petica koje jedan i32 može da ima.
let all = 3_u64.pow(19) * 5_u64.pow(13);
assert!(3_u64.pow(20) > i32::MAX as u64 && 5_u64.pow(14) > i32::MAX as u64);

assert_eq!(all % (3 * 3 * 5), 0); // samo trojke i petice
assert_ne!(all % (3 * 7), 0); // sedmica nema para
```

## Koliko ih ima

Na početku su česti, a onda se naglo prorede:

| do | 5-glatkih |
|---|---|
| 100 | 34 |
| 1.000 | 86 |
| 10.000 | 175 |
| 1.000.000 | 507 |
| 2.147.483.647, najveći `i32` | 1.691 |

Razlog se vidi iz trojki. Ako je granica N, izložilac a ne prelazi log₂ N, b ne prelazi log₃ N, a c log₅ N. Broj trojki zato raste kao **treći stepen logaritma**, mnogo sporije od N. Prebrojati ih može i bez nabrajanja: za svaki par (b, c) se zna koliko dvojki još staje.

```rust
fn count(limit: u64) -> u32 {
    let mut total = 0;
    let mut fives = limit;
    while fives > 0 {
        let mut rest = fives;
        while rest > 0 {
            total += rest.ilog2() + 1; // 1, 2, 4, ... do rest
            rest /= 3;
        }
        fives /= 5;
    }
    total
}

assert_eq!(count(12), 10);
assert_eq!(count(100), 34);
assert_eq!(count(i32::MAX as u64), 1_691);
```

## Kako se nabrajaju po veličini

Tri petlje po izložiocima daju sve brojeve, ali izmešano. Redom po veličini se dobijaju iz jednog zapažanja: svaki osim jedinice je 2, 3 ili 5 puta neki **manji** gladak broj. Niz zato može da se pravi od samog sebe:

```rust
fn first(count: usize) -> Vec<u64> {
    let mut found = vec![1];
    let mut at = [0; 3]; // čiji je proizvod na redu, za svaki činilac
    while found.len() < count {
        let next = [2, 3, 5].iter().zip(at).map(|(p, i)| p * found[i]).min().unwrap();
        found.push(next);
        for (p, i) in [2, 3, 5].iter().zip(&mut at) {
            if p * found[*i] == next {
                *i += 1; // svaki koji je dao ovaj broj, a ne samo prvi
            }
        }
    }
    found
}

assert_eq!(first(11), [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15]);
```

To je [spajanje uređenih nizova](pojam:spajanje-sortiranih-nizova), samo što nizovi nastaju usput. Korak po korak: [Ugly Number II](problem:0264#tri_pokazivaca). Isti zadatak pokazuje i [hip](problem:0264#hip), i [prebrojavanje sa binarnom pretragom](problem:0264#prebrojavanje).

Kad spisak činilaca nije unapred poznat i ima ih mnogo, svaki dobija svoj pokazivač, a pitanje postaje kako brzo naći najmanji među tolikim kandidatima. To je zadatak [Super Ugly Number](problem:0313#drvo_pobednika).

## Gde se sreću u stvarnim programima

- **Dužina za brzu Furijeovu transformaciju.** FFT deli ulaz na jednake delove, pa je najbrži kad se dužina rastavlja na male činioce. Signal se zato dopuni nulama do prve glatke dužine. Biblioteke za to imaju gotovu funkciju, na primer `next_fast_len` u SciPy.
- **Podela bez ostatka.** Sat ima 60 minuta, a krug 360 stepeni. Oba broja su glatka i imaju mnogo delilaca, pa se lako dele na polovine, trećine, četvrtine i petine.
- **Konačan zapis razlomka.** 1/n ima konačno mnogo cifara u osnovi 60 tačno kad je n 5-gladak. U osnovi 10 su dozvoljeni samo 2 i 5, i zato je 1/3 beskonačan decimalan broj.

Prva glatka dužina od zadate naviše, bez biblioteke:

```rust
fn next_smooth(n: u64) -> u64 {
    let mut best = n.next_power_of_two(); // sigurno dovoljno
    let mut fives = 1;
    while fives < best {
        let mut x = fives;
        while x < best {
            // x puta najmanji stepen dvojke koji stigne do n
            best = best.min(x * n.div_ceil(x).next_power_of_two());
            x *= 3;
        }
        fives *= 5;
    }
    best
}

assert_eq!(next_smooth(1_000), 1_000); // 2³ · 5³
assert_eq!(next_smooth(1_025), 1_080); // stepen dvojke bi bio 2.048
assert_eq!(next_smooth(7), 8);
```

## Na šta paziti

- **Nula.** Deljiva je svakim brojem, pa petlja za skidanje činilaca nikad ne stane. Mora da se odbije unapred.
- **Negativni brojevi.** Definicija govori samo o pozitivnim.
- **Isti broj na dva načina.** 6 je i 2 · 3 i 3 · 2. Kod nabrajanja mora da se upiše jednom.
- **Prekoračenje.** Proizvod sa 5 izađe iz tipa pre samog broja koji se traži. Hip kandidate pravi unapred, pa mu treba širi tip.
- **Glatko nije isto što i deljivo sa 2, 3 ili 5.** Broj 14 je paran, a nije 5-gladak: pitanje je da li ima **još nešto**, a ne da li ima dozvoljeni činilac.
