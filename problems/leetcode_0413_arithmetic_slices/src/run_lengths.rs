//! Formula po deonici: niz se iseče na najduže delove sa istom razlikom.

/// Vreme O(n), dodatna memorija O(1).
pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    /// Koliko delova ima deonica sa ovoliko jednakih razlika zaredom.
    fn slices(steps: i32) -> i32 {
        steps * (steps - 1) / 2
    }

    let mut total = 0;
    let mut previous = None; // pre prvog para nema razlike
    let mut steps = 0;
    for pair in nums.windows(2) {
        let step = i64::from(pair[1]) - i64::from(pair[0]);
        if previous == Some(step) {
            steps += 1;
        } else {
            // deonica je gotova, a nova počinje baš ovom razlikom
            total += slices(steps);
            previous = Some(step);
            steps = 1;
        }
    }
    // poslednju deonicu nije prekinula nijedna razlika
    total + slices(steps)
}
