//! Gruba sila: svaki prozor se pregleda ceo, kao da prethodni ne postoji.

/// Vreme O(n · k), dodatna memorija O(1).
pub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {
    nums.windows(k as usize)
        // Prozor ima bar jedan broj, pa je donja granica uvek nadmašena.
        .map(|window| window.iter().fold(i32::MIN, |top, &x| top.max(x)))
        .collect()
}
