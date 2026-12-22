//! Uredi niz, pa prođi kroz susedne parove i zapamti najveću razliku.
//! Vreme O(n log n), dodatna memorija O(log n) za sortiranje.

pub fn maximum_gap(mut nums: Vec<i32>) -> i32 {
    // Poređenje, bez čuvanja redosleda jednakih: brže i bez nove memorije.
    nums.sort_unstable();
    // Svaki par susednih je jedan razmak; za manje od dva broja ih nema.
    nums.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)
}
