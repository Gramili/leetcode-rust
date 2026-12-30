//! Razlika susednih rotacija: svi se pomere za jedan, a poslednji na nulu.

/// F(k) = F(k - 1) + zbir - n * poslednji: svaka rotacija je jedan korak.
pub fn max_rotate_function(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i64;
    let mut sum = 0;
    let mut value = 0;
    for (i, &x) in nums.iter().enumerate() {
        sum += i64::from(x);
        value += i as i64 * i64::from(x);
    }
    // F(0) je prvi kandidat; 0 bi bila greška kad su svi zbirovi negativni
    let mut best = value;
    // u rotaciji k je na kraju bio broj sa mesta n - k; mesto 0 ne treba,
    // jer bi ta rotacija vratila početni niz
    for &last in nums[1..].iter().rev() {
        value += sum - n * i64::from(last);
        best = best.max(value);
    }
    best as i32
}
