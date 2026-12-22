//! Bitmaske: broj od 0 do 2ⁿ - 1 svojim bitovima kaže šta je uzeto.
//! Vreme O(n · 2ⁿ), dodatna memorija O(1).

pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Svaka maska od n bitova je tačno jedan podskup, i obrnuto.
    (0_u32..1 << nums.len())
        .map(|mask| {
            // Jedinica ima koliko i članova, pa se mesto zna unapred.
            let mut subset = Vec::with_capacity(mask.count_ones() as usize);
            let mut rest = mask;
            while rest != 0 {
                // Mesto najniže jedinice je mesto broja u nizu.
                subset.push(nums[rest.trailing_zeros() as usize]);
                // Ugasi tu jedinicu. Krugova je koliko i članova.
                rest &= rest - 1;
            }
            subset
        })
        .collect()
}
