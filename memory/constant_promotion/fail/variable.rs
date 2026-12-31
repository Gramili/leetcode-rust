pub fn run(n: i32) -> i32 {
    let limit = limit();
    n.min(*limit)
}

pub fn limit() -> &'static i32 {
    // Ista petica, samo sa imenom.
    let x = 5;
    &x
}
