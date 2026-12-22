---
title: binary_search
summary: Metoda isečka koja polovljenjem nađe element, ili mesto na kom bi stajao.
related: binarna-pretraga, partition-point, pretraga-bez-grananja, rotiran-niz, ordering, isecak, sortiranje
docs: slice::binary_search | https://doc.rust-lang.org/std/primitive.slice.html#method.binary_search
docs: slice::binary_search_by | https://doc.rust-lang.org/std/primitive.slice.html#method.binary_search_by
docs: slice::binary_search_by_key | https://doc.rust-lang.org/std/primitive.slice.html#method.binary_search_by_key
---
## Šta je

`binary_search` je [binarna pretraga](pojam:binarna-pretraga) iz standardne biblioteke. Poziva se nad svakim [isečkom](pojam:isecak), pa i nad `Vec` i nizom, a vraća `Result`:

- `Ok(i)`: element postoji, i nalazi se na mestu `i`;
- `Err(i)`: elementa nema, a `i` je mesto na koje bi mogao da se umetne da niz ostane uređen.

```niz
traži se 8 | 2 3 7 {8} 11 15
traži se 9 | 2 3 7 8 [11] 15
```

```rust
let nums = [2, 3, 7, 8, 11, 15];

assert_eq!(nums.binary_search(&8), Ok(3));
assert_eq!(nums.binary_search(&9), Err(4)); // stao bi ispred 11
```

`Err` ovde nije greška u uobičajenom smislu. To je drugi koristan odgovor, samo na drugo pitanje.

## Oba ishoda odjednom

Kad je svejedno da li element postoji, mesto može da se izvuče iz oba ishoda istim obrascem:

```rust
fn search_insert(nums: &[i32], target: i32) -> usize {
    match nums.binary_search(&target) {
        Ok(i) | Err(i) => i,
    }
}

assert_eq!(search_insert(&[1, 3, 5, 6], 5), 2);
assert_eq!(search_insert(&[1, 3, 5, 6], 2), 1);
assert_eq!(search_insert(&[1, 3, 5, 6], 7), 4);
```

To je ceo zadatak [Search Insert Position](problem:0035#bez_grananja). Isto može i kraće: `unwrap_or_else(|i| i)`.

Čest posao u stvarnom programu je „ubaci ako ga nema“, tako da spisak ostane uređen:

```rust
let mut names = vec!["Ana", "Iva", "Mina"];

if let Err(i) = names.binary_search(&"Goran") {
    names.insert(i, "Goran");
}
assert_eq!(names, ["Ana", "Goran", "Iva", "Mina"]);
```

Mesto se nađe u O(log n), ali `insert` pomera sve iza njega, pa je ceo posao O(n).

## Šta mora da važi

Isečak mora da bude uređen rastuće. Metoda to **ne proverava**, jer bi provera trajala duže od same pretrage. Nad neuređenim isečkom rezultat nema značenje, iako program radi dalje:

```rust
let nums = [9, 1, 5];

// Devetka postoji, ali pretraga ne gleda na pravu stranu.
assert!(nums.binary_search(&9).is_err());
assert!(nums.contains(&9));
```

Opadajući niz takođe nije uređen rastuće. Za njega se koristi `binary_search_by` sa obrnutim poređenjem.

## Pretraga po nečem drugom

Uređenje ne mora da bude po samoj vrednosti. Postoje dva opštija oblika.

`binary_search_by_key` za svaki element izračuna **ključ** i poredi ključeve. Ključ se računa samo za mesta koja se pogledaju:

```rust
let people = [("Iva", 19), ("Ana", 25), ("Mina", 31)];

// Uređeno je po godinama, ne po imenu.
assert_eq!(people.binary_search_by_key(&25, |&(_, age)| age), Ok(1));
```

`binary_search_by` dobija funkciju koja za element kaže gde je **on** u odnosu na traženo: `Less` ako je pre, `Greater` ako je posle.

```rust
let falling = [15, 11, 8, 3];
let target = 8;

// Obrnuto poređenje, jer niz opada.
assert_eq!(falling.binary_search_by(|x| target.cmp(x)), Ok(2));
```

Tu se najlakše pogreši: redosled je `element.cmp(&traženo)`, a ne obrnuto. Ako se zameni, pretraga nad rastućim nizom ide na pogrešnu stranu.

Oblik sa ključem rešava [Search in Rotated Sorted Array](problem:0033#redosled). Niz tamo nije uređen po vrednosti, ali jeste po paru „da li je iza prekida, vrednost“:

```rust
let nums = [4, 5, 6, 7, 0, 1, 2];
let key = |x: i32| (x < nums[0], x);

assert_eq!(nums.binary_search_by_key(&key(1), |&x| key(x)), Ok(5));
assert!(nums.binary_search_by_key(&key(3), |&x| key(x)).is_err());
```

## Kad ima više jednakih

Dokumentacija kaže da tada može da bude vraćeno **bilo koje** od njih. Šta se dobije zavisi od dužine isečka i od verzije biblioteke, pa na to ne treba računati:

```rust
let nums = [1, 4, 4, 4, 9];

let i = nums.binary_search(&4).unwrap();
assert!((1..=3).contains(&i)); // jedno od tri, ne zna se koje
```

Za prvi ili poslednji se koristi [partition_point](pojam:partition-point). Zadatak [Find First and Last Position](problem:0034#sirenje) pokazuje šta se desi kad se od nađenog mesta krene peške: ako je grupa duga, izgubi se sve što je polovljenje dobilo.

## Kako radi iznutra

Očekivalo bi se da metoda stane čim naiđe na traženi element. Današnja verzija to ne radi. Uvek napravi isti broj koraka, pa tek na kraju proveri jednakost. Razlog je brzina: krug bez dodatne provere i bez nepredvidivog grananja je jeftiniji. Zašto je tako, piše na stranici [Pretraga bez grananja](pojam:pretraga-bez-grananja).

Broj poređenja zato zavisi samo od dužine:

```rust
use std::cell::Cell;

let nums: Vec<i32> = (0..1000).collect();
let count = Cell::new(0);

let found = nums.binary_search_by(|x| {
    count.set(count.get() + 1);
    x.cmp(&500)
});

assert_eq!(found, Ok(500));
assert!(count.get() <= 11); // za hiljadu elemenata
```

To je unutrašnja stvar biblioteke i sme da se promeni. Obećana je samo složenost, O(log n).

## binary_search ili partition_point

- **Pitanje je „gde je ovaj element“** ili „da li postoji“: `binary_search`.
- **Pitanje je „gde je granica“**, „koliko ih je manje“, „koji je prvi od jednakih“: `partition_point`.
- **Treba samo da ili ne, i to često, a redosled nije važan:** `HashSet` odgovara u prosečno O(1).

## Na šta paziti

- **Argument je referenca.** Piše se `binary_search(&8)`, a ne `binary_search(8)`.
- **Decimalni brojevi.** `f64` nema potpun redosled, pa `binary_search` nad njima ne može da se prevede. Koristi se `binary_search_by(|x| x.total_cmp(&target))`.
- **Mesto u isečku.** Ako se pretražuje `&nums[5..]`, rezultat se broji od početka isečka, pa mu treba dodati 5.
- **Sortiranje zbog jedne pretrage.** Sortiranje je O(n log n), a `contains` samo O(n). Isplati se tek kad je pretraga mnogo.
