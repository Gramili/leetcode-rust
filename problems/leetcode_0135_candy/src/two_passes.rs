//! Dva prolaza: sleva se poštuje levi sused, zdesna i desni.
//! Vreme O(n), dodatna memorija O(n).

pub fn candy(ratings: Vec<i32>) -> i32 {
    let n = ratings.len();
    let mut candies = vec![1; n];

    // Sleva: svako ko je bolji od levog suseda dobije jednu više od njega.
    for i in 1..n {
        if ratings[i] > ratings[i - 1] {
            candies[i] = candies[i - 1] + 1;
        }
    }
    // Zdesna: isto za desnog suseda, ali bez kvarenja onoga sleva.
    let mut total = candies[n - 1];
    for i in (0..n - 1).rev() {
        if ratings[i] > ratings[i + 1] {
            candies[i] = candies[i].max(candies[i + 1] + 1);
        }
        total += candies[i];
    }
    total
}
