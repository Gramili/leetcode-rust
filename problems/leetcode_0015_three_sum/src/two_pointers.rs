//! Sortiranje, pa za svaki prvi broj dva pokazivača kroz ostatak niza.
//! Vreme O(n²), dodatna memorija O(1) ako se rezultat ne računa.

use std::cmp::Ordering;

pub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {
    let mut nums = nums;
    nums.sort_unstable();

    let mut result = Vec::new();

    for i in 0..nums.len() {
        // Najmanji od tri je pozitivan, pa zbir ne može da bude nula.
        // Svi sledeći su još veći, i tu je kraj celog posla.
        if nums[i] > 0 {
            break;
        }
        // Isti prvi broj bi dao iste trojke kao u prethodnom krugu.
        if i > 0 && nums[i] == nums[i - 1] {
            continue;
        }

        // Ostatak je Two Sum nad sortiranim nizom: traži se -nums[i].
        let (mut l, mut r) = (i + 1, nums.len() - 1);
        while l < r {
            let sum = nums[i] + nums[l] + nums[r];
            match sum.cmp(&0) {
                // Premalo: levi ne valja ni sa najvećim preostalim.
                Ordering::Less => l += 1,
                // Previše: desni ne valja ni sa najmanjim preostalim.
                Ordering::Greater => r -= 1,
                Ordering::Equal => {
                    result.push(vec![nums[i], nums[l], nums[r]]);
                    l += 1;
                    // Preskoči ponovljene leve brojeve. Desni time
                    // prestaje da odgovara, pa se on pomera sam.
                    while l < r && nums[l] == nums[l - 1] {
                        l += 1;
                    }
                }
            }
        }
    }

    result
}
