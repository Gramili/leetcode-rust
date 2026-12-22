//! LeetCode 207: Course Schedule.
//! https://leetcode.com/problems/course-schedule/
//!
//! Predmeti su od 0 do n - 1. Par [a, b] znači da b mora da se položi pre a.
//! Mogu li se svi položiti? n je od 1 do 2.000, parova je najviše 5.000 i
//! svi su različiti.

pub mod kahn;
pub mod self_search;
pub mod three_colors;

pub type Solver = fn(i32, Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("self_search", self_search::can_finish),
    ("three_colors", three_colors::can_finish),
    ("kahn", kahn::can_finish),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: usize, pairs: &[(usize, usize)], expected: bool) {
        let input: Vec<Vec<i32>> = pairs.iter().map(|p| vec![p.0 as i32, p.1 as i32]).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(n as i32, input.clone());
            assert_eq!(got, expected, "{name}: n={n}, {pairs:?}");
        }
    }

    /// Provera po definiciji, bez ijednog od tri rešenja: postoji li neki
    /// redosled svih predmeta u kom je svaki par ispunjen. Isprobava skupove
    /// već položenih, pa radi samo za mali n.
    fn reference(n: usize, pairs: &[(usize, usize)]) -> bool {
        let mut reachable = vec![false; 1 << n];
        reachable[0] = true;
        for set in 0..1usize << n {
            for next in (0..n).filter(|c| set >> c & 1 == 0) {
                let free = pairs.iter().all(|&(a, b)| a != next || set >> b & 1 == 1);
                if reachable[set] && free {
                    reachable[set | 1 << next] = true;
                }
            }
        }
        reachable[(1 << n) - 1]
    }

    #[test]
    fn leetcode_examples() {
        check(2, &[(1, 0)], true);
        check(2, &[(1, 0), (0, 1)], false);
    }

    #[test]
    fn small_and_tricky() {
        check(1, &[], true);
        check(5, &[], true);
        // Predmet koji čeka samog sebe.
        check(1, &[(0, 0)], false);
        // Dijamant: do 3 vode dva puta, a kruga nema.
        check(4, &[(1, 0), (2, 0), (3, 1), (3, 2)], true);
        // Prečica preko istog puta, takođe bez kruga.
        check(3, &[(1, 0), (2, 1), (2, 0)], true);
        // Krug koji se ne vidi iz predmeta 0.
        check(4, &[(1, 0), (2, 3), (3, 2)], false);
        // Početni primer sa stranice, i bez poslednje strelice kruga.
        let mut pairs = vec![(1, 0), (2, 0), (3, 1), (3, 2), (3, 5), (5, 4), (6, 5)];
        check(7, &pairs, true);
        pairs.push((4, 6));
        check(7, &pairs, false);
    }

    #[test]
    fn largest_inputs() {
        let n = 2_000;
        let up: Vec<_> = (1..n).map(|c| (c, c - 1)).collect();
        let down: Vec<_> = (1..n).map(|c| (c - 1, c)).collect();
        check(n, &up, true);
        check(n, &down, true);
        // Jedna strelica nazad zatvara krug od svih 2.000.
        check(n, &[up, vec![(0, n - 1)]].concat(), false);
        // Najgušće što staje: 100 predmeta i svih 4.950 parova.
        let full: Vec<_> = (0..100).flat_map(|a| (0..a).map(move |b| (a, b))).collect();
        check(100, &full, true);
        check(100, &[full, vec![(0, 99)]].concat(), false);
    }

    /// Dubina rekurzije je najviše 2.000. Nit u Rustu dobija 2 MB, a ovde
    /// se proverava da je i polovina toga dovoljna, i bez optimizacije.
    #[test]
    fn recursion_fits_in_one_megabyte() {
        let chain = (1..2_000).map(|c| vec![c, c - 1]).collect();
        let run = move || three_colors::can_finish(2_000, chain);
        let thread = std::thread::Builder::new().stack_size(1024 * 1024);
        assert!(thread.spawn(run).unwrap().join().unwrap());
    }

    #[test]
    fn random_against_reference() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let mut yes = 0;
        for _ in 0..3_000 {
            let n = 1 + next(8);
            let mut pairs: Vec<_> = (0..next(2 * n + 1)).map(|_| (next(n), next(n))).collect();
            pairs.sort();
            pairs.dedup();
            let expected = reference(n, &pairs);
            yes += usize::from(expected);
            check(n, &pairs, expected);
        }
        // Oba odgovora moraju da budu česta, inače provera ne vredi.
        assert!((600..2_400).contains(&yes), "{yes}");
    }
}
