//! Memoizacija po dužinama: važno je samo koliko su dugački delovi od pluseva.

use std::collections::HashMap;

/// Raspored delova i minusi između njih ne utiču na ishod, pa se ne pamte.
pub fn can_win(current_state: String) -> bool {
    fn wins(parts: Vec<usize>, known: &mut HashMap<Vec<usize>, bool>) -> bool {
        if let Some(&answer) = known.get(&parts) {
            return answer;
        }
        let answer = (0..parts.len()).any(|i| {
            // potez i njegova slika u ogledalu daju iste dužine
            (0..=(parts[i] - 2) / 2).any(|left| {
                let mut next = parts.clone();
                let right = next.swap_remove(i) - 2 - left;
                // deo kraći od 2 nema potez, pa se izostavlja
                next.extend([left, right].into_iter().filter(|&len| len >= 2));
                // uređen spisak: isti delovi su uvek isti ključ
                next.sort_unstable();
                !wins(next, known)
            })
        });
        known.insert(parts, answer);
        answer
    }
    let lengths = current_state.split('-').map(str::len);
    let mut parts: Vec<usize> = lengths.filter(|&len| len >= 2).collect();
    parts.sort_unstable();
    wins(parts, &mut HashMap::new())
}
