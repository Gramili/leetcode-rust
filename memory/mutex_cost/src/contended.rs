use std::sync::Mutex;
use std::thread;

pub fn add(total: &Mutex<u64>, n: u64) {
    for _ in 0..n {
        // Zauzeto: nit kratko proverava, a onda zaspi.
        let mut sum = total.lock().unwrap();
        *sum += 1;
    } // brava se pušta, i po potrebi se budi druga nit
}

pub fn run(n: u64) -> u64 {
    let total = Mutex::new(0);
    thread::scope(|scope| {
        scope.spawn(|| add(&total, n));
        add(&total, n);
    });
    total.into_inner().unwrap()
}
