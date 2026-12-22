pub fn run(n: u64) -> u64 {
    // Ispravna funkcija, samo previše poziva odjednom.
    sum(n * 1_000_000)
}

fn sum(n: u64) -> u64 {
    if n == 0 {
        return 0;
    }
    let rest = sum(n - 1);
    n + rest
}
