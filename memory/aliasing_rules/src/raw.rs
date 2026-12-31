pub fn run(n: u32) -> u32 {
    let mut price = n;
    let p = &raw mut price;
    // Ispravno: price postoji, i niko drugi ga ne gleda.
    unsafe { sum(p, p) }
}

/// # Safety
/// Obe adrese vode do živog broja. Smeju da budu iste.
#[inline(never)]
pub unsafe fn sum(a: *mut u32, b: *mut u32) -> u32 {
    let first = unsafe { *a };
    unsafe { *b += 1 };
    // Ovde obećanja nema, pa se broj čita ponovo.
    let second = unsafe { *a };
    first + second
}
