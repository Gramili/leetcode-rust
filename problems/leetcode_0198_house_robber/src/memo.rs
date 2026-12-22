//! Pamćenje: ista rekurzija, ali se svako pitanje računa samo jednom.

/// Pitanje je određeno samo mestom od kog se nastavlja, pa ih je n.
pub fn rob(nums: Vec<i32>) -> i32 {
    /// Najveći zbir od kuće `i` do kraja ulice.
    fn best(nums: &[i32], i: usize, known: &mut [Option<i32>]) -> i32 {
        if i >= nums.len() {
            return 0; // iza poslednje kuće nema šta da se uzme
        }
        // None znači „nije računato“; nula je moguć odgovor
        if let Some(sum) = known[i] {
            return sum;
        }
        let skip = best(nums, i + 1, known);
        let take = nums[i] + best(nums, i + 2, known);
        let sum = skip.max(take);
        known[i] = Some(sum);
        sum
    }
    let mut known = vec![None; nums.len()];
    best(&nums, 0, &mut known)
}
