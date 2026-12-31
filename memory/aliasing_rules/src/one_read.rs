pub fn run(n: u32) -> u32 {
    let mut price = n;
    let mut stock = 5;
    sum(&mut price, &mut stock)
}

#[inline(never)]
pub fn sum(a: &mut u32, b: &mut u32) -> u32 {
    let first = *a;
    *b += 1;
    // Može li upis u b da promeni a? Potpis kaže: ne može.
    let second = *a;
    first + second
}
