---
title: Spiral traversal
serbian: Obilazak po spirali
summary: Prođi kroz tabelu prsten po prsten, od spoljne ivice ka sredini, bez oznaka o tome gde si bio.
related: matrica, simulacija, dva-pokazivaca, transponovanje, checked-add-signed, extend, izmena-u-mestu, obilazak-po-dijagonalama
---
## Šta je

Kreće se iz gornjeg levog ugla: desno dok ima mesta, pa dole, levo i gore. Kad se krug zatvori, isto se ponovi za jedno polje dublje.

```niz
red 0 | [1] [2] [3] [4]
red 1 | [10] (11) (12) [5]
red 2 | [9] [8] [7] [6]
```

Označen je spoljni prsten. Unutrašnji su ovde samo dva polja u jednom redu, i baš takav kraj pravi najviše grešaka.

## Glavna činjenica

**Neobiđeni deo je uvek pravougaonik.** Svaki pravi deo spirale uzme mu celu jednu stranicu, dakle jedan red ili jednu kolonu, a ono što ostane je opet pravougaonik.

Iz toga sledi da oznake po poljima nisu potrebne. Pravougaonik opisuju četiri broja, ili samo širina i visina ako se mesto pamti posebno.

## Četiri granice

Svaka stranica se pročita, pa se njena granica odmah pomeri:

```rust
fn spiral(grid: &[Vec<i32>]) -> Vec<i32> {
    // Neobiđeni su redovi top..bottom i kolone left..right.
    let (mut top, mut bottom) = (0, grid.len());
    let (mut left, mut right) = (0, grid[0].len());
    let mut order = Vec::new();

    while top < bottom && left < right {
        order.extend(&grid[top][left..right]);
        top += 1;

        right -= 1;
        order.extend(grid[top..bottom].iter().map(|row| row[right]));

        if top < bottom {
            bottom -= 1;
            order.extend(grid[bottom][left..right].iter().rev());
        }
        if left < right {
            let side = grid[top..bottom].iter().rev();
            order.extend(side.map(|row| row[left]));
            left += 1;
        }
    }
    order
}

let grid = vec![vec![1, 2, 3, 4], vec![10, 11, 12, 5], vec![9, 8, 7, 6]];
assert_eq!(spiral(&grid), (1..=12).collect::<Vec<_>>());
```

Dve provere u sredini su srce postupka. Kad je ostao samo jedan red, gornji i donji su **isti** red. Bez prve provere bi se pročitao dvaput, jednom u svakom smeru. Druga provera štiti isto tako jednu kolonu.

Koraci su nacrtani u zadatku [Spiral Matrix](problem:0054#granice).

## Dužine pravih delova

Vodoravni delovi imaju redom n, n − 1, n − 2... polja, a uspravni m − 1, m − 2... Kad se to zna, dovoljno je brojati korake:

```rust
/// Dužine pravih delova spirale za tabelu sa rows redova i cols kolona.
fn runs(rows: usize, cols: usize) -> Vec<usize> {
    let mut left = [cols, rows - 1];
    let mut all = Vec::new();
    for turn in 0.. {
        let steps = left[turn % 2];
        if steps == 0 {
            break;
        }
        left[turn % 2] -= 1;
        all.push(steps);
    }
    all
}

assert_eq!(runs(3, 5), [5, 2, 4, 1, 3]);
assert_eq!(runs(4, 4), [4, 3, 3, 2, 2, 1, 1]);
assert_eq!(runs(3, 5).iter().sum::<usize>(), 15);
```

Ovde nema posebnog slučaja za jedan red ili kolonu: dužina jednostavno padne na nulu. Vidi [treće rešenje zadatka 54](problem:0054#duzine). Spirala od sredine ka spolja ima iste dužine obrnutim redom, za kvadrat 1, 1, 2, 2, 3, 3...

## Kvadratna tabela

Kad su redovi i kolone jednako dugi, gornja i leva granica su uvek jednake, kao i donja i desna. Dovoljna su dva broja, a jedan red ili jedna kolona nikad ne ostanu. Jedini ostatak je srednje polje za neparno n. Tako radi izabrano rešenje za [Spiral Matrix II](problem:0059#granice).

Uglove tada treba podeliti tako da svaki pripadne tačno jednoj stranici. Jedna ispravna podela:

| Stranica | Opseg | Uglovi |
|---|---|---|
| gornji red | `first..=last` | oba gornja |
| desna kolona | `first + 1..=last` | donji desni |
| donji red | `first..last`, unazad | donji levi |
| leva kolona | `first + 1..last`, unazad | nijedan |

## Broj polja bez hodanja

Za svako polje se može izračunati koje je po redu. Prsten je udaljenost od najbliže ivice. Pre prstena r je u kvadratu n × n potrošeno 4 · r · (n − r) polja:

```rust
fn before_ring(n: usize, ring: usize) -> usize {
    4 * ring * (n - ring)
}

// Razlika celog kvadrata i onoga što je ostalo unutra.
for n in 1..10 {
    for ring in 0..=n / 2 {
        let inner = n - 2 * ring;
        assert_eq!(before_ring(n, ring), n * n - inner * inner);
    }
}
```

Uz to ide i udaljenost po prstenu, što je objašnjeno u [trećem rešenju zadatka 59](problem:0059#formula). Takav račun vredi kad je potrebno samo jedno polje velike tabele.

## Kada ne pomaže

- **Prepreke ili nepravilan oblik.** Ostatak tada nije pravougaonik. Treba hodati i pamtiti obiđena polja, kao u [drugom rešenju zadatka 54](problem:0054#oznake).
- **Kad redosled nije bitan.** Običan prolaz red po red čita memoriju redom i brži je od svake spirale.

## Zamke

- **Dvaput pročitan poslednji red ili kolona.** Najčešća greška. Kvadratne tabele je ne otkriju, pa probaj 1 × n, n × 1 i 3 × 5.
- **Granica ispod nule.** Ako je desna granica poslednja važeća kolona, kod jedne kolone bi pala na −1, a `usize` to ne može. Opseg čiji kraj **ne pripada** delu nema taj problem.
- **Smer.** Za suprotan smer kretanja nije dovoljno obrnuti rezultat: to je spirala od sredine. Treba zameniti uloge redova i kolona.

## Složenost

O(m · n) vremena, jer se svako polje dodirne jednom. Dodatna memorija je O(1) za granice ili dužine, a O(m · n) ako se pamte oznake.
