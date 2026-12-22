/// Zameni prva dva reda, pa vrati prvi broj.
pub fn run(rows: usize) -> i32 {
    let line = |r: i32| vec![10 * r + 1, 10 * r + 2, 10 * r + 3];
    let mut table: Vec<Vec<i32>> = (1..=rows as i32).map(line).collect();
    let a = &mut table[0];
    // Drugi red je drugo mesto, ali se to iz tipa ne vidi.
    let b = &mut table[1];
    std::mem::swap(a, b);
    table[0][0]
}
