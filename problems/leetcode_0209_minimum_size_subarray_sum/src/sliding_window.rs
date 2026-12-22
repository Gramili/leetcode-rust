//! Klizni prozor: desni kraj dodaje, a levi skida. Nijedan se ne vraća, a
//! kad se jednom nađe dužina, prozor više nikad ne naraste do nje.

pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {
    // Ni svi zajedno nisu dovoljni.
    if nums.iter().sum::<i32>() < target {
        return 0;
    }
    // Ceo niz je dovoljan, pa se dalje traži samo nešto kraće od njega.
    let mut best = nums.len();
    let (mut left, mut sum) = (0, 0);
    for (right, &x) in nums.iter().enumerate() {
        sum += x;
        // Prozor iste dužine kao najbolji ničemu ne služi: skrati ga.
        if right + 1 - left == best {
            sum -= nums[left];
            left += 1;
        }
        // Kraći je od najboljeg, pa je svaki pogodak nov rekord. Skidaj
        // sleva dok je dovoljno.
        while sum >= target {
            best = right + 1 - left;
            sum -= nums[left];
            left += 1;
        }
    }
    best as i32
}
