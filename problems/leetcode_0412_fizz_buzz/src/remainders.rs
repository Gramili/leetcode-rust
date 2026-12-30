//! Grananje sa ostacima: oba ostatka odjednom, pa jedna od četiri grane.

/// Vreme O(n), dodatna memorija O(1) pored odgovora.
pub fn fizz_buzz(n: i32) -> Vec<String> {
    let mut answer = Vec::with_capacity(n as usize);
    for i in 1..=n {
        answer.push(match (i % 3, i % 5) {
            // oba uslova moraju da budu prva: ispod je svaki posebno
            (0, 0) => "FizzBuzz".to_string(),
            (0, _) => "Fizz".to_string(),
            (_, 0) => "Buzz".to_string(),
            _ => i.to_string(),
        });
    }
    answer
}
