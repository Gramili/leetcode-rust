pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = (1..=n).collect();
    v.truncate(n / 2);
    let first = &v[0];
    // Broj se ne menja, ali njegov blok sme da se preseli.
    v.shrink_to_fit();
    *first
}
