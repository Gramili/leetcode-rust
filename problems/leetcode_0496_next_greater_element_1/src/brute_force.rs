//! Pravo iz teksta: nađi broj u nums2, pa idi udesno do prvog većeg.

/// Za svako pitanje se nums2 čita od početka.
pub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    nums1
        .iter()
        .map(|x| {
            nums2
                .iter()
                // sve levo od traženog broja ne učestvuje
                .skip_while(|y| *y != x)
                // on sam nije veći od sebe, pa ne smeta
                .find(|y| *y > x)
                .copied()
                .unwrap_or(-1)
        })
        .collect()
}
