pub fn run(n: usize) -> usize {
    let mut v: Vec<String> = (1..=n).map(|i| format!("r{i}")).collect();
    // Izbačeni tekstovi vraćaju svoja slova.
    v.truncate(n / 2);
    // Koliko bajtova niz i dalje drži za same elemente?
    v.capacity() * size_of::<String>()
}
