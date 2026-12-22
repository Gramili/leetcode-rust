//! Kadaneov algoritam nad dnevnim promenama cene: zarada je zbir
//! uzastopnih promena. Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    let mut best = 0;
    // Najveća zarada kad se prodaje baš današnjeg dana.
    let mut ending = 0;

    for day in prices.windows(2) {
        // Nastavi držanje uz današnju promenu, ili kupi juče iznova.
        ending = (ending + day[1] - day[0]).max(0);
        best = best.max(ending);
    }
    best
}
