pub fn run(n: i32) -> i32 {
    let mut value = n;
    // Samo adresa: nije pozajmica, pa niko ne prati dokle važi.
    let p: *mut i32 = &raw mut value;
    // Pokazivač je Copy. Druga adresa istog mesta je dozvoljena.
    let q = p;
    // SAFETY: value postoji do kraja funkcije, i samo je ova nit dira.
    unsafe {
        *p += 1;
        *q *= 2;
    }
    value
}
