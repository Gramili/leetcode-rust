//! Oznaka za svaku vrednost iz prvog niza, a presek se slaže na početak
//! drugog. Uzet broj odmah gubi oznaku.

/// Vreme O(m + n), dodatna memorija O(1): uvek 1001 oznaka.
pub fn intersection(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {
    // Iz zadatka: vrednosti su od 0 do 1000.
    let mut waiting = [false; 1001];
    for x in nums1 {
        waiting[x as usize] = true;
    }
    // Prvih `len` mesta drugog niza je do sada nađen presek.
    let mut len = 0;
    for i in 0..nums2.len() {
        let x = nums2[i];
        // Broj se upiše u svakom slučaju, a važi samo ako len poraste.
        // len nikad ne pretekne i, pa se ništa nepročitano ne gubi.
        nums2[len] = x;
        let mark = &mut waiting[x as usize];
        // true je 1, false je 0: nema grananja koje bi se pogađalo.
        len += usize::from(*mark);
        // Drugi primerak istog broja više neće naći oznaku.
        *mark = false;
    }
    nums2.truncate(len);
    nums2
}
