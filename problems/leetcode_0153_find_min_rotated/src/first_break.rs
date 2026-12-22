//! Granica između brojeva koji nisu manji od prvog i onih koji jesu.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn find_min(nums: Vec<i32>) -> i32 {
    let first = nums[0];

    // Ispred prekida nijedan broj nije manji od prvog, a iza su svi manji.
    // Granicu između ta dva dela nalazi polovljenje iz biblioteke.
    let pivot = nums.partition_point(|&x| x >= first);

    // Na granici je najmanji broj. Ako je granica iza kraja, niz nije
    // zarotiran, pa je najmanji baš prvi.
    nums.get(pivot).copied().unwrap_or(first)
}
