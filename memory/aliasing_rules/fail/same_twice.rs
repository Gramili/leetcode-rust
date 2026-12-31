pub fn run(n: u32) -> u32 {
    let mut price = n;
    sum(&mut price, &mut price)
}

pub fn sum(a: &mut u32, b: &mut u32) -> u32 {
    let first = *a;
    *b += 1;
    let second = *a;
    first + second
}
