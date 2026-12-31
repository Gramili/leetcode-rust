pub fn run(at: usize) -> i32 {
    let mut v = vec![10, 20, 30, 40, 50];
    let out = v.drain(at..at + 2);
    // Vađenje još nije gotovo.
    v.push(60);
    out.sum()
}
