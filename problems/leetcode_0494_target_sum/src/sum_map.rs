//! Mapa zbirova: do kojih se stiglo, i na koliko načina do svakog.

use std::collections::HashMap;

/// Vreme O(n · K), gde je K zbir brojeva: toliko ima različitih ključeva.
pub fn find_target_sum_ways(nums: Vec<i32>, target: i32) -> i32 {
    // pre prvog broja postoji jedan način: prazan zbir
    let mut ways = HashMap::from([(0, 1)]);
    for num in nums {
        // nova mapa, jer svaki broj mora da dobije znak
        let mut next = HashMap::with_capacity(ways.len() * 2);
        for (sum, count) in ways {
            // više puteva do istog zbira se sabira
            *next.entry(sum + num).or_insert(0) += count;
            *next.entry(sum - num).or_insert(0) += count;
        }
        ways = next;
    }
    // cilj do kog se nije stiglo nije ni u mapi
    ways.get(&target).copied().unwrap_or(0)
}
