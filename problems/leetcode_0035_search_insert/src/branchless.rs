//! Polovljenje bez grananja: uvek isti broj koraka, bez pogađanja ishoda.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {
    // Sve pre start je manje od traženog. Odgovor je između start i
    // start + size, uključujući oba kraja.
    let mut start = 0;
    let mut size = nums.len();

    while size > 1 {
        let half = size / 2;
        // Poslednji broj prve polovine je manji? Onda cela ta polovina
        // otpada. Umesto grananja se množi: true je 1, a false je 0.
        start += usize::from(nums[start + half - 1] < target) * half;
        // Dužina se smanjuje isto, ma kako poređenje ispalo.
        size -= half;
    }

    // Ostao je jedan broj. Ako je i on manji, mesto je iza njega.
    (start + usize::from(nums[start] < target)) as i32
}
