//! Dolina pa vrh: kupi na dnu svakog pada, prodaj na vrhu sledećeg rasta.
//! Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    let last = prices.len() - 1;
    let (mut day, mut total) = (0, 0);

    while day < last {
        // Silazi dok cena pada ili stoji: tu je dno doline.
        while day < last && prices[day + 1] <= prices[day] {
            day += 1;
        }
        let valley = prices[day];
        // Penji se dok cena raste: tu je vrh.
        while day < last && prices[day + 1] > prices[day] {
            day += 1;
        }
        total += prices[day] - valley;
    }
    total
}
