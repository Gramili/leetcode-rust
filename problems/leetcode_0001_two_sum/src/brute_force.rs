//! Gruba sila: probaj svaki par (i, j), i < j.
//! Vreme O(n²), dodatna memorija O(1).

pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Spoljna petlja bira prvi član para.
    for i in 0..nums.len() {
        // Drugi član tražimo samo desno od prvog. Tako se par (1, 3) ne
        // proverava ponovo kao (3, 1), a element se ne sabira sam sa sobom.
        for j in i + 1..nums.len() {
            // Zbir staje u i32: najviše 10^9 + 10^9 = 2 000 000 000,
            // a i32 ide do 2 147 483 647.
            if nums[i] + nums[j] == target {
                // Indeksi su usize, a LeetCode traži i32, pa ih pretvaramo.
                return vec![i as i32, j as i32];
            }
        }
    }

    // Zadatak garantuje rešenje, ali Rust traži povratnu vrednost
    // i za slučaj da petlje prođu do kraja.
    vec![]
}
