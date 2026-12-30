//! Pravilo igre prepisano u kod, bez pamćenja. Vreme O(2ⁿ), dubina O(n).

/// Da li prvi igrač može da skupi bar koliko i drugi.
pub fn predict_the_winner(nums: Vec<i32>) -> bool {
    /// Najbolja razlika poena (moji minus protivnikovi) za onoga ko je
    /// sada na potezu, kad je od reda ostalo samo `row`.
    fn lead(row: &[i32]) -> i32 {
        match row {
            [] => 0,
            // jedan broj: nema šta da se bira
            [only] => *only,
            // uzmi levi ili desni; ostatak igra protivnik, pa se njegova
            // razlika oduzima
            [first, .., last] => {
                let take_left = first - lead(&row[1..]);
                let take_right = last - lead(&row[..row.len() - 1]);
                take_left.max(take_right)
            }
        }
    }

    // nula je izjednačeno, a to se računa kao pobeda prvog
    lead(&nums) >= 0
}
