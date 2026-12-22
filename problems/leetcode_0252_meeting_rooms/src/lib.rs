//! LeetCode 252: Meeting Rooms.
//! https://leetcode.com/problems/meeting-rooms/
//!
//! Dati su sastanci `[početak, kraj]`. Može li jedna osoba da stigne na
//! sve? Sastanaka je od 0 do 10^4, a vremena su od 0 do 10^6, početak pre
//! kraja. Sastanak sme da počne tačno kad se prethodni završi.

pub mod brute_force;
pub mod ordered_set;
pub mod sort_neighbors;
pub mod timeline;

pub type Solution = fn(Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::can_attend_meetings),
    ("ordered_set", ordered_set::can_attend_meetings),
    ("timeline", timeline::can_attend_meetings),
    ("sort_neighbors", sort_neighbors::can_attend_meetings),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(meetings: &[[i32; 2]], expected: bool) {
        for (name, solve) in SOLUTIONS {
            let input = meetings.iter().map(|m| m.to_vec()).collect();
            assert_eq!(solve(input), expected, "{name}: {meetings:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[0, 30], [5, 10], [15, 20]], false);
        check(&[[7, 10], [2, 4]], true);
    }

    #[test]
    fn borders() {
        check(&[], true);
        check(&[[0, 1]], true);
        // dodir nije preklapanje, kojim god redom stigli
        check(&[[5, 10], [10, 15], [0, 5]], true);
        check(&[[10, 15], [5, 10]], true);
        check(&[[5, 11], [10, 15]], false);
        // isti sastanak dvaput, isti početak, isti kraj
        check(&[[3, 4], [3, 4]], false);
        check(&[[3, 9], [3, 4]], false);
        check(&[[3, 9], [8, 9]], false);
        // ceo unutra, sa jednim između u spisku
        check(&[[1, 100], [200, 300], [40, 41]], false);
        check(&[[0, 1_000_000]], true);
        check(&[[0, 1_000_000], [999_999, 1_000_000]], false);
    }

    /// Uzor: za svaki deo vremena prebroj ko ga traži.
    fn expected(meetings: &[[i32; 2]], top: i32) -> bool {
        (0..top).all(|t| meetings.iter().filter(|m| m[0] <= t && t < m[1]).count() <= 1)
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: i32| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        let mut seen = [0; 2];
        for _ in 0..30_000 {
            let top = 2 + below(40);
            let longest = 1 + below(6);
            let meetings: Vec<[i32; 2]> = (0..below(8))
                .map(|_| {
                    let start = below(top - 1);
                    [start, (start + 1 + below(longest)).min(top)]
                })
                .collect();
            let answer = expected(&meetings, top);
            seen[usize::from(answer)] += 1;
            check(&meetings, answer);
        }
        assert!(seen[0] > 5_000 && seen[1] > 5_000, "{seen:?}");
    }

    /// Najviše sastanaka, svi zalepljeni jedan za drugi, izmešani.
    #[test]
    fn largest() {
        let n = 10_000;
        let mut meetings: Vec<[i32; 2]> = (0..n)
            .map(|i| {
                let slot = i * 7_919 % n;
                [slot * 100, slot * 100 + 100]
            })
            .collect();
        check(&meetings, true);
        // drugi put bez grube sile, jer u razvojnoj verziji traje sekundama
        let last = meetings.len() - 1;
        meetings[last][1] += 1;
        for (name, solve) in &SOLUTIONS[1..] {
            let input = meetings.iter().map(|m| m.to_vec()).collect();
            assert!(!solve(input), "{name}");
        }
    }
}
