//! Po oceni: deca se obrađuju od najniže ocene, pa su manji susedi gotovi.
//! Vreme O(n log n), dodatna memorija O(n).

pub fn candy(ratings: Vec<i32>) -> i32 {
    let n = ratings.len();
    // Mesta poređana po oceni, od najniže.
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_unstable_by_key(|&i| ratings[i]);

    let mut candies = vec![1; n];
    for i in order {
        // Sused sa manjom ocenom je već obrađen, i njegov broj je konačan.
        if i > 0 && ratings[i - 1] < ratings[i] {
            candies[i] = candies[i].max(candies[i - 1] + 1);
        }
        if i + 1 < n && ratings[i + 1] < ratings[i] {
            candies[i] = candies[i].max(candies[i + 1] + 1);
        }
    }
    candies.iter().sum()
}
