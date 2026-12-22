---
title: join and concat
summary: Spajaju spisak tekstova ili nizova u jedan. join između delova stavlja razdvajač, a concat ništa.
related: string, split, repeat, format, with-capacity, push-i-pop, prelamanje-teksta, chain
docs: slice::join | https://doc.rust-lang.org/std/primitive.slice.html#method.join
docs: slice::concat | https://doc.rust-lang.org/std/primitive.slice.html#method.concat
docs: Osobina Join | https://doc.rust-lang.org/std/slice/trait.Join.html
---
## Šta rade

Obe metode pripadaju isečku čiji su elementi tekstovi, i vraćaju nov [String](pojam:string):

```rust
let words = ["shall", "be"];
assert_eq!(words.join(" "), "shall be");
assert_eq!(words.join(", "), "shall, be");
assert_eq!(words.concat(), "shallbe");
```

```niz
delovi | {ab} {c} {de}
join(-) | a b (-) c (-) d e
```

Razdvajač ide samo **između** delova. Iza poslednjeg ga nema, pa ne mora ni da se skida.

## Ivični slučajevi nestaju

Jedan deo nema sa čim da se spoji, a prazan spisak daje prazan tekst:

```rust
assert_eq!(["sam"].join(" "), "sam");
let none: [&str; 0] = [];
assert_eq!(none.join(" "), "");
```

U zadatku [Text Justification](problem:0068#u_krug) poslednji red i red sa jednom reči zato mogu da imaju istu granu koda. Razmak se stavi između reči ako ih ima više, a ako je samo jedna, ništa se ne dešava.

## Rade i za Vec<String>

Elementi mogu da budu `&str` ili `String`:

```rust
let words: Vec<String> = vec!["a".to_string(), "b".to_string()];
assert_eq!(words.join("-"), "a-b");
assert_eq!(words[..1].join("-"), "a"); // i za deo vektora
```

## Iterator nema join

Metoda postoji za isečak, a ne za iterator. Delovi prvo moraju u vektor:

```rust
let numbers = [3, 1, 2];
let text: Vec<String> = numbers.iter().map(|x| x.to_string()).collect();
assert_eq!(text.join(", "), "3, 1, 2");
```

Za spajanje **bez** razdvajača vektor ne treba, jer `collect` ume pravo u `String`:

```rust
let text: String = ["a", "b", "c"].into_iter().rev().collect();
assert_eq!(text, "cba");
```

## I za nizove

Isto važi za nizove nizova. Razdvajač je tada jedan element ili isečak:

```rust
let rows = [vec![1, 2], vec![3]];
assert_eq!(rows.concat(), [1, 2, 3]);
assert_eq!(rows.join(&0), [1, 2, 0, 3]);
```

Ovako se [matrica](pojam:matrica) zgodno pretvori u jedan red.

## Suprotno od split

[split](pojam:split) seče, a `join` spaja. Ako je razdvajač isti, dobija se početni tekst:

```rust
let text = "a,,b,";
let parts: Vec<&str> = text.split(',').collect();
assert_eq!(parts, ["a", "", "b", ""]);
assert_eq!(parts.join(","), text);
```

Sa `split_whitespace` to ne važi, jer se višestruki razmaci izgube. To je ujedno kratak način da se tekst sredi:

```rust
let messy = "  fly   me  to ";
let parts: Vec<&str> = messy.split_whitespace().collect();
assert_eq!(parts.join(" "), "fly me to");
```

## Cena

Dužina rezultata se izračuna unapred, pa se memorija zauzima jednom, a svaki deo se prepiše jednom. Ukupno je O(n) za n znakova rezultata.

Petlja sa `+` ili `format!` u svakom koraku pravi nov tekst i prepisuje sve dotadašnje, što je O(n²). Petlja sa `push_str` u jedan `String` je opet O(n), i kod nje delovi ne moraju da budu u vektoru. Tako radi [izabrano rešenje](problem:0068#deljenje) u istom zadatku: kopira svaku reč tačno jednom.

## Na šta paziti

- **Razdvajač je tekst, a ne znak.** `words.join(' ')` se ne prevodi, a `words.join(" ")` da.
- **`concat()` i `concat!`** nisu isto. Makro `concat!` spaja zapise poznate pri prevođenju u `&'static str`.
- **Brojevi se ne spajaju sami.** Prvo ih pretvori u tekst.
