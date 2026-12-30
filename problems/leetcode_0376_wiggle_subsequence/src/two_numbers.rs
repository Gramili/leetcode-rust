//! Od dve tabele ostaju dva broja: najduži podniz do sada kome je
//! poslednja razlika penjanje, i najduži kome je spuštanje. Jedan prolaz,
//! O(n) vremena i O(1) memorije.

pub fn wiggle_max_length(nums: Vec<i32>) -> i32 {
    // Poslednja razlika je penjanje (up) ili spuštanje (down).
    let (mut up, mut down) = (1, 1);
    for pair in nums.windows(2) {
        let (before, x) = (pair[0], pair[1]);
        // Oba nova broja se računaju iz starih, pa se upisuju zajedno.
        // Kad su susedi jednaki, nijedan uslov ne važi i sve ostaje isto.
        (up, down) = (
            if x > before { down + 1 } else { up },
            if x < before { up + 1 } else { down },
        );
    }
    up.max(down)
}
