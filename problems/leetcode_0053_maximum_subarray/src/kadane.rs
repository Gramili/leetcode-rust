//! Kadaneov algoritam: najbolji zbir koji se završava na svakom mestu.
//! Vreme O(n), dodatna memorija O(1).

pub fn max_sub_array(nums: Vec<i32>) -> i32 {
    // Kroz niz se nose dva broja: najbolji zbir do sada, i najbolji zbir
    // koji se završava na prethodnom mestu.
    let start = (i32::MIN, 0);

    let (best, _) = nums.iter().fold(start, |(best, ending), &x| {
        // Nastavi prethodni deo samo ako pomaže; inače kreni od x.
        let ending = ending.max(0) + x;
        (best.max(ending), ending)
    });
    best
}
