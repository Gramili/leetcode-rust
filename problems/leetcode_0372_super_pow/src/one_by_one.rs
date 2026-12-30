//! Cifra po cifra sleva, a svaki stepen običnim množenjem redom.

/// `result` je a na onoliko koliko piše u pročitanim ciframa.
pub fn super_pow(a: i32, b: Vec<i32>) -> i32 {
    const M: i32 = 1337;
    // posle ovoga je svaki činilac ispod 1337, a proizvod ispod 1,8 miliona
    let a = a % M;
    let mut result = 1;
    for digit in b {
        // nova cifra: izložilac e postaje 10 · e + digit
        let shorter = result;
        result = 1;
        for _ in 0..10 {
            result = result * shorter % M;
        }
        for _ in 0..digit {
            result = result * a % M;
        }
    }
    result
}
