---
title: Gray code
serbian: Grejov kod
summary: Redosled svih n-bitnih brojeva u kom se svaka dva susedna razlikuju u tačno jednom bitu.
related: binarni-zapis, operacije-nad-bitovima, podskupovi, bitmaska, trailing-zeros-i-count-ones, simetrija
---
## Šta je

Obično brojanje ponekad menja mnogo bitova odjednom. Od 7 do 8, to jest od `0111` do `1000`, promene se sva četiri. Grejov kod je drugačiji redosled istih brojeva, u kom se u svakom koraku promeni **samo jedan** bit:

```niz
obično      | 000 001 010 011 100 101 110 111
Grejov kod  | 000 001 011 010 110 111 101 100
bit koji se menja | _ 0 1 0 2 0 1 0
```

Svaki broj se pojavi tačno jednom. I poslednji se od prvog razlikuje u jednom bitu, pa niz može da se vrti u krug.

Ime nosi po Frenku Greju, koji ga je patentirao sredinom prošlog veka.

## Čemu služi

- **Merenje položaja.** Zamisli točak sa trakama koje čitač vidi kao bitove. Na granici dva polja neka traka se pročita kao staro, a neka kao novo stanje. Kod običnog brojanja tako može da ispadne potpuno pogrešan broj. Kod Grejovog se menja samo jedna traka, pa je pročitano ili staro ili novo polje, i ništa treće.
- **Nabrajanje podskupova.** Broj je [podskup](pojam:podskupovi) zapisan kao [bitmaska](pojam:bitmaska). Dva susedna podskupa se razlikuju u jednom elementu, pa se zbir ili neka druga osobina samo popravi, umesto da se računa iznova.
- **Zagonetke.** Hanojske kule i mehanička zagonetka sa prstenovima rešavaju se baš ovim redosledom.

## Formula

Broj na mestu `i` dobija se jednom operacijom:

```rust
fn gray(i: u32) -> u32 {
    i ^ (i >> 1)
}

let codes: Vec<u32> = (0..8).map(gray).collect();
assert_eq!(codes, [0b000, 0b001, 0b011, 0b010, 0b110, 0b111, 0b101, 0b100]);
```

Bit rezultata je 1 tamo gde se u broju `i` dva susedna bita razlikuju. Drugim rečima, Grejov kod pamti **promene** između bitova, a ne same bitove.

```niz
i = 5      | [1] [0] [1]
i >> 1     | 0 [1] [0]
XOR        | {1} {1} {1}
```

## Zašto se menja samo jedan bit

Kad se na `i` doda jedan, promeni se grupa bitova na kraju: nula postane jedinica, a sve jedinice iza nje postanu nule.

```niz
i = 11       | 1 (0) (1) (1)
i + 1 = 12   | 1 {1} {0} {0}
```

Promenjeni su svi bitovi od nekog mesta do kraja. Formula gleda **parove suseda**. Ako su se promenila oba člana para, odnos im je ostao isti: jednaki su i dalje jednaki, a različiti i dalje različiti. Odnos se menja samo na ivici grupe, gde se jedan član promenio, a viši od njega nije. Ivica je jedna, pa se i bit rezultata menja samo jedan.

Na desnom kraju druge ivice nema, jer najniži bit pripada samo jednom paru, onom sa bitom iznad sebe.

Koji se bit menja, zna se unapred. Ivica je na mestu najniže jedinice broja `i + 1`, a to je broj nula na njegovom kraju:

```rust
let gray = |i: u32| i ^ (i >> 1);
for i in 1..1000_u32 {
    let changed = gray(i - 1) ^ gray(i);
    assert_eq!(changed, 1 << i.trailing_zeros());
}
```

## Ogledalo

Isti niz može da se napravi i [udvostručavanjem](pojam:udvostrucavanje). Uzmi niz za n − 1 bitova, dopiši ga još jednom **unazad**, i drugoj polovini dodaj nov bit:

```niz
jedan bit  | 0 1
unazad, uz novi bit | 00 01 {11} {10}
opet  | 000 001 011 010 {110} {111} {101} {100}
```

```rust
let mut codes = vec![0_u32];
for bit in 0..3 {
    for i in (0..codes.len()).rev() {
        codes.push(codes[i] | 1 << bit);
    }
}
assert_eq!(codes, [0, 1, 3, 2, 6, 7, 5, 4]);
```

Unutar svake polovine se menja jedan bit, jer je to važilo i ranije. Na spoju stoje isti brojevi, koji se razlikuju samo u novom bitu. Zato se ovaj kod zove i **odraženi** (na engleskom *reflected*).

## Nazad na redni broj

Formula može da se obrne. Najviši bit je isti u oba zapisa, a svaki sledeći se dobija iz prethodnog:

```rust
fn index_of(code: u32) -> u32 {
    let mut i = code;
    // Svaki krug udvostruči broj bitova koji su već sabrani.
    for shift in [1, 2, 4, 8, 16] {
        i ^= i >> shift;
    }
    i
}

for i in 0..5000_u32 {
    assert_eq!(index_of(i ^ (i >> 1)), i);
}
```

Svaki bit rednog broja je XOR svih bitova koda od najvišeg do tog mesta. To su [prefiksni zbirovi](pojam:prefiksni-zbirovi), samo sa XOR umesto sabiranja.

## Nabrajanje podskupova, primer

Zbirovi svih podskupova, sa po jednim sabiranjem ili oduzimanjem za svaki:

```rust
let nums = [5, 9, 2];
let (mut mask, mut sum, mut sums) = (0_u32, 0, vec![0]);
for i in 1..1_u32 << nums.len() {
    let bit = i.trailing_zeros();
    mask ^= 1 << bit;
    let x = nums[bit as usize];
    // Element je upravo ušao ili upravo izašao.
    sum += if mask >> bit & 1 == 1 { x } else { -x };
    sums.push(sum);
}
assert_eq!(sums, [0, 5, 14, 9, 11, 16, 7, 2]);
```

## Na šta paziti

- **Ispravnih redosleda ima više.** Ovaj je najpoznatiji, ali nije jedini. Za dva bita je, na primer, i `00, 10, 11, 01` ispravan. Provera zato treba da ispituje pravila, a ne određen spisak.
- **Vrednosti ne rastu.** Dva susedna broja u Grejovom kodu ne moraju da budu blizu po veličini: u nizu iznad iza 2 dolazi 6.
- **Sa kodom se ne računa.** Da bi se dva položaja sabrala ili uporedila, prvo treba vratiti redni broj.
- **Prioritet operacija.** `i ^ i >> 1` u Rustu znači isto što i `i ^ (i >> 1)`, ali je sa zagradom jasnije.

## Gde se vidi na delu

Zadatak [Gray Code](problem:0089) prikazuje četiri puta do istog niza: [pohlepni izbor](problem:0089#pohlepno), [ogledalo](problem:0089#ogledalo), [jedan bit po koraku](problem:0089#jedan_bit) i [formulu](problem:0089#formula).
