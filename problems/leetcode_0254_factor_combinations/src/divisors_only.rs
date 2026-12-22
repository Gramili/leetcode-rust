//! Prvo svi delioci do korena, jednom, pa se bira samo među njima.

/// Činilac ostatka uvek deli i n, pa drugih kandidata nema.
pub fn get_factors(n: i32) -> Vec<Vec<i32>> {
    fn split(
        rest: i32,     // ono što još treba rastaviti
        small: &[i32], // delioci koji još dolaze u obzir
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        for (i, &d) in small.iter().enumerate() {
            // delioci rastu, pa ni sledeći ne bi stao ispod korena
            if d * d > rest {
                break;
            }
            if rest % d == 0 {
                let mut whole = Vec::with_capacity(chosen.len() + 2);
                whole.extend_from_slice(chosen);
                whole.extend([d, rest / d]);
                found.push(whole);
                // od mesta i, a ne i + 1: isti činilac sme ponovo
                chosen.push(d);
                split(rest / d, &small[i..], chosen, found);
                chosen.pop();
            }
        }
    }

    // jedini prolaz kroz obične brojeve; za prost broj ostaje prazno
    let up_to_root = (2..).take_while(|d| d * d <= n);
    let small: Vec<i32> = up_to_root.filter(|d| n % d == 0).collect();
    let mut found = Vec::new();
    split(n, &small, &mut Vec::new(), &mut found);
    found
}
