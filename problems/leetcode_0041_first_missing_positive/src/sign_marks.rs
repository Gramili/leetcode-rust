//! Sam niz služi kao tabela: minus na mestu v - 1 znači „v je viđen“.
//! Vreme O(n), dodatna memorija O(1).

pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {
    let n = nums.len();

    // Minus će biti oznaka, pa u nizu ne sme da ostane nijedan stari.
    // Nula i negativni postaju n + 1, a to je broj van opsega.
    for x in &mut nums {
        if *x <= 0 {
            *x = n as i32 + 1;
        }
    }

    for i in 0..n {
        // Broj je možda već dobio minus; sama vrednost je i dalje tu.
        let value = nums[i].unsigned_abs() as usize;
        if value <= n {
            // Prvo abs, pa minus: ponovljen broj ne sme da skine oznaku.
            nums[value - 1] = -nums[value - 1].abs();
        }
    }

    // Prvo mesto bez minusa pripada broju koji nije viđen.
    let missing = nums.iter().position(|&x| x > 0);
    missing.unwrap_or(n) as i32 + 1
}
