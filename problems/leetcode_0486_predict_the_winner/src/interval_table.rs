//! Ista razlika za svaki deo reda, jednom, u tabeli.
//! Vreme O(n²), memorija O(n²).

/// Da li prvi igrač može da skupi bar koliko i drugi.
pub fn predict_the_winner(nums: Vec<i32>) -> bool {
    let n = nums.len();
    // lead[l][r]: najbolja razlika za onoga ko je na potezu nad delom l..=r
    let mut lead = vec![vec![0; n]; n];
    // Početak ide unazad: deo l..=r čita delove koji počinju sa l + 1.
    for l in (0..n).rev() {
        lead[l][l] = nums[l]; // jedan broj ide onome ko je na potezu
        for r in l + 1..n {
            let take_left = nums[l] - lead[l + 1][r];
            let take_right = nums[r] - lead[l][r - 1];
            lead[l][r] = take_left.max(take_right);
        }
    }
    // nula je izjednačeno, a to se računa kao pobeda prvog
    lead[0][n - 1] >= 0
}
