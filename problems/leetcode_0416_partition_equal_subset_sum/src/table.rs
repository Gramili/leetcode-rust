//! Jedan red tabele: koji su zbirovi dostižni, broj po broj, unazad.

/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.
pub fn can_partition(nums: Vec<i32>) -> bool {
    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    // can[s]: neki od dosadašnjih brojeva zajedno daju s
    let mut can = vec![false; half + 1];
    can[0] = true;
    for num in nums {
        let num = num as usize;
        // Od većeg zbira ka manjem: polje s - num je levo, pa još nije
        // menjano, i govori šta se moglo bez ovog broja.
        for s in (num..=half).rev() {
            can[s] |= can[s - num];
        }
        // jednom dostignut zbir ostaje dostižan, pa dalje ne treba
        if can[half] {
            return true;
        }
    }
    false
}
