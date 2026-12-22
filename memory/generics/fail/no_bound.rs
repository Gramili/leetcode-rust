// Ovde ne piše šta T ume, pa ni da se dve vrednosti porede.
fn bigger<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

pub fn run(n: u64) -> u64 {
    let limit = 5u64;
    bigger(n, limit)
}
