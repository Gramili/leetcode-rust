//! Najduži put: dva obilaska nađu njegove krajeve, a odgovor je sredina.
//! Vreme O(n); memorija O(n).

pub fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let n = n as usize;
    // Susedi svih čvorova u jednom nizu: oni čvora v su od start[v] do
    // start[v + 1]. Prvo se prebroje, pa se upisuju od kraja svog dela.
    let mut start = vec![0_u32; n + 1];
    for edge in &edges {
        start[edge[0] as usize] += 1;
        start[edge[1] as usize] += 1;
    }
    let mut end = 0;
    for slot in start.iter_mut() {
        end += *slot;
        *slot = end;
    }
    let mut next = vec![0_u32; 2 * edges.len()];
    for edge in &edges {
        for (a, b) in [(edge[0], edge[1]), (edge[1], edge[0])] {
            let slot = &mut start[a as usize];
            *slot -= 1;
            next[*slot as usize] = b as u32;
        }
    }

    // Obilazak u širinu. Vraća poslednji viđen čvor, dakle najdalji, i za
    // svaki čvor onaj iz kog se u njega ušlo.
    let farthest = |from: usize| {
        let mut parent = vec![u32::MAX; n];
        let mut queue = Vec::with_capacity(n);
        queue.push(from as u32);
        let mut head = 0;
        while head < queue.len() {
            let here = queue[head];
            head += 1;
            let around = start[here as usize] as usize..start[here as usize + 1] as usize;
            for &to in &next[around] {
                if to != parent[here as usize] {
                    parent[to as usize] = here;
                    queue.push(to);
                }
            }
        }
        (queue[n - 1] as usize, parent)
    };
    // Od bilo kog čvora najdalji je kraj nekog najdužeg puta.
    let (one_end, _) = farthest(0);
    let (other_end, parent) = farthest(one_end);

    // Put od drugog kraja nazad ka prvom.
    let mut path = vec![other_end as i32];
    let mut at = other_end;
    while at != one_end {
        at = parent[at] as usize;
        path.push(at as i32);
    }
    // Neparan broj čvorova ima jednu sredinu, a paran dve.
    path[(path.len() - 1) / 2..=path.len() / 2].to_vec()
}
