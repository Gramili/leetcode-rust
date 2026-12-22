---
title: Sorting
serbian: Sortiranje
summary: Uredi podatke, da bi jedno poređenje moglo da odbaci mnogo mogućnosti odjednom.
related: radiks-sortiranje, sortiranje-umetanjem, sortiranje-spajanjem, sort-unstable-by-key, dva-pokazivaca, ordering, binarna-pretraga, izbor-k-tog-elementa, preskakanje-duplikata, partition-point, spajanje-sortiranih-nizova, podeli-pa-vladaj, binaryheap, binary-search, kanonski-oblik, intervali, pokretna-linija, holandska-zastava, stabilna-podela
---
## Zašto sortirati

Sortiranje retko kad je cilj. Najčešće je priprema: u uređenom nizu su stvari koje su bile skrivene odjednom očigledne.

- Najmanji i najveći element su na krajevima.
- Jednaki elementi su jedan do drugog.
- Ako je element prevelik, preveliki su i svi desno od njega.

```niz
pre | 3 8 11 2 7 15
posle | 2 3 7 8 11 15
```

## Cena

Sortiranje poređenjem košta **O(n log n)**. Za milion elemenata to je oko dvadeset miliona poređenja, što je mnogo bliže linearnom nego kvadratnom. Zato važi dobro pravilo: ako je trenutno rešenje O(n²), sortiranje je „besplatno“, jer ga ne pogoršava.

Ako rešenje u O(n) već postoji, sortiranje ga u teoriji kvari. U praksi ume da bude i brže, jer kroz memoriju ide redom. Primer je merenje uz [Two Sum](problem:0001#poredjenje).

Celi brojevi se mogu urediti i bez poređenja, u O(n): [radiks sortiranje](pojam:radiks-sortiranje) ih razvrstava po bajtovima. U zadatku [Longest Consecutive Sequence](problem:0128#bajtovi), koji izričito traži O(n), to je bilo brže i od heš skupa.

## Sortiranje u Rustu

```rust
let mut numbers = vec![3, 8, 11, 2, 7, 15];
numbers.sort();
assert_eq!(numbers, [2, 3, 7, 8, 11, 15]);

// Opadajuće: obrni poređenje.
numbers.sort_by(|a, b| b.cmp(a));
assert_eq!(numbers, [15, 11, 8, 7, 3, 2]);

// Po nekoj osobini: ovde po dužini reči.
let mut words = vec!["jabuka", "rak", "lopta"];
words.sort_by_key(|w| w.len());
assert_eq!(words, ["rak", "lopta", "jabuka"]);
```

`sort` je **stabilan**: elementi koji su jednaki ostaju u istom redosledu u kom su bili. `sort_unstable` to ne obećava, ali ne zauzima dodatnu memoriju i obično je brži. Kod običnih brojeva se razlika ne vidi, jer se dve jednake petice ne razlikuju. Više na stranici [sort_unstable_by_key](pojam:sort-unstable-by-key). Kako se sortira spajanjem, opisano je na stranici [Sortiranje spajanjem](pojam:sortiranje-spajanjem), a umetanjem na stranici [Sortiranje umetanjem](pojam:sortiranje-umetanjem).

Brojevi sa decimalama ne mogu direktno u `sort`, jer `NaN` nema mesto u redosledu. Za njih postoji `total_cmp`:

```rust
let mut times = vec![2.5, 0.1, 1.7];
times.sort_by(f64::total_cmp);
assert_eq!(times, [0.1, 1.7, 2.5]);
```

## Kad položaji moraju da ostanu

Sortiranje briše podatak o tome gde je element bio. Ako zadatak traži indekse, sortiraju se indeksi, a vrednosti ostaju na miru:

```rust
let nums = [3, 8, 11, 2, 7, 15];
let mut order: Vec<usize> = (0..nums.len()).collect();
order.sort_unstable_by_key(|&i| nums[i]);

assert_eq!(order, [3, 0, 4, 1, 2, 5]);
assert_eq!(nums[order[0]], 2); // najmanji broj je bio na indeksu 3
```

Tako radi [drugo rešenje za Two Sum](problem:0001#dva_pokazivaca).

## Šta posle sortiranja

- **[Binarna pretraga](pojam:binarna-pretraga)** nalazi element u O(log n): `binary_search`.
- **[Dva pokazivača](pojam:dva-pokazivaca)** nalaze par sa traženim zbirom u O(n).
- **Poređenje suseda** otkriva duplikate u jednom prolazu.

```rust
let mut numbers = vec![4, 1, 3, 1, 2];
numbers.sort_unstable();

assert!(numbers.windows(2).any(|pair| pair[0] == pair[1])); // ima duplikata
assert_eq!(numbers.binary_search(&3), Ok(3));               // na indeksu 3
assert!(numbers.binary_search(&9).is_err());                // nema ga
```

Intervali poređani po početku spajaju se u jednom prolazu, jer svaki treba uporediti samo sa poslednjom celinom: [Merge Intervals](problem:0056#sortiranje).

## Na šta paziti

- Sortiranje menja niz. Ako ti treba i originalni redosled, napravi kopiju ili sortiraj indekse.
- Binarna pretraga nad nesortiranim nizom ne prijavljuje grešku, nego vraća besmislen rezultat.
- Ne sortiraj ako ti treba samo najmanji ili najveći element. Za to je dovoljan jedan prolaz: `iter().min()`.
