//! Uzmi ili preskoči: za svaki tekst se probaju obe odluke.
//! Vreme O(2ᵏ), memorija O(k); k je broj tekstova.

/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.
pub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {
    /// `taken` je koliko ih je dosad uzeto, a `best` najbolji izbor dosad.
    fn choose(sizes: &[(i32, i32)], zeros: i32, ones: i32, taken: i32, best: &mut i32) {
        *best = taken.max(*best);
        // Ni kad bi svi preostali stali, ne bi bilo više od najboljeg.
        if taken + sizes.len() as i32 <= *best {
            return;
        }
        let (z, o) = sizes[0];
        // prvo sa ovim tekstom, ako za njega ima dovoljno i nula i jedinica
        if z <= zeros && o <= ones {
            choose(&sizes[1..], zeros - z, ones - o, taken + 1, best);
        }
        // pa bez njega
        choose(&sizes[1..], zeros, ones, taken, best);
    }

    // od teksta je važno samo koliko troši: (nule, jedinice)
    let sizes: Vec<(i32, i32)> = strs
        .iter()
        .map(|s| {
            let ones = s.bytes().filter(|&b| b == b'1').count();
            ((s.len() - ones) as i32, ones as i32)
        })
        .collect();
    let mut best = 0;
    choose(&sizes, m, n, 0, &mut best);
    best
}
