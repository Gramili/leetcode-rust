//! Skidanje listova: čvor sa jednom vezom se skine zajedno sa njom, dok ih
//! ima. Stablo se tako skine celo, a krug ostane.
//! Vreme O(n); memorija O(n).

pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {
    let n = n as usize;
    // Stablo sa n čvorova ima tačno n - 1 vezu.
    if edges.len() != n - 1 {
        return false;
    }
    // Spisak suseda ne treba: uz broj veza dovoljan je XOR svih suseda.
    // To dvoje se uvek čita zajedno, pa i stoji zajedno.
    let mut nodes = vec![(0_u32, 0_u32); n];
    for edge in &edges {
        for (here, there) in [(edge[0], edge[1]), (edge[1], edge[0])] {
            let (degree, mixed) = &mut nodes[here as usize];
            *degree += 1;
            *mixed ^= there as u32;
        }
    }
    let mut removed = 0;
    for start in 0..n {
        let mut leaf = start;
        // Ostao je jedan sused, pa je XOR svih suseda baš on.
        while let (1, next) = nodes[leaf] {
            nodes[leaf].0 = 0;
            let (degree, mixed) = &mut nodes[next as usize];
            *degree -= 1;
            *mixed ^= leaf as u32;
            removed += 1;
            // Sused je možda upravo postao list. Drugi nisu mogli.
            leaf = next as usize;
        }
    }
    // Veza iz kruga nikad nije na listu, pa se ne skine.
    removed == edges.len()
}
