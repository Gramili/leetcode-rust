//! Odgovor bit po bit: gde niz ima više jedinica nego brojevi od 1 do n.

pub fn find_duplicate(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i32 - 1;
    let mut answer = 0;
    // viši bitovi su nula i u najvećem broju, n
    for bit in 0..=n.ilog2() {
        // koliko brojeva iz niza ima jedinicu na ovom mestu
        let have: i32 = nums.iter().map(|x| x >> bit & 1).sum();
        // koliko bi ih bilo da je tu svaki od 1 do n, tačno jednom
        let normal: i32 = (1..=n).map(|x| x >> bit & 1).sum();
        // višak jedinica može da donese samo ponovljen broj
        if have > normal {
            answer |= 1 << bit;
        }
    }
    answer
}
