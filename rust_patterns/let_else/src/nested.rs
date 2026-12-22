/// Isplata sa računa; `line` je „ime iznos“, na primer „ana 250“.
pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> String {
    let parts: Vec<&str> = line.split_whitespace().collect();
    if let [name, amount] = parts[..] {
        if let Some((_, balance)) = accounts.iter().find(|a| a.0 == name) {
            if let Ok(amount) = amount.parse::<u32>() {
                if amount <= *balance {
                    // Pravi posao, tek na četvrtom nivou.
                    format!("{name}: ostaje {}", balance - amount)
                } else {
                    "nema dovoljno".to_string()
                }
            } else {
                "iznos nije ispravan".to_string()
            }
        } else {
            "nepoznat račun".to_string()
        }
    } else {
        "piši: ime iznos".to_string()
    }
}
