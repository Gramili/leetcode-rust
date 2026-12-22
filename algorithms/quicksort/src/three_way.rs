//! Quicksort sa nasumičnim pivotom i podelom na manje, jednake i veće.
//! U proseku O(n log n) za svaki raspored; ponavljanja ga ubrzavaju.

use std::cmp::Ordering;

pub fn sort<T: Ord + Copy>(v: &mut [T]) {
    let mut seed = 5;
    sort_part(v, &mut seed);
}

fn sort_part<T: Ord + Copy>(mut v: &mut [T], seed: &mut u32) {
    while v.len() > 1 {
        // Nasumično mesto: nijedan raspored ulaza nije unapred loš.
        *seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let pick = (u64::from(*seed) * v.len() as u64) >> 32;
        let pivot = v[pick as usize];

        // [0, less) manji, [less, i) jednaki, [more, kraj) veći;
        // [i, more) još nije pregledano.
        let (mut less, mut i, mut more) = (0, 0, v.len());
        while i < more {
            match v[i].cmp(&pivot) {
                Ordering::Less => {
                    v.swap(less, i);
                    less += 1;
                    i += 1;
                }
                Ordering::Equal => i += 1,
                Ordering::Greater => {
                    // Broj koji dođe sa kraja nije pregledan: i ostaje.
                    more -= 1;
                    v.swap(i, more);
                }
            }
        }

        // Cela sredina je na konačnim mestima i više se ne dira.
        let (left, rest) = v.split_at_mut(less);
        let right = &mut rest[more - less..];
        // Kraći deo u rekurziju, duži u sledeći krug: dubina do log n.
        if left.len() < right.len() {
            sort_part(left, seed);
            v = right;
        } else {
            sort_part(right, seed);
            v = left;
        }
    }
}
