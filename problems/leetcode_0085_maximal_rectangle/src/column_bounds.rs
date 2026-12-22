//! Za svaku kolonu pamti visinu i dokle ta visina može da se proširi.
//! Vreme O(m · n), dodatna memorija O(n).

pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {
    let cols = matrix[0].len();
    let mut best = 0;

    // Za svaku kolonu: koliko jedinica stoji jedna na drugoj, računajući
    // od tekućeg reda naviše, i mesta left..right do kojih ta visina ide.
    let mut height = vec![0; cols];
    let mut left = vec![0; cols];
    let mut right = vec![cols; cols];

    for row in &matrix {
        // Prvo zdesna: zero je najbliža nula desno, ili kraj reda.
        let mut zero = cols;
        for c in (0..cols).rev() {
            if row[c] == '1' {
                // Važi uža od dve granice: ovog reda i redova iznad.
                right[c] = right[c].min(zero);
            } else {
                // Stub je prekinut, pa redovi iznad više ne ograničavaju.
                right[c] = cols;
                zero = c;
            }
        }

        // Zatim sleva: start je mesto odmah posle najbliže nule levo.
        let mut start = 0;
        for c in 0..cols {
            if row[c] == '1' {
                height[c] += 1;
                left[c] = left[c].max(start);
                // Visina i oba kraja su poznati.
                best = best.max(height[c] * (right[c] - left[c]));
            } else {
                height[c] = 0;
                left[c] = 0;
                start = c + 1;
            }
        }
    }
    best as i32
}
