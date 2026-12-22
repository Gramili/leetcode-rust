---
title: try_from
summary: Pretvara broj u drugi tip samo ako staje, a inače vraća grešku umesto pogrešnog broja.
related: i64-from, checked-mul, let-else, unsigned-abs, min-max, parse
docs: TryFrom::try_from | https://doc.rust-lang.org/std/convert/trait.TryFrom.html#tymethod.try_from
---
## Šta radi

Celi tipovi imaju različite opsege, pa ne može svaki broj da pređe iz jednog u drugi. `usize::try_from(x)` proveri da li `x` staje, i vraća `Result`: `Ok` sa brojem, ili `Err`.

```rust
assert_eq!(usize::try_from(7_i32), Ok(7));
assert!(usize::try_from(-7_i32).is_err());

assert_eq!(u8::try_from(255_i32), Ok(255));
assert!(u8::try_from(256_i32).is_err());
```

## Zašto ne as

Operator `as` uvek uspe, i kad broj ne staje. Tada ga tiho promeni:

```rust
assert_eq!(-1_i32 as u8, 255);
assert_eq!(300_i32 as u8, 44);
assert_eq!(-1_i32 as usize, usize::MAX);
```

Poslednji red je posebno nezgodan. Negativan broj upotrebljen kao mesto u nizu postane ogromno mesto, pa se program prekine daleko od prave greške. Ako se sa takvim brojem prvo računa, greška ne mora ni da se vidi.

## Tri načina pretvaranja

| | Kada | Šta vraća |
|---|---|---|
| [`i64::from(x)`](pojam:i64-from) | uvek staje, na primer `i32` u `i64` | sam broj |
| `usize::try_from(x)` | možda ne staje | `Result` |
| `x as usize` | već znaš da staje, ili želiš odsecanje | sam broj, možda izmenjen |

Prevodilac ne dozvoljava `usize::from(x)` za `i32`, jer pretvaranje ne uspeva uvek:

```rust,compile_fail
let place = usize::from(7_i32);
```

## Dva posla u jednom

Kad je negativan broj nešto što treba preskočiti, `try_from` istovremeno i proverava i pretvara. Uz [let … else](pojam:let-else) ostatak petlje radi sa već ispravnim brojem:

```rust
fn count_small(numbers: &[i32], limit: usize) -> Vec<usize> {
    let mut counts = vec![0; limit];
    for &x in numbers {
        // Negativni otpadaju ovde, a preveliki u get_mut.
        let Ok(value) = usize::try_from(x) else {
            continue;
        };
        if let Some(count) = counts.get_mut(value) {
            *count += 1;
        }
    }
    counts
}

assert_eq!(count_small(&[2, -5, 0, 2, 900], 3), [1, 0, 2]);
```

Tako je napisana tabela viđenih brojeva u zadatku [First Missing Positive](problem:0041#tabela).

Ako se neuspeh računa kao poznata vrednost, zgodne su metode za `Result`:

```rust
assert_eq!(u8::try_from(300_i32).unwrap_or(u8::MAX), 255);
assert_eq!(usize::try_from(-3_i32).ok(), None);
```

## try_into

Ista stvar može da se napiše i obrnuto, kao metoda polaznog broja. Tip tada mora da se vidi iz okoline:

```rust
let place: Result<usize, _> = 12_i32.try_into();
assert_eq!(place, Ok(12));
```

`try_from` je obično čitljiviji, jer odredišni tip piše na početku.

## Nije samo za brojeve

`TryFrom` je osobina, pa je imaju i drugi tipovi. Česta je upotreba za isečak koji treba da postane niz poznate dužine:

```rust
let numbers = vec![1, 2, 3];
let triple = <[i32; 3]>::try_from(numbers.as_slice());
assert_eq!(triple.unwrap(), [1, 2, 3]);
assert!(<[i32; 2]>::try_from(numbers.as_slice()).is_err());
```

Radi i za izmenjivu pozajmicu: deo većeg niza postane `&mut [T; N]`, bez kopiranja, pa se može dati funkciji koja traži baš toliko mesta. Tako u [Read N Characters Given Read4](problem:0157#direktno) `read4` piše pravo u odredište:

```rust
let mut buf = [0u8; 10];
let chunk: &mut [u8; 4] = (&mut buf[2..6]).try_into().unwrap();
chunk.fill(7);
assert_eq!(buf, [0, 0, 7, 7, 7, 7, 0, 0, 0, 0]);
```

## Na šta paziti

- **`unwrap` prekida program.** Ima smisla samo kad je neuspeh greška u samom programu. Za podatke spolja obradi `Err`.
- **Decimalni brojevi.** `i32::try_from(2.5)` ne postoji. Za njih ostaje `as`, koji odseca decimale i zadržava rezultat u granicama tipa.
- **Cena je mala.** To je jedno poređenje. Kad je opseg već proveren, prevodilac ga često i ukloni, pa brzina retko opravdava `as`.
