//! Palindromi od najvećeg naniže; prvi koji ima dva činioca je odgovor.

/// Gornja polovina određuje ceo palindrom, pa se nabrajaju samo polovine.
pub fn largest_palindrome(n: i32) -> i32 {
    if n == 1 {
        return 9; // jedini slučaj u kom odgovor nema 2n cifara: 9 · 1
    }
    let end = 10_i64.pow(n as u32);
    for upper in (end / 10..end).rev() {
        // dopiši iste cifre obrnutim redom: 98 postaje 9889
        let (mut palindrome, mut rest) = (upper, upper);
        while rest > 0 {
            palindrome = palindrome * 10 + rest % 10;
            rest /= 10;
        }
        // veći od dva činioca nije ispod korena
        let mut factor = end - 1;
        while factor * factor >= palindrome {
            if palindrome % factor == 0 {
                return (palindrome % 1337) as i32;
            }
            factor -= 1;
        }
    }
    unreachable!("za n od 2 do 8 odgovor ima 2n cifara")
}
