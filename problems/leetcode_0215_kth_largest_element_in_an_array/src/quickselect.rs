//! Podeli oko jednog broja, pa nastavi samo u delu u kom je traženo mesto.

use std::cmp::Ordering;

/// Vreme u proseku O(n), u najgorem slučaju O(n²). Dodatna memorija O(1).
pub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {
    // Mesto k-tog najvećeg kad bi niz bio uređen rastuće.
    let target = nums.len() - k as usize;
    // Traženo mesto je uvek u [from, to).
    let (mut from, mut to) = (0, nums.len());
    let mut seed = 5_u32;
    loop {
        // Nasumičan pivot: nijedan običan redosled ulaza nije loš.
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let pick = from + ((seed as u64 * (to - from) as u64) >> 32) as usize;
        let pivot = nums[pick];

        // [from, less) manji, [less, i) jednaki, [more, to) veći;
        // [i, more) još nije pregledano.
        let (mut less, mut i, mut more) = (from, from, to);
        while i < more {
            match nums[i].cmp(&pivot) {
                Ordering::Less => {
                    nums.swap(less, i);
                    less += 1;
                    i += 1;
                }
                Ordering::Equal => i += 1,
                Ordering::Greater => {
                    // Broj koji dođe sa kraja nije pregledan: i ostaje.
                    more -= 1;
                    nums.swap(i, more);
                }
            }
        }

        if target < less {
            to = less;
        } else if target >= more {
            from = more;
        } else {
            // Mesto je među jednakima, a oni su već tu gde treba.
            return pivot;
        }
    }
}
