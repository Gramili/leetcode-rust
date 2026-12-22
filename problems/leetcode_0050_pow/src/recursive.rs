//! Stepen se gradi od polovine: x^13 = (x^6)^2 · x.
//! Vreme O(log n), dodatna memorija O(log n) za stack poziva.

pub fn my_pow(x: f64, n: i32) -> f64 {
    fn power(x: f64, n: u32) -> f64 {
        if n == 0 {
            return 1.0;
        }
        // Polovina se računa jednom, pa se kvadrira. Dva ista poziva bi
        // poništila svu uštedu.
        let half = power(x, n / 2);
        let square = half * half;

        // Kod neparnog izložioca je n / 2 zaokruženo naniže: fali jedan x.
        if n % 2 == 1 { square * x } else { square }
    }

    let result = power(x, n.unsigned_abs());
    if n < 0 { 1.0 / result } else { result }
}
