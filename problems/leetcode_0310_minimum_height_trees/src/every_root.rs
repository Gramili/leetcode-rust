//! Svaki koren: za svaki čvor se obilaskom u širinu izmeri visina stabla.
//! Vreme O(n²); memorija O(n).

pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let n = n as usize;
    let mut next = vec![Vec::new(); n];
    for edge in &edges {
        let (a, b) = (edge[0] as usize, edge[1] as usize);
        next[a].push(b);
        next[b].push(a);
    }
    let mut best = usize::MAX;
    let mut roots = Vec::new();
    for root in 0..n {
        // Uz svaki čvor ide i onaj odakle se u njega ušlo; u stablu je to
        // jedini sused koji je već viđen.
        let mut level = vec![(root, usize::MAX)];
        let mut height = 0;
        loop {
            let mut below = Vec::new();
            for &(here, from) in &level {
                for &to in next[here].iter().filter(|&&to| to != from) {
                    below.push((to, here));
                }
            }
            if below.is_empty() {
                break;
            }
            height += 1;
            level = below;
        }
        if height < best {
            // Bolji od svih dosadašnjih, pa oni otpadaju.
            best = height;
            roots.clear();
        }
        if height == best {
            roots.push(root as i32);
        }
    }
    roots
}
