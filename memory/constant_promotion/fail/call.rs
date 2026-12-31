pub fn run(n: i32) -> i32 {
    let limit: &'static i32 = &double(5);
    n.min(*limit)
}

// const fn sme da se izračuna i pri prevođenju, ali ne mora.
const fn double(x: i32) -> i32 {
    2 * x
}
