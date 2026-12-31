use std::sync::Mutex;

pub fn run(n: u64) -> u64 {
    // Uz broj ide i stanje brave: 0 je slobodna, 1 zaključana.
    let total = Mutex::new(0);
    for _ in 0..n {
        // Prvi atomski korak: ako piše 0, upiši 1.
        let mut sum = total.lock().unwrap();
        *sum += 1;
    } // drugi atomski korak: brava se pušta
    // Vlasnik je jedini, pa brava ovde ne treba.
    total.into_inner().unwrap()
}
