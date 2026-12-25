//! Gruba sila po sredini: za svaki broj potraži manji levo i veći desno.

/// Trojka postoji tačno kad postoji broj koji može da joj bude sredina.
pub fn increasing_triplet(nums: Vec<i32>) -> bool {
    nums.iter().enumerate().any(|(j, &middle)| {
        // desno se gleda samo ako levo ima manjeg
        nums[..j].iter().any(|&x| x < middle) && nums[j + 1..].iter().any(|&x| x > middle)
    })
}
