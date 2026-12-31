pub fn run(n: u32) -> u32 {
    let fence = border(n, 3);
    fence + 1
}

#[inline(never)]
pub fn border(w: u32, h: u32) -> u32 {
    let half = w + h;
    // Zbir je u registru, pa ni half nema mesto na stack-u.
    half * 2
}
