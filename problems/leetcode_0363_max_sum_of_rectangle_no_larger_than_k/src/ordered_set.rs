//! Redovi se sabijaju u jedan niz, a u nizu se uz pomoć uređenog skupa
//! ranijih zbirova traži najbolji deo. Sa m kao kraćom stranom vreme je
//! O(m² · n log n), a memorija O(m · n) zbog okrenute tabele.

use std::collections::BTreeSet;

pub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    // Parovi se prave po kraćoj strani; visoka tabela se zato okrene.
    let lines: Vec<Vec<i32>> = if rows > cols {
        (0..cols)
            .map(|c| matrix.iter().map(|row| row[c]).collect())
            .collect()
    } else {
        matrix
    };
    let mut best = i32::MIN;
    for first in 0..lines.len() {
        // strip[i] je zbir i-tog mesta u svim linijama od first.
        let mut strip = vec![0; lines[0].len()];
        for line in &lines[first..] {
            for (sum, x) in strip.iter_mut().zip(line) {
                *sum += x;
            }
            // Nula je zbir pre prvog broja.
            let mut earlier = BTreeSet::from([0]);
            let mut sum = 0;
            for x in &strip {
                sum += x;
                // sum - e <= k važi za e >= sum - k; najmanji takav
                // ostavlja najveću razliku.
                if let Some(e) = earlier.range(sum - k..).next() {
                    best = best.max(sum - e);
                }
                earlier.insert(sum);
            }
            // Više od granice ne može.
            if best == k {
                return k;
            }
        }
    }
    best
}
