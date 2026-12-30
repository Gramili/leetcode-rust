//! Samo kandidati: par koji iza sebe ostavi k drugih ni ne pravi.

pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    let k = k as usize;
    let mut near = Vec::new();
    for (i, &a) in nums1.iter().enumerate().take(k) {
        // Par (i, j) je poslednji u pravougaoniku od (i + 1)(j + 1) parova,
        // a nijedan od njih nema veći zbir. Dalje od k parova ne treba ići.
        for &b in nums2.iter().take(k / (i + 1)) {
            near.push((i64::from(a) + i64::from(b), a, b));
        }
    }
    // odavde je isto kao kod grube sile, samo je spisak mnogo kraći
    if k < near.len() {
        near.select_nth_unstable(k);
        near.truncate(k);
    }
    near.sort_unstable();
    near.into_iter().map(|(_, a, b)| vec![a, b]).collect()
}
