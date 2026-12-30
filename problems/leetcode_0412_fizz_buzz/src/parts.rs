//! Tekst iz delova: svako pravilo dopiše svoju reč, bez posebne grane za oba.

/// Vreme O(n) za stalan broj pravila, dodatna memorija O(1) pored odgovora.
pub fn fizz_buzz(n: i32) -> Vec<String> {
    // novo pravilo je nov red ovde, a petlja ispod ostaje ista
    const RULES: [(i32, &str); 2] = [(3, "Fizz"), (5, "Buzz")];

    let mut answer = Vec::with_capacity(n as usize);
    for i in 1..=n {
        let mut text = String::new();
        for (divisor, word) in RULES {
            if i % divisor == 0 {
                text.push_str(word);
            }
        }
        // nijedno pravilo se nije javilo: ostaje sam broj
        if text.is_empty() {
            text = i.to_string();
        }
        answer.push(text);
    }
    answer
}
