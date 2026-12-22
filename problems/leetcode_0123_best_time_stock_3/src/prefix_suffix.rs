//! Dva prolaza: najbolja jedna trgovina do svakog dana sleva i od svakog
//! dana zdesna, pa najbolji zbir. Vreme O(n), dodatna memorija O(n).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    let n = prices.len();
    // until[i]: najbolja jedna trgovina koja se završi najkasnije dana i.
    let mut until = vec![0; n];
    let (mut cheapest, mut best) = (i32::MAX, 0);
    for (day, &price) in prices.iter().enumerate() {
        cheapest = cheapest.min(price);
        best = best.max(price - cheapest);
        until[day] = best;
    }

    // Zdesna: najbolja trgovina koja počne najranije dana `day`.
    let (mut dearest, mut after, mut total) = (i32::MIN, 0, 0);
    for (day, &price) in prices.iter().enumerate().rev() {
        dearest = dearest.max(price);
        after = after.max(dearest - price);
        total = total.max(until[day] + after);
    }
    total
}
