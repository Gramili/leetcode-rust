//! Za svaki početak dodaji brojeve jedan po jedan i pamti najveći zbir.
//! Vreme O(n²), dodatna memorija O(1).

pub fn max_sub_array(nums: Vec<i32>) -> i32 {
    // Manje od svakog mogućeg zbira, pa ga prvi deo sigurno zameni.
    let mut best = i32::MIN;

    for start in 0..nums.len() {
        // Zbir dela koji počinje na start. Svaki sledeći kraj dodaje
        // samo jedan broj, pa se ne sabira iz početka.
        let mut sum = 0;
        for &x in &nums[start..] {
            sum += x;
            best = best.max(sum);
        }
    }
    best
}
