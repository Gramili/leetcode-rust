//! Svi izbori mesta, a skup odbacuje podskupove koji su već viđeni.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n · K), gde je K broj različitih.

use std::collections::HashSet;

pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Isti brojevi uzeti sa različitih mesta moraju da daju isti niz. Bez
    // uređenja bi [1, 2] i [2, 1] za skup bila dva različita podskupa.
    nums.sort_unstable();

    let mut seen = HashSet::new();
    // Svaka maska od n bitova je jedan izbor mesta.
    for mask in 0_u32..1 << nums.len() {
        let mut subset = Vec::with_capacity(mask.count_ones() as usize);
        let mut rest = mask;
        while rest != 0 {
            // Mesto najniže jedinice je mesto broja u nizu.
            subset.push(nums[rest.trailing_zeros() as usize]);
            rest &= rest - 1;
        }
        // Ako je isti podskup već tu, insert ga ne dodaje ponovo.
        seen.insert(subset);
    }
    // Redosled nije propisan, pa je svejedno kojim skup vraća članove.
    seen.into_iter().collect()
}
