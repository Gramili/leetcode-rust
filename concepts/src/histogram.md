---
title: Histogram
summary: Red stubova iste širine, jedan do drugog. Zadaci sa njim pitaju šta staje unutar stubova ili između njih.
related: niz, najblizi-manji, monotoni-stek, matrica, stek, prefiksni-maksimumi
---
## Šta je to

Histogram je crtež niza brojeva: za svaki broj po jedan stub, svi širine 1, tesno jedan uz drugi. Visina stuba je broj. U statistici tako izgleda koliko se puta nešto pojavilo. U zadacima je važniji sam **oblik**, izlomljena površ iznad zajedničkog tla.

```niz
mesto  | 0 1 2 3 4 5 6
visina | 2 1 4 5 3 3 2
```

U programu je to običan `Vec<i32>`. Posebna struktura ne postoji, i sva pitanja o obliku su pitanja o nizu.

## Dva osnovna pitanja

| Pitanje | Šta ograničava | Šta se traži za svaki stub |
|---|---|---|
| Šta staje **unutar** stubova? | najniži stub u opsegu | prvi **niži** levo i desno |
| Šta staje **između** stubova? | niža od dve ivice | najviši, ili prvi **viši** levo i desno |

Prvo pitanje je [Largest Rectangle in Histogram](problem:0084), a drugo [Trapping Rain Water](problem:0042). Crtež im je isti, i lako se pomešaju, ali im je uslov suprotan.

## Pravougaonik unutar histograma

Pravougaonik koji pokriva stubove od `from` do `to` ne može da bude viši od najnižeg među njima. Zato je

```rust
/// Najveća površina koja pokriva baš stubove from..to.
fn area(heights: &[i32], from: usize, to: usize) -> i32 {
    let lowest = heights[from..to].iter().min().unwrap();
    lowest * (to - from) as i32
}

let h = [2, 1, 4, 5, 3, 3, 2];
assert_eq!(area(&h, 2, 4), 8); // 4 i 5: visina 4, širina 2
assert_eq!(area(&h, 2, 6), 12); // 4 5 3 3: visina 3, širina 4
assert_eq!(area(&h, 0, 7), 7); // svi: visina 1
```

Iz ovoga sledi zapažanje na kom stoje brza rešenja. Najbolji pravougaonik je visok **tačno** koliko neki od stubova koje pokriva. Da nije, mogao bi da bude viši. Kandidata zato nema n², koliko ima parova krajeva, nego samo n, po jedan za svaki stub kao najniži. Kako se za svaki nađe dokle sme da se širi, objašnjeno je na stranici [Najbliži manji](pojam:najblizi-manji).

## Histogram sakriven u tabeli

Histogram se često pojavi tamo gde ga zadatak ne pominje. Uzmi tabelu nula i jedinica, stani na jedan red i gledaj naviše. U svakoj koloni stoji nekoliko jedinica jedna na drugoj, do prve nule. To su stubovi, a red je tlo.

```niz
red 0         | ~0 1 1 ~0
red 1         | 1 1 1 1
red 2 (tlo)   | 1 1 ~0 1
visine        | [2] [3] [0] [2]
```

Visine za sledeći red se ne računaju iz početka. Jedinica stub podigne za jedan, a nula ga sruši:

```rust
fn next_row(heights: &mut [i32], row: &[u8]) {
    for (height, &cell) in heights.iter_mut().zip(row) {
        *height = if cell == 1 { *height + 1 } else { 0 };
    }
}

let mut heights = vec![0; 4];
for row in [[0, 1, 1, 0], [1, 1, 1, 1], [1, 1, 0, 1]] {
    next_row(&mut heights, &row);
}
assert_eq!(heights, [2, 3, 0, 2]);
```

Svaki pravougaonik od jedinica čije je dno u tom redu je pravougaonik u tom histogramu. Zato zadatak [Maximal Rectangle](problem:0085#histogrami) samo primeni rešenje zadatka 84 na svaki red. Teži zadatak se sveo na lakši, ponovljen nekoliko puta.

## Na šta paziti

- **Stub visine 0.** To je rupa do tla. Pravougaonik ne može preko nje, a voda u njoj može da stoji.
- **Jednake visine.** Površ je ravna, pa više stubova daje isti najbolji pravougaonik. Pogrešno izabrano `<` ili `<=` tu odseče pola širine.
- **Krajevi.** Levo od prvog i desno od poslednjeg stuba nema ničega. Često je zgodno zamisliti tamo stub visine 0.
- **Opseg broja.** Površina je proizvod dužine i visine. Za 100.000 stubova visine 10.000 je milijarda, što u `i32` još staje. Za malo veće granice više ne bi.

## Kada pomisliti na histogram

Kad zadatak ima uzastopne elemente i traži nešto što zavisi od **najmanjeg** u opsegu puta dužina opsega. Primeri su najveći pravougaonik, najduži period u kom je svaki dan bilo bar toliko posetilaca, ili najveći slobodan prostor na planu.
