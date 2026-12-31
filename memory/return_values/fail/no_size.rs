pub fn run(n: u32) -> u32 {
    let row = make(n);
    row[0]
}

// Koliko će polja biti, zavisi od n. U tipu tog broja nema.
fn make(n: u32) -> [u32] {
    let cells = vec![n; n as usize].into_boxed_slice();
    *cells
}
