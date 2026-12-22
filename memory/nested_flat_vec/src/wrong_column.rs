/// Četvrta kolona ne postoji. Šta kaže koji oblik?
pub fn run(rows: usize) -> String {
    let width = 3;
    let line = |r: usize| [1, 2, 3].map(|c| 10 * (r as i32 + 1) + c);
    let nested: Vec<_> = (0..rows).map(|r| line(r).to_vec()).collect();
    let flat: Vec<i32> = nested.concat();
    // Prvi red je broj 0, a kolona 3 je već van njega.
    let (row, col) = (0, 3);
    let safe = nested[row].get(col);
    let silent = flat.get(row * width + col);
    format!("{safe:?} {silent:?}")
}
