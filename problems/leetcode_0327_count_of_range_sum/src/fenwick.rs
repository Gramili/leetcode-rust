//! Fenvikovo stablo nad rednim brojevima prefiksnih zbirova.

/// O(n log n) za svaki ulaz.
pub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {
    let (lower, upper) = (i64::from(lower), i64::from(upper));
    let mut sums = Vec::with_capacity(nums.len() + 1);
    let mut sum = 0;
    sums.push(sum);
    for x in nums {
        sum += i64::from(x);
        sums.push(sum);
    }
    // Zbirovi su preveliki da budu mesta u nizu, pa svaki dobija
    // svoj redni broj među različitim zbirovima.
    let mut known = sums.clone();
    known.sort_unstable();
    known.dedup();
    let mut tree = vec![0; known.len() + 1];

    // koliko je do sada viđeno među prvih i različitih zbirova
    fn seen(tree: &[i32], mut i: usize) -> i32 {
        let mut total = 0;
        while i > 0 {
            total += tree[i];
            i &= i - 1;
        }
        total
    }

    let mut count = 0;
    for &sum in &sums {
        // raniji zbir treba da je od sum - upper do sum - lower
        let from = known.partition_point(|&s| s < sum - upper);
        let to = known.partition_point(|&s| s <= sum - lower);
        count += seen(&tree, to) - seen(&tree, from);
        // tek sada se beleži i ovaj zbir
        let mut i = known.partition_point(|&s| s < sum) + 1;
        while i < tree.len() {
            tree[i] += 1;
            i += i & i.wrapping_neg();
        }
    }
    count
}
