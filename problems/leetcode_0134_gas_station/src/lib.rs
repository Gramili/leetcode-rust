//! LeetCode 134: Gas Station.
//! https://leetcode.com/problems/gas-station/
//!
//! Na kružnom putu je n stanica. Na stanici i se dobije `gas[i]` goriva, a
//! do sledeće se potroši `cost[i]`. Vrati stanicu sa koje se, uz prazan
//! rezervoar na početku, može obići ceo krug, ili −1 ako takve nema.

pub mod brute_force;
pub mod lowest_point;
pub mod reset;
pub mod two_ends;

pub type Solver = fn(Vec<i32>, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::can_complete_circuit),
    ("lowest_point", lowest_point::can_complete_circuit),
    ("two_ends", two_ends::can_complete_circuit),
    ("reset", reset::can_complete_circuit),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(gas: &[i32], cost: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(gas.to_vec(), cost.to_vec());
            assert_eq!(got, expected, "{name}: {gas:?} {cost:?}");
        }
    }

    /// Nezavisno od rešenja: svaki početak, i ceo krug korak po korak.
    fn every_start(gas: &[i32], cost: &[i32]) -> Vec<usize> {
        let n = gas.len();
        (0..n)
            .filter(|&s| {
                let mut tank = 0;
                (0..n).all(|k| {
                    tank += gas[(s + k) % n] - cost[(s + k) % n];
                    tank >= 0
                })
            })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], &[3, 4, 5, 1, 2], 3);
        check(&[2, 3, 4], &[3, 4, 3], -1);
    }

    #[test]
    fn one_station() {
        check(&[5], &[5], 0);
        check(&[5], &[4], 0);
        check(&[4], &[5], -1);
        check(&[0], &[0], 0);
    }

    #[test]
    fn start_is_first_or_last() {
        check(&[3, 1, 1], &[1, 2, 2], 0);
        check(&[1, 1, 3], &[2, 2, 1], 2);
    }

    #[test]
    fn exactly_enough() {
        // Ukupno goriva je tačno koliko i puta; rezervoar stigne prazan.
        check(&[1, 2, 3], &[2, 3, 1], 2);
        check(&[2, 0, 2], &[1, 2, 1], 2);
    }

    /// Pola kruga po +1, pola po −1, pomereno tako da je odgovor `answer`.
    fn half_up_half_down(n: usize, answer: usize) -> (Vec<i32>, Vec<i32>) {
        let (mut gas, mut cost) = (vec![0; n], vec![0; n]);
        for k in 0..n {
            let i = (answer + k) % n;
            (gas[i], cost[i]) = if k < n / 2 {
                (10_000, 9_999)
            } else {
                (9_999, 10_000)
            };
        }
        (gas, cost)
    }

    #[test]
    fn largest_inputs() {
        let n = 100_000;
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                let (gas, mut cost) = half_up_half_down(n, n - 7);
                assert_eq!(solve(gas.clone(), cost.clone()), n as i32 - 7, "{name}");
                // Jedna jedinica goriva manje, i kruga više nema.
                cost[n / 3] += 1;
                assert_eq!(solve(gas, cost), -1, "{name}");
            }
        }
        let (gas, cost) = half_up_half_down(2_000, 1_234);
        check(&gas, &cost, 1_234);
    }

    #[test]
    fn random_against_every_start() {
        let mut seed = 11_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..5_000 {
            let n = 1 + random(12) as usize;
            let top = [3, 10, 10_001][random(3) as usize] as u64;
            let gas: Vec<i32> = (0..n).map(|_| random(top)).collect();
            let cost: Vec<i32> = (0..n).map(|_| random(top)).collect();
            let good = every_start(&gas, &cost);
            // Zadatak garantuje da je odgovor jedinstven; kad nije, to su
            // jednaki zbirovi, i ovde se traži samo da je vraćeni dobar.
            for (name, solve) in SOLUTIONS {
                let got = solve(gas.clone(), cost.clone());
                if good.is_empty() {
                    assert_eq!(got, -1, "{name}: {gas:?} {cost:?}");
                } else {
                    let ok = good.contains(&(got as usize));
                    assert!(got >= 0 && ok, "{name}: {gas:?} {cost:?} {got}");
                }
            }
        }
    }
}
