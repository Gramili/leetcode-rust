//! Tabela predmeti × nosivost, pa put unazad do uzetih predmeta.
//! Vreme O(n · W), memorija O(n · W).

/// Predmet: težina i vrednost.
pub type Item = (usize, u64);
/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.
pub type Packing = (u64, Vec<usize>);

pub fn pack(items: &[Item], capacity: usize) -> Packing {
    // Mesto preko zbira svih težina ničemu ne služi, a tražilo bi kolone.
    let total = items
        .iter()
        .fold(0, |sum: usize, x| sum.saturating_add(x.0));
    let capacity = capacity.min(total);
    // rows[i][room]: najviše što vredi izbor iz prvih i predmeta,
    // kad ima room mesta. Bez predmeta je to nula, koliko god mesta bilo.
    let mut rows = vec![vec![0; capacity + 1]];
    for (i, &(w, v)) in items.iter().enumerate() {
        let above = &rows[i];
        // Predmet preskočen: vredi isto što i bez njega.
        let mut row = above.clone();
        // Uzet staje samo tamo gde ima bar w mesta.
        for room in w..=capacity {
            // Ostatak mesta popunjavaju raniji predmeti, dakle red iznad.
            let with = above[room - w] + v;
            if with > row[room] {
                row[room] = with;
            }
        }
        rows.push(row);
    }
    // Put unazad: vrednost se promenila samo ako je predmet uzet.
    let mut taken = Vec::new();
    let mut room = capacity;
    for i in (0..items.len()).rev() {
        if rows[i + 1][room] != rows[i][room] {
            taken.push(i);
            room -= items[i].0;
        }
    }
    taken.reverse();
    (rows[items.len()][capacity], taken)
}
