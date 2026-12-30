//! Tabela sa tri dimenzije: po jedan sloj za svaki tekst.
//! Vreme O(k · m · n), memorija O(k · m · n); k je broj tekstova.

/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.
pub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {
    let (m, n) = (m as usize, n as usize);
    // best[t][z][o]: najviše od prvih t tekstova, uz z nula i o jedinica
    let mut best = vec![vec![vec![0; n + 1]; m + 1]; strs.len() + 1];
    for (t, s) in strs.iter().enumerate() {
        let ones = s.bytes().filter(|&b| b == b'1').count();
        let zeros = s.len() - ones;
        for z in 0..=m {
            for o in 0..=n {
                // bez ovog teksta: isto kao u prethodnom sloju
                let mut most = best[t][z][o];
                if zeros <= z && ones <= o {
                    // sa njim: jedan više, a ostalima ostaje manje mesta
                    most = most.max(best[t][z - zeros][o - ones] + 1);
                }
                best[t + 1][z][o] = most;
            }
        }
    }
    best[strs.len()][m][n]
}
