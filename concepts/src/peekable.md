---
title: peekable
summary: Iterator kome može da se vidi sledeći element pre nego što se uzme.
related: while-let, take-while, zip, enumerate, spajanje-sortiranih-nizova, parse, grupisanje-uzastopnih, impl-iterator, get-or-insert-with
docs: Iterator::peekable | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.peekable
docs: Peekable::peek | https://doc.rust-lang.org/std/iter/struct.Peekable.html#method.peek
docs: Peekable::next_if | https://doc.rust-lang.org/std/iter/struct.Peekable.html#method.next_if
---
## Problem koji rešava

Običan iterator ume samo `next`: uzmi sledeći. Često treba odlučiti **da li** ga uzeti, a to se ne zna dok se ne vidi. Kad se jednom uzme, ne može da se vrati.

`peekable` od bilo kog iteratora napravi takav koji ume i da pogleda:

```rust
let mut nums = [3, 5, 8].into_iter().peekable();

assert_eq!(nums.peek(), Some(&3)); // samo pogled
assert_eq!(nums.peek(), Some(&3)); // i dalje je tu
assert_eq!(nums.next(), Some(3)); // sada je uzet
assert_eq!(nums.peek(), Some(&5));
```

Iznutra je jednostavno: kad se prvi put pogleda, element se uzme i odloži na jedno mesto sa strane. Sledeći `next` ga pročita odatle.

## Kako je napravljen

Isti omotač se pravi ručno u zadatku [Peeking Iterator](problem:0284). Dovoljna su dva polja, ali drugo je neobično: `Option` u `Option`-u. Spoljni kaže da li je gledano, a unutrašnji šta je viđeno.

```rust
struct Peeking<I: Iterator> {
    source: I,
    // None: nije gledano. Some(None): kraj. Some(Some(x)): x čeka.
    peeked: Option<Option<I::Item>>,
}

impl<I: Iterator> Peeking<I> {
    fn peek(&mut self) -> Option<&I::Item> {
        self.peeked.get_or_insert_with(|| self.source.next()).as_ref()
    }

    fn next(&mut self) -> Option<I::Item> {
        // Ako nešto čeka, uzmi to; inače pravo iz izvora.
        self.peeked.take().unwrap_or_else(|| self.source.next())
    }
}

let mut nums = Peeking { source: [3, 5].into_iter(), peeked: None };
assert_eq!(nums.peek(), Some(&3));
assert_eq!(nums.next(), Some(3));
assert_eq!(nums.next(), Some(5));
assert_eq!(nums.peek(), None); // sada je u polju Some(None)
```

Sa jednim `Option` se „nije gledano“ i „nema više“ ne bi razlikovali, pa bi se izvor posle kraja pitao iznova. Kod nekih izvora, kao što je čitanje sa mreže, to je nov zahtev ili čekanje.

## Unapred ili na pitanje

Moguće je i da sledeći element **uvek** bude izvađen. Tada je polje običan `Option`, a `peek` prima `&self`, jer ništa ne menja. Cena je što se izvor čita jedan element ispred, i to već pri pravljenju. Program koji pita za ime, a čita sa tastature, tada čeka unos pre nego što je išta ispisao.

`peekable` zato vadi tek kad neko pita. U zadatku su oba oblika [upoređena i izmerena](problem:0284#na_pitanje): onaj na pitanje je i brži.

## next_if: uzmi samo ako odgovara

Najčešća upotreba je „uzimaj dok važi uslov“. Metoda `next_if` pogleda i, ako uslov važi, uzme. Inače vrati `None`, a element ostane:

```rust
let mut nums = [1, 2, 7, 9].into_iter().peekable();

let mut small = Vec::new();
while let Some(x) = nums.next_if(|&x| x < 5) {
    small.push(x);
}

assert_eq!(small, [1, 2]);
assert_eq!(nums.next(), Some(7)); // prvi koji nije odgovarao
```

Ovde je razlika prema [take_while](pojam:take-while): on mora da uzme prvi element koji ne odgovara da bi ga proverio, i taj element se izgubi.

```rust
let mut nums = [1, 2, 7, 9].into_iter();
let small: Vec<i32> = nums.by_ref().take_while(|&x| x < 5).collect();
assert_eq!(small, [1, 2]);
assert_eq!(nums.next(), Some(9)); // sedmice više nema
```

## Prolaz iz više delova

Kad se niz sastoji od delova koji idu jedan za drugim, svaki deo dobije svoju petlju nad istim iteratorom. Nastavlja se tačno tamo gde je prethodna stala. Tako u zadatku [Insert Interval](problem:0057#tri_dela) idu levi, pa srednji, pa desni:

```rust
let list = [(1, 2), (3, 5), (6, 7), (12, 16)];
let (mut start, mut end) = (4, 8);

let mut rest = list.into_iter().peekable();
let mut result = Vec::new();

while let Some(iv) = rest.next_if(|iv| iv.1 < start) {
    result.push(iv);
}
while let Some(iv) = rest.next_if(|iv| iv.0 <= end) {
    start = start.min(iv.0);
    end = end.max(iv.1);
}
result.push((start, end));
result.extend(rest); // i onaj koji je samo pogledan

assert_eq!(result, [(1, 2), (3, 8), (12, 16)]);
```

Sa indeksom bi radilo isto, uz proveru `i < list.len()` u svakom uslovu. Iterator to radi sam, i daje elemente u vlasništvo umesto referenci.

## Čitanje broja iz teksta

Kad se tekst čita znak po znak, kraj broja se vidi tek na prvom znaku koji nije cifra. Taj znak pripada sledećem delu, pa ne sme da se potroši:

```rust
let mut chars = "12+345".chars().peekable();

let mut number = 0;
while let Some(digit) = chars.next_if(char::is_ascii_digit) {
    number = number * 10 + digit.to_digit(10).unwrap();
}

assert_eq!(number, 12);
assert_eq!(chars.next(), Some('+'));
```

## Dva toka odjednom

Kod [spajanja sortiranih nizova](pojam:spajanje-sortiranih-nizova) se gledaju oba sledeća, a uzima se samo manji:

```rust
let mut a = [1, 4, 9].into_iter().peekable();
let mut b = [2, 4].into_iter().peekable();

let mut merged = Vec::new();
while let (Some(x), Some(y)) = (a.peek(), b.peek()) {
    if x <= y {
        merged.extend(a.next());
    } else {
        merged.extend(b.next());
    }
}
merged.extend(a);
merged.extend(b);
assert_eq!(merged, [1, 2, 4, 4, 9]);
```

`extend` prima i `Option`: za `Some` doda jedan element, a za `None` nijedan.

## Na šta paziti

- **Mora `mut`.** I samo gledanje menja iterator, jer možda prvi put uzima element. Zato `peek` traži `&mut self`.
- **Pogled čita izvor.** Posle `peek` je element već izvađen. Ko posle toga nastavi da čita sam izvor, mimo omotača, preskočiće ga.
- **Referenca na referencu.** Nad `iter()` je element već referenca, pa `peek` vraća `Option<&&T>`. Uz `into_iter()` ili `copied()` je čitljivije.
- **Vidi se samo jedan unapred.** Za dva unapred treba [isečak](pojam:isecak) i indeks, ili `windows`.

## Složenost

Pogled i uzimanje su O(1). Dodatna memorija je mesto za jedan element.
