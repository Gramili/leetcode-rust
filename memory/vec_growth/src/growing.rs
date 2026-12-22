/// Koliko puta se niz selio dok je primao n brojeva.
pub fn run(n: usize) -> usize {
    let mut v: Vec<i32> = Vec::new();
    let mut moves = 0;
    for x in 1..=n as i32 {
        // Pun niz mora u veće mesto pre nego što primi broj.
        if v.len() == v.capacity() && !v.is_empty() {
            moves += 1;
        }
        v.push(x);
    }
    moves
}
