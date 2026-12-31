use std::cell::Cell;

pub fn run(n: u32) -> u32 {
    let price = Cell::new(n);
    sum(&price, &price)
}

#[inline(never)]
pub fn sum(a: &Cell<u32>, b: &Cell<u32>) -> u32 {
    let first = a.get();
    b.set(b.get() + 1);
    // Cell u tipu kaže da drugi pogled sme da piše.
    let second = a.get();
    first + second
}
