//! Gruba sila: sve četvorke mesta, četiri petlje.
//! Vreme O(n⁴), dodatna memorija O(1).

pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    let mut count = 0;
    for a in &nums1 {
        for b in &nums2 {
            for c in &nums3 {
                // Zbir tri broja se računa jednom, van najdublje petlje.
                // Četiri broja do 2^28 daju najviše 2^30: staje u i32.
                let three = a + b + c;
                for d in &nums4 {
                    // Bez grananja: tačno je 1, netačno 0.
                    count += i32::from(three + d == 0);
                }
            }
        }
    }
    count
}
