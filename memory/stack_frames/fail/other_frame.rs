pub fn run(n: i32) -> i32 {
    let price = 30;
    // Napisana je unutra, ali ima svoj okvir.
    fn cost(count: i32) -> i32 {
        count * price
    }
    cost(n)
}
