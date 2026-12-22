---
title: split_at
summary: Deli tekst ili isečak na dva susedna dela na zadatom mestu, bez kopiranja.
related: isecak, split, split-once, split-first, split-at-mut, zivotni-vek, rastavljanje-po-gramatici, tekst, prefiks-duzine
docs: str::split_at | https://doc.rust-lang.org/std/primitive.str.html#method.split_at
docs: str::split_at_checked | https://doc.rust-lang.org/std/primitive.str.html#method.split_at_checked
docs: slice::split_at | https://doc.rust-lang.org/std/primitive.slice.html#method.split_at
---
## Šta radi

`split_at(k)` vraća par: prvih k elemenata, i sve ostalo. Postoji za tekst i za isečke, i radi na isti način.

```rust
let (first, rest) = "25525511135".split_at(3);
assert_eq!(first, "255");
assert_eq!(rest, "25511135");

let (left, right) = [4, 8, 15, 16, 23].split_at(2);
assert_eq!(left, [4, 8]);
assert_eq!(right, [15, 16, 23]);
```

```niz
pre | 4 8 15 16 23
posle | {4} {8} (15) (16) (23)
```

Ništa se ne kopira. Oba dela su pogledi na istu memoriju, pa je cena ista za deset i za milion elemenata.

## Zašto ne dva isečka

Isto se dobija i sa `&s[..k]` i `&s[k..]`. Razlika je u tome što se ovde mesto piše **jednom**. Dva isečka imaju dva indeksa, i lako se desi da se razlikuju za jedan. Tada neki element završi u oba dela ili ni u jednom, a program se ne buni.

```rust
let s = "101023";
let k = 2;
assert_eq!(s.split_at(k), (&s[..k], &s[k..]));
```

Uz to, ime kaže nameru: ovo su dva dela iste celine.

## Skidanje deo po deo

Najčešća upotreba je petlja ili rekurzija koja od početka skida komad, a ostatak prosleđuje dalje. Tako se grade adrese u zadatku [Restore IP Addresses](problem:0093#tri_duzine):

```rust
/// Sve podele teksta na dva neprazna dela.
fn halves(text: &str) -> Vec<(&str, &str)> {
    (1..text.len()).map(|k| text.split_at(k)).collect()
}

assert_eq!(halves("1234"), [("1", "234"), ("12", "34"), ("123", "4")]);
```

Ostatak je i sam običan `&str`, pa može ponovo da se deli:

```rust
/// Uzmi redom delove zadatih dužina.
fn cut<'a>(mut rest: &'a str, lengths: &[usize]) -> Vec<&'a str> {
    let mut parts = Vec::new();
    for &length in lengths {
        let (part, after) = rest.split_at(length);
        parts.push(part);
        rest = after;
    }
    parts
}

assert_eq!(cut("19216801", &[3, 3, 1, 1]), ["192", "168", "0", "1"]);
```

Delovi pokazuju u polazni tekst, pa smeju da žive koliko i on. To kaže oznaka `'a`. Više o njoj je na stranici [Životni vek](pojam:zivotni-vek).

## Krajevi

Dozvoljeni su i 0 i puna dužina. Tada je jedan deo prazan, i to nije greška:

```rust
assert_eq!("abc".split_at(0), ("", "abc"));
assert_eq!("abc".split_at(3), ("abc", ""));
```

Za k veće od dužine program se prekida. Kad dužina nije sigurna, postoji oblik koji vraća `Option`:

```rust
assert_eq!("abc".split_at_checked(2), Some(("ab", "c")));
assert_eq!("abc".split_at_checked(4), None);
```

## Tekst se broji u bajtovima

Kod `&str` je k broj **bajtova**, a ne znakova. Cifre i osnovna latinična slova zauzimaju po jedan bajt, pa tu nema razlike. Slova č, ć, š, ž i đ zauzimaju po dva. Rez kroz sredinu takvog slova prekida program, odnosno daje `None`:

```rust
assert_eq!("ček".len(), 4);
assert_eq!("ček".split_at(2), ("č", "ek"));
assert_eq!("ček".split_at_checked(1), None); // sred slova č
```

Kad treba brojati znakove, mesto reza se prvo nađe kroz `char_indices`:

```rust
/// Prvih `count` znakova, i ostatak.
fn split_chars(text: &str, count: usize) -> (&str, &str) {
    let at = text.char_indices().nth(count).map_or(text.len(), |(i, _)| i);
    text.split_at(at)
}

assert_eq!(split_chars("šljiva", 2), ("šl", "jiva"));
assert_eq!(split_chars("ab", 5), ("ab", ""));
```

## Srodne metode

| Metoda | Gde seče | Vraća |
|---|---|---|
| `split_at(k)` | na mestu k | dva dela, uvek |
| [split_once](pojam:split-once) | na prvom pojavljivanju znaka | `Option`, bez tog znaka |
| [split](pojam:split) | na svakom pojavljivanju | iterator po delovima |
| [split_first](pojam:split-first) | iza prvog elementa | `Option` sa elementom i ostatkom |
| [split_at_mut](pojam:split-at-mut) | na mestu k | dva dela koja smeju da se menjaju |

## Zamke

- **Indeksi u drugom delu kreću od nule.** Element sa mesta i je u drugom delu na mestu i − k.
- **Deljenje u petlji bez napretka.** `split_at(0)` vraća ceo tekst kao ostatak, pa petlja koja skida „nula ili više“ znakova može da ne stane.
- **Vrednost koju treba sačuvati.** Delovi su pozajmljeni. Ako treba da prežive polazni tekst, napravi kopiju sa `to_string()` ili `to_vec()`.
