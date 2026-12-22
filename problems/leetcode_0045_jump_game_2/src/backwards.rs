//! Od kraja: nađi najranije mesto sa kog se stiže do cilja, pa ponovi.
//! Vreme O(n²), dodatna memorija O(1).

pub fn jump(nums: Vec<i32>) -> i32 {
    let mut goal = nums.len() - 1;
    let mut jumps = 0;

    while goal > 0 {
        // Najranije mesto je najbolje: sa njega ostaje najkraći put.
        goal = nums
            .iter()
            .enumerate()
            .position(|(i, &jump)| i + jump as usize >= goal)
            .expect("zadatak garantuje da se stiže do kraja");
        jumps += 1;
    }
    jumps
}
