//! Svaki broj redom: deli se svime od poslednjeg činioca do ostatka.

/// Činilac po činilac, dok od broja ne ostane 1.
pub fn get_factors(n: i32) -> Vec<Vec<i32>> {
    fn split(
        from: i32, // manji činioci su već obrađeni
        rest: i32, // ono što još treba rastaviti
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if rest == 1 {
            // sam broj n nije rastavljanje, a za n = 1 nema ni njega
            if chosen.len() > 1 {
                found.push(chosen.clone());
            }
            return;
        }
        // od prethodnog naviše: 2 · 5 · 10 se ne javi i kao 5 · 2 · 10
        for d in from..=rest {
            if rest % d == 0 {
                chosen.push(d);
                split(d, rest / d, chosen, found);
                chosen.pop();
            }
        }
    }

    let mut found = Vec::new();
    split(2, n, &mut Vec::new(), &mut found);
    found
}
