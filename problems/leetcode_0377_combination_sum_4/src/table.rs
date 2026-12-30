//! Tabela po zbiru: iz svakog dostignutog zbira se dodaje svaki broj.

/// `ways[s]` je broj rasporeda sa zbirom s, po modulu 2 na 32.
pub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    let target = target as usize;
    let mut nums = nums;
    // Od manjeg ka većem: posle prvog koji ne staje ne staje nijedan.
    nums.sort_unstable();
    let mut ways = vec![0_i32; target + 1];
    // Prazan raspored ima zbir nula, i jedini je takav.
    ways[0] = 1;
    // Zbir je u spoljnoj petlji: na svako mesto sme svaki broj.
    for sum in 0..target {
        let count = ways[sum];
        // Do ovog zbira se ne stiže, pa nema šta da se prenese dalje.
        if count == 0 {
            continue;
        }
        for &x in &nums {
            let Some(slot) = ways.get_mut(sum + x as usize) else {
                break;
            };
            // Zbir koji ne učestvuje u odgovoru sme da se prelije.
            *slot = slot.wrapping_add(count);
        }
    }
    ways[target]
}
