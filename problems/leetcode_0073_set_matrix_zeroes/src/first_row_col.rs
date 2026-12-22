//! Oznake stoje u prvom redu i prvoj koloni same tabele.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    // Prvi red i prva kolona će postati beležnica, pa se prvo zapamti
    // da li su i sami imali nulu. Kasnije se to više ne može saznati.
    let first_row = matrix[0].contains(&0);
    let first_col = matrix.iter().any(|row| row[0] == 0);

    // Prvi red se izdvaja od ostalih, da bi se u njega pisalo dok se
    // drugi čitaju.
    let Some((top, rest)) = matrix.split_first_mut() else {
        return;
    };

    for row in rest.iter_mut() {
        // Prvo polje reda je njegova oznaka, a ostala se pregledaju.
        let Some((in_row, cells)) = row.split_first_mut() else {
            return;
        };
        for (value, in_col) in cells.iter().zip(&mut top[1..]) {
            *in_row = if *value == 0 { 0 } else { *in_row };
            *in_col = if *value == 0 { 0 } else { *in_col };
        }
    }

    // Unutrašnja polja se brišu po oznakama. Kolona 0 se ne dira, jer
    // će o njoj odlučiti first_col.
    for row in rest.iter_mut() {
        if row[0] == 0 {
            row.fill(0);
            continue;
        }
        for (value, in_col) in row[1..].iter_mut().zip(&top[1..]) {
            *value = if *in_col == 0 { 0 } else { *value };
        }
    }

    // Beležnica više nije potrebna, pa na kraju dolaze i njena polja.
    if first_row {
        top.fill(0);
    }
    if first_col {
        for row in matrix.iter_mut() {
            row[0] = 0;
        }
    }
}
