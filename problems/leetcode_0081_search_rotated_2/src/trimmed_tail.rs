//! Skini sa kraja brojeve jednake prvom, pa jedno polovljenje po ključu.
//! Vreme O(n) u najgorem slučaju, obično O(log n). Memorija O(1).
//! Ovo je izabrano rešenje.

pub fn search(nums: Vec<i32>, target: i32) -> bool {
    let first = nums[0];

    // Broj jednak prvom sme da stoji i iza prekida, ali tamo samo na
    // samom kraju niza. Taj kraj treba skinuti. Dok je dugačak, skida se
    // po 16 brojeva: XOR je nula samo za jednake, a OR skupi razlike.
    let mut end = nums.len();
    for tail in nums.rchunks_exact(16) {
        if tail.iter().fold(0, |diff, &x| diff | (x ^ first)) != 0 {
            break;
        }
        end -= 16;
    }

    // Ostatak se skida broj po broj, do poslednjeg koji je različit.
    // Ako su svi isti, ostaje samo prvi broj.
    let end = nums[..end]
        .iter()
        .rposition(|&x| x != first)
        .map_or(1, |i| i + 1);

    // Iza prekida su sada samo brojevi manji od prvog. Ključ je par: da
    // li je broj iza prekida, pa vrednost. Po njemu ostatak niza raste.
    let key = |x: i32| (x < first, x);

    nums[..end]
        .binary_search_by_key(&key(target), |&x| key(x))
        .is_ok()
}
