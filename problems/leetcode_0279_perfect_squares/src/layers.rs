//! Pretraga u širinu: od n ka nuli, korak je oduzimanje jednog kvadrata.

/// Sloj po sloj; sloj u kom se pojavi nula je odgovor.
pub fn num_squares(n: i32) -> i32 {
    let n = n as usize;
    let mut seen = vec![false; n + 1];
    // brojevi do kojih se stiže sa tačno `count` oduzimanja
    let mut layer = vec![n];
    for count in 1.. {
        let mut next = Vec::new();
        for &from in &layer {
            for root in (1..).take_while(|root| root * root <= from) {
                let rest = from - root * root;
                if rest == 0 {
                    // prvi dolazak do nule je i najkraći
                    return count;
                }
                // broj iz ranijeg sloja se odavde ne može popraviti
                if !seen[rest] {
                    seen[rest] = true;
                    next.push(rest);
                }
            }
        }
        layer = next;
    }
    unreachable!("oduzimanjem jedinica se uvek stigne do nule")
}
