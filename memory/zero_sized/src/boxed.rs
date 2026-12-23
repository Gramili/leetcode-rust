use std::rc::Rc;

pub fn run(n: usize) -> usize {
    let empty = Box::new(());
    let full = Box::new(n);
    // Rc negde mora da broji vlasnike, i kad čuva 0 bajtova.
    let shared = Rc::new(());
    size_of_val(&empty) + size_of_val(&full) + size_of_val(&shared)
}
