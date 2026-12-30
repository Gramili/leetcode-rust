//! Sve u jedan niz, pa izbor k-tog. Uređenost tabele se ne koristi.

pub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    // concat prepiše sve redove u jedan niz
    let mut all = matrix.concat();
    // k se broji od jedan, a mesta u nizu od nule
    let (_, kth, _) = all.select_nth_unstable(k as usize - 1);
    *kth
}
