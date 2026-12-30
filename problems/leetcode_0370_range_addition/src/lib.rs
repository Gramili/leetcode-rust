//! LeetCode 370: Range Addition.
//! https://leetcode.com/problems/range-addition/
//!
//! Niz dužine do 10^5 kreće od samih nula. Do 10^4 naredbi `[od, do, v]`
//! dodaje v svim mestima od `od` do `do`, uključujući oba kraja, pri čemu
//! je v od -1000 do 1000. Vrati niz posle svih naredbi.

pub mod brute_force;
pub mod difference_array;
pub mod fenwick;
pub mod sorted_events;

pub type Solution = fn(i32, Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::get_modified_array),
    ("fenwick", fenwick::get_modified_array),
    ("sorted_events", sorted_events::get_modified_array),
    ("difference_array", difference_array::get_modified_array),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(length: usize, updates: &[[i32; 3]], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let updates = updates.iter().map(|u| u.to_vec()).collect();
            assert_eq!(solve(length as i32, updates), expected, "{name}");
        }
    }

    /// Nezavisan uzor: za svako mesto zbir naredbi čiji ga opseg sadrži.
    fn expected(length: usize, updates: &[[i32; 3]]) -> Vec<i32> {
        (0..length as i32)
            .map(|i| {
                let hit = updates.iter().filter(|u| (u[0]..=u[1]).contains(&i));
                hit.map(|u| u[2]).sum()
            })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(5, &[[1, 3, 2], [2, 4, 3], [0, 2, -2]], &[-2, 0, 3, 5, 3]);
        check(
            10,
            &[[2, 4, 6], [5, 6, 8], [1, 9, -4]],
            &[0, -4, 2, 2, 2, 4, 4, -4, -4, -4],
        );
    }

    #[test]
    fn borders() {
        check(1, &[], &[0]);
        check(1, &[[0, 0, 7]], &[7]);
        check(4, &[], &[0; 4]);
        // opseg do samog kraja: iza njega nema mesta za povratak
        check(3, &[[0, 2, 5]], &[5, 5, 5]);
        check(3, &[[2, 2, -1]], &[0, 0, -1]);
        // dodir, isti opseg dvaput i poništavanje
        check(4, &[[0, 1, 3], [2, 3, 4]], &[3, 3, 4, 4]);
        check(4, &[[1, 2, 3], [1, 2, 3], [1, 2, -6]], &[0; 4]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as i32
        };
        for _ in 0..10_000 {
            let n = 1 + below(20);
            let updates: Vec<[i32; 3]> = (0..below(12))
                .map(|_| {
                    let (a, b) = (below(n as u64), below(n as u64));
                    [a.min(b), a.max(b), below(2001) - 1000]
                })
                .collect();
            check(n as usize, &updates, &expected(n as usize, &updates));
        }
    }

    /// Najduži niz, najviše naredbi i najveći dodaci, svi preko celog niza.
    #[test]
    fn largest() {
        let (n, k) = (100_000, 10_000);
        for amount in [1000, -1000] {
            let whole = vec![vec![0, n - 1, amount]; k];
            for (name, solve) in &SOLUTIONS[1..] {
                let values = solve(n, whole.clone());
                assert_eq!(values, vec![amount * k as i32; n as usize], "{name}");
            }
        }
        // različiti opsezi, sva rešenja osim doslovnog
        let mixed: Vec<[i32; 3]> = (0..k as i64)
            .map(|i| {
                let (a, b) = (i * 7919 % n as i64, i * i * 31 % n as i64);
                [a.min(b) as i32, a.max(b) as i32, (i % 2001) as i32 - 1000]
            })
            .collect();
        let updates: Vec<Vec<i32>> = mixed.iter().map(|u| u.to_vec()).collect();
        let answer = difference_array::get_modified_array(n, updates);
        for i in (0..n).step_by(997) {
            let hit = mixed.iter().filter(|u| (u[0]..=u[1]).contains(&i));
            assert_eq!(answer[i as usize], hit.map(|u| u[2]).sum::<i32>());
        }
        for (name, solve) in &SOLUTIONS[1..] {
            let updates = mixed.iter().map(|u| u.to_vec()).collect();
            assert_eq!(solve(n, updates), answer, "{name}");
        }
        // doslovno izvršavanje bi ovde bilo sporo, pa dobija hiljadu naredbi
        let part = &mixed[..1_000];
        let updates = part.iter().map(|u| u.to_vec()).collect();
        check(
            n as usize,
            part,
            &difference_array::get_modified_array(n, updates),
        );
    }
}
