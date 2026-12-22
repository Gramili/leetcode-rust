//! Upisuj u skup. Prvi koji je već unutra je odgovor.
use std::collections::HashSet;

pub fn contains_duplicate(nums: Vec<i32>) -> bool {
    let mut seen = HashSet::new();
    // insert vraća false kad je vrednost već bila u skupu, pa su provera
    // i upis jedan poziv. any staje na prvom takvom.
    nums.into_iter().any(|x| !seen.insert(x))
}
