//! Umetanje u četiri oblika: zamenom suseda, pomeranjem u rupu, sa binarnim
//! traženjem mesta i na razmaku koji se smanjuje (Shell sort).

pub mod binary;
pub mod shell;
pub mod shifts;
pub mod swaps;

pub type Sorter = fn(&mut [i64]);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Sorter); 4] = [
    ("swaps", swaps::sort),
    ("shifts", shifts::sort),
    ("binary", binary::sort),
    ("shell", shell::sort),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::cmp::Ordering;

    thread_local! {
        static COMPARISONS: Cell<u64> = const { Cell::new(0) };
    }

    /// Ključ sa oznakom: poredi se samo ključ, i svako poređenje se broji.
    #[derive(Clone, Copy, Debug)]
    struct Item(i64, usize);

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

    type ItemSorter = fn(&mut [Item]);
    const ITEMS: [(&str, ItemSorter); 4] = [
        ("swaps", swaps::sort),
        ("shifts", shifts::sort),
        ("binary", binary::sort),
        ("shell", shell::sort),
    ];

    /// Uredi zapise i vrati redosled oznaka i broj poređenja.
    fn run(sort: ItemSorter, keys: &[i64]) -> (Vec<Item>, u64) {
        let mut v: Vec<Item> = keys.iter().zip(0..).map(|(&k, id)| Item(k, id)).collect();
        COMPARISONS.set(0);
        sort(&mut v);
        (v, COMPARISONS.get())
    }

    fn is_stable(v: &[Item]) -> bool {
        v.windows(2)
            .all(|p| p[0].0 < p[1].0 || p[0].0 == p[1].0 && p[0].1 < p[1].1)
    }

    fn check(input: &[i64]) {
        let mut expected = input.to_vec();
        expected.sort();
        for (name, sort) in SOLUTIONS {
            let mut got = input.to_vec();
            sort(&mut got);
            assert_eq!(got, expected, "{name}: input={input:?}");
        }
        // Prva tri obećavaju i redosled jednakih.
        for (name, sort) in &ITEMS[..3] {
            assert!(is_stable(&run(*sort, input).0), "{name}: {input:?}");
        }
    }

    fn inversions(v: &[i64]) -> u64 {
        (0..v.len())
            .map(|i| v[i + 1..].iter().filter(|&&y| y < v[i]).count() as u64)
            .sum()
    }

    fn random(mut seed: u64) -> impl FnMut() -> u64 {
        move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        }
    }

    const PAGE: [i64; 10] = [3, 5, 8, 8, 9, 12, 4, 14, 15, 7];

    /// Početni primer stranice, sa svim brojkama koje se na njoj vide.
    #[test]
    fn page_example() {
        check(&PAGE);
        assert_eq!(inversions(&PAGE), 11);
        let counts = ITEMS.map(|(_, sort)| run(sort, &PAGE).1);
        // Binarno traženje na skoro uređenom nizu ne uštedi ništa.
        assert_eq!(counts, [20, 20, 20, 22]);
        // Shell na istom primeru zameni redosled dve osmice.
        assert!(!is_stable(&run(shell::sort, &PAGE).0));
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[7]);
        check(&[2, 1]);
        check(&[1, 2, 3, 5, 8, 9]);
        check(&[9, 8, 5, 3, 2, 1]);
        check(&[4, 4, 4, 4]);
        check(&[i64::MAX, 0, i64::MIN, 0, i64::MAX, i64::MIN]);
    }

    /// Svi nizovi do 6 elemenata od 4 vrednosti.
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
        for n in 0..=80 {
            for round in 0..20 {
                let spread = if round % 2 == 0 { 5 } else { u64::MAX };
                let input: Vec<i64> = (0..n).map(|_| (next() % spread) as i64).collect();
                check(&input);
            }
        }
    }

    /// Poređenja je najmanje koliko i inverzija, a najviše još n - 1.
    #[test]
    fn work_equals_disorder() {
        let mut next = random(7);
        for n in 1..=60 {
            let input: Vec<i64> = (0..n).map(|_| (next() % 40) as i64).collect();
            let pairs = inversions(&input);
            let compared = run(shifts::sort, &input).1;
            assert!(compared >= pairs && compared < pairs + n, "{input:?}");
        }
        let sorted: Vec<i64> = (0..1000).collect();
        assert_eq!(run(shifts::sort, &sorted).1, 999);
        let reversed: Vec<i64> = (0..1000).rev().collect();
        assert_eq!(run(shifts::sort, &reversed).1, 1000 * 999 / 2);
    }

    /// Brojke iz teksta o binarnom traženju, na 1.000 elemenata.
    #[test]
    fn binary_search_saves_only_on_disorder() {
        let sorted: Vec<i64> = (0..1000).collect();
        let mut next = random(11);
        let mixed: Vec<i64> = (0..1000).map(|_| (next() % 1_000_000) as i64).collect();
        let on_sorted = run(binary::sort, &sorted).1;
        let on_mixed = run(binary::sort, &mixed).1;
        assert!((7_900..9_100).contains(&on_sorted), "{on_sorted}");
        assert!((7_900..9_100).contains(&on_mixed), "{on_mixed}");
        let linear = run(shifts::sort, &mixed).1;
        assert!((230_000..270_000).contains(&linear), "{linear}");
    }

    /// Zamka `>=`: brojevi su uređeni, a jednaki su obrnuti.
    #[test]
    fn non_strict_comparison_breaks_stability() {
        fn wrong(v: &mut [Item]) {
            for i in 1..v.len() {
                let x = v[i];
                let mut hole = i;
                while hole > 0 && v[hole - 1] >= x {
                    v[hole] = v[hole - 1];
                    hole -= 1;
                }
                v[hole] = x;
            }
        }
        let (v, compared) = run(wrong, &[5; 100]);
        assert!(v.windows(2).all(|p| p[0].1 > p[1].1));
        // Uz to niz jednakih postaje najgori slučaj, a bio je najlakši.
        assert_eq!(compared, 100 * 99 / 2);
        assert_eq!(run(shifts::sort, &[5; 100]).1, 99);
    }

    /// Umetanje na zadatim razmacima; vraća broj poređenja.
    fn with_gaps(gaps: &[usize], keys: &[i64]) -> u64 {
        let mut v: Vec<Item> = keys.iter().map(|&k| Item(k, 0)).collect();
        COMPARISONS.set(0);
        for &gap in gaps {
            for i in gap..v.len() {
                let mut at = i;
                while at >= gap && v[at - gap] > v[at] {
                    v.swap(at - gap, at);
                    at -= gap;
                }
            }
        }
        assert!(v.windows(2).all(|p| p[0].0 <= p[1].0));
        COMPARISONS.get()
    }

    /// Razmaci koji se samo polove nikad ne porede parno mesto sa neparnim,
    /// sve do poslednjeg prolaza. Razmaci 1, 4, 13, 40... tu ne zapnu.
    #[test]
    fn halving_gaps_can_be_quadratic() {
        let n = 4096;
        let half = n as i64 / 2;
        let zipped: Vec<i64> = (0..n as i64)
            .map(|i| if i % 2 == 0 { half + i / 2 } else { i / 2 })
            .collect();
        let halving: Vec<usize> = (0..12).rev().map(|k| 1 << k).collect();
        let bad = with_gaps(&halving, &zipped);
        let good = run(shell::sort, &zipped).1;
        assert!(bad > 2_000_000, "{bad}");
        assert!(good < 100_000, "{good}");
    }

    /// Primer sa slike u „Dublje“: razmaci 4 i 2 ne poprave nijedan par.
    #[test]
    fn figure_example() {
        let zipped = [5, 1, 6, 2, 7, 3, 8, 4];
        let after = |gap: usize| {
            let mut v = zipped;
            for i in gap..v.len() {
                let mut at = i;
                while at >= gap && v[at - gap] > v[at] {
                    v.swap(at - gap, at);
                    at -= gap;
                }
            }
            v
        };
        assert_eq!(inversions(&zipped), 10);
        assert_eq!(after(4), zipped);
        assert_eq!(after(2), zipped);
        assert_eq!(after(3), [2, 1, 3, 5, 4, 6, 8, 7]);
        assert_eq!(inversions(&after(3)), 3);
    }

    /// Bez `Copy` radi samo oblik sa zamenama.
    #[test]
    fn swaps_need_no_copy() {
        let mut names = ["mira", "ana", "vuk", "bojan"].map(String::from);
        swaps::sort(&mut names);
        assert_eq!(names, ["ana", "bojan", "mira", "vuk"]);
    }
}
