pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = (1..=n).collect();
    v.truncate(n / 2);
    // Donja granica: brojevi koji su ostali, i još dva mesta.
    v.shrink_to(n / 2 + 2);
    v.push(90);
    v.push(91);
    v.capacity()
}
