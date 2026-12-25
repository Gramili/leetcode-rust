//! Skidanje listova u krugovima: svi trenutni listovi odjednom, dok ne
//! ostanu najviše dva čvora.
//! Vreme O(n); memorija O(n).

pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    // Jedini čvor bez ijedne veze nikad ne bi bio list.
    if n == 1 {
        return vec![0];
    }
    let n = n as usize;
    // Za svaki čvor broj veza i XOR brojeva svih suseda. Kad ostane jedan
    // sused, XOR je baš njegov broj, pa spisak suseda ne treba.
    let mut nodes = vec![(0_u32, 0_i32); n];
    for edge in &edges {
        for (here, there) in [(edge[0], edge[1]), (edge[1], edge[0])] {
            let (degree, mixed) = &mut nodes[here as usize];
            *degree += 1;
            *mixed ^= there;
        }
    }
    // Svi listovi redom skidanja. Trenutni krug je od `from` do `to`.
    let mut leaves = Vec::with_capacity(n);
    leaves.extend((0..n as i32).filter(|&v| nodes[v as usize].0 == 1));
    let (mut from, mut to) = (0, leaves.len());
    // Pre kruga je skinuto `from` čvorova, dakle ostalo je n - from.
    while n - from > 2 {
        for i in from..to {
            let leaf = leaves[i];
            let inner = nodes[leaf as usize].1;
            let (degree, mixed) = &mut nodes[inner as usize];
            *degree -= 1;
            *mixed ^= leaf;
            // Nov list čeka sledeći krug, iza granice `to`.
            if *degree == 1 {
                leaves.push(inner);
            }
        }
        (from, to) = (to, leaves.len());
    }
    leaves.split_off(from)
}
