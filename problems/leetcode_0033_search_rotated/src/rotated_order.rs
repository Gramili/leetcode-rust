//! Jedno polovljenje po redosledu u kom je zarotiran niz sortiran.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn search(nums: Vec<i32>, target: i32) -> i32 {
    let first = nums[0];

    // Ključ broja: prvo da li je iza prekida, pa tek onda sama vrednost.
    // Pošto je false < true, po ovom ključu je ceo niz rastući.
    let key = |x: i32| (x < first, x);

    match nums.binary_search_by_key(&key(target), |&x| key(x)) {
        Ok(i) => i as i32,
        Err(_) => -1,
    }
}
