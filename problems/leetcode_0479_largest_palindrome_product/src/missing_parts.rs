//! Koliko činiocima fali do 10^n: zbir i proizvod tih delova su poznati.

/// Za svaki palindrom rešava jednu kvadratnu jednačinu, bez delilaca.
pub fn largest_palindrome(n: i32) -> i32 {
    if n == 1 {
        return 9; // jedini slučaj u kom odgovor nema 2n cifara: 9 · 1
    }
    let base = 10_i64.pow(n as u32);
    // (base - a)(base - b) = (base - (a + b)) · base + a · b
    for missing in 1..base {
        let upper = base - missing;
        let (mut lower, mut rest) = (0, upper);
        while rest > 0 {
            lower = lower * 10 + rest % 10;
            rest /= 10;
        }
        // a · b sme da pređe base; višak je tada otišao u gornju polovinu
        for carry in 0.. {
            let sum = missing + carry;
            let product = carry * base + lower;
            // a i b su rešenja jednačine x² - sum · x + product = 0
            let square = sum * sum - 4 * product;
            if square < 0 {
                break; // dalje je samo manje
            }
            let root = (square as f64).sqrt() as i64;
            if root * root == square {
                return ((upper * base + lower) % 1337) as i32;
            }
        }
    }
    unreachable!("za n od 2 do 8 odgovor ima 2n cifara")
}
