//! Isti brojač bez grananja: nula se obriše maskom, bez ijednog pitanja.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    let (mut run, mut best) = (0, 0);
    for x in nums {
        // -1 su sve jedinice u zapisu, pa & ostavlja run + 1 kakav jeste.
        // -0 su sve nule, pa & daje 0.
        run = (run + 1) & -x;
        best = best.max(run);
    }
    best
}
