//! Najveći element celog niza je uvek vrh. O(n) vreme, jedan prolaz.

pub fn find_peak_element(nums: Vec<i32>) -> i32 {
    // Najveći nije manji ni od jednog suseda, a susedi nisu
    // jednaki njemu, pa su strogo manji: to je vrh.
    let (best, _) = nums
        .iter()
        .enumerate()
        .max_by_key(|&(_, value)| value)
        .expect("zadatak garantuje bar jedan element");
    best as i32
}
