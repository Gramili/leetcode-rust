//! Pola reda množenjem i deljenjem, a druga polovina je njeno ogledalo.
//! Vreme O(k), memorija O(1), ne računajući sam odgovor. Ovo je izabrano
//! rešenje.

pub fn get_row(row_index: i32) -> Vec<i32> {
    let k = row_index as usize;

    // Oba kraja su jedinice i više se ne diraju.
    let mut row = vec![1; k + 1];

    // Za k = 33 proizvod pre deljenja stigne do 18 668 849 760. Rezultat
    // staje u i32, a proizvod ni u u32, zato u64.
    let mut value = 1_u64;
    for j in 1..=k / 2 {
        // C(k, j) = C(k, j - 1) · (k - j + 1) / j, bez ostatka.
        value = value * (k - j + 1) as u64 / j as u64;

        // Red se čita isto s obe strane, pa jedan račun puni dva mesta.
        // Kad je k parno, u sredini su to isto mesto.
        row[j] = value as i32;
        row[k - j] = value as i32;
    }

    row
}
