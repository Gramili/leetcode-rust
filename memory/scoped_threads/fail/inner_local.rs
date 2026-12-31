use std::thread;

pub fn run(price: u32) -> u32 {
    thread::scope(|scope| {
        let prices = [price, 2 * price, 3 * price];
        let other = scope.spawn(|| prices.iter().sum::<u32>());
        other.join().unwrap()
    })
}
