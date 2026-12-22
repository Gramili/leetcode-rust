//! Binarna pretraga: svaki korak prepolovi deo niza u kom vrednost može biti.
//! Vreme O(log n), memorija O(1). Niz mora biti sortiran.

pub fn search(nums: &[i32], target: i32) -> i32 {
    // Vrednost, ako postoji, uvek je na nekom indeksu i za koji važi
    // lo <= i < hi. Na početku je to ceo niz.
    let (mut lo, mut hi) = (0, nums.len());
    while lo < hi {
        // Isto što i prosek granica, ali međuzbir ne može da prekorači tip.
        let mid = lo + (hi - lo) / 2;
        if nums[mid] == target {
            return mid as i32;
        }
        if nums[mid] < target {
            // Sredina je premala, a levo od nje je sve još manje.
            lo = mid + 1;
        } else {
            // Sredina je prevelika. Desna granica se ne uključuje, pa
            // time otpada i sama sredina.
            hi = mid;
        }
    }
    // Nijedan indeks više ne dolazi u obzir.
    -1
}
