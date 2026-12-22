//! Nađi mesto prekida, pa obično polovljenje u jednom od dva dela.
//! Vreme O(log n), dodatna memorija O(1).

pub fn search(nums: Vec<i32>, target: i32) -> i32 {
    let first = nums[0];

    // Pre prekida nijedan broj nije manji od prvog, a posle njega su
    // svi manji. Niz je po tom uslovu podeljen, pa granica može da se
    // nađe polovljenjem. Ako rotacije nema, granica je kraj niza.
    let pivot = nums.partition_point(|&x| x >= first);

    // Oba dela su sortirana. Broj može da bude samo u jednom od njih.
    let (start, part) = if target >= first {
        (0, &nums[..pivot])
    } else {
        (pivot, &nums[pivot..])
    };

    match part.binary_search(&target) {
        // Mesto se broji od početka dela, pa se početak dodaje.
        Ok(i) => (start + i) as i32,
        Err(_) => -1,
    }
}
