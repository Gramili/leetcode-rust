pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = Vec::new();
    let mut first: &[usize] = &[];
    for from in [1, 50] {
        v.clear();
        v.extend(from..from + n);
        // Pamti se pogled na prvi krug, a ne brojevi.
        if first.is_empty() {
            first = &v;
        }
    }
    first.iter().sum()
}
