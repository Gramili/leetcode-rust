//! Nađi srednji broj podelom oko pivota, bez uređivanja, pa saberi pomake.

use std::cmp::Ordering;

/// U proseku O(n), u najgorem slučaju O(n²). Dodatna memorija O(1).
pub fn min_moves2(mut nums: Vec<i32>) -> i32 {
    // Mesto srednjeg broja kad bi niz bio uređen.
    let half = nums.len() / 2;
    // Traženo mesto je uvek u [from, to).
    let (mut from, mut to) = (0, nums.len());
    let mut seed = 5_u32;
    let median = loop {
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

        if half < less {
            to = less;
        } else if half >= more {
            from = more;
        } else {
            // Sredina je među jednakima, dakle ona je pivot.
            break pivot;
        }
    };
    nums.iter().map(|x| (x - median).abs()).sum()
}
