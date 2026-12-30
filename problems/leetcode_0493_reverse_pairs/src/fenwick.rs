//! Fenvikovo stablo nad rednim brojevima različitih vrednosti.

/// O(n log n) za svaki ulaz.
pub fn reverse_pairs(nums: Vec<i32>) -> i32 {
    // Vrednosti su prevelike da budu mesta u nizu, pa svaka dobija
    // svoj redni broj među različitim vrednostima.
    let mut known = nums.clone();
    known.sort_unstable();
    known.dedup();
    let mut tree = vec![0; known.len() + 1];

    let mut count = 0;
    for (seen, &x) in (0..).zip(&nums) {
        // koliko različitih vrednosti ne prelazi dvostruko x
        let limit = 2 * i64::from(x);
        let mut i = known.partition_point(|&y| i64::from(y) <= limit);
        // od svih ranijih se oduzmu oni koji ne prelaze granicu
        count += seen;
        while i > 0 {
            count -= tree[i];
            i &= i - 1;
        }
        // tek sada se beleži i x, na svoje polje
        let mut i = known.partition_point(|&y| y < x) + 1;
        while i < tree.len() {
            tree[i] += 1;
            i += i & i.wrapping_neg();
        }
    }
    count
}
