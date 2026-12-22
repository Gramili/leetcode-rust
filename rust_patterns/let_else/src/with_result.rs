use std::num::ParseIntError;

/// Razlog odbijanja. `Amount` u sebi čuva i grešku iz `parse`.
#[derive(Debug, PartialEq)]
pub enum Why {
    Format,
    Unknown,
    Amount(ParseIntError),
    Balance,
}

/// Isplata sa računa; vraća koliko ostaje, ili zašto je odbijena.
pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> Result<u32, Why> {
    let parts: Vec<&str> = line.split_whitespace().collect();
    // Isečak nema svoj razlog, pa je i ovde let else pravi oblik.
    let [name, amount] = parts[..] else {
        return Err(Why::Format);
    };
    let mut all = accounts.iter();
    let (_, balance) = all.find(|a| a.0 == name).ok_or(Why::Unknown)?;
    // Greška iz parse ne nestaje, nego ulazi u naš razlog.
    let amount: u32 = amount.parse().map_err(Why::Amount)?;
    // checked_sub je None kad bi se otišlo ispod nule.
    balance.checked_sub(amount).ok_or(Why::Balance)
}
