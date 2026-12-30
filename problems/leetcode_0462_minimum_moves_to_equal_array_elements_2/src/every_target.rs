//! Isprobaj svaki broj iz niza kao cilj, i zapamti najmanji zbir pomaka.

/// Za svaki cilj ceo niz iznova: vreme O(n²), dodatna memorija O(1).
pub fn min_moves2(nums: Vec<i32>) -> i32 {
    let mut best = i64::MAX;
    for &target in &nums {
        // Za loš cilj zbir ide i do 2·10^14, pa mora u i64. Samo za
        // najbolji cilj zadatak obećava da staje u 32 bita.
        let moves: i64 = nums.iter().map(|x| i64::from(x.abs_diff(target))).sum();
        best = best.min(moves);
    }
    best as i32
}
