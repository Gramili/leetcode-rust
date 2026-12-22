//! Do korena: kad je manji činilac nađen, veći je već poznat.

/// Svaki pogodak je odmah jedno rastavljanje: izabrano, d, ostatak / d.
pub fn get_factors(n: i32) -> Vec<Vec<i32>> {
    fn split(
        from: i32, // manji činioci su već obrađeni
        rest: i32, // ono što još treba rastaviti
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        let mut d = from;
        // iza korena bi drugi činilac bio manji od d, a to je već viđeno
        while d * d <= rest {
            if rest % d == 0 {
                let mut whole = Vec::with_capacity(chosen.len() + 2);
                whole.extend_from_slice(chosen);
                whole.extend([d, rest / d]);
                found.push(whole);
                // isti početak, a poslednji činilac se deli dalje
                chosen.push(d);
                split(d, rest / d, chosen, found);
                chosen.pop();
            }
            d += 1;
        }
    }

    let mut found = Vec::new();
    split(2, n, &mut Vec::new(), &mut found);
    found
}
