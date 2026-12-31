//! K-ti najmanji bez uređivanja celog niza: poslednji kao pivot, nasumičan
//! pivot, medijana medijana, i jeftin pivot sa zaštitom.

pub mod intro;
pub mod last_pivot;
pub mod medians;
pub mod random_pivot;

pub type Selector = fn(&mut [i64], usize) -> i64;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Selector); 4] = [
    ("last_pivot", last_pivot::select),
    ("random_pivot", random_pivot::select),
    ("medians", medians::select),
    ("intro", intro::select),
];

/// Niz na kom medijana od tri svaki put izabere drugog najmanjeg, dok se
/// traži sredina. Za merenje i testove; pravi se u O(n²).
///
/// Prati šta podela na tri dela radi sa mestima: prvi i srednji dobiju dve
/// najmanje slobodne vrednosti, pa podela skine samo njih dvojicu.
pub fn median_of_three_killer(n: usize) -> Vec<i64> {
    let mut place: Vec<usize> = (0..n).collect();
    let mut value = vec![0i64; n];
    let (mut from, mut next) = (0, 1);
    while n - from > 5 && from <= n / 2 {
        let part = &mut place[from..];
        let mid = part.len() / 2;
        // Pivot je srednji član dela, a prvi je od njega manji.
        let (low, pivot) = (part[0], part[mid]);
        value[low] = next;
        value[pivot] = next + 1;
        next += 2;
        // Iste zamene kao u podeli, kad su svi ostali veći od pivota.
        let (mut less, mut i, mut more) = (0, 0, part.len());
        while i < more {
            if part[i] == low {
                part.swap(less, i);
                less += 1;
                i += 1;
            } else if part[i] == pivot {
                i += 1;
            } else {
                more -= 1;
                part.swap(i, more);
            }
        }
        from += 2;
    }
    for &at in &place[from..] {
        value[at] = next;
        next += 1;
    }
    value
}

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

    type CountedSelector = fn(&mut [Counted], usize) -> Counted;
    const COUNTED: [CountedSelector; 4] = [
        last_pivot::select,
        random_pivot::select,
        medians::select,
        intro::select,
    ];

    /// Broj poređenja svakog rešenja, redom kao u `SOLUTIONS`.
    fn comparisons(input: &[i64], k: usize) -> [u64; 4] {
        let mut sorted = input.to_vec();
        sorted.sort();
        COUNTED.map(|select| {
            let mut v: Vec<Counted> = input.iter().map(|&x| Counted(x)).collect();
            COMPARISONS.set(0);
            let got = select(&mut v, k).0;
            assert_eq!(got, sorted[k]);
            COMPARISONS.get()
        })
    }

    /// Vrednost mora da bude ispravna, i niz podeljen oko mesta `k`.
    fn check_at(input: &[i64], sorted: &[i64], k: usize) {
        for (name, select) in SOLUTIONS {
            let mut v = input.to_vec();
            let got = select(&mut v, k);
            assert_eq!(got, sorted[k], "{name}: {input:?}, k={k}");
            assert_eq!(v[k], got, "{name}: {input:?}, k={k}");
            assert!(v[..k].iter().all(|&x| x <= got), "{name}");
            assert!(v[k..].iter().all(|&x| x >= got), "{name}");
            v.sort();
            assert_eq!(v, sorted, "{name}: isti članovi");
        }
    }

    fn check(input: &[i64]) {
        let mut sorted = input.to_vec();
        sorted.sort();
        for k in 0..input.len() {
            check_at(input, &sorted, k);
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

    const PAGE: [i64; 12] = [11, 2, 9, 4, 7, 4, 1, 8, 4, 6, 3, 12];

    #[test]
    fn page_example() {
        check(&PAGE);
        assert_eq!(intro::select(&mut PAGE.to_vec(), 5), 4);
    }

    #[test]
    fn edge_cases() {
        check(&[7]);
        check(&[2, 1]);
        check(&[4; 20]);
        check(&[i64::MAX, 0, i64::MIN, 0, i64::MAX, i64::MIN]);
        check(&(0..60).collect::<Vec<_>>());
        check(&(0..60).rev().collect::<Vec<_>>());
    }

    #[test]
    fn missing_place_panics() {
        for (name, select) in SOLUTIONS {
            for (len, k) in [(0, 0), (3, 3)] {
                let run = || select(&mut vec![1; len], k);
                assert!(std::panic::catch_unwind(run).is_err(), "{name}");
            }
        }
    }

    /// Svi nizovi do 6 članova od 4 vrednosti, i svako mesto.
    #[test]
    fn all_short_inputs() {
        for n in 1..=6u32 {
            for code in 0..4i64.pow(n) {
                let input: Vec<i64> = (0..n).map(|i| code / 4i64.pow(i) % 4).collect();
                check(&input);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for n in 1..=70 {
            for round in 0..6 {
                let spread = if round % 2 == 0 { 5 } else { u64::MAX };
                let input: Vec<i64> = (0..n).map(|_| (next() % spread) as i64).collect();
                check(&input);
            }
        }
        // Dugački, sa mestom na krajevima i u sredini.
        for n in [1_000usize, 5_003] {
            let input: Vec<i64> = (0..n).map(|_| (next() % 10_000) as i64).collect();
            let mut sorted = input.clone();
            sorted.sort();
            for k in [0, 1, n / 3, n / 2, n - 2, n - 1] {
                check_at(&input, &sorted, k);
            }
        }
    }

    const N: usize = 10_000;

    /// Slučajan niz: svi su linearni, a medijana medijana je najskuplja.
    #[test]
    fn work_on_random_input() {
        let mut next = random(5);
        let mut sum = [0; 4];
        for _ in 0..20 {
            let input: Vec<i64> = (0..N).map(|_| (next() >> 8) as i64).collect();
            let got = comparisons(&input, N / 2);
            (0..4).for_each(|i| sum[i] += got[i]);
        }
        let per_item = sum.map(|s| s as f64 / (20 * N) as f64);
        println!("po članu: {per_item:?}");
        // Brojke iz teksta stranice.
        assert!((3.0..4.2).contains(&per_item[0]), "{per_item:?}");
        assert!((4.4..5.7).contains(&per_item[1]), "{per_item:?}");
        assert!((8.0..9.7).contains(&per_item[2]), "{per_item:?}");
        assert!((3.6..4.8).contains(&per_item[3]), "{per_item:?}");
    }

    /// Rasporedi iz teksta: ko je gde kvadratan.
    #[test]
    fn work_on_bad_layouts() {
        let n = N as i64;
        let sorted: Vec<i64> = (0..n).collect();
        let peak: Vec<i64> = (0..n).map(|i| i.min(n - i)).collect();
        for (name, input) in [
            ("uređen", sorted),
            ("planina", peak),
            ("jednaki", vec![5; N]),
        ] {
            let got = comparisons(&input, N / 2);
            println!("{name}: {got:?}");
            assert!(got[0] > 3_000_000, "{name}: {got:?}");
            if name == "uređen" {
                assert_eq!(got[0], 37_497_500);
                assert!(got[1] < 75_000, "{got:?}");
            }
            for linear in &got[1..] {
                assert!(*linear < 15 * n as u64, "{name}: {got:?}");
            }
        }
    }

    /// Bez zaštite bi medijana od tri na podmetnutom nizu bila kvadratna.
    #[test]
    fn guard_is_what_saves_median_of_three() {
        fn unguarded(v: &mut Vec<Counted>, mut k: usize) {
            while v.len() > 5 {
                let (a, b, c) = (v[0].0, v[v.len() / 2].0, v[v.len() - 1].0);
                let pivot = Counted(a.min(b).max(a.max(b).min(c)));
                // Ista podela kao u rešenju, zamenama unutar niza.
                let (mut less, mut i, mut more) = (0, 0, v.len());
                while i < more {
                    match v[i].cmp(&pivot) {
                        Ordering::Less => {
                            v.swap(less, i);
                            less += 1;
                            i += 1;
                        }
                        Ordering::Equal => i += 1,
                        Ordering::Greater => {
                            more -= 1;
                            v.swap(i, more);
                        }
                    }
                }
                if k < less {
                    v.truncate(less);
                } else if k < more {
                    return;
                } else {
                    v.drain(..more);
                    k -= more;
                }
            }
        }
        let killer = median_of_three_killer(N);
        let mut v: Vec<Counted> = killer.iter().map(|&x| Counted(x)).collect();
        COMPARISONS.set(0);
        unguarded(&mut v, N / 2);
        let without = COMPARISONS.get();
        let with = comparisons(&killer, N / 2)[3];
        println!("bez zaštite {without}, sa zaštitom {with}");
        assert!(without > 15_000_000, "{without}");
        assert!(with < 150_000, "{with}");
    }

    /// Uz pivot medijane medijana ostaje najviše 7n/10 i još nekoliko.
    #[test]
    fn median_of_medians_guarantee() {
        fn pivot(v: &[i64]) -> i64 {
            let mut middles: Vec<i64> = v
                .chunks(5)
                .map(|group| {
                    let mut group = group.to_vec();
                    group.sort();
                    group[group.len() / 2]
                })
                .collect();
            let k = middles.len() / 2;
            medians::select(&mut middles, k)
        }
        let mut next = random(9);
        for n in 6..400 {
            let input: Vec<i64> = (0..n).map(|_| (next() % 1000) as i64).collect();
            let p = pivot(&input);
            let less = input.iter().filter(|&&x| x < p).count();
            let more = input.iter().filter(|&&x| x > p).count();
            let most = 7 * n / 10 + 4;
            assert!(less <= most && more <= most, "n={n}: {less} {more}");
        }
    }
}
