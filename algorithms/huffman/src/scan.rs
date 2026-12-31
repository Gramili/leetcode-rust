//! Hafmanove dužine: dva najređa se svaki put traže prolazom kroz sve.
//! O(k²) za k različitih slova.

/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.
pub fn code_lengths(counts: &[u64]) -> Vec<u32> {
    let mut lengths = vec![0; counts.len()];
    let occurs = |&i: &usize| counts[i] > 0;
    let used: Vec<usize> = (0..counts.len()).filter(occurs).collect();
    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.
    if let [only] = used[..] {
        lengths[only] = 1;
        return lengths;
    }
    // Čvorovi bez roditelja: (težina, redni broj čvora).
    let mut alive: Vec<(u64, usize)> = used
        .iter()
        .enumerate()
        .map(|(id, &i)| (counts[i], id))
        .collect();
    let mut parent = vec![0; used.len()];
    while alive.len() > 1 {
        let (first, a) = take_smallest(&mut alive);
        let (second, b) = take_smallest(&mut alive);
        // Spojeni par je od sada jedno slovo, sa zbirom pojavljivanja.
        let joined = parent.len();
        parent[a] = joined;
        parent[b] = joined;
        parent.push(0);
        alive.push((first + second, joined));
    }
    write_depths(&parent, &used, &mut lengths);
    lengths
}

/// Pregleda sve preostale i vadi najmanji.
fn take_smallest(alive: &mut Vec<(u64, usize)>) -> (u64, usize) {
    let mut best = 0;
    for i in 1..alive.len() {
        if alive[i] < alive[best] {
            best = i;
        }
    }
    alive.swap_remove(best)
}

/// Roditelj uvek ima veći broj od deteta, pa se ide od korena unazad.
fn write_depths(parent: &[usize], used: &[usize], lengths: &mut [u32]) {
    let mut depth = vec![0; parent.len()];
    for id in (0..parent.len().saturating_sub(1)).rev() {
        depth[id] = depth[parent[id]] + 1;
    }
    for (id, &i) in used.iter().enumerate() {
        lengths[i] = depth[id];
    }
}
