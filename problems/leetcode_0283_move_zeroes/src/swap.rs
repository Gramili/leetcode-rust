//! Jedan prolaz: broj i prva nula zamene mesta.

pub fn move_zeroes(nums: &mut Vec<i32>) {
    // Pre write su sačuvani brojevi, a od write do read samo nule.
    let mut write = 0;
    for read in 0..nums.len() {
        let keep = nums[read] != 0;
        // Zamena bez pitanja. Kad je na mestu read nula, menjaju se dve
        // nule, ili mesto samo sa sobom, pa se ne menja ništa.
        nums.swap(write, read);
        // granica se pomera samo kad je stigao broj
        write += usize::from(keep);
    }
}
