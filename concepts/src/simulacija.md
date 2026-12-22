---
title: Simulation
serbian: Simulacija
summary: Uradi tačno ono što je u zadatku opisano, korak po korak, i prati stanje.
related: ciklus-i-korak, matrica, gruba-sila, konacni-automat, obilazak-po-spirali, celularni-automat
---
## Ideja

Neki zadaci ne traže pametnu ideju, nego tačno izvođenje opisanog postupka: robot se kreće po tabli, voda puni posude, slova se upisuju određenim redom. Simulacija taj postupak prevede u kod. Pamti se **stanje**, recimo položaj i smer, a svaki krug petlje je jedan korak opisa.

Teškoća nije u algoritmu, nego u tome da se ništa ne preskoči: šta se dešava na ivici, na samom početku i na kraju.

## Primer: lopta između dva zida

Položaj se menja za jedan, a na zidu se smer obrne. Stanje su dva broja.

```niz
ide desno | _ _ [2] _
kod zida | _ _ _ (3)
ide levo | _ _ [2] _
```

```rust
/// Položaji lopte na stazi od `width` polja, počev od nule.
fn bounce(width: i32, steps: usize) -> Vec<i32> {
    let (mut position, mut direction) = (0, 1);
    let mut path = vec![position];
    for _ in 0..steps {
        // Prvo proveri da li bi korak izašao, pa tek onda kreni.
        if !(0..width).contains(&(position + direction)) {
            direction = -direction;
        }
        position += direction;
        path.push(position);
    }
    path
}

assert_eq!(bounce(4, 7), [0, 1, 2, 3, 2, 1, 0, 1]);
```

Isto kretanje, samo između gornjeg i donjeg reda, rešava [Zigzag Conversion](problem:0006#redovi).

## Smerovi kao podaci

Kad ima više smerova, četiri grane sa `if` lako postanu izvor grešaka. Preglednije je smer zapisati kao pomak i držati sve pomake u nizu. Skretanje je tada samo sledeći indeks:

```rust
const MOVES: [(i32, i32); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];

/// Robot: 'F' je korak napred, 'R' okret udesno.
fn walk(commands: &str) -> (i32, i32) {
    let (mut row, mut col, mut facing) = (0, 0, 0);
    for command in commands.chars() {
        match command {
            'F' => {
                row += MOVES[facing].0;
                col += MOVES[facing].1;
            }
            'R' => facing = (facing + 1) % MOVES.len(),
            other => panic!("nepoznata komanda {other}"),
        }
    }
    (row, col)
}

assert_eq!(walk("FFRF"), (1, 2));       // dva udesno, pa jedan nadole
assert_eq!(walk("FRFRFRFR"), (0, 0));   // pun krug vraća na početak
```

Isti raspored pomaka se koristi i za spiralni obilazak matrice (LeetCode 54).

## Šta izabrati za stanje

Najkorisnije pitanje je: **šta moram da znam da bih uradio sledeći korak?** Sve ostalo je višak.

U [Zigzag Conversion](problem:0006#matrica) prvo rešenje pamti celu tabelu, i praznine između slova. Sledeći korak zavisi samo od reda i smera, pa je dovoljno pamtiti to dvoje i slova po redovima. Još jedan korak dalje, praćenje se zameni računom: to je tema stranice [ciklus i korak](pojam:ciklus-i-korak).

## Složenost

Vreme je broj koraka puta cena jednog koraka. Zato treba pogledati ograničenja: hiljadu koraka je ništa, a milijardu traje sekundama. Kad je koraka previše, obično postoji jedno od dva:

- postupak se **ponavlja**, pa dugačak deo može da se preskoči;
- rezultat ima **formulu**, pa koraci nisu ni potrebni.

## Na šta paziti

- **Redosled unutar koraka.** „Upiši, pa pomeri“ i „pomeri, pa upiši“ daju različite rezultate. Prati tačno kako piše u zadatku.
- **Istovremene promene.** Ako se sva polja menjaju odjednom, kao u igri života (LeetCode 289), nove vrednosti ne smeju da utiču na račun ostalih u istom koraku. Najlakše je pisati u drugu tabelu.
- **Najmanji slučajevi.** Tabla sa jednim redom ili nula koraka otkriva pogrešnu proveru ivice.
- **Ispisuj međukorake.** Simulacija se lako proverava poređenjem sa primerom, korak po korak.
