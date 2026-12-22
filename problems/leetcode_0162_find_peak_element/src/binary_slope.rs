//! Polovljenje po nagibu: idi uz brdo, tamo sigurno ima vrh. O(log n).

pub fn find_peak_element(nums: Vec<i32>) -> i32 {
    // Vrh je uvek u [lo, hi]: na početku je to ceo niz.
    let (mut lo, mut hi) = (0, nums.len() - 1);
    while lo < hi {
        // mid < hi, pa mid + 1 postoji u nizu.
        let mid = lo + (hi - lo) / 2;
        if nums[mid] < nums[mid + 1] {
            // Uzbrdo udesno: desno od mid sigurno ima vrh,
            // a mid nije vrh jer mu je desni sused veći.
            lo = mid + 1;
        } else {
            // Nizbrdo: mid ili nešto levo od njega je vrh.
            hi = mid;
        }
    }
    // lo == hi: ostalo je jedno mesto, i ono je vrh.
    lo as i32
}
