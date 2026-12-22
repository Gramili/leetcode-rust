//! Zamena blokova: kraći deo menja mesto sa jednako dugim komadom dužeg.

/// Vreme O(n), dodatna memorija O(1).
pub fn rotate(nums: &mut Vec<i32>, k: i32) {
    let mut right = k as usize % nums.len();
    let mut left = nums.len() - right;
    // deo koji još nije sređen: left brojeva, pa iza njih right
    let mut open = nums.as_mut_slice();
    while left > 0 && right > 0 {
        let block = left.min(right);
        let (a, b) = open.split_at_mut(left);
        // prvih block mesta dobija konačan sadržaj
        a[..block].swap_with_slice(&mut b[..block]);
        open = &mut open[block..];
        // ostaje isti zadatak: od dužeg dela se oduzme kraći
        if left > right {
            left -= block;
        } else {
            right -= block;
        }
    }
}
