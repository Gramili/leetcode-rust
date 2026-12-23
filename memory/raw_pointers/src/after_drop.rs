pub fn run(n: i32) -> String {
    let boxed = Box::new(n);
    let p: *const i32 = &raw const *boxed;
    // SAFETY: boxed u ovom redu još postoji.
    let before = unsafe { *p };
    drop(boxed);
    // Čitanje kroz p bi od ovog reda bilo nedefinisano ponašanje.
    let null = p.is_null();
    format!("{before}, null: {null}")
}
