//! LeetCode 312: Burst Balloons.
//! https://leetcode.com/problems/burst-balloons/
//!
//! Baloni stoje u redu. Kad pukne balon, dobija se proizvod njegovog broja i
//! brojeva dva trenutna suseda (van reda se računa 1), a susedi se spoje.
//! Vrati najviše što može da se skupi. Balona je od 1 do 300, a brojevi su
//! od 0 do 100.

pub mod all_orders;
pub mod last_balloon;
pub mod subsets;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_orders", all_orders::max_coins),
    ("subsets", subsets::max_coins),
    ("last_balloon", last_balloon::max_coins),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor: svaki redosled se odigra od početka do kraja, bez pamćenja.
    fn expected(nums: &[i32]) -> i32 {
        fn play(nums: &[i32], order: &mut Vec<usize>, most: &mut i32) {
            let n = nums.len();
            if order.len() == n {
                let mut gone = vec![false; n];
                let mut coins = 0;
                for &i in order.iter() {
                    let before = (0..i).rev().find(|&j| !gone[j]);
                    let after = (i + 1..n).find(|&j| !gone[j]);
                    let value = |j: Option<usize>| j.map_or(1, |j| nums[j]);
                    coins += value(before) * nums[i] * value(after);
                    gone[i] = true;
                }
                *most = (*most).max(coins);
                return;
            }
            for i in 0..n {
                if !order.contains(&i) {
                    order.push(i);
                    play(nums, order, most);
                    order.pop();
                }
            }
        }
        let mut most = 0;
        play(nums, &mut Vec::new(), &mut most);
        most
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 1, 5, 8], 167);
        check(&[1, 5], 10);
    }

    #[test]
    fn small_and_zero() {
        check(&[7], 7);
        check(&[0], 0);
        check(&[0, 0, 0], 0);
        // nula puca prva, pa se veliki baloni spoje
        check(&[9, 0, 9], 90);
        check(&[2, 2, 2], 14);
    }

    /// Uzimanje najvećeg trenutnog dobitka nije dovoljno.
    #[test]
    fn greedy_is_wrong() {
        fn greedy(mut nums: Vec<i32>) -> i32 {
            let mut total = 0;
            while !nums.is_empty() {
                let at = |i: usize| nums.get(i).copied().unwrap_or(1);
                let coins = |i: usize| at(i.wrapping_sub(1)) * at(i) * at(i + 1);
                let i = (0..nums.len()).rev().max_by_key(|&i| coins(i)).unwrap();
                total += coins(i);
                nums.remove(i);
            }
            total
        }
        assert_eq!(greedy(vec![3, 1, 5, 8]), 96);
        assert_eq!(last_balloon::max_coins(vec![3, 1, 5, 8]), 167);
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
        for round in 0..1_500 {
            let n = 1 + below(if round % 50 == 0 { 8 } else { 6 }) as usize;
            let top = [3, 10, 101][round % 3];
            let nums: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            check(&nums, expected(&nums));
        }
        // duži nizovi: dva nezavisna postupka jedan protiv drugog
        for _ in 0..30 {
            let n = 9 + below(6) as usize;
            let nums: Vec<i32> = (0..n).map(|_| below(101) as i32).collect();
            let table = last_balloon::max_coins(nums.clone());
            assert_eq!(subsets::max_coins(nums.clone()), table, "{nums:?}");
        }
    }

    /// 300 stotki: 298 puta 100³, pa 100², pa 100.
    #[test]
    fn largest() {
        let answer = last_balloon::max_coins(vec![100; 300]);
        assert_eq!(answer, 298 * 1_000_000 + 10_000 + 100);
        assert_eq!(last_balloon::max_coins(vec![0; 300]), 0);
    }
}
