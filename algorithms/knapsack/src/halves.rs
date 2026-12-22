//! Podela na pola: svi izbori iz svake polovine, pa uparivanje.
//! Vreme O(n · 2^(n/2)), memorija O(2^(n/2)). Nosivost ne utiče na granicu.

/// Predmet: težina i vrednost.
pub type Item = (usize, u64);
/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.
pub type Packing = (u64, Vec<usize>);

pub fn pack(items: &[Item], capacity: usize) -> Packing {
    /// Izbor iz jedne polovine: težina, vrednost, bit za svaki uzet.
    type Choice = (usize, u64, u64);

    /// Izbori koji staju i imaju smisla, od najlakšeg ka najtežem.
    fn choices(half: &[Item], capacity: usize) -> Vec<Choice> {
        let mut list: Vec<Choice> = vec![(0, 0, 0)];
        for (i, &(w, v)) in half.iter().enumerate() {
            // Svaki dosadašnji izbor, još jednom, sa ovim predmetom.
            // Poredi se sa ostatkom mesta, pa zbir ne može da prelije.
            for k in 0..list.len() {
                let (weight, value, bits) = list[k];
                if w <= capacity - weight {
                    list.push((weight + w, value + v, bits | 1 << i));
                }
            }
            // Lakši prvo, a od jednako teških vredniji prvo.
            list.sort_by(|a, b| a.0.cmp(&b.0).then(b.1.cmp(&a.1)));
            // Teži izbor koji ne vredi više od lakšeg nikome ne treba.
            let mut most = None;
            list.retain(|choice| {
                let better = Some(choice.1) > most;
                if better {
                    most = Some(choice.1);
                }
                better
            });
        }
        list
    }

    // U jednom u64 ima mesta za 64 predmeta po polovini.
    assert!(items.len() <= 128, "podela na pola je za malo predmeta");
    let (first, second) = items.split_at(items.len() / 2);
    let left = choices(first, capacity);
    let right = choices(second, capacity);
    let mut best = (0, 0, 0);
    // Levi je sve teži, pa desni partner može samo da bude sve lakši.
    let mut r = right.len() - 1;
    for &(weight, value, bits) in &left {
        // Najteži desni koji staje je i najvredniji koji staje.
        // Desni sa rednim brojem 0 ima težinu 0, pa petlja uvek stane.
        while right[r].0 > capacity - weight {
            r -= 1;
        }
        if value + right[r].1 > best.0 {
            best = (value + right[r].1, bits, right[r].2);
        }
    }
    let taken = (0..items.len())
        .filter(|&i| match i.checked_sub(first.len()) {
            None => best.1 >> i & 1 == 1,
            Some(k) => best.2 >> k & 1 == 1,
        })
        .collect();
    (best.0, taken)
}
