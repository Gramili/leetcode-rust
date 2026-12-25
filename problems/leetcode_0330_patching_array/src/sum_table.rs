//! Tabela zbirova: prvi zbir koji nedostaje postaje novi dodatak.

/// Tabela kaže za svaki zbir do n da li može da se napravi.
pub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {
    /// Dodaje broj x: zbir s postoji i ako je postojao s - x.
    fn include(sums: &mut [bool], x: usize) {
        // unazad, da se isti broj ne bi upotrebio dvaput
        for s in (x..sums.len()).rev() {
            sums[s] |= sums[s - x];
        }
    }

    let mut sums = vec![false; n as usize + 1];
    sums[0] = true; // prazan zbir
    for x in nums {
        include(&mut sums, x as usize);
    }

    let mut patches = 0;
    let mut from = 1; // sve ispod ovog mesta već postoji
    while let Some(ahead) = sums[from..].iter().position(|&exists| !exists) {
        let gap = from + ahead;
        // dodatak veći od rupe ne bi pomogao, a rupa sama ide najdalje
        include(&mut sums, gap);
        patches += 1;
        from = gap + 1;
    }
    patches
}
