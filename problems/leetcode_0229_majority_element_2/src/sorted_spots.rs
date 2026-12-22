//! Posle sortiranja dovoljno je pogledati dva mesta.

pub fn majority_element(mut nums: Vec<i32>) -> Vec<i32> {
    // Najmanji broj pojavljivanja koji je strogo više od trećine.
    let need = nums.len() / 3 + 1;
    // Isti brojevi sada stoje jedan do drugog.
    nums.sort_unstable();
    let mut result = Vec::new();
    // Niz od bar `need` istih ne može da stane između ovih mesta.
    for spot in [need - 1, 2 * need - 1] {
        // Kod kratkih nizova drugo mesto ne postoji.
        let Some(&x) = nums.get(spot) else { break };
        // Oba mesta mogu da padnu u isti niz jednakih.
        if result.last() == Some(&x) {
            continue;
        }
        // Prvi primerak, pa da li je isti broj i need − 1 mesta dalje.
        let first = nums.partition_point(|&y| y < x);
        if nums.get(first + need - 1) == Some(&x) {
            result.push(x);
        }
    }
    result
}
