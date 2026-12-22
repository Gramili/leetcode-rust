use std::num::ParseIntError;

/// Kartica kojom se plaća, onako kako je vidi banka.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Card {
    Valid,
    Expired,
    Stolen,
}

/// Šta prodavnica radi sa uplatom, kad je sve gotovo.
#[derive(Debug, PartialEq)]
pub enum Outcome {
    Paid(u32),
    FixAmount,
    OtherCard,
    Refused,
    Later,
}

/// Zamenjuje pravu banku: prvih `late` poziva ostane bez odgovora.
pub struct Bank {
    pub late: u32,
    pub calls: u32,
}

impl Bank {
    pub fn charge(&mut self, card: Card) -> Result<(), String> {
        self.calls += 1;
        if self.calls <= self.late {
            return Err("vreme je isteklo".to_string());
        }
        match card {
            Card::Valid => Ok(()),
            // Ova poruka je dodata kasnije, kad i provera kartice.
            Card::Expired => Err("kartici je isteklo važenje".to_string()),
            Card::Stolen => Err("kartica je ukradena".to_string()),
        }
    }
}

/// Jedan pokušaj naplate. Iz greške ostaje samo rečenica.
pub fn pay(
    bank: &mut Bank,
    // Onako kako je kupac upisao.
    amount: &str,
    card: Card,
) -> Result<u32, String> {
    let amount: u32 = amount
        .parse()
        .map_err(|e: ParseIntError| format!("iznos nije broj: {e}"))?;
    bank.charge(card)?;
    Ok(amount)
}

/// Pozivalac: najviše tri pokušaja, a odluka zavisi od greške.
pub fn settle(bank: &mut Bank, amount: &str, card: Card) -> Outcome {
    for _ in 0..3 {
        // Vrsta greške se pogađa po rečima, odozgo nadole.
        match pay(bank, amount, card) {
            Ok(paid) => return Outcome::Paid(paid),
            Err(e) if e.contains("isteklo") => {}
            Err(e) if e.contains("iznos") => return Outcome::FixAmount,
            Err(e) if e.contains("važenje") => return Outcome::OtherCard,
            Err(_) => return Outcome::Refused,
        }
    }
    Outcome::Later
}
