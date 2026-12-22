//! Tabela od n + 1 polja kaže koji su brojevi viđeni.

/// Broj je ujedno i mesto u tabeli, pa heš nije potreban.
pub fn missing_number(nums: Vec<i32>) -> i32 {
    // mogućih brojeva je n + 1: od 0 do n, uključujući oba kraja
    let mut seen = vec![false; nums.len() + 1];
    for x in nums {
        seen[x as usize] = true;
    }
    // tačno jedno polje je ostalo prazno, i njegovo mesto je odgovor
    let gap = seen.iter().position(|&s| !s);
    gap.expect("jedan broj uvek nedostaje") as i32
}
