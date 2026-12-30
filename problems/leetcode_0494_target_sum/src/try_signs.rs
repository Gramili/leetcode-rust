//! Proba svih znakova: ispred svakog broja prvo plus, pa minus.

/// Vreme O(2ⁿ): svaki broj udvostruči posao.
pub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {
    /// Na koliko načina brojevi iz `rest` mogu da daju tačno `need`.
    fn count(rest: &[i32], need: i32) -> i32 {
        let Some((&num, rest)) = rest.split_first() else {
            // brojeva više nema: uspelo je samo ako ništa ne fali
            return i32::from(need == 0);
        };
        // sa plusom fali za num manje, a sa minusom za num više
        count(rest, need - num) + count(rest, need + num)
    }
    count(&nums, target)
}
