//! Tabela: najviše kofa za zadat broj životinja i krugova.
//! Vreme O(R · log² n), dodatna memorija O(R log n), R je broj krugova.

pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {
    let rounds = (minutes_to_test / minutes_to_die) as usize;

    // most[p][r]: koliko kofa razlikuje p životinja za r krugova.
    // Bez životinja, u redu 0, svuda je po jedna kofa.
    let mut most = vec![vec![1_i64; rounds + 1]];

    while most[most.len() - 1][rounds] < i64::from(buckets) {
        // Još jedna životinja. Za nula krugova i ona razlikuje jednu kofu.
        let pigs = most.len();
        most.push(vec![1; rounds + 1]);
        for left in 1..=rounds {
            let mut total = 0;
            // Na koliko načina se od `pigs` bira `dead` onih koje uginu.
            let mut ways = 1;
            for dead in 0..=pigs {
                // Ko je uginuo, pokazuje grupu kofa. Nju dalje ispituju
                // preostale životinje, u jednom krugu manje.
                total += ways * most[pigs - dead][left - 1];
                // Sledeći binomni koeficijent; deljenje je bez ostatka.
                ways = ways * (pigs - dead) as i64 / (dead + 1) as i64;
            }
            most[pigs][left] = total;
        }
    }
    (most.len() - 1) as i32
}
