//! Union-Find sa težinama: uz roditelja stoji i odnos prema njemu.
//! Vreme O((n + q) · α(n)), memorija O(n); n je broj jednačina, q pitanja.

use std::collections::HashMap;

pub fn calc_equation(
    equations: Vec<Vec<String>>,
    values: Vec<f64>,
    queries: Vec<Vec<String>>,
) -> Vec<f64> {
    /// Za svako ime: roditelj i odnos ime / roditelj. Koren je sam sebi
    /// roditelj, sa odnosom 1.
    type Links = Vec<(usize, f64)>;

    /// Vrati koren i odnos x / koren, i usput skrati put.
    fn find(links: &mut Links, mut x: usize) -> (usize, f64) {
        let mut ratio = 1.0;
        while links[x].0 != x {
            let (up, to_up) = links[x];
            let (above, up_to_above) = links[up];
            // Preveži na dedu: x / deda = x / otac · otac / deda.
            links[x] = (above, to_up * up_to_above);
            ratio *= links[x].1;
            x = above;
        }
        (x, ratio)
    }

    let mut ids: HashMap<&str, usize> = HashMap::new();
    let mut links: Links = Vec::new();
    // Broj imena u grupi; važi samo kod korena.
    let mut size: Vec<u32> = Vec::new();
    for (pair, value) in equations.iter().zip(values) {
        let [a, b] = [&pair[0], &pair[1]].map(|name| {
            *ids.entry(name).or_insert_with(|| {
                links.push((links.len(), 1.0));
                size.push(1);
                links.len() - 1
            })
        });
        let (root_a, a) = find(&mut links, a);
        let (root_b, b) = find(&mut links, b);
        if root_a == root_b {
            continue;
        }
        // a / b = value, pa je root_a / root_b = value · b / a.
        if size[root_a] <= size[root_b] {
            links[root_a] = (root_b, value * b / a);
            size[root_b] += size[root_a];
        } else {
            links[root_b] = (root_a, a / (value * b));
            size[root_a] += size[root_b];
        }
    }

    let answer = |pair: &Vec<String>| {
        let known = (ids.get(pair[0].as_str()), ids.get(pair[1].as_str()));
        let (Some(&a), Some(&b)) = known else {
            return -1.0;
        };
        let (root_a, a) = find(&mut links, a);
        let (root_b, b) = find(&mut links, b);
        // Koren se u količniku skrati, ali samo ako je zajednički.
        if root_a == root_b { a / b } else { -1.0 }
    };
    queries.iter().map(answer).collect()
}
