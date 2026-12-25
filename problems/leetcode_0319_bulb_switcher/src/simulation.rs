//! Simulacija: niz sijalica, i svaki krug redom.

/// U krugu k se dira svaka k-ta sijalica, pa se na kraju prebroji.
pub fn bulb_switch(n: i32) -> i32 {
    let n = n as usize;
    // sijalice su od 1 do n, pa polje 0 ostaje ugašeno
    let mut on = vec![false; n + 1];
    for round in 1..=n {
        for bulb in (round..=n).step_by(round) {
            on[bulb] = !on[bulb];
        }
    }
    on.into_iter().filter(|&lit| lit).count() as i32
}
