pub fn run(n: u32) -> u32 {
    week(n, n + 1, n + 2, n + 3, n + 4, n + 5, n + 6)
}

// Sedam dana, a registara za cele brojeve ima šest.
#[inline(never)]
pub fn week(a: u32, b: u32, c: u32, d: u32, e: u32, f: u32, g: u32) -> u32 {
    let work = a + b + c + d + e;
    work + 2 * (f + g)
}
