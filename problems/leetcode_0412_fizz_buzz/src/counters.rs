//! Dva brojača umesto deljenja: svaki kaže koliko je koraka do reči.

/// Vreme O(n), dodatna memorija O(1) pored odgovora.
pub fn fizz_buzz(n: i32) -> Vec<String> {
    // koliko još koraka do sledećeg deljivog sa 3, odnosno sa 5
    let (mut to_fizz, mut to_buzz) = (3, 5);
    let mut answer = Vec::with_capacity(n as usize);
    for i in 1..=n {
        to_fizz -= 1;
        to_buzz -= 1;
        answer.push(match (to_fizz, to_buzz) {
            (0, 0) => "FizzBuzz".to_string(),
            (0, _) => "Fizz".to_string(),
            (_, 0) => "Buzz".to_string(),
            _ => i.to_string(),
        });
        // brojač koji je stigao do nule kreće iz početka
        if to_fizz == 0 {
            to_fizz = 3;
        }
        if to_buzz == 0 {
            to_buzz = 5;
        }
    }
    answer
}
