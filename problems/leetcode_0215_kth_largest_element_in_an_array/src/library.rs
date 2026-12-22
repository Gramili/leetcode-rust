//! Gotova metoda isečka: select_nth_unstable.

/// Vreme O(n) i u najgorem slučaju, dodatna memorija O(1).
pub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {
    // k-ti najveći je na mestu n − k kad se broji od najmanjeg.
    let target = nums.len() - k as usize;
    // Vraća (manji ili jednaki, traženi, veći ili jednaki). Dva dela sa
    // strane nisu uređena, i ovde nisu ni potrebna.
    let (_, kth, _) = nums.select_nth_unstable(target);
    *kth
}
