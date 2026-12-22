/// Koliko puta se niz selio dok je primao n brojeva.
pub fn run(n: usize) -> usize {
    // Mesto za svih n, traženo jednom.
    let mut v: Vec<i32> = Vec::with_capacity(n);
    let mut moves = 0;
    for x in 1..=n as i32 {
        if v.len() == v.capacity() {
            moves += 1;
        }
        v.push(x);
    }
    moves
}
