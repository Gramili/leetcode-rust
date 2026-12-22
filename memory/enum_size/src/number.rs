use std::mem::size_of_val;

pub fn run(n: u64) -> usize {
    // Svaki u64 je već neki broj, pa za None nema slobodne vrednosti.
    let pair = [Some(n), None];
    size_of_val(&pair)
}
