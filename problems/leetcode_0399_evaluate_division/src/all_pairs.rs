//! Svi parovi unapred (Floyd-Warshall): tabela odnosa svakog sa svakim.
//! Vreme O(n³ + q), memorija O(n²); n je broj jednačina, a q pitanja.

use std::collections::HashMap;

pub fn calc_equation(
    equations: Vec<Vec<String>>,
    values: Vec<f64>,
    queries: Vec<Vec<String>>,
) -> Vec<f64> {
    let mut ids: HashMap<&str, usize> = HashMap::new();
    for name in equations.iter().flatten() {
        let fresh = ids.len();
        ids.entry(name).or_insert(fresh);
    }
    let size = ids.len();
    // table[a * size + b] je a / b. Nula znači da odnos još nije poznat;
    // pravi odnos nikad nije nula.
    let mut table = vec![0.0; size * size];
    for (pair, value) in equations.iter().zip(values) {
        let (a, b) = (ids[pair[0].as_str()], ids[pair[1].as_str()]);
        table[a * size + b] = value;
        table[b * size + a] = 1.0 / value;
    }
    for v in 0..size {
        table[v * size + v] = 1.0;
    }

    // Posle kruga k poznati su svi odnosi preko prvih k + 1 imena.
    for k in 0..size {
        for a in 0..size {
            let first = table[a * size + k];
            if first == 0.0 {
                continue;
            }
            for b in 0..size {
                let second = table[k * size + b];
                // Poznat odnos se ne dira: jednačine nisu protivrečne.
                if second != 0.0 && table[a * size + b] == 0.0 {
                    table[a * size + b] = first * second;
                }
            }
        }
    }

    let answer = |pair: &Vec<String>| {
        let ids = (ids.get(pair[0].as_str()), ids.get(pair[1].as_str()));
        let known = match ids {
            (Some(a), Some(b)) => table[a * size + b],
            _ => 0.0,
        };
        // Nula: nepoznato ime, ili imena iz dve nepovezane grupe.
        if known == 0.0 { -1.0 } else { known }
    };
    queries.iter().map(answer).collect()
}
