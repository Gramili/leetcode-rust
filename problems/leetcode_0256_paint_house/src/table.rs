//! Tabela u ulazu: umesto cene boje stoji cena svega do te kuće.

/// Polje postaje najmanji zbir za kuće do te, kad je ona baš te boje.
pub fn min_cost(mut costs: Vec<Vec<i32>>) -> i32 {
    for i in 1..costs.len() {
        // gotovi redovi levo, a red koji se menja desno
        let (done, rest) = costs.split_at_mut(i);
        let before = &done[i - 1];
        for (color, total) in rest[0].iter_mut().enumerate() {
            // druge dve boje, ukrug: posle 2 dolazi opet 0
            let (a, b) = ((color + 1) % 3, (color + 2) % 3);
            *total += before[a].min(before[b]);
        }
    }
    let last = costs.last();
    last.and_then(|row| row.iter().min()).copied().unwrap_or(0)
}
