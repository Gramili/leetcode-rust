pub fn run(n: usize) -> usize {
    let mut sum = 0;
    let mut v: Vec<usize> = Vec::new();
    for len in [n, 1, n] {
        // Dužina pada na 0, a blok ostaje.
        v.clear();
        v.extend(1..=len);
        sum += v.iter().sum::<usize>();
    }
    sum
}
