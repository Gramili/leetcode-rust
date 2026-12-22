---
title: Default
summary: Osobina tipa koji ima prirodnu „praznu“ ili početnu vrednost, dostupnu preko Default::default().
related: impl-i-metode, or-default, mem-take, vec, hashmap
docs: Default | https://doc.rust-lang.org/std/default/trait.Default.html
docs: Izvođenje osobina (derive) | https://doc.rust-lang.org/book/appendix-03-derivable-traits.html
---
## Čemu služi

Mnogi tipovi imaju jednu vrednost koja je očigledan početak: prazan `Vec`, prazan `String`, nula za brojeve, `false` za `bool`, `None` za `Option`. Osobina (*trait*) `Default` daje tu vrednost pod jednim imenom, `Default::default()`, pa kod koji ne zna o kom je tipu reč ipak može da ga napravi.

```rust
let v: Vec<i32> = Default::default();
let s: String = Default::default();
let n: i64 = Default::default();
let o: Option<u8> = Default::default();
assert!(v.is_empty());
assert_eq!(s, "");
assert_eq!(n, 0);
assert_eq!(o, None);
```

Tip se zaključi iz mesta gde se vrednost koristi, kao i kod `parse` ili `collect`.

## Gde se koristi sam od sebe

Više metoda u standardnoj biblioteci traži `Default` baš zato da bi mogla da napravi početnu vrednost umesto korisnika:

- [or_default](pojam:or-default): `*counts.entry(word).or_default() += 1` ubaci nulu ako ključa nema;
- [mem::take](pojam:mem-take) vadi vrednost i na njeno mesto ostavlja `Default::default()`;
- `unwrap_or_default` na `Option` i `Result`;
- `..Default::default()` u pravljenju strukture popuni sva polja koja nisu navedena.

```rust
#[derive(Default, Debug, PartialEq)]
struct Settings {
    width: u32,
    title: String,
    dark: bool,
}

let s = Settings { width: 80, ..Default::default() };
assert_eq!(s, Settings { width: 80, title: String::new(), dark: false });
```

## derive ili ručno

Kad je početna vrednost strukture ista kao početne vrednosti svih polja, dovoljno je `#[derive(Default)]`. Kad nije, ili kad tip već ima `new()` koji radi pravu stvar, `Default` se piše ručno i samo poziva `new`:

```rust
pub struct MinStack {
    diffs: Vec<i64>,
    min: i64,
}

impl MinStack {
    pub fn new() -> Self {
        MinStack { diffs: Vec::new(), min: 0 }
    }
}

impl Default for MinStack {
    fn default() -> Self {
        Self::new()
    }
}

let a = MinStack::default();
assert!(a.diffs.is_empty() && a.min == 0);
```

Tako je urađeno u [zadatku 155](problem:0155#razlika): Clippy (`new_without_default`) upozorava kad javan tip ima `new()` bez argumenata, a nema `Default`. Razlog je da tip može da se koristi i tamo gde biblioteka traži `Default`, na primer kao vrednost u mapi sa `or_default`.

## Zamke

- **Nije svaki tip prirodno prazan.** Za `File`, mrežnu vezu ili tip koji mora da dobije podatke pri pravljenju, `Default` bi morao da izmisli nešto besmisleno. Takvi tipovi ga i nemaju, i to je dobro.
- **`derive` traži `Default` za svako polje.** Polje tipa bez `Default` sprečava izvođenje, pa se piše ručno.
- **Nabrajanje (`enum`)** može da izvede `Default` samo ako se jedna varijanta označi sa `#[default]`.

```rust
#[derive(Default, Debug, PartialEq)]
enum Theme {
    #[default]
    Auto,
    Light,
    Dark,
}
assert_eq!(Theme::default(), Theme::Auto);
```
