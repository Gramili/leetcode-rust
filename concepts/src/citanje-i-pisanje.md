---
title: Read and write pointers
summary: Dva indeksa kroz isti niz: jedan čita svaki element, a drugi upisuje samo ono što ostaje.
related: dva-pokazivaca, izmena-u-mestu, niz, vec, dedup, retain, copy-within
---
## Čemu služi

Iz niza treba ukloniti neke elemente, ali bez drugog niza. Uklanjanje jednog po jednog pomera ceo ostatak svaki put, pa vreme raste sa kvadratom dužine.

Ova tehnika to rešava u jednom prolazu. Jedan indeks, `read`, ide redom kroz ceo niz. Drugi, `write`, pokazuje gde ide sledeći element koji ostaje. Svaki se premesti najviše jednom, i to pravo na konačno mesto.

## Kako radi

Uklanja se broj 3 iz niza `[3, 7, 3, 3, 5]`:

```niz
početak            | 3 7 3 3 5
7 ide na mesto 0   | {7} [7] 3 3 5
5 ide na mesto 1   | 7 {5} 3 3 [5]
važi prvih k = 2   | {7} {5} ~3 ~3 ~5
```

```rust
fn remove_all(nums: &mut [i32], val: i32) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        if nums[read] != val {
            nums[write] = nums[read];
            write += 1;
        }
    }
    write
}

let mut nums = [3, 7, 3, 3, 5];
let k = remove_all(&mut nums, 3);

assert_eq!(k, 2);
assert_eq!(nums[..k], [7, 5]);
```

Niz se ne skraćuje. Funkcija vraća dužinu dela koji važi, a iza njega ostaje stari sadržaj.

## Zašto je tačno

U svakom trenutku niz ima tri dela:

| Deo | Šta je u njemu |
|---|---|
| `0..write` | gotov rezultat, po redu |
| `write..read` | sadržaj koji više nikome ne treba |
| `read..` | elementi koji još nisu pročitani |

`read` se uveća u svakom krugu, a `write` samo ponekad. Zato `write` nikad ne prestigne `read`, i upis nikad ne dira nešto nepročitano. To je cela bezbednost postupka.

Redosled ostaje isti: elementi se upisuju onim redom kojim se čitaju.

## Isti kod, drugi uslov

Petlja se ne menja, samo pitanje „da li ovaj ostaje“:

| Zadatak | Uslov |
|---|---|
| [26. Remove Duplicates](problem:0026#citanje_i_pisanje) | različit je od prethodnog |
| [27. Remove Element](problem:0027#citanje_i_pisanje) | različit je od zadatog broja |
| nule na kraj | različit je od nule, pa se ostatak popuni nulama |
| [80. Remove Duplicates II](problem:0080#dva_unazad) | različit je od broja dva mesta ranije |
| najviše k istih | različit je od `nums[write - k]` |

Poslednji red je koristan obrazac. Upoređuje se sa **već upisanim** delom, a ne sa onim što se čita:

```rust
/// U sortiranom nizu ostavlja najviše dva primerka svake vrednosti.
fn at_most_two(nums: &mut [i32]) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        if write < 2 || nums[read] != nums[write - 2] {
            nums[write] = nums[read];
            write += 1;
        }
    }
    write
}

let mut nums = [1, 1, 1, 2, 2, 3];
let k = at_most_two(&mut nums);
assert_eq!(nums[..k], [1, 1, 2, 2, 3]);
```

## Upis bez pitanja

Uslov u petlji ima skrivenu cenu. Procesor pogađa njegov ishod unapred, a kad pogreši, odbaci započet posao. Ako elementi odlaze nasumično, to se dešava često.

Pošto mesto `write` sme da se prebriše u svakom slučaju, upis može da bude bezuslovan. Od uslova tada zavisi samo da li se mesto potvrđuje:

```rust
fn remove_all(nums: &mut [i32], val: i32) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        nums[write] = value;
        write += usize::from(value != val); // true je 1, false je 0
    }
    write
}

let mut nums = [3, 7, 3, 3, 5];
let k = remove_all(&mut nums, 3);
assert_eq!(nums[..k], [7, 5]);
```

Ako broj ne ostaje, `write` stoji, pa sledeći upis ide preko njega. Oba zadatka iz tabele koriste ovaj oblik, jer mu vreme ne zavisi od rasporeda elemenata. Za velike elemente, čiji je upis skup, ili kad je ishod skoro uvek isti, `if` ume da bude bolji.

Treba paziti na redosled. Kad se poredi sa prethodnim elementom, on se mora zapamtiti u promenljivoj **pre** upisa, jer ga upis može prebrisati.

## Elementi koji se ne kopiraju

`nums[write] = nums[read]` radi za brojeve, jer se oni kopiraju. Za `String` se ne prevodi: vrednost ne može da se iznese iz niza i ostavi rupa.

```rust,compile_fail
let mut words = vec![String::from("a"), String::from("b")];
words[0] = words[1];
```

Umesto upisa se tada radi zamena. Ništa se ne kopira, a nepotrebni elementi završe na kraju:

```rust
let mut words: Vec<String> = ["", "kosa", "", "rosa"].map(String::from).to_vec();

let mut write = 0;
for read in 0..words.len() {
    if !words[read].is_empty() {
        words.swap(write, read);
        write += 1;
    }
}
words.truncate(write);
assert_eq!(words, ["kosa", "rosa"]);
```

## U standardnoj biblioteci

Za najčešće uslove petlja ne mora da se piše. [retain](pojam:retain) zadržava elemente koji ispunjavaju uslov, a [dedup](pojam:dedup) uklanja uzastopne jednake. Obe skraćuju `Vec` i rade u jednom prolazu.

Ručna petlja ostaje za slučajeve koje one ne pokrivaju: kad je na raspolaganju samo isečak, kad uslov gleda već upisani deo, ili kad se uz uklanjanje računa još nešto.

## Kada ne pomaže

- **Kad se elementi dodaju.** Ako je rezultat duži od ulaza, `write` bi prestigao `read`. Tada se ide unazad, od kraja, u niz koji je prethodno produžen.
- **Kad stari sadržaj i dalje treba.** Ovde se on gubi.
- **Kad je već poznato jedno mesto za uklanjanje.** Za to postoje `remove` i [swap_remove](pojam:swap-remove).

## Razlika prema dva pokazivača sa krajeva

Oba postupka koriste dva indeksa, pa se često zovu isto. Kod [dva pokazivača](pojam:dva-pokazivaca) sa krajeva indeksi idu jedan ka drugom i odbacuju mogućnosti. Ovde idu u istom smeru, i jedan gradi rezultat dok ga drugi hrani.
