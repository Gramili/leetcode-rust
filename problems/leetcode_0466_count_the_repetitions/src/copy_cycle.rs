//! Kopija po kopija reči s1, dok se mesto u s2 ne ponovi; ostalo se izračuna.

/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.
pub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {
    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());
    let (n1, n2) = (n1 as usize, n2 as usize);
    // taken[c]: koliko je slova ukupno uzeto posle c kopija reči s1
    let mut taken = Vec::with_capacity(s2.len() + 1);
    taken.push(0);
    // za svako mesto u s2: posle koliko kopija se prvi put tu čekalo
    let mut seen = vec![None; s2.len()];
    for copy in 0..n1 {
        let mut total = taken[copy];
        let mut place = total % s2.len();
        if let Some(first) = seen[place] {
            // Isto mesto pred istom rečju: odavde se sve ponavlja.
            let (period, left) = (copy - first, n1 - copy);
            let whole = left / period * (total - taken[first]);
            let part = taken[first + left % period] - taken[first];
            return ((total + whole + part) / s2.len() / n2) as i32;
        }
        seen[place] = Some(copy);
        // jedna kopija, slovo po slovo
        for &letter in s1 {
            if letter == s2[place] {
                total += 1;
                place += 1;
                if place == s2.len() {
                    place = 0;
                }
            }
        }
        taken.push(total);
    }
    // kopija je bilo premalo da se mesto ponovi
    (taken[n1] / s2.len() / n2) as i32
}
