pub fn run(n: u64) -> u64 {
    sum(n)
}

fn sum(n: u64) -> u64 {
    if n == 0 {
        return 0;
    }
    // Ovaj poziv čeka dok se onaj ispod ne završi.
    let rest = sum(n - 1);
    n + rest
}
