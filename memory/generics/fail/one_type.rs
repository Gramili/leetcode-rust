// Oba parametra su T, dakle isti tip i ista veličina.
fn bigger<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

pub fn run(n: u64) -> u64 {
    let limit = 5u8;
    bigger(n, limit)
}
