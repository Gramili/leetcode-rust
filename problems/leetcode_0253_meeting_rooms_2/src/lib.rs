//! LeetCode 253: Meeting Rooms II.
//! https://leetcode.com/problems/meeting-rooms-ii/
//!
//! Dati su sastanci `[početak, kraj]`. Koliko je najmanje soba potrebno da
//! se svi održe? Sastanaka je od 1 do 10^4, a vremena su od 0 do 10^6,
//! početak pre kraja. Soba je slobodna već u trenutku kraja.

pub mod brute_force;
pub mod difference_array;
pub mod room_heap;
pub mod two_sorted_arrays;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::min_meeting_rooms),
    ("room_heap", room_heap::min_meeting_rooms),
    ("difference_array", difference_array::min_meeting_rooms),
    ("two_sorted_arrays", two_sorted_arrays::min_meeting_rooms),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(meetings: &[[i32; 2]], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let input = meetings.iter().map(|m| m.to_vec()).collect();
            assert_eq!(solve(input), expected, "{name}: {meetings:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[0, 30], [5, 10], [15, 20]], 2);
        check(&[[7, 10], [2, 4]], 1);
    }

    #[test]
    fn borders() {
        check(&[[0, 1]], 1);
        // dodir: jedna soba, kojim god redom stigli
        check(&[[10, 15], [5, 10], [0, 5]], 1);
        // u 10 se dve prazne, a dve pune
        check(&[[5, 10], [6, 10], [10, 15], [10, 12]], 2);
        check(&[[3, 4], [3, 4], [3, 4]], 3);
        // svaki se sa nekim preklapa, a nikad više od dva odjednom
        check(&[[1, 4], [3, 6], [5, 8], [7, 10]], 2);
        // gužva nije na početku najdužeg
        check(&[[0, 1_000_000], [1, 3], [2, 4], [999_999, 1_000_000]], 3);
    }

    /// Uzor: za svaki deo vremena prebroj ko ga traži.
    fn expected(meetings: &[[i32; 2]], top: i32) -> i32 {
        let busy = |t: i32| meetings.iter().filter(|m| m[0] <= t && t < m[1]).count();
        (0..top).map(busy).max().unwrap_or(0) as i32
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
        for _ in 0..30_000 {
            let top = 2 + below(40);
            let longest = 1 + below(top);
            let meetings: Vec<[i32; 2]> = (0..1 + below(12))
                .map(|_| {
                    let start = below(top - 1);
                    [start, (start + 1 + below(longest)).min(top)]
                })
                .collect();
            check(&meetings, expected(&meetings, top));
        }
    }

    /// Najviše sastanaka: svi isti, svi zalepljeni, i jedan u drugom.
    #[test]
    fn largest() {
        // Gruba sila u razvojnoj verziji traje sekundama, pa ide jednom.
        let quick = |meetings: &[[i32; 2]], expected: i32| {
            for (name, solve) in &SOLUTIONS[1..] {
                let input = meetings.iter().map(|m| m.to_vec()).collect();
                assert_eq!(solve(input), expected, "{name}");
            }
        };
        let n = 10_000;
        quick(&vec![[0, 1_000_000]; n as usize], n);
        let chain: Vec<[i32; 2]> = (0..n)
            .map(|i| {
                let slot = i * 7_919 % n;
                [slot * 100, slot * 100 + 100]
            })
            .collect();
        quick(&chain, 1);
        let nested: Vec<[i32; 2]> = (0..n).map(|i| [i, 1_000_000 - i]).collect();
        check(&nested, n);
    }
}
