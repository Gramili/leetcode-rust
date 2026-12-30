//! Gruba sila: napravi sve parove, izdvoji k najmanjih, pa samo njih uredi.

pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    // zbir ide napred, jer se trojke porede redom po članovima
    let mut all = Vec::with_capacity(nums1.len() * nums2.len());
    for &a in &nums1 {
        for &b in &nums2 {
            all.push((i64::from(a) + i64::from(b), a, b));
        }
    }
    let k = k as usize;
    // za k koje je bar koliko i parova nema šta da se odbaci
    if k < all.len() {
        all.select_nth_unstable(k);
        all.truncate(k);
    }
    all.sort_unstable();
    all.into_iter().map(|(_, a, b)| vec![a, b]).collect()
}
