//! Jedan red vrednosti, a za svaku odluku po jedan bit.
//! Vreme O(n · W), memorija O(W) za red i n · W bitova za odluke.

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
    // best[room]: najviše što staje u room mesta, od dosadašnjih predmeta.
    let mut best = vec![0; capacity + 1];
    // Za svaki predmet po jedan bit za svaku nosivost: uzet ili ne.
    let words = capacity / 64 + 1;
    let mut bits = vec![0_u64; items.len() * words];
    for (&(w, v), taken) in items.iter().zip(bits.chunks_exact_mut(words)) {
        // Naniže: best[room - w] tada još ne zna za ovaj predmet.
        for room in (w..=capacity).rev() {
            let with = best[room - w] + v;
            if with > best[room] {
                best[room] = with;
                taken[room / 64] |= 1 << (room % 64);
            }
        }
    }
    // Put unazad: bit kaže da li je predmet uzet baš za toliko mesta.
    let mut taken = Vec::new();
    let mut room = capacity;
    for i in (0..items.len()).rev() {
        if bits[i * words + room / 64] >> (room % 64) & 1 == 1 {
            taken.push(i);
            room -= items[i].0;
        }
    }
    taken.reverse();
    (best[capacity], taken)
}
