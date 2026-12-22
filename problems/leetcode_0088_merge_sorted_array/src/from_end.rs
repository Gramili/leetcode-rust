//! Spajaj od kraja: veći od dva poslednja ide na poslednje prazno mesto.
//! Vreme O(m + n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, n: i32) {
    // Koliko brojeva iz nums1 još nije raspoređeno.
    let mut i = m as usize;

    // Brojevi iz nums2 redom, od najvećeg. Ispred broja na mestu j je još
    // j njegovih, pa je neraspoređenih i + j + 1, a prazno mesto je i + j.
    for j in (0..n as usize).rev() {
        let x = nums2[j];

        // Svi iz nums1 koji su veći od x dolaze iza njega. Prepisuju se
        // udesno, na mesto koje je prazno ili je već pročitano.
        while i > 0 && nums1[i - 1] > x {
            nums1[i + j] = nums1[i - 1];
            i -= 1;
        }

        // Sada je x najveći od svega što je ostalo.
        nums1[i + j] = x;
    }

    // Kad se nums2 potroši, ostatak iz nums1 je već na svom mestu.
}
