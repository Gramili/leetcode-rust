pub fn run(at: usize) -> String {
    let mut v = Vec::with_capacity(8);
    v.extend([10, 20, 30, 40, 50]);
    let before = v.as_ptr();
    // Ima slobodnog mesta, pa se blok ne menja.
    v.insert(at, 5);
    let same = v.as_ptr() == before;
    format!("{v:?} {same}")
}
