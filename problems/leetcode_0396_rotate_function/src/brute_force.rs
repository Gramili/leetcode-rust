//! Gruba sila: za svaku rotaciju ceo zbir iz definicije, ispočetka.

/// Niz se ne okreće: broj sa mesta i posle k koraka stoji na (i + k) % n.
pub fn max_rotate_function(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    let mut best = i64::MIN;
    for k in 0..n {
        let mut value = 0;
        for (i, &x) in nums.iter().enumerate() {
            // ko pređe kraj, nastavlja od mesta 0
            let place = if i + k < n { i + k } else { i + k - n };
            // jedan zbir može da bude mnogo veći od odgovora
            value += place as i64 * i64::from(x);
        }
        best = best.max(value);
    }
    best as i32
}
