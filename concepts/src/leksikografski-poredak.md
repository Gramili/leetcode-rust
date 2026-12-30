---
title: Lexicographic order
serbian: Leksikografski poredak
summary: Poređenje nizova kao reči u rečniku: odlučuje prvo mesto na kom se razlikuju.
related: permutacije, ordering, sortiranje, tekst, isecak, faktorijelni-brojni-sistem
---
## Pravilo

Dva niza se porede od početka, mesto po mesto. Prvo mesto na kom se razlikuju odlučuje koji je manji, a sve iza njega nije važno. Ako se jedan niz završi pre nego što se nađe razlika, kraći je manji.

```niz
a | [4] [2] {3} 9 9
b | [4] [2] {5} 0 0
```

Ovde je `a` manji, zbog trojke i petice. Devetke iza njih ništa ne menjaju.

Tako se slažu reči u rečniku, odakle i ime: *leksikon* je rečnik. Isto pravilo važi za brojeve sa istim brojem cifara, datume u obliku godina, mesec, dan, i verzije programa.

## U Rustu

Isečci, nizovi, `Vec`, tekstovi i torke se operatorima `<`, `>` i metodom `cmp` porede baš ovako. Nije potrebna nikakva petlja:

```rust
assert!([4, 2, 3, 9, 9] < [4, 2, 5, 0, 0]);
assert!(vec![1, 2] < vec![1, 2, 0]); // kraći je manji
assert!("marka" < "marko");
assert!((2026, 12, 31) < (2027, 1, 1));
```

Zato i sortiranje niza nizova daje rečnički redosled, bez ikakvog dodatka:

```rust
let mut rows = vec![vec![2, 1], vec![1, 9, 9], vec![1]];
rows.sort_unstable();
assert_eq!(rows, [vec![1], vec![1, 9, 9], vec![2, 1]]);
```

## Zašto su prva mesta najvažnija

Promena na ranijem mestu je jača od svih promena iza njega zajedno. Iz toga slede dva pravila koja se stalno koriste:

- Da niz postane **što manje veći**, promeni mesto koje je što bliže kraju.
- Da ceo niz bude **najmanji**, na svako mesto redom stavi najmanje što može. To je [pohlepni izbor](pojam:pohlepni-izbor) i ovde je uvek ispravan, jer nijedna kasnija dobit ne može da nadoknadi lošije ranije mesto.

Među svim redosledima istih brojeva je zato najmanji onaj koji raste, a najveći onaj koji opada.

## Sledeći po redu

Zadatak [Next Permutation](problem:0031#zadatak) traži prvi redosled veći od datog. Pravila iznad daju ceo postupak:

1. Nađi mesto najbliže kraju koje može da poraste, dakle ono iza kog postoji veći broj.
2. Stavi na njega najmanji od većih brojeva iza njega.
3. Sve iza tog mesta složi da bude najmanje, dakle rastuće.

```niz
polazni | 4 [2] 5 3 (3) 1
posle zamene | 4 {3} 5 3 2 1
kraj rastuće | 4 {3} [1] [2] [3] [5]
```

Oba poređenja može da proveri i sam Rust:

```rust
let start = [4, 2, 5, 3, 3, 1];
let next = [4, 3, 1, 2, 3, 5];
assert!(start < next);
// Svaki drugi redosled koji počinje sa 4, 3 je veći od ovog.
assert!(next < [4, 3, 1, 2, 5, 3]);
```

## Najmanji zapis među jednako dobrim putevima

Često se traži najkraći put, a među jednakima onaj čiji je zapis koraka prvi po abecedi. Tada je dovoljno za svako mesto pamtiti samo najbolji par (dužina, zapis). Razlog je što isti nastavak čuva poredak: ako je P pre Q, i P + s je pre Q + s.

To ne važi za bilo koje dve reči. Kad je jedna početak druge, nastavak može da okrene poredak:

```rust
assert!("l" < "ld");
assert!("lu" > "ldu"); // isti nastavak, obrnut poredak
```

Kod puteva jednake dužine to ne može da se desi, pod uslovom da **svaki korak ima dužinu veću od nule**. Put čiji zapis počinje drugim zapisom tada je strogo duži. Na tome počiva zadatak [The Maze III](problem:0499#zadatak), gde se vide i dva načina da se zapis uopšte ne nosi uz mesto.

## Zamke

- **Brojevi kao tekst.** Tekst `"10"` je manji od `"9"`, jer se prvo porede znakovi `1` i `9`. Dužina ne igra ulogu dok postoji razlika. Pomaže dopuna nulama: `"09"` je manje od `"10"`.

```rust
assert!("10" < "9");
assert!("09" < "10");
assert!(10 > 9);
```

- **Velika i mala slova.** Tekst se poredi po kodovima znakova, a sva velika engleska slova su pre malih. Zato je `"Zora" < "ana"`.
- **Naša slova.** Č, ć, đ, š i ž imaju veće kodove od z, pa bi „čaj“ došao posle „zub“. Pravi abecedni red traži posebna pravila, koja standardna biblioteka nema.

```rust
assert!("Zora" < "ana");
assert!("čaj" > "zub");
```

Za sve brojeve od 1 do n redosled teksta može da se dobije i bez ijednog teksta i bez poređenja: iz svakog broja se izračuna [sledeći](problem:0386#sledeci).

Kad se traži samo k-ti među njima, ni hod nije potreban: brojevi koji počinju istim ciframa stoje zajedno, a koliko ih je [može da se izračuna](problem:0440#zadatak), pa se preskaču odjednom.

## Koliko košta

Poređenje staje na prvoj razlici. Kod nasumičnih podataka je to obično prvo ili drugo mesto. U najgorem slučaju, kad su nizovi jednaki ili imaju dug zajednički početak, čitaju se celi, pa je to O(dužina). Sortiranje n tekstova dužine m zato u najgorem slučaju nije O(n log n), nego O(m · n log n).

Obilazak svih redosleda po veličini rešava zadatak [Permutations II](problem:0047#sledeci).
