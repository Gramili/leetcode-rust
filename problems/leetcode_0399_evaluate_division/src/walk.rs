//! Obilazak za svako pitanje: od deljenika do delioca, množeći usput.
//! Vreme O(n · q), memorija O(n); n je broj jednačina, a q pitanja.

use std::collections::HashMap;

pub fn calc_equation(
    equations: Vec<Vec<String>>,
    values: Vec<f64>,
    queries: Vec<Vec<String>>,
) -> Vec<f64> {
    // Svako ime dobija redni broj, da posle rade obični nizovi.
    let mut ids: HashMap<&str, usize> = HashMap::new();
    // next[x] su parovi (y, x / y).
    let mut next: Vec<Vec<(usize, f64)>> = Vec::new();
    for (pair, value) in equations.iter().zip(values) {
        let [a, b] = [&pair[0], &pair[1]].map(|name| {
            let fresh = ids.len();
            *ids.entry(name).or_insert(fresh)
        });
        next.resize(ids.len(), Vec::new());
        next[a].push((b, value));
        // Isti odnos važi i u drugom smeru.
        next[b].push((a, 1.0 / value));
    }

    // a / b, ili -1 kad od a do b nema puta.
    let ratio = |from: usize, to: usize| -> f64 {
        let mut seen = vec![false; next.len()];
        seen[from] = true;
        // Uz svako ime ide i from / ime, jer se računa usput.
        let mut stack = vec![(from, 1.0)];
        while let Some((here, so_far)) = stack.pop() {
            if here == to {
                return so_far;
            }
            for &(there, value) in &next[here] {
                if !seen[there] {
                    seen[there] = true;
                    // from / there = from / here · here / there
                    stack.push((there, so_far * value));
                }
            }
        }
        -1.0
    };

    let answer = |pair: &Vec<String>| {
        // Nepoznato ime nema broj, pa ni x / x nije 1.
        match (ids.get(pair[0].as_str()), ids.get(pair[1].as_str())) {
            (Some(&a), Some(&b)) => ratio(a, b),
            _ => -1.0,
        }
    };
    queries.iter().map(answer).collect()
}
