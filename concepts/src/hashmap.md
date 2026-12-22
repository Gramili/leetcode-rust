---
title: HashMap
summary: Heš tabela iz standardne biblioteke Rusta: upis i pretraga po ključu u proseku O(1).
related: hes-tabela, trazenje-dopune, with-capacity, if-let, hashset, klizni-prozor, entry, prebrojavanje, or-default, into-values, invertovani-indeks
---
## Osnovna upotreba

`HashMap<K, V>` čuva parove ključ → vrednost. Kako radi iznutra, opisano je na stranici [heš tabela](pojam:hes-tabela), a ovde je kako se koristi.

```rust
use std::collections::HashMap;

let mut index = HashMap::new();
index.insert(11, 2);
index.insert(7, 4);

assert_eq!(index.get(&7), Some(&4));
assert_eq!(index.get(&99), None);
assert!(index.contains_key(&11));
assert_eq!(index.len(), 2);
```

`get` prima referencu na ključ i vraća `Option` sa referencom na vrednost. Zato se u kodu često vidi `Some(&j)`: znak `&` odmah izvlači broj iz reference.

## Upis preko postojećeg ključa

Svaki ključ postoji najviše jednom. Novi upis zamenjuje staru vrednost, a `insert` je vraća:

```rust
use std::collections::HashMap;

let mut index = HashMap::new();
assert_eq!(index.insert(3, 0), None);
assert_eq!(index.insert(3, 1), Some(0)); // stara vrednost
assert_eq!(index[&3], 1);
```

To je korisno kad se traži prethodno pojavljivanje. U zadatku [Longest Substring](problem:0003#mapa) jedan poziv upiše novi položaj znaka i vrati stari.

Na zamenu vrednosti se nailazi i u zadatku Two Sum kad se broj ponavlja: [rešenje sa dva prolaza](problem:0001#hash_dva_prolaza).

## entry: nađi ili dodaj

Kad nova vrednost zavisi od stare, najbolji alat je `entry`. Ključ se traži samo jednom, i nema posebnog slučaja za prvi put.

```rust
use std::collections::HashMap;

// Brojanje ponavljanja.
let mut counts: HashMap<char, usize> = HashMap::new();
for c in "banana".chars() {
    *counts.entry(c).or_insert(0) += 1;
}
assert_eq!(counts[&'a'], 3);

// Grupisanje po dužini.
let mut groups: HashMap<usize, Vec<&str>> = HashMap::new();
for word in ["rak", "som", "lopta"] {
    groups.entry(word.len()).or_default().push(word);
}
assert_eq!(groups[&3], ["rak", "som"]);
```

## Ko može da bude ključ

Tip mora da ume da se poredi i da se hešira, dakle da ima `Eq` i `Hash`. Celi brojevi, `char`, `String`, torke i nizovi od takvih tipova to već imaju. Za sopstvenu strukturu je dovoljno:

```rust
use std::collections::HashMap;

#[derive(PartialEq, Eq, Hash)]
struct Point {
    x: i32,
    y: i32,
}

let mut names = HashMap::new();
names.insert(Point { x: 0, y: 0 }, "početak");
assert_eq!(names.get(&Point { x: 0, y: 0 }), Some(&"početak"));
```

Decimalni brojevi (`f64`) ne mogu da budu ključevi, jer `NaN` nije jednak ni samom sebi.

## Redosled ne postoji

Prolazak kroz mapu daje elemente nasumičnim redosledom, i on može da bude drugačiji pri svakom pokretanju programa. Ako rezultat treba da bude uređen, sortiraj ga posle ili koristi `BTreeMap`, koji ključeve drži sortirane.

## Brzina

Podrazumevana heš funkcija je SipHash. Izabrana je zato što je otporna na napad u kom neko namerno šalje ključeve koji se svi sudaraju. Cena je nešto sporije računanje, i to se na malim mapama vidi.

U merenju uz [Two Sum](problem:0001#poredjenje) zato sortiranje pobeđuje mapu sve do nekoliko hiljada elemenata kad je par na kraju. Postoje biblioteke sa bržim funkcijama, na primer `rustc-hash`, ali one tu zaštitu nemaju.

Ako je broj elemenata poznat, [with_capacity](pojam:with-capacity) izbegava povećavanje mape usput.

Opširnije o brojanju i upisu u jednom potezu: [entry](pojam:entry) i [prebrojavanje](pojam:prebrojavanje).
