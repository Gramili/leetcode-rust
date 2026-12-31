pub fn run(n: u32) -> u32 {
    let price = cost(n);
    // n treba i posle poziva, a cost sme da potroši edi.
    price - n
}

#[inline(never)]
pub fn cost(count: u32) -> u32 {
    count * 10 + 5
}
