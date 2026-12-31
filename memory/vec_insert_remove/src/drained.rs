pub fn run(at: usize) -> String {
    let mut v = vec![10, 20, 30, 40, 50];
    let mut out = v.drain(at..at + 2);
    let first = out.next();
    // Tek ovde se ostatak pomera, jednom za oba broja.
    drop(out);
    format!("{first:?} {v:?}")
}
