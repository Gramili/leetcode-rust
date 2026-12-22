//! Svaki plan: za svaku kuću se isprobaju obe odluke, rekurzijom.

/// Prva kuća se ili preskoči, ili uzme zajedno sa preskokom sledeće.
pub fn rob(nums: Vec<i32>) -> i32 {
    /// Najveći zbir koji može da se uzme iz ovih kuća.
    fn best(houses: &[i32]) -> i32 {
        match houses {
            [] => 0,
            // poslednja kuća nema suseda koji bi smetao
            [value] => *value,
            [value, next @ ..] => {
                let skip = best(next);
                // uz prvu kuću otpada druga, pa se nastavlja od treće
                let take = value + best(&next[1..]);
                skip.max(take)
            }
        }
    }
    best(&nums)
}
