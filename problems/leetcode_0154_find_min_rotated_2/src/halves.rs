//! Podeli pa vladaj: uređen deo odmah daje svoj najmanji, ostali se dele.
//! Vreme O(n) u najgorem slučaju, obično O(log n). Memorija O(log n).

pub fn find_min(nums: Vec<i32>) -> i32 {
    fn smallest(part: &[i32]) -> i32 {
        let (first, last) = (part[0], part[part.len() - 1]);
        // Kad je poslednji veći od prvog, prekida nema i prvi je najmanji.
        // Kod jednakih to ne važi: [1, 0, 1] ima prekid unutra.
        if first < last || part.len() == 1 {
            return first;
        }
        // Ne zna se gde je prekid, pa se gledaju obe polovine.
        let (left, right) = part.split_at(part.len() / 2);
        smallest(left).min(smallest(right))
    }
    smallest(&nums)
}
