/// Zameni prva dva reda, pa vrati prvi broj.
pub fn run(rows: usize) -> i32 {
    let line = |r: i32| vec![10 * r + 1, 10 * r + 2, 10 * r + 3];
    let mut table: Vec<Vec<i32>> = (1..=rows as i32).map(line).collect();
    // Dva dela koja se ne preklapaju: prvi red i svi ostali.
    let (top, rest) = table.split_at_mut(1);
    let a = &mut top[0];
    let b = &mut rest[0];
    std::mem::swap(a, b);
    table[0][0]
}
