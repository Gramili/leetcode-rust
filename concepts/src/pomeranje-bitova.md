---
title: Bit shifts
serbian: Pomeranje bitova
summary: Operatori << i >> pomeraju binarni zapis ulevo i udesno, što je isto kao množenje i deljenje stepenom dvojke.
related: operacije-nad-bitovima, udvostrucavanje, checked-mul, unsigned-abs, bitmaska, shift-and, brzo-stepenovanje, leading-zeros-i-ilog2
docs: Operatori pomeranja (referenca) | https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
docs: u32::checked_shl | https://doc.rust-lang.org/std/primitive.u32.html#method.checked_shl
docs: u32::leading_zeros | https://doc.rust-lang.org/std/primitive.u32.html#method.leading_zeros
---
## Šta radi

`x << k` pomera zapis broja za k mesta ulevo i desno dopisuje nule. `x >> k` ga pomera udesno, a cifre koje pređu ivicu se gube.

```niz
x = 13        | 0 0 0 0 {1} {1} 0 {1}
x << 2 = 52   | 0 0 {1} {1} 0 {1} ~0 ~0
x >> 2 = 3    | ~0 ~0 0 0 0 0 {1} {1}
```

```rust
let x = 13_u8;
assert_eq!(x << 2, 52);
assert_eq!(x >> 2, 3);
```

## Veza sa množenjem i deljenjem

Dopisana nula u binarnom zapisu udvostručuje broj, kao što ga u dekadnom uvećava deset puta. Zato je `x << k` isto što i x · 2ᵏ, a `x >> k` isto što i x podeljeno sa 2ᵏ, bez ostatka.

```rust
for k in 0..5 {
    assert_eq!(13_u32 << k, 13 * 2_u32.pow(k));
    assert_eq!(13_u32 >> k, 13 / 2_u32.pow(k));
}
```

U zadatku [Divide Two Integers](problem:0029#bit_po_bit) su množenje i deljenje zabranjeni, a pomeranje nije. Tako se umnošci delioca dobijaju bez množenja.

## Desna strana je broj mesta

Pomeraj sme da bude bilo kog celobrojnog tipa, ali mora da bude **manji od broja bitova**. Za `u32` je dozvoljeno od 0 do 31. Veći pomeraj je greška. U probnom režimu program staje, a kad je pomeraj zapisan kao konstanta, prevodilac je prijavi odmah:

```rust,compile_fail
let x = 1_u32 << 32;
```

Kad pomeraj može da bude prevelik, postoji oblik koji vraća `Option`:

```rust
assert_eq!(1_u32.checked_shl(5), Some(32));
assert_eq!(1_u32.checked_shl(32), None);
```

## Bitovi koji ispadnu se ne prijavljuju

Ovo je najčešća zabluda. `checked_shl` proverava samo **pomeraj**, a ne i da li je rezultat ispravan umnožak. Jedinica koja pređe levu ivicu prosto nestane:

```rust
let x = 0b1100_0000_u8; // 192

assert_eq!(x << 1, 0b1000_0000);                // a ne 384
assert_eq!(x.checked_shl(1), Some(0b1000_0000)); // i dalje bez upozorenja
assert_eq!(x.checked_mul(2), None);              // množenje primeti
```

Da li ima mesta, saznaje se unapred, iz broja nula ispred prve jedinice:

```rust
let step = 7_u32;
let room = step.leading_zeros();

assert_eq!(room, 29);                  // 7 je 111, a mesta ima 32
assert_eq!((step << room) >> room, step); // ništa nije ispalo
```

Izabrano rešenje zadatka 29 računa baš to: `step.leading_zeros() - rest.leading_zeros()` je pomeraj koji prvu jedinicu delioca dovodi ispod prve jedinice deljenika.

## Druga mogućnost: pomeri onog drugog

Uslov `step << shift <= rest` može da prekorači opseg. Isto pitanje se postavlja i pomeranjem druge strane udesno, a tu nema šta da se izgubi na pogrešan način:

```rust
let (rest, step) = (100_u32, 7_u32);

for shift in 0..29 {
    assert_eq!(rest >> shift >= step, step << shift <= rest);
}
```

## Označeni brojevi

Za `i32` se pri pomeranju udesno levo ne dopisuje nula, nego znak. Negativan broj zato ostaje negativan:

```rust
assert_eq!(-8_i32 >> 1, -4);
assert_eq!((-8_i32 as u32) >> 1, 2_147_483_644); // bez znaka se dopisuje nula
```

Postoji razlika prema deljenju koja se lako previdi. Deljenje zaokružuje ka nuli, a pomeranje naniže:

```rust
assert_eq!(-7_i32 / 2, -3);
assert_eq!(-7_i32 >> 1, -4);
```

Za zadatak 29 je to razlog više da se računa bez znaka, a minus doda na kraju.

## Tip leve strane

Tip rezultata je tip **leve** strane. Za `1 << k` ga Rust određuje iz okoline, a ako nema traga, uzima `i32`. Za maske dalje od 31. mesta tip mora da se navede:

```rust
let mask = 1_u64 << 40;
assert_eq!(mask, 1_099_511_627_776);
```

## Redosled sa drugim operatorima

Pomeranje se izvršava posle sabiranja, a pre `&`, `^` i `|`:

```rust
let n = 5;
assert_eq!(1 << n - 1, 16);          // 1 << 4
assert_eq!((1 << n) - 1, 31);        // pet jedinica
assert_eq!(13 >> 2 & 1, (13 >> 2) & 1);
```

Kad god ima više od jednog operatora, zagrade su jeftinije od greške.

## Kada ne koristiti

Za obično množenje sa 2 ili 8 piši `*`. Kompajler ga sam pretvara u pomeranje, a `*` uz to u probnom režimu prijavi prekoračenje. Pomeranje je na mestu kad se radi o zapisu: pri čitanju bita, pravljenju maske i poravnavanju cifara.
