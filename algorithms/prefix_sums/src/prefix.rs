//! Prefiksni zbirovi: p[i] je zbir prvih i elemenata, pa je zbir raspona
//! [l, r] jednak p[r + 1] - p[l]. Priprema O(n), upit O(1), memorija O(n).

pub fn range_sums(nums: &[i64], queries: &[(usize, usize)]) -> Vec<i64> {
    // p[i] je zbir prvih i elemenata. Vrednosti ima jedna više nego
    // elemenata, jer postoji i zbir „pre prvog“, a to je nula.
    let mut p = vec![0; nums.len() + 1];
    // Poslednji zbir držimo i u promenljivoj. Čitanje nazad iz niza bi
    // u svakom koraku čekalo da se prethodni upis završi.
    let mut sum = 0;
    for (slot, &x) in p[1..].iter_mut().zip(nums) {
        sum += x;
        *slot = sum;
    }
    // Od zbira do kraja raspona oduzmemo sve što je pre njegovog početka.
    queries.iter().map(|&(l, r)| p[r + 1] - p[l]).collect()
}
