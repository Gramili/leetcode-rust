pub fn run(n: i32) -> i32 {
    // U bloku const mora sve da se izračuna pri prevođenju.
    let limit: &'static i32 = const { &double(5) };
    n.min(*limit)
}

const fn double(x: i32) -> i32 {
    2 * x
}
