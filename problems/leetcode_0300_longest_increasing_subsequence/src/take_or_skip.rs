//! Uzmi ili preskoči: svaki broj ima dve mogućnosti, i probaju se obe.

/// Prolazi kroz sve rastuće podnizove, bez pamćenja.
pub fn length_of_lis(nums: Vec<i32>) -> i32 {
    fn longest(rest: &[i32], last: Option<i32>) -> i32 {
        let Some((&x, rest)) = rest.split_first() else {
            return 0;
        };
        let skip = longest(rest, last);
        // None znači da još ništa nije uzeto, pa sme svaki broj
        if last.is_some_and(|last| last >= x) {
            return skip;
        }
        skip.max(1 + longest(rest, Some(x)))
    }
    longest(&nums, None)
}
