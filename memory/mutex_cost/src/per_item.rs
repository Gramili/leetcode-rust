use std::sync::Mutex;
use std::thread;

pub fn add(one: &Mutex<u64>, n: u64) {
    for _ in 0..n {
        // Ovu bravu niko drugi ne traži, pa je uvek slobodna.
        let mut sum = one.lock().unwrap();
        *sum += 1;
    } // brava se pušta, a nema koga da se budi
}

pub fn run(n: u64) -> u64 {
    // Svaki broj ima svoju bravu, i sa njom 16 bajtova umesto 8.
    let each: Vec<Mutex<u64>> = (0..2).map(|_| Mutex::new(0)).collect();
    thread::scope(|scope| {
        scope.spawn(|| add(&each[1], n));
        add(&each[0], n);
    });
    each.into_iter().map(|one| one.into_inner().unwrap()).sum()
}
