//! Iz svakog mesta ispočetka, uz brojanje koraka.
//! Vreme O(n²), dodatna memorija O(1).

pub fn circular_array_loop(nums: Vec<i32>) -> bool {
    let n = nums.len();
    // Mesto na koje se stiže sa `at`. Ostatak mora da bude od 0 do n - 1 i
    // kad je zbir negativan, a korak sme da bude duži od niza.
    let next = |at: usize| (at as i32 + nums[at]).rem_euclid(n as i32) as usize;

    // Uspe li n koraka u istom smeru, neko mesto se ponovilo: krug postoji.
    let survives = |start: usize| {
        let mut at = start;
        for _ in 0..n {
            let to = next(at);
            // Mesto koje vodi na sebe nije krug, a drugi znak je okret.
            if to == at || (nums[to] > 0) != (nums[start] > 0) {
                return false;
            }
            at = to;
        }
        true
    };
    (0..n).any(survives)
}
