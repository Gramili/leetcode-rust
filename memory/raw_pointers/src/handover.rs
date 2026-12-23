fn open(n: i32) -> *mut i32 {
    let boxed = Box::new(n);
    // Box nestaje bez oslobađanja. Ostaje samo adresa.
    Box::into_raw(boxed)
}

/// # Safety
///
/// `p` mora da bude iz `open`, i sme da se vrati samo jednom.
unsafe fn close(p: *mut i32) -> i32 {
    // SAFETY: baš to traži uslov iznad.
    let back = unsafe { Box::from_raw(p) };
    *back
}

pub fn run(n: i32) -> i32 {
    let p = open(n);
    // SAFETY: p je iz open, i još nije vraćen.
    unsafe { *p += 1 };
    // SAFETY: isto, a posle ovog reda se p više ne koristi.
    let last = unsafe { close(p) };
    last * 2
}
