---
title: Longest increasing subsequence
serbian: Najduži rastući podniz
summary: Najviše članova koji mogu da ostanu u nizu tako da svaki bude veći od prethodnog. Sa nizom repova i binarnom pretragom rešava se u O(n log n).
related: podniz, binarna-pretraga, partition-point, dinamicko-programiranje, pareto-front, sortiranje, pohlepni-izbor
---
## Šta se traži

Iz niza se briše što manje članova, a ono što ostane mora da raste. Članovi ne moraju da budu susedni, ali redosled mora da ostane isti. To je [podniz](pojam:podniz), sa dodatnim uslovom.

```niz
niz                 | 4 10 5 3 8 9 1
najduži rastući     | {4} ~10 {5} ~3 {8} {9} ~1
uzimanje redom      | (4) (10) ~5 ~3 ~8 ~9 ~1
```

Treći red pokazuje zašto se ne može ići redom i uzimati svaki veći broj. Desetka uzeta rano zatvori put brojevima 5, 8 i 9.

## Prvi postupak: po poslednjem članu

Za svako mesto se računa dužina najdužeg rastućeg podniza koji se **tu završava**. To je najveća takva dužina među ranijim manjim brojevima, uvećana za jedan.

```niz
niz                | 4 10 5 3 8 9 1
dužina do tu       | 1 2 2 1 3 {4} 1
```

Ovo je [dinamičko programiranje](pojam:dinamicko-programiranje), u O(n²). Odgovor je najveća dužina, a ne poslednja.

## Drugi postupak: repovi

Od dva podniza iste dužine bolji je onaj koji se završava manjim brojem, jer sve što može da nastavi drugi može i on. Zato je za svaku dužinu dovoljno pamtiti **najmanji mogući kraj**. Ti krajevi se zovu repovi.

Za svaki novi broj x:

1. nađi prvi rep koji nije manji od x;
2. ako postoji, zameni ga sa x;
3. ako ne postoji, dodaj x na kraj: najduži podniz je porastao.

```niz
posle 4    | [4]
posle 10   | 4 [10]
posle 5    | 4 [5]
posle 3    | [3] 5
posle 8    | 3 5 [8]
posle 9    | 3 5 8 [9]
posle 1    | [1] 5 8 9
```

```rust
fn length_of_lis(nums: &[i32]) -> usize {
    let mut tails: Vec<i32> = Vec::new();
    for &x in nums {
        let at = tails.partition_point(|&tail| tail < x);
        if at == tails.len() {
            tails.push(x);
        } else {
            tails[at] = x;
        }
    }
    tails.len()
}

assert_eq!(length_of_lis(&[4, 10, 5, 3, 8, 9, 1]), 4);
assert_eq!(length_of_lis(&[7, 7, 7]), 1);
assert_eq!(length_of_lis(&[]), 0);
```

## Zašto sme binarna pretraga

Repovi su uvek strogo uređeni. Ako se podniz dužine 3 završava brojem 8, bez poslednjeg člana je to podniz dužine 2 koji se završava manjim brojem. Zato je rep dužine 2 manji od 8.

Upis to ne kvari: x dolazi na mesto prvog repa koji nije manji od njega, pa je levo sve manje, a desno sve veće od starog repa, dakle i od x. [`partition_point`](pojam:partition-point) nalazi to mesto u O(log n).

Korak po korak: [Longest Increasing Subsequence](problem:0300#repovi).

## Repovi nisu podniz

Na kraju u primeru stoji 1, 5, 8, 9. Takvog podniza u nizu nema, jer jedinica stiže poslednja. Tačna je samo **dužina**.

Kad treba i sam podniz, pamte se mesta: za svaki rep gde stoji, a za svaki broj ko mu je prethodnik.

```rust
/// Mesta članova jednog najdužeg strogo rastućeg podniza.
fn longest_positions(nums: &[i32]) -> Vec<usize> {
    let mut tails: Vec<usize> = Vec::new(); // mesta, ne vrednosti
    let mut before = vec![None; nums.len()];
    for (i, &x) in nums.iter().enumerate() {
        let at = tails.partition_point(|&t| nums[t] < x);
        // prethodnik je sadašnji rep za jedan kraće dužine
        before[i] = at.checked_sub(1).map(|k| tails[k]);
        if at == tails.len() {
            tails.push(i);
        } else {
            tails[at] = i;
        }
    }
    let mut path = Vec::new();
    let mut now = tails.last().copied();
    while let Some(i) = now {
        path.push(i);
        now = before[i];
    }
    path.reverse();
    path
}

let nums = [4, 10, 5, 3, 8, 9, 1];
let kept = longest_positions(&nums);
assert_eq!(kept, [0, 2, 4, 5]); // 4, 5, 8, 9
```

Prethodnik se pamti u trenutku upisa. Kasnije se rep može zameniti, ali to već zapisane veze ne menja.

## Strogo rastući ili neopadajući

Razlika je u jednom znaku. Kad jednaki brojevi smeju jedan za drugim, traži se prvi rep koji je **veći** od x:

```rust
fn longest(nums: &[i32], equal_allowed: bool) -> usize {
    let mut tails: Vec<i32> = Vec::new();
    for &x in nums {
        let goes_on = |&t: &i32| t < x || equal_allowed && t == x;
        let at = tails.partition_point(goes_on);
        match tails.get_mut(at) {
            Some(tail) => *tail = x,
            None => tails.push(x),
        }
    }
    tails.len()
}

assert_eq!(longest(&[1, 3, 3, 3, 5], false), 3);
assert_eq!(longest(&[1, 3, 3, 3, 5], true), 5);
```

Najduži **opadajući** podniz se dobija istim kodom kad se brojevima okrene znak, ili kad se niz pročita unazad.

## Dva uslova odjednom

Koverta staje u drugu samo ako je i uža i niža. Koliko ih najviše može da stane jedna u drugu?

Koverte se urede po širini, pa se traži najduži rastući podniz visina. Zamka su jednake širine: dve koverte iste širine ne smeju obe da uđu. Zato se među jednakim širinama visine urede **opadajuće**, pa rastući podniz može da uzme najviše jednu.

```rust
use std::cmp::Reverse;

fn nested(mut envelopes: Vec<(i32, i32)>) -> usize {
    envelopes.sort_unstable_by_key(|&(w, h)| (w, Reverse(h)));
    let mut tails: Vec<i32> = Vec::new();
    for (_, h) in envelopes {
        let at = tails.partition_point(|&tail| tail < h);
        match tails.get_mut(at) {
            Some(tail) => *tail = h,
            None => tails.push(h),
        }
    }
    tails.len()
}

assert_eq!(nested(vec![(5, 4), (6, 4), (6, 7), (2, 3)]), 3);
assert_eq!(nested(vec![(1, 1), (1, 2), (1, 3)]), 1);
```

Dokaz da je to isto pitanje, i primer u kom rastuće visine daju pogrešan odgovor: [Russian Doll Envelopes](problem:0354#repovi).

Za tri i više uslova ovaj trik ne radi. Ostaje O(n²) tabela.

## Gde se sreće

**Najmanje premeštanja.** Spisak treba dovesti u nov redosled. Stavke koje su već u dobrom međusobnom redosledu ostaju na mestu, a sve ostale se premeštaju. Najviše njih može da ostane baš onoliko koliko je dug najduži rastući podniz njihovih novih mesta:

```rust
fn longest(nums: &[usize]) -> usize {
    let mut tails: Vec<usize> = Vec::new();
    for &x in nums {
        let at = tails.partition_point(|&tail| tail < x);
        match tails.get_mut(at) {
            Some(tail) => *tail = x,
            None => tails.push(x),
        }
    }
    tails.len()
}

let old = ["a", "b", "c", "d", "e"];
let new = ["e", "a", "b", "c", "d"];
let places: Vec<usize> = old
    .iter()
    .map(|x| new.iter().position(|y| x == y).unwrap())
    .collect();
assert_eq!(places, [1, 2, 3, 4, 0]);
assert_eq!(old.len() - longest(&places), 1); // premešta se samo e
```

Poređenje mesto po mesto bi ovde reklo da se svih pet stavki promenilo.

**Koliko je niz neuređen.** Razlika između dužine niza i dužine najdužeg neopadajućeg podniza je najmanji broj članova koje treba izbaciti da ostatak bude uređen.

## Kada repovi ne važe

Postupak se oslanja na to da je manji kraj uvek bolji. Kad uslov između članova nije uređenje, najboljeg kraja nema:

- svaki sledeći broj mora da bude deljiv prethodnim;
- razlika susednih mora da bude najviše k;
- traži se najveći **zbir**, a ne najveća dužina;
- traži se **broj** najdužih podnizova.

Tabela po poslednjem članu radi u svim ovim slučajevima. Za neke postoji i brži oblik, sa stablom nad vrednostima.

## Složenost

| Postupak | Vreme | Memorija |
|---|---|---|
| svi podnizovi | O(2ⁿ) | O(n) |
| po poslednjem članu | O(n²) | O(n) |
| repovi | O(n log k), gde je k odgovor | O(k), a sa podnizom O(n) |

Repovi su kratki, pa kratak niz ne traži drugi postupak. Ako im se memorija uzme odjednom, sa `Vec::with_capacity`, ni tada ne zaostaju za tabelom; brojke su u [poređenju](problem:0300#poredjenje).

## Zamke

- **Vraćanje niza repova kao rešenja.** Dužina je tačna, sadržaj nije.
- **`<` umesto `<=`, ili obrnuto.** Greška se vidi samo na nizu sa jednakim brojevima.
- **Poslednja dužina umesto najveće** kod prvog postupka.
