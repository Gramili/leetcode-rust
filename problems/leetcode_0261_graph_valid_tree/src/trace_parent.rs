//! Obilazak u dubinu koji uz svaki čvor pamti odakle je stigao. Viđen sused
//! koji nije taj, prethodni, zatvara krug.
//! Vreme O(n + e); memorija O(n + e).

pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {
    let n = n as usize;
    // Veza važi u oba smera, pa se upisuje kod oba kraja.
    let mut next = vec![Vec::new(); n];
    for edge in &edges {
        let (a, b) = (edge[0] as usize, edge[1] as usize);
        next[a].push(b);
        next[b].push(a);
    }
    let mut seen = vec![false; n];
    seen[0] = true;
    let mut count = 1;
    // Uz čvor ide i onaj iz kog se u njega ušlo; početni nema takvog.
    let mut stack = vec![(0, usize::MAX)];
    while let Some((here, from)) = stack.pop() {
        for &to in &next[here] {
            if to == from {
                // Ista veza, gledana sa drugog kraja. To nije krug.
                continue;
            }
            if seen[to] {
                // Do njega postoji još jedan put.
                return false;
            }
            seen[to] = true;
            count += 1;
            stack.push((to, here));
        }
    }
    // Kruga nema, ali ostaje pitanje da li se stiglo svuda.
    count == n
}
