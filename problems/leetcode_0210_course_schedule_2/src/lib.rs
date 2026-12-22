//! LeetCode 210: Course Schedule II.
//! https://leetcode.com/problems/course-schedule-ii/
//!
//! Predmeti su od 0 do n - 1. Par [a, b] znači da b mora da se položi pre a.
//! Vrati bilo koji redosled u kom se svi mogu položiti, ili prazan niz. n je
//! od 1 do 2.000, parova je najviše n · (n - 1), svi su različiti i a != b.

pub mod finish_order;
pub mod kahn;
pub mod passes;

pub type Solver = fn(i32, Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("passes", passes::find_order),
    ("finish_order", finish_order::find_order),
    ("kahn", kahn::find_order),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Pairs = [(usize, usize)];

    /// Ispravan je svaki redosled u kom je svaki predmet tačno jednom, a b
    /// ispred a za svaki par. Zato se ne poredi sa jednim zadatim nizom.
    fn is_order(n: usize, pairs: &Pairs, order: &[i32]) -> bool {
        let mut place = vec![usize::MAX; n];
        for (i, &c) in order.iter().enumerate() {
            place[c as usize] = i;
        }
        order.len() == n
            && !place.contains(&usize::MAX)
            && pairs.iter().all(|&(a, b)| place[b] < place[a])
    }

    fn check(n: usize, pairs: &Pairs, possible: bool) {
        let input: Vec<Vec<i32>> = pairs.iter().map(|p| vec![p.0 as i32, p.1 as i32]).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(n as i32, input.clone());
            if possible {
                assert!(
                    is_order(n, pairs, &got),
                    "{name}: n={n}, {pairs:?}, {got:?}"
                );
            } else {
                assert!(got.is_empty(), "{name}: n={n}, {pairs:?}, {got:?}");
            }
        }
    }

    /// Provera po definiciji, bez ijednog od tri rešenja: koji se skupovi
    /// položenih predmeta mogu dostići. Radi samo za mali n.
    fn reference(n: usize, pairs: &Pairs) -> bool {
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
        check(4, &[(1, 0), (2, 0), (3, 1), (3, 2)], true);
        check(1, &[], true);
    }

    /// Početni primer sa stranice: tri rešenja, tri različita redosleda.
    #[test]
    fn different_orders_are_all_right() {
        let pairs = [(4, 0), (5, 0), (2, 4), (2, 5), (1, 2), (3, 6), (1, 3)];
        check(7, &pairs, true);
        let input: Vec<Vec<i32>> = pairs.iter().map(|p| vec![p.0 as i32, p.1 as i32]).collect();
        let got = SOLUTIONS.map(|(_, solve)| solve(7, input.clone()));
        assert_eq!(got[0], [0, 6, 3, 4, 5, 2, 1]);
        assert_ne!(got[1], got[0]);
        assert_ne!(got[2], got[0]);
        assert_ne!(got[2], got[1]);
    }

    #[test]
    fn small_and_tricky() {
        check(5, &[], true);
        check(2, &[(0, 1), (1, 0)], false);
        // Prečica: 2 se sreće pre nego što je 1 završen.
        check(3, &[(2, 0), (1, 0), (2, 1)], true);
        // Krug koji se ne vidi iz predmeta 0, i neko ko samo čeka na njega.
        check(5, &[(1, 0), (2, 3), (3, 2), (4, 3)], false);
    }

    #[test]
    fn largest_inputs() {
        let n = 2_000;
        let up: Vec<_> = (1..n).map(|c| (c, c - 1)).collect();
        let down: Vec<_> = (1..n).map(|c| (c - 1, c)).collect();
        check(n, &up, true);
        check(n, &down, true);
        check(n, &[up, vec![(0, n - 1)]].concat(), false);
    }

    /// Najgušći graf bez kruga: n · (n - 1) / 2 parova, i samo jedan mogući
    /// redosled. Kad su tu svi parovi u oba smera, kruga ima.
    #[test]
    fn densest_graphs() {
        let n = 300;
        let full: Vec<_> = (0..n).flat_map(|a| (0..a).map(move |b| (a, b))).collect();
        check(n, &full, true);
        let both: Vec<_> = full.iter().flat_map(|&(a, b)| [(a, b), (b, a)]).collect();
        check(n, &both, false);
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
            pairs.retain(|p| p.0 != p.1);
            pairs.sort();
            pairs.dedup();
            let expected = reference(n, &pairs);
            yes += usize::from(expected);
            check(n, &pairs, expected);
        }
        // Oba odgovora moraju da budu česta, inače provera ne vredi.
        assert!((600..2_700).contains(&yes), "{yes}");
    }
}
