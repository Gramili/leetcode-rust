use std::thread;

fn work(mine: [u32; 2]) -> u32 {
    // own je na stack-u niti koja radi; druga ga ne vidi.
    let mut own = 0;
    for price in mine {
        own += price;
    }
    own
}

pub fn run(orders: &[u32]) -> u32 {
    let parts = [[orders[0], orders[1]], [orders[2], orders[3]]];
    let other = thread::spawn(move || work(parts[1]));
    let here = work(parts[0]);
    here + other.join().unwrap()
}
