//! Dva najmanja: od cele prethodne kuće ostaju dva zbira i jedna boja.

/// Svaka boja uzima najmanji zbir, a samo boja koja ga je dala drugi.
pub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {
    // pre prve kuće: ništa nije plaćeno, i nijedna boja nije zabranjena
    let (mut first, mut second, mut owner) = (0, 0, usize::MAX);
    for house in &costs {
        let (mut low, mut next, mut at) = (i32::MAX, i32::MAX, usize::MAX);
        for (color, price) in house.iter().enumerate() {
            let sum = price + if color == owner { second } else { first };
            // veći od ova dva je kandidat za drugo mesto
            next = next.min(sum.max(low));
            if sum < low {
                at = color;
            }
            low = low.min(sum);
        }
        (first, second, owner) = (low, next, at);
    }
    first
}
