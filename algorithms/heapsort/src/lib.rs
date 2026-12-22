//! Od sortiranja izborom do heapsorta: ista ideja, sve jeftinije traženje
//! najvećeg elementa.

pub mod heapsort;
pub mod push_up;
pub mod selection;

pub type Sorter = fn(&mut [i64]);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Sorter); 3] = [
    ("selection", selection::sort),
    ("push_up", push_up::sort),
    ("heapsort", heapsort::sort),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::cmp::Ordering;

    thread_local! {
        static COMPARISONS: Cell<u64> = const { Cell::new(0) };
    }

    /// Zapis koji se poredi samo po ključu i broji svako poređenje. Oznaka
    /// pokazuje da li su jednaki zadržali redosled.
    #[derive(Clone, Copy, Debug)]
    struct Item(i64, char);

    impl Ord for Item {
        fn cmp(&self, other: &Self) -> Ordering {
            COMPARISONS.set(COMPARISONS.get() + 1);
            self.0.cmp(&other.0)
        }
    }

    impl PartialOrd for Item {
        fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
            Some(self.cmp(other))
        }
    }

    impl PartialEq for Item {
        fn eq(&self, other: &Self) -> bool {
            self.0 == other.0
        }
    }

    impl Eq for Item {}

    fn comparisons(input: &[i64], run: fn(&mut [Item])) -> u64 {
        let mut v: Vec<Item> = input.iter().map(|&x| Item(x, '-')).collect();
        COMPARISONS.set(0);
        run(&mut v);
        COMPARISONS.get()
    }

    fn check(input: &[i64]) {
        let mut expected = input.to_vec();
        expected.sort();
        for (name, sort) in SOLUTIONS {
            let mut got = input.to_vec();
            sort(&mut got);
            assert_eq!(got, expected, "{name}: input={input:?}");
        }
        for build in [heapsort::build_heap, push_up::build_heap] {
            let mut heap = input.to_vec();
            build(&mut heap);
            let ok = (1..heap.len()).all(|i| heap[(i - 1) / 2] >= heap[i]);
            assert!(ok, "nije gomila: {heap:?}");
            heap.sort();
            assert_eq!(heap, expected);
        }
    }

    #[test]
    fn examples() {
        check(&[2, 8, 1, 4, 6, 3, 9, 4, 7]); // početni primer stranice
        check(&[]);
        check(&[7]);
        check(&[2, 1]);
        check(&[1, 2, 3, 5, 8, 9]);
        check(&[9, 8, 5, 3, 2, 1]);
        check(&[4, 4, 4, 4]);
        check(&[i64::MAX, 0, i64::MIN, 0, i64::MAX, i64::MIN]);
    }

    /// Svi nizovi do 7 elemenata od 3 vrednosti. Dužine 2, 4 i 6 imaju
    /// poslednjeg roditelja sa samo jednim detetom.
    #[test]
    fn all_short_inputs() {
        for n in 0..=7u32 {
            for code in 0..3i64.pow(n) {
                let input: Vec<i64> = (0..n).map(|k| code / 3i64.pow(k) % 3).collect();
                check(&input);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut seed: u64 = 0x9E37_79B9_7F4A_7C15;
        let mut next = move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        };
        for n in 0..=60 {
            for round in 0..20 {
                let spread = if round % 2 == 0 { 5 } else { u64::MAX };
                let input: Vec<i64> = (0..n).map(|_| (next() % spread) as i64).collect();
                check(&input);
            }
        }
    }

    /// Odozdo je linearno i u najgorem slučaju, a ubacivanje jednog po
    /// jednog na rastućem nizu svaki element penje do samog vrha.
    #[test]
    fn building_bottom_up_is_linear() {
        for n in [1_023i64, 65_535] {
            let rising: Vec<i64> = (0..n).collect();
            let down = comparisons(&rising, heapsort::build_heap);
            let up = comparisons(&rising, push_up::build_heap);
            // Zbir visina je n - (broj jedinica u binarnom zapisu), a svaki
            // korak naniže košta dva poređenja.
            assert_eq!(down, 2 * (n as u64 - u64::from(n.count_ones())));
            let depths: u64 = (1..=n as u64).map(|i| u64::from(i.ilog2())).sum();
            assert_eq!(up, depths);
        }
    }

    /// Izbor uvek košta n(n - 1)/2, a heapsort najviše oko 2n log n.
    #[test]
    fn comparison_counts() {
        let rising: Vec<i64> = (0..1000).collect();
        let falling: Vec<i64> = (0..1000).rev().collect();
        let mixed: Vec<i64> = (0..1000).map(|i| i * 7919 % 1009).collect();
        for input in [&rising, &falling, &mixed] {
            assert_eq!(comparisons(input, selection::sort), 1000 * 999 / 2);
            let heap = comparisons(input, heapsort::sort);
            assert!((10_000..=2 * 1000 * 10).contains(&heap), "{heap}");
        }
    }

    /// Dva jednaka su dovoljna: prvi sa vrha odlazi na kraj.
    #[test]
    fn not_stable() {
        let mut v = [Item(5, 'a'), Item(5, 'b')];
        heapsort::sort(&mut v);
        assert_eq!(v.map(|x| x.1), ['b', 'a']);

        // I na početnom primeru stranice, u oba rešenja sa gomilom.
        for sort in [push_up::sort, heapsort::sort] {
            let keys = [2, 8, 1, 4, 6, 3, 9, 4, 7];
            let mut v: Vec<Item> = keys.iter().zip('a'..).map(|(&k, c)| Item(k, c)).collect();
            sort(&mut v);
            let fours: String = v.iter().filter(|x| x.0 == 4).map(|x| x.1).collect();
            assert_eq!(fours, "hd");
        }
    }
}
