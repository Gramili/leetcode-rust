//! Gruba sila: stavi tri tačke na sva moguća mesta, pa proveri delove.
//! Vreme O(n³), dodatna memorija O(1), gde je n broj cifara.

pub fn restore_ip_addresses(s: String) -> Vec<String> {
    /// Ceo broj od 0 do 255, bez suvišne nule na početku.
    fn valid(part: &str) -> bool {
        // u8 ide baš od 0 do 255, pa parse sam odbije sve veće brojeve.
        // Nulu na početku ne smatra greškom, pa se ona proverava posebno.
        let extra_zero = part.len() > 1 && part.starts_with('0');
        !extra_zero && part.parse::<u8>().is_ok()
    }

    let n = s.len();
    let mut found = Vec::new();
    // i, j i k su mesta ispred kojih stoje tačke. Svaka kreće od mesta
    // iza prethodne, pa nijedan deo nije prazan.
    for i in 1..n {
        for j in i + 1..n {
            for k in j + 1..n {
                // Ulaz su same cifre, pa je svaki rez na granici znaka.
                let parts = [&s[..i], &s[i..j], &s[j..k], &s[k..]];
                if parts.iter().all(|part| valid(part)) {
                    found.push(parts.join("."));
                }
            }
        }
    }
    found
}
