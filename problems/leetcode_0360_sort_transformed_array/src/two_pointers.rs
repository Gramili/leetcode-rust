//! Dva pokazivača od krajeva: tu su najveće ili najmanje vrednosti.

/// Svako poređenje odredi tačno mesto jedne vrednosti u odgovoru.
pub fn sort_transformed_array(mut nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {
    let n = nums.len();
    for x in &mut nums {
        // sami brojevi više nisu potrebni, samo vrednosti
        *x = a * *x * *x + b * *x + c;
    }
    // otvorena nagore: na krajevima su najveće vrednosti, a ne najmanje
    let up = a >= 0;
    let mut answer = vec![0; n];
    let (mut l, mut r) = (0, n);
    for step in 0..n {
        // r je iza poslednje preostale, pa nikad ne silazi ispod nule
        let (left, right) = (nums[l], nums[r - 1]);
        let take_left = (left > right) == up;
        // najveće se pišu od kraja odgovora, a najmanje od početka
        let slot = if up { n - 1 - step } else { step };
        answer[slot] = if take_left { left } else { right };
        // uslov kao broj 0 ili 1: pomeri se tačno jedan pokazivač
        l += usize::from(take_left);
        r -= usize::from(!take_left);
    }
    answer
}
