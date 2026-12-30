//! LeetCode 354: Russian Doll Envelopes.
//! https://leetcode.com/problems/russian-doll-envelopes/
//!
//! Svaka koverta je par `[širina, visina]`. Jedna staje u drugu samo ako je i
//! uža i niža, strogo, a okretanje nije dozvoljeno. Koliko ih najviše može da
//! se složi jedna u drugu? Koverti je od 1 do 10^5, a obe mere su od 1 do
//! 10^5.

pub mod best_ending_here;
pub mod fenwick_by_height;
pub mod tails;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("best_ending_here", best_ending_here::max_envelopes),
    ("fenwick_by_height", fenwick_by_height::max_envelopes),
    ("tails", tails::max_envelopes),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(envelopes: &[[i32; 2]], expected: i32) {
        let input: Vec<Vec<i32>> = envelopes.iter().map(|e| e.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.clone()), expected, "{name}: {envelopes:?}");
        }
    }

    /// Uzor: svaki izbor koverti, pa provera da li svake dve staju jedna u
    /// drugu. Ne uređuje ništa, pa ne deli grešku sa rešenjima.
    fn expected(envelopes: &[[i32; 2]]) -> i32 {
        let fits = |a: [i32; 2], b: [i32; 2]| a[0] < b[0] && a[1] < b[1];
        (0..1_u32 << envelopes.len())
            .filter(|bits| {
                let chosen: Vec<[i32; 2]> = (0..envelopes.len())
                    .filter(|i| bits >> i & 1 == 1)
                    .map(|i| envelopes[i])
                    .collect();
                chosen
                    .iter()
                    .enumerate()
                    .all(|(i, &a)| chosen[..i].iter().all(|&b| fits(a, b) || fits(b, a)))
            })
            .map(u32::count_ones)
            .max()
            .unwrap() as i32
    }

    fn generator() -> impl FnMut(usize) -> i32 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            1 + ((state >> 20) as usize % limit) as i32
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[5, 4], [6, 4], [6, 7], [2, 3]], 3);
        check(&[[1, 1], [1, 1], [1, 1]], 1);
    }

    #[test]
    fn borders() {
        check(&[[1, 1]], 1);
        check(&[[100_000, 100_000], [1, 1]], 2);
        // ista širina, različite visine: nijedna ne staje u drugu
        check(&[[4, 2], [4, 5], [4, 9], [4, 3]], 1);
        // ista visina, različite širine: isto
        check(&[[2, 4], [5, 4], [9, 4], [3, 4]], 1);
        // okrenuta bi stala, ali okretanje nije dozvoljeno
        check(&[[2, 9], [8, 3]], 1);
        // rastuće visine u istoj širini bi ovde dale 5
        check(&[[6, 5], [2, 3], [8, 8], [6, 7], [5, 4], [3, 6], [9, 2]], 4);
    }

    #[test]
    fn random() {
        let mut below = generator();
        for round in 0..4_000 {
            let n = below(11) as usize;
            let top = [3, 5, 9, 40][round % 4];
            let envelopes: Vec<[i32; 2]> = (0..n).map(|_| [below(top), below(top)]).collect();
            check(&envelopes, expected(&envelopes));
        }
    }

    /// Duži ulazi: sva rešenja jedno protiv drugog, sa mnogo istih širina.
    #[test]
    fn random_long() {
        let mut below = generator();
        for round in 0..200 {
            let n = below(600) as usize;
            let top = [10, 60, 1_000, 100_000][round % 4];
            let envelopes: Vec<[i32; 2]> = (0..n).map(|_| [below(top), below(top)]).collect();
            let input = envelopes.iter().map(|e| e.to_vec()).collect();
            check(&envelopes, tails::max_envelopes(input));
        }
    }

    /// Najviše koverti. Tabela je ovde prespora za test bez optimizacije; u
    /// merenju se izvršava i za 100.000.
    #[test]
    fn largest() {
        let n = 100_000;
        let build = |size: fn(i32) -> [i32; 2]| -> Vec<Vec<i32>> {
            (0..n).map(|i| size(i).to_vec()).collect()
        };
        // 7.919 je prost i ne deli n, pa su mesta izmešana
        let mixed = |i: i32| (i64::from(i) * 7_919 % 100_000) as i32 + 1;
        assert_eq!(mixed(1), 7_920);
        let nested = build(|i| [(i64::from(i) * 7_919 % 100_000) as i32 + 1; 2]);
        let one_width = build(|i| [1, i + 1]);
        let crossed = build(|i| [i + 1, 100_000 - i]);
        let same = build(|_| [100_000, 100_000]);
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nested.clone()), n, "{name}");
            assert_eq!(solve(one_width.clone()), 1, "{name}");
            assert_eq!(solve(crossed.clone()), 1, "{name}");
            assert_eq!(solve(same.clone()), 1, "{name}");
        }
    }
}
