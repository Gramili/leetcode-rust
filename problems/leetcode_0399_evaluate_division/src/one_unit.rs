//! Jedan obilazak unapred: svako ime izraženo u jedinici svoje grupe.
//! Vreme O(n + q), memorija O(n); n je broj jednačina, a q pitanja.

use std::collections::HashMap;

pub fn calc_equation(
    equations: Vec<Vec<String>>,
    values: Vec<f64>,
    queries: Vec<Vec<String>>,
) -> Vec<f64> {
    let mut ids: HashMap<&str, usize> = HashMap::new();
    // next[x] su parovi (y, y / x).
    let mut next: Vec<Vec<(usize, f64)>> = Vec::new();
    for (pair, value) in equations.iter().zip(values) {
        let [a, b] = [&pair[0], &pair[1]].map(|name| {
            let fresh = ids.len();
            *ids.entry(name).or_insert(fresh)
        });
        next.resize(ids.len(), Vec::new());
        next[a].push((b, 1.0 / value));
        next[b].push((a, value));
    }

    // Za svako ime: (jedinica njegove grupe, ime / jedinica).
    let mut known: Vec<Option<(usize, f64)>> = vec![None; next.len()];
    let mut stack = Vec::new();
    for unit in 0..next.len() {
        if known[unit].is_some() {
            continue;
        }
        // Prvo neviđeno ime postaje jedinica nove grupe.
        known[unit] = Some((unit, 1.0));
        stack.push((unit, 1.0));
        while let Some((here, size)) = stack.pop() {
            for &(there, ratio) in &next[here] {
                if known[there].is_none() {
                    // there / unit = there / here · here / unit
                    let size = size * ratio;
                    known[there] = Some((unit, size));
                    stack.push((there, size));
                }
            }
        }
    }

    let find = |name: &String| ids.get(name.as_str()).and_then(|&v| known[v]);
    let answer = |pair: &Vec<String>| match (find(&pair[0]), find(&pair[1])) {
        // Ista jedinica se u količniku skrati.
        (Some((u, a)), Some((v, b))) if u == v => a / b,
        _ => -1.0,
    };
    queries.iter().map(answer).collect()
}
