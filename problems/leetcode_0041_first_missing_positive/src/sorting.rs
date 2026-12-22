//! Sortiraj, pa traži prvi broj koji je preskočen.
//! Vreme O(n log n), dodatna memorija O(1).

pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();

    let mut wanted = 1;
    for x in nums {
        // Manji od traženog su negativni, nula i ponovljeni: preskaču se.
        if x == wanted {
            wanted += 1;
        } else if x > wanted {
            // Svi dalje su još veći, pa wanted sigurno nedostaje.
            break;
        }
    }
    wanted
}
