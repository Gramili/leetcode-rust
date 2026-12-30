//! Obrazac od 15 mesta koji se ponavlja: reči su upisane unapred.

/// Vreme O(n), dodatna memorija O(1) pored odgovora.
pub fn fizz_buzz(n: i32) -> Vec<String> {
    const F: Option<&str> = Some("Fizz");
    const B: Option<&str> = Some("Buzz");
    const FB: Option<&str> = Some("FizzBuzz");
    const N: Option<&str> = None; // tu ide sam broj

    // brojevi od 1 do 15; za 16 je opet prvo mesto
    #[rustfmt::skip]
    const PATTERN: [Option<&str>; 15] =
        [N, N, F, N, B, F, N, N, F, B, N, F, N, N, FB];

    let mut answer = Vec::with_capacity(n as usize);
    for (i, word) in (1..=n).zip(PATTERN.iter().cycle()) {
        answer.push(match word {
            Some(word) => word.to_string(),
            None => i.to_string(),
        });
    }
    answer
}
