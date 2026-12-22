//! Tabela od n polja kaže koji su brojevi od 1 do n viđeni.
//! Vreme O(n), dodatna memorija O(n).

pub fn first_missing_positive(nums: Vec<i32>) -> i32 {
    let n = nums.len();

    // Polje 0 se ne koristi, pa je broj ujedno i mesto u tabeli.
    let mut seen = vec![false; n + 1];
    for x in nums {
        // Negativan broj ne može da postane usize, i ovde otpada.
        let Ok(value) = usize::try_from(x) else {
            continue;
        };
        // Za broj veći od n polje ne postoji, pa ga get_mut preskače.
        if let Some(mark) = seen.get_mut(value) {
            *mark = true;
        }
    }

    // Ako su viđeni svi od 1 do n, prvi koji nedostaje je n + 1.
    let missing = (1..=n).find(|&value| !seen[value]);
    missing.unwrap_or(n + 1) as i32
}
