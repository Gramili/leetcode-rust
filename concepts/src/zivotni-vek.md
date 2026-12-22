---
title: Lifetimes
serbian: Životni vek
summary: Oznaka 'a kaže kompajleru koje reference zavise od istih podataka, pa nijedna ne nadživi ono na šta pokazuje.
related: isecak, mem-swap, mut-option, string
docs: Životni vek referenci (knjiga) | https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html
docs: Pravila izostavljanja oznaka | https://doc.rust-lang.org/reference/lifetime-elision.html
---
## Koji problem rešava

Referenca ne sme da postoji duže od podatka na koji pokazuje. Kompajler to proverava sam, i uglavnom bez ikakvih oznaka:

```rust,compile_fail
let outer;
{
    let text = String::from("abc");
    outer = &text;
} // text ovde nestaje
println!("{outer}"); // greška: podatak više ne postoji
```

Unutar jedne funkcije se sve vidi. Kod poziva se vidi samo **potpis**. Ako funkcija prima dve reference i vraća jednu, iz potpisa mora da se sazna od koje zavisi rezultat. To kaže oznaka životnog veka.

## Osnovni primer

```rust
fn longer<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

assert_eq!(longer("lopta", "rak"), "lopta");
```

`'a` se čita „vek a“. Potpis kaže: postoji neki period `'a` tokom kog važe oba parametra, i rezultat važi isto toliko. Pozivalac zato ne sme da koristi rezultat pošto bilo koji od dva teksta nestane.

Bez oznaka se funkcija ne prevodi, jer se ne zna da li rezultat potiče iz `x` ili iz `y`:

```rust,compile_fail
fn longer(x: &str, y: &str) -> &str {
    if x.len() >= y.len() { x } else { y }
}
```

## Šta oznaka ne radi

Ne produžava život nijednom podatku i ne menja program koji radi. Ona samo **opisuje** vezu koja već postoji, da bi kompajler mogao da je proveri. Kad greška kaže da podatak ne živi dovoljno dugo, rešenje skoro nikad nije još oznaka, nego promena toga ko je vlasnik podatka.

## Zašto se obično ne piše

Za najčešće oblike postoje pravila po kojima kompajler sam popuni oznake:

- svaki parametar koji je referenca dobije svoj vek;
- ako postoji samo jedan takav parametar, rezultat zavisi od njega;
- kod metoda rezultat zavisi od `self`.

Zato sledeće radi bez oznaka. Rezultat može da potiče samo iz `t`:

```rust
fn first_word(t: &str) -> &str {
    t.split(' ').next().unwrap_or("")
}
assert_eq!(first_word("dobar dan"), "dobar");
```

## Reference na poglede

Oznaka ponekad zatreba i kad funkcija ništa ne vraća. U zadatku [Median of Two Sorted Arrays](problem:0004#k_ti) pomoćna funkcija pomera jedan od dva [isečka](pojam:isecak) koji pripadaju pozivaocu:

```rust
fn take_smallest<'a>(a: &mut &'a [i32], b: &mut &'a [i32]) -> i32 {
    let from_a = !a.is_empty() && (b.is_empty() || a[0] <= b[0]);
    let source = if from_a { a } else { b };
    let smallest = source[0];
    *source = &source[1..];
    smallest
}

let (mut a, mut b) = (&[2, 9][..], &[5][..]);
assert_eq!(take_smallest(&mut a, &mut b), 2);
assert_eq!(take_smallest(&mut a, &mut b), 5);
assert_eq!((a, b), (&[9][..], &[][..]));
```

Promenljiva `source` sme da bude ili `a` ili `b`, pa oba moraju da imaju **isti** tip. Životni vek je deo tipa. Bez oznake bi svaki parametar dobio svoj, tipovi bi bili različiti i `if` ne bi mogao da vrati jedan ili drugi.

## Strukture koje čuvaju referencu

Ako struktura sadrži referencu, vek mora da stoji u njenoj definiciji. Tako se zna da struktura ne sme da nadživi podatak:

```rust
struct Words<'a> {
    rest: &'a str,
}

impl<'a> Words<'a> {
    fn next_word(&mut self) -> Option<&'a str> {
        let trimmed = self.rest.trim_start();
        if trimmed.is_empty() {
            return None;
        }
        let end = trimmed.find(' ').unwrap_or(trimmed.len());
        let (word, rest) = trimmed.split_at(end);
        self.rest = rest;
        Some(word)
    }
}

let mut words = Words { rest: "jedan  dva" };
assert_eq!(words.next_word(), Some("jedan"));
assert_eq!(words.next_word(), Some("dva"));
assert_eq!(words.next_word(), None);
```

## Poseban vek: 'static

`'static` znači da podatak može da postoji do kraja programa. Takav je svaki tekst napisan u kodu: `"abc"` ima tip `&'static str`. Ako kompajler predloži `'static` da bi popravio grešku, prvo proveri da li funkcija pokušava da vrati referencu na sopstvenu promenljivu.

## Na šta paziti

- **Referenca na lokalnu promenljivu ne može da se vrati.** Vrati vrednost u vlasništvo, na primer `String` umesto `&str`.
- **Previše istih oznaka.** Ako rezultat zavisi samo od `x`, označi samo `x`. Suvišno `'a` na `y` bespotrebno ograničava pozivaoca.
- **U zadacima sa LeetCode-a** je to retko potrebno, jer funkcije obično dobijaju podatke u vlasništvo. Pojavi se tek kod pomoćnih funkcija i struktura.
