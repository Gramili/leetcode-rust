//! Preseci niz kod temena parabole i spoji dve uređene polovine.

/// Od temena ka krajevima se vrednosti sa obe strane menjaju u istom smeru.
pub fn sort_transformed_array(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {
    let f = |x: i32| a * x * x + b * x + c;
    // znak nagiba 2ax + b kaže sa koje je strane temena broj x
    let cut = nums.partition_point(|x| {
        let slope = 2 * a * x + b;
        if a < 0 { slope > 0 } else { slope < 0 }
    });
    // levi deo se čita unazad, da i on krene od temena
    let mut left = nums[..cut].iter().rev().map(|&x| f(x)).peekable();
    let mut right = nums[cut..].iter().map(|&x| f(x)).peekable();
    let mut answer = Vec::with_capacity(nums.len());
    loop {
        let from_left = match (left.peek(), right.peek()) {
            // kad je teme dole, prvo ide manja vrednost, a inače veća
            (Some(l), Some(r)) => (l < r) == (a >= 0),
            (Some(_), None) => true,
            (None, Some(_)) => false,
            (None, None) => break,
        };
        answer.extend(if from_left { left.next() } else { right.next() });
    }
    if a < 0 {
        // teme je bilo najveća vrednost, pa je sve složeno naopako
        answer.reverse();
    }
    answer
}
