pub fn run(n: u32) -> u32 {
    let price = n * 10;
    let fee = 5;
    // Adresu može da ima samo ono što stoji u memoriji.
    look(&price) + fee
}

#[inline(never)]
pub fn look(price: &u32) -> u32 {
    *price / 2
}
