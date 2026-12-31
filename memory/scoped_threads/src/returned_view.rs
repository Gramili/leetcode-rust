use std::thread;

pub fn run(price: u32) -> u32 {
    let prices = [price, 3 * price, 2 * price];
    let best: &u32 = thread::scope(|scope| {
        let other = scope.spawn(|| prices.iter().max().unwrap());
        other.join().unwrap()
    });
    // Niti više nema, a pogled koji je vratila i dalje važi.
    *best
}
