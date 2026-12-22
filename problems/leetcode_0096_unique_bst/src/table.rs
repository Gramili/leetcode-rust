//! Tabela: isti zbir, ali se svaka veličina izračuna samo jednom.
//! Vreme O(n²), dodatna memorija O(n).

pub fn num_trees(n: i32) -> i32 {
    let n = n as usize;

    // trees[k] je broj stabala sa k čvorova. Prazno stablo je jedno.
    let mut trees = vec![0; n + 1];
    trees[0] = 1;

    // Od manjih ka većim: zbir za count čita samo veličine ispod count.
    for count in 1..=n {
        // Jedan čvor je koren, a ostalih count - 1 se deli na dve strane.
        trees[count] = (0..count)
            .map(|smaller| trees[smaller] * trees[count - 1 - smaller])
            .sum();
    }
    trees[n]
}
