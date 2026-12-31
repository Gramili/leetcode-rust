pub fn run(n: u32) -> u32 {
    let price = n;
    let mut total = 99;
    fill(&mut total, &price);
    total
}

#[inline(never)]
pub fn fill(sum: &mut u32, item: &u32) {
    // Ovu nulu niko ne stigne da pročita.
    *sum = 0;
    *sum += *item;
}
