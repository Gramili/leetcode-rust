//! Tabela po intervalima: bira se balon koji u delu puca poslednji.

/// `best[left][right]` je najviše za balone strogo između ta dva mesta.
pub fn max_coins(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    // po jedna jedinica sa obe strane: krajevi više nisu poseban slučaj
    let mut row = vec![1; n + 2];
    row[1..=n].copy_from_slice(&nums);

    let mut best = vec![vec![0; n + 2]; n + 2];
    // unazad po levoj granici: delovi desno od nje su tada već gotovi
    for left in (0..n).rev() {
        for right in left + 2..n + 2 {
            let mut most = 0;
            for last in left + 1..right {
                // kad on puca, između granica nema više nikog drugog
                let coins = row[left] * row[last] * row[right];
                let parts = best[left][last] + best[last][right];
                most = most.max(coins + parts);
            }
            best[left][right] = most;
        }
    }
    best[0][n + 1]
}
