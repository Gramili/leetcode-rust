//! Paran broj polja se rešava bez računa, a za neparan je dovoljan jedan
//! red tabele. Vreme O(n²), memorija O(n).

/// Da li prvi igrač može da skupi bar koliko i drugi.
pub fn predict_the_winner(nums: Vec<i32>) -> bool {
    let n = nums.len();
    // Paran broj polja: prvi može da uzme sva parna ili sva neparna mesta,
    // pa izabere skuplja. Zato nikad ne gubi.
    if n & 1 == 0 {
        return true;
    }
    // lead[r]: najbolja razlika nad delom l..=r, za trenutni početak l.
    // Na početku je svuda deo od jednog broja, dakle sam taj broj.
    let mut lead = nums.clone();
    for l in (0..n - 1).rev() {
        for r in l + 1..n {
            // lead[r] je još iz prethodnog kruga, dakle za deo l+1..=r,
            // a lead[r - 1] je već prepisan i važi za deo l..=r-1
            let take_left = nums[l] - lead[r];
            let take_right = nums[r] - lead[r - 1];
            lead[r] = take_left.max(take_right);
        }
    }
    // nula je izjednačeno, a to se računa kao pobeda prvog
    lead[n - 1] >= 0
}
