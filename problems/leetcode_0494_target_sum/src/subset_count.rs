//! Svođenje na podskup: koliko izbora ima zbir jednak manjoj grupi.

/// Vreme O(n · K), memorija O(K), gde je K zbir brojeva.
pub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {
    let total: i32 = nums.iter().sum();
    // Grupe sa plusom i minusom imaju zbirove (total + target) / 2 i
    // (total - target) / 2. Broji se manja; ostatak je druga.
    let twice = total - target.abs();
    // cilj je predaleko, ili bi grupa imala polovičan zbir
    if twice < 0 || twice % 2 != 0 {
        return 0;
    }
    let goal = (twice / 2) as usize;

    // ways[s]: na koliko načina dosadašnji brojevi daju zbir s
    let mut ways = vec![0; goal + 1];
    ways[0] = 1;
    let mut before = ways.clone();
    for num in nums {
        // Čita se samo stanje pre ovog broja, pa ne može da uđe dvaput.
        // Nula dodaje svako polje samom sebi: ona ima dva znaka.
        let shifted = ways.iter_mut().skip(num as usize);
        for (now, old) in shifted.zip(&before) {
            *now += old;
        }
        before.copy_from_slice(&ways);
    }
    ways[goal]
}
