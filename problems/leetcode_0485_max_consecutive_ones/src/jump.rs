//! Preskakanje: traži se samo niz duži od najboljeg, i čita se otpozadi.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    let (mut start, mut best) = (0, 0);
    // Prozor ima best + 1 mesto. Samo ako je ceo od jedinica, rekord pada.
    while start + best < nums.len() {
        let window = &nums[start..=start + best];
        if let Some(zero) = window.iter().rposition(|&x| x == 0) {
            // Svaki dug niz koji počinje pre ove nule bi je sadržao.
            start += zero + 1;
        } else {
            best += 1;
            // Isti početak: niz se produžava dokle ide.
            while nums.get(start + best) == Some(&1) {
                best += 1;
            }
            // Na mestu start + best je nula ili kraj.
            start += best + 1;
        }
    }
    best as i32
}
