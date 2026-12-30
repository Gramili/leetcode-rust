//! LeetCode 465: Optimal Account Balancing.
//! https://leetcode.com/problems/optimal-account-balancing/
//!
//! Prijatelji su plaćali jedni za druge. Svaki zapis je `[ko, kome, koliko]`.
//! Treba najmanji broj novih plaćanja posle kojih niko nikome ne duguje.
//! Zapisa je od 1 do 8, ljudi imaju oznake od 0 do 11, a iznosi su od 1 do
//! 100.

pub mod backtracking;
pub mod zero_groups;
pub mod zero_moments;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::min_transfers),
    ("zero_groups", zero_groups::min_transfers),
    ("zero_moments", zero_moments::min_transfers),
];

/// Zamka, a ne rešenje: najveći dužnik plaća najvećem poveriocu, dok ima
/// dugova. Daje najviše n − 1 plaćanja, ali ne uvek najmanje.
pub fn greedy(transactions: Vec<Vec<i32>>) -> i32 {
    let mut balances = [0; 12];
    for t in &transactions {
        balances[t[0] as usize] += t[2];
        balances[t[1] as usize] -= t[2];
    }
    let mut payments = 0;
    loop {
        let (mut low, mut high) = (0, 0);
        for i in 1..12 {
            if balances[i] < balances[low] {
                low = i;
            }
            if balances[i] > balances[high] {
                high = i;
            }
        }
        if balances[high] == 0 {
            return payments;
        }
        let amount = balances[high].min(-balances[low]);
        balances[high] -= amount;
        balances[low] += amount;
        payments += 1;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(transactions: &[[i32; 3]], expected: i32) {
        let input: Vec<Vec<i32>> = transactions.iter().map(|t| t.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.clone()), expected, "{name}: {transactions:?}");
        }
    }

    /// Plaćanja koja daju baš ova salda: svako prosledi zbir sledećem.
    fn paid(balances: &[i32]) -> Vec<Vec<i32>> {
        let mut carried = 0;
        let mut out = Vec::new();
        for (i, b) in balances.iter().enumerate() {
            carried += b;
            let (me, next) = (i as i32, i as i32 + 1);
            match carried {
                0 => {}
                1.. => out.push(vec![me, next, carried]),
                _ => out.push(vec![next, me, -carried]),
            }
        }
        assert_eq!(carried, 0, "zbir salda mora da bude nula");
        out
    }

    /// Bez ikakve pretpostavke o grupama: pretraga u širinu kroz sva
    /// plaćanja, od svakoga svakome, u svakom iznosu do `most`.
    fn by_search(balances: &[i32], most: i32) -> i32 {
        let mut level = HashSet::from([balances.to_vec()]);
        let mut steps = 0;
        while !level.iter().any(|b| b.iter().all(|x| *x == 0)) {
            let mut next = HashSet::new();
            for state in &level {
                for from in 0..state.len() {
                    for to in 0..state.len() {
                        for amount in 1..=most {
                            let mut b = state.clone();
                            b[from] += amount;
                            b[to] -= amount;
                            if from != to && b.iter().all(|x| x.abs() <= most) {
                                next.insert(b);
                            }
                        }
                    }
                }
            }
            level = next;
            steps += 1;
        }
        steps
    }

    /// Svi neopadajući nizovi od n salda različitih od nule, sa zbirom nula.
    fn all_balances(n: usize, most: i32) -> Vec<Vec<i32>> {
        fn go(n: usize, most: i32, now: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
            if now.len() == n {
                if now.iter().sum::<i32>() == 0 {
                    out.push(now.clone());
                }
                return;
            }
            for b in *now.last().unwrap_or(&-most)..=most {
                if b != 0 {
                    now.push(b);
                    go(n, most, now, out);
                    now.pop();
                }
            }
        }
        let mut out = Vec::new();
        go(n, most, &mut Vec::new(), &mut out);
        out
    }

    fn turnover(balances: &[i32]) -> i32 {
        balances.iter().filter(|b| **b > 0).sum()
    }

    #[test]
    fn leetcode_examples() {
        check(&[[0, 1, 10], [2, 0, 5]], 2);
        check(&[[0, 1, 10], [1, 0, 1], [1, 2, 5], [2, 0, 5]], 1);
    }

    #[test]
    fn edges() {
        check(&[[0, 1, 1]], 1);
        check(&[[0, 1, 7], [1, 0, 7]], 0); // sve se već poništilo
        check(&[[0, 1, 5], [1, 2, 5], [2, 0, 5]], 0); // u krug
        check(&[[0, 1, 5], [1, 2, 5]], 1); // posrednik ispada
        check(&[[0, 11, 100]], 1); // najveća oznaka
        // šest parova: osam zapisa, svih dvanaest ljudi
        check(
            &[
                [0, 1, 3],
                [2, 3, 4],
                [4, 5, 5],
                [6, 7, 6],
                [8, 9, 7],
                [10, 11, 8],
                [0, 1, 1],
                [2, 3, 1],
            ],
            6,
        );
    }

    /// Početni primer sa stranice: dve trojke, a nijedan par.
    #[test]
    fn page_example() {
        let input = [
            [0, 1, 4],
            [0, 4, 2],
            [1, 2, 2],
            [3, 2, 1],
            [3, 4, 1],
            [3, 5, 2],
        ];
        check(&input, 4);
        assert_eq!(greedy(input.iter().map(|t| t.to_vec()).collect()), 5);
    }

    /// Formula „ljudi manje grupe“ protiv pretrage koja za grupe ne zna.
    #[test]
    fn against_plain_search() {
        for (n, most) in [(2, 4), (3, 4), (4, 4), (5, 3)] {
            for balances in all_balances(n, most) {
                let answer = by_search(&balances, most);
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(paid(&balances)), answer, "{name}: {balances:?}");
                }
            }
        }
    }

    /// Najmanji kontraprimer za pohlepno: do četvoro ljudi ga nema, a sa
    /// petoro je najmanji ukupan dug 7.
    #[test]
    fn smallest_greedy_failure() {
        let fails = |b: &Vec<i32>| greedy(paid(b)) > zero_moments::min_transfers(paid(b));
        for n in 2..=4 {
            assert!(!all_balances(n, 9).iter().any(fails));
        }
        let mut failing = all_balances(5, 9);
        failing.retain(fails);
        let least = failing.iter().map(|b| turnover(b)).min().unwrap();
        failing.retain(|b| turnover(b) == least);
        assert_eq!(least, 7);
        assert_eq!(failing, [[-4, -3, 2, 2, 3], [-3, -2, -2, 3, 4]]);
        assert_eq!(greedy(paid(&failing[0])), 4);
        assert_eq!(zero_moments::min_transfers(paid(&failing[0])), 3);
    }

    /// Ni kad nema nijednog para suprotnih salda pohlepno nije sigurno:
    /// tada je najmanji kontraprimer sa šest ljudi i ukupnim dugom 10.
    #[test]
    fn greedy_failure_without_pairs() {
        let no_pairs = |b: &Vec<i32>| !b.iter().any(|x| b.contains(&-x));
        for balances in all_balances(5, 9).iter().filter(|b| no_pairs(b)) {
            let paid = paid(balances);
            assert_eq!(greedy(paid.clone()), zero_moments::min_transfers(paid));
        }
        let mut failing = all_balances(6, 9);
        failing.retain(no_pairs);
        failing.retain(|b| greedy(paid(b)) > zero_moments::min_transfers(paid(b)));
        let least = failing.iter().map(|b| turnover(b)).min().unwrap();
        failing.retain(|b| turnover(b) == least);
        assert_eq!(least, 10);
        assert!(failing.contains(&vec![-3, -3, -2, -2, 4, 6]));
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..3_000 {
            let people = 2 + below(11) as i32;
            let top = [2, 5, 100][round % 3];
            let count = 1 + below(8) as usize;
            let input: Vec<Vec<i32>> = (0..count)
                .map(|_| {
                    let from = below(people as u64) as i32;
                    let step = 1 + below(people as u64 - 1) as i32;
                    vec![from, (from + step) % people, 1 + below(top) as i32]
                })
                .collect();
            let answers = SOLUTIONS.map(|(_, solve)| solve(input.clone()));
            assert!(
                answers.iter().all(|a| *a == answers[0]),
                "{answers:?}: {input:?}"
            );
            assert!(answers[0] <= count as i32, "više od polaznih: {input:?}");
            assert!(answers[0] <= greedy(input.clone()), "{input:?}");
        }
    }

    /// Svih dvanaest sa saldom i bez para: više zapisa nego što zadatak
    /// dozvoljava, ali tabele tada imaju punu veličinu.
    #[test]
    fn twelve_people() {
        let one = [-1, -2, 3, -10, -20, 30, -4, -5, 9, -41, -43, 84];
        let input = paid(&one);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.clone()), 8, "{name}");
        }
    }
}
