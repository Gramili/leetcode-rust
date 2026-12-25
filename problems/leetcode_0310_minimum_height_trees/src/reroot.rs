//! Premeštanje korena: visina za svaki koren iz dva prolaza, jednog od
//! listova ka korenu i jednog nazad.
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

    // Redosled u kom je roditelj uvek ispred dece; koren je zasad 0.
    let mut parent = vec![0_u32; n];
    let mut order = Vec::with_capacity(n);
    order.push(0_u32);
    for i in 0..n {
        let here = order[i] as usize;
        for &to in &next[start[here] as usize..start[here + 1] as usize] {
            if to != parent[here] {
                parent[to as usize] = here as u32;
                order.push(to);
            }
        }
    }

    // Za svaki čvor dva najduža puta, kroz dva različita suseda.
    let mut reach = vec![(0_u32, 0_u32); n];
    let offer = |(first, second): &mut (u32, u32), length: u32| {
        if length > *first {
            (*first, *second) = (length, *first);
        } else if length > *second {
            *second = length;
        }
    };
    // Od listova naviše: dete javlja roditelju svoju dubinu.
    for &v in order[1..].iter().rev() {
        let down = reach[v as usize].0 + 1;
        offer(&mut reach[parent[v as usize] as usize], down);
    }
    // Od korena naniže: roditelj javlja detetu najduži put koji ne ide
    // kroz njega. Ako baš ono daje prvi, uzima se drugi.
    for &v in &order[1..] {
        let (first, second) = reach[parent[v as usize] as usize];
        let through_me = first == reach[v as usize].0 + 1;
        let around_me = if through_me { second } else { first };
        offer(&mut reach[v as usize], around_me + 1);
    }
    // Prvi broj je sada visina stabla kad je taj čvor koren.
    let best = reach.iter().map(|r| r.0).min().unwrap_or(0);
    (0..n as i32)
        .filter(|&v| reach[v as usize].0 == best)
        .collect()
}
