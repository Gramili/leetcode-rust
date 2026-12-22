---
title: Rotated array
serbian: Rotiran niz
summary: Uređen niz čiji je početak prebačen na kraj: dva rastuća dela i jedan prekid između njih.
related: binarna-pretraga, binary-search, partition-point, niz, sortiranje
---
## Šta je

Uzmi rastući niz i prebaci nekoliko brojeva sa početka na kraj, ne menjajući im redosled. Dobio si rotiran niz.

```niz
uređen | (0) (1) (2) 4 5 6 7
rotiran za 3 | 4 5 6 7 (0) (1) (2)
```

Takav niz nastaje i bez namere. Kružna memorija u kojoj najnoviji zapis prepisuje najstariji izgleda baš ovako: brojevi rastu, pa na jednom mestu skoče unazad.

U Rustu rotaciju rade `rotate_left` i `rotate_right`, u istom nizu i bez dodatne memorije srazmerne njegovoj dužini:

```rust
let mut nums = [0, 1, 2, 4, 5, 6, 7];
nums.rotate_left(3);
assert_eq!(nums, [4, 5, 6, 7, 0, 1, 2]);

// Još 4, ukupno 7 koliko ima i brojeva, i sve je kao na početku.
nums.rotate_left(4);
assert_eq!(nums, [0, 1, 2, 4, 5, 6, 7]);
```

## Tri činjenice na kojima sve počiva

Pretpostavka je da su brojevi različiti.

1. **Prekid je najviše jedan.** Na svim ostalim mestima sledeći broj je veći od prethodnog.
2. **Svaki broj levo od prekida je veći od svakog desno.** Desni deo su brojevi koji su nekad bili na početku, dakle najmanji.
3. **Kad se niz preseče bilo gde, bar jedna strana je potpuno uređena.** Prekid ne može da bude na obe.

Iz druge činjenice sledi da se za svaki broj zna kom delu pripada, i to iz jednog poređenja sa prvim brojem.

## Gde je prekid

Pitanje „da li je broj veći ili jednak prvom“ ima odgovor „da“ u celom levom delu, a „ne“ u celom desnom. To je dovoljno za [binarnu pretragu](pojam:binarna-pretraga) granice, iako niz nije uređen:

```niz
x >= 4 ? | {4} {5} {6} {7} 0 1 2
granica | ~4 ~5 ~6 ~7 [0] ~1 ~2
```

```rust
fn break_at(nums: &[i32]) -> usize {
    match nums.first() {
        Some(&first) => nums.partition_point(|&x| x >= first),
        None => 0,
    }
}

assert_eq!(break_at(&[4, 5, 6, 7, 0, 1, 2]), 4);
assert_eq!(break_at(&[3, 1]), 1);
assert_eq!(break_at(&[1, 2, 3]), 3); // nije rotiran: prekid je iza kraja
```

Na mestu prekida je **najmanji** broj. Ako prekida nema, najmanji je prvi. Oba slučaja pokriva ostatak pri deljenju:

```rust
let smallest = |nums: &[i32]| {
    let first = nums[0];
    nums[nums.partition_point(|&x| x >= first) % nums.len()]
};

assert_eq!(smallest(&[4, 5, 6, 7, 0, 1, 2]), 0);
assert_eq!(smallest(&[1, 2, 3]), 1);
```

## Najmanji broj

Najmanji broj je na granici iz prethodnog odeljka, pa ga nalazi isto polovljenje. Zadatak [Find Minimum in Rotated Sorted Array](problem:0153) poredi tri načina:

- **[Granica po prvom broju](problem:0153#granica)**, preko `partition_point`, kao gore.
- **[Poređenje sredine sa poslednjim](problem:0153#poslednji).** Ako je sredina veća od kraja dela, prekid je desno; inače najmanji nije desno od sredine. Ne treba poseban slučaj za niz koji nije rotiran.
- **[Polovine](problem:0153#polovine).** Deo čiji je prvi broj manji od poslednjeg je uređen, pa je njegov najmanji prvi. Ostali se dele.

Sva tri su O(log n), ali brzina nije ista: verzija iz biblioteke nema skok koji zavisi od podataka.

## Pretraga u rotiranom nizu

Obična binarna pretraga ne radi, jer „manji je levo“ više ne važi. Zadatak [Search in Rotated Sorted Array](problem:0033) pokazuje tri načina da se to popravi:

- **[Nađi prekid](problem:0033#prekid)**, pa traži u delu kom broj pripada. Dve jednostavne pretrage.
- **[Gledaj koja je polovina uređena](problem:0033#sortirana_polovina).** Za nju se iz krajeva odmah zna da li sadrži broj. Koristi treću činjenicu.
- **[Promeni pravilo poređenja](problem:0033#redosled).** Po paru „da li je iza prekida, vrednost“ ceo niz je rastući, pa radi i obična pretraga.

Sva tri su O(log n).

## Pomereno mesto

Kad se prekid jednom nađe, rotiran niz može da se koristi kao da je uređen. Mesto `i` u zamišljenom uređenom nizu je mesto `(i + prekid) % n` u stvarnom:

```rust
let nums = [4, 5, 6, 7, 0, 1, 2];
let (start, n) = (4, nums.len());

let sorted: Vec<i32> = (0..n).map(|i| nums[(i + start) % n]).collect();
assert_eq!(sorted, [0, 1, 2, 4, 5, 6, 7]);
```

Isti račun koriste i kružne strukture, na primer `VecDeque`: podaci se ne pomeraju, nego se pamti gde je početak.

## Kad se brojevi ponavljaju

Tada druga činjenica ne važi u potpunosti: broj jednak prvom može da stoji i levo i desno od prekida.

```niz
rotiran | 1 1 1 {2} 1
isto rotiran | 1 {2} 1 1 1
```

Oba su nastala od istog uređenog niza, `[1, 1, 1, 1, 2]`, a dvojka u njima može da bude bilo gde. Dok se ne pogleda baš njeno mesto, ništa ne otkriva gde je. Zato je u najgorem slučaju neophodno O(n), i nijedan postupak to ne može da izbegne.

Isto važi i za najmanji broj: u [Find Minimum in Rotated Sorted Array II](problem:0154) je najmanji baš ta skrivena dvojka, samo obrnuto, jedna nula među jedinicama. Svako rešenje u najgorem slučaju mora da pogleda svih n mesta.

Obično ipak nije tako loše. Broj jednak prvom sme da stoji iza prekida samo na samom kraju niza, pa je dovoljno [skinuti taj kraj](problem:0081#bez_kraja). Ostatak se polovi kao da duplikata nema. Zadatak [Search in Rotated Sorted Array II](problem:0081) poredi taj i još tri načina, a [isti trik](problem:0154#bez_kraja) radi i za najmanji broj.

## Na šta paziti

- **Niz koji nije rotiran je poseban slučaj rotiranog.** Prekid je tada na mestu `n`, koje nije ispravan indeks.
- **Poređenje sa prvim ili sa poslednjim.** Oba rade, ali sa različitim znakom. Izaberi jedno i drži ga se.
- **Niz od jednog ili dva broja.** Na njima se najbrže vidi pogrešna granica.
- **Dve rotacije su opet jedna.** Rotiranje za 3 pa za 4 je isto što i rotiranje za 7. Zato prekid nikad nije više od jednog.
