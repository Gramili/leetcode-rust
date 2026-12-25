use std::cell::Cell;
use std::thread;

thread_local! {
    static USER: Cell<usize> = const { Cell::new(0) };
}

/// Ko je prijavljen; bez prijave treba da ostane 0.
fn job(login: Option<usize>) -> usize {
    if let Some(id) = login {
        USER.set(id);
    }
    USER.get()
}

pub fn run(n: usize) -> String {
    // Jedna nit radi dva posla, jedan za drugim.
    let worker = thread::spawn(move || {
        let first = job(Some(n));
        let second = job(None);
        format!("{first} {second}")
    });
    worker.join().unwrap()
}
