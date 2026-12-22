//! Školska formula: k! / (j! · (k - j)!), za svako mesto posebno.
//! Vreme O(k), memorija O(k) za faktorijele.

pub fn get_row(row_index: i32) -> Vec<i32> {
    let k = row_index as usize;

    // Svi faktorijeli do k!. Najveći koji zatreba je 33!, broj od 37
    // cifara. U u64 staje samo do 20!, a u u128 do 34!.
    let mut factorial = vec![1_u128; k + 1];
    for j in 1..=k {
        factorial[j] = factorial[j - 1] * j as u128;
    }

    // Proizvod u imeniocu nikad nije veći od k!, pa ni on ne preliva.
    (0..=k)
        .map(|j| (factorial[k] / (factorial[j] * factorial[k - j])) as i32)
        .collect()
}
