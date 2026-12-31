pub fn run(n: i32) -> i32 {
    let limit = limit();
    n.min(*limit)
}

// Pogled izlazi iz funkcije, a petica nije ni čija lokalna.
pub fn limit() -> &'static i32 {
    &5
}
