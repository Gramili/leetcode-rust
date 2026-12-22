//! Redom: prvi pad je vrh, jer do njega niz samo raste. O(n) vreme.

pub fn find_peak_element(nums: Vec<i32>) -> i32 {
    // Prvi par susednih gde levi je veći. Sve do njega niz raste,
    // pa je levi veći i od svog levog suseda (ili je prvi u nizu).
    let peak = nums.windows(2).position(|w| w[0] > w[1]);
    // Bez pada niz raste do kraja, a desno od kraja je −∞.
    peak.unwrap_or(nums.len() - 1) as i32
}
