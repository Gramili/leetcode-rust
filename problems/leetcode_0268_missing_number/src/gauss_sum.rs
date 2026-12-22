//! Zbir koji bi trebalo da bude, minus zbir koji jeste.

/// Razlika dva zbira je baš broj koji nije sabran.
pub fn missing_number(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    // 0 + 1 + ... + n, bez petlje; n * (n + 1) je uvek paran broj
    let expected = n * (n + 1) / 2;
    // za n do 10.000 zbir je najviše 50.005.000, pa staje u i32
    expected - nums.iter().sum::<i32>()
}
