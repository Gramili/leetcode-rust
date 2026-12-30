//! Tabela kamen × skok: da li se na kamen stiže skokom baš te dužine.

/// Kamenovi se obrađuju redom, a za svaki se gleda odakle se stiže.
pub fn can_cross(stones: Vec<i32>) -> bool {
    let n = stones.len();
    // na kamen i se ne stiže skokom dužim od i, pa je n + 1 kolona dosta
    let mut reached = vec![vec![false; n + 1]; n];
    reached[0][0] = true;
    for to in 1..n {
        for from in (0..to).rev() {
            let gap = (stones[to] - stones[from]) as usize;
            // odavde je najduži skok from + 1, a dalje unazad je razmak
            // sve veći, a dozvoljeni skok sve manji
            if gap > from + 1 {
                break;
            }
            // prethodni skok je bio za jedan kraći, isti, ili za jedan duži
            let before = &reached[from][gap - 1..=(gap + 1).min(n)];
            if before.contains(&true) {
                reached[to][gap] = true;
            }
        }
    }
    reached[n - 1].contains(&true)
}
