//! Minus na mestu v - 1 znači „v je viđen“; ko ga zatekne, ponavlja se.
//! Vreme O(n), dodatna memorija O(1).

pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {
    let mut twice = Vec::new();

    for i in 0..nums.len() {
        // Ovaj broj je možda već dobio minus kao tuđu oznaku. Njegova
        // vrednost je i dalje tu, samo se čita bez znaka.
        let value = nums[i].abs();
        let mark = &mut nums[value as usize - 1];

        if *mark < 0 {
            // Oznaku je ostavio prvi primerak, dakle ovo je drugi.
            twice.push(value);
        } else {
            *mark = -*mark;
        }
    }
    twice
}
