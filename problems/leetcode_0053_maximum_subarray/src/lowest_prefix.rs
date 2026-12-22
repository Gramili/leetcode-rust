//! Zbir dela je razlika dva zbira od početka; oduzmi najmanji raniji.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn max_sub_array(nums: Vec<i32>) -> i32 {
    // sum je zbir od početka dovde, a lowest najmanji takav zbir pre
    // sadašnjeg broja. Nula je zbir pre prvog broja.
    let (mut sum, mut lowest) = (0, 0);
    let mut best = i32::MIN;

    for x in nums {
        sum += x;
        // Najbolji deo koji se završava ovde: sve dovde, bez početka
        // koji najviše smeta.
        best = best.max(sum - lowest);
        // Tek sada, jer deo mora da ima bar jedan broj.
        lowest = lowest.min(sum);
    }
    best
}
