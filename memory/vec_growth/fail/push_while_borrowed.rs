pub fn run(n: usize) -> i32 {
    let mut v: Vec<i32> = (1..=n as i32).collect();
    let first = &v[0];
    // Ako je niz pun, ovaj red ga seli na drugo mesto.
    v.push(0);
    *first
}
