//! Uzmi ili preskoči: broj jednak poslednjem uzetom ne sme da se preskoči.

/// Vreme O(n · K), gde je K broj različitih neopadajućih podnizova.
pub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn go(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
        let Some((&x, rest)) = rest.split_first() else {
            // o svakom broju je odlučeno
            if chosen.len() > 1 {
                found.push(chosen.clone());
            }
            return;
        };
        let last = chosen.last().copied();
        // None je manje od svakog Some, pa prvi broj uvek sme
        if last <= Some(x) {
            chosen.push(x);
            go(rest, chosen, found);
            chosen.pop();
        }
        // „x, ne x“ i „ne x, x“ daju isti podniz; ostaje samo drugo
        if last != Some(x) {
            go(rest, chosen, found);
        }
    }

    let mut found = Vec::new();
    let mut chosen = Vec::with_capacity(nums.len());
    go(&nums, &mut chosen, &mut found);
    found
}
