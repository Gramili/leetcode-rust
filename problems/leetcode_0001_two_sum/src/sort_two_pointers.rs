//! Sortiranje indeksa po vrednosti, pa dva pokazivača sa krajeva ka sredini.
//! Vreme O(n log n), dodatna memorija O(n) za niz indeksa.

use std::cmp::Ordering;

pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Vraćamo originalne indekse, pa ne smemo da ispremeštamo same brojeve.
    // Zato pravimo spisak indeksa 0, 1, 2, ... i sortiramo njega.
    let mut order: Vec<usize> = (0..nums.len()).collect();

    // Indeks i se poredi po broju na koji pokazuje. "Unstable" znači da
    // jednaki brojevi mogu da zamene mesta, što ovde ništa ne menja.
    order.sort_unstable_by_key(|&i| nums[i]);

    // l pokazuje na najmanji, r na najveći preostali broj.
    // saturating_sub daje 0 za prazan niz, umesto greške pri 0 - 1.
    let (mut l, mut r) = (0, nums.len().saturating_sub(1));

    // Kad se pokazivači sretnu, ostao je jedan broj, a treba nam par.
    while l < r {
        let sum = nums[order[l]] + nums[order[r]];
        match sum.cmp(&target) {
            // Premalo: levi broj ne valja ni sa najvećim, odbacujemo ga.
            Ordering::Less => l += 1,
            // Previše: desni broj ne valja ni sa najmanjim, odbacujemo ga.
            Ordering::Greater => r -= 1,
            // Pogodak: order[l] i order[r] su originalni indeksi.
            Ordering::Equal => return vec![order[l] as i32, order[r] as i32],
        }
    }

    // Nema para; po uslovima zadatka se ovde ne stiže.
    vec![]
}
