//! DP po podskupovima: za svaki skup štapića, može li uopšte da se složi.
//! Vreme O(n · 2ⁿ), memorija O(2ⁿ).

/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.
pub fn makesquare(matchsticks: Vec<i32>) -> bool {
    let total: i32 = matchsticks.iter().sum();
    if total % 4 != 0 {
        return false;
    }
    let side = total / 4;
    let all = (1_usize << matchsticks.len()) - 1;
    // Bit i u broju `set` kaže da je štapić i iskorišćen. Strane se pune
    // redom, a built[set] je dužina započete strane; -1: ne može.
    let mut built = vec![-1; all + 1];
    built[0] = 0;
    for set in 0..all {
        let done = built[set];
        if done < 0 {
            continue; // do ovog skupa se ne stiže bez prelaska strane
        }
        for (i, &len) in matchsticks.iter().enumerate() {
            // samo slobodan štapić koji ne prelazi kraj strane
            if set >> i & 1 == 0 && done + len <= side {
                // puna strana je 0: sledeći štapić počinje novu
                built[set | 1 << i] = (done + len) % side;
            }
        }
    }
    built[all] == 0
}
