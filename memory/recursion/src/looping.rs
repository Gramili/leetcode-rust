pub fn run(n: u64) -> u64 {
    let mut total = 0;
    for i in 1..=n {
        // Isto mesto se menja; nov okvir nije potreban.
        total += i;
    }
    total
}
