//! Gruba sila: svi dobiju po jednu, pa se prolazi dok ima prekršaja.
//! Vreme O(n²), dodatna memorija O(n).

pub fn candy(ratings: Vec<i32>) -> i32 {
    let n = ratings.len();
    let mut candies = vec![1; n];

    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            // Najmanje koliko mora da dobije zbog suseda sa manjom ocenom.
            let mut need = candies[i];
            if i > 0 && ratings[i] > ratings[i - 1] {
                need = need.max(candies[i - 1] + 1);
            }
            if i + 1 < n && ratings[i] > ratings[i + 1] {
                need = need.max(candies[i + 1] + 1);
            }
            // Dete dobija samo koliko pravilo traži, i ništa ne oduzima.
            if need > candies[i] {
                candies[i] = need;
                changed = true;
            }
        }
    }
    candies.iter().sum()
}
