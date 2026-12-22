//! Jedan red preko samog sebe, popunjavan od kraja ka početku.
//! Vreme O(k²), memorija O(1), ne računajući sam odgovor.

pub fn get_row(row_index: i32) -> Vec<i32> {
    let k = row_index as usize;

    // Odmah puna dužina i sve jedinice. Time su oba kraja svakog reda
    // unapred tačna, a redovi 0 i 1 potpuno gotovi.
    let mut row = vec![1; k + 1];

    for n in 2..=k {
        // Od kraja ka početku: kad se računa mesto j, levo od njega su još
        // brojevi iz reda iznad. Obrnuti smer bi sabirao već nove.
        for j in (1..n).rev() {
            row[j] += row[j - 1];
        }
    }

    row
}
