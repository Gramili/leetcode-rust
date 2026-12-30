//! Tri petlje, a četvrti broj se ne traži nego pročita iz tabele.
//! Vreme O(n³) u proseku, dodatna memorija O(n).

use std::collections::HashMap;

pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    // Koliko puta se koji broj javlja u četvrtom nizu.
    let mut times: HashMap<i32, i32> = HashMap::with_capacity(nums4.len());
    for d in nums4 {
        *times.entry(d).or_insert(0) += 1;
    }

    let mut count = 0;
    for a in &nums1 {
        for b in &nums2 {
            for c in &nums3 {
                // Prva tri broja određuju četvrti: mora da ih poništi.
                count += times.get(&-(a + b + c)).unwrap_or(&0);
            }
        }
    }
    count
}
