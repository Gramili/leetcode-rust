pub fn run(n: i32) -> i32 {
    let small = cost(n, 10);
    // Prvi okvir je nestao, pa ovaj zauzima isto mesto.
    let large = cost(n, 30);
    large - small
}

fn cost(count: i32, price: i32) -> i32 {
    let sum = count * price;
    // Uz robu se plaća i dostava.
    sum + 5
}
