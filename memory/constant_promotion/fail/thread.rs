pub fn run(n: i32) -> i32 {
    let limit = 5;
    let view = &limit;
    // Nit sme da radi i pošto se run vrati.
    let other = std::thread::spawn(move || n.min(*view));
    other.join().unwrap()
}
