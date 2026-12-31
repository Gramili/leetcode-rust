use std::sync::Mutex;
use std::thread;

pub fn run(moves: u32) -> String {
    // Uzima se sa kraja, pa je 0 prvo na redu.
    let free = Mutex::new(vec![4, 3, 2, 1, 0]);
    let mut list = free.lock().unwrap();
    let (first, held) = thread::scope(|scope| {
        let other = scope.spawn(|| second(&free, moves));
        // Druga nit od starta čeka bravu.
        let first = list.pop().unwrap();
        drop(list);
        (first, other.join().unwrap())
    });
    let again = free.lock().unwrap().pop().unwrap();
    format!("glavna: {first} i {again}, druga: {held:?}")
}

/// Uzme tri mesta, pa vrati prvo. Stane posle `moves` poteza.
fn second(free: &Mutex<Vec<u32>>, moves: u32) -> Vec<u32> {
    let mut held = Vec::new();
    for _ in 0..moves.min(3) {
        held.push(free.lock().unwrap().pop().unwrap());
    }
    if moves > 3 {
        free.lock().unwrap().push(held.remove(0));
    }
    held
}
