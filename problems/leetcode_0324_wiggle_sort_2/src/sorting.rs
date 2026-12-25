//! Uredi kopiju, pa manju polovinu prepiši unazad na parna mesta, a veću
//! unazad na neparna.

/// O(n log n), uz kopiju niza.
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    let mut sorted = nums.clone();
    sorted.sort_unstable();
    // dolina ima za jednu više kad je dužina neparna
    let (small, large) = sorted.split_at(nums.len().div_ceil(2));

    // Unazad: brojevi oko sredine, koji mogu da budu jednaki, odu
    // u dolinu na početku i na vrh na kraju, daleko jedan od drugog.
    let valleys = nums.iter_mut().step_by(2);
    for (slot, &x) in valleys.zip(small.iter().rev()) {
        *slot = x;
    }
    let peaks = nums.iter_mut().skip(1).step_by(2);
    for (slot, &x) in peaks.zip(large.iter().rev()) {
        *slot = x;
    }
}
