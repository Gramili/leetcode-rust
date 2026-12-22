---
title: Loop labels
serbian: Oznaka petlje
summary: Ime spoljne petlje, da bi break ili continue iz unutrašnje petlje delovali na nju.
related: gruba-sila, simulacija, let-else, any-i-all, position
docs: Oznake petlji (Reference) | https://doc.rust-lang.org/reference/expressions/loop-expr.html#loop-labels
docs: Ugnježdene petlje (Rust by Example) | https://doc.rust-lang.org/rust-by-example/flow_control/loop/nested.html
---
## Čemu služi

`break` i `continue` bez ičega deluju na **najbližu** petlju. Kad je petlja u petlji, a odluka se donosi u unutrašnjoj, često treba prekinuti ili nastaviti spoljnu. Bez oznake za to treba pomoćna promenljiva i još jedna provera posle unutrašnje petlje.

Oznaka je ime sa apostrofom ispred, napisano pre petlje i odvojeno dvotačkom: `'outer: for ...`. Isto ime posle `break` ili `continue` kaže na koju se petlju misli.

## Primer: prvi red bez negativnog broja

```rust
fn first_clean_row(rows: &[Vec<i32>]) -> Option<usize> {
    'row: for (r, row) in rows.iter().enumerate() {
        for &x in row {
            if x < 0 {
                // Ovaj red ne valja: odmah na sledeći red.
                continue 'row;
            }
        }
        return Some(r);
    }
    None
}

let rows = vec![vec![1, -2], vec![3, 4], vec![-5]];
assert_eq!(first_clean_row(&rows), Some(1));
assert_eq!(first_clean_row(&[vec![-1]]), None);
```

Isto bez oznake traži zastavicu:

```rust
fn first_clean_row(rows: &[Vec<i32>]) -> Option<usize> {
    for (r, row) in rows.iter().enumerate() {
        let mut clean = true;
        for &x in row {
            if x < 0 {
                clean = false;
                break;
            }
        }
        if clean {
            return Some(r);
        }
    }
    None
}

assert_eq!(first_clean_row(&[vec![1, -2], vec![3, 4]]), Some(1));
```

Ovaj primer se najkraće zapisuje sa [any i all](pojam:any-i-all): `rows.iter().position(|row| row.iter().all(|&x| x >= 0))`. Oznaka je korisna kad unutrašnja petlja, pored provere, i nešto računa ili menja, pa se ne svodi na jedan iterator.

## Kako radi

- Oznaka važi za `loop`, `while` i `for`. `continue 'a` preskače ostatak tela petlje `'a` i prelazi na njen sledeći krug; sve unutrašnje petlje se pri tome napuštaju.
- `break 'a` napušta petlju `'a`. Kod `loop` može da nosi i vrednost: `break 'a vrednost`.
- Oznaka može da stoji i na bloku: `'blok: { ... break 'blok vrednost; ... }`. Tada je to izlaz iz bloka sa vrednošću, a `continue` tu nije dozvoljen.

## Primer na delu

U zadatku [Gas Station](problem:0134#gruba_sila) spoljna petlja bira početnu stanicu, a unutrašnja vozi krug. Čim rezervoar padne ispod nule, `continue 'start` prelazi na sledeći početak. Ako unutrašnja petlja prođe do kraja, posle nje stoji `return`, i do njega se stiže samo kad krug uspe.

## Zamke

- **Apostrof nije navodnik.** `'start` je oznaka, kao i imena životnih veka; prevodilac ih razlikuje po mestu gde stoje.
- **Neiskorišćena oznaka** daje upozorenje. Ako nijedan `break` ni `continue` ne pominje oznaku, ona nije potrebna.
- **Oznaka ne pravi novu petlju.** `continue 'a` u spoljnoj petlji izvršava i njen korak (`for` uzima sledeći element), isto kao običan `continue`.
- Ako se oznaka koristi samo za izlaz iz cele funkcije, `return` je jasniji.
