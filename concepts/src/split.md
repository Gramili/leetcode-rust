---
title: split
summary: Deli isečak ili tekst na delove na mestu razdvajača, bez kopiranja.
related: split-at, isecak, chunk-by, chunks, string, tekst, strip-prefix, str-find, split-whitespace, split-once, join-i-concat
docs: slice::split | https://doc.rust-lang.org/std/primitive.slice.html#method.split
docs: str::split | https://doc.rust-lang.org/std/primitive.str.html#method.split
docs: str::split_once | https://doc.rust-lang.org/std/primitive.str.html#method.split_once
docs: str::split_whitespace | https://doc.rust-lang.org/std/primitive.str.html#method.split_whitespace
---
## Šta radi

`split` seče na svakom razdvajaču i vraća delove između. Sam razdvajač ne ulazi ni u jedan:

```rust
let parts: Vec<&str> = "ab*cd*e".split('*').collect();
assert_eq!(parts, ["ab", "cd", "e"]);
```

```niz
tekst  | a b ~* c d ~* e
delovi | {a} {b} _ (c) (d) _ [e]
```

Postoji i za [isečke](pojam:isecak). Tamo se umesto razdvajača daje uslov:

```rust
let pattern = b"ab*cd*e";
let mut parts = pattern.split(|&x| x == b'*');
assert_eq!(parts.next(), Some(&b"ab"[..]));
assert_eq!(parts.next(), Some(&b"cd"[..]));
assert_eq!(parts.next(), Some(&b"e"[..]));
assert_eq!(parts.next(), None);
```

Delovi su pogledi u početni niz. Ništa se ne kopira i ne zauzima se memorija. Sledeći deo se traži tek kad ga neko zatraži.

## Prazni delovi

Delova ima uvek **jedan više** nego razdvajača. Zato dva razdvajača zaredom, ili razdvajač na kraju, daju prazan deo:

```rust
let count = |text: &str| text.split('*').count();
assert_eq!(count("a*b"), 2);
assert_eq!(count("a**b"), 3); // "a", "", "b"
assert_eq!(count("*"), 2);    // "", ""
assert_eq!(count(""), 1);     // ""
```

Poslednji red iznenađuje najčešće: prazan tekst ima jedan deo, i on je prazan. Ako prazni ne trebaju, izostave se:

```rust
let parts: Vec<&str> = "**a**b*".split('*').filter(|x| !x.is_empty()).collect();
assert_eq!(parts, ["a", "b"]);
```

## Za reči odvojene razmacima

`split(' ')` na dva razmaka daje prazan deo. `split_whitespace` sve uzastopne razmake računa kao jedan, i preskače one na krajevima:

```rust
let text = "  jedan  dva ";
assert_eq!(text.split_whitespace().collect::<Vec<_>>(), ["jedan", "dva"]);
assert_eq!(text.split(' ').count(), 6);
```

## Samo prvi razdvajač

`split_once` vraća dva dela, ili `None` ako razdvajača nema. Zgodan je za parove kao što su `ime=vrednost`:

```rust
assert_eq!("a=b=c".split_once('='), Some(("a", "b=c")));
assert_eq!("abc".split_once('='), None);
```

Više o njoj je na stranici [split_once](pojam:split-once).

## Na delu

U zadatku [Wildcard Matching](problem:0044#komadi) zvezdice dele obrazac na komade, i svaki se traži posebno. Dve zvezdice zaredom daju prazan komad, a on ne traži ništa, pa se preskače.

## Slične metode

- [chunks](pojam:chunks) seče na delove iste dužine, bez obzira na sadržaj.
- [chunk_by](pojam:chunk-by) seče **između** elemenata i ništa ne izbacuje.
- `split_at(k)` seče na jednom mestu, po indeksu.
- `rsplit` ide od kraja, a `splitn(k, …)` staje posle k delova.
- `split_mut` daje delove koji smeju da se menjaju, svaki na svom mestu u nizu:

```rust
let mut text = *b"ot jark";
for word in text.split_mut(|&x| x == b' ') {
    word.reverse();
}
assert_eq!(&text, b"to kraj");
```

Pošto vraća i poslednji deo, iza kog razdvajača nema, ne treba poseban uslov za kraj. Tako se ispravljaju reči u zadatku [Reverse Words in a String II](problem:0186#dva_obrtanja).
- `split_inclusive` ostavlja razdvajač na kraju dela.

## Zamke

- **Isečak traži funkciju, a tekst ne mora.** Kod `&str` razdvajač može biti znak, tekst ili uslov. Kod `&[u8]` je uvek uslov.
- **Rezultat je iterator.** Za broj delova ili pristup po indeksu treba `count()` ili `collect()`.
- **Delovi zavise od početnog teksta.** Dok oni postoje, tekst ne sme da se menja ni da se oslobodi.
