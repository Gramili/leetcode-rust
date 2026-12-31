async fn down(n: u8) -> u8 {
    if n == 0 {
        return 0;
    }
    // Vrednost koja se čeka je deo vrednosti koja čeka.
    1 + down(n - 1).await
}

pub fn run(n: u8) -> String {
    let fut = down(n);
    let size = size_of_val(&fut);
    format!("{size}")
}
