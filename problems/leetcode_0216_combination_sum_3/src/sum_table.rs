//! Tabela po broju cifara i zbiru, dopunjena cifru po cifru.

/// Polje `table[c][s]` sadrži sve izbore od c cifara sa zbirom s, među do
/// sada ponuđenim ciframa. Izbor je maska: bit d - 1 znači cifru d.
pub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {
    let (k, n) = (k as usize, n as usize);
    let mut table = vec![vec![Vec::<u16>::new(); n + 1]; k + 1];
    // pre prve cifre postoji samo prazan izbor, sa zbirom nula
    table[0][0].push(0);
    for digit in 1..=9 {
        // Od većeg broja cifara ka manjem: polje iz kog se čita još nije
        // menjano, pa ista cifra ne može da uđe dvaput.
        for count in (1..=k).rev() {
            let (fewer, same) = table.split_at_mut(count);
            for sum in digit..=n {
                let without = &fewer[count - 1][sum - digit];
                let with = without.iter().map(|mask| mask | 1 << (digit - 1));
                same[0][sum].extend(with);
            }
        }
    }
    let digits = |mask: u16| (1..=9).filter(move |d| mask >> (d - 1) & 1 == 1);
    let found = table[k][n].iter();
    found.map(|&mask| digits(mask).collect()).collect()
}
