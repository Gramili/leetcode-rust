//! Jedna tabela, unazad: ranac sa dva ograničenja, u mestu.
//! Vreme O(k · m · n), memorija O(m · n); k je broj tekstova.

/// Najviše tekstova koji zajedno imaju do `m` nula i do `n` jedinica.
pub fn find_max_form(strs: Vec<String>, m: i32, n: i32) -> i32 {
    let (m, n) = (m as usize, n as usize);
    let width = n + 1;
    // Red z i kolona o su na mestu z * width + o. Svaki izabran tekst troši
    // bar jedan znak, a znakova je najviše m + n <= 200, pa je u8 dovoljno.
    let mut best = vec![0_u8; (m + 1) * width];
    let mut old = vec![0_u8; width];
    for s in strs {
        // jedan prolaz: jedinice se broje, a sve ostalo su nule
        let ones = s.bytes().filter(|&b| b == b'1').count();
        let zeros = s.len() - ones;
        if zeros > m || ones > n {
            continue; // ne staje ni sam
        }
        // Od poslednjeg reda ka prvom: red z - zeros još nije menjan, pa
        // govori šta se moglo bez ovog teksta.
        for z in (zeros..=m).rev() {
            // Kopija, jer je za zeros == 0 to baš red koji se menja.
            let from = (z - zeros) * width;
            old.copy_from_slice(&best[from..from + width]);
            let row = &mut best[z * width..][..width];
            // polje o gleda polje o - ones u starom redu
            for (most, rest) in row[ones..].iter_mut().zip(&old) {
                *most = (*most).max(rest + 1);
            }
        }
    }
    i32::from(best[m * width + n])
}
