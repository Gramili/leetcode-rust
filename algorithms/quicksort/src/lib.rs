//! Quicksort u tri koraka: pivot sa ivice, medijana od tri, pa nasumičan
//! pivot sa trostranom podelom.

pub mod last_pivot;
pub mod median_pivot;
pub mod three_way;

pub type Sorter = fn(&mut [i64]);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Sorter); 3] = [
    ("last_pivot", last_pivot::sort),
    ("median_pivot", median_pivot::sort),
    ("three_way", three_way::sort),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::cmp::Ordering;

    thread_local! {
        static COMPARISONS: Cell<u64> = const { Cell::new(0) };
    }

    /// Broj koji broji svako svoje poređenje.
    #[derive(Clone, Copy, PartialEq, Eq)]
    struct Counted(i64);

    impl Ord for Counted {
        fn cmp(&self, other: &Self) -> Ordering {
            COMPARISONS.set(COMPARISONS.get() + 1);
            self.0.cmp(&other.0)
        }
    }

    impl PartialOrd for Counted {
        fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
            Some(self.cmp(other))
        }
    }

    type CountedSorter = fn(&mut [Counted]);

    const COUNTED: [(&str, CountedSorter); 3] = [
        ("last_pivot", last_pivot::sort),
        ("median_pivot", median_pivot::sort),
        ("three_way", three_way::sort),
    ];

    /// Broj poređenja svakog rešenja, redom kao u `SOLUTIONS`.
    fn comparisons(input: &[i64]) -> [u64; 3] {
        COUNTED.map(|(name, sort)| {
            let mut v: Vec<Counted> = input.iter().map(|&x| Counted(x)).collect();
            COMPARISONS.set(0);
            sort(&mut v);
            let count = COMPARISONS.get();
            assert!(v.windows(2).all(|p| p[0].0 <= p[1].0), "{name}");
            count
        })
    }

    fn check(input: &[i64]) {
        let mut expected = input.to_vec();
        expected.sort();
        for (name, sort) in SOLUTIONS {
            let mut got = input.to_vec();
            sort(&mut got);
            assert_eq!(got, expected, "{name}: input={input:?}");
        }
    }

    fn random(mut seed: u64) -> impl FnMut() -> u64 {
        move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        }
    }

    #[test]
    fn examples() {
        check(&[6, 3, 6, 8, 1, 6, 9, 2, 6, 10]); // početni primer stranice
        check(&[]);
        check(&[7]);
        check(&[2, 1]);
        check(&[1, 2, 3, 5, 8, 9]);
        check(&[9, 8, 5, 3, 2, 1]);
        check(&[4, 4, 4, 4]);
        check(&[i64::MAX, 0, i64::MIN, 0, i64::MAX, i64::MIN]);
    }

    /// Svi nizovi do 6 elemenata od 4 vrednosti: pivot je u njima i najmanji,
    /// i najveći, i ponovljen, a svaka strana podele bude i prazna.
    #[test]
    fn all_short_inputs() {
        for n in 0..=6u32 {
            for code in 0..4i64.pow(n) {
                let input: Vec<i64> = (0..n).map(|k| code / 4i64.pow(k) % 4).collect();
                check(&input);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for n in 0..=60 {
            for round in 0..20 {
                let spread = if round % 2 == 0 { 5 } else { u64::MAX };
                let input: Vec<i64> = (0..n).map(|_| (next() % spread) as i64).collect();
                check(&input);
            }
        }
    }

    /// Brojke iz teksta: pivot sa ivice na uređenom nizu poredi svaki par.
    #[test]
    fn sorted_input_is_quadratic_only_with_edge_pivot() {
        let sorted: Vec<i64> = (0..1000).collect();
        let [last, median, three] = comparisons(&sorted);
        assert_eq!(last, 1000 * 999 / 2);
        assert!(median < 10_000, "{median}");
        assert!(three < 20_000, "{three}");

        let reversed: Vec<i64> = (0..1000).rev().collect();
        let [last, median, three] = comparisons(&reversed);
        assert_eq!(last, 1000 * 999 / 2);
        assert!(median < 20_000, "{median}");
        assert!(three < 20_000, "{three}");
    }

    /// Dobar pivot ne pomaže kad su svi jednaki; pomaže tek treći deo.
    #[test]
    fn equal_values_are_quadratic_without_the_middle_part() {
        let [last, median, three] = comparisons(&[5; 1000]);
        assert_eq!(last, 1000 * 999 / 2);
        assert!(median >= 1000 * 999 / 2, "{median}");
        // Jedan prolaz: svaki element se jednom uporedi sa pivotom.
        assert_eq!(three, 1000);
    }

    /// Niz koji raste pa opada: najveći je u sredini, a ivice su najmanje,
    /// pa je medijana od tri stalno pri dnu. Nasumičan pivot to ne oseća.
    #[test]
    fn median_of_three_has_a_bad_layout() {
        let peak: Vec<i64> = (0..10_000).map(|i: i64| i.min(10_000 - i)).collect();
        let [_, median, three] = comparisons(&peak);
        assert!(median > 5_000_000, "{median}");
        assert!(three < 250_000, "{three}");
    }

    /// Rekurzija ide u kraći deo, pa sto hiljada jednakih ili uređenih
    /// staje na sasvim mali stek. Prvo rešenje bi ga ovde prepunilo.
    #[test]
    fn small_stack_is_enough() {
        let run = |sort: Sorter, mut v: Vec<i64>| {
            std::thread::Builder::new()
                .stack_size(64 * 1024)
                .spawn(move || {
                    sort(&mut v);
                    assert!(v.is_sorted());
                })
                .unwrap()
                .join()
                .unwrap();
        };
        run(three_way::sort, (0..100_000).collect());
        run(three_way::sort, (0..100_000).rev().collect());
        run(three_way::sort, vec![3; 100_000]);
        // Podele su ovde najgore moguće, a dubina svejedno ostaje mala.
        run(median_pivot::sort, vec![3; 5_000]);
    }

    /// Quicksort nije stabilan: jednaki ključevi zamene redosled.
    #[test]
    fn not_stable() {
        #[derive(Clone, Copy, PartialEq, Eq, Debug)]
        struct Item(i64, char);
        impl Ord for Item {
            fn cmp(&self, other: &Self) -> Ordering {
                self.0.cmp(&other.0)
            }
        }
        impl PartialOrd for Item {
            fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
                Some(self.cmp(other))
            }
        }
        let start = [6, 3, 6, 8, 1, 6, 9, 2, 6, 10];
        let sorts: [fn(&mut [Item]); 3] = [last_pivot::sort, median_pivot::sort, three_way::sort];
        for sort in sorts {
            let mut v: Vec<Item> = start.iter().zip('a'..).map(|(&k, c)| Item(k, c)).collect();
            sort(&mut v);
            let sixes: Vec<char> = v.iter().filter(|x| x.0 == 6).map(|x| x.1).collect();
            assert!(!sixes.is_sorted(), "{sixes:?}");
        }
    }
}
