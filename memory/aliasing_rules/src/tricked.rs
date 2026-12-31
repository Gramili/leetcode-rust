// NE POKREĆI: poziv sum je nedefinisano ponašanje.
pub fn run(n: u32) -> u32 {
    let mut price = n;
    let p = &raw mut price;
    // Prevodi se bez upozorenja, a potpis funkcije laže.
    unsafe { sum(&mut *p, &mut *p) }
}

#[inline(never)]
pub fn sum(a: &mut u32, b: &mut u32) -> u32 {
    let first = *a;
    *b += 1;
    let second = *a;
    first + second
}
