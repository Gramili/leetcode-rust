pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = (1..=n).collect();
    v.clear();
    v.push(7);
    let before = v.capacity();
    // Traži se da kapacitet padne na dužinu.
    v.shrink_to_fit();
    before - v.capacity()
}
