/// Da li n puta po jedna desetina daje isto što i n / 10?
pub fn run(n: u32) -> String {
    let mut sum = 0.0_f64;
    for _ in 0..n {
        // Rezultat se posle svakog sabiranja zaokruži.
        sum += 0.1;
    }
    let want = f64::from(n) / 10.0;
    let equal = sum == want;
    // Koliko mesta su udaljena dva broja u nizu svih f64.
    let steps = sum.to_bits().abs_diff(want.to_bits());
    format!("{sum} {equal} {steps}")
}
