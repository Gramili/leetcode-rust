---
title: div_euclid
summary: Celobrojno deljenje koje sa pozitivnim deliocem uvek zaokružuje naniže, i za negativne brojeve. Par mu je rem_euclid, ostatak koji nikad nije negativan.
related: modularna-aritmetika, digitalni-koren, kante-po-vrednosti, matematika, abs-diff, ciklus-i-korak, try-from
docs: i32::div_euclid | https://doc.rust-lang.org/std/primitive.i32.html#method.div_euclid
docs: i32::rem_euclid | https://doc.rust-lang.org/std/primitive.i32.html#method.rem_euclid
docs: Aritmetički operatori | https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
---
## Šta radi

Kad se −7 podeli sa 4, tačan rezultat je −1,75. Ceo broj mora da se zaokruži, a mogućnosti su dve: −1 ili −2. Operator `/` u Rustu bira −1, jer odseca decimale, to jest ide **ka nuli**. `div_euclid` sa pozitivnim deliocem bira −2, jer ide **naniže**.

```rust
assert_eq!(-7 / 4, -1);
assert_eq!((-7_i32).div_euclid(4), -2);

// Za brojeve koji nisu negativni razlike nema.
assert_eq!(7 / 4, 1);
assert_eq!(7_i32.div_euclid(4), 1);
```

Uz svako deljenje ide i njegov ostatak. `%` ide uz `/`, pa ostatak ima znak deljenika. `rem_euclid` ide uz `div_euclid` i uvek je od 0 do delioca manje jedan:

```rust
assert_eq!(-7 % 4, -3);
assert_eq!((-7_i32).rem_euclid(4), 1);

// U oba para važi isto: količnik · delilac + ostatak je polazni broj.
let x = -7_i32;
assert_eq!(x / 4 * 4 + x % 4, x);
assert_eq!(x.div_euclid(4) * 4 + x.rem_euclid(4), x);
```

## Zašto je to važno

Deljenje se često koristi da se brojevna prava podeli na jednake delove: kante po vrednosti, polja mreže, dani iz sekundi, stranice. Tu nije važan sam količnik, nego da svaki deo bude **jednako širok**. Sa `/` nije:

```niz
x | -8 -7 -6 -5 -4 -3 -2 -1 0 1 2 3 4 5 6 7
x / 4 | -2 -1 -1 -1 -1 [0] [0] [0] [0] [0] [0] [0] 1 1 1 1
x.div_euclid(4) | -2 -2 -2 -2 -1 -1 -1 -1 {0} {0} {0} {0} 1 1 1 1
```

Deo 0 je kod običnog deljenja dobio sedam vrednosti umesto četiri, jer se zaokružuje ka nuli sa obe strane. `div_euclid` nema to posebno mesto.

```rust
fn width(part: i32, f: fn(i32) -> i32) -> usize {
    (-100..100).filter(|&x| f(x) == part).count()
}

assert_eq!(width(0, |x| x / 4), 7);
assert_eq!(width(1, |x| x / 4), 4);
assert_eq!(width(0, |x| x.div_euclid(4)), 4);
assert_eq!(width(1, |x| x.div_euclid(4)), 4);
```

## Gde se vidi na delu

U zadatku [Contains Duplicate III](problem:0220#kante) su vrednosti podeljene na [kante](pojam:kante-po-vrednosti) širine t + 1, i dva broja iz iste kante se bez provere proglašavaju bliskim. Sa t = 3 bi obično deljenje stavilo −3 i 3 u istu kantu, iako se razlikuju za 6. Rešenje bi radilo na svakom primeru bez negativnih brojeva, a grešilo tek kad se pojave sa obe strane nule.

## Drugi primeri

- **Dan iz vremena.** Sekunde pre 1. januara 1970. su negativne. Dan je `seconds.div_euclid(86_400)`, a vreme u danu `seconds.rem_euclid(86_400)`. Sa `/` bi poslednji dan 1969. i prvi dan 1970. bili isti.
- **Polje mreže.** Tačka (−3, 5) na mreži polja širine 10 pripada polju (−1, 0), a ne (0, 0).
- **Kretanje u krug.** `(i - 1).rem_euclid(n)` je prethodno mesto i kad je `i` nula. Važi i za skok duži od celog kruga: `(i + skok).rem_euclid(n)`, dok `(i + skok + n) % n` za `skok < -n` i dalje može da bude negativno ([zadatak 457](problem:0457#zadatak)).

```rust
let seconds = -1_i64; // sekund pre ponoći, 31. decembra 1969.
assert_eq!(seconds.div_euclid(86_400), -1);
assert_eq!(seconds.rem_euclid(86_400), 86_399);
assert_eq!(seconds / 86_400, 0); // pogrešan dan
```

## Zamke

- **Negativan delilac.** `div_euclid` nije uvek „naniže“. Pravilo je da ostatak bude od 0 do |delilac| − 1, pa je `7_i32.div_euclid(-4)` jednako −1, a ne −2. Sa pozitivnim deliocem su ta dva pravila ista.
- **Nula i prelivanje.** Deljenje nulom pukne, kao i kod `/`. Isto važi za najmanji broj podeljen sa −1, jer rezultat ne staje u tip.
- **Znak ispred metode.** `-7_i32.div_euclid(4)` je `-(7.div_euclid(4))`, dakle −1. Negativan broj ide u zagradu.
- **Tipovi bez znaka.** Za `u32` i `usize` je isto što i `/`, pa nema razloga da se piše.

```rust
assert_eq!(7_i32.div_euclid(-4), -1);
assert_eq!(-7_i32.div_euclid(4), -1); // minus se primeni na kraju
assert_eq!((-7_i32).div_euclid(4), -2);
assert_eq!(i32::MIN.checked_div_euclid(-1), None);
```

## Kada je baš negativan ostatak potreban

U zadatku [Add Digits](problem:0258#formula) je odgovor `1 + (num - 1) % 9`. Za nulu to daje 1 + (−1) = 0, i tačno je samo zato što `%` zadržava znak. Sa `rem_euclid` bi ispalo 1 + 8 = 9.

```rust
assert_eq!(1 + (0_i32 - 1) % 9, 0);
assert_eq!(1 + (0_i32 - 1).rem_euclid(9), 9);
```

## Kada ne treba

Kad se zna da brojevi nisu negativni, `/` je kraće i jasnije. I kad se baš traži odsecanje, na primer prosek za prikaz ili pravilo zadatka koje kaže „zaokruži ka nuli“: tada je `/` tačan izbor, a `div_euclid` greška.
