pub fn run(n: i32) -> i32 {
    let boxed = Box::new(n);
    let p = Box::into_raw(boxed);
    // SAFETY: vrednost je na heap-u i niko je nije oslobodio.
    let seen = unsafe { *p };
    // Nedostaje Box::from_raw(p), a prevodilac to ne primećuje.
    seen + 1
}
