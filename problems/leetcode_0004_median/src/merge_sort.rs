//! Spoji oba niza, sortiraj i uzmi sredinu.
//! Vreme O((m + n) log(m + n)), dodatna memorija O(m + n).

pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {
    // Prvi niz je naš, pa drugi dodajemo na njegov kraj.
    let mut all = nums1;
    all.extend(nums2);

    // Dva uređena dela jedan iza drugog nisu uređena celina. Ovde je
    // sort bolji od sort_unstable: prepoznaje već uređene delove.
    all.sort();

    // Zadatak garantuje bar jedan element, pa sredina postoji.
    let half = all.len() / 2;
    if all.len() % 2 == 1 {
        // Neparan broj elemenata: srednji je tačno jedan.
        f64::from(all[half])
    } else {
        // Paran: prosek dva srednja. Pretvaranje u f64 ide pre
        // sabiranja, pa zbir ne može da prekorači i32.
        (f64::from(all[half - 1]) + f64::from(all[half])) / 2.0
    }
}
