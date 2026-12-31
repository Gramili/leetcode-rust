/// Šta NaN radi u poređenju, u zbiru i u traženju najvećeg.
pub fn run(n: u32) -> String {
    let nan = f32::NAN;
    let copy = nan;
    let equal = nan == copy;
    // Isti bitovi, a ipak nisu jednaki.
    let same = nan.to_bits() == copy.to_bits();
    let sum = n as f32 + nan;
    // Jedini siguran način da se prepozna.
    let lost = sum.is_nan();
    let top = nan.max(n as f32);
    format!("{equal} {same} {lost} {top}")
}
