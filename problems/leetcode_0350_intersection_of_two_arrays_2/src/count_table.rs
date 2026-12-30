//! Po jedan brojač za svaku vrednost, a presek se slaže na početak drugog
//! niza. Uzet primerak smanjuje brojač.

/// Vreme O(m + n), dodatna memorija O(1): uvek 1001 brojač.
pub fn intersect(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {
    // Iz zadatka: vrednosti su od 0 do 1000, a dužina najviše 1000.
    let mut left = [0_u16; 1001];
    for x in nums1 {
        left[x as usize] += 1;
    }
    // Prvih `len` mesta drugog niza je do sada nađen presek.
    let mut len = 0;
    for i in 0..nums2.len() {
        let x = nums2[i];
        // Broj se upiše u svakom slučaju, a važi samo ako len poraste.
        // len nikad ne pretekne i, pa se ništa nepročitano ne gubi.
        nums2[len] = x;
        let times = &mut left[x as usize];
        // Nula znači: nije ga ni bilo, ili su svi primerci upareni.
        let paired = *times > 0;
        len += usize::from(paired);
        *times -= u16::from(paired);
    }
    nums2.truncate(len);
    nums2
}
