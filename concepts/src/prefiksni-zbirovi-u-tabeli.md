---
title: 2D prefix sums
serbian: Prefiksni zbirovi u tabeli
summary: Zbir svega gore i levo od svakog mesta u tabeli. Zbir bilo kog pravougaonika je tada račun sa četiri broja.
related: prefiksni-zbirovi, ukljucivanje-i-iskljucivanje, niz-razlika, matrica, kretanje-po-mrezi, dinamicko-programiranje
---
## Ideja

[Prefiksni zbirovi](pojam:prefiksni-zbirovi) nad nizom za svako mesto pamte zbir svega levo. U tabeli se pamti zbir svega **gore i levo**: na mestu (r, c) stoji zbir prvih r redova i prvih c kolona. Tabela zbirova ima red i kolonu više od polazne, i oni su popunjeni nulama.

```niz
tabela, red 0  | 1 2 3
tabela, red 1  | 4 5 6
tabela, red 2  | 7 8 9
```

```niz
zbirovi, red 0 | 0 0 0 0
zbirovi, red 1 | 0 (1) 3 (6)
zbirovi, red 2 | 0 5 12 21
zbirovi, red 3 | 0 (12) 27 [45]
```

Zbir polja 5, 6, 8 i 9 je 45 − 6 − 12 + 1 = 28. Pročitana su četiri broja, a toliko bi ih bilo i za pravougaonik od milion polja.

## Zašto četiri broja, i zašto plus

Kreće se od celog dela do donjeg desnog ugla. U njemu ima viška sa dve strane: redovi iznad i kolone levo. I jedan i drugi višak su opet pravougaonici koji počinju u gornjem levom uglu tabele, pa su i njihovi zbirovi zapisani.

Ali ta dva viška se **preklapaju**: polja koja su i iznad i levo oduzeta su dvaput. Zato se jednom vraćaju. To je najmanji slučaj pravila [uključivanja i isključivanja](pojam:ukljucivanje-i-iskljucivanje):

**traženo = ceo − gore − levo + ugao**

| Polje je | ceo | − gore | − levo | + ugao | ukupno |
|---|---|---|---|---|---|
| u pravougaoniku | 1 | 0 | 0 | 0 | 1 |
| samo iznad | 1 | −1 | 0 | 0 | 0 |
| samo levo | 1 | 0 | −1 | 0 | 0 |
| i iznad i levo | 1 | −1 | −1 | 1 | 0 |

## Kod

Granice su ovde poluotvorene, `top..bottom` i `left..right`, kao opsezi u Rustu. Tada u pitanju nema nijednog dodavanja jedinice.

```rust
struct CornerSums {
    sums: Vec<i64>,
    width: usize,
}

impl CornerSums {
    fn new(table: &[Vec<i32>]) -> Self {
        let width = table.first().map_or(0, Vec::len) + 1;
        let mut sums = vec![0; (table.len() + 1) * width];
        for (r, row) in table.iter().enumerate() {
            let mut line = 0; // zbir ovog reda dovde
            for (c, &x) in row.iter().enumerate() {
                line += i64::from(x);
                sums[(r + 1) * width + c + 1] = sums[r * width + c + 1] + line;
            }
        }
        CornerSums { sums, width }
    }

    fn sum(&self, top: usize, left: usize, bottom: usize, right: usize) -> i64 {
        let at = |r: usize, c: usize| self.sums[r * self.width + c];
        at(bottom, right) - at(top, right) - at(bottom, left) + at(top, left)
    }
}

let table = vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]];
let sums = CornerSums::new(&table);
assert_eq!(sums.sum(1, 1, 3, 3), 28); // 5 + 6 + 8 + 9
assert_eq!(sums.sum(0, 0, 3, 3), 45); // cela tabela
assert_eq!(sums.sum(0, 2, 3, 3), 18); // poslednja kolona
assert_eq!(sums.sum(2, 1, 2, 3), 0); // prazan deo
```

Priprema je jedan prolaz, O(m · n), a svako pitanje O(1).

## Dva načina da se tabela popuni

Isto pravilo sa četiri broja radi i pri popunjavanju: novo polje je broj iz tabele, plus zapis iznad, plus zapis levo, minus zapis u uglu. Prostije je voditi zbir tekućeg reda i dodati mu zapis iznad. Rezultat je isti:

```rust
let table = [[2, -1, 4], [0, 3, -5]];
let (mut a, mut b) = ([[0; 4]; 3], [[0; 4]; 3]);
for r in 0..2 {
    let mut line = 0;
    for c in 0..3 {
        a[r + 1][c + 1] = table[r][c] + a[r][c + 1] + a[r + 1][c] - a[r][c];
        line += table[r][c];
        b[r + 1][c + 1] = b[r][c + 1] + line;
    }
}
assert_eq!(a, b);
```

Drugi način pokazuje i šta se u stvari dešava: zbirovi se prave prvo duž redova, pa duž kolona. U tri dimenzije se doda još jedan takav prolaz.

## Za šta se koristi

- **Prosek ili zbir u prozoru.** Zamućenje slike, gde cena po tački ne zavisi od veličine prozora. U obradi slika se ova tabela zove *integral image*.
- **Brojanje.** Ako u tabeli stoje nule i jedinice, zbir je broj jedinica. Pravougaonik je pun jedinica kad je zbir jednak njegovoj površini, pa se i to proverava sa četiri čitanja.
- **Pravougaonik sa zadatim zbirom.** Izaberu se dva reda, a kolone između njih postanu običan niz čiji su prefiksni zbirovi već poznati. Dalje je to [traženje dopune](pojam:trazenje-dopune).

```rust
/// Strana najvećeg kvadrata od samih jedinica, pretragom po strani.
fn largest_square(grid: &[[i32; 5]; 4]) -> usize {
    let mut s = [[0; 6]; 5];
    for r in 0..4 {
        for c in 0..5 {
            s[r + 1][c + 1] = grid[r][c] + s[r][c + 1] + s[r + 1][c] - s[r][c];
        }
    }
    let full = |r: usize, c: usize, k: usize| {
        s[r + k][c + k] - s[r][c + k] - s[r + k][c] + s[r][c] == (k * k) as i32
    };
    (1..=4)
        .rev()
        .find(|&k| (0..=4 - k).any(|r| (0..=5 - k).any(|c| full(r, c, k))))
        .unwrap_or(0)
}

let grid = [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]];
assert_eq!(largest_square(&grid), 2);
```

## Obrnuto: mnogo izmena, jedno čitanje

Kad treba mnogim pravougaonicima dodati po neki broj, a tabela se čita tek na kraju, radi se suprotno, kao kod [niza razlika](pojam:niz-razlika). U četiri ugla se upišu +v, −v, −v i +v, a na kraju se jednom naprave zbirovi:

```rust
let mut d = [[0; 5]; 4];
for (top, left, bottom, right, v) in [(0, 0, 2, 3, 5), (1, 1, 3, 4, 2)] {
    d[top][left] += v;
    d[top][right] -= v;
    d[bottom][left] -= v;
    d[bottom][right] += v;
}
for r in 0..4 {
    for c in 0..5 {
        let up = if r > 0 { d[r - 1][c] } else { 0 };
        let back = if c > 0 { d[r][c - 1] } else { 0 };
        let both = if r > 0 && c > 0 { d[r - 1][c - 1] } else { 0 };
        d[r][c] += up + back - both;
    }
}
assert_eq!(d[0][..4], [5, 5, 5, 0]);
assert_eq!(d[1][..4], [5, 7, 7, 2]);
assert_eq!(d[2][..4], [0, 2, 2, 2]);
```

## Kada ne pomaže

- **Tabela se menja.** Izmena jednog polja kvari sve zapise desno i ispod njega, u najgorem slučaju sve. Ako su izmene retke, prefiksni zbirovi u svakom redu posebno su dobar dogovor: izmena kvari jedan red, a pitanje prolazi kroz redove.
- **Traži se najveći ili najmanji.** Maksimum se ne može oduzeti, pa se višak ne uklanja.
- **Tabela je velika, a skoro prazna.** Zbirovi popune sva polja, i ona koja su bila nula. Tada je bolje čuvati samo popunjena mesta, uređena.
- **Pitanje je samo jedno.** Običan prolaz kroz pravougaonik čita manje od pripreme.

## Na šta paziti

- **Znak ugla.** Ugao se dodaje. Greška se ne vidi na primerima uz gornju ili levu ivicu, jer je tamo ugao nula.
- **Prekoračenje.** Zbir cele tabele raste sa njenom površinom, pa `i32` lako postane premali. Zato je gore `i64`.
- **Pomeranje za jedan.** Polje (r, c) je uračunato tek u zapisu (r + 1, c + 1).
- **Više dimenzija.** Broj zapisa po pitanju je 2 na broj dimenzija: u tri ih je osam.

## Gde se vidi na delu

- [Zbir pravougaonika](problem:0304#uglovi): tabela zbirova se popunjava polje po polje, a zatim se svako pitanje sastavlja od četiri zapisa.
- [Koliko je puta polje ubrojano](problem:0304#zadatak): isti dokaz slikom, sa brojem u svakom polju.
- [Zbirovi po redu](problem:0304#po_redu): korak između, gde je unapred sabrana samo jedna dimenzija.
