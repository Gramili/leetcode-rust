//! Oznake kolona idu u prvi red koji ima nulu, jer će on ionako ceo
//! biti obrisan. Vreme O(m · n), dodatna memorija O(1). Izabrano rešenje.

use std::mem;

pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    // Prvi red u kom postoji nula. Ako takvog nema, nema ni posla.
    let Some(first) = matrix.iter().position(|row| row.contains(&0)) else {
        return;
    };

    // Red se privremeno iznosi iz tabele, a na njegovom mestu ostaje
    // prazan. Njegove nule su već tačne oznake za svoje kolone.
    let mut marks = mem::take(&mut matrix[first]);

    // Redovi pre njega nemaju nulu, pa ih ne treba ponovo čitati.
    for row in &mut matrix[first + 1..] {
        let mut has_zero = false;
        for (mark, value) in marks.iter_mut().zip(row.iter()) {
            // Bez grananja: oznaka postaje 0 ako je polje 0.
            *mark = if *value == 0 { 0 } else { *mark };
            has_zero |= *value == 0;
        }
        // Svoje nule je ovaj red već zapisao u oznake, pa sme odmah
        // da se obriše.
        if has_zero {
            row.fill(0);
        }
    }

    // Sada su oznake potpune, i kolone se brišu red po red. Redovi sa
    // nulom su već obrisani celi, a u ostalima nema nijedne, pa se po
    // prvom polju vidi da li je red gotov.
    for row in matrix.iter_mut() {
        if row.first() == Some(&0) {
            continue;
        }
        for (value, mark) in row.iter_mut().zip(&marks) {
            *value = if *mark == 0 { 0 } else { *value };
        }
    }

    // Beležnica se briše cela i vraća na svoje mesto.
    marks.fill(0);
    matrix[first] = marks;
}
