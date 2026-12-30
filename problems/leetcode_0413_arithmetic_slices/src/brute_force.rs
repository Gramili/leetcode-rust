//! Provera svakog dela: iz svakog početka se produžava dok razlika važi.

/// Vreme O(n²), dodatna memorija O(1).
pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    // i64: razlika dva broja od 32 bita ume da ne stane u i32
    let step = |i: usize| i64::from(nums[i + 1]) - i64::from(nums[i]);

    let mut total = 0;
    for start in 0..nums.len().saturating_sub(2) {
        // prva razlika određuje koliki svaki sledeći korak mora da bude
        let wanted = step(start);
        for end in start + 2..nums.len() {
            if step(end - 1) != wanted {
                // ni duži deo sa istim početkom više ne može da valja
                break;
            }
            total += 1;
        }
    }
    total
}
