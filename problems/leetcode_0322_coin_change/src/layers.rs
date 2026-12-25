//! Pretraga u širinu: od iznosa ka nuli, korak je jedna plaćena kovanica.

/// Sloj po sloj; sloj u kom se pojavi nula je odgovor.
pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {
    if amount == 0 {
        return 0;
    }
    let mut seen = vec![false; amount as usize + 1];
    // ostaci do kojih se stiže sa tačno `count` kovanica
    let mut layer = vec![amount];
    let mut count = 0;
    while !layer.is_empty() {
        count += 1;
        let mut next = Vec::new();
        for &from in &layer {
            for &coin in &coins {
                // prevelika vrednost se ovde sama preskoči
                if coin > from {
                    continue;
                }
                let rest = from - coin;
                if rest == 0 {
                    // prvi dolazak do nule je i najkraći
                    return count;
                }
                // ostatak iz ranijeg sloja se odavde ne može popraviti
                if !seen[rest as usize] {
                    seen[rest as usize] = true;
                    next.push(rest);
                }
            }
        }
        layer = next;
    }
    // nema nijednog novog ostatka, a nula nije dostignuta
    -1
}
