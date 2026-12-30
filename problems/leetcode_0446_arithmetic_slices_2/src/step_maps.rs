//! Tabela koraka: za svako mesto heš tabela „korak → koliko se podnizova sa
//! tim korakom tu završava“. Vreme O(n²); memorija O(n²).

use std::collections::HashMap;

pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    // Broje se i slabi podnizovi, od samo dva broja. Zbir jeste u granicama
    // i32, ali sa slabima ume da ih pređe, pa su brojači u32.
    let mut ending: Vec<HashMap<i64, u32>> = Vec::with_capacity(nums.len());
    let mut total = 0;
    for (i, &x) in nums.iter().enumerate() {
        let mut here = HashMap::with_capacity(i);
        for (&y, earlier) in nums.iter().zip(&ending) {
            let step = i64::from(x) - i64::from(y);
            let longer = earlier.get(&step).copied().unwrap_or(0);
            // svaki od njih sa brojem x ima bar tri člana
            total += longer;
            // a novi par (y, x) je zasad slab
            *here.entry(step).or_insert(0) += longer + 1;
        }
        ending.push(here);
    }
    total as i32
}
