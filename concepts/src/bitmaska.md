---
title: Bitmask
serbian: Bitmaska
summary: Mali skup zapisan kao jedan broj: element je bit, a unija, presek i komplement su po jedna naredba.
related: operacije-nad-bitovima, pomeranje-bitova, trailing-zeros-i-count-ones, direktno-adresiranje, hashset, vracanje-unazad, shift-and, n-dama, majersov-postupak, podskupovi, gosperov-postupak, dp-po-intervalima, dp-nad-podskupovima
---
## Čemu služi

Često treba pamtiti mali skup: koje su cifre već upotrebljene, koji su članovi niza izabrani, koji su uslovi ispunjeni. Ako mogućih elemenata ima najviše 64 (ili 128 sa `u128`), ceo skup staje u **jedan broj**. Bit na mestu k kaže da li je element k u skupu.

Takav broj se zove bitmaska, ili kraće maska. Skup cifara 2, 5 i 9 izgleda ovako ako cifri d pripada bit d − 1:

```niz
cifra | 9 8 7 6 5 4 3 2 1
bit | {1} 0 0 0 {1} 0 0 {1} 0
```

Krajnji desni bit ima najmanju težinu. Zato je cifra 1 desno, iako se niz obično crta sleva nadesno. Isti skup je broj `0b1_0001_0010`, ili 274.

## Operacije

Sve što se radi sa skupom ima svoju operaciju nad bitovima:

| Skup | Maska |
|---|---|
| prazan skup | `0` |
| svih n elemenata | `(1 << n) - 1` |
| skup sa samo jednim elementom k | `1 << k` |
| dodaj k | `set \|= 1 << k` |
| izbaci k | `set &= !(1 << k)` |
| ako je unutra izbaci, inače dodaj | `set ^= 1 << k` |
| da li je k unutra | `set & (1 << k) != 0` |
| unija | `a \| b` |
| presek | `a & b` |
| razlika | `a & !b` |
| koliko elemenata | `set.count_ones()` |

```rust
let digit = |d: u32| 1_u16 << (d - 1);

let row = digit(2) | digit(5) | digit(9);
let col = digit(5) | digit(7);

assert_eq!(row, 0b1_0001_0010);
assert!(row & digit(5) != 0); // 5 je u redu
assert!(row & digit(7) == 0); // 7 nije
assert_eq!(row & col, digit(5)); // presek
assert_eq!((row | col).count_ones(), 4); // unija ima četiri cifre
```

Cena ne zavisi od veličine skupa. Unija dva skupa od po šezdeset elemenata je jedna naredba, isto kao i unija dva prazna.

## Zašto je tačno

Operacije `|`, `&` i `^` rade na svakom bitu posebno, i bitovi ne utiču jedan na drugi. Bit k u `a | b` je 1 tačno onda kad je 1 bar u jednom od brojeva. To je od reči do reči definicija unije. Isto važi za presek i „i jedno i drugo“.

Sabiranje nema tu osobinu. Kad je bit već uključen, `+` prenosi jedinicu na susedni bit, pa se skup pokvari. Zato se dodaje sa `|=`, a ne sa `+=`.

## Komplement: šta nedostaje

Često se zna šta je **zabranjeno**, a treba ono što je dozvoljeno. Operator `!` okreće sve bitove:

```rust
const ALL: u16 = 0b1_1111_1111; // devet cifara

fn allowed(used: u16) -> u16 {
    ALL & !used
}

// Iskorišćene su sve osim 3 i 8.
assert_eq!(allowed(0b1_0111_1011), 0b0_1000_0100);
// Bez maske ALL bi ostalo i sedam viših bitova, koji ne znače ništa.
assert_eq!((!0b1_0111_1011_u16).count_ones(), 9);
```

`u16` ima 16 bitova, a cifara je devet. Višak se uvek skida sa `&`.

## Upotreba u pretrazi

Kod [vraćanja unazad](pojam:vracanje-unazad) skup se stalno menja i vraća. Maska je tu zgodna iz dva razloga.

**Povlačenje je besplatno.** Maska je običan broj koji se kopira. Svaki poziv može da dobije svoju, pa nema šta da se vraća. Ako se ipak menja na mestu, isti `^=` i dodaje i uklanja.

**Više pravila se spaja u jedno.** U zadatku [Sudoku Solver](problem:0037#najmanje_mogucnosti) unija maske reda, kolone i kvadrata odmah daje sve cifre koje ne smeju, a njen komplement one koje smeju.

## Svi podskupovi

Brojevi od 0 do 2ⁿ − 1 su tačno svi podskupovi skupa od n elemenata. Dovoljna je obična petlja:

```rust
/// Koliko podskupova ima dati zbir.
fn subsets_with_sum(nums: &[i32], target: i32) -> usize {
    (0..1_u32 << nums.len())
        .filter(|mask| {
            let sum: i32 = (0..nums.len())
                .filter(|i| mask & (1 << i) != 0)
                .map(|i| nums[i])
                .sum();
            sum == target
        })
        .count()
}

// 1 + 4, 2 + 3
assert_eq!(subsets_with_sum(&[1, 2, 3, 4], 5), 2);
```

Ovo je upotrebljivo do dvadesetak elemenata, jer se broj podskupova sa svakim novim udvostruči.

Maska može da bude i indeks tabele, pa se za svaki skup pamti jedan odgovor. To je [Bitmask DP](pojam:dp-nad-podskupovima).

## Kada ne pomaže

- **Elemenata ima mnogo ili nisu mali brojevi.** Za tekstove i velike brojeve služi [HashSet](pojam:hashset). Za hiljade malih brojeva može niz `bool`, kao kod [direktnog adresiranja](pojam:direktno-adresiranje).
- **Treba pamtiti koliko puta, a ne samo da li.** Jedan bit čuva samo da ili ne. Za „jednom“ i „bar dvaput“ dovoljne su dve maske. Za prave brojače treba niz.
- **Red u skupu je bitan.** Maska ne pamti kojim su redom elementi dodati.
- **Brzina nije problem, a čitljivost jeste.** Niz `[bool; 9]` je često jednako brz. U zadatku [Valid Sudoku](problem:0036#poredjenje) se to vidi iz merenja: razlika je pre svega u memoriji.

## Zamke

**Preuzak tip.** Devet elemenata ne staje u `u8`. Pomeranje za broj mesta koji je jednak širini tipa ili veći je greška. Kad se vidi pri prevođenju, program se i ne prevede:

```rust,compile_fail
let digit_nine: u8 = 1 << 8;
```

**Tip jedinice.** U `1 << k` jedinica je `i32` ako ništa drugo ne određuje tip. Za masku od 64 bita mora da piše `1_u64 << k`, inače pomeranje za 40 mesta izazove grešku.

**Pomeraj za jedan.** Cifre počinju od 1, a bitovi od 0. Jedan dogovor treba da važi svuda: ili bit d − 1, ili bit d uz neiskorišćen bit 0. Oba su ispravna, mešanje nije.

**Prioritet.** U Rustu `set & bit != 0` znači `(set & bit) != 0`. U jezicima C i Java isti zapis znači `set & (bit != 0)`. Pri prenosu koda između jezika zagrade nisu suvišne.

## Složenost

Dodavanje, provera, unija i presek su O(1), dok god skup staje u jedan broj. Prolaz kroz elemente traje onoliko koliko elemenata ima, a ne koliko ih je moguće. Kako se to radi opisuje stranica [trailing_zeros i count_ones](pojam:trailing-zeros-i-count-ones).

## Gde se vidi na delu

U zadatku [Valid Sudoku](problem:0036#bitmaske) maske redova, kolona i kvadrata prikazane su bit po bit, zajedno sa njihovom unijom. U zadatku [Sudoku Solver](problem:0037#sirenje_ogranicenja) dve maske po celini broje mesta za svih devet cifara odjednom.

U zadatku [N-Queens](problem:0051#bitmaske) tri maske opisuju zauzeta polja jednog reda, a dijagonale se za sledeći red samo pomere za jedan bit.

U zadatku [Maximum Product of Word Lengths](problem:0318#svi_parovi) svaka reč postaje skup od 26 bitova, pa je pitanje „imaju li dve reči zajedničko slovo“ jedan presek.

Iste maske slova odgovaraju i na drugo pitanje, da li je jedan skup sadržan u drugom. U zadatku [Keyboard Row](problem:0500#maske) se od slova reči oduzmu slova jednog reda tastature, pa je dovoljno pogledati da li je ostala nula.

Maska može da bude i skup zabranjenih mesta. U zadatku [Power of Four](problem:0342#parno_mesto) se dve zabrane spoje unijom, pa se obe proveravaju jednim presekom.

Skup može da bude i veći od jednog broja. U zadatku [Design Add and Search Words](problem:0211#skupovi) reči su podeljene u blokove od po 128, a za svako mesto i slovo maska kaže koje ga reči imaju. Presek nekoliko maski odjednom odbaci ceo blok.
