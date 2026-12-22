//! Prepiši drugi niz na prazna mesta, pa sortiraj sve.
//! Vreme O((m + n) log(m + n)), dodatna memorija O(1).

pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, n: i32) {
    let (m, n) = (m as usize, n as usize);

    // Iza prvih m brojeva stoji tačno n nula, koliko treba za drugi niz.
    nums1[m..].copy_from_slice(&nums2[..n]);

    // Sortiranje ne zna da su oba dela već uređena. Brojevi koji su
    // jednaki se ne razlikuju, pa je dovoljan i nestabilan redosled.
    nums1.sort_unstable();
}
