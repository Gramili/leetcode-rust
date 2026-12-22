/// Isplata sa računa; `line` je „ime iznos“, na primer „ana 250“.
pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> String {
    let parts: Vec<&str> = line.split_whitespace().collect();
    // Obrazac ne mora da bude Some ili Ok: ovde su tačno dva dela.
    let [name, amount] = parts[..] else {
        return "piši: ime iznos".to_string();
    };
    let Some((_, balance)) = accounts.iter().find(|a| a.0 == name) else {
        return "nepoznat račun".to_string();
    };
    // Šta tačno nije u redu piše u Err, a on se ovde ne vidi.
    let Ok(amount) = amount.parse::<u32>() else {
        return "iznos nije ispravan".to_string();
    };
    // Običan uslov ne vadi ništa, pa je dovoljan if.
    if amount > *balance {
        return "nema dovoljno".to_string();
    }
    format!("{name}: ostaje {}", balance - amount)
}
