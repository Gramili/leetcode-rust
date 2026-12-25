---
title: partition_point
summary: Binarna pretraga koja vraća granicu, odnosno mesto od kog uslov prestaje da važi.
related: binarna-pretraga, isecak, ordering, sortiranje, binary-search, rotiran-niz, pretraga-bez-grananja, intervali, is-some-and-i-is-none-or, partition, najduzi-rastuci-podniz
docs: slice::partition_point | https://doc.rust-lang.org/std/primitive.slice.html#method.partition_point
docs: slice::binary_search | https://doc.rust-lang.org/std/primitive.slice.html#method.binary_search
---
## Šta je

`partition_point` je [binarna pretraga](pojam:binarna-pretraga) iz standardne biblioteke, ali sa drugačijim pitanjem. Ne pita gde je neka vrednost, nego **koliko elemenata sa početka zadovoljava uslov**.

```niz
x < 8 | {2} {3} {7} 8 11 15
mesto | 0 1 2 [3] 4 5
```

```rust
let nums = [2, 3, 7, 8, 11, 15];
assert_eq!(nums.partition_point(|&x| x < 8), 3);
```

Tri broja su manja od 8. Pošto su indeksi od nule, broj 3 je istovremeno i mesto prvog koji nije manji.

## Šta mora da važi

Niz mora da bude **podeljen** po tom uslovu: prvo svi za koje važi, pa svi za koje ne važi. Sortiran niz je podeljen za svaki uslov oblika `x < granica`, ali potpuna sortiranost nije neophodna:

```rust
// Prvo parni, pa neparni. Niz nije sortiran, ali je po uslovu podeljen.
let nums = [8, 2, 6, 5, 9, 1];
assert_eq!(nums.partition_point(|&x| x % 2 == 0), 3);
```

Ako podela ne postoji, neće biti ni greške ni upozorenja, samo besmislen rezultat. Provera bi tražila prolaz kroz ceo niz, a time bi se izgubila svrha.

## Krajevi nisu poseban slučaj

Rezultat je uvek između 0 i dužine niza, uključujući i nju:

```rust
let nums = [2, 3, 7];

assert_eq!(nums.partition_point(|&x| x < 1), 0);      // nijedan ne zadovoljava
assert_eq!(nums.partition_point(|&x| x < 100), 3);    // zadovoljavaju svi
assert_eq!([0_i32; 0].partition_point(|&x| x < 5), 0);
```

Važna posledica: rezultat **ne mora da bude ispravan indeks**. Kad uslov važi za sve, `nums[rezultat]` prekida program. Zato se koristi `get`, ili se prvo proveri dužina.

Dve pretrage sa različitim uslovom daju ceo opseg koji treba zameniti: [Insert Interval](problem:0057#dve_pretrage).

## Prvi i poslednji od jednakih

Razlika između `<` i `<=` određuje sa koje strane grupe jednakih staje granica:

```rust
let nums = [1, 4, 4, 4, 9];

let first = nums.partition_point(|&x| x < 4);
let after = nums.partition_point(|&x| x <= 4);

assert_eq!((first, after), (1, 4));
assert_eq!(after - first, 3);                // koliko ima četvorki
assert_eq!(&nums[first..after], [4, 4, 4]);
```

U drugim jezicima se ta dva poziva zovu *lower bound* i *upper bound*.

## Najbliža vrednost

Ako se traži broj najbliži datom, a njega samog možda nema, kandidati su samo dva: poslednji koji je manji i prvi koji nije. Svi levo od prvog su još manji, a svi desno od drugog još veći, dakle dalji.

```niz
traži se 9 | 2 5 (8) (12) 20
```

```rust
fn nearest(nums: &[i32], wanted: i32) -> Option<i32> {
    let at = nums.partition_point(|&x| x < wanted);
    // Isečak od najviše dva suseda. Na ivici ima jedan, a u praznom nizu nijedan.
    let around = &nums[at.saturating_sub(1)..nums.len().min(at + 1)];
    around.iter().copied().min_by_key(|x| x.abs_diff(wanted))
}

assert_eq!(nearest(&[2, 5, 8, 12, 20], 9), Some(8));
assert_eq!(nearest(&[2, 5, 8], 100), Some(8));
assert_eq!(nearest(&[2, 5, 8], -7), Some(2));
assert_eq!(nearest(&[], 1), None);
```

Upravo to radi [binarna pretraga u zadatku 16. 3Sum Closest](problem:0016#binarna_pretraga), za svaki par prva dva broja. Rastojanje se računa metodom [abs_diff](pojam:abs-diff).

## Razlika od `binary_search`

| | `binary_search(&x)` | `partition_point(uslov)` |
|---|---|---|
| Pitanje | gde je x | gde uslov prestaje da važi |
| Rezultat | `Ok(mesto)` ili `Err(mesto)` | mesto |
| Kad ima jednakih | bilo koji od njih | uvek ista granica |
| Uslov po izboru | preko `binary_search_by` | neposredno |

```rust
let nums = [2, 3, 7];
assert_eq!(nums.binary_search(&3), Ok(1));
assert_eq!(nums.binary_search(&5), Err(2));    // nema ga; ovde bi stajao
assert_eq!(nums.partition_point(|&x| x < 5), 2);
```

Kad je bitno samo da li vrednost postoji, `binary_search` je prirodniji. Kad je bitna granica, `partition_point` je kraći i određeniji.

## Rad na delu niza

Metoda pripada [isečku](pojam:isecak), pa može da se pozove i na delu niza. Rezultat se tada broji **od početka isečka**:

```rust
let nums = [1, 4, 6, 9, 12];
let rest = &nums[2..];

let at = rest.partition_point(|&x| x < 9);
assert_eq!(at, 1);                // u isečku
assert_eq!(nums[2 + at], 9);      // u celom nizu
```

Zaboravljeno dodavanje početka je česta greška.

Tako se rešava i [Find First and Last Position](problem:0034#dve_granice).

## Cena

Najviše oko log₂ n poziva uslova: za milion elemenata oko dvadeset. To se isplati kad se pretražuje više puta. Za jedno pitanje nad nesortiranim nizom jeftiniji je običan prolaz, jer samo sortiranje košta više od njega. A kad se granica od pitanja do pitanja pomera samo u jednom smeru, [dva pokazivača](pojam:dva-pokazivaca) ne moraju uopšte da pretražuju.

Kad je granica verovatno blizu, pretraga se prvo suzi skokovima koji se udvostručuju, i to je [eksponencijalna pretraga](pojam:eksponencijalna-pretraga). Primer je zadatak [Remove Duplicates](problem:0026#skokovi).
