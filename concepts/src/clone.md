---
title: clone
summary: Pravi zasebnu kopiju vrednosti. U Rustu se takva kopija vidi u kodu, pa se vidi i šta košta.
related: vec, isecak, vracanje-unazad, string, take, zivotni-vek, into-values
docs: Clone | https://doc.rust-lang.org/std/clone/trait.Clone.html
docs: slice::to_vec | https://doc.rust-lang.org/std/primitive.slice.html#method.to_vec
docs: knjiga, vlasništvo i clone | https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html#variables-and-data-interacting-with-clone
---
## Šta radi

Poziv `x.clone()` pravi novu vrednost, jednaku staroj i potpuno nezavisnu od nje. Kod vektora to znači novu memoriju i prepisane sve elemente:

```rust
let original = vec![2, 2, 3];
let mut copy = original.clone();
copy.push(7);

assert_eq!(original, [2, 2, 3]); // nije se promenio
assert_eq!(copy, [2, 2, 3, 7]);
```

## Zašto je potreban

Obično `let b = a;` u Rustu ne kopira vektor, nego ga **premešta**. Vlasnik je posle toga samo `b`:

```rust,compile_fail
let a = vec![1, 2, 3];
let b = a;
println!("{a:?}"); // greška: vrednost je premeštena u b
```

Premeštanje je jeftino: prepisuju se samo pokazivač, dužina i kapacitet. Kad su stvarno potrebna dva spiska, to mora da se kaže rečju `clone`. Zato se u Rustu skupa kopija nikad ne dogodi neprimetno.

## Copy i Clone

Mali tipovi kao što su `i32`, `char`, `bool` i `&T` imaju osobinu `Copy`. Oni se kopiraju sami, pri svakoj dodeli, i `clone` im nije potreban:

```rust
let x = 5;
let y = x; // kopija, x i dalje važi
assert_eq!(x + y, 10);
```

`Vec` i `String` nisu `Copy`, jer poseduju memoriju van sebe. Da se kopiraju sami, i obična dodela bi mogla da traje koliko i ceo spisak.

## Najčešća upotreba u ovim zadacima

Kod [vraćanja unazad](pojam:vracanje-unazad) jedan isti spisak se puni i prazni tokom cele pretrage. Kad se nađe rešenje, treba ga **fotografisati**:

```rust
let mut chosen = vec![2, 2, 3];
let mut found: Vec<Vec<i32>> = Vec::new();

found.push(chosen.clone()); // slika trenutnog stanja
chosen.pop(); // pretraga ide dalje
chosen.push(6);
found.push(chosen.clone());

assert_eq!(found, [[2, 2, 3], [2, 2, 6]]);
```

Bez kopije se ovo ne bi ni prevelo: `found.push(chosen)` bi spisak premestio u rezultat, pa više ne bi imalo šta da se prazni. U jezicima gde se prosleđuje referenca isti propust se prevede, a na kraju su svi rezultati isti i prazni. Na delu se vidi u zadacima [Combination Sum](problem:0039#vracanje) i [Combination Sum II](problem:0040#vracanje).

Kopija je ovde neizbežna, jer rezultat mora negde da se upiše. Kopira se samo nađeno, a ne svaki pokušaj.

## to_vec: kopija isečka

Od isečka `&[T]` se vektor pravi sa `to_vec`:

```rust
let nums = [5, 6, 7, 8];
let middle: Vec<i32> = nums[1..3].to_vec();
assert_eq!(middle, [6, 7]);
```

Postoji i zamka. Poziv `clone` nad referencom na isečak kopira **referencu**, a ne brojeve, jer je i referenca tip koji ume da se kopira:

```rust
let nums = [5, 6, 7];
let part: &[i32] = &nums[..2];

let same: &[i32] = part.clone(); // i dalje pokazuje na nums
let own: Vec<i32> = part.to_vec(); // nova memorija

assert!(std::ptr::eq(same, part));
assert!(!std::ptr::eq(own.as_slice(), part));
```

Za tekst istu ulogu ima `to_string` ili `to_owned`: od `&str` prave `String`.

## Koliko košta

Za `Vec<i32>` dužine `n` je cena jedno zauzimanje memorije i prepisivanje `n` brojeva. Samo prepisivanje je brzo. Kod kratkih spiskova je zauzimanje memorije skuplji deo.

Kopija ide u dubinu. Kod `Vec<Vec<i32>>` kopira se i svaki unutrašnji spisak, sa zasebnim zauzimanjem za svaki.

```rust
let table = vec![vec![1, 2], vec![3]];
let mut copy = table.clone();
copy[0][0] = 99;
assert_eq!(table[0][0], 1); // unutrašnji spiskovi su takođe novi
```

Novi vektor ne nasleđuje rezervisan prostor: garantovano je samo da staju elementi. Ako posle kopiranja sledi `push`, moguće je još jedno zauzimanje.

Kad odredište već postoji, `clone_from` ume da iskoristi njegovu memoriju:

```rust
let best = vec![1, 2, 3];
let mut buffer: Vec<i32> = Vec::with_capacity(10);
buffer.clone_from(&best);
assert_eq!(buffer, [1, 2, 3]);
assert!(buffer.capacity() >= 10); // ništa nije ponovo zauzeto
```

## Kada ne kopirati

Kad se prevodilac pobuni zbog vlasništva, `clone` skoro uvek ućutka grešku. Pre toga vredi proveriti jeftinije mogućnosti:

- **Samo se čita:** prosledi referencu ili [isečak](pojam:isecak), `&[i32]` umesto `Vec<i32>`.
- **Stara vrednost više ne treba:** premesti je, bez kopije.
- **Vrednost treba izvaditi iz pozajmljenog mesta:** [`take`](pojam:take) ostavi praznu i vrati staru.
- **Kopija služi samo da se prođe kroz elemente:** dovoljan je `iter()`.

Kad je kopija zaista potrebna, ne treba je izbegavati po svaku cenu. Bolje je jedan jasan `clone` nego zapetljani životni vekovi.

## Clone za sopstveni tip

Za strukturu je dovoljan jedan red, ako svi delovi umeju da se kopiraju:

```rust
#[derive(Clone, Debug, PartialEq)]
struct Attempt {
    chosen: Vec<i32>,
    left: i32,
}

let a = Attempt { chosen: vec![2, 3], left: 2 };
let mut b = a.clone();
b.chosen.push(2);
b.left = 0;
assert_ne!(a, b);
assert_eq!(a.chosen.len(), 2);
```

## Zamke

- **Zaboravljena kopija u petlji.** `clone` u unutrašnjoj petlji lako pretvori O(n) u O(n²). Prvo mesto koje treba pogledati kad je rešenje neočekivano sporo.
- **Kopija pa izmena.** Izmena kopije ne menja original. Ako je trebalo menjati original, potrebna je `&mut` referenca.
- **`clone` nad referencom.** Ako tip iza reference nema `Clone`, kopira se sama referenca. Prevodilac tada obično prijavi pogrešan tip negde dalje u kodu.
