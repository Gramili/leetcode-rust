//! Talasi po dijagonalama: dokle se najdalje stiže sa 0, 1, 2... izmena.
//! Vreme O(n · d), memorija O(m + n); d je broj izmena, dakle odgovor.

pub fn min_distance(word1: String, word2: String) -> i32 {
    let (a, b) = (word1.as_bytes(), word2.as_bytes());

    // Besplatan hod: dok su slova ista, ide se ukoso.
    let slide = |mut row: usize, mut col: usize| {
        while row < a.len() && col < b.len() && a[row] == b[col] {
            row += 1;
            col += 1;
        }
        row
    };

    // Dijagonala su polja sa istim col - row. Brojevi se pomeraju za
    // a.len() + 1, da ne budu negativni i da na oba kraja ostane mesta.
    let zero = a.len() + 1;
    let goal = zero + b.len() - a.len();
    // Najdalji red na svakoj dijagonali; NEVER znači "nije dostignuta".
    const NEVER: i32 = i32::MIN / 2;
    let mut reach = vec![NEVER; a.len() + b.len() + 3];
    reach[zero] = slide(0, 0) as i32;
    let mut edits = 0;

    // Cilj je kraj obe reči, dakle poslednji red na dijagonali goal.
    while reach[goal] < a.len() as i32 {
        edits += 1;
        let low = zero.saturating_sub(edits).max(1);
        let high = (zero + edits).min(reach.len() - 2);
        // Stara vrednost levog suseda, pre upisa u ovom talasu.
        let mut left = reach[low - 1];
        for d in low..=high {
            // Dodavanje ostaje u istom redu, a zamena i brisanje prelaze
            // u sledeći. Uzima se ono što stigne najdalje.
            let row = left.max(reach[d] + 1).max(reach[d + 1] + 1);
            left = reach[d];
            if row < 0 {
                continue;
            }
            // Ne dalje od kraja jedne ili druge reči.
            let last = a.len().min(b.len() + zero - d);
            let row = last.min(row as usize);
            reach[d] = slide(row, row + d - zero) as i32;
        }
    }

    edits as i32
}
