//! Kante po broju citata, sa svim velikim u poslednjoj; zatim zbir od kraja.
//! Vreme O(n); memorija O(n).

pub fn h_index(citations: Vec<i32>) -> i32 {
    let n = citations.len();
    // papers[c] je broj radova sa c citata, a papers[n] onih sa n ili više.
    let mut papers = vec![0_u32; n + 1];
    for c in citations {
        // h je najviše n, pa se veći brojevi ne moraju razlikovati.
        papers[(c as usize).min(n)] += 1;
    }
    let mut at_least = 0;
    for h in (1..=n).rev() {
        // Sada su izbrojani svi radovi sa bar h citata.
        at_least += papers[h] as usize;
        if at_least >= h {
            return h as i32;
        }
    }
    0
}
