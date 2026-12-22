//! LeetCode 11: Container With Most Water.
//! https://leetcode.com/problems/container-with-most-water/
//!
//! Na položajima 0, 1, 2... stoje uspravne linije zadatih visina. Izaberi
//! dve koje sa osom x čine posudu sa najviše vode i vrati tu količinu.

pub mod brute_force;
pub mod tallest_first;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::max_area),
    ("tallest_first", tallest_first::max_area),
    ("two_pointers", two_pointers::max_area),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(height: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(height.to_vec()), expected, "{name}: {height:?}");
        }
    }

    /// Nezavisan račun: za svaki nivo vode traži prvu i poslednju liniju
    /// koja ga dostiže. Radi samo za male visine.
    fn by_level(height: &[i32]) -> i32 {
        (1..=*height.iter().max().unwrap())
            .map(|level| {
                let first = height.iter().position(|&h| h >= level).unwrap();
                let last = height.iter().rposition(|&h| h >= level).unwrap();
                (last - first) as i32 * level
            })
            .max()
            .unwrap_or(0)
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 8, 6, 2, 5, 4, 8, 3, 7], 49);
        check(&[1, 1], 1);
    }

    #[test]
    fn zero_height_holds_nothing() {
        check(&[0, 0], 0);
        check(&[0, 7], 0);
        check(&[0, 3, 0, 3, 0], 6);
    }

    #[test]
    fn best_pair_is_inside_or_at_the_edges() {
        check(&[1, 9, 9, 1], 9);
        check(&[4, 1, 1, 1, 4], 16);
        check(&[1, 2, 3, 4, 5], 6);
        check(&[5, 4, 3, 2, 1], 6);
    }

    #[test]
    fn equal_heights_use_the_full_width() {
        check(&[3; 10], 27);
    }

    /// Najveći rezultat koji zadatak dozvoljava staje u i32.
    #[test]
    fn largest_input() {
        let n = 5_000;
        check(&vec![10_000; n], 10_000 * (n as i32 - 1));
        let wide = two_pointers::max_area(vec![10_000; 100_000]);
        assert_eq!(wide, 999_990_000);
    }

    #[test]
    fn random_inputs_match_the_definition() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..4_000 {
            let n = 2 + next(12) as usize;
            let top = 1 + next(15);
            let height: Vec<i32> = (0..n).map(|_| next(top + 1) as i32).collect();
            check(&height, by_level(&height));
        }
    }
}
