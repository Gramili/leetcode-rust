//! Dve granice: najmanji broj i najmanji kraj rastućeg para.

/// Broj veći od kraja nekog rastućeg para završava trojku.
pub fn increasing_triplet(nums: Vec<i32>) -> bool {
    let mut first = i32::MAX;
    let mut second = i32::MAX;
    for x in nums {
        if x > second {
            return true;
        }
        if x > first {
            // levo stoji manji, pa je x kraj para, i to manji nego dosad
            second = x;
        } else {
            // second ostaje: broj manji od njega i dalje stoji levo
            first = x;
        }
    }
    false
}
