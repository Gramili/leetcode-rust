//! Ranac 0/1: svaki predmet najviše jednom, težina najviše `capacity`, vrednost što veća.
//! Vraća se i koji su predmeti uzeti.

pub mod halves;
pub mod one_row;
pub mod subsets;
pub mod table;

/// Predmet: težina i vrednost.
pub type Item = (usize, u64);
/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.
pub type Packing = (u64, Vec<usize>);
pub type Solver = fn(&[Item], usize) -> Packing;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("subsets", subsets::pack),
    ("table", table::pack),
    ("one_row", one_row::pack),
    ("halves", halves::pack),
];

/// Samo vrednost, bez predmeta: jedan red i ništa drugo. Nije rešenje sa stranice (ne kaže šta
/// spakovati), nego merilo koliko košta pamćenje odluka.
pub fn value_only(items: &[Item], capacity: usize) -> u64 {
    let total = items.iter().fold(0, |s: usize, x| s.saturating_add(x.0));
    let capacity = capacity.min(total);
    let mut best = vec![0; capacity + 1];
    for &(w, v) in items {
        for room in (w..=capacity).rev() {
            best[room] = best[room].max(best[room - w] + v);
        }
    }
    best[capacity]
}

/// Isti red, ali naviše. **Nije rešenje ovog problema**: isti predmet ulazi više puta, pa je
/// ovo tačan odgovor za neograničen broj komada.
pub fn unlimited(items: &[Item], capacity: usize) -> u64 {
    let mut best = vec![0; capacity + 1];
    for &(w, v) in items {
        for room in w..=capacity {
            best[room] = best[room].max(best[room - w] + v);
        }
    }
    best[capacity]
}

/// Pohlepno po vrednosti jednog kilograma. **Nije rešenje ovog problema**, služi u testu greške.
pub fn greedy(items: &[Item], capacity: usize) -> Packing {
    let mut order: Vec<usize> = (0..items.len()).collect();
    // v₁ / w₁ > v₂ / w₂ bez deljenja, da težina 0 ne smeta.
    let cross = |a: usize, b: usize| u128::from(items[a].1) * items[b].0 as u128;
    order.sort_by(|&a, &b| cross(b, a).cmp(&cross(a, b)));
    let (mut room, mut value, mut taken) = (capacity, 0, Vec::new());
    for i in order {
        if items[i].0 <= room {
            room -= items[i].0;
            value += items[i].1;
            taken.push(i);
        }
    }
    taken.sort_unstable();
    (value, taken)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Nezavisna provera: svi podskupovi preko bitova jednog broja, sa zbirovima u u128.
    fn brute(items: &[Item], capacity: usize) -> u64 {
        (0_u32..1 << items.len())
            .filter_map(|set| {
                let chosen = || (0..items.len()).filter(move |i| set >> i & 1 == 1);
                let weight: u128 = chosen().map(|i| items[i].0 as u128).sum();
                (weight <= capacity as u128).then(|| chosen().map(|i| items[i].1).sum())
            })
            .max()
            .expect("prazan ranac uvek staje")
    }

    /// Uzeti predmeti su različiti, staju u ranac i vrede tačno koliko je prijavljeno.
    fn check_packing(items: &[Item], capacity: usize, (value, taken): &Packing, about: &str) {
        assert!(taken.is_sorted_by(|a, b| a < b), "{about}: {taken:?}");
        let weight: u128 = taken.iter().map(|&i| items[i].0 as u128).sum();
        assert!(weight <= capacity as u128, "{about}: {taken:?} ne staje");
        let sum: u64 = taken.iter().map(|&i| items[i].1).sum();
        assert_eq!(sum, *value, "{about}: {taken:?}");
    }

    fn check(items: &[Item], capacity: usize) {
        let want = brute(items, capacity);
        for (name, solve) in SOLUTIONS {
            let about = format!("{name}: {items:?}, nosivost {capacity}");
            let got = solve(items, capacity);
            assert_eq!(got.0, want, "{about}");
            check_packing(items, capacity, &got, &about);
        }
        assert_eq!(value_only(items, capacity), want);
    }

    /// Mala deterministička slučajnost, da testovi ostanu isti pri svakom pokretanju.
    fn next(seed: &mut u64) -> usize {
        *seed = seed
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        (*seed >> 33) as usize
    }

    const PAGE: [Item; 4] = [(4, 19), (7, 26), (3, 12), (2, 9)];

    /// Početni primer na stranici: B, C i D, ukupno 12 kg i vrednost 47.
    #[test]
    fn page_example() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&PAGE, 12), (47, vec![1, 2, 3]), "{name}");
        }
        check(&PAGE, 12);
    }

    /// Tvrdnje sa stranice: po kilogramu se dobije 40, a najvredniji prvo daje 45.
    #[test]
    fn greedy_is_wrong() {
        assert_eq!(greedy(&PAGE, 12), (40, vec![0, 2, 3]));
        assert_eq!(PAGE[1].1 + PAGE[0].1, 45);
        assert!(PAGE[1].0 + PAGE[0].0 + 2 > 12, "treći predmet ne staje");
        // Greška pohlepnog nema granicu: sitnica zauzme mesto najvrednijem.
        assert_eq!(greedy(&[(1, 2), (1000, 1000)], 1000).0, 2);
        check(&[(1, 2), (1000, 1000)], 1000);
    }

    /// Pogrešan smer: predmet A uđe tri puta, i dobije se 57 umesto 47.
    #[test]
    fn ascending_loop_reuses_an_item() {
        assert_eq!(unlimited(&PAGE, 12), 57);
        assert_eq!(3 * PAGE[0].1, 57);
    }

    /// Tvrdnja sa stranice: jedan zajednički red „ko je poslednji popravio polje“ nije dovoljan.
    /// D (3) je poslednji popravio i mesto 12 i mesto 10, pa bi bio uzet dva puta.
    #[test]
    fn last_improver_is_not_enough() {
        let mut best = [0; 13];
        let mut last = [None; 13];
        for (i, &(w, v)) in PAGE.iter().enumerate() {
            for room in (w..=12).rev() {
                if best[room - w] + v > best[room] {
                    best[room] = best[room - w] + v;
                    last[room] = Some(i);
                }
            }
        }
        assert_eq!((last[12], last[12 - PAGE[3].0]), (Some(3), Some(3)));
    }

    #[test]
    fn edge_cases() {
        check(&[], 0);
        check(&[], 10);
        // Svi teži od ranca.
        check(&[(5, 10), (7, 20)], 4);
        // Jedan teži od ranca, ostali staju.
        check(&[(50, 1000), (2, 3), (3, 4)], 5);
        // Tačno popunjen, pa za jedan manji ranac.
        check(&[(5, 10)], 5);
        check(&[(5, 10)], 4);
        // Vrednost 0 ne menja odgovor.
        check(&[(1, 0), (2, 0)], 3);
        // Isti predmeti.
        check(&[(3, 5); 6], 10);
    }

    /// Predmet bez težine uvek ulazi, i kad je nosivost 0, i to samo jednom.
    #[test]
    fn weightless_items() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&[(0, 5), (0, 7)], 0), (12, vec![0, 1]), "{name}");
        }
        check(&[(0, 5), (4, 7), (0, 1), (3, 6)], 5);
    }

    /// Nosivost veća od zbira ne pravi veću tabelu, pa radi i najveći mogući broj.
    #[test]
    fn capacity_beyond_total() {
        check(&PAGE, 1_000);
        check(&PAGE, usize::MAX);
    }

    /// Težine čiji zbir ne staje u `usize`. Tabela ovde ne dolazi u obzir.
    #[test]
    fn huge_weights_do_not_overflow() {
        let items = [(usize::MAX, 9), (usize::MAX - 5, 7), (5, 3), (6, 4)];
        for capacity in [0, 5, 11, usize::MAX - 1, usize::MAX] {
            for solve in [subsets::pack, halves::pack] {
                let got = solve(&items, capacity);
                assert_eq!(got.0, brute(&items, capacity), "{capacity}");
                check_packing(&items, capacity, &got, "ogromne težine");
            }
        }
    }

    /// Vrednosti do 2⁶⁰: zbir staje u u64, a u u32 ne bi.
    #[test]
    fn huge_values() {
        check(&[(3, 1 << 60), (4, (1 << 60) + 1), (5, 1 << 61)], 8);
    }

    #[test]
    fn random_small_inputs() {
        let mut seed = 42;
        let mut greedy_wrong = 0;
        for _ in 0..20_000 {
            let n = next(&mut seed) % 9;
            let heaviest = 1 + next(&mut seed) % 12;
            let items: Vec<Item> = (0..n)
                .map(|_| {
                    (
                        next(&mut seed) % (heaviest + 1),
                        next(&mut seed) as u64 % 12,
                    )
                })
                .collect();
            let capacity = next(&mut seed) % 30;
            check(&items, capacity);
            greedy_wrong += usize::from(greedy(&items, capacity).0 != brute(&items, capacity));
        }
        // Greška pohlepnog nije retkost.
        assert!(greedy_wrong > 500, "pohlepno promašilo {greedy_wrong} puta");
    }

    /// Veći ulazi: tabela, jedan red i podela na pola moraju da se slože.
    #[test]
    fn larger_inputs_agree() {
        let mut seed = 7;
        for round in 0..40 {
            let n = 20 + next(&mut seed) % 60;
            let items: Vec<Item> = (0..n)
                .map(|_| (next(&mut seed) % 40, next(&mut seed) as u64 % 1_000))
                .collect();
            // Redni brojevi oko granice reči od 64 bita.
            let capacity = 60 + round * 7;
            let want = table::pack(&items, capacity);
            check_packing(&items, capacity, &want, "table");
            for solve in [one_row::pack, halves::pack] {
                let got = solve(&items, capacity);
                assert_eq!(got.0, want.0);
                check_packing(&items, capacity, &got, "veći ulaz");
            }
        }
    }
}
